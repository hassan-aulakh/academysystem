'use strict';
(function () {
  var A = window.A;
  function splash() {
    A.$('#spLg').innerHTML = A.logo(120); A.$('#spNm').textContent = A.cfg.name; A.$('#spCt').textContent = (A.cfg.city || '').toUpperCase(); A.$('#spFt').textContent = A.footer();
  }
  function hide() { var s = A.$('#splash'); s.classList.add('out'); setTimeout(function () { s.style.display = 'none'; }, 600); }
  function start() {
    A.attIdx(); A.$('#app').style.display = 'flex'; A.render();
    if (A.cfg.bkDays && Date.now() - (A.cfg.lastBk || 0) > A.cfg.bkDays * 864e5 && A.D.students.length) setTimeout(function () { A.toast(A.t('Backup reminder: take a backup from Settings')); }, 3500);
  }
  window.onAndroidBack = function () { return A.back(); };
  A.load().then(function () {
    A.applyTheme(); splash();
    setTimeout(function () { if (A.cfg.pin) { A.lockScreen(A.cfg.pin, function () { start(); }); hide(); } else { start(); hide(); } }, 1400);
  }).catch(function (e) { document.body.innerHTML = '<div style="padding:30px;font-family:sans-serif">Database error: ' + (e && e.message) + '<br>Please restart the app.</div>'; });
})();
