# Riwayat Petualangan Pintar

Satu-satunya sumber kebenaran proyek. Baca file ini dulu sebelum mengubah apa pun.

## Tujuan
Aplikasi edukasi untuk Karin (4 tahun), dibuat pemilik sendiri. PWA (HTML/CSS/JS) di GitHub Pages: https://chakilpun-sys.github.io/Petualangan-Pintar/

## Batasan
- Dikerjakan hanya dari HP pemilik (Itel City 100). Tidak ada laptop.
- Gratis. Tidak menambah layanan berbayar tanpa izin.
- HP anak: iPhone 11 (layar kecil, Safari).
- Game baru hanya ditambah saat pemilik merasa perlu (anak mulai bosan), bukan mengikuti jadwal.
- Setiap keputusan didiskusikan dulu, dikerjakan setelah pemilik setuju.

## Peta tahap
- **Pondasi (sekarang):** semua game yang ada stabil di HP Karin. Tanda selesai: pemilik bilang sudah lolos uji di HP anak.
- **Dinding:** game 7 "Tulis", bertahap:
  1. Tulis huruf dan angka dari ingatan (huruf kecil dan kapital sama-sama diterima).
  2. Tantangan konteks kapital di level akhir.
  3. Nama lengkap anak (dua kata), dipecah per kata. Panggilan tetap Karin.
  4. Bantuan bertingkat (bayangan huruf memudar saat macet) dan layar kecil (satu kata per layar, kotak besar).
  Tanda selesai: Karin bisa main tanpa macet dan pemilik setuju.
- **Atap:** game 8 sampai 10 (tiga slot tersisa). Game 11 berfungsi sebagai pengganti: daftar menu diatur di satu tempat, progres per game memakai id tetap, game lama dicabut dari menu tanpa dihapus dari file.

