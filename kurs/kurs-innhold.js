/* kurs-innhold.js — henter kurssiden fra serveren etter innlogging.
   Innholdet ligger i det private repoet dmarketing-kurs-premium/nettsidekurset/. */
(function () {
  var s = window.kursSession;
  if (!s) return; // auth.js sender allerede til innlogging

  var deler = location.pathname.replace(/index\.html$/, '').split('/').filter(Boolean);
  var side = deler.length > 1 ? deler[deler.length - 1] : 'index';

  function visFeil() {
    document.getElementById('kurs-laster').style.display = 'none';
    document.getElementById('kurs-feil').style.display = 'block';
  }

  fetch('https://kurs-api.etdconsulting.no/kurs-side', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: s.email, hash: s.hash, side: side })
  })
    .then(function (r) {
      if (r.status === 401) { window.kursLogout(); return; }
      return r.json().then(function (d) {
        if (!d.ok) { visFeil(); return; }
        var anker = location.hash.slice(1);
        document.open();
        document.write(d.html);
        document.close();
        if (anker) {
          window.addEventListener('load', function () {
            var el = document.getElementById(decodeURIComponent(anker));
            if (el) el.scrollIntoView();
          });
        }
      });
    })
    .catch(visFeil);
})();
