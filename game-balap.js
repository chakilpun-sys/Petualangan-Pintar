// =====================================================================
// GAME 4: BALAPAN PANDA (3D, Three.js)
// Anak menjawab soal di gerbang: benar = turbo, salah = melambat.
// Semua angka pengaturan ada di data-balap.js.
// =====================================================================
(function () {
  "use strict";

  const CFG = BALAP_CONFIG;
  const L = CFG.trackLength;
  const BASE = L / CFG.baseTime;
  const LANES = [-4.5, 0, 4.5];

  const view = document.getElementById("view-balap");
  if (!view) return;

  view.innerHTML = `
    <div class="balap-select" id="balap-select">
      <h2 class="balap-select-title">🏁 Pilih Kendaraanmu!</h2>
      <div class="balap-vehicles" id="balap-vehicles"></div>
      <p class="balap-trophy-line" id="balap-trophy-line"></p>
    </div>
    <div class="balap-stage hidden" id="balap-stage">
      <canvas id="balap-canvas"></canvas>
      <div class="balap-hud">
        <div class="balap-place" id="balap-place">🥇 1/3</div>
        <div class="balap-progress" id="balap-progress">
          <span class="bp-flag">🏁</span>
          <span class="bp-dot opp" id="bp-opp1">🐯</span>
          <span class="bp-dot opp" id="bp-opp2">🐰</span>
          <span class="bp-dot me" id="bp-me">🐼</span>
        </div>
      </div>
      <div class="balap-count hidden" id="balap-count">3</div>
      <div class="balap-toast hidden" id="balap-toast"></div>
      <div class="balap-q hidden" id="balap-q">
        <button class="balap-q-prompt" id="balap-q-prompt" type="button"></button>
        <div class="balap-q-choices" id="balap-q-choices"></div>
      </div>
    </div>
    <div class="balap-result hidden" id="balap-result"></div>
    <div class="balap-cert hidden" id="balap-cert"></div>
  `;

  const $ = id => document.getElementById(id);
  const elSelect = $("balap-select"), elVehicles = $("balap-vehicles"), elTrophy = $("balap-trophy-line");
  const elStage = $("balap-stage"), elCanvas = $("balap-canvas"), elPlace = $("balap-place");
  const elCount = $("balap-count"), elToast = $("balap-toast"), elQ = $("balap-q");
  const elQPrompt = $("balap-q-prompt"), elQChoices = $("balap-q-choices");
  const elResult = $("balap-result"), elCert = $("balap-cert");
  const bpMe = $("bp-me"), bpO1 = $("bp-opp1"), bpO2 = $("bp-opp2");

  // ---------- Soal gerbang ----------
  const recentKeys = [];
  function lvl() { return Math.min(4, Math.max(1, state.levels.balap || 1)); }
  function rnd(n) { return Math.floor(Math.random() * n); }
  function pick(arr) { return arr[rnd(arr.length)]; }
  function weighted(w) {
    const entries = Object.entries(w);
    let t = entries.reduce((s, e) => s + e[1], 0), r = Math.random() * t;
    for (const [k, v] of entries) { if ((r -= v) < 0) return k; }
    return entries[0][0];
  }
  function distinct(n, gen) {
    const out = [], seen = new Set();
    let guard = 0;
    while (out.length < n && guard++ < 200) {
      const v = gen();
      const key = typeof v === "object" ? v.key : v;
      if (!seen.has(key)) { seen.add(key); out.push(v); }
    }
    return out;
  }

  function qAngka(level) {
    const max = BALAP_MAX_NUMBER[level];
    const nums = distinct(3, () => 1 + rnd(max));
    const target = pick(nums);
    return {
      key: "angka" + target, prompt: `Ambil angka ${target}!`, speak: `Ambil angka ${target}!`,
      choices: nums.map(n => ({ label: String(n), ok: n === target, kind: "text" }))
    };
  }
  function qWarna() {
    const cols = distinct(3, () => { const c = pick(BALAP_COLORS); return { key: c.nama, c }; }).map(o => o.c);
    const t = pick(cols);
    return {
      key: "warna" + t.nama, prompt: `Ambil warna ${t.nama}!`, speak: `Ambil warna ${t.nama}!`,
      choices: cols.map(c => ({ label: "", color: c.hex, ok: c === t, kind: "color" }))
    };
  }
  function qGambar() {
    const items = distinct(3, () => { const it = pick(KATEGORI_ITEMS); return { key: it.nama, it }; }).map(o => o.it);
    const t = pick(items);
    return {
      key: "gambar" + t.nama, prompt: `Ambil ${t.nama}!`, speak: `Ambil ${t.nama}!`,
      choices: items.map(it => ({ label: it.icon, ok: it === t, kind: "emoji" }))
    };
  }
  function qHuruf(level) {
    const pool = BALAP_LETTERS[level];
    const ls = distinct(3, () => pick(pool));
    const t = pick(ls);
    return {
      key: "huruf" + t, prompt: `Ambil huruf ${t}!`, speak: `Ambil huruf ${BALAP_LETTER_SAY[t]}!`,
      choices: ls.map(l => ({ label: l, ok: l === t, kind: "text" }))
    };
  }
  function qJumlah(level) {
    const max = BALAP_MAX_COUNT[level];
    const ic = pick(ANGKA_ICONS);
    const nums = distinct(3, () => 1 + rnd(max));
    const target = pick(nums);
    return {
      key: "jumlah" + ic.nama + target,
      prompt: `Ada berapa? ${ic.icon.repeat(target)}`,
      speak: `Ada berapa ${ic.nama}?`,
      choices: nums.map(n => ({ label: String(n), ok: n === target, kind: "text" }))
    };
  }
  function qKategori() {
    const cat = pick(BALAP_CATEGORIES);
    const yes = KATEGORI_ITEMS.filter(i => i.tags.includes(cat.tag));
    const no = KATEGORI_ITEMS.filter(i => !i.tags.includes(cat.tag));
    if (yes.length < 1 || no.length < 2) return qGambar();
    const good = pick(yes);
    const bad = distinct(2, () => { const b = pick(no); return { key: b.nama, b }; }).map(o => o.b);
    return {
      key: "kat" + cat.tag + good.nama, prompt: `Ambil yang ${cat.sebut.toUpperCase()}!`, speak: `Ambil yang ${cat.sebut}!`,
      choices: [good, ...bad].map(it => ({ label: it.icon, ok: it === good, kind: "emoji" }))
    };
  }

  function buildQuestion() {
    const level = lvl();
    for (let tries = 0; tries < 8; tries++) {
      const type = weighted(BALAP_QUESTION_WEIGHTS[level]);
      let q;
      try {
        q = { angka: qAngka, warna: qWarna, gambar: qGambar, huruf: qHuruf, jumlah: qJumlah, kategori: qKategori }[type](level);
      } catch (e) { continue; }
      if (q.choices.length < 3) continue;
      if (recentKeys.includes(q.key)) continue;
      recentKeys.push(q.key);
      if (recentKeys.length > 24) recentKeys.shift();
      q.choices = shuffleArray(q.choices);
      return q;
    }
    const q = qAngka(level);
    q.choices = shuffleArray(q.choices);
    return q;
  }

  // ---------- Three.js ----------
  let renderer = null, scene = null, camera = null, root = null;
  let threeOk = false;
  let contextLost = false;
  let pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);

  function initThree() {
    if (threeOk) return true;
    try {
      if (typeof THREE === "undefined") throw new Error("no three");
      renderer = new THREE.WebGLRenderer({ canvas: elCanvas, antialias: false, alpha: false, powerPreference: "high-performance" });
      renderer.setPixelRatio(pixelRatio);
      camera = new THREE.PerspectiveCamera(62, 1, 0.5, 520);
      elCanvas.addEventListener("webglcontextlost", e => {
        e.preventDefault();
        contextLost = true;
      }, false);
      elCanvas.addEventListener("webglcontextrestored", () => {
        contextLost = false;
        resize();
        if (race && scene && camera) {
          try { renderer.render(scene, camera); } catch (_) {}
        }
      }, false);
      threeOk = true;
      resize();
      if (window.ResizeObserver) new ResizeObserver(resize).observe(elStage);
      window.addEventListener("resize", resize);
      return true;
    } catch (e) {
      console.warn("WebGL tidak tersedia", e);
      return false;
    }
  }
  function resize() {
    if (!threeOk || !renderer || !camera) return;
    const w = elStage.clientWidth || 360, h = elStage.clientHeight || 520;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }

  function disposeRoot() {
    if (!root) return;
    root.traverse(o => {
      if (o.geometry && !o.geometry.userData.shared) o.geometry.dispose();
      if (o.material) {
        const ms = Array.isArray(o.material) ? o.material : [o.material];
        ms.forEach(m => { if (m.map) m.map.dispose(); if (!m.userData.shared) m.dispose(); });
      }
    });
    scene.remove(root);
    root = null;
  }

  const matCache = {};
  function mat(color) {
    const k = String(color);
    if (!matCache[k]) { matCache[k] = new THREE.MeshLambertMaterial({ color }); matCache[k].userData.shared = true; }
    return matCache[k];
  }
  const geoCache = {};
  function geo(name, make) {
    if (!geoCache[name]) { geoCache[name] = make(); geoCache[name].userData.shared = true; }
    return geoCache[name];
  }
  function box(w, h, d, color) { return new THREE.Mesh(geo(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d)), mat(color)); }

  function textSprite(draw, size, scale) {
    const c = document.createElement("canvas");
    c.width = c.height = size;
    draw(c.getContext("2d"), size);
    const tex = new THREE.CanvasTexture(c);
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
    sp.scale.set(scale, scale, 1);
    return sp;
  }
  function emojiSprite(emoji, scale) {
    return textSprite((g, s) => {
      g.font = `${s * 0.72}px sans-serif`; g.textAlign = "center"; g.textBaseline = "middle";
      g.fillText(emoji, s / 2, s / 2 + s * 0.04);
    }, 128, scale);
  }
  function choiceSprite(ch) {
    return textSprite((g, s) => {
      g.fillStyle = "rgba(255,255,255,0.96)";
      g.strokeStyle = "#1e293b"; g.lineWidth = 8;
      const r = 22, p = 6;
      g.beginPath();
      g.moveTo(p + r, p); g.arcTo(s - p, p, s - p, s - p, r); g.arcTo(s - p, s - p, p, s - p, r);
      g.arcTo(p, s - p, p, p, r); g.arcTo(p, p, s - p, p, r); g.closePath();
      g.fill(); g.stroke();
      g.textAlign = "center"; g.textBaseline = "middle";
      if (ch.kind === "color") {
        g.fillStyle = ch.color; g.beginPath(); g.arc(s / 2, s / 2, s * 0.32, 0, 7); g.fill();
        g.lineWidth = 6; g.stroke();
      } else if (ch.kind === "emoji") {
        g.font = `${s * 0.6}px sans-serif`; g.fillStyle = "#000"; g.fillText(ch.label, s / 2, s / 2 + s * 0.04);
      } else {
        g.font = `bold ${s * 0.62}px sans-serif`; g.fillStyle = "#1e293b"; g.fillText(ch.label, s / 2, s / 2 + s * 0.04);
      }
    }, 128, 3.6);
  }

  function makeCar(color) {
    const g = new THREE.Group();
    const body = box(2.4, 0.8, 4.4, color); body.position.y = 0.85; g.add(body);
    const cab = box(1.8, 0.7, 2, 0xf8fafc); cab.position.set(0, 1.6, 0.3); g.add(cab);
    const wg = geo("wheel", () => new THREE.CylinderGeometry(0.55, 0.55, 0.45, 14));
    [[-1.3, 1.4], [1.3, 1.4], [-1.3, -1.4], [1.3, -1.4]].forEach(([x, z]) => {
      const w = new THREE.Mesh(wg, mat(0x1f2937)); w.rotation.z = Math.PI / 2; w.position.set(x, 0.55, z); g.add(w);
    });
    const flame = new THREE.Mesh(geo("flameC", () => new THREE.ConeGeometry(0.5, 2, 8)), mat(0xff9d1a));
    flame.rotation.x = Math.PI / 2; flame.position.set(0, 0.9, 3.4); flame.visible = false; g.add(flame);
    g.userData.flame = flame;
    return g;
  }
  function makeRocket(color) {
    const g = new THREE.Group();
    const body = new THREE.Mesh(geo("rbody", () => new THREE.CylinderGeometry(0.95, 0.95, 4, 14)), mat(0xf1f5f9));
    body.rotation.x = Math.PI / 2; body.position.y = 1.6; g.add(body);
    const nose = new THREE.Mesh(geo("rnose", () => new THREE.ConeGeometry(0.95, 1.8, 14)), mat(color));
    nose.rotation.x = -Math.PI / 2; nose.position.set(0, 1.6, -2.9); g.add(nose);
    const win = new THREE.Mesh(geo("rwin", () => new THREE.SphereGeometry(0.5, 10, 8)), mat(0x38bdf8));
    win.position.set(0, 2.1, -0.6); g.add(win);
    [[-1.2, 0], [1.2, 0]].forEach(([x]) => {
      const f = box(0.25, 1.2, 1.4, color); f.position.set(x, 1.0, 1.4); f.rotation.z = x < 0 ? 0.4 : -0.4; g.add(f);
    });
    const fin = box(0.25, 1.3, 1.2, color); fin.position.set(0, 2.5, 1.6); g.add(fin);
    const flame = new THREE.Mesh(geo("flameR", () => new THREE.ConeGeometry(0.7, 2.6, 8)), mat(0xff7a1a));
    flame.rotation.x = Math.PI / 2; flame.position.set(0, 1.6, 3.3); g.add(flame);
    g.userData.flame = flame; g.userData.always = true;
    return g;
  }

  // ---------- Lintasan ----------
  function buildTrack(theme) {
    root = new THREE.Group();
    scene.add(root);
    const space = theme === "angkasa";
    const bg = space ? 0x0b1026 : 0x8fd3ff;
    scene.background = new THREE.Color(bg);
    scene.fog = new THREE.Fog(bg, 70, 260);

    root.add(Object.assign(new THREE.AmbientLight(0xffffff, space ? 0.65 : 0.8)));
    const sun = new THREE.DirectionalLight(0xffffff, space ? 0.7 : 0.9);
    sun.position.set(20, 40, 10); root.add(sun);

    const total = L + 160;
    const ground = box(600, 0.2, total, space ? 0x1b1442 : 0x7ccf5a);
    ground.position.set(0, -0.15, -L / 2 + 40); root.add(ground);
    const road = box(15.5, 0.2, total, space ? 0x2a3a7a : 0x4b5563);
    road.position.set(0, -0.02, -L / 2 + 40); root.add(road);

    for (const x of [-7.75, 7.75]) {
      for (let z = 20; z > -L - 100; z -= 8) {
        const k = box(0.8, 0.3, 4, ((z / 8) | 0) % 2 ? 0xffffff : 0xef4444);
        k.position.set(x, 0.12, z); root.add(k);
      }
    }
    for (const x of [-2.25, 2.25]) {
      for (let z = 20; z > -L - 100; z -= 10) {
        const d = box(0.3, 0.05, 4, space ? 0x9bb4ff : 0xf8fafc); d.position.set(x, 0.1, z); root.add(d);
      }
    }

    // garis start & finis
    function checker(z) {
      for (let i = 0; i < 10; i++) for (let j = 0; j < 2; j++) {
        const c = box(1.5, 0.06, 1.5, (i + j) % 2 ? 0x111827 : 0xffffff);
        c.position.set(-6.75 + i * 1.5, 0.14, z - j * 1.5); root.add(c);
      }
    }
    checker(0); checker(-L);
    const post = box(0.8, 9, 0.8, 0xef4444);
    const arch = box(17, 1.6, 0.8, 0x111827);
    arch.position.set(0, 9, -L); root.add(arch);
    [-8.2, 8.2].forEach(x => { const p = post.clone(); p.position.set(x, 4.5, -L); root.add(p); });
    const fl = emojiSprite("🏁", 5); fl.position.set(0, 9, -L + 0.6); root.add(fl);

    // dekorasi samping
    const rnd2 = (a, b) => a + Math.random() * (b - a);
    const cols = [0xf87171, 0xfbbf24, 0x60a5fa, 0xa78bfa, 0x34d399, 0xf472b6];
    for (const side of [-1, 1]) {
      for (let z = 10; z > -L - 90; z -= rnd2(10, 18)) {
        const x = side * rnd2(13, 34);
        if (space) {
          if (Math.random() < 0.55) {
            const r = rnd2(1.5, 5);
            const s = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat(pick(cols)));
            s.position.set(x, r + rnd2(0, 8), z); root.add(s);
            if (Math.random() < 0.3) {
              const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.6, 0.25, 6, 20), mat(0xfde68a));
              ring.rotation.x = Math.PI / 2.4; ring.position.copy(s.position); root.add(ring);
            }
          } else {
            const c = box(1.5, rnd2(3, 7), 1.5, 0x93c5fd); c.position.set(x, 2, z); root.add(c);
          }
        } else if (Math.random() < 0.65) {
          const h = rnd2(5, 20), w = rnd2(4, 8);
          const b = box(w, h, w, pick(cols)); b.position.set(x, h / 2, z); root.add(b);
          const roof = box(w + 0.4, 0.6, w + 0.4, 0x334155); roof.position.set(x, h + 0.3, z); root.add(roof);
        } else {
          const t = box(0.7, 2.4, 0.7, 0x92400e); t.position.set(x, 1.2, z); root.add(t);
          const cone = new THREE.Mesh(geo("treeTop", () => new THREE.ConeGeometry(2.2, 5, 8)), mat(0x16a34a));
          cone.position.set(x, 5, z); root.add(cone);
        }
      }
    }
    if (space) {
      const n = 260, pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { pos[i * 3] = rnd2(-150, 150); pos[i * 3 + 1] = rnd2(8, 90); pos[i * 3 + 2] = rnd2(-L - 100, 40); }
      const pg = new THREE.BufferGeometry();
      pg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      root.add(new THREE.Points(pg, new THREE.PointsMaterial({ color: 0xffffff, size: 1.3, fog: false })));
    }
  }

  // ---------- State balapan ----------
  let phase = "select"; // select | countdown | race | finish
  let vehicle = BALAP_VEHICLES[0];
  let race = null;
  let rafId = 0, lastT = 0, fpsAcc = 0, fpsN = 0;
  let sessionToken = 0;
  let failBal = 0;

  function toastMsg(text, ms = 1100) {
    elToast.textContent = text;
    elToast.classList.remove("hidden");
    clearTimeout(toastMsg.t);
    toastMsg.t = setTimeout(() => elToast.classList.add("hidden"), ms);
  }

  function makeRacer(def, isRocket, lane) {
    const color = isRocket ? def.rocket : def.color;
    const g = isRocket ? makeRocket(color) : makeCar(color);
    const sp = emojiSprite(def.icon, 2.6);
    sp.position.set(0, isRocket ? 3.9 : 3.3, 0.3);
    g.add(sp);
    g.position.set(lane, isRocket ? 0.6 : 0, 0);
    root.add(g);
    return g;
  }

  function startRace(veh) {
    if (!initThree()) {
      toastMsg("Perangkat ini belum mendukung 3D 😢", 2500);
      return;
    }
    vehicle = veh;
    sessionToken++;
    scene = scene || new THREE.Scene();
    disposeRoot();
    buildTrack(veh.theme);
    const isRocket = veh.id === "roket";

    const gates = [];
    for (let i = 0; i < CFG.gates; i++) {
      const d = (CFG.gateStart + i * (CFG.gateEnd - CFG.gateStart) / Math.max(1, CFG.gates - 1)) * L;
      const q = buildQuestion();
      const grp = new THREE.Group();
      grp.position.z = -d;
      [-8.2, 8.2].forEach(x => { const p = box(0.7, 7, 0.7, 0xfacc15); p.position.set(x, 3.5, 0); grp.add(p); });
      const top = box(17, 0.8, 0.7, 0xfacc15); top.position.y = 7.2; grp.add(top);
      q.choices.forEach((ch, k) => { const s = choiceSprite(ch); s.position.set(LANES[k], 5.0, 0); grp.add(s); });
      root.add(grp);
      gates.push({ d, q, state: "wait", grp });
    }

    race = {
      gates, correct: 0, answered: 0, t: 0, gi: 0,
      me: { x: 0, speed: BASE, boost: 0, slow: 0, lane: 0, fin: null, mesh: makeRacer(BALAP_RACERS[0], isRocket, 0) },
      opps: [1, 2].map(i => ({
        x: 0, skill: i === 1 ? 0.98 + Math.random() * 0.08 : 0.95 + Math.random() * 0.08,
        ph: Math.random() * 6, fin: null, mesh: makeRacer(BALAP_RACERS[i], isRocket, LANES[i === 1 ? 0 : 2])
      })),
      finishTimer: 0
    };
    race.opps.forEach((o, idx) => { o.mesh.position.x = idx === 0 ? LANES[0] : LANES[2]; });

    elSelect.classList.add("hidden");
    elResult.classList.add("hidden");
    elCert.classList.add("hidden");
    elStage.classList.remove("hidden");
    elQ.classList.add("hidden");
    elPlace.textContent = "🥇 1/3";
    updateProgressBar();
    resize();
    renderFrame(0);
    countdown();
  }

  function countdown() {
    phase = "countdown";
    const my = sessionToken;
    const steps = ["3", "2", "1", "GO!"];
    let i = 0;
    elCount.classList.remove("hidden");
    function step() {
      if (my !== sessionToken || activeGame !== "balap") return;
      elCount.textContent = steps[i];
      elCount.classList.remove("pop"); void elCount.offsetWidth; elCount.classList.add("pop");
      if (i < 3) { playTone(440, "square", 0.12, 0.12); speakText(["tiga", "dua", "satu"][i]); }
      else { playTone(880, "square", 0.3, 0.14); speakText("Mulai!"); phase = "race"; lastT = performance.now(); }
      i++;
      if (i < steps.length) setTimeout(step, 900);
      else setTimeout(() => { if (my === sessionToken) elCount.classList.add("hidden"); }, 700);
    }
    step();
    startLoop();
  }

  function startLoop() {
    cancelAnimationFrame(rafId);
    lastT = performance.now();
    const tick = now => {
      rafId = requestAnimationFrame(tick);
      try {
        const dt = Math.min(0.05, Math.max(0, (now - lastT) / 1000));
        lastT = now;
        update(dt);
        renderFrame(dt);
        // turunkan resolusi otomatis bila perangkat lambat
        if (dt > 0) {
          fpsAcc += dt; fpsN++;
          if (fpsN >= 90) {
            if (fpsAcc / fpsN > 0.03 && pixelRatio > 0.75) {
              pixelRatio = Math.max(0.75, pixelRatio - 0.25);
              renderer.setPixelRatio(pixelRatio);
              resize();
            }
            fpsAcc = 0; fpsN = 0;
          }
        }
      } catch (e) {
        console.warn("Balap loop error:", e);
      }
    };
    rafId = requestAnimationFrame(tick);
  }
  function stopLoop() { cancelAnimationFrame(rafId); rafId = 0; }

  function showQuestion(g) {
    const q = g.q;
    elQPrompt.innerHTML = q.prompt;
    elQPrompt.onclick = () => speakText(q.speak);
    elQChoices.innerHTML = "";
    q.choices.forEach((ch, k) => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "balap-choice";
      if (ch.kind === "color") { b.style.background = ch.color; b.setAttribute("aria-label", "warna"); }
      else b.textContent = ch.label;
      b.onclick = () => answer(g, k);
      elQChoices.appendChild(b);
    });
    elQ.classList.remove("hidden");
    speakText(q.speak);
  }

  function answer(g, k, auto) {
    try {
      if (!g || !race || g.state !== "active" || phase !== "race") return;
      g.state = "done";
      if (g.grp) g.grp.visible = false;

      const ch = k >= 0 && Array.isArray(g.q?.choices) ? g.q.choices[k] : null;
      race.answered++;
      if (k >= 0 && LANES[k] !== undefined) race.me.lane = LANES[k];

      const btns = elQChoices.children;
      for (let i = 0; i < btns.length; i++) {
        btns[i].disabled = true;
        if (g.q.choices[i] && g.q.choices[i].ok) btns[i].classList.add("right");
        else if (i === k) btns[i].classList.add("wrong");
      }

      if (ch && ch.ok) {
        race.correct++;
        race.me.boost = CFG.boostAmount; race.me.slow = 0;
        try { playTing(784); playTone(660, "triangle", 0.2, 0.1); } catch (_) {}
        toastMsg("⚡ Turbo!");
        try { speakText(pick(["Betul!", "Hebat!", "Keren!", "Pintar!"])); } catch (_) {}
      } else {
        race.me.slow = CFG.slowDuration;
        try { playWrongSound(); } catch (_) {}
        toastMsg(auto ? "⏰ Terlewat!" : "💨 Ups, coba lagi!");
        try { speakText(auto ? "Ayo lebih cepat ya!" : "Ups, belum tepat!"); } catch (_) {}
      }

      const my = sessionToken;
      if (auto) {
        elQ.classList.add("hidden");
      } else {
        setTimeout(() => { if (my === sessionToken) elQ.classList.add("hidden"); }, 650);
      }
    } catch (e) {
      console.warn("Balap answer error:", e);
      elQ.classList.add("hidden");
    }
  }

  // ---------- Update per frame ----------
  function update(dt) {
    if (!race) return;
    const me = race.me;
    if (phase === "race" || phase === "finish") {
      race.t += dt;
      // pemain
      if (me.fin === null) {
        const v = BASE * (1 + me.boost) * (me.slow > 0 ? CFG.slowFactor : 1);
        me.x += v * dt;
        me.speed = v;
        me.boost = Math.max(0, me.boost - CFG.boostAmount / CFG.boostDuration * dt);
        me.slow = Math.max(0, me.slow - dt);
        // gerbang
        race.gates.forEach(g => {
          if (g.state === "wait" && me.x >= g.d - CFG.activateDistance) { g.state = "active"; showQuestion(g); }
          if (g.state === "active" && me.x >= g.d) { answer(g, -1, true); }
          if (g.grp && (g.state === "done" || me.x > g.d + 1.5)) { g.grp.visible = false; }
        });
        if (me.x >= L) {
          me.fin = race.t;
          me.x = L;
          finishRace();
        }
      } else {
        me.x += BASE * 0.6 * dt; me.speed = BASE * 0.6;
        race.gates.forEach(g => { if (g.grp && me.x > g.d + 1.5) g.grp.visible = false; });
      }
      // lawan
      race.opps.forEach(o => {
        const gap = (me.x - o.x) / L;
        let f = o.skill * (1 + CFG.rubberBand * gap + 0.08 * Math.sin(race.t * 0.7 + o.ph));
        f = Math.min(CFG.oppMaxFactor, Math.max(CFG.oppMinFactor, f));
        o.x += BASE * f * dt;
        if (o.fin === null && o.x >= L) o.fin = race.t;
      });
    }
    updateHud();
  }

  function currentPlace() {
    const me = race.me;
    return 1 + race.opps.filter(o => o.x > me.x).length;
  }
  function updateHud() {
    const p = currentPlace();
    elPlace.textContent = `${["", "🥇", "🥈", "🥉"][p]} ${p}/3`;
    updateProgressBar();
  }
  function updateProgressBar() {
    if (!race) return;
    const f = x => `${Math.min(100, Math.max(0, x / L * 100))}%`;
    bpMe.style.left = f(race.me.x); bpO1.style.left = f(race.opps[0].x); bpO2.style.left = f(race.opps[1].x);
  }

  function renderFrame(dt) {
    if (!race || !renderer || !scene || !camera || contextLost) return;
    const t = race.t;
    const all = [race.me, ...race.opps];
    all.forEach((r, idx) => {
      const m = r.mesh;
      m.position.z = -Math.min(r.x, L + 80);
      if (r === race.me) m.position.x += (race.me.lane - m.position.x) * Math.min(1, dt * 7);
      const rocket = vehicle.id === "roket";
      m.position.y = rocket ? 0.6 + Math.sin(t * 5 + idx) * 0.12 : Math.abs(Math.sin(t * 14 + idx)) * 0.05;
      m.rotation.z = r === race.me ? (race.me.lane - m.position.x) * -0.05 : 0;
      const fl = m.userData.flame;
      if (fl) {
        const boosted = r === race.me ? r.boost > 0.05 : false;
        if (!m.userData.always) fl.visible = boosted;
        fl.scale.setScalar(boosted ? 1.2 + Math.sin(t * 40) * 0.2 : 0.7 + Math.sin(t * 30) * 0.1);
      }
    });
    const me = race.me;
    const cx = me.mesh.position.x * 0.55;
    const fov = 62 + me.boost * 14;
    if (Math.abs(camera.fov - fov) > 0.1) { camera.fov += (fov - camera.fov) * Math.min(1, dt * 6 + 0.01); camera.updateProjectionMatrix(); }
    camera.position.set(cx, 7.4, -me.x + 13.5);
    camera.lookAt(cx, 1.6, -me.x - 16);
    renderer.render(scene, camera);
  }

  // ---------- Selesai ----------
  function finishRace() {
    phase = "finish";
    elQ.classList.add("hidden");
    const my = sessionToken;
    const place = Math.min(3, Math.max(1, 1 + race.opps.filter(o => o.fin !== null && o.fin < race.me.fin).length));
    const perfect = race.correct === CFG.gates;
    let stars = (CFG.starsByPlace[place] || 1) + (perfect ? CFG.perfectBonus : 0);
    state.stars += stars;
    if (place === 1) { state.trophies = (state.trophies || 0) + 1; }

    // naik / turun level
    let levelMsg = "";
    const ok = race.correct;
    if (ok >= CFG.gates - 1 && place <= 2) {
      state.streaks.balap = (state.streaks.balap || 0) + 1;
      failBal = 0;
      if (state.streaks.balap >= 2) {
        state.streaks.balap = 0;
        if (state.levels.balap < MAX_LEVELS.balap) { state.levels.balap++; levelMsg = `🚀 Naik ke Level ${state.levels.balap}!`; }
        else { state.stars += 2; stars += 2; levelMsg = "🏆 Level tertinggi! Bonus +2 ⭐"; }
      }
    } else if (ok <= 3) {
      state.streaks.balap = 0;
      failBal++;
      if (failBal >= 2 && state.levels.balap > 1) { failBal = 0; state.levels.balap--; levelMsg = `Latihan di Level ${state.levels.balap} dulu ya!`; }
    } else { state.streaks.balap = 0; failBal = 0; }
    saveProgress();
    updateTopBar();

    const nama = (state.childName || "").trim();
    const say = place === 1
      ? `Juara satu! Hebat sekali${nama ? " " + nama : ""}!`
      : place === 2 ? `Juara dua! Bagus${nama ? " " + nama : ""}, ayo coba lagi!` : `Juara tiga! Semangat${nama ? " " + nama : ""}, ayo coba lagi!`;
    if (place === 1) { playWinSound(); launchConfetti(); setTimeout(() => { if (my === sessionToken) launchConfetti(); }, 900); }
    else playTing(784);

    setTimeout(() => {
      if (my !== sessionToken || activeGame !== "balap") return;
      showResult(place, stars, perfect, levelMsg, say);
    }, 1400);
  }

  function showResult(place, stars, perfect, levelMsg, say) {
    const podium = [];
    podium[place - 1] = { icon: "🐼", me: true };
    const others = race.opps.map((o, i) => ({ icon: BALAP_RACERS[i + 1].icon, fin: o.fin, x: o.x })).sort((a, b) => (a.fin ?? 1e9) - (b.fin ?? 1e9) || b.x - a.x);
    let oi = 0;
    for (let i = 0; i < 3; i++) if (!podium[i]) podium[i] = others[oi++];
    const medals = ["🥇", "🥈", "🥉"];
    const heights = [110, 80, 56];
    const cols = [1, 0, 2].map(i => `<div class="pod-col"><div class="pod-icon${podium[i].me ? " me" : ""}">${podium[i].icon}</div><div class="pod-block" style="height:${heights[i]}px">${medals[i]}</div></div>`).join("");
    elResult.innerHTML = `
      <div class="balap-result-box">
        <h2>${place === 1 ? "🏆 JUARA 1!" : place === 2 ? "🥈 Juara 2" : "🥉 Juara 3"}</h2>
        <div class="podium">${cols}</div>
        <p class="res-line">Jawaban benar: <b>${race.correct}/${CFG.gates}</b>${perfect ? " ✨ Sempurna!" : ""}</p>
        <p class="res-line">⭐ +${stars} bintang</p>
        ${levelMsg ? `<p class="res-level">${levelMsg}</p>` : ""}
        <div class="res-btns">
          ${place === 1 ? '<button class="primary-modal-btn" id="balap-btn-cert" type="button">📜 Lihat Piagam</button>' : ""}
          <button class="primary-modal-btn" id="balap-btn-again" type="button">🔁 Main Lagi</button>
          <button class="secondary-modal-btn" id="balap-btn-change" type="button">🚗 Ganti Kendaraan</button>
        </div>
      </div>`;
    elResult.classList.remove("hidden");
    const cert = $("balap-btn-cert");
    if (cert) cert.onclick = () => showCert();
    $("balap-btn-again").onclick = () => { playTone(520, "sine", 0.08); startRace(vehicle); };
    $("balap-btn-change").onclick = () => { playTone(420, "sine", 0.08); toSelect(); };
    speakText(say);
  }

  function showCert() {
    const nama = (state.childName || "").trim() || "Anak Pintar";
    const tgl = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
    elCert.innerHTML = `
      <div class="cert-box">
        <div class="cert-trophy">🏆</div>
        <div class="cert-small">PIAGAM</div>
        <div class="cert-big">JUARA 1</div>
        <div class="cert-small">diberikan kepada</div>
        <div class="cert-name">${nama.replace(/[<>&]/g, "")}</div>
        <div class="cert-small">Balapan Panda • ${vehicle.nama} ${vehicle.icon}</div>
        <div class="cert-small">${tgl}</div>
        <div class="cert-count">Total juara 1: ${state.trophies || 1} ⭐</div>
        <button class="primary-modal-btn" id="balap-cert-close" type="button">Tutup</button>
      </div>`;
    elCert.classList.remove("hidden");
    launchConfetti();
    speakText(`Piagam juara satu untuk ${nama}!`);
    $("balap-cert-close").onclick = () => elCert.classList.add("hidden");
  }

  // ---------- Layar pilih kendaraan ----------
  function toSelect() {
    phase = "select";
    sessionToken++;
    stopLoop();
    clearTimeout(toastMsg.t);
    elToast.classList.add("hidden");
    elStage.classList.add("hidden");
    elResult.classList.add("hidden");
    elCert.classList.add("hidden");
    elQ.classList.add("hidden");
    elSelect.classList.remove("hidden");
    elVehicles.innerHTML = "";
    BALAP_VEHICLES.forEach(v => {
      const b = document.createElement("button");
      b.type = "button";
      b.className = "balap-vehicle";
      b.innerHTML = `<span class="bv-icon">${v.icon}</span><strong>${v.nama}</strong><small>${v.theme === "angkasa" ? "Lintasan Angkasa 🌌" : "Lintasan Kota 🏙️"}</small>`;
      b.onclick = () => { playTone(560, "sine", 0.1); startRace(v); };
      elVehicles.appendChild(b);
    });
    elTrophy.textContent = (state.trophies || 0) > 0 ? `🏆 Juara 1: ${state.trophies} kali` : "Jawab gerbang dengan benar supaya melaju kencang!";
    speakText("Pilih kendaraanmu!");
  }

  window.balapOpen = function () { initThree(); toSelect(); };
  window.balapStop = function () {
    sessionToken++;
    stopLoop();
    clearTimeout(toastMsg.t);
    elToast.classList.add("hidden");
    phase = "select";
    elQ.classList.add("hidden");
    elCount.classList.add("hidden");
    elResult.classList.add("hidden");
    elCert.classList.add("hidden");
  };
  // untuk pengujian otomatis
  window.__balap = { get race() { return race; }, get phase() { return phase; }, answerAll(correct) {
    if (!race) return false;
    const g = race.gates.find(x => x.state === "active");
    if (!g) return false;
    const k = g.q.choices.findIndex(c => c.ok === correct);
    answer(g, k < 0 ? 0 : k);
    return true;
  } };
})();
