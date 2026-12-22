# memainkan level sampai selesai di banyak pulau: robot.py <game> [p1,p2,...]
import subprocess,time,sys
from playwright.sync_api import sync_playwright
G=sys.argv[1]; P=sys.argv[2] if len(sys.argv)>2 else '1,2,5,8,11,14,17,20,23,25,28,32,35,40,60'; port=str(8870+sum(map(ord,G))%50)
s=subprocess.Popen(["python3","-m","http.server",port],cwd="/home/claude/petualangan-pintar",stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); pg=b.new_context(viewport={"width":414,"height":820},service_workers="block").new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(f"http://localhost:{port}/index.html"); pg.wait_for_timeout(1000)
    pg.evaluate("G=>{window.KUNCI={kata(q){if(['susun','eja','dikte','kalimat'].includes(q.j)){const n=document.querySelectorAll('#stage .slot.filled').length;return [...document.querySelectorAll('#stage .tile:not(.used)')].find(t=>t.textContent===q.isi[n])}const a=q.jwb!==undefined?q.jwb:q.L!==undefined?q.L:q.w;return document.querySelectorAll('#stage .choice')[q.isi.indexOf(a)]}}[G]}",G)
    print(pg.evaluate("""async([G,P])=>{document.getElementById('btn-start').classList.remove('hidden');document.getElementById('btn-start').click();await new Promise(r=>setTimeout(r,1500));PP.speak=()=>Promise.resolve();const w0=PP.wait;PP.wait=ms=>w0(ms/15);
     const now=Date.now;let maju=0;Date.now=()=>now()+maju;const Q=PP.games.find(g=>g.id===G).pulau,out=[];
     for(const p of P){for(const l of [1,5]){PP.home();PP.state.pulau[G]={selesai:(p-1)*5+l-1,lihat:p};PP.openGame(G);const t0=now();
       document.querySelectorAll('.pm-pulau')[p-1].click();await w0(60);maju+=1000;document.querySelectorAll('.pd-level')[l-1].click();await w0(40);let i=0,klik=0;
       while(now()-t0<9000){maju+=1000;const x=Q.posisi();if(x&&x.layar==='hasil')break;if(klik>4&&false)break;const u=document.querySelector('.pl-kenalan .utama');const pas=!u&&x&&x.layar==='main'&&x.antre&&x.antre[0]&&(window.KUNCI||(()=>null))(x.antre[0]);const els=u?[u]:pas&&!pas.classList.contains('used')?[pas]:[...document.querySelectorAll('#stage button:not(:disabled)')].filter(e=>!e.classList.contains('used')&&!e.classList.contains('pic-card')&&!e.classList.contains('mini-pill')&&!e.classList.contains('kt-baca')&&!e.classList.contains('kt-cerita'));
         if(els.length){els[i++%els.length].dispatchEvent(new PointerEvent('pointerdown',{bubbles:true}));els[(i-1)%els.length].click();klik++}await w0(6)}
       const x=Q.posisi();out.push(p+'.'+l+(x&&x.layar==='hasil'?' ok '+klik:' GAGAL '+JSON.stringify(x&&[x.layar,x.antre&&x.antre[0]])+document.getElementById('stage').innerText.slice(0,80)));}}
     return out.join(' | ')}""",[G,[int(x) for x in P.split(',')]]))
    print("error:",errs[:4]); b.close()
finally: s.kill()
