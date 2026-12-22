// Perekam narator: tiap tugas = satu permintaan ke Gemini TTS berisi beberapa kalimat.
// File tugas: { model, gaya, tugas: [{ nama, suara, kalimat: [...] }] }. Hasil: hasil/<nama>.wav + hasil/laporan.json
const fs = require("fs"), path = require("path");
const KUNCI = process.env.GEMINI_API_KEY, nama = path.basename(process.env.TUGAS || "contoh.json");
if (!KUNCI) { console.error("Secret GEMINI_API_KEY belum ada."); process.exit(1); }
const T = JSON.parse(fs.readFileSync(path.join(__dirname, nama), "utf8")), tidur = ms => new Promise(r => setTimeout(r, ms));
const aman = t => String(t).split(KUNCI).join("***");
fs.mkdirSync("hasil", { recursive: true });
async function minta(t) {
  const isi = { model: T.model, input: [{ type: "user_input", content: [{ type: "text", text: t.kalimat.join(T.pemisah || "\n\n"), annotations: [{ type: "speech_metadata", style: T.gaya }] }] }], response_format: { type: "audio" }, generation_config: { speech_config: [{ voice: t.suara }] } };
  const r = await fetch("https://generativelanguage.googleapis.com/v1beta/interactions", { method: "POST", headers: { "x-goog-api-key": KUNCI, "Content-Type": "application/json" }, body: JSON.stringify(isi), signal: AbortSignal.timeout(240000) });
  const b = await r.text();
  if (!r.ok) { const e = new Error(r.status + " " + aman(b).slice(0, 900)); e.status = r.status; throw e; }
  const a = JSON.parse(b).steps.filter(s => s.type === "model_output").flatMap(s => s.content || []).filter(c => c.type === "audio").pop();
  if (!a) throw new Error("tidak ada suara di jawaban");
  return Buffer.from(a.data, "base64");
}
(async () => {
  const lap = [];
  for (const t of T.tugas) {
    let ok = false;
    for (let coba = 1; coba <= 3 && !ok; coba++) {
      try { const w = await minta(t); fs.writeFileSync(`hasil/${t.nama}.wav`, w); ok = true; lap.push({ nama: t.nama, suara: t.suara, ok, byte: w.length }); console.log("OK", t.nama, t.suara, w.length); }
      catch (e) {
        console.log("GAGAL", t.nama, "coba", coba, aman(e.message));
        if (coba === 3 || (e.status >= 400 && e.status < 500 && e.status !== 429)) { lap.push({ nama: t.nama, ok: false, sebab: aman(e.message) }); break; }
        await tidur(e.status === 429 ? 45000 : 8000 * coba);
      }
    }
    await tidur(T.jeda || 21000);                                  // jangan melewati batas per menit paket gratis
  }
  fs.writeFileSync("hasil/laporan.json", JSON.stringify(lap, null, 1));
  if (!lap.some(x => x.ok)) process.exit(1);
})();
