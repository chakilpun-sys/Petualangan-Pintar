// =====================================================================
// DATA KATA untuk game "Susun Kata"
// Cara menambah kata: tambahkan satu baris  w("😀", "KATA", "KA|TA")  di level yang sesuai.
//   - gambar : emoji
//   - kata   : kata lengkap (huruf besar; kata ulang pakai tanda hubung)
//   - suku   : suku kata dipisah tanda |   (contoh "KU|CING")
//   - pengecoh (opsional) : suku kata pengecoh dipisah | . Kalau dikosongkan,
//     aplikasi memilih pengecoh acak dari suku kata kata-kata lain.
// Level 1 = 2 suku kata, Level 2 = 3 suku kata, Level 3 = 4 suku kata & kata ulang.
// Level 4 (tebak huruf hilang) memakai semua kata level 1 dan 2.
// =====================================================================
function w(gambar, kata, suku, pengecoh) {
  const o = { gambar, kata, suku: suku.split("|") };
  if (pengecoh) o.pengecoh = pengecoh.split("|");
  return o;
}

const DATA_KATA = {
  // LEVEL 1: 2 suku kata
  1: [
    // keluarga & tubuh
    w("👨", "AYAH", "A|YAH", "I|BU"),
    w("👩", "IBU", "I|BU", "A|YAH"),
    w("👴", "KAKEK", "KA|KEK", "NE|NEK"),
    w("👵", "NENEK", "NE|NEK", "KA|KEK"),
    w("👶", "ADIK", "A|DIK", "KA|KAK"),
    w("🦷", "GIGI", "GI|GI", "MA|TA"),
    w("👁️", "MATA", "MA|TA"),
    w("👃", "HIDUNG", "HI|DUNG"),
    w("👄", "MULUT", "MU|LUT"),
    w("✋", "TANGAN", "TA|NGAN"),
    w("🦶", "KAKI", "KA|KI"),
    // hewan
    w("🐄", "SAPI", "SA|PI", "ME|JA"),
    w("🐴", "KUDA", "KU|DA", "RO|TI"),
    w("🦆", "BEBEK", "BE|BEK", "A|YAM"),
    w("🐘", "GAJAH", "GA|JAH", "RU|SA"),
    w("🦁", "SINGA", "SI|NGA", "MA|CAN"),
    w("🐸", "KATAK", "KA|TAK", "CI|CAK"),
    w("🐍", "ULAR", "U|LAR", "CA|CING"),
    w("🐱", "KUCING", "KU|CING"),
    w("🐶", "ANJING", "AN|JING"),
    w("🐟", "IKAN", "I|KAN"),
    w("🐔", "AYAM", "A|YAM"),
    w("🐦", "BURUNG", "BU|RUNG"),
    w("🐐", "KAMBING", "KAM|BING"),
    w("🐒", "MONYET", "MO|NYET"),
    w("🐭", "TIKUS", "TI|KUS"),
    w("🐝", "LEBAH", "LE|BAH"),
    w("🐜", "SEMUT", "SE|MUT"),
    w("🐃", "KERBAU", "KER|BAU"),
    w("🐑", "DOMBA", "DOM|BA"),
    w("🐷", "BABI", "BA|BI"),
    w("🦌", "RUSA", "RU|SA"),
    w("🦓", "ZEBRA", "ZE|BRA"),
    w("🐼", "PANDA", "PAN|DA"),
    w("🦏", "BADAK", "BA|DAK"),
    w("🐌", "SIPUT", "SI|PUT"),
    w("🦎", "CICAK", "CI|CAK"),
    w("🦐", "UDANG", "U|DANG"),
    w("🦈", "HIU", "HI|U"),
    w("🐉", "NAGA", "NA|GA"),
    // buah, sayur, makanan
    w("🍌", "PISANG", "PI|SANG", "JE|RUK"),
    w("🍊", "JERUK", "JE|RUK", "ME|LON"),
    w("🌽", "JAGUNG", "JA|GUNG", "KA|CANG"),
    w("🍈", "MELON", "ME|LON", "NA|NAS"),
    w("🍍", "NANAS", "NA|NAS", "SA|LAK"),
    w("🍎", "APEL", "A|PEL"),
    w("🍇", "ANGGUR", "ANG|GUR"),
    w("🥭", "MANGGA", "MANG|GA"),
    w("🍅", "TOMAT", "TO|MAT"),
    w("🥕", "WORTEL", "WOR|TEL"),
    w("🍆", "TERONG", "TE|RONG"),
    w("🌶️", "CABAI", "CA|BAI"),
    w("🥔", "KENTANG", "KEN|TANG"),
    w("🥒", "TIMUN", "TI|MUN"),
    w("🍄", "JAMUR", "JA|MUR"),
    w("🍞", "ROTI", "RO|TI", "NA|SI"),
    w("🥛", "SUSU", "SU|SU", "KO|PI"),
    w("🥚", "TELUR", "TE|LUR"),
    w("🧀", "KEJU", "KE|JU"),
    w("🍚", "NASI", "NA|SI"),
    w("🍬", "PERMEN", "PER|MEN"),
    w("🍩", "DONAT", "DO|NAT"),
    w("🍔", "BURGER", "BUR|GER"),
    w("☕", "KOPI", "KO|PI"),
    // benda sekitar
    w("⚽", "BOLA", "BO|LA", "KU|PI"),
    w("📚", "BUKU", "BU|KU", "TA|LI"),
    w("🎩", "TOPI", "TO|PI", "KA|KI"),
    w("👕", "BAJU", "BA|JU", "CE|LA"),
    w("🪑", "KURSI", "KUR|SI", "ME|JA"),
    w("🚪", "PINTU", "PIN|TU", "KUN|CI"),
    w("🔑", "KUNCI", "KUN|CI", "PA|KU"),
    w("💡", "LAMPU", "LAM|PU"),
    w("👡", "SANDAL", "SAN|DAL"),
    w("✏️", "PENSIL", "PEN|SIL"),
    w("✂️", "GUNTING", "GUN|TING"),
    w("🧼", "SABUN", "SA|BUN"),
    w("☂️", "PAYUNG", "PA|YUNG"),
    w("🎈", "BALON", "BA|LON"),
    w("🤖", "ROBOT", "RO|BOT"),
    w("👻", "HANTU", "HAN|TU"),
    w("🎲", "DADU", "DA|DU"),
    w("🎸", "GITAR", "GI|TAR"),
    w("📦", "KOTAK", "KO|TAK"),
    w("🗺️", "PETA", "PE|TA"),
    // kendaraan
    w("🚗", "MOBIL", "MO|BIL", "TOR|KET"),
    w("🏍️", "MOTOR", "MO|TOR", "KA|PAL"),
    w("🚀", "ROKET", "RO|KET", "BA|LON"),
    w("🚢", "KAPAL", "KA|PAL"),
    // alam & tempat
    w("🌸", "BUNGA", "BU|NGA"),
    w("🌳", "POHON", "PO|HON"),
    w("🌙", "BULAN", "BU|LAN"),
    w("⭐", "BINTANG", "BIN|TANG"),
    w("☁️", "AWAN", "A|WAN"),
    w("🌧️", "HUJAN", "HU|JAN"),
    w("🔥", "API", "A|PI"),
    w("⛰️", "GUNUNG", "GU|NUNG"),
    w("🏖️", "PANTAI", "PAN|TAI"),
    w("🏝️", "PULAU", "PU|LAU"),
    w("🏠", "RUMAH", "RU|MAH"),
    w("🕌", "MASJID", "MAS|JID"),
    // pekerjaan & pakaian
    w("👩‍⚕️", "DOKTER", "DOK|TER"),
    w("👩‍🏫", "GURU", "GU|RU"),
    w("👨‍🍳", "KOKI", "KO|KI"),
    w("👨‍✈️", "PILOT", "PI|LOT"),
    w("🧥", "JAKET", "JA|KET")
  ],

  // LEVEL 2: 3 suku kata
  2: [
    w("🚲", "SEPEDA", "SE|PE|DA", "KE|RE"),
    w("🐇", "KELINCI", "KE|LIN|CI", "KU|CING"),
    w("✈️", "PESAWAT", "PE|SA|WAT", "KA|PAL"),
    w("🦒", "JERAPAH", "JE|RA|PAH", "GA|JAH"),
    w("🍉", "SEMANGKA", "SE|MANG|KA", "PI|SANG"),
    w("🐯", "HARIMAU", "HA|RI|MAU", "SI|NGA"),
    w("🚂", "KERETA", "KE|RE|TA", "MO|BIL"),
    w("👟", "SEPATU", "SE|PA|TU", "SAN|DAL"),
    w("👖", "CELANA", "CE|LA|NA", "BA|JU"),
    w("🦍", "GORILA", "GO|RI|LA", "MO|NYET"),
    w("🐙", "GURITA", "GU|RI|TA", "CU|MI"),
    w("🦀", "KEPITING", "KE|PI|TING", "U|DANG"),
    w("🕊️", "MERPATI", "MER|PA|TI", "E|LANG"),
    w("🦗", "BELALANG", "BE|LA|LANG", "SE|MUT"),
    w("🍓", "STROBERI", "STRO|BE|RI", "CE|RI"),
    w("🥑", "ALPUKAT", "AL|PU|KAT", "MANG|GA"),
    w("🥦", "BROKOLI", "BRO|KO|LI", "WOR|TEL"),
    w("🥥", "KELAPA", "KE|LA|PA", "PI|SANG"),
    w("🪟", "JENDELA", "JEN|DE|LA", "PIN|TU"),
    w("📷", "KAMERA", "KA|ME|RA", "GAM|BAR"),
    w("🎺", "TEROMPET", "TE|ROM|PET", "GI|TAR"),
    w("👑", "MAHKOTA", "MAH|KO|TA", "TO|PI"),
    w("💎", "PERMATA", "PER|MA|TA"),
    w("⛵", "PERAHU", "PE|RA|HU", "LA|YAR"),
    w("🌈", "PELANGI", "PE|LA|NGI", "A|WAN"),
    w("🐊", "BUAYA", "BU|A|YA"),
    w("🐨", "KOALA", "KO|A|LA"),
    w("🐻", "BERUANG", "BE|RU|ANG"),
    w("🚒", "PEMADAM", "PE|MA|DAM"),
    w("🚑", "AMBULANS", "AM|BU|LANS"),
    w("👮", "POLISI", "PO|LI|SI"),
    w("👨‍🌾", "PETANI", "PE|TA|NI"),
    w("👨‍🚀", "ASTRONOT", "AS|TRO|NOT"),
    w("🍫", "COKELAT", "CO|KE|LAT"),
    w("📞", "TELEPON", "TE|LE|PON"),
    w("💻", "KOMPUTER", "KOM|PU|TER"),
    w("🎹", "PIANO", "PI|A|NO"),
    w("🎻", "BIOLA", "BI|O|LA"),
    w("🏆", "PIALA", "PI|A|LA"),
    w("🧸", "BONEKA", "BO|NE|KA"),
    w("🏫", "SEKOLAH", "SE|KO|LAH"),
    w("⛪", "GEREJA", "GE|RE|JA"),
    w("🛏️", "SELIMUT", "SE|LI|MUT"),
    w("🚩", "BENDERA", "BEN|DE|RA"),
    w("🎁", "HADIAH", "HA|DI|AH"),
    w("📅", "KALENDER", "KA|LEN|DER"),
    w("📏", "PENGGARIS", "PENG|GA|RIS"),
    w("🔭", "TELESKOP", "TE|LES|KOP"),
    w("🔬", "MIKROSKOP", "MI|KROS|KOP")
  ],

  // LEVEL 3: 4 suku kata & kata ulang
  3: [
    w("☀️", "MATAHARI", "MA|TA|HA|RI", "BU|LAN"),
    w("🦋", "KUPU-KUPU", "KU|PU|KU|PU", "LE|BAH"),
    w("🚁", "HELIKOPTER", "HE|LI|KOP|TER", "RO|KET"),
    w("📺", "TELEVISI", "TE|LE|VI|SI", "RA|DIO"),
    w("🐢", "KURA-KURA", "KU|RA|KU|RA", "KA|TAK"),
    w("🐬", "LUMBA-LUMBA", "LUM|BA|LUM|BA", "I|KAN"),
    w("🕷️", "LABA-LABA", "LA|BA|LA|BA", "SE|MUT"),
    w("🦑", "CUMI-CUMI", "CU|MI|CU|MI", "U|DANG"),
    w("👓", "KACAMATA", "KA|CA|MA|TA", "TO|PI"),
    w("🦅", "RAJAWALI", "RA|JA|WA|LI", "BU|RUNG"),
    w("🦇", "KELELAWAR", "KE|LE|LA|WAR", "GA|GAK"),
    w("🦂", "KALAJENGKING", "KA|LA|JENG|KING", "KE|PIK"),
    w("🦦", "BERANG-BERANG", "BE|RANG|BE|RANG", "TU|PAI"),
    w("🚂", "LOKOMOTIF", "LO|KO|MO|TIF", "KE|RE"),
    w("🦕", "DINOSAURUS", "DI|NO|SAU|RUS"),
    w("🪁", "LAYANG-LAYANG", "LA|YANG|LA|YANG"),
    w("👧", "ANAK-ANAK", "A|NAK|A|NAK"),
    w("🌡️", "TERMOMETER", "TER|MO|ME|TER")
  ]
};

