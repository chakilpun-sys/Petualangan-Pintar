// =====================================================================
// GAME 5: KARTU AJAIB (BARU)
// Melatih ingatan, pengamatan, logika pola, dan mengenal perasaan.
// Jenis: kartu memori, tebak bayangan, benda yang cocok, lanjutkan pola,
// kenali perasaan. Atur di data-kartu.js.
// =====================================================================
(function () {
  let stage, tok, mistake;

  function start(el) {
    stage = el;
    next();
  }
  function next() {
    tok = PP.newRound();
    mistake = false;
    stage.innerHTML = "";
    const cfg = KARTU_LEVEL[PP.level()] || KARTU_LEVEL[1];
    const [type, c] = PP.weighted(cfg);
    TYPES[type](c);
  }
  function fail(btn, say) {
    if (btn) {
      btn.classList.remove("shake");
      void btn.offsetWidth;
      btn.classList.add("shake");
    }
    if (!mistake) {
      mistake = true;
      return PP.wrong({ onDown: next, say });
    }
    PP.sfx.wrong();
    if (say) PP.speak(say);
    return false;
  }
  function win(say, text, big) {
    if (mistake) PP.solved({ say, text, next });
    else PP.correct({ say, text, next, big });
  }
  function choices(list, isRight, onRight, opts = {}) {
    const grid = PP.el("div", "choice-grid pics n" + list.length + (opts.cls ? " " + opts.cls : ""));
    list.forEach(x => {
      const b = PP.el("button", "choice pic", `<span>${opts.show ? opts.show(x) : x}</span>`);
      PP.tap(b, () => {
        if (!PP.alive(tok) || b.disabled) return;
        if (isRight(x)) {
          b.classList.add("right");
          grid.querySelectorAll("button").forEach(y => (y.disabled = true));
          onRight(x, b);
        } else {
          b.disabled = true;
          b.classList.add("dim");
          fail(b, opts.hint ? opts.hint(x) : null);
        }
      });
      grid.appendChild(b);
    });
    return grid;
  }

  const TYPES = {
    memori(c) {
      const pics = PP.sample(KARTU_GAMBAR, c.pasang, x => x[0]);
      const deck = PP.shuffle(pics.concat(pics));
      const grid = PP.el("div", "memory n" + deck.length);
      let open = [];
      let found = 0;
      let busy = false;
      let misses = 0;
      deck.forEach(p => {
        const card = PP.el("button", "mcard", `<span class="back">❓</span><span class="front">${p[0]}</span>`);
        PP.tap(card, () => {
          if (!PP.alive(tok) || busy || card.classList.contains("open")) return;
          card.classList.add("open");
          PP.sfx.flip();
          open.push({ card, p });
          if (open.length < 2) {
            PP.speak(p[1]);
            return;
          }
          const [a, b] = open;
          open = [];
          if (a.p[0] === b.p[0]) {
            a.card.classList.add("match");
            b.card.classList.add("match");
            PP.sfx.ting(found);
            found++;
            if (found >= pics.length) {
              // Memori tidak dihitung salah walau sempat keliru membuka kartu (itu bagian dari permainan)
              setTimeout(() => PP.correct({ say: "Semua pasangan ketemu!", text: "Semua pasangan ketemu!", next, big: true }), 350);
            } else PP.speak(`${p[1]}! Sama!`);
          } else {
            busy = true;
            misses++;
            PP.speak(p[1]);
            setTimeout(() => {
              a.card.classList.remove("open");
              b.card.classList.remove("open");
              busy = false;
            }, 950);
          }
        });
        grid.appendChild(card);
      });
      stage.append(PP.el("div", "task-title", "🃏 Cari pasangan yang sama"), grid);
      // Intip sebentar di awal supaya anak kecil punya kesempatan mengingat
      grid.querySelectorAll(".mcard").forEach(cd => cd.classList.add("open", "peek"));
      busy = true;
      PP.prompt("Ingat gambarnya, lalu cari pasangannya!", "Lihat dan ingat gambarnya ya. Lalu cari pasangan yang sama!").then(() => {
        if (!PP.alive(tok)) return;
        setTimeout(() => {
          grid.querySelectorAll(".mcard").forEach(cd => cd.classList.remove("open", "peek"));
          busy = false;
        }, 600 + c.pasang * 250);
      });
    },

    bayangan(c) {
      const target = PP.fresh("kartu", KARTU_GAMBAR, x => "b" + x[0], 20);
      const others = PP.sample(KARTU_GAMBAR.filter(x => x[0] !== target[0]), c.pilihan - 1, x => x[0]);
      const shadow = PP.el("div", "shadow-card", `<span>${target[0]}</span>`);
      const grid = choices(PP.shuffle([target].concat(others)), x => x === target, () => {
        shadow.classList.add("reveal");
        win(`Itu bayangan ${target[1]}!`, target[1]);
      }, { show: x => x[0], hint: x => `Itu ${x[1]}. Lihat lagi bentuk bayangannya.` });
      stage.append(shadow, grid);
      PP.prompt("Bayangan siapa ini?", "Bayangan siapa ini? Cari gambarnya!");
    },

    pasangan(c) {
      const pair = PP.fresh("kartu", KARTU_PASANGAN, x => "p" + x[0] + x[1], 18);
      const flip = Math.random() < 0.5;
      const ask = flip ? pair[1] : pair[0];
      const ans = flip ? pair[0] : pair[1];
      const pool = KARTU_PASANGAN.flatMap(p => [p[0], p[1]]).filter(e => e !== ans && e !== ask && !KARTU_PASANGAN.some(p => (p[0] === ask && p[1] === e) || (p[1] === ask && p[0] === e)));
      const opts = PP.shuffle([ans].concat(PP.sample(pool, c.pilihan - 1)));
      const top = PP.el("div", "pair-top", `<span class="pt-a">${ask}</span><b>+</b><span class="pt-q">?</span>`);
      const grid = choices(opts, x => x === ans, () => {
        top.querySelector(".pt-q").textContent = ans;
        top.querySelector(".pt-q").classList.add("ok");
        win(pair[2], pair[2]);
      });
      stage.append(PP.el("div", "task-title", "🔗 Apa pasangannya?"), top, grid);
      PP.prompt("Apa yang cocok dengan ini?", "Benda apa yang cocok dengan ini?");
    },

    pola(c) {
      const jenis = PP.pick(c.jenis);
      const letters = [...new Set(jenis.split(""))];
      const pics = PP.sample(KARTU_GAMBAR, letters.length, x => x[0]).map(x => x[0]);
      const map = {};
      letters.forEach((L, i) => (map[L] = pics[i]));
      const unit = jenis.split("").map(L => map[L]);
      const reps = unit.length <= 2 ? 3 : 2;
      const seq = [];
      for (let r = 0; r < reps; r++) seq.push(...unit);
      const cut = seq.length - 1 - PP.rand(0, Math.min(1, unit.length - 1));
      const ans = seq[cut];
      const shown = seq.slice(0, cut);
      const row = PP.el("div", "pattern");
      shown.forEach((e, i) => {
        const s = PP.el("span", "pt", e);
        s.style.animationDelay = i * 0.08 + "s";
        row.appendChild(s);
      });
      const q = PP.el("span", "pt q", "?");
      row.appendChild(q);
      const extra = PP.sample(KARTU_GAMBAR.map(x => x[0]).filter(e => !pics.includes(e)), Math.max(0, 3 - pics.length));
      const opts = PP.shuffle([...new Set(pics.concat(extra))]).slice(0, Math.max(3, pics.length));
      if (!opts.includes(ans)) opts[0] = ans;
      const grid = choices(PP.shuffle(opts), x => x === ans, () => {
        q.textContent = ans;
        q.classList.add("ok");
        win("Polanya benar!", "Polanya benar!");
      }, { hint: () => "Lihat polanya lagi dari awal ya." });
      stage.append(PP.el("div", "task-title", "🔁 Apa yang berikutnya?"), row, grid);
      PP.prompt("Apa gambar berikutnya?", "Lihat polanya. Gambar apa yang berikutnya?");
    },

    perasaan(c) {
      const target = PP.fresh("kartu", KARTU_PERASAAN, x => "f" + x[1], 4);
      const others = PP.sample(KARTU_PERASAAN.filter(x => x !== target), c.pilihan - 1, x => x[1]);
      const opts = PP.shuffle([target].concat(others));
      if (c.cerita) {
        const story = PP.pick(target[2]);
        const card = PP.el("button", "story-card", `<span>📖</span><p>${story}</p>`);
        PP.tap(card, () => PP.repeatPrompt());
        const grid = choices(opts, x => x === target, () => win(`Ya, rasanya ${target[1]}.`, `Rasanya ${target[1]} ${target[0]}`), {
          show: x => x[0], cls: "faces", hint: x => `Itu wajah ${x[1]}. Dengar ceritanya lagi.`
        });
        stage.append(card, grid);
        PP.prompt("Bagaimana perasaannya?", story + " Bagaimana perasaannya?");
      } else {
        const grid = choices(opts, x => x === target, () => win(`Ini wajah ${target[1]}.`, `${target[0]} ${target[1]}`), {
          show: x => x[0], cls: "faces", hint: x => `Itu wajah ${x[1]}. Cari wajah ${target[1]}!`
        });
        stage.append(PP.el("div", "task-title", "😊 Kenali perasaan"), grid);
        PP.prompt(`Mana wajah yang ${target[1].toUpperCase()}?`, `Mana wajah yang ${target[1]}?`);
      }
    }
  };

  PP.daftar({
    id: "kartu", name: "Kartu Ajaib", desc: "Ingat, pola & perasaan", icon: "🃏", c1: "#c084fc", c2: "#9333ea",
    music: "belajar", start, stop() {}
  });
})();