## Keputusan (berurutan)
- 2026-12-17: Balapan Panda diseimbangkan (lawan setara, hadiah dan hukuman seimbang). Versi `2026.12.17-f`, commit 94f430e.
- 2026-12-17: Balapan Panda: jawaban lewat jalur, kemudi ketuk separuh kiri/kanan layar. Versi `2026.12.17-g`, commit 0a48c92.
- 2026-12-17: Game 6 "Gambar Hidup" dibuat: coret bebas, isi cepat, hapus, tantangan warna, gambar jadi hidup, Koleksiku. Versi `2026.12.17-h`, commit 105297b.
- 2026-12-17: Gambar Hidup: kanvas penuh kotak, dok warna di bawah, tombol selesai melayang, zoom otomatis ke bagian yang ditantang. Versi `-i` (fbc667e) lalu `-j` (b7376bc). Pemilik menilai sudah lebih baik.
- 2026-12-17: Game 7 "Tulis" disetujui sebagai rencana (dinding). Belum dikerjakan.
- 2026-12-20: Riwayat ini dibuat.
- 2026-12-20: Tahap stabilitas dari audit: (1) workflow `ambil-suara` dan `uji-suara` dihapus (60d3b56); (2) pengaman audio, permainan tetap jalan tanpa Web Audio, versi `2026.12.20-k` (81e6f99); (3) service worker: progres hanya untuk file yang tersedia, file gagal dicoba ulang, versi `2026.12.20-l` (7f6d565). Diuji di browser: dengan dan tanpa audio, dan simulasi satu file hilang.
- 2026-12-20: Perbaikan pengaman Service Worker (versi `2026.12.20-m`): satu proses persiapan dalam satu waktu, progres dihitung dari rekor tertinggi (putaran ulang tidak lagi mereset kemajuan), dan jika ada file wajib yang belum ada, layar menjelaskan 'Sebagian permainan belum siap'. Diuji: file hilang (tombol muncul di sekitar 30 detik), file kembali (selesai sendiri), dan kondisi normal. Tahap pondasi berjalan.
- 2026-12-20: Versi `-n` dan `-o` (aturan tahan di level 4, level bersama) DIBATALKAN karena itu karangan, bukan permintaan pemilik. Kode kembali seperti `-m`, diterbitkan sebagai `2026.12.20-p`. Permintaan sebenarnya: level tersimpan per game, dan saat game dibuka lagi kapan pun, lanjut dari level terakhir game itu. Belum dikerjakan; menunggu kesepakatan.
- 2026-12-20: Game 7 "Tulis" dibangun (versi `2026.12.20-s`), atas persetujuan pemilik. Menulis huruf, angka, kata bergambar, nama panggilan, nama lengkap (dua kata, satu kata per layar), dan tantangan huruf pertama kapital. Kotak tulis besar, tombol hapus/intip/selesai di luar kotak. Contoh kecil di atas (level awal selalu terlihat, tengah sekilas, akhir hanya lewat tombol mata). Bayangan bantuan memudar masuk saat macet (7/10/14 detik menurut level) atau setelah 2 kali gagal; setelah 6 kali gagal diterima agar anak tidak terjebak. Tanpa tanda salah yang keras. File: `data-tulis.js` (bentuk huruf berupa garis, level) dan `game-tulis.js`. Penilaian memakai bentuk, bukan pengenalan tulisan: bentuk anak dan bentuk huruf sama-sama diskalakan lalu dibandingkan, dan huruf diminta harus termasuk yang paling mirip. Simulasi 432 tulisan berguncang: diterima 96% (guncangan sedang), huruf salah ikut diterima sekitar 3%, coretan acak sekitar 3%. Keterbatasan: huruf kecil dan kapital yang bentuknya sama (c, o, s, v, w, x, z) tidak bisa dibedakan, jadi tantangan kapital hanya memakai nama berawalan K, M, A. Belum dites dengan jari anak di HP Karin; angka batas penilaian (`TOL`, `MIN_COV`, `MIN_PRE`, `MARGIN` di game-tulis.js) mungkin perlu disetel setelah dites.
- 2026-12-20: Gambar Hidup diperbanyak (versi `2026.12.20-r`): 6 gambar baru dengan sistem kunci. Urutan: Ikan, Kupu-kupu, Mobil (terbuka); Kura-kura (butuh 2 ikan), Burung (2 kupu-kupu), Bus (2 mobil); Ikan Hias (3 ikan + 1 kura-kura), Kupu-kupu Cantik (3 kupu-kupu + 2 burung), Mobil Balap (3 mobil + 2 bus). Hitungan gambar selesai disimpan terpisah dari Koleksiku (kunci `pp_gambar_hitung_v1`, data lama dihitung dari koleksi yang ada). Gambar terkunci tampil pudar dengan gembok dan hitungan seperti 🐟 1/2; mengetuknya membacakan syaratnya. Saat syarat terpenuhi muncul kabar gambar baru. Dunia hidupnya memakai gaya yang sama (berenang, terbang, berjalan). Belum dites di HP anak.
- 2026-12-20: Balapan Panda (versi `2026.12.20-q`): naik dan turun level hanya dari jawaban benar (naik jika benar 70% ke atas, turun setelah 2 balapan dengan benar di bawah 50%), tidak lagi dari posisi balap. Angka batas sama seperti sebelumnya. Piala dan bintang tetap dari hasil balap. Atas arahan pemilik: 'kamu atur aja'.
- 2026-12-22: Sistem pulau (versi `2026.12.22-a`), disepakati pemilik supaya level tidak perlu ditambah manual dan game bisa dipakai sampai anak besar. Percobaan di Hitung Ceria dulu; game lain menyusul kalau berhasil. Susunan: Pulau, Level, Soal (5 level per pulau, 5 soal per level). Level dan pulau terkunci berurutan. Soal yang sempat salah diulang di akhir level. Selesai level = checkpoint dan keterangan berhasil; level tidak turun. Layar: peta pulau, daftar level, contoh materi baru, soal, berhasil. Mulai dari Pulau 1 (keputusan pemilik), bintang dan stiker tetap. Stiker emas di game ini diberikan saat pulau tamat.
  - File: `pulau.js` (mesin bersama), `data-angka.js` (tangga materi dan bank cerita), `game-angka.js` (pembuat dan penampil soal). Menambah materi = satu blok di `ANGKA_MATERI`.
  - Materi (nomor pulau berubah di `-b`, lihat catatan berikutnya).
  - Pemeriksa otomatis: `python3 uji/periksa-angka.py` (120.000 soal dihitung ulang, soal kembar, soal keluar layar).
  - Menu utama: kartu game tidak lagi gepeng setelah ada 7 game (tulisan level sempat terpotong).
