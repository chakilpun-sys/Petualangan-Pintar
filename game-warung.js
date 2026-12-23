// =====================================================================
// GAME 8: WARUNG PANDA (dunia pasar, lihat pulau.js)
// Tiap soal = satu pembeli. Pembeli datang, menyebut pesanannya, Karin mengambil barangnya dari rak ke keranjang, lalu ✅ untuk memberikan.
// Barang di keranjang bisa diketuk untuk dikembalikan, jadi kesalahan selalu bisa dibetulkan sendiri.
// Tangga materi, barang, harga, dan toko ada di data-warung.js.
// Jenis soal: pesan (lihat/dengar/ingat/baca), ubah (tambah, kurangi, tidak jadi), masak (susun lapisan),
//             uang (ambil uang), total (jumlah harga), kembali (uang kembalian). Uang dihitung dalam ribuan.
// =====================================================================
(function () {
  const R = PP.rand, LPP = PP.LEVEL_PER_PULAU, SOAL = 6, S = PP.state, MATERI = WARUNG_MATERI;
  const besar = t => t.charAt(0).toUpperCase() + t.slice(1), BRG = WARUNG_BARANG;
  const LACI = [1, 2, 5, 10, 20, 50, 100], rp = n => (n ? n + ".000" : "0");
  const contoh = (pool, n) => (n > 0 ? PP.sample(pool, n) : []);            // PP.sample dengan n = 0 tetap memberi satu
  let stage, api, putaran = 0;

  // ---------------- TANGGA MATERI ---------------- (t = 0 awal materi, 1 akhir materi)
  function materiDi(p) {
    let awal = 1;
    for (let i = 0; i < MATERI.length; i++) { const m = MATERI[i], n = m.toko && m.toko.length; if (!n || p < awal + n) return { m, i, n, ke: p - awal }; awal += n; }
  }
  const sulit = (p, l) => { const { n, ke } = materiDi(p), k = ke * LPP + l - 1; return n ? k / (n * LPP - 1) : k / (k + 40); };
  function buat(p, l, n) {
    const { m, i } = materiDi(p), id = warungToko(p), toko = WARUNG_TOKO[id], out = [], ada = new Set();
    // satu pembeli per level membawa pesanan dari materi sebelumnya, supaya tidak lupa (dapur hanya mengulang masakan)
    const lama = MATERI.slice(Math.max(0, i - 4), i).filter(x => x.id !== "masak"), ulang = !toko.dapur && lama.length ? R(1, n - 1) : -1;
    const antre = contoh(WARUNG_PEMBELI.filter(h => !(h[2] || "").split(" ").includes(id)), n);
    for (let k = 0; k < n; k++) {
      let q;
      for (let coba = 0; coba < 60; coba++) {
        const [j, c] = PP.weighted(k === ulang ? PP.pick(lama).campur(0.4 + Math.random() * 0.5) : m.campur(sulit(p, l), toko.dapur)), x = BUAT[j](c, toko);
        if (!x) continue;
        q = Object.assign(x, { j, id, h: antre[k] });
        if (!ada.has(q.k)) break;
      }
      ada.add(q.k);
      out.push(q);
    }
    return out;
  }

  // ---------------- PEMBUAT PESANAN ----------------
  const jumlah = a => a.reduce((t, x) => t + x, 0);
  const pilihBarang = (toko, n, kecuali = []) => {                      // barang pertama dipilih yang lama tidak dipesan
    const pool = toko.isi.filter(b => !kecuali.includes(b.nama)), a = PP.fresh("warung", pool, b => b.nama, 30);
    return [a].concat(contoh(pool.filter(b => b !== a), n - 1)).map(b => b.nama);
  };
  const isiRak = (toko, wajib, n) => {
    const muat = [12, 9, 8, 6, 4].find(x => x <= Math.min(n, toko.isi.length));
    return PP.shuffle(wajib.concat(contoh(toko.isi.map(b => b.nama).filter(x => !wajib.includes(x)), muat - wajib.length)));
  };
  const lembar = n => { let k = 0; for (const u of LACI.slice().reverse()) { k += Math.floor(n / u); n %= u; } return k; };      // uang paling sedikit untuk n ribu
  const BUAT = {
    pesan(c, toko) {
      const minta = pilihBarang(toko, c.macam).map(b => ({ b, n: R(c.min || 1, c.maks) }));
      while (jumlah(minta.map(x => x.n)) > 10) PP.pick(minta.filter(x => x.n > 1)).n--;
      return { k: minta.map(x => x.b + x.n).sort().join(), mode: c.mode, minta, rak: isiRak(toko, minta.map(x => x.b), Math.max(c.rak, c.macam + 2)), kalimat: !!c.kalimat };
    },
    ubah(c, toko) {
      const awal = pilihBarang(toko, c.macam).map(b => ({ b, n: R(1, 3) })), akhir = awal.map(x => ({ b: x.b, n: x.n })), ubahan = [], sudah = new Set();
      for (let k = 0; k < c.kali; k++) {
        const bisa = akhir.filter(x => !sudah.has(x.b)), x = PP.pick(bisa), u = Math.random();
        if (!x || u < 0.25) { const b = pilihBarang(toko, 1, akhir.map(y => y.b).concat(awal.map(y => y.b)))[0], d = R(1, Math.min(2, c.maks)); akhir.push({ b, n: d }); ubahan.push({ b, d }); sudah.add(b); continue; }
        sudah.add(x.b);
        if (u < 0.4 && akhir.length > 1) { ubahan.push({ b: x.b, batal: true, d: -x.n }); akhir.splice(akhir.indexOf(x), 1); }
        else if (u < 0.7 && x.n > 1) { const d = R(1, Math.min(c.maks, x.n - 1)); x.n -= d; ubahan.push({ b: x.b, d: -d }); }
        else { const d = R(1, c.maks); x.n += d; ubahan.push({ b: x.b, d }); }
      }
      if (jumlah(akhir.map(x => x.n)) > 10) return null;
      const semua = [...new Set(awal.concat(akhir).map(x => x.b))];
      return { k: JSON.stringify([awal, ubahan]), awal, ubahan, minta: akhir, gambar: !!c.gambar, rak: isiRak(toko, semua, Math.max(6, semua.length + 1)) };
    },
    masak(c) {
      const isi = WARUNG_DAPUR[c.dapur].isi, lapis = [];
      if (c.dapur === "sate" && c.lapis > 3 && Math.random() < 0.5) { const [a, b] = contoh(isi, 2); while (lapis.length < c.lapis) lapis.push(lapis.length % 2 ? b : a); }      // berselang-seling
      else while (lapis.length < c.lapis) lapis.push(PP.pick(isi.filter(x => (lapis.length < isi.length ? !lapis.includes(x) : x !== lapis[lapis.length - 1]))));
      const wajib = [...new Set(lapis)];
      return { k: lapis.join(), dapur: c.dapur, lapis, mode: c.mode, rak: PP.shuffle(wajib.concat(contoh(isi.filter(x => !wajib.includes(x)), Math.max(0, Math.min(isi.length, Math.max(4, Math.min(6, c.lapis + 2))) - wajib.length)))) };
    },
    uang(c) {
      const nilai = c.satu ? PP.pick(LACI.filter(x => x <= c.maks)) : R(3, c.maks);
      if (!c.satu && (LACI.includes(nilai) || lembar(nilai) > 4)) return null;
      return { k: "u" + nilai, nilai, laci: LACI.slice(0, 4), tampilJumlah: !c.satu };
    },
    total(c, toko) {
      let isi = null;
      for (let coba = 0; coba < 40 && !isi; coba++) {
        const a = contoh(toko.isi, c.banyak && Math.random() < 0.6 ? c.macam - 1 : c.macam).map(b => b.nama);
        if (a.length < c.macam) a.push(PP.pick(a));
        if (jumlah(a.map(b => BRG[b].harga)) <= c.maks) isi = a;
      }
      if (!isi) isi = toko.isi.slice().sort((a, b) => a.harga - b.harga).slice(0, 2).map(b => b.nama);
      const n = jumlah(isi.map(b => BRG[b].harga)), dekat = (n > 15 ? [1, -1, 2, -2, 5, -5, 10, -10] : [1, -1, 2, -2, 3, -3]).map(d => n + d).filter(x => x > 0);
      return { k: "t" + isi.slice().sort().join(), isi, n, pilihan: PP.shuffle([n].concat(contoh(dekat, 3))) };
    },
    kembali(c, toko) {
      const bayar = PP.pick(c.bayar), murah = toko.isi.filter(b => b.harga < bayar), n = c.dua && Math.random() < 0.6 ? 2 : 1;
      const isi = contoh(murah, n).map(b => b.nama), harga = jumlah(isi.map(b => BRG[b].harga)), k = bayar - harga;
      if (isi.length < n || k < 1 || harga < bayar * 0.3 || lembar(k) > 4) return null;
      return { k: "k" + isi.join() + bayar, isi, harga, bayar, nilai: k, laci: LACI.slice(0, Math.max(4, LACI.findIndex(x => x >= bayar))), tampilJumlah: bayar <= 10 };
    }
  };

  // ---------------- GAMBAR ----------------
  const WARNA = ["#ef4444", "#3b82f6", "#22c55e", "#f59e0b", "#a855f7", "#ec4899", "#14b8a6"];
  // badan pembeli di balik meja (kepalanya emoji); warna baju tetap untuk tiap hewan
  function badan(h) {
    const i = WARUNG_PEMBELI.findIndex(x => x[1] === h[1]), a = WARNA[i % 7], b = WARNA[(i + 3) % 7], corak = i % 3;
    return `<svg viewBox="0 0 120 84" aria-hidden="true"><path d="M12 84 Q8 24 44 17 Q60 27 76 17 Q112 24 108 84Z" fill="${a}"/>${corak === 0 ? `<path d="M11 50 H109 M12 66 H108" stroke="#fff" stroke-width="7" opacity=".7"/>` : corak === 1 ? `<g fill="#fff" opacity=".8"><circle cx="38" cy="42" r="5"/><circle cx="60" cy="54" r="5"/><circle cx="82" cy="42" r="5"/><circle cx="38" cy="68" r="5"/><circle cx="82" cy="68" r="5"/></g>` : `<path d="M38 18 V84 M82 18 V84" stroke="${b}" stroke-width="9"/><path d="M34 46 H86 V84 H34Z" fill="${b}"/>`}<path d="M44 17 Q60 34 76 17 L70 14 Q60 24 50 14Z" fill="#fff"/></svg>`;
  }
  const UANG = { 1: ["#c9d08b", "#8b9445"], 2: ["#c4ccd6", "#7b8794"], 5: ["#e7a977", "#b45f2a"], 10: ["#c9a7f0", "#7c3aed"], 20: ["#93d8a8", "#15803d"], 50: ["#9cc3f7", "#1d4ed8"], 100: ["#f7a3a9", "#be123c"] };
  const uang = n => `<span class="wp-uang" style="--u1:${UANG[n][0]};--u2:${UANG[n][1]}"><b>${rp(n)}</b><i>🐼</i></span>`;
  // lapisan makanan. y = tepi atas lapisan; tiap lapisan punya tebal sendiri. Kotak gambar burger selebar 140, es krim 100.
  const LAPIS = {
    burger: {
      daging: [17, y => `<rect x="13" y="${y}" width="114" height="17" rx="8" fill="#7c2d12"/><path d="M22 ${y + 5} H108" stroke="#a8512b" stroke-width="4" stroke-linecap="round"/><g fill="#571c08"><circle cx="38" cy="${y + 11}" r="2"/><circle cx="66" cy="${y + 12}" r="2"/><circle cx="96" cy="${y + 11}" r="2"/></g>`],
      keju: [9, y => `<path d="M9 ${y} H131 L118 ${y + 8} L104 ${y + 8} L92 ${y + 19} L80 ${y + 8} H52 L42 ${y + 16} L32 ${y + 8} H20Z" fill="#facc15"/><path d="M14 ${y + 2} H126" stroke="#fde68a" stroke-width="3"/>`],
      tomat: [11, y => [12, 50, 88].map(x => `<rect x="${x}" y="${y}" width="40" height="11" rx="5.500" fill="#dc2626"/><path d="M${x + 7} ${y + 4} H${x + 32}" stroke="#fca5a5" stroke-width="3" stroke-linecap="round"/>`).join("")],
      selada: [11, y => `<path d="M6 ${y + 3} Q14 ${y - 3} 24 ${y + 1} T44 ${y + 1} T64 ${y + 1} T84 ${y + 1} T104 ${y + 1} T134 ${y + 3} Q132 ${y + 14} 120 ${y + 10} Q110 ${y + 18} 98 ${y + 10} Q86 ${y + 18} 74 ${y + 10} Q62 ${y + 18} 50 ${y + 10} Q38 ${y + 18} 26 ${y + 10} Q10 ${y + 15} 6 ${y + 3}Z" fill="#4ade80"/><path d="M16 ${y + 5} Q30 ${y + 1} 44 ${y + 5} T74 ${y + 5} T104 ${y + 5} T124 ${y + 5}" stroke="#16a34a" stroke-width="2" fill="none"/>`],
      telur: [12, y => `<path d="M8 ${y + 7} Q12 ${y} 34 ${y + 2} H108 Q130 ${y} 132 ${y + 8} Q128 ${y + 14} 108 ${y + 12} Q90 ${y + 18} 72 ${y + 12} Q40 ${y + 17} 26 ${y + 12} Q10 ${y + 13} 8 ${y + 7}Z" fill="#fff" stroke="#e5e7eb" stroke-width="1.500"/><path d="M50 ${y + 3} Q54 ${y - 7} 70 ${y - 7} Q86 ${y - 7} 90 ${y + 3}Z" fill="#fbbf24"/>`],
      timun: [10, y => [10, 41, 72, 103].map(x => `<rect x="${x}" y="${y}" width="28" height="10" rx="5" fill="#bbf7d0" stroke="#15803d" stroke-width="2.500"/>`).join("")]
    },
    eskrim: Object.fromEntries([["stroberi", "#f9a8d4", "#db2777"], ["cokelat", "#8a5433", "#4a2511"], ["vanila", "#fff3c4", "#eab308"], ["melon", "#a7e8a0", "#16a34a"], ["jeruk", "#fdba74", "#ea580c"], ["anggur", "#c4b5fd", "#7c3aed"]].map(([n, a, b]) => [n, [31, y =>
      `<path d="M16 ${y + 34} Q14 ${y} 50 ${y} Q86 ${y} 84 ${y + 34} Q80 ${y + 44} 72 ${y + 36} Q64 ${y + 46} 56 ${y + 36} Q46 ${y + 47} 38 ${y + 36} Q28 ${y + 45} 24 ${y + 37} Q18 ${y + 41} 16 ${y + 34}Z" fill="${a}"/><path d="M27 ${y + 20} Q30 ${y + 8} 42 ${y + 6}" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".6"/><g fill="${b}"><circle cx="58" cy="${y + 13}" r="2.500"/><circle cx="70" cy="${y + 22}" r="2.500"/><circle cx="46" cy="${y + 24}" r="2.500"/></g>`]])),
    sate: Object.fromEntries([["stroberi", "🍓"], ["anggur", "🍇"], ["nanas", "🍍"], ["melon", "🍈"], ["jeruk", "🍊"], ["pisang", "🍌"], ["kiwi", "🥝"]].map(([n, e]) => [n, [30, y => `<text x="50" y="${y + 27}" font-size="31" text-anchor="middle">${e}</text>`]]))
  };
  // tumpukan dari bawah ke atas. jadi = sudah lengkap (roti atas, ceri). Tinggi selalu disediakan untuk n lapis supaya tidak bergeser.
  function tumpuk(dapur, lapis, n, jadi, baru, tengah) {
    const L = LAPIS[dapur], tebal = Math.max(...Object.values(L).map(x => x[0])), W = dapur === "burger" ? 140 : 100;
    const kaki = { burger: 26, eskrim: 88, sate: 34 }[dapur], kepala = { burger: 42, eskrim: 26, sate: 20 }[dapur], H = kaki + kepala + n * tebal;
    let y = H - kaki, o = "";
    if (dapur === "burger") o += `<path d="M10 ${y + 2} H130 Q132 ${H - 2} 112 ${H - 2} H28 Q8 ${H - 2} 10 ${y + 2}Z" fill="#e8a552"/><path d="M12 ${y + 4} H128" stroke="#fde2b0" stroke-width="5"/>`;
    if (dapur === "eskrim") o += `<path d="M22 ${y + 4} H78 L50 ${H - 2}Z" fill="#e0a458"/><path d="M30 ${y + 6} L58 ${H - 24} M46 ${y + 6} L66 ${H - 40} M62 ${y + 6} L72 ${y + 26} M70 ${y + 6} L42 ${H - 24} M54 ${y + 6} L34 ${H - 40} M38 ${y + 6} L28 ${y + 26}" stroke="#b9762f" stroke-width="3"/>`;
    if (dapur === "sate") o += `<path d="M50 ${H - 2} V${kepala - 16}" stroke="#c98b4a" stroke-width="5" stroke-linecap="round"/>`;
    lapis.forEach((x, i) => { y -= L[x][0]; o += `<g${baru && i === lapis.length - 1 ? ` class="jatuh"` : ""}>${L[x][1](y)}</g>`; });
    if (jadi && dapur === "burger") o += `<g class="${baru ? "jatuh" : ""}"><path d="M8 ${y} Q8 ${y - 38} 70 ${y - 38} Q132 ${y - 38} 132 ${y}Z" fill="#e8a552"/><path d="M22 ${y - 14} Q30 ${y - 30} 58 ${y - 32}" stroke="#f7cf93" stroke-width="6" fill="none" stroke-linecap="round"/><g fill="#fff7e0"><ellipse cx="66" cy="${y - 27}" rx="4" ry="2.500"/><ellipse cx="88" cy="${y - 22}" rx="4" ry="2.500"/><ellipse cx="106" cy="${y - 13}" rx="4" ry="2.500"/><ellipse cx="52" cy="${y - 15}" rx="4" ry="2.500"/><ellipse cx="78" cy="${y - 11}" rx="4" ry="2.500"/></g></g>`;
    if (jadi && dapur === "eskrim") o += `<g class="${baru ? "jatuh" : ""}"><path d="M52 ${y - 8} Q58 ${y - 20} 68 ${y - 21}" stroke="#15803d" stroke-width="3" fill="none"/><circle cx="50" cy="${y - 2}" r="10" fill="#dc2626"/><circle cx="46" cy="${y - 5}" r="3" fill="#fecaca"/></g>`;
    const s = dapur === "burger" ? 1.45 : 1;                                  // burger digambar pipih, lalu ditinggikan supaya kelihatan montok
    return `<svg viewBox="0 0 ${W} ${H * s}" preserveAspectRatio="xMid${tengah ? "YMid" : "YMax"} meet" aria-hidden="true"><g transform="scale(1 ${s})">${o}</g></svg>`;
  }
  const bahan = (dapur, x) => { const [t, f] = LAPIS[dapur][x]; return dapur === "burger" ? `<svg viewBox="4 0 132 46"><g transform="scale(1 1.45)">${f(16 - t / 2)}</g></svg>` : dapur === "eskrim" ? `<svg viewBox="10 0 80 50">${f(2)}</svg>` : `<svg viewBox="30 0 40 36">${f(1)}</svg>`; };

  // ---------------- LAYAR WARUNG ----------------
  const sebutN = x => `${x.n} ${x.b}`, dan = a => (a.length < 2 ? a.join("") : a.slice(0, -1).join(", ") + " dan " + a[a.length - 1]);
  const gbr = (x, n) => (n <= 3 ? `<span>${BRG[x].icon.repeat(n)}</span>` : `<span><b>${n}</b>${BRG[x].icon}</span>`);
  // Pembeli, balon pesanan, dan meja. Mengembalikan pegangan ke bagian-bagiannya.
  function warung(q) {
    const t = PP.dunia.pasar.TEMA.find(x => x.id === q.id), k = WARUNG_TOKO[q.id], ini = ++putaran;
    const e = PP.el("div", "wp-toko");
    e.style.cssText = `--d:${t.dinding};--t1:${t.tenda[0]};--t2:${t.tenda[1]};--a:${t.atap}`;
    e.innerHTML = `<div class="wp-tenda"></div><div class="wp-papan">${k.icon} ${k.nama}</div><button class="wp-orang" aria-label="${q.h[1]}"><span class="wp-badan">${badan(q.h)}</span><em>${q.h[0]}</em></button><button class="wp-balon"></button><div class="wp-meja"></div>`;
    stage.append(e);
    const w = {
      el: e, orang: e.querySelector(".wp-orang"), balon: e.querySelector(".wp-balon"), meja: e.querySelector(".wp-meja"), bicara: true, pesan: "",
      hidup: () => ini === putaran && e.isConnected,
      isiBalon(html, kelas = "") { w.balon.className = "wp-balon " + kelas; w.balon.innerHTML = html; },
      // ucapkan pesanan. Selama pembeli bicara, mengambil barang hanya berbunyi ting supaya pesanannya tidak terpotong.
      ucap(teks, salam, pesan) {
        w.pesan = pesan;
        const j = PP.prompt(teks, `${salam ? `Halo, aku ${q.h[1]}! ` : ""}${pesan}`);
        w.orang.classList.add("bicara");
        return Promise.race([Promise.resolve(j), PP.wait(14000)]).then(() => { w.bicara = false; if (w.hidup()) w.orang.classList.remove("bicara"); });
      },
      // pesanan beres: barang terbang ke pembeli, pembeli senang, lalu pergi
      selesai(o) {
        stage.querySelectorAll("button").forEach(b => { b.disabled = true; });
        e.classList.add("beres");
        w.isiBalon(`<span class="wp-hati">😋💛</span>`, "hati");
        w.orang.classList.remove("bicara"); w.orang.classList.add("senang");
        w.meja.querySelectorAll(".wp-brg, .wp-piring").forEach((b, i) => { b.style.transitionDelay = i * 0.04 + "s"; b.classList.add("diterima"); });
        const koin = PP.el("div", "wp-koin", "🪙"); e.append(koin);
        setTimeout(() => PP.sfx.ting(7), 420);
        setTimeout(() => { if (w.hidup()) w.orang.classList.add("pergi"); }, 2100);
        api.benar(o);
      }
    };
    [w.orang, w.balon].forEach(b => PP.tap(b, () => { if (!w.pesan || !w.hidup()) return; PP.sfx.tap(); PP.speak(w.pesan); }));
    return w;
  }
  const TERIMA = ["Terima kasih, Panda!", "Asyik, ini yang aku mau!", "Pas sekali! Terima kasih!"];
  // barang melayang dari rak ke keranjang
  function terbang(dari, ke, html) {
    const a = dari.getBoundingClientRect(), b = ke.getBoundingClientRect(), s = stage.getBoundingClientRect(), f = PP.el("div", "wp-terbang", html);
    f.style.left = a.left - s.left + a.width / 2 + "px"; f.style.top = a.top - s.top + a.height / 2 + "px";
    f.style.setProperty("--x", b.left + b.width / 2 - a.left - a.width / 2 + "px"); f.style.setProperty("--y", b.top + b.height / 2 - a.top - a.height / 2 + "px");
    stage.append(f);
    setTimeout(() => f.remove(), 380);
  }
  // Keranjang + tombol ✅. isi = daftar nilai yang diambil; html(nilai) = gambarnya.
  function keranjang(w, html, o) {
    const isi = [], kotak = PP.el("div", "wp-keranjang" + (o.kelas ? " " + o.kelas : "")), beri = PP.el("button", "wp-beri", "✅");
    beri.setAttribute("aria-label", "Berikan");
    w.meja.append(kotak, beri);
    const ukuran = () => { kotak.dataset.n = isi.length > 8 ? "3" : isi.length > 4 ? "2" : "1"; beri.classList.toggle("siap", isi.length > 0); if (o.berubah) o.berubah(isi); };
    const k = {
      isi, kotak, beri,
      tambah(v, dari) {
        if (isi.length >= 12) { PP.sfx.wrong(); PP.speak("Keranjangnya penuh!"); return false; }
        const b = PP.el("button", "wp-brg", html(v));
        isi.push(v); kotak.append(b);
        PP.tapNow(b, () => { if (!api.hidup() || b.disabled) return; isi.splice([...kotak.querySelectorAll(".wp-brg")].indexOf(b), 1); b.remove(); PP.sfx.flip(); ukuran(); });
        if (dari) { b.classList.add("masuk"); terbang(dari, b, html(v)); }
        ukuran();
        return true;
      }
    };
    PP.tap(beri, () => {
      if (!api.hidup()) return;
      if (!isi.length) { PP.sfx.tap(); PP.speak(o.kosong || "Ambil barangnya dulu yuk!"); return; }
      o.beri(isi);
    });
    ukuran();
    return k;
  }
  // Cocokkan isi keranjang dengan pesanan -> null kalau pas, atau kalimat pembeli
  function periksa(isi, minta) {
    const n = {};
    isi.forEach(b => { n[b] = (n[b] || 0) + 1; });
    const asing = Object.keys(n).find(b => !minta.some(x => x.b === b));
    if (asing) return [`${besar(asing)} tidak dipesan.`, true];
    const lebih = minta.find(x => (n[x.b] || 0) > x.n);
    if (lebih) return [`${besar(lebih.b)} kebanyakan. ${sebutN(lebih)}.`, true];
    const kurang = minta.find(x => (n[x.b] || 0) < x.n);
    return kurang ? [`${besar(kurang.b)} masih kurang. ${sebutN(kurang)}.`, false] : null;
  }

  // soal yang diselesaikan dengan mengambil barang dari rak
  function layani(q, w, buka) {
    let salah = 0;
    const banyak = q.minta.some(x => x.n > 1), rak = PP.el("div", "wp-rak n" + q.rak.length);
    const k = keranjang(w, b => `<span>${BRG[b].icon}</span>`, {
      beri(isi) {
        const x = periksa(isi, q.minta);
        if (!x) return w.selesai({ say: PP.pick(TERIMA), text: "Pesanannya pas!" });
        salah++;
        if (salah > 1) buka();                                        // salah dua kali: gambar pesanannya diperlihatkan
        api.salah(k.beri, x[0] + (x[1] && salah === 1 ? " Ketuk barang di keranjang untuk mengembalikan." : ""));
      }
    });
    q.rak.forEach(b => {
      const x = BRG[b], t = PP.el("button", "wp-dagang", `<span>${x.icon}</span>`);
      t.setAttribute("aria-label", x.nama);
      PP.tapNow(t, () => {
        if (!api.hidup() || t.disabled || !k.tambah(b, t)) return;
        const n = k.isi.filter(y => y === b).length;
        PP.sfx.ting(n - 1);
        t.classList.remove("ambil"); void t.offsetWidth; t.classList.add("ambil");
        if (!w.bicara && q.mode !== "baca") PP.speak(banyak ? String(n) : besar(b));        // pesanan tertulis: bunyinya tidak dibocorkan
      });
      rak.append(t);
    });
    stage.append(rak);
    return k;
  }

  // soal yang diselesaikan dengan mengambil uang dari laci
  function bayarkan(q, w, bantu) {
    const laci = PP.el("div", "wp-rak uang n" + q.laci.length), total = PP.el("div", "wp-jumlah");
    let salah = 0;
    const k = keranjang(w, uang, {
      kelas: "uang", kosong: "Ambil uangnya dulu yuk!",
      berubah(isi) { total.textContent = isi.length ? "Rp" + rp(jumlah(isi)) : ""; },
      beri(isi) {
        const n = jumlah(isi);
        if (n === q.nilai) return w.selesai(q.j === "kembali" ? { say: `Kembaliannya ${n} ribu. Pas sekali!`, text: `Kembali Rp${rp(n)}!` } : { say: PP.pick(TERIMA), text: `Rp${rp(n)}, pas!` });
        salah++;
        if (q.tampilJumlah || salah > 0) k.kotak.classList.add("terlihat");
        if (bantu) bantu();
        api.salah(k.beri, n < q.nilai ? `Baru ${n} ribu. Masih kurang.` : `Itu ${n} ribu. Kebanyakan.`);
      }
    });
    k.kotak.append(total);
    if (q.tampilJumlah) k.kotak.classList.add("terlihat");
    q.laci.forEach(n => {
      const t = PP.el("button", "wp-dagang", uang(n));
      t.setAttribute("aria-label", n + " ribu");
      PP.tapNow(t, () => {
        if (!api.hidup() || t.disabled || !k.tambah(n, t)) return;
        PP.sfx.ting(k.isi.length - 1);
        if (!w.bicara) PP.speak(`${n} ribu.`);
      });
      laci.append(t);
    });
    stage.append(laci);
  }

  const TAMPIL = {
    pesan(q) {
      const w = warung(q), nm = q.h[1], daftar = q.minta.map(sebutN), gambar = q.minta.map(x => gbr(x.b, x.n)).join("");
      const satu = q.minta.length === 1 && q.minta[0].n === 1, ucapan = satu ? `Aku mau ${q.minta[0].b}.` : `Aku mau belanja. ${daftar.join(". ")}.`;
      const buka = () => w.isiBalon(gambar, "n" + q.minta.length), diam = !S.soundOn;
      layani(q, w, buka);
      if (q.mode === "baca") {
        const tulis = q.minta.map(x => (x.n > 1 ? `<b>${x.n}</b> ` : "") + x.b);
        w.isiBalon(q.kalimat ? `<p>Aku mau ${dan(tulis)}.</p>` : tulis.map(x => `<p>${x}</p>`).join(""), "nota" + (q.kalimat && q.minta.length > 2 ? " panjang" : ""));
        w.ucap(`Baca pesanan ${nm}!`, true, "Baca pesananku!");
      } else if (q.mode === "lihat" || (q.mode === "dengar" && diam)) { buka(); w.ucap(`${nm} mau ${satu ? q.minta[0].b : dan(daftar)}!`, true, ucapan); }
      else if (q.mode === "dengar") { w.isiBalon("👂", "dengar"); w.ucap(`Dengarkan pesanan ${nm}!`, true, ucapan); }
      else {                                                         // ingat: gambarnya ditutup setelah pembeli selesai bicara
        buka();
        Promise.all([w.ucap(`Ingat pesanan ${nm}!`, true, ucapan), PP.wait((diam ? 1500 : 700) * q.minta.length + 1200)]).then(() => PP.wait(600)).then(() => {
          if (w.hidup() && !w.el.classList.contains("beres")) { w.isiBalon("🤔", "dengar"); PP.sfx.flip(); }
        });
      }
    },
    ubah(q) {
      const w = warung(q), ucapan = q.ubahan.map(u => (u.batal ? `${besar(u.b)} tidak jadi.` : `${u.d > 0 ? "Tambah" : "Kurangi"} ${Math.abs(u.d)} ${u.b}.`));
      const buka = () => w.isiBalon(q.ubahan.map(u => `<span class="${u.d > 0 ? "plus" : "min"}">${u.batal ? "❌" : `<b>${u.d > 0 ? "+" : "−"}${Math.abs(u.d)}</b>`}${BRG[u.b].icon}</span>`).join(""), "n" + q.ubahan.length);
      const k = layani(q, w, buka);
      q.awal.forEach(x => { for (let i = 0; i < x.n; i++) k.tambah(x.b); });
      if (q.gambar || !S.soundOn) buka(); else w.isiBalon("👂", "dengar");
      w.ucap(q.gambar ? ucapan.join(" ") : `${q.h[1]} mau ubah pesanan!`, true, `Aku mau ubah pesanan. ${ucapan.join(" ")}`);
    },
    masak(q) {
      const w = warung(q), nama = WARUNG_DAPUR[q.dapur].nama, n = q.lapis.length, piring = PP.el("div", "wp-piring"), rak = PP.el("div", "wp-rak dapur n" + q.rak.length), sudah = [];
      w.el.classList.add("dapur", q.dapur);
      const gambarPiring = (jadi, baru) => { piring.innerHTML = tumpuk(q.dapur, sudah, n, jadi, baru); }, buka = () => w.isiBalon(tumpuk(q.dapur, q.lapis, n, true, false, true), "resep");
      gambarPiring();
      w.meja.append(piring);
      let salah = 0;
      q.rak.forEach(x => {
        const b = PP.el("button", "wp-dagang", `${bahan(q.dapur, x)}<small>${x}</small>`);
        PP.tapNow(b, () => {
          if (!api.hidup() || b.disabled || sudah.length >= n) return;
          const mau = q.lapis[sudah.length];
          if (x !== mau) { if (++salah > 1) buka(); return api.salah(b, `Bukan itu. Sekarang ${mau}.`); }
          sudah.push(x); PP.sfx.ting(sudah.length - 1); gambarPiring(false, true);
          if (sudah.length < n) { if (!w.bicara) PP.speak(besar(x)); return; }
          setTimeout(() => { if (!w.hidup()) return; gambarPiring(true, true); PP.sfx.pop(); setTimeout(() => { if (w.hidup()) w.selesai({ say: PP.pick(TERIMA), text: `${besar(nama)}nya jadi!` }); }, 650); }, 380);
        });
        rak.append(b);
      });
      stage.append(rak);
      buka();
      const u = w.ucap(q.mode === "ingat" ? `Ingat ${nama} pesanan ${q.h[1]}!` : `Buat ${nama} seperti di gambar!`, true, `Aku mau ${nama}. ${q.lapis.map(besar).join(". ")}.`);
      if (q.mode === "ingat") Promise.all([u, PP.wait((S.soundOn ? 700 : 1500) * n + 1200)]).then(() => PP.wait(600)).then(() => { if (w.hidup() && salah < 2 && !w.el.classList.contains("beres")) { w.isiBalon("🤔", "dengar"); PP.sfx.flip(); } });
    },
    uang(q) {
      const w = warung(q);
      w.isiBalon(`<p>${q.nilai} ribu</p>`, "nota");
      bayarkan(q, w);
      w.ucap(`Ambilkan uang ${q.nilai} ribu!`, true, `Tolong ambilkan uang ${q.nilai} ribu.`);
    },
    total(q) {
      const w = warung(q), kotak = PP.el("div", "wp-keranjang label"), pil = PP.el("div", "wp-pilih");
      kotak.innerHTML = q.isi.map(b => `<span class="wp-brg"><span>${BRG[b].icon}</span><small>${rp(BRG[b].harga)}</small></span>`).join("");
      w.meja.append(kotak);
      w.isiBalon("🧾 <b>?</b>", "tanya");
      q.pilihan.forEach((n, i) => {
        const b = PP.el("button", "choice num c" + i, `<span>${rp(n)}</span>`);
        PP.tap(b, () => {
          if (!api.hidup() || b.disabled) return;
          if (n !== q.n) {
            b.disabled = true; b.classList.add("dim");
            w.isiBalon(`<b>${q.isi.map(x => BRG[x].harga).join(" + ")}</b>`, "tanya");
            return api.salah(b, `Hitung lagi yuk! ${q.isi.map((x, k) => (k ? "Ditambah " : "") + BRG[x].harga).join(". ")}.`);
          }
          b.classList.add("right");
          w.selesai({ say: `Semuanya ${n} ribu.`, text: `Rp${rp(n)}!` });
        });
        pil.append(b);
      });
      stage.append(pil);
      w.ucap("Berapa semuanya?", true, `${q.isi.map(b => `${besar(b)} ${BRG[b].harga} ribu.`).join(" ")} Berapa semuanya?`);
    },
    kembali(q) {
      const w = warung(q);
      const isi = bantu => `<span class="wp-struk"><small>harga</small><i>${q.isi.map(b => BRG[b].icon).join("")}</i><b>${rp(q.harga)}</b></span><span class="wp-struk"><small>uangku</small>${uang(q.bayar)}</span>${bantu}`;
      // batang bantuan: tiap kotak seribu, yang gelap sudah dipakai membayar, yang terang harus dikembalikan
      const batang = q.bayar <= 20 ? `<span class="wp-batang">${Array.from({ length: q.bayar }, (_, i) => `<i class="${i < q.harga ? "pakai" : ""}"></i>`).join("")}</span>` : `<b>${q.bayar} − ${q.harga}</b>`;
      w.isiBalon(isi(""), "kasir");
      bayarkan(q, w, () => w.isiBalon(isi(batang), "kasir"));
      w.ucap("Berapa kembaliannya?", true, `Harganya ${q.harga} ribu. Uangku ${q.bayar} ribu. Berapa kembaliannya?`);
    }
  };

  // ---------------- CONTOH MATERI BARU ----------------
  const KENALAN = {
    satu: ["Ada pembeli datang! Dengarkan maunya apa. Ambil barangnya, lalu ketuk centang hijau.", "🐰 💬 🍎", "🍎 → 🧺 → ✅"],
    jumlah: ["Sekarang pembeli mau lebih dari satu. Hitung sampai pas! Kalau kebanyakan, ketuk barang di keranjang untuk mengembalikan.", "🐻 💬 <b>3</b> 🍩", "🍩 🍩 🍩 ✅"],
    dua: ["Pembeli mau dua macam barang. Ambil dua-duanya, baru diberikan!", "🦊 💬 ✏️ 📘", "✏️ 📘 ✅"],
    ubah: ["Pembeli bisa berubah pikiran! Ada yang minta tambah, ada yang minta kurangi.", "🍎 🍎 <b>+1</b> → 🍎 🍎 🍎", "🍊 🍊 <b>−1</b> → 🍊"],
    ingat: ["Gambar pesanannya sebentar saja, lalu ditutup. Ingat baik-baik! Kalau lupa, ketuk pembelinya.", "🐸 💬 🎈 ⚽ 🧸", "🐸 💬 🤔"],
    masak: ["Sekarang kita memasak! Susun dari bawah ke atas, urutannya harus sama dengan gambar.", `<span class="wp-contoh">${tumpuk("burger", ["daging", "keju", "selada"], 3, true)}</span>`, "daging → keju → selada"],
    baca: ["Kali ini pesanannya ditulis. Baca sendiri, lalu ambilkan!", "📝 <b>3 donat</b>", "🍩 🍩 🍩 ✅"],
    uang: ["Ini uang. Lihat angkanya! Seribu, dua ribu, lima ribu, sepuluh ribu.", `<span class="wp-contoh uang">${[1, 2, 5, 10].map(uang).join("")}</span>`],
    total: ["Setiap barang punya harga. Jumlahkan semuanya! Dua ribu ditambah tiga ribu, jadi lima ribu.", "🍪 2.000 + 🍮 3.000", "= <b>5.000</b>"],
    kembali: ["Kalau uang pembeli lebih, kembalikan sisanya. Harganya tujuh ribu, uangnya sepuluh ribu. Kembaliannya tiga ribu.", "10.000 − 7.000", "= <b>3.000</b>"],
    campur: ["Pasarnya ramai sekali! Sekarang semua pesanan dicampur. Kamu penjual yang hebat!", "🧠 📝 🧾 🪙"]
  };
  const tampil = (q, el, a) => { stage = el; api = a; TAMPIL[q.j](q); };
  const P = PP.pulau({
    id: "warung", dunia: "pasar", soal: SOAL,
    jumlah: WARUNG_URUT.length,
    info(p) { const { m, ke } = materiDi(p); return { nama: m.nama, icon: m.icon, baru: ke === 0 }; },
    buat, tampil, berhenti() { putaran++; },
    kenalan(p, el) { const [kata, ...x] = KENALAN[materiDi(p).m.id]; el.append(...x.map(t => PP.el("div", "kt-contoh", t))); return kata; }
  });
  PP.warungUji = { buat, tampil, periksa, materiDi, tumpuk, LAPIS, uang, KENALAN, lembar };

  PP.daftar({
    id: "warung", name: "Warung Panda", desc: "Jual beli & uang", icon: "🛒", c1: "#fdba74", c2: "#ea580c",
    music: "belajar", pulau: P, start: P.start, stop: P.stop
  });
})();
