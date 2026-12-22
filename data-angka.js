// =====================================================================
// DATA HITUNG CERIA
// ANGKA_BENDA  : gambar yang dipakai di soal  [emoji, nama, jenis]
//                jenis: m = makanan, h = hewan, b = benda
// ANGKA_CERITA : kalimat soal cerita. {o} = nama orang, {a} {b} = angka, {n} = nama benda.
//                jenis = benda yang masuk akal untuk cerita itu.
// ANGKA_MATERI : tangga materi. Level TIDAK ditulis satu-satu: tiap materi punya jumlah pulau
//                dan rumus campur(t), t = 0 (awal materi) sampai 1 (akhir materi).
//                Menambah materi = menambah satu blok di sini.
//                Materi terakhir tidak punya jumlah pulau: berlanjut terus tanpa habis.
// =====================================================================
const ANGKA_BENDA = [
  ["🍎", "apel", "m"], ["🍌", "pisang", "m"], ["🍓", "stroberi", "m"], ["🍊", "jeruk", "m"], ["🍇", "anggur", "m"],
  ["🍐", "pir", "m"], ["🥭", "mangga", "m"], ["🍍", "nanas", "m"], ["🍒", "ceri", "m"], ["🍉", "semangka", "m"],
  ["🥕", "wortel", "m"], ["🍅", "tomat", "m"], ["🌽", "jagung", "m"], ["🥚", "telur", "m"], ["🍪", "kue", "m"],
  ["🍩", "donat", "m"], ["🍭", "permen", "m"], ["🧁", "kue mangkuk", "m"], ["🍞", "roti", "m"], ["🍦", "es krim", "m"],
  ["🐥", "anak ayam", "h"], ["🐟", "ikan", "h"], ["🐱", "kucing", "h"], ["🦋", "kupu-kupu", "h"], ["🐢", "kura-kura", "h"],
  ["🐝", "lebah", "h"], ["🐞", "kepik", "h"], ["🦆", "bebek", "h"], ["🐸", "katak", "h"], ["🐰", "kelinci", "h"],
  ["🐦", "burung", "h"], ["🐜", "semut", "h"], ["🐌", "siput", "h"], ["🦀", "kepiting", "h"], ["🐧", "penguin", "h"],
  ["⭐", "bintang", "b"], ["🚗", "mobil", "b"], ["⚽", "bola", "b"], ["🎈", "balon", "b"], ["🌸", "bunga", "b"],
  ["🧸", "boneka", "b"], ["🚀", "roket", "b"], ["📚", "buku", "b"], ["🖍️", "krayon", "b"], ["🎁", "kado", "b"],
  ["🔑", "kunci", "b"], ["🐚", "kerang", "b"], ["🍂", "daun", "b"], ["👒", "topi", "b"], ["☂️", "payung", "b"]
];

const ANGKA_ORANG = ["ayah", "mama", "kakek", "nenek", "kakak", "adik", "panda", "ibu guru", "paman", "bibi"];

const ANGKA_CERITA = {
  tambah: [
    ["mb", "{o} punya {a} {n}. Lalu diberi {b} lagi. Sekarang ada berapa?"],
    ["mb", "{o} membeli {a} {n}. Lalu membeli {b} lagi. Jadi berapa?"],
    ["mb", "Di meja ada {a} {n}. {o} menaruh {b} lagi. Jadi berapa?"],
    ["mb", "Di tas ada {a} {n}. Di keranjang ada {b} {n}. Semuanya berapa?"],
    ["mb", "{o} membawa {a} {n}. Panda kecil membawa {b} {n}. Semuanya berapa?"],
    ["m", "{o} menyiapkan {a} {n} pagi ini. Siang menyiapkan {b} lagi. Semuanya berapa?"],
    ["h", "Ada {a} {n} bermain. Datang {b} lagi. Sekarang ada berapa?"],
    ["h", "{o} melihat {a} {n}. Lalu melihat {b} lagi. Semuanya berapa?"],
    ["h", "{a} {n} sedang tidur. {b} {n} sedang makan. Semuanya berapa?"],
    ["b", "{o} menyimpan {a} {n}. Hari ini menemukan {b} lagi. Jadi berapa?"]
  ],
  kurang: [
    ["mb", "{o} punya {a} {n}. Diberikan {b} kepada teman. Tinggal berapa?"],
    ["mb", "Di meja ada {a} {n}. {o} mengambil {b}. Tinggal berapa?"],
    ["mb", "{o} membawa {a} {n}. Di jalan jatuh {b}. Tinggal berapa?"],
    ["m", "Ada {a} {n}. {o} memakan {b}. Sisanya berapa?"],
    ["m", "{o} menjual {a} {n}. Sudah laku {b}. Sisanya berapa?"],
    ["h", "Ada {a} {n} bermain. {b} pulang. Tinggal berapa?"],
    ["h", "Ada {a} {n} berkumpul. {b} pergi mencari makan. Tinggal berapa?"],
    ["b", "{o} menyimpan {a} {n}. Hilang {b}. Tinggal berapa?"]
  ],
  kali: [
    ["mb", "Ada {a} kotak. Tiap kotak berisi {b} {n}. Semuanya berapa?"],
    ["mb", "{o} punya {a} kantong. Tiap kantong berisi {b} {n}. Semuanya berapa?"],
    ["m", "Ada {a} piring. Tiap piring berisi {b} {n}. Semuanya berapa?"],
    ["h", "Ada {a} kelompok. Tiap kelompok ada {b} {n}. Semuanya berapa?"],
    ["b", "Ada {a} rak. Tiap rak berisi {b} {n}. Semuanya berapa?"]
  ],
  bagi: [
    ["mb", "Ada {a} {n}, dibagi rata untuk {b} anak. Tiap anak dapat berapa?"],
    ["m", "{o} membagi {a} {n} ke {b} piring sama banyak. Tiap piring berisi berapa?"],
    ["mb", "{o} memasukkan {a} {n} ke {b} kotak sama banyak. Tiap kotak berisi berapa?"],
    ["h", "Ada {a} {n}, dibagi jadi {b} kelompok sama banyak. Tiap kelompok ada berapa?"]
  ]
};

