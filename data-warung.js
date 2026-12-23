// =====================================================================
// DATA WARUNG PANDA (game-warung.js, dunia pasar di pulau-gambar.js)
// WARUNG_BARANG : barang dagangan  kunci: "emoji nama harga"  (harga dalam ribuan rupiah, selalu tetap supaya anak mengenalnya)
// WARUNG_TOKO   : toko-tokonya. isi = kunci barang yang dijual. Warna dan suasana toko ada di dunia pasar (pulau-gambar.js, id yang sama).
// WARUNG_DAPUR  : makanan yang disusun berlapis (burger, es krim, sate buah). Gambar lapisannya di game-warung.js.
// WARUNG_PEMBELI: hewan yang belanja [emoji, nama, toko yang tidak pantas untuknya]  (ayam tidak membeli ayam goreng)
// WARUNG_MATERI : tangga materi. toko = toko untuk tiap tempat (jumlahnya = banyak toko di materi itu).
//                 campur(t) -> jenis soal dan pengaturannya, t = 0 awal materi sampai 1 akhir materi, w = peluang muncul.
// Menambah barang: satu baris di WARUNG_BARANG, lalu tulis kuncinya di toko yang menjualnya.
// =====================================================================
const WARUNG_BARANG = Object.fromEntries(`
🍎 apel 3, 🍌 pisang 2, 🍊 jeruk 2, 🍇 anggur 5, 🍓 stroberi 4, 🍉 semangka 10, 🍍 nanas 7, 🥭 mangga 6, 🍐 pir 4, 🍈 melon 8, 🍒 ceri 5, 🍋 lemon 1,
🥕 wortel 2, 🌽 jagung 3, 🍅 tomat 1, 🥦 brokoli 5, 🍆 terong 3, 🥔 kentang 4, 🥒 timun 2, 🌶️ cabai 1, 🍄 jamur 6, 🥬 sawi 2, 🎃 labu 8, 🧅 bawang 1,
🍞 roti 5, 🍩 donat 4, 🍰 kue 8, 🍪 biskuit 2, 🍫 cokelat 6, 🍬 permen 1, 🍮 puding 3, 🧇 wafel 7, 🧀 keju 9, 🥛 susu 5, 🍦 es krim 3, 🍿 popcorn 4,
🍚 nasi 4, 🍢 sate 9, 🍕 pizza 10, 🍔 burger 8, 🍳 telur 2, 🍗 ayam goreng 7, 🍟 kentang goreng 5, 🍵 teh 2, 💧 air putih 1, 🍲 sup 6,
⚽ bola 8, 🧸 boneka 15, 🎈 balon 2, 🤖 robot 20, 🪀 yoyo 5, 🪁 layang-layang 4, 🎲 dadu 1, 🧩 puzzle 10, 🚗 mobil 12, 🚂 kereta 18, ✈️ pesawat 14,
📘 buku 6, ✏️ pensil 2, 📏 penggaris 3, ✂️ gunting 5, 🎒 tas 25, 🖍️ krayon 7, 🖊️ pulpen 4, 📎 klip 1, 🖌️ kuas 8, ⏰ jam 15,
👕 baju 10, 👖 celana 12, 🧢 topi 6, 👟 sepatu 20, 🧦 kaos kaki 3, 🧥 jaket 25, 👗 gaun 18, 🧤 sarung tangan 5, 🧣 syal 4, 👡 sandal 8, 👓 kacamata 9, ☂️ payung 7,
🎸 gitar 30, 🎹 piano 50, 🎻 biola 35, 🎺 terompet 20, 🥁 drum 25, 🎷 saksofon 40, 🔔 lonceng 3, 🎤 mikrofon 10, 📻 radio 15
`.trim().split(/,\s*/).map(x => { const m = /^(\S+) (.+) (\d+)$/.exec(x.trim()); return [m[2], { icon: m[1], nama: m[2], harga: +m[3] }]; }));

