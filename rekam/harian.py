# Perekam cicilan. Tiap hari mengambil kalimat paling sering dari rekam/daftar.json yang belum ada di suara/indeks.json,
# meminta Gemini membacakannya, memotong, memeriksa, lalu menyimpan ke suara/pNNN.bin + suara/indeks.json.
# Berhenti sendiri saat kuota gratis hari itu habis. Kunci hanya dari Secrets (GEMINI_API_KEY) dan tidak pernah dicetak.
# Uji tanpa Gemini: python harian.py --dari rekaman.wav kalimat.json
import os, sys, json, base64, time, io, subprocess, urllib.request, urllib.error, glob
import numpy as np, soundfile as sf
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from potong import ucap, buat_pengenal, selaras, mirip, vokal_benar
AKAR = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SUARA = os.path.join(AKAR, "suara"); os.makedirs(SUARA, exist_ok=True)
KUNCI = os.environ.get("GEMINI_API_KEY", ""); MODEL = "gemini-3.8-flash-tts"; NARATOR = "Laomedeia"
GAYA = "kakak perempuan yang ceria dan sabar, bicara jelas dan agak pelan kepada anak kecil, bahasa Indonesia"
PENUTUP = "Sampai jumpa lagi ya, teman-teman!"     # kalimat terakhir sering terpotong ujungnya, jadi ditutup kalimat yang tidak dipakai
PER = 60; MAKS = int(os.environ.get("MAKS", "10")); LULUS = .8; MAKS_GAGAL = 4
def baca(f, d):
    try: return json.load(open(f))
    except FileNotFoundError: return d
F_IND, F_GAGAL = os.path.join(SUARA, "indeks.json"), os.path.join(AKAR, "rekam", "gagal.json")
def kunci(t):
    import regex
    t = regex.sub(r"[^\p{L}\p{N}\s,-]", " ", t.lower()); t = regex.sub(r",(?!\d)", " ", t); return regex.sub(r"\s+", " ", t).strip()
