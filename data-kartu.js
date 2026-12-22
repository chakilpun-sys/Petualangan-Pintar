// =====================================================================
// DATA GAME 5: KARTU AJAIB
// Tangga materinya ada di game-kartu.js. File ini hanya berisi bahan soalnya:
//   KARTU_GAMBAR, KARTU_PASANGAN, KARTU_PERASAAN, KARTU_URUTAN, KARTU_SIKAP, KARTU_BENTUK
// =====================================================================
// Gambar untuk kartu memori, bayangan, dan pola  [emoji, nama]
const KARTU_GAMBAR = [
  ["🐶", "anjing"], ["🐱", "kucing"], ["🐰", "kelinci"], ["🦁", "singa"], ["🐘", "gajah"], ["🦒", "jerapah"],
  ["🐢", "kura-kura"], ["🐬", "lumba-lumba"], ["🦋", "kupu-kupu"], ["🐌", "siput"], ["🦀", "kepiting"], ["🐙", "gurita"],
  ["🦖", "dinosaurus"], ["🐧", "penguin"], ["🦆", "bebek"], ["🐓", "ayam jago"], ["🐴", "kuda"], ["🦔", "landak"],
  ["🍎", "apel"], ["🍌", "pisang"], ["🍓", "stroberi"], ["🍉", "semangka"], ["🍍", "nanas"], ["🥕", "wortel"],
  ["🚗", "mobil"], ["🚀", "roket"], ["✈️", "pesawat"], ["🚲", "sepeda"], ["⛵", "perahu"], ["🚂", "kereta"],
  ["⚽", "bola"], ["🎈", "balon"], ["🧸", "boneka"], ["🎸", "gitar"], ["☂️", "payung"], ["🔑", "kunci"],
  ["🌳", "pohon"], ["🌻", "bunga"], ["🍄", "jamur"], ["⭐", "bintang"], ["🌙", "bulan"], ["☀️", "matahari"],
  ["👟", "sepatu"], ["🎩", "topi"], ["✂️", "gunting"], ["🪁", "layang-layang"], ["🦉", "burung hantu"], ["🐳", "paus"],
  ["🦩", "flamingo"], ["🐫", "unta"], ["🦘", "kanguru"], ["🦈", "hiu"], ["🦐", "udang"], ["🐿️", "tupai"], ["🦇", "kelelawar"], ["🐊", "buaya"], ["🦜", "burung beo"], ["🐝", "lebah"], ["🐜", "semut"], ["🕷️", "laba-laba"],
  ["🚁", "helikopter"], ["🚜", "traktor"], ["🚢", "kapal"], ["🏍️", "motor"], ["🎺", "terompet"], ["🎻", "biola"], ["🪑", "kursi"], ["🛋️", "sofa"], ["☕", "cangkir"], ["🍦", "es krim"], ["🍔", "burger"], ["🍕", "pizza"],
  ["🌵", "kaktus"], ["🔨", "palu"], ["🔧", "kunci pas"], ["⏰", "jam"], ["📷", "kamera"], ["👓", "kacamata"], ["👗", "gaun"], ["👖", "celana"], ["🪜", "tangga"], ["✏️", "pensil"], ["🍒", "ceri"], ["🍇", "anggur"], ["🌽", "jagung"], ["🏆", "piala"], ["👑", "mahkota"], ["🔔", "lonceng"]
];