// =====================================================================
// BANK KATA TAMBAHAN (suku kata dipisah otomatis oleh pisahSuku)
// KATA_GAMBAR : "emoji kata" dipisah koma. KATA_DENGAR : kata tanpa gambar, untuk dikte.
// Menambah kata: cukup tulis katanya di daftar yang cocok.
// =====================================================================
// Pemisah suku kata bahasa Indonesia: me-nya-nyi, tang-ga, ze-bra, pan-tai
function pisahSuku(kata) {
  const K = kata.toUpperCase(), U = [];
  for (let i = 0; i < K.length; i++) {                         // satukan ng, ny, sy, kh
    if (["NG", "NY", "SY", "KH"].includes(K.substr(i, 2))) U.push(K.substr(i++, 2));
    else U.push(K[i]);
  }
  const vokal = x => "AIUEO".includes(x), out = [];
  let suku = "";
  for (let i = 0; i < U.length; i++) {
    suku += U[i];
    if (!vokal(U[i])) continue;
    // diftong hanya di akhir kata yang bersuku lebih dari satu: pantai, kerbau
    if (i === U.length - 2 && /^(AI|AU|OI)$/.test(U[i] + U[i + 1]) && out.length) { suku += U[++i]; break; }
    let j = i + 1;
    while (j < U.length && !vokal(U[j])) j++;
    const n = j - i - 1;                                       // banyak konsonan sampai vokal berikutnya
    if (j >= U.length) { suku += U.slice(i + 1).join(""); break; }
    const gugus = n >= 2 && /^[PBTDKGF]$/.test(U[j - 2]) && /^[RL]$/.test(U[j - 1]) ? 2 : 1;
    const ambil = Math.max(0, n - gugus);
    suku += U.slice(i + 1, i + 1 + ambil).join("");
    i += ambil;
    out.push(suku); suku = "";
  }
  if (suku) out.push(suku);
  return out;
}

