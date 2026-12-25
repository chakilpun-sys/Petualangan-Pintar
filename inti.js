// =====================================================================
// INTI PETUALANGAN PINTAR
// Penyimpanan, audio (musik + efek lewat satu mesin suara), suara pemandu,
// bintang/telur/stiker, naik-turun level, menu, pengaturan.
// Setiap game mendaftar lewat PP.daftar({...}) di file game-*.js.
// =====================================================================
const APP_VERSION = "2026.12.26-a";
const MAX_LEVEL = 10;
const BENAR_NAIK = 5;   // jawaban benar berturut-turut untuk naik level
const SALAH_TURUN = 3;  // salah berturut-turut untuk turun level

const PP = (window.PP = {});
const $ = id => document.getElementById(id);

// ---------------------------------------------------------------------
// ALAT BANTU
// ---------------------------------------------------------------------
PP.rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
PP.pick = arr => arr[Math.floor(Math.random() * arr.length)];
PP.shuffle = arr => {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
PP.wait = ms => new Promise(r => setTimeout(r, ms));
PP.weighted = cfg => {
  const entries = Object.entries(cfg).filter(([, v]) => v && v.w);
  let total = entries.reduce((s, [, v]) => s + v.w, 0);
  let r = Math.random() * total;
  for (const [k, v] of entries) {
    if ((r -= v.w) < 0) return [k, v];
  }
  return entries[0];
};
// Ambil n benda berbeda dari pool (kunci unik dari keyFn)
PP.sample = (pool, n, keyFn = x => x) => {
  const out = [];
  const seen = new Set();
  for (const x of PP.shuffle(pool)) {
    const k = keyFn(x);
    if (seen.has(k)) continue;
    seen.add(k);
    out.push(x);
    if (out.length >= n) break;
  }
  return out;
};
PP.el = (tag, cls, html) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html !== undefined) e.innerHTML = html;
  return e;
};
// Ketuk yang responsif di HP (tanpa jeda 300ms, tanpa dobel)
PP.tap = (el, fn) => {
  let last = 0;
  const h = e => {
    const now = Date.now();
    if (now - last < 350) return;
    last = now;
    if (e.type === "pointerup" && e.pointerType === "mouse" && e.button !== 0) return;
    fn(e);
  };
  el.addEventListener("click", h);
  return el;
};

// Ketuk seketika saat jari menyentuh layar (tanpa menunggu jari diangkat)
PP.tapNow = (el, fn) => {
  let last = 0, touched = 0;
  el.addEventListener("pointerdown", e => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const now = Date.now();
    if (now - last < 120) return;
    last = now; touched = now;
    fn(e);
  });
  el.addEventListener("click", e => {
    const now = Date.now();
    if (now - touched < 800 || now - last < 120) return;
    last = now;
    fn(e);
  });
  return el;
};

// ---------------------------------------------------------------------
// PENYIMPANAN
// ---------------------------------------------------------------------
const STORAGE_KEY = "petualangan_pintar_v5";
function load(key) {
  try { return JSON.parse(localStorage.getItem(key) || "null"); } catch (e) { return null; }
}
const GAME_IDS = ["kata", "angka", "tangkap", "balap", "kartu", "warna", "tulis", "warung"];

const S = (PP.state = {
  stars: 0,
  eggProgress: 0,
  eggsReady: 0,
  openedEggs: 0,
  stickers: [],
  childName: "",
  fullName: "",                    // nama lengkap: diketik orang tua di Pengaturan, tidak pernah ditulis di kode
  musicOn: true,
  soundOn: true,
  blind: false,
  trophies: 0,
  levels: {},
  streaks: {},
  fails: {},
  recent: {},
  played: {},
  pulau: {},
  terakhir: ""                     // game terakhir dimainkan: tempat Panda berdiri di peta menu
});
GAME_IDS.forEach(g => {
  S.levels[g] = 1;
  S.streaks[g] = 0;
  S.fails[g] = 0;
  S.recent[g] = [];
  S.played[g] = 0;
});

function migrate() {
  const now = load(STORAGE_KEY);
  if (now) {
    Object.assign(S, now, {
      levels: Object.assign(S.levels, now.levels),
      streaks: Object.assign(S.streaks, now.streaks),
      fails: Object.assign(S.fails, now.fails),
      recent: Object.assign(S.recent, now.recent),
      played: Object.assign(S.played, now.played)
    });
    return;
  }
  // Ambil bintang, nama, stiker, piala dari versi lama
  const old = load("petualangan_pintar_v4") || load("petualangan_pintar_v3") || load("petualangan_pintar_v2");
  if (!old) return;
  S.stars = old.stars || 0;
  S.childName = old.childName || "";
  S.musicOn = old.musicOn !== false;
  S.soundOn = old.soundOn !== false;
  S.trophies = old.trophies || 0;
  const usedEggs = old.openedEggs || 0;
  const earned = Math.floor((old.stars || 0) / 5);
  S.eggsReady = Math.max(0, earned - usedEggs);
  S.openedEggs = usedEggs;
  S.eggProgress = (old.stars || 0) % 5;
  (old.stickers || []).forEach(id => {
    const emo = STIKER_LAMA[id];
    if (!emo) return;
    const sid = findStickerId(emo);
    if (sid && !S.stickers.includes(sid)) S.stickers.push(sid);
  });
}

PP.save = () => {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(S)); } catch (e) {}
};

// Riwayat soal per game supaya soal tidak cepat berulang
PP.fresh = (game, pool, keyFn = x => x, keep = 40) => {
  const recent = S.recent[game] || (S.recent[game] = []);
  const limit = Math.min(keep, Math.floor(pool.length * 0.7));
  const recentSet = new Set(recent.slice(-limit));
  const cand = pool.filter(x => !recentSet.has(keyFn(x)));
  const choice = PP.pick(cand.length ? cand : pool);
  PP.remember(game, keyFn(choice));
  return choice;
};
PP.remember = (game, key) => {
  const recent = S.recent[game] || (S.recent[game] = []);
  recent.push(key);
  if (recent.length > 120) recent.splice(0, recent.length - 120);
};
PP.isRecent = (game, key, n = 12) => (S.recent[game] || []).slice(-n).includes(key);

// ---------------------------------------------------------------------
// STIKER
// ---------------------------------------------------------------------
const ALL_STICKERS = [];
STIKER_TEMA.forEach(t =>
  t.isi.forEach(s => {
    const i = s.indexOf(" ");
    ALL_STICKERS.push({ id: "t:" + t.id + ":" + s.slice(0, i), emo: s.slice(0, i), nama: s.slice(i + 1), tema: t.id, emas: false });
  })
);
STIKER_EMAS.forEach((s, n) => {
  const i = s.indexOf(" ");
  ALL_STICKERS.push({ id: "e:" + n, emo: s.slice(0, i), nama: s.slice(i + 1), tema: "emas", emas: true });
});
function findStickerId(emo) {
  const s = ALL_STICKERS.find(x => !x.emas && x.emo === emo) || ALL_STICKERS.find(x => x.emo === emo);
  return s ? s.id : null;
}
migrate();
PP.stickerById = id => ALL_STICKERS.find(s => s.id === id);

