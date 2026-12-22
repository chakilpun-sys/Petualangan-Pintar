// =====================================================================
// DATA TANGKAP BENDA
// KATEGORI_ITEMS    : benda di papan permainan  [emoji, nama, "tag tag tag"]
// KATEGORI_CIRI     : ciri yang bisa jadi misi. Misinya dirakit otomatis di game-tangkap.js (satu ciri, dua ciri, "bukan").
//   ragu = benda atau tag yang meragukan untuk ciri itu: tidak pernah dimunculkan, supaya anak tidak disalahkan.
//   Warna: hanya benda yang warnanya jelas (punya tepat satu tag warna) yang dipakai.
// Cara menambah benda: tambah satu baris di KATEGORI_ITEMS dengan tag yang sesuai.
// =====================================================================
const KATEGORI_ITEMS = [
  // ---- HEWAN ----
  ["🐱", "Kucing", "hewan kaki4 peliharaan"],
  ["🐶", "Anjing", "hewan kaki4 peliharaan"],
  ["🐇", "Kelinci", "hewan kaki4 peliharaan herbivora putih"],
  ["🐹", "Hamster", "hewan kaki4 peliharaan"],
  ["🐄", "Sapi", "hewan kaki4 ternak herbivora"],
  ["🐴", "Kuda", "hewan kaki4 ternak herbivora cokelat"],
  ["🐐", "Kambing", "hewan kaki4 ternak herbivora"],
  ["🐑", "Domba", "hewan kaki4 ternak herbivora putih"],
  ["🐷", "Babi", "hewan kaki4 ternak merahmuda"],
  ["🐘", "Gajah", "hewan kaki4 herbivora abu"],
  ["🦁", "Singa", "hewan kaki4 buas"],
  ["🐯", "Harimau", "hewan kaki4 buas oranye"],
  ["🐻", "Beruang", "hewan kaki4 buas cokelat"],
  ["🦊", "Rubah", "hewan kaki4 buas oranye"],
  ["🦒", "Jerapah", "hewan kaki4 herbivora"],
  ["🦓", "Zebra", "hewan kaki4 herbivora"],
  ["🦏", "Badak", "hewan kaki4 herbivora abu"],
  ["🦌", "Rusa", "hewan kaki4 herbivora"],
  ["🐼", "Panda", "hewan kaki4 herbivora"],
  ["🐭", "Tikus", "hewan kaki4 abu"],
  ["🐒", "Monyet", "hewan cokelat"],
  ["🐨", "Koala", "hewan herbivora"],
  ["🐔", "Ayam", "hewan burung bertelur ternak"],
  ["🐥", "Anak ayam", "hewan burung bertelur kuning"],
  ["🦆", "Bebek", "hewan burung bertelur ternak"],
  ["🐦", "Burung", "hewan burung terbang bertelur"],
  ["🦅", "Elang", "hewan burung terbang bertelur buas"],
  ["🦉", "Burung hantu", "hewan burung terbang bertelur"],
  ["🕊️", "Merpati", "hewan burung terbang bertelur putih"],
  ["🐧", "Penguin", "hewan burung bertelur"],
  ["🦋", "Kupu-kupu", "hewan serangga terbang bertelur biru"],
  ["🐝", "Lebah", "hewan serangga terbang bertelur"],
  ["🐞", "Kepik", "hewan serangga terbang bertelur merah"],
  ["🐜", "Semut", "hewan serangga bertelur hitam"],
  ["🦗", "Belalang", "hewan serangga bertelur"],
  ["🕷️", "Laba-laba", "hewan bertelur"],
  ["🦇", "Kelelawar", "hewan terbang"],
  ["🐟", "Ikan", "hewan air bertelur biru"],
  ["🐬", "Lumba-lumba", "hewan air"],
  ["🐳", "Paus", "hewan air biru"],
  ["🦈", "Hiu", "hewan air bertelur buas"],
  ["🐙", "Gurita", "hewan air"],
  ["🦑", "Cumi-cumi", "hewan air"],
  ["🦀", "Kepiting", "hewan air bertelur merah"],
  ["🦐", "Udang", "hewan air bertelur"],
  ["🐢", "Kura-kura", "hewan air bertelur hijau"],
  ["🐸", "Katak", "hewan air bertelur hijau"],
  ["🐊", "Buaya", "hewan air bertelur buas hijau"],
  ["🐍", "Ular", "hewan bertelur hijau"],
  ["🦎", "Cicak", "hewan bertelur hijau"],
  ["🐌", "Siput", "hewan"],
  ["🦖", "T-Rex", "hewan bertelur buas hijau"],
  ["🦕", "Bronto", "hewan bertelur herbivora"],

  // ---- BUAH ----
  ["🍎", "Apel", "buah merah"],
  ["🍌", "Pisang", "buah kuning"],
  ["🍊", "Jeruk", "buah oranye"],
  ["🍇", "Anggur", "buah ungu"],
  ["🍉", "Semangka", "buah"],
  ["🍓", "Stroberi", "buah merah"],
  ["🍍", "Nanas", "buah kuning"],
  ["🍈", "Melon", "buah hijau"],
  ["🍐", "Pir", "buah hijau"],
  ["🍒", "Ceri", "buah merah"],
  ["🍋", "Lemon", "buah kuning"],
  ["🥥", "Kelapa", "buah cokelat"],
  ["🥭", "Mangga", "buah"],
  ["🥝", "Kiwi", "buah"],
  ["🍑", "Persik", "buah"],

  // ---- SAYUR ----
  ["🥕", "Wortel", "sayur oranye"],
  ["🌽", "Jagung", "sayur kuning"],
  ["🥦", "Brokoli", "sayur hijau"],
  ["🍅", "Tomat", "sayur merah"],
  ["🍆", "Terong", "sayur ungu"],
  ["🥔", "Kentang", "sayur cokelat"],
  ["🥒", "Timun", "sayur hijau"],
  ["🌶️", "Cabai", "sayur merah"],
  ["🍄", "Jamur", "sayur"],
  ["🥬", "Sawi", "sayur hijau"],
  ["🎃", "Labu", "sayur oranye"],

  // ---- MAKANAN & MINUMAN ----
  ["🍞", "Roti", "makanan"],
  ["🍚", "Nasi", "makanan putih"],
  ["🥚", "Telur", "makanan putih"],
  ["🧀", "Keju", "makanan kuning"],
  ["🍕", "Pizza", "makanan"],
  ["🍔", "Burger", "makanan"],
  ["🍦", "Es krim", "makanan"],
  ["🍰", "Kue", "makanan"],
  ["🍪", "Biskuit", "makanan cokelat"],
  ["🍩", "Donat", "makanan"],
  ["🍬", "Permen", "makanan"],
  ["🍫", "Cokelat", "makanan cokelat"],
  ["🍜", "Mi", "makanan"],
  ["🍿", "Popcorn", "makanan"],
  ["🍢", "Sate", "makanan"],
  ["🥛", "Susu", "minuman putih"],
  ["🍵", "Teh", "minuman"],
  ["☕", "Kopi", "minuman"],
  ["💧", "Air putih", "minuman biru"],

  // ---- KENDARAAN ----
  ["🚗", "Mobil", "kendaraan darat merah"],
  ["🚌", "Bus", "kendaraan darat"],
  ["🚂", "Kereta", "kendaraan darat"],
  ["🚲", "Sepeda", "kendaraan darat"],
  ["🏍️", "Motor", "kendaraan darat"],
  ["🚚", "Truk", "kendaraan darat"],
  ["🚑", "Ambulans", "kendaraan darat penolong"],
  ["🚒", "Mobil pemadam", "kendaraan darat penolong merah"],
  ["🚓", "Mobil polisi", "kendaraan darat penolong"],
  ["🚕", "Taksi", "kendaraan darat kuning"],
  ["🚜", "Traktor", "kendaraan darat"],
  ["✈️", "Pesawat", "kendaraan terbang"],
  ["🚁", "Helikopter", "kendaraan terbang"],
  ["🚀", "Roket", "kendaraan terbang"],
  ["🚢", "Kapal", "kendaraan air"],
  ["⛵", "Perahu", "kendaraan air"],
  ["🚤", "Speedboat", "kendaraan air"],

  // ---- PEKERJAAN ----
  ["👩‍⚕️", "Dokter", "profesi penolong"],
  ["👮", "Polisi", "profesi penolong"],
  ["👨‍🚒", "Petugas pemadam", "profesi penolong"],
  ["👨‍🍳", "Koki", "profesi"],
  ["👨‍🌾", "Petani", "profesi"],
  ["👩‍🏫", "Guru", "profesi sekolah"],
  ["👨‍✈️", "Pilot", "profesi"],
  ["👨‍🚀", "Astronot", "profesi"],

  // ---- PAKAIAN ----
  ["👕", "Baju", "pakaian biru"],
  ["👖", "Celana", "pakaian biru"],
  ["🧢", "Topi", "pakaian biru"],
  ["👟", "Sepatu", "pakaian"],
  ["🧦", "Kaos kaki", "pakaian"],
  ["🧥", "Jaket", "pakaian"],
  ["👗", "Gaun", "pakaian"],
  ["🧤", "Sarung tangan", "pakaian"],
  ["🧣", "Syal", "pakaian"],
  ["👡", "Sandal", "pakaian"],
  ["👓", "Kacamata", "pakaian"],

  // ---- SEKOLAH ----
  ["📚", "Buku", "sekolah"],
  ["✏️", "Pensil", "sekolah"],
  ["📏", "Penggaris", "sekolah"],
  ["✂️", "Gunting", "sekolah"],
  ["🎒", "Tas", "sekolah"],
  ["🖍️", "Krayon", "sekolah"],
  ["📓", "Buku tulis", "sekolah"],
  ["🖊️", "Pulpen", "sekolah"],

  // ---- RUMAH ----
  ["🛏️", "Tempat tidur", "rumah"],
  ["🪑", "Kursi", "rumah"],
  ["🚪", "Pintu", "rumah cokelat"],
  ["💡", "Lampu", "rumah"],
  ["📺", "Televisi", "rumah"],
  ["⏰", "Jam", "rumah"],
  ["🔑", "Kunci", "rumah"],
  ["🪥", "Sikat gigi", "rumah"],
  ["🧼", "Sabun", "rumah"],
  ["📞", "Telepon", "rumah"],

  // ---- MAINAN & MUSIK ----
  ["⚽", "Bola", "mainan"],
  ["🧸", "Boneka", "mainan cokelat"],
  ["🎈", "Balon", "mainan"],
  ["🪁", "Layang-layang", "mainan"],
  ["🧩", "Puzzle", "mainan"],
  ["🎲", "Dadu", "mainan"],
  ["🤖", "Robot", "mainan"],
  ["🎸", "Gitar", "musik"],
  ["🎹", "Piano", "musik"],
  ["🎻", "Biola", "musik"],
  ["🎺", "Terompet", "musik"],
  ["🥁", "Drum", "musik"],
  ["🎷", "Saksofon", "musik"],

  // ---- LANGIT & ALAM ----
  ["☀️", "Matahari", "langit kuning"],
  ["🌙", "Bulan", "langit kuning"],
  ["⭐", "Bintang", "langit kuning"],
  ["☁️", "Awan", "langit putih"],
  ["🌈", "Pelangi", "langit"],
  ["⚡", "Petir", "langit kuning"],
  ["🌳", "Pohon", "tumbuhan hijau"],
  ["🌸", "Bunga", "tumbuhan merahmuda"],
  ["🍃", "Daun", "tumbuhan hijau"],
  ["🌵", "Kaktus", "tumbuhan hijau"],
  ["⛰️", "Gunung", "alam"],
  ["🌊", "Ombak", "alam biru"],
  ["🔥", "Api", "alam"],
  ["❄️", "Salju", "alam putih"],
  ["⛄", "Manusia salju", "alam putih"],

  // ---- BENTUK ----
  ["🔴", "Lingkaran merah", "bentuk merah"],
  ["🔵", "Lingkaran biru", "bentuk biru"],
  ["🟣", "Lingkaran ungu", "bentuk ungu"],
  ["🔺", "Segitiga", "bentuk merah"],
  ["❤️", "Hati", "bentuk merah"],
  ["🔷", "Belah ketupat", "bentuk biru"],
  ["⬛", "Kotak", "bentuk hitam"],
  // ---- TAMBAHAN ----
  ["🐺", "Serigala", "hewan kaki4 buas abu"], ["🐿️", "Tupai", "hewan kaki4 cokelat"], ["🦔", "Landak", "hewan kaki4"], ["🐫", "Unta", "hewan kaki4 herbivora"], ["🦘", "Kanguru", "hewan herbivora"], ["🦛", "Kuda nil", "hewan kaki4 herbivora"],
  ["🐃", "Kerbau", "hewan kaki4 ternak herbivora"], ["🦢", "Angsa", "hewan burung bertelur putih"], ["🦩", "Flamingo", "hewan burung bertelur merahmuda"], ["🦚", "Merak", "hewan burung bertelur"], ["🦜", "Burung beo", "hewan burung terbang bertelur"], ["🐠", "Ikan hias", "hewan air bertelur"], ["🐡", "Ikan buntal", "hewan air bertelur"], ["🦭", "Anjing laut", "hewan air abu"], ["🐛", "Ulat", "hewan hijau"], ["🦟", "Nyamuk", "hewan serangga terbang bertelur"],
  ["🥑", "Alpukat", "buah hijau"], ["🍏", "Apel hijau", "buah hijau"], ["🫐", "Bluberi", "buah biru"], ["🧅", "Bawang", "sayur"], ["🫑", "Paprika", "sayur hijau"], ["🥗", "Salad", "makanan"], ["🥪", "Roti lapis", "makanan"], ["🍝", "Spageti", "makanan"], ["🍤", "Udang goreng", "makanan"], ["🍮", "Puding", "makanan"], ["🧁", "Kue mangkuk", "makanan"], ["🧃", "Jus", "minuman"],
  ["🚙", "Mobil biru", "kendaraan darat biru"], ["🛵", "Skuter", "kendaraan darat"], ["🚐", "Minibus", "kendaraan darat"], ["🛶", "Kano", "kendaraan air"], ["⛴️", "Kapal feri", "kendaraan air"], ["🎩", "Topi sulap", "pakaian hitam"], ["👔", "Kemeja", "pakaian"], ["🩳", "Celana pendek", "pakaian"], ["🥾", "Sepatu gunung", "pakaian cokelat"],
  ["📐", "Penggaris segitiga", "sekolah"], ["📎", "Klip", "sekolah"], ["🛋️", "Sofa", "rumah"], ["🧹", "Sapu", "rumah"], ["🪣", "Ember", "rumah"], ["🧺", "Keranjang", "rumah"], ["🍽️", "Piring", "rumah"], ["🥄", "Sendok", "rumah"], ["🪞", "Cermin", "rumah"],
  ["🪀", "Yoyo", "mainan"], ["🏀", "Bola basket", "mainan oranye"], ["🪗", "Akordeon", "musik"], ["🪕", "Banjo", "musik"], ["🌻", "Bunga matahari", "tumbuhan kuning"], ["🌹", "Mawar", "tumbuhan merah"], ["🌴", "Pohon kelapa", "tumbuhan hijau"], ["🌲", "Pohon cemara", "tumbuhan hijau"], ["🍀", "Semanggi", "tumbuhan hijau"], ["💙", "Hati biru", "bentuk biru"], ["💚", "Hati hijau", "bentuk hijau"], ["💛", "Hati kuning", "bentuk kuning"], ["💜", "Hati ungu", "bentuk ungu"], ["🟠", "Lingkaran oranye", "bentuk oranye"], ["🟢", "Lingkaran hijau", "bentuk hijau"], ["🟡", "Lingkaran kuning", "bentuk kuning"], ["🟤", "Lingkaran cokelat", "bentuk cokelat"], ["⚫", "Lingkaran hitam", "bentuk hitam"], ["🟧", "Kotak oranye", "bentuk oranye"], ["🟪", "Kotak ungu", "bentuk ungu"]
].map(([icon, nama, tags]) => ({ icon, nama, tags: tags.split(" ") }));


