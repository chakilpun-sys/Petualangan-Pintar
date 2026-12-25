// =====================================================================
// GAME 7: TULIS (dunia buku, lihat pulau.js; 5 tulisan per level)
// Karin menulis huruf, angka, kata, dan namanya dengan jari di kotak besar.
// - Menulis dari ingatan: contoh hanya kecil di atas, kotak tulis kosong.
// - Huruf kecil dan kapital sama-sama diterima (kecuali tantangan kapital).
// - Penilaian longgar berdasarkan bentuk (bukan pengenalan tulisan tangan),
//   tidak pernah ada tanda salah yang keras. Coretan asal ditolak (lihat coretan()).
// - Bayangan bantuan memudar masuk kalau macet atau gagal beberapa kali.
// Data huruf dan level ada di data-tulis.js.
// =====================================================================
(function () {
  "use strict";

  // ---------------- BENTUK HURUF ----------------
  function parsePath(d) {
    const t = d.match(/[MLHVQZ]|-?\d+(?:\.\d+)?/g) || [];
    const pts = [];
    let i = 0, cmd = "", x = 0, y = 0, sx = 0, sy = 0;
    const num = () => parseFloat(t[i++]);
    while (i < t.length) {
      if (/[A-Z]/.test(t[i])) cmd = t[i++];
      if (cmd === "M") { x = num(); y = num(); sx = x; sy = y; pts.push({ x, y }); cmd = "L"; }
      else if (cmd === "L") { x = num(); y = num(); pts.push({ x, y }); }
      else if (cmd === "H") { x = num(); pts.push({ x, y }); }
      else if (cmd === "V") { y = num(); pts.push({ x, y }); }
      else if (cmd === "Q") {
        const x1 = num(), y1 = num(), x2 = num(), y2 = num();
        for (let k = 1; k <= 8; k++) {
          const u = k / 8, v = 1 - u;
          pts.push({ x: v * v * x + 2 * v * u * x1 + u * u * x2, y: v * v * y + 2 * v * u * y1 + u * u * y2 });
        }
        x = x2; y = y2;
      } else if (cmd === "Z") { pts.push({ x: sx, y: sy }); x = sx; y = sy; }
      else break;
    }
    return pts;
  }
  const variantCache = {};
  function variantsOf(ch) {
    if (!variantCache[ch]) variantCache[ch] = (TULIS_GLYPH[ch] || []).map(v => v.split("|").map(parsePath));
    return variantCache[ch];
  }

  // ---------------- PENILAIAN ----------------
  // Tulisan anak dan bentuk huruf sama-sama diskalakan ke kotak yang sama (tanpa mengubah
  // perbandingan lebar-tinggi), lalu dibandingkan: seberapa banyak bentuk huruf tertutup
  // tulisannya (cakupan) dan seberapa banyak tulisannya berada di dekat bentuk huruf (ketepatan).
  const N = 64, BOX = 46;
  let TOL = 11, MIN_COV = 0.8, MIN_PRE = 0.82;
  const mc = document.createElement("canvas");
  mc.width = mc.height = N;
  const mg = mc.getContext("2d", { willReadFrequently: true });
  function bounds(polys) {
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    polys.forEach(pl => pl.forEach(p => { x0 = Math.min(x0, p.x); y0 = Math.min(y0, p.y); x1 = Math.max(x1, p.x); y1 = Math.max(y1, p.y); }));
    return { x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 };
  }
  function fit(polys, size = N, box = BOX) {
    const b = bounds(polys), s = box / Math.max(b.w, b.h, 1e-6), cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2;
    return polys.map(pl => pl.map(p => ({ x: size / 2 + (p.x - cx) * s, y: size / 2 + (p.y - cy) * s })));
  }
  function strokePolys(g, polys, lw) {
    g.lineWidth = lw; g.lineCap = "round"; g.lineJoin = "round";
    polys.forEach(pl => {
      g.beginPath();
      pl.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
      if (pl.length === 1) g.lineTo(pl[0].x + 0.01, pl[0].y);
      g.stroke();
    });
  }
  function maskOf(polys, lw) {
    mg.clearRect(0, 0, N, N);
    mg.strokeStyle = "#000";
    strokePolys(mg, polys, lw);
    const d = mg.getImageData(0, 0, N, N).data, m = new Uint8Array(N * N);
    for (let i = 0; i < N * N; i++) m[i] = d[i * 4 + 3] > 60 ? 1 : 0;
    return m;
  }
  function score(childFit, tpl) {
    const tf = fit(tpl);
    const tThin = maskOf(tf, 3), tThick = maskOf(tf, TOL);
    const cThin = maskOf(childFit, 3), cThick = maskOf(childFit, TOL);
    let a = 0, b = 0, c = 0, d = 0;
    for (let i = 0; i < N * N; i++) {
      if (tThin[i]) { a++; if (cThick[i]) b++; }
      if (cThin[i]) { c++; if (tThick[i]) d++; }
    }
    return { cov: b / Math.max(1, a), pre: d / Math.max(1, c) };
  }
  // strokes: daftar garis, tiap garis daftar titik {x, y}. chars: huruf/angka yang diterima.
  // pool: kumpulan huruf/angka pembanding. Tulisan hanya diterima kalau yang diminta termasuk
  // yang paling mirip di antara pembanding (supaya "8" tidak diterima sebagai "0", dst).
  const LETTERS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
  const DIGITS = "0123456789".split("");
  let MARGIN = 0.03;
  // panjang goresan setelah getaran kecil diratakan (titik yang jaraknya terlalu dekat dilewati)
  function panjang(polys, langkah = 3) {
    let t = 0;
    polys.forEach(pl => { let q = pl[0]; pl.forEach(p => { const d = Math.hypot(p.x - q.x, p.y - q.y); if (d >= langkah) { t += d; q = p; } }); });
    return t;
  }
  // Coretan asal: garisnya jauh lebih panjang atau jauh lebih banyak daripada yang dibutuhkan bentuk hurufnya.
  // Huruf yang ditulis wajar, digetarkan, atau sebagian ditebalkan masih jauh di bawah batas ini.
  let MAX_PANJANG = 2.4, MAX_GARIS = 5;
  function coretan(childFit, tpl) {
    if (!tpl) return false;
    const kasar = childFit.filter(pl => panjang([pl]) > 4).length;
    return panjang(childFit) > MAX_PANJANG * panjang(fit(tpl), 0) || kasar > tpl.length + MAX_GARIS;
  }
  function best(childFit, chars) {
    let b = { cov: 0, pre: 0, q: -1 };
    chars.forEach(ch => variantsOf(ch).forEach(tpl => {
      const r = score(childFit, tpl), q = Math.min(r.cov, r.pre);
      if (q > b.q) b = { cov: r.cov, pre: r.pre, q, tpl };
    }));
    return b;
  }
  // tulisan anak sering terlalu gemuk atau terlalu kurus: kalau belum cocok, dicoba lagi setelah lebarnya disesuaikan
  function judge(strokes, chars, pool) {
    const r = nilai(strokes, chars, pool);
    if (r.ok || r.coret) return r;
    for (const f of LEBAR) { const u = nilai(strokes.map(pl => pl.map(p => ({ x: p.x * f, y: p.y }))), chars, pool, -0.02); if (u.ok) return u; }
    return r;
  }
  let LEBAR = [0.72, 1.4];
  function nilai(strokes, chars, pool, jarak = MARGIN) {                                     // jarak negatif = harus lebih mirip daripada semua huruf lain
    const childFit = fit(strokes);
    const t = best(childFit, chars);
    if (coretan(childFit, t.tpl)) return { ok: false, coret: true, cov: t.cov, pre: t.pre };
    let ok = t.cov >= MIN_COV && t.pre >= MIN_PRE;
    if (ok && pool) {
      const others = pool.filter(c => !chars.includes(c));
      const o = best(childFit, others);
      if (o.q > t.q + jarak) ok = false;
    }
    return { ok, cov: t.cov, pre: t.pre };
  }
  PP.tulisUji = { judge, panjang, variantsOf, parsePath, fit, LETTERS, DIGITS, setT(c) { if (c.TOL) TOL = c.TOL; if (c.COV) MIN_COV = c.COV; if (c.PRE) MIN_PRE = c.PRE; if (c.MARGIN !== undefined) MARGIN = c.MARGIN; if (c.PANJANG) MAX_PANJANG = c.PANJANG; if (c.LEBAR) LEBAR = c.LEBAR; } };

  // ---------------- TANGGA MATERI ---------------- (isi tiap materi ada di data-tulis.js: TULIS_MATERI)
  const LPP = PP.LEVEL_PER_PULAU, KATA = KATA_FOTO.filter(x => /^[A-Z]+$/.test(x.kata));
  function materiDi(p) {
    let awal = 1;
    for (const m of TULIS_MATERI) {
      if (!m.tempat || p < awal + m.tempat) return { m, i: TULIS_MATERI.indexOf(m), ke: p - awal };
      awal += m.tempat;
    }
  }
  const sulit = (p, l) => { const { m, ke } = materiDi(p), k = ke * LPP + l - 1; return m.tempat ? k / (m.tempat * LPP - 1) : k / (k + 40); };
  function buat(p, l, n) {
    const { i, m } = materiDi(p), out = [], ada = new Set(), sisip = i > 1 && n > 3 ? PP.rand(1, n - 1) : -1;   // satu soal mengulang materi lama
    for (let k = 0; k < n; k++) {
      let q;
      for (let coba = 0; coba < 40; coba++) {
        const [j, c] = PP.weighted(k === sisip ? TULIS_MATERI[PP.rand(Math.max(0, i - 3), i - 1)].campur(0.7) : m.campur(sulit(p, l)));
        q = makeItem(j, c);
        if (!ada.has(q.kunci) && (coba > 15 || !PP.isRecent("tulis", q.kunci, 40))) break;
      }
      ada.add(q.kunci); PP.remember("tulis", q.kunci);
      q.sabar = p <= 6 ? 7000 : p <= 15 ? 10000 : 14000;          // lama menunggu sebelum bayangan bantuan muncul
      out.push(q);
    }
    return out;
  }
  const besar = t => t.charAt(0).toUpperCase() + t.slice(1);
  function makeItem(type, c) {
    const jadi = o => Object.assign({ j: type, type, ref: c.ref, kunci: type + o.words.join(" ") }, o);
    if (type === "huruf" || type === "kapitalHuruf") {
      const ch = PP.pick(c.set.split("")), K = type === "kapitalHuruf";
      return jadi({ words: [ch], ref: "ingatan", ketat: K, tunjuk: K ? "Tulis huruf besarnya!" : "Tulis hurufnya!", say: K ? `Tulis huruf ${ch} besar` : `Tulis huruf ${ch}`, praise: K ? `Huruf ${ch} besar` : `Huruf ${ch}` });
    }
    if (type === "angka") {
      const n = String(PP.rand(c.min || 0, c.maks));
      return jadi({ words: [n], ref: "ingatan", tunjuk: "Tulis angkanya!", say: `Tulis angka ${n}`, praise: `Angka ${n}` });
    }
    if (type === "hitung") {
      const kali = c.kali && Math.random() < 0.4, kurang = !kali && Math.random() < 0.45;
      let a, b, h, t;
      if (kali) { a = PP.rand(2, 9); b = PP.rand(2, 9); h = a * b; t = "×"; }
      else if (kurang) { a = PP.rand(3, c.maks); b = PP.rand(1, a - 1); h = a - b; t = "−"; }
      else { h = PP.rand(3, c.maks); a = PP.rand(1, h - 1); b = h - a; t = "+"; }
      const lisan = `${a} ${t === "×" ? "kali" : t === "−" ? "dikurang" : "ditambah"} ${b}`;
      return jadi({ kunci: "hitung" + a + t + b, words: [String(h)], ref: "ingatan", rumus: `${a} ${t} ${b} =`, tunjuk: "Tulis jawabannya!", say: `${lisan}, berapa? Tulis jawabannya!`, praise: `${lisan} sama dengan ${h}` });
    }
    if (type === "kata") {
      const pool = KATA.filter(x => x.kata.length >= c.min && x.kata.length <= c.maks), w = PP.pick(pool), k = w.kata.toLowerCase();
      return jadi({ words: [k], emoji: w.gambar, tunjuk: c.ref === "ingatan" ? "Tulis nama gambar ini!" : `Tulis kata ${k}`, say: `Tulis kata ${k}`, praise: k });
    }
    if (type === "dikte") {
      const k = PP.pick(KATA_DIKTE.filter(x => x.kata.length >= c.min && x.kata.length <= c.maks)).kata.toLowerCase();
      return jadi({ words: [k], emoji: "👂", ref: "ingatan", tunjuk: "Dengar, lalu tulis!", say: `Dengar, lalu tulis. ${k}`, praise: k });
    }
    if (type === "namaKarin") return jadi({ words: ["karin"], emoji: "🙂", tunjuk: "Tulis namamu, Karin!", say: "Tulis namamu, karin", praise: "karin" });
    if (type === "namaLengkap") {                                  // dari Pengaturan; kalau belum diisi, menulis nama panggilan
      const nl = PP.fullName();
      if (!nl.length) return Object.assign(makeItem("namaKarin", c), { besarDi: c.ketat ? "semua" : "" });
      return jadi({ words: nl, emoji: "✍️", besarDi: c.ketat ? "semua" : "", tunjuk: "Tulis nama lengkapmu!", say: `Tulis nama lengkapmu. ${nl.length > 1 ? "Kata pertama, " : ""}${nl[0]}`, praise: nl.join(" ") });
    }
    if (type === "kapital") {
      const nm = PP.pick(TULIS_NAMA_KAPITAL.concat(PP.fullName()));
      return jadi({ words: [nm], emoji: "🔠", besarDi: "semua", tunjuk: c.ref === "ingatan" ? "Huruf pertama pakai huruf besar!" : `Tulis ${besar(nm)}, huruf pertama besar`, say: `Tulis ${nm}. Huruf pertama pakai huruf besar`, praise: nm });
    }
    // kalimat: ditulis kata demi kata, kata pertama berawalan huruf besar
    for (let coba = 0; ; coba++) {
      const kerja = PP.pick(Object.keys(KALIMAT_KERJA)), b = [PP.pick(KALIMAT_PELAKU).toLowerCase(), kerja, PP.pick(KALIMAT_KERJA[kerja].o)];
      if (coba < 80 && (b.some(x => !/^[a-z]+$/.test(x)) || b.join("").length > c.maks)) continue;
      const utuh = besar(b.join(" ")) + ".";
      return jadi({ words: b, emoji: "💬", besarDi: "awal", tunjuk: c.ref === "ingatan" ? "Dengar, lalu tulis kalimatnya!" : utuh, say: `Tulis kalimat ini. ${utuh} Kata pertama, ${b[0]}`, praise: utuh });
    }
  }

  // ---------------- STATE ----------------
  let stage, api, timers = [];
  const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
  function teardown() { timers.forEach(clearTimeout); timers = []; }

  // ---------------- GAMBAR GLYPH ----------------
  function drawGlyph(cv, key, color, lwFrac, margin) {
    const g = cv.getContext("2d"), vs = variantsOf(key);
    g.clearRect(0, 0, cv.width, cv.height);
    if (!vs.length) return;
    const size = cv.width, polys = fit(vs[0], size, size - 2 * margin);
    g.strokeStyle = color;
    strokePolys(g, polys, size * lwFrac);
  }
  function thumbOf(strokes, size = 88) {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    const g = c.getContext("2d");
    g.strokeStyle = "#1f2937";
    strokePolys(g, fit(strokes, size, size - 20), size * 0.075);
    return c;
  }

  // ---------------- PUTARAN ----------------
  function round(item) {
    const kotak = PP.el("div", "tl-wrap", `
      <div class="tl-top"><div class="tl-emoji" id="tl-emoji"></div><div class="tl-slots" id="tl-slots"></div></div>
      <div class="tl-steps" id="tl-steps"></div>
      <div class="tl-boardwrap"><div class="tl-board" id="tl-board"><canvas class="tl-guide" id="tl-guide"></canvas><canvas class="tl-ink" id="tl-ink"></canvas></div></div>
      <div class="tl-bar"><button id="tl-clear" class="tl-btn">🗑️</button><button id="tl-peek" class="tl-btn">👁️</button><button id="tl-ok" class="tl-btn tl-go">✅</button></div>`);
    stage.append(kotak);
    const $ = id => stage.querySelector("#" + id);
    const slotsEl = $("tl-slots"), stepsEl = $("tl-steps"), board = $("tl-board");
    const guide = $("tl-guide"), ink = $("tl-ink");
    const say = (text, spoken = text) => PP.prompt(text, spoken);
    $("tl-emoji").textContent = item.rumus || item.emoji || "";
    if (item.rumus) $("tl-emoji").classList.add("rumus");
    if (!item.emoji && !item.rumus) $("tl-emoji").style.display = "none";

    const BW = Math.max(120, board.clientWidth), dpr = Math.min(2, window.devicePixelRatio || 1);
    [guide, ink].forEach(c => { c.width = c.height = Math.round(BW * dpr); });
    const ig = ink.getContext("2d");
    ig.scale(dpr, dpr);
    const BRUSH = BW * 0.05;

    let wi = 0, idx = 0, strokes = [], cur = null, fails = 0, helped = false, busy = false, refShown = item.ref !== "ingatan";
    let done = [], guideOn = false;
    const word = () => item.words[wi];
    const wajibBesar = i => !!item.ketat || (i === 0 && (item.besarDi === "semua" || (item.besarDi === "awal" && wi === 0)));
    const keyAt = i => (wajibBesar(i) ? word()[i].toUpperCase() : word()[i]);

    // ----- contoh / kotak huruf kecil di atas -----
    function drawTop() {
      slotsEl.innerHTML = "";
      const satu = item.type === "huruf" || item.type === "kapitalHuruf" || (item.type === "angka" && word().length === 1);
      slotsEl.classList.toggle("tl-single", satu);
      slotsEl.style.visibility = satu && !refShown ? "hidden" : "";   // hurufnya hanya disebut narator; contoh muncul sebentar lewat tombol mata
      if (satu && item.type !== "angka") {
        (item.ketat ? [word().toUpperCase()] : [word().toUpperCase(), word()]).forEach(k => {
          const c = document.createElement("canvas");
          c.width = c.height = 88; c.className = "tl-slot ref";
          if (refShown) drawGlyph(c, k, "#7c3aed", 0.1, 10);
          slotsEl.appendChild(c);
        });
      } else if (satu) {
        const c = document.createElement("canvas");
        c.width = c.height = 88; c.className = "tl-slot ref";
        if (refShown) drawGlyph(c, word(), "#7c3aed", 0.1, 10);
        slotsEl.appendChild(c);
      } else {
        const w = word();
        for (let i = 0; i < w.length; i++) {
          const c = document.createElement("canvas");
          c.width = c.height = 88;
          c.className = "tl-slot" + (i === idx ? " now" : "") + (done[i] ? " done" : "");
          if (done[i]) c.getContext("2d").drawImage(done[i], 0, 0);
          else if (refShown) drawGlyph(c, keyAt(i), "#c4b5fd", 0.1, 12);
          slotsEl.appendChild(c);
        }
        const n = w.length;
        slotsEl.style.setProperty("--n", n);
        slotsEl.classList.toggle("banyak", n > 6);
      }
      stepsEl.innerHTML = item.words.length > 1 ? item.words.map((_, i) => `<i class="${i === wi ? "on" : i < wi ? "ok" : ""}"></i>`).join("") : "";
    }
    drawTop();
    if (item.ref === "sekilas") later(() => { refShown = false; drawTop(); }, 3600);

    // ----- bayangan bantuan di kotak -----
    function showGuide() {
      const g = guide.getContext("2d"), size = guide.width;
      g.clearRect(0, 0, size, size);
      const vs = variantsOf(keyAt(idx));
      if (vs.length) {
        g.strokeStyle = "#8b5cf6";
        strokePolys(g, fit(vs[0], size, size * 0.72), size * 0.07);
      }
      guide.style.transition = "none"; guide.style.opacity = "0";
      void guide.offsetWidth;
      guide.style.transition = "opacity 2.5s ease-in"; guide.style.opacity = ".38";
      guideOn = true; helped = true;
    }
    function hideGuide() {
      guide.style.transition = "none"; guide.style.opacity = "0"; guideOn = false;
    }

    // ----- menulis -----
    function pt(e) {
      const r = ink.getBoundingClientRect();
      return { x: (e.clientX - r.left) * BW / r.width, y: (e.clientY - r.top) * BW / r.height };
    }
    function clearInk() { ig.clearRect(0, 0, BW, BW); strokes = []; cur = null; }
    ig.lineCap = "round"; ig.lineJoin = "round"; ig.lineWidth = BRUSH; ig.strokeStyle = "#1f2937";
    ink.style.touchAction = "none";
    ink.addEventListener("pointerdown", e => {
      if (busy || (e.pointerType === "mouse" && e.button !== 0)) return;
      e.preventDefault();
      try { ink.setPointerCapture(e.pointerId); } catch (x) {}
      const p = pt(e);
      cur = [p]; strokes.push(cur);
      ig.beginPath(); ig.moveTo(p.x, p.y); ig.lineTo(p.x + 0.01, p.y); ig.stroke();
      armIdle();
    });
    ink.addEventListener("pointermove", e => {
      if (!cur) return;
      const p = pt(e), q = cur[cur.length - 1];
      cur.push(p);
      ig.beginPath(); ig.moveTo(q.x, q.y); ig.lineTo(p.x, p.y); ig.stroke();
    });
    const up = () => { if (cur) { cur = null; armIdle(); } };
    ink.addEventListener("pointerup", up);
    ink.addEventListener("pointercancel", up);

    // ----- macet: bayangan muncul pelan -----
    const idleMs = item.sabar || 10000;
    let idleT = 0;
    function armIdle() {
      clearTimeout(idleT);
      idleT = later(() => {
        if (!api.hidup() || busy || guideOn) return;
        showGuide();
        say("Lihat bayangannya, yuk ikuti!");
      }, idleMs);
    }
    armIdle();

    // ----- tombol -----
    PP.tap($("tl-clear"), () => { if (busy) return; PP.sfx.tap(); clearInk(); });
    PP.tap($("tl-peek"), () => {
      if (busy) return;
      PP.sfx.tap();
      if (refShown) { say(item.tunjuk, item.say); return; }
      if (item.type === "hitung") helped = true;                 // mengintip jawaban hitungan = dibantu
      refShown = true; drawTop();
      later(() => { if (item.ref !== "tampil") { refShown = false; drawTop(); } }, 3200);
    });
    PP.tap($("tl-ok"), () => submit());

    const dengar = ["huruf", "kapitalHuruf", "angka"].includes(item.type);
    const MSG = ["Hampir! Coba lagi yuk!", "Pelan-pelan, kamu pasti bisa!", "Yuk coba sekali lagi!", "Tulis yang besar dan pelan yuk!"];
    function submit() {
      if (busy || !api.hidup()) return;
      if (!strokes.length) { say("Tulis dulu yuk!"); return; }
      const b = bounds(strokes);
      if (Math.max(b.w, b.h) < BW * 0.2) { say("Tulis yang besar yuk!"); return; }
      const lower = word()[idx], upper = lower.toUpperCase();
      const strict = wajibBesar(idx);
      const pool = /[0-9]/.test(lower) ? DIGITS : LETTERS;
      const r = judge(strokes, strict ? [upper] : (lower === upper ? [lower] : [lower, upper]), pool);
      if (r.ok) return pass();
      fails++;
      PP.sfx.tap();
      ink.classList.remove("tl-shake"); void ink.offsetWidth; ink.classList.add("tl-shake");
      if (strict && judge(strokes, [lower], pool).ok) {
        showGuide();
        say(item.ketat ? "Itu huruf kecil. Yuk tulis huruf besarnya!" : "Huruf pertama pakai huruf besar. Lihat bayangannya!");
      } else {
        // tidak ada lulus otomatis: bayangan muncul untuk diikuti, tulisannya tetap harus benar
        if (fails >= 2 && !guideOn) showGuide();
        const pesan = r.coret ? "Jangan dicoret-coret ya. Tulis pelan-pelan!" : fails >= 4 ? "Ikuti bayangannya pelan-pelan yuk!" : PP.pick(MSG);
        say(pesan, pesan + (dengar ? " " + item.say + "!" : ""));      // huruf dan angka hanya disebut, jadi disebut lagi
      }
      busy = true;
      later(() => { clearInk(); busy = false; }, 650);
    }
    function pass() {
      busy = true;
      clearTimeout(idleT);
      PP.sfx.pop();
      done[idx] = thumbOf(strokes.length ? strokes : [[{ x: 0, y: 0 }, { x: 1, y: 1 }]]);
      clearInk(); hideGuide(); fails = 0;
      if (idx + 1 < word().length) {
        idx++; drawTop(); busy = false; armIdle();
        return;
      }
      if (wi + 1 < item.words.length) {
        wi++; idx = 0; done = []; refShown = item.ref !== "ingatan"; drawTop();
        if (item.ref === "sekilas") later(() => { refShown = false; drawTop(); }, 3600);
        say(item.ref === "ingatan" ? "Kata berikutnya!" : `Berikutnya: ${item.words[wi]}`, `Sekarang ${item.words[wi]}`);
        busy = false; armIdle();
        return;
      }
      drawTop();
      finish();
    }
    function finish() {
      api.benar({ say: "Tulisanmu bagus! " + item.praise, text: "Tulisanmu bagus!", bantu: helped });
    }

    say(item.tunjuk, item.say);
  }

  // ---------------- CONTOH MATERI BARU: hurufnya digambar pelan-pelan ----------------
  function contoh(t) {
    let i = 0;
    return PP.el("div", "tl-contoh", t.split("").map(ch => {
      if (ch === " ") return "<i></i>";
      return `<svg viewBox="-6 -8 74 118">${(TULIS_GLYPH[ch] || [""])[0].split("|").map(d => `<path d="${d}" class="bawah"/><path d="${d}" pathLength="100" style="animation-delay:${(0.4 + i++ * 0.75).toFixed(2)}s"/>`).join("")}</svg>`;
    }).join(""));
  }
  const P = PP.pulau({
    id: "tulis", dunia: "buku", soal: 5,
    jumlah: TULIS_MATERI.reduce((n, m) => n + (m.tempat || 0), 0),
    info(p) { const { m, ke } = materiDi(p); return { nama: m.nama, icon: m.icon, baru: ke === 0 }; },
    buat,
    tampil(q, el, a) { teardown(); stage = el; api = a; round(q); },
    kenalan(p, el) { const { m } = materiDi(p), isi = x => (typeof x === "function" ? x() : x); (isi(m.contoh) || []).forEach(t => el.append(contoh(t))); if (m.pesan) el.append(PP.el("div", "kt-contoh", m.pesan)); return isi(m.kata); },
    berhenti: teardown
  });
  Object.assign(PP.tulisUji, { buat, materiDi, makeItem, tampil(q, el, a) { teardown(); stage = el; api = a; round(q); } });

  PP.daftar({
    id: "tulis", name: "Tulis", desc: "Huruf, angka & nama", icon: "✍️", c1: "#34d399", c2: "#059669",
    music: "belajar", pulau: P, start: P.start, stop: P.stop
  });
})();
