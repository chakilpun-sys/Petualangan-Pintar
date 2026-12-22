// =====================================================================
// GAME 2: HITUNG CERIA (sistem pulau, lihat pulau.js)
// BUAT[jenis](isi)  : membuat satu soal sebagai data biasa (angka acak)
// TAMPIL[jenis](q)  : menggambar soal itu di layar
// Tangga materi dan bank cerita ada di data-angka.js.
// =====================================================================
(function () {
  const R = PP.rand, LPP = PP.LEVEL_PER_PULAU;
  let stage, api;

  // ---------------- TANGGA MATERI ----------------
  // pulau ke-p milik materi mana, dan sejauh apa (t = 0..1)
  function materiDi(p) {
    let awal = 1;
    for (let i = 0; i < ANGKA_MATERI.length; i++) {
      const m = ANGKA_MATERI[i];
      if (!m.pulau || p < awal + m.pulau) return { m, i, ke: p - awal };
      awal += m.pulau;
    }
  }
  function sulit(p, l) {
    const { m, ke } = materiDi(p), k = ke * LPP + (l - 1);
    return m.pulau ? k / (m.pulau * LPP - 1) : k / (k + 40);
  }
  function campuran(p, l) {
    return materiDi(p).m.campur(sulit(p, l));
  }
  const kunci = q => q.j + ":" + [q.a, q.b, q.c, q.n, q.mode, q.ans, q.langkah].filter(v => v !== undefined).join(",");
  // n soal untuk satu level: satu di antaranya mengulang materi sebelumnya supaya tidak lupa
  function buat(p, l, n) {
    const { i } = materiDi(p), out = [], ada = new Set();
    const ulang = i > 0 ? R(1, n - 1) : -1;
    for (let k = 0; k < n; k++) {
      let q, cfg;
      for (let coba = 0; coba < 60; coba++) {
        cfg = k === ulang ? ANGKA_MATERI[R(Math.max(0, i - 3), i - 1)].campur(0.5 + Math.random() * 0.5) : campuran(p, l);
        const [j, c] = PP.weighted(cfg);
        q = Object.assign({ j }, BUAT[j](c));
        if (ada.has(kunci(q))) continue;
        if (coba < 25 && PP.isRecent("angka", kunci(q), 40)) continue;
        break;
      }
      ada.add(kunci(q));
      PP.remember("angka", kunci(q));
      out.push(q);
    }
    return out;
  }

  // ---------------- PEMBUAT SOAL ----------------
  const benda = jenis => {
    const kolam = jenis ? ANGKA_BENDA.filter(b => jenis.includes(b[2])) : ANGKA_BENDA;
    const b = PP.fresh("angka", kolam, x => "b" + x[0], 14);
    return { emo: b[0], nm: b[1] };
  };
  const besarAwal = s => s.replace(/(^|[.?!] )([a-z])/g, (m, x, h) => x + h.toUpperCase());
  function cerita(jenis, a, b, peluang) {
    if (Math.random() >= (peluang || 0)) return benda();
    const [untuk, kal] = PP.pick(ANGKA_CERITA[jenis]);
    const x = benda(untuk), kal2 = kal.replace("{o}", PP.pick(ANGKA_ORANG)).split("{a}").join(a).split("{b}").join(b).split("{n}").join(x.nm);
    return Object.assign(x, { kisah: besarAwal(kal2) });
  }
  const BUAT = {
    hitung: c => Object.assign({ n: R(...c.n) }, benda()),
    tunjuk: c => ({ n: R(...c.n) }),
    cocok: c => Object.assign({ n: R(...c.n) }, benda()),
    banyak(c) {
      const a = R(...c.n);
      let b = a;
      while (b === a) b = R(...c.n);
      const x = benda(), y = benda();
      return { a, b, mode: c.sedikit && Math.random() < 0.4 ? "sedikit" : "banyak", emo: x.emo, emo2: y.emo };
    },
    besar(c) {
      const a = R(...c.n);
      let b = a;
      // angka besar: sering kali dibuat berdekatan supaya perlu membandingkan tiap angka
      while (b === a) b = c.n[1] > 50 && Math.random() < 0.5 ? Math.max(c.n[0], Math.min(c.n[1], a + PP.pick([-1, 1]) * PP.pick(c.n[1] > 500 ? [1, 9, 10, 90, 100] : [1, 2, 9, 10]))) : R(...c.n);
      return { a, b, mode: Math.random() < 0.4 ? "kecil" : "besar" };
    },
    urut(c) {
      const d = PP.pick(c.loncat || [1]);
      const mode = PP.pick(c.sebelum ? ["sesudah", "sebelum", "hilang"] : ["sesudah", "hilang"]);
      let n = R(...c.n);
      if (d > 1) n = Math.max(d * 2, Math.round(n / d) * d);
      const awal = Math.max(0, mode === "sesudah" ? n - 3 * d : n - d), seq = [0, 1, 2, 3].map(i => awal + i * d);
      const di = mode === "sesudah" ? 3 : mode === "sebelum" ? 0 : R(1, 2);
      return { mode, langkah: d, a: awal, seq, di, ans: seq[di] };
    },
    tambah(c) {
      const h = R(...c.hasil), a = R(1, h - 1);
      return Object.assign({ a, b: h - a, ans: h }, cerita("tambah", a, h - a, c.cerita));
    },
    kurang(c) {
      const a = R(...c.a), b = R(1, a - 1);
      return Object.assign({ a, b, ans: a - b }, cerita("kurang", a, b, c.cerita));
    },
    hilang(c) {
      const h = R(...c.hasil), a = R(1, h - 1);
      return Object.assign({ a, c: h, ans: h - a }, benda());
    },
    blok: c => ({ n: R(...c.n) }),
    nilai(c) {
      let n, s;
      do { n = R(...c.n); s = String(n); } while (s.includes("0") || new Set(s).size < s.length);
      const di = R(0, s.length - 1);
      return { n, di, ans: +s[di] * 10 ** (s.length - 1 - di) };
    },
    bulat() {                       // 30 + 40, 80 - 50
      const plus = Math.random() < 0.55, x = R(2, 10), y = R(1, x - 1);
      return plus ? hitungan("+", y * 10, (x - y) * 10) : hitungan("−", x * 10, y * 10);
    },
    satuan(c) {                     // tanpa menyimpan / meminjam
      const p1 = R(1, 8), s1 = R(1, 8), dua = c.dua && Math.random() < 0.7;
      if (Math.random() < 0.55) return hitungan("+", p1 * 10 + s1, (dua ? R(1, 9 - p1) * 10 : 0) + R(1, 9 - s1));
      const p = R(2, 9), s = R(2, 9);
      return hitungan("−", p * 10 + s, (dua ? R(1, p - 1) * 10 : 0) + R(1, s - 1));
    },
    simpan(c) {                     // dengan menyimpan / meminjam
      for (;;) {
        const a = R(12, c.maks - 5), b = R(4, 60);
        if (Math.random() < 0.55) { if (a + b <= c.maks && (a % 10) + (b % 10) >= 10) return hitungan("+", a, b); }
        else if (b < a && a > 20 && a % 10 < b % 10) return hitungan("−", a, b);
      }
    },
    ratus(c) {
      const k = c.langkah, m = c.maks / k;
      const x = R(Math.max(3, Math.round(m * 0.15)), m - 1), y = R(Math.max(1, Math.round(m * 0.05)), x - 1);
      return Math.random() < 0.55 ? hitungan("+", y * k, (x - y) * k) : hitungan("−", x * k, y * k);
    },
    kali(c) {
      const b = PP.pick(c.tabel), a = R(2, c.maks);
      return Object.assign({ a, b, ans: a * b }, cerita("kali", a, b, c.cerita));
    },
    bagi(c) {
      const b = PP.pick(c.tabel), h = R(2, c.maks);
      return Object.assign({ a: b * h, b, ans: h }, cerita("bagi", b * h, b, c.cerita));
    },
    duaLangkah(c) {
      if (c.kali && Math.random() < 0.5) {
        const a = R(2, 9), b = R(2, 9), d = R(1, 20), plus = Math.random() < 0.5 || a * b <= d;
        return { a, b, c: d, mode: "kali" + (plus ? "+" : "−"), ans: a * b + (plus ? d : -d) };
      }
      const a = R(5, c.maks), b = R(2, c.maks), d = R(1, a + b - 1);
      return { a, b, c: d, mode: "tambah−", ans: a + b - d };
    }
  };
  const hitungan = (op, a, b) => ({ mode: op, a, b, ans: op === "+" ? a + b : a - b });

  // ---------------- ALAT GAMBAR ----------------
  function group(emo, n, opts = {}) {
    const g = PP.el("div", "objs" + (n > 10 ? " small" : n > 5 ? " mid" : ""));
    let counted = 0;
    for (let i = 0; i < n; i++) {
      const o = PP.el("button", "obj", emo);
      o.style.animationDelay = Math.min(i, 20) * 0.04 + "s";
      if (opts.crossFrom !== undefined && i >= opts.crossFrom) o.classList.add("gone");
      if (opts.countable !== false) {
        PP.tapNow(o, () => {
          if (o.classList.contains("counted") || o.classList.contains("gone")) {
            if (o.dataset.n) PP.sfx.count(o.dataset.n - 1);
            return;
          }
          counted++;
          o.dataset.n = opts.offset ? opts.offset() + 1 : counted;
          if (opts.offset) opts.bump();
          o.classList.add("counted");
          PP.sfx.count(o.dataset.n - 1);
        });
      }
      g.appendChild(o);
    }
    return g;
  }
  // batang = sepuluh, kotak kecil = satu
  function batang(n) {
    const g = PP.el("div", "blok"), p = Math.floor(n / 10), s = n % 10;
    if (p) g.appendChild(PP.el("div", "blok-p", "<i></i>".repeat(p)));
    if (s) g.appendChild(PP.el("div", "blok-s", "<i></i>".repeat(s)));
    return g;
  }
  // a kelompok berisi b
  function kelompok(emo, a, b) {
    if (a * b > 30 || a > 6) {
      const g = PP.el("div", "titik", "<i></i>".repeat(a * b));
      g.style.gridTemplateColumns = `repeat(${b}, auto)`;
      return g;
    }
    const g = PP.el("div", "piring-row");
    for (let i = 0; i < a; i++) g.appendChild(PP.el("div", "piring" + (b > 6 ? " padat" : ""), `<span>${emo}</span>`.repeat(b)));
    return g;
  }
  function pilihan(ans, count) {
    const set = new Set([ans]), kaliSepuluh = ans >= 100 && ans % 100 === 0 ? 100 : ans >= 20 && ans % 10 === 0 ? 10 : 1;
    const dekat = [-1, 1, -2, 2, 3, -3].map(d => ans + d * kaliSepuluh);
    if (ans > 20) {
      dekat.splice(0, 2, ans + 10, ans - 10);
      if (kaliSepuluh === 1) dekat.push(ans + 1, ans - 1);
      if (ans >= 200) dekat.push(ans + 100, ans - 100);
    }
    for (const v of PP.shuffle(dekat)) {
      if (set.size >= count) break;
      if (v >= 0) set.add(v);
    }
    for (let v = ans + 4; set.size < count; v++) set.add(v);
    return PP.shuffle([...set]);
  }
  function tombolAngka(ans, count, onRight, opts = {}) {
    const list = opts.isi || pilihan(ans, count);
    const pjg = Math.max(...list.map(v => String(v).length));
    const grid = PP.el("div", "choice-grid nums n" + count + (pjg > 2 ? " pjg" + Math.min(4, pjg) : ""));
    list.forEach((v, i) => {
      const b = PP.el("button", "choice num c" + (i % 5), `<span>${v}</span>`);
      PP.tapNow(b, () => {
        if (!api.hidup() || b.disabled) return;
        if (v === ans) {
          b.classList.add("right");
          grid.querySelectorAll("button").forEach(x => (x.disabled = true));
          onRight(b);
        } else {
          b.disabled = true;
          b.classList.add("dim");
          api.salah(b, opts.hint ? opts.hint(v) : `Bukan ${v}. Coba lagi!`);
        }
      });
      grid.appendChild(b);
    });
    return grid;
  }
  // kotak-kotak yang bisa dipilih (kelompok benda atau angka)
  function pilihKotak(row, items, benar, onRight, petunjuk) {
    items.forEach(({ el, v }) => {
      PP.tap(el, () => {
        if (!api.hidup() || el.disabled) return;
        if (v === benar) {
          el.classList.add("right");
          row.querySelectorAll("button").forEach(x => (x.disabled = true));
          onRight();
        } else {
          el.disabled = true;
          el.classList.add("dim");
          api.salah(el, petunjuk(v));
        }
      });
      row.appendChild(el);
    });
    return row;
  }
  const kartu = (...isi) => { const c = PP.el("div", "math-card"); c.append(...isi); return c; };
  // baris rumus dengan kotak tanya; kembalikan [elemen, fungsi isi jawaban]
  function rumus(kiri, kanan = "") {
    const e = PP.el("div", "eq" + (kiri.length + kanan.length > 11 ? " panjang" : ""), `${kiri} <span class="eq-box">?</span> ${kanan}`);
    return [e, v => { const k = e.querySelector(".eq-box"); k.textContent = v; k.classList.add("ok"); }];
  }
  const OP = { "+": "tambah", "−": "kurang", "×": "kali", "÷": "dibagi" };
  // soal hitungan umum: gambar (boleh kosong), rumus, 4 pilihan
  function soalHitung(q, gambar, a, op, b, tanya, hint, nPilih = 4) {
    const [eq, isi] = rumus(`${a} ${op} ${b} =`);
    if (gambar) stage.append(gambar);
    stage.append(eq, tombolAngka(q.ans, nPilih, () => {
      isi(q.ans);
      api.benar({ say: `${a} ${OP[op]} ${b} sama dengan ${q.ans}.`, text: `${a} ${op} ${b} = ${q.ans}` });
    }, { hint }));
    PP.prompt(q.kisah || `${a} ${op} ${b} = ?`, q.kisah || tanya || `${a} ${OP[op]} ${b}, jadi berapa?`);
  }

  // ---------------- PENAMPIL SOAL ----------------
  const TAMPIL = {
    hitung(q) {
      const { n, emo, nm } = q, eq = PP.el("div", "eq", `<span class="eq-box">?</span>`);
      stage.append(kartu(group(emo, n), PP.el("small", "hint", "👆 Ketuk satu-satu untuk menghitung")), eq, tombolAngka(n, 3, () => {
        eq.innerHTML = `<span class="eq-box ok">${n}</span>`;
        api.benar({ say: `Ada ${n} ${nm}.`, text: `Ada ${n} ${emo}` });
      }, { hint: v => `Bukan ${v}. Yuk hitung pelan-pelan dengan mengetuk ${nm}nya.` }));
      PP.prompt(`Ada berapa ${nm}?`, `Ada berapa ${nm}? Yuk hitung!`);
    },
    tunjuk(q) {
      const n = q.n, big = PP.el("div", "listen-card", `<span>👂</span><small>Ketuk untuk dengar lagi</small>`);
      PP.tap(big, () => PP.repeatPrompt());
      stage.append(big, tombolAngka(n, n > 5 ? 4 : 3, () => api.benar({ say: `Itu angka ${n}.`, text: `Angka ${n}` }), { hint: v => `Itu angka ${v}. Cari angka ${n}!` }));
      PP.prompt("Dengarkan, mana angkanya?", `Mana angka ${n}?`);
    },
    banyak(q) {
      const sedikit = q.mode === "sedikit", ans = sedikit ? Math.min(q.a, q.b) : Math.max(q.a, q.b), lain = q.a + q.b - ans;
      const kt = [[q.emo, q.a], [q.emo2, q.b]].map(([e, v]) => { const el = PP.el("button", "cmp-box"); el.appendChild(group(e, v, { countable: false })); return { el, v }; });
      stage.append(pilihKotak(PP.el("div", "compare"), kt, ans, () => api.benar({ say: `${ans} lebih ${q.mode} dari ${lain}.` }), () => `Cari yang jumlahnya lebih ${q.mode}.`));
      PP.prompt(`Mana yang lebih ${q.mode.toUpperCase()}?`, `Mana yang lebih ${q.mode}?`);
    },
    cocok(q) {
      const n = q.n, set = PP.shuffle([n].concat(PP.shuffle([n - 2, n - 1, n + 1, n + 2].filter(v => v > 0)).slice(0, 2)));
      const kt = set.map(v => { const el = PP.el("button", "cmp-box wide"); el.appendChild(group(q.emo, v, { countable: false })); return { el, v }; });
      stage.append(PP.el("div", "big-number", String(n)), pilihKotak(PP.el("div", "match-list"), kt, n, () => api.benar({ say: `Ada ${n}.`, text: `Ada ${n} ${q.emo}` }), v => `Itu ada ${v}. Cari yang ada ${n}.`));
      PP.prompt(`Mana yang jumlahnya ${n}?`, `Mana kelompok yang jumlahnya ${n}?`);
    },
    besar(q) {
      const ans = q.mode === "kecil" ? Math.min(q.a, q.b) : Math.max(q.a, q.b), lain = q.a + q.b - ans, pjg = String(Math.max(q.a, q.b)).length;
      const kt = [q.a, q.b].map((v, i) => ({ v, el: PP.el("button", "choice num c" + i * 2, `<span>${v}</span>`) }));
      stage.append(PP.el("div", "task-title", q.mode === "kecil" ? "🐜 Lebih kecil" : "🐘 Lebih besar"),
        pilihKotak(PP.el("div", "choice-grid nums big n2" + (pjg > 2 ? " pjg" + pjg : "")), kt, ans, () => api.benar({ say: `${ans} lebih ${q.mode} dari ${lain}.` }), () => `Cari angka yang lebih ${q.mode}.`));
      PP.prompt(`Mana angka yang lebih ${q.mode.toUpperCase()}?`, `Mana angka yang lebih ${q.mode}?`);
    },
    urut(q) {
      const line = PP.el("div", "num-train" + (q.seq[3] > 99 ? " lebar" : ""));
      line.appendChild(PP.el("span", "loco", "🚂"));
      q.seq.forEach((v, i) => line.appendChild(PP.el("span", "car c" + i + (i === q.di ? " q" : ""), i === q.di ? "?" : String(v))));
      const d = q.langkah, dekat = [q.ans - d, q.ans + d, q.ans + 2 * d, q.ans - 2 * d, q.ans + 1, q.ans + 3 * d, q.ans + 4 * d];
      const isi = [...new Set([q.ans].concat(dekat.filter(v => v >= 0 && !q.seq.includes(v))))].slice(0, 4);
      stage.append(line, tombolAngka(q.ans, 4, () => {
        const k = line.querySelector(".q");
        k.textContent = q.ans; k.classList.add("ok"); line.classList.add("go");
        api.benar({ say: `Angka ${q.ans}.`, text: `Jawabannya ${q.ans}` });
      }, { isi: PP.shuffle(isi), hint: v => `Bukan ${v}. ${d > 1 ? `Angkanya loncat ${d}.` : "Yuk urutkan pelan-pelan."}` }));
      const T = { sesudah: `Sesudah ${q.seq[2]} angka berapa?`, sebelum: `Sebelum ${q.seq[1]} angka berapa?`, hilang: "Angka berapa yang hilang?" };
      PP.prompt(d > 1 ? `Loncat ${d}. ` + T[q.mode] : T[q.mode]);
    },
    tambah(q) {
      const { a, b, emo, nm } = q;
      let cnt = 0;
      const bersama = { offset: () => cnt, bump: () => cnt++ }, row = PP.el("div", "add-row" + (a + b > 12 ? " rapat" : ""));
      row.append(group(emo, a, bersama), PP.el("b", "op", "+"), group(emo, b, bersama));
      soalHitung(q, kartu(row, PP.el("small", "hint", "👆 Ketuk semua untuk menghitung")), a, "+", b, `${a} ${nm} ditambah ${b} ${nm}. Jadi berapa?`, v => `Bukan ${v}. Yuk hitung semuanya.`, a + b > 10 ? 4 : 3);
    },
    kurang(q) {
      const { a, b, emo, nm } = q;
      soalHitung(q, kartu(group(emo, a, { crossFrom: a - b }), PP.el("small", "hint", `${b} ${nm} dicoret`)), a, "−", b, `Ada ${a} ${nm}. Diambil ${b}. Tinggal berapa?`, v => `Bukan ${v}. Hitung ${nm} yang masih ada.`, a > 10 ? 4 : 3);
    },
    hilang(q) {
      const [eq, isi] = rumus(`${q.a} +`, `= ${q.c}`);
      stage.append(kartu(group(q.emo, q.a), PP.el("small", "hint", `Butuh ${q.c} ${q.nm}`)), eq, tombolAngka(q.ans, 4, () => {
        isi(q.ans);
        api.benar({ say: `${q.a} tambah ${q.ans} sama dengan ${q.c}.`, text: `${q.a} + ${q.ans} = ${q.c}` });
      }, { hint: v => `Bukan ${v}. Mulai dari ${q.a}, hitung sampai ${q.c}.` }));
      PP.prompt(`${q.a} tambah berapa jadi ${q.c}?`, `Ada ${q.a} ${q.nm}. Tambah berapa lagi supaya jadi ${q.c}?`);
    },
    blok(q) {
      const n = q.n, p = Math.floor(n / 10), s = n % 10, eq = PP.el("div", "eq", `<span class="eq-box">?</span>`);
      const balik = s && p !== s ? s * 10 + p : n + 10;
      const isi = PP.shuffle([...new Set([n, balik, n + 10 > 99 ? n - 10 : n + 10, n + 1, n - 1])].slice(0, 4));
      stage.append(kartu(batang(n), PP.el("small", "hint", "1 batang = 10, 1 kotak kecil = 1")), eq, tombolAngka(n, 4, () => {
        eq.innerHTML = `<span class="eq-box ok">${n}</span>`;
        api.benar({ say: `${p} puluhan${s ? ` dan ${s} satuan` : ""}, jadi ${n}.`, text: `Jadi ${n}` });
      }, { isi, hint: v => `Bukan ${v}. Hitung batangnya dulu, sepuluh, dua puluh.` }));
      PP.prompt("Berapa semuanya?", "Berapa semuanya? Satu batang isinya sepuluh.");
    },
    nilai(q) {
      const s = String(q.n), d = +s[q.di];
      const isi = [1, 10, 100, 1000].slice(0, Math.max(3, s.length)).map(k => d * k);
      stage.append(PP.el("div", "bil", [...s].map((x, i) => `<span class="${i === q.di ? "on" : ""}">${x}</span>`).join("")),
        tombolAngka(q.ans, isi.length, () => api.benar({ say: `Angka ${d} itu nilainya ${q.ans}.`, text: `Nilainya ${q.ans}` }), { isi: PP.shuffle(isi), hint: () => "Lihat letaknya. Satuan, puluhan, ratusan, atau ribuan?" }));
      PP.prompt(`Angka ${d} nilainya berapa?`, `Di bilangan ${q.n}, angka ${d} nilainya berapa?`);
    },
    kali(q) {
      soalHitung(q, q.a * q.b <= 100 && q.a <= 10 ? kartu(kelompok(q.emo, q.a, q.b), PP.el("small", "hint", `${q.a} kelompok, isinya ${q.b}`)) : null, q.a, "×", q.b, null, v => `Bukan ${v}. Ada ${q.a} kelompok, tiap kelompok ${q.b}.`);
    },
    bagi(q) {
      const g = q.a <= 30 ? kartu(group(q.emo, q.a), PP.el("small", "hint", `Dibagi rata ke ${q.b} tempat`)) : null;
      soalHitung(q, g, q.a, "÷", q.b, null, v => `Bukan ${v}. ${q.b} kali berapa supaya jadi ${q.a}?`);
    },
    duaLangkah(q) {
      const op = q.mode.slice(-1), k = q.mode.startsWith("kali");
      const kiri = `${q.a} ${k ? "×" : "+"} ${q.b} ${op} ${q.c}`, ucap = `${q.a} ${k ? "kali" : "tambah"} ${q.b}, ${OP[op]} ${q.c}`;
      const [eq, isi] = rumus(kiri + " =");
      stage.append(PP.el("div", "task-title", k ? "Kali dulu, baru " + OP[op] : "Kerjakan dari kiri"), eq, tombolAngka(q.ans, 4, () => {
        isi(q.ans);
        api.benar({ say: `Jawabannya ${q.ans}.`, text: `${kiri} = ${q.ans}` });
      }, { hint: v => `Bukan ${v}. ${k ? `${q.a} kali ${q.b} dulu.` : `${q.a} tambah ${q.b} dulu.`}` }));
      PP.prompt(`${kiri} = ?`, ucap + ". Jadi berapa?");
    }
  };
  // hitungan dua angka atau lebih: pakai gambar batang selama masih muat
  function duaAngka(q) {
    let g = null;
    if (Math.max(q.a, q.b, q.ans) <= 100) {
      const row = PP.el("div", "add-row");
      row.append(batang(q.a));
      if (q.mode === "+") row.append(PP.el("b", "op", "+"), batang(q.b));
      g = kartu(row, PP.el("small", "hint", q.mode === "+" ? "Gabungkan batang, lalu kotak kecil" : `Ambil ${q.b} dari sini`));
    }
    soalHitung(q, g, q.a, q.mode, q.b, null, v => `Bukan ${v}. Hitung puluhannya dulu, baru satuannya.`);
  }
  TAMPIL.bulat = TAMPIL.satuan = TAMPIL.simpan = TAMPIL.ratus = duaAngka;

  // ---------------- CONTOH MATERI BARU ----------------
  const baris = t => PP.el("div", "eq contoh", t);
  const KENALAN = {
    kenal(k) {
      [1, 2, 3].forEach(n => { const r = PP.el("div", "contoh-baris"); r.append(PP.el("b", "", String(n)), group("🍎", n, { countable: false })); k.append(r); });
      return "Yuk kenalan dengan angka! Satu apel, angka satu. Dua apel, angka dua. Tiga apel, angka tiga.";
    },
    tk10(k) {
      const r = PP.el("div", "add-row"); r.append(group("🍓", 2, { countable: false }), PP.el("b", "op", "+"), group("🍓", 1, { countable: false }));
      k.append(r, baris("2 + 1 = 3"), group("🍪", 4, { crossFrom: 3, countable: false }), baris("4 − 1 = 3"));
      return "Tambah artinya digabung. Dua stroberi tambah satu, jadi tiga. Kurang artinya diambil. Empat kue diambil satu, tinggal tiga.";
    },
    tk20(k) {
      const r = PP.el("div", "add-row rapat"); r.append(group("🐥", 10, { countable: false }), PP.el("b", "op", "+"), group("🐥", 3, { countable: false }));
      k.append(r, baris("10 + 3 = 13"));
      return "Sekarang angkanya lebih dari sepuluh. Sepuluh anak ayam tambah tiga, jadi tiga belas.";
    },
    puluhan(k) {
      k.append(batang(10), baris("1 batang = 10"), batang(23), baris("20 + 3 = 23"));
      return "Satu batang isinya sepuluh. Dua batang dua puluh. Tambah tiga kotak kecil, jadi dua puluh tiga.";
    },
    tk100(k) {
      const r = PP.el("div", "add-row"); r.append(batang(20), PP.el("b", "op", "+"), batang(30));
      k.append(r, baris("20 + 30 = 50"));
      return "Dua batang tambah tiga batang, jadi lima batang. Dua puluh tambah tiga puluh sama dengan lima puluh.";
    },
    kali(k) {
      k.append(kelompok("🍎", 3, 4), baris("4 + 4 + 4 = 12"), baris("3 × 4 = 12"));
      return "Ada tiga piring. Tiap piring berisi empat apel. Empat tambah empat tambah empat, dua belas. Itu namanya tiga kali empat.";
    },
    bagi(k) {
      k.append(group("🍪", 6, { countable: false }), baris("⬇️"), kelompok("🍪", 2, 3), baris("6 ÷ 2 = 3"));
      return "Ada enam kue, dibagi rata ke dua piring. Tiap piring dapat tiga kue. Enam dibagi dua sama dengan tiga.";
    },
    ratusan(k) {
      k.append(PP.el("div", "bil", "<span>3</span><span>4</span><span>5</span>"), baris("300 + 40 + 5"));
      return "Sepuluh puluhan jadi seratus. Tiga ratus empat puluh lima, artinya tiga ratus, tambah empat puluh, tambah lima.";
    },
    campur(k) {
      k.append(baris("2 × 3 + 4"), baris("6 + 4 = 10"));
      return "Sekarang semua dicampur. Kalau ada kali dan tambah, kerjakan kalinya dulu. Dua kali tiga, enam. Tambah empat, jadi sepuluh.";
    }
  };

  function tampil(q, el, a) { stage = el; api = a; TAMPIL[q.j](q); }
  const P = PP.pulau({
    id: "angka",
    info(p) { const { m, ke } = materiDi(p); return { nama: m.nama, icon: m.icon, baru: ke === 0 }; },
    buat,
    tampil,
    kenalan: (p, el) => KENALAN[materiDi(p).m.id](el)
  });
  PP.angkaUji = { buat, sulit, materiDi, tampil, kunci, pilihan };   // untuk pengujian

  PP.daftar({
    id: "angka", name: "Hitung Ceria", desc: "Angka & berhitung", icon: "🧮", c1: "#60a5fa", c2: "#2563eb",
    music: "belajar", pulau: P, start: P.start, stop: P.stop
  });
})();
