// =====================================================================
// DATA GAME 5: KARTU AJAIB
// Lima jenis tantangan:
//   memori    : buka kartu, cari pasangan gambar yang sama      (pasang = jumlah pasangan)
//   bayangan  : tebak gambar dari bayangannya                    (pilihan = jumlah pilihan)
//   pasangan  : cari benda yang cocok / biasa dipakai bersama    (pilihan)
//   pola      : lanjutkan pola gambar                            (jenis = pola yang boleh muncul)
//   perasaan  : kenali perasaan dari wajah atau cerita           (cerita = true: pakai cerita)
// =====================================================================
const KARTU_LEVEL = {
  1:  { memori: { pasang: 2, w: 40 }, bayangan: { pilihan: 3, w: 30 }, perasaan: { pilihan: 2, w: 30 } },
  2:  { memori: { pasang: 3, w: 30 }, bayangan: { pilihan: 3, w: 25 }, pasangan: { pilihan: 3, w: 25 }, perasaan: { pilihan: 3, w: 20 } },
  3:  { memori: { pasang: 3, w: 25 }, pola: { jenis: ["AB"], w: 25 }, pasangan: { pilihan: 3, w: 25 }, bayangan: { pilihan: 4, w: 25 } },
  4:  { memori: { pasang: 4, w: 25 }, pola: { jenis: ["AB", "ABB"], w: 25 }, pasangan: { pilihan: 4, w: 25 }, perasaan: { pilihan: 3, cerita: true, w: 25 } },
  5:  { memori: { pasang: 4, w: 25 }, pola: { jenis: ["AB", "AAB", "ABB"], w: 25 }, bayangan: { pilihan: 4, w: 25 }, perasaan: { pilihan: 4, cerita: true, w: 25 } },
  6:  { memori: { pasang: 5, w: 25 }, pola: { jenis: ["ABC", "AAB"], w: 25 }, pasangan: { pilihan: 4, w: 25 }, bayangan: { pilihan: 5, w: 25 } },
  7:  { memori: { pasang: 6, w: 25 }, pola: { jenis: ["ABC", "ABB", "AABB"], w: 25 }, perasaan: { pilihan: 4, cerita: true, w: 25 }, pasangan: { pilihan: 4, w: 25 } },
  8:  { memori: { pasang: 6, w: 30 }, pola: { jenis: ["ABC", "AABB", "ABAC"], w: 30 }, bayangan: { pilihan: 6, w: 20 }, pasangan: { pilihan: 4, w: 20 } },
  9:  { memori: { pasang: 7, w: 30 }, pola: { jenis: ["ABC", "AABB", "ABAC", "ABCC"], w: 30 }, perasaan: { pilihan: 4, cerita: true, w: 20 }, bayangan: { pilihan: 6, w: 20 } },
  10: { memori: { pasang: 8, w: 30 }, pola: { jenis: ["AABB", "ABAC", "ABCC", "ABCD"], w: 30 }, pasangan: { pilihan: 4, w: 20 }, bayangan: { pilihan: 6, w: 20 } }
};

// Gambar untuk kartu memori, bayangan, dan pola  [emoji, nama]
const KARTU_GAMBAR = [
  ["🐶", "anjing"], ["🐱", "kucing"], ["🐰", "kelinci"], ["🦁", "singa"], ["🐘", "gajah"], ["🦒", "jerapah"],
  ["🐢", "kura-kura"], ["🐬", "lumba-lumba"], ["🦋", "kupu-kupu"], ["🐌", "siput"], ["🦀", "kepiting"], ["🐙", "gurita"],
  ["🦖", "dinosaurus"], ["🐧", "penguin"], ["🦆", "bebek"], ["🐓", "ayam jago"], ["🐴", "kuda"], ["🦔", "landak"],
  ["🍎", "apel"], ["🍌", "pisang"], ["🍓", "stroberi"], ["🍉", "semangka"], ["🍍", "nanas"], ["🥕", "wortel"],
  ["🚗", "mobil"], ["🚀", "roket"], ["✈️", "pesawat"], ["🚲", "sepeda"], ["⛵", "perahu"], ["🚂", "kereta"],
  ["⚽", "bola"], ["🎈", "balon"], ["🧸", "boneka"], ["🎸", "gitar"], ["☂️", "payung"], ["🔑", "kunci"],
  ["🌳", "pohon"], ["🌻", "bunga"], ["🍄", "jamur"], ["⭐", "bintang"], ["🌙", "bulan"], ["☀️", "matahari"],
  ["👟", "sepatu"], ["🎩", "topi"], ["✂️", "gunting"], ["🪁", "layang-layang"], ["🦉", "burung hantu"], ["🐳", "paus"]
];

