// =====================================================================
// GAME 3: TANGKAP BENDA (mengelompokkan)
// Jenis soal: kumpulkan di papan, tangkap benda jatuh, cari yang berbeda,
// paling besar/kecil. Benda & misi diambil dari data-kategori.js.
// =====================================================================
(function () {
  const TANGKAP_LEVEL = {
    1:  { kumpul: { papan: 6, target: 2, misi: 1, w: 50 }, ukuran: { n: 3, w: 25 }, beda: { n: 3, misi: 1, w: 25 } },
    2:  { kumpul: { papan: 9, target: 3, misi: 1, w: 40 }, jatuh: { target: 3, laju: 1, misi: 1, w: 30 }, beda: { n: 3, misi: 1, w: 30 } },
    3:  { kumpul: { papan: 9, target: 3, misi: 2, w: 35 }, jatuh: { target: 4, laju: 1.1, misi: 1, w: 25 }, ukuran: { n: 4, kecil: true, w: 20 }, beda: { n: 4, misi: 1, w: 20 } },
    4:  { kumpul: { papan: 9, target: 4, misi: 2, w: 35 }, jatuh: { target: 4, laju: 1.2, misi: 2, w: 25 }, beda: { n: 4, misi: 2, w: 20 }, ukuran: { n: 4, kecil: true, w: 20 } },
    5:  { kumpul: { papan: 12, target: 4, misi: 3, dekat: 0.3, w: 35 }, jatuh: { target: 5, laju: 1.3, misi: 2, w: 30 }, beda: { n: 4, misi: 2, w: 35 } },
    6:  { kumpul: { papan: 12, target: 5, misi: 3, dekat: 0.5, w: 35 }, jatuh: { target: 5, laju: 1.4, misi: 3, w: 30 }, beda: { n: 5, misi: 2, w: 35 } },
    7:  { kumpul: { papan: 12, target: 5, misi: 3, dekat: 0.6, w: 35 }, jatuh: { target: 6, laju: 1.5, misi: 3, w: 30 }, beda: { n: 5, misi: 3, w: 35 } },
    8:  { kumpul: { papan: 12, target: 5, misi: 4, dekat: 0.6, w: 35 }, jatuh: { target: 6, laju: 1.6, misi: 3, w: 30 }, beda: { n: 5, misi: 3, w: 35 } },
    9:  { kumpul: { papan: 16, target: 6, misi: 4, dekat: 0.75, w: 35 }, jatuh: { target: 7, laju: 1.7, misi: 4, w: 30 }, beda: { n: 5, misi: 3, w: 35 } },
    10: { kumpul: { papan: 16, target: 6, misi: 4, dekat: 0.8, w: 35 }, jatuh: { target: 8, laju: 1.85, misi: 4, w: 30 }, beda: { n: 6, misi: 3, w: 35 } }
  };
  // Kelompok untuk soal "mana yang berbeda"
  const GRUP = [
    { tag: "hewan", sebut: "hewan", m: 1 }, { tag: "buah", sebut: "buah", m: 1 }, { tag: "kendaraan", sebut: "kendaraan", m: 1 },
    { tag: "makanan", sebut: "makanan", m: 1 }, { tag: "pakaian", sebut: "pakaian", m: 1 }, { tag: "sayur", sebut: "sayur", m: 2 },
    { tag: "musik", sebut: "alat musik", m: 2 }, { tag: "mainan", sebut: "mainan", m: 2 }, { tag: "sekolah", sebut: "alat sekolah", m: 2 },
    { tag: "serangga", sebut: "serangga", m: 3, near: "hewan" }, { tag: "burung", sebut: "burung", m: 3, near: "hewan" },
    { tag: "air", sebut: "yang hidup di air", m: 3, near: "hewan", all: ["hewan"] }, { tag: "profesi", sebut: "orang yang bekerja", m: 2 },
    { tag: "terbang", sebut: "yang bisa terbang", m: 3, near: "kendaraan", all: ["kendaraan"] }
  ];
  const ITEMS = KATEGORI_ITEMS;
  const has = (it, tags) => tags.every(t => it.tags.includes(t));
  const match = (it, m) => has(it, m.all || []) && !(m.none || []).some(t => it.tags.includes(t));

  let stage, tok, mistake, raf = 0;

  function start(el) {
    stage = el;
    next();
  }
  function stop() {
    cancelAnimationFrame(raf);
    raf = 0;
  }
  function next() {
    stop();
    tok = PP.newRound();
    mistake = false;
    stage.innerHTML = "";
    const cfg = TANGKAP_LEVEL[PP.level()] || TANGKAP_LEVEL[1];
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
  function win(say, text) {
    stop();
    if (mistake) PP.solved({ say, text, next });
    else PP.correct({ say, text, next });
  }
  function pickMission(maxLvl, minTargets) {
    const pool = KATEGORI_MISSIONS.filter(m => m.level <= maxLvl && ITEMS.filter(it => match(it, m)).length >= minTargets);
    return PP.fresh("tangkap", pool, m => "m" + m.id, 14);
  }
  function banner(m, progress) {
    const b = PP.el("button", "mission", `<b>${m.title}</b>${progress ? `<span class="m-count" id="m-count">${progress}</span>` : ""}`);
    PP.tap(b, () => PP.repeatPrompt());
    return b;
  }

  const TYPES = {
    kumpul(c) {
      const targetN = c.target;
      const m = pickMission(c.misi, targetN);
      const good = PP.sample(ITEMS.filter(it => match(it, m)), targetN, it => it.icon);
      const bad = ITEMS.filter(it => !match(it, m));
      const nearTags = m.near || [];
      const nearPool = bad.filter(it => nearTags.some(t => it.tags.includes(t)));
      const nNear = Math.round((c.papan - targetN) * (c.dekat || 0));
      const used = new Set(good.map(x => x.icon));
      const distract = PP.sample(nearPool.filter(x => !used.has(x.icon)), nNear, x => x.icon);
      distract.forEach(x => used.add(x.icon));
      const rest = PP.sample(bad.filter(x => !used.has(x.icon)), c.papan - targetN - distract.length, x => x.icon);
      const board = PP.shuffle(good.concat(distract, rest));
      let got = 0;
      const head = banner(m, `0/${targetN}`);
      const grid = PP.el("div", "board n" + board.length);
      board.forEach((it, k) => {
        const b = PP.el("button", "item", `<span>${it.icon}</span>`);
        b.style.animationDelay = k * 0.03 + "s";
        PP.tap(b, () => {
          if (!PP.alive(tok) || b.disabled) return;
          if (match(it, m)) {
            b.disabled = true;
            b.classList.add("got");
            PP.sfx.ting(got);
            got++;
            head.querySelector(".m-count").textContent = `${got}/${targetN}`;
            if (got >= targetN) {
              grid.querySelectorAll("button").forEach(x => (x.disabled = true));
              win("Semua sudah terkumpul!", "Semua terkumpul!");
            } else PP.speak(it.nama);
          } else {
            fail(b, `${it.nama} tidak termasuk. Coba yang lain!`);
          }
        });
        grid.appendChild(b);
      });
      stage.append(head, grid);
      PP.prompt(m.title.replace(/!$/, "") + "!", m.voice);
    },

    jatuh(c) {
      const m = pickMission(c.misi, 4);
      const good = ITEMS.filter(it => match(it, m));
      const bad = ITEMS.filter(it => !match(it, m));
      let got = 0;
      const head = banner(m, `0/${c.target}`);
      const sky = PP.el("div", "fall-zone");
      const basket = PP.el("div", "basket", "🧺");
      sky.appendChild(basket);
      stage.append(head, sky);
      const falling = [];
      let last = 0;
      let spawnEvery = 1500 / c.laju;
      let since = spawnEvery;
      let started = false;
      function spawn() {
        const isGood = Math.random() < 0.5 || falling.filter(f => f.good).length === 0;
        const it = PP.pick(isGood ? good : bad);
        const b = PP.el("button", "faller", it.icon);
        const W = sky.clientWidth;
        const x = 10 + Math.random() * Math.max(10, W - 90);
        b.style.left = x + "px";
        const f = { el: b, it, good: match(it, m), y: -80, vy: (55 + Math.random() * 25) * c.laju, spin: (Math.random() - 0.5) * 40, dead: false };
        PP.tap(b, () => {
          if (!PP.alive(tok) || f.dead) return;
          if (f.good) {
            f.dead = true;
            b.classList.add("caught");
            PP.sfx.ting(got);
            got++;
            head.querySelector(".m-count").textContent = `${got}/${c.target}`;
            basket.classList.remove("bump");
            void basket.offsetWidth;
            basket.classList.add("bump");
            setTimeout(() => b.remove(), 400);
            if (got >= c.target) {
              falling.forEach(o => { o.dead = true; o.el.classList.add("fade"); });
              win("Hebat, keranjangnya penuh!", "Keranjang penuh!");
            }
          } else {
            f.dead = true;
            b.classList.add("nope");
            setTimeout(() => b.remove(), 500);
            fail(null, `${it.nama} tidak termasuk.`);
          }
        });
        sky.appendChild(b);
        falling.push(f);
      }
      function loop(ts) {
        if (!PP.alive(tok)) return;
        const dt = last ? Math.min(0.05, (ts - last) / 1000) : 0;
        last = ts;
        if (started && !PP.speaking) since += dt * 1000;
        else if (started) since += dt * 400;
        if (started && since >= spawnEvery) {
          since = 0;
          spawn();
        }
        const H = sky.clientHeight;
        for (const f of falling) {
          if (f.dead) continue;
          f.y += f.vy * dt;
          f.el.style.transform = `translateY(${f.y}px) rotate(${(f.y / 6) * (f.spin > 0 ? 1 : -1)}deg)`;
          if (f.y > H) {
            f.dead = true;
            f.el.remove();
          }
        }
        for (let i = falling.length - 1; i >= 0; i--) if (falling[i].dead && !falling[i].el.isConnected) falling.splice(i, 1);
        raf = requestAnimationFrame(loop);
      }
      raf = requestAnimationFrame(loop);
      PP.prompt("Tangkap: " + m.title.replace(/^(Kumpulkan semua|Kumpulkan|Cari) /i, ""), "Tangkap yang jatuh! " + m.voice).then(() => {
        started = true;
      });
    },

    beda(c) {
      const grups = GRUP.filter(g => g.m <= c.misi).filter(g => ITEMS.filter(it => it.tags.includes(g.tag)).length >= c.n);
      const g = PP.fresh("tangkap", grups, x => "g" + x.tag, 6);
      const inGroup = ITEMS.filter(it => it.tags.includes(g.tag));
      let outPool = ITEMS.filter(it => !it.tags.includes(g.tag));
      if (g.all) outPool = outPool.filter(it => has(it, g.all));
      else if (g.near && PP.level() >= 5) outPool = outPool.filter(it => it.tags.includes(g.near));
      if (!outPool.length) outPool = ITEMS.filter(it => !it.tags.includes(g.tag));
      const same = PP.sample(inGroup, c.n - 1, it => it.icon);
      const odd = PP.pick(outPool.filter(it => !same.some(s => s.icon === it.icon)));
      const all = PP.shuffle(same.concat([odd]));
      const grid = PP.el("div", "choice-grid pics n" + all.length);
      all.forEach(it => {
        const b = PP.el("button", "choice pic", `<span>${it.icon}</span>`);
        PP.tap(b, () => {
          if (!PP.alive(tok) || b.disabled) return;
          if (it === odd) {
            b.classList.add("right");
            grid.querySelectorAll("button").forEach(x => (x.disabled = true));
            grid.querySelectorAll("button").forEach(x => x !== b && x.classList.add("same"));
            win(`Ya! ${odd.nama} bukan ${g.sebut}. Yang lain ${g.sebut}.`, `${odd.icon} bukan ${g.sebut}`);
          } else {
            fail(b, `${it.nama} itu ${g.sebut}. Cari yang berbeda!`);
          }
        });
        grid.appendChild(b);
      });
      stage.append(PP.el("div", "task-title", "🔍 Satu tidak sama kelompoknya"), grid);
      PP.prompt("Mana yang BERBEDA?", "Ada satu yang berbeda. Mana yang bukan " + g.sebut + "?");
    },

    ukuran(c) {
      const kecil = c.kecil && Math.random() < 0.45;
      const it = PP.fresh("tangkap", ITEMS.filter(x => x.tags.includes("hewan") || x.tags.includes("buah") || x.tags.includes("kendaraan")), x => "u" + x.icon, 20);
      const sizes = [0.55, 0.85, 1.2, 1.6].slice(0, c.n);
      const ans = kecil ? 0 : sizes.length - 1;
      const order = PP.shuffle(sizes.map((s, i) => i));
      const row = PP.el("div", "size-row");
      order.forEach(i => {
        const b = PP.el("button", "size-item", `<span style="font-size:${sizes[i] * 3.4}rem">${it.icon}</span>`);
        PP.tap(b, () => {
          if (!PP.alive(tok) || b.disabled) return;
          if (i === ans) {
            b.classList.add("right");
            row.querySelectorAll("button").forEach(x => (x.disabled = true));
            win(`Ya, ini yang paling ${kecil ? "kecil" : "besar"}!`);
          } else {
            b.disabled = true;
            b.classList.add("dim");
            fail(b, `Cari yang paling ${kecil ? "kecil" : "besar"}.`);
          }
        });
        row.appendChild(b);
      });
      stage.append(PP.el("div", "task-title", kecil ? "🐭 Paling kecil" : "🐘 Paling besar"), row);
      PP.prompt(`Mana ${it.nama.toLowerCase()} yang paling ${kecil ? "KECIL" : "BESAR"}?`, `Mana ${it.nama} yang paling ${kecil ? "kecil" : "besar"}?`);
    }
  };

  PP.daftar({
    id: "tangkap", name: "Tangkap Benda", desc: "Kelompok & ciri", icon: "🧺", c1: "#4ade80", c2: "#16a34a",
    music: "semangat", start, stop, pause: stop, resume() { if (stage && PP.active() && PP.active().id === "tangkap") next(); }
  });
})();