const KATA_GAMBAR = `
🍚 nasi, 🍞 roti, 🍜 mi kuah, 🥩 daging, 🧀 keju, 🧈 mentega, 🥛 susu, 🍵 teh, ☕ kopi, 🧃 jus, 🍯 madu, 🧂 garam, 🍬 permen, 🍫 cokelat, 🍿 berondong, 🥜 kacang, 🧅 bawang, 🥔 kentang, 🍆 terong, 🌶️ cabai, 🥒 mentimun, 🥬 sawi, 🍄 jamur, 🎃 labu,
🍎 apel, 🍐 pir, 🍊 jeruk, 🍋 lemon, 🍉 semangka, 🍇 anggur, 🍓 stroberi, 🍈 melon, 🥭 mangga, 🍍 nanas, 🥥 kelapa, 🥑 alpukat,
🐇 kelinci, 🦊 rubah, 🐻 beruang, 🐺 serigala, 🦘 kanguru, 🦥 kungkang, 🦔 landak, 🐿️ tupai, 🦇 kelelawar, 🦉 burung hantu, 🦅 elang, 🦢 angsa, 🦚 merak, 🐧 penguin, 🐊 buaya, 🐢 penyu, 🦈 hiu, 🐙 gurita, 🦀 kepiting, 🐛 ulat, 🦂 kalajengking, 🐫 unta, 🐬 lumba-lumba, 🦋 kupu-kupu,
🏠 rumah, 🏫 sekolah, 🏥 rumah sakit, 🏰 istana, ⛺ tenda, 🕌 masjid, 🌉 jembatan, 🛣️ jalan, 🏭 pabrik, 🏪 toko, 🚪 pintu, 🪟 jendela, 🛏️ ranjang, 🪑 kursi, 🛋️ sofa, 🚿 pancuran, 🪞 cermin, 🕰️ jam, 💡 lampu, 🔦 senter, 🕯️ lilin, 🧹 sapu, 🪣 ember, 🧺 keranjang, 🧼 sabun, 🧽 spons,
📖 buku, ✏️ pensil, 🖊️ pena, 📏 penggaris, ✂️ gunting, 📎 klip, 🎒 tas, 🖍️ krayon, 📐 segitiga, 🧮 sempoa, 🔨 palu, 🪚 gergaji, 🔧 kunci inggris, 🪜 tangga, 🔑 kunci, 🔔 lonceng, 📦 kotak, 📷 kamera, 📱 ponsel, 💻 laptop, 📺 televisi, 📻 radio, 🔋 baterai,
👕 baju, 👖 celana, 👗 gaun, 🧦 kaus kaki, 👟 sepatu, 🧢 topi, 🧣 syal, 🧤 sarung tangan, 👓 kacamata, 💍 cincin, 👑 mahkota, ☂️ payung,
🚗 mobil, 🚌 bus, 🚲 sepeda, 🏍️ motor, 🚂 kereta, ✈️ pesawat, 🚁 helikopter, 🚢 kapal, ⛵ perahu, 🚀 roket, 🚜 traktor, 🚑 ambulans, 🚚 truk,
☀️ matahari, 🌙 bulan, ⭐ bintang, 🌈 pelangi, ☁️ awan, 🌧️ hujan, ❄️ salju, 🔥 api, 🌊 ombak, 🏔️ gunung, 🌋 gunung api, 🏝️ pulau, 🌳 pohon, 🌹 mawar, 🌻 bunga matahari, 🍂 daun, 🌵 kaktus, 🪨 batu, 🌍 bumi,
⚽ bola, 🏀 basket, 🏸 raket, 🎈 balon, 🪁 layang-layang, 🧸 boneka, 🎁 hadiah, 🎸 gitar, 🥁 drum, 🎺 terompet, 🎹 piano, 🎻 biola, 🎨 cat warna, 🧩 teka-teki, 🏆 piala, 🥇 medali, 🎂 kue ulang tahun, 🛝 perosotan,
👮 polisi, 👩‍⚕️ dokter, 👩‍🏫 guru, 👨‍🌾 petani, 👨‍🍳 koki, 👩‍🚀 astronot, 🤴 pangeran, 👸 putri, 🤡 badut, 🦸 pahlawan, 🧙 penyihir, 🤖 robot, 👻 hantu, 🦴 tulang, 👂 telinga, 👅 lidah, 💪 lengan, 🧠 otak
`;
const KATA_DENGAR = `
main lari duduk makan minum tidur mandi baca tulis nyanyi lompat jalan masak cuci sapu ambil bawa buka tutup dorong tarik angkat simpan cari lihat dengar bicara tanya jawab bantu beri kirim jual beli hitung gambar potong lipat ikat lempar tangkap tendang panjat renang terbang gosok siram tanam petik panen
besar kecil tinggi rendah panjang pendek lebar sempit tebal tipis berat ringan cepat lambat panas dingin basah kering bersih kotor terang gelap baru lama muda tua kuat lemah keras lembut kasar halus manis asin asam pahit pedas gurih harum busuk kaya miskin rajin malas pandai bodoh berani takut senang sedih marah sabar jujur sopan ramah lucu cantik indah rapi ramai sepi penuh kosong dekat jauh mudah sulit benar salah sama beda lapar kenyang haus sehat sakit
pagi siang sore malam kemarin besok lusa hari minggu bulan tahun musim waktu jam menit detik senin selasa rabu kamis jumat sabtu januari februari maret april juni juli agustus september oktober november desember
merah kuning hijau biru putih hitam ungu cokelat jingga kelabu satu dua tiga empat lima enam tujuh delapan sembilan sepuluh sebelas seratus seribu setengah seperempat
kota desa pasar sawah kebun taman hutan sungai danau laut pantai lembah bukit lapangan halaman dapur kamar teras garasi gudang kantor warung bank stasiun terminal bandara pelabuhan museum perpustakaan
kakak paman bibi sepupu teman sahabat tetangga keluarga anak bayi orang murid kelas pelajaran cerita kalimat kata huruf angka jawaban pertanyaan tugas ujian rapor lomba juara hadiah upacara bendera lagu tarian
air tanah udara angin kayu besi emas perak kaca kertas plastik kain karet minyak gas listrik cahaya suara warna bentuk ukuran jumlah nomor nama alamat surat berita gambar peta uang harga
makanan minuman mainan pakaian bacaan tulisan lukisan pekerjaan permainan perjalanan pemandangan kebersihan kesehatan keselamatan persahabatan kejujuran kesabaran keberanian kebaikan kebahagiaan
membaca menulis menghitung menggambar menyanyi menari melompat berlari berjalan berenang bermain belajar bekerja berdoa berbagi bertanya menjawab membantu menolong mendengar melihat mencium merasa memasak mencuci menyapu menyiram menanam memetik memancing memotong melipat membuka menutup mendorong menarik mengangkat menyimpan mencari menemukan mengirim menerima membeli menjual menabung
tersenyum tertawa menangis berteriak berbisik bercerita berkebun berkumpul berhenti berangkat berkunjung bersepeda bersiap berpakaian bergantian bersama selamat terima maaf tolong silakan permisi
indonesia nusantara merdeka pahlawan presiden kemerdekaan persatuan kebangsaan pancasila garuda komodo borobudur matematika olahraga percobaan pengetahuan penemuan teknologi komputer lingkungan pencemaran penghijauan pertanian perikanan perdagangan perusahaan
`;
const [KATA_FOTO, KATA_DIKTE] = (() => {
  const ada = new Set([].concat(DATA_KATA[1], DATA_KATA[2], DATA_KATA[3]).map(x => x.kata));
  const semua = [].concat(DATA_KATA[1], DATA_KATA[2], DATA_KATA[3]);
  KATA_GAMBAR.split(",").map(x => x.trim()).filter(Boolean).forEach(x => {
    const i = x.indexOf(" "), kata = x.slice(i + 1).toUpperCase();
    if (ada.has(kata)) return;
    ada.add(kata);
    semua.push({ gambar: x.slice(0, i), kata, suku: kata.split(/[ -]/).flatMap(pisahSuku) });
  });
  const dikte = [...new Set(KATA_DENGAR.split(/\s+/).filter(Boolean).map(x => x.toUpperCase()))].filter(k => !ada.has(k)).map(kata => ({ gambar: "", kata, suku: pisahSuku(kata) }));
  return [semua, dikte];
})();