- 2026-12-22: Audit menyeluruh Hitung Ceria sebelum tes anak (versi `2026.12.22-b`), atas permintaan pemilik, dengan arahan "ini juga game, belajar dengan menyenangkan".
  - Belajar: gambar bantuan memudar di paruh akhir tiap materi (tombol "Lihat gambar", muncul lagi saat salah atau soal diulang). Bandingkan angka besar kini 3 pilihan. Soal "tambah berapa" punya tempat kosong. Jeda 0,9 detik setelah salah.
  - Materi dilengkapi sampai lingkup SD: Kenal Angka 1-2, Tambah Kurang 10 3-4, 20 5-6, Puluhan 7-8, Tambah Kurang 100 9-11, Setengah dan Seperempat 12, Perkalian 13-15, Pembagian 16-18, Ratusan dan Ribuan 19-22, Pecahan 23-26, Desimal 27-28, Persen 29-30, Campuran 31 dan seterusnya.
  - Permainan: tiap pulau punya teman hewan yang diselamatkan (30 hewan), panggung perjalanan Panda (8 tema), level 5 membuka 5 gembok, bentuk tombol jawaban berganti tiap level, peti hadiah diketuk sendiri.
  - Ketahanan: simpanan rusak tidak mengunci game. Uji ketuk acak lebih dari 9.000 ketukan: tidak macet, tidak error, sekitar 800 ketukan per level kalau asal menebak.
  - Belum diputuskan: mengulang level lama masih memberi bintang penuh.
- 2026-12-22: Peta laut bergulir (versi `2026.12.22-c`), sesuai bayangan pemilik. Pulau 1 paling bawah, makin maju makin ke atas, pulau terkunci tertutup awan, Panda berlayar saat pulau tamat. Ketuk pulau = masuk pulau: jalan setapak 5 level menuju kandang teman. Seluruh layar Hitung Ceria mengikuti 8 dunia (laut, hutan, pantai, gunung, salju, gurun, langit, malam). Gambar SVG di `pulau-gambar.js`, tanpa file gambar. Progres tidak berubah. Menu utama disesuaikan terakhir (keputusan pemilik).
- 2026-12-22: Soal per level dinaikkan dari 5 menjadi 10 (versi `2026.12.22-d`), permintaan pemilik karena 5 terlalu cepat habis. Satu pulau = 50 soal.
- 2026-12-22: Gambar Hidup diperluas (versi `2026.12.23-a`): 6 dunia (Akuarium, Taman Bunga, Kota, Peternakan, Safari, Luar Angkasa), 30 gambar dari 4 sampai 14 bagian, kunci bertingkat per dunia. Tiap gambar punya cara gerak sendiri (keluhan pemilik: ayam terbang seperti kupu-kupu). Satu dunia diisi koleksi sekelompok saja (yang tempat dan perilakunya cocok, misal ikan dan penyu di akuarium), maks 8; antar dunia tidak dicampur (ditegaskan pemilik). Data di `data-gambar.js`. Gambar yang pernah diwarnai tidak pernah terkunci lagi.
- 2026-12-22: Aturan stiker (diserahkan pemilik): harga telur 10 naik pelan sampai 40 bintang (dulu maksimal 12). Mengulang level pulau yang sudah selesai hanya memberi 1 bintang. Bintang tantangan mewarnai hanya untuk 3 kali pertama tiap gambar.
- 2026-12-22: Rencana game lain disetujui pemilik: tiap game punya dunia sendiri (contoh pemilik: kebun binatang, pulau diganti kandang ayam, kelinci, kambing, dst), semua mulai dari awal, satu mesin pulau. Urutan: Susun Kata, Tulis, Tangkap Benda, Kartu Ajaib, Balapan, lalu menu utama.
- 2026-12-22: Klakson di dunia Kota memakai bunyi klakson, bukan suara narator (versi `2026.12.23-b`, permintaan pemilik). Bus, pemadam, dan kereta punya bunyi sendiri (`PP.klakson` di inti.js).
- 2026-12-22: Toko Lukisan Panda (versi `2026.12.23-c`), ide pemilik, rincian diserahkan ke Claude. Batas 8 gambar per dunia; kalau penuh harus menjual satu sebelum mewarnai lagi, tidak ada gambar yang hilang sendiri. Harga 1 bintang kalau baru sebagian diwarnai, 1-5 sesuai tingkat kalau semua bagian diwarnai. Jual butuh dua ketukan. Kesayangan paling banyak 2 per dunia dan tidak bisa dijual. Menjual tidak mengurangi hitungan kunci.

