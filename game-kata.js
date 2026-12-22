// =====================================================================
// GAME 1: SUSUN KATA (dunia kebun binatang, lihat pulau.js)
// Tangga materi: kenal huruf -> suku kata -> mengeja -> membaca kata -> kelompok & lawan kata
//                -> menyusun kalimat -> membaca cerita -> campuran tanpa habis.
// BUAT[jenis](isi) membuat soal sebagai data biasa, TAMPIL[jenis](q) menggambarnya.
// Bank kata dan bahan kalimat ada di data-kata.js.
// =====================================================================
(function () {
  const R = PP.rand, LPP = PP.LEVEL_PER_PULAU, _L = (a, b, t) => Math.round(a + (b - a) * t);
  const VOKAL = "AIUEO", HURUF = "ABCDEFGHIJKLMNOPRSTUWYZ", URUT = "AIUEOBMKSPTNLDGRHJCWYFZ";   // URUT = urutan dikenalkan
  const polos = w => !/[ -]/.test(w.kata);
  const FOTO = KATA_FOTO.filter(polos), DIKTE = KATA_DIKTE;
  const nama = w => (typeof w === "string" ? w : w.kata).toLowerCase().replace(/-/g, " ");
  let stage, api;

  // ---------------- TANGGA MATERI ---------------- (t = 0 awal materi, 1 akhir materi)
  const MATERI = [
    { id: "vokal", nama: "Huruf Vokal", icon: "🅰️", tempat: 1, campur: t => ({ huruf: { set: "AIUEO", pilihan: 3, w: 40 }, cari: { pilihan: 3, w: 25 }, awal: { set: VOKAL, pilihan: 3, w: 35 } }) },
    { id: "huruf", nama: "Kenal Huruf", icon: "🔤", tempat: 3, campur: t => ({ huruf: { set: URUT.slice(0, _L(9, 23, t)), pilihan: t < 0.4 ? 3 : 4, w: 35 }, kembar: { set: URUT.slice(0, _L(9, 23, t)), pilihan: 3, w: t > 0.2 ? 30 : 0 }, awal: { set: URUT.slice(0, _L(9, 23, t)), pilihan: t < 0.5 ? 3 : 4, w: 35 } }) },
    { id: "suku", nama: "Suku Kata", icon: "🧩", tempat: 3, campur: t => ({ susun: { suku: 2, kecoh: _L(0, 2, t), w: 60 }, awal: { set: HURUF, pilihan: 4, w: 20 }, cari: { pilihan: 4, w: 10 }, kembar: { set: HURUF, pilihan: 4, w: 10 } }) },
    { id: "hilang", nama: "Huruf Hilang", icon: "🔍", tempat: 3, campur: t => ({ hilang: { pilihan: t < 0.5 ? 3 : 4, maks: _L(4, 6, t), w: 45 }, eja: { min: 3, maks: _L(3, 5, t), kecoh: 0, w: 35 }, susun: { suku: 2, kecoh: 2, w: 20 } }) },
    { id: "baca", nama: "Membaca Kata", icon: "👀", tempat: 3, campur: t => ({ bacaGambar: { maks: _L(4, 7, t), pilihan: t < 0.4 ? 3 : 4, w: 45 }, namai: { maks: _L(4, 7, t), pilihan: 3, mirip: t > 0.5, w: 35 }, eja: { min: 3, maks: 5, kecoh: 1, w: 20 } }) },
    { id: "suku3", nama: "Tiga Suku Kata", icon: "🚃", tempat: 3, campur: t => ({ susun: { suku: 3, kecoh: _L(0, 2, t), w: 60 }, bacaGambar: { min: 5, maks: 9, pilihan: 4, w: 20 }, hilang: { pilihan: 4, maks: 8, w: 20 } }) },
    { id: "eja", nama: "Mengeja", icon: "✏️", tempat: 3, campur: t => ({ eja: { min: 4, maks: _L(5, 7, t), kecoh: _L(1, 3, t), w: 50 }, dikte: { min: 4, maks: _L(4, 6, t), kecoh: _L(0, 2, t), w: t > 0.3 ? 35 : 0 }, hilang: { pilihan: 4, maks: 9, w: 15 } }) },
    { id: "panjang", nama: "Kata Panjang", icon: "🐛", tempat: 3, campur: t => ({ susun: { suku: 4, kecoh: _L(0, 2, t), dikte: t > 0.4, w: 60 }, dikte: { min: 6, maks: _L(6, 8, t), kecoh: 1, w: 25 }, namai: { min: 7, maks: 12, pilihan: 4, mirip: true, w: 15 } }) },
    { id: "kelompok", nama: "Kelompok Kata", icon: "🗂️", tempat: 2, campur: t => ({ kelompok: { pilihan: 4, bukan: t > 0.5, w: 70 }, bacaGambar: { min: 6, maks: 12, pilihan: 4, w: 30 } }) },
    { id: "lawan", nama: "Lawan Kata", icon: "↔️", tempat: 3, campur: t => ({ lawan: { pilihan: _L(3, 4, t), w: 60 }, sama: { pilihan: 4, w: t > 0.4 ? 40 : 0 }, kelompok: { pilihan: 4, bukan: true, w: 15 } }) },
    { id: "kalimat", nama: "Menyusun Kalimat", icon: "💬", tempat: 4, campur: t => ({ kalimat: { panjang: t < 0.4 ? 3 : t < 0.75 ? 4 : 5, w: 55 }, rumpang: { kerja: t > 0.5, w: 45 } }) },
    { id: "cerita", nama: "Membaca Cerita", icon: "📖", tempat: 3, campur: t => ({ cerita: { n: _L(1, 3, t), w: 70 }, rumpang: { kerja: true, w: 30 } }) },
    { id: "campur", nama: "Campuran", icon: "🧠", campur: t => ({ cerita: { n: _L(2, 4, t), w: 30 }, kalimat: { panjang: 5, kecoh: true, w: 25 }, dikte: { min: _L(6, 8, t), maks: _L(8, 12, t), kecoh: 2, w: 20 }, lawan: { pilihan: 4, w: 8 }, sama: { pilihan: 4, w: 9 }, susun: { suku: 5, kecoh: 2, dikte: true, w: 15 } }) }
  ];
  function materiDi(p) {
    let awal = 1;
    for (let i = 0; i < MATERI.length; i++) {
      const m = MATERI[i];
      if (!m.tempat || p < awal + m.tempat) return { m, i, ke: p - awal };
      awal += m.tempat;
    }
  }
  function sulit(p, l) {
    const { m, ke } = materiDi(p), k = ke * LPP + (l - 1);
    return m.tempat ? k / (m.tempat * LPP - 1) : k / (k + 40);
  }
  const kunci = q => q.j + ":" + (q.k || JSON.stringify(q));
  function buat(p, l, n) {
    const { i } = materiDi(p), out = [], ada = new Set();
    const ulang = new Set(i > 0 ? PP.shuffle(Array.from({ length: n - 1 }, (_, x) => x + 1)).slice(0, Math.round(n / 5)) : []);
    for (let k = 0; k < n; k++) {
      let q;
      for (let coba = 0; coba < 60; coba++) {
        const cfg = ulang.has(k) ? MATERI[R(Math.max(0, i - 3), i - 1)].campur(0.4 + Math.random() * 0.6) : materiDi(p).m.campur(sulit(p, l));
        const [j, c] = PP.weighted(cfg);
        q = Object.assign({ j }, BUAT[j](c));
        if (ada.has(kunci(q))) continue;
        if (coba < 25 && PP.isRecent("kata", kunci(q), 60)) continue;
        break;
      }
      ada.add(kunci(q));
      PP.remember("kata", kunci(q));
      out.push(q);
    }
    return out;
  }

  // ---------------- PEMBUAT SOAL ----------------
  const pilihDari = (kolam, c) => {
    const isi = kolam.filter(w => w.kata.length >= (c.min || 1) && w.kata.length <= (c.maks || 99));
    return PP.fresh("kata", isi.length ? isi : kolam, w => "w" + w.kata, Math.min(40, (isi.length / 2) | 0));
  };
  const hurufLain = (set, L, n) => PP.sample(set.split("").filter(x => x !== L), n);
  function kecohSuku(w, n, kolam) {
    if (!n) return [];
    return PP.sample((w.pengecoh || []).concat(PP.shuffle(kolam).slice(0, 30).flatMap(x => x.suku)).filter(s => !w.suku.includes(s)), n);
  }
  // kata lain yang ejaannya mirip (huruf depan atau panjangnya sama)
  const mirip = (w, kolam) => { const m = kolam.filter(x => x.gambar !== w.gambar && x.kata !== w.kata && (x.kata[0] === w.kata[0] || x.kata.slice(-2) === w.kata.slice(-2))); return m.length > 3 ? m : kolam.filter(x => x.gambar !== w.gambar && x.kata !== w.kata); };
  const pelaku = n => PP.sample(KALIMAT_PELAKU, n);
  function peristiwa(siapa, kerja) {
    const d = KALIMAT_KERJA[kerja];
    return { s: siapa, k: kerja, o: PP.pick(d.o), t: PP.pick(d.t) };
  }
  const besar = s => s.charAt(0).toUpperCase() + s.slice(1);
  const teks = (...b) => besar(b.join(" ")) + ".";
  const RUMPANG = Object.keys(KALIMAT_KERJA).filter(k => KALIMAT_KERJA[k].x);
  const BUAT = {
    huruf(c) { const L = PP.pick(c.set.split("")); return { k: L, L, isi: PP.shuffle([L].concat(hurufLain(c.set, L, c.pilihan - 1))) }; },
    kembar(c) { const L = PP.pick(c.set.split("")); return { k: L, L, isi: PP.shuffle([L].concat(hurufLain(c.set, L, c.pilihan - 1))) }; },
    cari(c) {
      const w = PP.fresh("kata", FOTO.filter(x => x.suku.length === 2), x => "w" + x.kata, 30);
      return { k: w.kata, w, isi: PP.shuffle([w].concat(PP.sample(FOTO.filter(x => x.gambar !== w.gambar), c.pilihan - 1, x => x.gambar))) };
    },
    awal(c) {
      const w = PP.fresh("kata", FOTO.filter(x => c.set.includes(x.kata[0]) && x.kata.length < 9), x => "w" + x.kata, 25), L = w.kata[0];
      return { k: w.kata, w, L, isi: PP.shuffle([L].concat(hurufLain(c.set, L, c.pilihan - 1))) };
    },
    hilang(c) {
      const w = pilihDari(FOTO, { min: 3, maks: c.maks }), di = R(0, w.kata.length - 1), L = w.kata[di];
      return { k: w.kata + di, w, di, L, isi: PP.shuffle([L].concat(hurufLain(VOKAL.includes(L) && Math.random() < 0.6 ? VOKAL : HURUF, L, c.pilihan - 1))) };
    },
    susun(c) {
      const semua = (c.dikte && Math.random() < 0.6 ? DIKTE : FOTO), kolam = semua.filter(x => (c.suku >= 5 ? x.suku.length >= 5 : x.suku.length === c.suku));
      const w = PP.fresh("kata", kolam.length > 5 ? kolam : FOTO.concat(DIKTE).filter(x => x.suku.length >= Math.min(4, c.suku)), x => "w" + x.kata, 25);
      return { k: w.kata, w, isi: w.suku, kecoh: kecohSuku(w, c.kecoh, FOTO), suku: true };
    },
    eja(c) { const w = pilihDari(FOTO, c); return { k: w.kata, w, isi: w.kata.split(""), kecoh: c.kecoh ? PP.sample(HURUF.split("").filter(x => !w.kata.includes(x)), c.kecoh) : [] }; },
    dikte(c) { const w = pilihDari(DIKTE, c); return { k: w.kata, w, isi: w.kata.split(""), kecoh: c.kecoh ? PP.sample(HURUF.split("").filter(x => !w.kata.includes(x)), c.kecoh) : [] }; },
    bacaGambar(c) { const w = pilihDari(FOTO, c); return { k: w.kata, w, isi: PP.shuffle([w].concat(PP.sample(FOTO.filter(x => x.gambar !== w.gambar), c.pilihan - 1, x => x.gambar))) }; },
    namai(c) { const w = pilihDari(FOTO, c); return { k: w.kata, w, isi: PP.shuffle([w].concat(PP.sample(c.mirip ? mirip(w, FOTO) : FOTO.filter(x => x.gambar !== w.gambar), c.pilihan - 1, x => x.kata))) }; },
    kelompok(c) {
      const G = [["hewan", "hewan"], ["buah", "buah"], ["sayur", "sayur"], ["kendaraan", "kendaraan"], ["pakaian", "pakaian"], ["musik", "alat musik"], ["serangga", "serangga"], ["profesi", "pekerjaan"]].filter(([t]) => KATEGORI_ITEMS.filter(x => x.tags.includes(t)).length > 4);
      const [tag, sebut] = PP.pick(G), bukan = c.bukan && Math.random() < 0.5, dalam = KATEGORI_ITEMS.filter(x => x.tags.includes(tag)), luar = KATEGORI_ITEMS.filter(x => !x.tags.includes(tag));
      const jwb = PP.pick(bukan ? luar : dalam);
      return { k: tag + jwb.nama, sebut, bukan, jwb: jwb.nama, isi: PP.shuffle([jwb.nama].concat(PP.sample((bukan ? dalam : luar).map(x => x.nama).filter(x => x !== jwb.nama), c.pilihan - 1))) };
    },
    lawan(c) {
      const pas = PP.pick(KATA_LAWAN), [a, b] = Math.random() < 0.5 ? pas : [pas[1], pas[0]], dekat = KATA_SAMA.filter(x => x.includes(b)).flat();
      return { k: a, a, jwb: b, isi: PP.shuffle([b].concat(PP.sample(KATA_LAWAN.flat().filter(x => x !== a && x !== b && !dekat.includes(x) && !KATA_LAWAN.some(p => p.includes(a) && p.includes(x))), c.pilihan - 1))) };
    },
    sama(c) {
      const pas = PP.pick(KATA_SAMA), [a, b] = Math.random() < 0.5 ? pas : [pas[1], pas[0]], tolak = KATA_SAMA.filter(p => p.includes(a) || p.includes(b)).flat(), lw = KATA_LAWAN.filter(p => p.includes(a)).flat().filter(x => x !== a);
      return { k: a, a, jwb: b, isi: PP.shuffle([...new Set([b].concat(lw.slice(0, 1), PP.sample(KATA_SAMA.flat().filter(x => !tolak.includes(x) && !lw.includes(x)), c.pilihan)))].slice(0, c.pilihan)) };
    },
    kalimat(c) {
      const e = peristiwa(PP.pick(KALIMAT_PELAKU), PP.pick(Object.keys(KALIMAT_KERJA))), b = [e.s, e.k, e.o];
      if (c.panjang > 3) b.push(e.t);
      if (c.panjang > 4) b.push(PP.pick(KALIMAT_WAKTU));
      b[0] = besar(b[0]);
      return { k: b.join(" "), isi: b, tukar: c.panjang > 4 ? 3 : -1, kecoh: c.kecoh ? [PP.pick(["tidak", "akan", "sudah", "dengan"])] : [] };
    },
    rumpang(c) {
      const kerja = PP.pick(RUMPANG), e = peristiwa(PP.pick(KALIMAT_PELAKU), kerja), d = KALIMAT_KERJA[kerja];
      const cariKerja = c.kerja && Math.random() < 0.5;
      // kata kerja pengecoh dipilih yang tidak punya objek itu; objek pengecoh yang jelas tidak cocok
      const isi = cariKerja ? [kerja].concat(PP.sample(RUMPANG.filter(k => k !== kerja && !KALIMAT_KERJA[k].o.includes(e.o)), 2)) : [e.o].concat(PP.sample(d.x, 2));
      return { k: kerja + e.o + cariKerja, e, cariKerja, jwb: isi[0], isi: PP.shuffle(isi) };
    },
    cerita(c) {
      const siapa = pelaku(c.n), kerja = PP.sample(Object.keys(KALIMAT_KERJA), c.n), ev = siapa.map((s, i) => peristiwa(s, kerja[i])), e = PP.pick(ev);
      let tanya = PP.pick(c.n > 1 ? ["siapa", "apa", "mana", "siapa"] : ["siapa", "apa", "mana"]);
      const T = { siapa: [`Siapa yang ${e.k} ${e.o}?`, e.s, KALIMAT_PELAKU], apa: [`${besar(e.s)} ${e.k} apa?`, e.o, KALIMAT_KERJA[e.k].o], mana: [`${besar(e.s)} ${e.k} ${e.o} ${e.t.startsWith("ke ") ? "ke mana" : e.t.startsWith("di ") ? "di mana" : "bagaimana"}?`, e.t, Object.values(KALIMAT_KERJA).flatMap(d => d.t).filter(x => x.split(" ")[0] === e.t.split(" ")[0])] }[tanya];
      const dalam = tanya === "siapa" ? siapa : tanya === "mana" ? ev.map(x => x.t).filter(x => x.split(" ")[0] === e.t.split(" ")[0]) : [];
      const isi = [...new Set([T[1]].concat(PP.shuffle(dalam), PP.shuffle(T[2])))].slice(0, 3);
      if (isi.length < 3) return BUAT.cerita(c);
      return { k: e.s + e.k + e.o + tanya, teks: ev.map(x => teks(x.s, x.k, x.o, x.t)), tanya: T[0], jwb: T[1], isi: PP.shuffle(isi) };
    }
  };

  // ---------------- ALAT GAMBAR ----------------
  function kartuGambar(w, blindable) {
    const tutup = () => blindable && PP.state.blind;
    const b = PP.el("button", "pic-card" + (tutup() ? " blind" : ""), `<span class="pic-emo">${tutup() || !w.gambar ? "👂" : w.gambar}</span><small>🔊</small>`);
    PP.tap(b, () => { PP.sfx.pop(); PP.speak(nama(w)); });
    if (!blindable || !w.gambar) return b;
    const t = PP.el("button", "mini-pill" + (PP.state.blind ? " on" : ""), PP.state.blind ? "👂 Tebak Suara: NYALA" : "🙈 Tebak Suara");
    PP.tap(t, () => {
      PP.state.blind = !PP.state.blind; PP.save(); PP.sfx.tap();
      t.classList.toggle("on", PP.state.blind); t.textContent = PP.state.blind ? "👂 Tebak Suara: NYALA" : "🙈 Tebak Suara";
      b.classList.toggle("blind", PP.state.blind); b.querySelector(".pic-emo").textContent = PP.state.blind ? "👂" : w.gambar;
    });
    const k = PP.el("div", "kt-kartu"); k.append(t, b);
    return k;
  }
  // pilihan jawaban; gaya: "pics" (gambar), "letters" (huruf), "kata" (tulisan)
  function pilihan(gaya, isi, benar, tulis, onBenar, petunjuk) {
    const grid = PP.el("div", `choice-grid ${gaya} n${isi.length}`);
    isi.forEach((x, i) => {
      const b = PP.el("button", "choice " + (gaya === "pics" ? "pic" : gaya === "letters" ? "letter c" + (i % 5) : "teks c" + (i % 5)), tulis(x));
      if (gaya === "kata" && isi.length > 3) { const p = Math.max(...tulis(x).split(" ").map(y => y.length)); if (p > 8) b.style.fontSize = Math.max(13, 170 / p) + "px"; }
      PP.tap(b, () => {
        if (!api.hidup() || b.disabled) return;
        if (x === benar) {
          b.classList.add("right");
          grid.querySelectorAll("button").forEach(y => (y.disabled = true));
          onBenar();
        } else { b.disabled = true; b.classList.add("dim"); api.salah(b, petunjuk(x)); }
      });
      grid.appendChild(b);
    });
    return grid;
  }
  const bacaKata = (t, ucap) => { const b = PP.el("button", "kt-baca", `${t}<small>🔊 Bantu baca</small>`); PP.tap(b, () => { PP.sfx.tap(); PP.speak(ucap); }); return b; };
  // susun potongan (huruf, suku kata, atau kata) ke kotak yang berurutan
  function susunan(q, { gambar, judul, ucap, selesai, sebut, kelas = "" }) {
    const isi = q.isi.slice(), slots = PP.el("div", "slots " + kelas), tray = PP.el("div", "tray " + kelas), naik = [];
    if (!kelas && !q.suku && isi.length > 4) slots.classList.add("rapat");
    if (!kelas && isi.length + (q.kecoh || []).length > 8) tray.classList.add("rapat");
    isi.forEach(() => slots.appendChild(PP.el("div", "slot")));
    let pos = 0;
    PP.shuffle(isi.concat(q.kecoh || [])).forEach((p, k) => {
      const b = PP.el("button", "tile c" + (k % 5), p);
      PP.tapNow(b, () => {
        if (!api.hidup() || b.classList.contains("used") || pos >= isi.length) return;
        // "di taman tadi siang" dan "tadi siang di taman" sama-sama benar
        if (p !== isi[pos] && q.tukar === pos && p === isi[pos + 1]) [isi[pos], isi[pos + 1]] = [isi[pos + 1], isi[pos]];
        if (p !== isi[pos]) return api.salah(b, sebut ? `Bukan ${sebut(p)}. Yang berikutnya ${sebut(isi[pos])}.` : PP.pick(["Coba yang lain!", "Hampir! Coba lagi!"]));
        const s = slots.children[pos];
        s.textContent = p; s.className = "slot filled c" + (k % 5);
        b.classList.add("used"); naik[pos] = b;
        PP.sfx.ting(pos); PP.restoreGuide();
        if (++pos >= isi.length) {
          tray.querySelectorAll("button").forEach(x => (x.disabled = true));
          slots.classList.add("done");
          api.benar(typeof selesai === "function" ? selesai(isi) : selesai);
        } else if (sebut) PP.speak(sebut(p).replace(/^huruf /, ""));
      });
      tray.appendChild(b);
    });
    [...slots.children].forEach((s, i) => PP.tapNow(s, () => {       // ketuk potongan terakhir untuk menurunkannya lagi
      if (!api.hidup() || i !== pos - 1 || pos >= isi.length) return;
      s.textContent = ""; s.className = "slot"; naik[i].classList.remove("used"); pos--; PP.sfx.flip();
    }));
    if (gambar) stage.append(gambar);
    stage.append(slots, tray);
    PP.prompt(judul, ucap);
  }

  // ---------------- PENAMPIL SOAL ----------------
  const H = L => PP.huruf(L);
  const TAMPIL = {
    huruf(q) {
      const ex = PP.pick(FOTO.filter(w => w.kata[0] === q.L)) || null;
      stage.append(PP.el("div", "task-title", "🔤 Ketuk huruf yang disebut!"), pilihan("letters", q.isi, q.L, L => `<span>${L}</span><small>${L.toLowerCase()}</small>`,
        () => api.benar({ say: ex ? `Huruf ${H(q.L)}, seperti ${nama(ex)}.` : `Huruf ${H(q.L)}.`, text: ex ? `${q.L} seperti ${ex.gambar}` : q.L }), L => `Itu huruf ${H(L)}. Cari huruf ${H(q.L)}!`));
      PP.prompt(`Mana huruf ${q.L}?`, `Mana huruf ${H(q.L)}?`);
    },
    kembar(q) {
      stage.append(PP.el("div", "task-title", "👯 Cari huruf kecilnya"), PP.el("div", "kt-besar", q.L), pilihan("letters", q.isi, q.L, L => `<span>${L.toLowerCase()}</span>`,
        () => api.benar({ say: `Huruf ${H(q.L)} besar dan ${H(q.L)} kecil.`, text: `${q.L} ${q.L.toLowerCase()}` }), L => `Itu ${H(L)} kecil. Cari ${H(q.L)} kecil!`));
      PP.prompt(`Mana huruf kecil dari ${q.L}?`, `Ini huruf ${H(q.L)} besar. Mana huruf ${H(q.L)} kecil?`);
    },
    cari(q) {
      stage.append(PP.el("div", "task-title", "👂 Dengar, lalu ketuk gambarnya!"), pilihan("pics", q.isi, q.w, w => `<span>${w.gambar}</span>`, () => api.benar({ say: `Itu ${nama(q.w)}.`, text: q.w.kata }), w => `Itu ${nama(w)}. Cari ${nama(q.w)}!`));
      PP.prompt(`Mana ${nama(q.w)}?`, `Mana gambar ${nama(q.w)}?`);
    },
    awal(q) {
      const kata = PP.el("div", "word-line", `<b class="blank">?</b>${q.w.kata.slice(1)}`);
      stage.append(kartuGambar(q.w), kata, pilihan("letters", q.isi, q.L, L => `<span>${L}</span>`, () => {
        kata.innerHTML = `<b class="filled">${q.L}</b>${q.w.kata.slice(1)}`;
        api.benar({ say: `${nama(q.w)} dimulai dengan huruf ${H(q.L)}.`, text: q.w.kata });
      }, L => `Bukan ${H(L)}. Dengar lagi, ${nama(q.w)}.`));
      PP.prompt("Dimulai huruf apa?", `${nama(q.w)}. Dimulai dengan huruf apa?`);
    },
    hilang(q) {
      const isi = jadi => q.w.kata.split("").map((h, i) => (i === q.di ? `<b class="${jadi ? "filled" : "blank"}">${jadi ? h : "?"}</b>` : `<span>${h}</span>`)).join("");
      const kata = PP.el("div", "word-line", isi(false));
      stage.append(kartuGambar(q.w), kata, pilihan("letters", q.isi, q.L, L => `<span>${L}</span>`, () => { kata.innerHTML = isi(true); api.benar({ say: `Huruf ${H(q.L)}. ${nama(q.w)}.`, text: q.w.kata }); }, L => `Bukan huruf ${H(L)}. Coba lagi!`));
      PP.prompt("Huruf apa yang hilang?", `${nama(q.w)}. Huruf apa yang hilang?`);
    },
    susun: q => susunan(q, { gambar: kartuGambar(q.w, true), judul: "Susun suku katanya!", ucap: `Susun suku katanya: ${nama(q.w)}!`, selesai: { say: `${nama(q.w)}!`, text: q.w.kata } }),
    eja: q => susunan(q, { gambar: kartuGambar(q.w, true), judul: "Susun hurufnya!", ucap: `Susun hurufnya: ${nama(q.w)}!`, selesai: { say: `${nama(q.w)}!`, text: q.w.kata }, sebut: x => "huruf " + H(x) }),
    dikte: q => susunan(q, { gambar: kartuGambar(q.w), judul: "Dengar, lalu tulis katanya!", ucap: `Dengar baik-baik, lalu susun katanya: ${nama(q.w)}!`, selesai: { say: `${nama(q.w)}!`, text: q.w.kata }, sebut: x => "huruf " + H(x) }),
    bacaGambar(q) {
      stage.append(bacaKata(q.w.kata, q.w.suku.join(", ").toLowerCase() + ". " + nama(q.w)), pilihan("pics", q.isi, q.w, w => `<span>${w.gambar}</span>`, () => api.benar({ say: `Betul, itu tulisan ${nama(q.w)}.`, text: q.w.kata }), w => `Itu ${nama(w)}. Baca lagi pelan-pelan.`));
      PP.prompt("Baca katanya. Mana gambarnya?", "Baca katanya. Mana gambar yang cocok?");
    },
    namai(q) {
      stage.append(kartuGambar(q.w), pilihan("kata", q.isi, q.w, w => w.kata, () => api.benar({ say: `${nama(q.w)}!`, text: q.w.kata }), w => `Itu tulisan ${nama(w)}. Cari ${nama(q.w)}!`));
      PP.prompt("Mana tulisannya?", `Ini ${nama(q.w)}. Mana tulisannya?`);
    },
    kelompok(q) {
      stage.append(PP.el("div", "task-title", q.bukan ? `🚫 Bukan ${q.sebut}` : `🗂️ ${besar(q.sebut)}`), pilihan("kata", q.isi, q.jwb, x => x, () => api.benar({ say: `${q.jwb} ${q.bukan ? "bukan" : "termasuk"} ${q.sebut}.`, text: q.jwb }), x => `${x} ${q.bukan ? "termasuk" : "bukan"} ${q.sebut}. Coba lagi!`));
      PP.prompt(`Mana yang ${q.bukan ? "BUKAN" : "termasuk"} ${q.sebut}?`, `Baca pilihannya. Mana yang ${q.bukan ? "bukan" : "termasuk"} ${q.sebut}?`);
    },
    lawan: q => hubungan(q, "↔️ Lawan kata", "Lawan kata", "lawan katanya"),
    sama: q => hubungan(q, "🟰 Artinya sama", "Kata yang artinya sama dengan", "artinya sama dengan"),
    kalimat(q) {
      const utuh = q.isi.join(" ") + ".", b = PP.el("button", "mini-pill", "🔊 Dengar lagi");
      PP.tap(b, () => PP.speak(utuh));
      susunan(q, { gambar: b, judul: "Susun kalimatnya!", ucap: `Susun kalimatnya: ${utuh}`, selesai: x => ({ say: x.join(" ") + ".", text: x.join(" ") + "." }), kelas: "kalimat" });
    },
    rumpang(q) {
      const { e } = q, kotak = `<b class="blank">?</b>`, isi = v => besar(`${e.s} ${q.cariKerja ? v : e.k} ${q.cariKerja ? e.o : v} ${e.t}.`);
      const k = PP.el("div", "kt-kalimat", isi(kotak));
      stage.append(k, pilihan("kata", q.isi, q.jwb, x => x, () => { k.innerHTML = isi(`<b class="filled">${q.jwb}</b>`); api.benar({ say: isi(q.jwb), text: "Kalimatnya lengkap!" }); }, x => `${besar(e.s)} ${q.cariKerja ? x + " " + e.o : e.k + " " + x}? Hmm, tidak cocok.`));
      PP.prompt("Kata apa yang cocok?", `${isi(", titik titik, ")} Kata apa yang cocok?`);
    },
    cerita(q) {
      const k = PP.el("button", "kt-cerita", q.teks.map(x => `<p>${x}</p>`).join("") + "<small>🔊 Bantu baca</small>");
      PP.tap(k, () => { PP.sfx.tap(); PP.speak(q.teks.join(" ")); });
      stage.append(k, PP.el("div", "kt-tanya", q.tanya), pilihan("kata", q.isi, q.jwb, x => besar(x), () => api.benar({ say: `Betul, ${q.jwb}.`, text: besar(q.jwb) }), () => "Baca ceritanya sekali lagi."));
      PP.prompt("Baca ceritanya, lalu jawab!", `Baca ceritanya, lalu jawab. ${q.tanya}`);
    }
  };
  function hubungan(q, judul, tanya) {
    stage.append(PP.el("div", "task-title", judul), bacaKata(q.a.toUpperCase(), q.a), pilihan("kata", q.isi, q.jwb, x => x.toUpperCase(), () => api.benar({ say: q.j === "lawan" ? `Lawan kata ${q.a} adalah ${q.jwb}.` : `${q.a} artinya sama dengan ${q.jwb}.`, text: `${q.a} ${q.j === "lawan" ? "↔" : "="} ${q.jwb}` }), x => `Bukan ${x}. Coba lagi!`));
    PP.prompt(`${tanya} ${q.a.toUpperCase()}?`, `${tanya} ${q.a} apa?`);
  }

  // ---------------- CONTOH MATERI BARU ----------------
  const eq = t => PP.el("div", "kt-contoh", t), foto = (g, t) => `<span class="kt-emo">${g}</span> ${t}`;
  const KENALAN = {
    vokal: ["Ini huruf vokal: a, i, u, e, o. A seperti apel. I seperti ikan.", foto("🍎", "<b>A</b>pel"), foto("🐟", "<b>I</b>kan"), foto("🐍", "<b>U</b>lar")],
    huruf: ["Setiap huruf punya bentuk besar dan bentuk kecil. Ini b besar dan b kecil, seperti bola.", "<b>B b</b> &nbsp; <b>M m</b>", foto("⚽", "<b>B</b>ola"), foto("🚗", "<b>M</b>obil")],
    suku: ["Kata bisa dipotong jadi suku kata. Bo, la. Digabung jadi bola.", foto("⚽", ""), "<b>BO</b> + <b>LA</b>", "BOLA"],
    hilang: ["Ada huruf yang hilang. Dengar katanya, lalu cari hurufnya. Buku, yang hilang huruf u.", foto("📖", "B <b>?</b> K U"), "B <b>U</b> K U"],
    baca: ["Sekarang kita membaca. Baca suku katanya satu-satu. Sa, pi. Sapi!", "<b>SA</b> · <b>PI</b>", foto("🐄", "SAPI")],
    suku3: ["Ada kata yang suku katanya tiga. Se, pe, da. Sepeda.", foto("🚲", ""), "<b>SE</b> + <b>PE</b> + <b>DA</b>"],
    eja: ["Mengeja artinya menyebut hurufnya satu-satu. Kuda, huruf k, u, d, a.", foto("🐴", ""), "<b>K</b> <b>U</b> <b>D</b> <b>A</b>"],
    panjang: ["Kata panjang dibaca pelan-pelan. Ma, ta, ha, ri. Matahari!", foto("☀️", ""), "<b>MA</b>·<b>TA</b>·<b>HA</b>·<b>RI</b>"],
    kelompok: ["Kata bisa dikelompokkan. Apel dan pisang termasuk buah. Kucing termasuk hewan.", foto("🍎", "Apel → <b>buah</b>"), foto("🐱", "Kucing → <b>hewan</b>")],
    lawan: ["Lawan kata artinya kebalikannya. Besar lawannya kecil.", foto("🐘", "BESAR"), "↕️", foto("🐜", "KECIL")],
    kalimat: ["Kalimat disusun dari beberapa kata. Adik, makan, roti. Adik makan roti.", "<b>Adik</b> <b>makan</b> <b>roti</b>", "Adik makan roti."],
    cerita: ["Sekarang kita membaca cerita, lalu menjawab pertanyaan. Siapa yang minum susu? Kakak!", "Kakak minum susu di dapur.", "<b>Siapa</b> yang minum susu?", "→ Kakak"],
    campur: ["Hebat, kamu sudah belajar banyak! Sekarang semuanya dicampur.", "🔤 🧩 📖 💬"]
  };

  function tampil(q, el, a) { stage = el; api = a; TAMPIL[q.j](q); }
  const P = PP.pulau({
    id: "kata", dunia: "kebun",
    jumlah: MATERI.reduce((s, m) => s + (m.tempat || 0), 0),
    info(p) { const { m, ke } = materiDi(p); return { nama: m.nama, icon: m.icon, baru: ke === 0 }; },
    buat, tampil,
    kenalan(p, el) { const [kata, ...isi] = KENALAN[materiDi(p).m.id]; isi.forEach(x => el.append(eq(x))); return kata; }
  });
  PP.kataUji = { buat, sulit, materiDi, tampil, kunci };

  PP.daftar({
    id: "kata", name: "Susun Kata", desc: "Huruf & kata", icon: "🧩", c1: "#fb7185", c2: "#f43f5e",
    music: "belajar", pulau: P, start: P.start, stop: P.stop
  });
})();
