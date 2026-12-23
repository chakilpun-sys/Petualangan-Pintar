// Service worker Petualangan Pintar
// Alur update (versi siap dipakai anak):
// - Saat aplikasi dibuka: cek versi sebentar (maks 2,5 detik), lalu pastikan semua file permainan
//   ada di simpanan HP (urusan internal), baru tombol "Yuk Main!" aktif.
// - Semua file selalu dilayani dari SATU simpanan yang aktif, jadi tidak pernah campur versi lama dan baru.
// - Kalau ada versi baru: diunduh di belakang ke simpanan terpisah; baru dipakai di pembukaan aplikasi berikutnya.
// - Tanpa internet aplikasi tetap jalan dari simpanan. Permintaan "Range" (mp3 di iPhone) dilayani dari simpanan.

const CORE = [
  "./",
  "./index.html",
  "./style.css",
  "./data-kata.js",
  "./data-kategori.js",
  "./data-angka.js",
  "./data-kartu.js",
  "./data-stiker.js",
  "./data-tulis.js",
  "./data-warung.js",
  "./inti.js",
  "./pulau-gambar.js",
  "./suara.js",
  "./pulau.js",
  "./game-kata.js",
  "./game-angka.js",
  "./game-tangkap.js",
  "./three.min.js",
  "./game-balap.js",
  "./game-kartu.js",
  "./data-gambar.js",
  "./game-warna.js",
  "./game-tulis.js",
  "./game-warung.js",
  "./mulai.js",
  "./manifest.json",
  "./icon.png",
  "./icon-192.png",
  "./musik-menu-ceria.mp3",
  "./musik-belajar-tenang.mp3",
  "./musik-tangkap-semangat.mp3",
  "./musik-petualangan-3d.mp3",
];

const META = "pp-meta";
const SUARA = "pp-suara";                 // rekaman narator: simpanan sendiri, tidak ikut terhapus saat versi game berganti
const RX_VERSI = /APP_VERSION\s*=\s*"([^"]+)"/;
let metaMem = null;

// ---- catatan simpanan mana yang aktif / menunggu ----
async function writeMeta(m) {
  metaMem = m;
  const mc = await caches.open(META);
  await mc.put("meta", new Response(JSON.stringify(m)));
}
async function readMeta() {
  if (metaMem) return metaMem;
  const mc = await caches.open(META);
  const r = await mc.match("meta");
  let m = null;
  try { m = r ? await r.json() : null; } catch (e) {}
  if (!m) {
    m = { active: null, pending: null };
    // peralihan dari sistem lama: pakai simpanan lama yang terbaru
    const lama = (await caches.keys())
      .filter(k => /^petualangan-pintar-v\d+$/.test(k))
      .sort((a, b) => parseInt(a.split("-v")[1], 10) - parseInt(b.split("-v")[1], 10));
    if (lama.length) m.active = lama[lama.length - 1];
    await writeMeta(m);
  }
  metaMem = m;
  return m;
}
async function promote() {
  const m = await readMeta();
  if (!m.pending) return;
  const lama = m.active;
  m.active = m.pending;
  m.pending = null;
  await writeMeta(m);
  if (lama && lama !== m.active) caches.delete(lama);
}

async function broadcast(msg) {
  const list = await self.clients.matchAll({ includeUncontrolled: true });
  list.forEach(c => c.postMessage(msg));
}

// ---- versi ----
async function versionOf(cacheName) {
  if (!cacheName) return null;
  const c = await caches.open(cacheName);
  const r = await c.match("./inti.js");
  if (!r) return null;
  const mm = RX_VERSI.exec(await r.clone().text());
  return mm ? mm[1] : null;
}
async function remoteVersion(ms) {
  const ctl = new AbortController();
  const t = setTimeout(() => ctl.abort(), ms);
  try {
    const r = await fetch("./inti.js?cek=" + Date.now(), { cache: "no-store", signal: ctl.signal });
    if (!r.ok) return null;
    const mm = RX_VERSI.exec(await r.text());
    return mm ? mm[1] : null;
  } catch (e) {
    return null;
  } finally {
    clearTimeout(t);
  }
}

// ---- siapkan permainan: lengkapi simpanan aktif (hanya yang belum ada) ----
// Satu putaran: unduh file yang belum ada di simpanan aktif. Mengembalikan jumlah file yang gagal.
async function satuPutaran(withProgress) {
  const m = await readMeta();
  if (!m.active) { m.active = "pp-init"; await writeMeta(m); }
  const cache = await caches.open(m.active);
  const total = CORE.length;
  let done = 0, gagal = 0;
  if (withProgress) await broadcast({ type: "precache", done, total, gagal });
  await Promise.all(
    CORE.map(async url => {
      let ok = false;
      try {
        if (await cache.match(url)) ok = true;
        else {
          const res = await fetch(new Request(url, { cache: "reload" }));
          if (res.ok) { await cache.put(url, res); ok = true; }
        }
      } catch (e) {}
      // progres hanya naik untuk file yang benar-benar tersedia
      if (ok) done++; else gagal++;
      if (withProgress) await broadcast({ type: "precache", done, total, gagal });
    })
  );
  return gagal;
}

// Saat install: satu putaran saja (install tidak boleh menggantung karena file yang gagal).
async function ensureActive(withProgress) {
  return satuPutaran(withProgress);
}