// ---------------------------------------------------------------------
// MESIN AUDIO: musik latar + efek bunyi lewat Web Audio
// (bisa dikecilkan saat pemandu bicara, termasuk di iPhone)
// ---------------------------------------------------------------------
const IS_IOS = /iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}

// Audio diam: dipakai kalau Web Audio tidak tersedia atau gagal dibuat, supaya permainan tetap jalan.
function audioDiam() {
  const p = new Proxy(function () {}, {
    get(t, k) {
      if (k === "state") return "suspended";
      if (k === "currentTime") return 0;
      if (k === "then") return res => { if (res) res(undefined); return p; };
      if (k === "catch" || k === "finally") return () => p;
      if (k === Symbol.toPrimitive) return () => 0;
      return p;
    },
    apply() { return p; },
    construct() { return p; },
    set() { return true; }
  });
  return p;
}
const AC = (() => {
  try {
    const C = window.AudioContext || window.webkitAudioContext;
    if (C) return new C();
  } catch (e) {}
  return audioDiam();
})();
const master = AC.createGain();
const comp = AC.createDynamicsCompressor();
comp.threshold.value = -14;
comp.ratio.value = 4;
master.connect(comp);
comp.connect(AC.destination);
const musicBus = AC.createGain();
const sfxBus = AC.createGain();
musicBus.connect(master);
sfxBus.connect(master);
// Jalur suara narator rekaman: dikeraskan 2x lalu dijaga supaya tidak pecah (hasilnya sekitar dua kali lebih kuat dari rekaman aslinya)
const naratorBus = AC.createGain();
naratorBus.gain.value = 2;
{
  const c = AC.createDynamicsCompressor();
  c.threshold.value = -10; c.knee.value = 6; c.ratio.value = 12; c.attack.value = 0.002; c.release.value = 0.12;
  naratorBus.connect(c); c.connect(AC.destination);
}
const MUSIC_VOL = 0.42;
const MUSIC_DUCK = 0.12;
musicBus.gain.value = MUSIC_VOL;
sfxBus.gain.value = 1;

let audioUnlocked = false;
function unlockAudio() {
  if (AC.state !== "running") AC.resume().catch(() => {});
  if (audioUnlocked) return;
  try {
    const b = AC.createBuffer(1, 1, 22050);
    const s = AC.createBufferSource();
    s.buffer = b;
    s.connect(AC.destination);
    s.start(0);
    audioUnlocked = true;
  } catch (e) {}
}
["touchstart", "pointerdown", "click"].forEach(ev => document.addEventListener(ev, unlockAudio, { passive: true }));
function whenRunning(fn) {
  if (AC.state === "running") fn();
  else AC.resume().then(fn).catch(() => {});
}

// --- Musik ---
const TRACKS = {
  menu: "musik-menu-ceria.mp3",
  belajar: "musik-belajar-tenang.mp3",
  semangat: "musik-tangkap-semangat.mp3",
  balap: "musik-petualangan-3d.mp3"
};
const bufCache = {};
let curTrack = null;
let curSrc = null;
let curSrcGain = null;
let wantTrack = "menu";
let fallbackEl = null;

function loadBuffer(file) {
  if (bufCache[file]) return bufCache[file];
  bufCache[file] = fetch(file)
    .then(r => r.arrayBuffer())
    .then(ab => new Promise((res, rej) => AC.decodeAudioData(ab, res, rej)));
  bufCache[file].catch(() => { delete bufCache[file]; });
  return bufCache[file];
}
function stopMusicSource(fade = 0.4) {
  if (curSrc) {
    const s = curSrc, g = curSrcGain, t = AC.currentTime;
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(g.gain.value, t);
    g.gain.linearRampToValueAtTime(0.0001, t + fade);
    setTimeout(() => { try { s.stop(); } catch (e) {} }, fade * 1000 + 60);
  }
  curSrc = null;
  curSrcGain = null;
  curTrack = null;
  if (fallbackEl) fallbackEl.pause();
}
function playMusic() {
  if (!S.musicOn || document.hidden || !started) return;
  const file = TRACKS[wantTrack] || TRACKS.menu;
  if (curTrack === file && (curSrc || (fallbackEl && !fallbackEl.paused))) return;
  stopMusicSource();
  curTrack = file;
  loadBuffer(file)
    .then(buf => {
      if (curTrack !== file || !S.musicOn || document.hidden) return;
      whenRunning(() => {
        if (curTrack !== file || curSrc) return;
        const src = AC.createBufferSource();
        const g = AC.createGain();
        src.buffer = buf;
        src.loop = true;
        g.gain.value = 0.0001;
        src.connect(g);
        g.connect(musicBus);
        src.start(0);
        g.gain.linearRampToValueAtTime(1, AC.currentTime + 0.8);
        curSrc = src;
        curSrcGain = g;
      });
    })
    .catch(() => {
      // Cadangan: pemutar audio biasa
      if (!fallbackEl) {
        fallbackEl = new Audio();
        fallbackEl.loop = true;
      }
      fallbackEl.src = file;
      fallbackEl.volume = 0.5;
      fallbackEl.play().catch(() => {});
    });
}
PP.music = key => {
  wantTrack = key;
  playMusic();
};
function duck(on) {
  const t = AC.currentTime;
  musicBus.gain.cancelScheduledValues(t);
  musicBus.gain.setValueAtTime(musicBus.gain.value, t);
  musicBus.gain.linearRampToValueAtTime(on ? MUSIC_DUCK : MUSIC_VOL, t + (on ? 0.15 : 0.6));
  if (fallbackEl && !IS_IOS) fallbackEl.volume = on ? 0.18 : 0.5;
}

