# Menyusun rekam/daftar.json: semua kalimat narator, diurutkan dari yang paling sering terdengar.
# Jalankan: python3 rekam/daftar.py (butuh Playwright + Chrome)
# Dijalankan ulang kalau ada materi baru. Kalimat yang sudah direkam tidak diulang (dicocokkan lewat kunci).
import subprocess,time,json,sys,collections,os
from playwright.sync_api import sync_playwright
AKAR=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); port="8955"
s=subprocess.Popen(["python3","-m","http.server",port],cwd=AKAR,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
JS="""async([G,p0,p1,ulang])=>{const U=PP[G+'Uji'],st=document.getElementById('stage'),C={};PP.wait=()=>Promise.resolve();
 const catat=t=>{if(t)PP.rekaman.rencana(t).forEach(k=>{const q=PP.rekaman.kunci(k);(C[q]=C[q]||[0,k])[0]++})};PP.speak=t=>{catat(t);return Promise.resolve()};
 let maju=0;const now=Date.now;Date.now=()=>now()+maju;const N={kata:10,angka:10,tangkap:10,kartu:5,tulis:5,warung:6}[G];
 if(G==='balap'){for(let p=p0;p<=p1;p++)for(let r=0;r<ulang*20;r++)catat(U.genQuestion(p).say);return C}
 for(let r=0;r<ulang;r++)for(let p=p0;p<=p1;p++)for(let l=1;l<=5;l++)for(const q of U.buat(p,l,N)){PP.newRound();st.innerHTML='';let hid=true;
   try{U.tampil(q,st,{hidup:()=>hid,benar(o){catat(o&&o.say)},salah(b,s){catat(s)}});if(G==='tulis')catat('Tulisanmu bagus! '+q.praise);
   if(G!=='tulis')for(let k=0;k<2;k++)for(const b of [...st.querySelectorAll('button:not(:disabled)')]){if(b.classList.contains('mini-pill'))continue;maju+=1000;b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));b.click()}}catch(e){}hid=false}
 return C}"""
UMUM="""()=>{const C={},K=[];const catat=(t,n)=>PP.rekaman.rencana(t).forEach(k=>{const q=PP.rekaman.kunci(k);(C[q]=C[q]||[0,k])[0]+=n});const nm='Karin';
 const PUJ=["Pintar!","Hebat sekali!","Keren!","Betul!","Wah, hebat!","Mantap!","Luar biasa!","Kamu jago!","Benar sekali!"];PUJ.forEach(x=>{catat(x,900);catat(x.replace(/[!.]$/,'')+' '+nm+'!',900)});
 ["Bagus, sudah benar!","Nah, betul begitu!","Pintar, terus berlatih!","Hampir! Coba lagi!","Belum tepat, yuk coba lagi!","Tidak apa-apa, coba lagi!","Yuk, pasti bisa!"].forEach(x=>catat(x,600));
 for(const w of ['pagi','siang','sore','malam']){catat(`Selamat ${w} ${nm}! Mau main apa hari ini?`,300);catat('Panda sudah siap bermain!',100)}
 catat(`Halo ${nm}! Yuk kumpulkan bintang dan buka telur kejutan!`,300);catat(`Hai ${nm}! Pilih permainan yang kamu suka!`,300);
 ["Ketuk telurnya tiga kali!","Hore!","Kamu dapat stiker!","Kamu dapat stiker emas!","Wah!","Buka telur kejutan untuk dapat stiker ini!","Halo! Suara pemandu sudah berfungsi.","Siap-siap!","Yuk!","Betul! Turbo!","Hebat! Ngebut!","Pintar! Wuuush!","Belum tepat! Yuk kejar!","Pilih kendaraanmu!","Yuk balapan!","Balapan final!","Bagus Karin!","Keren sekali!","Hebat!","Bagus sekali Karin! Gambarmu jadi hidup!","Nyam nyam!","Ketuk hadiahnya!","Hore! Level selesai!","Level terakhir!"].forEach(x=>catat(x,200));
 PP.games.forEach(g=>catat(g.name+'!',400));
 // Warung Panda: pesanan = "jumlah barang", supaya satu rekaman dipakai di semua jenis pesanan
 {const M=new Set(Object.values(WARUNG_TOKO).filter(t=>t.makan).flatMap(t=>t.isi)),B=Object.values(WARUNG_BARANG);
  WARUNG_PEMBELI.forEach(h=>catat(`Halo, aku ${h[1]}!`,250));
  ["Aku mau belanja.","Terima kasih, Panda!","Asyik, ini yang aku mau!","Pas sekali! Terima kasih!","Masih kurang.","Kebanyakan.","Tidak dipesan.","Tidak jadi.","Tambah!","Kurangi!"].forEach(x=>catat(x,400));
  ["Ambil barangnya dulu yuk!","Ambil uangnya dulu yuk!","Keranjangnya penuh!","Ketuk barang di keranjang untuk mengembalikan.","Aku mau ubah pesanan.","Baca pesananku!","Bukan itu.","Aku mau burger.","Aku mau es krim.","Aku mau sate buah.","Berapa semuanya?","Berapa kembaliannya?","Hitung lagi yuk!","Pas sekali!"].forEach(x=>catat(x,150));
  B.forEach(b=>{catat(`Aku mau ${b.nama}.`,60);for(let n=1;n<=(M.has(b)?10:6);n++)catat(`${n} ${b.nama}.`,n<4?25:n<6?12:4)});
  Object.values(WARUNG_DAPUR).flatMap(d=>d.isi).forEach(x=>catat(`${x.charAt(0).toUpperCase()+x.slice(1)}. Sekarang ${x}.`,30));
  for(let n=1;n<=100;n++){const b=n<=20?12:n%5?1:3;[`${n} ribu.`,`Semuanya ${n} ribu.`,`Kembaliannya ${n} ribu.`,`Harganya ${n} ribu.`,`Baru ${n} ribu.`,`Itu ${n} ribu.`].forEach(x=>n<=50&&catat(x,b));if(n<=20||[50,100].includes(n)){catat(`Tolong ambilkan uang ${n} ribu.`,b);if([5,10,20,50,100].includes(n))catat(`Uangku ${n} ribu.`,40)}}
  Object.values(PP.warungUji.KENALAN).forEach(k=>catat(k[0],60))}
 // Gambar Hidup: soal warna, kuas hias, galeri, toko
 {const W=["merah","jingga","kuning","hijau","biru","ungu","merah muda","cokelat","hitam","biru muda","abu-abu","hijau muda"],A=Object.values(GAMBAR_ARTS),NUM=["nol","satu","dua","tiga","empat","lima"];
  W.forEach(w=>{catat(w,200);catat(`Warnai badan dengan warna ${w}!`,60)});
  A.forEach(a=>{catat(a.nama,25);a.parts.forEach(q=>catat(`Warnai ${q.n} dengan warna merah!`,12))});
  ["Kuas pelangi","Kuas bintang","Kuas polkadot","Kuas garis-garis","Kuas biasa","Yuk hias gambarmu!","Mau ke dunia mana?","Mau mewarnai apa?","Warnai gambarnya!","Warnai dulu yuk!"].forEach(x=>catat(x,150));
  ["Warnai satu gambar dulu yuk!","Pilih gambarmu!","Belum ada gambar. Yuk mewarnai!","Ini kesayanganmu!","Tidak jadi kesayangan","Ini kesayangan, tidak dijual"].forEach(x=>catat(x,40));
  for(let n=1;n<6;n++)catat(`Terjual! Kamu dapat ${NUM[n]} bintang. Terima kasih!`,20)}
 ["Hampir! Coba lagi yuk!","Pelan-pelan, kamu pasti bisa!","Yuk coba sekali lagi!","Tulis yang besar dan pelan yuk!","Jangan dicoret-coret ya. Tulis pelan-pelan!","Ikuti bayangannya pelan-pelan yuk!","Lihat bayangannya, yuk ikuti!","Tulis dulu yuk!","Tulis yang besar yuk!","Itu huruf kecil. Yuk tulis huruf besarnya!","Huruf pertama pakai huruf besar. Lihat bayangannya!","Kata berikutnya!","Yuk kejar!","Belum tepat!","Hore! Kamu juara satu! Hebat sekali!","Juara dua! Hebat, hampir juara satu!","Juara tiga! Yuk coba lagi, pasti bisa lebih cepat!","Yuk balap lagi!"].forEach(x=>catat(x,150));
 for(let l=1;l<=5;l++){catat(`Yuk main level ${l}!`,250);if(l>1)catat(`Level ${l} masih terkunci. Selesaikan level ${l-1} dulu yuk!`,40)}catat('Yuk main level satu!',250);
 for(const g of PP.games)if(g.pulau){const D=PP.dunia[{kata:'kebun',tulis:'buku',tangkap:'awan',kartu:'angkasa',balap:'arena',angka:'laut',warung:'pasar'}[g.id]],s=D.sebut;catat(`Yuk mulai petualangan dari ${s} satu!`,120);catat(`Lanjutkan petualanganmu, atau pilih ${s}!`,200);
  for(let p=1;p<=32;p++){const n=D.teman(p)[1],b=Math.max(1,Math.round(80/p));catat(`${s} ${p} masih terkunci. Selesaikan ${s} ${p} dulu yuk! Yuk ${D.pergi} ${s} ${p}!`,b);catat(`${s} ${p} sudah selesai. Mau main lagi?`,b);catat(D.kata.misi(n),b);catat(D.kata.buka(n),b);catat(D.kata.minta(n),b);catat(D.kata.makasih(n),b);catat('Hore! '+D.kata.hore(n)+` ${s} ${p} selesai!`,b)}}
 // nama semua benda, supaya ucapan yang dipecah selalu punya pasangannya
 KATA_FOTO.concat(KATEGORI_ITEMS.map(x=>({kata:x.nama}))).forEach(w=>{const n=w.kata.toLowerCase();catat(n.charAt(0).toUpperCase()+n.slice(1)+'.',3);catat('Itu '+n+'.',2)});
 ALL_STICKERS.forEach(s=>catat(s.nama+'.',1));for(let i=0;i<=100;i++){catat(i+'.',4);['Ditambah','Dikurang','Sama dengan'].forEach(o=>catat(`${o} ${i}.`,i<=20?4:1));if(i<=10)['Dikali','Dibagi'].forEach(o=>catat(`${o} ${i}.`,1))}
 return C}"""
T={}
def tambah(c,b):
    for k,(n,t) in c.items():
        a=T.setdefault(k,[0,t]); a[0]+=n*b
        if t[-1:] in ".!?" and a[1][-1:] not in ".!?": a[1]=t
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    def buka():
      pg=b.new_context(service_workers="block").new_page(); pg.goto(f"http://localhost:{port}/index.html"); pg.wait_for_timeout(700); pg.evaluate("()=>{PP.state.childName='karin';document.getElementById('btn-start').classList.remove('hidden');document.getElementById('btn-start').click()}"); pg.wait_for_timeout(600); return pg
    pg=buka(); tambah(pg.evaluate(UMUM),1)
    for (p0,p1,ul,bb) in ((1,2,6,25),(1,4,4,3),(5,10,2,1.2),(11,20,1,.5)):
      for g in ["kata","angka","tangkap","kartu","tulis","balap","warung"]:
        pg=buka(); c=pg.evaluate(JS,[g,p0,p1,ul]); tambah(c,bb); print(p0,p1,g,len(c),"total",len(T),flush=True); pg.close()
    b.close()
finally: s.kill()
# simulasinya acak, jadi kalimat dari hitungan sebelumnya tetap dipertahankan (bobotnya dikurangi)
try:
    for k,t,n in json.load(open(AKAR+"/rekam/daftar.json")):
        if k not in T and n>=2: T[k]=[n*.5,t]          # yang sangat jarang tidak dibawa terus, supaya daftarnya tidak membengkak
except FileNotFoundError: pass
L=sorted(T.items(),key=lambda x:-x[1][0]); json.dump([[k,t if t[-1:] in ".!?" else t+".",round(n)] for k,(n,t) in L],open(AKAR+"/rekam/daftar.json","w"),ensure_ascii=False,indent=0)
tot=sum(v[0] for v in T.values()); s=0
for i,(k,(n,t)) in enumerate(L):
    s+=n
    if i+1 in (100,300,600,1000,1500,2000,3000,4000): print(i+1,"kalimat =",round(s/tot*100),"% ucapan")
print("jumlah",len(L))
