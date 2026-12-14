// =====================================================================
// DATA HITUNG CERIA
// ANGKA_BENDA  : gambar yang dipakai di soal  [emoji, nama]
// ANGKA_LEVEL  : jenis soal per level (1-10). "w" = bobot (makin besar makin sering muncul).
//   hitung : hitung benda, pilih angkanya         n = [min, maks]
//   tunjuk : dengar angka, ketuk angkanya          n = [min, maks]
//   banyak : mana kelompok yang lebih banyak/sedikit   n = [min, maks], sedikit = boleh tanya "lebih sedikit"
//   cocok  : lihat angka, pilih kelompok yang jumlahnya sama   n = [min, maks]
//   tambah : a + b     a, b = [min, maks]
//   kurang : a - b     a = [min, maks], sisa minimal = sisa
//   urut   : angka sesudah / sebelum / yang hilang     n = [min, maks], sebelum = boleh tanya "sebelum"
//   besar  : mana angka yang lebih besar / kecil       n = [min, maks]
// =====================================================================
const ANGKA_BENDA = [
  ["🍎", "apel"], ["🍌", "pisang"], ["🍓", "stroberi"], ["🍊", "jeruk"], ["🍇", "anggur"],
  ["⭐", "bintang"], ["🚗", "mobil"], ["⚽", "bola"], ["🎈", "balon"], ["🐥", "anak ayam"],
  ["🐟", "ikan"], ["🐱", "kucing"], ["🦋", "kupu-kupu"], ["🐢", "kura-kura"], ["🍪", "kue"],
  ["🍩", "donat"], ["🌸", "bunga"], ["🧸", "boneka"], ["🚀", "roket"], ["🥕", "wortel"],
  ["🐝", "lebah"], ["🐞", "kepik"], ["🦆", "bebek"], ["🐸", "katak"], ["🍉", "semangka"],
  ["🧁", "kue mangkuk"], ["🌟", "bintang"], ["🐠", "ikan"], ["🍭", "permen"], ["🐣", "anak ayam"]
];

const ANGKA_LEVEL = {
  1:  { hitung: { n: [1, 5], w: 45 }, tunjuk: { n: [1, 5], w: 30 }, banyak: { n: [1, 5], w: 25 } },
  2:  { hitung: { n: [1, 6], w: 30 }, tunjuk: { n: [1, 9], w: 25 }, banyak: { n: [1, 6], w: 20 },
        tambah: { a: [1, 3], b: [1, 2], w: 25 } },
  3:  { hitung: { n: [3, 8], w: 20 }, tunjuk: { n: [1, 10], w: 15 }, cocok: { n: [1, 6], w: 20 },
        tambah: { a: [1, 4], b: [1, 3], w: 30 }, banyak: { n: [2, 8], sedikit: true, w: 15 } },
  4:  { hitung: { n: [4, 10], w: 15 }, cocok: { n: [2, 8], w: 15 }, tambah: { a: [1, 5], b: [1, 4], w: 25 },
        kurang: { a: [3, 6], sisa: 1, w: 25 }, urut: { n: [1, 9], w: 20 } },
  5:  { hitung: { n: [5, 12], w: 10 }, tambah: { a: [2, 6], b: [1, 4], w: 30 }, kurang: { a: [4, 8], sisa: 1, w: 30 },
        urut: { n: [1, 10], w: 15 }, cocok: { n: [3, 9], w: 15 } },
  6:  { tambah: { a: [2, 7], b: [2, 5], w: 30 }, kurang: { a: [5, 10], sisa: 1, w: 30 },
        urut: { n: [1, 12], sebelum: true, w: 15 }, besar: { n: [1, 10], w: 15 }, hitung: { n: [6, 15], w: 10 } },
  7:  { tambah: { a: [3, 8], b: [2, 6], w: 30 }, kurang: { a: [6, 12], sisa: 2, w: 30 },
        urut: { n: [3, 15], sebelum: true, w: 15 }, besar: { n: [1, 15], w: 15 }, tunjuk: { n: [10, 20], w: 10 } },
  8:  { tambah: { a: [4, 10], b: [3, 7], w: 30 }, kurang: { a: [8, 15], sisa: 2, w: 30 },
        urut: { n: [5, 19], sebelum: true, w: 15 }, hitung: { n: [10, 20], w: 10 }, besar: { n: [5, 20], w: 15 } },
  9:  { tambah: { a: [5, 11], b: [3, 8], w: 35 }, kurang: { a: [9, 18], sisa: 2, w: 35 },
        urut: { n: [8, 19], sebelum: true, w: 15 }, besar: { n: [8, 20], w: 15 } },
  10: { tambah: { a: [6, 12], b: [4, 8], w: 35 }, kurang: { a: [10, 20], sisa: 3, w: 35 },
        urut: { n: [10, 19], sebelum: true, w: 15 }, besar: { n: [10, 20], w: 15 } }
};