// Lawan kata dan persamaan kata
const KATA_LAWAN = `besar-kecil tinggi-rendah panjang-pendek lebar-sempit tebal-tipis berat-ringan cepat-lambat panas-dingin basah-kering bersih-kotor terang-gelap baru-lama muda-tua kuat-lemah keras-lembut kasar-halus manis-pahit harum-busuk kaya-miskin rajin-malas pandai-bodoh berani-takut senang-sedih rapi-berantakan ramai-sepi penuh-kosong dekat-jauh mudah-sulit benar-salah sama-beda lapar-kenyang sehat-sakit siang-malam pagi-sore datang-pergi masuk-keluar naik-turun buka-tutup maju-mundur bangun-tidur jual-beli tanya-jawab awal-akhir atas-bawah depan-belakang kanan-kiri luar-dalam hidup-mati menang-kalah tertawa-menangis tajam-tumpul dalam-dangkal untung-rugi pertama-terakhir lurus-bengkok`.split(" ").map(x => x.split("-"));
const KATA_SAMA = `pandai-pintar indah-bagus senang-gembira sulit-susah cepat-laju melihat-memandang bicara-berkata kawan-teman takut-ngeri lelah-capek besar-raksasa kecil-mungil wangi-harum matahari-surya bunga-kembang rumah-kediaman murid-siswa hewan-binatang sepi-sunyi hebat-luar_biasa datang-tiba memakai-menggunakan selesai-tamat suka-gemar marah-gusar gambar-lukisan hadiah-kado benar-betul cantik-elok menolong-membantu dusta-bohong bumi-dunia ayah-bapak ibu-mama`.split(" ").map(x => x.replace(/_/g, " ").split("-"));

