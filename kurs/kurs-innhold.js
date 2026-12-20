/* kurs-innhold.js — henter kurssiden fra serveren etter innlogging.
   Innholdet ligger i det private repoet dmarketing-kurs-premium/nettsidekurset/. */
(function () {
  var s = window.kursSession;
  if (!s) return; // auth.js sender allerede til innlogging

  var deler = location.pathname.replace(/index\.html$/, '').split('/').filter(Boolean);
  var side = deler.length > 1 ? deler[deler.length - 1] : 'index';

  // Engelsk kurs: samme adresser, men siden hentes med en- foran. Laget av bygg-engelsk.py.
  var engelsk = false;
  try { engelsk = localStorage.getItem('kurs_sprak') === 'en'; } catch (e) {}

  function medSprakknapp(html) {
    var erEn = /<html[^>]*lang="en"/.test(html);
    if (erEn) html = html.replace(/\/kurs\/hjelp\.js/, '/kurs/en/hjelp.js');
    return html.replace(/(<div class="kurs-topp">.*?)(<a href="mailto:[^"]*">[^<]*<\/a>)/, function (_, for_, hjelp) {
      return for_ + '<span class="kurs-hoyre"><a href="?lang=' + (erEn ? 'no" lang="no">Norsk' : 'en" lang="en">English') + '</a>' + hjelp + '</span>';
    });
  }

  function visFeil() {
    document.getElementById('kurs-laster').style.display = 'none';
    document.getElementById('kurs-feil').style.display = 'block';
  }

  function hent(navn) {
    return fetch('https://kurs-api.etdconsulting.no/kurs-side', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: s.email, hash: s.hash, side: navn })
    });
  }

  // Mangler den engelske siden, vises den norske
  (engelsk ? hent('en-' + side).then(function (r) { return r.status === 404 ? hent(side) : r; }) : hent(side))
    .then(function (r) {
      if (r.status === 401) { window.kursLogout(); return; }
      return r.json().then(function (d) {
        if (!d.ok) { visFeil(); return; }
        var anker = location.hash.slice(1);
        document.open();
        document.write(medSprakknapp(d.html));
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