// --- Efek bunyi sintetis ---
function tone(freq, { type = "sine", dur = 0.15, vol = 0.3, at = 0, slide = 0 } = {}) {
  if (!S.soundOn || document.hidden) return;
  whenRunning(() => {
    const t = AC.currentTime + at;
    const o = AC.createOscillator();
    const g = AC.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(sfxBus);
    o.start(t);
    o.stop(t + dur + 0.05);
  });
}
// Klakson kendaraan. Tiap bunyi: [mulai, lama, [nada-nada]]
const KLAKSON = {
  mobil: [[0, 0.16, [415, 523]], [0.24, 0.3, [415, 523]]],                      // tin tiin
  bus: [[0, 0.65, [233, 294]]],                                                 // toooot
  pemadam: [[0, 0.32, [440]], [0.32, 0.32, [587]], [0.64, 0.32, [440]], [0.96, 0.32, [587]]],   // ni no ni no
  kereta: [[0, 0.28, [311, 392, 494]], [0.36, 0.75, [311, 392, 494]]]           // tut tuuut
};
function bunyiKlakson(ctx, tujuan, jenis, t0) {
  const f = ctx.createBiquadFilter();
  f.type = "lowpass"; f.frequency.value = 2200; f.connect(tujuan);              // lembutkan supaya tidak melengking
  (KLAKSON[jenis] || KLAKSON.mobil).forEach(([mulai, lama, nada]) => nada.forEach(n => {
    const o = ctx.createOscillator(), g = ctx.createGain(), t = t0 + mulai, v = 0.26 / Math.sqrt(nada.length);
    o.type = "sawtooth"; o.frequency.value = n;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(v, t + 0.02);
    g.gain.setValueAtTime(v, t + lama - 0.05);
    g.gain.linearRampToValueAtTime(0.0001, t + lama);
    o.connect(g); g.connect(f); o.start(t); o.stop(t + lama + 0.02);
  }));
}
let klaksonSelesai = 0;
PP.klakson = jenis => {
  if (!S.soundOn || document.hidden || Date.now() < klaksonSelesai) return;     // tidak bertumpuk kalau diketuk cepat
  const k = KLAKSON[jenis] || KLAKSON.mobil, akhir = k[k.length - 1];
  klaksonSelesai = Date.now() + (akhir[0] + akhir[1]) * 1000;
  whenRunning(() => bunyiKlakson(AC, sfxBus, jenis, AC.currentTime));
};
PP.klakson.uji = bunyiKlakson;
let blipT = 0;
function blip(ms) {
  if (PP.speaking || !S.musicOn) return;
  duck(true);
  clearTimeout(blipT);
  blipT = setTimeout(() => { if (!PP.speaking) duck(false); }, ms);
}
function bell(freq, vol = 0.55, at = 0) {
  [[1, vol, 0.55], [2.01, vol * 0.4, 0.35], [3.02, vol * 0.18, 0.2]].forEach(([m, v, d]) =>
    tone(freq * m, { dur: d, vol: v, at })
  );
}
const SCALE = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5];
PP.sfx = {
  bump: () => { blip(700); tone(140, { type: "sine", dur: 0.22, vol: 0.9, slide: 0.5 }); tone(90, { type: "triangle", dur: 0.18, vol: 0.7, slide: 0.6 }); tone(520, { type: "sine", dur: 0.25, vol: 0.4, at: 0.12, slide: 1.8 }); },
  zing: () => { blip(800); tone(400, { type: "sawtooth", dur: 0.35, vol: 0.3, slide: 4 }); tone(800, { type: "sine", dur: 0.4, vol: 0.4, at: 0.1, slide: 2.5 }); },
  tap: () => tone(660, { type: "triangle", dur: 0.08, vol: 0.22 }),
  pop: () => tone(420, { type: "sine", dur: 0.12, vol: 0.35, slide: 2.2 }),
  ting: i => { blip(450); bell(SCALE[(i || 0) % SCALE.length], 1.0); },
  count: i => { blip(450); bell(SCALE[(i || 0) % SCALE.length] * 0.75, 0.85); },
  flip: () => tone(900, { type: "triangle", dur: 0.06, vol: 0.18, slide: 0.6 }),
  win: () => { [0, 2, 4, 7].forEach((n, k) => bell(SCALE[n % 8] * (n >= 7 ? 2 : 1), 0.45, k * 0.1)); },
  wrong: () => { tone(330, { type: "triangle", dur: 0.18, vol: 0.3 }); tone(247, { type: "triangle", dur: 0.28, vol: 0.3, at: 0.15 }); },
  levelup: () => { [0, 2, 4, 5, 7].forEach((n, k) => bell(SCALE[n] , 0.5, k * 0.12)); bell(SCALE[7] * 1.5, 0.5, 0.7); },
  whoosh: () => tone(200, { type: "sawtooth", dur: 0.35, vol: 0.28, slide: 4 }),
  boost: () => { tone(300, { type: "square", dur: 0.4, vol: 0.12, slide: 3 }); bell(1318.5, 0.35, 0.05); },
  egg: () => tone(250, { type: "triangle", dur: 0.12, vol: 0.4, slide: 0.7 })
};

// ---------------------------------------------------------------------
// SUARA PEMANDU (otomatis memilih suara Indonesia terbaik)
// ---------------------------------------------------------------------
let voice = null;
let idVoices = [];
function rankVoice(v) {
  const n = (v.name || "").toLowerCase();
  let s = 0;
  const uri = (v.voiceURI || "").toLowerCase();
  if (/enhanced|ditingkatkan|premium|lanjutan|neural|natural/.test(n) || /enhanced|premium/.test(uri)) s += 10;
  if (/damayanti/.test(n)) s += 5;
  if (/google/.test(n)) s += 3;
  if (v.localService) s += 1;
  return s;
}
function loadVoices() {
  if (!("speechSynthesis" in window)) return;
  idVoices = speechSynthesis.getVoices().filter(v => /^id([-_]|$)/i.test(v.lang || ""));
  voice = idVoices.slice().sort((a, b) => rankVoice(b) - rankVoice(a))[0] || null;
}
if ("speechSynthesis" in window) {
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
}
PP.huruf = L => String(L);
let speechSeq = 0;
const liveUtter = [];
PP.speaking = false;

const sleepMs = ms => new Promise(r => setTimeout(r, ms));
function speakTTS(spoken, opts, my, standalone) {
  return new Promise(resolve => {
    if (!("speechSynthesis" in window) || !spoken) return resolve();
    const go = () => {
      if (my !== speechSeq) return resolve();
      const u = new SpeechSynthesisUtterance(spoken);
      u.lang = "id-ID";
      if (voice) u.voice = voice;
      u.rate = opts.rate || 1.0;
      u.pitch = 1.0;
      let done = false;
      const fin = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        const i = liveUtter.indexOf(u);
        if (i >= 0) liveUtter.splice(i, 1);
        if (standalone && my === speechSeq) { PP.speaking = false; duck(false); }
        resolve();
      };
      const timer = setTimeout(fin, Math.max(2500, spoken.length * 110 + 2200));
      u.onend = fin;
      u.onerror = fin;
      liveUtter.push(u);
      if (standalone) { PP.speaking = true; duck(true); }
      speechSynthesis.speak(u);
    };
    if (speechSynthesis.speaking || speechSynthesis.pending) {
      speechSynthesis.cancel();
      setTimeout(go, 90);
    } else {
      try { speechSynthesis.resume(); } catch (e) {}
      go();
    }
  });
}
PP.speak = (text, opts = {}) => {
  if (!S.soundOn || document.hidden || !text) return Promise.resolve();
  const my = ++speechSeq, R = PP.rekaman, hp = () => speakTTS(String(text).toLowerCase(), opts, my, true);
  if (!R) return hp();
  R.henti();
  if (!R.cari(text)) return hp();                                   // belum ada rekamannya: suara HP seperti biasa
  if ("speechSynthesis" in window && (speechSynthesis.speaking || speechSynthesis.pending)) speechSynthesis.cancel();
  return R.putar(text, AC, naratorBus, () => my === speechSeq, () => { PP.speaking = true; duck(true); }).then(ok => {
    if (my !== speechSeq) return;
    if (!ok) return hp();
    PP.speaking = false; duck(false);
  });
};
PP.hush = () => {
  speechSeq++;
  if (PP.rekaman) PP.rekaman.henti();
  if ("speechSynthesis" in window) speechSynthesis.cancel();
  PP.speaking = false;
  duck(false);
};

