import subprocess,time,json,collections
from playwright.sync_api import sync_playwright
from PIL import Image
s=subprocess.Popen(["python3","-m","http.server","8861"],cwd="/home/claude/petualangan-pintar",stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
CEK="""()=>{const e=[],n={};let tot=0,dbl=0;
 for(let r=0;r<12;r++)for(let p=1;p<=50;p++)for(let l=1;l<=5;l++){const a=PP.kataUji.buat(p,l,10),k=new Set();if(a.length!==10)e.push('jumlah');
  a.forEach(q=>{tot++;n[q.j]=(n[q.j]||0)+1;const id=PP.kataUji.kunci(q);if(k.has(id)){dbl++}k.add(id);
   const jw=q.jwb!==undefined?q.jwb:['huruf','kembar','awal','hilang'].includes(q.j)?q.L:['cari','bacaGambar','namai'].includes(q.j)?q.w:null;
   if(jw!==null){if(!q.isi.includes(jw))e.push(q.j+' tanpa jawaban '+id);if(new Set(q.isi).size!==q.isi.length)e.push(q.j+' pilihan kembar '+id+JSON.stringify(q.isi));if(q.isi.length<3)e.push(q.j+' pilihan kurang '+id)}
   if(q.isi.some(x=>x===undefined))e.push(q.j+' undefined '+id);
   if(['cari','bacaGambar'].includes(q.j)&&new Set(q.isi.map(w=>w.gambar)).size!==q.isi.length)e.push('gambar kembar '+id);
   if(['susun','eja','dikte'].includes(q.j)&&q.isi.join('')!==q.w.kata)e.push('ejaan '+id+q.isi);
   if(q.kecoh&&q.kecoh.some(x=>q.isi.includes(x)))e.push('kecoh sama '+id);
   if(q.j==='rumpang'){const d=KALIMAT_KERJA; if(q.cariKerja&&q.isi.filter(k=>d[k].o.includes(q.e.o)).length!==1)e.push('rumpang ganda '+id)}
  })}
 return {tot,dbl,n,e:e.length,c:[...new Set(e)].slice(0,12)}}"""
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); pg=b.new_context(viewport={"width":375,"height":667},service_workers="block").new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e))); L=[]
    pg.goto("http://localhost:8861/index.html"); pg.wait_for_timeout(800)
    pg.evaluate("()=>{document.getElementById('btn-start').classList.remove('hidden');document.getElementById('btn-start').click();window.UC=[];PP.speak=t=>{UC.push(t);return Promise.resolve()};}"); pg.wait_for_timeout(1200)
    print(json.dumps(pg.evaluate(CEK),ensure_ascii=False))
    pg.evaluate("()=>{PP.openGame('kata')}"); pg.wait_for_timeout(300)
    # tiap jenis soal: tampilkan, cek meluber
    J=pg.evaluate("""()=>{const c={};for(let r=0;r<6;r++)for(let p=1;p<=45;p++)for(let l=1;l<=5;l++)PP.kataUji.buat(p,l,10).forEach(q=>{(c[q.j]=c[q.j]||[]).push(q)});
      window.C=c;const berat=q=>q.isi.map(x=>typeof x==='string'?x:x.kata).join('').length+(q.kecoh||[]).length*2+(q.teks||[]).join('').length;Object.values(c).forEach(a=>a.sort((x,y)=>berat(y)-berat(x)));return Object.keys(c)}""")
    for j in J:
      for k in (0,1):
        r=pg.evaluate("""([j,k])=>{const st=document.getElementById('stage')||document.querySelector('.stage');PP.newRound&&PP.newRound();st.innerHTML='';st.className=st.className.split(' ')[0];const a=C[j],q=k?a[a.length>>1]:a[0];
          const l=PP.el('div','pl-lintas warna');st.append(l);const box=st;l.style.height='0';l.style.minHeight='64px';PP.kataUji.tampil(q,box,{hidup:()=>true,benar(){},salah(){}});const R=st.getBoundingClientRect();
          let bawah=0,kanan=0;box.querySelectorAll('*').forEach(x=>{const r=x.getBoundingClientRect();bawah=Math.max(bawah,r.bottom);kanan=Math.max(kanan,r.right)});return [j,Math.round(bawah),Math.round(kanan),st.scrollHeight-st.clientHeight,UC[UC.length-1]]}""",[j,k]); pg.wait_for_timeout(250)
        print(r); pg.screenshot(path="/tmp/g.png"); L.append(Image.open("/tmp/g.png").convert("RGB").resize((250,445)))
    G=Image.new("RGB",(250*8,445*((len(L)+7)//8)),"white"); [G.paste(x,(250*(i%8),445*(i//8))) for i,x in enumerate(L)]; G.save("/tmp/KT.png"); print("err",errs[:4]); b.close()
finally: s.kill()