const KATEGORI_WARNA = ["merah", "kuning", "hijau", "biru", "oranye", "ungu", "putih", "cokelat", "hitam", "abu", "merahmuda"];
// kel = kelompok (kata benda). ya / tidak = sambungan kalimat. ragu = "tag tag" atau emoji. hanya = lawan yang jelas berbeda (tag).
const KATEGORI_CIRI = {
  hewan: { kel: "hewan", m: 1 }, buah: { kel: "buah", m: 1, ragu: "🍅 🎃 🥒 🍆 🌽 🌶️ 🫑 🧃" }, kendaraan: { kel: "kendaraan", m: 1 },
  makanan: { kel: "makanan", m: 1, ragu: "buah sayur minuman" }, pakaian: { kel: "pakaian", m: 1, ragu: "🎒 👓" },
  sayur: { kel: "sayur", m: 2, ragu: "🥗 🎃" }, musik: { kel: "alat musik", m: 2 }, mainan: { kel: "mainan", m: 2, ragu: "musik bentuk 🖍️ ⛄ 🚲" }, sekolah: { kel: "alat sekolah", m: 2, ragu: "rumah 👩‍🏫 ⚽ 👟" },
  profesi: { kel: "orang yang bekerja", m: 2 }, burung: { kel: "burung", m: 2 }, serangga: { kel: "serangga", m: 2, ragu: "🕷️ 🐌 🐛" }, tumbuhan: { kel: "tumbuhan", m: 2, ragu: "buah sayur 🍄" }, bentuk: { kel: "bentuk", m: 2 },
  minuman: { kel: "minuman", m: 2, ragu: "🥥 🍊 🌊 🍦 🍋" }, langit: { kel: "benda langit", m: 2, ragu: "terbang ❄️ 🎈 🪁 👨‍🚀 👨‍✈️ 🌊" }, rumah: { kel: "benda di rumah", m: 2, ragu: "pakaian mainan sekolah makanan minuman buah sayur musik bentuk tumbuhan peliharaan" },
  terbang: { ya: "bisa terbang", tidak: "tidak bisa terbang", untuk: ["hewan", "kendaraan"], ragu: "langit 🎈 🪁 🐔 🐥 🦆 🦢 🦩 🦚 🦗 🐜 👨‍🚀 👨‍✈️ 🍃" },
  air: { ya: "hidup di air", tidak: "tidak hidup di air", untuk: ["hewan"], ragu: "🐧 🦆 🦢 🦩 🦛 🌊 💧 🦟" },
  kaki4: { ya: "berkaki empat", tidak: "tidak berkaki empat", untuk: ["hewan"], ragu: "🐢 🐸 🐊 🦎 🦕 🦖 🐒 🐨 🦘 🐿️ 🦭" },
  bertelur: { ya: "bertelur", tidak: "tidak bertelur", untuk: ["hewan"], ragu: "🐌 🐙 🦑 🐛 🐍 🐊" },
  peliharaan: { ya: "biasa dipelihara di rumah", tidak: "tidak dipelihara di rumah", untuk: ["hewan"], ragu: "burung ternak 🐟 🐠 🐡 🐢 🦎 🦔 🐿️ 🐭 🐛 🐌 🐸 🐒" },
  herbivora: { ya: "makan tumbuhan", tidak: "tidak makan tumbuhan", untuk: ["hewan"], hanya: "buas", ragu: "🐻 🦊" },
  buas: { ya: "buas", tidak: "tidak buas", untuk: ["hewan"], hanya: "herbivora", ragu: "🦏 🦛 🐘 🐃" },
  darat: { ya: "jalan di darat", tidak: "tidak jalan di darat", untuk: ["kendaraan"] },
  penolong: { ya: "menolong orang", tidak: "bukan penolong", untuk: ["kendaraan"], ragu: "🚁 🚤 🚙 🚐" }
};
KATEGORI_WARNA.forEach(w => { const n = { abu: "abu-abu", merahmuda: "merah muda" }[w] || w; KATEGORI_CIRI[w] = { warna: 1, ya: `berwarna ${n}`, tidak: `bukan ${n}`, untuk: ["hewan", "buah", "sayur", "bentuk", "kendaraan", "pakaian"] }; });

