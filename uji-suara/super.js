// Pembuat suara Supertonic 3 (MIT, Supertone Inc.) langsung di HP, berjalan di luar jalur tampilan (Web Worker).
// kirim {jenis:"siap"} lalu {jenis:"buat", id, teks, langkah}. Balasan: maju, siap, suara, gagal.
const ORT = "https://cdn.jsdelivr.net/npm/onnxruntime-web@1.20.1/dist/", HF = "https://huggingface.co/csukuangfj2/sherpa-onnx-supertonic-3-tts-int8-2026-05-11/resolve/main/";
const UKUR = { "duration_predictor.int8.onnx": 3700147, "text_encoder.int8.onnx": 36416150, "vector_estimator.int8.onnx": 78400833, "vocoder.int8.onnx": 25991073, "unicode_indexer.bin": 262144, "voice.bin": 517168 };
const SR = 44100, POTONG = 512 * 6, DIM = 144, SUARA = 0;
let S = {}, indeks, ttl, dp;
async function ambil(nama, lapor) {
  const r = await fetch(HF + nama); if (!r.ok) throw new Error("unduhan gagal (" + r.status + ")");
  const o = new Uint8Array(UKUR[nama]), rd = r.body.getReader(); let p = 0;
  for (;;) { const { done, value } = await rd.read(); if (done) break; o.set(value, p); p += value.length; lapor(value.length); }
  if (p !== o.length) throw new Error("unduhan tidak lengkap");
  return o;
}
async function siap() {
  importScripts(ORT + "ort.wasm.min.js"); ort.env.wasm.wasmPaths = ORT; ort.env.wasm.numThreads = 1;
  const total = Object.values(UKUR).reduce((a, b) => a + b); let n = 0, lalu = -1;
  const lapor = b => { n += b; const p = Math.floor(n / total * 100); if (p !== lalu) { lalu = p; postMessage({ jenis: "maju", p }); } };
  indeks = new Int32Array((await ambil("unicode_indexer.bin", lapor)).buffer);
  const v = (await ambil("voice.bin", lapor)).buffer;             // 6 angka 64-bit, lalu gaya suara
  ttl = new ort.Tensor("float32", new Float32Array(v, 48 + SUARA * 50 * 256 * 4, 50 * 256), [1, 50, 256]);
  dp = new ort.Tensor("float32", new Float32Array(v, 48 + 10 * 50 * 256 * 4 + SUARA * 128 * 4, 128), [1, 8, 16]);
  for (const [k, f] of [["dur", "duration_predictor"], ["teks", "text_encoder"], ["bentuk", "vector_estimator"], ["bunyi", "vocoder"]]) S[k] = await ort.InferenceSession.create(await ambil(f + ".int8.onnx", lapor));
}
const acak = () => Math.sqrt(-2 * Math.log(1 - Math.random())) * Math.cos(2 * Math.PI * Math.random());
const F = (d, s) => new ort.Tensor("float32", d, s);
async function buat(teks, langkah) {
  let t = teks.normalize("NFKD").replace(/\s+/g, " ").trim(); if (!/[.!?;:,'")]$/.test(t)) t += ".";
  const id = [..."<id>" + t + "</id>"].map(c => indeks[c.charCodeAt(0)]).filter(x => x >= 0), n = id.length;
  const text_ids = new ort.Tensor("int64", BigInt64Array.from(id.map(BigInt)), [1, n]), text_mask = F(new Float32Array(n).fill(1), [1, 1, n]);
  const lama = Object.values(await S.dur.run({ text_ids, style_dp: dp, text_mask }))[0].data[0], L = Math.ceil(lama * SR / POTONG);
  const text_emb = Object.values(await S.teks.run({ text_ids, style_ttl: ttl, text_mask }))[0], latent_mask = F(new Float32Array(L).fill(1), [1, 1, L]);
  let x = F(Float32Array.from({ length: DIM * L }, acak), [1, DIM, L]);
  for (let i = 0; i < langkah; i++) x = Object.values(await S.bentuk.run({ noisy_latent: x, text_emb, style_ttl: ttl, latent_mask, text_mask, current_step: F(Float32Array.of(i), [1]), total_step: F(Float32Array.of(langkah), [1]) }))[0];
  const w = Object.values(await S.bunyi.run({ latent: x }))[0].data;
  return Float32Array.from(w.subarray(0, Math.min(w.length, Math.round(lama * SR))));
}
let antre = Promise.resolve();
onmessage = e => { const m = e.data; antre = antre.then(async () => {
  try {
    if (m.jenis === "siap") { const t = Date.now(); await siap(); postMessage({ jenis: "siap", dtk: (Date.now() - t) / 1000 }); }
    else { const t = performance.now(), d = await buat(m.teks, m.langkah); postMessage({ jenis: "suara", id: m.id, d, dtk: (performance.now() - t) / 1000 }, [d.buffer]); }
  } catch (x) { postMessage({ jenis: "gagal", id: m.id, sebab: String(x && x.message || x) }); }
}); };
