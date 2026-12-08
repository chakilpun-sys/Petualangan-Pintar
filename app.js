const STORAGE_KEY = "petualangan_pintar_v4";
const OLD_STORAGE_KEYS = ["petualangan_pintar_v3", "petualangan_pintar_v2"];
const STARS_PER_EGG = 5;
const STREAK_LEVEL_UP = 5;
const FAIL_LEVEL_DOWN = 3;

const STICKER_POOL = [
  { id: "trex", icon: "🦖", nama: "T-Rex" },
  { id: "dino", icon: "🦕", nama: "Bronto" },
  { id: "unicorn", icon: "🦄", nama: "Unicorn" },
  { id: "roket", icon: "🚀", nama: "Roket" },
  { id: "singa", icon: "🦁", nama: "Singa" },
  { id: "gajah", icon: "🐘", nama: "Gajah" },
  { id: "lumba", icon: "🐬", nama: "Lumba-lumba" },
  { id: "hiu", icon: "🦈", nama: "Hiu" },
  { id: "pesawat", icon: "✈️", nama: "Pesawat" },
  { id: "heli", icon: "🚁", nama: "Helikopter" },
  { id: "kereta", icon: "🚂", nama: "Kereta Api" },
  { id: "pemadam", icon: "🚒", nama: "Pemadam" },
  { id: "polisi", icon: "🚓", nama: "Mobil Polisi" },
  { id: "panda", icon: "🐼", nama: "Panda" },
  { id: "koala", icon: "🐨", nama: "Koala" },
  { id: "kupu", icon: "🦋", nama: "Kupu-kupu" },
  { id: "gurita", icon: "🐙", nama: "Gurita" },
  { id: "kura", icon: "🐢", nama: "Kura-kura" },
  { id: "mahkota", icon: "👑", nama: "Mahkota" },
  { id: "pelangi", icon: "🌈", nama: "Pelangi" },
  { id: "astronot", icon: "👨‍🚀", nama: "Astronot" },
  { id: "robot", icon: "🤖", nama: "Robot" },
  { id: "piala", icon: "🏆", nama: "Piala Emas" },
  { id: "naga", icon: "🐉", nama: "Naga" }
];

// Versi aplikasi: tampil di Pengaturan supaya mudah memastikan update dari GitHub sudah sampai ke HP
const APP_VERSION = "2026.12.08-a";

function safeGet(key) {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    return null;
  }
}

function safeParse(raw) {
  try {
    return raw ? JSON.parse(raw) : null;
  } catch (e) {
    return null;
  }
}

// Muat & migrasi progres tersimpan tanpa kehilangan bintang & stiker lama
let savedData = safeParse(safeGet(STORAGE_KEY));
if (!savedData) {
  let legacy = null;
  for (const oldKey of OLD_STORAGE_KEYS) {
    const raw = safeGet(oldKey);
    if (raw) {
      legacy = safeParse(raw);
      if (legacy) break;
    }
  }
  savedData = {
    stars: legacy ? legacy.stars || 0 : 0,
    levels: {
      kata: legacy?.levels?.kata || 1,
      angka: legacy?.levels?.angka || 1,
      kategori: legacy?.levels?.kategori || 1,
      balap: legacy?.levels?.balap || 1
    },
    streaks: {
      kata: legacy?.streaks?.kata || 0,
      angka: legacy?.streaks?.angka || 0,
      kategori: legacy?.streaks?.kategori || 0
    },
    blindMode: legacy ? !!legacy.blindMode : false,
    childName: legacy ? legacy.childName || "" : "",
    musicOn: legacy && legacy.musicOn !== undefined ? legacy.musicOn : true,
    soundOn: legacy && legacy.soundOn !== undefined ? legacy.soundOn : true,
    stickers: legacy && Array.isArray(legacy.stickers) ? legacy.stickers : [],
    openedEggs: legacy ? legacy.openedEggs || 0 : 0
  };
}

let state = {
  stars: savedData.stars || 0,
  levels: { kata: 1, angka: 1, kategori: 1, balap: 1, ...(savedData.levels || {}) },
  streaks: { kata: 0, angka: 0, kategori: 0, balap: 0, ...(savedData.streaks || {}) },
  blindMode: !!savedData.blindMode,
  childName: savedData.childName || "",
  musicOn: savedData.musicOn !== undefined ? savedData.musicOn : true,
  soundOn: savedData.soundOn !== undefined ? savedData.soundOn : true,
  voiceURI: savedData.voiceURI || "",
  stickers: Array.isArray(savedData.stickers) ? savedData.stickers : [],
  openedEggs: savedData.openedEggs || 0,
  trophies: savedData.trophies || 0,
  // Riwayat soal yang baru muncul (tersimpan antar sesi) supaya soal tidak cepat berulang
  recent: { kata: [], angka: [], kategori: [], balap: [] }
};
["kata", "angka", "kategori", "balap"].forEach(k => {
  if (savedData.recent && Array.isArray(savedData.recent[k])) state.recent[k] = savedData.recent[k].slice(-120);
});

const MAX_LEVELS = { kata: 4, angka: 4, kategori: 4, balap: 4 };
let failStreaks = { kata: 0, angka: 0, kategori: 0, balap: 0 };
let activeGame = null;
let isLocked = false;
let roundToken = 0;
let preferredVoice = null;
let curtainOpened = false;

// --- ELEMEN DOM UTAMA ---
const curtainOverlay = document.getElementById("curtain-overlay");
const btnOpenCurtain = document.getElementById("btn-open-curtain");
const menuScreen = document.getElementById("menu-screen");
const gameScreen = document.getElementById("game-screen");
const menuStars = document.getElementById("menu-stars");
const btnSettings = document.getElementById("btn-settings");
const btnMascotGreet = document.getElementById("btn-mascot-greet");
const greetingBubble = document.getElementById("greeting-bubble");

const btnEggBanner = document.getElementById("btn-egg-banner");
const eggBannerIcon = document.getElementById("egg-banner-icon");
const eggBannerTitle = document.getElementById("egg-banner-title");
const eggBannerSub = document.getElementById("egg-banner-sub");
const eggProgressFill = document.getElementById("egg-progress-fill");
const btnOpenStickers = document.getElementById("btn-open-stickers");
const stickerMiniCount = document.getElementById("sticker-mini-count");

const btnHome = document.getElementById("btn-home");
const levelDisplay = document.getElementById("level-display");
const starDisplay = document.getElementById("star-display");
const streakDots = document.querySelectorAll(".dot");
const gameMascot = document.getElementById("game-mascot");
const feedbackMsg = document.getElementById("feedback-msg");

// --- KONFETI WARNA-WARNI ---
const confettiCanvas = document.getElementById("confetti-canvas");
const confettiCtx = confettiCanvas.getContext("2d");
let confettiParticles = [];
let confettiAnimId = null;

function resizeConfetti() {
  confettiCanvas.width = window.innerWidth;
  confettiCanvas.height = window.innerHeight;
}
window.addEventListener("resize", resizeConfetti);
resizeConfetti();

function launchConfetti() {
  const colors = ["#f97316", "#3b82f6", "#22c55e", "#eab308", "#ec4899", "#8b5cf6"];
  for (let i = 0; i < 60; i++) {
    confettiParticles.push({
      x: confettiCanvas.width * (0.2 + Math.random() * 0.6),
      y: confettiCanvas.height * 0.45,
      vx: (Math.random() - 0.5) * 11,
      vy: -Math.random() * 11 - 4,
      size: Math.random() * 8 + 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      rot: Math.random() * 360,
      vRot: (Math.random() - 0.5) * 12
    });
  }
  if (!confettiAnimId) renderConfetti();
}

function renderConfetti() {
  confettiCtx.clearRect(0, 0, confettiCanvas.width, confettiCanvas.height);
  confettiParticles.forEach(p => {
    p.x += p.vx;
    p.y += p.vy;
    p.vy += 0.35;
    p.rot += p.vRot;

    confettiCtx.save();
    confettiCtx.translate(p.x, p.y);
    confettiCtx.rotate((p.rot * Math.PI) / 180);
    confettiCtx.fillStyle = p.color;
    confettiCtx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size * 0.65);
    confettiCtx.restore();
  });

  confettiParticles = confettiParticles.filter(p => p.y < confettiCanvas.height + 30);
  if (confettiParticles.length > 0) {
    confettiAnimId = requestAnimationFrame(renderConfetti);
  } else {
    confettiAnimId = null;
  }
}

