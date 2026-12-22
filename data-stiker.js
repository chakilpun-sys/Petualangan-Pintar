// =====================================================================
// DATA STIKER
// STIKER_TEMA : stiker biasa dari telur kejutan, dikelompokkan per tema.
//               Format tiap stiker: "emoji nama"  (emoji, spasi, nama)
// STIKER_EMAS : stiker istimewa, hanya didapat saat menamatkan satu pulau, kandang, planet, dst.
// Harga telur naik bertahap (lihat HARGA_TELUR).
// Menambah stiker: cukup tambahkan teks "emoji nama" di tema yang cocok.
// =====================================================================
const STIKER_TEMA = [
  { id: "darat", nama: "Hewan Darat", ikon: "🦁", isi: [
    "🦁 Singa", "🐯 Harimau", "🐘 Gajah", "🦒 Jerapah", "🦓 Zebra", "🦏 Badak", "🐻 Beruang", "🐼 Panda",
    "🐨 Koala", "🦘 Kanguru", "🦔 Landak", "🐿️ Tupai", "🦊 Rubah", "🐰 Kelinci", "🦛 Kuda Nil" ] },
  { id: "laut", nama: "Dunia Laut", ikon: "🐬", isi: [
    "🐬 Lumba-lumba", "🐳 Paus", "🦈 Hiu", "🐙 Gurita", "🦑 Cumi-cumi", "🦀 Kepiting", "🐠 Ikan Badut", "🐡 Ikan Buntal",
    "🐢 Penyu", "🦭 Anjing Laut", "🐧 Penguin", "🦞 Lobster", "🦐 Udang", "🐚 Kerang", "🐟 Ikan Biru" ] },
  { id: "udara", nama: "Terbang & Serangga", ikon: "🦋", isi: [
    "🦋 Kupu-kupu", "🐝 Lebah", "🐞 Kepik", "🦉 Burung Hantu", "🦅 Elang", "🦜 Burung Beo", "🦩 Flamingo", "🕊️ Merpati",
    "🦚 Merak", "🐦 Burung Biru", "🦆 Bebek", "🦇 Kelelawar", "🐛 Ulat", "🐌 Siput", "🦗 Belalang" ] },
  { id: "fantasi", nama: "Dino & Ajaib", ikon: "🦖", isi: [
    "🦖 T-Rex", "🦕 Bronto", "🐉 Naga", "🦄 Unicorn", "🧚 Peri", "🧜‍♀️ Putri Duyung", "🧞 Jin Baik", "🧙 Penyihir",
    "🐲 Naga Kecil", "🎠 Komidi Putar", "🧸 Beruang Teddy", "👑 Mahkota", "🔮 Bola Ajaib", "🪄 Tongkat Ajaib", "🏰 Istana" ] },
  { id: "kendaraan", nama: "Kendaraan", ikon: "🚗", isi: [
    "🚗 Mobil", "🚓 Mobil Polisi", "🚒 Pemadam", "🚑 Ambulans", "🚌 Bus", "🚜 Traktor", "🚂 Kereta Api", "🚁 Helikopter",
    "✈️ Pesawat", "🚀 Roket", "🚢 Kapal", "⛵ Perahu Layar", "🏎️ Mobil Balap", "🚲 Sepeda", "🛵 Skuter" ] },
  { id: "makanan", nama: "Makanan Enak", ikon: "🍓", isi: [
    "🍎 Apel", "🍓 Stroberi", "🍉 Semangka", "🍌 Pisang", "🍇 Anggur", "🍦 Es Krim", "🍩 Donat", "🍪 Biskuit",
    "🎂 Kue Ulang Tahun", "🍕 Pizza", "🍔 Burger", "🧁 Kue Mangkuk", "🍭 Permen Lolipop", "🍫 Cokelat", "🥞 Panekuk" ] },
  { id: "alam", nama: "Alam & Langit", ikon: "🌈", isi: [
    "🌞 Matahari", "🌙 Bulan", "⭐ Bintang", "🌈 Pelangi", "☁️ Awan", "⚡ Petir", "❄️ Kepingan Salju", "🌍 Bumi",
    "🪐 Planet", "☄️ Komet", "🌋 Gunung Api", "🌻 Bunga Matahari", "🌸 Bunga Sakura", "🍄 Jamur", "🌵 Kaktus" ] },
  { id: "teman", nama: "Teman & Profesi", ikon: "👩‍🚀", isi: [
    "👩‍🚀 Astronot", "👨‍🚒 Pemadam Api", "👮 Polisi", "👩‍⚕️ Dokter", "👨‍🍳 Koki", "👩‍🌾 Petani", "👷 Tukang Bangunan", "🧑‍🎨 Pelukis",
    "🧑‍🔬 Ilmuwan", "👩‍✈️ Pilot", "🧑‍🏫 Guru", "🤖 Robot", "👻 Hantu Lucu", "🎅 Sinterklas", "🦸 Pahlawan Super" ] }
];

