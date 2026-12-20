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
  3. Nama lengkap "Khairina Mizani", dipecah per kata. Panggilan tetap Karin.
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
- 2026-12-20: Level lanjut (versi `2026.12.20-n`): setelah anak mencapai level 4 di sebuah game, level di atas 4 tertahan sampai game itu dibuka lagi (tanpa menunggu ganti hari). Berlaku juga untuk Balapan Panda. Pengaturan orang tua tetap bisa mengatur level secara manual.
- 2026-12-20: Level dibuat satu untuk semua game (versi `2026.12.20-o`): saat game dibuka, level melanjutkan level terakhir. Aturan tertahan di level 4 berlaku untuk semua game: setelah level 4 tercapai di game mana pun, level di atas 4 tertahan sampai game mana pun dibuka lagi. Pengaturan orang tua: satu pilihan level untuk semua game. Data level lama dibaca sebagai level tertinggi yang pernah dicapai.

## Sudah dites di HP anak
- Balapan Panda, Hitung Ceria, Susun Kata, Tangkap Benda, Kartu Ajaib: dinyatakan aman oleh pemilik (2026-12-16).
- Gambar Hidup: pemilik sudah mencoba di HP anak (2026-12-17). Zoom dan layar penuh dinilai lebih baik (`-j`).

## Belum dikerjakan
- Game 7 "Tulis" (dinding).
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
