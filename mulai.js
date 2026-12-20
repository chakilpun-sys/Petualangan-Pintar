// =====================================================================
// MULAI: tirai pembuka, layar loading, service worker (offline + update otomatis)
// =====================================================================
(function () {
  const fill = document.getElementById("loadbar-fill");
  const text = document.getElementById("load-text");
  const btn = document.getElementById("btn-start");
  document.getElementById("curtain-version").textContent = "Versi " + APP_VERSION;

  let shown = false;
  let lastMove = Date.now(), maxPct = 0, lastGagal = 0;
  // kemajuan hanya dihitung saat persentase naik ke rekor baru; putaran ulang yang mulai dari 0 tidak dihitung
  function setProgress(done, total, gagal) {
    lastGagal = gagal || 0;
    const pct0 = total ? Math.round((done / total) * 100) : 100;
    if (pct0 > maxPct) { maxPct = pct0; lastMove = Date.now(); }
    const pct = maxPct;
    fill.style.width = pct + "%";
    text.textContent = pct >= 100 ? "Siap bermain!" : "Menyiapkan permainan… " + pct + "%";
    if (pct >= 100) ready();
  }
  function ready() {
    if (shown) return;
    shown = true;
    fill.style.width = "100%";
    text.textContent = "Siap bermain!";
    btn.classList.remove("hidden");
  }

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.addEventListener("message", e => {
      if (e.data && e.data.type === "precache") setProgress(e.data.done, e.data.total, e.data.gagal);
    });
    navigator.serviceWorker
      .register("sw.js")
      .then(reg => {
        reg.update().catch(() => {});
        const ask = () => {
          const w = navigator.serviceWorker.controller || reg.active || reg.waiting || reg.installing;
          if (w) w.postMessage({ type: "check" });
        };
        if (navigator.serviceWorker.controller) ask();
        else navigator.serviceWorker.ready.then(ask);
      })
      .catch(() => ready());
  } else {
    let p = 0;
    const t = setInterval(() => {
      p += 20;
      setProgress(p, 100);
      if (p >= 100) clearInterval(t);
    }, 120);
  }
  // Tombol baru muncul saat persiapan 100%. Pengaman: kalau angka macet total 30 detik
  // (sinyal mati/menggantung), tombol tetap muncul supaya anak tidak terkunci.
  const guard = setInterval(() => {
    if (shown) { clearInterval(guard); return; }
    if (Date.now() - lastMove > 30000) {
      clearInterval(guard);
      // sebagian file belum ada: tetap boleh masuk, tapi jelaskan dengan jujur
      text.textContent = lastGagal > 0 ? "Sebagian permainan belum siap. Coba buka lagi nanti." : "Koneksi lambat, tetap bisa main";
      ready();
      text.textContent = lastGagal > 0 ? "Sebagian permainan belum siap. Coba buka lagi nanti." : "Koneksi lambat, tetap bisa main";
    }
  }, 2000);

  // Siapkan musik menu lebih awal
  PP.loadBuffer(PP.TRACKS.menu).catch(() => {});

  PP.renderMenu();

  PP.tap(btn, () => {
    if (PP.started()) return;
    PP.unlockAudio();
    // iPhone: suara pemandu harus "dibuka" langsung dari ketukan
    try {
      const u = new SpeechSynthesisUtterance(" ");
      u.volume = 0;
      speechSynthesis.speak(u);
    } catch (e) {}
    PP.markStarted();
    PP.sfx.levelup();
    PP.music("menu");
    PP.playMusic();
    const c = document.getElementById("curtain");
    c.classList.add("open");
    setTimeout(() => PP.greet(), 500);
    setTimeout(() => { c.style.display = "none"; }, 1300);
    // muat musik lain diam-diam
    setTimeout(() => Object.values(PP.TRACKS).forEach(f => PP.loadBuffer(f).catch(() => {})), 2500);
  });
})();