### 2026.12.23-d: mesin dunia bisa berganti tema, Susun Kata jadi kebun binatang
- User: "ya, lanjutkan semuanya aja kamu yang atur". Dirilis per game supaya masalah mudah dilacak.
- `pulau-gambar.js` sekarang berisi 6 dunia (`PP.dunia`): laut, kebun, buku, awan, angkasa, arena. Tiap dunia punya sebutan, warna, hewan, kendaraan, dan kalimat sendiri. `pulau.js` menerima `dunia` dan `soal` (jumlah soal per level).
- Susun Kata mulai dari awal: kandang ayam, kelinci, kambing, dst (30 hewan). Level 5 memberi makan hewannya. Materi: huruf vokal, huruf besar-kecil, suku kata, huruf hilang, membaca, mengeja, dikte, kelompok kata, lawan/persamaan kata, menyusun kalimat, membaca cerita, lalu campuran tanpa habis.
- Bank kata 172 -> 640-an kata, ditambah kalimat dan cerita yang dirakit otomatis. Suku kata dipisah otomatis (`pisahSuku`), jadi menambah kata cukup menulis katanya di `data-kata.js`.
- Diuji: 30.000 soal tanpa salah, robot memainkan 28 level dari kandang 1 sampai 60, ketukan acak, simpanan rusak, layar kecil. Uji: `uji/kata.py`, `uji/robot.py`.

### 2026.12.23-e: Tulis jadi dunia buku
- 5 tulisan per level. Materi: huruf & angka mudah, huruf kecil, kata pendek, nama, huruf besar, angka puluhan, kata bergambar, nama lengkap, tulis jawaban hitungan, awal huruf besar, dikte, kata panjang, kalimat, campuran tanpa habis.
- Contoh materi baru digambar pelan-pelan garis demi garis. Dibantu bayangan = tetap maju, tapi tanpa bintang.
- Diuji: 33.750 soal, robot menulis 32 level sampai buku 60 dengan goresan sungguhan, layar kecil. Uji: `uji/tulis.py`.

### 2026.12.23-f: Tangkap Benda jadi negeri awan
- 10 soal per level. Materi: kelompok, warna, besar-kecil, kelompok baru, pilah ke keranjang, sifat, ambil sesuai jumlah, bukan/tidak, mengurutkan ukuran asli, dua ciri, aturan rahasia, tiga ciri, campuran tanpa habis (benda jatuh makin cepat).
- Misi dirakit otomatis dari `KATEGORI_CIRI` (sekitar 119 kalimat misi). Benda yang meragukan tidak pernah dimunculkan (dulu apel dianggap salah untuk "makanan", balon merah salah untuk "merah"). Fungsi `pastiCiri` juga dipakai soal kelompok di Susun Kata.
- Benda bertambah menjadi sekitar 270. Diuji: 27.000 soal tanpa salah, robot memainkan 20 level, layar kecil, ketukan acak. Uji: `uji/tangkap.py`.

### 2026.12.23-g: Kartu Ajaib jadi luar angkasa
- 5 ronde per level. Baru: apa yang hilang, kartu sahabat, urutan kejadian, pola angka, sikap baik, ikuti urutan, kartu pintar (jumlah, kata, hitungan), kotak logika. Lama: kartu kembar, bayangan, pola, sahabat benda, perasaan (11 perasaan). Akhirnya campuran tanpa habis.
- Pengecoh "sahabat benda" tidak lagi diambil dari tema yang sama (dulu bisa ada dua jawaban yang masuk akal).
- Diuji: 25.000 soal tanpa salah, robot memainkan 32 level, layar kecil. Uji: `uji/kartu.py`.

### 2026.12.23-h: Balapan Panda jadi dunia arena, dan revisi soal huruf di Tulis
- User: "soal tulis yang huruf ga usah di tulis, jadi narator bilang tulis huruf e, tulisan soalnya: tulis hurufnya". Tulisan soal sekarang "Tulis hurufnya!" (huruf besar: "Tulis huruf besarnya!"), hurufnya hanya disebut narator. Contoh kecil di atas kotak tetap ada di awal materi, lalu hilang bertahap.
- Balapan: satu level = satu balapan, level 5 = final (72 detik, 6 soal). Lulus kalau jawaban benar minimal 60%; juara hanya menentukan piala dan bintang. Main ulang arena lama tidak menambah piala.
- 14 materi dari warna sampai pembagian, lalu campuran tanpa habis. Pemandangan mengikuti arena, langit siang/senja/malam berganti tiap 5 arena, lawan bergantian (6 hewan), kecepatan naik pelan sampai batas aman.
- Diuji: 13.500 soal tanpa salah, 6 balapan penuh dengan pengemudi otomatis (pintar dan sengaja salah). Uji: `uji/balap.py`.

