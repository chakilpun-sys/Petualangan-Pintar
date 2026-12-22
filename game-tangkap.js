// =====================================================================
// GAME 3: TANGKAP BENDA (dunia negeri awan, lihat pulau.js)
// Tangga materi: kelompok besar -> warna -> besar & kecil -> kelompok kecil -> mana yang berbeda -> sifat
//   -> ambil sesuai jumlah -> pilah ke keranjang -> "bukan" -> mengurutkan -> dua ciri -> aturan rahasia -> tiga ciri -> campuran.
// Misi dirakit otomatis dari KATEGORI_CIRI (data-kategori.js); benda yang meragukan tidak pernah dimunculkan.
// =====================================================================
(function () {
  const R = PP.rand, LPP = PP.LEVEL_PER_PULAU, _L = (a, b, t) => Math.round(a + (b - a) * t), ITEMS = KATEGORI_ITEMS, CIRI = KATEGORI_CIRI;
  const KEL = m => Object.keys(CIRI).filter(k => CIRI[k].kel && CIRI[k].m <= m), WARNA = KATEGORI_WARNA.slice(0, 8), SIFAT = Object.keys(CIRI).filter(k => CIRI[k].ya && !CIRI[k].warna);
  const besar = t => t.charAt(0).toUpperCase() + t.slice(1);
  let stage, api, raf = 0, putaran = 0;

  // ---------------- MISI ----------------
  const daftarMisi = {
    besar: KEL(1).map(k => [[k, true]]),
    kecil: KEL(2).filter(k => !KEL(1).includes(k)).map(k => [[k, true]]),
    warna: WARNA.map(w => [[w, true]]),
    sifat: SIFAT.flatMap(s => CIRI[s].untuk.map(k => [[k, true], [s, true]])),
    bukanKel: KEL(2).filter(k => k !== "bentuk").map(k => [[k, false]]),
    bukanSifat: SIFAT.flatMap(s => CIRI[s].untuk.map(k => [[k, true], [s, false]])),
    dua: WARNA.flatMap(w => CIRI[w].untuk.map(k => [[k, true], [w, true]])),
    duaBukan: WARNA.flatMap(w => CIRI[w].untuk.map(k => [[k, true], [w, false]])),
    tiga: SIFAT.filter(s => CIRI[s].untuk.includes("hewan")).flatMap(a => SIFAT.concat(WARNA).filter(b => b !== a && CIRI[b].untuk.includes("hewan")).flatMap(b => [[["hewan", true], [a, true], [b, false]], [["hewan", true], [a, true], [b, true]]]))
      .concat(SIFAT.filter(s => CIRI[s].untuk.includes("kendaraan")).flatMap(a => WARNA.map(b => [["kendaraan", true], [a, true], [b, false]])))
  };
  const isi = new Map();
  function bahan(m) {                                                // benda yang cocok, yang salah, dan yang salah tapi mirip
    const k = JSON.stringify(m);
    if (!isi.has(k)) {
      const ya = [], tidak = [], dekat = [];
      let kelabui = 0;                                                // benda yang lolos dua syarat pertama tapi gagal di syarat ketiga
      ITEMS.forEach(it => { const c = cocokMisi(it, m); if (c === 1) ya.push(it); else if (c === 0) { tidak.push(it); if (m.length > 1 && pastiCiri(it, m[0][0]) === 1) dekat.push(it); if (m.length > 2 && cocokMisi(it, m.slice(0, 2)) === 1) kelabui++; } });
      isi.set(k, { ya, tidak, dekat, kelabui });
    }
    return isi.get(k);
  }
  // kalimat misi: "hewan yang bisa terbang", "buah yang bukan merah", "yang berwarna biru"
  function kalimat(m) {
    const kel = m.find(([k, v]) => CIRI[k].kel && v), sisa = m.filter(x => x !== kel).map(([k, v]) => (CIRI[k].kel ? (v ? CIRI[k].kel : `bukan ${CIRI[k].kel}`) : v ? CIRI[k].ya : CIRI[k].tidak));
    if (kel && kel[0] === "kendaraan" && m.some(([k, v]) => k === "air")) return "kendaraan di air";
    return (kel ? CIRI[kel[0]].kel + (sisa.length ? " " : "") : "") + (sisa.length ? "yang " + sisa.join(" dan ") : "");
  }
  const pilihMisi = (jenis, n) => PP.fresh("tangkap", [].concat(...[].concat(jenis).map(j => daftarMisi[j])).filter(m => bahan(m).ya.length >= n && bahan(m).tidak.length > 5 && (m.length < 2 || bahan(m).dekat.length > 1) && (m.length < 3 || bahan(m).kelabui > 1)), m => "m" + JSON.stringify(m), 12);
  const lain = (pool, n, pakai) => { const h = PP.sample(pool.filter(x => !pakai.has(x.icon)), n, x => x.icon); h.forEach(x => pakai.add(x.icon)); return h; };

  // ---------------- TANGGA MATERI ---------------- (t = 0 awal materi, 1 akhir materi)
  const papan = t => (t < 0.35 ? 9 : t < 0.8 ? 12 : 16);
  const misi = (jenis, t, w, laju) => ({ kumpul: { jenis, papan: papan(t), target: _L(3, 6, t), dekat: 0.3 + t * 0.5, w }, jatuh: { jenis, target: _L(4, 7, t), laju: laju + t * 0.25, w: w * 0.6 } });
  const MATERI = [
    { id: "besar", nama: "Kelompok Benda", icon: "🐱", tempat: 2, campur: t => Object.assign({ beda: { n: 3, m: 1, w: t > 0.3 ? 20 : 0 } }, misi("besar", t * 0.6, 50, 1)) },
    { id: "warna", nama: "Kelompok Warna", icon: "🌈", tempat: 2, campur: t => Object.assign({ pilah: { jenis: "warna", n: 4, keranjang: 2, w: t > 0.3 ? 25 : 0 } }, misi("warna", t * 0.6, 50, 1.1)) },
    { id: "ukuran", nama: "Besar & Kecil", icon: "🐘", tempat: 1, campur: t => ({ ukuran: { n: _L(3, 4, t), w: 60 }, urut: { n: 3, sama: true, w: 40 } }) },
    { id: "kecil", nama: "Kelompok Baru", icon: "🎸", tempat: 2, campur: t => Object.assign({ beda: { n: 4, m: 2, w: 25 } }, misi("kecil", t * 0.7, 45, 1.2)) },
    { id: "pilah", nama: "Pilah ke Keranjang", icon: "🧺", tempat: 2, campur: t => ({ pilah: { jenis: "kelompok", n: _L(4, 7, t), keranjang: t < 0.6 ? 2 : 3, w: 70 }, beda: { n: 4, m: 2, w: 30 } }) },
    { id: "sifat", nama: "Sifat Hewan & Benda", icon: "🦅", tempat: 3, campur: t => Object.assign({ beda: { n: 4, sifat: true, w: 20 }, pilah: { jenis: "sifat", n: 5, keranjang: 2, w: 15 } }, misi("sifat", t, 45, 1.3)) },
    { id: "ambil", nama: "Ambil Sesuai Jumlah", icon: "🔢", tempat: 2, campur: t => ({ ambil: { macam: t < 0.3 ? 1 : 2, maks: _L(3, 6, t), w: 75 }, jatuh: { jenis: ["besar", "warna"], target: 5, laju: 1.4, w: 25 } }) },
    { id: "bukan", nama: "Bukan & Tidak", icon: "🚫", tempat: 3, campur: t => misi(t < 0.4 ? "bukanKel" : ["bukanKel", "bukanSifat"], t, 60, 1.4) },
    { id: "urut", nama: "Mengurutkan", icon: "📏", tempat: 2, campur: t => ({ urut: { n: _L(3, 5, t), balik: t > 0.4, w: 75 }, ukuran: { n: 4, w: 10 }, pilah: { jenis: "kelompok", n: 6, keranjang: 3, w: 15 } }) },
    { id: "dua", nama: "Dua Ciri", icon: "✌️", tempat: 3, campur: t => Object.assign({ ambil: { macam: 2, maks: 5, warna: true, w: 15 } }, misi(t < 0.5 ? "dua" : ["dua", "duaBukan"], t, 55, 1.5)) },
    { id: "rahasia", nama: "Aturan Rahasia", icon: "🕵️", tempat: 3, campur: t => ({ rahasia: { n: _L(3, 5, t), sifat: t > 0.4, w: 70 }, pilah: { jenis: "sifat", n: 7, keranjang: 2, w: 15 }, urut: { n: 5, balik: true, w: 15 } }) },
    { id: "tiga", nama: "Tiga Ciri", icon: "🔎", tempat: 3, campur: t => Object.assign({ rahasia: { n: 5, sifat: true, w: 20 } }, misi("tiga", t, 60, 1.6)) },
    { id: "campur", nama: "Campuran Seru", icon: "🎪", campur: t => ({ kumpul: { jenis: ["tiga", "duaBukan", "bukanSifat", "sifat"], papan: 16, target: _L(5, 7, t), dekat: 0.8, w: 25 }, jatuh: { jenis: ["sifat", "dua", "bukanSifat"], target: _L(6, 10, t), laju: 1.7 + t * 0.7, w: 20 }, pilah: { jenis: Math.random() < 0.5 ? "sifat" : "kelompok", n: _L(7, 12, t), keranjang: 3, w: 15 }, rahasia: { n: 6, sifat: true, w: 20 }, urut: { n: _L(5, 6, t), balik: true, w: 10 }, ambil: { macam: 3, maks: 4, w: 10 } }) }
  ];
  function materiDi(p) {
    let awal = 1;
    for (let i = 0; i < MATERI.length; i++) { const m = MATERI[i]; if (!m.tempat || p < awal + m.tempat) return { m, i, ke: p - awal }; awal += m.tempat; }
  }
  const sulit = (p, l) => { const { m, ke } = materiDi(p), k = ke * LPP + l - 1; return m.tempat ? k / (m.tempat * LPP - 1) : k / (k + 40); };
  function buat(p, l, n) {
    const { i, m } = materiDi(p), out = [], ada = new Set();
    const ulang = new Set(i > 0 ? PP.shuffle(Array.from({ length: n - 1 }, (_, x) => x + 1)).slice(0, Math.round(n / 5)) : []);
    let jatuh = 0;
    for (let k = 0; k < n; k++) {
      let q;
      for (let coba = 0; coba < 60; coba++) {
        const [j, c] = PP.weighted(ulang.has(k) ? MATERI[R(Math.max(0, i - 3), i - 1)].campur(0.4 + Math.random() * 0.5) : m.campur(sulit(p, l)));
        if (j === "jatuh" && jatuh > 2 && coba < 40) continue;                 // paling banyak tiga soal benda jatuh per level
        const x = BUAT[j](c);
        if (!x) continue;
        q = Object.assign(x, { j });
        if (!ada.has(q.k)) break;
      }
      if (q.j === "jatuh") jatuh++;
      ada.add(q.k);
      out.push(q);
    }
    return out;
  }

  // ---------------- PEMBUAT SOAL ----------------
  const BUAT = {
    kumpul(c) {
      const m = pilihMisi(c.jenis, 3), b = bahan(m), n = Math.min(c.target, b.ya.length), pakai = new Set();
      const benar = lain(b.ya, n, pakai), dekat = lain(b.dekat, Math.round((c.papan - n) * c.dekat), pakai), sisa = lain(b.tidak, c.papan - n - dekat.length, pakai);
      const semua = benar.concat(dekat, sisa);                      // papan selalu 6, 9, 12, atau 16 kotak
      return { k: "k" + JSON.stringify(m), misi: m, n, papan: PP.shuffle(semua.slice(0, [16, 12, 9, 6].find(x => x <= semua.length))) };
    },
    jatuh(c) { const m = pilihMisi(c.jenis, 4), b = bahan(m); return { k: "j" + JSON.stringify(m), misi: m, n: c.target, laju: c.laju, ya: b.ya, tidak: b.dekat.length > 5 && Math.random() < 0.5 ? b.dekat : b.tidak }; },
    beda(c) {
      const m = c.sifat ? PP.pick(daftarMisi.sifat.filter(x => bahan(x).ya.length >= c.n && bahan(x).dekat.length > 1)) : PP.fresh("tangkap", KEL(c.m).map(k => [[k, true]]).filter(x => bahan(x).ya.length >= c.n), x => "b" + x, 5);
      const b = bahan(m), pakai = new Set(), sama = lain(b.ya, c.n - 1, pakai), beda = lain(c.sifat ? b.dekat : b.tidak, 1, pakai)[0];
      return { k: "b" + JSON.stringify(m) + beda.icon, misi: m, beda, isi: PP.shuffle(sama.concat(beda)) };
    },
    ukuran(c) {
      const it = PP.fresh("tangkap", ITEMS.filter(x => ["hewan", "buah", "kendaraan", "mainan"].some(t => x.tags.includes(t))), x => "u" + x.icon, 20), kecil = Math.random() < 0.45;
      return { k: "u" + it.icon + kecil, it, kecil, isi: PP.shuffle(Array.from({ length: c.n }, (_, i) => i)) };
    },
    urut(c) {
      const balik = !!c.balik && Math.random() < 0.5;
      let isi;
      if (c.sama) { const it = PP.pick(ITEMS.filter(x => x.tags.includes("hewan") || x.tags.includes("buah"))); isi = [0, 1, 2].map(i => ({ icon: it.icon, nama: it.nama, skala: [0.6, 1, 1.5][i] })); }
      else {
        const d = PP.pick(KATEGORI_BESAR.filter(x => x.length >= c.n));
        isi = PP.sample(d.map((_, i) => i), c.n).sort((a, b) => a - b).map(i => PP.pick(d[i]));
      }
      if (balik) isi.reverse();
      return { k: "r" + isi.map(x => x.icon).join("") + balik, balik, isi, acak: PP.shuffle(isi.map((_, i) => i)) };
    },
    ambil(c) {
      const pakai = new Set(), pool = ITEMS.filter(x => ["buah", "sayur", "makanan", "mainan", "hewan"].some(t => x.tags.includes(t)) && !/ /.test(x.nama));
      const minta = lain(pool, c.macam, pakai).map(it => ({ it, n: R(c.macam > 1 ? 1 : 2, c.maks) }));
      const isi = minta.flatMap(x => Array(x.n + R(0, 2)).fill(x.it)), tot = isi.length <= 7 ? 9 : isi.length <= 10 ? 12 : 16;
      const p = lain(pool, Math.max(1, Math.min(3, tot - isi.length)), pakai);
      while (isi.length < tot) isi.push(PP.pick(p));
      return { k: "a" + minta.map(x => x.it.icon + x.n).join(""), minta, papan: PP.shuffle(isi.slice(0, 16)) };
    },
    pilah(c) {
      let ks;
      if (c.jenis === "sifat") { const m = PP.pick(daftarMisi.sifat.filter(x => bahan(x).ya.length > 3 && bahan(x).dekat.length > 3)); ks = [m, [m[0], [m[1][0], false]]]; }
      else ks = PP.sample(c.jenis === "warna" ? WARNA.slice(0, 7) : KEL(2).filter(k => !["langit", "rumah", "minuman", "bentuk"].includes(k)), c.keranjang).map(k => [[k, true]]);
      // tiap benda harus jelas cocok ke satu keranjang dan jelas tidak ke yang lain
      const kol = ks.map((m, i) => ITEMS.filter(it => ks.every((x, j) => cocokMisi(it, x) === (i === j ? 1 : 0))));
      if (kol.some(k => k.length < 3)) return null;
      const pakai = new Set(), isi = [];
      for (let i = 0; i < c.n; i++) { const g = i < ks.length ? i : R(0, ks.length - 1), h = lain(kol[g], 1, pakai)[0]; if (h) isi.push({ it: h, g }); }
      return { k: "p" + JSON.stringify(ks), ks, isi: PP.shuffle(isi), tanda: kol.map(k => (k.find(x => !pakai.has(x.icon)) || k[0]).icon) };
    },
    rahasia(c) {
      const m = PP.pick((c.sifat ? daftarMisi.sifat.concat(daftarMisi.dua, daftarMisi.warna) : daftarMisi.warna.concat(daftarMisi.besar, daftarMisi.kecil)).filter(x => bahan(x).ya.length > 3));
      const b = bahan(m), pakai = new Set(), contoh = lain(b.ya, 3, pakai);
      // pilihan salah harus melanggar SEMUA kesamaan yang ada di contoh, supaya jawabannya cuma satu
      const sama = Object.keys(CIRI).filter(k => contoh.every(x => pastiCiri(x, k) === 1)), jwb = lain(b.ya.filter(x => sama.every(k => pastiCiri(x, k) === 1)), 1, pakai)[0];
      if (!jwb) return null;
      const kunci = m[m.length - 1][0], salah = ITEMS.filter(x => cocokMisi(x, m) === 0 && !(sama.length === 1 ? pastiCiri(x, sama[0]) !== 0 : sama.every(k => pastiCiri(x, k) !== 0)));
      const mirip = salah.filter(x => m.length > 1 && pastiCiri(x, m[0][0]) === 1 && pastiCiri(x, kunci) === 0);
      const pil = lain(mirip.length > 1 ? mirip : salah, c.n - 1 > 2 ? 2 : 1, pakai); pil.push(...lain(salah, c.n - 1 - pil.length, pakai));
      return { k: "h" + JSON.stringify(m) + jwb.icon, misi: m, contoh, jwb, isi: PP.shuffle(pil.concat(jwb)) };
    }
  };

  // ---------------- PENAMPIL SOAL ----------------
  function berhenti() { cancelAnimationFrame(raf); raf = 0; putaran++; }
  function kepala(judul, n) {
    const b = PP.el("button", "mission", `<b>${judul}</b>${n ? `<span class="m-count">0/${n}</span>` : ""}`);
    PP.tap(b, () => PP.repeatPrompt());
    return b;
  }
  const kunciSemua = el => el.querySelectorAll("button").forEach(x => (x.disabled = true));
  const alasan = (it, m) => { const x = m.find(([k, v]) => { const p = pastiCiri(it, k); return p !== null && !!p !== v; }); if (!x) return ""; const c = CIRI[x[0]], ya = !x[1]; return c.kel ? `${it.nama} ${ya ? "termasuk" : "bukan"} ${c.kel}.` : `${it.nama} ${ya ? c.ya : c.tidak}.`; };
  const TAMPIL = {
    kumpul(q) {
      const kal = kalimat(q.misi), head = kepala(besar(kal), q.n), grid = PP.el("div", "board n" + q.papan.length);
      let got = 0;
      q.papan.forEach((it, k) => {
        const b = PP.el("button", "item", `<span>${it.icon}</span>`);
        b.style.animationDelay = k * 0.03 + "s";
        PP.tap(b, () => {
          if (!api.hidup() || b.disabled) return;
          if (cocokMisi(it, q.misi) !== 1) return api.salah(b, alasan(it, q.misi));
          b.disabled = true; b.classList.add("got"); PP.sfx.ting(got++);
          head.querySelector(".m-count").textContent = `${got}/${q.n}`;
          if (got >= q.n) { kunciSemua(grid); api.benar({ say: "Semua sudah terkumpul!", text: "Semua terkumpul!" }); } else PP.speak(it.nama);
        });
        grid.appendChild(b);
      });
      stage.append(head, grid);
      PP.prompt(`Kumpulkan ${kal}!`, `Kumpulkan ${kal}!`);
    },
    jatuh(q) {
      const kal = kalimat(q.misi), head = kepala(besar(kal), q.n), sky = PP.el("div", "fall-zone"), basket = PP.el("div", "basket", "🧺"), falling = [], jeda = 1500 / q.laju, ini = putaran;
      sky.appendChild(basket); stage.append(head, sky);
      let got = 0, last = 0, since = jeda, mulai = false, akhir = null;
      function turun() {
        const baik = Math.random() < 0.5 || !falling.some(f => f.baik && !f.mati), it = PP.pick((baik ? q.ya : q.tidak).filter(x => x !== akhir)), b = PP.el("button", "faller", it.icon);
        akhir = it;
        b.style.left = 10 + Math.random() * Math.max(10, sky.clientWidth - 90) + "px";
        const f = { el: b, baik, y: -80, vy: (55 + Math.random() * 25) * q.laju, spin: Math.random() < 0.5 ? 1 : -1, mati: false };
        PP.tapNow(b, () => {
          if (!api.hidup() || f.mati) return;
          f.mati = true;
          if (!baik) { b.classList.add("nope"); setTimeout(() => b.remove(), 500); return api.salah(null, alasan(it, q.misi)); }
          b.classList.add("caught"); setTimeout(() => b.remove(), 400); PP.sfx.ting(got++);
          head.querySelector(".m-count").textContent = `${got}/${q.n}`;
          basket.classList.remove("bump"); void basket.offsetWidth; basket.classList.add("bump");
          if (got >= q.n) { falling.forEach(o => { o.mati = true; if (o !== f) o.el.classList.add("fade"); }); cancelAnimationFrame(raf); raf = 0; api.benar({ say: "Hebat, keranjangnya penuh!", text: "Keranjang penuh!" }); }
        });
        sky.appendChild(b); falling.push(f);
      }
      function jalan(ts) {
        if (ini !== putaran || !sky.isConnected) return;
        const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0; last = ts;
        if (mulai) since += dt * (PP.speaking ? 400 : 1000);
        if (mulai && since >= jeda) { since = 0; turun(); }
        const H = sky.clientHeight;
        for (let i = falling.length - 1; i >= 0; i--) {
          const f = falling[i];
          if (f.mati) { if (!f.el.isConnected) falling.splice(i, 1); continue; }
          f.y += f.vy * dt;
          f.el.style.transform = `translateY(${f.y}px) rotate(${(f.y / 6) * f.spin}deg)`;
          if (f.y > H) { f.el.remove(); falling.splice(i, 1); }
        }
        raf = requestAnimationFrame(jalan);
      }
      raf = requestAnimationFrame(jalan);
      Promise.resolve(PP.prompt(`Tangkap ${kal}!`, `Tangkap ${kal}!`)).then(() => { mulai = true; });
      setTimeout(() => { mulai = true; }, 5000);                    // jaga-jaga kalau suara macet
    },
    beda(q) {
      const kal = kalimat(q.misi), grid = PP.el("div", "choice-grid pics n" + q.isi.length);
      q.isi.forEach(it => {
        const b = PP.el("button", "choice pic", `<span>${it.icon}</span>`);
        PP.tap(b, () => {
          if (!api.hidup() || b.disabled) return;
          if (it !== q.beda) return api.salah(b, `${it.nama} itu ${kal}. Cari yang berbeda!`);
          kunciSemua(grid); b.classList.add("right");
          api.benar({ say: `Ya! ${alasan(q.beda, q.misi)} Yang lain ${kal}.`, text: `${q.beda.icon} berbeda!` });
        });
        grid.appendChild(b);
      });
      stage.append(PP.el("div", "task-title", "🔍 Satu tidak sama kelompoknya"), grid);
      PP.prompt("Mana yang BERBEDA?", `Ada satu yang berbeda. Mana yang bukan ${kal}?`);
    },
    ukuran(q) {
      const kata = q.kecil ? "kecil" : "besar", ans = q.kecil ? 0 : q.isi.length - 1, row = PP.el("div", "size-row");
      q.isi.forEach(i => {
        const b = PP.el("button", "size-item", `<span style="font-size:${[0.55, 0.85, 1.2, 1.6][i] * 3.4}rem">${q.it.icon}</span>`);
        PP.tap(b, () => {
          if (!api.hidup() || b.disabled) return;
          if (i !== ans) { b.disabled = true; b.classList.add("dim"); return api.salah(b, `Cari yang paling ${kata}.`); }
          kunciSemua(row); b.classList.add("right"); api.benar({ say: `Ya, ini yang paling ${kata}!`, text: `Paling ${kata}!` });
        });
        row.appendChild(b);
      });
      stage.append(PP.el("div", "task-title", q.kecil ? "🐭 Paling kecil" : "🐘 Paling besar"), row);
      PP.prompt(`Mana yang paling ${kata.toUpperCase()}?`, `Mana ${q.it.nama} yang paling ${kata}?`);
    },
    urut(q) {
      const dari = q.balik ? "besar" : "kecil", slots = PP.el("div", "tg-urut"), row = PP.el("div", "size-row tg-bawah");
      let pos = 0;
      q.isi.forEach((_, i) => slots.append(PP.el("div", "tg-slot", `<small>${i + 1}</small>`)));
      q.acak.forEach(i => {
        const x = q.isi[i], b = PP.el("button", "size-item", `<span style="font-size:${(x.skala || 1) * 44}px">${x.icon}</span>`);
        PP.tap(b, () => {
          if (!api.hidup() || b.disabled) return;
          if (i !== pos) return api.salah(b, x.skala ? `Cari yang lebih ${dari} dulu!` : `Ada yang lebih ${dari} daripada ${x.nama}.`);
          b.disabled = true; b.classList.add("used"); PP.sfx.ting(pos);
          const s = slots.children[pos]; s.innerHTML = `<span style="font-size:${x.skala ? x.skala * 30 : 36}px">${x.icon}</span>`; s.classList.add("isi");
          if (++pos >= q.isi.length) api.benar({ say: `Urutannya benar, dari yang paling ${dari}!`, text: "Urutannya benar!" }); else PP.speak(x.nama);
        });
        row.appendChild(b);
      });
      stage.append(PP.el("div", "task-title", q.balik ? "🐘 → 🐜 Besar ke kecil" : "🐜 → 🐘 Kecil ke besar"), slots, row);
      PP.prompt(`Urutkan dari yang paling ${dari.toUpperCase()}!`, `Urutkan dari yang paling ${dari}! ${q.isi[0].skala ? "" : "Pikirkan ukuran aslinya."}`);
    },
    ambil(q) {
      const sebut = q.minta.map(x => `${x.n} ${x.it.nama.toLowerCase()}`).join(" dan "), head = PP.el("button", "mission tg-minta", q.minta.map(x => `<b>${x.it.icon} <i>0</i>/${x.n}</b>`).join("")), grid = PP.el("div", "board n" + q.papan.length), punya = q.minta.map(() => 0);
      PP.tap(head, () => PP.repeatPrompt());
      let urut = 0;
      q.papan.forEach((it, k) => {
        const b = PP.el("button", "item", `<span>${it.icon}</span>`);
        b.style.animationDelay = k * 0.03 + "s";
        PP.tap(b, () => {
          if (!api.hidup() || b.disabled) return;
          const g = q.minta.findIndex(x => x.it === it);
          if (g < 0) return api.salah(b, `${it.nama} tidak diminta.`);
          if (punya[g] >= q.minta[g].n) return api.salah(b, `${it.nama} sudah cukup ${q.minta[g].n}.`);
          b.disabled = true; b.classList.add("got"); PP.sfx.ting(urut++); punya[g]++;
          const h = head.children[g]; h.querySelector("i").textContent = punya[g]; if (punya[g] >= q.minta[g].n) h.classList.add("penuh");
          if (punya.every((n, i) => n >= q.minta[i].n)) { kunciSemua(grid); api.benar({ say: `Pas! ${sebut}.`, text: "Jumlahnya pas!" }); } else PP.speak(String(punya[g]));
        });
        grid.appendChild(b);
      });
      stage.append(head, grid);
      PP.prompt(`Ambil ${sebut}!`, `Ambil ${sebut}!`);
    },
    pilah(q) {
      const nama = q.ks.map(kalimat), meja = PP.el("div", "tg-meja"), baris = PP.el("div", "tg-keranjang k" + q.ks.length), titik = PP.el("div", "tg-titik", q.isi.map(() => "<i></i>").join(""));
      let i = 0;
      const sekarang = () => { meja.innerHTML = `<span>${q.isi[i].it.icon}</span>`; };
      q.ks.forEach((m, g) => {
        const b = PP.el("button", "tg-ker c" + (g + 2), `<span>🧺</span><em>${q.tanda[g]}</em><small>${besar(nama[g].replace(/^(hewan|kendaraan) yang /, "").replace(/^yang berwarna /, ""))}</small>`);
        PP.tap(b, () => {
          if (!api.hidup() || i >= q.isi.length) return;
          const x = q.isi[i];
          if (x.g !== g) return api.salah(b, `${x.it.nama} ${/^yang /.test(nama[x.g]) ? nama[x.g].replace(/^yang /, "") : "termasuk " + nama[x.g]}.`);
          PP.sfx.ting(i); titik.children[i].className = "ok"; b.classList.remove("isi"); void b.offsetWidth; b.classList.add("isi");
          meja.firstChild.className = "terbang"; meja.firstChild.style.setProperty("--ke", (g - (q.ks.length - 1) / 2) * (100 / q.ks.length) + "vw");
          if (++i >= q.isi.length) return api.benar({ say: "Semua masuk keranjang yang tepat!", text: "Rapi sekali!" });
          setTimeout(() => { if (meja.isConnected && i < q.isi.length) { sekarang(); PP.speak(q.isi[i].it.nama); } }, 260);
        });
        baris.append(b);
      });
      sekarang();
      stage.append(titik, meja, baris);
      PP.prompt("Masuk keranjang yang mana?", `Pilah bendanya! ${nama.map(besar).join(", atau ")}? ${q.isi[0].it.nama}.`);
    },
    rahasia(q) {
      const kal = kalimat(q.misi), grid = PP.el("div", "choice-grid pics n" + q.isi.length);
      q.isi.forEach(it => {
        const b = PP.el("button", "choice pic", `<span>${it.icon}</span>`);
        PP.tap(b, () => {
          if (!api.hidup() || b.disabled) return;
          if (it !== q.jwb) { b.disabled = true; b.classList.add("dim"); return api.salah(b, `${it.nama} tidak cocok. Apa yang sama dari ketiganya?`); }
          kunciSemua(grid); b.classList.add("right"); api.benar({ say: `Betul! Semuanya ${kal.replace(/^yang /, "")}.`, text: besar(kal.replace(/^yang /, "")) + "!" });
        });
        grid.appendChild(b);
      });
      stage.append(PP.el("div", "tg-rahasia", q.contoh.map(x => `<span>${x.icon}</span>`).join("") + "<span>❓</span>"), grid);
      PP.prompt("Mana teman mereka?", "Ketiga benda ini punya kesamaan. Mana satu lagi yang cocok?");
    }
  };

  // ---------------- CONTOH MATERI BARU ----------------
  const br = (...x) => x.map(t => PP.el("div", "kt-contoh", t));
  const KENALAN = {
    besar: ["Benda bisa dikelompokkan. Kucing dan ikan, sama-sama hewan. Apel dan pisang, sama-sama buah.", "🐱 🐟 🐔 <b>hewan</b>", "🍎 🍌 🍇 <b>buah</b>"],
    warna: ["Benda juga bisa dikelompokkan dari warnanya. Tomat dan stroberi, sama-sama merah.", "🍅 🍓 🌹 <b>merah</b>", "🐸 🥦 🌳 <b>hijau</b>"],
    ukuran: ["Mana yang kecil, mana yang besar? Yang ini kecil. Yang ini besar.", `<span style="font-size:24px">🐘</span> &nbsp; <span style="font-size:48px">🐘</span> &nbsp; <span style="font-size:84px">🐘</span>`, "kecil → <b>besar</b>"],
    kecil: ["Ada kelompok baru! Alat musik, sayur, mainan, dan serangga.", "🎸 🥁 <b>alat musik</b>", "🥕 🥦 <b>sayur</b>", "🧸 🪀 <b>mainan</b>"],
    pilah: ["Bendanya muncul satu-satu. Masukkan ke keranjang yang tepat!", "🍎 → 🧺 <b>buah</b>", "🚗 → 🧺 <b>kendaraan</b>"],
    sifat: ["Setiap hewan punya sifat. Burung bisa terbang. Ikan hidup di air. Sapi berkaki empat.", "🐦 <b>terbang</b>", "🐟 <b>di air</b>", "🐄 <b>kaki empat</b>"],
    ambil: ["Dengar jumlahnya, lalu ambil sebanyak itu. Ambil tiga apel, tidak kurang, tidak lebih!", "Ambil <b>3</b> 🍎", "🍎 🍎 🍎 ✅"],
    bukan: ["Dengar kata bukan dan tidak. Cari yang bukan hewan, berarti hewannya jangan diambil!", "Yang <b>BUKAN</b> hewan", "🐱 ❌ &nbsp; 🍎 ✅ &nbsp; 🚗 ✅"],
    urut: ["Pikirkan ukuran aslinya. Semut paling kecil, lalu kucing, lalu gajah.", "🐜 → 🐱 → 🐘", "<b>kecil → besar</b>"],
    dua: ["Sekarang ada dua ciri sekaligus. Buah, dan warnanya merah.", "buah + merah", "🍎 ✅ &nbsp; 🍌 ❌ &nbsp; 🚗 ❌"],
    rahasia: ["Jadi detektif! Cari kesamaan dari tiga benda ini, lalu cari teman yang cocok. Semuanya bisa terbang!", "🐦 🦋 🐝 ❓", "→ 🦅 <b>bisa terbang!</b>"],
    tiga: ["Tiga ciri sekaligus! Hewan, bisa terbang, dan bukan serangga.", "🦅 ✅ &nbsp; 🐝 ❌ &nbsp; 🐘 ❌"],
    campur: ["Kamu jagoan mengelompokkan! Sekarang semuanya dicampur, dan bendanya jatuh makin cepat.", "🧺 🕵️ 📏 🔢"]
  };
  const tampil = (q, el, a) => { berhenti(); stage = el; api = a; TAMPIL[q.j](q); };
  const P = PP.pulau({
    id: "tangkap", dunia: "awan",
    jumlah: MATERI.reduce((n, m) => n + (m.tempat || 0), 0),
    info(p) { const { m, ke } = materiDi(p); return { nama: m.nama, icon: m.icon, baru: ke === 0 }; },
    buat, tampil, berhenti,
    kenalan(p, el) { const [kata, ...x] = KENALAN[materiDi(p).m.id]; el.append(...br(...x)); return kata; }
  });
  PP.tangkapUji = { buat, tampil, kalimat, daftarMisi, bahan, materiDi };

  PP.daftar({
    id: "tangkap", name: "Tangkap Benda", desc: "Kelompok & ciri", icon: "🧺", c1: "#4ade80", c2: "#16a34a",
    music: "semangat", pulau: P, start: P.start, stop: P.stop
  });
})();
