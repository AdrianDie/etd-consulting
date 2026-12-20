(function () {
  // ============================================================
  //  Kurs-autentisering v3 — per-bruker (email + PBKDF2)
  // ============================================================

  var TOKEN_KEY = 'kurs_auth_v3';

  // Språk: ?lang=en eller ?lang=no lagres, så kurset husker valget
  var lang = /[?&]lang=(en|no)\b/.exec(location.search);
  if (lang) { try { localStorage.setItem('kurs_sprak', lang[1]); } catch (e) {} }

  // Skjul siden umiddelbart
  document.documentElement.style.visibility = 'hidden';

  var session = null;
  try {
    session = JSON.parse(localStorage.getItem(TOKEN_KEY) || 'null');
  } catch(e) {}

  // Token valideres som 64-tegns hex — avhengig av passordet, ikke en hardkodet streng
  var validToken = session && typeof session.token === 'string' && /^[a-f0-9]{64}$/.test(session.token);

  var SESSION_MS = 8 * 60 * 60 * 1000; // 8 timer
  var expired = !session || !session.loginAt || (Date.now() - session.loginAt > SESSION_MS);

  if (!validToken || !session.email || expired) {
    localStorage.removeItem(TOKEN_KEY);
    window.location.replace('/kurs/login/');
    return;
  }

  // Innlogget — vis siden
  document.documentElement.style.visibility = '';

  function escHtml(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  var info = document.getElementById('kurs-user-info');
  if (info) {
    info.innerHTML =
      escHtml(session.email) + '  &middot;  ' +
      '<button onclick="kursLogout()" ' +
      'style="text-decoration:underline;cursor:pointer;background:none;border:none;' +
      'color:inherit;font:inherit;padding:0;">Logg ut</button>';
  }

  window.kursLogout = function () {
    localStorage.removeItem(TOKEN_KEY);
    window.location.replace('/kurs/login/');
  };

  window.kursSession = session;
  window.kursHarTilgang = function (ent) {
    return !!(session && Array.isArray(session.entitlements) && session.entitlements.indexOf(ent) !== -1);
  };

  // Henter fersk rettighetsliste fra serveren og oppdaterer den mellomlagrede
  // økten. Bruk denne rett før en kursHarTilgang-sjekk som avgjør om noe låses,
  // sesjonen kan ellers være opptil 8 timer gammel og gjenspeile en tilgang
  // som er gitt etter siste innlogging. Feiler kallet, beholdes eksisterende
  // (mulig utdaterte) rettigheter uendret, ingen utlogging eller feilmelding.
  window.kursRefreshEntitlements = function () {
    if (!session || !session.email || !session.hash) return Promise.resolve(false);
    return fetch('https://kurs-api.etdconsulting.no/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: session.email, hash: session.hash })
    })
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (!data.ok) return false;
        session.entitlements = data.entitlements || [];
        localStorage.setItem(TOKEN_KEY, JSON.stringify(session));
        return true;
      })
      .catch(function () { return false; });
  };
})();