### 2026.12.23-i: menu utama jadi satu peta besar
- Laut (Hitung Ceria), daratan (Balapan, Susun Kata, Gambar Hidup), kota buku (Tulis), awan (Tangkap Benda), angkasa (Kartu Ajaib), semua terhubung jalan. Gambar tiap tempat mengikuti pulau/kandang/planet yang sedang dimainkan. Panda berdiri di game terakhir (`terakhir` di simpanan) dan berlari ke game yang dipilih.
- Letak tempat ada di `PETA_MENU` (inti.js). Game pengganti yang belum punya tempat memakai `CADANGAN`.
- Stiker emas 45 -> 120, karena sekarang 6 game memberi stiker emas tiap satu tempat tamat. Urutan stiker lama tidak diubah.
- Diuji: pembaruan dari 23-c (bintang, stiker, dan Pulau 5 tetap ada), alur lengkap, galeri, toko, klakson, ketukan acak, simpanan rusak, layar kecil.

### 2026-12-22: halaman uji suara (`uji-suara/`, terpisah dari game, versi game tidak berubah)
- Temuan pemilik di iPhone: Damayanti biasa bergelombang, Damayanti (Ditingkatkan) bagus. Game terdengar sama dengan yang biasa, jadi kemungkinan Safari hanya memberi versi biasa (Apple: Web Speech hanya memberi suara bawaan).
- Halaman uji: A suara yang dipakai game, B tanpa menunjuk suara, C tiap suara Indonesia yang terlihat Safari beserta ID-nya, contoh Piper (`id_ID-news_tts-medium`, 63 MB) dan 10 suara Supertonic 3 (int8 sekitar 145 MB), dan uji kelancaran Piper langsung di HP.
- Cek pengenal suara: Piper menyebut huruf "e" dengan benar tapi "Hore" terdengar "Hari"; Supertonic bagus untuk kalimat, tapi huruf tunggal "e" sering tidak jelas.
- 2026-12-23: di iPhone pemilik, link ini membuka game lama tanpa gaya. Penyebab: service worker membalas semua navigasi dengan `index.html`. `sw.js` sekarang membiarkan `/uji-suara/` lewat langsung dari internet. Diuji dari dua versi lama: muncul paling lambat di pembukaan kedua.
- Terbukti di iPhone pemilik: Safari hanya memberi `com.apple.voice.compact.id-ID.Damayanti`. Tanpa menunjuk suara (B) malah hancur. Gelombang tidak bisa diperbaiki selama memakai suara iPhone.
- Pemilik: sebagian suara baru enak, tapi huruf "e" tidak disebut dan "hebat" dibaca seperti "e" di "selalu". Supertonic membaca benar kalau ditulis dengan tanda kamus (é, bé, èm, hébat, horé). Versi 2 lima suara perempuan dipasang di halaman uji. Kalau dipakai, game butuh daftar kata ber-é dan nama huruf.
- 2026-12-23: pemilik memilih Super 1 ("paling oke walau tidak presisi banget"). Ditambah uji kelancaran Super 1 langsung di HP (`uji-suara/super.js`, Web Worker, 145 MB dari Hugging Face). Di server uji: mode cepat (4 langkah) 2,1-3,4 detik per kalimat, mode halus (8 langkah) 2,7-7,2 detik. Kalau di iPhone juga lambat, jalan lain: ucapan direkam lebih dulu jadi file suara.
- 2026-12-23: Super 1 di iPhone 1,7-3,4 detik (cepat) dan 3-5,9 detik (halus) per kalimat: terlalu lambat. Pintasan "Buat Audio Lisan dari Teks" dengan Damayanti (Ditingkatkan) hasilnya tetap versi biasa. Apple memang membatasi suara untuk web (WebKit 203689).
- Disepakati: rekam dulu dengan Gemini TTS (gratis, `gemini-3.8-flash-tts`, proyek Google terpisah dari studio, secret `GEMINI_API_KEY`). Alur `rekam-suara.yml` + `rekam/rekam.js`, dijalankan manual, hasil berupa artifact. Contoh 5 suara perempuan dipasang di halaman uji.
- Simulasi: lima tempat pertama di lima game memakai sedikitnya 2.000 kalimat berbeda (belum termasuk Balapan dan sebagian ucapan benar/salah).
- Menunggu pilihan pemilik. Folder ini sementara; minta izin pemilik sebelum menghapusnya.

