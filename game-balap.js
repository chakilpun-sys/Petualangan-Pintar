// =====================================================================
// GAME 4: BALAPAN PANDA 3D (dunia arena, lihat pulau.js)
// - Satu level = satu balapan, satu arena = lima balapan (yang kelima final, lebih panjang).
// - Lulus kalau jawaban benar minimal 60%. Juara atau tidak hanya menentukan piala dan bintang.
// - Jawaban berupa papan di tiga jalur: benar = turbo, salah = melambat. Hindari batu, ambil bintang dan petir.
// - Makin jauh arenanya makin cepat dan soalnya makin tinggi (MATERI). Pemandangan mengikuti arena, waktu berganti siang, senja, malam.
// =====================================================================
(function () {
  const LANES = [-4.2, 0, 4.2];
  let DURASI = 60;            // detik lomba (tanpa turbo/hambatan)
  const Q_START = 10, Q_GAP = 11, APPROACH = 5.5, REPEAT_AT = 2.8; // gerbang jawaban: posisi (detik tempuh), soal muncul APPROACH detik sebelum gerbang
  let LEN = 600;
  // Keseimbangan: gain/loss dalam detik waktu tempuh. Turbo x1.5 (+0.5 per detik), batu x0.5 (-0.5 per detik), salah jawab x0.6 (-0.4 per detik)
  const BOOST_MUL = 1.5, STUMBLE_MUL = 0.5, SLOW_MUL = 0.6, LULUS = 0.6, LPP = PP.LEVEL_PER_PULAU;
  // aturan satu balapan. n = jumlah soal, gap = jarak antar benda di jalan (detik), laju = kecepatan
  function aturan(p, l) {
    const k = p - 1 + (l - 1) / LPP, final = l === LPP;
    return { p, l, final, n: final ? 6 : p > 4 ? 5 : 4, gap: Math.max(1.8, 3.2 - k * 0.1), laju: Math.min(15.5, 10 + k * 0.4) };
  }
  const SCENE = { kota: "kota", hutan: "hutan", pantai: "pantai", salju: "salju", angkasaA: "angkasa" };
  // langit berganti tiap lima arena: siang, senja, malam
  const WAKTU = [null, { sky: 0xfdba74, hemi: 0.8, sun: 0.75, warna: 0xffd9a8 }, { sky: 0x1e3a6e, hemi: 0.62, sun: 0.5, warna: 0xbfd4ff }];
  const VEHICLES = [
    { id: "mobil", icon: "🚗", nama: "Mobil", theme: "kota", min: 0 },
    { id: "roket", icon: "🚀", nama: "Roket", theme: "angkasa", min: 0 },
    { id: "kapal", icon: "🚤", nama: "Kapal Cepat", theme: "laut", min: 30 }
  ];
  const RACERS = [
    { id: "panda", icon: "🐼", nama: "Panda", color: 0xef4444, face: 0xffffff },
    { id: "harimau", icon: "🐯", nama: "Harimau", color: 0xf59e0b, face: 0xfb923c },
    { id: "kelinci", icon: "🐰", nama: "Kelinci", color: 0x3b82f6, face: 0xf1f5f9 },
    { id: "beruang", icon: "🐻", nama: "Beruang", color: 0x22c55e, face: 0xb45309, gelap: 0x78350f },
    { id: "tikus", icon: "🐭", nama: "Tikus", color: 0xa855f7, face: 0xcbd5e1, gelap: 0xf9a8d4 },
    { id: "kucing", icon: "🐱", nama: "Kucing", color: 0xec4899, face: 0xfcd34d, gelap: 0xd97706 },
    { id: "monyet", icon: "🐵", nama: "Monyet", color: 0x14b8a6, face: 0xa16207, gelap: 0xfcd9a8 }
  ];
  const pembalap = p => { const n = RACERS.length - 1, i = (p - 1) % n; return [RACERS[0], RACERS[1 + i], RACERS[1 + (i + 1) % n]]; };
  const WARNA = [["merah", "#ef4444"], ["biru", "#3b82f6"], ["kuning", "#facc15"], ["hijau", "#22c55e"], ["oranye", "#f97316"], ["ungu", "#a855f7"], ["merah muda", "#f472b6"]];
  // Tangga materi (tempat = banyak arena). Tiap soal: ask (tulisan), say (suara), choices tiga papan, satu yang ok.
  const MATERI = [
    { id: "warna", nama: "Warna & Gambar", icon: "🌈", tempat: 1, isi: ["warna", "gambar", "gambar"] },
    { id: "huruf", nama: "Huruf & Angka", icon: "🔤", tempat: 2, isi: ["huruf", "angka", "huruf", "angka", "gambar"] },
    { id: "jumlah", nama: "Jumlah & Kelompok", icon: "🔢", tempat: 2, isi: ["jumlah", "grup", "jumlah", "grup", "huruf"] },
    { id: "awal", nama: "Huruf Awal", icon: "🅰️", tempat: 2, isi: ["awal", "awal", "awal", "grup"] },
    { id: "tambah", nama: "Penjumlahan", icon: "➕", tempat: 2, isi: ["tambah10", "tambah10", "tambah10", "jumlah"] },
    { id: "kurang", nama: "Pengurangan", icon: "➖", tempat: 2, isi: ["kurang10", "kurang10", "tambah10"] },
    { id: "kata", nama: "Membaca Kata", icon: "👀", tempat: 3, isi: ["kata", "kata", "kata", "tambah10"] },
    { id: "banding", nama: "Terbesar & Terkecil", icon: "⚖️", tempat: 1, isi: ["banding", "banding", "kata"] },
    { id: "tambah20", nama: "Hitung Sampai 20", icon: "🧮", tempat: 2, isi: ["tambah20", "kurang20", "banding"] },
    { id: "lawan", nama: "Lawan Kata", icon: "↔️", tempat: 2, isi: ["lawan", "lawan", "tambah20", "kata"] },
    { id: "kali", nama: "Perkalian", icon: "✖️", tempat: 3, isi: ["kali", "kali", "kali", "kurang20"] },
    { id: "ratus", nama: "Hitung Sampai 100", icon: "💯", tempat: 2, isi: ["tambah100", "kurang100", "kali"] },
    { id: "bagi", nama: "Pembagian", icon: "➗", tempat: 2, isi: ["bagi", "bagi", "kali"] },
    { id: "campur", nama: "Juara Dunia", icon: "🌍", isi: ["kali", "bagi", "tambah100", "kurang100", "lawan", "kali2"] }
  ];
  function materiDi(p) {
    let awal = 1;
    for (let i = 0; i < MATERI.length; i++) { const m = MATERI[i]; if (!m.tempat || p < awal + m.tempat) return { m, i, ke: p - awal }; awal += m.tempat; }
  }

  let stage, tok, T = null, raf = 0;

  // ---------------- SOAL GERBANG ----------------
  function genQuestion(p) {
    const { m, i } = materiDi(p), type = PP.pick(i > 1 && Math.random() < 0.2 ? MATERI[PP.rand(Math.max(0, i - 3), i - 1)].isi : m.isi), R = PP.rand;
    const papan = (benar, lain, f) => PP.shuffle([benar].concat(lain)).map(x => Object.assign(f(x), { ok: x === benar }));
    const angka = (h, jarak) => { const s = new Set([h]); while (s.size < 3) { const v = h + (Math.random() < 0.3 && h > 20 ? 10 * PP.pick([-1, 1]) : R(-jarak, jarak)); if (v >= 0) s.add(v); } return papan(h, [...s].slice(1), n => ({ label: String(n) })); };
    const hitung = (a, t, b, h, j = 3) => ({ ask: `${a} ${t} ${b} = ?`, say: `${a} ${{ "+": "ditambah", "−": "dikurang", "×": "kali", "÷": "dibagi" }[t]} ${b}, berapa?`, choices: angka(h, j) });
    const plus = maks => { const h = R(Math.max(2, Math.round(maks * 0.3)), maks), a = R(1, h - 1); return hitung(a, "+", h - a, h); };
    const minus = maks => { const a = R(Math.max(2, Math.round(maks * 0.3)), maks), b = R(1, a - 1); return hitung(a, "−", b, a - b); };
    const kata = () => PP.sample(KATA_FOTO.filter(x => /^[A-Z]{3,6}$/.test(x.kata)), 3, x => x.gambar);
    switch (type) {
      case "warna": { const ws = PP.sample(WARNA, 3), t = ws[0]; return { ask: `Ambil warna ${t[0].toUpperCase()}!`, say: `Ambil warna ${t[0]}!`, choices: papan(t, ws.slice(1), w => ({ color: w[1], label: "" })) }; }
      case "gambar": { const x = PP.sample(KATEGORI_ITEMS.filter(k => ["hewan", "buah", "kendaraan"].some(t => k.tags.includes(t))), 3, k => k.icon); return { ask: `Ambil ${x[0].nama.toLowerCase()}!`, say: `Ambil ${x[0].nama}!`, choices: papan(x[0], x.slice(1), k => ({ label: k.icon })) }; }
      case "huruf": { const x = PP.sample([..."ABCDEFGHIJKLMNOPRSTUWYZ"], 3); return { ask: `Ambil huruf ${x[0]}!`, say: `Ambil huruf ${PP.huruf(x[0])}!`, choices: papan(x[0], x.slice(1), L => ({ label: L })) }; }
      case "angka": { const x = PP.sample(Array.from({ length: p < 4 ? 10 : 20 }, (_, k) => k + 1), 3); return { ask: `Ambil angka ${x[0]}!`, say: `Ambil angka ${x[0]}!`, choices: papan(x[0], x.slice(1), n => ({ label: String(n) })) }; }
      case "jumlah": { const x = PP.sample([1, 2, 3, 4, 5, 6], 3), g = PP.pick(["⭐", "🍎", "🎈", "🐟"]); return { ask: `Ambil yang ada ${x[0]}!`, say: `Ambil yang jumlahnya ${x[0]}!`, choices: papan(x[0], x.slice(1), n => ({ label: g.repeat(n), count: n })) }; }
      case "grup": { const id = PP.pick(["hewan", "buah", "kendaraan", "makanan", "pakaian", "sayur", "musik", "burung"]), sb = KATEGORI_CIRI[id].kel, ya = PP.pick(KATEGORI_ITEMS.filter(k => pastiCiri(k, id) === 1)), no = PP.sample(KATEGORI_ITEMS.filter(k => pastiCiri(k, id) === 0), 2, k => k.icon); return { ask: `Ambil ${sb.toUpperCase()}!`, say: `Ambil yang termasuk ${sb}!`, choices: papan(ya, no, k => ({ label: k.icon })) }; }
      case "awal": { const w = kata()[0], L = w.kata[0], x = PP.sample([..."ABCDEGHIJKLMNOPRSTUW"].filter(z => z !== L), 2); return { ask: `${w.gambar} Huruf depannya?`, say: `${w.kata.toLowerCase()}. Huruf depannya apa?`, choices: papan(L, x, z => ({ label: z })) }; }
      case "kata": { const x = kata(); return { ask: `${x[0].gambar} Mana tulisannya?`, say: `Mana tulisan ${x[0].kata.toLowerCase()}?`, choices: papan(x[0], x.slice(1), k => ({ label: k.kata })) }; }
      case "banding": { const x = PP.sample(Array.from({ length: 99 }, (_, k) => k + 1), 3).sort((a, b) => a - b), kecil = Math.random() < 0.5, t = kecil ? x[0] : x[2]; return { ask: `Ambil angka TER${kecil ? "KECIL" : "BESAR"}!`, say: `Ambil angka yang paling ${kecil ? "kecil" : "besar"}!`, choices: papan(t, x.filter(v => v !== t), n => ({ label: String(n) })) }; }
      case "lawan": { const q = PP.pick(KATA_LAWAN.filter(x => x[0].length < 8 && x[1].length < 8)), f = R(0, 1), no = PP.sample([...new Set(KATA_LAWAN.filter(x => !x.includes(q[f]) && x[f].length < 8 && x[f] !== q[1 - f]).map(x => x[f]))], 2); return { ask: `Lawan kata ${q[f].toUpperCase()}?`, say: `Lawan kata ${q[f]} apa?`, choices: papan(q[1 - f], no, k => ({ label: k })) }; }
      case "tambah10": return plus(10);
      case "kurang10": return minus(10);
      case "tambah20": return plus(20);
      case "kurang20": return minus(20);
      case "tambah100": return plus(100);
      case "kurang100": return minus(100);
      case "kali": { const a = R(2, 9), b = R(1, 10); return hitung(a, "×", b, a * b, 6); }
      case "kali2": { const a = R(11, 19), b = R(2, 6); return hitung(a, "×", b, a * b, 9); }
      default: { const b = R(2, 9), h = R(1, 10); return hitung(b * h, "÷", b, h); }
    }
  }

  // ---------------- TAMPILAN ----------------
  let api = null, R0 = null;                                 // R0 = aturan balapan ini
  const guide = on => document.getElementById("guide").classList.toggle("hidden", !on);
  function showSelect() {
    teardown();
    guide(true);
    tok = PP.newRound();
    stage.innerHTML = "";
    const box = PP.el("div", "race-select"), info = materiDi(R0.p).m;
    box.appendChild(PP.el("div", "task-title", R0.final ? "🏆 Balapan FINAL!" : "🏁 Pilih kendaraanmu!"));
    const row = PP.el("div", "veh-row");
    VEHICLES.forEach(v => {
      const locked = PP.state.stars < v.min;
      const b = PP.el("button", "veh" + (locked ? " locked" : ""), `<span>${locked ? "🔒" : v.icon}</span><b>${v.nama}</b><small>${locked ? `Buka di ${v.min} ⭐` : v.theme === "kota" ? "Mobil" : v.theme === "angkasa" ? "Roket" : "Kapal"}</small>`);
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
    box.appendChild(PP.el("p", "race-info", `🏆 Piala: <b>${PP.state.trophies}</b> &nbsp;•&nbsp; ${info.icon} <b>${info.nama}</b>`));
    stage.appendChild(box);
    PP.prompt("Pilih kendaraanmu!", R0.final ? "Balapan final! Pilih kendaraanmu!" : "Yuk balapan! Pilih kendaraanmu!");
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
        let size = n > 3 ? 54 : n > 1 ? 70 : 140;
        const huruf = z => { g.font = `bold ${z}px -apple-system, "Segoe UI Emoji", sans-serif`; };
        huruf(size);
        if (!n) { const l = g.measureText(ch.label).width; if (l > w - 52) huruf(size = Math.floor(size * (w - 52) / l)); }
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
    const dark = mat(r.id === "panda" ? 0x111827 : r.id === "harimau" ? 0x7c2d12 : r.gelap || 0xf9a8d4);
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
  // ---------------- DUNIA 3D ----------------
  const SC = {
    kota:    { sky: 0x93c5fd, ground: 0x4ade80, road: 0x475569, edge: 0xef4444, line: 0xfde047, hemi: 0x86efac, rock: 0x78716c },
    hutan:   { sky: 0xbae6fd, ground: 0x22c55e, road: 0x92704f, edge: 0x78350f, line: 0xfef3c7, hemi: 0x4ade80, rock: 0x57534e },
    pantai:  { sky: 0x7dd3fc, ground: 0xfde68a, road: 0x64748b, edge: 0xffffff, line: 0xffffff, hemi: 0xfde68a, rock: 0xa8a29e, sea: 0x38bdf8 },
    salju:   { sky: 0xe0f2fe, ground: 0xf1f5f9, road: 0x94a3b8, edge: 0x3b82f6, line: 0xffffff, hemi: 0xe0f2fe, rock: 0x94a3b8 },
    angkasa: { sky: 0x1e1b4b, ground: 0x312e81, road: 0x4c1d95, edge: 0xf472b6, line: 0xfde047, hemi: 0x312e81, rock: 0x9ca3af },
    laut:    { sky: 0x7dd3fc, ground: 0x0ea5e9, road: 0x38bdf8, edge: 0xffffff, line: 0xffffff, hemi: 0x0369a1, rock: 0x0f766e }
  };
  const MC = {};
  function mc(c) { return MC[c] || (MC[c] = mat(c)); }
  function put(g, geo, m, x, y, z) { const o = mesh(geo, m); o.position.set(x, y, z); g.add(o); return o; }
  const GEO = {};
  function geo(key, f) { return GEO[key] || (GEO[key] = f()); }

  let facadeTex = null;
  function facade() {
    return facadeTex || (facadeTex = labelTexture((g, w, h) => {
      g.fillStyle = "#fff"; g.fillRect(0, 0, w, h);
      g.fillStyle = "#475569";
      [[18, 18], [78, 18], [18, 60], [78, 60]].forEach(([x, y]) => g.fillRect(x, y, 32, 30));
      g.fillStyle = "#92400e"; g.fillRect(48, 96, 32, 32);
    }, 128, 128));
  }
  function deco(kind, sc) {
    const g = new THREE.Group();
    const R = Math.random;
    if (kind === "rumah") {
      const w = 5 + R() * 2, h = 4 + R() * 3, col = PP.pick([0xfda4af, 0xfde68a, 0xa5b4fc, 0x99f6e4, 0xfdba74]);
      put(g, geo("box1", () => new THREE.BoxGeometry(1, 1, 1)), new THREE.MeshLambertMaterial({ color: col, map: facade() }), 0, h / 2, 0).scale.set(w, h, w);
      const roof = put(g, geo("roof", () => new THREE.ConeGeometry(1, 1, 4)), mc(PP.pick([0xdc2626, 0x92400e, 0x7c3aed])), 0, h + 1.2, 0);
      roof.scale.set(w * 0.78, 2.4, w * 0.78); roof.rotation.y = Math.PI / 4;
    } else if (kind === "gedung") {
      const h = 10 + R() * 12;
      put(g, geo("box1", () => new THREE.BoxGeometry(1, 1, 1)), new THREE.MeshLambertMaterial({ color: PP.pick([0x93c5fd, 0xc4b5fd, 0x6ee7b7, 0xfcd34d]), map: facade() }), 0, h / 2, 0).scale.set(6, h, 6);
    } else if (kind === "pohon") {
      put(g, geo("trunk", () => new THREE.CylinderGeometry(0.4, 0.5, 2.5, 7)), mc(0x92400e), 0, 1.25, 0);
      put(g, geo("ball", () => new THREE.SphereGeometry(1, 9, 7)), mc(PP.pick([0x16a34a, 0x22c55e, 0x15803d])), 0, 3.8, 0).scale.setScalar(2);
    } else if (kind === "cemara") {
      put(g, geo("trunk", () => new THREE.CylinderGeometry(0.4, 0.5, 2.5, 7)), mc(0x78350f), 0, 1.2, 0);
      const c = sc === "salju" ? 0x166534 : 0x15803d;
      for (let i = 0; i < 3; i++) {
        const cone = put(g, geo("cone8", () => new THREE.ConeGeometry(1, 1, 8)), mc(c), 0, 3.2 + i * 1.7, 0);
        cone.scale.set(2.6 - i * 0.6, 2.4, 2.6 - i * 0.6);
        if (sc === "salju") put(g, geo("cone8", () => new THREE.ConeGeometry(1, 1, 8)), mc(0xffffff), 0, 3.7 + i * 1.7, 0).scale.set(1.7 - i * 0.4, 1.2, 1.7 - i * 0.4);
      }
    } else if (kind === "lampu") {
      put(g, geo("pole", () => new THREE.CylinderGeometry(0.15, 0.2, 5, 6)), mc(0x374151), 0, 2.5, 0);
      put(g, geo("ball", () => new THREE.SphereGeometry(1, 9, 7)), new THREE.MeshBasicMaterial({ color: 0xfef08a }), 0, 5.2, 0).scale.setScalar(0.55);
    } else if (kind === "balon") {
      put(g, geo("ball", () => new THREE.SphereGeometry(1, 10, 8)), mc(PP.pick([0xef4444, 0xfacc15, 0x3b82f6, 0xec4899, 0x22c55e])), 0, 0, 0).scale.set(2.4, 2.9, 2.4);
      put(g, geo("box1", () => new THREE.BoxGeometry(1, 1, 1)), mc(0x92400e), 0, -3.6, 0).scale.set(1.1, 0.9, 1.1);
      g.userData.y = 13 + R() * 6;
    } else if (kind === "jamur") {
      put(g, geo("trunk", () => new THREE.CylinderGeometry(0.4, 0.5, 2.5, 7)), mc(0xfef3c7), 0, 1.2, 0).scale.set(1, 1, 1);
      put(g, geo("half", () => new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2)), mc(0xef4444), 0, 2.4, 0).scale.set(2.4, 1.6, 2.4);
    } else if (kind === "batu") {
      put(g, geo("rock", () => new THREE.DodecahedronGeometry(1, 0)), mc(SC[sc].rock), 0, 0.6, 0).scale.set(1.6 + R() * 1.6, 1.2 + R(), 1.6 + R() * 1.4);
    } else if (kind === "palem") {
      const t = put(g, geo("trunk", () => new THREE.CylinderGeometry(0.25, 0.4, 5, 6)), mc(0x92400e), 0, 2.5, 0); t.rotation.z = 0.15;
      for (let i = 0; i < 5; i++) {
        const l = put(g, geo("leaf", () => new THREE.ConeGeometry(0.5, 3, 4)), mc(0x16a34a), Math.cos(i * 1.26) * 1.3, 5.2, Math.sin(i * 1.26) * 1.3);
        l.rotation.z = Math.cos(i * 1.26) * -1.2; l.rotation.x = Math.sin(i * 1.26) * 1.2;
      }
    } else if (kind === "payung") {
      put(g, geo("pole", () => new THREE.CylinderGeometry(0.15, 0.2, 5, 6)), mc(0xf1f5f9), 0, 2.5, 0);
      put(g, geo("half", () => new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2)), mc(PP.pick([0xef4444, 0xfacc15, 0x3b82f6])), 0, 4.8, 0).scale.set(2.6, 1.1, 2.6);
    } else if (kind === "perahu") {
      put(g, geo("box1", () => new THREE.BoxGeometry(1, 1, 1)), mc(0xf8fafc), 0, 0.5, 0).scale.set(2, 1, 5);
      put(g, geo("pole", () => new THREE.CylinderGeometry(0.15, 0.2, 5, 6)), mc(0x78350f), 0, 3, 0);
      const s = put(g, geo("cone4", () => new THREE.ConeGeometry(1, 1, 3)), mc(PP.pick([0xef4444, 0xfacc15])), 0.9, 3.4, 0); s.scale.set(1.8, 3.4, 0.2);
    } else if (kind === "salju-man") {
      put(g, geo("ball", () => new THREE.SphereGeometry(1, 9, 7)), mc(0xffffff), 0, 1.1, 0).scale.setScalar(1.3);
      put(g, geo("ball", () => new THREE.SphereGeometry(1, 9, 7)), mc(0xffffff), 0, 2.9, 0).scale.setScalar(0.9);
      put(g, geo("ball", () => new THREE.SphereGeometry(1, 9, 7)), mc(0xf97316), 0, 2.9, -0.9).scale.set(0.15, 0.15, 0.5);
    } else if (kind === "iglo") {
      put(g, geo("half", () => new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2)), mc(0xffffff), 0, 0, 0).scale.set(3.4, 2.8, 3.4);
      put(g, geo("half", () => new THREE.SphereGeometry(1, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2)), mc(0x1e293b), 0, 0, -3.1).scale.set(1, 1.1, 0.8);
    } else if (kind === "planet") {
      const r = 1.5 + R() * 3;
      put(g, geo("ball", () => new THREE.SphereGeometry(1, 14, 10)), new THREE.MeshLambertMaterial({ color: PP.pick([0xf472b6, 0x60a5fa, 0xfacc15, 0x34d399, 0xfb923c]), emissive: 0x111133 }), 0, 0, 0).scale.setScalar(r);
      if (R() < 0.4) { const ring = put(g, geo("ring", () => new THREE.RingGeometry(1.4, 2, 24)), new THREE.MeshBasicMaterial({ color: 0xfde68a, side: THREE.DoubleSide }), 0, 0, 0); ring.rotation.x = Math.PI / 2.4; ring.scale.setScalar(r); }
      g.userData.y = 4 + R() * 14;
    } else if (kind === "pulau") {
      put(g, geo("isl", () => new THREE.CylinderGeometry(3, 4, 1.2, 10)), mc(0xfde68a), 0, 0.3, 0);
      const t = put(g, geo("trunk", () => new THREE.CylinderGeometry(0.25, 0.35, 4, 6)), mc(0x92400e), 0, 2.6, 0); t.rotation.z = 0.2;
      put(g, geo("cone6", () => new THREE.ConeGeometry(2.2, 1.2, 6)), mc(0x16a34a), 0.4, 4.6, 0);
    }
    return g;
  }
  const MIX = {
    kota: [["rumah", 4], ["gedung", 1], ["pohon", 2], ["lampu", 0], ["balon", 1]],
    hutan: [["cemara", 4], ["pohon", 3], ["jamur", 1], ["batu", 1], ["rumah", 0.4]],
    pantai: [["palem", 4], ["payung", 1.5], ["batu", 1.5], ["rumah", 1]],
    salju: [["cemara", 4], ["salju-man", 1.5], ["iglo", 1], ["batu", 1.5]],
    angkasa: [["planet", 5], ["batu", 2]],
    laut: [["pulau", 3], ["perahu", 2], ["batu", 2]]
  };
  function pickWeighted(list) {
    const tot = list.reduce((a, b) => a + b[1], 0);
    let r = Math.random() * tot;
    for (const [k, w] of list) { r -= w; if (r <= 0) return k; }
    return list[0][0];
  }

  function buildWorld(scName, cfg, qTimes) {
    const w = scName === "angkasa" ? null : WAKTU[Math.floor((cfg.p - 1) / 5) % WAKTU.length], C = Object.assign({}, SC[scName], w ? { sky: w.sky } : {});
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(C.sky);
    scene.fog = new THREE.Fog(C.sky, 60, 190);
    scene.add(new THREE.HemisphereLight(w ? w.warna : 0xffffff, C.hemi, w ? w.hemi : 0.95));
    const sun = new THREE.DirectionalLight(w ? w.warna : 0xffffff, w ? w.sun : 0.85); sun.position.set(20, 40, 10); scene.add(sun);
    const ground = mesh(new THREE.PlaneGeometry(400, LEN + 400), mat(C.ground)); ground.rotation.x = -Math.PI / 2; ground.position.z = -LEN / 2; scene.add(ground);
    if (C.sea) [-1, 1].forEach(s => { const sea = mesh(new THREE.PlaneGeometry(120, LEN + 400), mat(C.sea)); sea.rotation.x = -Math.PI / 2; sea.position.set(s * 85, 0.03, -LEN / 2); scene.add(sea); });
    const road = mesh(new THREE.PlaneGeometry(14, LEN + 200), mat(C.road)); road.rotation.x = -Math.PI / 2; road.position.set(0, 0.02, -LEN / 2); scene.add(road);
    // garis jalan (satu InstancedMesh)
    const nLine = Math.ceil((LEN + 60) / 8);
    const lines = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.3, 3), new THREE.MeshBasicMaterial({ color: C.line }), nLine * 2);
    const dm = new THREE.Object3D();
    dm.rotation.x = -Math.PI / 2;
    for (let i = 0; i < nLine; i++) [-2.1, 2.1].forEach((x, k) => { dm.position.set(x, 0.04, -i * 8); dm.updateMatrix(); lines.setMatrixAt(i * 2 + k, dm.matrix); });
    scene.add(lines);
    [-7.2, 7.2].forEach(x => { const e = mesh(new THREE.BoxGeometry(0.4, 0.4, LEN + 200), mat(C.edge)); e.position.set(x, 0.2, -LEN / 2); scene.add(e); });
    // dekorasi samping
    const mix = MIX[scName];
    const mixMain = mix.filter(m => m[0] !== "lampu");
    const n = 66;
    const decos = [];
    for (let i = 0; i < n; i++) {
      const side = i % 2 ? 1 : -1;
      const z = 25 - i * ((LEN + 80) / n) * 2 + (i % 2 ? 0 : 0);
      const zz = 25 - Math.floor(i / 2) * ((LEN + 80) / (n / 2)) - Math.random() * 6;
      const kind = pickWeighted(mixMain);
      const d = deco(kind, scName);
      let x = side * (12 + Math.random() * 16);
      if (kind === "gedung" || kind === "iglo") x = side * (15 + Math.random() * 12);
      if (scName === "laut") x = side * (13 + Math.random() * 30);
      if (kind === "perahu") x = side * (30 + Math.random() * 25);
      const y = d.userData.y || (scName === "pantai" && kind === "perahu" ? 0.1 : 0);
      d.position.set(x, y, zz);
      if (kind === "perahu" || kind === "balon" || kind === "planet") d.rotation.y = Math.random() * 6;
      scene.add(d);
      if (kind === "balon" || kind === "planet") decos.push(d);
    }
    if (mix.some(m => m[0] === "lampu")) for (let z = -10; z > -LEN - 40; z -= 40) [-8.4, 8.4].forEach(x => { const l = deco("lampu", scName); l.position.set(x, 0, z); scene.add(l); });
    if (scName === "pantai") for (let i = 0; i < 4; i++) { const b = deco("perahu", scName); b.position.set((i % 2 ? 1 : -1) * (32 + Math.random() * 20), 0.1, -60 - i * (LEN / 4.5)); scene.add(b); }
    if (scName === "angkasa" || (w && w.sun === 0.5)) {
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

    // benda di jalan: batu (rintangan), bintang, petir (bonus). Jadwal berdasarkan waktu, tidak pernah menutup 3 jalur sekaligus.
    const starTex = labelTexture((g, w, h) => { g.font = "200px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("⭐", w / 2, h / 2 + 12); });
    const boltTex = labelTexture((g, w, h) => {
      g.fillStyle = "#fff7ed"; g.beginPath(); g.arc(w / 2, h / 2, 112, 0, 7); g.fill();
      g.lineWidth = 16; g.strokeStyle = "#f97316"; g.stroke();
      g.font = "150px sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("⚡", w / 2, h / 2 + 10);
    });
    const starMat = new THREE.SpriteMaterial({ map: starTex }), boltMat = new THREE.SpriteMaterial({ map: boltTex });
    const rockGeo = scName === "angkasa" ? new THREE.IcosahedronGeometry(1.5, 0) : new THREE.DodecahedronGeometry(1.4, 0);
    const rockMat = new THREE.MeshLambertMaterial({ color: C.rock, flatShading: true });
    const items = [];
    const base = cfg.laju;
    let t = 3, lastLane = -1;
    while (t < DURASI - 3) {
      const nearQ = qTimes.some(q => t > q - APPROACH - 0.8 && t < q + 1.8);
      if (!nearQ) {
        let lane = PP.rand(0, 2);
        if (lane === lastLane && Math.random() < 0.6) lane = (lane + PP.rand(1, 2)) % 3;
        lastLane = lane;
        const r = Math.random();
        const type = r < 0.5 ? "rock" : r < 0.82 ? "star" : "bolt";
        const z = -t * base;
        let obj;
        if (type === "rock") {
          obj = new THREE.Group();
          const rk = mesh(rockGeo, rockMat); rk.scale.set(1.1, 0.9 + Math.random() * 0.3, 1.1); rk.position.y = 1.0; rk.rotation.y = Math.random() * 6; obj.add(rk);
          obj.position.set(LANES[lane], 0, z);
        } else {
          obj = new THREE.Sprite(type === "star" ? starMat : boltMat);
          obj.scale.set(type === "star" ? 2.2 : 2.8, type === "star" ? 2.2 : 2.8, 1);
          obj.position.set(LANES[lane], 1.7, z);
        }
        scene.add(obj);
        items.push({ type, lane, x: LANES[lane], z, obj, got: false });
      }
      t += cfg.gap * (0.8 + Math.random() * 0.5);
    }
    return { scene, items, decos };
  }

  // ---------------- BALAPAN ----------------
  function startRace(veh) {
    teardown();
    tok = PP.newRound();
    const cfg = R0, lawan = pembalap(cfg.p);
    guide(false);
    DURASI = Math.max(60, Q_START + (cfg.n - 1) * Q_GAP + 7);
    LEN = Math.round(DURASI * cfg.laju);
    const scName = veh.id === "kapal" ? "laut" : SCENE[PP.dunia.arena.tema(cfg.p).id];
    stage.innerHTML = `
      <div class="race">
        <canvas class="race-canvas"></canvas>
        <div class="race-hud">
          <div class="race-place" id="r-place">1</div>
          <div class="race-bar"><span class="rb-flag">🏁</span><span class="rb me" id="rb-0">🐼</span><span class="rb" id="rb-1">${lawan[1].icon}</span><span class="rb" id="rb-2">${lawan[2].icon}</span></div>
        </div>
        <div class="race-count hidden" id="r-count">3</div>
        <div class="race-pop hidden" id="r-pop"></div>
        <div class="race-q hidden" id="r-q"><button class="rq-ask" id="r-ask"></button></div>
        <div class="race-hint" id="r-hint"><span>◀ ketuk kiri</span><span>ketuk kanan ▶</span></div>
      </div>`;
    const canvas = stage.querySelector(".race-canvas");
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    renderer.setPixelRatio(Math.min(2, devicePixelRatio));
    const camera = new THREE.PerspectiveCamera(60, 1, 0.5, 260);
    const qTimes = [];
    for (let i = 0; i < cfg.n; i++) qTimes.push(Q_START + i * Q_GAP);
    const W = buildWorld(scName, cfg, qTimes);
    const racers = lawan.map((r, i) => {
      const m = makeVehicle(r, veh.theme);
      const lane = i === 0 ? 1 : i === 1 ? 0 : 2;
      m.position.x = LANES[lane];
      m.position.z = i === 0 ? 0 : -1.5;
      W.scene.add(m);
      return { r, m, z: m.position.z, lane, x: LANES[lane], speed: 0, boost: 0, slow: 0, stumble: 0, done: false, time: 0, ai: i ? lawanBaru(i - 1) : null };
    });
    const gates = qTimes.map(q => ({ z: -q * cfg.laju, shown: false, rep: false, boards: [], fade: 0 }));
    T = { renderer, camera, W, racers, cfg, veh, scName, gates, gi: 0, phase: "count", t: 0, rt: 0, correct: 0, asked: 0, skipped: 0, starsGot: 0, petir: 0, rocksHit: 0, qi: 0, finishOrder: [], qActive: null, hideT: 0, tok };
    const resize = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      renderer.setSize(w, h, false);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    T.resize = resize;
    addEventListener("resize", resize);
    resize();
    // ketuk separuh kiri layar = belok kiri, separuh kanan = belok kanan
    const raceEl = stage.querySelector(".race");
    PP.tapNow(raceEl, e => {
      if (e.target && e.target.closest && e.target.closest("#r-ask")) return;
      const r = raceEl.getBoundingClientRect();
      steer(e.clientX < r.left + r.width / 2 ? -1 : 1);
    });
    PP.tap(stage.querySelector("#r-ask"), () => T && T.qActive && PP.speak(T.qActive.q.say));
    PP.music("balap");
    countdown();
    loop(performance.now());
  }
  function steer(d) {
    if (!T || T.phase !== "race") return;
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
        el.textContent = "YUK!";
        PP.sfx.boost();
        PP.speak("Yuk!");
        T.phase = "race";
        setTimeout(() => el.classList.add("hidden"), 600);
      }
    };
    setTimeout(step, 700);
  }
  // ---------------- SOAL (gerbang jawaban di tiga jalur) ----------------
  function showGate(g) {
    let q;
    for (let i = 0; i < 20; i++) { q = genQuestion(T.cfg.p); if (!T.gates.some(x => x.q && x.q.ask === q.ask) && !PP.isRecent("balap", q.ask, 20)) break; }
    PP.remember("balap", q.ask);
    g.q = q;
    g.order = PP.shuffle(q.choices);
    g.shown = true;
    T.qi++;
    T.qActive = g;
    clearTimeout(T.hideT);
    g.order.forEach((ch, i) => {
      const mat = new THREE.SpriteMaterial({ map: choiceTexture(ch, ACCENTS[i]), transparent: true, depthWrite: false });
      const sp = new THREE.Sprite(mat);
      sp.position.set(LANES[i], 2.6, g.z);
      sp.scale.set(0.01, 0.01, 1);
      sp.userData.size = 3.1;
      T.W.scene.add(sp);
      g.boards.push(sp);
    });
    stage.querySelector("#r-ask").textContent = "🔊 " + q.ask;
    stage.querySelector("#r-q").classList.remove("hidden");
    PP.speak(q.say);
  }
  function hideBanner(ms) {
    const box = stage && stage.querySelector("#r-q");
    if (!box) return;
    clearTimeout(T && T.hideT);
    const t0 = tok;
    const h = setTimeout(() => { if (T && T.tok === t0) box.classList.add("hidden"); }, ms);
    if (T) T.hideT = h;
  }
  function passGate(g) {
    const me = T.racers[0];
    let idx = 0;
    LANES.forEach((x, k) => { if (Math.abs(x - me.x) < Math.abs(LANES[idx] - me.x)) idx = k; });
    const ok = g.order[idx].ok;
    const right = g.order.findIndex(c => c.ok);
    T.gi++;
    T.qActive = null;
    T.asked++;
    g.fade = 0.7;
    g.boards.forEach((b, k) => { b.userData.keep = k === right; });
    if (ok) {
      T.correct++;
      me.boost = 2.0;      // benar: +1,0 detik
      PP.sfx.boost();
      PP.confetti(30);
      pop("🚀 TURBO!");
      PP.speak(PP.pick(["Betul! Turbo!", "Hebat! Ngebut!", "Pintar! Wuuush!"]));
    } else {
      me.slow = 2.0;       // salah: -0,8 detik
      PP.sfx.wrong();
      pop("🐢 Pelan dulu…");
      PP.speak("Belum tepat! Yuk kejar!");
    }
    hideBanner(900);
  }
  function updateGates(dt, base, me) {
    const gs = T.gates;
    if (T.phase === "race" && T.gi < gs.length) {
      const g = gs[T.gi];
      if (!g.shown && me.z <= g.z + APPROACH * base) showGate(g);
      if (g.shown && !g.rep && me.z <= g.z + REPEAT_AT * base) { g.rep = true; PP.speak(g.q.say); }
      if (g.shown && me.z <= g.z) passGate(g);
    }
    // animasi papan jawaban: membesar saat muncul, memudar setelah dilewati
    gs.forEach(g => {
      if (!g.boards.length) return;
      g.boards.forEach(b => {
        const goal = b.userData.size * (b.userData.keep && g.fade > 0 ? 1.35 : 1);
        const k = Math.min(1, dt * 7);
        const s = b.scale.x + (goal - b.scale.x) * k;
        b.scale.set(s, s, 1);
        if (g.fade > 0 && !b.userData.keep) b.material.opacity = Math.max(0, g.fade / 0.7);
      });
      if (g.fade > 0) {
        g.fade -= dt;
        if (g.fade <= 0) {
          g.boards.forEach(b => { T.W.scene.remove(b); if (b.material.map) b.material.map.dispose(); b.material.dispose(); });
          g.boards = [];
        } else {
          g.boards.forEach(b => { if (b.userData.keep) b.material.opacity = Math.min(1, g.fade / 0.35); });
        }
      }
    });
  }

  // ---------------- LAWAN ----------------
  // Lawan menempel pemain dan bergantian menyalip sepanjang lomba. Turbo tetap membuat pemain lepas ke depan, lalu dikejar lagi.
  // Setelah soal terakhir, tiap lawan menuju posisi akhirnya: makin bagus jawaban pemain makin besar peluang menang,
  // ditambah nasib lawan hari itu (diundi sekali saat start). Diukur dengan simulasi: hampir semua benar menang sekitar 6-7 dari 10.
  const PAR = 0.76, TAJAM = 26, NASIB = 6.5;
  const undi = () => { let t = 0; for (let i = 0; i < 6; i++) t += Math.random(); return (t - 3) / 0.707; };       // sebaran normal
  const nilaiLari = T => (T.asked ? T.correct / T.asked : 0.6) + Math.max(-0.12, Math.min(0.12, T.starsGot * 0.015 + T.petir * 0.03 - T.rocksHit * 0.05));
  function lawanBaru(k) { return { irama: 13 + Math.random() * 5, fase: k * Math.PI + (Math.random() - 0.5), lebar: 5.5 + Math.random() * 2.5, nasib: undi() * NASIB - k * 3, pikir: 0 }; }
  function lawanJalan(o, k, me, T, dt, racing) {
    const base = T.cfg.laju;
    if (o.done) { o.z -= base * 0.4 * dt; return; }
    let f = 1;
    if (racing && !me.done) {
      const depan = me.z - o.z, akhir = T.gi >= T.gates.length, nilai = nilaiLari(T);                              // depan: positif = lawan di depan pemain
      let mau;
      if (akhir) {
        mau = (PAR - nilai) * TAJAM + o.ai.nasib;
        mau = Math.sign(mau || 1) * Math.max(2.5, Math.min(12, Math.abs(mau)));                                    // jangan seri
      } else {
        mau = Math.sin(T.rt * 2 * Math.PI / o.ai.irama + o.ai.fase) * o.ai.lebar * Math.min(1, T.rt / 6) + Math.max(-3, Math.min(3, (0.7 - nilai) * 8));
      }
      f = 1 + Math.max(akhir ? -0.4 : -0.35, Math.min(akhir ? 0.62 : 0.4, (mau - depan) * (akhir ? 0.12 : 0.07)));
    }
    o.boost = f > 1.2 ? 0.1 : 0;                                                                                    // nyala api saat mengejar
    o.speed += (base * f - o.speed) * Math.min(1, dt * 2.5);
    o.z -= o.speed * dt;
    // pilih jalur: tidak menumpuk dengan pembalap lain dan menghindari batu
    o.ai.pikir -= dt;
    if (racing && o.ai.pikir <= 0) {
      o.ai.pikir = 0.25;
      const lain = T.racers.filter(x => x !== o && Math.abs(x.z - o.z) < 6), biaya = i =>
        lain.reduce((t, x) => t + (x.lane === i ? (x === me ? 12 : 8) : 0), 0) + (T.W.items.some(x => !x.got && x.type === "rock" && x.lane === i && x.z < o.z + 1 && x.z > o.z - 16) ? 9 : 0) + Math.abs(i - o.lane) * 1.5 + (Math.random() < 0.06 ? -4 : 0);
      o.lane = [0, 1, 2].map(i => [biaya(i), i]).sort((x, y) => x[0] - y[0])[0][1];
    }
  }

  function update(dt) {
    const base = T.cfg.laju;
    const me = T.racers[0];
    const racing = T.phase === "race";
    if (racing) {
      T.rt += dt;
      if (T.rt > 170 && !me.done) me.done = true; // pengaman
    }
    updateGates(dt, base, me);
    if (T.rt > 6) { const h = stage.querySelector("#r-hint"); if (h) h.classList.add("gone"); }
    // pemain
    let sp = base;
    if (me.boost > 0) { sp *= BOOST_MUL; me.boost -= dt; }
    if (me.slow > 0) { sp *= SLOW_MUL; me.slow -= dt; }
    if (me.stumble > 0) { sp *= STUMBLE_MUL; me.stumble -= dt; }
    me.speed += (sp - me.speed) * Math.min(1, dt * 3);
    if (!me.done) me.z -= me.speed * dt;
    T.racers.slice(1).forEach((o, k) => lawanJalan(o, k, me, T, dt, racing));
    T.racers.forEach((r, idx) => {
      r.x += (LANES[r.lane] - r.x) * Math.min(1, dt * 6);
      r.m.position.x = r.x;
      r.m.position.z = r.z;
      r.m.rotation.y = (LANES[r.lane] - r.x) * -0.08;
      r.m.rotation.z = r.stumble > 0 ? Math.sin(T.t * 30) * 0.18 : 0;
      r.m.children.forEach(c => { if (c.name === "wheel") c.rotation.x -= r.speed * dt; if (c.name === "flame") c.scale.set(1, 0.7 + Math.random() * 0.4 + (r.boost > 0 ? 0.5 : 0), 1); });
      if (!r.done && r.z <= -LEN) { r.done = true; T.finishOrder.push(r); }
    });
    // benda di jalan
    T.W.items.forEach(it => {
      if (it.got) return;
      if (it.type !== "rock") it.obj.position.y = 1.7 + Math.sin(T.t * 4 + it.z) * 0.3;
      else if (T.scName === "angkasa") it.obj.rotation.y += dt;
      if (!racing || Math.abs(it.z - me.z) > 2.2 || Math.abs(me.x - it.x) > 2.1) return;
      it.got = true;
      if (it.type === "rock") {
        it.obj.visible = false;
        T.rocksHit++;
        me.stumble = 2.0;    // batu: -1,0 detik
        PP.sfx.bump();
        pop("💥 Aduh!", 800);
      } else if (it.type === "star") {
        it.obj.visible = false;
        T.starsGot++;
        PP.sfx.ting(T.starsGot);
        me.boost = Math.max(me.boost, 0.6); // bintang: +0,3 detik
      } else {
        it.obj.visible = false;
        T.petir++;
        me.boost = Math.max(me.boost, 1.6); // petir: +0,8 detik
        PP.sfx.zing();
        pop("⚡ Ngebut!", 900);
      }
    });
    T.W.decos.forEach(d => { if (d.userData.y) d.position.y = d.userData.y + Math.sin(T.t * 0.8 + d.position.z) * 0.6; });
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
    T.qActive = null;
    hideBanner(0);
    const me = T.racers[0];
    const place = T.finishOrder.indexOf(me) + 1;
    const ratio = T.asked ? T.correct / T.asked : 1;
    const lulus = ratio >= LULUS, S = PP.state;
    // main ulang arena lama: bintangnya hanya 1, diberikan saat selesai
    const stars = api.ulangan ? 0 : [0, 3, 2, 1][place] + (ratio === 1 ? 1 : 0) + Math.floor(T.starsGot / 4);
    if (stars) PP.addStar(stars);
    if (place === 1 && !api.ulangan) S.trophies++;
    S.played.balap = (S.played.balap || 0) + 1;
    PP.save();
    PP.renderTop();
    const t0 = tok;
    setTimeout(() => {
      if (!T || T.tok !== t0) return;
      const medal = ["", "🥇", "🥈", "🥉"][place];
      const says = { 1: "Hore! Kamu juara satu! Hebat sekali!", 2: "Juara dua! Hebat, hampir juara satu!", 3: "Juara tiga! Yuk coba lagi, pasti bisa lebih cepat!" };
      if (lulus) PP.sfx.levelup();
      PP.confetti(place === 1 ? 160 : 70);
      const benar = T.correct, soal = T.asked;
      const res = PP.el("div", "race-result", `
        <div class="rr-medal">${medal}</div>
        <div class="rr-title">Juara ${place}!</div>
        <div class="rr-line">✅ Benar ${benar} dari ${soal} soal</div>
        ${stars ? `<div class="rr-line">⭐ Dapat ${stars} bintang${T.starsGot ? ` (ambil ${T.starsGot} di jalan)` : ""}</div>` : ""}
        ${place === 1 && !api.ulangan ? `<div class="rr-line">🏆 Piala ke-${S.trophies}!</div>` : ""}
        ${lulus ? "" : `<div class="rr-line">Yuk jawab lebih banyak supaya lulus!</div>`}
        <div class="rr-btns"><button class="btn-main" id="rr-again">${lulus ? "Lanjut ▶" : "🔁 Balap Lagi"}</button>${lulus ? "" : `<button class="btn-soft" id="rr-pick">🚗 Ganti Kendaraan</button>`}</div>`);
      stage.querySelector(".race").appendChild(res);
      const veh = T.veh;
      PP.tap(res.querySelector("#rr-again"), () => { PP.sfx.pop(); if (!lulus) return startRace(veh); teardown(); guide(true); api.lulus(benar < soal); });
      if (!lulus) PP.tap(res.querySelector("#rr-pick"), () => { PP.sfx.pop(); showSelect(); });
      PP.speak(lulus ? says[place] : `Juara ${place}! Tapi jawabannya baru benar ${benar}. Yuk balap lagi!`);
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

  const berhenti = () => { teardown(); guide(true); };
  const P = PP.pulau({
    id: "balap", dunia: "arena", soal: 1,
    jumlah: MATERI.reduce((n, m) => n + (m.tempat || 0), 0),
    info(p) { const { m } = materiDi(p); return { nama: m.nama, icon: m.icon }; },
    buat: () => [],
    main(p, l, el, a) { stage = el; api = a; R0 = aturan(p, l); showSelect(); },
    berhenti
  });
  PP.balapUji = { lawanJalan, lawanBaru, LANES, genQuestion, aturan, materiDi, T: () => T, durasi: () => DURASI };
  PP.daftar({
    id: "balap", name: "Balapan Panda", desc: "Balap 3D sambil jawab", icon: "🏎️", c1: "#fbbf24", c2: "#f97316",
    music: "balap", pulau: P, start: P.start, stop: P.stop
  });
})();
