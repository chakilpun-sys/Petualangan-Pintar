// KAMUS UCAPAN
// Mengubah cara mesin suara membaca sebuah kata, tanpa mengubah tulisan di layar.
// Format:  "kata": "cara baca",   (kata ditulis huruf kecil semua)
//
// Contoh cara pakai kalau ada kata yang dibaca kurang pas oleh suara pemandu:
//   "sepeda": "sepéda",      // paksa bunyi é
//   "kerete": "kerreta",     // coba beberapa ejaan sampai terdengar pas
//
// Hanya kata utuh yang diganti. Satu huruf (mode huruf hilang) memakai daftar sendiri di app.js.
const UCAP = {
  "karin": "karin",
  "sepeda": "sepéda"
};