// Jenis soal dan isinya (n = [min, maks] angka, w = bobot):
//   hitung, tunjuk, cocok, banyak{sedikit}, besar, urut{loncat, sebelum}
//   tambah{hasil}  kurang{a}  hilang{hasil}      cerita = peluang memakai soal cerita (0 sampai 1)
//   satuan / puluhan / simpan : tambah-kurang dua angka (tanpa menyimpan, bulat, dengan menyimpan)
//   blok   : baca gambar puluhan dan satuan        nilai : nilai angka di bilangan
//   setengah: pecah, bagianDari    pecahan: pecBesar, senilai, pecHitung    desimal, desBesar, desHitung, persenUbah, persenDari
//   Gambar bantuan memudar di paruh akhir tiap materi (lihat PUDAR di game-angka.js), tetap bisa dibuka lewat tombol.
//   kali{tabel}  bagi{tabel}  ratus{langkah, maks}  duaLangkah{maks, kali}
const _L = (a, b, t) => Math.round(a + (b - a) * t);
const ANGKA_MATERI = [
  { id: "kenal", nama: "Kenal Angka", icon: "🔢", pulau: 2, campur: t => ({
      hitung: { n: [_L(1, 3, t), _L(4, 10, t)], w: 40 },
      tunjuk: { n: [t > 0.8 ? 1 : 0, _L(5, 10, t)], w: 25 },
      banyak: { n: [1, _L(5, 10, t)], sedikit: t > 0.4, w: 20 },
      cocok: { n: [_L(1, 3, t), _L(4, 9, t)], w: t > 0.2 ? 20 : 0 },
      urut: { n: [2, _L(5, 9, t)], sebelum: t > 0.8, w: t > 0.5 ? 20 : 0 } }) },
  { id: "tk10", nama: "Tambah Kurang 10", icon: "➕", pulau: 2, campur: t => ({
      tambah: { hasil: [_L(2, 6, t), _L(5, 10, t)], cerita: 0.5, w: 50 },
      kurang: { a: [_L(2, 6, t), _L(5, 10, t)], cerita: 0.5, w: t > 0.2 ? 45 : 0 },
      hilang: { hasil: [3, _L(5, 10, t)], w: t > 0.7 ? 15 : 0 },
      besar: { n: [1, 10], w: 10 } }) },
  { id: "tk20", nama: "Tambah Kurang 20", icon: "🧺", pulau: 2, campur: t => ({
      tambah: { hasil: [_L(8, 12, t), _L(12, 20, t)], cerita: 0.5, w: 45 },
      kurang: { a: [_L(8, 12, t), _L(12, 20, t)], cerita: 0.5, w: 45 },
      hilang: { hasil: [8, _L(12, 20, t)], w: t > 0.4 ? 15 : 0 },
      urut: { n: [10, _L(14, 19, t)], sebelum: true, w: 12 },
      tunjuk: { n: [10, 20], w: t < 0.4 ? 15 : 0 } }) },
  { id: "puluhan", nama: "Puluhan", icon: "🔟", pulau: 2, campur: t => ({
      blok: { n: [10, _L(30, 99, t)], w: 40 },
      tunjuk: { n: [10, _L(40, 99, t)], w: 20 },
      besar: { n: [10, _L(40, 99, t)], w: 25 },
      urut: { n: [20, _L(40, 98, t)], sebelum: true, loncat: t > 0.4 ? [1, 10, 5, 2] : [1, 10], w: 25 },
      nilai: { n: [11, 99], w: t > 0.5 ? 20 : 0 } }) },
  { id: "tk100", nama: "Tambah Kurang 100", icon: "💯", pulau: 3, campur: t => ({
      bulat: { w: t < 0.35 ? 45 : 8 },
      satuan: { w: t < 0.35 ? 45 : t < 0.7 ? 60 : 20, dua: t > 0.25 },
      simpan: { maks: _L(40, 100, t), w: t > 0.6 ? 60 : 0 },
      besar: { n: [20, 99], w: 8 } }) },
  { id: "setengah", nama: "Setengah dan Seperempat", icon: "🍕", pulau: 1, campur: t => ({
      pecah: { penyebut: t < 0.4 ? [2, 4] : [2, 3, 4], w: 45 },
      bagianDari: { per: t < 0.4 ? [2] : [2, 4], maks: _L(5, 8, t), w: 55 } }) },
  { id: "kali", nama: "Perkalian", icon: "✖️", pulau: 3, campur: t => ({
      kali: { tabel: t < 0.35 ? [1, 2, 5, 10] : t < 0.7 ? [2, 3, 4, 5] : [3, 4, 6, 7, 8, 9], maks: t < 0.2 ? 5 : 10, cerita: 0.4, w: 70 },
      urut: { n: [10, 40], loncat: t < 0.35 ? [2, 5, 10] : t < 0.7 ? [2, 3, 4, 5] : [3, 4, 6, 7, 8, 9], w: 25 } }) },
  { id: "bagi", nama: "Pembagian", icon: "➗", pulau: 3, campur: t => ({
      bagi: { tabel: t < 0.35 ? [2, 5, 10] : t < 0.7 ? [2, 3, 4, 5] : [3, 4, 6, 7, 8, 9], maks: t < 0.2 ? 5 : 10, cerita: 0.4, w: 75 },
      kali: { tabel: [2, 3, 4, 5, 6], maks: 10, cerita: 0.3, w: 20 } }) },
  { id: "ratusan", nama: "Ratusan dan Ribuan", icon: "🏦", pulau: 4, campur: t => ({
      nilai: { n: t < 0.6 ? [101, 999] : [1001, 9999], w: 25 },
      besar: { n: t < 0.6 ? [100, 999] : [1000, 9999], w: 15 },
      urut: { n: t < 0.6 ? [200, 700] : [2000, 7000], loncat: t < 0.3 ? [100, 10] : t < 0.6 ? [100, 50, 25] : [1000, 500, 100], w: 15 },
      ratus: { langkah: t < 0.25 ? 100 : t < 0.5 ? 10 : t < 0.75 ? 1 : 100, maks: t < 0.6 ? 1000 : 10000, w: 45 } }) },
  { id: "pecahan", nama: "Pecahan", icon: "🍰", pulau: 4, campur: t => ({
      pecah: { penyebut: [3, 4, 5, 6, 8, 10], w: t < 0.4 ? 40 : 8 },
      pecBesar: { cara: t < 0.4 ? ["sama", "satu"] : ["sama", "satu", "bebas"], w: 25 },
      senilai: { maks: _L(3, 9, t), w: t > 0.2 ? 30 : 0 },
      pecHitung: { beda: t > 0.7, w: t > 0.4 ? 45 : 0 } }) },
  { id: "desimal", nama: "Desimal", icon: "🎯", pulau: 2, campur: t => ({
      desimal: { per: t < 0.4 ? [10] : [10, 100], w: t < 0.5 ? 45 : 20 },
      desBesar: { per: t < 0.3 ? 10 : 1, w: 25 },
      desHitung: { per: t < 0.6 ? 10 : 1, w: t > 0.2 ? 45 : 0 } }) },
  { id: "persen", nama: "Persen", icon: "🏷️", pulau: 2, campur: t => ({
      persenUbah: { w: t < 0.5 ? 50 : 20 },
      persenDari: { p: t < 0.4 ? [50, 10, 25] : [5, 10, 20, 25, 30, 40, 50, 60, 75, 80], maks: _L(100, 400, t), w: 55 } }) },
  // Materi terakhir: campuran semua yang sudah dipelajari, terus berlanjut dan pelan-pelan makin sulit
  { id: "campur", nama: "Campuran", icon: "🧠", campur: t => ({
      duaLangkah: { maks: _L(20, 100, t), kali: t > 0.2, w: 40 },
      kali: { tabel: [3, 4, 6, 7, 8, 9, 11, 12], maks: _L(10, 20, t), cerita: 0.4, w: 20 },
      bagi: { tabel: [3, 4, 6, 7, 8, 9, 11, 12], maks: _L(10, 20, t), cerita: 0.4, w: 20 },
      simpan: { maks: 100, w: 10 },
      ratus: { langkah: t < 0.3 ? 10 : t < 0.6 ? 1 : 100, maks: t < 0.3 ? 1000 : t < 0.6 ? 10000 : 100000, w: 20 },
      pecHitung: { beda: true, w: 12 }, desHitung: { per: 1, w: 12 }, persenDari: { p: [5, 10, 15, 20, 25, 30, 40, 60, 75, 80], maks: 600, w: 12 } }) }
];