// ---------------------------------------------------------------------
// KONFETI
// ---------------------------------------------------------------------
const cv = $("confetti");
const cx = cv.getContext("2d");
let parts = [];
let confRaf = 0;
function sizeConf() {
  cv.width = innerWidth * devicePixelRatio;
  cv.height = innerHeight * devicePixelRatio;
}
addEventListener("resize", sizeConf);
sizeConf();
PP.confetti = (amount = 70) => {
  const colors = ["#f43f5e", "#f59e0b", "#22c55e", "#3b82f6", "#a855f7", "#facc15", "#ec4899"];
  const W = cv.width, H = cv.height;
  for (let i = 0; i < amount; i++) {
    parts.push({
      x: W / 2 + (Math.random() - 0.5) * W * 0.3, y: H * 0.45,
      vx: (Math.random() - 0.5) * 26 * devicePixelRatio, vy: (-Math.random() * 22 - 8) * devicePixelRatio,
      r: (5 + Math.random() * 6) * devicePixelRatio, c: PP.pick(colors), a: Math.random() * 6, va: (Math.random() - 0.5) * 0.4, life: 0
    });
  }
  if (!confRaf) confRaf = requestAnimationFrame(drawConf);
};
function drawConf() {
  cx.clearRect(0, 0, cv.width, cv.height);
  parts.forEach(p => {
    p.vy += 0.9 * devicePixelRatio;
    p.vx *= 0.97;
    p.x += p.vx;
    p.y += p.vy;
    p.a += p.va;
    p.life++;
    cx.save();
    cx.translate(p.x, p.y);
    cx.rotate(p.a);
    cx.fillStyle = p.c;
    cx.fillRect(-p.r / 2, -p.r / 3, p.r, p.r * 0.66);
    cx.restore();
  });
  parts = parts.filter(p => p.y < cv.height + 40 && p.life < 200);
  confRaf = parts.length ? requestAnimationFrame(drawConf) : 0;
  if (!parts.length) cx.clearRect(0, 0, cv.width, cv.height);
}

// ---------------------------------------------------------------------
// TOAST
// ---------------------------------------------------------------------
let toastT = 0;
PP.toast = (text, ms = 1800) => {
  const t = $("toast");
  t.textContent = text;
  t.classList.add("show");
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove("show"), ms);
};

// ---------------------------------------------------------------------
// GAME, LEVEL, PEMANDU
// ---------------------------------------------------------------------
const GAMES = [];
PP.games = GAMES;
PP.daftar = g => GAMES.push(g);
let active = null;
let token = 0;
PP.active = () => active;
PP.level = (id = active && active.id) => S.levels[id] || 1;
PP.newRound = () => ++token;
PP.alive = t => t === token && !!active;
// nama lengkap per kata, huruf kecil a-z saja (yang bisa ditulis di game Tulis); kosong kalau belum diisi
PP.fullName = () => String(S.fullName || "").normalize("NFD").toLowerCase().split(/\s+/).map(x => x.replace(/[^a-z]/g, "")).filter(Boolean);
PP.name = () => (S.childName || "").trim().replace(/(^|\s)([a-zà-ÿ])/g, (m, a, b) => a + b.toUpperCase());

const guidePanda = $("guide-panda");
const guideBubble = $("guide-bubble");
let promptText = "";
let promptSpeak = "";
// Teks + suara soal. Ketuk gelembung pemandu untuk mendengar lagi.
PP.prompt = (text, speak = text) => {
  promptText = text;
  promptSpeak = speak;
  setGuide("normal", text);
  return PP.speak(speak);
};
PP.repeatPrompt = () => {
  if (!promptSpeak) return;
  setGuide("normal", promptText);
  PP.speak(promptSpeak);
};
function setGuide(mood, text) {
  guidePanda.className = "guide-panda " + mood;
  void guidePanda.offsetWidth;
  guidePanda.classList.add("bump");
  guidePanda.textContent = mood === "happy" ? "🥳" : mood === "sad" ? "🤔" : "🐼";
  guideBubble.textContent = text;
  guideBubble.className = "guide-bubble " + mood;
}
PP.setGuide = setGuide;
PP.restoreGuide = () => { if (promptText && guideBubble.classList.contains("sad")) setGuide("normal", promptText); };
PP.tap(guideBubble, () => PP.repeatPrompt());
PP.tap(guidePanda, () => PP.repeatPrompt());

function renderTop() {
  if (!active) return;
  $("btn-home").textContent = (active.pulau || active.layar) && (active.pulau || active.layar).bisaMundur() ? "⬅️" : "🏠";
  if (active.pulau) return renderTopPulau(active);
  $("g-level").textContent = "Level " + PP.level();
  $("g-level").classList.toggle("hidden", !!active.noLevel);
  $("g-streak").classList.toggle("hidden", !!active.noLevel);
  $("g-stars").textContent = S.stars;
  const st = $("g-streak");
  st.innerHTML = "";
  for (let i = 0; i < BENAR_NAIK; i++) st.appendChild(PP.el("i", i < S.streaks[active.id] ? "on" : ""));
}
PP.renderTop = renderTop;
// Game bersistem pulau: "Pulau 2 / Level 3", titik = soal yang sudah benar di level ini
function renderTopPulau(g) {
  const m = g.pulau.posisi(), lv = $("g-level"), st = $("g-streak");
  lv.classList.remove("hidden");
  lv.innerHTML = !m ? g.name : m.l ? `<small>${g.pulau.sebut} ${m.p}</small>Level ${m.l}` : g.pulau.sebut + " " + m.p;
  const main = !!m && m.layar === "main" && m.total > 1;
  st.classList.toggle("hidden", !main);
  st.innerHTML = "";
  if (main) for (let i = 0; i < m.total; i++) st.appendChild(PP.el("i", i < m.benar ? "on" : ""));
  $("g-stars").textContent = S.stars;
}

const PUJIAN = ["Pintar!", "Hebat sekali!", "Keren!", "Betul!", "Wah, hebat!", "Mantap!", "Luar biasa!", "Kamu jago!", "Benar sekali!"];
const SEMANGAT = ["Hampir! Coba lagi!", "Belum tepat, yuk coba lagi!", "Tidak apa-apa, coba lagi!", "Yuk, pasti bisa!"];

