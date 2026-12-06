// =====================================================================
// DATA HITUNG CERIA
// ANGKA_ICONS  : benda yang dipakai di gambar soal (icon + nama untuk dibacakan)
// ANGKA_LEVELS : jenis soal per level. "w" = bobot kemunculan (makin besar makin sering).
//   tambah : a + b            (a dan b rentang [min, maks])
//   kurang : a - b            (sisaMin = sisa minimal setelah dikurangi)
//   hitung : hitung n benda   (n rentang [min, maks])
//   urutan : angka hilang dalam deret (len = panjang deret, steps = loncatan,
//            down = boleh menurun, start = angka awal [min, maks])
// =====================================================================
const ANGKA_ICONS = [
  { icon: "🍎", nama: "apel" },
  { icon: "🍌", nama: "pisang" },
  { icon: "🍓", nama: "stroberi" },
  { icon: "🍊", nama: "jeruk" },
  { icon: "🍇", nama: "anggur" },
  { icon: "🍉", nama: "semangka" },
  { icon: "⭐", nama: "bintang" },
  { icon: "🚗", nama: "mobil" },
  { icon: "🚌", nama: "bus" },
  { icon: "⚽", nama: "bola" },
  { icon: "🎈", nama: "balon" },
  { icon: "🐥", nama: "anak ayam" },
  { icon: "🐟", nama: "ikan" },
  { icon: "🐱", nama: "kucing" },
  { icon: "🐶", nama: "anjing" },
  { icon: "🦋", nama: "kupu-kupu" },
  { icon: "🐢", nama: "kura-kura" },
  { icon: "🍪", nama: "kue" },
  { icon: "🍩", nama: "donat" },
  { icon: "🌸", nama: "bunga" },
  { icon: "🧸", nama: "boneka" },
  { icon: "🚀", nama: "roket" },
  { icon: "🥕", nama: "wortel" },
  { icon: "🐝", nama: "lebah" }
];

const ANGKA_LEVELS = {
  1: {
    tambah: { a: [1, 4], b: [1, 3], w: 60 },
    hitung: { n: [1, 6], w: 40 }
  },
  2: {
    tambah: { a: [2, 6], b: [1, 4], w: 30 },
    kurang: { a: [4, 7], sisaMin: 1, w: 30 },
    hitung: { n: [4, 9], w: 15 },
    urutan: { len: 4, steps: [1], down: false, start: [1, 6], w: 25 }
  },
  3: {
    tambah: { a: [4, 10], b: [2, 7], w: 30 },
    kurang: { a: [6, 10], sisaMin: 2, w: 30 },
    hitung: { n: [6, 10], w: 15 },
    urutan: { len: 4, steps: [1, 2], down: true, start: [1, 8], w: 25 }
  },
  4: {
    tambah: { a: [6, 10], b: [4, 8], w: 35 },
    kurang: { a: [10, 15], sisaMin: 3, w: 30 },
    hitung: { n: [8, 12], w: 15 },
    urutan: { len: 5, steps: [2, 5, 10], down: true, start: [2, 10], w: 20 }
  }
};
