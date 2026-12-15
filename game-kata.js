// =====================================================================
// GAME 1: SUSUN KATA (huruf & kata)
// Jenis soal: cari gambar, kenal huruf, huruf awal, susun suku kata,
// huruf hilang, eja huruf. Kata diambil dari data-kata.js.
// =====================================================================
(function () {
  const KATA_LEVEL = {
    1:  { cari: { pilihan: 3, w: 35 }, huruf: { set: "AIUEO", pilihan: 3, w: 30 }, susun: { suku: 2, kecoh: 0, w: 35 } },
    2:  { susun: { suku: 2, kecoh: 1, w: 40 }, huruf: { set: "AIUEOBMKS", pilihan: 3, w: 30 }, awal: { vokal: true, pilihan: 3, w: 30 } },
    3:  { susun: { suku: 2, kecoh: 1, w: 30 }, awal: { pilihan: 3, w: 30 }, huruf: { set: "ABDIKLMNOPSTU", pilihan: 4, w: 20 }, cari: { pilihan: 4, w: 20 } },
    4:  { susun: { suku: 2, kecoh: 2, w: 25 }, susun3: { suku: 3, kecoh: 0, w: 25 }, awal: { pilihan: 4, w: 25 }, hilang: { pilihan: 3, maks: 4, w: 25 } },
    5:  { susun: { suku: 3, kecoh: 1, w: 35 }, hilang: { pilihan: 3, maks: 5, w: 30 }, awal: { pilihan: 4, w: 15 }, eja: { maks: 3, kecoh: 0, w: 20 } },
    6:  { susun: { suku: 3, kecoh: 1, w: 30 }, eja: { maks: 4, kecoh: 0, w: 30 }, hilang: { pilihan: 4, maks: 6, w: 25 }, huruf: { set: "ABCDEFGHIJKLMNOPRSTUWYZ", pilihan: 4, w: 15 } },
    7:  { susun: { suku: 3, kecoh: 2, w: 25 }, susun4: { suku: 4, kecoh: 0, w: 20 }, eja: { maks: 4, kecoh: 1, w: 30 }, hilang: { pilihan: 4, maks: 6, w: 25 } },
    8:  { susun: { suku: 4, kecoh: 1, w: 30 }, eja: { maks: 5, kecoh: 1, w: 35 }, hilang: { pilihan: 4, maks: 7, w: 35 } },
    9:  { susun: { suku: 4, kecoh: 2, w: 35 }, eja: { maks: 5, kecoh: 2, w: 40 }, hilang: { pilihan: 4, maks: 8, w: 25 } },
    10: { susun: { suku: 4, kecoh: 2, w: 30 }, eja: { maks: 6, kecoh: 2, w: 40 }, hilang: { pilihan: 5, maks: 9, w: 30 } }
  };
  const VOKAL = "AIUEO";
  const SEMUA_HURUF = "ABCDEFGHIJKLMNOPRSTUWYZ";
  const ALL_WORDS = [].concat(DATA_KATA[1], DATA_KATA[2], DATA_KATA[3]);
  const nama = w => w.kata.toLowerCase().replace(/-/g, " ");

  let stage, tok, mistake;

  function start(el) {
    stage = el;
    next();
  }
  function next() {
    tok = PP.newRound();
    mistake = false;
    stage.innerHTML = "";
    const cfg = KATA_LEVEL[PP.level()] || KATA_LEVEL[1];
    const [type, c] = PP.weighted(cfg);
    const t = type.replace(/\d$/, "");
    ({ cari, huruf, awal, susun, hilang, eja })[t](c);
  }
  function fail(btn) {
    if (btn) {
      btn.classList.remove("shake");
      void btn.offsetWidth;
      btn.classList.add("shake");
    }
    if (!mistake) {
      mistake = true;
      return PP.wrong({ onDown: next });
    }
    PP.sfx.wrong();
    return false;
  }
  function win(say, text) {
    if (mistake) PP.solved({ say, text, next });
    else PP.correct({ say, text, next });
  }

  // ---------- gambar ----------
  function pictureCard(w, opts = {}) {
    const blind = PP.state.blind && opts.blindable;
    const b = PP.el("button", "pic-card" + (blind ? " blind" : ""), `<span class="pic-emo">${blind ? "👂" : w.gambar}</span><small>🔊</small>`);
    PP.tap(b, () => {
      PP.sfx.pop();
      PP.speak(nama(w));
    });
    return b;
  }
  function blindToggle() {
    const b = PP.el("button", "mini-pill" + (PP.state.blind ? " on" : ""), PP.state.blind ? "👂 Tebak Suara: NYALA" : "🙈 Tebak Suara");
    PP.tap(b, () => {
      PP.state.blind = !PP.state.blind;
      PP.save();
      PP.sfx.tap();
      next();
    });
    return b;
  }

  // ---------- cari gambar ----------
  function cari(c) {
    const pool = DATA_KATA[1].concat(PP.level() > 2 ? DATA_KATA[2] : []);
    const target = PP.fresh("kata", pool, w => w.kata);
    const others = PP.sample(pool.filter(w => w.kata !== target.kata && w.gambar !== target.gambar), c.pilihan - 1, w => w.gambar);
    const opts = PP.shuffle([target].concat(others));
    const head = PP.el("div", "task-title", "👂 Dengar, lalu ketuk gambarnya!");
    const grid = PP.el("div", "choice-grid pics n" + opts.length);
    opts.forEach(w => {
      const b = PP.el("button", "choice pic", `<span>${w.gambar}</span>`);
      PP.tap(b, () => {
        if (!PP.alive(tok) || b.disabled) return;
        if (w === target) {
          b.classList.add("right");
          grid.querySelectorAll("button").forEach(x => (x.disabled = true));
          win(`Itu ${nama(w)}.`, w.kata);
        } else {
          b.disabled = true;
          b.classList.add("dim");
          if (!fail(b)) PP.speak("Itu " + nama(w) + ". Cari " + nama(target) + "!");
        }
      });
      grid.appendChild(b);
    });
    stage.append(head, grid);
    PP.prompt("Mana " + target.kata.toLowerCase() + "?", "Mana gambar " + nama(target) + "?");
  }

  // ---------- kenal huruf ----------
  function huruf(c) {
    const set = c.set.split("");
    const target = PP.fresh("kata", set, x => "h" + x);
    const others = PP.sample(set.filter(x => x !== target), c.pilihan - 1);
    const opts = PP.shuffle([target].concat(others));
    const head = PP.el("div", "task-title", "🔤 Ketuk huruf yang disebut!");
    const grid = PP.el("div", "choice-grid letters n" + opts.length);
    opts.forEach((L, i) => {
      const b = PP.el("button", "choice letter c" + (i % 5), `<span>${L}</span><small>${L.toLowerCase()}</small>`);
      PP.tap(b, () => {
        if (!PP.alive(tok) || b.disabled) return;
        if (L === target) {
          b.classList.add("right");
          grid.querySelectorAll("button").forEach(x => (x.disabled = true));
          const contoh = ALL_WORDS.filter(w => w.kata[0] === L && !w.kata.includes("-"));
          const ex = contoh.length ? PP.pick(contoh) : null;
          win(ex ? `Huruf ${PP.huruf(L)}, seperti ${nama(ex)}.` : `Huruf ${PP.huruf(L)}.`, ex ? `${L} seperti ${ex.gambar}` : L);
        } else {
          b.disabled = true;
          b.classList.add("dim");
          if (!fail(b)) PP.speak(`Itu huruf ${PP.huruf(L)}. Cari huruf ${PP.huruf(target)}!`);
        }
      });
      grid.appendChild(b);
    });
    stage.append(head, grid);
    PP.prompt("Mana huruf " + target + "?", "Mana huruf " + PP.huruf(target) + "?");
  }

  // ---------- huruf awal ----------
  function awal(c) {
    let pool = ALL_WORDS.filter(w => SEMUA_HURUF.includes(w.kata[0]));
    if (c.vokal) pool = pool.filter(w => VOKAL.includes(w.kata[0]));
    const target = PP.fresh("kata", pool, w => "a" + w.kata);
    const L = target.kata[0];
    const letterPool = (c.vokal ? VOKAL : SEMUA_HURUF).split("").filter(x => x !== L);
    const opts = PP.shuffle([L].concat(PP.sample(letterPool, c.pilihan - 1)));
    const word = PP.el("div", "word-line", `<b class="blank">?</b>${target.kata.slice(1)}`);
    const grid = PP.el("div", "choice-grid letters n" + opts.length);
    opts.forEach((x, i) => {
      const b = PP.el("button", "choice letter c" + (i % 5), `<span>${x}</span>`);
      PP.tap(b, () => {
        if (!PP.alive(tok) || b.disabled) return;
        if (x === L) {
          b.classList.add("right");
          word.innerHTML = `<b class="filled">${L}</b>${target.kata.slice(1)}`;
          grid.querySelectorAll("button").forEach(y => (y.disabled = true));
          win(`${nama(target)} dimulai dengan huruf ${PP.huruf(L)}.`, target.kata);
        } else {
          b.disabled = true;
          b.classList.add("dim");
          if (!fail(b)) PP.speak(`Bukan ${PP.huruf(x)}. Dengar lagi, ${nama(target)}.`);
        }
      });
      grid.appendChild(b);
    });
    stage.append(pictureCard(target), word, grid);
    PP.prompt(target.kata + " dimulai huruf apa?", `${nama(target)}. Dimulai dengan huruf apa?`);
  }

  // ---------- huruf hilang ----------
  function hilang(c) {
    const pool = ALL_WORDS.filter(w => !w.kata.includes("-") && w.kata.length >= 3 && w.kata.length <= c.maks);
    const target = PP.fresh("kata", pool, w => "h" + w.kata);
    const idx = PP.rand(0, target.kata.length - 1);
    const L = target.kata[idx];
    const letterPool = SEMUA_HURUF.split("").filter(x => x !== L);
    const opts = PP.shuffle([L].concat(PP.sample(letterPool, c.pilihan - 1)));
    const render = fill =>
      target.kata
        .split("")
        .map((ch, i) => (i === idx ? `<b class="${fill ? "filled" : "blank"}">${fill ? ch : "?"}</b>` : `<span>${ch}</span>`))
        .join("");
    const word = PP.el("div", "word-line", render(false));
    const grid = PP.el("div", "choice-grid letters n" + opts.length);
    opts.forEach((x, i) => {
      const b = PP.el("button", "choice letter c" + (i % 5), `<span>${x}</span>`);
      PP.tap(b, () => {
        if (!PP.alive(tok) || b.disabled) return;
        if (x === L) {
          b.classList.add("right");
          word.innerHTML = render(true);
          grid.querySelectorAll("button").forEach(y => (y.disabled = true));
          win(`Huruf ${PP.huruf(L)}. ${nama(target)}.`, target.kata);
        } else {
          b.disabled = true;
          b.classList.add("dim");
          if (!fail(b)) PP.speak(`Bukan huruf ${PP.huruf(x)}. Coba lagi!`);
        }
      });
      grid.appendChild(b);
    });
    stage.append(pictureCard(target), word, grid);
    PP.prompt("Huruf apa yang hilang?", `${nama(target)}. Huruf apa yang hilang?`);
  }

  // ---------- susun (suku kata) & eja (huruf) ----------
  function buildSequence(target, pieces, decoys, unitSay, title, speakUnit) {
    const slots = PP.el("div", "slots");
    const tray = PP.el("div", "tray");
    let pos = 0;
    pieces.forEach(() => slots.appendChild(PP.el("div", "slot")));
    const tiles = PP.shuffle(pieces.map((p, i) => ({ p, i })).concat(decoys.map(p => ({ p, i: -1 }))));
    const placed = [];
    tiles.forEach((t, k) => {
      const b = PP.el("button", "tile c" + (k % 5), t.p);
      PP.tapNow(b, () => {
        if (!PP.alive(tok) || b.classList.contains("used") || slots.classList.contains("done")) return;
        if (t.p === pieces[pos]) {
          const slot = slots.children[pos];
          slot.textContent = t.p;
          slot.classList.remove("filled", "c0", "c1", "c2", "c3", "c4");
          void slot.offsetWidth;
          slot.classList.add("filled", "c" + (k % 5));
          b.classList.add("used");
          placed[pos] = { slot, b };
          PP.sfx.ting(pos);
          PP.restoreGuide();
          pos++;
          if (pos >= pieces.length) {
            tray.querySelectorAll("button").forEach(x => (x.disabled = true));
            slots.classList.add("done");
            win(`${nama(target)}!`, target.kata);
          } else {
            if (speakUnit) PP.speak(PP.huruf(t.p));
          }
        } else {
          if (!fail(b)) PP.speak(speakUnit ? `Bukan ${unitSay(t.p)}. Yang berikutnya ${unitSay(pieces[pos])}.` : PP.pick(["Coba yang lain!", "Hampir! Coba lagi!"]));
        }
      });
      tray.appendChild(b);
    });
    // Koreksi: ketuk huruf/suku terakhir yang sudah naik untuk mengembalikannya ke bawah
    Array.from(slots.children).forEach((slot, idx) => {
      PP.tapNow(slot, () => {
        if (!PP.alive(tok) || slots.classList.contains("done") || idx !== pos - 1 || !placed[idx]) return;
        const { b } = placed[idx];
        slot.textContent = "";
        slot.classList.remove("filled", "c0", "c1", "c2", "c3", "c4");
        b.classList.remove("used");
        placed[idx] = null;
        pos--;
        PP.sfx.flip();
      });
    });
    stage.append(blindToggle(), pictureCard(target, { blindable: true }), slots, tray);
    PP.prompt(title, `${title.replace(/!$/, "")}: ${nama(target)}!`);
  }
  function susun(c) {
    const pool = DATA_KATA[c.suku === 2 ? 1 : c.suku === 3 ? 2 : 3];
    const target = PP.fresh("kata", pool, w => "s" + w.kata);
    const pieces = target.suku.slice();
    let decoys = [];
    if (c.kecoh) {
      const src = (target.pengecoh || []).concat(PP.shuffle(pool).flatMap(w => w.suku));
      decoys = PP.sample(src.filter(s => !pieces.includes(s)), c.kecoh);
    }
    buildSequence(target, pieces, decoys, s => s.toLowerCase(), "Susun suku katanya!", false);
  }
  function eja(c) {
    const pool = ALL_WORDS.filter(w => !w.kata.includes("-") && w.kata.length >= 3 && w.kata.length <= c.maks);
    const target = PP.fresh("kata", pool, w => "e" + w.kata);
    const pieces = target.kata.split("");
    const decoys = c.kecoh ? PP.sample(SEMUA_HURUF.split("").filter(x => !pieces.includes(x)), c.kecoh) : [];
    buildSequence(target, pieces, decoys, x => "huruf " + PP.huruf(x), "Susun hurufnya!", true);
  }

  PP.daftar({
    id: "kata", name: "Susun Kata", desc: "Huruf & kata", icon: "🧩", c1: "#fb7185", c2: "#f43f5e",
    music: "belajar", start, stop() {}
  });
})();
