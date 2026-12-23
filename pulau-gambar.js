// =====================================================================
// GAMBAR DUNIA PULAU (dipakai pulau.js). Semua digambar dengan SVG, tanpa file gambar.
// PP.dunia.<nama> = satu dunia lengkap untuk satu game:
//   laut (Hitung Ceria), kebun (Susun Kata), buku (Tulis), awan (Tangkap Benda), angkasa (Kartu Ajaib), arena (Balapan), pasar (Warung Panda)
//   tema(p)   -> warna tempat ke-p            tempat(p) -> gambar tempat itu di peta
//   dalam(p, w, h, titik) -> pemandangan di dalamnya, titik = posisi level
//   teman(p)  -> [emoji, nama, makanan]       sebut     -> "Pulau", "Kandang", "Planet", ...
//   kata      -> semua kalimat yang mengikuti ceritanya
// =====================================================================
PP.dunia = (() => {
  // laut = warna air di peta, langit = latar bermain (dibuat muda supaya tulisan terbaca)
  const TEMA = [
    { id: "laut",   naik: "⛵", hias: ["🐠", "🐚", "🌊"],  laut: "#38bdf8", tanah: "#86efac", tua: "#4ade80", pasir: "#fde68a", jalan: "#fef3c7", dekor: ["palem", "bunga", "batu"] },
    { id: "hutan",  naik: "🛴", hias: ["🌳", "🍄", "🌲"],  laut: "#2dd4bf", tanah: "#4ade80", tua: "#16a34a", pasir: "#d9f99d", jalan: "#fde68a", dekor: ["cemara", "pohon", "jamur"] },
    { id: "pantai", naik: "🚲", hias: ["🌴", "🦀", "⛱️"], laut: "#22d3ee", tanah: "#fde68a", tua: "#fbbf24", pasir: "#fef3c7", jalan: "#ffffff", dekor: ["palem", "payung", "batu"] },
    { id: "gunung", naik: "🚙", hias: ["🌋", "🔥", "⛰️"], laut: "#60a5fa", tanah: "#c08457", tua: "#92400e", pasir: "#d6b08c", jalan: "#fed7aa", dekor: ["batu", "api", "batu"] },
    { id: "salju",  naik: "🛷", hias: ["⛄", "❄️", "🌲"],  laut: "#7cc4f5", tanah: "#f1f8ff", tua: "#c7e2f7", pasir: "#dbeafe", jalan: "#bae6fd", dekor: ["cemaraSalju", "batuSalju", "cemaraSalju"] },
    { id: "gurun",  naik: "🐪", hias: ["🌵", "☀️", "🌵"],  laut: "#38bdf8", tanah: "#fcd34d", tua: "#f59e0b", pasir: "#fde68a", jalan: "#fff7ed", dekor: ["kaktus", "batu", "kaktus"] },
    { id: "langit", naik: "🚁", hias: ["☁️", "🌈", "☁️"],  laut: "#93c5fd", tanah: "#f9a8d4", tua: "#ec4899", pasir: "#fbcfe8", jalan: "#ffffff", dekor: ["permen", "awan", "permen"] },
    { id: "malam",  naik: "🚀", hias: ["🌙", "⭐", "🪐"],  laut: "#6366f1", tanah: "#a78bfa", tua: "#6d28d9", pasir: "#c4b5fd", jalan: "#e0e7ff", dekor: ["kristal", "bintang", "kristal"] }
  ];

  // ---------------- benda kecil: titik (x, y) = kaki benda, s = skala ----------------
  const di = (x, y, s, isi) => `<g transform="translate(${x} ${y}) scale(${s})">${isi}</g>`;
  const daun = (a, c) => `<path d="M0 -40 Q14 -54 30 -42 Q16 -42 0 -36Z" fill="${c}" transform="rotate(${a} 0 -39)"/>`;
  const segitiga = (c1, c2) => `<rect x="-3" y="-10" width="6" height="10" fill="#92400e"/><path d="M0 -58 L15 -34 H-15Z M0 -46 L19 -20 H-19Z M0 -34 L23 -6 H-23Z" fill="${c1}"/><path d="M0 -58 L15 -34 H0Z M0 -46 L19 -20 H0Z M0 -34 L23 -6 H0Z" fill="${c2}" opacity=".45"/>`;
  const BENDA = {
    palem: `<path d="M-4 0 Q-2 -22 -1 -40 L3 -40 Q3 -20 5 0Z" fill="#b45309"/>${[-20, 25, 130, 175, 215, 80].map((a, i) => daun(a, i % 2 ? "#16a34a" : "#22c55e")).join("")}<circle cx="-3" cy="-37" r="3" fill="#78350f"/><circle cx="4" cy="-36" r="3" fill="#78350f"/>`,
    pohon: `<rect x="-4" y="-18" width="8" height="18" fill="#92400e"/><circle cx="-11" cy="-26" r="13" fill="#16a34a"/><circle cx="11" cy="-26" r="13" fill="#15803d"/><circle cx="0" cy="-38" r="15" fill="#22c55e"/><circle cx="-6" cy="-32" r="2.6" fill="#ef4444"/><circle cx="8" cy="-36" r="2.6" fill="#ef4444"/>`,
    cemara: segitiga("#16a34a", "#065f46"),
    cemaraSalju: segitiga("#38a3a5", "#1f6f78") + `<path d="M0 -58 L8 -45 Q0 -40 -8 -45Z M-10 -34 L15 -34 L10 -28 Q0 -34 -14 -28Z M-14 -20 H19 L12 -13 Q0 -20 -18 -13Z" fill="#fff"/>`,
    kaktus: `<path d="M0 0 V-40 M0 -14 H-13 V-27 M0 -20 H13 V-33" stroke="#16a34a" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M-2 -4 V-38" stroke="#4ade80" stroke-width="2" stroke-linecap="round"/><circle cx="0" cy="-46" r="4" fill="#f472b6"/>`,
    jamur: `<path d="M-5 0 Q-3 -8 -4 -14 H4 Q3 -8 5 0Z" fill="#fff7ed"/><path d="M-15 -12 Q-13 -30 0 -30 Q13 -30 15 -12Z" fill="#ef4444"/><circle cx="-6" cy="-19" r="3" fill="#fff"/><circle cx="5" cy="-23" r="3" fill="#fff"/>`,
    bunga: [[-10, "#f472b6"], [2, "#fff"], [13, "#facc15"]].map(([x, c], i) => `<path d="M${x} 0 V${-9 - i * 2}" stroke="#16a34a" stroke-width="2"/><circle cx="${x}" cy="${-13 - i * 2}" r="5" fill="${c}"/><circle cx="${x}" cy="${-13 - i * 2}" r="2" fill="#f59e0b"/>`).join(""),
    batu: `<path d="M-18 0 Q-19 -14 -7 -17 Q6 -22 13 -12 Q20 -8 18 0Z" fill="#94a3b8"/><path d="M-11 -7 Q-8 -14 0 -14" stroke="#cbd5e1" stroke-width="3" fill="none" stroke-linecap="round"/>`,
    batuSalju: `<circle cx="0" cy="-10" r="12" fill="#fff"/><circle cx="0" cy="-28" r="9" fill="#fff"/><circle cx="-3" cy="-30" r="1.4" fill="#1e293b"/><circle cx="4" cy="-30" r="1.4" fill="#1e293b"/><path d="M0 -28 L9 -26 L0 -25Z" fill="#fb923c"/><path d="M-9 -21 Q0 -17 9 -21" stroke="#ef4444" stroke-width="4" fill="none"/>`,
    payung: `<path d="M0 0 V-34" stroke="#92400e" stroke-width="3"/><path d="M-24 -26 Q-20 -46 0 -46 Q20 -46 24 -26Z" fill="#ef4444"/><path d="M-9 -26 Q-8 -46 0 -46 Q8 -46 9 -26Z" fill="#fff"/>`,
    api: `<path d="M-12 0 Q-16 -16 -4 -24 Q-4 -34 2 -40 Q4 -28 11 -22 Q17 -12 11 0Z" fill="#f97316"/><path d="M-6 0 Q-7 -10 0 -18 Q8 -10 6 0Z" fill="#fde047"/>`,
    permen: `<path d="M0 0 V-32" stroke="#fff" stroke-width="5"/><path d="M0 0 V-32" stroke="#f472b6" stroke-width="5" stroke-dasharray="5 5"/><circle cx="0" cy="-42" r="15" fill="#f472b6"/><path d="M0 -42 m0 -10 a10 10 0 1 1 -9 6 a6 6 0 1 1 9 5" stroke="#fff" stroke-width="3.4" fill="none" stroke-linecap="round"/>`,
    awan: `<g fill="#fff"><circle cx="-13" cy="-9" r="10"/><circle cx="1" cy="-15" r="13"/><circle cx="15" cy="-9" r="10"/><rect x="-22" y="-11" width="46" height="11" rx="5.5"/></g>`,
    kristal: `<path d="M-14 0 L-18 -20 L-11 -30 L-4 -20 L-5 0Z" fill="#67e8f9"/><path d="M-5 0 L-7 -34 L2 -48 L11 -34 L9 0Z" fill="#c084fc"/><path d="M2 -48 L2 0 H9 L11 -34Z" fill="#a855f7"/><path d="M8 0 L11 -16 L17 -22 L20 -14 L17 0Z" fill="#f0abfc"/>`,
    bintang: `<path d="M0 -34 L5 -21 L19 -20 L8 -11 L12 2 L0 -6 L-12 2 L-8 -11 L-19 -20 L-5 -21Z" fill="#fde047" stroke="#f59e0b" stroke-width="1.5" stroke-linejoin="round"/>`
  };
  const b = (nama, x, y, s = 1) => di(x, y, s, BENDA[nama]);

  // ---------------- bangunan ----------------
  const jendela = (x, y) => `<rect x="${x}" y="${y}" width="7" height="8" rx="2" fill="#fef08a"/>`;
  const BANGUNAN = [
    // gubuk
    `<rect x="-17" y="-24" width="34" height="24" rx="3" fill="#fff7ed"/><path d="M-24 -21 L0 -44 L24 -21Z" fill="#ef4444"/><path d="M-5 0 V-13 Q0 -18 5 -13 V0Z" fill="#92400e"/>${jendela(-14, -18)}${jendela(7, -18)}`,
    // istana
    `<g fill="#e9d5ff"><rect x="-26" y="-36" width="13" height="36"/><rect x="13" y="-36" width="13" height="36"/><rect x="-14" y="-28" width="28" height="28"/></g><path d="M-29 -35 L-19.500 -54 L-10 -35Z M10 -35 L19.500 -54 L29 -35Z" fill="#8b5cf6"/><path d="M-14 -28 v-5 h6 v5 h5 v-5 h6 v5 h5 v-5 h6 v5Z" fill="#d8b4fe"/><path d="M-6 0 V-13 Q0 -20 6 -13 V0Z" fill="#6d28d9"/>${jendela(-23, -28)}${jendela(16, -28)}<path d="M19.500 -54 V-64 L29 -60 L19.500 -57" fill="#f43f5e" stroke="#7c3aed" stroke-width="1"/>`,
    // tenda
    `<path d="M-27 0 L0 -42 L27 0Z" fill="#f97316"/><path d="M-14 0 L0 -42 L14 0Z" fill="#fdba74"/><path d="M-7 0 L0 -25 L7 0Z" fill="#7c2d12"/><path d="M0 -42 V-54 L11 -49 L0 -45" fill="#22c55e" stroke="#78350f" stroke-width="1.500"/>`,
    // mercusuar
    `<path d="M-13 0 L-8 -46 H8 L13 0Z" fill="#fff"/><path d="M-11.500 -13 L-10 -26 H10 L11.500 -13Z M-9 -36 L-8 -46 H8 L9 -36Z" fill="#ef4444"/><rect x="-7" y="-57" width="14" height="11" fill="#fde047"/><path d="M-10 -57 L0 -67 L10 -57Z" fill="#b91c1c"/><path d="M-4 0 V-8 Q0 -12 4 -8 V0Z" fill="#7f1d1d"/>`,
    // kincir
    `<path d="M-13 0 L-8 -36 Q0 -44 8 -36 L13 0Z" fill="#fef3c7"/><path d="M-10 -34 Q0 -50 10 -34Z" fill="#0ea5e9"/><path d="M-4 0 V-10 Q0 -14 4 -10 V0Z" fill="#92400e"/><g class="kincir"><g fill="#fff" stroke="#94a3b8" stroke-width="1.200">${[0, 90, 180, 270].map(a => `<path d="M-1 0 L-6 -28 H4 L1 0Z" transform="rotate(${a})"/>`).join("")}</g><circle r="3" fill="#f59e0b"/></g>`
  ];
  BANGUNAN[4] = BANGUNAN[4].replace('<g class="kincir">', '<g transform="translate(0 -36)"><g class="kincir">') + "</g>";
  // latar khas tiap dunia (gunung, bukit, pelangi)
  const LATAR = {
    laut: () => `<path d="M52 82 Q74 46 100 66 Q124 40 150 82Z" fill="#4ade80"/>`,
    hutan: () => `<path d="M44 84 Q72 38 104 62 Q132 34 158 84Z" fill="#15803d"/>${b("cemara", 62, 72, 0.7)}${b("cemara", 140, 70, 0.75)}`,
    pantai: () => `<path d="M54 84 Q84 62 108 74 Q134 58 150 84Z" fill="#fbbf24"/>`,
    gunung: () => `<path d="M42 86 L82 20 Q92 27 102 20 L150 86Z" fill="#78350f"/><path d="M82 20 Q92 27 102 20 L113 36 Q104 34 101 46 Q94 32 88 42 Q83 32 72 37Z" fill="#f97316"/><circle cx="92" cy="10" r="7" fill="#e2e8f0" opacity=".9"/><circle cx="101" cy="3" r="5" fill="#e2e8f0" opacity=".7"/>`,
    salju: () => `<path d="M38 86 L74 26 L100 64 L122 34 L162 86Z" fill="#93b8d8"/><path d="M74 26 L87 45 L79 43 L73 50 L66 43 L62 46Z M122 34 L133 49 L125 48 L119 54 L112 48Z" fill="#fff"/>`,
    gurun: () => `<path d="M52 84 L92 34 L132 84Z" fill="#f59e0b"/><path d="M92 34 L132 84 H100Z" fill="#d97706"/><path d="M118 84 L140 58 L162 84Z" fill="#f59e0b"/><path d="M140 58 L162 84 H145Z" fill="#d97706"/>`,
    langit: () => ["#f87171", "#fbbf24", "#4ade80", "#60a5fa", "#c084fc"].map((c, i) => `<path d="M${46 + i * 6} 88 A${54 - i * 6} ${62 - i * 6} 0 0 1 ${154 - i * 6} 88" stroke="${c}" stroke-width="6.500" fill="none"/>`).join(""),
    malam: () => `<path d="M150 8 A16 16 0 1 0 163 30 A13 13 0 0 1 150 8Z" fill="#fef08a"/><path d="M48 84 Q76 40 102 66 Q126 44 154 84Z" fill="#6d28d9"/><g fill="#fef9c3"><circle cx="50" cy="26" r="2"/><circle cx="78" cy="14" r="2.500"/><circle cx="112" cy="18" r="1.800"/><circle cx="30" cy="46" r="1.800"/></g>`
  };

  function pulau(p, t) {
    const g = BANGUNAN[(p - 1) % BANGUNAN.length], [d1, d2, d3] = t.dekor;
    return `<svg viewBox="0 0 200 142" aria-hidden="true">
      <ellipse cx="100" cy="106" rx="97" ry="30" fill="#fff" opacity=".28"/><ellipse cx="100" cy="105" rx="90" ry="26" fill="#fff" opacity=".4"/>
      <path d="M16 99 Q20 132 100 134 Q180 132 184 99Z" fill="${t.id === "langit" || t.id === "malam" ? t.tua : "#c2894f"}"/>
      <ellipse cx="100" cy="99" rx="84" ry="24" fill="${t.pasir}"/>
      ${LATAR[t.id]()}
      <ellipse cx="100" cy="93" rx="70" ry="18" fill="${t.tanah}"/><path d="M34 97 Q60 114 100 111 Q144 113 167 96 Q150 108 100 107 Q56 108 34 97Z" fill="${t.tua}" opacity=".5"/>
      ${b(d1, 48, 98, 0.92)}${di(103, 95, 1.02, g)}${b(d3, 151, 97, 0.86)}${b(d2, 76, 107, 0.6)}
    </svg>`;
  }
  // penutup tempat yang masih terkunci (awan, semak, kabut bintang: hanya beda warna)
  const kabut = (c1, c2) => `<svg viewBox="0 0 200 142" aria-hidden="true"><g fill="${c1}"><g opacity=".93"><circle cx="46" cy="88" r="25"/><circle cx="78" cy="72" r="31"/><circle cx="118" cy="70" r="33"/><circle cx="154" cy="88" r="26"/><rect x="24" y="82" width="154" height="36" rx="18"/></g><g fill="${c2}"><circle cx="70" cy="106" r="13"/><circle cx="132" cy="106" r="15"/></g></g></svg>`;

  // jalur halus melewati titik-titik
  function lengkung(titik) {
    let d = `M${titik[0][0]} ${titik[0][1]}`;
    for (let i = 1; i < titik.length; i++) {
      const [x0, y0] = titik[i - 1], [x1, y1] = titik[i], m = (y0 + y1) / 2;
      d += ` C${x0} ${m} ${x1} ${m} ${x1} ${y1}`;
    }
    return d;
  }
  function dalam(t, w, h, titik) {
    const [d1, d2, d3] = t.dekor, cakrawala = Math.round(h * 0.24), S = Math.max(1, Math.min(1.5, w / 330));
    const k = w / 200;
    let hiasan = "";
    // hiasan di sisi yang kosong dari tiap titik level
    titik.slice(0, 4).forEach(([x, y], i) => {
      const kiri = x > w / 2;
      hiasan += b([d1, d3, d2, d1][i], kiri ? w * 0.13 : w * 0.88, y + 20, S * 1.25) + b([d2, d1, d3, d2][i], kiri ? w * 0.3 : w * 0.7, y + 34, S * 0.72);
    });
    return `<svg class="pd-latar" width="${w}" height="${h + 80}" viewBox="0 0 ${w} ${h + 80}" aria-hidden="true">
      <g transform="translate(0 ${cakrawala - 84 * k * 0.9}) scale(${k} ${k * 0.9})" opacity=".85">${LATAR[t.latar || t.id]()}</g>
      <path d="M0 ${cakrawala} Q${w * 0.25} ${cakrawala - 26} ${w * 0.5} ${cakrawala - 6} T${w} ${cakrawala - 10} V${h + 80} H0Z" fill="${t.tanah}"/>
      <path d="M0 ${h * 0.5} Q${w * 0.4} ${h * 0.42} ${w} ${h * 0.55} V${h * 0.62} Q${w * 0.5} ${h * 0.5} 0 ${h * 0.6}Z M0 ${h * 0.86} Q${w * 0.6} ${h * 0.76} ${w} ${h * 0.9} V${h + 80} H0Z" fill="${t.tua}" opacity=".28"/>
      <path d="${lengkung([[titik[0][0], h + 120]].concat(titik))}" fill="none" stroke="${t.tua}" stroke-width="42" stroke-linecap="round" opacity=".45"/>
      <path d="${lengkung([[titik[0][0], h + 120]].concat(titik))}" fill="none" stroke="${t.jalan}" stroke-width="33" stroke-linecap="round"/>
      ${hiasan}</svg>`;
  }
  // ================= BENDA DAN LATAR TAMBAHAN =================
  Object.assign(BENDA, {
    pensil: `<path d="M-7 0 V-40 L0 -56 L7 -40 V0Z" fill="#facc15"/><path d="M-7 -40 L0 -56 L7 -40Z" fill="#fde68a"/><path d="M-2.500 -50 L0 -56 L2.500 -50Z" fill="#1f2937"/><rect x="-7" y="-6" width="14" height="6" fill="#fb7185"/><path d="M-2 -6 V-40 M3 -6 V-40" stroke="#ca8a04" stroke-width="1.500"/>`,
    tumpuk: `<rect x="-20" y="-9" width="40" height="9" rx="2" fill="#ef4444"/><rect x="-17" y="-18" width="36" height="9" rx="2" fill="#3b82f6"/><rect x="-19" y="-27" width="34" height="9" rx="2" fill="#22c55e"/><path d="M-12 -4.500 H12 M-9 -13.500 H12 M-12 -22.500 H8" stroke="#fff" stroke-width="2"/>`,
    krayon: [[-10, "#ef4444"], [0, "#3b82f6"], [10, "#22c55e"]].map(([x, c]) => `<path d="M${x - 4} 0 V-24 L${x} -33 L${x + 4} -24 V0Z" fill="${c}"/><rect x="${x - 4}" y="-18" width="8" height="10" fill="#fff" opacity=".5"/>`).join(""),
    akasia: `<path d="M-3 0 Q-1 -20 -8 -34 M0 -18 Q8 -26 12 -36" stroke="#92400e" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="-6" cy="-40" rx="24" ry="8" fill="#65a30d"/><ellipse cx="13" cy="-46" rx="19" ry="7" fill="#84cc16"/>`,
    teratai: `<ellipse cx="0" cy="-4" rx="18" ry="6" fill="#16a34a"/><path d="M-9 -6 Q-10 -18 0 -20 Q10 -18 9 -6Z" fill="#f9a8d4"/><path d="M-4 -6 Q-4 -18 0 -22 Q4 -18 4 -6Z" fill="#f472b6"/>`,
    kawah: `<ellipse cx="0" cy="-4" rx="18" ry="7" fill="#000" opacity=".2"/><ellipse cx="0" cy="-6" rx="14" ry="4.500" fill="#000" opacity=".22"/>`,
    ban: `<circle cx="0" cy="-13" r="13" fill="#1f2937"/><circle cx="0" cy="-13" r="6" fill="#e5e7eb"/><path d="M-22 0 a11 11 0 0 1 22 0Z" fill="#374151"/>`,
    kerucut: `<path d="M-12 0 L-3 -30 H3 L12 0Z" fill="#f97316"/><path d="M-9 -10 H9 L6.500 -18 H-6.500Z" fill="#fff"/><rect x="-15" y="-4" width="30" height="4" rx="2" fill="#c2410c"/>`,
    bendera: `<path d="M-1 0 V-48" stroke="#64748b" stroke-width="3"/><g transform="translate(0 -48)"><rect width="28" height="20" fill="#fff"/>${[0, 1, 2, 3].map(i => [0, 1, 2].map(j => ((i + j) % 2 ? "" : `<rect x="${i * 7}" y="${j * 6.67}" width="7" height="6.67" fill="#1f2937"/>`)).join("")).join("")}</g>`
  });
  const bukit = (c, c2) => () => `<path d="M30 86 Q72 40 106 66 Q136 38 172 86Z" fill="${c}"/><path d="M84 86 Q128 54 176 86Z" fill="${c2}"/>`;
  Object.assign(LATAR, {
    lumbung: () => bukit("#4ade80", "#22c55e")() + `<path d="M112 86 V60 L126 48 L140 60 V86Z" fill="#ef4444"/><path d="M108 62 L126 44 L144 62 L140 64 L126 51 L112 64Z" fill="#991b1b"/><rect x="120" y="70" width="12" height="16" fill="#fff"/>`,
    savana: () => bukit("#f59e0b", "#d97706")() + b("akasia", 62, 74, 0.8) + b("akasia", 146, 78, 0.6),
    danau: () => bukit("#4ade80", "#16a34a")() + `<ellipse cx="100" cy="84" rx="62" ry="9" fill="#38bdf8"/>`,
    pagi: bukit("#fdba74", "#fb923c"), ungu: bukit("#a78bfa", "#7c3aed"), hijau: bukit("#4ade80", "#22c55e"), biru: bukit("#60a5fa", "#3b82f6"),
    planet: () => `<circle cx="140" cy="38" r="20" fill="#f472b6"/><path d="M112 46 Q140 58 168 30" stroke="#fde68a" stroke-width="5" fill="none"/><circle cx="62" cy="30" r="9" fill="#67e8f9"/><g fill="#fef9c3"><circle cx="36" cy="20" r="2"/><circle cx="92" cy="14" r="2.500"/><circle cx="108" cy="56" r="1.800"/><circle cx="24" cy="58" r="1.800"/><circle cx="178" cy="66" r="2"/></g>`,
    kotak: () => `<g>${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${34 + i * 23}" y="${[50, 38, 56, 42, 34, 52][i]}" width="19" height="${86 - [50, 38, 56, 42, 34, 52][i]}" fill="${["#f9a8d4", "#a5b4fc", "#fdba74", "#99f6e4", "#c4b5fd", "#fca5a5"][i]}"/>`).join("")}</g>`,
    rak: () => `<g>${Array.from({ length: 15 }, (_, i) => { const t = [30, 38, 26, 34, 42][i % 5]; return `<rect x="${32 + i * 9.200}" y="${84 - t}" width="8" height="${t}" rx="1" fill="${["#ef4444", "#3b82f6", "#22c55e", "#f59e0b", "#a855f7", "#ec4899", "#14b8a6"][i % 7]}"/>`; }).join("")}<rect x="28" y="83" width="146" height="5" fill="#92400e"/></g>`
  });
  // ----- gambar tempat di peta (kotak 200 x 142) -----
  const alas = (c, tepi) => `<ellipse cx="100" cy="108" rx="92" ry="27" fill="#000" opacity=".12"/><ellipse cx="100" cy="102" rx="90" ry="26" fill="${tepi}"/><ellipse cx="100" cy="98" rx="84" ry="23" fill="${c}"/>`;
  const pagar = (y, dx, c = "#fff7ed", g = "#b45309") => { let o = `<path d="M${100 - dx} ${y - 8} Q100 ${y + 10} ${100 + dx} ${y - 8} M${100 - dx} ${y - 15} Q100 ${y + 3} ${100 + dx} ${y - 15}" stroke="${g}" stroke-width="3.500" fill="none"/>`; for (let i = 0; i <= 10; i++) { const u = i / 10 * 2 - 1, x = 100 + u * dx, yy = y + (1 - u * u) * 9 - 8; o += `<path d="M${x - 3} ${yy + 6} V${yy - 13} L${x} ${yy - 17} L${x + 3} ${yy - 13} V${yy + 6}Z" fill="${c}" stroke="${g}" stroke-width="1"/>`; } return o; };
  const RUMAH = {
    ternak: `<path d="M-26 0 V-26 L0 -46 L26 -26 V0Z" fill="#ef4444"/><path d="M-31 -24 L0 -50 L31 -24 L27 -20 L0 -42 L-27 -20Z" fill="#7f1d1d"/><path d="M-10 0 V-18 H10 V0Z" fill="#fff7ed"/><path d="M-10 -18 L10 0 M10 -18 L-10 0" stroke="#ef4444" stroke-width="2.500"/>`,
    hutan: `<path d="M-24 0 V-20 Q-24 -40 0 -40 Q24 -40 24 -20 V0Z" fill="#92400e"/><path d="M-12 0 V-14 Q-12 -26 0 -26 Q12 -26 12 -14 V0Z" fill="#451a03"/><path d="M-26 -26 Q0 -52 26 -26 Q0 -36 -26 -26Z" fill="#22c55e"/>`,
    savana: `<rect x="-20" y="-20" width="40" height="20" fill="#fcd34d"/><path d="M-30 -18 L0 -46 L30 -18Z" fill="#b45309"/><path d="M-20 -26 L-14 -18 M-8 -36 L0 -18 M8 -36 L10 -18 M20 -26 L19 -18" stroke="#78350f" stroke-width="2"/><path d="M-6 0 V-10 Q0 -16 6 -10 V0Z" fill="#78350f"/>`,
    kutub: `<path d="M-28 0 Q-28 -36 0 -36 Q28 -36 28 0Z" fill="#e0f2fe" stroke="#7dd3fc" stroke-width="2"/><path d="M-26 -13 H26 M-18 -25 H18 M-9 -13 V0 M9 -13 V0 M0 -25 V-13 M-18 -13 V-25" stroke="#7dd3fc" stroke-width="2"/><path d="M-9 0 V-8 Q0 -18 9 -8 V0Z" fill="#0c4a6e"/>`,
    rimba: `<path d="M-6 0 L-4 -30 H4 L6 0Z" fill="#78350f"/><circle cx="-15" cy="-34" r="14" fill="#15803d"/><circle cx="15" cy="-34" r="14" fill="#166534"/><circle cx="0" cy="-46" r="16" fill="#22c55e"/><path d="M-14 -20 H14 V-14 H-14Z" fill="#b45309"/><path d="M-10 -14 V0 M-10 -8 H-4" stroke="#92400e" stroke-width="2"/>`,
    danau: `<ellipse cx="0" cy="-4" rx="42" ry="11" fill="#38bdf8"/><ellipse cx="-6" cy="-6" rx="24" ry="4" fill="#7dd3fc"/><path d="M26 -6 V-34 M34 -4 V-28" stroke="#16a34a" stroke-width="3"/><ellipse cx="26" cy="-34" rx="3.500" ry="8" fill="#92400e"/><ellipse cx="34" cy="-28" rx="3" ry="7" fill="#92400e"/>`
  };
  const gbKandang = (p, t) => `<svg viewBox="0 0 200 142" aria-hidden="true">${alas(t.tanah, t.tua)}${pagar(84, 74)}${di(76, 98, 1.05, RUMAH[t.id])}${b(t.dekor[0], 158, 96, 0.7)}${b(t.dekor[1], 40, 106, 0.55)}${pagar(116, 72)}</svg>`;
  const gbAwan = (p, t) => `<svg viewBox="0 0 200 142" aria-hidden="true">${t.latar === "langit" ? di(0, 4, 1, LATAR.langit()) : ""}<g fill="${t.tua}"><circle cx="40" cy="104" r="24"/><circle cx="160" cy="104" r="24"/><rect x="36" y="94" width="128" height="38" rx="19"/></g><g fill="${t.awan}"><circle cx="40" cy="98" r="23"/><circle cx="72" cy="88" r="24"/><circle cx="108" cy="86" r="26"/><circle cx="142" cy="90" r="23"/><circle cx="163" cy="99" r="22"/><rect x="28" y="92" width="146" height="33" rx="16"/></g>${di(100, 86, 1.05, BANGUNAN[(p + 1) % BANGUNAN.length])}${b(t.dekor[0], 48, 94, 0.62)}${b(t.dekor[1], 154, 94, 0.62)}</svg>`;
  const gbPlanet = (p, t) => `<svg viewBox="0 0 200 142" aria-hidden="true">${p % 3 === 0 ? `<path d="M22 100 A82 20 -10 0 1 178 72" stroke="${t.pasir}" stroke-width="8" fill="none"/>` : ""}<circle cx="100" cy="88" r="50" fill="${t.tanah}"/><path d="M100 38 A50 50 0 0 1 100 138 A62 50 0 0 0 100 38Z" fill="${t.tua}" opacity=".55"/>${p % 2 ? `<ellipse cx="78" cy="78" rx="11" ry="8" fill="${t.tua}"/><ellipse cx="116" cy="104" rx="14" ry="9" fill="${t.tua}"/><ellipse cx="82" cy="114" rx="7" ry="5" fill="${t.tua}"/><ellipse cx="124" cy="72" rx="6" ry="4.500" fill="${t.tua}"/>` : `<path d="M54 72 Q100 86 146 72 L149 84 Q100 98 51 84Z M55 108 Q100 122 145 108 L138 119 Q100 130 62 119Z" fill="${t.tua}" opacity=".8"/>`}${di(100, 42, 0.8, BANGUNAN[p % BANGUNAN.length])}${p % 3 === 0 ? `<path d="M22 100 Q40 124 110 108 Q174 92 178 72" stroke="${t.pasir}" stroke-width="8" fill="none" stroke-linecap="round"/>` : ""}</svg>`;
  const gbBuku = (p, t) => { const w = ["#ef4444", "#3b82f6", "#22c55e", "#f59e0b", "#a855f7", "#ec4899"], c = i => w[(p + i) % 6]; return `<svg viewBox="0 0 200 142" aria-hidden="true"><ellipse cx="100" cy="132" rx="88" ry="10" fill="#000" opacity=".12"/>${[[24, 112, 152, 20, 0], [32, 92, 140, 20, 1], [20, 72, 148, 20, 2]].map(([x, y, l, h, i]) => `<rect x="${x}" y="${y}" width="${l}" height="${h}" rx="5" fill="${c(i)}"/><rect x="${x + 10}" y="${y + 4}" width="${l - 10}" height="${h - 8}" rx="2" fill="#fffbeb"/><path d="M${x + 14} ${y + 8} H${x + l - 3} M${x + 14} ${y + 12} H${x + l - 3}" stroke="#d6d3d1" stroke-width="1"/><rect x="${x + 2}" y="${y}" width="9" height="${h}" rx="4" fill="${c(i)}"/>`).join("")}${di(96, 72, 1, BANGUNAN[(p + 2) % BANGUNAN.length])}${b(t.dekor[0], 48, 72, 0.7)}${b(t.dekor[1], 146, 72, 0.7)}</svg>`; };
  const gbArena = (p, t) => `<svg viewBox="0 0 200 142" aria-hidden="true">${alas(t.tanah, t.tua)}<ellipse cx="100" cy="99" rx="72" ry="19" fill="#475569"/><ellipse cx="100" cy="99" rx="62" ry="14.500" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="8 7"/><ellipse cx="100" cy="98" rx="44" ry="8.500" fill="${t.tanah}"/><path d="M52 76 L60 50 H140 L148 76Z" fill="#e2e8f0"/><path d="M56 63 H144 M54 69 H146" stroke="#94a3b8" stroke-width="2"/>${[62, 74, 86, 98, 110, 122, 134].map((x, i) => `<circle cx="${x}" cy="${i % 2 ? 60 : 66}" r="3.600" fill="${["#ef4444", "#3b82f6", "#facc15", "#22c55e"][i % 4]}"/>`).join("")}<path d="M56 50 L100 34 L144 50Z" fill="${["#ef4444", "#3b82f6", "#a855f7", "#f97316"][p % 4]}"/>${b("bendera", 100, 38, 0.6)}${b(t.dekor[0], 26, 104, 0.6)}${b(t.dekor[1], 174, 104, 0.6)}<g transform="translate(94 104)">${[0, 1, 2].map(i => [0, 1, 2].map(j => `<rect x="${i * 4}" y="${j * 4}" width="4" height="4" fill="${(i + j) % 2 ? "#fff" : "#111827"}"/>`).join("")).join("")}</g></svg>`;

  // toko di pasar: bangunan, tenda bergaris, papan bergambar dagangan, dan dua peti di depannya
  const tenda = (x, y, l, t, n, c1, c2) => Array.from({ length: n }, (_, i) => { const w = l / n, a = x + i * w; return `<path d="M${a} ${y} H${a + w} V${y + t} a${w / 2} ${w / 2.4} 0 0 1 ${-w} 0Z" fill="${i % 2 ? c2 : c1}"/>`; }).join("");
  const peti = (x, y, emo) => `<text x="${x}" y="${y - 7}" font-size="15" text-anchor="middle">${emo}</text><text x="${x + 11}" y="${y - 6}" font-size="15" text-anchor="middle">${emo}</text><path d="M${x - 9} ${y - 9} H${x + 21} L${x + 18} ${y + 6} H${x - 6}Z" fill="#b45309"/><path d="M${x - 8} ${y - 4} H${x + 20} M${x - 7} ${y + 1} H${x + 19}" stroke="#92400e" stroke-width="1.500"/>`;
  const gbToko = (p, t) => {
    const k = WARUNG_TOKO[t.id], isi = k.isi ? [k.isi[p % k.isi.length].icon, k.isi[(p + 3) % k.isi.length].icon] : [k.icon, k.icon];
    return `<svg viewBox="0 0 200 142" aria-hidden="true">${alas(t.tanah, t.tua)}
      <path d="M50 100 V44 H150 V100Z" fill="${t.dinding}"/><path d="M50 100 V44 H58 V100Z" fill="#000" opacity=".07"/>
      <path d="M44 46 L56 22 H144 L156 46Z" fill="${t.atap}"/><path d="M56 22 H144 L147 28 H53Z" fill="#fff" opacity=".25"/>
      <rect x="62" y="68" width="42" height="24" rx="3" fill="#fef9c3" stroke="#92400e" stroke-width="3"/><path d="M83 68 V92" stroke="#92400e" stroke-width="2"/>
      <path d="M114 100 V74 Q114 68 120 68 H134 Q140 68 140 74 V100Z" fill="#92400e"/><circle cx="135" cy="86" r="2" fill="#fde047"/>
      ${tenda(46, 46, 108, 11, 9, t.tenda[0], t.tenda[1])}
      <circle cx="100" cy="24" r="19" fill="#fffbeb" stroke="${t.tenda[0]}" stroke-width="4"/><text x="100" y="32" font-size="22" text-anchor="middle">${k.icon}</text>
      ${b(t.dekor[0], 30, 104, 0.62)}${b(t.dekor[1], 176, 102, 0.55)}${peti(58, 112, isi[0])}${peti(96, 116, isi[1])}</svg>`;
  };

  // ================= DAFTAR DUNIA =================
  const HEWAN = [["🐰", "Kelinci"], ["🐢", "Kura-kura"], ["🦊", "Rubah"], ["🐨", "Koala"], ["🐧", "Penguin"], ["🦁", "Singa"], ["🐘", "Gajah"], ["🦒", "Jerapah"],
    ["🐵", "Monyet"], ["🐬", "Lumba-lumba"], ["🦉", "Burung Hantu"], ["🐯", "Harimau"], ["🐿️", "Tupai"], ["🦔", "Landak"], ["🐸", "Katak"], ["🦄", "Unicorn"],
    ["🐲", "Naga"], ["🦜", "Beo"], ["🐙", "Gurita"], ["🦭", "Anjing Laut"], ["🦘", "Kanguru"], ["🐹", "Hamster"], ["🦩", "Flamingo"], ["🐳", "Paus"],
    ["🦓", "Zebra"], ["🐻", "Beruang"], ["🦥", "Kungkang"], ["🦚", "Merak"], ["🐮", "Sapi"], ["🦖", "Dinosaurus"]];
  // cerita bawaan: teman terkurung, level 5 membuka gemboknya
  const TOLONG = {
    misi: nm => `Selamatkan ${nm}!`, buka: nm => `Ada ${nm} yang perlu ditolong.`, minta: nm => `Tolong aku! Aku ${nm}. Selesaikan semua level dulu!`,
    makasih: nm => `${nm} senang sekali! Terima kasih sudah menolong!`, hore: nm => `${nm} selamat!`, ikut: nm => `${nm} ikut berpetualang!`
  };
  const buatDunia = o => {
    const daftarTeman = o.teman || HEWAN, tema = o.temaDi ? p => o.TEMA.find(x => x.id === o.temaDi(p)) : o.temaTeman ? p => o.TEMA[daftarTeman[(p - 1) % daftarTeman.length][3]] : p => o.TEMA[(p - 1) % o.TEMA.length];
    return Object.assign({ kata: TOLONG, ikon: ["🔒", "🔓"], lengkung }, o, {
      tema, teman: p => daftarTeman[(p - 1) % daftarTeman.length], tempat: p => o.gambar(p, tema(p)), dalam: (p, w, h, titik) => dalam(tema(p), w, h, titik), kabut: kabut(...(o.warnaKabut || ["#fff", "#dbeafe"]))
    });
  };
  const roda = (x, y, q = 8) => `<circle cx="${x}" cy="${y}" r="${q}" fill="#1f2937"/><circle cx="${x}" cy="${y}" r="${q * 0.42}" fill="#e5e7eb"/>`;
  // sanggar lukis untuk Gambar Hidup di menu utama (game itu punya dunianya sendiri)
  const sanggar = `<svg viewBox="0 0 200 142" aria-hidden="true">${alas("#f9a8d4", "#db2777")}<path d="M52 98 V54 L100 26 L148 54 V98Z" fill="#fff7ed"/><path d="M42 58 L100 20 L158 58 L152 65 L100 32 L48 65Z" fill="#a855f7"/><rect x="66" y="60" width="68" height="38" rx="4" fill="#fff" stroke="#b45309" stroke-width="5"/><path d="M69 95 L86 76 L100 88 L114 72 L131 95Z" fill="#4ade80"/><circle cx="119" cy="70" r="5" fill="#fde047"/>${b("krayon", 164, 104, 0.8)}<g transform="translate(34 92)"><ellipse rx="22" ry="15" fill="#fde68a" stroke="#b45309" stroke-width="2"/><circle cx="-10" cy="-3" r="4" fill="#ef4444"/><circle cx="0" cy="-8" r="4" fill="#3b82f6"/><circle cx="10" cy="-3" r="4" fill="#22c55e"/><circle cx="-4" cy="6" r="4" fill="#a855f7"/></g></svg>`;
  return {
    sanggar: { tempat: () => sanggar },
    laut: buatDunia({
      id: "laut", sebut: "Pulau", TEMA, gambar: pulau, pergi: "Berlayar ke", ikonPergi: "⛵", penghuni: ["🐠", "🐋", "🐡", "🐬", "🦈", "🐙", "🐟", "🦑"],
      kendaraan: `<path d="M44 4 V50" stroke="#92400e" stroke-width="4"/><path d="M48 6 Q76 22 72 46 H48Z" fill="#fff"/><path d="M48 24 Q62 22 74 34 L73 41 H48Z" fill="#fb7185"/><path d="M6 50 H76 Q70 70 56 70 H26 Q12 70 6 50Z" fill="#f97316"/><path d="M6 50 H76 L74 56 H8Z" fill="#fdba74"/>`
    }),
    kebun: buatDunia({
      id: "kebun", sebut: "Kandang", gambar: gbKandang, pergi: "Jalan ke", ikonPergi: "🚙", temaTeman: true, temanTampak: true, warnaKabut: ["#4d9e57", "#2f7a3b"], petaLangit: ["#22c55e", "#86efac"],
      penghuni: ["🌳", "🌷", "🌲", "🍄", "🌻", "🪨", "🌴", "🌼"], ikon: ["🍽️", null],
      kendaraan: `<path d="M8 40 H72 V60 H8Z" fill="#65a30d"/><path d="M8 40 H72 V46 H8Z" fill="#a3e635"/><path d="M44 40 V16 H70 M12 40 V16 H44" stroke="#365314" stroke-width="4" fill="none"/><path d="M6 10 H74 V17 H6Z" fill="#fde68a"/>${roda(22, 62)}${roda(60, 62)}`,
      kata: { misi: nm => `Beri makan ${nm}!`, buka: nm => `${nm} lapar sekali.`, minta: nm => `Aku ${nm}. Aku lapar! Selesaikan semua level dulu!`, makasih: nm => `${nm} kenyang! Terima kasih!`, hore: nm => `${nm} kenyang!`, ikut: nm => `${nm} jadi sahabatmu!` },
      TEMA: [
        { id: "ternak", latar: "lumbung", naik: "🚜", hias: ["🌻", "🏡", "🌾"], laut: "#a3e077", tanah: "#86efac", tua: "#22c55e", pasir: "#fde68a", jalan: "#fde68a", langit: ["#7dd3fc", "#dcfce7"], dekor: ["pohon", "bunga", "batu"] },
        { id: "hutan", latar: "hutan", naik: "🛴", hias: ["🌳", "🍄", "🌲"], laut: "#6fcf80", tanah: "#4ade80", tua: "#15803d", pasir: "#d9f99d", jalan: "#fde68a", langit: ["#86efac", "#ecfccb"], dekor: ["cemara", "jamur", "pohon"] },
        { id: "savana", latar: "savana", naik: "🚙", hias: ["🌾", "☀️", "🌾"], laut: "#efc75e", tanah: "#fcd34d", tua: "#d97706", pasir: "#fde68a", jalan: "#fff7ed", langit: ["#fdba74", "#fef3c7"], dekor: ["akasia", "batu", "akasia"] },
        { id: "kutub", latar: "salju", naik: "🛷", hias: ["⛄", "❄️", "🌲"], laut: "#bfe3f7", tanah: "#f1f8ff", tua: "#a9cfe8", pasir: "#dbeafe", jalan: "#bae6fd", langit: ["#a5d8ff", "#eff8ff"], dekor: ["cemaraSalju", "batuSalju", "cemaraSalju"] },
        { id: "rimba", latar: "hijau", naik: "🚲", hias: ["🌴", "🦋", "🌺"], laut: "#4fbf8b", tanah: "#34d399", tua: "#047857", pasir: "#a7f3d0", jalan: "#fef3c7", langit: ["#5eead4", "#ecfdf5"], dekor: ["palem", "bunga", "palem"] },
        { id: "danau", latar: "danau", naik: "🛶", hias: ["🪷", "💧", "🌿"], laut: "#7fd6c4", tanah: "#99e6b8", tua: "#0d9488", pasir: "#ccfbf1", jalan: "#fef3c7", langit: ["#7dd3fc", "#ccfbf1"], dekor: ["teratai", "bunga", "pohon"] }
      ],
      teman: [["🐔", "Ayam", "🌽", 0], ["🐇", "Kelinci", "🥕", 0], ["🐐", "Kambing", "🌿", 0], ["🦆", "Bebek", "🍞", 5], ["🐄", "Sapi", "🌾", 0], ["🐑", "Domba", "🍀", 0], ["🐴", "Kuda", "🍎", 0], ["🐿️", "Tupai", "🌰", 1],
        ["🦌", "Rusa", "🍃", 1], ["🐢", "Kura-kura", "🥬", 5], ["🐒", "Monyet", "🍌", 4], ["🦜", "Burung Beo", "🌻", 4], ["🐸", "Katak", "🦟", 5], ["🦊", "Rubah", "🍇", 1], ["🐘", "Gajah", "🍉", 2], ["🦒", "Jerapah", "🌿", 2],
        ["🦓", "Zebra", "🌾", 2], ["🐧", "Penguin", "🐟", 3], ["🐨", "Koala", "🍃", 4], ["🦔", "Landak", "🐛", 1], ["🦏", "Badak", "🥬", 2], ["🦛", "Kuda Nil", "🍈", 5], ["🐻", "Beruang", "🍯", 1], ["🦘", "Kanguru", "🥕", 2],
        ["🦁", "Singa", "🍖", 2], ["🐯", "Harimau", "🥩", 4], ["🦭", "Anjing Laut", "🦐", 3], ["🐊", "Buaya", "🍗", 5], ["🦩", "Flamingo", "🦐", 5], ["🐼", "Panda Besar", "🎋", 4]]
    }),
    buku: buatDunia({
      id: "buku", sebut: "Buku", gambar: gbBuku, pergi: "Terbang ke", ikonPergi: "✈️", warnaKabut: ["#fef3c7", "#fcd9a0"], petaLangit: ["#fbbf24", "#fef3c7"], penghuni: ["✏️", "📎", "🖍️", "📐", "🖌️", "✂️", "📌", "📏"],
      teman: HEWAN.slice(10).concat(HEWAN.slice(0, 10)),
      kendaraan: `<path d="M2 34 L78 10 L46 64 L34 44Z" fill="#fff" stroke="#94a3b8" stroke-width="2" stroke-linejoin="round"/><path d="M34 44 L78 10 L38 60Z" fill="#cbd5e1"/>`,
      TEMA: [
        { id: "kuning", latar: "rak", naik: "🛴", hias: ["📕", "✏️", "📗"], laut: "#fdf0c4", tanah: "#fde68a", tua: "#d97706", pasir: "#fef3c7", jalan: "#fff", langit: ["#fcd34d", "#fffbeb"], dekor: ["pensil", "krayon", "tumpuk"] },
        { id: "biru", latar: "biru", naik: "🚲", hias: ["📘", "📐", "📘"], laut: "#dbeafe", tanah: "#93c5fd", tua: "#2563eb", pasir: "#dbeafe", jalan: "#fff", langit: ["#93c5fd", "#eff6ff"], dekor: ["tumpuk", "pensil", "krayon"] },
        { id: "merah", latar: "rak", naik: "🛹", hias: ["🖍️", "📕", "🖍️"], laut: "#fde2e4", tanah: "#fda4af", tua: "#e11d48", pasir: "#ffe4e6", jalan: "#fff", langit: ["#fda4af", "#fff1f2"], dekor: ["krayon", "tumpuk", "pensil"] },
        { id: "daun", latar: "hijau", naik: "🚜", hias: ["📗", "🌿", "📗"], laut: "#dcfce7", tanah: "#86efac", tua: "#16a34a", pasir: "#dcfce7", jalan: "#fff", langit: ["#86efac", "#f0fdf4"], dekor: ["pensil", "bunga", "tumpuk"] },
        { id: "ungu", latar: "ungu", naik: "🚁", hias: ["📓", "⭐", "📓"], laut: "#ede9fe", tanah: "#c4b5fd", tua: "#7c3aed", pasir: "#ede9fe", jalan: "#fff", langit: ["#c4b5fd", "#f5f3ff"], dekor: ["krayon", "bintang", "pensil"] }
      ]
    }),
    awan: buatDunia({
      id: "awan", sebut: "Awan", gambar: gbAwan, pergi: "Terbang ke", ikonPergi: "🎈", warnaKabut: ["#94a3b8", "#64748b"], petaLangit: ["#38bdf8", "#bae6fd"], penghuni: ["🎈", "🪁", "🐦", "☁️", "🦋", "🕊️", "🪂", "🌤️"],
      teman: [["🦄", "Unicorn"], ["🕊️", "Merpati"], ["🦋", "Kupu-kupu"], ["🦉", "Burung Hantu"], ["🐲", "Naga Kecil"], ["🦜", "Beo"], ["🐝", "Lebah"], ["🦅", "Elang"], ["🐑", "Domba Awan"], ["🦩", "Flamingo"], ["🧚", "Peri"], ["🦢", "Angsa"], ["🐞", "Kepik"], ["🐥", "Anak Ayam"], ["🦚", "Merak"], ["🐰", "Kelinci Bulan"], ["🐱", "Kucing Awan"], ["🐧", "Penguin Terbang"], ["🐻", "Beruang Awan"], ["🐘", "Gajah Balon"]],
      kendaraan: `<path d="M40 2 Q68 4 66 28 Q62 44 46 50 H34 Q18 44 14 28 Q12 4 40 2Z" fill="#f43f5e"/><path d="M40 2 Q52 6 50 28 Q48 44 44 50 H36 Q32 44 30 28 Q28 6 40 2Z" fill="#fde047"/><path d="M34 50 L32 58 M46 50 L48 58" stroke="#78350f" stroke-width="2"/><path d="M27 57 H53 L50 73 H30Z" fill="#b45309"/>`,
      TEMA: [
        { id: "cerah", latar: "langit", awan: "#fff", naik: "🎈", hias: ["☁️", "🌈", "☁️"], laut: "#7cc8f8", tanah: "#e0f2fe", tua: "#93c5fd", pasir: "#f0f9ff", jalan: "#fde68a", langit: ["#7dd3fc", "#f0f9ff"], dekor: ["awan", "bunga", "awan"] },
        { id: "gula", latar: "langit", awan: "#fce7f3", naik: "🎠", hias: ["🍭", "☁️", "🍬"], laut: "#f6b3d6", tanah: "#fbcfe8", tua: "#f472b6", pasir: "#fdf2f8", jalan: "#fff", langit: ["#f9a8d4", "#fdf2f8"], dekor: ["permen", "awan", "permen"] },
        { id: "senja", latar: "pagi", awan: "#ffedd5", naik: "🪂", hias: ["☁️", "🌅", "☁️"], laut: "#fdc18c", tanah: "#fed7aa", tua: "#fb923c", pasir: "#ffedd5", jalan: "#fff", langit: ["#fdba74", "#fff7ed"], dekor: ["awan", "bunga", "awan"] },
        { id: "mint", latar: "hijau", awan: "#d1fae5", naik: "🪁", hias: ["🍀", "☁️", "🍀"], laut: "#86e0c2", tanah: "#a7f3d0", tua: "#34d399", pasir: "#ecfdf5", jalan: "#fff", langit: ["#6ee7b7", "#ecfdf5"], dekor: ["bunga", "awan", "pohon"] },
        { id: "malamAwan", latar: "malam", awan: "#c7d2fe", naik: "🦉", hias: ["🌙", "⭐", "☁️"], laut: "#8b93f0", tanah: "#a5b4fc", tua: "#6366f1", pasir: "#e0e7ff", jalan: "#fef9c3", langit: ["#a5b4fc", "#eef2ff"], dekor: ["bintang", "awan", "bintang"] }
      ]
    }),
    angkasa: buatDunia({
      id: "angkasa", sebut: "Planet", gambar: gbPlanet, pergi: "Meluncur ke", ikonPergi: "🚀", warnaKabut: ["#4c3a8f", "#2e2166"], petaLangit: ["#1e1b4b", "#312e81"], penghuni: ["⭐", "☄️", "🛰️", "🌟", "🛸", "✨", "🌠", "🌙"],
      teman: [["👽", "Alien Hijau"], ["🤖", "Robot"], ["🐱", "Kucing Bulan"], ["👾", "Monster Ungu"], ["🐶", "Anjing Astronot"], ["🐹", "Hamster Bintang"], ["🦊", "Rubah Mars"], ["🐸", "Katak Galaksi"], ["🐰", "Kelinci Bulan"], ["🦉", "Burung Hantu Malam"], ["🐙", "Gurita Angkasa"], ["🐻", "Beruang Kutub Bintang"], ["🐲", "Naga Komet"], ["🐧", "Penguin Pluto"], ["🦖", "Dino Saturnus"], ["🐼", "Panda Orbit"], ["🦁", "Singa Matahari"], ["🐢", "Kura-kura Nebula"], ["🦄", "Unicorn Kosmos"], ["🐵", "Monyet Roket"]],
      kendaraan: `<g transform="rotate(35 40 38)"><path d="M32 60 Q40 78 48 60Z" fill="#fb923c"/><path d="M28 40 L16 58 L30 56Z M52 40 L64 58 L50 56Z" fill="#ef4444"/><path d="M40 0 Q58 18 54 58 H26 Q22 18 40 0Z" fill="#f8fafc"/><path d="M40 0 Q49 9 52 20 H28 Q31 9 40 0Z" fill="#ef4444"/></g>`,
      TEMA: [
        { id: "mars", latar: "planet", naik: "🚙", hias: ["⭐", "🪐", "✨"], laut: "#3b2f7d", tanah: "#fb923c", tua: "#c2410c", pasir: "#fde68a", jalan: "#fed7aa", langit: ["#818cf8", "#ffedd5"], dekor: ["kawah", "batu", "kawah"] },
        { id: "biruP", latar: "planet", naik: "🛸", hias: ["✨", "🌍", "⭐"], laut: "#27327a", tanah: "#60a5fa", tua: "#1d4ed8", pasir: "#bae6fd", jalan: "#dbeafe", langit: ["#818cf8", "#dbeafe"], dekor: ["kristal", "bintang", "kawah"] },
        { id: "hijauP", latar: "planet", naik: "🚀", hias: ["⭐", "👾", "✨"], laut: "#2b2a6b", tanah: "#4ade80", tua: "#15803d", pasir: "#fef08a", jalan: "#dcfce7", langit: ["#a78bfa", "#dcfce7"], dekor: ["jamur", "kawah", "kristal"] },
        { id: "pinkP", latar: "planet", naik: "🛸", hias: ["🌟", "🍭", "🌟"], laut: "#45297a", tanah: "#f472b6", tua: "#be185d", pasir: "#fbcfe8", jalan: "#fce7f3", langit: ["#a78bfa", "#fce7f3"], dekor: ["permen", "bintang", "kawah"] },
        { id: "bulan", latar: "planet", naik: "🚙", hias: ["🌍", "⭐", "🛰️"], laut: "#262655", tanah: "#cbd5e1", tua: "#64748b", pasir: "#f1f5f9", jalan: "#f8fafc", langit: ["#818cf8", "#e2e8f0"], dekor: ["kawah", "batu", "bintang"] }
      ]
    }),
    arena: buatDunia({
      id: "arena", sebut: "Arena", gambar: gbArena, pergi: "Melaju ke", ikonPergi: "🏎️", warnaKabut: ["#cbd5e1", "#94a3b8"], petaLangit: ["#f59e0b", "#fde68a"], jalan: true, penghuni: ["🌳", "🏠", "🌲", "⛽", "🌻", "🏢", "🌴", "🚏"],
      teman: HEWAN.slice(5).concat(HEWAN.slice(0, 5)), ikon: ["🏁", "🏆"],
      kendaraan: `<path d="M4 44 Q6 34 20 34 L32 22 H52 L62 34 Q76 36 76 50 V56 H4Z" fill="#ef4444"/><path d="M34 26 H50 L57 34 H27Z" fill="#bae6fd"/><path d="M4 48 H76" stroke="#fff" stroke-width="4"/>${roda(20, 57, 9)}${roda(60, 57, 9)}`,
      kata: { misi: nm => `Balapan final!`, buka: nm => `${nm} menunggu di garis akhir.`, minta: nm => `Aku ${nm}! Yuk selesaikan semua balapan!`, makasih: nm => `${nm} bangga padamu!`, hore: nm => `${nm} bersorak untukmu!`, ikut: nm => `${nm} jadi pendukungmu!` },
      TEMA: [
        { id: "kota", latar: "kotak", naik: "🏎️", hias: ["🏢", "🌳", "🏠"], laut: "#a7d98a", tanah: "#a3e635", tua: "#65a30d", pasir: "#ecfccb", jalan: "#94a3b8", langit: ["#93c5fd", "#f1f5f9"], dekor: ["kerucut", "ban", "bendera"] },
        { id: "hutan", latar: "hutan", naik: "🏎️", hias: ["🌳", "🍄", "🌲"], laut: "#6fcf80", tanah: "#4ade80", tua: "#15803d", pasir: "#d9f99d", jalan: "#94a3b8", langit: ["#86efac", "#ecfccb"], dekor: ["cemara", "ban", "kerucut"] },
        { id: "pantai", latar: "pantai", naik: "🏎️", hias: ["🌴", "🦀", "⛱️"], laut: "#f6dd8f", tanah: "#fde68a", tua: "#f59e0b", pasir: "#fef3c7", jalan: "#94a3b8", langit: ["#67e8f9", "#fef9c3"], dekor: ["palem", "bendera", "payung"] },
        { id: "salju", latar: "salju", naik: "🏎️", hias: ["⛄", "❄️", "🌲"], laut: "#cfe6f5", tanah: "#f1f8ff", tua: "#a9cfe8", pasir: "#dbeafe", jalan: "#94a3b8", langit: ["#a5d8ff", "#eff8ff"], dekor: ["cemaraSalju", "kerucut", "batuSalju"] },
        { id: "angkasaA", latar: "malam", naik: "🏎️", hias: ["🌙", "⭐", "🪐"], laut: "#9b8cf0", tanah: "#a78bfa", tua: "#6d28d9", pasir: "#c4b5fd", jalan: "#475569", langit: ["#818cf8", "#e0e7ff"], dekor: ["kristal", "bendera", "bintang"] }
      ]
    }),
    // tiap tema = satu toko di data-warung.js (id sama); tenda, dinding, atap juga dipakai layar warungnya
    pasar: buatDunia({
      id: "pasar", sebut: "Toko", gambar: gbToko, temaDi: warungToko, pergi: "Mampir ke", ikonPergi: "🛒", temanTampak: true, warnaKabut: ["#cbd5e1", "#94a3b8"], petaLangit: ["#fb923c", "#fed7aa"],
      penghuni: ["🌳", "⛲", "🌷", "🏠", "🌲", "🚲", "🌻", "🏡"], teman: HEWAN.slice(3, 25).concat(HEWAN.slice(0, 3)), ikon: ["🧺", "💰"],
      kendaraan: `<path d="M4 18 H14 L24 52 H68" stroke="#475569" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M17 26 H76 L68 48 H23Z" fill="#fbbf24"/><path d="M19 33 H73 M21 40 H71 M34 26 L37 48 M48 26 V48 M61 26 L57 48" stroke="#b45309" stroke-width="2.500"/>${roda(31, 62, 7)}${roda(62, 62, 7)}`,
      kata: { misi: nm => `Bantu ${nm} berjualan!`, buka: nm => `${nm} butuh bantuan di tokonya.`, minta: nm => `Aku ${nm}! Tokoku ramai sekali. Selesaikan semua level dulu!`, makasih: nm => `${nm} senang sekali! Dagangannya laris!`, hore: nm => `Dagangan ${nm} laris manis!`, ikut: nm => `${nm} jadi pelanggan setiamu!` },
      TEMA: [
        ["buah", "kotak", "🛵", ["🍎", "🌳", "🍌"], "#a8dd8f", "#86efac", "#16a34a", ["#bbf7d0", "#f0fdf4"], ["pohon", "bunga", "pohon"], ["#ef4444", "#fff"], "#fef3c7", "#15803d"],
        ["sayur", "hijau", "🚜", ["🥕", "🌿", "🌽"], "#b7d98b", "#bef264", "#65a30d", ["#d9f99d", "#f7fee7"], ["bunga", "pohon", "jamur"], ["#22c55e", "#fff"], "#ecfccb", "#a16207"],
        ["roti", "pagi", "🚲", ["🍩", "🏠", "🍪"], "#f7d49a", "#fed7aa", "#ea580c", ["#fdba74", "#fff7ed"], ["bunga", "permen", "bunga"], ["#f472b6", "#fff"], "#fff1f2", "#9d174d"],
        ["makanan", "kotak", "🛵", ["🍜", "🌳", "🍚"], "#f3c6a5", "#fcd34d", "#d97706", ["#fcd34d", "#fffbeb"], ["pohon", "batu", "pohon"], ["#f97316", "#fff7ed"], "#fef9c3", "#b91c1c"],
        ["mainan", "langit", "🛴", ["🎈", "☁️", "🪁"], "#b5d4f7", "#93c5fd", "#2563eb", ["#93c5fd", "#eff6ff"], ["permen", "bintang", "permen"], ["#3b82f6", "#fde047"], "#e0f2fe", "#7c3aed"],
        ["sekolah", "rak", "🚲", ["📘", "🌳", "✏️"], "#f6dd8f", "#fde68a", "#ca8a04", ["#fde68a", "#fefce8"], ["pensil", "krayon", "tumpuk"], ["#facc15", "#1d4ed8"], "#dbeafe", "#1e40af"],
        ["baju", "ungu", "🛵", ["👗", "🌷", "🧢"], "#dcc7f5", "#d8b4fe", "#9333ea", ["#d8b4fe", "#faf5ff"], ["bunga", "kristal", "bunga"], ["#a855f7", "#fff"], "#fae8ff", "#6b21a8"],
        ["musik", "malam", "🚙", ["🎵", "⭐", "🎶"], "#a9aef2", "#a5b4fc", "#4f46e5", ["#a5b4fc", "#eef2ff"], ["bintang", "kristal", "bintang"], ["#4f46e5", "#fbbf24"], "#e0e7ff", "#312e81"],
        ["burger", "gurun", "🛹", ["🍔", "🌵", "🍟"], "#f5c98b", "#fdba74", "#c2410c", ["#fdba74", "#fff7ed"], ["kaktus", "batu", "kaktus"], ["#dc2626", "#fde047"], "#fef3c7", "#7f1d1d"],
        ["eskrim", "salju", "🛷", ["🍦", "❄️", "🍧"], "#bfe6f5", "#cffafe", "#06b6d4", ["#a5f3fc", "#ecfeff"], ["cemaraSalju", "batuSalju", "permen"], ["#06b6d4", "#fff"], "#fce7f3", "#0e7490"],
        ["sate", "pantai", "🚲", ["🍡", "🌴", "🍓"], "#f3dd9b", "#fde68a", "#f59e0b", ["#67e8f9", "#fefce8"], ["palem", "payung", "palem"], ["#14b8a6", "#fff"], "#fef9c3", "#0f766e"]
      ].map(([id, latar, naik, hias, laut, tanah, tua, langit, dekor, tenda, dinding, atap]) => ({ id, latar, naik, hias, laut, tanah, tua, langit, dekor, tenda, dinding, atap, pasir: "#f5e6c8", jalan: "#e7dcc8" }))
    })
  };
})();
