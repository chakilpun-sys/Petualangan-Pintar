// =====================================================================
// SUARA NARATOR REKAMAN (Gemini, suara Laomedeia)
// PP.speak memanggil PP.rekaman.putar(teks). Ucapan dipecah per kalimat utuh; kalau SEMUA kalimatnya sudah ada rekamannya,
// rekaman diputar berurutan. Kalau ada satu saja yang belum, seluruh ucapan dibaca suara HP seperti biasa
// (supaya satu ucapan tidak berganti-ganti suara).
// Rekaman: suara/pNNN.bin (kumpulan mp3 kecil) + suara/indeks.json {kunci: [berkas, awal, panjang]}.
// Daftar kalimat yang direkam: rekam/daftar.json (dibuat rekam/daftar.py), dicicil tiap hari oleh .github/workflows/rekam-harian.yml.
// =====================================================================
(function () {
  const kunci = t => String(t).toLowerCase().replace(/[^\p{L}\p{N}\s,-]/gu, " ").replace(/,(?!\d)/g, " ").replace(/\s+/g, " ").trim();
  // pecah jadi kalimat; titik di dalam angka (1.000) bukan akhir kalimat
  const kalimat = t => (String(t).match(/[^\s].*?(?:[.!?…]+(?=\s|$)|$)/gs) || []).map(x => x.trim()).filter(x => kunci(x));
  const besar = t => t.charAt(0).toUpperCase() + t.slice(1), N = "(\\d+(?:[.,]\\d+)*)";
  // Kalimat yang variasinya terlalu banyak dipecah lagi jadi beberapa kalimat pendek yang tetap wajar.
  const TANDA = { ditambah: "Ditambah", tambah: "Ditambah", dikurang: "Dikurang", kurang: "Dikurang", dikurangi: "Dikurang", kali: "Dikali", dikali: "Dikali", dibagi: "Dibagi", bagi: "Dibagi" };
  const T = Object.keys(TANDA).join("|"), kecil = (...n) => n.every(x => /^\d+$/.test(x) && +x <= 10);
  const ATURAN = [
    [new RegExp(`^${N} (${T}) ${N},? berapa`, "i"), (a, t, b) => (kecil(a, b) ? null : [`${a}.`, `${TANDA[t.toLowerCase()]} ${b}.`, "Berapa?"])],
    [new RegExp(`^${N} (${T}) ${N} (?:sama dengan|adalah|jadi) ${N}$`, "i"), (a, t, b, h) => (kecil(a, b) ? [`${a} ${t} ${b}.`, `Sama dengan ${h}.`] : [`${a}.`, `${TANDA[t.toLowerCase()]} ${b}.`, `Sama dengan ${h}.`])],
    [new RegExp(`^ada ${N} (\\p{L}[\\p{L} -]*)$`, "iu"), a => [`Ada ${a}.`]],
    [new RegExp(`^${N} lebih (banyak|sedikit|besar|kecil) dari ${N}$`, "i"), (a, l) => [`${a} lebih ${l}.`]],
    [/^mana (.+) yang paling (besar|kecil)$/i, (x, b) => [`${besar(x)}.`, `Mana yang paling ${b}?`]],
    [/^mana gambar (.+)$/i, x => [`${besar(x)}.`, "Mana gambarnya?"]],
    [/^mana tulisan (.+)$/i, x => [`${besar(x)}.`, "Mana tulisannya?"]],
    [/^itu tulisan (.+)$/i, x => [`Itu ${x}.`]],
    [/^itu bayangan (.+)$/i, x => ["Itu bayangan.", `${besar(x)}.`]],
    [/^(susun suku katanya|susun hurufnya|dengar baik-baik, lalu susun katanya|dengar lagi|dengar, lalu tulis)[:,] (.+)$/i, (a, x) => [`${a}!`, `${besar(x)}.`]],
    [/^huruf (\p{L}), seperti (.+)$/iu, (h, x) => [`Huruf ${h}.`, "Contohnya.", `${besar(x)}.`]],
    [/^(.+) dimulai dengan huruf (\p{L})$/iu, (x, h) => [`${besar(x)}.`, `Dimulai dengan huruf ${h}.`]],
    [/^betul, itu tulisan (.+)$/i, x => ["Betul!", `Itu ${x}.`]],
    [/^tulis kata (.+)$/i, x => ["Tulis kata ini!", `${besar(x)}.`]],
    [/^cari (?!yang|huruf|lagi|angka|gambar|wajah|kata|\p{L} kecil)(.+)$/iu, x => ["Coba cari!", `${besar(x)}.`]],
    [/^(?!itu |yang |semua |ini |mana |cari |ada |bukan |\d)(.+?) bukan (.+)$/i, (x, y) => [`Itu ${x}.`, `Bukan ${y}.`]],
    [/^(?!itu |yang |semua |ini |mana |cari |ada )(.+?) (?:itu|termasuk) (?!yang)(.+)$/i, (x, y) => [`Itu ${x}.`, `Termasuk ${y}.`]],
    [/^(?!itu |yang |semua |ini |mana |cari |ada |kumpulkan |tangkap |hewan |buah |sayur |bentuk |kendaraan |pakaian )(.+?) itu yang berwarna (.+)$/i, (x, y) => [`Itu ${x}.`, `Warnanya ${y}.`]],
    [/^(?!itu |yang |semua |ini |mana |cari |ada |kumpulkan |tangkap |hewan |buah |sayur |bentuk |kendaraan |pakaian )(.+?) berwarna (.+)$/i, (x, y) => [`Itu ${x}.`, `Warnanya ${y}.`]],
    [/^((?:pulau|kandang|buku|awan|planet|arena|toko) \d+) (masih terkunci|sudah selesai|selesai)$/i, (a, b) => [`${besar(a)}.`, `${besar(b)}.`]],
    [/^selesaikan ((?:pulau|kandang|buku|awan|planet|arena|toko|level) \d+) dulu yuk$/i, a => ["Selesaikan dulu ya!", `${besar(a)}.`]],
    [/^yuk (?:\S+ ){1,2}((?:pulau|kandang|buku|awan|planet|arena|toko) \d+)$/i, a => ["Yuk kita berangkat!", `${besar(a)}.`]],
    [/^kamu dapat stiker (emas )?(.+)$/i, (e, x) => [e ? "Kamu dapat stiker emas!" : "Kamu dapat stiker!", `${besar(x)}.`]],
    [/^kumpulkan (\d+) bintang lagi untuk membuka telur kejutan$/i, n => [`${n} bintang lagi.`, "Untuk membuka telur kejutan!"]],
    [/^(naik ke level) (\d+)$/i, (a, n) => ["Naik level!", `Level ${n}.`]],
    [/^warnai (.+) dengan warna (.+)$/i, (x, w) => [`Warnai ${x}!`, `Pakai warna ${w}!`]],
    // Warung Panda
    [/^(tambah|kurangi) (\d+ .+)$/i, (a, x) => [`${besar(a)}!`, `${x}.`]],
    [/^(?!uangnya|ini )(.+) (tidak dipesan|kebanyakan|masih kurang|tidak jadi)$/i, (x, a) => [`${besar(x)}.`, `${besar(a)}.`]],
    [/^(?!baru|itu|harganya|uangku|kembaliannya|semuanya|tolong)(\p{L}[\p{L} -]*) (\d+ ribu)$/iu, (x, n) => [`${besar(x)}.`, `${n}.`]],
    [/^(yang .+), atau (yang .+)$/i, (a, b) => [`${besar(a)}.`, `Atau ${b.toLowerCase()}?`]]
  ];
  function urai(k) {                                                // satu kalimat -> potongan pengganti, atau null
    const s = k.replace(/[.!?…]+$/, "").trim();
    for (const [rx, f] of ATURAN) { const m = rx.exec(s); if (m) return f(...m.slice(1)); }
    return null;
  }
  // kalimat yang perlu direkam untuk satu ucapan
  const rencana = t => kalimat(t).flatMap(k => urai(k) || [k]);

  // ---------------- PEMUTAR ----------------
  let indeks = null, sumber = null, pakai = 0;
  const berkas = new Map();                                          // nama -> janji ArrayBuffer (paling banyak 14 di memori)
  function muat(nama) {
    if (!berkas.has(nama)) {
      const j = fetch("suara/" + nama + ".bin").then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); });
      j.catch(() => berkas.delete(nama));
      berkas.set(nama, j);
      if (berkas.size > 14) berkas.delete(berkas.keys().next().value);
    } else { const j = berkas.get(nama); berkas.delete(nama); berkas.set(nama, j); }
    return berkas.get(nama);
  }
  function cari(t) {                                                 // -> daftar potongan rekaman, atau null kalau ada yang belum
    if (!indeks) return null;
    const out = [];
    for (const k of kalimat(t)) {
      const a = indeks[kunci(k)];
      if (a) { out.push(a); continue; }
      const p = urai(k), b = p && p.map(x => indeks[kunci(x)]);
      if (!b || b.some(x => !x)) return null;
      out.push(...b);
    }
    return out.length ? out : null;
  }
  const batas = (j, ms) => Promise.race([j, new Promise((_, n) => setTimeout(() => n(new Error("lama")), ms))]);
  // masih() = ucapan ini belum digantikan ucapan lain. Menghasilkan false kalau harus dibaca suara HP.
  async function putar(t, AC, tujuan, masih, mulai) {
    const p = cari(t);
    if (!p || !AC || AC.state !== "running") return false;
    let b;
    try { b = await batas(Promise.all(p.map(([f, a, n]) => muat(f).then(d => AC.decodeAudioData(d.slice(a, a + n))))), 900); } catch (e) { return false; }
    if (!masih()) return true;
    mulai();
    let kapan = AC.currentTime + 0.02;
    const s = b.map(x => { const n = AC.createBufferSource(); n.buffer = x; n.connect(tujuan); n.start(kapan); kapan += x.duration + 0.09; return n; });
    sumber = s; pakai++;
    await new Promise(y => { const akhir = setTimeout(y, (kapan - AC.currentTime) * 1000 + 600); s[s.length - 1].onended = () => { clearTimeout(akhir); y(); }; s.henti = () => { clearTimeout(akhir); y(); }; });
    if (sumber === s) sumber = null;
    return true;
  }
  function henti() { const s = sumber; sumber = null; if (s) { s.forEach(n => { try { n.stop(); } catch (e) {} }); s.henti(); } }
  // unduh semua rekaman ke simpanan HP di belakang, satu per satu, supaya jalan tanpa internet
  async function siapkan() {
    try { const r = await fetch("suara/indeks.json"); if (!r.ok) return; indeks = await r.json(); } catch (e) { return; }
    if (!("caches" in window)) return;
    const c = await caches.open("pp-suara"), nama = [...new Set(Object.values(indeks).map(x => x[0]))].sort();
    for (const n of nama) {
      try { if (!(await c.match("suara/" + n + ".bin"))) { const r = await fetch("suara/" + n + ".bin"); if (r.ok) await c.put("suara/" + n + ".bin", r); } } catch (e) { return; }
      await new Promise(y => setTimeout(y, 400));
    }
  }
  PP.rekaman = { kunci, kalimat, urai, rencana, cari, putar, henti, siapkan, info: () => ({ kalimat: indeks ? Object.keys(indeks).length : 0, diputar: pakai }), pasang(i) { indeks = i; } };
  if (location.protocol.startsWith("http")) setTimeout(siapkan, 1200);
})();