const WARUNG_TOKO = {
  buah:    { nama: "Toko Buah", icon: "🍎", makan: true, isi: "apel pisang jeruk anggur stroberi semangka nanas mangga pir melon ceri lemon" },
  sayur:   { nama: "Toko Sayur", icon: "🥕", makan: true, isi: "wortel jagung tomat brokoli terong kentang timun cabai jamur sawi labu bawang" },
  roti:    { nama: "Toko Kue", icon: "🍰", makan: true, isi: "roti donat kue biskuit cokelat permen puding wafel keju susu es_krim popcorn" },
  makanan: { nama: "Warung Makan", icon: "🍚", makan: true, isi: "nasi sate pizza burger telur ayam_goreng kentang_goreng teh air_putih sup susu" },
  mainan:  { nama: "Toko Mainan", icon: "🧸", isi: "bola boneka balon robot yoyo layang-layang dadu puzzle mobil kereta pesawat" },
  sekolah: { nama: "Toko Alat Tulis", icon: "✏️", isi: "buku pensil penggaris gunting tas krayon pulpen klip kuas jam" },
  baju:    { nama: "Toko Baju", icon: "👕", isi: "baju celana topi sepatu kaos_kaki jaket gaun sarung_tangan syal sandal kacamata payung" },
  musik:   { nama: "Toko Musik", icon: "🎸", isi: "gitar piano biola terompet drum saksofon lonceng mikrofon radio" },
  burger:  { nama: "Dapur Burger", icon: "🍔", dapur: "burger" },
  eskrim:  { nama: "Kedai Es Krim", icon: "🍨", dapur: "eskrim" },
  sate:    { nama: "Kedai Sate Buah", icon: "🍡", dapur: "sate" }
};
Object.values(WARUNG_TOKO).forEach(t => { if (t.isi) t.isi = t.isi.split(" ").map(k => WARUNG_BARANG[k.replace(/_/g, " ")]); });

const WARUNG_DAPUR = {
  burger: { nama: "burger", isi: ["daging", "keju", "tomat", "selada", "telur", "timun"] },
  eskrim: { nama: "es krim", isi: ["stroberi", "cokelat", "vanila", "melon", "jeruk", "anggur"] },
  sate:   { nama: "sate buah", isi: ["stroberi", "anggur", "nanas", "melon", "jeruk", "pisang", "kiwi"] }
};

const WARUNG_PEMBELI = [["🐰", "Kelinci"], ["🦊", "Rubah"], ["🐨", "Koala"], ["🦁", "Singa"], ["🐵", "Monyet"], ["🐯", "Harimau"], ["🐸", "Katak"], ["🐹", "Hamster"], ["🐻", "Beruang"],
  ["🐮", "Sapi", "burger makanan"], ["🐱", "Kucing"], ["🐶", "Anjing"], ["🐭", "Tikus"], ["🦄", "Unicorn"], ["🐲", "Naga"], ["🐔", "Ayam", "makanan burger roti"], ["🐺", "Serigala"], ["🐴", "Kuda"]];