function addStar(n = 1) {
  S.stars += n;
  for (let i = 0; i < n; i++) {
    S.eggProgress++;
    const cost = HARGA_TELUR(S.openedEggs + S.eggsReady);
    if (S.eggProgress >= cost) {
      S.eggProgress -= cost;
      S.eggsReady++;
      PP.toast("🥚 Telur kejutan baru siap dibuka!");
    }
  }
}
PP.addStar = addStar;

// Jawaban benar. opts: { say, text, next, stars, delay }
PP.correct = (opts = {}) => {
  const g = active;
  if (!g) return;
  const t = token;
  PP.sfx.win();
  PP.confetti(opts.big ? 110 : 60);
  addStar(opts.stars === undefined ? 1 : opts.stars);
  S.fails[g.id] = 0;
  if (!g.pulau) S.streaks[g.id]++;
  S.played[g.id] = (S.played[g.id] || 0) + 1;
  const nama = PP.name();
  let puji = PP.pick(PUJIAN);
  if (nama && Math.random() < 0.5) puji = puji.replace(/[!.]$/, "") + " " + nama + "!";
  let leveled = false;
  if (S.streaks[g.id] >= BENAR_NAIK) {
    S.streaks[g.id] = 0;
    if (S.levels[g.id] < MAX_LEVEL) {
      S.levels[g.id]++;
      leveled = true;
    } else {
      addStar(2);
      PP.toast("🏆 Juara level tertinggi! Bonus 2 bintang!");
    }
  }
  PP.save();
  renderTop();
  setGuide("happy", opts.text ? puji + " " + opts.text : puji);
  const talk = PP.speak(opts.say ? puji + " " + opts.say : puji);
  return Promise.all([talk, PP.wait(opts.delay || 1100)])
    .then(() => (leveled ? levelUpShow(g) : null))
    .then(() => PP.wait(250))
    .then(() => {
      if (active === g && token === t && opts.next) opts.next();
    });
};

// Soal selesai tapi tadi sempat salah: dipuji, tanpa bintang & tanpa menambah deret benar
PP.solved = (opts = {}) => {
  const g = active;
  if (!g) return;
  const t = token;
  PP.sfx.ting(4);
  PP.confetti(25);
  const s = PP.pick(["Bagus, sudah benar!", "Nah, betul begitu!", "Pintar, terus berlatih!"]);
  setGuide("happy", opts.text ? s + " " + opts.text : s);
  return Promise.all([PP.speak(opts.say ? s + " " + opts.say : s), PP.wait(opts.delay || 900)])
    .then(() => PP.wait(200))
    .then(() => { if (active === g && token === t && opts.next) opts.next(); });
};

// Jawaban salah. opts: { say, text, onDown }. Mengembalikan true bila turun level.
PP.wrong = (opts = {}) => {
  const g = active;
  if (!g) return false;
  PP.sfx.wrong();
  S.streaks[g.id] = 0;
  S.fails[g.id] = (S.fails[g.id] || 0) + 1;
  if (!g.pulau && S.fails[g.id] >= SALAH_TURUN && S.levels[g.id] > 1 && opts.onDown) {
    S.fails[g.id] = 0;
    S.levels[g.id]--;
    PP.save();
    renderTop();
    const t = token;
    setGuide("sad", "Kita latihan di Level " + S.levels[g.id] + " dulu!");
    Promise.all([PP.speak("Tidak apa-apa, kita latihan di level " + S.levels[g.id] + " dulu!"), PP.wait(1200)]).then(() => {
      if (active === g && token === t) opts.onDown();
    });
    return true;
  }
  PP.save();
  renderTop();
  const s = opts.text || PP.pick(SEMANGAT);
  setGuide("sad", s);
  PP.speak(opts.say || s);
  return false;
};

// Naik level: tampilkan stiker emas
PP.stikerEmas = () => {
  const owned = new Set(S.stickers);
  const gold = ALL_STICKERS.filter(s => s.emas && !owned.has(s.id));
  const prize = gold.length ? PP.pick(gold) : null;
  if (prize) S.stickers.push(prize.id);
  return prize;
};
function levelUpShow(g) {
  const prize = PP.stikerEmas();
  PP.save();
  const ov = $("ov-levelup");
  $("lu-title").textContent = "Naik ke Level " + S.levels[g.id] + "!";
  $("lu-sticker").textContent = prize ? prize.emo : "🏆";
  $("lu-sub").textContent = prize ? "Stiker emas: " + prize.nama : "Kamu juara!";
  ov.classList.add("show");
  PP.sfx.levelup();
  PP.confetti(140);
  renderTop();
  const say = "Hore! Naik ke level " + S.levels[g.id] + "!" + (prize ? " Kamu dapat stiker emas " + prize.nama + "!" : "");
  return Promise.all([PP.speak(say), PP.wait(2600)]).then(() => {
    ov.classList.remove("show");
    return PP.wait(300);
  });
}

PP.levelUpShow = () => (active ? levelUpShow(active) : Promise.resolve());

// ---------------------------------------------------------------------
// LAYAR
// ---------------------------------------------------------------------
function show(id) {
  document.querySelectorAll(".screen").forEach(s => s.classList.toggle("active", s.id === id));
}
// Layar tetap menyala selama game dimainkan (bukan di menu)
let wakeLockObj = null;
async function keepAwake(on) {
  try {
    if (on) {
      if (!("wakeLock" in navigator) || wakeLockObj || document.hidden) return;
      wakeLockObj = await navigator.wakeLock.request("screen");
      wakeLockObj.addEventListener("release", () => { wakeLockObj = null; });
    } else if (wakeLockObj) {
      const w = wakeLockObj;
      wakeLockObj = null;
      await w.release();
    }
  } catch (e) { wakeLockObj = null; }
}
PP.openGame = id => {
  const g = GAMES.find(x => x.id === id);
  if (!g) return;
  PP.hush();
  active = g;
  token++;
  const stage = $("stage");
  stage.innerHTML = "";
  stage.className = "stage stage-" + g.id;
  document.body.dataset.game = g.id;
  show("scr-game");
  $("guide").classList.toggle("hidden", !!g.noGuide);
  renderTop();
  PP.music(g.music || "belajar");
  g.start(stage);
  keepAwake(true);
};
PP.home = () => {
  keepAwake(false);
  if (active && active.stop) active.stop();
  active = null;
  token++;
  PP.hush();
  document.body.dataset.game = "";
  $("stage").innerHTML = "";
  show("scr-menu");
  renderMenu();
  PP.music("menu");
};
PP.tap($("btn-home"), () => {
  PP.sfx.tap();
  const nav = active && (active.pulau || active.layar);
  if (nav && nav.mundur()) return;
  PP.home();
});

