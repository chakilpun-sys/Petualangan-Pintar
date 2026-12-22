import subprocess,time
from playwright.sync_api import sync_playwright
srv=subprocess.Popen(["python3","-m","http.server","8831"],cwd="/home/claude/petualangan-pintar",stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
OUT="/home/claude/uji/"
try:
  with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    c=b.new_context(viewport={"width":414,"height":820},service_workers="block",device_scale_factor=1); pg=c.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    def buka():
      pg.goto("http://localhost:8831/index.html"); pg.wait_for_timeout(800)
      pg.evaluate("()=>{document.getElementById('btn-start').classList.remove('hidden');document.getElementById('btn-start').click(); window._sp=[]; PP.speak=t=>{_sp.push(t);return Promise.resolve()}; const w=PP.wait; PP.wait=ms=>w(Math.min(ms,30)); const u=PP.angkaUji}"); pg.wait_for_timeout(1500)
    shot=lambda n: (pg.wait_for_timeout(700),pg.screenshot(path=OUT+n+".png"))
    T=lambda s: pg.evaluate("s=>document.querySelector(s)?.innerText",s)
    ket=lambda p: pg.evaluate("p=>document.querySelectorAll('.pm-pulau')[p-1].click()",p)
    lev=lambda l: (pg.wait_for_timeout(450),pg.evaluate("l=>document.querySelectorAll('.pd-level')[l-1].click()",l))
    # simpanan lama: level angka 7, bintang 40
    pg.goto("http://localhost:8831/index.html"); pg.evaluate("()=>localStorage.setItem('petualangan_pintar_v5',JSON.stringify({stars:40,levels:{angka:7,kata:4},childName:'karin',stickers:[]}))")
    buka(); print("menu:",[x.replace("\n"," ") for x in pg.evaluate("()=>[...document.querySelectorAll('.gc-level')].map(x=>x.innerText)")]); shot("0menu")
    pg.click(".game-card[data-id=angka]"); shot("1peta")
    ket(2); print("kunci pulau:",pg.evaluate("()=>_sp.at(-1)"))
    ket(1); shot("2level"); lev(3); print("kunci level:",pg.evaluate("()=>_sp.at(-1)"))
    lev(1); shot("3kenalan"); pg.click(".pl-tombol.utama"); shot("4soal")
    pos=lambda: pg.evaluate("()=>{const m=PP.games.find(g=>g.id==='angka').pulau.posisi();return m?[m.p,m.l,m.layar,m.antre?m.antre.length:null,m.benar??null]:null}")
    def jawab(salah=False):
      # cari jawaban benar dari data soal
      pg.wait_for_timeout(120)
      return pg.evaluate("""(salah)=>{const m=PP.games.find(g=>g.id==='angka').pulau.posisi(); const q=m.antre[0]; let a=q.ans??q.n; if(q.j==='banyak') a=q.mode==='sedikit'?Math.min(q.a,q.b):Math.max(q.a,q.b); if(q.j==='besar') a=q.mode==='kecil'?Math.min(q.a,q.b):Math.max(q.a,q.b);
       const bt=[...document.querySelectorAll('#stage .choice,#stage .cmp-box')]; const nilai=x=>x.classList.contains('cmp-box')?x.querySelectorAll('.obj').length:+x.innerText; const t=bt.find(x=>(nilai(x)===a)!==salah&&!x.disabled); t.click(); return q.j+' '+a}""",salah)
    def tunggu(n):
      for _ in range(60):
        pg.wait_for_timeout(80); x=pos()
        if x!=n and x: return x
    def level(salahdi=()):
      i=0
      while True:
        x=pos()
        if x[2]=="hasil": break
        if i in salahdi: jawab(True); pg.wait_for_timeout(950)
        y=pos(); jawab(); 
        # tunggu soal berganti
        tok=pg.evaluate("()=>document.querySelector('#stage').firstElementChild.outerHTML.length+'|'+document.querySelector('#guide-bubble').innerText")
        for _ in range(80):
          pg.wait_for_timeout(60)
          if pos()[2]=="hasil" or not pg.evaluate("()=>!!document.querySelector('#stage .right')"): break
        i+=1
      return i
    n=level((1,)); print("jumlah tampil soal bila 1 salah (harus 11):",n,"|",T(".pl-kartu").replace("\n"," / ")); shot("5berhasil")
    print("simpanan:",pg.evaluate("()=>JSON.parse(localStorage.petualangan_pintar_v5).pulau"))
    # keluar di tengah level 2, buka lagi
    pg.click(".pl-tombol.utama"); pg.wait_for_timeout(200); jawab(); pg.wait_for_timeout(100)
    pg.click("#btn-home"); pg.wait_for_timeout(200); print("mundur ke:",T("#g-level").replace("\n"," "),"| tombol",T("#btn-home")); pg.click("#btn-home"); pg.wait_for_timeout(200); print("tombol di peta",T("#btn-home")); pg.click("#btn-home"); pg.wait_for_timeout(200)
    buka(); pg.click(".game-card[data-id=angka]"); pg.wait_for_timeout(200); print("buka ulang:",T(".pl-main").replace("\n"," "))
    pg.click(".pl-main"); 
    for k in range(4):
      pg.wait_for_timeout(200); level(); 
      if k<3: pg.click(".pl-tombol.utama")
    print("tamat:",T(".pl-kartu").replace("\n"," / "),"|",T(".pl-tombol.utama")); shot("6tamat")
    pg.evaluate("()=>document.querySelector('.pl-peti').click()"); pg.wait_for_timeout(300); print("peti:",T(".pl-peti")); pg.click(".pl-tombol.utama"); pg.wait_for_timeout(3500); print("sesudah berlayar:",T("#guide-bubble"),pg.evaluate("()=>PP.state.pulau.angka")); shot("7peta2")
    for i,l in enumerate([1,2,3,4]):
      pg.evaluate("l=>{PP.state.pulau.angka.selesai=5+l;PP.home();PP.openGame('angka')}",l); pg.click(".pl-main"); pg.wait_for_timeout(600); jawab(); pg.wait_for_timeout(1500); pg.wait_for_timeout(500); pg.screenshot(path=f"{OUT}z{i}.png")
    pg.evaluate("()=>{PP.state.pulau.angka.selesai=5;PP.home();PP.openGame('angka')}")
    # main ulang level lama tidak memajukan
    s0=pg.evaluate("()=>PP.state.pulau.angka.selesai"); ket(1); pg.wait_for_timeout(450); lev(2); pg.wait_for_timeout(200); level(); print("ulang level lama:",s0,"->",pg.evaluate("()=>PP.state.pulau.angka.selesai"))
    # pengaturan
    pg.evaluate("()=>PP.home()"); pg.click("#btn-settings"); pg.select_option("#set-levels select[data-game=angka]","9"); shot("8atur"); pg.click("#btn-save"); pg.wait_for_timeout(200); print("setelah atur:",T(".game-card[data-id=angka] .gc-level"),"| kata:",T(".game-card:nth-child(1) .gc-level"),"| bintang",T("#menu-stars"),"(1 bintang untuk ulangan)")
    # game lain
    for g in ["kata","tangkap","balap","kartu","warna","tulis"]: pg.evaluate("g=>{PP.home();PP.openGame(g)}",g); pg.wait_for_timeout(500)
    print("tombol di game lain:",T("#btn-home"),T("#g-level")); print("error:",errs[:4]); b.close()
finally: srv.kill()
