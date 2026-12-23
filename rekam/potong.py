# Memotong rekaman panjang jadi kalimat, dicocokkan dengan pengenal suara (Whisper small, jalan di mesin sendiri).
import re, os, difflib, numpy as np
SAT = "nol satu dua tiga empat lima enam tujuh delapan sembilan sepuluh sebelas".split()
def kata(n):
    n = int(n)
    if n < 12: return SAT[n]
    if n < 20: return SAT[n - 10] + " belas"
    if n < 100: return SAT[n // 10] + " puluh" + (" " + SAT[n % 10] if n % 10 else "")
    if n < 200: return "seratus" + (" " + kata(n - 100) if n % 100 else "")
    if n < 1000: return SAT[n // 100] + " ratus" + (" " + kata(n % 100) if n % 100 else "")
    if n < 1000000: return ("seribu" if n // 1000 == 1 else kata(n // 1000) + " ribu") + (" " + kata(n % 1000) if n % 1000 else "")
    return " ".join(SAT[int(d)] for d in str(n))
def ucap(t):
    """angka -> kata, seperti yang harus dibaca narator (7 -> tujuh, 1.000 -> seribu)"""
    t = re.sub(r"\d{1,3}(?:\.\d{3})+(?!\d)", lambda m: m[0].replace(".", ""), t)
    t = re.sub(r"\d+", lambda m: kata(m[0]), t)
    return t[:1].upper() + t[1:]
def rapi(t): return re.sub(r"[^a-z]", "", ucap(t).lower().replace("é", "e"))
NAMA_HURUF = dict(a="a ah", b="be bé", c="ce che c", d="de", e="e eh ey", f="ef eff", g="ge", h="ha h", i="i ih e", j="je", k="ka k", l="el", m="em", n="en", o="o oh", p="pe", q="ki kiu q", r="er r", s="es", t="te", u="u uh", v="ve fe v f", w="we w", x="eks x", y="ye y", z="zet z set")
# pengenal suara suka menulis kata Indonesia dengan ejaan Inggris yang bunyinya sama
INGGRIS = {"down": "daun", "i am": "ayam", "clip": "klip", "blueberry": "bluberi", "strawberry": "stroberi", "strawberries": "stroberi", "cherry": "ceri", "taxi": "taksi", "juice": "jus", "cactus": "kaktus", "hello": "halo", "drum": "drum", "tee": "teh", "tea": "teh"}
def bunyi(t):
    """samakan huruf yang bunyinya nyaris sama di telinga pengenal: p/b, t/d, k/g, u/o, y/i"""
    t = " ".join(ucap(t).lower().split())
    for x, y in INGGRIS.items(): t = re.sub(r"\b%s\b" % x, y, t)
    t = re.sub(r"[^a-z]", "", t).replace("sy", "s").replace("sh", "s"); t = re.sub(r"(.)\1+", r"\1", t.translate(str.maketrans("bdgqovyz", "ptkkufis")).replace("h", ""))
    return t
def mirip(a, b):
    n = _mirip(a, b)
    if n >= .8 or len(rapi(b)) < 3: return n
    x, y = bunyi(a), bunyi(b)
    return max(n, .9 * difflib.SequenceMatcher(None, x, y, autojunk=False).ratio()) if x and y else n      # tidak pernah lebih tinggi dari kecocokan yang persis
def _mirip(a, b):
    a, b = rapi(a), rapi(b)
    if not a or not b: return 0
    if len(b) == 1 and (a == b or a in NAMA_HURUF[b].split()): return 1        # satu huruf: "N" boleh tertulis "en"
    if len(a) > len(b) * 1.5:                                                    # pengenal kadang mengulang satu kata berkali-kali ("Madu. Madu. Mad")
        n = len(b)
        if all(a[i] == a[i % n] for i in range(len(a))) and a[:n] == b: return 1
    return difflib.SequenceMatcher(None, a, b, autojunk=False).ratio()
def buat_pengenal(D, th=4, jenis="small"):
    import sherpa_onnx as s
    D = os.path.join(D, jenis + "-")
    r = s.OfflineRecognizer.from_whisper(encoder=D + "encoder.int8.onnx", decoder=D + "decoder.int8.onnx", tokens=D + "tokens.txt", language="id", num_threads=th)
    def f(x, sr):
        t = r.create_stream(); t.accept_waveform(sr, np.concatenate([np.zeros(int(sr * .2), "f4"), x, np.zeros(int(sr * .3), "f4")])); r.decode_stream(t); return t.result.text.strip()
    return f
def potong(y, sr, min_hening=.28):
    n = int(sr * .02); e = np.array([np.sqrt((y[i:i + n] ** 2).mean()) for i in range(0, len(y) - n, n)]); on = e > max(.004, np.percentile(e, 95) * .04); seg = []; m = None; h = 0
    for i, o in enumerate(on):
        if o:
            if m is None: m = i
            h = 0; a = i
        elif m is not None:
            h += 1
            if h * .02 >= min_hening: seg.append((m, a)); m = None
    if m is not None: seg.append((m, a))
    return [(max(0, int((x - 3) * n)), int((z + 6) * n)) for x, z in seg]
def selaras(y, sr, K, dengar):
    """tiap kalimat = 1..4 potongan berurutan; potongan boleh dilewati, kalimat boleh kosong"""
    p = potong(y, sr); teks = [dengar(y[a:b], sr) for a, b in p]; n, m = len(p), len(K)
    S = [[-1e9] * (m + 1) for _ in range(n + 1)]; B = {}
    for i in range(n + 1): S[i][0] = -.3 * i; B[i, 0] = ("s",)
    for i in range(n + 1):
        for j in range(1, m + 1):
            c = [(S[i][j - 1] - .5, ("k",))]
            if i: c.append((S[i - 1][j] - .3, ("s",)))
            for g in range(1, 5):
                if i >= g: c.append((S[i - g][j - 1] + mirip(" ".join(teks[i - g:i]), K[j - 1]) * 1.5 - .02 * (g - 1), ("g", g)))
            S[i][j], B[i, j] = max(c, key=lambda z: z[0])
    i, j = n, m; o = [None] * m
    while j > 0:
        b = B[i, j]
        if b[0] == "s": i -= 1
        elif b[0] == "k": j -= 1
        else:
            g = b[1]; t = " ".join(teks[i - g:i]); o[j - 1] = dict(a=p[i - g][0], b=p[i - 1][1], dengar=t, nilai=round(mirip(t, K[j - 1]), 2), g=g); i -= g; j -= 1
    return o
def vokal_benar(x, sr, teks):
    """kalimat yang berakhir dengan nama huruf hidup ("Huruf E."): periksa warna vokalnya, karena pengenal suara tidak bisa membedakan e dan eu"""
    m = re.search(r"(?:^|\s)([aeiou])\W*$", teks.lower())
    if not m: return True
    n = int(sr * .03); e = np.array([np.sqrt((x[j:j + n] ** 2).mean()) for j in range(0, len(x) - n, n)]); on = e > e.max() * .4; j = len(on) - 1
    while not on[j]: j -= 1
    z = j
    while j > 0 and on[j]: j -= 1
    w = x[max(j + 1, z - 6) * n:(z + 1) * n]; N = int(sr * .046)
    if len(w) < N * 1.5: return False
    S = np.mean([np.abs(np.fft.rfft(w[q:q + N] * np.hanning(N))) ** 2 for q in range(0, len(w) - N, N // 4)], 0); f = np.fft.rfftfreq(N, 1 / sr)
    d = lambda a, b: 10 * np.log10(S[(f >= a) & (f < b)].mean() / S.max() + 1e-9)
    tengah, sedang, atas = d(650, 900), d(1300, 1800), max(d(2300, 2800), d(2800, 3400))
    return {"a": tengah > -20 and sedang > -25, "e": atas > -36 and atas > sedang + 1, "i": atas > sedang + 5 and tengah < -25, "u": sedang < -38 and atas < -45, "o": sedang < -30 and tengah > -16}[m[1]]
