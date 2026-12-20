// =====================================================================
// GAME 6: GAMBAR JADI HIDUP (mewarnai)
// Pilih gambar, warnai (coret bebas / isi cepat / hapus), lalu gambar
// berenang, terbang, atau berjalan dengan warna buatan sendiri.
// Hasil karya tersimpan di "Koleksiku" (localStorage).
// =====================================================================
(function () {
  "use strict";
  const SZ = 512, U = SZ / 100, KEY = "pp_gambar_v1", MAXSAVE = 12, BRUSH = 9;
  const COLORS = [
    ["merah", "#ef4444"], ["jingga", "#f97316"], ["kuning", "#facc15"], ["hijau", "#22c55e"], ["biru", "#3b82f6"],
    ["ungu", "#a855f7"], ["merah muda", "#f472b6"], ["cokelat", "#92400e"], ["hitam", "#1f2937"], ["biru muda", "#38bdf8"]
  ];
  const NUM = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas", "dua belas"];
  const circ = (cx, cy, r) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0Z`;

  // ---------------- DATA GAMBAR (kotak 100 x 100) ----------------
  // parts: urutan gambar dari bawah ke atas. box: bagian yang dipakai saat gambar hidup.
  const ARTS = {
    ikan: {
      nama: "Ikan", icon: "🐟", noun: "ikan", box: [2, 8, 90, 84],
      parts: [
        { n: "ekor", d: "M30 50 L5 28 Q11 50 5 72Z" },
        { n: "sirip atas", d: "M42 33 Q52 10 70 34Z" },
        { n: "sirip bawah", d: "M45 68 Q54 88 68 67Z" },
        { n: "badan", d: "M22 50 C22 30 45 24 60 28 C75 32 88 44 88 50 C88 56 75 68 60 72 C45 76 22 70 22 50Z" }
      ],
      decor(g) {
        g.fillStyle = "#fff"; g.beginPath(); g.arc(74, 45, 5, 0, 7); g.fill(); g.stroke();
        g.fillStyle = "#1f2937"; g.beginPath(); g.arc(75.5, 45, 2.4, 0, 7); g.fill();
        g.beginPath(); g.moveTo(62, 38); g.quadraticCurveTo(56, 50, 62, 62); g.stroke();
      }
    },
    kupu: {
      nama: "Kupu-kupu", icon: "🦋", noun: "kupu-kupu", box: [4, 2, 92, 90],
      parts: [
        { n: "sayap kiri bawah", d: "M48 52 C30 55 12 60 18 80 C24 94 42 80 48 58Z" },
        { n: "sayap kanan bawah", d: "M52 52 C70 55 88 60 82 80 C76 94 58 80 52 58Z" },
        { n: "sayap kiri atas", d: "M48 45 C40 10 5 8 8 35 C10 52 30 55 48 48Z" },
        { n: "sayap kanan atas", d: "M52 45 C60 10 95 8 92 35 C90 52 70 55 52 48Z" },
        { n: "badan", d: "M50 36 C56 36 57 52 57 66 C57 80 54 86 50 86 C46 86 43 80 43 66 C43 52 44 36 50 36Z" },
        { n: "kepala", d: circ(50, 27, 8) }
      ],
      decor(g) {
        g.beginPath(); g.moveTo(46, 20); g.quadraticCurveTo(40, 8, 33, 9); g.stroke();
        g.beginPath(); g.moveTo(54, 20); g.quadraticCurveTo(60, 8, 67, 9); g.stroke();
        [[76, 28, 5], [24, 28, 5], [74, 72, 4], [26, 72, 4]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); });
        g.fillStyle = "#1f2937";
        [47, 53].forEach(x => { g.beginPath(); g.arc(x, 26, 1.5, 0, 7); g.fill(); });
      }
    },
    mobil: {
      nama: "Mobil", icon: "🚗", noun: "mobil", box: [3, 20, 95, 62],
      parts: [
        { n: "badan", d: "M6 66 L6 53 Q6 47 14 46 L28 44 L38 27 Q40 25 44 25 L66 25 Q70 25 72 28 L81 44 L91 47 Q96 49 96 55 L96 66Z" },
        { n: "jendela belakang", d: "M33 44 L41 30 L52 30 L52 44Z" },
        { n: "jendela depan", d: "M57 44 L57 30 L67 30 L75 44Z" },
        { n: "roda belakang", d: circ(26, 68, 11) },
        { n: "roda depan", d: circ(76, 68, 11) }
      ],
      decor(g) {
        g.fillStyle = "#e5e7eb";
        [[26, 68], [76, 68]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 4.2, 0, 7); g.fill(); g.stroke(); });
        g.fillStyle = "#fde047"; g.beginPath(); g.arc(93, 54, 3, 0, 7); g.fill(); g.stroke();
        g.beginPath(); g.moveTo(54, 46); g.lineTo(54, 62); g.stroke();
      }
    }
  };
  // ---- gambar tambahan (terkunci: harus mewarnai gambar sebelumnya dulu) ----
  // scene: pakai gaya dunia yang sama (ikan = berenang, kupu = terbang, mobil = berjalan di jalan)
  ARTS.kurakura = {
    nama: "Kura-kura", icon: "🐢", noun: "kura-kura", scene: "ikan", box: [2, 20, 96, 64], syarat: { ikan: 2 },
    parts: [
      { n: "ekor", d: "M14 56 L2 60 L14 64Z" },
      { n: "kaki belakang", d: "M22 62 Q12 76 24 82 Q36 82 40 66Z" },
      { n: "kaki depan", d: "M58 62 Q66 80 80 78 Q84 66 74 58Z" },
      { n: "kepala", d: "M74 46 Q78 34 90 36 Q99 42 96 53 Q90 61 78 58Z" },
      { n: "cangkang", d: "M12 64 Q12 24 48 24 Q82 24 84 64Z" },
      { n: "corak cangkang", d: "M32 58 L37 42 Q48 36 59 42 L64 58Z" }
    ],
    decor(g) {
      g.fillStyle = "#1f2937"; g.beginPath(); g.arc(88, 45, 2.2, 0, 7); g.fill();
      g.beginPath(); g.moveTo(88, 53); g.quadraticCurveTo(92, 55, 95, 52); g.stroke();
      g.beginPath(); g.moveTo(22, 52); g.lineTo(32, 56); g.moveTo(74, 52); g.lineTo(64, 56); g.moveTo(48, 24); g.lineTo(48, 37); g.stroke();
    }
  };
  ARTS.burung = {
    nama: "Burung", icon: "🐦", noun: "burung", scene: "kupu", box: [2, 12, 96, 80], syarat: { kupu: 2 },
    parts: [
      { n: "ekor", d: "M22 52 L2 42 Q6 56 2 70 L26 64Z" },
      { n: "badan", d: "M18 56 Q20 34 46 32 Q72 32 78 52 Q74 76 46 78 Q22 76 18 56Z" },
      { n: "kepala", d: circ(72, 32, 13) },
      { n: "paruh", d: "M83 28 L98 34 L84 40Z" },
      { n: "sayap", d: "M30 48 Q44 22 66 34 Q62 58 38 62 Q30 58 30 48Z" }
    ],
    decor(g) {
      g.fillStyle = "#1f2937"; g.beginPath(); g.arc(76, 29, 2.2, 0, 7); g.fill();
      g.beginPath(); g.moveTo(42, 78); g.lineTo(42, 90); g.moveTo(34, 91); g.lineTo(50, 91);
      g.moveTo(56, 76); g.lineTo(56, 88); g.moveTo(48, 89); g.lineTo(64, 89); g.stroke();
    }
  };
  ARTS.bus = {
    nama: "Bus", icon: "🚌", noun: "bus", scene: "mobil", box: [3, 16, 95, 68], syarat: { mobil: 2 },
    parts: [
      { n: "badan", d: "M5 70 L5 26 Q5 20 11 20 L88 20 Q95 20 95 26 L95 70Z" },
      { n: "jendela satu", d: "M11 28 H28 V46 H11Z" },
      { n: "jendela dua", d: "M32 28 H49 V46 H32Z" },
      { n: "jendela tiga", d: "M53 28 H70 V46 H53Z" },
      { n: "jendela empat", d: "M74 28 H90 V46 H74Z" },
      { n: "pintu", d: "M40 50 H58 V70 H40Z" },
      { n: "roda belakang", d: circ(24, 72, 10) },
      { n: "roda depan", d: circ(76, 72, 10) }
    ],
    decor(g) {
      g.fillStyle = "#e5e7eb";
      [[24, 72], [76, 72]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); g.stroke(); });
      g.fillStyle = "#fde047"; g.beginPath(); g.arc(92, 60, 2.8, 0, 7); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(49, 50); g.lineTo(49, 70); g.stroke();
    }
  };
  ARTS.ikan2 = {
    nama: "Ikan Hias", icon: "🐠", noun: "ikan hias", scene: "ikan", box: [2, 6, 90, 88], syarat: { ikan: 3, kurakura: 1 },
    parts: [
      { n: "ekor", d: "M28 50 Q10 34 4 16 Q14 50 4 84 Q10 66 28 50Z" },
      { n: "sirip atas", d: "M34 34 Q40 10 58 8 Q72 8 74 36Z" },
      { n: "sirip bawah", d: "M40 68 Q48 92 66 90 Q72 80 66 68Z" },
      { n: "badan", d: "M20 50 C20 28 44 20 62 24 C78 28 90 42 90 50 C90 58 78 72 62 76 C44 80 20 72 20 50Z" },
      { n: "garis tengah", d: "M46 26 Q58 50 46 74 L58 74 Q70 50 58 26Z" }
    ],
    decor(g) {
      g.fillStyle = "#fff"; g.beginPath(); g.arc(77, 42, 5, 0, 7); g.fill(); g.stroke();
      g.fillStyle = "#1f2937"; g.beginPath(); g.arc(78.4, 42, 2.4, 0, 7); g.fill();
      g.beginPath(); g.moveTo(86, 54); g.quadraticCurveTo(82, 57, 79, 55); g.stroke();
      [40, 48, 56].forEach(y => { g.beginPath(); g.arc(34, y, 3, 0, 7); g.stroke(); });
    }
  };
  ARTS.kupu2 = {
    nama: "Kupu-kupu Cantik", icon: "🦋", noun: "kupu-kupu cantik", scene: "kupu", box: [4, 2, 92, 90], syarat: { kupu: 3, burung: 2 },
    parts: ARTS.kupu.parts.map(p => ({ n: p.n, d: p.d })).concat([
      { n: "bercak sayap kiri atas", d: circ(24, 28, 7) },
      { n: "bercak sayap kanan atas", d: circ(76, 28, 7) },
      { n: "bercak sayap kiri bawah", d: circ(28, 72, 6) },
      { n: "bercak sayap kanan bawah", d: circ(72, 72, 6) },
      { n: "bintik kiri", d: circ(37, 41, 3.5) },
      { n: "bintik kanan", d: circ(63, 41, 3.5) }
    ]),
    decor(g) {
      g.beginPath(); g.moveTo(46, 20); g.quadraticCurveTo(40, 8, 33, 9); g.stroke();
      g.beginPath(); g.moveTo(54, 20); g.quadraticCurveTo(60, 8, 67, 9); g.stroke();
      g.fillStyle = "#1f2937";
      [[33, 9], [67, 9], [47, 26], [53, 26]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fill(); });
    }
  };
  ARTS.mobil2 = {
    nama: "Mobil Balap", icon: "🏎️", noun: "mobil balap", scene: "mobil", box: [2, 30, 96, 52], syarat: { mobil: 3, bus: 2 },
    parts: [
      { n: "sayap belakang", d: "M2 34 H24 V40 H15 V54 H9 V40 H2Z" },
      { n: "badan", d: "M4 70 L4 57 Q4 51 12 50 L34 47 L48 35 Q50 33 54 33 L70 33 Q74 33 76 36 L86 49 L94 53 Q98 55 98 61 L98 70Z" },
      { n: "garis balap", d: "M6 59 H96 V64 H6Z" },
      { n: "kaca", d: "M43 47 L52 37 L68 37 L78 47Z" },
      { n: "nomor", d: circ(36, 61, 6) },
      { n: "lampu", d: circ(93, 58, 3.5) },
      { n: "roda belakang", d: circ(22, 71, 11) },
      { n: "roda depan", d: circ(78, 71, 11) }
    ],
    decor(g) {
      g.fillStyle = "#e5e7eb";
      [[22, 71], [78, 71]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 4.2, 0, 7); g.fill(); g.stroke(); });
    }
  };
  const TYPES = ["ikan", "kupu", "mobil", "kurakura", "burung", "bus", "ikan2", "kupu2", "mobil2"];

  // ---------------- KUNCI GAMBAR ----------------
  // Gambar baru terbuka setelah gambar tertentu selesai diwarnai sekian kali.
  // Hitungan disimpan terpisah dari Koleksiku (Koleksiku hanya memuat 12 terakhir).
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
  const isOpen = (t, h = loadHitung()) => Object.entries(ARTS[t].syarat || {}).every(([k, n]) => (h[k] || 0) >= n);

  // ---------------- PERSIAPAN GAMBAR ----------------
  const scratch = document.createElement("canvas").getContext("2d");
  const RECT = "M-1 -1H101V101H-1Z";
  function prep(a) {
    if (a.ready) return;
    a.ready = true;
    a.parts.forEach(p => { p.path = new Path2D(p.d); p.hole = new Path2D(RECT); p.hole.addPath(p.path); });
    a.union = new Path2D();
    a.parts.forEach(p => a.union.addPath(p.path));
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
    try { const a = JSON.parse(localStorage.getItem(KEY) || "[]"); return Array.isArray(a) ? a : []; } catch (e) { return []; }
  }
  function saveAll(a) {
    try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (e) { if (a.length > 1) { a.pop(); saveAll(a); } }
  }
  const imgOf = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  function newCanvas(w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h || w; return c; }
  // Gambar jadi (bagian gambar saja, latar transparan)
  function makeSprite(type, paint, size = 384) {
    const a = ARTS[type]; prep(a);
    const c = newCanvas(size), g = c.getContext("2d"), k = size / 100;
    g.save(); g.scale(k, k); g.fillStyle = "#fff"; g.fill(a.union); g.clip(a.union);
    g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(paint, 0, 0, size, size); g.restore();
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

  // ---------------- PILIH GAMBAR ----------------
  function start(el) { stage = el; showPicker(); }
  function showPicker() {
    teardown(); tok = PP.newRound();
    stage.innerHTML = "";
    stage.appendChild(sayBox());
    const row = PP.el("div", "wr-pick");
    const hit = loadHitung();
    TYPES.forEach(t => {
      const a = ARTS[t]; prep(a);
      const open = isOpen(t, hit);
      const b = PP.el("button", "wr-card" + (open ? "" : " kunci"), "");
      const c = newCanvas(160); const g = c.getContext("2d");
      g.fillStyle = "#fff"; g.fillRect(0, 0, 160, 160); g.drawImage(a.outline, 0, 0, 160, 160);
      b.appendChild(c);
      b.appendChild(PP.el("b", "", a.nama));
      if (open) {
        PP.tap(b, () => { PP.sfx.pop(); PP.speak(a.nama); showColoring(t); });
      } else {
        const need = Object.entries(a.syarat);
        b.appendChild(PP.el("span", "wr-lock", "🔒"));
        b.appendChild(PP.el("small", "wr-need", need.map(([k, n]) => `${ARTS[k].icon} ${Math.min(hit[k] || 0, n)}/${n}`).join("  ")));
        PP.tap(b, () => {
          PP.sfx.tap();
          PP.speak("Warnai " + need.map(([k, n]) => `${NUM[n] || n} ${ARTS[k].noun}`).join(" dan ") + " dulu yuk!");
        });
      }
      row.appendChild(b);
    });
    stage.appendChild(row);
    if (loadAll().length) {
      const k = PP.el("button", "wr-btn wr-coll", "📚 Koleksiku");
      PP.tap(k, () => { PP.sfx.tap(); showGallery(); });
      stage.appendChild(k);
    }
    say("Mau mewarnai apa?");
  }

  // ---------------- MEWARNAI ----------------
  function showColoring(type) {
    teardown(); tok = PP.newRound();
    const a = ARTS[type]; prep(a);
    stage.innerHTML = "";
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
      <button data-m="coret" class="on">🖌️<small>Coret</small></button>
      <button data-m="isi">🪣<small>Isi</small></button>
      <button data-m="hapus">🧽<small>Hapus</small></button>
      <button data-m="ulang">🗑️<small>Ulang</small></button>`);
    const pal = PP.el("div", "wr-pal", "");
    COLORS.forEach(([n, hex], i) => {
      const s = PP.el("button", "wr-sw" + (i === 4 ? " on" : ""), "");
      s.style.background = hex; s.dataset.i = i;
      pal.appendChild(s);
    });
    dock.appendChild(tools); dock.appendChild(pal);
    stage.appendChild(dock);

    const paint = newCanvas(SZ), pg = paint.getContext("2d"), vg = view.getContext("2d");
    let mode = "coret", ci = 4, drawing = false, lastPt = null, ch = null, chDone = 0, stars = 0, busy = false, lastTs = 0;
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
      pg.save(); pg.scale(U, U); pg.clip(a.union);
      pg.lineWidth = BRUSH; pg.lineCap = "round"; pg.lineJoin = "round";
      if (erase) pg.globalCompositeOperation = "destination-out";
      pg.strokeStyle = erase ? "#000" : COLORS[ci][1];
      pg.beginPath(); pg.moveTo(p1.x, p1.y); pg.lineTo(p2.x + 0.02, p2.y); pg.stroke();
      pg.restore();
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
    function setHint() {
      pal.querySelectorAll(".wr-sw").forEach(s => s.classList.toggle("hint", !!ch && +s.dataset.i === ch.ci));
    }
    function nextChallenge() {
      if (chDone >= 3) {
        ch = null; setHint(); fitTarget();
        say("Bebas! Warnai sesukamu!");
        return;
      }
      const cand = a.parts.filter(p => p.probes.length && !(ch && p === ch.part));
      const part = PP.pick(cand);
      let c; do { c = PP.rand(0, COLORS.length - 1); } while (COLORS[c][0] === "hitam" || COLORS[c][0] === "cokelat");
      ch = { part, ci: c };
      setHint(); fitTarget();
      say(`🎯 Warnai ${part.n} dengan warna ${COLORS[c][0]}!`, `Warnai ${part.n} dengan warna ${COLORS[c][0]}!`);
    }
    function afterPaint() {
      if (!ch || busy) return;
      if (!chMatch()) return;
      busy = true;
      chDone++;
      PP.sfx.win(); PP.confetti(40);
      if (stars < 3) { stars++; PP.addStar(1); PP.save(); PP.renderTop(); }
      const nm = PP.name();
      PP.speak(PP.pick(["Hebat!", "Pintar!", "Keren sekali!", nm ? `Bagus ${nm}!` : "Bagus!"]));
      ch = null; setHint(); fitTarget();
      setTimeout(() => { if (PP.alive(myTok)) { busy = false; nextChallenge(); } }, 1500);
    }

    view.style.touchAction = "none";
    view.addEventListener("pointerdown", e => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      e.preventDefault();
      const p = pt(e);
      if (mode === "isi") { fillAt(p); afterPaint(); return; }
      drawing = true; lastPt = p;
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
      mode = m; PP.sfx.tap();
      tools.querySelectorAll("button").forEach(x => x.classList.toggle("on", x === b));
    }));
    pal.querySelectorAll(".wr-sw").forEach(s => PP.tapNow(s, () => {
      ci = +s.dataset.i;
      pal.querySelectorAll(".wr-sw").forEach(x => x.classList.toggle("on", x === s));
      if (mode === "hapus") { mode = "coret"; tools.querySelectorAll("button").forEach(x => x.classList.toggle("on", x.dataset.m === "coret")); }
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
      const sebelum = TYPES.filter(t => isOpen(t));
      addHitung(type);
      const baru = TYPES.filter(t => isOpen(t) && !sebelum.includes(t));
      const small = newCanvas(256); small.getContext("2d").drawImage(paint, 0, 0, 256, 256);
      const id = Date.now();
      const all = loadAll();
      all.unshift({ id, t: type, png: small.toDataURL("image/png") });
      saveAll(all.slice(0, MAXSAVE));
      const nm = PP.name();
      const kabarBaru = baru.length ? ` Hore! Gambar baru terbuka: ${baru.map(t => ARTS[t].nama).join(" dan ")}!` : "";
      PP.speak((nm ? `Bagus sekali ${nm}! Gambarmu jadi hidup!` : "Bagus sekali! Gambarmu jadi hidup!") + kabarBaru);
      if (baru.length) { PP.confetti(120); PP.toast("🔓 Gambar baru: " + baru.map(t => ARTS[t].nama).join(", ")); }
      const sprite = makeSprite(type, paint);
      const others = await spritesOf(type, id);
      if (!PP.alive(myTok)) return;
      showScene(type, sprite, others);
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
    cleanup = () => {};
    say("Warnai gambarnya!");
    setTimeout(() => { if (PP.alive(myTok) && !ch) nextChallenge(); }, 1800);
  }

  async function spritesOf(type, exceptId, max = 4) {
    const list = loadAll().filter(x => x.t === type && x.id !== exceptId).slice(0, max);
    const r = await Promise.all(list.map(spriteOf));
    return r.filter(Boolean).map(x => x.sprite);
  }

  // ---------------- KOLEKSI ----------------
  function showGallery() {
    teardown(); tok = PP.newRound();
    const myTok = tok;
    stage.innerHTML = "";
    stage.appendChild(sayBox());
    const grid = PP.el("div", "wr-grid", "");
    stage.appendChild(grid);
    const back = PP.el("button", "wr-btn", "⬅️ Kembali");
    PP.tap(back, () => { PP.sfx.tap(); showPicker(); });
    stage.appendChild(back);
    say("Koleksiku");
    loadAll().forEach(item => {
      const b = PP.el("button", "wr-card small", "");
      grid.appendChild(b);
      spriteOf(item).then(s => {
        if (!s || !PP.alive(myTok)) return;
        const c = newCanvas(140); const g = c.getContext("2d");
        const a = ARTS[s.type], k = 140 / a.box[2], h = a.box[3] * k;
        g.drawImage(s.sprite, a.box[0] / 100 * 384, a.box[1] / 100 * 384, a.box[2] / 100 * 384, a.box[3] / 100 * 384, 0, (140 - h) / 2, 140, h);
        b.appendChild(c);
        PP.tap(b, async () => {
          PP.sfx.pop();
          const others = await spritesOf(s.type, s.id);
          if (PP.alive(myTok)) showScene(s.type, s.sprite, others);
        });
      });
    });
  }

  // ---------------- GAMBAR HIDUP ----------------
  function showScene(type, mainSp, others) {
    teardown(); tok = PP.newRound();
    const myTok = tok;
    const a = ARTS[type];
    const kind = a.scene || type;
    stage.innerHTML = `<div class="wr-world"><canvas class="wr-scene"></canvas>
      <button class="wr-count" id="wr-count"></button>
      <div class="wr-bar"><button id="wr-again">🎨 Warnai Lagi</button><button id="wr-coll">📚 Koleksiku</button></div></div>`;
    const cv = stage.querySelector(".wr-scene"), g = cv.getContext("2d");
    let W = 300, H = 500, dpr = 1;
    const resize = () => {
      dpr = Math.min(2, window.devicePixelRatio || 1);
      W = cv.clientWidth || 300; H = cv.clientHeight || 500;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    };
    resize();
    addEventListener("resize", resize);
    const sprites = [mainSp].concat(others.slice(0, 4));
    const ents = sprites.map((sp, i) => ({
      sp, main: i === 0, i, ph: Math.random() * 6, x: 0, y: 0, dir: 1, nt: 0, tx: 0, ty: 0, sp2: 0, jump: 0, boost: 0,
      w: Math.round(W * (kind === "kupu" ? 0.3 : kind === "mobil" ? 0.3 : 0.38) * (i ? 0.85 : 1))
    }));
    ents.forEach(e => { e.h = e.w * a.box[3] / a.box[2]; });
    const cnt = stage.querySelector("#wr-count");
    cnt.textContent = `${a.icon} ${ents.length}`;
    PP.tap(cnt, () => PP.speak(`Ada ${NUM[ents.length] || ents.length} ${a.noun}!`));
    PP.tap(stage.querySelector("#wr-again"), () => { PP.sfx.tap(); showPicker(); });
    const cb = stage.querySelector("#wr-coll");
    if (loadAll().length) PP.tap(cb, () => { PP.sfx.tap(); showGallery(); }); else cb.style.display = "none";

    const R = (lo, hi) => lo + Math.random() * (hi - lo);
    const roadTop = () => H * 0.42, laneH = () => H * 0.15;
    // posisi awal
    ents.forEach((e, i) => {
      if (kind === "mobil") { e.lane = e.main ? 2 : (i % 2); e.x = R(0, W); e.v = e.main ? 90 : 60 + i * 22; e.y = roadTop() + laneH() * (e.lane + 0.6); }
      else { e.x = R(e.w, W - e.w); e.y = R(H * 0.2, H * 0.7); e.tx = e.x; e.ty = e.y; }
    });
    const bubbles = Array.from({ length: 14 }, () => ({ x: R(0, W), y: R(0, H), r: R(2, 6), v: R(14, 36) }));
    const clouds = Array.from({ length: 3 }, (_, i) => ({ x: R(0, W), y: H * (0.06 + i * 0.07), s: R(0.6, 1.1), v: R(6, 14) }));
    const flora = Array.from({ length: 9 }, (_, i) => ({ x: (i + 0.5) / 9 * W, e: PP.pick(["🌼", "🌷", "🌸", "🌻"]), dy: R(0, 14) }));
    const foods = [];  // ikan: makanan; kupu: bunga
    let t = 0, last = 0, eaten = 0, honk = 0;

    PP.tapNow(cv, ev => {
      const r = cv.getBoundingClientRect();
      const x = ev.clientX - r.left, y = ev.clientY - r.top;
      if (kind === "ikan") {
        if (foods.length < 6) { foods.push({ x, y: Math.min(y, H * 0.7), life: 18 }); PP.sfx.pop(); }
      } else if (kind === "kupu") {
        if (foods.length < 4) { foods.push({ x, y, life: 9, e: PP.pick(["🌸", "🌺", "🌼"]) }); PP.sfx.pop(); }
      } else {
        honk = 1; PP.sfx.zing();
        ents.forEach(e => { e.jump = 1; e.boost = 1.2; });
        PP.speak("Tin tin!");
      }
    });

    function update(dt) {
      ents.forEach(e => {
        if (kind === "mobil") {
          e.boost = Math.max(0, e.boost - dt); e.jump = Math.max(0, e.jump - dt * 2.2);
          e.x += (e.v * (e.boost > 0 ? 2.2 : 1)) * dt;
          if (e.x > W + e.w) e.x = -e.w;
          return;
        }
        let tx = e.tx, ty = e.ty, spd = kind === "ikan" ? 45 + e.i * 8 : 70;
        let f = null, fd = 1e9;
        foods.forEach(o => { const d = Math.hypot(o.x - e.x, o.y - e.y); if (d < fd) { fd = d; f = o; } });
        if (f) {
          tx = f.x; ty = f.y; spd = kind === "ikan" ? 120 : 90;
          if (kind === "ikan" && fd < e.w * 0.35) {
            foods.splice(foods.indexOf(f), 1); PP.sfx.pop(); eaten++;
            if (eaten % 3 === 1) PP.speak("Nyam nyam!");
          }
        } else if (t > e.nt || Math.hypot(tx - e.x, ty - e.y) < 12) {
          e.tx = tx = R(e.w * 0.6, W - e.w * 0.6);
          e.ty = ty = R(H * (kind === "ikan" ? 0.16 : 0.1), H * (kind === "ikan" ? 0.72 : 0.62));
          e.nt = t + R(2.5, 5);
        }
        const dx = tx - e.x, dy = ty - e.y, d = Math.hypot(dx, dy) || 1;
        if (d > 6) {
          const m = Math.min(spd * dt, d);
          e.x += dx / d * m; e.y += dy / d * m;
          if (Math.abs(dx) > 5) e.dir = dx > 0 ? 1 : -1;
        } else if (kind === "kupu" && f) {
          e.x += Math.cos(t * 3 + e.ph) * 24 * dt; e.y += Math.sin(t * 4 + e.ph) * 24 * dt;
        }
      });
      foods.forEach(o => {
        o.life -= dt;
        if (kind === "ikan" && o.y < H - 70) o.y += 28 * dt;
      });
      for (let i = foods.length - 1; i >= 0; i--) if (foods[i].life <= 0) foods.splice(i, 1);
      bubbles.forEach(b => { b.y -= b.v * dt; if (b.y < -10) { b.y = H + 10; b.x = R(0, W); } });
      clouds.forEach(c => { c.x += c.v * dt; if (c.x > W + 80) c.x = -100; });
    }

    function drawSprite(e, sx, sy, flip, tilt) {
      g.save(); g.translate(e.x, e.y);
      if (tilt) g.rotate(tilt);
      g.scale(flip * sx, sy);
      const k = 384 / 100;
      g.drawImage(e.sp, a.box[0] * k, a.box[1] * k, a.box[2] * k, a.box[3] * k, -e.w / 2, -e.h / 2, e.w, e.h);
      g.restore();
    }
    function emoji(ch, x, y, size) {
      g.font = `${size}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(ch, x, y);
    }
    function bgIkan() {
      const gr = g.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, "#7dd3fc"); gr.addColorStop(0.55, "#0ea5e9"); gr.addColorStop(1, "#075985");
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.fillStyle = "#fde68a"; g.beginPath(); g.moveTo(0, H);
      g.lineTo(0, H - 40); g.quadraticCurveTo(W * 0.25, H - 62, W * 0.5, H - 44); g.quadraticCurveTo(W * 0.78, H - 28, W, H - 50); g.lineTo(W, H); g.fill();
      g.lineCap = "round"; g.strokeStyle = "#16a34a"; g.lineWidth = 8;
      [0.1, 0.32, 0.72, 0.9].forEach((p, i) => {
        const x = p * W, sw = Math.sin(t * 1.5 + i) * 12;
        g.beginPath(); g.moveTo(x, H - 36); g.quadraticCurveTo(x + sw, H - 80, x - sw * 0.5, H - 120 - i * 10); g.stroke();
      });
      g.fillStyle = "rgba(255,255,255,.55)";
      bubbles.forEach(b => { g.beginPath(); g.arc(b.x + Math.sin(t * 2 + b.y * 0.02) * 4, b.y, b.r, 0, 7); g.fill(); });
    }
    function bgKupu() {
      const gr = g.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, "#7dd3fc"); gr.addColorStop(0.7, "#e0f2fe"); gr.addColorStop(1, "#dcfce7");
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      emoji("☀️", W - 50, 48, 54);
      g.fillStyle = "rgba(255,255,255,.9)";
      clouds.forEach(c => { g.beginPath(); g.ellipse(c.x, c.y, 46 * c.s, 16 * c.s, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(c.x + 22 * c.s, c.y - 10 * c.s, 24 * c.s, 14 * c.s, 0, 0, 7); g.fill(); });
      g.fillStyle = "#86efac"; g.beginPath(); g.ellipse(W * 0.2, H, W * 0.7, H * 0.18, 0, 0, 7); g.fill();
      g.fillStyle = "#4ade80"; g.beginPath(); g.ellipse(W * 0.85, H, W * 0.7, H * 0.14, 0, 0, 7); g.fill();
      flora.forEach(f => emoji(f.e, f.x, H - 28 - f.dy, 34));
    }
    function bgMobil() {
      const gr = g.createLinearGradient(0, 0, 0, H);
      gr.addColorStop(0, "#93c5fd"); gr.addColorStop(0.4, "#e0f2fe"); gr.addColorStop(1, "#dcfce7");
      g.fillStyle = gr; g.fillRect(0, 0, W, H);
      g.fillStyle = "rgba(255,255,255,.9)";
      clouds.forEach(c => { g.beginPath(); g.ellipse(c.x, c.y, 46 * c.s, 16 * c.s, 0, 0, 7); g.fill(); });
      g.fillStyle = "#86efac"; g.beginPath(); g.ellipse(W * 0.3, roadTop() - 4, W * 0.8, H * 0.1, 0, Math.PI, 0); g.fill();
      g.fillStyle = "#4ade80"; g.beginPath(); g.ellipse(W * 0.9, roadTop() - 4, W * 0.6, H * 0.07, 0, Math.PI, 0); g.fill();
      [0.12, 0.4, 0.66, 0.9].forEach(p => emoji("🌳", p * W, roadTop() - 22, 44));
      const top = roadTop() - 8, hh = laneH() * 3 + 26;
      g.fillStyle = "#475569"; g.fillRect(0, top, W, hh);
      g.fillStyle = "#cbd5e1"; g.fillRect(0, top, W, 5); g.fillRect(0, top + hh - 5, W, 5);
      g.strokeStyle = "#fde68a"; g.lineWidth = 4; g.setLineDash([24, 20]); g.lineDashOffset = -t * 90;
      [1, 2].forEach(k => { const y = roadTop() + laneH() * k + 4; g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); });
      g.setLineDash([]);
      g.fillStyle = "#4ade80"; g.fillRect(0, top + hh, W, H - top - hh);
    }
    function frame(ts) {
      raf = requestAnimationFrame(frame);
      if (!PP.alive(myTok)) return;
      const dt = Math.min(0.05, last ? (ts - last) / 1000 : 0.016);
      last = ts; t += dt;
      update(dt);
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, W, H);
      if (kind === "ikan") bgIkan(); else if (kind === "kupu") bgKupu(); else bgMobil();
      if (kind === "ikan") {
        foods.forEach(o => emoji("🍤", o.x, o.y, 26));
        ents.slice().sort((p, q) => p.y - q.y).forEach(e => drawSprite(e, 1, 1, e.dir, Math.sin(t * 6 + e.ph) * 0.05));
        const sy = ents[0] ? 0 : 0; void sy;
      } else if (kind === "kupu") {
        foods.forEach(o => emoji(o.e, o.x, o.y + 10, 36));
        ents.forEach(e => drawSprite(e, 0.55 + 0.45 * Math.abs(Math.cos(t * 9 + e.ph)), 1, 1, Math.sin(t * 2 + e.ph) * 0.12));
      } else {
        ents.slice().sort((p, q) => p.y - q.y).forEach(e => {
          const y0 = e.y;
          e.y = y0 - Math.sin(Math.min(1, e.jump) * Math.PI) * 14 + Math.sin(t * 12 + e.ph) * 1.2;
          drawSprite(e, 1, 1, 1, 0);
          e.y = y0;
        });
        if (honk > 0) { honk = Math.max(0, honk - dt); }
      }
    }
    raf = requestAnimationFrame(frame);
    cleanup = () => removeEventListener("resize", resize);
  }

  PP.daftar({
    id: "warna", name: "Gambar Hidup", desc: "Warnai, lalu hidup!", icon: "🎨", c1: "#f472b6", c2: "#db2777",
    music: "belajar", noGuide: true, noLevel: true, start, stop: teardown
  });
})();
