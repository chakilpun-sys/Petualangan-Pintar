// =====================================================================
// DATA GAME 7: TULIS
// 1) TULIS_GLYPH : bentuk huruf dan angka sebagai garis (bukan font), supaya
//    penilaian dan bayangan bantuan sama di semua HP. Satu huruf bisa punya
//    beberapa bentuk (misalnya "a" satu lantai dan dua lantai); bentuk pertama
//    dipakai sebagai bayangan. Garis dipisah tanda |. Perintah: M L H V Q Z.
// 2) TULIS_LEVEL : isi tiap level.
//      huruf       : menulis satu huruf   (set = huruf yang boleh muncul)
//      angka       : menulis satu angka   (maks = angka terbesar)
//      kata        : menulis kata bergambar (min, maks = panjang kata)
//      namaKarin   : menulis nama panggilan
//      namaLengkap : menulis "Khairina" lalu "Mizani", satu kata per layar
//      kapital     : menulis nama dengan huruf pertama HURUF BESAR
//    ref (cara contoh ditampilkan):
//      tampil  = contoh selalu terlihat
//      sekilas = contoh terlihat sebentar lalu hilang
//      ingatan = contoh tidak ditampilkan (tombol mata untuk mengintip)
// =====================================================================
const TULIS_GLYPH = {
  // ---- huruf kapital ----
  A: ["M5 100 L30 0 L55 100|M14 66 L46 66"],
  B: ["M8 0 V100|M8 0 H34 Q56 0 56 24 Q56 48 34 48 H8|M8 48 H38 Q60 48 60 74 Q60 100 38 100 H8"],
  C: ["M56 18 Q46 0 30 0 Q4 0 4 50 Q4 100 30 100 Q46 100 56 82"],
  D: ["M8 0 V100|M8 0 H28 Q58 0 58 50 Q58 100 28 100 H8"],
  E: ["M52 0 H8 V100 H52|M8 48 H44"],
  F: ["M52 0 H8 V100|M8 48 H44"],
  G: ["M56 18 Q46 0 30 0 Q4 0 4 50 Q4 100 30 100 Q56 100 56 56 H32"],
  H: ["M8 0 V100|M52 0 V100|M8 50 H52"],
  I: ["M30 0 V100", "M30 0 V100|M16 0 H44|M16 100 H44"],
  J: ["M40 0 V70 Q40 100 20 100 Q4 100 4 80"],
  K: ["M8 0 V100|M52 0 L8 56|M24 38 L54 100"],
  L: ["M8 0 V100 H52"],
  M: ["M6 100 V0 L30 60 L54 0 V100"],
  N: ["M8 100 V0 L52 100 V0"],
  O: ["M30 0 Q4 0 4 50 Q4 100 30 100 Q56 100 56 50 Q56 0 30 0Z"],
  P: ["M8 100 V0 H32 Q56 0 56 26 Q56 52 32 52 H8"],
  Q: ["M30 0 Q4 0 4 50 Q4 100 30 100 Q56 100 56 50 Q56 0 30 0Z|M36 76 L58 104"],
  R: ["M8 100 V0 H32 Q56 0 56 26 Q56 52 32 52 H8|M30 52 L54 100"],
  S: ["M52 16 Q44 0 28 0 Q6 0 6 22 Q6 40 30 48 Q54 56 54 76 Q54 100 28 100 Q10 100 4 84"],
  T: ["M4 0 H56|M30 0 V100"],
  U: ["M8 0 V64 Q8 100 30 100 Q52 100 52 64 V0"],
  V: ["M4 0 L30 100 L56 0"],
  W: ["M2 0 L16 100 L30 40 L44 100 L58 0"],
  X: ["M6 0 L54 100|M54 0 L6 100"],
  Y: ["M4 0 L30 50 L56 0|M30 50 V100"],
  Z: ["M6 0 H54 L6 100 H54"],
  // ---- angka ----
  0: ["M30 0 Q8 0 8 50 Q8 100 30 100 Q52 100 52 50 Q52 0 30 0Z"],
  1: ["M16 24 L34 0 V100", "M30 0 V100", "M16 24 L34 0 V100|M16 100 H52"],
  2: ["M8 24 Q10 0 30 0 Q52 0 52 26 Q52 46 8 100 H54"],
  3: ["M8 10 Q18 0 30 0 Q52 0 52 24 Q52 46 26 48 Q54 50 54 74 Q54 100 28 100 Q12 100 4 88"],
  4: ["M44 100 V0 L4 70 H58", "M8 0 L6 56 H56|M44 0 V100"],
  5: ["M50 0 H12 L8 46 Q16 40 30 40 Q54 40 54 70 Q54 100 28 100 Q12 100 4 86"],
  6: ["M48 8 Q40 0 28 0 Q6 0 6 60 Q6 100 30 100 Q54 100 54 72 Q54 46 30 46 Q10 46 6 62"],
  7: ["M4 0 H54 L22 100", "M4 0 H54 L22 100|M16 52 H44"],
  8: ["M30 0 Q8 0 8 24 Q8 46 30 48 Q54 52 54 74 Q54 100 30 100 Q6 100 6 74 Q6 52 30 48 Q52 46 52 24 Q52 0 30 0"],
  9: ["M52 40 Q48 54 28 54 Q6 54 6 28 Q6 0 30 0 Q54 0 54 40 Q54 100 30 100 Q16 100 8 92", "M52 28 Q50 0 30 0 Q8 0 8 28 Q8 54 30 54 Q52 54 52 28|M52 28 V100"],
  // ---- huruf kecil (garis dasar y=70, tinggi huruf kecil y=30, naik y=0, turun y=100) ----
  a: ["M40 50 Q40 30 22 30 Q4 30 4 50 Q4 70 22 70 Q40 70 40 50|M40 28 V70", "M6 38 Q14 30 24 30 Q38 30 38 46 V70|M38 50 Q4 46 4 60 Q4 72 20 72 Q36 72 38 58"],
  b: ["M8 0 V70|M8 50 Q8 30 24 30 Q42 30 42 50 Q42 70 24 70 Q8 70 8 50"],
  c: ["M38 38 Q30 30 22 30 Q4 30 4 50 Q4 70 22 70 Q32 70 38 62"],
  d: ["M40 0 V70|M40 50 Q40 30 22 30 Q4 30 4 50 Q4 70 22 70 Q40 70 40 50"],
  e: ["M4 52 H40 Q40 30 22 30 Q4 30 4 50 Q4 70 22 70 Q34 70 40 62"],
  f: ["M42 6 Q36 0 28 0 Q18 0 18 14 V70|M6 30 H34"],
  g: ["M40 50 Q40 30 22 30 Q4 30 4 50 Q4 70 22 70 Q40 70 40 50|M40 30 V84 Q40 100 22 100 Q10 100 4 90"],
  h: ["M8 0 V70|M8 44 Q12 30 26 30 Q40 30 40 48 V70"],
  i: ["M20 30 V70|M20 12 V14", "M20 30 V70"],
  j: ["M24 30 V86 Q24 100 10 100 Q4 100 2 94|M24 12 V14", "M24 30 V86 Q24 100 10 100 Q4 100 2 94"],
  k: ["M8 0 V70|M38 30 L8 54|M20 46 L40 70"],
  l: ["M20 0 V70"],
  m: ["M6 30 V70|M6 44 Q10 30 22 30 Q34 30 34 46 V70|M34 46 Q38 30 50 30 Q62 30 62 46 V70"],
  n: ["M8 30 V70|M8 44 Q12 30 26 30 Q40 30 40 48 V70"],
  o: ["M22 30 Q4 30 4 50 Q4 70 22 70 Q40 70 40 50 Q40 30 22 30Z"],
  p: ["M8 30 V100|M8 50 Q8 30 24 30 Q42 30 42 50 Q42 70 24 70 Q8 70 8 50"],
  q: ["M40 30 V100|M40 50 Q40 30 22 30 Q4 30 4 50 Q4 70 22 70 Q40 70 40 50"],
  r: ["M8 30 V70|M8 46 Q12 30 28 30 Q34 30 38 34"],
  s: ["M36 36 Q30 30 22 30 Q6 30 6 42 Q6 50 22 50 Q38 50 38 60 Q38 70 22 70 Q10 70 4 62"],
  t: ["M18 6 V62 Q18 70 30 70 Q36 70 40 66|M6 30 H32", "M18 6 V70|M6 30 H32"],
  u: ["M6 30 V54 Q6 70 22 70 Q38 70 38 54|M38 30 V70"],
  v: ["M4 30 L22 70 L40 30"],
  w: ["M2 30 L14 70 L28 40 L42 70 L54 30"],
  x: ["M6 30 L38 70|M38 30 L6 70"],
  y: ["M4 30 L22 68|M40 30 L16 90 Q12 100 4 100"],
  z: ["M6 30 H38 L6 70 H38"]
};