// Benda yang cocok / biasa bersama:  [benda, pasangannya, kalimat penjelas, tema] (pengecoh tidak diambil dari tema yang sama)
const KARTU_PASANGAN = [
  ["🪥", "🦷", "Sikat gigi untuk membersihkan gigi.", "mandi"],
  ["🧦", "👟", "Kaus kaki dipakai bersama sepatu.", "pakaian"],
  ["🐝", "🍯", "Lebah membuat madu.", "serangga"],
  ["🐄", "🥛", "Sapi memberi kita susu.", "minum"],
  ["🐔", "🥚", "Ayam bertelur.", "ayam"],
  ["🌧️", "☂️", "Kalau hujan, pakai payung.", "air"],
  ["🔑", "🔒", "Kunci untuk membuka gembok.", "rumah"],
  ["✏️", "📓", "Pensil untuk menulis di buku.", "tulis"],
  ["🐒", "🍌", "Monyet suka makan pisang.", "hewanmakan"],
  ["🐰", "🥕", "Kelinci suka makan wortel.", "hewanmakan"],
  ["🐶", "🦴", "Anjing suka tulang.", "hewanmakan"],
  ["🐱", "🐟", "Kucing suka makan ikan.", "hewanmakan"],
  ["🧼", "👐", "Sabun untuk mencuci tangan.", "mandi"],
  ["🌱", "💧", "Tanaman butuh air.", "air"],
  ["🛏️", "😴", "Tempat tidur untuk tidur.", "malam"],
  ["🎂", "🕯️", "Kue ulang tahun ada lilinnya.", "pesta"],
  ["🐟", "🌊", "Ikan hidup di air.", "air"],
  ["⚽", "🥅", "Bola ditendang ke gawang.", "olahraga"],
  ["🎨", "🖌️", "Kuas untuk melukis.", "tulis"],
  ["🌙", "⭐", "Bulan dan bintang muncul di malam hari.", "malam"],
  ["❄️", "🧤", "Kalau dingin, pakai sarung tangan.", "pakaian"],
  ["🍽️", "🥄", "Makan pakai piring dan sendok.", "makan"],
  ["🐔", "🐥", "Induk ayam dan anak ayam.", "ayam"],
  ["🐼", "🎋", "Panda suka makan bambu.", "hewanmakan"],
  ["🚗", "⛽", "Mobil perlu bensin.", "jalan"],
  ["🧑‍🚒", "🚒", "Petugas pemadam naik mobil pemadam.", "jalan"],
  ["👩‍⚕️", "🩺", "Dokter memakai stetoskop.", "kerja"],
  ["🧑‍🍳", "🍳", "Koki memasak dengan wajan.", "makan"],
  ["🐸", "🪷", "Katak duduk di daun teratai.", "air"],
  ["🐿️", "🌰", "Tupai suka kacang.", "hewanmakan"],
  ["🐦", "🪹", "Burung tinggal di sarang.", "sarang"],
  ["🕷️", "🕸️", "Laba-laba membuat jaring.", "serangga"],
  ["🔨", "🪵", "Palu dan kayu untuk membuat perabot.", "tukang"],
  ["🎣", "🐟", "Pancing untuk menangkap ikan.", "air"],
  ["📷", "🖼️", "Kamera membuat foto.", "gambar"],
  ["🚂", "🛤️", "Kereta berjalan di atas rel.", "jalan"],
  ["✉️", "📮", "Surat dimasukkan ke kotak pos.", "surat"],
  ["🧹", "🗑️", "Disapu, lalu sampahnya dibuang.", "bersih"],
  ["🧑‍🌾", "🌾", "Petani menanam padi.", "tani"],
  ["🧑‍🚀", "🚀", "Astronot naik roket.", "langit"],
  ["🤴", "🏰", "Pangeran tinggal di istana.", "istana"],
  ["🏊", "🩱", "Berenang memakai baju renang.", "air"],
  ["🎤", "🎶", "Mikrofon untuk bernyanyi.", "musik"],
  ["🔥", "🧯", "Api dipadamkan dengan pemadam.", "api"],
  ["🔋", "🔦", "Senter perlu baterai.", "listrik"],
  ["👓", "👀", "Kacamata membantu mata melihat.", "mata"],
  ["🧵", "🪡", "Benang dan jarum untuk menjahit.", "jahit"],
  ["🐪", "🏜️", "Unta hidup di gurun.", "gurun"],
  ["🐧", "🧊", "Penguin hidup di tempat dingin.", "dingin"],
  ["🏥", "🚑", "Ambulans pergi ke rumah sakit.", "kerja"]
];