// Bahan kalimat. o = objek, t = tempat, x = kata yang jelas tidak cocok (untuk kalimat rumpang)
const KALIMAT_PELAKU = ["ayah", "ibu", "kakak", "adik", "kakek", "nenek", "paman", "bibi", "Dina", "Budi", "Siti", "Ali", "Rara", "Doni"];
const KALIMAT_KERJA = {
  makan: { o: ["nasi", "roti", "apel", "pisang", "bakso", "kue", "sate", "mi", "bubur"], t: ["di dapur", "di teras", "di warung", "di kantin"], x: ["meja", "sepatu", "batu", "payung"] },
  minum: { o: ["susu", "teh", "air putih", "jus jeruk", "air kelapa"], t: ["di dapur", "di teras", "di kantin", "di kamar"], x: ["kursi", "baju", "pensil", "sapu"] },
  membaca: { o: ["buku", "koran", "majalah", "surat", "cerita"], t: ["di kamar", "di teras", "di kelas", "di perpustakaan"], x: ["sandal", "nasi", "bantal", "ember"] },
  naik: { o: ["sepeda", "bus", "kereta", "perahu", "becak", "kuda"], t: ["ke sekolah", "ke pasar", "ke kota", "ke rumah nenek"], x: ["sendok", "roti", "gelas", "pensil"] },
  memasak: { o: ["nasi", "sup", "sayur", "ikan", "telur"], t: ["di dapur", "di warung"], x: ["sepatu", "buku", "bantal", "lampu"] },
  menyapu: { o: ["lantai", "halaman", "kamar", "kelas"], t: ["dengan rapi", "sampai bersih"], x: ["awan", "susu", "bulan", "hujan"] },
  mendengar: { o: ["musik", "lagu", "radio", "suara burung"], t: ["di kamar", "di taman", "di teras"], x: ["piring", "sepatu", "meja", "celana"] },
  menyiram: { o: ["bunga", "tanaman", "rumput"], t: ["di kebun", "di halaman", "di taman"], x: ["buku", "televisi", "roti", "kertas"] },
  membeli: { o: ["sayur", "buah", "baju", "sepatu", "ikan"], t: ["di pasar", "di toko"] },
  mencuci: { o: ["baju", "piring", "mobil", "sepatu"], t: ["di belakang rumah", "di halaman"] },
  menggambar: { o: ["rumah", "gunung", "kucing", "bunga", "mobil"], t: ["di kelas", "di kamar", "di teras"] },
  bermain: { o: ["bola", "boneka", "layang-layang", "kelereng"], t: ["di lapangan", "di taman", "di halaman"] },
  menanam: { o: ["cabai", "mangga", "mawar", "jagung"], t: ["di kebun", "di halaman"] }
};
const KALIMAT_WAKTU = ["setiap pagi", "tadi siang", "kemarin sore", "setiap hari", "hari ini"];
