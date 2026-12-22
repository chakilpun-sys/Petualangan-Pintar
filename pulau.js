// =====================================================================
// MESIN PULAU (dipakai bersama; pemakai pertama: Hitung Ceria)
// Susunan: Pulau -> Level -> Soal.
// - 1 pulau = 5 level, 1 level = 10 soal (ubah di PP.SOAL_PER_LEVEL).
// - Level terbuka berurutan. Pulau berikutnya terbuka setelah semua level pulau ini selesai.
// - Soal yang sempat salah muncul lagi di akhir level. Level selesai setelah semua terjawab benar.
// - Selesai level = checkpoint (tersimpan). Level tidak pernah turun.
//
// Cara pakai di sebuah game:
//   const P = PP.pulau({ id, info(p), buat(p, l, n), tampil(soal, el, api), kenalan(p, el) });
//   PP.daftar({ id, pulau: P, start: P.start, stop: P.stop, ... });
//     info(p)      -> { nama, icon, baru }   baru = pulau pertama dari sebuah materi
//     buat(p,l,n)  -> n soal (data biasa, supaya bisa diulang)
//     tampil(...)  -> menggambar soal; panggil api.benar({say,text}) atau api.salah(tombol, ucapan)
//     kenalan(p,el)-> menggambar contoh materi baru, mengembalikan kalimat yang diucapkan
//     Soal yang diulang membawa tanda ulang: true (game boleh memberi bantuan lebih).
// Sisi permainan: tiap pulau menyimpan satu teman hewan. Level 1-4 = Panda berjalan menuju teman,
// level 5 = membuka gembok kandangnya. Pulau tamat = teman ikut berpetualang + peti hadiah.
// Layar: peta laut yang digulir (pulau 1 paling bawah) -> masuk pulau (jalan setapak 5 level) -> soal.
// Yang disimpan: S.pulau[id] = { selesai, lihat }  selesai = jumlah level selesai,
//                lihat = pulau terakhir tempat perahu Panda berhenti di peta (untuk animasi berlayar).
// =====================================================================
PP.LEVEL_PER_PULAU = 5;
PP.SOAL_PER_LEVEL = 10;

