import subprocess,time,json,sys
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(["python3","-m","http.server","8830"],cwd=__import__("os").path.dirname(__import__("os").path.dirname(__import__("os").path.abspath(__file__))),stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
DATA=r"""() => { const U=PP.angkaUji, salah=[], unik={}, jenis={}; let total=0;
 const P=PP.shuffle;
 for(let p=1;p<=60;p++) for(let l=1;l<=5;l++){ const set=new Set();
  for(let r=0;r<80;r++){ const qs=U.buat(p,l,5); const ks=new Set(qs.map(U.kunci));
   if(qs.length!==5) salah.push([p,l,"jumlah"]); if(ks.size<5) salah.push([p,l,"kembar",qs.map(U.kunci).join(" | ")]);
   for(const q of qs){ total++; set.add(U.kunci(q)); (jenis[p]=jenis[p]||{})[q.j]=1+((jenis[p]||{})[q.j]||0);
    let e=null; const s=q.seq;
    if(q.j==="tambah") e=q.a+q.b; else if(q.j==="kurang") e=q.a-q.b; else if(q.j==="hilang") e=q.c-q.a; else if(q.j==="kali") e=q.a*q.b; else if(q.j==="bagi") e=q.a/q.b;
    else if(["bulat","satuan","simpan","ratus"].includes(q.j)) e=q.mode==="+"?q.a+q.b:q.a-q.b;
    else if(q.j==="duaLangkah"){ const k=q.mode.startsWith("kali")?q.a*q.b:q.a+q.b; e=q.mode.endsWith("+")?k+q.c:k-q.c; }
    else if(q.j==="urut") e=q.a+q.di*q.langkah; else if(q.j==="nilai") e=Number(String(q.n)[q.di].padEnd(String(q.n).length-q.di,"0"));
    if(e!==null){ if(e!==q.ans||!Number.isInteger(e)||e<0) salah.push([p,l,U.kunci(q)]); const c=U.pilihan(q.ans,4); if(!c.includes(q.ans)||new Set(c).size!==4||c.some(v=>v<0)) salah.push([p,l,"pilihan",c]); }
    if(q.kisah&&/[{}]|undefined/.test(q.kisah)) salah.push([p,l,q.kisah]);
    if(["simpan","satuan","bulat"].includes(q.j)&&(q.ans>100||q.a>100)) salah.push([p,l,"lebih100",U.kunci(q)]);
   }} unik[p+"."+l]=set.size; }
 return {total,salah:salah.slice(0,8),nsalah:salah.length,unik,jenis}; }"""
REN=r"""(arg) => { const U=PP.angkaUji, out=[], seen={}; const st=document.getElementById('stage');
 PP.openGame('angka');
 for(let p=1;p<=arg.maks;p++) for(let l=1;l<=5;l++) for(let r=0;r<arg.r;r++) for(const q of U.buat(p,l,5)){
  st.innerHTML=''; st.className='stage stage-angka'; seen[q.j]=(seen[q.j]||0)+1;
  U.tampil(q,st,{hidup:()=>true,benar(){},salah(){}});
  const b=st.getBoundingClientRect(); let lo=1e9,hi=-1e9,L=1e9,R=-1e9; for(const c of st.querySelectorAll('.choice,.math-card,.eq,.cmp-box,.big-number,.num-train,.bil,.car,.obj,.titik,.piring')){const x=c.getBoundingClientRect(); lo=Math.min(lo,x.top);hi=Math.max(hi,x.bottom);L=Math.min(L,x.left);R=Math.max(R,x.right);}
  const over=Math.round(Math.max(b.top-lo,hi-innerHeight,-L,R-innerWidth)); if(over>1) out.push([over,U.kunci(q),q.kisah?'kisah':'']);
 } out.sort((a,b)=>b[0]-a[0]); const per={}; out.forEach(o=>{const j=o[1].split(':')[0]; per[j]=per[j]||[0,o]; per[j][0]++;}); return {n:out.length,per,seen}; }"""
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    for w,h in ((414,820),(390,700)):
      c=b.new_context(viewport={"width":w,"height":h},service_workers="block"); pg=c.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
      pg.goto("http://localhost:8830/index.html"); pg.wait_for_timeout(1500)
      pg.add_style_tag(content="*{animation:none!important}")
      if w==414:
        r=pg.evaluate(DATA); print("soal diperiksa",r["total"],"salah",r["nsalah"],r["salah"])
        u=r["unik"]; print("variasi per level:",{k:v for k,v in u.items() if int(k.split('.')[0])<=24}); print({k:list(v) for k,v in r["jenis"].items() if int(k)<=23})
      r=pg.evaluate("()=>{ PP.speak=()=>Promise.resolve(); }"); r=pg.evaluate(REN,{"maks":26,"r":6}); print(w,h,"keluar layar:",r["n"],json.dumps(r["per"]),r["seen"]); print("err",errs[:3])
    b.close()
finally: srv.kill()