### 2026-12-23: narator rekaman (`2026.12.23-j`)
- Pemilik mendengar 5 contoh suara Gemini: Aoede salah di huruf "e", pilihannya Leda atau Laomedeia dan minta dipilihkan (enak didengar dan rapi saat dipotong). Dipilih **Laomedeia**: nadanya lebih stabil antar kalimat, 39 dari 40 kalimat uji terpotong bersih.
- Kuota gratis ternyata 10 permintaan per hari per model. Satu permintaan diisi 60 kalimat, jadi sekitar 600 kalimat per hari.
- `suara.js`: pemutar rekaman. Rekaman diputar hanya kalau semua kalimat dalam satu ucapan sudah ada; kalau belum, dibaca Damayanti seperti biasa. Kalimat yang variasinya terlalu banyak dipecah jadi kalimat pendek ("wortel bukan buah" -> "Itu wortel. Bukan buah.").
- `rekam/daftar.py` -> `rekam/daftar.json`: sekitar 6.300 kalimat, urut dari yang paling sering. `rekam/harian.py` + `.github/workflows/rekam-harian.yml`: tiap hari 15.37 WIB merekam, memotong, memeriksa tiap kalimat dengan pengenal suara, menyimpan ke `suara/`. Yang tidak cocok diulang hari berikutnya (paling banyak 4 kali).
- `sw.js`: rekaman disimpan di simpanan sendiri (`pp-suara`), tidak terhapus saat versi game berganti, jalan tanpa internet.
- Materi atau kalimat baru di game: jalankan `python3 rekam/daftar.py` lalu commit `rekam/daftar.json`; sisanya otomatis.

### 2026-12-23 (sore): cicilan pertama dan pembenahan perekam
- Jadwal pertama jalan (GitHub mulai telat 45 menit, wajar): 10 permintaan, 538 kalimat baru, total 648 setelah 3 dibuang.
- Dibuang untuk direkam ulang: "Bukan A" (vokalnya jadi "eu"), "Tangkap yang berwarna oranye" dan "Pulau 8" (ujung terpotong karena kalimat terakhir di rekaman).
- Perekam dibenahi: kalimat penutup yang tidak dipakai di akhir tiap permintaan; pemeriksa warna vokal untuk huruf A, I, U, E, O; pendapat kedua dari Whisper turbo untuk kata pendek yang salah dikenali ("Daun" terdengar "Down"), supaya kata yang sebenarnya benar tidak terus ditolak. Ditambah penyama ejaan bunyi (Clip = klip, konggang = kungkang). Total sore ini 690 kalimat.

### 2026.12.23-k: narator dikeraskan, contoh huruf di Tulis disembunyikan
- Pemilik melihat Karin main: suara rekaman kalah lantang dari Damayanti. Diukur: musik sudah turun saat narator bicara (sekitar 20 dB di bawah suara), penyebabnya rekaman terlalu pelan. Dibuat jalur `naratorBus` sendiri, naik sekitar 6,5 dB, puncak tetap di bawah batas pecah. Rekaman tidak perlu diulang.
- Tulis: contoh huruf di atas kotak tidak tampil lagi untuk soal huruf; muncul sebentar hanya lewat tombol mata.
- Temuan, menunggu persetujuan pemilik: coretan asal lolos di Tulis karena percobaan ke-6 selalu diloloskan; Balapan simulasi arena 1 dengan 90% jawaban benar = 98% juara 1 dan 91% waktu di depan; menu utama diminta jadi ikon besar geser kiri kanan.

### 2026.12.23-l: korsel di menu utama, koreksi Tulis, persaingan Balapan
- Disetujui pemilik setelah melihat Karin main.
- **Menu utama:** peta besar diganti korsel geser kiri kanan (tanpa ujung). Game di tengah besar, tetangganya mengecil, memutar, memudar. Narator menyebut nama game yang ada di tengah setelah gesernya mereda. Latar mengikuti dunia game itu. Kode: `korsel` di `inti.js`, gaya `kr-*`.
- **Tulis:** lulus otomatis di percobaan ke-6 dihapus. Coretan ditolak (panjang garis lebih dari 2,4 kali bentuk huruf, atau kelebihan 5 garis lebih). Tulisan yang terlalu gemuk atau kurus dicocokkan lagi setelah lebarnya disesuaikan, angka 0 boleh bulat. Contoh angka disembunyikan, narator tetap menyebut angkanya. Simulasi: coretan melingkar, spiral, acak 0% lolos; tulisan bergoyang 94-100% lulus; salah huruf 0,8%.
- **Balapan:** lawan menempel dan bergantian menyalip, posisi akhir ditentukan setelah soal terakhir dari nilai jawaban ditambah undian (`lawanJalan`, `PAR`, `TAJAM`, `NASIB`). Simulasi juara 1: jawab 95% benar 68%, 80% benar 42%, 60% benar 19%, asal 5%. Sebelumnya 98% dan 91% waktu di depan. Lulus level tetap hanya dari jumlah jawaban benar.
- Diperbaiki sekalian: soal lawan kata di Balapan bisa punya dua pilihan sama ("dalam, dalam").
- `rekam/daftar.py`: kalimat baru ditambahkan, kalimat dari hitungan lama tidak hilang.

