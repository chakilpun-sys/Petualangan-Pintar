// =====================================================================
// MESIN PULAU (dipakai bersama; pemakai pertama: Hitung Ceria)
// Susunan: Pulau -> Level -> Soal.
// - 1 pulau = 5 level, 1 level = 5 soal.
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
// Yang disimpan hanya jumlah level selesai: S.pulau[id] = { selesai }.
// =====================================================================
PP.LEVEL_PER_PULAU = 5;
PP.SOAL_PER_LEVEL = 5;

PP.pulau = def => {
  const LPP = PP.LEVEL_PER_PULAU, SPL = PP.SOAL_PER_LEVEL, S = PP.state;
  const GAMBAR = ["🏝️", "🌴", "🏖️", "🌋", "🏔️", "🌵", "🏕️", "🏰", "🎡", "⛲", "🌈", "🗼"];
  let stage, tok, kembali = null, main = null;

  const data = () => S.pulau[def.id] || (S.pulau[def.id] = { selesai: 0 });
  const urutan = (p, l) => (p - 1) * LPP + l;                 // nomor urut level dari awal permainan
  const kini = () => ({ p: Math.floor(data().selesai / LPP) + 1, l: (data().selesai % LPP) + 1 });
  const terbuka = (p, l = 1) => urutan(p, l) <= data().selesai + 1;
  const beres = (p, l) => urutan(p, l) <= data().selesai;
  const beresDi = p => Math.max(0, Math.min(LPP, data().selesai - (p - 1) * LPP));
  const gambar = p => GAMBAR[(p - 1) % GAMBAR.length];

  function layar(kelas, balik) {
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

  // ---------------- LAYAR 1: PETA PULAU ----------------
  function peta() {
    layar("pl-layar", null);
    main = null;
    const k = kini(), awal = data().selesai === 0;
    const go = PP.el("button", "pl-main", `<span>▶</span><div><b>${awal ? "Mulai Main" : "Lanjutkan"}</b><small>Pulau ${k.p} · Level ${k.l}</small></div>`);
    PP.tap(go, () => { PP.sfx.pop(); mulai(k.p, k.l); });
    const list = PP.el("div", "pl-peta");
    const akhir = Math.max(10, k.p + 5);
    let fokus = null;
    for (let p = 1; p <= akhir; p++) {
      const inf = def.info(p), n = beresDi(p), buka = terbuka(p);
      const b = PP.el("button", "pl-pulau" + (buka ? "" : " kunci") + (n >= LPP ? " beres" : "") + (p === k.p ? " kini" : ""));
      let titik = "";
      for (let i = 0; i < LPP; i++) titik += `<i class="${i < n ? "on" : ""}"></i>`;
      b.innerHTML = `<span class="pl-gbr">${gambar(p)}</span><b>Pulau ${p}</b><small>${inf.icon} ${inf.nama}</small><span class="pl-titik">${titik}</span>` +
        (n >= LPP ? `<em class="pl-cap ok">✔</em>` : buka ? "" : `<em class="pl-cap">🔒</em>`);
      PP.tap(b, () => {
        if (buka) { PP.sfx.pop(); daftarLevel(p); return; }
        PP.sfx.tap(); goyang(b);
        PP.setGuide("normal", `Selesaikan Pulau ${p - 1} dulu`);
        PP.speak(`Pulau ${p} masih terkunci. Selesaikan pulau ${p - 1} dulu yuk!`);
      });
      if (p === k.p) fokus = b;
      list.appendChild(b);
    }
    stage.append(go, list);
    if (fokus && k.p > 2) list.scrollTop = fokus.offsetTop - list.offsetTop - 60;
    PP.renderTop();
    PP.prompt(awal ? "Yuk mulai dari Pulau 1!" : "Lanjutkan, atau pilih pulau!", awal ? "Yuk mulai dari pulau satu!" : "Lanjutkan petualanganmu, atau pilih pulau!");
  }

  // ---------------- LAYAR 2: LEVEL DI SEBUAH PULAU ----------------
  function daftarLevel(p) {
    layar("pl-layar", peta);
    main = { p, l: 0, layar: "level" };
    const inf = def.info(p);
    stage.append(PP.el("div", "pl-judul", `<span>${gambar(p)}</span><div><b>Pulau ${p}</b><small>${inf.icon} ${inf.nama}</small></div>`));
    const jalan = PP.el("div", "pl-jalan");
    let siap = 0;
    for (let l = 1; l <= LPP; l++) {
      const ok = beres(p, l), buka = terbuka(p, l), sekarang = buka && !ok;
      if (sekarang) siap = l;
      const b = PP.el("button", "pl-level" + (ok ? " beres" : sekarang ? " kini" : " kunci"),
        `<span>${ok ? "⭐" : sekarang ? "▶" : "🔒"}</span><b>Level ${l}</b><small>${ok ? "Selesai · main lagi" : sekarang ? "Main sekarang" : "Terkunci"}</small>`);
      PP.tap(b, () => {
        if (buka) { PP.sfx.pop(); mulai(p, l); return; }
        PP.sfx.tap(); goyang(b);
        PP.setGuide("normal", `Selesaikan Level ${l - 1} dulu`);
        PP.speak(`Level ${l} masih terkunci. Selesaikan level ${l - 1} dulu yuk!`);
      });
      jalan.appendChild(b);
    }
    stage.append(jalan);
    PP.renderTop();
    if (siap) PP.prompt(`Yuk main Level ${siap}!`, `Pulau ${p}, ${inf.nama}. Yuk main level ${siap}!`);
    else PP.prompt("Pulau ini sudah selesai! Mau main lagi?", `Pulau ${p} sudah selesai. Mau main lagi?`);
  }

  // ---------------- LAYAR 3: BERMAIN ----------------
  function mulai(p, l) {
    main = { p, l, layar: "main", antre: def.buat(p, l, SPL), total: SPL, benar: 0, langsung: 0 };
    if (l === 1 && def.info(p).baru) return kenalan(p);
    soal();
  }
  function kenalan(p) {
    layar("pl-layar pl-kenalan", () => daftarLevel(p));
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
    layar("", () => daftarLevel(m.p));
    PP.renderTop();
    const t = tok;
    let salah = false, tutup = false;
    def.tampil(q, stage, {
      hidup: () => PP.alive(t) && !tutup,
      benar(o = {}) {
        if (tutup || !PP.alive(t)) return;
        tutup = true;
        m.antre.shift();
        if (salah) {
          m.antre.push(q);                       // diulang di akhir level
          PP.solved({ say: o.say, text: o.text, next: lanjut });
        } else {
          m.benar++;
          PP.correct({ say: o.say, text: o.text, next: lanjut });
        }
      },
      salah(btn, say) {
        if (tutup || !PP.alive(t)) return;
        if (btn) goyang(btn);
        if (!salah) { salah = true; m.pernahSalah = true; PP.wrong({ say }); }
        else { PP.sfx.wrong(); if (say) PP.speak(say); }
      }
    });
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
    const hadiah = baru && pulauTamat ? PP.stikerEmas() : null;
    PP.save();
    layar("pl-layar pl-hasil", () => daftarLevel(p));
    main = { p, l, layar: "hasil" };
    const np = pulauTamat ? p + 1 : p, nl = pulauTamat ? 1 : l + 1;
    const kotak = PP.el("div", "pl-kartu");
    kotak.innerHTML =
      `<div class="pl-besar">${pulauTamat ? gambar(p) : "🏅"}</div>` +
      `<h2>${pulauTamat ? `Pulau ${p} Selesai!` : `Level ${l} Berhasil!`}</h2>` +
      `<p>${pernahSalah ? "Kamu pantang menyerah, semua soal terjawab!" : "Hebat, semua soal langsung benar!"}</p>` +
      `<div class="pl-cek">✅ Checkpoint tersimpan</div>` +
      (hadiah ? `<div class="pl-hadiah"><span>${hadiah.emo}</span> Stiker emas: ${hadiah.nama}</div>` : "") +
      (baru && pulauTamat ? `<div class="pl-buka">🔓 Pulau ${np} terbuka!</div>` : "");
    const maju = PP.el("button", "pl-tombol utama", `Lanjut ke ${pulauTamat ? "Pulau " + np : "Level " + nl} ▶`);
    PP.tap(maju, () => { PP.sfx.pop(); mulai(np, nl); });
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
    const teks = pulauTamat ? `Hore! Pulau ${p} selesai!` : `Hore! Level ${l} berhasil!`;
    PP.prompt(teks, teks + (hadiah ? ` Kamu dapat stiker emas ${hadiah.nama}!` : "") + (baru && pulauTamat ? ` Pulau ${np} sudah terbuka!` : ""));
    PP.setGuide("happy", teks);
  }

  return {
    start(el) { stage = el; peta(); },
    stop() { kembali = null; main = null; },
    // tombol kiri atas: mengembalikan true bila sudah ditangani (mundur satu layar)
    mundur() { if (!kembali) return false; kembali(); return true; },
    bisaMundur: () => !!kembali,
    posisi: () => main,
    kini,
    lompat(p) { data().selesai = (p - 1) * LPP; }            // dipakai pengaturan orang tua
  };
};
