// =====================================================================
// GAMBAR DUNIA PULAU (dipakai pulau.js). Semua digambar dengan SVG, tanpa file gambar.
// PP.duniaPulau.tema(p)          -> warna dan nama dunia pulau ke-p (8 dunia, berulang)
// PP.duniaPulau.pulau(p)         -> gambar pulau untuk peta (dunia x bangunan = 40 kombinasi)
// PP.duniaPulau.dalam(p, w, h, titik) -> pemandangan di dalam pulau, titik = posisi level
// =====================================================================
PP.duniaPulau = (() => {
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
  const tema = p => TEMA[(p - 1) % TEMA.length];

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

  function pulau(p) {
    const t = tema(p), g = BANGUNAN[(p - 1) % BANGUNAN.length], [d1, d2, d3] = t.dekor;
    return `<svg viewBox="0 0 200 142" aria-hidden="true">
      <ellipse cx="100" cy="106" rx="97" ry="30" fill="#fff" opacity=".28"/><ellipse cx="100" cy="105" rx="90" ry="26" fill="#fff" opacity=".4"/>
      <path d="M16 99 Q20 132 100 134 Q180 132 184 99Z" fill="${t.id === "langit" || t.id === "malam" ? t.tua : "#c2894f"}"/>
      <ellipse cx="100" cy="99" rx="84" ry="24" fill="${t.pasir}"/>
      ${LATAR[t.id]()}
      <ellipse cx="100" cy="93" rx="70" ry="18" fill="${t.tanah}"/><path d="M34 97 Q60 114 100 111 Q144 113 167 96 Q150 108 100 107 Q56 108 34 97Z" fill="${t.tua}" opacity=".5"/>
      ${b(d1, 48, 98, 0.92)}${di(103, 95, 1.02, g)}${b(d3, 151, 97, 0.86)}${b(d2, 76, 107, 0.6)}
    </svg>`;
  }
  // awan penutup pulau yang masih terkunci
  const kabut = `<svg viewBox="0 0 200 142" aria-hidden="true"><g fill="#fff"><g opacity=".93"><circle cx="46" cy="88" r="25"/><circle cx="78" cy="72" r="31"/><circle cx="118" cy="70" r="33"/><circle cx="154" cy="88" r="26"/><rect x="24" y="82" width="154" height="36" rx="18"/></g><g fill="#dbeafe"><circle cx="70" cy="106" r="13"/><circle cx="132" cy="106" r="15"/></g></g></svg>`;

  // jalur halus melewati titik-titik
  function lengkung(titik) {
    let d = `M${titik[0][0]} ${titik[0][1]}`;
    for (let i = 1; i < titik.length; i++) {
      const [x0, y0] = titik[i - 1], [x1, y1] = titik[i], m = (y0 + y1) / 2;
      d += ` C${x0} ${m} ${x1} ${m} ${x1} ${y1}`;
    }
    return d;
  }
  function dalam(p, w, h, titik) {
    const t = tema(p), [d1, d2, d3] = t.dekor, cakrawala = Math.round(h * 0.24), S = Math.max(1, Math.min(1.5, w / 330));
    const k = w / 200;
    let hiasan = "";
    // hiasan di sisi yang kosong dari tiap titik level
    titik.slice(0, 4).forEach(([x, y], i) => {
      const kiri = x > w / 2;
      hiasan += b([d1, d3, d2, d1][i], kiri ? w * 0.13 : w * 0.88, y + 20, S * 1.25) + b([d2, d1, d3, d2][i], kiri ? w * 0.3 : w * 0.7, y + 34, S * 0.72);
    });
    return `<svg class="pd-latar" width="${w}" height="${h + 80}" viewBox="0 0 ${w} ${h + 80}" aria-hidden="true">
      <g transform="translate(0 ${cakrawala - 84 * k * 0.9}) scale(${k} ${k * 0.9})" opacity=".85">${LATAR[t.id]()}</g>
      <path d="M0 ${cakrawala} Q${w * 0.25} ${cakrawala - 26} ${w * 0.5} ${cakrawala - 6} T${w} ${cakrawala - 10} V${h + 80} H0Z" fill="${t.tanah}"/>
      <path d="M0 ${h * 0.5} Q${w * 0.4} ${h * 0.42} ${w} ${h * 0.55} V${h * 0.62} Q${w * 0.5} ${h * 0.5} 0 ${h * 0.6}Z M0 ${h * 0.86} Q${w * 0.6} ${h * 0.76} ${w} ${h * 0.9} V${h + 80} H0Z" fill="${t.tua}" opacity=".28"/>
      <path d="${lengkung([[titik[0][0], h + 120]].concat(titik))}" fill="none" stroke="${t.tua}" stroke-width="42" stroke-linecap="round" opacity=".45"/>
      <path d="${lengkung([[titik[0][0], h + 120]].concat(titik))}" fill="none" stroke="${t.jalan}" stroke-width="33" stroke-linecap="round"/>
      ${hiasan}</svg>`;
  }
  return { tema, pulau, kabut, dalam, lengkung };
})();
