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

// Muat & migrasi progres tersimpan tanpa kehilangan bintang & stiker lama
let savedData = JSON.parse(localStorage.getItem(STORAGE_KEY));
if (!savedData) {
  let legacy = null;
  for (const oldKey of OLD_STORAGE_KEYS) {
    const raw = localStorage.getItem(oldKey);
    if (raw) {
      legacy = JSON.parse(raw);
      break;
    }
  }
  savedData = {
    stars: legacy ? legacy.stars || 0 : 0,
    levels: {
      kata: legacy?.levels?.kata || 1,
      angka: legacy?.levels?.angka || 1,
      kategori: legacy?.levels?.kategori || 1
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
  levels: { kata: 1, angka: 1, kategori: 1, ...(savedData.levels || {}) },
  streaks: { kata: 0, angka: 0, kategori: 0, ...(savedData.streaks || {}) },
  blindMode: !!savedData.blindMode,
  childName: savedData.childName || "",
  musicOn: savedData.musicOn !== undefined ? savedData.musicOn : true,
  soundOn: savedData.soundOn !== undefined ? savedData.soundOn : true,
  stickers: Array.isArray(savedData.stickers) ? savedData.stickers : [],
  openedEggs: savedData.openedEggs || 0
};

const MAX_LEVELS = { kata: 4, angka: 3, kategori: 3 };
let failStreaks = { kata: 0, angka: 0, kategori: 0 };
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

// --- SISTEM AUDIO, MUSIK LATAR HARVEST MOON & KAMUS FONETIK ---
const AudioContextClass = window.AudioContext || window.webkitAudioContext;
const audioCtx = new AudioContextClass();
const bgmAudio = document.getElementById("bgm-audio");
const BGM_NORMAL_VOL = 0.28;
const BGM_DUCK_VOL = 0.08;
bgmAudio.volume = BGM_NORMAL_VOL;

let bgmFallbackTimer = null;
let bgmStep = 0;
let usingMp3Bgm = true;

const BGM_NOTES = [
  523.25, 659.25, 783.99, 659.25,
  587.33, 698.46, 880.00, 698.46,
  523.25, 659.25, 783.99, 880.00,
  783.99, 659.25, 587.33, 523.25
];

function playFallbackNote() {
  if (!state.musicOn || document.hidden || audioCtx.state !== "running") return;
  const freq = BGM_NOTES[bgmStep % BGM_NOTES.length];
  bgmStep += 1;
  const isSpeaking = "speechSynthesis" in window && window.speechSynthesis.speaking;
  const peakVolume = isSpeaking ? 0.02 : 0.06;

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
    bgmAudio.play().catch(() => {
      usingMp3Bgm = false;
      startFallbackBgm();
    });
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

// Hentikan audio otomatis saat aplikasi di-minimize / layar HP mati, lalu lanjut saat dibuka lagi
function handleAppVisibilityChange() {
  if (document.hidden) {
    stopBgm();
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
  } else if (curtainOpened && state.musicOn) {
    if (audioCtx.state === "suspended") {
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

// Mengecilkan musik latar otomatis saat TTS sedang berbicara
setInterval(() => {
  if (!bgmAudio || bgmAudio.paused) return;
  const isSpeaking = "speechSynthesis" in window && window.speechSynthesis.speaking;
  const targetVol = isSpeaking ? BGM_DUCK_VOL : BGM_NORMAL_VOL;
  bgmAudio.volume += (targetVol - bgmAudio.volume) * 0.35;
}, 180);

function playTone(freq, type = "sine", duration = 0.14) {
  if (!state.soundOn || document.hidden) return;
  if (audioCtx.state === "suspended") audioCtx.resume();
  const now = audioCtx.currentTime;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  gain.gain.setValueAtTime(0.15, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(audioCtx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

function playWinSound() {
  playTone(523.25, "triangle", 0.14);
  setTimeout(() => playTone(659.25, "triangle", 0.14), 110);
  setTimeout(() => playTone(783.99, "triangle", 0.28), 220);
}

function playWrongSound() {
  playTone(180, "sawtooth", 0.24);
}

function loadVoices() {
  if (!("speechSynthesis" in window)) return;
  const voices = window.speechSynthesis.getVoices();
  const idVoices = voices.filter(v => v.lang.toLowerCase().includes("id"));
  if (idVoices.length > 0) {
    preferredVoice =
      idVoices.find(v => /female|perempuan|damayanti|google/i.test(v.name)) ||
      idVoices[0];
  }
}

if ("speechSynthesis" in window) {
  loadVoices();
  window.speechSynthesis.onvoiceschanged = loadVoices;
}

// Kamus Ejaan Fonetik (Membedakan e pepet vs e taling & akhiran vokal)
const PHONETIC_SYLLABLE_MAP = {
  // E pepet (seperti 'kelapa', 'perahu')
  ke: "keuh",
  pe: "peuh",
  me: "meuh",
  re: "reuh",
  se: "seuh",
  te: "teuh",
  be: "beuh",
  ce: "ceuh",
  je: "jeuh",
  le: "leuh",
  per: "peur",
  mer: "meur",
  ber: "beur",
  ter: "teur",
  ser: "seur",
  ker: "keur",

  // E taling (seperti 'raket', 'bebek', 'kakek')
  ket: "kèt",
  kek: "kèk",
  nek: "nèk",
  bek: "bèk",
  pet: "pèt",
  jeng: "jèng",
  ne: "nè",
  de: "dè",
  he: "hè",

  // Akhiran yang sering dibaca ala Inggris
  war: "waar",
  pan: "paan",
  ban: "baan",
  can: "caan",
  man: "maan",
  tan: "taan",
  bus: "boos",
  car: "kaar"
};

function toPhoneticSpeech(text, isSyllable) {
  const clean = text.trim().toLowerCase();
  if (!isSyllable) return clean;
  if (clean.length === 1) {
    const letterSounds = {
      a: "aa", b: "bé", c: "cé", d: "dé", e: "é",
      f: "éf", g: "gé", h: "ha", i: "ii", j: "jé",
      k: "ka", l: "él", m: "ém", n: "én", o: "oo",
      p: "pé", q: "ki", r: "ér", s: "és", t: "té",
      u: "uu", v: "fé", w: "wé", x: "éks", y: "yé", z: "zét"
    };
    return letterSounds[clean] || clean;
  }
  return PHONETIC_SYLLABLE_MAP[clean] || clean;
}

function speakText(text, isSyllable = false) {
  if (!state.soundOn || document.hidden || !("speechSynthesis" in window)) return;
  if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
    window.speechSynthesis.cancel();
  }
  window.speechSynthesis.resume();

  const spokenForm = toPhoneticSpeech(text, isSyllable);
  const utterance = new SpeechSynthesisUtterance(spokenForm);
  utterance.lang = "id-ID";
  if (preferredVoice) utterance.voice = preferredVoice;
  utterance.pitch = 1.16;
  utterance.rate = isSyllable ? 0.96 : 0.95;

  window.speechSynthesis.speak(utterance);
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

  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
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
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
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

  speakText(extraVoice ? `${ucapPujian} ${extraVoice}` : ucapPujian);
  setMascotState("happy", msg);
  saveProgress();
  updateTopBar();

  setTimeout(() => {
    if (activeGame === gameAtWin && roundToken === currentToken) {
      nextCallback();
    }
  }, delay);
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

    speakText(`Tidak apa-apa, kita latihan di level ${newLvl} dulu ya!`);
    setMascotState("sad", downMsg);
    saveProgress();
    updateTopBar();

    if (onLevelDownCallback) {
      isLocked = true;
      const currentToken = roundToken;
      const gameAtFail = activeGame;
      setTimeout(() => {
        if (activeGame === gameAtFail && roundToken === currentToken) {
          onLevelDownCallback();
        }
      }, 1500);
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

btnSettings.onclick = () => {
  playTone(500, "sine", 0.08);
  inputChildName.value = state.childName;
  toggleMusic.checked = state.musicOn;
  toggleSound.checked = state.soundOn;
  modalSettings.classList.add("open");
};

document.getElementById("btn-close-settings").onclick = () => {
  modalSettings.classList.remove("open");
};

document.getElementById("btn-save-settings").onclick = () => {
  state.childName = inputChildName.value.trim();
  state.musicOn = toggleMusic.checked;
  state.soundOn = toggleSound.checked;
  saveProgress();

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
function openGame(gameName) {
  activeGame = gameName;
  failStreaks[gameName] = 0;
  menuScreen.classList.remove("active");
  gameScreen.classList.add("active");

  document.querySelectorAll(".game-view").forEach(v => v.classList.remove("active"));
  document.getElementById(`view-${gameName}`).classList.add("active");

  updateTopBar();
  loadCurrentGameQuestion();
}

function goHome() {
  activeGame = null;
  roundToken += 1;
  isLocked = false;
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();

  gameScreen.classList.remove("active");
  menuScreen.classList.add("active");
  updateMenuUI();
}

function loadCurrentGameQuestion() {
  if (activeGame === "kata") loadKataQuestion();
  if (activeGame === "angka") loadAngkaQuestion();
  if (activeGame === "kategori") loadKategoriQuestion();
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

levelDisplay.onclick = () => {
  if (!activeGame || isLocked) return;
  const maxLvl = MAX_LEVELS[activeGame] || 3;
  const cur = state.levels[activeGame];
  state.levels[activeGame] = cur >= maxLvl ? 1 : cur + 1;
  state.streaks[activeGame] = 0;
  failStreaks[activeGame] = 0;
  saveProgress();
  updateTopBar();
  loadCurrentGameQuestion();
};

// =========================================================
// GAME 1: SUSUN KATA (LVL 1-3) & TEBAK HURUF HILANG (LVL 4+)
// =========================================================
let kataDeck = {};
let kataLastWord = "";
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
  const poolKey = level >= 4 ? "level4" : level;
  if (!kataDeck[poolKey] || kataDeck[poolKey].length === 0) {
    const pool = level >= 4 ? [...DATA_KATA[1], ...DATA_KATA[2]] : (DATA_KATA[level] || DATA_KATA[1]);
    const shuffled = shuffleArray(pool);
    if (shuffled.length > 1 && shuffled[0].kata === kataLastWord) {
      [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
    }
    kataDeck[poolKey] = shuffled;
  }
  const nextQ = kataDeck[poolKey].shift();
  kataLastWord = nextQ.kata;
  return nextQ;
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
    kataOptions = shuffleArray([...kataCurrent.suku, ...kataCurrent.pengecoh]);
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
      playTone(460, "sine", 0.08);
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

      playTone(440, "sine", 0.08);
      speakText(syllable, true);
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
// GAME 2: HITUNG CERIA (PENJUMLAHAN & PENGURANGAN VISUAL)
// =========================================================
const MATH_ICONS = ["🍎", "🍌", "🍓", "🍊", "⭐", "🚗", "⚽", "🐥", "🐟", "🍪"];
let angkaCurrent = null;
let angkaLastKey = "";
let mathTapCounter = 0;

const angkaPrompt = document.getElementById("angka-prompt");
const mathObjectsArea = document.getElementById("math-objects-area");
const mathNumA = document.getElementById("math-num-a");
const mathOp = document.getElementById("math-op");
const mathNumB = document.getElementById("math-num-b");
const angkaSlot = document.getElementById("angka-slot");
const angkaOptionsEl = document.getElementById("angka-options");

function loadAngkaQuestion() {
  const lvl = state.levels.angka;
  mathTapCounter = 0;

  let a, b, op, ans, key;
  do {
    if (lvl === 1) {
      op = "+";
      a = Math.floor(Math.random() * 4) + 1;
      b = Math.floor(Math.random() * 3) + 1;
      ans = a + b;
    } else if (lvl === 2) {
      op = Math.random() < 0.65 ? "+" : "-";
      if (op === "+") {
        a = Math.floor(Math.random() * 5) + 2;
        b = Math.floor(Math.random() * 4) + 1;
        ans = a + b;
      } else {
        a = Math.floor(Math.random() * 4) + 4;
        b = Math.floor(Math.random() * (a - 1)) + 1;
        ans = a - b;
      }
    } else {
      op = Math.random() < 0.5 ? "+" : "-";
      if (op === "+") {
        a = Math.floor(Math.random() * 7) + 4;
        b = Math.floor(Math.random() * 6) + 2;
        ans = a + b;
      } else {
        a = Math.floor(Math.random() * 5) + 6;
        b = Math.floor(Math.random() * (a - 2)) + 1;
        ans = a - b;
      }
    }
    key = `${a}${op}${b}`;
  } while (key === angkaLastKey);

  angkaLastKey = key;
  const icon = MATH_ICONS[Math.floor(Math.random() * MATH_ICONS.length)];
  angkaCurrent = { a, b, op, ans, icon };

  const promptText = op === "+" ? "Hitung gabungan bendanya!" : "Berapa sisa benda yang tidak dicoret?";
  prepareNewRound(promptText);
  angkaPrompt.textContent = promptText;

  mathNumA.textContent = a;
  mathOp.textContent = op;
  mathNumB.textContent = b;
  angkaSlot.textContent = "?";
  angkaSlot.className = "target-box";

  renderMathVisuals();

  const pool = [];
  const minChoice = Math.max(0, ans - 4);
  const maxChoice = Math.max(ans + 5, 6);
  for (let n = minChoice; n <= maxChoice; n++) {
    if (n !== ans) pool.push(n);
  }
  const choices = shuffleArray([ans, ...shuffleArray(pool).slice(0, 5)]);

  angkaOptionsEl.innerHTML = "";
  choices.forEach(num => {
    const btn = document.createElement("button");
    btn.className = "num-btn";
    btn.textContent = num;
    btn.onclick = () => checkAngkaAnswer(num, btn);
    angkaOptionsEl.appendChild(btn);
  });
}

function renderMathVisuals() {
  mathObjectsArea.innerHTML = "";
  const { a, b, op, icon } = angkaCurrent;

  function createCountBtn(isCrossed = false) {
    const btn = document.createElement("button");
    btn.className = "count-item-btn" + (isCrossed ? " crossed" : "");
    btn.textContent = icon;
    btn.onclick = () => {
      if (isLocked || isCrossed) return;
      if (btn.dataset.counted === "1") return;
      btn.dataset.counted = "1";
      mathTapCounter += 1;
      playTone(440 + mathTapCounter * 30, "sine", 0.08);
      speakText(String(mathTapCounter), true);

      const badge = document.createElement("span");
      badge.className = "count-bubble";
      badge.textContent = mathTapCounter;
      btn.appendChild(badge);
    };
    return btn;
  }

  if (op === "+") {
    const groupA = document.createElement("div");
    groupA.className = "math-group-box";
    for (let i = 0; i < a; i++) groupA.appendChild(createCountBtn(false));

    const plusSign = document.createElement("span");
    plusSign.className = "math-op-badge";
    plusSign.textContent = "+";

    const groupB = document.createElement("div");
    groupB.className = "math-group-box";
    for (let i = 0; i < b; i++) groupB.appendChild(createCountBtn(false));

    mathObjectsArea.appendChild(groupA);
    mathObjectsArea.appendChild(plusSign);
    mathObjectsArea.appendChild(groupB);
  } else {
    const groupTotal = document.createElement("div");
    groupTotal.className = "math-group-box";
    const sisa = a - b;
    for (let i = 0; i < a; i++) {
      groupTotal.appendChild(createCountBtn(i >= sisa));
    }
    mathObjectsArea.appendChild(groupTotal);
  }
}

function checkAngkaAnswer(chosen, btnEl) {
  if (isLocked) return;

  if (chosen === angkaCurrent.ans) {
    isLocked = true;
    angkaSlot.textContent = chosen;
    angkaSlot.classList.add("solved");

    const opWord = angkaCurrent.op === "+" ? "ditambah" : "dikurangi";
    const kalimat = `${angkaCurrent.a} ${opWord} ${angkaCurrent.b} sama dengan ${chosen}`;
    handleWin(kalimat, `${angkaCurrent.a} ${angkaCurrent.op} ${angkaCurrent.b} = ${chosen}`, loadAngkaQuestion, 1900);
  } else {
    btnEl.classList.add("wrong");
    const didLevelDown = handleFail("Belum tepat, coba hitung lagi bendanya", "Belum tepat, hitung lagi yuk!", loadAngkaQuestion);
    if (!didLevelDown) {
      setTimeout(() => btnEl.classList.remove("wrong"), 500);
    }
  }
}

// =========================================================
// GAME 3: TANGKAP BENDA SESUAI KATEGORI (SORTING)
// =========================================================
const KATEGORI_ITEMS = [
  { icon: "🐱", nama: "Kucing", tags: ["hewan"] },
  { icon: "🐶", nama: "Anjing", tags: ["hewan"] },
  { icon: "🐘", nama: "Gajah", tags: ["hewan"] },
  { icon: "🦁", nama: "Singa", tags: ["hewan"] },
  { icon: "🐇", nama: "Kelinci", tags: ["hewan"] },
  { icon: "🦅", nama: "Elang", tags: ["hewan", "terbang"] },
  { icon: "🦋", nama: "Kupu-kupu", tags: ["hewan", "terbang"] },
  { icon: "🐝", nama: "Lebah", tags: ["hewan", "terbang"] },
  { icon: "🐟", nama: "Ikan", tags: ["hewan", "air"] },
  { icon: "🐬", nama: "Lumba-lumba", tags: ["hewan", "air"] },
  { icon: "🐙", nama: "Gurita", tags: ["hewan", "air"] },
  { icon: "🐢", nama: "Kura-kura", tags: ["hewan", "air"] },
  { icon: "🍎", nama: "Apel", tags: ["buah", "merah"] },
  { icon: "🍓", nama: "Stroberi", tags: ["buah", "merah"] },
  { icon: "🍉", nama: "Semangka", tags: ["buah", "merah"] },
  { icon: "🍌", nama: "Pisang", tags: ["buah"] },
  { icon: "🍊", nama: "Jeruk", tags: ["buah"] },
  { icon: "🍇", nama: "Anggur", tags: ["buah"] },
  { icon: "🚗", nama: "Mobil", tags: ["kendaraan", "merah"] },
  { icon: "🚒", nama: "Pemadam", tags: ["kendaraan", "merah"] },
  { icon: "🚌", nama: "Bus", tags: ["kendaraan"] },
  { icon: "🚂", nama: "Kereta", tags: ["kendaraan"] },
  { icon: "🚲", nama: "Sepeda", tags: ["kendaraan"] },
  { icon: "✈️", nama: "Pesawat", tags: ["kendaraan", "terbang"] },
  { icon: "🚁", nama: "Helikopter", tags: ["kendaraan", "terbang"] },
  { icon: "🚀", nama: "Roket", tags: ["kendaraan", "terbang"] },
  { icon: "⛵", nama: "Perahu", tags: ["kendaraan", "air"] }
];

const KATEGORI_MISSIONS = {
  1: [
    { tag: "hewan", title: "Kumpulkan semua HEWAN!", voice: "Kumpulkan semua hewan!" },
    { tag: "buah", title: "Kumpulkan semua BUAH!", voice: "Kumpulkan semua buah!" },
    { tag: "kendaraan", title: "Kumpulkan semua KENDARAAN!", voice: "Kumpulkan semua kendaraan!" }
  ],
  2: [
    { tag: "terbang", title: "Cari yang bisa TERBANG!", voice: "Cari benda yang bisa terbang!" },
    { tag: "air", title: "Cari yang hidup di AIR!", voice: "Cari yang hidup di air!" },
    { tag: "merah", title: "Kumpulkan yang berwarna MERAH!", voice: "Kumpulkan yang berwarna merah!" }
  ]
};

let kategoriLastTag = "";
let kategoriMission = null;
let kategoriTargetCount = 3;
let kategoriCaughtCount = 0;

const kategoriMissionBtn = document.getElementById("kategori-mission-btn");
const kategoriProgress = document.getElementById("kategori-progress");
const kategoriTitle = document.getElementById("kategori-title");
const kategoriBoard = document.getElementById("kategori-board");

function loadKategoriQuestion() {
  const lvl = state.levels.kategori;
  const missionPool = lvl === 1
    ? KATEGORI_MISSIONS[1]
    : [...KATEGORI_MISSIONS[1], ...KATEGORI_MISSIONS[2]];

  let picked;
  do {
    picked = missionPool[Math.floor(Math.random() * missionPool.length)];
  } while (picked.tag === kategoriLastTag && missionPool.length > 1);

  kategoriLastTag = picked.tag;
  kategoriMission = picked;
  kategoriTargetCount = lvl === 1 ? 3 : 4;
  kategoriCaughtCount = 0;

  prepareNewRound(picked.title);
  kategoriTitle.textContent = picked.title;
  kategoriProgress.textContent = `0 / ${kategoriTargetCount}`;

  const matching = shuffleArray(KATEGORI_ITEMS.filter(i => i.tags.includes(picked.tag))).slice(0, kategoriTargetCount);
  const nonMatching = shuffleArray(KATEGORI_ITEMS.filter(i => !i.tags.includes(picked.tag))).slice(0, 9 - kategoriTargetCount);
  const boardItems = shuffleArray([...matching, ...nonMatching]);

  kategoriBoard.innerHTML = "";
  boardItems.forEach(item => {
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

  if (item.tags.includes(kategoriMission.tag)) {
    btnEl.classList.add("caught");
    kategoriCaughtCount += 1;
    kategoriProgress.textContent = `${kategoriCaughtCount} / ${kategoriTargetCount}`;
    playTone(520 + kategoriCaughtCount * 40, "sine", 0.09);
    speakText(item.nama);

    if (kategoriCaughtCount >= kategoriTargetCount) {
      isLocked = true;
      setTimeout(() => {
        handleWin("Semua terkumpul!", kategoriMission.title, loadKategoriQuestion, 1700);
      }, 450);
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