### 2026.12.23-m: Gambar Hidup, warna yang benar tidak ditandai lagi
- Permintaan pemilik: setelah narator menyebut warna, tombol warna yang benar dulu berdenyut. Sekarang tidak; anak mencari sendiri. Garis tepi jingga pada bagian yang harus diwarnai tetap ada.
- Pengamatan pemilik: Karin hanya memakai Isi, kuas (Coret) tidak pernah. Isi jangan dihilangkan. Usulan kuas hias menunggu persetujuan.

### 2026.12.23-n: kuas hias di Gambar Hidup
- Disetujui pemilik. Karin selalu memakai Isi, jadi kuas tidak lagi bersaing dengan Isi: tombol Coret diganti **Hias** dengan 5 kuas (pelangi, bintang, polkadot, garis-garis, biasa). Alat awal sekarang Isi.
- Setelah semua soal warna selesai: "Yuk hias gambarmu!" dan kuas pelangi langsung terpilih. Tidak ada benar salah, boleh langsung selesai.
- Pelangi berwarna sendiri; kalau anak memilih warna saat memakai pelangi, berganti ke kuas biasa. Bintang, polkadot, garis diberi putih supaya kelihatan di atas warna yang sama.
- Simpanan: gambar yang penuh hiasan disimpan sebagai JPEG (sekitar 21 ribu huruf, PNG bisa 80 ribu), supaya 48 gambar tetap muat dan tidak ada yang terhapus. `l` = semua bagian diwarnai (untuk harga di toko).
- `rekam/daftar.py`: kalimat Gambar Hidup ternyata belum masuk daftar rekaman, sekarang masuk. "Warnai badan dengan warna kuning" direkam sebagai "Warnai badan! Pakai warna kuning!".

### 2026.12.23-o: game 8, Warung Panda
- Disetujui pemilik ("bagus, kerjakan, tapi jangan asal jadi"). Main jual beli: pembeli datang, menyebut pesanan, Karin mengambil barang ke keranjang, lalu ketuk centang untuk memberikan. Barang di keranjang bisa diketuk untuk dikembalikan. Tidak ada batas waktu.
- Dunia **pasar** (Toko 1, 2, 3, ...): 11 toko (buah, mainan, kue, sayur, alat tulis, warung makan, baju, musik, dapur burger, kedai es krim, kedai sate buah). 6 pembeli per level, 5 level per toko, 25 toko bermateri lalu campuran tanpa habis.
- Tangga: ambilkan satu, berapa banyak, dua macam, tambah & kurangi, ingat pesanan, memasak berlapis, baca pesanan, kenal uang, jumlah harga, uang kembalian, pasar ramai.
- Saat salah, pembeli bilang apa yang kurang ("Apel masih kurang. 3 apel."), salah dua kali gambar pesanan diperlihatkan. Selama pembeli bicara, mengambil barang hanya berbunyi ting supaya pesanannya tidak terpotong. Kalau suara dimatikan, pesanan selalu bergambar.
- File: `data-warung.js` (barang, harga, toko, materi), `game-warung.js`, dunia `pasar` di `pulau-gambar.js`, gaya `wp-*`. Barang baru = satu baris di `WARUNG_BARANG`.
- Uang digambar sendiri (warna mirip rupiah, bergambar panda), bukan gambar uang asli.
- Diuji: 18.000 pesanan diperiksa aturannya, robot main sampai tamat di 40-an level (benar, salah, ragu), ketuk acak, layar 320 sampai 414, pembaruan dari versi -n (bintang tetap), tanpa internet. Belum dites di iPhone Karin.
- Pelajaran: `PP.sample(pool, 0)` mengembalikan satu benda, bukan kosong. Ketahuan dari gambar layar (materi "satu barang" memberi dua barang), bukan dari uji aturan.
- `rekam/daftar.py`: kalimat Warung Panda masuk; kalimat yang sangat jarang tidak dibawa terus. Total sekitar 8.700 kalimat.

### 2026-12-24: rekaman hari kedua
- 586 dari 600 kalimat lulus, total 1.276. Pemeriksa sudah stabil, jadi pemeriksaan harian dihentikan.
- Urutan rekaman diubah: 681 kalimat yang dipakai di dua tempat pertama semua game didahulukan (Balapan tadinya 0% di arena 1).
- Kata berakhiran "el" (apel, wortel) sering tertulis "apa"/"warta" oleh pengenal suara. Belum pasti rekamannya yang salah; minta pemilik mendengarkan.