// ukuran sebenarnya, dari paling kecil. Soal mengurutkan memakai urutan ini (lompat minimal satu tingkat supaya jelas).
const KATEGORI_BESAR = [
  [["🐜 Semut", "🐞 Kepik", "🐝 Lebah"], ["🐭 Tikus", "🐸 Katak", "🐥 Anak ayam"], ["🐱 Kucing", "🐇 Kelinci", "🐔 Ayam"], ["🐐 Kambing", "🐑 Domba"], ["🐄 Sapi", "🐴 Kuda"], ["🐘 Gajah"], ["🐳 Paus"]],
  [["🔑 Kunci", "🥄 Sendok"], ["👟 Sepatu", "🧢 Topi"], ["📺 Televisi", "🪑 Kursi"], ["🛏️ Tempat tidur", "🛋️ Sofa"], ["🚌 Bus"], ["🏠 Rumah"], ["🏔️ Gunung"]],
  [["🍒 Ceri", "🫐 Bluberi"], ["🍓 Stroberi"], ["🍎 Apel", "🍊 Jeruk"], ["🍍 Nanas"], ["🍉 Semangka"]],
  [["🛴 Otoped"], ["🏍️ Motor"], ["🚗 Mobil"], ["🚌 Bus"], ["🚢 Kapal"]]
].map(d => d.map(t => t.map(x => { const i = x.indexOf(" "); return { icon: x.slice(0, i), nama: x.slice(i + 1) }; })));

// 1 = jelas punya ciri itu, 0 = jelas tidak, null = meragukan (jangan dimunculkan)
function pastiCiri(it, id) {
  const c = KATEGORI_CIRI[id], punya = it.tags.includes(id);
  const ragu = (c._r = c._r || (c.ragu || "").split(" ").filter(Boolean));
  if (!punya && ragu.some(r => r === it.icon || it.tags.includes(r))) return null;
  if (punya) return ragu.includes(it.icon) ? null : 1;
  if (c.warna) return it.tags.some(t => KATEGORI_WARNA.includes(t)) ? 0 : null;
  if (c.hanya) return it.tags.includes(c.hanya) ? 0 : c.untuk.some(u => it.tags.includes(u)) ? null : 0;
  return 0;
}
// misi = daftar [ciri, true/false]. Benda cocok kalau semua syarat jelas terpenuhi; salah kalau ada satu yang jelas dilanggar.
function cocokMisi(it, misi) {
  let ragu = false;
  for (const [id, mau] of misi) { const p = pastiCiri(it, id); if (p === null) ragu = true; else if (!!p !== mau) return 0; }
  return ragu ? null : 1;
}