PP.pulau = def => {
  const LPP = PP.LEVEL_PER_PULAU, SPL = PP.SOAL_PER_LEVEL, S = PP.state;
  const TEMAN = [["🐰", "Kelinci"], ["🐢", "Kura-kura"], ["🦊", "Rubah"], ["🐨", "Koala"], ["🐧", "Penguin"], ["🦁", "Singa"], ["🐘", "Gajah"], ["🦒", "Jerapah"],
    ["🐵", "Monyet"], ["🐬", "Lumba-lumba"], ["🦉", "Burung Hantu"], ["🐯", "Harimau"], ["🐿️", "Tupai"], ["🦔", "Landak"], ["🐸", "Katak"], ["🦄", "Unicorn"],
    ["🐲", "Naga"], ["🦜", "Beo"], ["🐙", "Gurita"], ["🦭", "Anjing Laut"], ["🦘", "Kanguru"], ["🐹", "Hamster"], ["🦩", "Flamingo"], ["🐳", "Paus"],
    ["🦓", "Zebra"], ["🐻", "Beruang"], ["🦥", "Kungkang"], ["🦚", "Merak"], ["🐮", "Sapi"], ["🦖", "Dinosaurus"]];
  const D = PP.duniaPulau;                                    // gambar dan warna dunia (pulau-gambar.js)
  const KULIT = ["", "", "kulit-balon", "kulit-gelembung", "kulit-permen", "kulit-gembok"];   // tampilan tombol jawaban per level
  let stage, tok, kembali = null, main = null;

  const data = () => {
    const d = S.pulau[def.id] || (S.pulau[def.id] = { selesai: 0 });
    if (!Number.isInteger(d.selesai) || d.selesai < 0) d.selesai = 0;       // simpanan rusak tidak boleh mengunci game
    return d;
  };
  const teman = p => TEMAN[(p - 1) % TEMAN.length];
  const urutan = (p, l) => (p - 1) * LPP + l;                 // nomor urut level dari awal permainan
  const kini = () => ({ p: Math.floor(data().selesai / LPP) + 1, l: (data().selesai % LPP) + 1 });
  const terbuka = (p, l = 1) => urutan(p, l) <= data().selesai + 1;
  const beres = (p, l) => urutan(p, l) <= data().selesai;
  const beresDi = p => Math.max(0, Math.min(LPP, data().selesai - (p - 1) * LPP));

  function layar(kelas, balik, dunia) {
    document.body.dataset.dunia = dunia;                      // mengganti warna langit dan bukit seluruh layar
    tok = PP.newRound();
    PP.hush();
    kembali = balik;
    stage.innerHTML = "";
    stage.className = "stage stage-" + def.id + " " + kelas;
    stage.scrollTop = 0;
  }
  function goyang(b) {
    b.classList.remove("shake");
    void b.offsetWidth;
    b.classList.add("shake");
  }

  // ---------------- LAYAR 1: PETA LAUT ----------------
  const JARAK = 196, KAKI = 205, PUNCAK = 150;                // jarak antar pulau, ruang di bawah dan di atas peta
  const PERAHU = `<svg viewBox="0 0 80 74" aria-hidden="true"><path d="M44 4 V50" stroke="#92400e" stroke-width="4"/><path d="M48 6 Q76 22 72 46 H48Z" fill="#fff"/><path d="M48 24 Q62 22 74 34 L73 41 H48Z" fill="#fb7185"/><path d="M6 50 H76 Q70 70 56 70 H26 Q12 70 6 50Z" fill="#f97316"/><path d="M6 50 H76 L74 56 H8Z" fill="#fdba74"/></svg>`;
  function peta() {
    layar("pm", null, "peta");
    main = null;
    const k = kini(), d = data(), awal = d.selesai === 0;
    const berlayar = d.lihat && d.lihat === k.p - 1;          // baru saja menamatkan satu pulau
    const dari = berlayar ? k.p - 1 : k.p;
    d.lihat = k.p;
    PP.save();

    const gulir = PP.el("div", "pm-gulir"), laut = PP.el("div", "pm-laut");
    gulir.appendChild(laut);
    const go = PP.el("button", "pl-main", `<span>▶</span><div><b>${awal ? "Mulai Main" : "Lanjutkan"}</b><small>Pulau ${k.p} · Level ${k.l}</small></div>`);
    PP.tap(go, () => { PP.sfx.pop(); mulai(k.p, k.l); });
    stage.append(gulir, go);

    const W = gulir.clientWidth || 390, akhir = Math.max(10, k.p + 5), H = KAKI + PUNCAK + (akhir - 1) * JARAK, L = Math.min(214, W * 0.54);
    const posX = p => W * [0.3, 0.69, 0.36, 0.71, 0.29, 0.64][(p - 1) % 6], posY = p => H - KAKI - (p - 1) * JARAK;
    laut.style.height = H + "px";
    // warna air berganti pelan mengikuti dunia tiap pulau
    laut.style.background = `linear-gradient(to top, ${Array.from({ length: akhir }, (_, i) => `${D.tema(i + 1).laut} ${Math.round(((H - posY(i + 1)) / H) * 1000) / 10}%`).join(", ")})`;
    const semua = Array.from({ length: akhir }, (_, i) => [posX(i + 1), posY(i + 1)]);
    let isi = `<svg class="pm-jalur" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="${D.lengkung(semua)}" stroke="#fff" opacity=".55"/>` +
      (k.p > 1 ? `<path d="${D.lengkung(semua.slice(0, k.p))}" stroke="#fde047"/>` : "") + `</svg>`;
    // penghuni laut di sisi yang kosong
    const IKAN = ["🐠", "🐋", "🐡", "🐬", "🦈", "🐙", "🐟", "🦑"];
    for (let p = 1; p <= akhir; p++) isi += `<i class="pm-ikan" style="left:${posX(p) > W / 2 ? 9 : 80}%;top:${posY(p) - 26}px;animation-delay:-${p % 5}s">${IKAN[p % IKAN.length]}</i>`;
    laut.innerHTML = isi;

    for (let p = 1; p <= akhir; p++) {
      const inf = def.info(p), n = beresDi(p), buka = terbuka(p), tamat = n >= LPP;
      const el = PP.el("button", "pm-pulau" + (buka ? "" : " kunci") + (tamat ? " tamat" : "") + (p === k.p ? " kini" : ""));
      el.style.cssText = `width:${L}px;left:${posX(p) - L / 2}px;top:${posY(p) - L * 0.42}px`;
      let titik = "";
      for (let i = 0; i < LPP; i++) titik += `<i class="${i < n ? "on" : ""}"></i>`;
      el.innerHTML = `<span class="pm-gbr">${D.pulau(p)}${tamat ? `<em>${teman(p)[0]}</em>` : ""}${!buka || (berlayar && p === k.p) ? `<span class="pm-kabut${buka ? " pergi" : ""}">${D.kabut}</span>` : ""}${buka ? "" : `<em class="pm-gembok">🔒</em>`}</span>` +
        `<span class="pm-papan"><b>Pulau ${p}${tamat ? " ✅" : ""}</b><small>${inf.icon} ${inf.nama}</small>${buka ? `<span class="pl-titik">${titik}</span>` : ""}</span>`;
      PP.tap(el, () => {
        if (buka) { PP.sfx.pop(); dalamPulau(p); return; }
        PP.sfx.tap(); goyang(el);
        PP.setGuide("normal", `Selesaikan Pulau ${p - 1} dulu`);
        PP.speak(`Pulau ${p} masih terkunci. Selesaikan pulau ${p - 1} dulu yuk!`);
      });
      laut.appendChild(el);
    }
    laut.appendChild(PP.el("div", "pm-ujung", D.kabut));

    // perahu Panda (dan teman terakhir) di samping pulau tujuan
    const perahu = PP.el("div", "pm-perahu", `<u>🐼</u>${k.p > 1 ? `<em>${teman(k.p - 1)[0]}</em>` : ""}${PERAHU}`);
    const labuh = p => { perahu.style.left = (posX(p) > W / 2 ? posX(p) - L * 0.72 : posX(p) + L * 0.36) + "px"; perahu.style.top = posY(p) + 6 + "px"; };
    const lihat = (p, halus) => gulir.scrollTo({ top: posY(p) - gulir.clientHeight * 0.5, behavior: halus ? "smooth" : "auto" });
    labuh(dari);
    laut.appendChild(perahu);
    lihat(dari);
    PP.renderTop();
    if (berlayar) {
      const t = tok;
      setTimeout(() => {
        if (!PP.alive(t)) return;
        perahu.classList.add("jalan");
        labuh(k.p); lihat(k.p, true);
        PP.sfx.zing && PP.sfx.zing();
      }, 900);
      PP.prompt(`Berlayar ke Pulau ${k.p}!`, `Yuk berlayar ke pulau ${k.p}!`);
    } else PP.prompt(awal ? "Yuk berlayar ke Pulau 1!" : "Lanjutkan, atau pilih pulau!", awal ? "Yuk mulai petualangan dari pulau satu!" : "Lanjutkan petualanganmu, atau pilih pulau!");
  }

  // ---------------- LAYAR 2: DI DALAM PULAU ----------------
  function dalamPulau(p) {
    layar("pd", peta, D.tema(p).id);
    main = { p, l: 0, layar: "level" };
    const inf = def.info(p), [emo, nm] = teman(p), bebas = beresDi(p) >= LPP;
    const dunia = PP.el("div", "pd-dunia");
    stage.append(dunia);
    PP.renderTop();
    const w = dunia.clientWidth || 390, h = dunia.clientHeight || 560;
    const titik = [[0.34, 0.88], [0.68, 0.735], [0.33, 0.59], [0.67, 0.445], [0.42, 0.3]].map(([x, y]) => [Math.round(x * w), Math.round(y * h)]);
    dunia.innerHTML = D.dalam(p, w, h, titik);
    dunia.append(PP.el("div", "pd-papan", `${inf.icon} ${inf.nama}`));
    let siap = 0;
    for (let l = 1; l <= LPP; l++) {
      const ok = beres(p, l), buka = terbuka(p, l), sekarang = buka && !ok, [x, y] = titik[l - 1];
      if (sekarang) siap = l;
      const el = PP.el("button", "pd-level" + (ok ? " beres" : sekarang ? " kini" : " kunci"), `<b>${l}</b><span>${ok ? "⭐" : sekarang ? "▶" : "🔒"}</span>`);
      el.setAttribute("aria-label", `Level ${l}`);
      el.style.left = x + "px"; el.style.top = y + "px";
      PP.tap(el, () => {
        if (buka) { PP.sfx.pop(); mulai(p, l); return; }
        PP.sfx.tap(); goyang(el);
        PP.setGuide("normal", `Selesaikan Level ${l - 1} dulu`);
        PP.speak(`Level ${l} masih terkunci. Selesaikan level ${l - 1} dulu yuk!`);
      });
      dunia.appendChild(el);
    }
    // teman di kandang (atau sudah bebas) di ujung jalan, Panda di level sekarang
    const [tx, ty] = titik[LPP - 1], kandang = PP.el("button", "pd-kandang" + (bebas ? " bebas" : ""), `<span>${emo}</span>${bebas ? "" : "<i></i>"}`);
    kandang.setAttribute("aria-label", nm);
    kandang.style.left = tx + w * 0.27 + "px"; kandang.style.top = ty + "px";
    PP.tap(kandang, () => { PP.sfx.pop(); goyang(kandang); PP.speak(bebas ? `${nm} senang sekali! Terima kasih sudah menolong!` : `Tolong aku! Aku ${nm}. Selesaikan semua level dulu!`); });
    dunia.appendChild(kandang);
    if (siap) {
      const [x, y] = titik[siap - 1], pd = PP.el("div", "pd-panda", `🐼`);
      pd.style.left = x + (x > w / 2 || siap === LPP ? -72 : 72) + "px"; pd.style.top = y + "px";
      dunia.appendChild(pd);
      PP.prompt(siap === LPP ? `Selamatkan ${nm}!` : `Yuk main Level ${siap}!`, siap === LPP ? `Level terakhir! Yuk selamatkan ${nm}!` : siap === 1 ? `Pulau ${p}. Ada ${nm} yang perlu ditolong. Yuk main level satu!` : `Yuk main level ${siap}!`);
    } else PP.prompt("Sudah selesai! Main lagi?", `Pulau ${p} sudah selesai. Mau main lagi?`);
  }

  // ---------------- LAYAR 3: BERMAIN ----------------
  function mulai(p, l) {
    main = { p, l, layar: "main", antre: def.buat(p, l, SPL), total: SPL, benar: 0, ulangan: beres(p, l) };
    if (l === 1 && def.info(p).baru) return kenalan(p);
    soal();
  }
  function kenalan(p) {
    layar("pl-layar pl-kenalan", () => dalamPulau(p), D.tema(p).id);
    const inf = def.info(p), kotak = PP.el("div", "pl-contoh");
    kotak.append(PP.el("b", "pl-contoh-judul", `${inf.icon} ${inf.nama}`));
    const kata = def.kenalan(p, kotak);
    const b = PP.el("button", "pl-tombol utama", "Siap, mulai! ▶");
    PP.tap(b, () => { PP.sfx.pop(); soal(); });
    stage.append(kotak, b);
    PP.renderTop();
    PP.prompt("Yuk lihat contohnya dulu!", kata);
  }
  function soal() {
    const m = main, q = m.antre[0];
    layar(KULIT[m.l] || "", () => dalamPulau(m.p), D.tema(m.p).id);
    PP.renderTop();
    const jalur = lintasan(m), t = tok;
    stage.append(jalur);
    let salah = false, tutup = false, jeda = 0;
    def.tampil(q, stage, {
      // sesudah salah ada jeda pendek, supaya petunjuk sempat didengar dan tidak asal ketuk
      hidup: () => PP.alive(t) && !tutup && Date.now() > jeda,
      benar(o = {}) {
        if (tutup || !PP.alive(t)) return;
        tutup = true;
        m.antre.shift();
        if (salah) {
          m.antre.push(Object.assign({}, q, { ulang: true }));   // diulang di akhir level
          PP.solved({ say: o.say, text: o.text, next: lanjut });
        } else {
          m.benar++;
          maju(jalur, m);
          PP.correct({ say: o.say, text: o.text, next: lanjut, stars: m.ulangan ? 0 : 1 });
        }
      },
      salah(btn, say) {
        if (tutup || !PP.alive(t)) return;
        jeda = Date.now() + 900;
        if (btn) goyang(btn);
        if (!salah) { salah = true; m.pernahSalah = true; PP.wrong({ say }); }
        else { PP.sfx.wrong(); if (say) PP.speak(say); }
      }
    });
  }
  // Jalur perjalanan di atas soal: posisi Panda = jumlah soal yang sudah benar
  function lintasan(m) {
    const [emo] = teman(m.p), ikut = m.p > 1 ? teman(m.p - 1)[0] : "";
    const e = PP.el("div", "pl-lintas " + D.tema(m.p).id + (m.l === LPP ? " kandang" : ""));
    if (m.l === LPP) {
      let g = "";
      for (let i = 0; i < m.total; i++) g += `<i class="${i < m.benar ? "buka" : ""}">${i < m.benar ? "🔓" : "🔒"}</i>`;
      e.innerHTML = `<span class="pl-tawan">${emo}</span><div>${g}</div><span class="pl-tawan">🐼</span>`;
    } else {
      const { naik, hias } = D.tema(m.p);
      e.innerHTML = `<em>${hias.map(x => `<i>${x}</i>`).join("")}</em><b class="pl-jalur"></b><span class="pl-tuju">${m.l === LPP - 1 ? emo : "🚩"}</span><span class="pl-jln"><span class="pl-naik">${naik}</span><u>🐼</u>${ikut}</span>`;
      e.style.setProperty("--maju", m.benar / m.total);
    }
    return e;
  }
  function maju(e, m) {
    if (m.l === LPP) {
      const g = e.querySelectorAll("i")[m.benar - 1];
      g.textContent = "🔓"; g.classList.add("buka", "baru");
      e.querySelector(".pl-tawan").classList.add("senang");
    } else {
      e.style.setProperty("--maju", m.benar / m.total);
      e.classList.add("lari");
    }
    PP.sfx.zing && PP.sfx.zing();
  }
  function lanjut() {
    if (main.antre.length) soal();
    else selesai();
  }

  // ---------------- LAYAR 4: BERHASIL + CHECKPOINT ----------------
  function selesai() {
    const { p, l, pernahSalah } = main, d = data();
    const baru = urutan(p, l) === d.selesai + 1, pulauTamat = l === LPP;
    if (baru) d.selesai++;
    else PP.addStar(1);                                       // main ulang level lama: cukup 1 bintang
    const hadiah = baru && pulauTamat ? PP.stikerEmas() : null;
    PP.save();
    layar("pl-layar pl-hasil", () => dalamPulau(p), D.tema(p).id);
    main = { p, l, layar: "hasil" };
    const np = pulauTamat ? p + 1 : p, nl = pulauTamat ? 1 : l + 1;
    const kotak = PP.el("div", "pl-kartu");
    kotak.innerHTML =
      `<div class="pl-besar">${pulauTamat ? teman(p)[0] : "🏅"}</div>` +
      `<h2>${pulauTamat ? `Pulau ${p} Selesai!` : `Level ${l} Berhasil!`}</h2>` +
      `<p>${pernahSalah ? "Kamu pantang menyerah, semua soal terjawab!" : "Hebat, semua soal langsung benar!"}</p>` +
      `<div class="pl-cek">✅ Checkpoint tersimpan</div>` +
      (pulauTamat ? `<div class="pl-buka">${teman(p)[1]} ikut berpetualang!</div>` : "") +
      (baru && pulauTamat ? `<div class="pl-buka">🔓 Pulau ${np} terbuka!</div>` : "");
    if (hadiah) {
      const peti = PP.el("button", "pl-peti", `<span>🎁</span> Ketuk hadiahnya!`);
      PP.tap(peti, () => {
        if (peti.classList.contains("buka")) return;
        peti.classList.add("buka");
        peti.innerHTML = `<span>${hadiah.emo}</span> Stiker emas: ${hadiah.nama}`;
        PP.sfx.levelup(); PP.confetti(120);
        PP.speak(`Wah! Kamu dapat stiker emas ${hadiah.nama}!`);
      });
      kotak.append(peti);
    }
    const maju = PP.el("button", "pl-tombol utama", baru && pulauTamat ? `Berlayar ke Pulau ${np} ⛵` : `Lanjut ke ${pulauTamat ? "Pulau " + np : "Level " + nl} ▶`);
    PP.tap(maju, () => { PP.sfx.pop(); if (baru && pulauTamat) peta(); else mulai(np, nl); });
    const baris = PP.el("div", "pl-baris");
    const ulang = PP.el("button", "pl-tombol", "🔁 Main lagi");
    PP.tap(ulang, () => { PP.sfx.tap(); mulai(p, l); });
    const kePeta = PP.el("button", "pl-tombol", "🗺️ Peta");
    PP.tap(kePeta, () => { PP.sfx.tap(); peta(); });
    baris.append(ulang, kePeta);
    stage.append(kotak, maju, baris);
    PP.renderTop();
    PP.sfx.levelup();
    PP.confetti(pulauTamat ? 160 : 100);
    const teks = pulauTamat ? `Hore! ${teman(p)[1]} selamat!` : `Hore! Level ${l} berhasil!`;
    PP.prompt(teks, teks + (pulauTamat ? ` Pulau ${p} selesai!` : "") + (hadiah ? " Ketuk hadiahnya!" : ""));
    PP.setGuide("happy", teks);
  }

  return {
    start(el) { stage = el; peta(); },
    stop() { kembali = null; main = null; delete document.body.dataset.dunia; },
    // tombol kiri atas: mengembalikan true bila sudah ditangani (mundur satu layar)
    mundur() { if (!kembali) return false; kembali(); return true; },
    bisaMundur: () => !!kembali,
    posisi: () => main,
    kini, teman,
    jumlah: def.jumlah || 0,                                  // banyak pulau yang bermateri tetap
    lompat(p) { const d = data(); d.selesai = (p - 1) * LPP; d.lihat = p; }            // dipakai pengaturan orang tua
  };
};