// --- SISTEM AUDIO: MUSIK LATAR PER LAYAR, EFEK BUNYI, & SUARA PEMANDU ---
const AudioContextClass = window.AudioContext || window.webkitAudioContext;
const audioCtx = new AudioContextClass();
const bgmAudio = document.getElementById("bgm-audio");
const IS_IOS =
  /iPad|iPhone|iPod/.test(navigator.userAgent) ||
  (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);

// iPhone: pastikan bunyi tetap keluar walau tombol silent aktif
try {
  if (navigator.audioSession) navigator.audioSession.type = "playback";
} catch (e) {}

// Catatan: volume elemen <audio> tidak bisa diatur di iPhone (selalu penuh),
// jadi file musik sengaja dibuat pelan. Pengecilan otomatis saat TTS hanya jalan di Android/desktop.
const BGM_NORMAL_VOL = 0.75;
const BGM_DUCK_VOL = 0.28;
bgmAudio.volume = BGM_NORMAL_VOL;

const BGM_TRACKS = {
  menu: "musik-menu-ceria.mp3",
  kata: "musik-belajar-tenang.mp3",
  angka: "musik-belajar-tenang.mp3",
  kategori: "musik-tangkap-semangat.mp3",
  balap: "musik-petualangan-3d.mp3"
};

let bgmFallbackTimer = null;
let bgmStep = 0;
let usingMp3Bgm = true;

const BGM_NOTES = [
  523.25, 659.25, 783.99, 659.25,
  587.33, 698.46, 880.00, 698.46,
  523.25, 659.25, 783.99, 880.00,
  783.99, 659.25, 587.33, 523.25
];

// Buka kunci audio pada sentuhan pertama (aturan iPhone & Chrome Android)
let audioUnlocked = false;
function unlockAudio() {
  if (audioCtx.state !== "running") {
    audioCtx.resume().catch(() => {});
  }
  if (audioUnlocked) return;
  try {
    const buf = audioCtx.createBuffer(1, 1, 22050);
    const src = audioCtx.createBufferSource();
    src.buffer = buf;
    src.connect(audioCtx.destination);
    src.start(0);
    audioUnlocked = true;
  } catch (e) {}
}
["touchstart", "pointerdown", "click", "keydown"].forEach(evt => {
  document.addEventListener(evt, unlockAudio, { passive: true });
});

function isSpeechActive() {
  return "speechSynthesis" in window && window.speechSynthesis.speaking;
}

function playFallbackNote() {
  if (!state.musicOn || document.hidden || audioCtx.state !== "running") return;
  const freq = BGM_NOTES[bgmStep % BGM_NOTES.length];
  bgmStep += 1;
  const peakVolume = isSpeechActive() ? 0.02 : 0.06;

  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = "triangle";
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(peakVolume, now + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.44);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + 0.45);
}

function startFallbackBgm() {
  if (bgmFallbackTimer) return;
  bgmFallbackTimer = setInterval(playFallbackNote, 560);
}

function stopFallbackBgm() {
  if (bgmFallbackTimer) {
    clearInterval(bgmFallbackTimer);
    bgmFallbackTimer = null;
  }
}

function startBgm() {
  if (!state.musicOn || document.hidden) return;
  if (usingMp3Bgm && bgmAudio) {
    bgmAudio.volume = BGM_NORMAL_VOL;
    const p = bgmAudio.play();
    if (p && p.catch) {
      p.catch(() => {
        usingMp3Bgm = false;
        startFallbackBgm();
      });
    }
  } else {
    startFallbackBgm();
  }
}

function stopBgm() {
  if (bgmAudio) {
    bgmAudio.pause();
  }
  stopFallbackBgm();
}

// Ganti musik sesuai layar (menu / game). Lagu yang sama tidak diputar ulang dari awal.
function setBgmScene(key) {
  const file = BGM_TRACKS[key] || BGM_TRACKS.menu;
  if (bgmAudio.getAttribute("data-file") === file) return;
  bgmAudio.setAttribute("data-file", file);
  bgmAudio.src = file;
  usingMp3Bgm = true;
  stopFallbackBgm();
  if (curtainOpened && state.musicOn && !document.hidden) startBgm();
}

bgmAudio.addEventListener("error", () => {
  usingMp3Bgm = false;
  if (curtainOpened && state.musicOn && !document.hidden) startFallbackBgm();
});

// Hentikan audio otomatis saat aplikasi di-minimize / layar HP mati, lalu lanjut saat dibuka lagi
function handleAppVisibilityChange() {
  if (document.hidden) {
    stopBgm();
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  } else if (curtainOpened && state.musicOn) {
    if (audioCtx.state !== "running") {
      audioCtx.resume().catch(() => {});
    }
    startBgm();
  }
}

document.addEventListener("visibilitychange", handleAppVisibilityChange);
window.addEventListener("pagehide", () => {
  stopBgm();
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
});
window.addEventListener("pageshow", () => {
  if (!document.hidden && curtainOpened && state.musicOn) {
    startBgm();
  }
});

// Mengecilkan musik latar otomatis saat suara pemandu berbicara (tidak berlaku di iPhone)
if (!IS_IOS) {
  setInterval(() => {
    if (!bgmAudio || bgmAudio.paused) return;
    const targetVol = isSpeechActive() ? BGM_DUCK_VOL : BGM_NORMAL_VOL;
    bgmAudio.volume = Math.min(1, Math.max(0, bgmAudio.volume + (targetVol - bgmAudio.volume) * 0.35));
  }, 180);
}