// Perasaan: [emoji, nama, cerita-cerita singkat]
const KARTU_PERASAAN = [
  ["😀", "senang", ["Adik dapat hadiah ulang tahun.", "Kakak diajak main ke taman.", "Ayah pulang membawa es krim.", "Gambar adik dipajang di kelas.", "Hari ini kita pergi ke pantai."]],
  ["😢", "sedih", ["Balon adik terbang dan hilang.", "Es krim kakak jatuh ke tanah.", "Mainan kesayangan rusak.", "Sahabat kakak pindah rumah.", "Adik tidak boleh ikut pergi."]],
  ["😠", "marah", ["Menara balok adik ditendang teman.", "Mainan kakak direbut tanpa izin.", "Gambar kakak dicoret-coret orang.", "Ada yang menyerobot antrean adik."]],
  ["😨", "takut", ["Ada suara petir yang keras sekali.", "Lampu kamar tiba-tiba mati.", "Adik tersesat di pasar yang ramai.", "Ada anjing besar menggonggong."]],
  ["😴", "mengantuk", ["Sudah malam dan waktunya tidur.", "Adik menguap terus setelah bermain seharian.", "Kakak bangun terlalu pagi, matanya berat."]],
  ["😲", "terkejut", ["Tiba-tiba ada kejutan ulang tahun!", "Ada kucing melompat dari balik pintu.", "Balon meletus tepat di sebelah kakak."]],
  ["🤒", "sakit", ["Badan adik panas dan harus ke dokter.", "Kakak demam dan harus istirahat.", "Kepala adik pusing dan badannya lemas."]],
  ["😋", "lapar", ["Perut kakak berbunyi sebelum makan siang.", "Adik belum makan sejak pagi."]],
  ["🥰", "sayang", ["Ibu memeluk adik sebelum tidur.", "Kakak mengelus kucing kesayangannya."]],
  ["😳", "malu", ["Kakak salah menyebut nama gurunya di depan kelas.", "Celana adik basah kena air di depan teman-teman."]],
  ["😎", "bangga", ["Adik berhasil naik sepeda sendiri.", "Kakak menang lomba menggambar."]]
];

// Urutan kejadian: gambar dari awal sampai akhir, lalu ceritanya
const KARTU_URUTAN = [
  ["🥚 🐣 🐔", "Telur menetas, lalu tumbuh jadi ayam."], ["🌱 🌿 🌳", "Tunas tumbuh, lalu jadi pohon besar."], ["🥚 🐛 🦋", "Telur jadi ulat, lalu jadi kupu-kupu."], ["👶 🧒 🧑 👴", "Bayi, anak-anak, dewasa, lalu kakek."],
  ["🌅 ☀️ 🌙", "Pagi, siang, lalu malam."], ["☁️ 🌧️ 🌈", "Mendung, hujan, lalu muncul pelangi."], ["🛒 🍳 🍽️", "Belanja, memasak, lalu makan."], ["⏰ 🪥 🎒 🏫", "Bangun, sikat gigi, bawa tas, lalu ke sekolah."],
  ["🐄 🥛 🧀", "Sapi memberi susu, susu jadi keju."], ["🌳 🪵 🪑", "Pohon jadi kayu, kayu jadi kursi."], ["🐑 🧶 🧣", "Bulu domba jadi benang, lalu jadi syal."], ["🌾 🍚 😋", "Padi jadi nasi, lalu dimakan."],
  ["📝 ✉️ 📮", "Menulis surat, dimasukkan amplop, lalu dikirim."], ["🧱 🏗️ 🏠", "Batu bata, dibangun, lalu jadi rumah."], ["⚽ 🥅 🏆", "Menendang bola, gol, lalu juara."], ["🌽 🔥 🍿", "Jagung dipanaskan, jadi berondong."],
  ["🌷 🐝 🍯", "Lebah mengambil sari bunga, lalu membuat madu."], ["🏃 🥵 💧", "Berlari, kepanasan, lalu minum."], ["🤒 👩‍⚕️ 💊 😀", "Sakit, ke dokter, minum obat, lalu sembuh."], ["🌱 🌻 🐿️", "Ditanam, berbunga, lalu bijinya dimakan tupai."],
  ["🎁 🎀 🥳", "Hadiah dibungkus, diberi pita, lalu pesta."], ["🧺 🧼 👕", "Baju kotor dicuci, lalu bersih."], ["🎣 🐟 🍽️", "Memancing, dapat ikan, lalu dimakan."], ["🥚 🐣 🐥 🐔", "Telur, menetas, anak ayam, lalu ayam besar."]
].map(([g, c]) => ({ isi: g.split(" "), cerita: c })).filter(x => new Set(x.isi).size === x.isi.length);