// Persiapan bertahap: hanya satu proses dalam satu waktu. Coba ulang file yang gagal sampai 20 kali.
let sedangPersiapan = null;
function persiapanBertahap(withProgress) {
  if (!sedangPersiapan) {
    sedangPersiapan = (async () => {
      try {
        for (let coba = 0; coba <= 20; coba++) {
          const gagal = await satuPutaran(withProgress);
          if (!gagal) break;
          await new Promise(r => setTimeout(r, Math.min(30000, 3000 * (coba + 1))));
        }
      } finally {
        sedangPersiapan = null;
      }
    })();
  }
  return sedangPersiapan;
}

// ---- unduh versi baru di belakang ke simpanan terpisah ----
async function unduhDiBelakang(rv) {
  const m = await readMeta();
  const cur = await versionOf(m.active);
  if (rv === cur) return;
  const nama = "pp-" + rv;
  if (m.pending === nama) return;
  const cache = await caches.open(nama);
  let ok = true;
  await Promise.all(
    CORE.map(async url => {
      try {
        if (!(await cache.match(url))) {
          const res = await fetch(new Request(url, { cache: "reload" }));
          if (!res.ok) throw new Error("gagal");
          await cache.put(url, res);
        }
      } catch (e) { ok = false; }
    })
  );
  if (!ok) return; // dicoba lagi di pembukaan berikutnya (file yang sudah terunduh tidak diunduh ulang)
  if ((await versionOf(nama)) !== rv) { await caches.delete(nama); return; }
  const m2 = await readMeta();
  const lamaPending = m2.pending;
  m2.pending = nama;
  await writeMeta(m2);
  if (lamaPending && lamaPending !== nama) caches.delete(lamaPending);
}

let sedangCek = null;
function cekDanSiapkan() {
  if (!sedangCek) {
    sedangCek = (async () => {
      try {
        await broadcast({ type: "precache", done: 0, total: CORE.length });
        const rv = await remoteVersion(2500);
        await persiapanBertahap(true);
        if (rv) await unduhDiBelakang(rv);
      } catch (e) {
      } finally {
        sedangCek = null;
      }
    })();
  }
  return sedangCek;
}

self.addEventListener("message", event => {
  if (event.data && event.data.type === "check") event.waitUntil(cekDanSiapkan());
});

self.addEventListener("install", event => {
  event.waitUntil(ensureActive(true));
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    (async () => {
      const m = await readMeta();
      const simpan = [META, m.active, m.pending, SUARA];
      const keys = await caches.keys();
      await Promise.all(keys.filter(k => !simpan.includes(k)).map(k => caches.delete(k)));
      await self.clients.claim();
    })()
  );
});

// ---- melayani permintaan: selalu dari satu simpanan aktif ----
async function rangeFrom(cache, req) {
  let res = await cache.match(req.url);
  if (!res) {
    try {
      const full = await fetch(req.url);
      if (!full.ok) return full;
      await cache.put(req.url, full.clone());
      res = full;
    } catch (err) {
      return Response.error();
    }
  }
  const buf = await res.clone().arrayBuffer();
  const size = buf.byteLength;
  const m = /bytes=(\d*)-(\d*)/.exec(req.headers.get("range") || "");
  let start = 0;
  let end = size - 1;
  if (m) {
    if (m[1] !== "") {
      start = parseInt(m[1], 10);
      if (m[2] !== "") end = parseInt(m[2], 10);
    } else if (m[2] !== "") {
      start = Math.max(0, size - parseInt(m[2], 10));
    }
  }
  end = Math.min(end, size - 1);
  if (start > end) {
    return new Response(null, { status: 416, headers: { "Content-Range": `bytes */${size}` } });
  }
  return new Response(buf.slice(start, end + 1), {
    status: 206,
    headers: {
      "Content-Type": res.headers.get("Content-Type") || "audio/mpeg",
      "Content-Range": `bytes ${start}-${end}/${size}`,
      "Content-Length": String(end - start + 1)
    }
  });
}

async function layani(req) {
  if (req.mode === "navigate") await promote(); // pembukaan aplikasi baru: pakai versi baru yang sudah siap
  const m = await readMeta();
  if (!m.active) {
    try { return await fetch(req); } catch (e) { return Response.error(); }
  }
  const cache = await caches.open(m.active);
  if (req.headers.has("range")) return rangeFrom(cache, req);
  let res = await cache.match(req.url);
  if (!res && req.mode === "navigate") res = await cache.match("./index.html");
  if (res) return res;
  try {
    const net = await fetch(req);
    if (net.ok) cache.put(req.url, net.clone());
    return net;
  } catch (e) {
    return Response.error();
  }
}

// Rekaman tidak pernah berubah isinya (cukup diunduh sekali). Daftarnya dicek ke internet dulu, karena bertambah tiap hari.
async function layaniSuara(req, url) {
  const c = await caches.open(SUARA), alamat = url.origin + url.pathname, daftar = url.pathname.endsWith(".json");
  if (!daftar) { const ada = await c.match(alamat); if (ada) return ada; }
  try {
    const ctl = new AbortController(), t = setTimeout(() => ctl.abort(), daftar ? 4000 : 60000);
    const net = await fetch(alamat, { cache: daftar ? "no-store" : "default", signal: ctl.signal });
    if (net.ok) { const b = await net.blob(); clearTimeout(t); const h = { headers: { "Content-Type": net.headers.get("Content-Type") || "application/octet-stream" } }; await c.put(alamat, new Response(b, h)); return new Response(b, h); }
    clearTimeout(t);
    return (daftar && (await c.match(alamat))) || net;
  } catch (e) { return (await c.match(alamat)) || Response.error(); }
}

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes("/uji-suara/")) return;             // halaman uji bukan bagian game: langsung dari internet
  if (url.pathname.includes("/suara/")) return event.respondWith(layaniSuara(req, url));
  event.respondWith(layani(req));
});