// ---------------------------------------------------------------------
// MENU
// ---------------------------------------------------------------------
function greeting() {
  const h = new Date().getHours();
  const w = h < 4 ? "malam" : h < 11 ? "pagi" : h < 15 ? "siang" : h < 18 ? "sore" : "malam";
  const n = PP.name() || "anak pintar";
  return PP.pick([
    `Selamat ${w} ${n}! Mau main apa hari ini?`,
    `Halo ${n}! Yuk kumpulkan bintang dan buka telur kejutan!`,
    `Selamat ${w} ${n}! Panda sudah siap bermain!`,
    `Hai ${n}! Pilih permainan yang kamu suka!`
  ]);
}
PP.greet = () => {
  const t = greeting();
  $("hero-bubble").textContent = t;
  const p = $("hero-panda");
  p.classList.remove("wave");
  void p.offsetWidth;
  p.classList.add("wave");
  return PP.speak(t);
};
PP.tap($("hero"), () => { PP.sfx.pop(); PP.greet(); });

// Korsel game: satu game besar di tengah, tetangganya mengecil, memutar, dan memudar di kiri dan kanan. Digeser berputar tanpa ujung.
// Ketuk yang di tengah = main, ketuk yang di samping = geser ke sana. Narator menyebut nama game yang sedang di tengah.
// dunia = pemandangan di belakangnya (pulau-gambar.js), mengikuti tempat yang sedang dimainkan. Game baru tanpa dunia memakai sanggar.
const DUNIA_MENU = { kartu: "angkasa", tangkap: "awan", tulis: "buku", warna: "sanggar", kata: "kebun", balap: "arena", angka: "laut", warung: "pasar" };
const URUTAN_MENU = ["angka", "kata", "tulis", "warung", "tangkap", "kartu", "balap", "warna"];
const korsel = (() => {
  let luar, kartu = [], latar = [], daftar = [], n = 0, pos = 0, tuju = 0, raf = 0, terakhirT = 0, seret = null, tengah = -1, sebutT = 0, pergi = false;
  const mod = i => ((i % n) + n) % n;
  function latarGame(g, w, h) {
    const D = PP.dunia[DUNIA_MENU[g.id] || "sanggar"], pl = g.pulau && g.pulau.kini(), t = D.tema ? D.tema(pl ? pl.p : 1) : { langit: ["#f9a8d4", "#fff1f2"] };
    const l = t.langit || ["#7dd3fc", "#e0f7ff"], e = PP.el("div", "kr-latar", D.dalam ? D.dalam(pl ? pl.p : 1, w, h, [[w * 0.5, h * 0.94], [w * 0.36, h * 0.66], [w * 0.62, h * 0.42], [w * 0.5, h * 0.3]]) : "");
    e.style.background = `linear-gradient(${l[0]}, ${l[1]} 45%)`;
    return e;
  }
  function gambar() {
    luar = $("game-grid");
    const lama = daftar[mod(tengah)], w = luar.clientWidth || 360, h = luar.clientHeight || 400;
    luar.innerHTML = "";
    daftar = GAMES.slice().sort((a, b) => (URUTAN_MENU.indexOf(a.id) + 1 || 99) - (URUTAN_MENU.indexOf(b.id) + 1 || 99));
    n = daftar.length; pergi = false; seret = null;
    const mulai = Math.max(0, daftar.findIndex(g => g.id === (lama ? lama.id : S.terakhir)));
    const sisi = Math.round(Math.min(w * 0.66, h - 104, 340));                                  // papan nama butuh sekitar 90 piksel di bawah kartu
    luar.style.setProperty("--sisi", sisi + "px");
    latar = daftar.map(g => { const e = latarGame(g, w, h); luar.append(e); return e; });
    kartu = daftar.map(g => {
      const D = PP.dunia[DUNIA_MENU[g.id] || "sanggar"], pl = g.pulau && g.pulau.kini(), e = PP.el("button", "kr-kartu");
      e.dataset.id = g.id;
      e.style.setProperty("--c1", g.c1); e.style.setProperty("--c2", g.c2);
      let titik = "";
      if (pl) for (let k = 1; k <= PP.LEVEL_PER_PULAU; k++) titik += `<i class="${k < pl.l ? "on" : ""}"></i>`;
      e.innerHTML = `<span class="kr-ubin"><span class="kr-dunia">${D.tempat(pl ? pl.p : 1)}</span><em>${g.icon}</em></span><span class="kr-papan"><b>${g.name}</b><small>${pl ? `${g.pulau.sebut} ${pl.p} · Level ${pl.l}` : g.noLevel ? "Bebas" : "Level " + PP.level(g.id)}</small>${titik ? `<span class="kr-titik">${titik}</span>` : ""}</span>`;
      luar.append(e);
      return e;
    });
    pos = tuju = mulai; tengah = -1;
    atur(true);
  }
  // letakkan semua kartu menurut jaraknya dari tengah
  function atur(diam) {
    const lebar = parseFloat(luar.style.getPropertyValue("--sisi")) || 200;
    kartu.forEach((e, i) => {
      let d = mod(i - pos); if (d > n / 2) d -= n;
      const j = Math.abs(d), m = Math.min(1, j);
      if (j > 2.1) { e.style.visibility = "hidden"; return; }
      e.style.visibility = "";
      e.style.transform = `translate(-50%, -50%) translateX(${(d * lebar * (0.77 - 0.12 * Math.max(0, j - 1))).toFixed(1)}px) perspective(900px) rotateY(${(-Math.max(-1, Math.min(1, d)) * 38).toFixed(1)}deg) scale(${(1 - 0.42 * m).toFixed(3)})`;
      e.style.opacity = Math.max(0, 1 - 0.5 * m - Math.max(0, j - 1) * 0.6).toFixed(3);
      e.style.zIndex = 20 - Math.round(j * 6);
    });
    const t = mod(Math.round(pos));
    if (t === tengah) return;
    tengah = t;
    kartu.forEach((e, i) => e.classList.toggle("pilih", i === t));
    latar.forEach((e, i) => e.classList.toggle("tampak", i === t));
    if (diam) return;
    PP.sfx.tap();
    clearTimeout(sebutT);                                                                        // disebut setelah gesernya mereda, jadi geser cepat tidak membuat narator menumpuk
    sebutT = setTimeout(() => { if (!active && !pergi) PP.speak(daftar[tengah].name + "!"); }, 260);
  }
  function jalan(ts) {
    raf = 0;
    const dt = Math.min(0.05, terakhirT ? (ts - terakhirT) / 1000 : 0.016); terakhirT = ts;
    pos += (tuju - pos) * (1 - Math.exp(-dt * 13));
    if (Math.abs(tuju - pos) < 0.003) { pos = tuju = mod(tuju); terakhirT = 0; atur(); return; }
    atur();
    raf = requestAnimationFrame(jalan);
  }
  const gerak = ke => { tuju = ke; if (!raf) { terakhirT = 0; raf = requestAnimationFrame(jalan); } };
  function main() {
    if (pergi || active) return;
    const g = daftar[tengah];
    pergi = true;
    clearTimeout(sebutT);
    PP.sfx.pop();
    S.terakhir = g.id; PP.save();
    kartu[tengah].classList.add("mulai");
    setTimeout(() => { if (!active) PP.openGame(g.id); }, 220);
  }
  function pasang() {
    const el = $("game-grid");
    el.addEventListener("pointerdown", e => {
      if (seret || pergi || (e.pointerType === "mouse" && e.button !== 0)) return;
      cancelAnimationFrame(raf); raf = 0;
      const k = e.target.closest && e.target.closest(".kr-kartu");
      seret = { id: e.pointerId, x0: e.clientX, x: e.clientX, t: e.timeStamp, v: 0, awal: pos, geser: false, kena: k ? kartu.indexOf(k) : -1, lebar: (parseFloat(el.style.getPropertyValue("--sisi")) || 200) * 0.77 };
      try { el.setPointerCapture(e.pointerId); } catch (x) {}
    });
    el.addEventListener("pointermove", e => {
      const s = seret;
      if (!s || e.pointerId !== s.id) return;
      if (!s.geser && Math.abs(e.clientX - s.x0) > 9) s.geser = true;
      if (!s.geser) return;
      const dt = Math.max(1, e.timeStamp - s.t);
      s.v = s.v * 0.6 + ((e.clientX - s.x) / dt) * 0.4;                                          // piksel per milidetik
      s.x = e.clientX; s.t = e.timeStamp;
      pos = s.awal - (e.clientX - s.x0) / s.lebar;
      atur();
    });
    const lepas = e => {
      const s = seret;
      if (!s || e.pointerId !== s.id) return;
      seret = null;
      if (s.geser) {
        const v = e.timeStamp - s.t > 90 ? 0 : s.v, asal = Math.round(s.awal);
        let ke = Math.round(pos - v * 190 / s.lebar);
        if (ke === asal && Math.abs(pos - s.awal) > 0.16) ke = asal + Math.sign(pos - s.awal);     // jari anak sering menggeser pendek
        return gerak(Math.max(asal - 3, Math.min(asal + 3, ke)));
      }
      if (e.type === "pointercancel" || s.kena < 0) return gerak(Math.round(pos));
      if (s.kena === tengah && Math.abs(pos - Math.round(pos)) < 0.25) { gerak(Math.round(pos)); return main(); }
      let d = mod(s.kena - pos); if (d > n / 2) d -= n;
      gerak(Math.round(pos + d));
    };
    el.addEventListener("pointerup", lepas);
    el.addEventListener("pointercancel", lepas);
    addEventListener("resize", () => { if (!active && n) gambar(); });
  }
  pasang();
  return { gambar, info: () => ({ tengah: daftar[tengah] && daftar[tengah].id, daftar: daftar.map(g => g.id) }) };
})();
PP.korsel = korsel;
function renderMenu() {
  $("menu-stars").textContent = S.stars;
  $("menu-trophies").textContent = S.trophies;
  $("book-count").textContent = S.stickers.length + "/" + ALL_STICKERS.length;
  korsel.gambar();
  // Telur
  const ready = S.eggsReady;
  const cost = HARGA_TELUR(S.openedEggs + ready);
  const card = $("egg-card");
  card.classList.toggle("ready", ready > 0);
  if (ready > 0) {
    $("egg-emoji").textContent = "🎁";
    $("egg-title").textContent = `Buka Telur! (${ready} siap)`;
    $("egg-sub").textContent = "Ketuk untuk dapat stiker baru!";
    $("egg-fill").style.width = "100%";
  } else {
    $("egg-emoji").textContent = "🥚";
    $("egg-title").textContent = "Telur Kejutan";
    $("egg-sub").textContent = `Kurang ${cost - S.eggProgress} bintang lagi`;
    $("egg-fill").style.width = (S.eggProgress / cost) * 100 + "%";
  }
}
PP.renderMenu = renderMenu;

