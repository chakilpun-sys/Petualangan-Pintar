// =====================================================================
// GAME 2: HITUNG CERIA
// Jenis soal: hitung benda, kenal angka, lebih banyak/sedikit, cocokkan,
// tambah, kurang, urutan angka, angka lebih besar/kecil. Atur di data-angka.js.
// =====================================================================
(function () {
  let stage, tok, mistake;
  const R = PP.rand;

  function start(el) {
    stage = el;
    next();
  }
  function next() {
    tok = PP.newRound();
    mistake = false;
    stage.innerHTML = "";
    const cfg = ANGKA_LEVEL[PP.level()] || ANGKA_LEVEL[1];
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
      if (PP.wrong({ onDown: next, say })) return;
    } else {
      PP.sfx.wrong();
      if (say) PP.speak(say);
    }
  }
  function win(say, text) {
    if (mistake) PP.solved({ say, text, next });
    else PP.correct({ say, text, next });
  }
  function benda() {
    return PP.fresh("angka", ANGKA_BENDA, b => "b" + b[0], 10);
  }

  // Kelompok benda yang bisa diketuk untuk menghitung (baris isi 5)
  function group(emo, n, opts = {}) {
    const g = PP.el("div", "objs" + (n > 10 ? " small" : n > 5 ? " mid" : ""));
    let counted = 0;
    for (let i = 0; i < n; i++) {
      const o = PP.el("button", "obj", emo);
      o.style.animationDelay = i * 0.04 + "s";
      if (opts.crossFrom !== undefined && i >= opts.crossFrom) o.classList.add("gone");
      if (opts.countable !== false) {
        PP.tap(o, () => {
          if (o.classList.contains("counted") || o.classList.contains("gone")) {
            PP.speak(String(o.dataset.n || ""));
            return;
          }
          counted++;
          o.dataset.n = opts.offset ? opts.offset() + 1 : counted;
          if (opts.offset) opts.bump();
          o.classList.add("counted");
          o.setAttribute("data-num", o.dataset.n);
          PP.sfx.count(o.dataset.n - 1);
          PP.speak(String(o.dataset.n));
        });
      }
      g.appendChild(o);
    }
    return g;
  }
  function numChoices(ans, count, max = 20) {
    const set = new Set([ans]);
    const near = [ans - 1, ans + 1, ans - 2, ans + 2, ans + 3, ans - 3];
    for (const v of PP.shuffle(near)) {
      if (set.size >= count) break;
      if (v >= 0 && v <= Math.max(max, ans + 3)) set.add(v);
    }
    while (set.size < count) set.add(R(0, Math.max(10, ans + 4)));
    return PP.shuffle([...set]);
  }
  function numberButtons(ans, count, onRight, opts = {}) {
    const grid = PP.el("div", "choice-grid nums n" + count);
    numChoices(ans, count, opts.max).forEach((v, i) => {
      const b = PP.el("button", "choice num c" + (i % 5), `<span>${v}</span>`);
      PP.tap(b, () => {
        if (!PP.alive(tok) || b.disabled) return;
        if (v === ans) {
          b.classList.add("right");
          grid.querySelectorAll("button").forEach(x => (x.disabled = true));
          onRight(b);
        } else {
          b.disabled = true;
          b.classList.add("dim");
          fail(b, opts.hint ? opts.hint(v) : `Bukan ${v}. Coba lagi ya!`);
        }
      });
      grid.appendChild(b);
    });
    return grid;
  }
  const nChoices = () => (PP.level() <= 3 ? 3 : 4);

  const TYPES = {
    hitung(c) {
      const [emo, nm] = benda();
      const n = R(c.n[0], c.n[1]);
      PP.remember("angka", "hitung" + n);
      const card = PP.el("div", "math-card");
      card.append(group(emo, n), PP.el("small", "hint", "👆 Ketuk satu-satu untuk menghitung"));
      const eq = PP.el("div", "eq", `<span class="eq-box">?</span>`);
      stage.append(card, eq, numberButtons(n, nChoices(), b => {
        eq.innerHTML = `<span class="eq-box ok">${n}</span>`;
        win(`Ada ${n} ${nm}.`, `Ada ${n} ${emo}`);
      }, { hint: v => `Bukan ${v}. Ayo hitung pelan-pelan dengan mengetuk ${nm}nya.` }));
      PP.prompt(`Ada berapa ${nm}?`, `Ada berapa ${nm}? Ayo hitung!`);
    },
    tunjuk(c) {
      const n = R(c.n[0], c.n[1]);
      PP.remember("angka", "tunjuk" + n);
      const big = PP.el("div", "listen-card", `<span>👂</span><small>Ketuk untuk dengar lagi</small>`);
      PP.tap(big, () => PP.repeatPrompt());
      stage.append(big, numberButtons(n, nChoices() + (PP.level() > 4 ? 1 : 0), () => win(`Itu angka ${n}.`, `Angka ${n}`), { hint: v => `Itu angka ${v}. Cari angka ${n}!` }));
      PP.prompt(`Mana angka ${n}?`, `Mana angka ${n}?`);
    },
    banyak(c) {
      const sedikit = c.sedikit && Math.random() < 0.4;
      let a = R(c.n[0], c.n[1]);
      let b = R(c.n[0], c.n[1]);
      while (a === b) b = R(c.n[0], Math.max(c.n[1], c.n[0] + 2));
      const [e1] = benda();
      const e2 = PP.level() <= 1 ? e1 : benda()[0];
      const ansIdx = sedikit ? (a < b ? 0 : 1) : a > b ? 0 : 1;
      const row = PP.el("div", "compare");
      [[e1, a], [e2, b]].forEach(([e, n], i) => {
        const box = PP.el("button", "cmp-box");
        box.appendChild(group(e, n, { countable: false }));
        PP.tap(box, () => {
          if (!PP.alive(tok) || box.disabled) return;
          if (i === ansIdx) {
            box.classList.add("right");
            row.querySelectorAll("button").forEach(x => (x.disabled = true));
            win(`Ya! ${n} lebih ${sedikit ? "sedikit" : "banyak"} dari ${i === 0 ? b : a}.`);
          } else {
            box.disabled = true;
            box.classList.add("dim");
            fail(box, sedikit ? "Cari yang jumlahnya lebih sedikit." : "Cari yang jumlahnya lebih banyak.");
          }
        });
        row.appendChild(box);
      });
      stage.append(row);
      PP.prompt(sedikit ? "Mana yang lebih SEDIKIT?" : "Mana yang lebih BANYAK?", sedikit ? "Mana yang lebih sedikit?" : "Mana yang lebih banyak?");
    },
    cocok(c) {
      const n = R(c.n[0], c.n[1]);
      const [emo] = benda();
      const counts = PP.shuffle([n].concat(numChoices(n, 4).filter(v => v !== n && v > 0).slice(0, 2)));
      const top = PP.el("div", "big-number", String(n));
      const list = PP.el("div", "match-list");
      counts.forEach(v => {
        const box = PP.el("button", "cmp-box wide");
        box.appendChild(group(emo, v, { countable: false }));
        PP.tap(box, () => {
          if (!PP.alive(tok) || box.disabled) return;
          if (v === n) {
            box.classList.add("right");
            list.querySelectorAll("button").forEach(x => (x.disabled = true));
            win(`Benar, ada ${n}.`);
          } else {
            box.disabled = true;
            box.classList.add("dim");
            fail(box, `Itu ada ${v}. Cari yang ada ${n}.`);
          }
        });
        list.appendChild(box);
      });
      stage.append(top, list);
      PP.prompt(`Mana yang jumlahnya ${n}?`, `Mana kelompok yang jumlahnya ${n}?`);
    },
    tambah(c) {
      const a = R(c.a[0], c.a[1]);
      const b = R(c.b[0], c.b[1]);
      const [emo, nm] = benda();
      PP.remember("angka", `t${a}+${b}`);
      let cnt = 0;
      const shared = { offset: () => cnt, bump: () => cnt++ };
      const card = PP.el("div", "math-card");
      const row = PP.el("div", "add-row");
      row.append(group(emo, a, shared), PP.el("b", "op", "+"), group(emo, b, shared));
      card.append(row, PP.el("small", "hint", "👆 Ketuk semua untuk menghitung"));
      const eq = PP.el("div", "eq", `${a} + ${b} = <span class="eq-box">?</span>`);
      stage.append(card, eq, numberButtons(a + b, nChoices(), () => {
        eq.innerHTML = `${a} + ${b} = <span class="eq-box ok">${a + b}</span>`;
        win(`${a} tambah ${b} sama dengan ${a + b}.`, `${a} + ${b} = ${a + b}`);
      }));
      PP.prompt(`${a} + ${b} = ?`, `${a} ${nm} ditambah ${b} ${nm}. Jadi berapa?`);
    },
    kurang(c) {
      const a = R(c.a[0], c.a[1]);
      const b = R(1, Math.max(1, a - (c.sisa || 1)));
      const [emo, nm] = benda();
      PP.remember("angka", `k${a}-${b}`);
      const card = PP.el("div", "math-card");
      const g = group(emo, a, { crossFrom: a - b });
      card.append(g, PP.el("small", "hint", `${b} ${nm} pergi 👋`));
      const eq = PP.el("div", "eq", `${a} − ${b} = <span class="eq-box">?</span>`);
      stage.append(card, eq, numberButtons(a - b, nChoices(), () => {
        eq.innerHTML = `${a} − ${b} = <span class="eq-box ok">${a - b}</span>`;
        win(`${a} kurang ${b} sama dengan ${a - b}.`, `${a} − ${b} = ${a - b}`);
      }, { hint: v => `Bukan ${v}. Hitung ${nm} yang masih ada ya.` }));
      PP.prompt(`${a} − ${b} = ?`, `Ada ${a} ${nm}. ${b} pergi. Tinggal berapa?`);
    },
    urut(c) {
      const mode = c.sebelum ? PP.pick(["sesudah", "sebelum", "hilang"]) : PP.pick(["sesudah", "hilang"]);
      const n = R(Math.max(1, c.n[0]), c.n[1]);
      let seq, ans, ask, say;
      if (mode === "sesudah") {
        seq = [n - 2, n - 1, n, "?"].filter(v => v === "?" || v >= 0);
        ans = n + 1;
        ask = `Sesudah ${n} angka berapa?`;
        say = `Satu angka sesudah ${n} adalah?`;
      } else if (mode === "sebelum") {
        const m = Math.max(1, n);
        seq = ["?", m + 1, m + 2, m + 3];
        ans = m;
        ask = `Sebelum ${m + 1} angka berapa?`;
        say = `Satu angka sebelum ${m + 1} adalah?`;
      } else {
        const s = Math.max(0, n - 2);
        const gap = R(1, 3);
        seq = [s, s + 1, s + 2, s + 3, s + 4].map((v, i) => (i === gap ? "?" : v));
        ans = s + gap;
        ask = "Angka berapa yang hilang?";
        say = "Angka berapa yang hilang?";
      }
      const line = PP.el("div", "num-train");
      seq.forEach((v, i) => line.appendChild(PP.el("span", "car c" + (i % 5) + (v === "?" ? " q" : ""), String(v))));
      line.insertBefore(PP.el("span", "loco", "🚂"), line.firstChild);
      stage.append(line, numberButtons(ans, 4, () => {
        line.querySelector(".q").textContent = ans;
        line.querySelector(".q").classList.add("ok");
        line.classList.add("go");
        win(`Angka ${ans}.`, `Jawabannya ${ans}`);
      }));
      PP.prompt(ask, say);
    },
    besar(c) {
      const kecil = Math.random() < 0.4;
      let a = R(c.n[0], c.n[1]);
      let b = R(c.n[0], c.n[1]);
      while (a === b) b = R(c.n[0], c.n[1] + 1);
      const ans = kecil ? Math.min(a, b) : Math.max(a, b);
      const row = PP.el("div", "choice-grid nums big n2");
      [a, b].forEach((v, i) => {
        const btn = PP.el("button", "choice num c" + (i * 2), `<span>${v}</span>`);
        PP.tap(btn, () => {
          if (!PP.alive(tok) || btn.disabled) return;
          if (v === ans) {
            btn.classList.add("right");
            row.querySelectorAll("button").forEach(x => (x.disabled = true));
            win(`${ans} lebih ${kecil ? "kecil" : "besar"} dari ${ans === a ? b : a}.`);
          } else {
            btn.disabled = true;
            btn.classList.add("dim");
            fail(btn, kecil ? "Cari angka yang lebih kecil." : "Cari angka yang lebih besar.");
          }
        });
        row.appendChild(btn);
      });
      stage.append(PP.el("div", "task-title", kecil ? "🐜 Lebih kecil" : "🐘 Lebih besar"), row);
      PP.prompt(kecil ? "Mana angka yang lebih KECIL?" : "Mana angka yang lebih BESAR?", kecil ? "Mana angka yang lebih kecil?" : "Mana angka yang lebih besar?");
    }
  };

  PP.daftar({
    id: "angka", name: "Hitung Ceria", desc: "Angka & berhitung", icon: "🧮", c1: "#60a5fa", c2: "#2563eb",
    music: "belajar", start, stop() {}
  });
})();
