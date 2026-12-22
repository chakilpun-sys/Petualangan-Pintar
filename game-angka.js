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
  // Gambar membantu di awal materi, lalu makin jarang supaya anak berhitung sendiri.
  // Tombol 💡 dan jawaban salah selalu memunculkannya lagi.
  const PUDAR = ["tambah", "kurang", "hilang", "kali", "bagi", "satuan", "bulat", "simpan", "bagianDari", "pecBesar"];
  const pudar = t => (t < 0.4 ? 0 : Math.min(0.8, (t - 0.4) * 1.5));
  const kunci = q => q.j + ":" + [q.a, q.b, q.c, q.n, q.mode, q.ans, q.langkah, q.k, q.per, q.isi && q.isi.join("/")].filter(v => v !== undefined).join(",");
  // n soal untuk satu level: seperlimanya mengulang materi sebelumnya supaya tidak lupa
  function buat(p, l, n) {
    const { i } = materiDi(p), out = [], ada = new Set();
    const ulang = new Set(i > 0 ? PP.shuffle(Array.from({ length: n - 1 }, (_, x) => x + 1)).slice(0, Math.round(n / 5)) : []);
    for (let k = 0; k < n; k++) {
      let q, cfg;
      for (let coba = 0; coba < 60; coba++) {
        cfg = ulang.has(k) ? ANGKA_MATERI[R(Math.max(0, i - 3), i - 1)].campur(0.5 + Math.random() * 0.5) : campuran(p, l);
        const [j, c] = PP.weighted(cfg);
        q = Object.assign({ j }, BUAT[j](c));
        if (ada.has(kunci(q))) continue;
        if (coba < 25 && PP.isRecent("angka", kunci(q), 40)) continue;
        break;
      }
      const t = ulang.has(k) ? 0.8 : materiDi(p).m.pulau ? sulit(p, l) : 0.9;
      if (PUDAR.includes(q.j) && Math.random() < pudar(t)) q.polos = true;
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
      const a = R(...c.n), mode = Math.random() < 0.4 ? "kecil" : "besar";
      let b = a;
      // angka besar: sering kali dibuat berdekatan supaya perlu membandingkan tiap angka
      while (b === a) b = c.n[1] > 50 && Math.random() < 0.5 ? Math.max(c.n[0], Math.min(c.n[1], a + PP.pick([-1, 1]) * PP.pick(c.n[1] > 500 ? [1, 9, 10, 90, 100] : [1, 2, 9, 10]))) : R(...c.n);
      const isi = [a, b];
      while (c.n[1] > 10 && isi.length < 3) { const x = R(...c.n); if (!isi.includes(x)) isi.push(x); }   // angka besar: 3 pilihan
      return { isi, mode, ans: Math[mode === "kecil" ? "min" : "max"](...isi) };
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
  // ----- pecahan, desimal, persen -----
  // pecahan ditulis "3/4"; desimal dihitung sebagai perseratusan bulat (0,35 = 35) supaya tidak ada salah bulat
  const beda = (x, y) => { const [a, b] = x.split("/"), [c, d] = y.split("/"); return a * d !== b * c; };
  const nilaiPec = x => { const [a, b] = x.split("/"); return a / b; };
  const des = h => { const s = (h / 100).toFixed(2).replace(/0$/, "").replace(/\.?0?$/, m => (m === "." || m === ".0" ? "" : m)); return s.replace(".", ","); };
  const isiPec = (ans, calon) => {
    const out = [ans];
    PP.shuffle(calon).concat(["1/2", "1/3", "1/4", "1/5", "2/5", "3/4"]).forEach(x => { const [k, n] = x.split("/"); if (out.length < 4 && +k > 0 && +n > 1 && out.every(y => beda(x, y))) out.push(x); });
    return out;
  };
  Object.assign(BUAT, {
    pecah(c) {
      const n = PP.pick(c.penyebut), k = R(1, n - 1), ans = k + "/" + n;
      return { k, n, mode: PP.pick(["bulat", "balok"]), ans, isi: isiPec(ans, [`${n - k}/${n}`, `${k}/${n + 1}`, `1/${n}`, `${k}/${n + 2}`, `${Math.min(n, k + 1)}/${n}`]) };
    },
    bagianDari(c) {
      const per = PP.pick(c.per), h = R(1, per === 4 ? Math.min(5, c.maks) : c.maks);
      return Object.assign({ per, a: per * h, ans: h }, benda());
    },
    pecBesar(c) {
      const cara = PP.pick(c.cara), isi = [], n = PP.pick([4, 5, 6, 8, 10]);
      while (isi.length < 3) {
        const x = cara === "sama" ? R(1, n - 1) + "/" + n : cara === "satu" ? "1/" + R(2, 10) : (() => { const m = PP.pick([2, 3, 4, 5, 6, 8]); return R(1, m - 1) + "/" + m; })();
        if (isi.every(y => beda(x, y))) isi.push(x);
      }
      const mode = Math.random() < 0.4 ? "kecil" : "besar", urut = isi.slice().sort((x, y) => nilaiPec(x) - nilaiPec(y));
      return { isi, mode, ans: mode === "kecil" ? urut[0] : urut[2] };
    },
    senilai(c) {
      const [k, n] = PP.pick([[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5]]), f = R(2, c.maks);
      return { a: k, b: n, c: n * f, ans: k * f };
    },
    pecHitung(c) {
      const n = R(3, 10), f = c.beda && Math.random() < 0.6 ? R(2, 3) : 1, m = n * f;
      for (;;) {
        const x = R(1, n - 1), y = R(1, m - 1), plus = Math.random() < 0.55, h = plus ? x * f + y : x * f - y;
        if (h < 1 || h > m || (f > 1 && y % f === 0)) continue;
        const ans = h + "/" + m;
        return { a: x + "/" + n, b: y + "/" + m, mode: plus ? "+" : "−", ans, isi: isiPec(ans, [`${h}/${m * 2}`, `${h + 1}/${m}`, `${h - 1}/${m}`, `${h + 2}/${m}`, `${x + y}/${n + m}`]) };
      }
    },
    desimal(c) {
      const n = PP.pick(c.per);
      let k = R(1, n - 1);
      if (n === 100 && k % 10 === 0) k++;
      const h = k * (100 / n);
      return { k, n, ans: des(h), isi: isiDes(h, n === 10 ? [k, 100 * k, (10 - k) * 10, h + 10] : [h * 10, Math.floor(h / 10) + (h % 10) * 10, h + 10, h + 1]) };
    },
    desBesar(c) {
      const isi = [];
      while (isi.length < 3) { const x = c.per === 10 ? R(1, 30) * 10 : Math.random() < 0.4 ? R(1, 9) * 10 : R(1, 99); if (!isi.includes(x)) isi.push(x); }
      const mode = Math.random() < 0.4 ? "kecil" : "besar";
      return { isi: isi.map(des), mode, ans: des(Math[mode === "kecil" ? "min" : "max"](...isi)) };
    },
    desHitung(c) {
      const s = c.per, m = s === 10 ? 40 : 300, x = R(2, m) * s, y = R(1, x / s - 1) * s, plus = Math.random() < 0.55;
      const [a, b, h] = plus ? [x, y, x + y] : [x, y, x - y];
      return { a: des(a), b: des(b), mode: plus ? "+" : "−", ans: des(h), isi: isiDes(h, [h + s, h - s, h + 10 * s, h - 10 * s, h + 2 * s]) };
    },
    persenUbah() {
      const n = PP.pick([2, 4, 5, 10, 20, 25, 100]), k = R(1, n - 1), v = (k * 100) / n;
      const isi = [v];
      PP.shuffle([k, n, k * 10, v + 10, 100 - v, v + 5]).concat([10, 50, 75, 35]).forEach(x => { if (isi.length < 4 && x > 0 && x <= 100 && !isi.includes(x)) isi.push(x); });
      return { k, n, ans: v + "%", isi: isi.map(x => x + "%") };
    },
    persenDari(c) {
      const p = PP.pick(c.p);
      let n;
      do n = R(1, c.maks / 10) * 10; while ((p * n) % 100);
      return { a: p, b: n, ans: (p * n) / 100 };
    }
  });
  function isiDes(h, calon) {
    const out = [h];
    PP.shuffle(calon).concat([h + 20, h + 30, h + 50]).forEach(x => { if (out.length < 4 && x > 0 && !out.includes(x)) out.push(x); });
    return out.map(des);
  }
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
  // tulisan di layar dan ucapan untuk pecahan/desimal
  const P2 = v => (String(v).includes("/") ? `<span class="pec"><b>${v.split("/")[0]}</b><b>${v.split("/")[1]}</b></span>` : String(v));
  const U2 = v => {
    v = String(v);
    if (v.includes("/")) { const [a, b] = v.split("/"); return v === "1/2" ? "setengah" : v === "1/4" ? "seperempat" : v === "1/3" ? "sepertiga" : `${a} per ${b}`; }
    if (v.includes(",")) { const [a, b] = v.split(","); return `${a} koma ${b.split("").join(" ")}`; }
    return v.replace("%", " persen");
  };
  // gambar pecahan: k dari n bagian berwarna
  function gambarPec(k, n, bentuk) {
    if (bentuk === "balok") return PP.el("div", "pec-balok", Array.from({ length: n }, (_, i) => `<i class="${i < k ? "on" : ""}"></i>`).join(""));
    let s = "";
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 2 * Math.PI - Math.PI / 2, b = ((i + 1) / n) * 2 * Math.PI - Math.PI / 2;
      s += `<path d="M50 50 L${50 + 46 * Math.cos(a)} ${50 + 46 * Math.sin(a)} A46 46 0 ${n < 2 ? 1 : 0} 1 ${50 + 46 * Math.cos(b)} ${50 + 46 * Math.sin(b)}Z" fill="${i < k ? "#fb923c" : "#ffedd5"}" stroke="#9a3412" stroke-width="2"/>`;
    }
    return PP.el("div", "pec-bulat", `<svg viewBox="0 0 100 100">${s}</svg>`);
  }
  // Gambar bantuan: langsung tampil, atau di balik tombol kalau soalnya "polos"
  let bukaBantuan = null;
  function bantuan(q, gambar) {
    bukaBantuan = null;
    if (!gambar) return null;
    if (!q.polos || q.ulang) return gambar;
    const w = PP.el("div", "bantu"), b = PP.el("button", "bantu-btn", "💡 Lihat gambar");
    bukaBantuan = () => { bukaBantuan = null; w.innerHTML = ""; w.appendChild(gambar); };
    PP.tap(b, () => { PP.sfx.tap(); if (bukaBantuan) bukaBantuan(); });
    w.appendChild(b);
    return w;
  }
  function keliru(el, ucap) {
    if (bukaBantuan) bukaBantuan();
    api.salah(el, ucap);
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
    const pec = String(ans).includes("/"), pjg = pec ? 1 : Math.max(...list.map(v => String(v).length));
    const grid = PP.el("div", "choice-grid nums n" + count + (pec ? " pecs" : "") + (pjg > 2 ? " pjg" + Math.min(4, pjg) : ""));
    list.forEach((v, i) => {
      const b = PP.el("button", "choice num c" + (i % 5), `<span>${P2(v)}</span>`);
      PP.tapNow(b, () => {
        if (!api.hidup() || b.disabled) return;
        if (v === ans) {
          b.classList.add("right");
          grid.querySelectorAll("button").forEach(x => (x.disabled = true));
          onRight(b);
        } else {
          b.disabled = true;
          b.classList.add("dim");
          keliru(b, opts.hint ? opts.hint(U2(v)) : `Bukan ${U2(v)}. Coba lagi!`);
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
          keliru(el, petunjuk(v));
        }
      });
      row.appendChild(el);
    });
    return row;
  }
  const kartu = (...isi) => { const c = PP.el("div", "math-card"); c.append(...isi); return c; };
  // baris rumus dengan kotak tanya; kembalikan [elemen, fungsi isi jawaban]
  function rumus(kiri, kanan = "") {
    const e = PP.el("div", "eq" + ((kiri + kanan).replace(/<[^>]+>/g, "").length > 11 ? " panjang" : ""), `${kiri} <span class="eq-box">?</span> ${kanan}`);
    return [e, v => { const k = e.querySelector(".eq-box"); k.textContent = v; k.classList.add("ok"); }];
  }
  const OP = { "+": "tambah", "−": "kurang", "×": "kali", "÷": "dibagi" };
  // soal hitungan umum: gambar (boleh kosong), rumus, 4 pilihan
  function soalHitung(q, gambar, a, op, b, tanya, hint, nPilih = 4) {
    const [eq, isi] = rumus(`${a} ${op} ${b} =`);
    const g = bantuan(q, gambar);
    if (g) stage.append(g);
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
      const banyak = q.isi.length, kata = banyak > 2 ? "paling" : "lebih", pec = String(q.ans).includes("/"), pjg = pec ? 1 : Math.max(...q.isi.map(v => String(v).length));
      const kt = q.isi.map((v, i) => {
        const el = PP.el("button", "choice num c" + i * 2, `<span>${P2(v)}</span>`);
        if (pec) { const g = gambarPec(...v.split("/").map(Number), "balok"); if (q.polos && !q.ulang) g.classList.add("sembunyi"); el.appendChild(g); }
        return { v, el };
      });
      bukaBantuan = pec ? () => { bukaBantuan = null; stage.querySelectorAll(".sembunyi").forEach(x => x.classList.remove("sembunyi")); } : null;
      stage.append(PP.el("div", "task-title", (q.mode === "kecil" ? "🐜 " : "🐘 ") + (banyak > 2 ? "Paling " : "Lebih ") + q.mode),
        pilihKotak(PP.el("div", `choice-grid nums big n${banyak}` + (pec ? " pecs" : "") + (pjg > 2 ? " pjg" + Math.min(4, pjg) : "")), kt, q.ans, () => api.benar({ say: `${U2(q.ans)} ${kata} ${q.mode}.` }), () => `Cari yang ${kata} ${q.mode}.`));
      PP.prompt(`Mana yang ${kata} ${q.mode.toUpperCase()}?`, `Mana yang ${kata} ${q.mode}?`);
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
      const g = group(q.emo, q.a);                              // tempat kosong = yang harus dicari
      if (q.c > 10) g.className = "objs small"; else if (q.c > 5) g.className = "objs mid";
      for (let i = 0; i < q.ans; i++) g.appendChild(PP.el("span", "obj kosong", q.emo));
      stage.append(bantuan(q, kartu(g, PP.el("small", "hint", `Isi yang kosong supaya jadi ${q.c}`))), eq, tombolAngka(q.ans, 4, () => {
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
        tombolAngka(q.ans, isi.length, () => api.benar({ say: `Angka ${d} itu nilainya ${q.ans}.`, text: `Nilainya ${q.ans}` }), { isi: PP.shuffle(isi), hint: () => `Angka ${d} ada di tempat ${["satuan", "puluhan", "ratusan", "ribuan"][s.length - 1 - q.di]}.` }));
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
  Object.assign(TAMPIL, {
    pecBesar: q => TAMPIL.besar(q),
    desBesar: q => TAMPIL.besar(q),
    pecah(q) {
      stage.append(kartu(gambarPec(q.k, q.n, q.mode), PP.el("small", "hint", "Bagian berwarna / semua bagian")), tombolAngka(q.ans, 4, () => api.benar({ say: `Itu ${U2(q.ans)}.`, text: q.ans }),
        { isi: PP.shuffle(q.isi), hint: () => `Hitung bagian berwarna dulu. Semuanya ada ${q.n} bagian.` }));
      PP.prompt("Yang berwarna berapa bagian?");
    },
    bagianDari(q) {
      const nama = q.per === 2 ? "Setengah" : "Seperempat", g = group(q.emo, q.a, { countable: false });
      g.className = "objs" + (q.a > 10 ? " small" : ""); g.style.gridTemplateColumns = `repeat(${q.ans}, auto)`;
      const [eq, isi] = rumus(`${P2("1/" + q.per)} dari ${q.a} =`);
      stage.append(bantuan(q, kartu(g, PP.el("small", "hint", `${q.per} baris sama banyak`))), eq, tombolAngka(q.ans, 4, () => { isi(q.ans); api.benar({ say: `${nama} dari ${q.a} adalah ${q.ans}.`, text: `${nama} dari ${q.a} = ${q.ans}` }); },
        { hint: v => `Bukan ${v}. Bagi jadi ${q.per} sama banyak, ambil satu bagian.` }));
      PP.prompt(`${nama} dari ${q.a} berapa?`, `Ada ${q.a} ${q.nm}. ${nama}nya berapa?`);
    },
    senilai(q) {
      const e = PP.el("div", "eq", `${P2(q.a + "/" + q.b)} = <span class="pec"><b class="eq-box">?</b><b>${q.c}</b></span>`), k = e.querySelector(".eq-box");
      stage.append(kartu(gambarPec(q.a, q.b, "balok"), gambarPec(0, q.c, "balok")), e, tombolAngka(q.ans, 4, () => { k.textContent = q.ans; k.classList.add("ok"); api.benar({ say: `${U2(q.a + "/" + q.b)} sama dengan ${q.ans} per ${q.c}.`, text: `${q.a}/${q.b} = ${q.ans}/${q.c}` }); },
        { hint: v => `Bukan ${v}. ${q.b} dikali ${q.c / q.b} jadi ${q.c}. Atasnya dikali ${q.c / q.b} juga.` }));
      PP.prompt(`${q.a}/${q.b} sama dengan berapa per ${q.c}?`, `${U2(q.a + "/" + q.b)} sama dengan berapa per ${q.c}?`);
    },
    pecHitung(q) {
      const sama = q.a.split("/")[1] === q.b.split("/")[1];
      soalUmum(q, PP.el("div", "task-title", sama ? "Bawahnya sama, hitung atasnya" : "Samakan bawahnya dulu"), v => `Bukan ${v}. ${sama ? "Yang bawah tetap, hitung yang atas saja." : `Ubah dulu jadi per ${q.b.split("/")[1]}.`}`);
    },
    desimal(q) {
      const [eq, isi] = rumus(`${P2(q.k + "/" + q.n)} =`);
      stage.append(eq, tombolAngka(q.ans, 4, () => { isi(q.ans); api.benar({ say: `${q.k} per ${q.n} sama dengan ${U2(q.ans)}.`, text: `${q.k}/${q.n} = ${q.ans}` }); },
        { isi: PP.shuffle(q.isi), hint: () => q.n === 10 ? "Per sepuluh, satu angka di belakang koma." : "Per seratus, dua angka di belakang koma." }));
      PP.prompt(`${q.k}/${q.n} = berapa?`, `${q.k} per ${q.n}, ditulis dengan koma jadi berapa?`);
    },
    desHitung: q => soalUmum(q, null, v => `Bukan ${v}. Luruskan komanya dulu.`),
    persenUbah(q) {
      const [eq, isi] = rumus(`${P2(q.k + "/" + q.n)} =`);
      stage.append(eq, tombolAngka(q.ans, 4, () => { isi(q.ans); api.benar({ say: `${U2(q.k + "/" + q.n)} sama dengan ${U2(q.ans)}.`, text: `${q.k}/${q.n} = ${q.ans}` }); },
        { isi: PP.shuffle(q.isi), hint: () => "Persen artinya per seratus. Ubah bawahnya jadi seratus." }));
      PP.prompt(`${q.k}/${q.n} = berapa persen?`, `${U2(q.k + "/" + q.n)} sama dengan berapa persen?`);
    },
    persenDari(q) {
      const [eq, isi] = rumus(`${q.a}% dari ${q.b} =`);
      const g = PP.el("div", "persen", `<i style="width:${q.a}%"></i><b>${q.a}%</b>`);
      stage.append(kartu(g, PP.el("small", "hint", `Seluruhnya ${q.b}`)), eq, tombolAngka(q.ans, 4, () => { isi(q.ans); api.benar({ say: `${q.a} persen dari ${q.b} adalah ${q.ans}.`, text: `${q.a}% dari ${q.b} = ${q.ans}` }); },
        { hint: v => `Bukan ${v}. 10 persen dari ${q.b} itu ${U2(des(q.b * 10))}.` }));
      PP.prompt(`${q.a}% dari ${q.b} berapa?`, `${q.a} persen dari ${q.b} berapa?`);
    }
  });
  function soalUmum(q, atas, hint) {
    const [eq, isi] = rumus(`${P2(q.a)} ${q.mode} ${P2(q.b)} =`);
    if (atas) stage.append(atas);
    stage.append(eq, tombolAngka(q.ans, 4, () => { isi2(isi, eq, q.ans); api.benar({ say: `Jawabannya ${U2(q.ans)}.`, text: `${q.a} ${q.mode} ${q.b} = ${q.ans}` }); }, { isi: PP.shuffle(q.isi), hint }));
    PP.prompt(`${q.a} ${q.mode} ${q.b} = ?`, `${U2(q.a)} ${OP[q.mode]} ${U2(q.b)}, jadi berapa?`);
  }
  const isi2 = (isi, eq, v) => { isi(v); eq.querySelector(".eq-box").innerHTML = P2(v); };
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
    setengah(k) {
      const r = PP.el("div", "add-row"); r.append(gambarPec(1, 2, "bulat"), PP.el("div", "eq contoh", P2("1/2")), gambarPec(1, 4, "bulat"), PP.el("div", "eq contoh", P2("1/4")));
      const g = group("🍪", 6, { countable: false }); g.className = "objs"; g.style.gridTemplateColumns = "repeat(3, auto)";
      k.append(r, g, baris("Setengah dari 6 = 3"));
      return "Kue dipotong dua sama besar, satu potongnya namanya setengah. Dipotong empat, satu potongnya seperempat. Setengah dari enam kue, tiga kue.";
    },
    pecahan(k) {
      k.append(gambarPec(3, 4, "bulat"), baris(P2("3/4")), gambarPec(1, 2, "balok"), gambarPec(2, 4, "balok"), baris(`${P2("1/2")} = ${P2("2/4")}`));
      return "Ada empat bagian, tiga berwarna. Itu tiga per empat. Lihat juga, setengah sama besar dengan dua per empat.";
    },
    desimal(k) {
      k.append(gambarPec(3, 10, "balok"), baris(`${P2("3/10")} = 0,3`), baris(`${P2("25/100")} = 0,25`));
      return "Tiga per sepuluh ditulis nol koma tiga. Dua puluh lima per seratus ditulis nol koma dua lima.";
    },
    persen(k) {
      k.append(PP.el("div", "persen", `<i style="width:50%"></i><b>50%</b>`), baris(`${P2("50/100")} = 50%`), baris("50% dari 20 = 10"));
      return "Persen artinya per seratus. Lima puluh persen itu setengahnya. Lima puluh persen dari dua puluh, sepuluh.";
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
    jumlah: ANGKA_MATERI.reduce((s, m) => s + (m.pulau || 0), 0),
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