const STIKER_EMAS = [
  "🏆 Piala Emas", "🥇 Medali Juara", "🏅 Medali Bintang", "🎖️ Lencana Berani", "👑 Mahkota Raja", "💎 Berlian",
  "🌟 Bintang Bersinar", "🌠 Bintang Jatuh", "🎯 Tepat Sasaran", "🎨 Seniman Cilik", "🎪 Sirkus Ceria", "🎡 Bianglala",
  "🎢 Roller Coaster", "🪅 Pinata", "🎁 Kado Besar", "🦄 Unicorn Emas", "🐲 Naga Emas", "🚀 Roket Emas",
  "🐼 Panda Juara", "🌈 Pelangi Emas", "🦁 Raja Hutan", "🐬 Lumba Juara", "🦖 Dino Juara", "⚽ Bola Emas",
  "🎻 Biola Emas", "🎺 Terompet Emas", "🏰 Istana Emas", "🌻 Bunga Emas", "🐝 Lebah Emas", "🧠 Otak Cerdas",
  "📚 Kutu Buku", "🔢 Jago Angka", "🔤 Jago Huruf", "🧩 Jago Teka-teki", "🏁 Jago Balap", "🃏 Jago Kartu",
  "🌞 Matahari Emas", "🌙 Bulan Emas", "🐢 Penyu Emas", "🦋 Kupu Emas", "🍎 Apel Emas", "🎂 Kue Juara",
  "🚂 Kereta Emas", "🛸 Piring Terbang", "🦕 Bronto Emas",
  // tambahan: urutan di atas jangan diubah, stiker yang sudah dimiliki disimpan berdasarkan urutan
  "🐔 Ayam Emas", "🐇 Kelinci Emas", "🐐 Kambing Emas", "🦆 Bebek Emas", "🐄 Sapi Emas", "🐑 Domba Emas",
  "🐴 Kuda Emas", "🐿️ Tupai Emas", "🦌 Rusa Emas", "🐒 Monyet Emas", "🦜 Beo Emas", "🐸 Katak Emas",
  "🦊 Rubah Emas", "🐘 Gajah Emas", "🦒 Jerapah Emas", "🦓 Zebra Emas", "🐧 Penguin Emas", "🐨 Koala Emas",
  "🦔 Landak Emas", "🐻 Beruang Emas", "🐯 Harimau Emas", "🐳 Paus Emas", "🐙 Gurita Emas", "🦈 Hiu Emas",
  "🦉 Hantu Bijak", "🦅 Elang Juara", "🦚 Merak Emas", "🦩 Flamingo Emas", "🐱 Kucing Emas", "🐶 Anjing Emas",
  "🤖 Robot Emas", "👽 Teman Alien", "👾 Monster Baik", "🧑‍🚀 Astronot Hebat", "🧙 Penyihir Baik", "🧚 Peri Emas",
  "🦸 Pahlawan Super", "🥷 Ninja Cilik", "🏎️ Mobil Balap Emas", "🚁 Helikopter Emas", "⛵ Perahu Emas", "🚢 Kapal Emas",
  "✈️ Pesawat Emas", "🛰️ Satelit Emas", "🪐 Planet Cincin", "🌍 Bola Dunia", "☄️ Komet Emas", "🌋 Gunung Api",
  "🏝️ Pulau Harta", "🗺️ Peta Harta", "🧭 Kompas Emas", "🔭 Teleskop Emas", "🔬 Mikroskop Emas", "🧪 Ilmuwan Cilik",
  "✍️ Penulis Cilik", "✏️ Pensil Emas", "📖 Buku Ajaib", "🔍 Detektif Cilik", "🕵️ Detektif Hebat", "💡 Ide Cemerlang",
  "🎹 Piano Emas", "🥁 Drum Emas", "🎤 Penyanyi Cilik", "🎸 Gitar Emas", "🎭 Aktor Cilik", "🎈 Balon Emas",
  "🎠 Komidi Putar", "🍦 Es Krim Emas", "🍓 Stroberi Emas", "🍉 Semangka Emas", "🌹 Mawar Emas", "🌳 Pohon Ajaib",
  "🔔 Lonceng Emas", "🔑 Kunci Emas", "🛡️ Perisai Emas"
];

// Harga telur ke-n (dimulai 0): mulai 10 bintang, naik pelan sampai 40.
// Satu level di game bersistem pulau memberi 10 bintang, jadi makin lama makin perlu usaha.
function HARGA_TELUR(n) {
  return Math.min(40, 10 + Math.floor(n / 3));
}

// Peta stiker versi lama → emoji, supaya koleksi lama tidak hilang
const STIKER_LAMA = {
  trex: "🦖", dino: "🦕", unicorn: "🦄", roket: "🚀", singa: "🦁", gajah: "🐘", lumba: "🐬", hiu: "🦈",
  pesawat: "✈️", heli: "🚁", kereta: "🚂", pemadam: "🚒", polisi: "🚓", panda: "🐼", koala: "🐨",
  kupu: "🦋", gurita: "🐙", kura: "🐢", mahkota: "👑", pelangi: "🌈", astronot: "👩‍🚀", robot: "🤖",
  piala: "🏆", naga: "🐉"
};
