import subprocess,time,sys
G=sys.argv[1] if len(sys.argv)>1 else 'angka'
from playwright.sync_api import sync_playwright
s=subprocess.Popen(["python3","-m","http.server","8834"],cwd="/home/claude/petualangan-pintar",stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); pg=b.new_context(viewport={"width":414,"height":820},service_workers="block").new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:8834/index.html"); pg.wait_for_timeout(1000)
    print(pg.evaluate("""async()=>{document.getElementById('btn-start').classList.remove('hidden');document.getElementById('btn-start').click();await new Promise(r=>setTimeout(r,1500));PP.speak=()=>Promise.resolve();const w0=PP.wait;PP.wait=ms=>w0(ms/12);
     const now=Date.now;let maju=0;Date.now=()=>now()+maju;PP.openGame('GAME');let n=0,macet=0,akhir='',sejak=now(),maks=0,turun=0,lama=0;const t0=now();
     while(now()-t0<50000){maju+=1000;const els=[...document.querySelectorAll('#stage button:not(:disabled),#btn-home')].filter(e=>e.offsetParent);const bobot=els.filter(e=>e.id!=='btn-home');const e=(Math.random()<.0005||!bobot.length&&Math.random()<.01)?document.getElementById('btn-home'):bobot[Math.floor(Math.random()*bobot.length)];
      if(e){e.click();if(Math.random()<.2)e.click();n++} if(!PP.active())PP.openGame('GAME');
      const h=document.getElementById('stage').innerHTML;if(h!==akhir){akhir=h;sejak=now()}else if(now()-sejak>4000){macet++;sejak=now()}
      const x=PP.state.pulau.GAME.selesai;if(x<lama)turun++;lama=x;await w0(8)}
     return JSON.stringify({ketukan:n,levelSelesai:lama,macet,turun,telur:PP.state.eggsReady,bintang:PP.state.stars})}""".replace("GAME",G)))
    for rusak in ['{"stars":5,"pulau":{"GAME":{"selesai":"x"}}}','{"pulau":{"GAME":null}}','{"stars":3}','bukan json']:
      pg.evaluate("r=>localStorage.setItem('petualangan_pintar_v5',r)",rusak.replace("GAME",G)); pg.add_init_script(""); pg.reload(); pg.wait_for_timeout(700); print("simpanan",rusak[:44],"->",pg.evaluate("()=>{PP.openGame('GAME');return document.querySelector('.pl-main')?.innerText.replace(/\\n+/g,' ')}".replace("GAME",G)))
    print("error:",errs[:4]); b.close()
finally: s.kill()
