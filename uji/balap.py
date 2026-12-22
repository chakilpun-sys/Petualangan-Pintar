import subprocess,time,json,sys
from playwright.sync_api import sync_playwright
from PIL import Image
s=subprocess.Popen(["python3","-m","http.server","8867"],cwd="/home/claude/petualangan-pintar",stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox","--use-gl=swiftshader","--enable-unsafe-swiftshader","--ignore-gpu-blocklist"]); L=[]
    pg=b.new_context(viewport={"width":414,"height":820},service_workers="block").new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto("http://localhost:8867/index.html"); pg.wait_for_timeout(1200)
    pg.evaluate("()=>{document.getElementById('btn-start').classList.remove('hidden');document.getElementById('btn-start').click();window.UC=[];PP.speak=t=>{UC.push(t);return Promise.resolve()};PP.state.stars=50}"); pg.wait_for_timeout(1300)
    print(json.dumps(pg.evaluate("""()=>{const e=new Set(),c={};let n=0;for(let p=1;p<=45;p++)for(let r=0;r<300;r++){n++;const q=PP.balapUji.genQuestion(p);if(q.choices.filter(x=>x.ok).length!==1||q.choices.length!==3)e.add('ok '+q.ask);const l=q.choices.map(x=>x.label+(x.color||''));if(new Set(l).size!==3)e.add('kembar '+q.ask+l);const m=q.ask.match(/^(\\d+) (.) (\\d+)/);if(m){const v=eval(m[1]+({'−':'-','×':'*','÷':'/'}[m[2]]||m[2])+m[3]);if(String(v)!==q.choices.find(x=>x.ok).label)e.add('hitung '+q.ask)}if(q.choices.some(x=>+x.label<0))e.add('minus');if(r<1)c[p]=q.ask}return {n,e:[...e].slice(0,8),c}}"""),ensure_ascii=False)[:1500])
    print(pg.evaluate("""async()=>{const raf=requestAnimationFrame,w=ms=>new Promise(r=>setTimeout(r,ms)),out=[];let ft=0;const Q=PP.games.find(g=>g.id==='balap').pulau;
      for(const [p,l,pintar] of [[1,1,1],[1,5,1],[3,2,0],[7,1,1],[12,5,1],[30,3,1]]){PP.home();PP.state.pulau.balap={selesai:(p-1)*5+l-1,lihat:p};PP.openGame('balap');document.querySelectorAll('.pm-pulau')[p-1].click();await w(420);document.querySelectorAll('.pd-level')[l-1].click();await w(420);
        window.requestAnimationFrame=f=>{ft+=40;return setTimeout(()=>f(ft),0)};document.querySelectorAll('.veh')[p%2].click();const T=PP.balapUji.T;T().renderer.render=()=>{};
        const t0=Date.now();while(T()&&!document.querySelector('.race-result')&&Date.now()-t0<30000){const t=T();if(t&&t.phase==='race'){const g=t.gates[t.gi],me=t.racers[0];if(g&&g.shown){const i=g.order.findIndex(x=>x.ok);me.lane=pintar?i:(i+1)%3}else{const r=t.W.items.find(x=>!x.got&&x.type==='rock'&&x.lane===me.lane&&x.z<me.z&&x.z>me.z-14);if(r&&pintar)me.lane=(me.lane+1)%3}}await w(0)}
        const res=document.querySelector('.race-result')?.innerText.replace(/\\n+/g,' | ');window.requestAnimationFrame=raf;const but=document.querySelector('#rr-again');but.click();await w(400);out.push(p+'.'+l+' '+PP.balapUji.durasi()+'s: '+res+' -> '+(document.querySelector('.pl-hasil h2')?.innerText||('tidak lulus, balap lagi: '+!!document.querySelector('.race')))+' selesai='+PP.state.pulau.balap.selesai)}return out.join('\\n')}"""))
    print("err",errs[:4]); b.close()
finally: s.kill()
