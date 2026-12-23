// =====================================================================
// GAME 6: GAMBAR HIDUP (mewarnai)
// Galeri (6 dunia) -> dunia (5 gambar, makin rumit) -> mewarnai -> dunia hidup.
// Satu dunia diisi semua koleksi dari dunia itu, tiap gambar bergerak dengan caranya sendiri.
// Data gambar, dunia, kunci, dan cara gerak ada di data-gambar.js.
// Koleksi bisa dijual di Toko Lukisan Panda (dibayar bintang); kesayangan tidak bisa dijual.
// Simpanan: pp_gambar_v1 [{id, t, png, f: kesayangan}], pp_gambar_hitung_v1 (hitungan untuk kunci).
// =====================================================================
(function () {
  "use strict";
  const SZ = 512, U = SZ / 100, KEY = "pp_gambar_v1", PER_DUNIA = 8, KESAYANGAN = 2, MAKS_HURUF = 2000000, BRUSH = 9;
  const COLORS = [
    ["merah", "#ef4444"], ["jingga", "#f97316"], ["kuning", "#facc15"], ["hijau", "#22c55e"], ["biru", "#3b82f6"],
    ["ungu", "#a855f7"], ["merah muda", "#f472b6"], ["cokelat", "#92400e"], ["hitam", "#1f2937"], ["biru muda", "#38bdf8"],
    ["abu-abu", "#9ca3af"], ["hijau muda", "#a3e635"]
  ];
  const NUM = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas", "dua belas"];
  const ARTS = GAMBAR_ARTS, DUNIA = GAMBAR_DUNIA, TYPES = Object.keys(ARTS);
  const duniaDari = t => DUNIA.find(d => d.id === ARTS[t].dunia);

  // ---------------- KUNCI GAMBAR ----------------
  // Gambar baru terbuka setelah gambar tertentu selesai diwarnai sekian kali.
  // Hitungan disimpan terpisah dari Koleksiku (Koleksiku hanya memuat yang terbaru di tiap dunia).
  const HKEY = "pp_gambar_hitung_v1";
  function loadHitung() {
    try {
      const h = JSON.parse(localStorage.getItem(HKEY) || "null");
      if (h && typeof h === "object") return h;
    } catch (e) {}
    const h = {};
    loadAll().forEach(x => { h[x.t] = (h[x.t] || 0) + 1; });
    try { localStorage.setItem(HKEY, JSON.stringify(h)); } catch (e) {}
    return h;
  }
  function addHitung(t) {
    const h = loadHitung(); h[t] = (h[t] || 0) + 1;
    try { localStorage.setItem(HKEY, JSON.stringify(h)); } catch (e) {}
  }
  const jenisSelesai = (h = loadHitung()) => TYPES.filter(t => h[t] > 0).length;
  const duniaBuka = (d, h = loadHitung()) => jenisSelesai(h) >= (d.butuh || 0) || d.isi.some(([t]) => h[t] > 0);
  // yang pernah diwarnai tidak pernah terkunci lagi, walau aturan kunci berubah
  const isOpen = (t, h = loadHitung()) => h[t] > 0 || (duniaBuka(duniaDari(t), h) && Object.entries(ARTS[t].syarat || {}).every(([k, n]) => (h[k] || 0) >= n));

  // ---------------- PERSIAPAN GAMBAR ----------------
  const scratch = document.createElement("canvas").getContext("2d");
  const RECT = "M-1 -1H101V101H-1Z";
  function prep(a) {
    if (a.ready) return;
    a.ready = true;
    a.parts.forEach(p => { p.path = new Path2D(p.d); p.hole = new Path2D(RECT); p.hole.addPath(p.path); });
    // siluet seluruh gambar. Tiap bagian diisi sendiri: kalau digabung jadi satu path,
    // tumpang tindih yang berlawanan arah putar menjadi bolong.
    a.siluet = document.createElement("canvas"); a.siluet.width = a.siluet.height = SZ;
    const sg = a.siluet.getContext("2d"); sg.scale(U, U); sg.fillStyle = "#fff";
    a.parts.forEach(p => sg.fill(p.path));
    // bagian yang menutupi (urutan di atas)
    a.parts.forEach((p, i) => { p.above = a.parts.slice(i + 1); });
    // titik uji (hanya bagian yang terlihat) untuk tantangan warna
    scratch.setTransform(U, 0, 0, U, 0, 0);
    a.parts.forEach(p => {
      p.probes = [];
      for (let x = 2; x < 98; x += 3) for (let y = 2; y < 98; y += 3) {
        if (!scratch.isPointInPath(p.path, x * U, y * U)) continue;
        if (p.above.some(q => scratch.isPointInPath(q.path, x * U, y * U))) continue;
        p.probes.push([x, y]);
      }
    });
    // lapisan garis
    const c = document.createElement("canvas");
    c.width = c.height = SZ;
    const g = c.getContext("2d");
    g.scale(U, U);
    g.lineWidth = 1.7; g.lineJoin = "round"; g.lineCap = "round"; g.strokeStyle = "#1f2937";
    a.parts.forEach(p => {
      g.save();
      p.above.forEach(q => g.clip(q.hole, "evenodd"));
      g.stroke(p.path);
      g.restore();
    });
    g.lineWidth = 1.5;
    a.decor(g);
    a.outline = c;
  }
  function clipPart(g, p) {
    g.clip(p.path);
    p.above.forEach(q => g.clip(q.hole, "evenodd"));
  }

  // ---------------- PENYIMPANAN ----------------
  function loadAll() {
    try { const a = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(a) ? a.filter(x => x && ARTS[x.t]) : []; } catch (e) { return []; }
  }
  // Tiap dunia memuat paling banyak PER_DUNIA gambar. Kalau penuh, anak diminta menjual satu
  // sebelum mewarnai lagi (lihat TOKO), jadi tidak ada gambar yang hilang sendiri.
  // Batas huruf hanya pengaman jatah simpanan browser: 48 gambar yang dihias penuh masih di bawahnya.
  function saveAll(a) {
    const n = {};
    a = a.filter(x => (n[ARTS[x.t].dunia] = (n[ARTS[x.t].dunia] || 0) + 1) <= PER_DUNIA);
    let s = JSON.stringify(a);
    while (a.length > 1 && s.length > MAKS_HURUF) { a.pop(); s = JSON.stringify(a); }
    try { localStorage.setItem(KEY, s); } catch (e) { if (a.length > 1) { a.pop(); saveAll(a); } }
  }
  // Gambar yang penuh hiasan terlalu besar sebagai PNG: disimpan sebagai JPEG berlatar putih (tampilannya sama karena
  // makeSprite selalu mengalasi putih), l = semua bagian diwarnai, karena JPEG tidak menyimpan bagian yang kosong.
  function berkas(c, a) {
    const png = c.toDataURL("image/png");
    if (png.length < 30000) return { png };
    const j = newCanvas(c.width), g = j.getContext("2d");
    g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.width); g.drawImage(c, 0, 0);
    return { png: j.toDataURL("image/jpeg", 0.85), l: lengkap(a, c) ? 1 : 0 };
  }
  const milik = id => loadAll().filter(x => ARTS[x.t].dunia === id);
  const penuh = id => milik(id).length >= PER_DUNIA;
  const imgOf = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  function newCanvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h || w; return c; }
  // Gambar jadi (bagian gambar saja, latar transparan)
  function makeSprite(type, paint, size = 384) {
    const a = ARTS[type]; prep(a);
    const c = newCanvas(size), g = c.getContext("2d");
    g.drawImage(a.siluet, 0, 0, size, size);
    g.globalCompositeOperation = "source-atop"; g.drawImage(paint, 0, 0, size, size);
    g.globalCompositeOperation = "source-over";
    g.drawImage(a.outline, 0, 0, size, size);
    return c;
  }
  async function spriteOf(item) {
    const img = await imgOf(item.png);
    if (!img) return null;
    const p = newCanvas(SZ); p.getContext("2d").drawImage(img, 0, 0, SZ, SZ);
    return { id: item.id, type: item.t, sprite: makeSprite(item.t, p) };
  }

  // ---------------- STATE ----------------
  let stage, tok, raf = 0, cleanup = null;
  function teardown() {
    cancelAnimationFrame(raf); raf = 0;
    if (cleanup) { cleanup(); cleanup = null; }
  }
  function say(text, speak = text) {
    const b = stage.querySelector("#wr-say");
    if (b) {
      b.textContent = text; b._speak = speak;
      b.classList.remove("faded");
      clearTimeout(b._f);
      b._f = setTimeout(() => b.classList.add("faded"), 4500);
    }
    return PP.speak(speak);
  }
  function sayBox() {
    const b = PP.el("button", "wr-say", "");
    b.id = "wr-say";
    PP.tap(b, () => b._speak && PP.speak(b._speak));
    return b;
  }

  // ---------------- GALERI: 6 LUKISAN DUNIA ----------------
  let kembali = null;
  function layar(nama, balik) {
    teardown(); tok = PP.newRound();
    document.body.dataset.dunia = nama;
    kembali = balik;
    stage.innerHTML = "";
    PP.renderTop();
  }
  function start(el) { stage = el; galeri(); }
  function galeri() {
    layar("galeri", null);
    const myTok = tok, h = loadHitung(), n = jenisSelesai(h);
    stage.appendChild(sayBox());
    const list = PP.el("div", "gl-dinding");
    stage.appendChild(list);
    DUNIA.forEach(d => {
      const buka = duniaBuka(d, h), jadi = d.isi.filter(([t]) => h[t] > 0).length;
      const b = PP.el("button", "gl-bingkai" + (buka ? "" : " kunci"));
      const c = newCanvas(360, 210);
      b.append(c, PP.el("span", "gl-nama", `${d.icon} ${d.nama} <small>${buka ? `${jadi}/${d.isi.length}` : `🔒 ${Math.min(n, d.butuh)}/${d.butuh} gambar`}</small>`));
      latar(c.getContext("2d"), d.id, 360, 210);
      isiDunia(d.id, null, 5).then(sp => { if (PP.alive(myTok)) foto(c.getContext("2d"), sp, d, 360, 210); });
      PP.tap(b, () => {
        if (buka) { PP.sfx.pop(); dunia(d); return; }
        PP.sfx.tap();
        say(`Warnai ${d.butuh} gambar berbeda dulu`, `${d.nama} masih terkunci. Warnai ${NUM[d.butuh]} gambar yang berbeda dulu. Sekarang baru ${NUM[n] || n}.`);
      });
      list.appendChild(b);
    });
    if (loadAll().length) {
      const k = PP.el("button", "wr-btn wr-coll", "🏪 Koleksi & Toko");
      PP.tap(k, () => { PP.sfx.tap(); toko(); });
      stage.appendChild(k);
    }
    say("Mau ke dunia mana?");
  }
  // susun beberapa gambar di lukisan kecil (diam)
  function foto(g, sp, d, W, H) {
    sp.forEach((s, i) => {
      const a = ARTS[s.type], tanah = ["lantai", "jalan", "lompat", "mobil"].includes(a.gerak), w = W * 0.25 * (0.7 + a.ukuran), h = w * a.box[3] / a.box[2], k = s.sprite.width / 100;
      const hh = Math.min(h, H * 0.52), ww = hh * a.box[2] / a.box[3];
      const x = W * (0.16 + i * 0.17), y = tanah ? H * (i % 2 ? 0.93 : 0.82) - hh : H * (i % 2 ? 0.16 : 0.36);
      g.drawImage(s.sprite, a.box[0] * k, a.box[1] * k, a.box[2] * k, a.box[3] * k, x - ww / 2, y, ww, hh);
    });
  }

  // ---------------- SATU DUNIA: PILIH GAMBAR ----------------
  function dunia(d) {
    layar("gl-" + d.id, galeri);
    const myTok = tok, hit = loadHitung();
    stage.appendChild(sayBox());
    const punya = milik(d.id).length > 0;
    const atas = PP.el("button", "gl-bingkai gl-besar"), c = newCanvas(720, 330);
    latar(c.getContext("2d"), d.id, 720, 330);
    atas.append(c, PP.el("span", "gl-nama", (punya ? "▶ Masuk " + d.nama : `${d.icon} ${d.nama}`) + ` <small>🖼️ ${milik(d.id).length}/${PER_DUNIA}</small>`));
    isiDunia(d.id, null, 5).then(sp => { if (PP.alive(myTok)) foto(c.getContext("2d"), sp, d, 720, 330); });
    PP.tap(atas, () => { PP.sfx.pop(); if (punya) masukDunia(d); else say("Warnai satu gambar dulu yuk!"); });
    stage.appendChild(atas);
    const row = PP.el("div", "wr-pick");
    d.isi.forEach(([t]) => {
      const a = ARTS[t]; prep(a);
      const open = isOpen(t, hit);
      const b = PP.el("button", "wr-card" + (open ? "" : " kunci"), "");
      const c = newCanvas(160); const g = c.getContext("2d");
      g.fillStyle = "#fff"; g.fillRect(0, 0, 160, 160); g.drawImage(a.outline, 0, 0, 160, 160);
      b.appendChild(c);
      b.appendChild(PP.el("b", "", a.nama));
      if (open) {
        b.appendChild(PP.el("small", "wr-tk", "⭐".repeat(a.tingkat)));
        if (hit[t]) b.appendChild(PP.el("em", "wr-jml", "✔ " + hit[t]));
        PP.tap(b, () => {
          PP.sfx.pop();
          if (penuh(d.id)) { toko(d, t); return; }
          PP.speak(a.nama); showColoring(t);
        });
      } else {
        const need = Object.entries(a.syarat);
        b.appendChild(PP.el("span", "wr-lock", "🔒"));
        b.appendChild(PP.el("small", "wr-need", need.map(([k, n]) => `${ARTS[k].icon} ${Math.min(hit[k] || 0, n)}/${n}`).join(" ")));
        PP.tap(b, () => {
          PP.sfx.tap();
          PP.speak("Warnai " + need.map(([k, n]) => `${NUM[n] || n} ${ARTS[k].noun}`).join(" dan ") + " dulu yuk!");
        });
      }
      row.appendChild(b);
    });
    stage.appendChild(row);
    say("Mau mewarnai apa?");
  }
  // gambar milik satu dunia: usahakan jenisnya beragam, yang terbaru didahulukan
  async function isiDunia(id, kecuali, maks) {
    const semua = loadAll().filter(x => ARTS[x.t].dunia === id && x.id !== kecuali), ada = new Set();
    const dulu = semua.filter(x => !ada.has(x.t) && ada.add(x.t)), sisa = semua.filter(x => !dulu.includes(x));
    return (await Promise.all(dulu.concat(sisa).slice(0, maks).map(spriteOf))).filter(Boolean);
  }
  async function masukDunia(d) {
    const t = tok, sp = await isiDunia(d.id, null, PER_DUNIA);
    if (PP.alive(t) && sp.length) showScene(d, sp);
  }

  // ---------------- KUAS HIAS ----------------
  // Hiasan yang tidak bisa dibuat Isi. Warnanya mengikuti warna yang dipilih (pelangi berwarna sendiri);
  // bintang, polkadot, dan garis diberi putih supaya tetap kelihatan di atas warna yang sama.
  const KUAS = [["pelangi", "Kuas pelangi"], ["bintang", "Kuas bintang"], ["polkadot", "Kuas polkadot"], ["garis", "Kuas garis-garis"], ["biasa", "Kuas biasa"]];
  const JARAK = { bintang: 11, polkadot: 7.5, garis: 3 };
  const goresBaru = () => ({ d: 0, sisa: 0, n: 0 });
  function cap(g, kuas, hex, x, y, arah, n) {
    if (kuas === "polkadot") {
      const sisi = n % 2 ? 3.4 : -3.4, q = n % 3 ? 2.1 : 2.9;
      g.beginPath(); g.arc(x - Math.sin(arah) * sisi, y + Math.cos(arah) * sisi, q, 0, 7);
    } else {
      const q = n % 2 ? 3.6 : 5, a0 = n * 0.7;
      g.beginPath();
      for (let i = 0; i < 10; i++) { const a = a0 + i * Math.PI / 5, k = i % 2 ? q * 0.48 : q; g[i ? "lineTo" : "moveTo"](x + Math.cos(a) * k, y + Math.sin(a) * k); }
      g.closePath();
    }
    g.lineWidth = 1.7; g.lineJoin = "round"; g.strokeStyle = "#fff"; g.stroke();
    g.fillStyle = hex; g.fill();
  }
  // satu ruas goresan dari p1 ke p2 (satuan 0..100). st menyimpan jarak supaya coraknya menyambung antar ruas.
  function gores(g, kuas, hex, p1, p2, st) {
    const dx = p2.x - p1.x, dy = p2.y - p1.y, L = Math.hypot(dx, dy), arah = Math.atan2(dy, dx), awal = st.d === 0 && st.n === 0;
    if (kuas === "biasa" || kuas === "pelangi") {
      g.lineWidth = BRUSH; g.lineCap = g.lineJoin = "round";
      const m = kuas === "biasa" ? 1 : Math.max(1, Math.ceil(L / 1.5));
      for (let i = 0; i < m; i++) {
        g.strokeStyle = kuas === "biasa" ? hex : `hsl(${Math.round((st.d + L * i / m) * 6) % 360} 90% 58%)`;
        g.beginPath(); g.moveTo(p1.x + dx * i / m, p1.y + dy * i / m); g.lineTo(p1.x + dx * (i + 1) / m + 0.02, p1.y + dy * (i + 1) / m); g.stroke();
      }
      st.d += L; st.n++;
      return;
    }
    const J = JARAK[kuas];
    if (awal && kuas !== "garis") { cap(g, kuas, hex, p1.x, p1.y, arah, st.n++); st.sisa = J; }
    if (awal && kuas === "garis" && L < 0.01) { g.fillStyle = "#fff"; g.fillRect(p1.x - 4.5, p1.y - 4.5, 9, 9); g.fillStyle = hex; g.fillRect(p1.x - 4.5, p1.y - 4.5, 3, 9); g.fillRect(p1.x + 1.5, p1.y - 4.5, 3, 9); return; }
    let t = awal && kuas === "garis" ? 0 : st.sisa;
    for (; t <= L; t += J) {
      const x = p1.x + dx * t / L, y = p1.y + dy * t / L;
      if (kuas === "garis") { g.save(); g.translate(x, y); g.rotate(arah); g.fillStyle = st.n++ % 2 ? "#fff" : hex; g.fillRect(-J / 2 - 0.2, -BRUSH / 2, J + 0.4, BRUSH); g.restore(); }
      else cap(g, kuas, hex, x, y, arah, st.n++);
    }
    st.sisa = t - L; st.d += L;
  }

  // ---------------- MEWARNAI ----------------
  function showColoring(type) {
    const d0 = duniaDari(type);
    layar("gl-" + d0.id, () => dunia(d0));
    const a = ARTS[type]; prep(a);
    const nTantang = Math.min(5, 2 + a.tingkat), lama = loadHitung()[type] || 0;   // makin rumit, makin banyak tantangan
    const wrap = PP.el("div", "wr-wrap", "");
    wrap.appendChild(sayBox());
    const board = PP.el("div", "wr-board", "");
    const view = newCanvas(SZ); view.id = "wr-view";
    board.appendChild(view);
    wrap.appendChild(board);
    const done = PP.el("button", "wr-done", "✅");
    wrap.appendChild(done);
    stage.appendChild(wrap);
    const dock = PP.el("div", "wr-dock", "");
    const tools = PP.el("div", "wr-tools", `
      <button data-m="isi" class="on">🪣<small>Isi</small></button>
      <button data-m="hias">🖌️<small>Hias</small></button>
      <button data-m="hapus">🧽<small>Hapus</small></button>
      <button data-m="ulang">🗑️<small>Ulang</small></button>`);
    const pal = PP.el("div", "wr-pal", "");
    COLORS.forEach(([n, hex], i) => {
      const s = PP.el("button", "wr-sw" + (i === 4 ? " on" : ""), "");
      s.style.background = hex; s.dataset.i = i;
      pal.appendChild(s);
    });
    // rak kuas muncul di bawah gambar hanya saat Hias dipilih
    const rak = PP.el("div", "wr-kuas");
    KUAS.forEach(([id]) => { const b = PP.el("button"), c = newCanvas(120, 88); b.dataset.k = id; b.appendChild(c); rak.appendChild(b); });
    wrap.appendChild(rak);
    dock.appendChild(tools); dock.appendChild(pal);
    stage.appendChild(dock);

    const paint = newCanvas(SZ), pg = paint.getContext("2d"), vg = view.getContext("2d");
    let mode = "isi", kuas = "pelangi", gs = goresBaru(), ci = 4, drawing = false, lastPt = null, ch = null, chDone = 0, stars = 0, busy = false, lastTs = 0;
    const sudah = new Set();
    const myTok = tok;
    // jendela pandang (satuan 0..100) yang meluncur ke bagian yang sedang ditantang
    // kanvas memenuhi kotak; 1 satuan = K piksel layar (sisi pendek = 100 satuan)
    const BW = Math.max(1, board.clientWidth), BH = Math.max(1, board.clientHeight);
    const dprV = Math.min(2, window.devicePixelRatio || 1);
    view.width = Math.round(BW * dprV); view.height = Math.round(BH * dprV);
    const K = Math.min(BW, BH) / 100;
    const FULL_W = BW / K, FULL_H = BH / K;
    const win = { x0: (100 - FULL_W) / 2, y0: (100 - FULL_H) / 2, w: FULL_W, h: FULL_H };
    const tgt = Object.assign({}, win);

    function fitTarget() {
      if (ch && ch.part.probes.length) {
        const xs = ch.part.probes.map(p => p[0]), ys = ch.part.probes.map(p => p[1]);
        const minx = Math.min(...xs), maxx = Math.max(...xs), miny = Math.min(...ys), maxy = Math.max(...ys);
        const span = Math.max(maxx - minx, maxy - miny) + 12;
        const ws = Math.min(FULL_W, Math.max(45, span / 0.7));
        const hs = ws * FULL_H / FULL_W;
        const cx = (minx + maxx) / 2, cy = (miny + maxy) / 2;
        tgt.w = ws; tgt.h = hs;
        tgt.x0 = cx - ws / 2; tgt.y0 = cy - hs / 2;
      } else Object.assign(tgt, { x0: (100 - FULL_W) / 2, y0: (100 - FULL_H) / 2, w: FULL_W, h: FULL_H });
    }
    function pt(e) {
      const r = view.getBoundingClientRect();
      return { x: win.x0 + (e.clientX - r.left) / r.width * win.w, y: win.y0 + (e.clientY - r.top) / r.height * win.h };
    }
    function stroke(p1, p2, erase) {
      pg.save(); pg.scale(U, U);
      if (erase) {
        pg.lineWidth = BRUSH; pg.lineCap = "round"; pg.lineJoin = "round";
        pg.globalCompositeOperation = "destination-out";
        pg.beginPath(); pg.moveTo(p1.x, p1.y); pg.lineTo(p2.x + 0.02, p2.y); pg.stroke();
      } else {
        gores(pg, kuas, COLORS[ci][1], p1, p2, gs);
        pg.globalCompositeOperation = "destination-in"; pg.drawImage(a.siluet, 0, 0, 100, 100);   // hiasan di luar gambar dibuang
      }
      pg.restore();
    }
    function gambarRak() {
      rak.classList.toggle("tampak", mode === "hias");
      rak.querySelectorAll("button").forEach(b => {
        b.classList.toggle("on", b.dataset.k === kuas);
        const g = b.firstChild.getContext("2d"), st = goresBaru();
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 120, 88); g.scale(4.3, 4.3);
        let q = { x: 5, y: 13.4 };
        for (let i = 1; i <= 12; i++) { const n = { x: 5 + i * 1.55, y: 10.2 + Math.cos(i / 12 * 6.28) * 3.2 }; gores(g, b.dataset.k, COLORS[ci][1], q, n, st); q = n; }
      });
    }
    function pakai(m) {
      mode = m;
      tools.querySelectorAll("button").forEach(x => x.classList.toggle("on", x.dataset.m === m));
      gambarRak();
    }
    function fillAt(p) {
      scratch.setTransform(U, 0, 0, U, 0, 0);
      for (let i = a.parts.length - 1; i >= 0; i--) {
        const part = a.parts[i];
        if (!scratch.isPointInPath(part.path, p.x * U, p.y * U)) continue;
        pg.save(); pg.scale(U, U); clipPart(pg, part);
        pg.fillStyle = COLORS[ci][1]; pg.fillRect(0, 0, 100, 100);
        pg.restore();
        PP.sfx.pop();
        return true;
      }
      return false;
    }
    function hexRgb(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
    function chMatch() {
      if (!ch) return false;
      const d = pg.getImageData(0, 0, SZ, SZ).data, [r, g, b] = hexRgb(COLORS[ch.ci][1]);
      let ok = 0;
      ch.part.probes.forEach(([x, y]) => {
        const i = (((y * U) | 0) * SZ + ((x * U) | 0)) * 4;
        if (d[i + 3] > 200 && Math.abs(d[i] - r) + Math.abs(d[i + 1] - g) + Math.abs(d[i + 2] - b) < 90) ok++;
      });
      return ok / Math.max(1, ch.part.probes.length) > 0.5;
    }
    function nextChallenge() {
      if (chDone >= nTantang) {
        ch = null; fitTarget();
        pakai("hias");
        say("Yuk hias gambarmu!");
        return;
      }
      let cand = a.parts.filter(p => p.probes.length > 3 && !sudah.has(p));
      if (!cand.length) cand = a.parts.filter(p => p.probes.length > 3);
      const part = PP.pick(cand);
      sudah.add(part);
      let c; do { c = PP.rand(0, COLORS.length - 1); } while (["hitam", "cokelat", "abu-abu"].includes(COLORS[c][0]));
      ch = { part, ci: c };
      fitTarget();                                                   // warna yang benar sengaja tidak ditandai: anak mencari sendiri
      say(`🎯 Warnai ${part.n} dengan warna ${COLORS[c][0]}!`, `Warnai ${part.n} dengan warna ${COLORS[c][0]}!`);
    }
    function afterPaint() {
      if (!ch || busy) return;
      if (!chMatch()) return;
      busy = true;
      chDone++;
      PP.sfx.win(); PP.confetti(40);
      if (stars < 3 && lama < 3) { stars++; PP.addStar(1); PP.save(); PP.renderTop(); }
      const nm = PP.name();
      PP.speak(PP.pick(["Hebat!", "Pintar!", "Keren sekali!", nm ? `Bagus ${nm}!` : "Bagus!"]));
      ch = null; fitTarget();
      setTimeout(() => { if (PP.alive(myTok)) { busy = false; nextChallenge(); } }, 1500);
    }

    view.style.touchAction = "none";
    view.addEventListener("pointerdown", e => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.preventDefault();
      const p = pt(e);
      if (mode === "isi") { fillAt(p); afterPaint(); return; }
      drawing = true; lastPt = p; gs = goresBaru();
      try { view.setPointerCapture(e.pointerId); } catch (x) {}
      stroke(p, p, mode === "hapus");
    });
    view.addEventListener("pointermove", e => {
      if (!drawing) return;
      const p = pt(e);
      stroke(lastPt, p, mode === "hapus");
      lastPt = p;
    });
    const up = () => { if (drawing) { drawing = false; if (mode !== "hapus") afterPaint(); } };
    view.addEventListener("pointerup", up);
    view.addEventListener("pointercancel", up);

    tools.querySelectorAll("button").forEach(b => PP.tapNow(b, () => {
      const m = b.dataset.m;
      if (m === "ulang") { pg.clearRect(0, 0, SZ, SZ); PP.sfx.flip(); return; }
      PP.sfx.tap(); pakai(m);
    }));
    rak.querySelectorAll("button").forEach((b, i) => PP.tapNow(b, () => {
      kuas = b.dataset.k; gambarRak(); PP.sfx.tap();
      PP.speak(KUAS[i][1]);
    }));
    pal.querySelectorAll(".wr-sw").forEach(s => PP.tapNow(s, () => {
      ci = +s.dataset.i;
      pal.querySelectorAll(".wr-sw").forEach(x => x.classList.toggle("on", x === s));
      if (mode === "hapus") mode = "isi";
      else if (mode === "hias" && kuas === "pelangi") kuas = "biasa";          // pelangi tidak memakai warna pilihan
      pakai(mode);
      PP.sfx.tap();
      PP.speak(COLORS[ci][0]);
    }));

    PP.tap(done, async () => {
      if (!PP.alive(myTok) || busy) return;
      const d = pg.getImageData(0, 0, SZ, SZ).data;
      let any = false;
      for (let i = 3; i < d.length; i += 400) if (d[i] > 0) { any = true; break; }
      if (!any) { PP.sfx.wrong(); say("Warnai dulu yuk!"); return; }
      busy = true;
      PP.sfx.win(); PP.confetti(70);
      PP.addStar(1); PP.save(); PP.renderTop();
      const sebelum = TYPES.filter(t => isOpen(t)), dSebelum = DUNIA.filter(d => duniaBuka(d));
      addHitung(type);
      const baru = TYPES.filter(t => isOpen(t) && !sebelum.includes(t));
      const dBaru = DUNIA.filter(d => duniaBuka(d) && !dSebelum.includes(d)), kabar = dBaru.length ? dBaru.map(d => "Dunia " + d.nama) : baru.map(t => ARTS[t].nama);
      const small = newCanvas(256); small.getContext("2d").drawImage(paint, 0, 0, 256, 256);
      const id = Date.now();
      const all = loadAll();
      all.unshift(Object.assign({ id, t: type }, berkas(small, a)));
      saveAll(all);
      const nm = PP.name();
      const kabarBaru = kabar.length ? ` Hore! ${kabar.join(" dan ")} terbuka!` : "";
      PP.speak((nm ? `Bagus sekali ${nm}! Gambarmu jadi hidup!` : "Bagus sekali! Gambarmu jadi hidup!") + kabarBaru);
      if (kabar.length) { PP.confetti(120); PP.toast("🔓 Terbuka: " + kabar.join(", ")); }
      const sprite = makeSprite(type, paint);
      const others = await isiDunia(d0.id, id, PER_DUNIA - 1);
      if (!PP.alive(myTok)) return;
      showScene(d0, [{ type, sprite }].concat(others), kabarBaru ? 5200 : 3200);
    });

    function frame(ts) {
      raf = requestAnimationFrame(frame);
      const dt = lastTs ? Math.min(0.05, (ts - lastTs) / 1000) : 0.016;
      lastTs = ts;
      const k = Math.min(1, dt * 4);
      win.x0 += (tgt.x0 - win.x0) * k; win.y0 += (tgt.y0 - win.y0) * k;
      win.w += (tgt.w - win.w) * k; win.h += (tgt.h - win.h) * k;
      const f = view.width / win.w;
      vg.setTransform(1, 0, 0, 1, 0, 0);
      vg.fillStyle = "#fff"; vg.fillRect(0, 0, view.width, view.height);
      vg.setTransform(f, 0, 0, f, -win.x0 * f, -win.y0 * f);
      vg.drawImage(paint, 0, 0, 100, 100);
      vg.drawImage(a.outline, 0, 0, 100, 100);
      if (ch) {
        const al = 0.5 + 0.35 * Math.sin(ts / 220);
        vg.lineWidth = 3 / f; vg.strokeStyle = `rgba(249,115,22,${al})`;
        vg.stroke(ch.part.path);
      }
    }
    raf = requestAnimationFrame(frame);
    gambarRak();
    cleanup = () => {};
    say("Warnai gambarnya!");
    setTimeout(() => { if (PP.alive(myTok) && !ch) nextChallenge(); }, 1800);
  }

  // ---------------- KOLEKSI & TOKO LUKISAN PANDA ----------------
  // Harga: 1 bintang kalau baru sebagian diwarnai, sesuai tingkat gambar (1-5) kalau semua bagian diwarnai.
  // Hitungan kunci tidak berkurang saat gambar dijual.
  function lengkap(a, img) {
    const N = 200, c = newCanvas(N), g = c.getContext("2d", { willReadFrequently: true });
    g.drawImage(img, 0, 0, N, N);
    const px = g.getImageData(0, 0, N, N).data;
    return a.parts.every(p => p.probes.length < 4 || p.probes.filter(([x, y]) => px[(y * 2 * N + x * 2) * 4 + 3] > 150).length >= p.probes.length * 0.5);
  }
  async function harga(item) {
    const a = ARTS[item.t];
    prep(a);
    if (item.l !== undefined) return item.l ? a.tingkat : 1;
    const img = await imgOf(item.png);
    return img && lengkap(a, img) ? a.tingkat : 1;
  }
  const bintang = n => "⭐" + n;
  function kartuGambar(item, sisi) {
    const c = newCanvas(sisi), g = c.getContext("2d"), a = ARTS[item.t];
    spriteOf(item).then(s => {
      if (!s) return;
      const q = Math.min(sisi / a.box[2], sisi / a.box[3]) * 0.94, w = a.box[2] * q, h = a.box[3] * q, k = 3.84;
      g.drawImage(s.sprite, a.box[0] * k, a.box[1] * k, a.box[2] * k, a.box[3] * k, (sisi - w) / 2, (sisi - h) / 2, w, h);
    });
    return c;
  }
  // d = hanya satu dunia; lanjut = gambar yang tadi mau diwarnai tetapi dunianya penuh
  function toko(d, lanjut) {
    layar("toko", d ? () => dunia(d) : galeri);
    const myTok = tok;
    stage.appendChild(PP.el("div", "tk-atap", "<span>🐼</span><b>Toko Lukisan Panda</b>"));
    stage.appendChild(sayBox());
    const list = PP.el("div", "tk-rak");
    stage.appendChild(list);
    (d ? [d] : DUNIA).forEach(q => {
      const isi = milik(q.id);
      if (!isi.length) return;
      list.appendChild(PP.el("div", "tk-papan" + (isi.length >= PER_DUNIA ? " penuh" : ""), `${q.icon} ${q.nama} <small>${isi.length}/${PER_DUNIA}</small>`));
      const grid = PP.el("div", "wr-grid tk-grid");
      isi.forEach(item => {
        const b = PP.el("button", "wr-card small");
        b.append(kartuGambar(item, 140));
        const h = PP.el("span", "tk-harga", item.f ? "❤️" : "⭐");
        b.append(h);
        if (!item.f) harga(item).then(n => { if (PP.alive(myTok)) h.textContent = bintang(n); });
        PP.tap(b, () => { PP.sfx.pop(); lihatGambar(item, d, lanjut); });
        grid.appendChild(b);
      });
      list.appendChild(grid);
    });
    if (lanjut) say(`${d.nama} penuh! Jual satu dulu yuk`, `${d.nama} sudah penuh. Pilih satu gambar untuk dijual, supaya ada tempat untuk gambar baru.`);
    else say(list.children.length ? "Pilih gambarmu!" : "Belum ada gambar. Yuk mewarnai!");
  }
  async function lihatGambar(item, d, lanjut) {
    const balik = () => toko(d, lanjut && penuh(d.id) ? lanjut : undefined);
    layar("toko", balik);
    const myTok = tok, a = ARTS[item.t], n = await harga(item);
    if (!PP.alive(myTok)) return;
    stage.appendChild(sayBox());
    const meja = PP.el("div", "tk-meja"), lukisan = PP.el("div", "gl-bingkai tk-lukisan");
    lukisan.append(kartuGambar(item, 420), PP.el("span", "gl-nama", a.nama));
    meja.append(lukisan, PP.el("div", "tk-panda", "🐼"));
    const suka = PP.el("button", "tk-suka"), jual = PP.el("button", "pl-tombol utama tk-jual"), baris = PP.el("div", "pl-baris");
    const hidup = PP.el("button", "pl-tombol", "▶ Lihat"), simpan = PP.el("button", "pl-tombol", "📦 Simpan");
    baris.append(simpan, hidup);
    stage.append(meja, suka, jual, baris);
    let yakin = false, sibuk = false;
    const tampil = () => {
      suka.innerHTML = item.f ? "❤️ Kesayangan" : "🤍 Jadikan kesayangan";
      suka.classList.toggle("on", !!item.f);
      jual.innerHTML = item.f ? "❤️ Tidak dijual" : yakin ? `✅ Ya, jual ${bintang(n)}` : `💰 Jual ${bintang(n)}`;
      jual.classList.toggle("yakin", yakin); jual.classList.toggle("mati", !!item.f);
    };
    tampil();
    PP.tap(suka, () => {
      if (sibuk) return;
      const all = loadAll(), x = all.find(v => v.id === item.id);
      if (!x) return;
      if (!x.f && milik(a.dunia).filter(v => v.f).length >= KESAYANGAN) { PP.sfx.tap(); say(`Kesayangan paling banyak ${KESAYANGAN}`, `Kesayangan di dunia ini paling banyak ${NUM[KESAYANGAN]}. Lepas satu dulu, baru pilih yang ini.`); return; }
      if (x.f) delete x.f; else x.f = 1;
      item.f = x.f; saveAll(all); yakin = false; tampil(); PP.sfx.pop();
      say(item.f ? "Ini kesayanganmu!" : "Tidak jadi kesayangan");
    });
    PP.tap(jual, () => {
      if (sibuk) return;
      if (item.f) { PP.sfx.tap(); say("Ini kesayangan, tidak dijual"); return; }
      if (!yakin) { yakin = true; tampil(); PP.sfx.tap(); say(`Jual ${a.nama}? Ketuk sekali lagi`, `Panda mau membeli ${a.noun} ini, ${NUM[n]} bintang. Kalau mau, ketuk sekali lagi.`); return; }
      sibuk = true;
      saveAll(loadAll().filter(v => v.id !== item.id));
      PP.addStar(n); PP.save(); PP.renderTop();
      lukisan.classList.add("terjual"); meja.querySelector(".tk-panda").classList.add("senang");
      PP.sfx.win(); PP.confetti(50);
      [suka, jual, baris].forEach(x => { x.style.visibility = "hidden"; });
      say(`Terjual! ${bintang(n)}`, `Terjual! Kamu dapat ${NUM[n]} bintang. Terima kasih!`);
      setTimeout(() => {
        if (!PP.alive(myTok)) return;
        if (lanjut && !penuh(d.id)) showColoring(lanjut); else balik();
      }, 2800);
    });
    PP.tap(simpan, () => { if (sibuk) return; PP.sfx.tap(); balik(); });
    PP.tap(hidup, async () => {
      if (sibuk) return;
      PP.sfx.pop();
      const s0 = await spriteOf(item), lain = await isiDunia(a.dunia, item.id, PER_DUNIA - 1);
      if (s0 && PP.alive(myTok)) showScene(duniaDari(item.t), [s0].concat(lain));
    });
    say(`${a.nama}, harganya ${bintang(n)}`, `${a.nama}. Harganya ${NUM[n]} bintang. Mau dijual, atau disimpan?`);
  }

  // ---------------- LATAR DUNIA (digambar sekali, lalu dipakai ulang) ----------------
  function emoji(g, ch, x, y, size) {
    g.font = `${size}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#000"; g.fillText(ch, x, y);
  }
  const TANAH = { laut: 0.84, taman: 0.8, ternak: 0.42, safari: 0.42 };         // mulai daerah pijakan (bagian dari tinggi)
  const jalur = H => ({ atas: H * 0.42, tinggi: H * 0.15 });                       // jalan raya di kota
  function latar(g, id, W, H) {
    const isi = (warna, x = 0, y = 0, w = W, h = H) => { g.fillStyle = warna; g.fillRect(x, y, w, h); };
    const langit = (...w) => { const gr = g.createLinearGradient(0, 0, 0, H); w.forEach((c, i) => gr.addColorStop(i / (w.length - 1), c)); isi(gr); };
    const bukit = (warna, x, y, rx, ry) => { g.fillStyle = warna; g.beginPath(); g.ellipse(x * W, y * H, rx * W, ry * H, 0, 0, 7); g.fill(); };
    const S = Math.min(W / 390, H / 330);
    if (id === "laut") {
      langit("#7dd3fc", "#0ea5e9", "#075985");
      g.fillStyle = "rgba(255,255,255,.1)";
      [0.15, 0.45, 0.75].forEach(x => { g.beginPath(); g.moveTo(x * W, 0); g.lineTo((x + 0.1) * W, 0); g.lineTo((x - 0.05) * W, H * 0.8); g.lineTo((x - 0.25) * W, H * 0.8); g.fill(); });
      g.fillStyle = "#fde68a"; g.beginPath(); g.moveTo(0, H * 0.87); g.quadraticCurveTo(W * 0.25, H * 0.81, W * 0.5, H * 0.86); g.quadraticCurveTo(W * 0.78, H * 0.91, W, H * 0.84); g.lineTo(W, H); g.lineTo(0, H); g.fill();
      emoji(g, "🪸", W * 0.13, H * 0.85, 46 * S); emoji(g, "🪸", W * 0.88, H * 0.83, 54 * S); emoji(g, "🐚", W * 0.6, H * 0.93, 24 * S);
    } else if (id === "taman") {
      langit("#7dd3fc", "#e0f2fe", "#dcfce7");
      emoji(g, "☀️", W * 0.86, H * 0.1, 52 * S);
      bukit("#bbf7d0", 0.3, 0.95, 0.8, 0.28); bukit("#86efac", 0.85, 1, 0.8, 0.26); bukit("#4ade80", 0.2, 1.05, 0.9, 0.24);
      ["🌼", "🌷", "🌸", "🌻", "🌷", "🌼", "🌺", "🌻"].forEach((e, i) => emoji(g, e, (i + 0.5) / 8 * W, H * (i % 2 ? 0.86 : 0.8), 30 * S));
    } else if (id === "kota") {
      langit("#93c5fd", "#e0f2fe", "#dcfce7");
      const j = jalur(H), dasar = j.atas - 8;
      ["#f9a8d4", "#a5b4fc", "#fdba74", "#99f6e4", "#c4b5fd", "#fca5a5"].forEach((c, i) => {
        const w = W / 6, h = H * [0.2, 0.29, 0.17, 0.26, 0.21, 0.27][i];
        isi(c, i * w + 3, dasar - h, w - 6, h);
        g.fillStyle = "rgba(255,255,255,.75)";
        for (let y = dasar - h + 10 * S; y < dasar - 22 * S; y += 20 * S) for (let k = 0; k < 2; k++) g.fillRect(i * w + w * (0.24 + k * 0.32), y, w * 0.2, 11 * S);
      });
      [0.08, 0.41, 0.75].forEach(x => emoji(g, "🌳", x * W, dasar - 14 * S, 38 * S));
      const h = j.tinggi * 3 + 26;
      isi("#475569", 0, dasar, W, h); isi("#cbd5e1", 0, dasar, W, 5); isi("#cbd5e1", 0, dasar + h - 5, W, 5);
      isi("#4ade80", 0, dasar + h, W, H);
    } else if (id === "ternak") {
      langit("#7dd3fc", "#e0f2fe", "#dcfce7");
      emoji(g, "☀️", W * 0.14, H * 0.09, 48 * S);
      bukit("#bbf7d0", 0.25, 0.5, 0.6, 0.18); bukit("#86efac", 0.8, 0.5, 0.6, 0.15); isi("#86efac", 0, H * 0.45, W, H);
      const x = W * 0.74, y = H * 0.44, u = 78 * S;                              // lumbung merah
      isi("#ef4444", x - u * 0.7, y - u * 0.75, u * 1.4, u * 0.75);
      g.fillStyle = "#b91c1c"; g.beginPath(); g.moveTo(x - u * 0.82, y - u * 0.72); g.lineTo(x - u * 0.42, y - u * 1.18); g.lineTo(x + u * 0.42, y - u * 1.18); g.lineTo(x + u * 0.82, y - u * 0.72); g.fill();
      isi("#fff7ed", x - u * 0.25, y - u * 0.5, u * 0.5, u * 0.5); g.strokeStyle = "#ef4444"; g.lineWidth = 4 * S; g.strokeRect(x - u * 0.25, y - u * 0.5, u * 0.5, u * 0.5);
      g.beginPath(); g.moveTo(x - u * 0.25, y - u * 0.5); g.lineTo(x + u * 0.25, y); g.moveTo(x + u * 0.25, y - u * 0.5); g.lineTo(x - u * 0.25, y); g.stroke();
      g.fillStyle = "#fff"; for (let i = 0; i < W * 0.44; i += 22 * S) g.fillRect(i, H * 0.42, 8 * S, 34 * S);   // pagar
      g.fillRect(0, H * 0.42 + 7 * S, W * 0.46, 6 * S); g.fillRect(0, H * 0.42 + 20 * S, W * 0.46, 6 * S);
      ["🌾", "🌼", "🌾", "🌼"].forEach((e, i) => emoji(g, e, W * [0.06, 0.93, 0.5, 0.3][i], H * [0.6, 0.66, 0.95, 0.78][i], 26 * S));
    } else if (id === "safari") {
      langit("#fdba74", "#fef3c7", "#fde68a");
      g.fillStyle = "#fef08a"; g.beginPath(); g.arc(W * 0.24, H * 0.2, 36 * S, 0, 7); g.fill();
      bukit("#fbbf24", 0.7, 0.5, 0.6, 0.15); isi("#facc15", 0, H * 0.45, W, H); bukit("#eab308", 0.2, 1.02, 0.7, 0.2);
      [[0.82, 1.2], [0.42, 0.75]].forEach(([p, k]) => {                            // pohon akasia
        const x = p * W, y = H * 0.47, u = 60 * S * k;
        g.strokeStyle = "#92400e"; g.lineWidth = 8 * S * k; g.lineCap = "round"; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - u); g.moveTo(x, y - u * 0.6); g.lineTo(x + u * 0.5, y - u * 1.1); g.stroke();
        g.fillStyle = "#65a30d"; g.beginPath(); g.ellipse(x + u * 0.1, y - u * 1.2, u, u * 0.27, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + u * 0.3, y - u * 1.42, u * 0.6, u * 0.2, 0, 0, 7); g.fill();
      });
      ["🌵", "🪨", "🌾"].forEach((e, i) => emoji(g, e, W * [0.05, 0.94, 0.12][i], H * [0.62, 0.72, 0.93][i], 30 * S));
    } else {
      langit("#0f0a3c", "#312e81", "#6d28d9");
      g.fillStyle = "#fff";
      for (let i = 0; i < 70; i++) { g.globalAlpha = 0.35 + ((i * 37) % 60) / 100; g.beginPath(); g.arc((i * 97.3) % W, (i * 61.7) % (H * 0.9), 0.8 + (i % 3) * 0.7, 0, 7); g.fill(); }
      g.globalAlpha = 1;
      g.fillStyle = "#cbd5e1"; g.beginPath(); g.ellipse(W * 0.5, H * 1.08, W * 0.85, H * 0.22, 0, 0, 7); g.fill();
      g.fillStyle = "#94a3b8"; [[0.25, 0.94, 0.07], [0.55, 0.91, 0.045], [0.78, 0.95, 0.06]].forEach(([x, y, q]) => { g.beginPath(); g.ellipse(x * W, y * H, q * W, q * W * 0.35, 0, 0, 7); g.fill(); });
      emoji(g, "🌍", W * 0.87, H * 0.12, 46 * S);
    }
  }

  // ---------------- DUNIA HIDUP ----------------
  // isi = [{type, sprite}], yang pertama adalah gambar yang baru selesai
  function showScene(d, isi, tunda = 600) {
    layar("gl-" + d.id, () => dunia(d));
    const myTok = tok, id = d.id;
    stage.innerHTML = `<div class="wr-world"><canvas class="wr-scene"></canvas>
      <button class="wr-count" id="wr-count"></button>
      <div class="wr-bar"><button id="wr-again">🎨 Warnai Lagi</button><button id="wr-toko">🏪 Toko</button></div></div>`;
    const cv = stage.querySelector(".wr-scene"), g = cv.getContext("2d");
    let W = 300, H = 500, dpr = 1, bg = null, ents = [];
    const R = (lo, hi) => lo + Math.random() * (hi - lo), jepit = (v, a, b) => Math.max(a, Math.min(b, v));
    const ukur = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.clientWidth || 300; H = cv.clientHeight || 500;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      bg = newCanvas(cv.width, cv.height);
      const b = bg.getContext("2d"); b.scale(dpr, dpr); latar(b, id, W, H);
      ents.forEach(siapkan);
    };
    // gambar diperkecil sekali ke ukuran layar supaya tiap bingkai ringan
    function siapkan(e) {
      const a = e.a, k = e.asli.width / 100;
      e.w = Math.round(Math.min(W, 460) * a.ukuran * e.besar); e.h = Math.round(e.w * a.box[3] / a.box[2]);
      e.gbr = newCanvas(Math.max(1, Math.round(e.w * dpr)), Math.max(1, Math.round(e.h * dpr)));
      e.gbr.getContext("2d").drawImage(e.asli, a.box[0] * k, a.box[1] * k, a.box[2] * k, a.box[3] * k, 0, 0, e.gbr.width, e.gbr.height);
    }
    const daratan = () => (id === "laut" || id === "taman" ? [H * TANAH[id] + 8, H * 0.9] : [H * 0.56, H * 0.86]);   // batas kaki
    // makin ramai, makin kecil
    const susut = isi.length > 6 ? 0.78 : isi.length > 4 ? 0.88 : 1;
    ents = isi.map((s, i) => ({ asli: s.sprite, a: ARTS[s.type], i, besar: susut * (i ? 0.92 : 1.08), ph: Math.random() * 6, dir: Math.random() < 0.5 ? 1 : -1, nt: 0, loncat: 0, ngebut: 0, laju: 0 }));
    ukur();
    addEventListener("resize", ukur);
    // posisi awal; x, y = titik tengah (untuk yang berjalan: y = kaki)
    ents.forEach((e, i) => {
      const k = e.a.gerak, [t0, t1] = daratan();
      e.x = W * (0.15 + 0.7 * ((i * 0.37 + 0.35) % 1));
      e.y = H * (0.2 + 0.45 * ((i * 0.41 + 0.3) % 1));
      if (["lantai", "jalan", "lompat"].includes(k)) e.y = t0 + (t1 - t0) * ((i * 0.53 + 0.6) % 1);
      if (k === "mobil") { const j = jalur(H); e.lajur = i % 3; e.dir = 1; e.x = W * ((i * 0.41 + 0.2) % 1); e.v = [62, 88, 74][e.lajur]; e.y = j.atas + j.tinggi * (e.lajur + 0.62); }
      if (k === "burung") { e.y = H * R(0.12, 0.4); e.dasar = e.y; }
      if (k === "roket") { e.dir = 1; e.x = W * R(0.2, 0.8); }
      e.tx = e.x; e.ty = e.y;
    });
    // mobil di lajur yang sama tidak saling menabrak: beri jarak awal
    [0, 1, 2].forEach(l => { const m = ents.filter(e => e.a.gerak === "mobil" && e.lajur === l); m.forEach((e, k) => { e.x = (k + 0.3 + l * 0.2) / m.length * (W + 200); }); });

    const cnt = stage.querySelector("#wr-count"), hitung = {};
    ents.forEach(e => { hitung[e.a.icon] = hitung[e.a.icon] || { n: 0, noun: e.a.noun }; hitung[e.a.icon].n++; });
    cnt.innerHTML = Object.entries(hitung).map(([ic, v]) => `<span>${ic}${v.n}</span>`).join("");
    PP.tap(cnt, () => PP.speak("Ada " + Object.values(hitung).map(v => `${NUM[v.n] || v.n} ${v.noun}`).join(", ") + "!"));
    PP.tap(stage.querySelector("#wr-again"), () => { PP.sfx.tap(); dunia(d); });
    PP.tap(stage.querySelector("#wr-toko"), () => { PP.sfx.tap(); toko(d); });

    const buih = Array.from({ length: 12 }, () => ({ x: R(0, W), y: R(0, H), r: R(2, 6), v: R(14, 36) }));
    const awan = Array.from({ length: 3 }, (_, i) => ({ x: R(0, W), y: H * (0.06 + i * 0.07), s: R(0.6, 1.1), v: R(6, 14) }));
    const umpan = [];
    let t = 0, last = 0, makan = 0;
    PP.tapNow(cv, ev => {
      const r = cv.getBoundingClientRect(), x = ev.clientX - r.left, y = ev.clientY - r.top;
      if (id === "kota") {
        // kendaraan yang disentuh membunyikan klaksonnya sendiri; jalan kosong = klakson mobil
        const m = ents.find(e => Math.abs(x - e.x) < e.w / 2 && Math.abs(y - e.y) < e.h / 2);
        PP.hush(); PP.klakson(m ? TYPES.find(k => ARTS[k] === m.a) : "mobil");
        ents.forEach(e => { e.loncat = 1; e.ngebut = 1.2; });
        return;
      }
      // hewan yang disentuh melompat senang
      const kena = ents.find(e => Math.abs(x - e.x) < e.w / 2 && y < (e.kaki ? e.y : e.y + e.h / 2) && y > (e.kaki ? e.y - e.h : e.y - e.h / 2));
      if (kena) { kena.loncat = 1; PP.sfx.pop(); PP.speak(kena.a.nama + "!"); return; }
      if (umpan.length >= 6) return;
      const [t0, t1] = daratan(), darat = id === "ternak" || id === "safari";
      umpan.push({ x, y: darat ? jepit(y, t0, t1) : id === "laut" ? Math.min(y, H * 0.7) : Math.min(y, H * 0.86), umur: id === "taman" || id === "angkasa" ? 9 : 16, e: PP.pick(d.umpan) });
      PP.sfx.pop();
    });
    const cariUmpan = e => umpan.reduce((b, o) => { const j = Math.hypot(o.x - e.x, o.y - e.y); return j < b[1] ? [o, j] : b; }, [null, 1e9]);
    const pemakan = id !== "taman" && id !== "angkasa";

    const GERAK = {
      mobil(e, dt) {
        e.x += e.v * (e.ngebut > 0 ? 2.2 : 1) * dt;
        if (e.x > W + e.w) e.x = -e.w - R(0, 60);
      },
      burung(e, dt) {                                        // melayang lurus sambil naik turun, berbalik di luar layar
        e.x += e.dir * 62 * dt;
        e.y = e.dasar + Math.sin(t * 1.4 + e.ph) * H * 0.035;
        if (e.x > W + e.w) { e.dir = -1; e.dasar = H * R(0.1, 0.42); } else if (e.x < -e.w) { e.dir = 1; e.dasar = H * R(0.1, 0.42); }
      },
      roket(e, dt) {                                         // meluncur ke atas, muncul lagi dari bawah
        e.y -= (90 + (e.ngebut > 0 ? 160 : 0)) * dt; e.x += Math.sin(t * 1.2 + e.ph) * 14 * dt;
        if (e.y < -e.h) { e.y = H + e.h; e.x = W * R(0.18, 0.82); }
      },
      menuju(e, dt, cepat, batas, hanyaX) {
        const [o, j] = cariUmpan(e);
        let tx = e.tx, ty = e.ty;
        e.sibuk = false;
        if (o && !(hanyaX && Math.abs(o.y - e.y) > H * 0.4)) {
          const jarak = e.w * 0.5;                          // berhenti tepat di depan makanan, bukan di atasnya
          tx = e.kaki ? o.x - Math.sign(o.x - e.x || 1) * jarak : o.x; ty = hanyaX ? e.y : o.y; cepat *= 1.9;
          if (pemakan && (e.kaki ? Math.abs(tx - e.x) < 9 && Math.abs(ty - e.y) < 9 : j < e.w * 0.38)) {
            umpan.splice(umpan.indexOf(o), 1); PP.sfx.pop(); e.loncat = 1;
            if (makan++ % 3 === 0) PP.speak("Nyam nyam!");
          }
        } else if (t > e.nt || Math.hypot(tx - e.x, ty - e.y) < 8) {
          if (e.kaki && Math.random() < 0.45 && t > e.nt) { e.nt = t + R(1, 2.6); e.tx = e.x; e.ty = e.y; }   // diam sebentar
          else if (t > e.nt || !e.kaki) { e.tx = R(batas[0], batas[1]); e.ty = hanyaX ? e.y : R(batas[2], batas[3]); e.nt = t + R(3, 6); }
          tx = e.tx; ty = e.ty;
        }
        const dx = tx - e.x, dy = ty - e.y, n = Math.hypot(dx, dy);
        e.laju = 0;
        if (n > 4) { const m = Math.min(cepat * dt, n); e.x += dx / n * m; e.y += dy / n * m; e.laju = 1; if (Math.abs(dx) > 5) e.dir = dx > 0 ? 1 : -1; }
        else if (o && !pemakan) { e.x += Math.cos(t * 3 + e.ph) * 24 * dt; e.y += Math.sin(t * 4 + e.ph) * 24 * dt; }
      },
      renang: (e, dt) => GERAK.menuju(e, dt, 46 + e.i * 4, [e.w * 0.5, W - e.w * 0.5, H * 0.14, H * 0.7]),
      kupu: (e, dt) => GERAK.menuju(e, dt, 66, [e.w * 0.5, W - e.w * 0.5, H * 0.1, H * 0.64]),
      apung: (e, dt) => GERAK.menuju(e, dt, 26, [e.w * 0.5, W - e.w * 0.5, H * 0.14, H * 0.74]),
      lantai: (e, dt) => GERAK.menuju(e, dt, e.a === ARTS.siput ? 14 : 38, [e.w * 0.5, W - e.w * 0.5], true),
      jalan: (e, dt) => GERAK.menuju(e, dt, 34, [e.w * 0.5, W - e.w * 0.5, ...daratan()]),
      lompat: (e, dt) => GERAK.menuju(e, dt, 62, [e.w * 0.5, W - e.w * 0.5, ...daratan()])
    };
    ents.forEach(e => { e.kaki = ["lantai", "jalan", "lompat"].includes(e.a.gerak); });

    function gambar(e) {
      const k = e.a.gerak;
      let x = e.x, y = e.y, sx = 1, sy = 1, miring = 0;
      const senang = Math.sin(e.loncat * Math.PI) * 22;
      const jauh = e.kaki && (id === "ternak" || id === "safari") ? 0.72 + 0.34 * ((e.y - daratan()[0]) / (daratan()[1] - daratan()[0])) : 1;   // makin jauh makin kecil
      if (k === "renang") { sx = 1 + Math.sin(t * 7 + e.ph) * 0.04; miring = Math.sin(t * 3 + e.ph) * 0.05; y += Math.sin(t * 2 + e.ph) * 4; }
      else if (k === "kupu") { if (e.a === ARTS.lebah) { y += Math.sin(t * 16 + e.ph) * 2; miring = Math.sin(t * 3 + e.ph) * 0.1; } else { sx = 0.62 + 0.38 * Math.abs(Math.sin(t * 7 + e.ph)); miring = Math.sin(t * 2 + e.ph) * 0.12; } }
      else if (k === "burung") { sy = 1 + Math.sin(t * 9 + e.ph) * 0.09; miring = -0.12 + Math.cos(t * 1.4 + e.ph) * 0.1; }
      else if (k === "apung") { miring = Math.sin(t * 0.9 + e.ph) * 0.16; y += Math.sin(t * 1.3 + e.ph) * 6; }
      else if (k === "mobil") { y += Math.sin(t * 18 + e.ph) * 0.8; }
      else if (k === "jalan" && e.laju) { miring = Math.sin(t * 8 + e.ph) * 0.045; y -= Math.abs(Math.sin(t * 8 + e.ph)) * 3; }
      else if (k === "jalan") { sy = 1 + Math.sin(t * 2.4 + e.ph) * 0.012; }                                  // bernapas
      else if (k === "lompat" && e.laju) { const p = Math.abs(Math.sin(t * 5 + e.ph)); y -= p * 24 * jauh; miring = (p - 0.5) * -0.16; }
      else if (k === "lantai" && e.laju) { if (e.a === ARTS.siput) sx = 1 + Math.sin(t * 4 + e.ph) * 0.05; else { miring = Math.sin(t * 12) * 0.05; } }
      if (e.kaki) {
        g.fillStyle = "rgba(0,0,0,.16)"; g.beginPath(); g.ellipse(e.x, e.y, e.w * 0.36 * jauh, e.w * 0.07 * jauh, 0, 0, 7); g.fill();
      }
      g.save(); g.translate(x, y - senang); g.rotate(miring * e.dir);
      g.scale(e.dir * sx * jauh, sy * jauh);
      g.drawImage(e.gbr, -e.w / 2, e.kaki ? -e.h : -e.h / 2, e.w, e.h);
      g.restore();
    }
    function frame(ts) {
      raf = requestAnimationFrame(frame);
      if (!PP.alive(myTok)) return;
      const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016;
      last = ts; t += dt;
      ents.forEach(e => { e.loncat = Math.max(0, e.loncat - dt * 2.2); e.ngebut = Math.max(0, e.ngebut - dt); GERAK[e.a.gerak](e, dt); });
      // saling memberi jarak supaya tidak bertumpuk
      ents.forEach((p, i) => ents.slice(i + 1).forEach(q => {
        if (["mobil", "burung", "roket"].includes(p.a.gerak) || ["mobil", "burung", "roket"].includes(q.a.gerak)) return;
        const dx = q.x - p.x, dy = (q.y - p.y) * 1.4, n = Math.hypot(dx, dy) || 1, perlu = (p.w + q.w) * 0.42;
        if (n > perlu) return;
        const f = (1 - n / perlu) * 46 * dt, [a, b] = p.kaki || q.kaki ? daratan() : [H * 0.1, H * 0.78];
        [[p, -1], [q, 1]].forEach(([e, s]) => { e.x = jepit(e.x + s * dx / n * f, e.w * 0.4, W - e.w * 0.4); if (e.a.gerak !== "lantai") e.y = jepit(e.y + s * dy / n * f, a, b); });
      }));
      for (let i = umpan.length - 1; i >= 0; i--) { const o = umpan[i]; o.umur -= dt; if (id === "laut" && o.y < H * 0.84) o.y += 26 * dt; if (o.umur <= 0) umpan.splice(i, 1); }
      g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(bg, 0, 0);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (id === "laut") {
        g.fillStyle = "rgba(255,255,255,.5)";
        buih.forEach(b => { b.y -= b.v * dt; if (b.y < -10) { b.y = H + 10; b.x = R(0, W); } g.beginPath(); g.arc(b.x + Math.sin(t * 2 + b.y * 0.02) * 4, b.y, b.r, 0, 7); g.fill(); });
      } else if (id !== "angkasa") {
        g.fillStyle = "rgba(255,255,255,.85)";
        awan.forEach(c => { c.x += c.v * dt; if (c.x > W + 80) c.x = -100; g.beginPath(); g.ellipse(c.x, c.y, 46 * c.s, 16 * c.s, 0, 0, 7); g.ellipse(c.x + 22 * c.s, c.y - 10 * c.s, 24 * c.s, 14 * c.s, 0, 0, 7); g.fill(); });
      }
      if (id === "kota") {
        const j = jalur(H); g.strokeStyle = "#fde68a"; g.lineWidth = 4; g.setLineDash([24, 20]);
        [1, 2].forEach(k => { const y = j.atas + j.tinggi * k + 4; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }); g.setLineDash([]);
      }
      umpan.forEach(o => { if (id === "laut") { g.fillStyle = "#92400e"; g.beginPath(); g.arc(o.x, o.y, 6, 0, 7); g.fill(); } else emoji(g, o.e, o.x, o.y - (id === "ternak" || id === "safari" ? 10 : 0), 30); });
      ents.slice().sort((p, q) => (p.kaki || p.a.gerak === "mobil" ? p.y : -1) - (q.kaki || q.a.gerak === "mobil" ? q.y : -1)).forEach(gambar);
    }
    raf = requestAnimationFrame(frame);
    cleanup = () => removeEventListener("resize", ukur);
    PP.wujudGambar = () => ents.map(e => ({ t: e.a.nama, x: e.x, y: e.y, kaki: e.kaki, gerak: e.a.gerak }));       // untuk pengujian
    setTimeout(() => { if (PP.alive(myTok)) PP.speak(d.ajak); }, tunda);
  }

  PP.daftar({
    id: "warna", name: "Gambar Hidup", desc: "Warnai, lalu hidup!", icon: "🎨", c1: "#f472b6", c2: "#db2777",
    music: "belajar", noGuide: true, noLevel: true, start,
    stop() { teardown(); kembali = null; delete document.body.dataset.dunia; },
    layar: { bisaMundur: () => !!kembali, mundur() { if (!kembali) return false; kembali(); return true; } }
  });
})();
