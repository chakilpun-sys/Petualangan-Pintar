const STORAGE_KEY = "petualangan_pintar_v3";
const OLD_STORAGE_KEY = "petualangan_pintar_v2";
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

// Muat progres tersimpan
let savedData = JSON.parse(localStorage.getItem(STORAGE_KEY));
if (!savedData) {
  const legacyData = JSON.parse(localStorage.getItem(OLD_STORAGE_KEY));
  savedData = {
    stars: legacyData ? legacyData.stars || 0 : 0,
    levels: legacyData && legacyData.levels ? legacyData.levels : { kata: 1, angka: 1, bayangan: 1 },
    streaks: legacyData && legacyData.streaks ? legacyData.streaks : { kata: 0, angka: 0, bayangan: 0 },
    blindMode: legacyData ? !!legacyData.blindMode : false,
    childName: "",
    musicOn: true,
    soundOn: true,
    stickers: [],
    openedEggs: 0
  };
}

let state = {
  stars: savedData.stars || 0,
  levels: { kata: 1, angka: 1, bayangan: 1, ...(savedData.levels || {}) },
  streaks: { kata: 0, angka: 0, bayangan: 0, ...(savedData.streaks || {}) },
  blindMode: !!savedData.blindMode,
  childName: savedData.childName || "",
  musicOn: savedData.musicOn !== undefined ? savedData.musicOn : true,
  soundOn: savedData.soundOn !== undefined ? savedData.soundOn : true,
  stickers: Array.isArray(savedData.stickers) ? savedData.stickers : [],
  openedEggs: savedData.openedEggs || 0
};

let failStreaks = { kata: 0, angka: 0, bayangan: 0 };
let activeGame = null;
let isLocked = false;
let roundToken = 0;
let preferredVoice = null;
let hasGreeted = false;

// --- ELEMEN DOM UTAMA ---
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

// --- SISTEM AUDIO, MUSIK LATAR & SUARA PEMANDU ---
const AudioContextClass = window.AudioContext || window.webkitAudioContext;
const audioCtx = new AudioContextClass();
let bgmTimer = null;
let bgmStep = 0;

const BGM_NOTES = [
  523.25, 659.25, 783.99, 659.25,
  587.33, 698.46, 880.00, 698.46,
  523.25, 659.25, 783.99, 880.00,
  783.99, 659.25, 587.33, 523.25
];