// Benda yang cocok / biasa bersama:  [benda, pasangannya, kalimat penjelas]
const KARTU_PASANGAN = [
  ["🪥", "🦷", "Sikat gigi untuk membersihkan gigi."],
  ["🧦", "👟", "Kaus kaki dipakai bersama sepatu."],
  ["🐝", "🍯", "Lebah membuat madu."],
  ["🐄", "🥛", "Sapi memberi kita susu."],
  ["🐔", "🥚", "Ayam bertelur."],
  ["🌧️", "☂️", "Kalau hujan, pakai payung."],
  ["🔑", "🔒", "Kunci untuk membuka gembok."],
  ["✏️", "📓", "Pensil untuk menulis di buku."],
  ["🐒", "🍌", "Monyet suka makan pisang."],
  ["🐰", "🥕", "Kelinci suka makan wortel."],
  ["🐶", "🦴", "Anjing suka tulang."],
  ["🐱", "🐟", "Kucing suka makan ikan."],
  ["🧼", "👐", "Sabun untuk mencuci tangan."],
  ["🌱", "💧", "Tanaman butuh air."],
  ["🛏️", "😴", "Tempat tidur untuk tidur."],
  ["🎂", "🕯️", "Kue ulang tahun ada lilinnya."],
  ["🐟", "🌊", "Ikan hidup di air."],
  ["⚽", "🥅", "Bola ditendang ke gawang."],
  ["🎨", "🖌️", "Kuas untuk melukis."],
  ["🌙", "⭐", "Bulan dan bintang muncul di malam hari."],
  ["❄️", "🧤", "Kalau dingin, pakai sarung tangan."],
  ["🍽️", "🥄", "Makan pakai piring dan sendok."],
  ["🐔", "🐥", "Induk ayam dan anak ayam."],
  ["🐼", "🎋", "Panda suka makan bambu."],
  ["🚗", "⛽", "Mobil perlu bensin."],
  ["🧑‍🚒", "🚒", "Petugas pemadam naik mobil pemadam."],
  ["👩‍⚕️", "🩺", "Dokter memakai stetoskop."],
  ["🧑‍🍳", "🍳", "Koki memasak dengan wajan."],
  ["🐸", "🪷", "Katak duduk di daun teratai."],
  ["🐿️", "🌰", "Tupai suka kacang."]
];

// Perasaan: [emoji, nama, cerita-cerita singkat]
const KARTU_PERASAAN = [
  ["😀", "senang", ["Adik dapat hadiah ulang tahun.", "Kakak diajak main ke taman.", "Ayah pulang membawa es krim."]],
  ["😢", "sedih", ["Balon adik terbang dan hilang.", "Es krim kakak jatuh ke tanah.", "Mainan kesayangan rusak."]],
  ["😠", "marah", ["Menara balok adik ditendang teman.", "Mainan kakak direbut tanpa izin."]],
  ["😨", "takut", ["Ada suara petir yang keras sekali.", "Lampu kamar tiba-tiba mati."]],
  ["😴", "mengantuk", ["Sudah malam dan waktunya tidur.", "Adik menguap terus setelah bermain seharian."]],
  ["😲", "terkejut", ["Tiba-tiba ada kejutan ulang tahun!", "Ada kucing melompat dari balik pintu."]],
  ["🤒", "sakit", ["Badan adik panas dan harus ke dokter.", "Kakak demam dan harus istirahat."]]
];
