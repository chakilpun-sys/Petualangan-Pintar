// =====================================================================
// GAME 5: KARTU AJAIB (dunia luar angkasa, lihat pulau.js; 5 ronde per level)
// Melatih ingatan, pengamatan, logika, dan perasaan. Bahan soal ada di data-kartu.js.
// Tangga: kartu kembar -> bayangan -> pola -> sahabat benda -> perasaan -> apa yang hilang -> kartu sahabat
//   -> urutan kejadian -> pola angka -> sikap baik -> ikuti urutan -> kartu pintar -> kotak logika -> campuran.
// =====================================================================
(function () {
  const R = PP.rand, LPP = PP.LEVEL_PER_PULAU, _L = (a, b, t) => Math.round(a + (b - a) * t), besar = t => t.charAt(0).toUpperCase() + t.slice(1);
  let stage, api, putaran = 0;

  // ---------------- TANGGA MATERI ---------------- (t = 0 awal materi, 1 akhir materi)
  const MATERI = [
    { id: "kembar", nama: "Kartu Kembar", icon: "🃏", tempat: 2, campur: t => ({ memori: { pasang: _L(2, 4, t), w: 65 }, wajah: { pilihan: 2, w: 15 }, bayangan: { pilihan: 3, w: 20 } }) },
    { id: "bayangan", nama: "Tebak Bayangan", icon: "👤", tempat: 2, campur: t => ({ bayangan: { pilihan: _L(3, 6, t), w: 70 }, memori: { pasang: _L(3, 4, t), w: 30 } }) },
    { id: "pola", nama: "Pola Gambar", icon: "🔁", tempat: 2, campur: t => ({ pola: { jenis: t < 0.4 ? ["AB"] : t < 0.75 ? ["AB", "ABB", "AAB"] : ["ABC", "ABB", "AAB"], w: 70 }, memori: { pasang: 4, w: 30 } }) },
    { id: "sahabat", nama: "Sahabat Benda", icon: "🔗", tempat: 2, campur: t => ({ pasangan: { pilihan: _L(3, 5, t), w: 70 }, pola: { jenis: ["ABC", "ABB"], w: 15 }, memori: { pasang: 4, w: 15 } }) },
    { id: "rasa", nama: "Perasaan", icon: "😊", tempat: 3, campur: t => ({ wajah: { pilihan: _L(3, 5, t), w: t < 0.4 ? 65 : 10 }, cerita: { pilihan: _L(3, 5, t), w: t < 0.4 ? 0 : 60 }, memori: { pasang: 5, w: 25 } }) },
    { id: "hilang", nama: "Apa yang Hilang?", icon: "🫥", tempat: 2, campur: t => ({ hilang: { n: _L(3, 6, t), acak: t > 0.6, w: 70 }, bayangan: { pilihan: 6, w: 15 }, pasangan: { pilihan: 5, w: 15 } }) },
    { id: "kartusahabat", nama: "Kartu Sahabat", icon: "🐝", tempat: 2, campur: t => ({ memori: { pasang: _L(3, 5, t), isi: "sahabat", w: 60 }, pola: { jenis: ["ABC", "AABB"], w: 20 }, cerita: { pilihan: 4, w: 20 } }) },
    { id: "kejadian", nama: "Urutan Kejadian", icon: "🐣", tempat: 2, campur: t => ({ kejadian: { n: t < 0.5 ? 3 : 4, w: 75 }, hilang: { n: 5, acak: false, w: 25 } }) },
    { id: "angka", nama: "Pola Angka", icon: "🔢", tempat: 3, campur: t => ({ polaAngka: { langkah: t < 0.35 ? [1] : t < 0.7 ? [1, 2, -1] : [2, 5, 10, -1, -2], maks: _L(12, 50, t), w: 60 }, pola: { jenis: ["AABB", "ABAC", "ABCC"], w: 20 }, memori: { pasang: 6, w: 20 } }) },
    { id: "sikap", nama: "Sikap Baik", icon: "🤝", tempat: 2, campur: t => ({ sikap: { w: 60 }, cerita: { pilihan: 5, w: 25 }, kejadian: { n: 4, w: 15 } }) },
    { id: "ikuti", nama: "Ikuti Urutannya", icon: "✨", tempat: 3, campur: t => ({ ikuti: { n: _L(2, 6, t), papan: t < 0.5 ? 4 : 6, w: 70 }, hilang: { n: 6, acak: true, w: 30 } }) },
    { id: "pintar", nama: "Kartu Pintar", icon: "🧠", tempat: 3, campur: t => ({ memori: { pasang: _L(3, 6, t), isi: t < 0.35 ? "jumlah" : t < 0.65 ? "kata" : "hitung", w: 65 }, polaAngka: { langkah: [2, 3, 5, 10, -2], maks: 60, w: 35 } }) },
    { id: "logika", nama: "Kotak Logika", icon: "🟦", tempat: 3, campur: t => ({ logika: { n: t < 0.5 ? 2 : 3, w: 70 }, ikuti: { n: 5, papan: 6, w: 15 }, pola: { jenis: ["ABCD", "AABB", "ABAC"], w: 15 } }) },
    { id: "campur", nama: "Jenius Galaksi", icon: "🌌", campur: t => ({ memori: { pasang: _L(6, 8, t), isi: PP.pick(["", "sahabat", "hitung", "kata"]), w: 25 }, ikuti: { n: _L(5, 9, t), papan: 6, w: 20 }, logika: { n: 3, w: 15 }, hilang: { n: _L(6, 9, t), acak: true, w: 15 }, polaAngka: { langkah: [3, 4, 6, 7, 9, -3, -5, "x2"], maks: _L(60, 200, t), w: 15 }, kejadian: { n: 4, w: 5 }, pola: { jenis: ["ABCD", "AABBC", "ABACA"], w: 5 } }) }
  ];
  function materiDi(p) {
    let awal = 1;
    for (let i = 0; i < MATERI.length; i++) { const m = MATERI[i]; if (!m.tempat || p < awal + m.tempat) return { m, i, ke: p - awal }; awal += m.tempat; }
  }
  const sulit = (p, l) => { const { m, ke } = materiDi(p), k = ke * LPP + l - 1; return m.tempat ? k / (m.tempat * LPP - 1) : k / (k + 40); };
  function buat(p, l, n) {
    const { i, m } = materiDi(p), out = [], ada = new Set(), sisip = i > 1 ? R(1, n - 1) : -1;
    let memori = 0;
    for (let k = 0; k < n; k++) {
      let q;
      for (let coba = 0; coba < 60; coba++) {
        const [j, c] = PP.weighted(k === sisip ? MATERI[R(Math.max(0, i - 3), i - 1)].campur(0.4 + Math.random() * 0.5) : m.campur(sulit(p, l)));
        if (j === "memori" && memori > 2 && coba < 40) continue;
        const x = BUAT[j](c);
        if (!x) continue;
        q = Object.assign(x, { j });
        if (ada.has(q.k) || (coba < 25 && PP.isRecent("kartu", q.k, 40))) continue;
        break;
      }
      if (q.j === "memori") memori++;
      ada.add(q.k); PP.remember("kartu", q.k);
      out.push(q);
    }
    return out;
  }

  // ---------------- PEMBUAT SOAL ----------------
  const satuPer = (arr, n, key) => { const s = new Set(), o = []; PP.shuffle(arr).forEach(x => { const k = [].concat(key(x)); if (o.length < n && !k.some(y => s.has(y))) { k.forEach(y => s.add(y)); o.push(x); } }); return o; };
  const wajahLain = (t, n) => PP.sample(KARTU_PERASAAN.filter(x => x !== t), n, x => x[1]);
  const BUAT = {
    memori(c) {
      let ps;                                                         // [depan kartu 1, depan kartu 2, yang diucapkan]
      if (c.isi === "sahabat") ps = satuPer(KARTU_PASANGAN, c.pasang, x => [x[0], x[1], x[3]]).map(x => [x[0], x[1], x[2]]);
      else if (c.isi === "jumlah") ps = PP.sample([1, 2, 3, 4, 5, 6, 7, 8, 9], c.pasang).map(n => { const e = PP.pick(["🍎", "⭐", "🐟", "🎈"]); return [String(n), e.repeat(n), String(n)]; });
      else if (c.isi === "kata") ps = PP.sample(KATA_FOTO.filter(x => x.kata.length < 7 && !/[ -]/.test(x.kata)), c.pasang, x => x.gambar).map(x => [x.gambar, x.kata, x.kata.toLowerCase()]);
      else if (c.isi === "hitung") ps = PP.sample(Array.from({ length: 13 }, (_, i) => i + 3), c.pasang).map(h => { const a = R(1, h - 1); return Math.random() < 0.7 ? [`${a}+${h - a}`, String(h), `${a} ditambah ${h - a} sama dengan ${h}`] : [`${h + a}−${a}`, String(h), `${h + a} dikurang ${a} sama dengan ${h}`]; });
      else ps = PP.sample(KARTU_GAMBAR, c.pasang, x => x[0]).map(x => [x[0], x[0], x[1]]);
      const dek = PP.shuffle(ps.flatMap((x, i) => [{ i, t: x[0] }, { i, t: x[1] }]));
      return { k: "m" + ps.map(x => x[0]).sort().join(""), isi: c.isi || "", ps, dek };
    },
    bayangan(c) { const t = PP.pick(KARTU_GAMBAR); return { k: "b" + t[0], t, isi: PP.shuffle([t].concat(PP.sample(KARTU_GAMBAR.filter(x => x !== t), c.pilihan - 1, x => x[0]))) }; },
    pasangan(c) {
      const p = PP.pick(KARTU_PASANGAN), flip = Math.random() < 0.5, tanya = p[flip ? 1 : 0], jwb = p[flip ? 0 : 1];
      const tema = new Set(KARTU_PASANGAN.filter(x => [tanya, jwb].some(y => x[0] === y || x[1] === y)).map(x => x[3]));
      const pool = KARTU_PASANGAN.filter(x => !tema.has(x[3])).flatMap(x => [x[0], x[1]]).filter(x => x !== tanya && x !== jwb);
      return { k: "p" + tanya + jwb, tanya, jwb, kata: p[2], isi: PP.shuffle([jwb].concat(PP.sample([...new Set(pool)], c.pilihan - 1))) };
    },
    pola(c) {
      const jenis = PP.pick(c.jenis), huruf = [...new Set(jenis)], g = PP.sample(KARTU_GAMBAR, huruf.length, x => x[0]).map(x => x[0]), unit = [...jenis].map(L => g[huruf.indexOf(L)]);
      const seq = [].concat(...Array(unit.length <= 2 ? 3 : 2).fill(unit)), cut = seq.length - 1 - R(0, Math.min(1, unit.length - 1)), isi = [...new Set(g)];
      isi.push(...PP.sample(KARTU_GAMBAR.map(x => x[0]).filter(x => !g.includes(x)), Math.max(0, 3 - isi.length)));
      return { k: "o" + jenis + g.join(""), deret: seq.slice(0, cut), jwb: seq[cut], isi: PP.shuffle(isi) };
    },
    polaAngka(c) {
      const s = PP.pick(c.langkah);
      let d;
      if (s === "x2") { const a = R(1, 5); d = [a, a * 2, a * 4, a * 8, a * 16]; }
      else { const a = s > 0 ? R(s > 2 && Math.random() < 0.5 ? s : 1, Math.max(s, c.maks - s * 4)) : R(-s * 4 + 1, Math.max(-s * 4 + 1, c.maks)); d = [0, 1, 2, 3, 4].map(i => a + s * i); }
      const h = d[4], l = s === "x2" ? h - d[3] : Math.abs(s), isi = new Set([h]);
      PP.shuffle([h + 1, h - 1, h + l, h - 2 * l, h + 2, h + 10]).forEach(x => { if (isi.size < 4 && x >= 0 && !d.slice(0, 4).includes(x)) isi.add(x); });
      return { k: "n" + d.join(","), deret: d.slice(0, 4), jwb: h, langkah: s, isi: PP.shuffle([...isi]), angka: true };
    },
    wajah(c) { const t = PP.pick(KARTU_PERASAAN); return { k: "w" + t[1], t, isi: PP.shuffle([t].concat(wajahLain(t, c.pilihan - 1))) }; },
    cerita(c) { const t = PP.pick(KARTU_PERASAAN), s = PP.pick(t[2]), rancu = { senang: ["sayang", "bangga", "terkejut"], bangga: ["senang", "sayang"], sayang: ["senang", "bangga", "mengantuk"], sedih: ["marah", "takut", "malu"], marah: ["sedih"], takut: ["terkejut", "sedih"], terkejut: ["takut", "senang"], malu: ["sedih", "takut", "marah"], sakit: ["sedih", "mengantuk"], mengantuk: ["sakit"], lapar: ["sedih", "sakit"] }[t[1]];
      return { k: "c" + s, t, cerita: s, isi: PP.shuffle([t].concat(PP.sample(KARTU_PERASAAN.filter(x => x !== t && !rancu.includes(x[1])), c.pilihan - 1, x => x[1]))) }; },
    hilang(c) {
      const g = PP.sample(KARTU_GAMBAR, c.n + 3, x => x[0]), ada = g.slice(0, c.n), di = R(0, c.n - 1);
      return { k: "h" + ada.map(x => x[0]).join(""), ada, di, acak: c.acak, isi: PP.shuffle([ada[di]].concat(g.slice(c.n))) };
    },
    kejadian(c) { const x = PP.pick(KARTU_URUTAN.filter(y => (c.n > 3 ? true : y.isi.length === 3))); let acak; do acak = PP.shuffle(x.isi.map((_, i) => i)); while (acak.every((v, i) => v === i)); return { k: "e" + x.isi.join(""), isi: x.isi, cerita: x.cerita, acak }; },
    sikap() { const x = PP.pick(KARTU_SIKAP); return { k: "s" + x[0], tanya: x[0], jwb: x[1], isi: PP.shuffle(x.slice(1)) }; },
    ikuti(c) { const papan = PP.sample(KARTU_GAMBAR, c.papan, x => x[0]).map(x => x[0]), urut = []; while (urut.length < c.n) { const x = R(0, c.papan - 1); if (x !== urut[urut.length - 1]) urut.push(x); } return { k: "i" + urut.join("") + papan[0], papan, urut }; },
    logika(c) {
      const w = PP.sample(KARTU_BENTUK, c.n), kol = PP.sample([0, 1, 2], c.n), kotak = w.map(b => kol.map(i => b[i])), y = R(0, c.n - 1), x = R(0, c.n - 1), jwb = kotak[y][x];
      const isi = [jwb].concat(PP.sample([...new Set(kotak.flat().concat(w[y]))].filter(v => v !== jwb), c.n + 1));
      return { k: "l" + kotak.flat().join("") + y + x, kotak, y, x, jwb, isi: PP.shuffle(isi) };
    }
  };

  // ---------------- PENAMPIL SOAL ----------------
  const berhenti = () => { putaran++; };
  // jalankan fn nanti, kecuali soalnya sudah berganti
  const nanti = (fn, ms) => { const p = putaran; setTimeout(() => { if (p === putaran) fn(); }, ms); };
  const sesudahBicara = (janji, fn, maks) => { const p = putaran; let sudah = false; const g = () => { if (!sudah && p === putaran) { sudah = true; fn(); } }; Promise.resolve(janji).then(g); setTimeout(g, maks); };
  function pilihan(isi, benar, onBenar, o = {}) {
    const grid = PP.el("div", `choice-grid ${o.gaya || "pics"} n${isi.length}${o.cls ? " " + o.cls : ""}`);
    isi.forEach((x, i) => {
      const b = PP.el("button", "choice " + (o.kelas || "pic") + (o.kelas ? " c" + (i % 5) : ""), o.gaya === "kata" ? o.tulis(x) : `<span>${o.tulis ? o.tulis(x) : x}</span>`);
      PP.tap(b, () => {
        if (!api.hidup() || b.disabled) return;
        if (x !== benar) { b.disabled = true; b.classList.add("dim"); return api.salah(b, o.petunjuk ? o.petunjuk(x) : null); }
        b.classList.add("right"); grid.querySelectorAll("button").forEach(y => (y.disabled = true)); onBenar();
      });
      grid.appendChild(b);
    });
    return grid;
  }
  const judul = t => PP.el("div", "task-title", t);
  function deret(q) {
    const row = PP.el("div", "pattern" + (q.angka ? " angka" : ""));
    q.deret.forEach((e, i) => { const s = PP.el("span", "pt", String(e)); s.style.animationDelay = i * 0.08 + "s"; row.appendChild(s); });
    const t = PP.el("span", "pt q", "?"); row.appendChild(t);
    return [row, () => { t.textContent = q.jwb; t.classList.add("ok"); }];
  }
  const TAMPIL = {
    memori(q) {
      const grid = PP.el("div", `memory n${q.dek.length} ${q.isi}`), buka = [];
      let ketemu = 0, sibuk = true;
      const kartu = q.dek.map(k => {
        const p = String(k.t), c = PP.el("button", "mcard", `<span class="back">❓</span><span class="front${/^[A-Z]{3,}$/.test(p) ? " tulis" : /^[\d+−]+$/.test(p) ? " nomor" : [...p].length > 1 && q.isi === "jumlah" ? " banyak" : ""}">${p}</span>`);
        PP.tap(c, () => {
          if (!api.hidup() || sibuk || c.classList.contains("open")) return;
          c.classList.add("open"); PP.sfx.flip(); buka.push({ c, k });
          if (buka.length < 2) { if (!q.isi) PP.speak(q.ps[k.i][2]); return; }
          const [a, b] = buka.splice(0);
          if (a.k.i === b.k.i) {
            a.c.classList.add("match"); b.c.classList.add("match"); PP.sfx.ting(ketemu);
            // memori tidak pernah dihitung salah: keliru membuka kartu itu bagian dari permainan
            if (++ketemu >= q.ps.length) nanti(() => api.benar({ say: "Semua pasangan ketemu!", text: "Semua pasangan ketemu!" }), 350);
            else PP.speak(q.isi ? q.ps[k.i][2] : `${q.ps[k.i][2]}! Sama!`);
          } else { sibuk = true; if (!q.isi) PP.speak(q.ps[k.i][2]); nanti(() => { a.c.classList.remove("open"); b.c.classList.remove("open"); sibuk = false; }, 1000); }
        });
        grid.appendChild(c);
        return c;
      });
      const J = { "": ["🃏 Cari pasangan yang sama", "Lihat dan ingat gambarnya. Lalu cari pasangan yang sama!"], sahabat: ["🐝 Cari yang bersahabat", "Lihat dan ingat. Lalu cari dua kartu yang bersahabat, seperti lebah dan madu!"], jumlah: ["🔢 Angka dan jumlahnya", "Cari angka dan gambar yang jumlahnya sama!"], kata: ["🔤 Gambar dan tulisannya", "Cari gambar dan tulisan yang cocok!"], hitung: ["➕ Soal dan jawabannya", "Cari hitungan dan jawabannya!"] }[q.isi];
      stage.append(judul(J[0]), grid);
      kartu.forEach(c => c.classList.add("open", "peek"));            // intip sebentar supaya sempat mengingat
      sesudahBicara(PP.prompt("Ingat kartunya, lalu cari pasangannya!", J[1]), () => nanti(() => { kartu.forEach(c => c.classList.remove("open", "peek")); sibuk = false; }, 700 + q.ps.length * (q.isi ? 450 : 260)), 9000);
    },
    bayangan(q) {
      const s = PP.el("div", "shadow-card", `<span>${q.t[0]}</span>`);
      stage.append(s, pilihan(q.isi, q.t, () => { s.classList.add("reveal"); api.benar({ say: `Itu bayangan ${q.t[1]}!`, text: besar(q.t[1]) }); }, { tulis: x => x[0], petunjuk: x => `Itu ${x[1]}. Lihat lagi bentuk bayangannya.` }));
      PP.prompt("Bayangan siapa ini?", "Bayangan siapa ini? Cari gambarnya!");
    },
    pasangan(q) {
      const top = PP.el("div", "pair-top", `<span class="pt-a">${q.tanya}</span><b>+</b><span class="pt-q">?</span>`), t = top.querySelector(".pt-q");
      stage.append(judul("🔗 Siapa sahabatnya?"), top, pilihan(q.isi, q.jwb, () => { t.textContent = q.jwb; t.classList.add("ok"); api.benar({ say: q.kata, text: q.kata }); }, { petunjuk: () => "Hmm, belum cocok. Pikirkan lagi!" }));
      PP.prompt("Apa yang cocok dengan ini?", "Benda apa yang cocok dengan ini?");
    },
    pola(q) {
      const [row, isi] = deret(q);
      stage.append(judul("🔁 Apa yang berikutnya?"), row, pilihan(q.isi, q.jwb, () => { isi(); api.benar({ say: "Polanya benar!", text: "Polanya benar!" }); }, { petunjuk: () => "Lihat polanya lagi dari awal." }));
      PP.prompt("Apa gambar berikutnya?", "Lihat polanya. Gambar apa yang berikutnya?");
    },
    polaAngka(q) {
      const [row, isi] = deret(q), s = q.langkah, aturan = s === "x2" ? "Setiap angka dikali dua" : s > 0 ? `Setiap angka ditambah ${s}` : `Setiap angka dikurang ${-s}`;
      stage.append(judul("🔢 Angka berapa berikutnya?"), row, pilihan(q.isi, q.jwb, () => { isi(); api.benar({ say: `${aturan}. Jadi ${q.jwb}!`, text: aturan }); }, { gaya: "letters", kelas: "letter", petunjuk: () => `Dari ${q.deret[0]} ke ${q.deret[1]}, berubah berapa?` }));
      PP.prompt("Lanjutkan angkanya!", `${q.deret.join(", ")}, lalu berapa?`);
    },
    wajah(q) {
      stage.append(judul("😊 Kenali perasaan"), pilihan(q.isi, q.t, () => api.benar({ say: `Ini wajah ${q.t[1]}.`, text: `${q.t[0]} ${q.t[1]}` }), { tulis: x => x[0], cls: "faces", petunjuk: x => `Itu wajah ${x[1]}. Cari wajah ${q.t[1]}!` }));
      PP.prompt(`Mana wajah yang ${q.t[1].toUpperCase()}?`, `Mana wajah yang ${q.t[1]}?`);
    },
    cerita(q) {
      const card = PP.el("button", "story-card", `<span>📖</span><p>${q.cerita}</p>`); PP.tap(card, () => PP.repeatPrompt());
      stage.append(card, pilihan(q.isi, q.t, () => api.benar({ say: `Ya, rasanya ${q.t[1]}.`, text: `Rasanya ${q.t[1]} ${q.t[0]}` }), { tulis: x => x[0], cls: "faces", petunjuk: x => `Itu wajah ${x[1]}. Dengar ceritanya lagi.` }));
      PP.prompt("Bagaimana perasaannya?", q.cerita + " Bagaimana perasaannya?");
    },
    hilang(q) {
      const meja = PP.el("div", "kj-meja n" + q.ada.length, q.ada.map(x => `<span>${x[0]}</span>`).join("")), bawah = PP.el("div", "kj-bawah");
      stage.append(judul("🫥 Apa yang hilang?"), meja, bawah);
      sesudahBicara(PP.prompt("Ingat semua gambarnya!", "Lihat dan ingat semua gambarnya!"), () => nanti(() => {
        meja.classList.add("tutup"); PP.sfx.flip();
        nanti(() => {
          const urut = q.ada.map((x, i) => (i === q.di ? "❓" : x[0]));
          meja.innerHTML = (q.acak ? PP.shuffle(urut) : urut).map(x => `<span${x === "❓" ? ' class="tanya"' : ""}>${x}</span>`).join("");
          meja.classList.remove("tutup");
          bawah.append(pilihan(q.isi, q.ada[q.di], () => { const t = meja.querySelector(".tanya"); t.textContent = q.ada[q.di][0]; t.className = "ok"; api.benar({ say: `Betul, ${q.ada[q.di][1]} yang hilang!`, text: `${besar(q.ada[q.di][1])}!` }); }, { tulis: x => x[0], petunjuk: x => `${besar(x[1])} tadi tidak ada. Coba ingat lagi!` }));
          PP.prompt("Apa yang hilang?", "Satu gambar hilang! Apa yang hilang?");
        }, 900);
      }, 800 + q.ada.length * 450), 8000);
    },
    kejadian(q) {
      const slots = PP.el("div", "tg-urut"), row = PP.el("div", "size-row tg-bawah");
      let pos = 0;
      q.isi.forEach((_, i) => slots.append(PP.el("div", "tg-slot", `<small>${i + 1}</small>`)));
      q.acak.forEach(i => {
        const b = PP.el("button", "size-item", `<span style="font-size:54px">${q.isi[i]}</span>`);
        PP.tap(b, () => {
          if (!api.hidup() || b.disabled) return;
          if (i !== pos) return api.salah(b, pos ? "Sesudah itu, apa yang terjadi?" : "Apa yang terjadi paling awal?");
          b.disabled = true; b.classList.add("used"); PP.sfx.ting(pos);
          const s = slots.children[pos]; s.innerHTML = `<span style="font-size:38px">${q.isi[i]}</span>`; s.classList.add("isi");
          if (++pos >= q.isi.length) api.benar({ say: q.cerita, text: "Urutannya benar!" });
        });
        row.appendChild(b);
      });
      stage.append(judul("🐣 Mana dulu, mana kemudian?"), slots, row);
      PP.prompt("Urutkan dari yang paling awal!", "Urutkan gambarnya. Apa yang terjadi paling awal?");
    },
    sikap(q) {
      const card = PP.el("button", "story-card", `<span>📖</span><p>${q.tanya}</p>`), nm = x => x.slice(x.indexOf(" ") + 1); PP.tap(card, () => PP.repeatPrompt());
      stage.append(card, pilihan(q.isi, q.jwb, () => api.benar({ say: `Bagus! ${nm(q.jwb)}.`, text: "Sikap yang baik!" }), { gaya: "kata", kelas: "teks", cls: "kj-sikap", tulis: x => `<i>${x.slice(0, x.indexOf(" "))}</i>${nm(x)}`, petunjuk: x => `${nm(x)}? Itu kurang baik. Pilih yang lain!` }));
      PP.prompt("Apa yang sebaiknya kamu lakukan?", `${q.tanya} Apa yang sebaiknya kamu lakukan? ${q.isi.map(nm).join(". Atau, ")}.`);
    },
    ikuti(q) {
      const grid = PP.el("div", "kj-ikuti n" + q.papan.length), titik = PP.el("div", "tg-titik", q.urut.map(() => "<i></i>").join("")), lagi = PP.el("button", "mini-pill", "🔁 Lihat lagi");
      let pos = 0, main = false;
      const tombol = q.papan.map((g, i) => {
        const b = PP.el("button", "kj-pad c" + (i % 5), `<span>${g}</span>`);
        PP.tapNow(b, () => {
          if (!api.hidup() || !main) return;
          b.classList.remove("nyala"); void b.offsetWidth; b.classList.add("nyala"); setTimeout(() => b.classList.remove("nyala"), 260);
          if (i !== q.urut[pos]) { pos = 0; [...titik.children].forEach(x => (x.className = "")); api.salah(b, "Belum tepat. Lihat lagi urutannya ya!"); main = false; return nanti(putar, 2200); }
          PP.sfx.ting(i); titik.children[pos].className = "ok";
          if (++pos >= q.urut.length) { main = false; nanti(() => api.benar({ say: "Ingatanmu hebat!", text: "Urutannya tepat!" }), 300); }
        });
        grid.append(b);
        return b;
      });
      function putar() {
        main = false; pos = 0; [...titik.children].forEach(x => (x.className = ""));
        const jeda = Math.max(480, 760 - q.urut.length * 30);
        q.urut.forEach((u, k) => nanti(() => { tombol[u].classList.add("nyala"); PP.sfx.ting(u); nanti(() => tombol[u].classList.remove("nyala"), jeda * 0.7); }, 300 + k * jeda));
        nanti(() => { main = true; PP.setGuide("normal", "Sekarang giliranmu!"); }, 350 + q.urut.length * jeda);
      }
      PP.tap(lagi, () => { if (main && api.hidup()) { PP.sfx.tap(); putar(); } });
      stage.append(titik, grid, lagi);
      sesudahBicara(PP.prompt("Lihat baik-baik yang menyala!", "Lihat yang menyala, lalu ketuk dengan urutan yang sama!"), putar, 7000);
    },
    logika(q) {
      const k = PP.el("div", "kj-logika n" + q.kotak.length, q.kotak.map((b, y) => b.map((v, x) => (y === q.y && x === q.x ? `<span class="tanya">?</span>` : `<span>${v}</span>`)).join("")).join("")), t = k.querySelector(".tanya");
      stage.append(judul("🟦 Isi kotak yang kosong"), k, pilihan(q.isi, q.jwb, () => { t.textContent = q.jwb; t.className = "ok"; api.benar({ say: "Tepat! Warna dan bentuknya cocok.", text: "Logikamu hebat!" }); }, { petunjuk: () => "Lihat warna di barisnya, lalu bentuk di kolomnya." }));
      PP.prompt("Apa isi kotak kosong?", "Satu baris warnanya sama. Satu kolom bentuknya sama. Apa isi kotak yang kosong?");
    }
  };

  // ---------------- CONTOH MATERI BARU ----------------
  const KENALAN = {
    kembar: ["Ingat gambarnya. Lalu kartunya ditutup, dan kamu cari dua kartu yang sama!", "🐶 ❓ ❓ 🐶", "Sama! ✅"], bayangan: ["Setiap benda punya bayangan hitam. Lihat bentuknya!", `<span style="filter:brightness(0)">🐘</span> → 🐘`],
    pola: ["Pola itu berulang. Apel, pisang, apel, pisang, lalu apel lagi!", "🍎 🍌 🍎 🍌 <b>🍎</b>"], sahabat: ["Ada benda yang bersahabat. Kaus kaki dengan sepatu. Lebah dengan madu.", "🧦 + 👟", "🐝 + 🍯"],
    rasa: ["Setiap orang punya perasaan. Ada senang, sedih, marah, dan takut. Semua perasaan itu boleh.", "😀 senang", "😢 sedih", "😠 marah"], hilang: ["Lihat semua gambarnya. Nanti ada satu yang menghilang. Yang mana?", "🍎 🚗 🐱", "🍎 ❓ 🐱", "→ 🚗"],
    kartusahabat: ["Sekarang kartunya tidak sama, tapi bersahabat. Seperti lebah dan madu!", "🐝 ↔ 🍯", "🔑 ↔ 🔒"], kejadian: ["Setiap kejadian ada urutannya. Telur dulu, lalu menetas, lalu jadi ayam.", "🥚 → 🐣 → 🐔"],
    angka: ["Angka juga punya pola. Dua, empat, enam, lalu delapan. Selalu ditambah dua!", "2 · 4 · 6 · <b>8</b>", "+2 &nbsp; +2 &nbsp; +2"], sikap: ["Kalau teman jatuh, kita tolong. Yuk pilih sikap yang baik!", "😢 → 🤝"],
    ikuti: ["Gambarnya menyala bergantian. Ingat urutannya, lalu ketuk sama persis!", "⭐ → 🚀 → ⭐", "Sekarang giliranmu!"], pintar: ["Kartu pintar! Cari angka dan jumlahnya, gambar dan tulisannya, atau hitungan dan jawabannya.", "3 ↔ 🍎🍎🍎", "2+3 ↔ 5"],
    logika: ["Satu baris warnanya sama. Satu kolom bentuknya sama. Jadi yang kosong kotak biru!", "🔴 🟥", "🔵 <b>🟦</b>"], campur: ["Kamu jenius galaksi! Semua tantangan sekarang dicampur.", "🌌 🧠 ✨"]
  };
  const tampil = (q, el, a) => { berhenti(); stage = el; api = a; TAMPIL[q.j](q); };
  const P = PP.pulau({
    id: "kartu", dunia: "angkasa", soal: 5,
    jumlah: MATERI.reduce((n, m) => n + (m.tempat || 0), 0),
    info(p) { const { m, ke } = materiDi(p); return { nama: m.nama, icon: m.icon, baru: ke === 0 }; },
    buat, tampil, berhenti,
    kenalan(p, el) { const [kata, ...x] = KENALAN[materiDi(p).m.id]; x.forEach(t => el.append(PP.el("div", "kt-contoh", t))); return kata; }
  });
  PP.kartuUji = { buat, tampil, materiDi };

  PP.daftar({
    id: "kartu", name: "Kartu Ajaib", desc: "Ingat, pola & perasaan", icon: "🃏", c1: "#c084fc", c2: "#9333ea",
    music: "belajar", pulau: P, start: P.start, stop: P.stop
  });
})();