// ---------------------------------------------------------------------
// OVERLAY (pengaturan, buku stiker, telur)
// ---------------------------------------------------------------------
function openOv(id) { $(id).classList.add("show"); }
function closeOv(id) { $(id).classList.remove("show"); }
document.querySelectorAll("[data-close]").forEach(b =>
  PP.tap(b, () => { PP.sfx.tap(); b.closest(".overlay").classList.remove("show"); renderMenu(); })
);

// --- Pengaturan ---
function updateDiag() {
  $("diag").textContent = `Versi ${APP_VERSION}`;
}
PP.tap($("btn-settings"), () => {
  PP.sfx.tap();
  $("set-name").value = S.childName;
  $("set-fullname").value = S.fullName;
  $("set-music").checked = S.musicOn;
  $("set-sound").checked = S.soundOn;
  const lg = $("set-levels");
  lg.innerHTML = "";
  GAMES.filter(g => !g.noLevel).forEach(g => {
    lg.appendChild(PP.el("span", "", g.icon + " " + g.name));
    const sel = PP.el("select");
    sel.dataset.game = g.id;
    const pl = g.pulau && g.pulau.kini();
    for (let i = 1; i <= (pl ? Math.max(g.pulau.jumlah + 1, pl.p + 5) : MAX_LEVEL); i++) {
      const o = PP.el("option", "", (pl ? g.pulau.sebut + " " : "Level ") + i);
      o.value = i;
      sel.appendChild(o);
    }
    sel.value = pl ? pl.p : PP.level(g.id);
    lg.appendChild(sel);
  });
  loadVoices();
  updateDiag();
  openOv("ov-settings");
});
PP.tap($("btn-test"), () => {
  unlockAudio();
  loadVoices();
  PP.sfx.ting(0);
  setTimeout(() => PP.sfx.ting(2), 220);
  setTimeout(() => PP.sfx.ting(4), 440);
  setTimeout(() => PP.speak("Halo! Suara pemandu sudah berfungsi."), 700);
  setTimeout(updateDiag, 400);
});
PP.tap($("btn-save"), () => {
  S.childName = $("set-name").value.trim();
  S.fullName = $("set-fullname").value.trim();
  const wasMusic = S.musicOn;
  S.musicOn = $("set-music").checked;
  S.soundOn = $("set-sound").checked;
  loadVoices();
  document.querySelectorAll("#set-levels select").forEach(sel => {
    const id = sel.dataset.game;
    const v = parseInt(sel.value, 10);
    const g = GAMES.find(x => x.id === id);
    if (g.pulau) {
      if (v !== g.pulau.kini().p) g.pulau.lompat(v);
      return;
    }
    if (v !== S.levels[id]) {
      S.levels[id] = v;
      S.streaks[id] = 0;
      S.fails[id] = 0;
    }
  });
  PP.save();
  if (!S.musicOn) stopMusicSource();
  else if (!wasMusic) playMusic();
  if (!S.soundOn) PP.hush();
  closeOv("ov-settings");
  renderMenu();
  PP.toast("✅ Pengaturan disimpan");
});