// Sikap baik: [kejadian, pilihan baik, pilihan kurang baik, pilihan kurang baik]
const KARTU_SIKAP = [
  ["Temanmu jatuh dan menangis.", "🤝 Menolongnya", "😂 Menertawakan", "🏃 Pergi saja"], ["Kamu tidak sengaja menumpahkan susu.", "🧽 Membersihkan", "🙈 Bersembunyi", "👉 Menyalahkan adik"], ["Teman ingin meminjam krayonmu.", "🖍️ Meminjamkan", "😠 Marah-marah", "🗑️ Membuangnya"],
  ["Kamu diberi hadiah oleh nenek.", "🙏 Bilang terima kasih", "😒 Diam saja", "🏃 Langsung pergi"], ["Mainanmu berantakan setelah bermain.", "🧺 Merapikan", "😴 Ditinggal tidur", "🦶 Menendangnya"], ["Kamu menabrak temanmu tanpa sengaja.", "🙏 Minta maaf", "😂 Tertawa", "🤐 Pura-pura tidak tahu"],
  ["Tanganmu kotor dan kamu mau makan.", "🧼 Cuci tangan", "🍗 Langsung makan", "👕 Lap ke baju"], ["Kamu antre dan ada orang di depanmu.", "🧍 Menunggu giliran", "🏃 Menyerobot", "😭 Berteriak"], ["Ada orang asing mengajakmu pergi.", "🗣️ Bilang tidak, cari Ayah atau Mama", "🚗 Ikut pergi", "🤫 Diam-diam ikut"],
  ["Kamu mau menyeberang jalan.", "👀 Pegang tangan dan lihat kanan kiri", "🏃 Langsung lari", "📱 Sambil main HP"], ["Adik kecil sedang tidur.", "🤫 Bermain pelan-pelan", "🥁 Main drum", "📢 Berteriak"], ["Kamu melihat sampah di lantai.", "🗑️ Membuang ke tempatnya", "🙈 Membiarkan", "🦶 Menendangnya"],
  ["Temanmu sedih karena mainannya rusak.", "🤗 Menghiburnya", "😝 Mengejeknya", "🙉 Tidak peduli"], ["Kamu kalah saat bermain.", "👏 Memberi selamat", "😡 Marah dan merusak", "😭 Tidak mau main lagi"], ["Ibu sedang membawa banyak belanjaan.", "💪 Membantu membawa", "🎮 Terus bermain", "🏃 Lari duluan"],
  ["Kamu menemukan dompet di jalan.", "👮 Memberi tahu orang tua", "🤫 Menyimpannya", "🗑️ Membuangnya"], ["Kompor di dapur sedang menyala.", "🚫 Tidak menyentuhnya", "🖐️ Memegangnya", "🎈 Bermain di dekatnya"], ["Teman baru duduk sendirian.", "👋 Mengajaknya bermain", "🙄 Membiarkannya", "😝 Mengejeknya"]
];

// Warna x bentuk, untuk kotak logika: tiap baris satu warna, tiap kolom satu bentuk (lingkaran, kotak, hati)
const KARTU_BENTUK = [["🔴", "🟥", "❤️"], ["🔵", "🟦", "💙"], ["🟢", "🟩", "💚"], ["🟡", "🟨", "💛"], ["🟣", "🟪", "💜"], ["🟠", "🟧", "🧡"], ["🟤", "🟫", "🤎"], ["⚫", "⬛", "🖤"]];