def aman(t): return t.replace(KUNCI, "***") if KUNCI else t
class Habis(Exception): pass
def minta(K):
    isi = {"model": MODEL, "input": [{"type": "user_input", "content": [{"type": "text", "text": "\n<long pause>\n".join(K), "annotations": [{"type": "speech_metadata", "style": GAYA}]}]}], "response_format": {"type": "audio"}, "generation_config": {"speech_config": [{"voice": NARATOR}]}}
    for coba in range(3):
        try:
            r = urllib.request.urlopen(urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/interactions", json.dumps(isi).encode(), {"x-goog-api-key": KUNCI, "Content-Type": "application/json"}), timeout=280)
            a = [c for s in json.load(r)["steps"] if s["type"] == "model_output" for c in s.get("content", []) if c["type"] == "audio"]
            if a: return sf.read(io.BytesIO(base64.b64decode(a[-1]["data"])), dtype="float32")
            print("jawaban tanpa suara")
        except urllib.error.HTTPError as e:
            b = aman(e.read().decode("utf8", "replace")); print("galat", e.code, b[:300], flush=True)
            if e.code == 429 and "per day" in b: raise Habis()
            if e.code in (400, 401, 403, 404): raise SystemExit("Gemini menolak permintaan")
        except Exception as e: print("galat", type(e).__name__, aman(str(e))[:200], flush=True)
        time.sleep(60)
    return None
def mp3(x, sr):
    n = int(sr * .012); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
    e = np.sqrt(np.convolve(x ** 2, np.ones(int(sr * .05)) / int(sr * .05), "same")); keras = np.sqrt((x[e > e.max() * .25] ** 2).mean())      # samakan kerasnya, dihitung dari bagian yang berbunyi
    g = .13 / max(keras, 1e-4); x = x * min(g, .95 / max(np.abs(x).max(), 1e-4))
    return subprocess.run(["ffmpeg", "-loglevel", "error", "-f", "f32le", "-ar", str(sr), "-ac", "1", "-i", "-", "-ar", "24000", "-b:a", "40k", "-f", "mp3", "-write_xing", "0", "-id3v2_version", "0", "-"], input=x.astype("<f4").tobytes(), stdout=subprocess.PIPE, check=True).stdout
def simpan(y, sr, K, dengar, ind, gagal, teliti=None):
    """K: [(kunci, teks)]"""
    if y.ndim > 1: y = y.mean(1)
    o = selaras(y, sr, [ucap(t) for _, t in K] + [PENUTUP], dengar)[:len(K)]; isi = b""; baru = {}
    nama = "p%03d" % (max([int(os.path.basename(f)[1:4]) for f in glob.glob(SUARA + "/p*.bin")] + [0]) + 1)
    for (k, t), x in zip(K, o):
        d = (x["b"] - x["a"]) / sr if x else 0
        if x and x["nilai"] < LULUS and teliti:                               # pendapat kedua dari pengenal yang lebih pintar tapi lambat
            h = teliti(y[x["a"]:x["b"]], sr); m = mirip(h, ucap(t))
            if m > x["nilai"]: x.update(dengar=h, nilai=round(m, 2))
        if x and x["nilai"] >= LULUS and not vokal_benar(y[x["a"]:x["b"]], sr, t): x.update(dengar="vokal salah", nilai=0)
        if x and x["b"] >= len(y) and np.abs(y[-int(sr * .02):]).max() > .05: x.update(dengar="ujung terpotong", nilai=0)
        if x and x["nilai"] >= LULUS and .2 < d < 1.6 + len(ucap(t)) * .16:
            b = mp3(y[x["a"]:x["b"]], sr); baru[k] = [nama, len(isi), len(b)]; isi += b; gagal.pop(k, None)
        else: gagal[k] = gagal.get(k, 0) + 1; print("  ulang:", t, "->", x and (x["dengar"], x["nilai"], round(d, 1)))
    if baru:
        open(os.path.join(SUARA, nama + ".bin"), "wb").write(isi); ind.update(baru)
        json.dump(ind, open(F_IND, "w"), ensure_ascii=False, separators=(",", ":")); 
    json.dump(gagal, open(F_GAGAL, "w"), ensure_ascii=False, indent=0)
    print(nama, "lulus", len(baru), "dari", len(K), "|", len(isi) // 1024, "KB", flush=True)
def main():
    ind, gagal = baca(F_IND, {}), baca(F_GAGAL, {}); D = os.environ.get("WHISPER", "whisper")
    if len(sys.argv) > 3 and sys.argv[1] == "--dari":
        y, sr = sf.read(sys.argv[2], dtype="float32"); K = [(kunci(t), t) for t in json.load(open(sys.argv[3]))]; return simpan(y, sr, K, buat_pengenal(D), ind, gagal, buat_pengenal(D, jenis="turbo"))
    if not KUNCI: raise SystemExit("Secret GEMINI_API_KEY belum ada")
    L = [(k, t) for k, t, _ in json.load(open(os.path.join(AKAR, "rekam", "daftar.json"))) if k not in ind and gagal.get(k, 0) < MAKS_GAGAL]
    print("belum direkam:", len(L), "| sudah:", len(ind), flush=True)
    if not L: return
    dengar = buat_pengenal(D); teliti = buat_pengenal(D, jenis="turbo") if os.path.exists(os.path.join(D, "turbo-encoder.int8.onnx")) else None
    for i in range(MAKS):
        K = L[i * PER:(i + 1) * PER]
        if not K: break
        try: h = minta([ucap(t) for _, t in K] + [PENUTUP])
        except Habis: print("kuota hari ini habis"); break
        if h is None: print("dilewati"); continue
        simpan(*h, K, dengar, ind, gagal, teliti); time.sleep(8)
    print("total rekaman:", len(ind), flush=True)
main()
