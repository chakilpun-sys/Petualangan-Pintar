import subprocess,time,json
from playwright.sync_api import sync_playwright
from PIL import Image
s=subprocess.Popen(["python3","-m","http.server","8865"],cwd="/home/claude/petualangan-pintar",stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); L=[]
    for (w,h) in ((414,820),(375,620)):
      pg=b.new_context(viewport={"width":w,"height":h},service_workers="block").new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
      pg.goto("http://localhost:8865/index.html"); pg.wait_for_timeout(800)
      pg.evaluate("()=>{document.getElementById('btn-start').classList.remove('hidden');document.getElementById('btn-start').click();window.UC=[];PP.speak=t=>{UC.push(t);return Promise.resolve()};}"); pg.wait_for_timeout(1200)
      if w==414: print(json.dumps(pg.evaluate("""()=>{const e=new Set(),n={},kal=new Set();let dbl=0,tot=0;window.C={};const U=PP.tangkapUji;
       for(let r=0;r<12;r++)for(let p=1;p<=45;p++)for(let l=1;l<=5;l++){const a=U.buat(p,l,10),k=new Set();if(a.length!==10)e.add('jml');a.forEach(q=>{tot++;n[q.j]=(n[q.j]||0)+1;if(k.has(q.k))dbl++;k.add(q.k);(C[q.j]=C[q.j]||[]).push(q);if(q.misi)kal.add(U.kalimat(q.misi));
        if(q.j==='kumpul'){const y=q.papan.filter(i=>cocokMisi(i,q.misi)===1).length;if(y!==q.n)e.add('kumpul n '+q.k);if(q.papan.some(i=>cocokMisi(i,q.misi)===null))e.add('ragu');if(![6,9,12,16].includes(q.papan.length))e.add('papan '+q.papan.length+q.k);if(new Set(q.papan.map(i=>i.icon)).size!==q.papan.length)e.add('kembar')}
        if(q.j==='jatuh'&&(q.ya.length<4||q.tidak.length<4))e.add('jatuh '+q.k);
        if(q.j==='beda'&&(q.isi.filter(i=>cocokMisi(i,q.misi)===1).length!==q.isi.length-1||q.isi.length<3))e.add('beda '+q.k);
        if(q.j==='ambil'){q.minta.forEach(x=>{if(q.papan.filter(i=>i===x.it).length<x.n)e.add('ambil kurang '+q.k)});if(![9,12,16].includes(q.papan.length))e.add('ambil papan '+q.papan.length)}
        if(q.j==='pilah'&&(new Set(q.isi.map(i=>i.g)).size!==q.ks.length))e.add('pilah kosong '+q.k);
        if(q.j==='rahasia'){const s=Object.keys(KATEGORI_CIRI).filter(k=>q.contoh.every(x=>pastiCiri(x,k)===1));q.isi.forEach(x=>{const semua=s.every(k=>pastiCiri(x,k)===1);if((x===q.jwb)!==semua)e.add('rahasia '+q.contoh.map(z=>z.icon).join('')+x.icon+s)});if(q.isi.length<3)e.add('rahasia pilihan')}
       })}return {tot,dbl,n,e:[...e].slice(0,12),kal:[...kal].length,contoh:[...kal].sort(()=>Math.random()-.5).slice(0,45)}}"""),ensure_ascii=False))
      else: pg.evaluate("()=>{window.C={};for(let r=0;r<3;r++)for(let p=1;p<=45;p++)PP.tangkapUji.buat(p,5,10).forEach(q=>(C[q.j]=C[q.j]||[]).push(q))}")
      for j in ['kumpul','jatuh','beda','ukuran','urut','ambil','pilah','rahasia']:
        r=pg.evaluate("""j=>{const Q=PP.games.find(g=>g.id==='tangkap').pulau;PP.home();PP.state.pulau.tangkap={selesai:30,lihat:3};PP.openGame('tangkap');document.querySelectorAll('.pm-pulau')[2].click();document.querySelectorAll('.pd-level')[1].click();const st=document.getElementById('stage');[...st.children].slice(1).forEach(x=>x.remove());const a=C[j].slice().sort((x,y)=>((y.papan||y.isi||[]).length)-((x.papan||x.isi||[]).length));PP.tangkapUji.tampil(a[0],st,{hidup:()=>true,benar(){},salah(){}});return [j,st.scrollHeight-st.clientHeight,UC.at(-1)]}""",j)
        pg.wait_for_timeout(4000 if j=='jatuh' else 600); print(r); pg.screenshot(path="/tmp/g.png"); L.append(Image.open("/tmp/g.png").convert("RGB").resize((250,int(250*h/w))))
      print("err",errs[:4])
    G=Image.new("RGB",(2000,920)); [G.paste(x,(250*(i%8),500*(i//8))) for i,x in enumerate(L)]; G.save("/tmp/TG.png"); b.close()
finally: s.kill()