### 2026-12-24 (malam): nama lengkap anak dihapus dari catatan ini
- Disetujui pemilik, karena repo ini publik. Hanya dokumen, versi game tidak berubah. Jangan menulis nama lengkap anak di catatan lagi.
- Namanya masih ada di `data-tulis.js`, `game-tulis.js`, `rekam/daftar.json` (dipakai game Tulis dan rekaman narator), dan di riwayat commit lama. Belum diputuskan pemilik. (Kode dan daftar rekaman dibereskan 2026-12-26, lihat di bawah.)

### 2026.12.26-a: nama lengkap anak pindah ke Pengaturan
- Disetujui pemilik. Nama lengkap diketik sekali di Pengaturan, hanya tersimpan di HP itu (`fullName` di simpanan, dibaca lewat `PP.fullName()`). Tidak ada lagi di kode maupun `rekam/daftar.json`. Kalimat yang menyebutnya dibaca suara HP, tidak direkam.
- Kalau belum diisi, soal nama lengkap diganti menulis nama panggilan, jadi game tetap jalan.
- Hanya huruf a-z yang dipakai (tanda petik dan aksen dibuang), boleh lebih dari dua kata.
- Diuji di browser: kosong, terisi, isian aneh, pembaruan dari simpanan lama (bintang dan buku tetap), layar 320 dan 414, robot menulis 32 level. Belum dites di iPhone Karin.
- Masih ada: nama lengkap di riwayat commit lama. Membersihkannya berarti menulis ulang seluruh riwayat repo; belum diputuskan.

### 2026-12-26: kabar pemilik dan rekaman hari ketiga
- Pemilik: Warung Panda, menu geser, Balapan, dan kuas Hias "sudah bagus". Kata "apel" di Toko Buah terdengar baik.
- Rekaman 25 Des: 587 dari 600 lulus, total 1.863 dari 8.668 kalimat. Dari 700 kalimat teratas tinggal 90.

## Sudah dites di HP anak
- Balapan Panda, Hitung Ceria, Susun Kata, Tangkap Benda, Kartu Ajaib: dinyatakan aman oleh pemilik (2026-12-16).
- Gambar Hidup: pemilik sudah mencoba di HP anak (2026-12-17). Zoom dan layar penuh dinilai lebih baik (`-j`).
- Warung Panda, menu geser, Balapan dengan lawan menempel, kuas Hias (`2026.12.23-o`): dinilai "sudah bagus" oleh pemilik (2026-12-26).

## Belum dikerjakan
- Tema menu utama mengikuti dunia pulau: dikerjakan terakhir, setelah semua game.
- Sistem pulau untuk game selain Hitung Ceria: menunggu hasil percobaan.
- Game 7 "Tulis": sudah dibangun (`-s`), menunggu tes di HP Karin.
- Game 8 sampai 10 (atap).
- Tombol zoom manual di Gambar Hidup: sengaja tidak dibuat.
- Aplikasi Android (APK): rencana lama, belum masuk tahap.

## Audit (2026-12-20)
Dilakukan membaca repo, tanpa mengubah kode. Hasil ini referensi, bukan perintah.
- **Baik:** versi konsisten (`2026.12.17-j`), `sw.js` memuat semua file game dan data, tidak ada kunci API atau sandi di kode aplikasi, koleksi Gambar Hidup dibatasi 12 gambar.
- **Dibenahi (2026-12-20):** folder sisa jalur suara (`suara-mentah`, `uji-suara`, `suara-sumber`, `uji-suara.html`) dihapus dari repo. Riwayatnya tetap ada di git. Repo ini publik lewat GitHub Pages, dan folder itu berisi tautan ElevenLabs yang sudah kedaluwarsa.
- **Perlu diperhatikan:** nama game di catatan lama "Gambar Jadi Hidup", di menu "Gambar Hidup". Pengujian di HP anak untuk versi `-f` sampai `-j` masih berupa laporan lisan. Mulai sekarang setiap versi dicatat "dites di HP anak: ya/belum".
- **Catatan teknis:** `three.min.js` (r152) memunculkan peringatan deprecated di konsol. Tidak mengganggu sekarang.

## Cara kerja
- Setiap perubahan: uji di browser, naikkan versi di `inti.js`, commit, push, lalu catat di bagian Keputusan.
- Pemilik mengetes di HP anak, lalu melapor di chat.
- Versi baru terpakai setelah aplikasi dibuka dua kali (alur update sw.js).