const TULIS_HURUF_MUDAH = "oliuctvx";
const TULIS_HURUF_SEDANG = "oliuctvxaeshnmrz";
const TULIS_HURUF_SEMUA = "abcdefghijklmnopqrstuvwxyz";

const TULIS_LEVEL = {
  1:  { huruf: { set: TULIS_HURUF_MUDAH, ref: "tampil", w: 60 }, angka: { maks: 5, ref: "tampil", w: 40 } },
  2:  { huruf: { set: TULIS_HURUF_SEDANG, ref: "tampil", w: 45 }, angka: { maks: 9, ref: "tampil", w: 30 }, kata: { min: 3, maks: 3, ref: "tampil", w: 25 } },
  3:  { huruf: { set: TULIS_HURUF_SEMUA, ref: "tampil", w: 30 }, angka: { maks: 9, ref: "tampil", w: 20 }, kata: { min: 3, maks: 4, ref: "tampil", w: 50 } },
  4:  { huruf: { set: TULIS_HURUF_SEMUA, ref: "sekilas", w: 25 }, angka: { maks: 9, ref: "sekilas", w: 15 }, kata: { min: 3, maks: 4, ref: "tampil", w: 35 }, namaKarin: { ref: "tampil", w: 25 } },
  5:  { huruf: { set: TULIS_HURUF_SEMUA, ref: "sekilas", w: 20 }, kata: { min: 3, maks: 5, ref: "sekilas", w: 40 }, namaKarin: { ref: "sekilas", w: 40 } },
  6:  { huruf: { set: TULIS_HURUF_SEMUA, ref: "sekilas", w: 15 }, kata: { min: 4, maks: 5, ref: "sekilas", w: 40 }, namaKarin: { ref: "sekilas", w: 20 }, namaLengkap: { ref: "tampil", w: 25 } },
  7:  { huruf: { set: TULIS_HURUF_SEMUA, ref: "ingatan", w: 15 }, kata: { min: 4, maks: 6, ref: "sekilas", w: 35 }, namaLengkap: { ref: "sekilas", w: 50 } },
  8:  { kata: { min: 4, maks: 6, ref: "ingatan", w: 40 }, namaLengkap: { ref: "ingatan", w: 35 }, huruf: { set: TULIS_HURUF_SEMUA, ref: "ingatan", w: 15 }, namaKarin: { ref: "ingatan", w: 10 } },
  9:  { kata: { min: 5, maks: 7, ref: "ingatan", w: 35 }, namaLengkap: { ref: "ingatan", w: 30 }, kapital: { ref: "sekilas", w: 35 } },
  10: { kata: { min: 5, maks: 8, ref: "ingatan", w: 30 }, namaLengkap: { ref: "ingatan", w: 25 }, kapital: { ref: "ingatan", w: 45 } }
};

// nama yang dipakai untuk tantangan huruf kapital (huruf pertama harus huruf besar)
const TULIS_NAMA_KAPITAL = ["karin", "khairina", "mizani", "ayah", "mama"];
