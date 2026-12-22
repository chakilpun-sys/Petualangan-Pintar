import subprocess,time,json
from playwright.sync_api import sync_playwright
from PIL import Image
s=subprocess.Popen(["python3","-m","http.server","8866"],cwd="/home/claude/petualangan-pintar",stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); L=[]
    for (w,h) in ((414,820),(375,620)):
      pg=b.new_context(viewport={"width":w,"height":h},service_workers="block").new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
      pg.goto("http://localhost:8866/index.html"); pg.wait_for_timeout(800)
      pg.evaluate("()=>{document.getElementById('btn-start').classList.remove('hidden');document.getElementById('btn-start').click();window.UC=[];PP.speak=t=>{UC.push(t);return Promise.resolve()};}"); pg.wait_for_timeout(1200)
      print(json.dumps(pg.evaluate("""()=>{const e=new Set(),n={};let dbl=0,tot=0;window.C={};
       for(let r=0;r<20;r++)for(let p=1;p<=50;p++)for(let l=1;l<=5;l++){const a=PP.kartuUji.buat(p,l,5),k=new Set();if(a.length!==5)e.add('jml');a.forEach(q=>{tot++;n[q.j]=(n[q.j]||0)+1;if(k.has(q.k))dbl++;k.add(q.k);(C[q.j]=C[q.j]||[]).push(q);
        const j=q.j==='memori'||q.j==='ikuti'||q.j==='kejadian'?null:q.j==='hilang'?q.ada[q.di]:q.t||q.jwb;
        if(j!==null&&(!q.isi.includes(j)||new Set(q.isi).size!==q.isi.length||q.isi.length<2))e.add(q.j+' pilihan '+q.k+JSON.stringify(q.isi));
        if(q.isi&&Array.isArray(q.isi)&&q.isi.some(x=>x===undefined))e.add('undef '+q.j);
        if(q.j==='memori'){const f=q.dek.map(x=>x.t);const per={};q.dek.forEach(x=>(per[x.t]=per[x.t]||new Set()).add(x.i));if(Object.values(per).some(s=>s.size>1))e.add('memori rancu '+q.isi+f.join(' '));if(![4,6,8,10,12,14,16].includes(f.length))e.add('ukuran '+f.length+q.isi)}
        if(q.j==='polaAngka'){const d=q.deret,s=q.langkah;if(s==='x2'?q.jwb!==d[3]*2:q.jwb!==d[3]+s||d.some(x=>x<0)||q.jwb<0)e.add('angka '+q.k)}
        if(q.j==='hilang'&&q.isi.some(x=>x!==q.ada[q.di]&&q.ada.includes(x)))e.add('hilang');
        if(q.j==='logika'&&q.kotak.flat().filter(x=>x===q.jwb).length!==1)e.add('logika');
        if(q.j==='pasangan'){const x=KARTU_PASANGAN;q.isi.forEach(v=>{if(v!==q.jwb&&x.some(p=>(p[0]===q.tanya&&p[1]===v)||(p[1]===q.tanya&&p[0]===v)))e.add('pasangan ganda '+q.tanya+v)})}
       })}return {tot,dbl,n,e:[...e].slice(0,12)}}"""),ensure_ascii=False)[:700])
      for j,i in [('memori',''),('memori','kata'),('memori','jumlah'),('bayangan',0),('pasangan',0),('pola',0),('polaAngka',0),('cerita',0),('hilang',0),('kejadian',0),('sikap',0),('ikuti',0),('logika',0)]:
        r=pg.evaluate("""([j,i])=>{const Q=PP.games.find(g=>g.id==='kartu').pulau;PP.home();PP.state.pulau.kartu={selesai:30,lihat:3};PP.openGame('kartu');document.querySelectorAll('.pm-pulau')[2].click();document.querySelectorAll('.pd-level')[1].click();const st=document.getElementById('stage');[...st.children].slice(1).forEach(x=>x.remove());const u=y=>(y.dek||y.deret||y.ada||y.urut||y.kotak||y.isi||[]).length;const a=C[j].filter(x=>j!=='memori'||x.isi===i).sort((x,y)=>u(y)-u(x));PP.kartuUji.tampil(a[0],st,{hidup:()=>true,benar(){},salah(){}});return [j,st.scrollHeight-st.clientHeight,UC.at(-1)]}""",[j,i])
        pg.wait_for_timeout(500 if j not in('hilang','ikuti') else 6200 if j=='hilang' else 1500); print(r[:2],pg.evaluate("()=>{const s=document.getElementById('stage');return s.scrollHeight-s.clientHeight}")); pg.screenshot(path="/tmp/g.png"); L.append(Image.open("/tmp/g.png").convert("RGB").resize((220,int(220*h/w))))
      print("err",errs[:4])
    G=Image.new("RGB",(220*13,820)); [G.paste(x,(220*(i%13),440*(i//13))) for i,x in enumerate(L)]; G.save("/tmp/KJ.png"); b.close()
finally: s.kill()
