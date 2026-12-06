// Service worker Petualangan Pintar
// - File kode (html/js/css/json): ambil dari GitHub dulu bila ada internet, simpan salinan untuk offline.
// - Gambar & musik: tampilkan salinan tersimpan dulu, perbarui diam-diam di belakang.
// - Permintaan "Range" (dipakai iPhone untuk memutar mp3) dilayani dari cache agar musik tetap jalan.
// Tidak perlu mengganti nomor versi setiap kali memperbarui file di GitHub.

const CACHE_NAME = "petualangan-pintar-v5";

const CORE = [
  "./",
  "./index.html",
  "./style.css",
  "./app.js",
  "./data-kata.js",
  "./data-angka.js",
  "./data-kategori.js",
  "./ucapan.js",
  "./manifest.json",
  "./icon.png",
  "./icon-192.png",
  "./musik-menu-ceria.mp3",
  "./musik-belajar-tenang.mp3",
  "./musik-tangkap-semangat.mp3"
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(cache =>
      Promise.allSettled(CORE.map(url => cache.add(new Request(url, { cache: "reload" }))))
    )
  );
  self.skipWaiting();
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches
      .keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

async function networkFirst(req, event) {
  const cache = await caches.open(CACHE_NAME);
  const netPromise = fetch(req.url, { cache: "no-cache" }).then(res => {
    if (res.ok) cache.put(req.url, res.clone());
    return res;
  });
  netPromise.catch(() => {});
  event.waitUntil(netPromise.catch(() => {}));

  try {
    // Jika internet lambat (>3 detik), pakai salinan tersimpan supaya anak tidak menunggu
    return await Promise.race([
      netPromise,
      new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), 3000))
    ]);
  } catch (err) {
    const cached =
      (await cache.match(req.url)) ||
      (req.mode === "navigate" ? await cache.match("./index.html") : undefined);
    if (cached) return cached;
    return netPromise;
  }
}

async function staleWhileRevalidate(req, event) {
  const cache = await caches.open(CACHE_NAME);
  const cached = await cache.match(req.url);
  const netPromise = fetch(req.url, { cache: "no-cache" })
    .then(res => {
      if (res.ok) cache.put(req.url, res.clone());
      return res;
    })
    .catch(() => null);
  event.waitUntil(netPromise);
  if (cached) return cached;
  return (await netPromise) || Response.error();
}

async function rangeResponse(req, event) {
  const cache = await caches.open(CACHE_NAME);
  let res = await cache.match(req.url);

  if (res) {
    event.waitUntil(
      fetch(req.url, { cache: "no-cache" })
        .then(fresh => {
          if (fresh.ok) cache.put(req.url, fresh.clone());
        })
        .catch(() => {})
    );
  } else {
    try {
      const full = await fetch(req.url, { cache: "no-cache" });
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

self.addEventListener("fetch", event => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.headers.has("range")) {
    event.respondWith(rangeResponse(req, event));
    return;
  }

  const isCode =
    req.mode === "navigate" ||
    url.pathname.endsWith("/") ||
    /\.(html|js|css|json)$/i.test(url.pathname);

  event.respondWith(isCode ? networkFirst(req, event) : staleWhileRevalidate(req, event));
});