// --- Buku stiker ---
let bookTab = "darat";
function renderBook() {
  const tabs = $("book-tabs");
  tabs.innerHTML = "";
  const all = STIKER_TEMA.map(t => ({ id: t.id, ikon: t.ikon, nama: t.nama })).concat([{ id: "emas", ikon: "🏆", nama: "Stiker Emas" }]);
  all.forEach(t => {
    const have = ALL_STICKERS.filter(s => s.tema === t.id && S.stickers.includes(s.id)).length;
    const b = PP.el("button", "tab" + (t.id === bookTab ? " on" : ""), `${t.ikon}<small>${have}</small>`);
    PP.tap(b, () => { PP.sfx.tap(); bookTab = t.id; renderBook(); PP.speak(t.nama); });
    tabs.appendChild(b);
  });
  $("book-total").textContent = `(${S.stickers.length}/${ALL_STICKERS.length})`;
  const grid = $("sticker-grid");
  grid.innerHTML = "";
  ALL_STICKERS.filter(s => s.tema === bookTab).forEach(s => {
    const has = S.stickers.includes(s.id);
    const c = PP.el("button", "sticker" + (has ? " has" : "") + (s.emas ? " gold" : ""), has ? `<span>${s.emo}</span><small>${s.nama}</small>` : `<span>❔</span><small>???</small>`);
    PP.tap(c, () => {
      if (has) {
        PP.sfx.pop();
        c.classList.remove("jig");
        void c.offsetWidth;
        c.classList.add("jig");
        PP.speak(s.nama, {});
      } else {
        PP.speak(s.emas ? "Stiker emas didapat kalau kamu menamatkan satu pulau, kandang, atau planet!" : "Buka telur kejutan untuk dapat stiker ini!");
      }
    });
    grid.appendChild(c);
  });
}
PP.tap($("book-card"), () => { PP.sfx.tap(); renderBook(); openOv("ov-book"); });

// --- Telur ---
let eggTaps = 0;
let eggPrize = null;
PP.tap($("egg-card"), () => {
  if (S.eggsReady <= 0) {
    const cost = HARGA_TELUR(S.openedEggs);
    PP.speak(`Kumpulkan ${cost - S.eggProgress} bintang lagi untuk membuka telur kejutan!`);
    return;
  }
  eggTaps = 0;
  eggPrize = null;
  const egg = $("egg-big");
  egg.textContent = "🥚";
  egg.className = "egg-big";
  $("egg-stage-title").textContent = "Ketuk telurnya 3 kali!";
  $("egg-stage-name").textContent = "";
  $("egg-done").classList.add("hidden");
  openOv("ov-egg");
  PP.speak("Ketuk telurnya tiga kali!");
});
PP.tap($("egg-big"), () => {
  if (eggPrize) return;
  const egg = $("egg-big");
  eggTaps++;
  PP.sfx.egg();
  egg.classList.remove("shake");
  void egg.offsetWidth;
  egg.classList.add("shake");
  if (eggTaps === 2) egg.textContent = "🐣";
  if (eggTaps < 3) return;
  const owned = new Set(S.stickers);
  const pool = ALL_STICKERS.filter(s => !s.emas && !owned.has(s.id));
  S.eggsReady--;
  S.openedEggs++;
  if (pool.length) {
    eggPrize = PP.pick(pool);
    S.stickers.push(eggPrize.id);
  } else {
    eggPrize = { emo: "⭐", nama: "3 Bintang Bonus" };
    addStar(3);
  }
  PP.save();
  egg.textContent = eggPrize.emo;
  egg.classList.add("reveal");
  PP.sfx.levelup();
  PP.confetti(120);
  $("egg-stage-title").textContent = "Hore! Stiker baru!";
  $("egg-stage-name").textContent = eggPrize.nama;
  $("egg-done").classList.remove("hidden");
  PP.speak("Hore! Kamu dapat stiker " + eggPrize.nama + "!");
});
PP.tap($("egg-done"), () => {
  PP.sfx.tap();
  closeOv("ov-egg");
  renderMenu();
  if (S.eggsReady > 0) PP.toast(`Masih ada ${S.eggsReady} telur lagi!`);
});

// ---------------------------------------------------------------------
// BERHENTI / LANJUT SAAT APLIKASI DITUTUP-BUKA
// ---------------------------------------------------------------------
let started = false;
PP.started = () => started;
PP.markStarted = () => { started = true; };
// Bangunkan suara setelah aplikasi diminimalkan / layar dikunci (termasuk yang lama)
function wakeAudio() {
  const tryResume = () => { if (AC.state !== "running") AC.resume().catch(() => {}); };
  tryResume();
  [250, 700, 1500, 3000].forEach(ms => setTimeout(() => { if (!document.hidden) { tryResume(); playMusic(); } }, ms));
  try { speechSynthesis.cancel(); } catch (e) {}
  PP.speaking = false;
  playMusic();
}
AC.onstatechange = () => { if (AC.state === "running" && started && !document.hidden) playMusic(); };
document.addEventListener("visibilitychange", () => {
  if (document.hidden) {
    stopMusicSource(0.05);
    PP.hush();
    if (active && active.pause) active.pause();
  } else if (started) {
    wakeAudio();
    if (active) keepAwake(true);
    if (active && active.resume) active.resume();
  }
});
addEventListener("pagehide", () => { stopMusicSource(0.05); PP.hush(); });
addEventListener("pageshow", () => { if (started && !document.hidden) playMusic(); });
PP.unlockAudio = unlockAudio;
PP.playMusic = playMusic;
PP.loadBuffer = loadBuffer;
PP.TRACKS = TRACKS;

// Warna di luar halaman (pita bawah iPhone) disamakan dengan layar yang tampil
(() => {
  const BD = { "": "#c4e8d4", kata: "#fff1f2", angka: "#eff6ff", tangkap: "#f0fdf4", balap: "#fffbeb", kartu: "#faf5ff", warna: "#fdf2f8" };
  const apply = () => {
    const c = document.getElementById("curtain");
    const tirai = c && c.style.display !== "none";
    const col = tirai ? "#b91c1c" : (BD[document.body.dataset.game || ""] || BD[""]);
    document.documentElement.style.backgroundColor = col;
    document.body.style.backgroundColor = col;
  };
  new MutationObserver(apply).observe(document.body, { attributes: true, attributeFilter: ["data-game"] });
  const c = document.getElementById("curtain");
  if (c) new MutationObserver(apply).observe(c, { attributes: true, attributeFilter: ["style", "class"] });
  apply();
})();
