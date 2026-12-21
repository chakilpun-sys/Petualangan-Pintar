// =====================================================================
// GAME 7: TULIS
// Karin menulis huruf, angka, kata, dan namanya dengan jari di kotak besar.
// - Menulis dari ingatan: contoh hanya kecil di atas, kotak tulis kosong.
// - Huruf kecil dan kapital sama-sama diterima (kecuali tantangan kapital).
// - Penilaian longgar berdasarkan bentuk (bukan pengenalan tulisan tangan),
//   tidak pernah ada tanda salah yang keras.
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
  function best(childFit, chars) {
    let b = { cov: 0, pre: 0, q: -1 };
    chars.forEach(ch => variantsOf(ch).forEach(tpl => {
      const r = score(childFit, tpl), q = Math.min(r.cov, r.pre);
      if (q > b.q) b = { cov: r.cov, pre: r.pre, q };
    }));
    return b;
  }
  function judge(strokes, chars, pool) {
    const childFit = fit(strokes);
    const t = best(childFit, chars);
    let ok = t.cov >= MIN_COV && t.pre >= MIN_PRE;
    if (ok && pool) {
      const others = pool.filter(c => !chars.includes(c));
      const o = best(childFit, others);
      if (o.q > t.q + MARGIN) ok = false;
    }
    return { ok, cov: t.cov, pre: t.pre };
  }
  PP.tulisUji = { judge, variantsOf, parsePath, fit, LETTERS, DIGITS, paksa(t) { paksa = t; }, setT(c) { if (c.TOL) TOL = c.TOL; if (c.COV) MIN_COV = c.COV; if (c.PRE) MIN_PRE = c.PRE; if (c.MARGIN !== undefined) MARGIN = c.MARGIN; } };

  // ---------------- DATA SOAL ----------------
  let POOL = null;
  function wordPool() {
    if (!POOL) POOL = [].concat(DATA_KATA[1], DATA_KATA[2], DATA_KATA[3]).filter(x => /^[A-Z]+$/.test(x.kata));
    return POOL;
  }
  function makeItem(type, c) {
    if (type === "huruf") {
      const ch = PP.fresh("tulis", c.set.split(""), x => "h" + x);
      return { type, words: [ch], ref: c.ref, say: `Tulis huruf ${ch}`, praise: `Huruf ${ch}` };
    }
    if (type === "angka") {
      const n = String(PP.rand(0, c.maks));
      return { type, words: [n], ref: c.ref, say: `Tulis angka ${n}`, praise: `Angka ${n}` };
    }
    if (type === "kata") {
      const pool = wordPool().filter(x => x.kata.length >= c.min && x.kata.length <= c.maks);
      const w = PP.fresh("tulis", pool.length ? pool : wordPool(), x => "k" + x.kata);
      const k = w.kata.toLowerCase();
      return { type, words: [k], emoji: w.gambar, ref: c.ref, say: `Tulis kata ${k}`, praise: k };
    }
    if (type === "namaKarin") {
      return { type, words: ["karin"], emoji: "🙂", ref: c.ref, say: "Tulis namamu, karin", praise: "karin" };
    }
    if (type === "namaLengkap") {
      return { type, words: ["khairina", "mizani"], emoji: "✍️", ref: c.ref, say: "Tulis nama lengkapmu. Kata pertama, khairina", praise: "khairina mizani" };
    }
    // kapital
    const nm = PP.fresh("tulis", TULIS_NAMA_KAPITAL, x => "n" + x);
    return { type: "kapital", words: [nm], emoji: "🔠", ref: c.ref, upperFirst: true, say: `Tulis nama ${nm}. Huruf pertama pakai huruf besar`, praise: nm };
  }

  // ---------------- STATE ----------------
  let stage, tok, timers = [], cleanup = null, paksa = null;
  const later = (fn, ms) => { const id = setTimeout(fn, ms); timers.push(id); return id; };
  function teardown() {
    timers.forEach(clearTimeout); timers = [];
    if (cleanup) { cleanup(); cleanup = null; }
  }
  function start(el) { stage = el; next(); }
  function next() {
    teardown();
    tok = PP.newRound();
    stage.innerHTML = "";
    const cfg = TULIS_LEVEL[PP.level()] || TULIS_LEVEL[1];
    let [type, c] = PP.weighted(cfg);
    if (paksa && TULIS_LEVEL[10][paksa]) { type = paksa; c = TULIS_LEVEL[10][paksa]; }   // hanya untuk pengujian
    round(makeItem(type, c));
  }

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
    const myTok = tok, lv = PP.level();
    stage.innerHTML = `<div class="tl-wrap">
      <button class="wr-say tl-say" id="tl-say"></button>
      <div class="tl-top"><div class="tl-emoji" id="tl-emoji"></div><div class="tl-slots" id="tl-slots"></div></div>
      <div class="tl-steps" id="tl-steps"></div>
      <div class="tl-boardwrap"><div class="tl-board" id="tl-board"><canvas class="tl-guide" id="tl-guide"></canvas><canvas class="tl-ink" id="tl-ink"></canvas></div></div>
      <div class="tl-bar"><button id="tl-clear" class="tl-btn">🗑️</button><button id="tl-peek" class="tl-btn">👁️</button><button id="tl-ok" class="tl-btn tl-go">✅</button></div>
    </div>`;
    const $ = id => stage.querySelector("#" + id);
    const sayBtn = $("tl-say"), slotsEl = $("tl-slots"), stepsEl = $("tl-steps"), board = $("tl-board");
    const guide = $("tl-guide"), ink = $("tl-ink");
    sayBtn.textContent = "";
    let sayText = "";
    function say(text, spoken = text) {
      sayText = spoken;
      sayBtn.textContent = text;
      sayBtn.classList.remove("faded");
      return PP.speak(spoken);
    }
    PP.tap(sayBtn, () => sayText && PP.speak(sayText));
    $("tl-emoji").textContent = item.emoji || "";
    if (!item.emoji) $("tl-emoji").style.display = "none";

    const BW = Math.max(120, board.clientWidth), dpr = Math.min(2, window.devicePixelRatio || 1);
    [guide, ink].forEach(c => { c.width = c.height = Math.round(BW * dpr); });
    const ig = ink.getContext("2d");
    ig.scale(dpr, dpr);
    const BRUSH = BW * 0.05;

    let wi = 0, idx = 0, strokes = [], cur = null, fails = 0, helped = false, busy = false, refShown = item.ref !== "ingatan";
    let done = [], guideOn = false;
    const word = () => item.words[wi];
    const keyAt = i => (item.upperFirst && i === 0 ? word()[0].toUpperCase() : word()[i]);

    // ----- contoh / kotak huruf kecil di atas -----
    function drawTop() {
      slotsEl.innerHTML = "";
      slotsEl.classList.toggle("tl-single", item.type === "huruf" || item.type === "angka");
      if (item.type === "huruf") {
        [word().toUpperCase(), word()].forEach(k => {
          const c = document.createElement("canvas");
          c.width = c.height = 88; c.className = "tl-slot ref";
          if (refShown) drawGlyph(c, k, "#7c3aed", 0.1, 10);
          slotsEl.appendChild(c);
        });
      } else if (item.type === "angka") {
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
    const idleMs = lv <= 3 ? 7000 : lv <= 6 ? 10000 : 14000;
    let idleT = 0;
    function armIdle() {
      clearTimeout(idleT);
      idleT = later(() => {
        if (!PP.alive(myTok) || busy || guideOn) return;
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
      if (refShown) { say(item.say); return; }
      refShown = true; drawTop();
      later(() => { if (item.ref !== "tampil") { refShown = false; drawTop(); } }, 3200);
    });
    PP.tap($("tl-ok"), () => submit());

    const MSG = ["Hampir! Coba lagi yuk", "Pelan-pelan, kamu pasti bisa", "Yuk coba sekali lagi", "Tulis yang besar dan pelan yuk"];
    function submit() {
      if (busy || !PP.alive(myTok)) return;
      if (!strokes.length) { say("Tulis dulu yuk!"); return; }
      const b = bounds(strokes);
      if (Math.max(b.w, b.h) < BW * 0.2) { say("Tulis yang besar yuk!"); return; }
      const lower = word()[idx], upper = lower.toUpperCase();
      const strict = item.upperFirst && idx === 0;
      const pool = /[0-9]/.test(lower) ? DIGITS : LETTERS;
      const r = judge(strokes, strict ? [upper] : (lower === upper ? [lower] : [lower, upper]), pool);
      if (r.ok) return pass();
      fails++;
      PP.sfx.tap();
      ink.classList.remove("tl-shake"); void ink.offsetWidth; ink.classList.add("tl-shake");
      if (strict && judge(strokes, [lower], pool).ok) {
        showGuide();
        say("Huruf pertama nama pakai huruf besar. Lihat bayangannya!", "Huruf pertama nama pakai huruf besar. Lihat bayangannya!");
      } else if (fails >= 6) {
        say("Bagus, kamu sudah berusaha!");
        return pass(true);
      } else {
        if (fails >= 2 && !guideOn) showGuide();
        say(PP.pick(MSG));
      }
      busy = true;
      later(() => { clearInk(); busy = false; }, 650);
    }
    function pass(forced) {
      busy = true;
      clearTimeout(idleT);
      PP.sfx.pop();
      if (forced) helped = true;
      done[idx] = thumbOf(strokes.length ? strokes : [[{ x: 0, y: 0 }, { x: 1, y: 1 }]]);
      clearInk(); hideGuide(); fails = 0;
      if (idx + 1 < word().length) {
        idx++; drawTop(); busy = false; armIdle();
        return;
      }
      if (wi + 1 < item.words.length) {
        wi++; idx = 0; done = []; refShown = item.ref !== "ingatan"; drawTop();
        if (item.ref === "sekilas") later(() => { refShown = false; drawTop(); }, 3600);
        say(`Sekarang kata kedua, ${item.words[wi]}`);
        busy = false; armIdle();
        return;
      }
      drawTop();
      finish();
    }
    function finish() {
      const opts = { say: "Tulisanmu bagus! " + item.praise, text: "Tulisanmu bagus!", next, delay: 1200 };
      if (helped) PP.solved(opts); else PP.correct(opts);
    }

    cleanup = () => { clearTimeout(idleT); };
    say(item.say);
  }

  PP.daftar({
    id: "tulis", name: "Tulis", desc: "Huruf, angka & nama", icon: "✍️", c1: "#34d399", c2: "#059669",
    music: "belajar", noGuide: true, start, stop: teardown
  });
})();