// Efek bunyi sintetis. Jika audio belum "running", dibangunkan dulu baru dibunyikan.
function playTone(freq, type = "sine", duration = 0.14, vol = 0.16) {
  if (!state.soundOn || document.hidden) return;
  const go = () => {
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(vol, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start(now);
    osc.stop(now + duration);
  };
  if (audioCtx.state === "running") {
    go();
  } else {
    audioCtx.resume().then(go).catch(() => {});
  }
}

// Bunyi "ting" jernih seperti lonceng kecil, nada naik tiap urutan slot
function playTing(freq) {
  if (!state.soundOn || document.hidden) return;
  const go = () => {
    const now = audioCtx.currentTime;
    [[1, 0.42, 0.45], [2, 0.16, 0.28], [3.01, 0.06, 0.16]].forEach(([mult, vol, dur]) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq * mult, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(vol, now + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    });
  };
  if (audioCtx.state === "running") {
    go();
  } else {
    audioCtx.resume().then(go).catch(() => {});
  }
}

function playSlotTingSound(slotIndex = 0) {
  const tingNotes = [587.33, 659.25, 783.99, 880.00, 987.77];
  playTing(tingNotes[slotIndex % tingNotes.length]);
}

function playWinSound() {
  playTone(523.25, "triangle", 0.14);
  setTimeout(() => playTone(659.25, "triangle", 0.14), 110);
  setTimeout(() => playTone(783.99, "triangle", 0.28), 220);
}

function playWrongSound() {
  playTone(180, "sawtooth", 0.24);
}

// --- SUARA PEMANDU (TTS) ---
let idVoices = [];
let speechSeq = 0;
const liveUtterances = []; // cegah utterance dibuang garbage collector sebelum selesai

function isIdVoice(v) {
  return /^id([-_]|$)/i.test(v.lang || "");
}

function rankVoice(v) {
  const n = (v.name || "").toLowerCase();
  let score = 0;
  if (/enhanced|ditingkatkan|premium|lanjutan|neural|natural/.test(n)) score += 10;
  if (/damayanti/.test(n)) score += 5;
  if (/google/.test(n)) score += 3;
  if (v.localService) score += 1;
  return score;
}

function refreshVoiceSelect() {
  const sel = document.getElementById("select-voice");
  if (!sel) return;
  sel.innerHTML = "";
  const auto = document.createElement("option");
  auto.value = "";
  auto.textContent = "Otomatis (suara terbaik)";
  sel.appendChild(auto);
  idVoices.forEach(v => {
    const opt = document.createElement("option");
    opt.value = v.voiceURI;
    opt.textContent = `${v.name} (${v.lang})`;
    sel.appendChild(opt);
  });
  sel.value = idVoices.some(v => v.voiceURI === state.voiceURI) ? state.voiceURI : "";
}

function loadVoices() {
  if (!("speechSynthesis" in window)) return;
  idVoices = window.speechSynthesis.getVoices().filter(isIdVoice);
  preferredVoice =
    idVoices.find(v => v.voiceURI === state.voiceURI) ||
    idVoices.slice().sort((a, b) => rankVoice(b) - rankVoice(a))[0] ||
    null;
  refreshVoiceSelect();
}

if ("speechSynthesis" in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

// Kamus ucapan (ucapan.js): ganti ejaan kata hanya untuk mesin suara, tulisan di layar tetap
function applyUcapan(text) {
  if (typeof UCAP === "undefined") return text;
  return text.replace(/[a-zà-ÿ]+(?:-[a-zà-ÿ]+)*/gi, w => UCAP[w.toLowerCase()] || w);
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

// Membacakan teks dan mengembalikan Promise yang selesai saat suara habis.
// Dengan begitu layar baru berganti setelah pemandu selesai bicara.
function speakText(text, isSingleChar = false, opts = {}) {
  return new Promise(resolve => {
    if (!state.soundOn || document.hidden || !("speechSynthesis" in window) || !text) {
      resolve();
      return;
    }
    const synth = window.speechSynthesis;
    const mySeq = ++speechSeq;

    let spokenForm = String(text).trim().toLowerCase();
    if (isSingleChar && spokenForm.length === 1) {
      const letterSounds = {
        a: "aa", b: "bé", c: "cé", d: "dé", e: "é",
        f: "éf", g: "gé", h: "ha", i: "ii", j: "jé",
        k: "ka", l: "él", m: "ém", n: "én", o: "oo",
        p: "pé", q: "ki", r: "ér", s: "és", t: "té",
        u: "uu", v: "fé", w: "wé", x: "éks", y: "yé", z: "zét"
      };
      spokenForm = letterSounds[spokenForm] || spokenForm;
    } else {
      spokenForm = applyUcapan(spokenForm);
    }

    const start = () => {
      if (mySeq !== speechSeq) {
        resolve();
        return;
      }
      const utterance = new SpeechSynthesisUtterance(spokenForm);
      utterance.lang = "id-ID";
      const voice = opts.voice || preferredVoice;
      if (voice) utterance.voice = voice;
      utterance.pitch = 1.1;
      utterance.rate = 0.92;

      let done = false;
      let timer = null;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        const idx = liveUtterances.indexOf(utterance);
        if (idx >= 0) liveUtterances.splice(idx, 1);
        resolve();
      };
      utterance.onend = finish;
      utterance.onerror = finish;
      // Pengaman: beberapa HP kadang tidak mengirim event "selesai"
      timer = setTimeout(finish, Math.max(2500, spokenForm.length * 150 + 2000));

      liveUtterances.push(utterance);
      synth.speak(utterance);
    };

    if (synth.speaking || synth.pending) {
      synth.cancel();
      setTimeout(start, 80);
    } else {
      synth.resume();
      start();
    }
  });
}

// --- SAPAAN REAL-TIME & TIRAI PEMBUKA ---
function getDisplayName() {
  const clean = state.childName.trim();
  return clean.length > 0 ? clean : "anak pintar";
}

function buildRealtimeGreeting() {
  const hour = new Date().getHours();
  let waktu = "pagi";
  if (hour >= 4 && hour < 11) waktu = "pagi";
  else if (hour >= 11 && hour < 15) waktu = "siang";
  else if (hour >= 15 && hour < 18.5) waktu = "sore";
  else waktu = "malam";

  const nama = getDisplayName();
  const templates = [
    `Selamat ${waktu} ${nama}, bagaimana apakah sudah siap belajar hari ini?`,
    `Halo ${nama}, selamat ${waktu}! Ayo kita kumpulkan bintang dan buka telur kejutan!`,
    `Selamat ${waktu} ${nama}! Tantangan seru apa yang mau kamu mainkan sekarang?`,
    `Wah, selamat ${waktu} ${nama}! Panda sudah siap menemani kamu bermain hari ini!`
  ];
  return templates[Math.floor(Math.random() * templates.length)];
}

btnOpenCurtain.onclick = () => {
  if (curtainOpened) return;
  curtainOpened = true;

  unlockAudio();
  playTone(523.25, "triangle", 0.12);
  setTimeout(() => playTone(659.25, "triangle", 0.14), 100);
  setTimeout(() => playTone(783.99, "triangle", 0.22), 200);

  startBgm();
  curtainOverlay.classList.add("opened");

  const greetingText = buildRealtimeGreeting();
  greetingBubble.textContent = greetingText;
  setTimeout(() => {
    speakText(greetingText);
  }, 450);

  setTimeout(() => {
    curtainOverlay.style.display = "none";
  }, 950);
};

btnMascotGreet.onclick = () => {
  playTone(540, "sine", 0.08);
  const text = buildRealtimeGreeting();
  greetingBubble.textContent = text;
  speakText(text);
};

// --- UTILITAS & MANAJEMEN PROGRES ---
function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (e) {}
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function getAvailableEggsCount() {
  const totalEarnedEggs = Math.floor(state.stars / STARS_PER_EGG);
  return Math.max(0, totalEarnedEggs - state.openedEggs);
}

function updateMenuUI() {
  menuStars.textContent = state.stars;
  document.getElementById("menu-lvl-kata").textContent = `Level ${state.levels.kata}`;
  document.getElementById("menu-lvl-angka").textContent = `Level ${state.levels.angka}`;
  document.getElementById("menu-lvl-kategori").textContent = `Level ${state.levels.kategori}`;
  document.getElementById("menu-lvl-balap").textContent = `Level ${state.levels.balap}`;
  stickerMiniCount.textContent = `${state.stickers.length}/${STICKER_POOL.length}`;

  const readyEggs = getAvailableEggsCount();
  if (readyEggs > 0) {
    btnEggBanner.classList.add("ready");
    eggBannerIcon.textContent = "🎁";
    eggBannerTitle.textContent = `Buka Telur Kejutan! (${readyEggs} siap)`;
    eggBannerSub.textContent = "Ketuk di sini untuk dapat stiker baru!";
    eggProgressFill.style.width = "100%";
  } else {
    btnEggBanner.classList.remove("ready");
    eggBannerIcon.textContent = "🥚";
    const progressInCycle = state.stars % STARS_PER_EGG;
    const sisa = STARS_PER_EGG - progressInCycle;
    eggBannerTitle.textContent = "Telur Kejutan";
    eggBannerSub.textContent = `Kurang ${sisa} bintang lagi untuk buka telur`;
    eggProgressFill.style.width = `${(progressInCycle / STARS_PER_EGG) * 100}%`;
  }
}

function updateTopBar() {
  if (!activeGame) return;
  levelDisplay.textContent = `Level ${state.levels[activeGame]}`;
  starDisplay.textContent = state.stars;
  const currentStreak = state.streaks[activeGame];
  streakDots.forEach((dot, idx) => {
    dot.classList.toggle("active", idx < currentStreak);
  });
}

function setMascotState(mood, text) {
  gameMascot.className = "game-mascot";
  void gameMascot.offsetWidth;
  if (mood === "happy") {
    gameMascot.textContent = "🥳";
    gameMascot.classList.add("happy");
    feedbackMsg.style.color = "#16a34a";
  } else if (mood === "sad") {
    gameMascot.textContent = "🤔";
    gameMascot.classList.add("sad");
    feedbackMsg.style.color = "#dc2626";
  } else {
    gameMascot.textContent = "🐼";
    feedbackMsg.style.color = "#334155";
  }
  feedbackMsg.textContent = text;
}

function prepareNewRound(defaultPrompt = "Ayo selesaikan tantangannya!") {
  roundToken += 1;
  isLocked = false;
  setMascotState("neutral", defaultPrompt);
}

function handleWin(spokenText, bannerText, nextCallback, delay = 1800) {
  const currentToken = roundToken;
  const gameAtWin = activeGame;
  const maxLvl = MAX_LEVELS[activeGame] || 3;

  playWinSound();
  launchConfetti();

  failStreaks[activeGame] = 0;
  state.stars += 1;
  state.streaks[activeGame] += 1;

  const nama = state.childName.trim();
  const pujianList = nama
    ? [`Wah, pintar ${nama}!`, `Hebat sekali ${nama}!`, `Keren ${nama}!`, `Betul sekali ${nama}!`]
    : ["Wah, pintar!", "Hebat sekali!", "Keren!", "Betul sekali!"];
  const ucapPujian = pujianList[Math.floor(Math.random() * pujianList.length)];

  let msg = bannerText ? `${ucapPujian} ${bannerText}` : ucapPujian;
  let extraVoice = spokenText || "";

  if (state.streaks[activeGame] >= STREAK_LEVEL_UP) {
    state.streaks[activeGame] = 0;
    if (state.levels[activeGame] < maxLvl) {
      state.levels[activeGame] += 1;
      msg = `🚀 Hebat! Naik ke Level ${state.levels[activeGame]}!`;
      extraVoice = `Naik ke level ${state.levels[activeGame]}!`;
    } else {
      state.stars += 2;
      msg = `🏆 Juara Level ${maxLvl}! Bonus +2 Bintang!`;
      extraVoice = `Juara level ${maxLvl}! Dapat bonus dua bintang!`;
    }
  }

  const talk = speakText(extraVoice ? `${ucapPujian} ${extraVoice}` : ucapPujian);
  setMascotState("happy", msg);
  saveProgress();
  updateTopBar();

  // Soal berikutnya baru muncul setelah suara pemandu selesai (dan jeda minimal agar konfeti sempat terlihat)
  Promise.all([talk, wait(Math.max(900, delay - 600))])
    .then(() => wait(450))
    .then(() => {
      if (activeGame === gameAtWin && roundToken === currentToken) {
        nextCallback();
      }
    });
}

function handleFail(spokenHint, bannerHint, onLevelDownCallback = null) {
  playWrongSound();
  state.streaks[activeGame] = 0;
  failStreaks[activeGame] = (failStreaks[activeGame] || 0) + 1;

  if (failStreaks[activeGame] >= FAIL_LEVEL_DOWN && state.levels[activeGame] > 1) {
    failStreaks[activeGame] = 0;
    state.levels[activeGame] -= 1;
    const newLvl = state.levels[activeGame];
    const downMsg = `Turun ke Level ${newLvl} dulu ya, semangat!`;

    const talkDown = speakText(`Tidak apa-apa, kita latihan di level ${newLvl} dulu ya!`);
    setMascotState("sad", downMsg);
    saveProgress();
    updateTopBar();

    if (onLevelDownCallback) {
      isLocked = true;
      const currentToken = roundToken;
      const gameAtFail = activeGame;
      Promise.all([talkDown, wait(1200)])
        .then(() => wait(350))
        .then(() => {
          if (activeGame === gameAtFail && roundToken === currentToken) {
            onLevelDownCallback();
          }
        });
    }
    return true;
  }

  if (spokenHint) speakText(spokenHint);
  setMascotState("sad", bannerHint);
  saveProgress();
  updateTopBar();
  return false;
}

// --- MODAL PENGATURAN ---
const modalSettings = document.getElementById("modal-settings");
const inputChildName = document.getElementById("input-child-name");
const toggleMusic = document.getElementById("toggle-music");
const toggleSound = document.getElementById("toggle-sound");

const selectVoice = document.getElementById("select-voice");
const btnTestVoice = document.getElementById("btn-test-voice");
const diagInfo = document.getElementById("diag-info");

function updateDiagInfo() {
  const voiceName = preferredVoice ? preferredVoice.name : "bawaan perangkat";
  diagInfo.textContent =
    `Versi ${APP_VERSION} • Audio: ${audioCtx.state} • ` +
    `Suara Indonesia ditemukan: ${idVoices.length} • Dipakai: ${voiceName}`;
}

function getSelectedVoice() {
  const uri = selectVoice.value;
  if (!uri) {
    return idVoices.slice().sort((a, b) => rankVoice(b) - rankVoice(a))[0] || null;
  }
  return idVoices.find(v => v.voiceURI === uri) || null;
}

btnTestVoice.onclick = () => {
  unlockAudio();
  playSlotTingSound(0);
  setTimeout(() => playSlotTingSound(1), 160);
  setTimeout(() => playSlotTingSound(2), 320);
  const nama = inputChildName.value.trim() || "anak pintar";
  speakText(`Halo ${nama}, ini suara pemandu. Ayo belajar sambil bermain!`, false, {
    voice: getSelectedVoice()
  });
  updateDiagInfo();
};

const LEVEL_SELECTS = {
  kata: document.getElementById("select-level-kata"),
  angka: document.getElementById("select-level-angka"),
  kategori: document.getElementById("select-level-kategori"),
  balap: document.getElementById("select-level-balap")
};

function fillLevelSelects() {
  Object.keys(LEVEL_SELECTS).forEach(game => {
    const sel = LEVEL_SELECTS[game];
    sel.innerHTML = "";
    for (let i = 1; i <= MAX_LEVELS[game]; i++) {
      const opt = document.createElement("option");
      opt.value = String(i);
      opt.textContent = `Level ${i}`;
      sel.appendChild(opt);
    }
    sel.value = String(state.levels[game]);
  });
}

function openSettings() {
  playTone(500, "sine", 0.08);
  loadVoices();
  inputChildName.value = state.childName;
  toggleMusic.checked = state.musicOn;
  toggleSound.checked = state.soundOn;
  fillLevelSelects();
  updateDiagInfo();
  modalSettings.classList.add("open");
}

// Pengaturan dikunci untuk orang tua: tombol harus DITAHAN 2 detik
const toastEl = document.getElementById("toast");
let toastTimer = null;
function showToast(text) {
  toastEl.textContent = text;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove("show"), 2200);
}

let holdTimer = null;
function cancelSettingsHold(showHint) {
  btnSettings.classList.remove("holding");
  if (holdTimer) {
    clearTimeout(holdTimer);
    holdTimer = null;
    if (showHint) showToast("⚙️ Untuk orang tua: tahan tombol ini 2 detik");
  }
}
btnSettings.addEventListener("pointerdown", () => {
  cancelSettingsHold(false);
  btnSettings.classList.add("holding");
  holdTimer = setTimeout(() => {
    holdTimer = null;
    btnSettings.classList.remove("holding");
    openSettings();
  }, 2000);
});
btnSettings.addEventListener("pointerup", () => cancelSettingsHold(true));
btnSettings.addEventListener("pointerleave", () => cancelSettingsHold(false));
btnSettings.addEventListener("pointercancel", () => cancelSettingsHold(false));
btnSettings.addEventListener("contextmenu", e => e.preventDefault());

document.getElementById("btn-close-settings").onclick = () => {
  modalSettings.classList.remove("open");
};

document.getElementById("btn-save-settings").onclick = () => {
  state.childName = inputChildName.value.trim();
  state.musicOn = toggleMusic.checked;
  state.soundOn = toggleSound.checked;
  state.voiceURI = selectVoice.value;
  loadVoices();

  // Level yang dipilih orang tua
  Object.keys(LEVEL_SELECTS).forEach(game => {
    const chosen = parseInt(LEVEL_SELECTS[game].value, 10);
    if (chosen && chosen !== state.levels[game]) {
      state.levels[game] = chosen;
      state.streaks[game] = 0;
      failStreaks[game] = 0;
    }
  });
  saveProgress();
  updateMenuUI();

  if (state.musicOn) {
    startBgm();
  } else {
    stopBgm();
  }

  modalSettings.classList.remove("open");
  const text = buildRealtimeGreeting();
  greetingBubble.textContent = text;
  speakText(text);
};

// --- MODAL BUKU STIKER ---
const modalStickers = document.getElementById("modal-stickers");
const stickerGrid = document.getElementById("sticker-grid");
const stickerCountLabel = document.getElementById("sticker-count-label");

function renderStickerBook() {
  stickerCountLabel.textContent = `${state.stickers.length}/${STICKER_POOL.length}`;
  stickerGrid.innerHTML = "";
  STICKER_POOL.forEach(item => {
    const isUnlocked = state.stickers.includes(item.id);
    const cell = document.createElement("div");
    cell.className = "sticker-cell " + (isUnlocked ? "unlocked" : "locked");
    cell.innerHTML = `<span>${item.icon}</span><small>${isUnlocked ? item.nama : "???"}</small>`;
    if (isUnlocked) {
      cell.onclick = () => {
        playTone(600, "sine", 0.08);
        speakText(item.nama);
      };
    }
    stickerGrid.appendChild(cell);
  });
}

btnOpenStickers.onclick = () => {
  playTone(520, "sine", 0.08);
  renderStickerBook();
  modalStickers.classList.add("open");
};

document.getElementById("btn-close-stickers").onclick = () => {
  modalStickers.classList.remove("open");
};

// --- MODAL TELUR KEJUTAN ---
const modalEgg = document.getElementById("modal-egg");
const eggStageTitle = document.getElementById("egg-stage-title");
const eggStageEmoji = document.getElementById("egg-stage-emoji");
const eggStageDesc = document.getElementById("egg-stage-desc");
const btnEggAction = document.getElementById("btn-egg-action");
let eggHatched = false;

btnEggBanner.onclick = () => {
  const readyEggs = getAvailableEggsCount();
  if (readyEggs <= 0) {
    playTone(400, "sine", 0.08);
    renderStickerBook();
    modalStickers.classList.add("open");
    return;
  }

  eggHatched = false;
  eggStageTitle.textContent = "Telur Kejutan Siap!";
  eggStageEmoji.textContent = "🥚";
  eggStageEmoji.classList.remove("hatched");
  eggStageDesc.textContent = "Ketuk telurnya untuk melihat isinya!";
  btnEggAction.classList.add("hidden");
  modalEgg.classList.add("open");
  speakText("Wah ada telur kejutan! Ketuk telurnya yuk!");
};

eggStageEmoji.onclick = () => {
  if (eggHatched) return;
  eggHatched = true;

  const lockedStickers = STICKER_POOL.filter(s => !state.stickers.includes(s.id));
  const poolToPick = lockedStickers.length > 0 ? lockedStickers : STICKER_POOL;
  const reward = poolToPick[Math.floor(Math.random() * poolToPick.length)];

  if (!state.stickers.includes(reward.id)) {
    state.stickers.push(reward.id);
  }
  state.openedEggs += 1;
  saveProgress();
  updateMenuUI();

  playWinSound();
  launchConfetti();
  eggStageEmoji.textContent = reward.icon;
  eggStageEmoji.classList.add("hatched");
  eggStageTitle.textContent = `Dapat Stiker ${reward.nama}!`;
  eggStageDesc.textContent = "Stiker baru sudah masuk ke bukumu!";
  btnEggAction.classList.remove("hidden");
  speakText(`Selamat! Kamu mendapatkan stiker ${reward.nama}!`);
};

btnEggAction.onclick = () => {
  modalEgg.classList.remove("open");
  updateMenuUI();
};

// --- NAVIGASI MENU & LAYAR ---
let updatePending = false; // versi baru aplikasi sudah terpasang, muat ulang saat kembali ke menu

function openGame(gameName) {
  activeGame = gameName;
  failStreaks[gameName] = 0;
  gameScreen.classList.toggle("balap-mode", gameName === "balap");
  setBgmScene(gameName);
  menuScreen.classList.remove("active");
  gameScreen.classList.add("active");

  document.querySelectorAll(".game-view").forEach(v => v.classList.remove("active"));
  document.getElementById(`view-${gameName}`).classList.add("active");

  updateTopBar();
  loadCurrentGameQuestion();
}

function goHome() {
  if (typeof balapStop === "function") balapStop();
  gameScreen.classList.remove("balap-mode");
  activeGame = null;
  roundToken += 1;
  isLocked = false;
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();

  gameScreen.classList.remove("active");
  menuScreen.classList.add("active");
  updateMenuUI();
  setBgmScene("menu");

  if (updatePending) {
    updatePending = false;
    location.reload();
  }
}

function loadCurrentGameQuestion() {
  if (activeGame === "kata") loadKataQuestion();
  if (activeGame === "angka") loadAngkaQuestion();
  if (activeGame === "kategori") loadKategoriQuestion();
  if (activeGame === "balap" && typeof balapOpen === "function") balapOpen();
}

document.querySelectorAll(".menu-card[data-game]").forEach(card => {
  card.onclick = () => {
    playTone(520, "sine", 0.08);
    openGame(card.dataset.game);
  };
});

btnHome.onclick = () => {
  playTone(360, "sine", 0.08);
  goHome();
};

// Level hanya bisa diubah orang tua lewat Pengaturan (tombol Level di layar game tidak bisa diketuk)

// Memilih soal yang belum lama muncul. Riwayat tersimpan di state.recent sehingga
// tidak terulang walau level berganti atau aplikasi ditutup.
function pickFresh(pool, listName, keyFn) {
  const recent = state.recent[listName];
  const keep = Math.min(recent.length, Math.floor(pool.length * 0.6));
  const blocked = new Set(recent.slice(-keep));
  let cands = pool.filter(x => !blocked.has(keyFn(x)));
  if (cands.length === 0) cands = pool;
  const pick = cands[Math.floor(Math.random() * cands.length)];
  recent.push(keyFn(pick));
  if (recent.length > 120) recent.splice(0, recent.length - 120);
  return pick;
}

// =========================================================
// GAME 1: SUSUN KATA (LVL 1-3) & TEBAK HURUF HILANG (LVL 4+)
// Daftar kata ada di data-kata.js
// =========================================================
let kataCurrent = null;
let kataOptions = [];
let kataSelected = [];
let letterChallenge = null;

const btnToggleBlind = document.getElementById("btn-toggle-blind");
const kataPictureBtn = document.getElementById("kata-picture-btn");
const kataEmoji = document.getElementById("kata-emoji");
const kataSlots = document.getElementById("kata-slots");
const kataOptionsEl = document.getElementById("kata-options");

function updateBlindButtonUI() {
  btnToggleBlind.classList.toggle("active", state.blindMode);
  btnToggleBlind.textContent = state.blindMode
    ? "👁️ Tampilkan Gambar"
    : "🙈 Mode Tebak Suara";
  if (kataCurrent) {
    kataEmoji.textContent = state.blindMode ? "🔊" : kataCurrent.gambar;
  }
}

btnToggleBlind.onclick = () => {
  state.blindMode = !state.blindMode;
  saveProgress();
  updateBlindButtonUI();
  if (state.blindMode && kataCurrent) {
    speakText(kataCurrent.kata);
  }
};

function getNextKata(level) {
  const pool = level >= 4 ? [...DATA_KATA[1], ...DATA_KATA[2]] : (DATA_KATA[level] || DATA_KATA[1]);
  return pickFresh(pool, "kata", x => x.kata);
}

// Pengecoh: pakai yang tertulis di data; jika kosong, ambil suku kata acak dari kata lain
function getPengecoh(word, level) {
  if (word.pengecoh && word.pengecoh.length) return word.pengecoh;
  const pool = new Set();
  (DATA_KATA[level] || DATA_KATA[1]).forEach(k => k.suku.forEach(s => pool.add(s)));
  word.suku.forEach(s => pool.delete(s));
  return shuffleArray([...pool]).slice(0, 2);
}

function loadKataQuestion() {
  const lvl = state.levels.kata;
  kataCurrent = getNextKata(lvl);
  updateBlindButtonUI();

  if (lvl >= 4) {
    prepareNewRound("Lengkapi 1 huruf yang hilang!");
    setupMissingLetterRound();
  } else {
    prepareNewRound("Susun suku katanya menjadi kata!");
    kataSelected = Array(kataCurrent.suku.length).fill(null);
    kataOptions = shuffleArray([...kataCurrent.suku, ...getPengecoh(kataCurrent, lvl)]);
    renderKataBoard();
  }

  if (state.blindMode) {
    const tokenNow = roundToken;
    setTimeout(() => {
      if (activeGame === "kata" && roundToken === tokenNow) {
        speakText(kataCurrent.kata);
      }
    }, 250);
  }
}

function setupMissingLetterRound() {
  const cleanWord = kataCurrent.kata.replace(/[^A-Z]/g, "");
  const chars = cleanWord.split("");
  const missingIdx = Math.floor(Math.random() * chars.length);
  const targetChar = chars[missingIdx];

  const alphabet = "AIUEOBCDGHJKLMNPRSTWY".split("").filter(c => c !== targetChar);
  const distractors = shuffleArray(alphabet).slice(0, 3);
  const choices = shuffleArray([targetChar, ...distractors]);

  letterChallenge = { chars, missingIdx, targetChar, chosen: null };
  renderMissingLetterBoard(choices);
}

function renderMissingLetterBoard(choices) {
  kataSlots.innerHTML = "";
  letterChallenge.chars.forEach((ch, idx) => {
    const slot = document.createElement("div");
    if (idx === letterChallenge.missingIdx) {
      slot.className = "slot letter-slot" + (letterChallenge.chosen ? " filled" : "");
      slot.textContent = letterChallenge.chosen || "_";
      slot.id = "missing-letter-slot";
    } else {
      slot.className = "slot letter-slot fixed-letter";
      slot.textContent = ch;
    }
    kataSlots.appendChild(slot);
  });

  kataOptionsEl.innerHTML = "";
  choices.forEach(letter => {
    const btn = document.createElement("button");
    btn.className = "syllable-btn";
    btn.textContent = letter;
    btn.onclick = () => {
      if (isLocked) return;
      playSlotTingSound(0);
      speakText(letter, true);
      checkMissingLetterAnswer(letter, btn, choices);
    };
    kataOptionsEl.appendChild(btn);
  });
}

function checkMissingLetterAnswer(letter, btnEl, choices) {
  isLocked = true;
  const currentToken = roundToken;
  const slotEl = document.getElementById("missing-letter-slot");
  slotEl.textContent = letter;
  slotEl.classList.add("filled");

  if (letter === letterChallenge.targetChar) {
    slotEl.classList.add("correct");
    kataEmoji.textContent = kataCurrent.gambar;
    handleWin(kataCurrent.kata, kataCurrent.kata, loadKataQuestion, 1800);
  } else {
    slotEl.classList.add("wrong");
    const didLevelDown = handleFail("Bukan huruf itu, coba huruf lain yuk", "Coba huruf lain yuk!", loadKataQuestion);
    if (!didLevelDown) {
      setTimeout(() => {
        if (activeGame !== "kata" || roundToken !== currentToken) return;
        isLocked = false;
        setMascotState("neutral", "Lengkapi 1 huruf yang hilang!");
        renderMissingLetterBoard(choices);
      }, 1000);
    }
  }
}

function renderKataBoard() {
  kataSlots.innerHTML = "";
  kataSelected.forEach((optIdx, slotPos) => {
    const slot = document.createElement("div");
    slot.className = "slot" + (optIdx !== null ? " filled" : "");
    slot.textContent = optIdx !== null ? kataOptions[optIdx] : "";
    slot.onclick = () => {
      if (isLocked || kataSelected[slotPos] === null) return;
      playTone(300, "sine", 0.08);
      kataSelected[slotPos] = null;
      renderKataBoard();
    };
    kataSlots.appendChild(slot);
  });

  kataOptionsEl.innerHTML = "";
  kataOptions.forEach((syllable, idx) => {
    const btn = document.createElement("button");
    btn.className = "syllable-btn" + (kataSelected.includes(idx) ? " used" : "");
    btn.textContent = syllable;
    btn.onclick = () => {
      if (isLocked) return;
      const emptyPos = kataSelected.indexOf(null);
      if (emptyPos === -1) return;

      // Bunyi "ting" jernih setiap kali suku kata terpasang di kotak
      playSlotTingSound(emptyPos);
      kataSelected[emptyPos] = idx;
      renderKataBoard();

      if (!kataSelected.includes(null)) {
        checkKataAnswer();
      }
    };
    kataOptionsEl.appendChild(btn);
  });
}

function checkKataAnswer() {
  isLocked = true;
  const currentToken = roundToken;
  const userWord = kataSelected.map(idx => kataOptions[idx]).join("");
  const targetWord = kataCurrent.kata.replace(/-/g, "");
  const slotEls = kataSlots.querySelectorAll(".slot");

  if (userWord === targetWord) {
    slotEls.forEach(el => el.classList.add("correct"));
    kataEmoji.textContent = kataCurrent.gambar;
    handleWin(kataCurrent.kata, kataCurrent.kata, loadKataQuestion, 1800);
  } else {
    slotEls.forEach(el => el.classList.add("wrong"));
    const didLevelDown = handleFail("Ups, coba susun lagi yuk", "Coba susun lagi yuk!", loadKataQuestion);
    if (!didLevelDown) {
      setTimeout(() => {
        if (activeGame !== "kata" || roundToken !== currentToken) return;
        kataSelected.fill(null);
        isLocked = false;
        setMascotState("neutral", "Susun suku katanya menjadi kata!");
        renderKataBoard();
      }, 1100);
    }
  }
}

kataPictureBtn.onclick = () => {
  if (kataCurrent) speakText(kataCurrent.kata);
};

// =========================================================
// GAME 2: HITUNG CERIA
// Data soal ada di data-angka.js. Jenis soal: tambah, kurang, hitung benda, urutan angka.
// =========================================================
let angkaCurrent = null;
let mathTapCounter = 0;
let activeSlot = null;

const angkaPrompt = document.getElementById("angka-prompt");
const mathObjectsArea = document.getElementById("math-objects-area");
const mathEquationRow = document.querySelector(".math-equation-row");
const mathNumA = document.getElementById("math-num-a");
const mathOp = document.getElementById("math-op");
const mathNumB = document.getElementById("math-num-b");
const mathEq = document.getElementById("math-eq");
const angkaSlot = document.getElementById("angka-slot");
const angkaOptionsEl = document.getElementById("angka-options");

const ANGKA_PROMPTS = {
  tambah: "Hitung gabungan bendanya!",
  kurang: "Berapa sisa benda yang tidak dicoret?",
  hitung: "Ada berapa semuanya?",
  urutan: "Angka berapa yang hilang?"
};

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function pickWeighted(cfg) {
  const entries = Object.entries(cfg);
  const total = entries.reduce((sum, [, v]) => sum + v.w, 0);
  let r = Math.random() * total;
  for (const [type, v] of entries) {
    r -= v.w;
    if (r <= 0) return [type, v];
  }
  return entries[0];
}

function buildAngkaQuestion(lvl) {
  const levelKeys = Object.keys(ANGKA_LEVELS).map(Number);
  const cfg = ANGKA_LEVELS[Math.min(lvl, Math.max(...levelKeys))];
  const recent = state.recent.angka.slice(-10);
  let q = null;

  for (let tries = 0; tries < 40; tries++) {
    const [type, c] = pickWeighted(cfg);
    if (type === "tambah") {
      const a = randInt(c.a[0], c.a[1]);
      const b = randInt(c.b[0], c.b[1]);
      q = { type, a, b, op: "+", ans: a + b, key: `${a}+${b}` };
    } else if (type === "kurang") {
      const a = randInt(c.a[0], c.a[1]);
      const b = randInt(1, a - c.sisaMin);
      q = { type, a, b, op: "-", ans: a - b, key: `${a}-${b}` };
    } else if (type === "hitung") {
      const n = randInt(c.n[0], c.n[1]);
      q = { type, n, ans: n, key: `n${n}` };
    } else {
      const step = c.steps[randInt(0, c.steps.length - 1)];
      const down = c.down && Math.random() < 0.4;
      const start = randInt(c.start[0], c.start[1]);
      const first = down ? start + step * (c.len - 1) : start;
      const seq = [];
      for (let i = 0; i < c.len; i++) seq.push(down ? first - step * i : first + step * i);
      const hidden = randInt(1, c.len - 1);
      q = { type, seq, hidden, step, ans: seq[hidden], key: `s${seq.join(",")}h${hidden}` };
    }
    if (q.type === "urutan" && Math.max(...q.seq) > 30) continue; // angka terlalu besar untuk anak kecil
    if (!recent.includes(q.key)) break;
  }

  state.recent.angka.push(q.key);
  if (state.recent.angka.length > 60) state.recent.angka.splice(0, state.recent.angka.length - 60);
  return q;
}

function angkaChoices(q) {
  const ans = q.ans;
  let pool;
  if (q.type === "urutan") {
    const s = q.step;
    pool = [ans - s, ans + s, ans - 1, ans + 1, ans + 2, ans - 2];
  } else {
    pool = [];
    for (let n = Math.max(0, ans - 4); n <= Math.max(ans + 5, 6); n++) pool.push(n);
  }
  pool = [...new Set(pool)].filter(n => n >= 0 && n !== ans);
  let extra = ans + 3;
  while (pool.length < 5) {
    extra += 1;
    if (extra !== ans && !pool.includes(extra)) pool.push(extra);
  }
  return shuffleArray([ans, ...shuffleArray(pool).slice(0, 5)]);
}

function angkaQuestionSentence(q) {
  if (q.type === "tambah") return `${q.a} ${q.nama} ditambah ${q.b} ${q.nama}. Ada berapa semuanya?`;
  if (q.type === "kurang") return `Ada ${q.a} ${q.nama}. Diambil ${q.b}. Tinggal berapa?`;
  if (q.type === "hitung") return `Ada berapa ${q.nama}? Ayo hitung bersama!`;
  const parts = q.seq.map((n, i) => (i === q.hidden ? "berapa" : String(n)));
  return `Angka berapa yang hilang? ${parts.join(", ")}?`;
}

function angkaWinTexts(q) {
  if (q.type === "tambah" || q.type === "kurang") {
    const opWord = q.op === "+" ? "ditambah" : "dikurangi";
    return {
      spoken: `${q.a} ${opWord} ${q.b} sama dengan ${q.ans}`,
      banner: `${q.a} ${q.op} ${q.b} = ${q.ans}`
    };
  }
  if (q.type === "hitung") {
    return { spoken: `Ada ${q.ans} ${q.nama}`, banner: `Ada ${q.ans} ${q.nama}` };
  }
  return { spoken: q.seq.join(", "), banner: q.seq.join(", ") };
}

function speakAngkaQuestion() {
  if (!angkaCurrent) return Promise.resolve();
  return speakText(angkaQuestionSentence(angkaCurrent));
}

// Ketuk tulisan soal atau persamaan untuk mendengar soalnya lagi
function replayAngkaQuestion() {
  if (isLocked || !angkaCurrent) return;
  playTone(460, "sine", 0.08);
  speakAngkaQuestion();
}
angkaPrompt.onclick = replayAngkaQuestion;
mathEquationRow.onclick = replayAngkaQuestion;

function loadAngkaQuestion() {
  const lvl = state.levels.angka;
  mathTapCounter = 0;

  const q = buildAngkaQuestion(lvl);
  const iconObj = ANGKA_ICONS[randInt(0, ANGKA_ICONS.length - 1)];
  q.icon = iconObj.icon;
  q.nama = iconObj.nama;
  angkaCurrent = q;

  const promptText = ANGKA_PROMPTS[q.type];
  prepareNewRound(promptText);
  angkaPrompt.textContent = `🔊 ${promptText}`;

  const showEquation = q.type === "tambah" || q.type === "kurang";
  mathEquationRow.style.display = q.type === "urutan" ? "none" : "";
  [mathNumA, mathOp, mathNumB, mathEq].forEach(el => {
    el.style.display = showEquation ? "" : "none";
  });
  if (showEquation) {
    mathNumA.textContent = q.a;
    mathOp.textContent = q.op;
    mathNumB.textContent = q.b;
  }
  angkaSlot.textContent = "?";
  angkaSlot.className = "target-box";
  activeSlot = angkaSlot;

  renderMathVisuals();

  // Soal dibacakan otomatis saat dimuat
  const tokenNow = roundToken;
  setTimeout(() => {
    if (activeGame === "angka" && roundToken === tokenNow) {
      speakAngkaQuestion();
    }
  }, 300);

  angkaOptionsEl.innerHTML = "";
  angkaChoices(q).forEach(num => {
    const btn = document.createElement("button");
    btn.className = "num-btn";
    btn.textContent = num;
    btn.onclick = () => checkAngkaAnswer(num, btn);
    angkaOptionsEl.appendChild(btn);
  });
}

function createCountBtn(icon, isCrossed = false) {
  const btn = document.createElement("button");
  btn.className = "count-item-btn" + (isCrossed ? " crossed" : "");
  btn.textContent = icon;
  btn.onclick = () => {
    if (isLocked || isCrossed) return;
    if (btn.dataset.counted === "1") return;
    btn.dataset.counted = "1";
    mathTapCounter += 1;
    playTone(440 + mathTapCounter * 30, "sine", 0.08);
    speakText(String(mathTapCounter));

    const badge = document.createElement("span");
    badge.className = "count-bubble";
    badge.textContent = mathTapCounter;
    btn.appendChild(badge);
  };
  return btn;
}

function renderMathVisuals() {
  mathObjectsArea.innerHTML = "";
  const q = angkaCurrent;

  if (q.type === "urutan") {
    const row = document.createElement("div");
    row.className = "seq-row";
    q.seq.forEach((n, i) => {
      if (i === q.hidden) {
        const slot = document.createElement("div");
        slot.className = "target-box seq-slot";
        slot.textContent = "?";
        row.appendChild(slot);
        activeSlot = slot;
      } else {
        const tile = document.createElement("div");
        tile.className = "seq-tile";
        tile.textContent = n;
        row.appendChild(tile);
      }
    });
    mathObjectsArea.appendChild(row);
    return;
  }

  if (q.type === "hitung") {
    const group = document.createElement("div");
    group.className = "math-group-box";
    for (let i = 0; i < q.n; i++) group.appendChild(createCountBtn(q.icon));
    mathObjectsArea.appendChild(group);
    return;
  }

  if (q.op === "+") {
    const groupA = document.createElement("div");
    groupA.className = "math-group-box";
    for (let i = 0; i < q.a; i++) groupA.appendChild(createCountBtn(q.icon));

    const plusSign = document.createElement("span");
    plusSign.className = "math-op-badge";
    plusSign.textContent = "+";

    const groupB = document.createElement("div");
    groupB.className = "math-group-box";
    for (let i = 0; i < q.b; i++) groupB.appendChild(createCountBtn(q.icon));

    mathObjectsArea.appendChild(groupA);
    mathObjectsArea.appendChild(plusSign);
    mathObjectsArea.appendChild(groupB);
  } else {
    const groupTotal = document.createElement("div");
    groupTotal.className = "math-group-box";
    const sisa = q.a - q.b;
    for (let i = 0; i < q.a; i++) {
      groupTotal.appendChild(createCountBtn(q.icon, i >= sisa));
    }
    mathObjectsArea.appendChild(groupTotal);
  }
}

function checkAngkaAnswer(chosen, btnEl) {
  if (isLocked) return;

  if (chosen === angkaCurrent.ans) {
    isLocked = true;
    activeSlot.textContent = chosen;
    activeSlot.classList.add("solved");

    const t = angkaWinTexts(angkaCurrent);
    handleWin(t.spoken, t.banner, loadAngkaQuestion, 1900);
  } else {
    btnEl.classList.add("wrong");
    const didLevelDown = handleFail("Belum tepat, coba lagi ya", "Belum tepat, coba lagi yuk!", loadAngkaQuestion);
    if (!didLevelDown) {
      setTimeout(() => btnEl.classList.remove("wrong"), 500);
    }
  }
}

// =========================================================
// GAME 3: TANGKAP BENDA SESUAI KATEGORI
// Data benda, misi, dan ukuran papan ada di data-kategori.js.
// =========================================================
let kategoriMission = null;
let kategoriTargetCount = 3;
let kategoriCaughtCount = 0;

const kategoriMissionBtn = document.getElementById("kategori-mission-btn");
const kategoriProgress = document.getElementById("kategori-progress");
const kategoriTitle = document.getElementById("kategori-title");
const kategoriBoard = document.getElementById("kategori-board");

function itemMatchesMission(item, mission) {
  const all = mission.all || [];
  const none = mission.none || [];
  return all.every(t => item.tags.includes(t)) && !none.some(t => item.tags.includes(t));
}

function pickKategoriMission(lvl) {
  const pool = [];
  KATEGORI_MISSIONS.filter(m => m.level <= lvl).forEach(m => {
    const weight = m.level === lvl ? 3 : 1; // misi level ini lebih sering, misi lama sesekali untuk latihan
    for (let i = 0; i < weight; i++) pool.push(m);
  });
  const recent = state.recent.kategori;
  const uniqueCount = new Set(pool.map(m => m.id)).size;
  const keep = Math.min(recent.length, Math.max(1, Math.floor(uniqueCount * 0.5)), 8);
  const blocked = new Set(recent.slice(-keep));
  let cands = pool.filter(m => !blocked.has(m.id));
  if (cands.length === 0) cands = pool;
  const picked = cands[Math.floor(Math.random() * cands.length)];

  recent.push(picked.id);
  if (recent.length > 40) recent.splice(0, recent.length - 40);
  return picked;
}

function buildKategoriBoard(mission, lvl) {
  const cfg = KATEGORI_LEVELS[Math.min(lvl, 4)];
  const matches = KATEGORI_ITEMS.filter(i => itemMatchesMission(i, mission));
  const others = KATEGORI_ITEMS.filter(i => !itemMatchesMission(i, mission));

  let target = cfg.target;
  if (cfg.targetMax) target = randInt(cfg.target, cfg.targetMax);
  target = Math.min(target, matches.length);
  const decoyCount = cfg.board - target;

  const picks = shuffleArray(matches).slice(0, target);

  // Pengecoh: di level tinggi sebagian besar dipilih yang mirip (sekelompok atau yang melanggar syarat)
  let decoys = [];
  if (cfg.nearShare) {
    const nearTags = mission.near || [...(mission.all || []), ...(mission.none || [])];
    const nearPool = shuffleArray(
      others.filter(i => nearTags.some(t => i.tags.includes(t)) || (mission.none || []).some(t => i.tags.includes(t)))
    );
    decoys = nearPool.slice(0, Math.round(decoyCount * cfg.nearShare));
  }
  const used = new Set(decoys);
  const rest = shuffleArray(others.filter(i => !used.has(i)));
  decoys = decoys.concat(rest.slice(0, decoyCount - decoys.length));

  return { target, board: shuffleArray([...picks, ...decoys]) };
}

function loadKategoriQuestion() {
  const lvl = Math.min(state.levels.kategori, 4);
  const picked = pickKategoriMission(lvl);
  const { target, board } = buildKategoriBoard(picked, lvl);

  kategoriMission = picked;
  kategoriTargetCount = target;
  kategoriCaughtCount = 0;

  prepareNewRound(picked.title);
  kategoriTitle.textContent = picked.title;
  kategoriProgress.textContent = `0 / ${kategoriTargetCount}`;

  kategoriBoard.classList.toggle("dense", board.length > 9);
  kategoriBoard.innerHTML = "";
  board.forEach(item => {
    const btn = document.createElement("button");
    btn.className = "sort-item-btn";
    btn.innerHTML = `<span>${item.icon}</span><small>${item.nama}</small>`;
    btn.onclick = () => handleKategoriTap(item, btn);
    kategoriBoard.appendChild(btn);
  });

  const tokenNow = roundToken;
  setTimeout(() => {
    if (activeGame === "kategori" && roundToken === tokenNow) {
      speakText(picked.voice);
    }
  }, 250);
}

function handleKategoriTap(item, btnEl) {
  if (isLocked || btnEl.classList.contains("caught")) return;

  if (itemMatchesMission(item, kategoriMission)) {
    btnEl.classList.add("caught");
    kategoriCaughtCount += 1;
    kategoriProgress.textContent = `${kategoriCaughtCount} / ${kategoriTargetCount}`;
    playTone(520 + kategoriCaughtCount * 40, "sine", 0.09);
    const talk = speakText(item.nama);

    if (kategoriCaughtCount >= kategoriTargetCount) {
      isLocked = true;
      const tokenNow = roundToken;
      // tunggu nama benda terakhir selesai dibacakan sebelum pujian
      talk.then(() => wait(250)).then(() => {
        if (activeGame === "kategori" && roundToken === tokenNow) {
          handleWin("Semua terkumpul!", kategoriMission.title, loadKategoriQuestion, 1700);
        }
      });
    }
  } else {
    btnEl.classList.add("wrong");
    const didLevelDown = handleFail(
      `Bukan, ${item.nama} tidak termasuk`,
      `Ups, ${item.nama} bukan yang dicari!`,
      loadKategoriQuestion
    );
    if (!didLevelDown) {
      setTimeout(() => btnEl.classList.remove("wrong"), 500);
    }
  }
}

kategoriMissionBtn.onclick = () => {
  if (kategoriMission && !isLocked) {
    playTone(460, "sine", 0.08);
    speakText(kategoriMission.voice);
  }
};

// --- INISIALISASI AWAL ---
updateMenuUI();
greetingBubble.textContent = buildRealtimeGreeting();

// --- LAYAR LOADING DI TIRAI (kemajuan nyata penyimpanan offline) ---
const loadFill = document.getElementById("curtain-load-fill");
const loadText = document.getElementById("curtain-load-text");
const loadBox = document.getElementById("curtain-loading");
document.getElementById("curtain-version").textContent = `Versi ${APP_VERSION}`;
let loadingDone = false;
function setLoading(done, total) {
  if (loadingDone) return;
  const pct = Math.min(100, Math.round((done / Math.max(1, total)) * 100));
  loadFill.style.width = pct + "%";
  loadText.textContent = `Menyiapkan permainan… ${pct}%`;
  if (done >= total) finishLoading();
}
function finishLoading() {
  if (loadingDone) return;
  loadingDone = true;
  loadFill.style.width = "100%";
  loadText.textContent = "Siap bermain! ✅";
  setTimeout(() => {
    loadBox.classList.add("hidden");
    btnOpenCurtain.classList.remove("hidden");
  }, 450);
}
if (!("serviceWorker" in navigator)) finishLoading();
setTimeout(finishLoading, 15000); // jaga-jaga bila internet sangat lambat

// --- SERVICE WORKER: offline + update otomatis dari GitHub ---
if ("serviceWorker" in navigator) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener("message", e => {
    if (e.data && e.data.type === "precache") setLoading(e.data.done, e.data.total);
  });

  navigator.serviceWorker
    .register("./sw.js", { updateViaCache: "none" })
    .then(reg => {
      reg.update().catch(() => {});
      navigator.serviceWorker.ready.then(r => {
        if (r.active) r.active.postMessage({ type: "check" });
      });
      document.addEventListener("visibilitychange", () => {
        if (!document.hidden) reg.update().catch(() => {});
      });
    })
    .catch(() => {});

  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController) return; // pemasangan pertama, tidak perlu muat ulang
    if (menuScreen.classList.contains("active")) {
      location.reload();
    } else {
      updatePending = true; // jangan ganggu anak yang sedang bermain
    }
  });
}