const _wr = (a, b, t) => Math.round(a + (b - a) * t);
// mode pesanan: lihat = gambarnya tampil terus, dengar = hanya diucapkan, ingat = tampil saat diucapkan lalu ditutup, baca = ditulis
const WARUNG_MATERI = [
  { id: "satu", nama: "Ambilkan Satu", icon: "👂", toko: ["buah", "mainan"], campur: t => ({ pesan: { mode: t < 0.35 ? "lihat" : "dengar", macam: 1, maks: 1, rak: t < 0.2 ? 4 : t < 0.7 ? 6 : 9, w: 1 } }) },
  { id: "jumlah", nama: "Berapa Banyak?", icon: "🔢", toko: ["roti", "sayur"], campur: t => ({ pesan: { mode: t < 0.5 ? "lihat" : "dengar", macam: 1, min: 2, maks: _wr(3, 8, t), rak: 6, w: 1 } }) },
  { id: "dua", nama: "Dua Macam Barang", icon: "✌️", toko: ["sekolah", "makanan"], campur: t => ({ pesan: { mode: t < 0.6 ? "lihat" : "dengar", macam: 2, maks: _wr(1, 4, t), rak: t < 0.5 ? 6 : 9, w: 1 } }) },
  { id: "ubah", nama: "Tambah & Kurangi", icon: "➕", toko: ["buah", "baju"], campur: t => ({ ubah: { macam: t < 0.5 ? 1 : 2, maks: _wr(1, 3, t), kali: t < 0.7 ? 1 : 2, gambar: t < 0.5, w: 1 } }) },
  { id: "ingat", nama: "Ingat Pesanannya", icon: "🧠", toko: ["mainan", "roti", "sayur"], campur: t => ({ pesan: { mode: "ingat", macam: t < 0.3 ? 2 : t < 0.8 ? 3 : 4, maks: t < 0.5 ? 1 : 2, rak: 9, w: 1 } }) },
  { id: "masak", nama: "Dapur Panda", icon: "👩‍🍳", toko: ["burger", "eskrim", "sate"], campur: (t, dapur) => ({ masak: { dapur, lapis: _wr(2, 5, t), mode: t < 0.6 ? "lihat" : "ingat", w: 1 } }) },
  { id: "baca", nama: "Baca Pesanannya", icon: "📝", toko: ["makanan", "sekolah", "musik"], campur: t => ({ pesan: { mode: "baca", macam: t < 0.4 ? 1 : t < 0.85 ? 2 : 3, maks: t < 0.2 ? 1 : 3, rak: t < 0.4 ? 6 : 9, kalimat: t > 0.6, w: 1 } }) },
  { id: "uang", nama: "Kenal Uang", icon: "💵", toko: ["buah", "baju"], campur: t => ({ uang: { satu: t < 0.4, maks: t < 0.4 ? 10 : _wr(9, 20, (t - 0.4) / 0.6), w: 1 } }) },
  { id: "total", nama: "Berapa Semuanya?", icon: "🧾", toko: ["roti", "mainan", "sayur"], campur: t => ({ total: { macam: t < 0.5 ? 2 : 3, maks: _wr(8, 25, t), banyak: t > 0.75, w: 1 } }) },
  { id: "kembali", nama: "Uang Kembalian", icon: "🪙", toko: ["makanan", "buah", "sekolah"], campur: t => ({ kembali: { bayar: t < 0.3 ? [5, 10] : t < 0.7 ? [10, 20] : [20, 50], dua: t > 0.6, w: 1 } }) },
  { id: "campur", nama: "Pasar Ramai", icon: "🎪", campur: (t, dapur) => (dapur ? { masak: { dapur, lapis: _wr(4, 7, t), mode: "ingat", w: 1 } } : {
    pesan: { mode: ["ingat", "ingat", "baca"][Math.floor(Math.random() * 3)], macam: _wr(3, 5, t), maks: _wr(2, 4, t), rak: 12, kalimat: true, w: 30 },
    ubah: { macam: 2, maks: 4, kali: 2, w: 20 }, total: { macam: 3, maks: _wr(30, 90, t), banyak: true, w: 20 }, kembali: { bayar: t < 0.5 ? [20, 50] : [50, 100], dua: true, w: 30 }
  }) }
];
// toko untuk tempat ke-p: mengikuti materi, lalu berputar ke semua toko tanpa habis
const WARUNG_URUT = WARUNG_MATERI.flatMap(m => m.toko || []), WARUNG_SEMUA = Object.keys(WARUNG_TOKO);
const warungToko = p => (p <= WARUNG_URUT.length ? WARUNG_URUT[p - 1] : WARUNG_SEMUA[(p - 1) % WARUNG_SEMUA.length]);
