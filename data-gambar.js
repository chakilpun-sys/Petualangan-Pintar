// =====================================================================
// DATA GAMBAR HIDUP: semua gambar mewarnai dan dunianya
// ARTS          : tiap gambar digambar di kotak 100 x 100, menghadap KANAN.
//   parts  = bagian yang bisa diwarnai, dari belakang ke depan (d = path SVG)
//   decor  = garis dan detail yang tidak diwarnai
//   box    = [x, y, lebar, tinggi] bagian yang dipakai saat gambar hidup
// GAMBAR_DUNIA  : tiap dunia berisi gambar dari yang mudah ke yang rumit.
//   isi: [id, gerak, ukuran, syarat]
//     gerak  = renang | lantai | kupu | burung | jalan | lompat | mobil | apung | roket
//     ukuran = lebar dibanding lebar layar
//     syarat = gambar lain yang harus selesai diwarnai sekian kali
//   butuh = berapa gambar berbeda yang harus sudah diwarnai supaya dunia terbuka
// Menambah gambar: tambah satu blok ARTS, lalu daftarkan di dunianya.
// =====================================================================
const [GAMBAR_ARTS, GAMBAR_DUNIA] = (() => {
  const circ = (cx, cy, r) => `M${cx - r} ${cy} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0Z`;
  const oval = (cx, cy, rx, ry) => `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0Z`;
  // tepi bergelombang (surai, bulu)
  const gelombang = (cx, cy, r, n, m) => {
    let d = "";
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * 2 * Math.PI, b = ((i - 0.5) / n) * 2 * Math.PI, f = v => Math.round(v * 10) / 10;
      d += i ? ` Q${f(cx + m * Math.cos(b))} ${f(cy + m * Math.sin(b))} ${f(cx + r * Math.cos(a))} ${f(cy + r * Math.sin(a))}` : `M${f(cx + r)} ${cy}`;
    }
    return d + "Z";
  };
  // ----- pena kecil untuk decor -----
  const titik = (g, ...p) => { g.fillStyle = "#1f2937"; p.forEach(([x, y, r = 2]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); };
  const mata = (g, x, y, r = 3.6) => { g.fillStyle = "#fff"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); titik(g, [x + r * 0.25, y, r * 0.5]); };
  const garis = (g, d) => g.stroke(new Path2D(d));
  const poros = (g, r, ...p) => { g.fillStyle = "#e5e7eb"; p.forEach(([x, y]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.stroke(); }); };

  const ARTS = {
  ikan: {
    nama: "Ikan", icon: "🐟", noun: "ikan", box: [2, 8, 90, 84],
    parts: [
      { n: "ekor", d: "M30 50 L5 28 Q11 50 5 72Z" },
      { n: "sirip atas", d: "M42 33 Q52 10 70 34Z" },
      { n: "sirip bawah", d: "M45 68 Q54 88 68 67Z" },
      { n: "badan", d: "M22 50 C22 30 45 24 60 28 C75 32 88 44 88 50 C88 56 75 68 60 72 C45 76 22 70 22 50Z" }
    ],
    decor(g) {
      g.fillStyle = "#fff"; g.beginPath(); g.arc(74, 45, 5, 0, 7); g.fill(); g.stroke();
      g.fillStyle = "#1f2937"; g.beginPath(); g.arc(75.5, 45, 2.4, 0, 7); g.fill();
      g.beginPath(); g.moveTo(62, 38); g.quadraticCurveTo(56, 50, 62, 62); g.stroke();
    }
  },
  kupu: {
    nama: "Kupu-kupu", icon: "🦋", noun: "kupu-kupu", box: [4, 2, 92, 90],
    parts: [
      { n: "sayap kiri bawah", d: "M48 52 C30 55 12 60 18 80 C24 94 42 80 48 58Z" },
      { n: "sayap kanan bawah", d: "M52 52 C70 55 88 60 82 80 C76 94 58 80 52 58Z" },
      { n: "sayap kiri atas", d: "M48 45 C40 10 5 8 8 35 C10 52 30 55 48 48Z" },
      { n: "sayap kanan atas", d: "M52 45 C60 10 95 8 92 35 C90 52 70 55 52 48Z" },
      { n: "badan", d: "M50 36 C56 36 57 52 57 66 C57 80 54 86 50 86 C46 86 43 80 43 66 C43 52 44 36 50 36Z" },
      { n: "kepala", d: circ(50, 27, 8) }
    ],
    decor(g) {
      g.beginPath(); g.moveTo(46, 20); g.quadraticCurveTo(40, 8, 33, 9); g.stroke();
      g.beginPath(); g.moveTo(54, 20); g.quadraticCurveTo(60, 8, 67, 9); g.stroke();
      [[76, 28, 5], [24, 28, 5], [74, 72, 4], [26, 72, 4]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); });
      g.fillStyle = "#1f2937";
      [47, 53].forEach(x => { g.beginPath(); g.arc(x, 26, 1.5, 0, 7); g.fill(); });
    }
  },
  mobil: {
    nama: "Mobil", icon: "🚗", noun: "mobil", box: [3, 20, 95, 62],
    parts: [
      { n: "badan", d: "M6 66 L6 53 Q6 47 14 46 L28 44 L38 27 Q40 25 44 25 L66 25 Q70 25 72 28 L81 44 L91 47 Q96 49 96 55 L96 66Z" },
      { n: "jendela belakang", d: "M33 44 L41 30 L52 30 L52 44Z" },
      { n: "jendela depan", d: "M57 44 L57 30 L67 30 L75 44Z" },
      { n: "roda belakang", d: circ(26, 68, 11) },
      { n: "roda depan", d: circ(76, 68, 11) }
    ],
    decor(g) {
      g.fillStyle = "#e5e7eb";
      [[26, 68], [76, 68]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 4.2, 0, 7); g.fill(); g.stroke(); });
      g.fillStyle = "#fde047"; g.beginPath(); g.arc(93, 54, 3, 0, 7); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(54, 46); g.lineTo(54, 62); g.stroke();
    }
  }
};
ARTS.kurakura = {
  nama: "Kura-kura", icon: "🐢", noun: "kura-kura", box: [2, 20, 96, 64],
  parts: [
    { n: "ekor", d: "M14 56 L2 60 L14 64Z" },
    { n: "kaki belakang", d: "M22 62 Q12 76 24 82 Q36 82 40 66Z" },
    { n: "kaki depan", d: "M58 62 Q66 80 80 78 Q84 66 74 58Z" },
    { n: "kepala", d: "M74 46 Q78 34 90 36 Q99 42 96 53 Q90 61 78 58Z" },
    { n: "cangkang", d: "M12 64 Q12 24 48 24 Q82 24 84 64Z" },
    { n: "corak cangkang", d: "M32 58 L37 42 Q48 36 59 42 L64 58Z" }
  ],
  decor(g) {
    g.fillStyle = "#1f2937"; g.beginPath(); g.arc(88, 45, 2.2, 0, 7); g.fill();
    g.beginPath(); g.moveTo(88, 53); g.quadraticCurveTo(92, 55, 95, 52); g.stroke();
    g.beginPath(); g.moveTo(22, 52); g.lineTo(32, 56); g.moveTo(74, 52); g.lineTo(64, 56); g.moveTo(48, 24); g.lineTo(48, 37); g.stroke();
  }
};
ARTS.burung = {
  nama: "Burung", icon: "🐦", noun: "burung", box: [2, 14, 96, 66],
  parts: [
    { n: "ekor", d: "M22 52 L2 42 Q6 56 2 70 L26 64Z" },
    { n: "badan", d: "M18 56 Q20 34 46 32 Q72 32 78 52 Q74 76 46 78 Q22 76 18 56Z" },
    { n: "kepala", d: circ(72, 32, 13) },
    { n: "paruh", d: "M83 28 L98 34 L84 40Z" },
    { n: "sayap", d: "M30 48 Q44 22 66 34 Q62 58 38 62 Q30 58 30 48Z" }
  ],
  decor(g) {
    g.fillStyle = "#1f2937"; g.beginPath(); g.arc(76, 29, 2.2, 0, 7); g.fill();
    g.beginPath(); g.moveTo(40, 52); g.quadraticCurveTo(46, 50, 52, 44); g.moveTo(42, 58); g.quadraticCurveTo(50, 54, 56, 48); g.stroke();
  }
};
ARTS.bus = {
  nama: "Bus", icon: "🚌", noun: "bus", box: [3, 16, 95, 68],
  parts: [
    { n: "badan", d: "M5 70 L5 26 Q5 20 11 20 L88 20 Q95 20 95 26 L95 70Z" },
    { n: "jendela satu", d: "M11 28 H28 V46 H11Z" },
    { n: "jendela dua", d: "M32 28 H49 V46 H32Z" },
    { n: "jendela tiga", d: "M53 28 H70 V46 H53Z" },
    { n: "jendela empat", d: "M74 28 H90 V46 H74Z" },
    { n: "pintu", d: "M40 50 H58 V70 H40Z" },
    { n: "roda belakang", d: circ(24, 72, 10) },
    { n: "roda depan", d: circ(76, 72, 10) }
  ],
  decor(g) {
    g.fillStyle = "#e5e7eb";
    [[24, 72], [76, 72]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 4, 0, 7); g.fill(); g.stroke(); });
    g.fillStyle = "#fde047"; g.beginPath(); g.arc(92, 60, 2.8, 0, 7); g.fill(); g.stroke();
    g.beginPath(); g.moveTo(49, 50); g.lineTo(49, 70); g.stroke();
  }
};
ARTS.ikan2 = {
  nama: "Ikan Hias", icon: "🐠", noun: "ikan hias", box: [2, 6, 90, 88],
  parts: [
    { n: "ekor", d: "M28 50 Q10 34 4 16 Q14 50 4 84 Q10 66 28 50Z" },
    { n: "sirip atas", d: "M34 34 Q40 10 58 8 Q72 8 74 36Z" },
    { n: "sirip bawah", d: "M40 68 Q48 92 66 90 Q72 80 66 68Z" },
    { n: "badan", d: "M20 50 C20 28 44 20 62 24 C78 28 90 42 90 50 C90 58 78 72 62 76 C44 80 20 72 20 50Z" },
    { n: "garis tengah", d: "M46 26 Q58 50 46 74 L58 74 Q70 50 58 26Z" }
  ],
  decor(g) {
    g.fillStyle = "#fff"; g.beginPath(); g.arc(77, 42, 5, 0, 7); g.fill(); g.stroke();
    g.fillStyle = "#1f2937"; g.beginPath(); g.arc(78.4, 42, 2.4, 0, 7); g.fill();
    g.beginPath(); g.moveTo(86, 54); g.quadraticCurveTo(82, 57, 79, 55); g.stroke();
    [40, 48, 56].forEach(y => { g.beginPath(); g.arc(34, y, 3, 0, 7); g.stroke(); });
  }
};
ARTS.kupu2 = {
  nama: "Kupu-kupu Cantik", icon: "🦋", noun: "kupu-kupu cantik", box: [4, 2, 92, 90],
  parts: ARTS.kupu.parts.map(p => ({ n: p.n, d: p.d })).concat([
    { n: "bercak sayap kiri atas", d: circ(24, 28, 7) },
    { n: "bercak sayap kanan atas", d: circ(76, 28, 7) },
    { n: "bercak sayap kiri bawah", d: circ(28, 72, 6) },
    { n: "bercak sayap kanan bawah", d: circ(72, 72, 6) },
    { n: "bintik kiri", d: circ(37, 41, 3.5) },
    { n: "bintik kanan", d: circ(63, 41, 3.5) }
  ]),
  decor(g) {
    g.beginPath(); g.moveTo(46, 20); g.quadraticCurveTo(40, 8, 33, 9); g.stroke();
    g.beginPath(); g.moveTo(54, 20); g.quadraticCurveTo(60, 8, 67, 9); g.stroke();
    g.fillStyle = "#1f2937";
    [[33, 9], [67, 9], [47, 26], [53, 26]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 1.8, 0, 7); g.fill(); });
  }
};
ARTS.mobil2 = {
  nama: "Mobil Balap", icon: "🏎️", noun: "mobil balap", box: [2, 30, 96, 52],
  parts: [
    { n: "sayap belakang", d: "M2 34 H24 V40 H15 V54 H9 V40 H2Z" },
    { n: "badan", d: "M4 70 L4 57 Q4 51 12 50 L34 47 L48 35 Q50 33 54 33 L70 33 Q74 33 76 36 L86 49 L94 53 Q98 55 98 61 L98 70Z" },
    { n: "garis balap", d: "M6 59 H96 V64 H6Z" },
    { n: "kaca", d: "M43 47 L52 37 L68 37 L78 47Z" },
    { n: "nomor", d: circ(36, 61, 6) },
    { n: "lampu", d: circ(93, 58, 3.5) },
    { n: "roda belakang", d: circ(22, 71, 11) },
    { n: "roda depan", d: circ(78, 71, 11) }
  ],
  decor(g) {
    g.fillStyle = "#e5e7eb";
    [[22, 71], [78, 71]].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, 4.2, 0, 7); g.fill(); g.stroke(); });
  }
};

  // ================= AKUARIUM =================
  ARTS.kepiting = {
    nama: "Kepiting", icon: "🦀", noun: "kepiting", box: [2, 20, 96, 66],
    parts: [
      { n: "kaki kiri", d: "M26 62 L8 65 L4 73 L10 74 L28 69Z M28 68 L13 78 L14 84 L20 82 L36 74Z" },
      { n: "kaki kanan", d: "M74 62 L92 65 L96 73 L90 74 L72 69Z M72 68 L87 78 L86 84 L80 82 L64 74Z" },
      { n: "lengan kiri", d: "M30 52 L18 40 L12 45 L26 61Z" },
      { n: "lengan kanan", d: "M70 52 L82 40 L88 45 L74 61Z" },
      { n: "capit kiri", d: "M16 46 Q1 40 5 25 Q13 21 15 33 Q20 21 28 27 Q31 43 16 46Z" },
      { n: "capit kanan", d: "M84 46 Q99 40 95 25 Q87 21 85 33 Q80 21 72 27 Q69 43 84 46Z" },
      { n: "badan", d: oval(50, 60, 28, 18) },
      { n: "mata", d: circ(41, 34, 6.5) + circ(59, 34, 6.5) }
    ],
    decor(g) {
      garis(g, "M42 41 L43 44 M58 41 L57 44 M42 64 Q50 71 58 64 M33 54 Q36 51 39 53 M61 53 Q64 51 67 54");
      titik(g, [42, 34, 2.6], [60, 34, 2.6]);
    }
  };
  ARTS.kapalselam = {
    nama: "Kapal Selam", icon: "🚢", noun: "kapal selam", box: [1, 12, 97, 74],
    parts: [
      { n: "baling-baling", d: oval(6, 45, 4, 9) + oval(6, 65, 4, 9) },
      { n: "ekor", d: "M24 44 L9 51 V59 L24 67Z" },
      { n: "periskop", d: "M51 32 V14 H67 V22 H59 V32Z" },
      { n: "menara", d: "M42 42 V33 Q42 28 47 28 H63 Q68 28 68 33 V42Z" },
      { n: "sirip bawah", d: "M46 72 L35 84 H57 L64 72Z" },
      { n: "badan", d: oval(56, 56, 40, 20) },
      { n: "garis bawah", d: "M19 64 Q56 71 93 64 L89 68 Q56 76 23 68Z" },
      { n: "jendela belakang", d: circ(38, 53, 6.5) },
      { n: "jendela tengah", d: circ(56, 53, 6.5) },
      { n: "jendela depan", d: circ(74, 53, 6.5) }
    ],
    decor(g) { garis(g, "M35 51 Q37 48 40 48.5 M53 51 Q55 48 58 48.5 M71 51 Q73 48 76 48.5 M48 35 H62"); titik(g, [6, 55, 2.4]); }
  };

  // ================= TAMAN BUNGA =================
  ARTS.siput = {
    nama: "Siput", icon: "🐌", noun: "siput", box: [4, 20, 92, 62],
    parts: [
      { n: "badan", d: "M8 77 Q4 70 14 68 L60 66 Q72 64 73 46 Q74 35 84 35 Q95 37 93 50 Q91 77 74 79 H14 Q9 79 8 77Z" },
      { n: "cangkang", d: circ(41, 47, 24) },
      { n: "lingkaran cangkang", d: circ(41, 47, 15) },
      { n: "tengah cangkang", d: circ(41, 47, 7) },
      { n: "mata kiri", d: circ(77, 26, 4.8) },
      { n: "mata kanan", d: circ(91, 26, 4.8) }
    ],
    decor(g) { garis(g, "M78 31 L81 37 M90 31 L88 37 M84 50 Q88 53 91 49 M20 74 H64"); titik(g, [78, 26], [92, 26]); }
  };
  ARTS.lebah = {
    nama: "Lebah", icon: "🐝", noun: "lebah", box: [2, 8, 93, 74],
    parts: [
      { n: "sengat", d: "M13 53 L2 58 L13 63Z" },
      { n: "sayap belakang", d: "M44 42 Q24 10 42 10 Q56 12 52 42Z" },
      { n: "sayap depan", d: "M54 42 Q50 8 68 11 Q82 18 62 44Z" },
      { n: "badan", d: oval(46, 58, 36, 20) },
      { n: "belang belakang", d: "M24 42.500 Q18 58 24 73.500 L34 76.800 Q28 58 34 39.200Z" },
      { n: "belang depan", d: "M46 38 Q41 58 46 78 L56 77 Q50 58 56 39Z" },
      { n: "kepala", d: circ(78, 54, 15) }
    ],
    decor(g) { garis(g, "M76 39 Q76 28 70 26 M84 40 Q88 30 93 31 M78 60 Q83 65 88 60"); titik(g, [70, 26, 2.2], [93, 31, 2.2]); mata(g, 83, 51, 3.8); }
  };

  // ================= KOTA =================
  ARTS.pemadam = {
    nama: "Mobil Pemadam", icon: "🚒", noun: "mobil pemadam", box: [2, 20, 96, 64],
    parts: [
      { n: "tangga", d: "M7 31 L66 23 L67 30 L8 38Z" },
      { n: "bak", d: "M4 41 H62 V71 H4Z" },
      { n: "kabin", d: "M62 34 H82 Q86 34 88 38 L93 52 Q97 53 97 58 V71 H62Z" },
      { n: "jendela", d: "M67 39 H80 Q83 39 84 42 L88 53 H67Z" },
      { n: "lampu sirene", d: "M68 34 V30 Q68 26 72 26 H77 Q81 26 81 30 V34Z" },
      { n: "garis", d: "M4 58 H62 V63 H4Z" },
      { n: "kotak alat", d: "M9 45 H22 V54 H9Z" },
      { n: "jendela belakang", d: "M27 45 H41 V54 H27Z" },
      { n: "gulungan selang", d: circ(52, 49.5, 5.5) },
      { n: "roda belakang", d: circ(21, 72, 10.5) },
      { n: "roda depan", d: circ(80, 72, 10.5) }
    ],
    decor(g) { garis(g, "M17 30 L18 36.500 M27 28.500 L28 35 M37 27 L38 34 M47 26 L48 32.500 M57 24.500 L58 31 M66 57 H71"); poros(g, 4, [21, 72], [80, 72]); titik(g, [52, 49.5, 1.6]); }
  };
  ARTS.kereta = {
    nama: "Kereta Api", icon: "🚂", noun: "kereta api", box: [1, 16, 98, 67],
    parts: [
      { n: "gerbong", d: "M3 42 H38 V71 H3Z" },
      { n: "atap gerbong", d: "M1 35 H40 V42 H1Z" },
      { n: "jendela gerbong", d: "M8 46 H18 V57 H8Z M23 46 H33 V57 H23Z" },
      { n: "cerobong", d: "M77 47 L74 26 H91 L88 47Z" },
      { n: "ketel", d: "M62 45 H88 Q95 45 95 53 V71 H62Z" },
      { n: "sabuk ketel", d: "M69 45 H75 V71 H69Z" },
      { n: "kabin", d: "M45 30 H64 V71 H45Z" },
      { n: "atap kabin", d: "M42 22 H67 V30 H42Z" },
      { n: "jendela kabin", d: "M49 35 H60 V47 H49Z" },
      { n: "bemper", d: "M90 68 H96 L99 81 H86Z" },
      { n: "roda gerbong", d: circ(12, 73, 8.5) + circ(29, 73, 8.5) },
      { n: "roda depan", d: circ(55, 72.5, 9) + circ(77, 72.5, 9) }
    ],
    decor(g) { garis(g, "M38 66 H45 M55 72.500 H77 M76 30 H89"); poros(g, 3.4, [12, 73], [29, 73], [55, 72.5], [77, 72.5]); }
  };

  // ================= PETERNAKAN =================
  ARTS.bebek = {
    nama: "Bebek", icon: "🦆", noun: "bebek", box: [2, 14, 96, 78],
    parts: [
      { n: "kaki", d: "M34 80 H40 V86 H47 V91 H32Z M54 80 H60 V86 H67 V91 H52Z" },
      { n: "ekor", d: "M16 50 L3 38 Q3 56 13 63Z" },
      { n: "leher", d: "M57 38 Q58 56 54 64 L78 64 Q80 50 80 38Z" },
      { n: "badan", d: "M10 56 Q14 46 32 49 Q46 52 56 50 Q79 50 79 63 Q76 83 44 83 Q14 83 10 56Z" },
      { n: "kepala", d: circ(69, 31, 16) },
      { n: "paruh", d: "M83 26 Q97 27 97 33 Q93 39 82 37Z" },
      { n: "sayap", d: "M22 59 Q38 52 55 60 Q53 76 38 76 Q24 74 22 59Z" }
    ],
    decor(g) { mata(g, 74, 27, 3.4); garis(g, "M83 32 H92 M34 66 Q40 70 47 66"); }
  };
  ARTS.ayam = {
    nama: "Ayam", icon: "🐔", noun: "ayam", box: [2, 2, 96, 92],
    parts: [
      { n: "ekor", d: "M24 48 Q3 42 6 22 Q14 25 18 32 Q15 17 26 14 Q34 27 38 44Z" },
      { n: "kaki", d: "M40 77 H45 V88 H51 V92 H35 V88 H40Z M59 77 H64 V88 H70 V92 H54 V88 H59Z" },
      { n: "badan", d: "M20 48 Q26 40 38 47 Q49 52 56 40 Q60 28 74 30 Q85 37 83 55 Q78 81 50 81 Q22 79 20 48Z" },
      { n: "jengger", d: "M62 19 Q59 8 67 10 Q69 1 75 8 Q83 4 82 14 Q87 18 80 22Z" },
      { n: "pial", d: "M81 34 Q90 40 85 48 Q77 47 78 36Z" },
      { n: "kepala", d: circ(72, 28, 13) },
      { n: "paruh", d: "M83 23 L97 29 L83 34Z" },
      { n: "sayap", d: "M33 55 Q49 49 62 57 Q58 73 45 72 Q34 68 33 55Z" }
    ],
    decor(g) { mata(g, 76, 25, 3.2); garis(g, "M42 60 Q47 64 53 60 M44 66 Q48 69 52 66"); }
  };
  ARTS.domba = {
    nama: "Domba", icon: "🐑", noun: "domba", box: [3, 14, 93, 76],
    parts: [
      { n: "kaki belakang", d: "M22 64 H31 V88 H22Z M36 66 H44 V88 H36Z" },
      { n: "kaki depan", d: "M52 66 H60 V88 H52Z M65 64 H74 V88 H65Z" },
      { n: "ekor", d: circ(11, 48, 7) },
      { n: "bulu", d: gelombang(45, 50, 27, 9, 37) },
      { n: "kepala", d: oval(80, 45, 12, 15) },
      { n: "poni", d: "M69 37 Q65 28 74 28 Q79 19 86 26 Q96 27 91 36 Q81 41 69 37Z" },
      { n: "telinga", d: "M70 41 Q57 37 58 46 Q65 51 72 46Z" }
    ],
    decor(g) { titik(g, [80, 44, 2], [88, 44, 2], [87, 52, 1.6]); garis(g, "M82 55 Q86 58 89 54 M30 44 Q36 38 40 45 M44 58 Q50 52 54 59 M28 60 Q34 56 36 62 M48 38 Q54 34 58 41"); }
  };
  ARTS.kelinci = {
    nama: "Kelinci", icon: "🐇", noun: "kelinci", box: [5, 2, 84, 90],
    parts: [
      { n: "ekor", d: circ(13, 70, 8) },
      { n: "telinga belakang", d: "M57 36 Q42 8 51 4 Q62 6 66 34Z" },
      { n: "telinga depan", d: "M67 34 Q65 4 75 4 Q85 10 78 36Z" },
      { n: "dalam telinga", d: "M71 31 Q69.500 10 75 9.500 Q80 14 75 31Z" },
      { n: "badan", d: "M15 74 Q16 48 42 46 Q63 46 67 66 Q69 84 62 89 H28 Q15 87 15 74Z" },
      { n: "kaki depan", d: "M55 89 Q54 76 63 75 Q74 81 76 89Z" },
      { n: "paha", d: "M21 76 Q23 60 39 61 Q54 65 50 82 Q52 89 58 90 H30 Q21 88 21 76Z" },
      { n: "kepala", d: oval(70, 46, 17, 15) }
    ],
    decor(g) { mata(g, 74, 42, 3.4); g.fillStyle = "#fb7185"; g.beginPath(); g.arc(86, 46, 2.4, 0, 7); g.fill(); g.stroke(); garis(g, "M85 49 Q82 54 77 52 M66 49 L58 47 M66 52 L58 53"); }
  };
  ARTS.sapi = {
    nama: "Sapi", icon: "🐄", noun: "sapi", box: [1, 9, 98, 82],
    parts: [
      { n: "ekor", d: "M13 42 Q0 50 4 67 L10 66 Q8 55 16 49Z" },
      { n: "kaki belakang", d: "M14 64 H23 V89 H14Z M28 66 H36 V89 H28Z" },
      { n: "kaki depan", d: "M51 66 H59 V89 H51Z M64 64 H73 V89 H64Z" },
      { n: "ambing", d: "M37 69 H51 Q52 79 44 79 Q36 79 37 69Z" },
      { n: "badan", d: "M10 46 Q10 36 20 36 H64 Q75 38 75 50 V62 Q75 72 63 72 H20 Q10 72 10 62Z" },
      { n: "bercak belakang", d: "M20 36 H37 Q40 51 27 52 Q15 50 20 36Z" },
      { n: "bercak depan", d: "M43 54 Q54 45 61 55 Q62 68 49 68 Q39 64 43 54Z" },
      { n: "tanduk", d: "M71 24 Q64 14 71 10 Q74 17 80 21Z M87 21 Q92 17 95 10 Q102 14 95 25Z" },
      { n: "telinga", d: "M71 27 Q58 23 59 32 Q65 38 73 33Z" },
      { n: "kepala", d: "M70 26 Q72 19 83 19 Q95 19 96 28 L95 45 Q83 52 71 45Z" },
      { n: "moncong", d: oval(84, 46, 14, 8.5) }
    ],
    decor(g) { titik(g, [79, 31, 2.2], [90, 31, 2.2], [80, 45, 1.6], [88, 45, 1.6]); garis(g, "M79 49.500 Q84 52.500 89 49.500 M14 84 H23 M28 84 H36 M51 84 H59 M64 84 H73"); }
  };

  // ================= SAFARI =================
  ARTS.ular = {
    nama: "Ular", icon: "🐍", noun: "ular", box: [3, 10, 96, 76],
    parts: [
      { n: "ekor", d: "M16 78 Q0 68 7 50 Q13 62 26 66Z" },
      { n: "lingkaran bawah", d: oval(42, 73, 34, 12) },
      { n: "lingkaran tengah", d: oval(43, 60, 26, 10.5) },
      { n: "lingkaran atas", d: oval(45, 48, 18, 9.5) },
      { n: "leher", d: "M46 50 Q46 26 64 18 L76 32 Q62 36 61 50Z" },
      { n: "kepala", d: oval(74, 24, 16, 11.5) }
    ],
    decor(g) { mata(g, 79, 20, 3.4); g.strokeStyle = "#ef4444"; garis(g, "M89 26 L95 26 L98 23 M95 26 L98 29"); g.strokeStyle = "#1f2937"; garis(g, "M76 30 Q82 32 87 28 M22 73 H28 M38 76 H46 M56 73 H62 M36 61 H44"); }
  };
  ARTS.gajah = {
    nama: "Gajah", icon: "🐘", noun: "gajah", box: [2, 14, 95, 76],
    parts: [
      { n: "ekor", d: "M11 44 Q1 52 4 67 L9 66 Q8 57 15 52Z" },
      { n: "kaki belakang", d: "M13 62 H28 V88 H13Z" },
      { n: "kaki depan", d: "M46 62 H61 V88 H46Z" },
      { n: "badan", d: "M8 50 Q10 25 38 25 Q64 25 66 50 V67 Q40 77 12 70 Q8 64 8 50Z" },
      { n: "kain punggung", d: "M21 28.500 Q33 24 45 25.500 L44 52 H22Z" },
      { n: "belalai", d: "M78 38 Q97 43 95 66 Q93 81 81 79 L79 71 Q86 70 85 61 Q83 54 73 55Z" },
      { n: "gading", d: "M75 52 Q82 63 90 56 Q86 52 82 47Z" },
      { n: "kepala", d: circ(69, 37, 19) },
      { n: "telinga", d: "M59 21 Q40 18 41 39 Q45 58 60 53 Q69 45 67 30 Q65 23 59 21Z" }
    ],
    decor(g) { mata(g, 78, 33, 3.2); garis(g, "M48 32 Q46 42 54 48 M17 88 V84 M22 88 V84 M50 88 V84 M55 88 V84 M89 52 L94 51 M90 60 L95 60 M22 45 H44"); }
  };
  ARTS.singa = {
    nama: "Singa", icon: "🦁", noun: "singa", box: [1, 8, 97, 82],
    parts: [
      { n: "ekor", d: "M15 58 Q0 50 5 33 L11 34 Q8 46 20 50Z" },
      { n: "ujung ekor", d: circ(8, 29, 6.5) },
      { n: "kaki belakang", d: "M16 62 H28 V88 H16Z" },
      { n: "kaki depan", d: "M47 62 H59 V88 H47Z" },
      { n: "badan", d: "M12 53 Q14 42 30 42 H58 Q67 48 65 64 Q60 75 36 75 Q12 75 12 53Z" },
      { n: "surai", d: gelombang(69, 37, 23, 11, 32) },
      { n: "telinga", d: circ(57, 24, 5.5) + circ(81, 24, 5.5) },
      { n: "wajah", d: circ(69, 38, 17) },
      { n: "moncong", d: oval(69, 45, 8.5, 6.5) }
    ],
    decor(g) { titik(g, [63, 35, 2.2], [75, 35, 2.2]); g.fillStyle = "#1f2937"; g.beginPath(); g.moveTo(66, 41); g.lineTo(72, 41); g.lineTo(69, 44); g.fill(); garis(g, "M69 44 V47 M69 47 Q66 50 64 47 M69 47 Q72 50 74 47 M57 43 L51 41 M57 47 L51 48 M81 43 L87 41 M81 47 L87 48 M20 88 V85 M24 88 V85 M51 88 V85 M55 88 V85"); }
  };
  ARTS.jerapah = {
    nama: "Jerapah", icon: "🦒", noun: "jerapah", box: [7, 1, 87, 96],
    parts: [
      { n: "ekor", d: "M17 56 Q8 64 10 76 L15 75 Q14 66 21 61Z" },
      { n: "kaki belakang", d: "M18 66 H27 V95 H18Z" },
      { n: "kaki depan", d: "M46 66 H55 V95 H46Z" },
      { n: "badan", d: "M14 59 Q16 50 30 50 H54 Q63 54 61 66 Q56 75 36 75 Q14 75 14 59Z" },
      { n: "leher", d: "M44 56 L61 18 L75 23 L61 64Z" },
      { n: "tanduk", d: "M62 11 L60 2 H66 L67 9Z M71 9 L71 2 H77 L75 11Z" },
      { n: "telinga", d: "M62 14 Q50 9 51 17 Q55 22 63 20Z" },
      { n: "kepala", d: "M60 13 Q66 6 74 9 L90 19 Q95 27 86 29 L70 28 Q58 24 60 13Z" },
      { n: "bercak badan", d: "M20 55 L31 54 L33 62 L26 66 L19 62Z M37 56 L46 57 L46 66 L38 70 L34 64Z" },
      { n: "bercak leher bawah", d: "M54 43 L62 46 L59 55 L51 52Z" },
      { n: "bercak leher atas", d: "M61 28 L69 31 L66 40 L58 37Z" }
    ],
    decor(g) { mata(g, 74, 16, 3); titik(g, [88, 23, 1.3]); garis(g, "M80 26 Q85 27 90 24 M18 91 H27 M46 91 H55"); }
  };
  ARTS.zebra = {
    nama: "Zebra", icon: "🦓", noun: "zebra", box: [1, 3, 97, 90],
    parts: [
      { n: "ekor", d: "M14 45 Q1 52 4 69 L10 67 Q9 57 18 52Z" },
      { n: "kaki belakang", d: "M14 62 H23 V91 H14Z" },
      { n: "kaki depan", d: "M52 62 H61 V91 H52Z" },
      { n: "surai", d: "M42 44 L57 14 L66 9 L72 20 L52 48Z" },
      { n: "badan", d: "M10 51 Q12 40 28 40 H56 Q67 44 66 58 Q62 71 40 71 Q10 71 10 51Z" },
      { n: "leher", d: "M47 46 L63 18 L80 29 L66 62Z" },
      { n: "telinga", d: "M63 17 L61 4 Q71 6 72 16Z" },
      { n: "kepala", d: "M61 20 Q66 11 76 15 L94 32 Q98 41 88 42 L72 37 Q59 33 61 20Z" },
      { n: "moncong", d: "M86 24.500 L94 32 Q98 41 88 42 L80 39.500Z" },
      { n: "belang belakang", d: "M20 41 L27 40 L26 70 L18 68Z" },
      { n: "belang tengah", d: "M32 40 H39 L38 71 H30Z" },
      { n: "belang depan", d: "M44 40 H50 L51 70 L43 71Z" },
      { n: "belang leher", d: "M56 31 L60 24 L75 38 L72 46Z" }
    ],
    decor(g) { mata(g, 75, 22, 3); titik(g, [91, 34, 1.4]); garis(g, "M83 38 Q88 39 92 37 M14 86 H23 M52 86 H61"); }
  };

  // ================= LUAR ANGKASA =================
  ARTS.planet = {
    nama: "Planet", icon: "🪐", noun: "planet", box: [1, 9, 98, 74],
    parts: [
      { n: "bulan kecil", d: circ(86, 18, 8) },
      { n: "bola planet", d: circ(50, 50, 28) },
      { n: "garis atas", d: "M26 36 Q50 43 74 36 L77 43 Q50 51 23 43Z" },
      { n: "garis bawah", d: "M27 66 Q50 73 73 66 L67 72 Q50 79 33 72Z" },
      { n: "cincin", d: "M23 47 Q0 56 3 63 Q14 73 46 69 Q86 64 97 48 Q99 38 77 42 Q90 44 84 50 Q70 60 44 61 Q18 61 16 57 Q16 54 23 52Z" }
    ],
    decor(g) { titik(g, [42, 30, 2.2], [56, 30, 2.2]); garis(g, "M44 34 Q49 38 54 34"); g.beginPath(); g.arc(88, 16, 2, 0, 7); g.stroke(); }
  };
  ARTS.roket = {
    nama: "Roket", icon: "🚀", noun: "roket", box: [16, 2, 68, 97],
    parts: [
      { n: "api", d: "M38 80 Q35 93 43 90 Q46 99 50 99 Q54 99 57 90 Q65 93 62 80Z" },
      { n: "sirip kiri", d: "M35 52 Q17 62 19 86 L38 76Z" },
      { n: "sirip kanan", d: "M65 52 Q83 62 81 86 L62 76Z" },
      { n: "mesin", d: "M38 76 H62 L60 83 H40Z" },
      { n: "badan", d: "M50 3 Q71 22 68 57 L64 78 H36 L32 57 Q29 22 50 3Z" },
      { n: "ujung roket", d: "M50 3 Q61 13 65.500 28 H34.500 Q39 13 50 3Z" },
      { n: "bingkai jendela", d: circ(50, 43, 12) },
      { n: "jendela", d: circ(50, 43, 8) },
      { n: "garis badan", d: "M32.500 61 H67.500 L66 68 H34Z" }
    ],
    decor(g) { garis(g, "M46 40 Q48 37 51 37.500 M46 86 L48 92 M54 86 L52 92"); }
  };
  ARTS.ufo = {
    nama: "Piring Terbang", icon: "🛸", noun: "piring terbang", box: [2, 4, 96, 88],
    parts: [
      { n: "cahaya", d: "M37 62 L24 91 H76 L63 62Z" },
      { n: "kubah", d: "M29 48 Q28 14 50 14 Q72 14 71 48Z" },
      { n: "badan alien", d: "M38 50 Q40 40 50 40 Q60 40 62 50Z" },
      { n: "kepala alien", d: oval(50, 31, 10, 10.5) },
      { n: "bawah piring", d: "M26 58 Q50 72 74 58 Q68 71 50 71 Q32 71 26 58Z" },
      { n: "piring", d: oval(50, 52, 47, 12) },
      { n: "lampu kiri", d: circ(16, 52, 4.8) + circ(33, 56, 4.8) },
      { n: "lampu tengah", d: circ(50, 57, 4.8) },
      { n: "lampu kanan", d: circ(67, 56, 4.8) + circ(84, 52, 4.8) }
    ],
    decor(g) { titik(g, [46, 30, 2.8], [54, 30, 2.8], [50, 6, 2.4]); garis(g, "M50 14 V7 M47 36 Q50 38.500 53 36"); }
  };
  ARTS.astronot = {
    nama: "Astronot", icon: "👩‍🚀", noun: "astronot", box: [12, 3, 78, 94],
    parts: [
      { n: "tabung udara", d: "M25 41 H75 V70 H25Z" },
      { n: "kaki kiri", d: "M33 68 H48 V88 H33Z" },
      { n: "kaki kanan", d: "M52 68 H67 V88 H52Z" },
      { n: "sepatu", d: "M29 86 H48 V95 H27 Q26 89 29 86Z M71 86 H52 V95 H73 Q74 89 71 86Z" },
      { n: "lengan kiri", d: "M34 44 Q15 48 15 64 Q18 72 27 69 Q29 59 38 57Z" },
      { n: "lengan kanan", d: "M66 44 Q80 42 80 29 Q84 21 89 28 Q92 50 65 58Z" },
      { n: "baju", d: "M32 43 H68 Q73 57 68 75 H32 Q27 57 32 43Z" },
      { n: "helm", d: circ(50, 25, 21) },
      { n: "kaca helm", d: oval(50, 26, 15, 12) },
      { n: "panel", d: "M39 52 H61 V66 H39Z" },
      { n: "tombol", d: circ(45, 59, 3.6) + circ(55, 59, 3.6) }
    ],
    decor(g) { titik(g, [45, 25, 2], [55, 25, 2]); garis(g, "M46 30 Q50 33 54 30 M39 20 Q42 16 46 16 M33 82 H48 M52 82 H67"); }
  };
  ARTS.robot = {
    nama: "Robot", icon: "🤖", noun: "robot", box: [8, 1, 84, 97],
    parts: [
      { n: "antena", d: circ(50, 6.5, 5) },
      { n: "telinga", d: "M27 21 H20 V33 H27Z M73 21 H80 V33 H73Z" },
      { n: "leher", d: "M44 39 H56 V46 H44Z" },
      { n: "kepala", d: "M31 14 H69 Q74 14 74 19 V35 Q74 40 69 40 H31 Q26 40 26 35 V19 Q26 14 31 14Z" },
      { n: "mata", d: circ(40, 24, 5.5) + circ(60, 24, 5.5) },
      { n: "mulut", d: "M37 32.500 H63 V37 H37Z" },
      { n: "lengan kiri", d: "M27 48 H17 Q12 48 12 53 V71 H20 V57 H27Z" },
      { n: "lengan kanan", d: "M73 48 H83 Q88 48 88 53 V71 H80 V57 H73Z" },
      { n: "tangan", d: circ(16, 75, 6) + circ(84, 75, 6) },
      { n: "kaki kiri", d: "M31 74 H44 V96 H26 V90 H31Z" },
      { n: "kaki kanan", d: "M69 74 H56 V96 H74 V90 H69Z" },
      { n: "badan", d: "M26 45 H74 V77 H26Z" },
      { n: "layar dada", d: "M33 50 H67 V71 H33Z" },
      { n: "hati", d: "M50 68 Q38 60 40 55 Q45 50 50 56 Q55 50 60 55 Q62 60 50 68Z" }
    ],
    decor(g) { titik(g, [40, 24, 2.2], [60, 24, 2.2]); garis(g, "M50 11 V14 M43.500 32.500 V37 M50 32.500 V37 M56.500 32.500 V37 M31 85 H44 M56 85 H69"); }
  };

  const DUNIA = [
    { id: "laut", nama: "Akuarium", icon: "🐠", umpan: ["🟤"], ajak: "Ketuk air untuk memberi makan!", isi: [
      ["ikan", "renang", 0.36], ["kurakura", "renang", 0.36, { ikan: 2 }], ["ikan2", "renang", 0.36, { kurakura: 1, ikan: 2 }],
      ["kepiting", "lantai", 0.32, { kurakura: 2, ikan2: 1 }], ["kapalselam", "renang", 0.46, { ikan2: 2, kepiting: 2 }] ] },
    { id: "taman", nama: "Taman Bunga", icon: "🦋", umpan: ["🌸", "🌺", "🌼"], ajak: "Ketuk untuk menanam bunga!", isi: [
      ["kupu", "kupu", 0.28], ["burung", "burung", 0.3, { kupu: 2 }], ["siput", "lantai", 0.3, { burung: 1, kupu: 2 }],
      ["lebah", "kupu", 0.25, { burung: 2, siput: 1 }], ["kupu2", "kupu", 0.33, { siput: 2, lebah: 2 }] ] },
    { id: "kota", nama: "Kota", icon: "🚗", ajak: "Ketuk jalan untuk membunyikan klakson!", isi: [
      ["mobil", "mobil", 0.3], ["bus", "mobil", 0.38, { mobil: 2 }], ["mobil2", "mobil", 0.34, { bus: 1, mobil: 2 }],
      ["pemadam", "mobil", 0.4, { bus: 2, mobil2: 1 }], ["kereta", "mobil", 0.5, { mobil2: 2, pemadam: 2 }] ] },
    { id: "ternak", nama: "Peternakan", icon: "🐔", butuh: 4, umpan: ["🌽", "🥕", "🌾"], ajak: "Ketuk rumput untuk memberi makan!", isi: [
      ["bebek", "jalan", 0.24], ["ayam", "jalan", 0.23, { bebek: 2 }], ["domba", "jalan", 0.32, { ayam: 1, bebek: 2 }],
      ["kelinci", "lompat", 0.23, { ayam: 2, domba: 1 }], ["sapi", "jalan", 0.4, { domba: 2, kelinci: 2 }] ] },
    { id: "safari", nama: "Safari", icon: "🦁", butuh: 8, umpan: ["🍉", "🍌", "🥬"], ajak: "Ketuk rumput untuk memberi makan!", isi: [
      ["ular", "jalan", 0.28], ["gajah", "jalan", 0.42, { ular: 2 }], ["singa", "jalan", 0.34, { gajah: 1, ular: 2 }],
      ["jerapah", "jalan", 0.36, { gajah: 2, singa: 1 }], ["zebra", "jalan", 0.36, { singa: 2, jerapah: 2 }] ] },
    { id: "angkasa", nama: "Luar Angkasa", icon: "🚀", butuh: 12, umpan: ["⭐", "🌟"], ajak: "Ketuk langit untuk menaruh bintang!", isi: [
      ["planet", "apung", 0.36], ["roket", "roket", 0.2, { planet: 2 }], ["ufo", "apung", 0.32, { roket: 1, planet: 2 }],
      ["astronot", "apung", 0.25, { roket: 2, ufo: 1 }], ["robot", "apung", 0.24, { ufo: 2, astronot: 2 }] ] }
  ];
  DUNIA.forEach(d => d.isi.forEach(([id, gerak, ukuran, syarat], i) => Object.assign(ARTS[id], { dunia: d.id, tingkat: i + 1, gerak, ukuran, syarat: syarat || {} })));
  return [ARTS, DUNIA];
})();