function playSingleBgmNote() {
  if (!state.musicOn || audioCtx.state !== "running") return;

  const freq = BGM_NOTES[bgmStep % BGM_NOTES.length];
  bgmStep += 1;

  const isSpeaking = "speechSynthesis" in window && window.speechSynthesis.speaking;
  const peakVolume = isSpeaking ? 0.022 : 0.065;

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

function startBgm(playImmediately = false) {
  if (!state.musicOn) return;
  if (playImmediately) playSingleBgmNote();
  if (bgmTimer) return;
  bgmTimer = setInterval(playSingleBgmNote, 560);
}

function stopBgm() {
  if (bgmTimer) {
    clearInterval(bgmTimer);
    bgmTimer = null;
  }
}

function playTone(freq, type = "sine", duration = 0.14) {
  if (!state.soundOn) return;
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

function speakText(text, isSyllable = false, onStartCallback = null) {
  if (!state.soundOn || !("speechSynthesis" in window)) return;
  if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
    window.speechSynthesis.cancel();
  }
  window.speechSynthesis.resume();

  const utterance = new SpeechSynthesisUtterance(text.toLowerCase());
  utterance.lang = "id-ID";
  if (preferredVoice) utterance.voice = preferredVoice;
  utterance.pitch = 1.18;
  utterance.rate = isSyllable ? 1.0 : 0.96;

  if (onStartCallback) {
    utterance.onstart = onStartCallback;
  }

  window.speechSynthesis.speak(utterance);
}

// --- SAPAAN REAL-TIME SAAT BUKA APLIKASI ---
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

function initWelcomeGreeting() {
  const text = buildRealtimeGreeting();
  greetingBubble.textContent = text;
  speakText(text, false, () => {
    hasGreeted = true;
  });
}

function unlockAudioAndGreet() {
  ["pointerdown", "touchstart", "click"].forEach(evt => {
    document.removeEventListener(evt, unlockAudioAndGreet);
  });

  if (audioCtx.state === "suspended") {
    audioCtx.resume().then(() => {
      if (state.musicOn) startBgm(true);
    });
  } else if (state.musicOn) {
    startBgm(true);
  }

  if (!hasGreeted && activeGame === null) {
    hasGreeted = true;
    speakText(greetingBubble.textContent);
  }
}

["pointerdown", "touchstart", "click"].forEach(evt => {
  document.addEventListener(evt, unlockAudioAndGreet, { passive: true });
});

btnMascotGreet.onclick = () => {
  hasGreeted = true;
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
  document.getElementById("menu-lvl-bayangan").textContent = `Level ${state.levels.bayangan}`;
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
    if (state.levels[activeGame] < 3) {
      state.levels[activeGame] += 1;
      msg = `🚀 Hebat! Naik ke Level ${state.levels[activeGame]}!`;
      extraVoice = `Naik ke level ${state.levels[activeGame]}!`;
    } else {
      state.stars += 2;
      msg = "🏆 Juara Level 3! Bonus +2 Bintang!";
      extraVoice = "Juara level tiga! Dapat bonus dua bintang!";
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

  // Turun level otomatis jika salah 3 kali beruntun di Level 2 atau Level 3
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
  hasGreeted = true;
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
    if (audioCtx.state === "suspended") {
      audioCtx.resume().then(() => startBgm(true));
    } else {
      startBgm(true);
    }
  } else {
    stopBgm();
  }

  modalSettings.classList.remove("open");
  hasGreeted = true;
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
  hasGreeted = true;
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
  hasGreeted = true;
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
  hasGreeted = true;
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
  if (activeGame === "bayangan") loadBayanganQuestion();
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
  const cur = state.levels[activeGame];
  state.levels[activeGame] = cur >= 3 ? 1 : cur + 1;
  state.streaks[activeGame] = 0;
  failStreaks[activeGame] = 0;
  saveProgress();
  updateTopBar();
  loadCurrentGameQuestion();
};

// =========================================================
// GAME 1: SUSUN KATA
// =========================================================
let kataDeck = {};
let kataLastWord = "";
let kataCurrent = null;
let kataOptions = [];
let kataSelected = [];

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
  if (!kataDeck[level] || kataDeck[level].length === 0) {
    const pool = DATA_KATA[level] || DATA_KATA[1];
    const shuffled = shuffleArray(pool);
    if (shuffled.length > 1 && shuffled[0].kata === kataLastWord) {
      [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
    }
    kataDeck[level] = shuffled;
  }
  const nextQ = kataDeck[level].shift();
  kataLastWord = nextQ.kata;
  return nextQ;
}

function loadKataQuestion() {
  prepareNewRound("Susun suku katanya menjadi kata!");
  const lvl = state.levels.kata;
  kataCurrent = getNextKata(lvl);
  kataSelected = Array(kataCurrent.suku.length).fill(null);
  kataOptions = shuffleArray([...kataCurrent.suku, ...kataCurrent.pengecoh]);

  updateBlindButtonUI();
  renderKataBoard();

  if (state.blindMode) {
    const tokenNow = roundToken;
    setTimeout(() => {
      if (activeGame === "kata" && roundToken === tokenNow) {
        speakText(kataCurrent.kata);
      }
    }, 250);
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
// GAME 2: TIMBANGAN ANGKA
// =========================================================
let angkaCurrent = null;
let angkaLastKey = "";

const scaleBeam = document.getElementById("scale-beam");
const angkaLeftNum = document.getElementById("angka-left-num");
const angkaRightNum = document.getElementById("angka-right-num");
const angkaSlot = document.getElementById("angka-slot");
const angkaOptionsEl = document.getElementById("angka-options");

function loadAngkaQuestion() {
  prepareNewRound("Pilih angka agar timbangannya seimbang!");
  const lvl = state.levels.angka;

  let target, left, missing, key;
  do {
    if (lvl === 1) {
      target = Math.floor(Math.random() * 7) + 4;
      left = Math.floor(Math.random() * (target - 1)) + 1;
    } else if (lvl === 2) {
      target = Math.floor(Math.random() * 10) + 11;
      left = Math.floor(Math.random() * (target - 2)) + 2;
    } else {
      target = Math.floor(Math.random() * 25) + 21;
      left = Math.floor(Math.random() * (target - 5)) + 5;
    }
    missing = target - left;
    key = `${left}+${missing}`;
  } while (key === angkaLastKey);

  angkaLastKey = key;
  angkaCurrent = { left, missing, target };

  scaleBeam.className = "scale-beam tilt-left";
  angkaLeftNum.textContent = left;
  angkaRightNum.textContent = target;
  angkaSlot.textContent = "?";
  angkaSlot.className = "target-box";

  const minPool = Math.max(1, missing - 5);
  const maxPool = Math.max(target + 3, missing + 6);
  const pool = [];
  for (let n = minPool; n <= maxPool; n++) {
    if (n !== missing) pool.push(n);
  }

  const distractors = shuffleArray(pool).slice(0, 5);
  const shuffledChoices = shuffleArray([missing, ...distractors]);

  angkaOptionsEl.innerHTML = "";
  shuffledChoices.forEach(num => {
    const btn = document.createElement("button");
    btn.className = "num-btn";
    btn.textContent = num;
    btn.onclick = () => checkAngkaAnswer(num, btn);
    angkaOptionsEl.appendChild(btn);
  });
}

function checkAngkaAnswer(chosen, btnEl) {
  if (isLocked) return;

  if (chosen === angkaCurrent.missing) {
    isLocked = true;
    angkaSlot.textContent = chosen;
    angkaSlot.classList.add("solved");
    scaleBeam.className = "scale-beam balanced";

    const kalimat = `${angkaCurrent.left} ditambah ${chosen} sama dengan ${angkaCurrent.target}`;
    handleWin(kalimat, `${angkaCurrent.left} + ${chosen} = ${angkaCurrent.target}`, loadAngkaQuestion, 1900);
  } else {
    btnEl.classList.add("wrong");
    const didLevelDown = handleFail("Belum seimbang, coba angka lain", "Belum seimbang, coba lagi!", loadAngkaQuestion);
    if (!didLevelDown) {
      setTimeout(() => btnEl.classList.remove("wrong"), 500);
    }
  }
}

// =========================================================
// GAME 3: TEBAK BAYANGAN
// =========================================================
let bayanganDeck = [];
let bayanganLastNama = "";
let bayanganCurrent = null;

const bayanganPrompt = document.getElementById("bayangan-prompt");
const bayanganCard = document.getElementById("bayangan-card");
const bayanganEmoji = document.getElementById("bayangan-emoji");
const bayanganOptionsEl = document.getElementById("bayangan-options");

function getNextBayanganItem() {
  if (bayanganDeck.length === 0) {
    const allItems = [];
    DATA_BAYANGAN.forEach(group => {
      group.item.forEach(entry => {
        allItems.push({ ...entry, grup: group.grup });
      });
    });
    const shuffled = shuffleArray(allItems);
    if (shuffled.length > 1 && shuffled[0].nama === bayanganLastNama) {
      [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
    }
    bayanganDeck = shuffled;
  }
  const picked = bayanganDeck.shift();
  bayanganLastNama = picked.nama;
  return picked;
}

function loadBayanganQuestion() {
  prepareNewRound("Perhatikan bentuk bayangannya!");
  const lvl = state.levels.bayangan;
  bayanganCurrent = getNextBayanganItem();

  bayanganCard.classList.remove("revealed-card");
  bayanganEmoji.classList.remove("revealed");
  bayanganEmoji.textContent = bayanganCurrent.gambar;

  if (lvl === 3) {
    bayanganPrompt.textContent = "Bayangannya miring, siapa ini?";
    const angles = ["rotate(90deg)", "rotate(-90deg)", "rotate(180deg)"];
    bayanganEmoji.style.transform = angles[Math.floor(Math.random() * angles.length)];
  } else {
    bayanganPrompt.textContent = "Bayangan siapa ini?";
    bayanganEmoji.style.transform = "rotate(0deg)";
  }

  const sameGroup = DATA_BAYANGAN.find(g => g.grup === bayanganCurrent.grup).item
    .filter(i => i.nama !== bayanganCurrent.nama);
  const otherItems = [];
  DATA_BAYANGAN.forEach(g => {
    if (g.grup !== bayanganCurrent.grup) {
      otherItems.push(...g.item);
    }
  });

  const choiceCount = lvl === 1 ? 3 : 4;
  const distractorPool = [
    ...shuffleArray(sameGroup),
    ...shuffleArray(otherItems)
  ].slice(0, choiceCount - 1);

  const options = shuffleArray([bayanganCurrent, ...distractorPool]);

  bayanganOptionsEl.innerHTML = "";
  options.forEach(opt => {
    const btn = document.createElement("button");
    btn.className = "shadow-opt-btn";
    btn.textContent = opt.gambar;
    btn.onclick = () => checkBayanganAnswer(opt, btn);
    bayanganOptionsEl.appendChild(btn);
  });
}

function checkBayanganAnswer(chosenOpt, btnEl) {
  if (isLocked) return;

  if (chosenOpt.nama === bayanganCurrent.nama) {
    isLocked = true;
    btnEl.classList.add("correct");
    bayanganCard.classList.add("revealed-card");
    bayanganEmoji.classList.add("revealed");
    bayanganEmoji.style.transform = "rotate(0deg) scale(1.08)";

    handleWin(
      `Bayangan ${bayanganCurrent.nama}`,
      `Bayangan ${bayanganCurrent.nama}`,
      loadBayanganQuestion,
      1900
    );
  } else {
    btnEl.classList.add("wrong");
    const didLevelDown = handleFail("Bukan itu, lihat lagi bentuk bayangannya", "Bukan itu, perhatikan bentuknya!", loadBayanganQuestion);
    if (!didLevelDown) {
      setTimeout(() => btnEl.classList.remove("wrong"), 500);
    }
  }
}

bayanganCard.onclick = () => {
  if (!isLocked && bayanganCurrent) {
    playTone(460, "sine", 0.08);
    speakText("Bayangan apakah ini?");
  }
};

// --- INISIALISASI AWAL ---
updateMenuUI();
initWelcomeGreeting();
