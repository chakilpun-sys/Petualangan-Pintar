import subprocess,time,json
from playwright.sync_api import sync_playwright
from PIL import Image
s=subprocess.Popen(["python3","-m","http.server","8863"],cwd="/home/claude/petualangan-pintar",stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); pg=b.new_context(viewport={"width":414,"height":820},service_workers="block").new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e))); L=[]
    pg.goto("http://localhost:8863/index.html"); pg.wait_for_timeout(800)
    pg.evaluate("()=>{document.getElementById('btn-start').classList.remove('hidden');document.getElementById('btn-start').click();window.UC=[];PP.speak=t=>{UC.push(t);return Promise.resolve()};PP.state.fullName='Siti Rahmawati';}"); pg.wait_for_timeout(1200)
    print(json.dumps(pg.evaluate("""()=>{const e=new Set(),n={},c={};let dbl=0,tot=0;for(let r=0;r<30;r++)for(let p=1;p<=45;p++)for(let l=1;l<=5;l++){const a=PP.tulisUji.buat(p,l,5),k=new Set();a.forEach(q=>{tot++;n[q.j]=(n[q.j]||0)+1;if(k.has(q.kunci))dbl++;k.add(q.kunci);(c[q.j]=c[q.j]||[]).push(q);
      q.words.forEach(w=>{for(const ch of w)if(!TULIS_GLYPH[ch])e.add('tanpa bentuk '+ch+' di '+w);if(w.length>12)e.add('panjang '+w)});
      if(q.j==='hitung'){const v=eval(q.rumus.replace('=','').replace('−','-').replace('×','*'));if(String(v)!==q.words[0]||v<0)e.add('hitung '+q.rumus+q.words[0])}})}window.C=c;return {tot,dbl,n,e:[...e].slice(0,10),kal:c.kalimat.slice(0,6).map(x=>x.praise)}}"""),ensure_ascii=False))
    # tulis sungguhan: goreskan bentuk huruf ke kotak lewat pointer event
    pg.evaluate("""()=>{window.TULISKAN=async(q)=>{const cv=document.getElementById('tl-ink');if(!cv)return;const S=document.querySelectorAll('.tl-steps .ok').length;const w=q.words[S];if(!w)return;const i=Math.max(0,[...document.querySelectorAll('.tl-slot')].findIndex(x=>x.classList.contains('now')));const satu=document.querySelector('.tl-single');
       const b=q.ketat||(i===0&&(q.besarDi==='semua'||q.besarDi==='awal'&&S===0));let ch=w[satu?0:i];if(!ch)return;if(b)ch=ch.toUpperCase();const r=cv.getBoundingClientRect(),U=PP.tulisUji;
       U.fit(U.variantsOf(ch)[0],r.width,r.width*.6).forEach(pl=>{const ev=(t,p)=>cv.dispatchEvent(new PointerEvent(t,{bubbles:true,pointerId:1,clientX:r.left+p.x,clientY:r.top+p.y}));ev('pointerdown',pl[0]);for(let k=1;k<pl.length;k++)for(let u=1;u<=4;u++)ev('pointermove',{x:pl[k-1].x+(pl[k].x-pl[k-1].x)*u/4,y:pl[k-1].y+(pl[k].y-pl[k-1].y)*u/4});ev('pointerup',pl[pl.length-1])})}}""")
    print(pg.evaluate("""async()=>{const w0=PP.wait;PP.wait=ms=>w0(ms/15);const now=Date.now;let maju=0;Date.now=()=>now()+maju;const Q=PP.games.find(g=>g.id==='tulis').pulau,out=[];
      for(const p of [1,2,4,6,8,11,13,16,18,20,23,26,29,32,34,60])for(const l of [1,5]){PP.home();PP.state.pulau.tulis={selesai:(p-1)*5+l-1,lihat:p};PP.openGame('tulis');document.querySelectorAll('.pm-pulau')[p-1].click();await w0(50);maju+=1000;document.querySelectorAll('.pd-level')[l-1].click();await w0(40);const t0=now();let goyang=0;
        while(now()-t0<6000){maju+=1000;const x=Q.posisi();if(x&&x.layar==='hasil')break;const u=document.querySelector('.pl-kenalan .utama');if(u)u.click();else if(x.antre&&x.antre[0]&&document.getElementById('tl-ok')){await TULISKAN(x.antre[0]);document.getElementById('tl-ok').click();if(document.querySelector('.tl-shake')){goyang++;await w0(660)}}await w0(8)}
        const x=Q.posisi();out.push(p+'.'+l+(x.layar==='hasil'?' ok':' GAGAL '+JSON.stringify(x.antre&&x.antre[0]))+(goyang?' salah'+goyang:''))}return out.join(' | ')}"""))
    pg.evaluate("()=>{PP.home();PP.state.pulau.tulis={selesai:24,lihat:5};PP.openGame('tulis')}"); pg.wait_for_timeout(500)
    def f(): pg.screenshot(path="/tmp/g.png"); L.append(Image.open("/tmp/g.png").convert("RGB").resize((310,614)))
    f(); pg.evaluate("()=>document.querySelectorAll('.pm-pulau')[4].click()"); pg.wait_for_timeout(500); f()
    pg.evaluate("()=>document.querySelectorAll('.pd-level')[0].click()"); pg.wait_for_timeout(2800); f(); pg.evaluate("()=>document.querySelector('.pl-kenalan .utama')&&document.querySelector('.pl-kenalan .utama').click()"); pg.wait_for_timeout(700); f()
    for j in ['huruf','angka','kata','dikte','hitung','kalimat','namaLengkap','kapital']:
      pg.evaluate("""j=>{const Q=PP.games.find(g=>g.id==='tulis').pulau;const a=C[j].slice().sort((x,y)=>Math.max(...y.words.map(w=>w.length))-Math.max(...x.words.map(w=>w.length)));PP.home();PP.openGame('tulis');document.querySelectorAll('.pm-pulau')[1].click();document.querySelectorAll('.pd-level')[1].click();const m=Q.posisi();m.antre[0]=a[0];}""",j)
      # render ulang soal pertama dgn data pilihan
      pg.evaluate("""()=>{const Q=PP.games.find(g=>g.id==='tulis').pulau,m=Q.posisi();window.MM=m;}"""); 
      pg.evaluate("""()=>{document.querySelectorAll('#stage .tl-wrap').forEach(x=>x.remove());PP.tulisUji.tampil&&PP.tulisUji.tampil(MM.antre[0],document.getElementById('stage'),{hidup:()=>true,benar(){},salah(){}})}"""); pg.wait_for_timeout(500); pg.evaluate("()=>TULISKAN(MM.antre[0])"); f()
    G=Image.new("RGB",(310*6,614*2)); [G.paste(x,(310*(i%6),614*(i//6))) for i,x in enumerate(L)]; G.save("/tmp/TL.png"); print("err",errs[:4]); b.close()
finally: s.kill()
