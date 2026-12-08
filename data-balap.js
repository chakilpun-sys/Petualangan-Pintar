// =====================================================================
// DATA BALAPAN PANDA
// Pengaturan balapan, kendaraan, lawan, warna, dan huruf untuk soal gerbang.
// Soal gerbang diambil dari data game lain (ANGKA_ICONS, KATEGORI_ITEMS), jadi
// menambah benda di data-kategori.js otomatis menambah variasi soal balapan.
// =====================================================================
const BALAP_CONFIG = {
  trackLength: 420,        // panjang lintasan (satuan dunia 3D)
  baseTime: 55,            // detik untuk finis tanpa turbo
  gates: 7,                // jumlah gerbang soal per balapan
  gateStart: 0.15,         // posisi gerbang pertama (0..1)
  gateEnd: 0.88,           // posisi gerbang terakhir
  activateDistance: 46,    // soal muncul saat jarak ke gerbang segini
  boostAmount: 0.55,       // tambahan kecepatan saat jawaban benar
  boostDuration: 2.5,      // detik turbo
  slowFactor: 0.6,         // pengali kecepatan saat salah
  slowDuration: 1.2,       // detik melambat
  rubberBand: 0.85,        // seberapa kuat lawan menyesuaikan diri dengan posisi anak
  oppMinFactor: 0.62,
  oppMaxFactor: 1.4,
  starsByPlace: { 1: 3, 2: 2, 3: 1 },
  perfectBonus: 1          // bintang tambahan jika semua gerbang benar
};

// Kendaraan. theme = lintasan yang dipakai. minStars = bintang total yang dibutuhkan agar terbuka.
const BALAP_VEHICLES = [
  { id: "mobil", icon: "🚗", nama: "Mobil", theme: "kota", minStars: 0 },
  { id: "roket", icon: "🚀", nama: "Roket", theme: "angkasa", minStars: 0 }
];

// Pembalap: pemain (panda) dan dua lawan. color dipakai untuk badan kendaraan.
const BALAP_RACERS = [
  { id: "panda", icon: "🐼", nama: "Panda", color: 0xef4444, rocket: 0xef4444 },
  { id: "harimau", icon: "🐯", nama: "Harimau", color: 0xf59e0b, rocket: 0xf59e0b },
  { id: "kelinci", icon: "🐰", nama: "Kelinci", color: 0x3b82f6, rocket: 0x22c55e }
];

const BALAP_COLORS = [
  { nama: "merah", hex: "#ef4444" },
  { nama: "biru", hex: "#3b82f6" },
  { nama: "kuning", hex: "#facc15" },
  { nama: "hijau", hex: "#22c55e" },
  { nama: "oranye", hex: "#f97316" },
  { nama: "ungu", hex: "#8b5cf6" }
];

// Cara pemandu menyebut huruf (supaya tidak keinggrisan)
const BALAP_LETTER_SAY = {
  A: "aa", B: "bé", C: "cé", D: "dé", E: "é", F: "éf", G: "gé", H: "ha", I: "ii", J: "jé",
  K: "ka", L: "él", M: "ém", N: "én", O: "oo", P: "pé", Q: "ki", R: "ér", S: "és", T: "té",
  U: "uu", V: "fé", W: "wé", X: "éks", Y: "yé", Z: "zét"
};

// Huruf yang dipakai per tingkat kesulitan
const BALAP_LETTERS = {
  1: "AIUEOBKMS".split(""),
  2: "ABCDEGHIJKLMNOPRSTUW".split(""),
  3: "ABCDEFGHIJKLMNOPRSTUWYZ".split(""),
  4: "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")
};

// Bobot jenis soal per tingkat kesulitan (1-4)
const BALAP_QUESTION_WEIGHTS = {
  1: { angka: 30, warna: 25, gambar: 30, huruf: 10, jumlah: 5 },
  2: { angka: 22, warna: 15, gambar: 20, huruf: 18, jumlah: 15, kategori: 10 },
  3: { angka: 20, warna: 10, gambar: 15, huruf: 18, jumlah: 17, kategori: 20 },
  4: { angka: 18, warna: 8, gambar: 12, huruf: 17, jumlah: 20, kategori: 25 }
};

// Angka terbesar yang dipakai soal angka dan jumlah per tingkat
const BALAP_MAX_NUMBER = { 1: 5, 2: 9, 3: 12, 4: 20 };
const BALAP_MAX_COUNT = { 1: 3, 2: 5, 3: 7, 4: 9 };

// Kelompok untuk soal "Ambil yang ..." (tag di KATEGORI_ITEMS)
const BALAP_CATEGORIES = [
  { tag: "hewan", sebut: "hewan" },
  { tag: "buah", sebut: "buah" },
  { tag: "kendaraan", sebut: "kendaraan" },
  { tag: "makanan", sebut: "makanan" },
  { tag: "pakaian", sebut: "pakaian" },
  { tag: "sayur", sebut: "sayur" },
  { tag: "mainan", sebut: "mainan" },
  { tag: "sekolah", sebut: "alat sekolah" }
];
