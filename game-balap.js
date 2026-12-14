// =====================================================================
// GAME 4: BALAPAN PANDA 3D
// Jawab soal di gerbang: benar = turbo, salah = melambat.
// Geser jalur dengan tombol ◀ ▶ untuk mengambil bintang di jalan.
// Juara 1 dengan banyak jawaban benar = naik level + piala.
// =====================================================================
(function () {
  const LANES = [-4.2, 0, 4.2];
  const LEN = 520;
  const BALAP_LEVEL = {
    // gerbang, tingkat soal (1-4), kekuatan lawan
    1: { gates: 4, diff: 1, opp: 0.8 },  2: { gates: 5, diff: 1, opp: 0.84 }, 3: { gates: 5, diff: 2, opp: 0.86 },
    4: { gates: 6, diff: 2, opp: 0.88 }, 5: { gates: 6, diff: 2, opp: 0.9 },  6: { gates: 7, diff: 3, opp: 0.92 },
    7: { gates: 7, diff: 3, opp: 0.94 }, 8: { gates: 8, diff: 3, opp: 0.96 }, 9: { gates: 8, diff: 4, opp: 0.98 },
    10: { gates: 9, diff: 4, opp: 1.0 }
  };
  const VEHICLES = [
    { id: "mobil", icon: "🚗", nama: "Mobil", theme: "kota", min: 0 },
    { id: "roket", icon: "🚀", nama: "Roket", theme: "angkasa", min: 0 },
    { id: "kapal", icon: "🚤", nama: "Kapal Cepat", theme: "laut", min: 30 }
  ];
  const RACERS = [
    { id: "panda", icon: "🐼", nama: "Panda", color: 0xef4444, face: 0xffffff },
    { id: "harimau", icon: "🐯", nama: "Harimau", color: 0xf59e0b, face: 0xfb923c },
    { id: "kelinci", icon: "🐰", nama: "Kelinci", color: 0x3b82f6, face: 0xf1f5f9 }
  ];
  const WARNA = [["merah", "#ef4444"], ["biru", "#3b82f6"], ["kuning", "#facc15"], ["hijau", "#22c55e"], ["oranye", "#f97316"], ["ungu", "#a855f7"], ["merah muda", "#f472b6"]];
  const HURUF = { 1: "AIUEO", 2: "AIUEOBKMSP", 3: "ABDEGIKLMNOPRSTU", 4: "ABCDEFGHIJKLMNOPRSTUWYZ" };
  const MAXN = { 1: 5, 2: 9, 3: 12, 4: 20 };
  const GRUP = [["hewan", "hewan"], ["buah", "buah"], ["kendaraan", "kendaraan"], ["makanan", "makanan"], ["pakaian", "pakaian"], ["sayur", "sayur"], ["mainan", "mainan"]];

  let stage, tok, T = null, raf = 0;

  // ---------------- SOAL GERBANG ----------------
  function genQuestion(diff) {
    const types = diff === 1 ? ["angka", "warna", "gambar", "gambar", "huruf"] : diff === 2 ? ["angka", "warna", "gambar", "huruf", "jumlah", "grup"] : ["angka", "huruf", "jumlah", "grup", "tambah", "gambar"];
    const type = PP.pick(types);
    const R = PP.rand;
    if (type === "angka") {
      const nums = PP.sample(Array.from({ length: MAXN[diff] }, (_, i) => i + 1), 3);
      const t = PP.pick(nums);
      return { ask: `Ambil angka ${t}!`, say: `Ambil angka ${t}!`, choices: nums.map(n => ({ label: String(n), ok: n === t })) };
    }
    if (type === "warna") {
      const ws = PP.sample(WARNA, 3);
      const t = PP.pick(ws);
      return { ask: `Ambil warna ${t[0].toUpperCase()}!`, say: `Ambil warna ${t[0]}!`, choices: ws.map(w => ({ color: w[1], label: "", ok: w === t })) };
    }
    if (type === "gambar") {
      const its = PP.sample(KATEGORI_ITEMS.filter(i => i.tags.includes("hewan") || i.tags.includes("buah") || i.tags.includes("kendaraan")), 3, i => i.icon);
      const t = PP.pick(its);
      return { ask: `Ambil ${t.nama.toLowerCase()}!`, say: `Ambil ${t.nama}!`, choices: its.map(i => ({ label: i.icon, ok: i === t })) };
    }
    if (type === "huruf") {
      const ls = PP.sample(HURUF[diff].split(""), 3);
      const t = PP.pick(ls);
      return { ask: `Ambil huruf ${t}!`, say: `Ambil huruf ${PP.huruf(t)}!`, choices: ls.map(l => ({ label: l, ok: l === t })) };
    }
    if (type === "jumlah") {
      const max = diff <= 2 ? 4 : 6;
      const ns = PP.sample(Array.from({ length: max }, (_, i) => i + 1), 3);
      const t = PP.pick(ns);
      const e = PP.pick(["⭐", "🍎", "🎈", "🐟"]);
      return { ask: `Ambil yang ada ${t}!`, say: `Ambil yang jumlahnya ${t}!`, choices: ns.map(n => ({ label: e.repeat(n), count: n, ok: n === t })) };
    }
    if (type === "tambah") {
      const a = R(1, diff === 4 ? 6 : 4), b = R(1, diff === 4 ? 4 : 3);
      const set = new Set([a + b]);
      while (set.size < 3) set.add(Math.max(0, a + b + R(-2, 2)));
      return { ask: `${a} + ${b} = ?`, say: `${a} tambah ${b}, berapa?`, choices: PP.shuffle([...set]).map(n => ({ label: String(n), ok: n === a + b })) };
    }
    // grup
    const g = PP.pick(GRUP);
    const yes = PP.pick(KATEGORI_ITEMS.filter(i => i.tags.includes(g[0])));
    const no = PP.sample(KATEGORI_ITEMS.filter(i => !i.tags.includes(g[0])), 2, i => i.icon);
    return { ask: `Ambil ${g[1].toUpperCase()}!`, say: `Ambil yang termasuk ${g[1]}!`, choices: PP.shuffle([yes].concat(no)).map(i => ({ label: i.icon, ok: i === yes })) };
  }

  // ---------------- TAMPILAN ----------------
  function start(el) {
    stage = el;
    showSelect();
  }
  function showSelect() {
    teardown();
    tok = PP.newRound();
    stage.innerHTML = "";
    const lv = PP.level("balap");
    const box = PP.el("div", "race-select");
    box.appendChild(PP.el("div", "task-title", "🏁 Pilih kendaraanmu!"));
    const row = PP.el("div", "veh-row");
    VEHICLES.forEach(v => {
      const locked = PP.state.stars < v.min;
      const b = PP.el("button", "veh" + (locked ? " locked" : ""), `<span>${locked ? "🔒" : v.icon}</span><b>${v.nama}</b><small>${locked ? `Buka di ${v.min} ⭐` : v.theme === "kota" ? "Jalan kota" : v.theme === "angkasa" ? "Luar angkasa" : "Lautan"}</small>`);
      PP.tap(b, () => {
        if (locked) {
          PP.speak(`Kumpulkan ${v.min} bintang untuk membuka ${v.nama}!`);
          return;
        }
        PP.sfx.pop();
        startRace(v);
      });
      row.appendChild(b);
    });
    box.appendChild(row);
    box.appendChild(PP.el("p", "race-info", `🏆 Piala: <b>${PP.state.trophies}</b> &nbsp;•&nbsp; Gerbang soal: <b>${BALAP_LEVEL[lv].gates}</b>`));
    stage.appendChild(box);
    PP.prompt("Pilih kendaraanmu!", "Ayo balapan! Pilih kendaraanmu!");
  }

  // ---------------- 3D ----------------
  function mat(c, opts = {}) { return new THREE.MeshLambertMaterial(Object.assign({ color: c }, opts)); }
  function mesh(g, m) { const x = new THREE.Mesh(g, m); return x; }
  function labelTexture(draw, w = 256, h = 256) {
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    draw(cv.getContext("2d"), w, h);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }
  function choiceTexture(ch, accent) {
    return labelTexture((g, w, h) => {
      g.fillStyle = "#ffffff";
      roundRect(g, 8, 8, w - 16, h - 16, 40); g.fill();
      g.lineWidth = 14; g.strokeStyle = accent; roundRect(g, 8, 8, w - 16, h - 16, 40); g.stroke();
      if (ch.color) {
        g.fillStyle = ch.color; g.beginPath(); g.arc(w / 2, h / 2, 80, 0, 7); g.fill();
      } else {
        g.fillStyle = "#1e293b";
        g.textAlign = "center"; g.textBaseline = "middle";
        const n = ch.count || 0;
        const size = n > 3 ? 54 : n > 1 ? 70 : ch.label.length > 2 ? 90 : 140;
        g.font = `bold ${size}px -apple-system, "Segoe UI Emoji", sans-serif`;
        if (n > 3) {
          const half = Math.ceil(n / 2);
          g.fillText([...ch.label].slice(0, half).join(""), w / 2, h / 2 - 34);
          g.fillText([...ch.label].slice(half).join(""), w / 2, h / 2 + 38);
        } else g.fillText(ch.label, w / 2, h / 2 + 8);
      }
    });
  }
  function roundRect(g, x, y, w, h, r) {
    g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
    g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
  }
  const ACCENTS = ["#f43f5e", "#f59e0b", "#3b82f6"];

  function makeAnimalHead(r) {
    const g = new THREE.Group();
    const head = mesh(new THREE.SphereGeometry(0.75, 16, 12), mat(r.face));
    g.add(head);
    const dark = mat(r.id === "panda" ? 0x111827 : r.id === "harimau" ? 0x7c2d12 : 0xf9a8d4);
    if (r.id === "kelinci") {
      [-0.3, 0.3].forEach(x => { const e = mesh(new THREE.CapsuleGeometry(0.16, 0.8, 4, 8), mat(0xf1f5f9)); e.position.set(x, 1.05, 0); g.add(e); const inr = mesh(new THREE.CapsuleGeometry(0.08, 0.6, 4, 8), dark); inr.position.set(x, 1.05, -0.1); g.add(inr); });
    } else {
      [-0.5, 0.5].forEach(x => { const e = mesh(new THREE.SphereGeometry(0.28, 10, 8), dark); e.position.set(x, 0.6, 0); g.add(e); });
    }
    [-0.28, 0.28].forEach(x => {
      if (r.id === "panda") { const p = mesh(new THREE.SphereGeometry(0.22, 10, 8), dark); p.scale.set(1, 1.3, 0.6); p.position.set(x, 0.1, -0.6); g.add(p); }
      const eye = mesh(new THREE.SphereGeometry(0.09, 8, 6), mat(r.id === "panda" ? 0xffffff : 0x111827)); eye.position.set(x, 0.12, -0.72); g.add(eye);
    });
    const nose = mesh(new THREE.SphereGeometry(0.1, 8, 6), mat(0x111827)); nose.position.set(0, -0.12, -0.74); g.add(nose);
    return g;
  }
  function makeVehicle(r, theme) {
    const g = new THREE.Group();
    const body = mat(r.color);
    if (theme === "angkasa") {
      const tube = mesh(new THREE.CylinderGeometry(1.1, 1.1, 3.2, 16), body); tube.rotation.x = Math.PI / 2; g.add(tube);
      const nose = mesh(new THREE.ConeGeometry(1.1, 1.8, 16), mat(0xf8fafc)); nose.rotation.x = -Math.PI / 2; nose.position.z = -2.5; g.add(nose);
      [-1, 1].forEach(s => { const f = mesh(new THREE.BoxGeometry(0.2, 1.2, 1.2), mat(0xfacc15)); f.position.set(s * 1.2, 0, 1.1); g.add(f); });
      const flame = mesh(new THREE.ConeGeometry(0.5, 1.1, 12), new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.85 }));
      flame.rotation.x = Math.PI / 2; flame.position.z = 2.2; flame.name = "flame"; g.add(flame);
      const h = makeAnimalHead(r); h.position.set(0, 1.2, -0.2); h.scale.setScalar(0.85); g.add(h);
      g.position.y = 1.6;
    } else if (theme === "laut") {
      const hull = mesh(new THREE.BoxGeometry(2.4, 0.9, 4.2), body); hull.position.y = 0.4; g.add(hull);
      const prow = mesh(new THREE.ConeGeometry(1.2, 1.6, 4), body); prow.rotation.x = -Math.PI / 2; prow.rotation.y = Math.PI / 4; prow.position.set(0, 0.4, -2.8); g.add(prow);
      [-1.2, 1.2].forEach(x => { const rim = mesh(new THREE.BoxGeometry(0.2, 0.25, 4.3), mat(0xffffff)); rim.position.set(x, 0.95, 0); g.add(rim); });
      const seat = mesh(new THREE.BoxGeometry(2.2, 0.1, 4), mat(0xfde68a)); seat.position.y = 0.86; g.add(seat);
      const h = makeAnimalHead(r); h.position.set(0, 1.7, 0.6); h.scale.setScalar(0.85); g.add(h);
      g.position.y = 0.2;
    } else {
      const base = mesh(new THREE.BoxGeometry(2.4, 0.8, 4), body); base.position.y = 0.8; g.add(base);
      const front = mesh(new THREE.BoxGeometry(2.2, 0.5, 1.2), body); front.position.set(0, 1.3, -1.3); g.add(front);
      const stripe = mesh(new THREE.BoxGeometry(0.5, 0.82, 4.02), mat(0xffffff)); stripe.position.y = 0.81; g.add(stripe);
      [[-1.25, -1.3], [1.25, -1.3], [-1.25, 1.3], [1.25, 1.3]].forEach(([x, z]) => {
        const w = mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.45, 14), mat(0x1f2937)); w.rotation.z = Math.PI / 2; w.position.set(x, 0.55, z); w.name = "wheel"; g.add(w);
      });
      const h = makeAnimalHead(r); h.position.set(0, 2.1, 0.3); g.add(h);
    }
    return g;
  }
  function buildWorld(theme, gatesZ) {
    const scene = new THREE.Scene();
    const sky = theme === "angkasa" ? 0x1e1b4b : theme === "laut" ? 0x7dd3fc : 0x93c5fd;
    scene.background = new THREE.Color(sky);
    scene.fog = new THREE.Fog(sky, 60, 190);
    scene.add(new THREE.HemisphereLight(0xffffff, theme === "angkasa" ? 0x312e81 : 0x86efac, 0.9));
    const sun = new THREE.DirectionalLight(0xffffff, 0.9); sun.position.set(20, 40, 10); scene.add(sun);
    const groundCol = theme === "angkasa" ? 0x312e81 : theme === "laut" ? 0x0ea5e9 : 0x4ade80;
    const ground = mesh(new THREE.PlaneGeometry(400, LEN + 400), mat(groundCol)); ground.rotation.x = -Math.PI / 2; ground.position.z = -LEN / 2; scene.add(ground);
    const roadCol = theme === "angkasa" ? 0x4c1d95 : theme === "laut" ? 0x38bdf8 : 0x475569;
    const road = mesh(new THREE.PlaneGeometry(14, LEN + 200), mat(roadCol)); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.02, -LEN / 2); scene.add(road);
    const lineM = new THREE.MeshBasicMaterial({ color: theme === "laut" ? 0xffffff : 0xfde047 });
    const lineG = new THREE.PlaneGeometry(0.3, 3);
    for (let z = 0; z > -LEN - 60; z -= 8) [-2.1, 2.1].forEach(x => { const l = mesh(lineG, lineM); l.rotation.x = -Math.PI / 2; l.position.set(x, 0.04, z); scene.add(l); });
    [-7.2, 7.2].forEach(x => { const e = mesh(new THREE.BoxGeometry(0.4, 0.4, LEN + 200), mat(theme === "laut" ? 0xffffff : 0xef4444)); e.position.set(x, 0.2, -LEN / 2); scene.add(e); });
    // dekorasi samping
    const decoCount = 70;
    for (let i = 0; i < decoCount; i++) {
      const side = i % 2 ? 1 : -1;
      const z = -i * (LEN / decoCount) * 1.1 + 20;
      const x = side * (12 + Math.random() * 25);
      let d;
      if (theme === "kota") {
        if (Math.random() < 0.55) {
          d = new THREE.Group();
          const trunk = mesh(new THREE.CylinderGeometry(0.4, 0.5, 2.5, 8), mat(0x92400e)); trunk.position.y = 1.25; d.add(trunk);
          const top = mesh(new THREE.SphereGeometry(2, 10, 8), mat(PP.pick([0x16a34a, 0x22c55e, 0x15803d]))); top.position.y = 3.8; d.add(top);
        } else {
          const h = 6 + Math.random() * 14;
          d = mesh(new THREE.BoxGeometry(6, h, 6), mat(PP.pick([0xfda4af, 0xfde68a, 0xa5b4fc, 0x99f6e4, 0xfdba74])));
          d.position.y = h / 2;
        }
      } else if (theme === "angkasa") {
        d = mesh(new THREE.SphereGeometry(1 + Math.random() * 3.5, 14, 10), mat(PP.pick([0xf472b6, 0x60a5fa, 0xfacc15, 0x34d399, 0xfb923c]), { emissive: 0x111133 }));
        d.position.y = 3 + Math.random() * 14;
      } else {
        d = new THREE.Group();
        const isl = mesh(new THREE.CylinderGeometry(3, 4, 1.2, 12), mat(0xfde68a)); isl.position.y = 0.3; d.add(isl);
        const trunk = mesh(new THREE.CylinderGeometry(0.25, 0.35, 4, 6), mat(0x92400e)); trunk.position.y = 2.6; trunk.rotation.z = 0.2; d.add(trunk);
        const leaf = mesh(new THREE.ConeGeometry(2.2, 1.2, 6), mat(0x16a34a)); leaf.position.set(0.4, 4.6, 0); d.add(leaf);
      }
      d.position.x = x; d.position.z = z;
      scene.add(d);
    }
    if (theme === "angkasa") {
      const pts = new THREE.BufferGeometry();
      const arr = [];
      for (let i = 0; i < 500; i++) arr.push((Math.random() - 0.5) * 300, Math.random() * 90 + 5, -Math.random() * (LEN + 200) + 50);
      pts.setAttribute("position", new THREE.Float32BufferAttribute(arr, 3));
      scene.add(new THREE.Points(pts, new THREE.PointsMaterial({ color: 0xffffff, size: 0.6 })));
    }
    // garis finis
    const fin = labelTexture((g, w, h) => { const s = 32; for (let y = 0; y < h; y += s) for (let x = 0; x < w; x += s) { g.fillStyle = ((x + y) / s) % 2 ? "#111" : "#fff"; g.fillRect(x, y, s, s); } }, 256, 64);
    const finish = mesh(new THREE.PlaneGeometry(14, 3.5), new THREE.MeshBasicMaterial({ map: fin })); finish.rotation.x = -Math.PI / 2; finish.position.set(0, 0.05, -LEN); scene.add(finish);
    const banner = mesh(new THREE.PlaneGeometry(16, 2.4), new THREE.MeshBasicMaterial({ map: labelTexture((g, w, h) => { g.fillStyle = "#facc15"; g.fillRect(0, 0, w, h); g.fillStyle = "#b91c1c"; g.font = "bold 90px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("🏁 FINIS 🏁", w / 2, h / 2 + 6); }, 512, 128), side: THREE.DoubleSide }));
    banner.position.set(0, 8, -LEN); scene.add(banner);
    [-7.5, 7.5].forEach(x => { const p = mesh(new THREE.CylinderGeometry(0.3, 0.3, 9, 8), mat(0xffffff)); p.position.set(x, 4.5, -LEN); scene.add(p); });
    // gerbang
    const gates = gatesZ.map(z => {
      const grp = new THREE.Group();
      grp.position.z = z;
      const arch = mat(0xfbbf24);
      [-7.4, 7.4].forEach(x => { const p = mesh(new THREE.BoxGeometry(0.6, 8, 0.6), arch); p.position.set(x, 4, 0); grp.add(p); });
      const top = mesh(new THREE.BoxGeometry(15.4, 0.8, 0.8), arch); top.position.y = 8; grp.add(top);
      const panels = LANES.map((x, i) => {
        const p = mesh(new THREE.PlaneGeometry(3.4, 3.4), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true }));
        p.position.set(x, 5.6, 0.1); p.visible = false; grp.add(p);
        return p;
      });
      scene.add(grp);
      return { z, grp, panels, state: "wait", q: null };
    });
    // bintang di jalan
    const starTex = labelTexture((g, w, h) => { g.font = "200px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("⭐", w / 2, h / 2 + 12); });
    const starMat = new THREE.SpriteMaterial({ map: starTex });
    const pickups = [];
    for (let z = -40; z > -LEN + 20; z -= 26) {
      if (gatesZ.some(gz => Math.abs(gz - z) < 16)) continue;
      const lane = PP.rand(0, 2);
      const s = new THREE.Sprite(starMat); s.scale.set(2.2, 2.2, 1); s.position.set(LANES[lane], 1.6, z); scene.add(s);
      pickups.push({ s, lane, z, got: false });
    }
    return { scene, gates, pickups };
  }

  function startRace(veh) {
    teardown();
    tok = PP.newRound();
    const lv = PP.level("balap");
    const cfg = BALAP_LEVEL[lv];
    stage.innerHTML = `
      <div class="race">
        <canvas class="race-canvas"></canvas>
        <div class="race-hud">
          <div class="race-place" id="r-place">1</div>
          <div class="race-bar"><span class="rb-flag">🏁</span><span class="rb me" id="rb-0">🐼</span><span class="rb" id="rb-1">🐯</span><span class="rb" id="rb-2">🐰</span></div>
        </div>
        <div class="race-count hidden" id="r-count">3</div>
        <div class="race-pop hidden" id="r-pop"></div>
        <div class="race-q hidden" id="r-q"><button class="rq-ask" id="r-ask"></button><div class="rq-choices" id="r-choices"></div></div>
        <div class="race-steer" id="r-steer"><button id="r-left">◀</button><button id="r-right">▶</button></div>
      </div>`;
    const canvas = stage.querySelector(".race-canvas");
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    const camera = new THREE.PerspectiveCamera(60, 1, 0.5, 260);
    const gatesZ = [];
    for (let i = 0; i < cfg.gates; i++) gatesZ.push(-LEN * (0.14 + (0.78 * i) / Math.max(1, cfg.gates - 1)));
    const W = buildWorld(veh.theme, gatesZ);
    const racers = RACERS.map((r, i) => {
      const m = makeVehicle(r, veh.theme);
      const lane = i === 0 ? 1 : i === 1 ? 0 : 2;
      m.position.x = LANES[lane];
      m.position.z = i === 0 ? 0 : -1.5;
      W.scene.add(m);
      return { r, m, z: m.position.z, lane, x: LANES[lane], speed: 0, boost: 0, slow: 0, done: false, time: 0 };
    });
    T = { renderer, camera, W, racers, cfg, veh, lv, phase: "count", t: 0, correct: 0, asked: 0, starsGot: 0, gateIdx: 0, finishOrder: [], qActive: null, tok };
    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    T.resize = resize;
    addEventListener("resize", resize);
    resize();
    PP.tap(stage.querySelector("#r-left"), () => steer(-1));
    PP.tap(stage.querySelector("#r-right"), () => steer(1));
    PP.tap(stage.querySelector("#r-ask"), () => T && T.qActive && PP.speak(T.qActive.q.say));
    PP.music("balap");
    countdown();
    loop(performance.now());
  }
  function steer(d) {
    if (!T || T.phase !== "race" || T.qActive) return;
    const me = T.racers[0];
    const nl = Math.max(0, Math.min(2, me.lane + d));
    if (nl !== me.lane) { me.lane = nl; PP.sfx.whoosh(); }
  }
  function pop(text, ms = 1100) {
    const p = stage.querySelector("#r-pop");
    if (!p) return;
    p.textContent = text;
    p.classList.remove("hidden", "anim");
    void p.offsetWidth;
    p.classList.add("anim");
    clearTimeout(p._t);
    p._t = setTimeout(() => p.classList.add("hidden"), ms);
  }
  function countdown() {
    const el = stage.querySelector("#r-count");
    let n = 3;
    el.classList.remove("hidden");
    PP.speak("Siap-siap!");
    const step = () => {
      if (!T || T.tok !== tok) return;
      if (n > 0) {
        el.textContent = n;
        el.classList.remove("beat"); void el.offsetWidth; el.classList.add("beat");
        PP.sfx.tap();
        n--;
        setTimeout(step, 800);
      } else {
        el.textContent = "AYO!";
        PP.sfx.boost();
        PP.speak("Ayo!");
        T.phase = "race";
        setTimeout(() => el.classList.add("hidden"), 600);
      }
    };
    setTimeout(step, 700);
  }
  function showQuestion(gate) {
    const q = genQuestion(T.cfg.diff);
    const order = PP.shuffle(q.choices);
    gate.q = { q, order };
    gate.state = "ask";
    T.qActive = gate;
    T.asked++;
    order.forEach((ch, i) => {
      const p = gate.panels[i];
      p.material.map = choiceTexture(ch, ACCENTS[i]);
      p.material.needsUpdate = true;
      p.visible = true;
    });
    const box = stage.querySelector("#r-q");
    stage.querySelector("#r-ask").textContent = "🔊 " + q.ask;
    const cs = stage.querySelector("#r-choices");
    cs.innerHTML = "";
    order.forEach((ch, i) => {
      const b = PP.el("button", "rq-btn", ch.color ? `<i style="background:${ch.color}"></i>` : `<span class="${(ch.count || 0) > 3 ? "tiny" : ""}">${ch.label}</span>`);
      b.style.borderColor = ACCENTS[i];
      PP.tap(b, () => answer(gate, i, b));
      cs.appendChild(b);
    });
    box.classList.remove("hidden");
    PP.speak(q.say);
  }
  function answer(gate, i, btn) {
    if (!T || gate.state !== "ask") return;
    gate.state = "done";
    const me = T.racers[0];
    me.lane = i;
    const ok = gate.q.order[i].ok;
    const box = stage.querySelector("#r-q");
    const right = gate.q.order.findIndex(c => c.ok);
    const btns = box.querySelectorAll(".rq-btn");
    btns.forEach((b, k) => { b.disabled = true; if (k === right) b.classList.add("right"); });
    if (ok) {
      T.correct++;
      me.boost = 2.6;
      PP.sfx.boost();
      PP.confetti(30);
      pop("🚀 TURBO!");
      PP.speak(PP.pick(["Betul! Turbo!", "Hebat! Ngebut!", "Pintar! Wuuush!"]));
    } else {
      me.slow = 1.2;
      btn.classList.add("dim");
      PP.sfx.wrong();
      pop("🐢 Pelan dulu…");
      const c = gate.q.order[right];
      PP.speak("Yang benar " + (c.color ? "yang ini" : c.count ? c.count : c.label.length <= 2 && /[A-Z]/.test(c.label) ? "huruf " + PP.huruf(c.label) : "yang ini") + ". Ayo kejar!");
    }
    gate.panels.forEach((p, k) => { if (k !== right) p.material.opacity = 0.35; });
    setTimeout(() => { box.classList.add("hidden"); if (T) T.qActive = null; }, 900);
  }

  function update(dt) {
    const base = LEN / 52;
    const me = T.racers[0];
    // pemain
    let sp = base;
    if (T.qActive) sp *= 0.38;
    if (me.boost > 0) { sp *= 1.75; me.boost -= dt; }
    if (me.slow > 0) { sp *= 0.6; me.slow -= dt; }
    me.speed += (sp - me.speed) * Math.min(1, dt * 3);
    if (!me.done) me.z -= me.speed * dt;
    // lawan (menyesuaikan diri dengan posisi anak supaya tetap seru)
    T.racers.slice(1).forEach((o, k) => {
      if (o.done) { o.z -= base * 0.4 * dt; return; }
      const gap = o.z - me.z; // positif = lawan di belakang
      let f = T.cfg.opp + (k ? -0.03 : 0.02) + Math.max(-0.25, Math.min(0.3, gap * 0.012));
      if (T.qActive) f *= 0.4;
      o.speed += (base * f - o.speed) * Math.min(1, dt * 2);
      o.z -= o.speed * dt;
      if (Math.random() < dt * 0.25) o.lane = PP.rand(0, 2);
    });
    T.racers.forEach(r => {
      r.x += (LANES[r.lane] - r.x) * Math.min(1, dt * 6);
      r.m.position.x = r.x;
      r.m.position.z = r.z;
      r.m.rotation.y = (LANES[r.lane] - r.x) * -0.08;
      r.m.children.forEach(c => { if (c.name === "wheel") c.rotation.x -= r.speed * dt; if (c.name === "flame") c.scale.set(1, 0.7 + Math.random() * 0.4 + (r.boost > 0 ? 0.5 : 0), 1); });
      if (!r.done && r.z <= -LEN) { r.done = true; T.finishOrder.push(r); }
    });
    // gerbang
    const g = T.W.gates[T.gateIdx];
    if (g && g.state === "wait" && me.z - g.z < 44) showQuestion(g);
    if (g && me.z < g.z - 2) {
      if (g.state === "ask") answer(g, me.lane, null);
      T.gateIdx++;
    }
    // bintang
    T.W.pickups.forEach(p => {
      if (p.got) return;
      p.s.position.y = 1.6 + Math.sin(T.t * 4 + p.z) * 0.3;
      if (Math.abs(p.z - me.z) < 2 && me.lane === p.lane) {
        p.got = true;
        p.s.visible = false;
        T.starsGot++;
        PP.sfx.ting(T.starsGot);
        me.boost = Math.max(me.boost, 0.6);
      }
    });
    // HUD
    const place = 1 + T.racers.slice(1).filter(o => o.z < me.z).length;
    const pl = stage.querySelector("#r-place");
    if (pl) pl.textContent = ["", "🥇 1", "🥈 2", "🥉 3"][me.done ? T.finishOrder.indexOf(me) + 1 : place];
    T.racers.forEach((r, i) => {
      const el = stage.querySelector("#rb-" + i);
      if (el) el.style.left = Math.min(100, (-r.z / LEN) * 100) * 0.86 + "%";
    });
    if (me.done && T.phase === "race") finish();
  }
  function render(dt) {
    const me = T.racers[0];
    const cam = T.camera;
    const tx = me.x * 0.6, tz = me.z + 11, ty = T.veh.theme === "angkasa" ? 7.5 : 6.5;
    cam.position.x += (tx - cam.position.x) * Math.min(1, dt * 4);
    cam.position.y += (ty - cam.position.y) * Math.min(1, dt * 4);
    cam.position.z = tz;
    cam.fov += ((me.boost > 0 ? 70 : 60) - cam.fov) * Math.min(1, dt * 3);
    cam.updateProjectionMatrix();
    cam.lookAt(me.x * 0.3, 1.5, me.z - 14);
    T.renderer.render(T.W.scene, cam);
  }
  let last = 0;
  function loop(ts) {
    if (!T || T.tok !== tok) return;
    const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0.016;
    last = ts;
    T.t += dt;
    if (T.phase === "race" || T.phase === "end") update(dt);
    render(dt);
    raf = requestAnimationFrame(loop);
  }

  function finish() {
    T.phase = "end";
    const me = T.racers[0];
    const place = T.finishOrder.indexOf(me) + 1;
    const ratio = T.asked ? T.correct / T.asked : 1;
    let stars = [0, 3, 2, 1][place] + (ratio === 1 ? 1 : 0) + Math.floor(T.starsGot / 4);
    PP.addStar(stars);
    const S = PP.state;
    let levelUp = false;
    if (place === 1) S.trophies++;
    if (place === 1 && ratio >= 0.7) {
      S.fails.balap = 0;
      if (S.levels.balap < 10) { S.levels.balap++; levelUp = true; }
    } else if (place === 3 && ratio < 0.5) {
      S.fails.balap = (S.fails.balap || 0) + 1;
      if (S.fails.balap >= 2 && S.levels.balap > 1) { S.levels.balap--; S.fails.balap = 0; }
    }
    S.played.balap = (S.played.balap || 0) + 1;
    PP.save();
    PP.renderTop();
    const t0 = tok;
    setTimeout(() => {
      if (!T || T.tok !== t0) return;
      const medal = ["", "🥇", "🥈", "🥉"][place];
      const says = { 1: "Hore! Kamu juara satu! Hebat sekali!", 2: "Juara dua! Hebat, hampir juara satu!", 3: "Juara tiga! Ayo coba lagi, pasti bisa lebih cepat!" };
      PP.sfx.levelup();
      PP.confetti(place === 1 ? 160 : 70);
      const res = PP.el("div", "race-result", `
        <div class="rr-medal">${medal}</div>
        <div class="rr-title">Juara ${place}!</div>
        <div class="rr-line">✅ Benar ${T.correct} dari ${T.asked} gerbang</div>
        <div class="rr-line">⭐ Dapat ${stars} bintang${T.starsGot ? ` (ambil ${T.starsGot} bintang di jalan)` : ""}</div>
        ${place === 1 ? `<div class="rr-line">🏆 Piala ke-${S.trophies}!</div>` : ""}
        <div class="rr-btns"><button class="btn-main" id="rr-again">🔁 Balap Lagi</button><button class="btn-soft" id="rr-pick">🚗 Ganti Kendaraan</button></div>`);
      stage.querySelector(".race").appendChild(res);
      const veh = T.veh;
      PP.tap(res.querySelector("#rr-again"), () => { PP.sfx.pop(); startRace(veh); });
      PP.tap(res.querySelector("#rr-pick"), () => { PP.sfx.pop(); showSelect(); });
      PP.setGuide("happy", "Juara " + place + "!");
      PP.speak(says[place] + ` Kamu dapat ${stars} bintang!`).then(() => {
        if (levelUp && T && T.tok === t0) PP.levelUpShow();
      });
    }, 900);
  }

  function teardown() {
    cancelAnimationFrame(raf);
    raf = 0;
    last = 0;
    if (T) {
      removeEventListener("resize", T.resize);
      T.W.scene.traverse(o => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) { if (o.material.map) o.material.map.dispose(); o.material.dispose(); }
      });
      T.renderer.dispose();
      try { T.renderer.forceContextLoss(); } catch (e) {}
      T = null;
    }
  }

  PP.daftar({
    id: "balap", name: "Balapan Panda", desc: "Balap 3D sambil jawab", icon: "🏎️", c1: "#fbbf24", c2: "#f97316",
    music: "balap", noGuide: true, start, stop: teardown,
    pause() { if (T) T.paused = true; }, resume() {}
  });
})();
