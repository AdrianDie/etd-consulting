/* Laget av bygg-engelsk.py. Rett i den norske filen og i _engelsk/skript-en.txt. */
/* hjelp.js — hjelperen (chatboten) i kurset. Kursserveren legger den til på sidene.
   Tjenesten er avslått når ingen bruker den, og startes først når kunden åpner chatten. */
(function () {
  var s = window.kursSession;
  if (!s || document.getElementById('kurs-hjelp')) return;
  var API = 'https://kurs-api.etdconsulting.no';
  var STARTTID = 3; // sekunder en kaldstart vanligvis tar
  var LAGER = 'kurs_hjelp_v1';
  var side = (location.pathname.replace(/index\.html$/, '').split('/').filter(Boolean).slice(1).pop()) || '';

  var meldinger = [];
  try {
    var l = JSON.parse(sessionStorage.getItem(LAGER) || 'null');
    if (l && l.email === s.email) meldinger = l.meldinger; else sessionStorage.removeItem(LAGER);
  } catch (e) {}
  function lagre() { try { sessionStorage.setItem(LAGER, JSON.stringify({ email: s.email, meldinger: meldinger.slice(-30) })); } catch (e) {} }

  var vert = document.createElement('div');
  vert.id = 'kurs-hjelp';
  document.body.appendChild(vert);
  var rot = vert.attachShadow({ mode: 'open' });
  rot.innerHTML = '<style>' +
    ':host{all:initial}*{box-sizing:border-box;font-family:"Public Sans","Helvetica Neue",Arial,sans-serif}[hidden]{display:none!important}' +
    'button{cursor:pointer;font-size:15px}button:focus-visible,textarea:focus-visible{outline:2px solid #2251ff;outline-offset:2px}' +
    '.apne{position:fixed;right:20px;bottom:20px;z-index:9998;background:#051c2c;color:#fff;border:0;padding:14px 20px;font-weight:500;box-shadow:0 6px 24px rgba(5,28,44,.28)}.apne:hover{background:#2251ff}' +
    '.panel{position:fixed;right:20px;bottom:20px;z-index:9999;width:400px;height:min(640px,calc(100dvh - 40px));background:#fff;border:1px solid #ccc;display:flex;flex-direction:column;box-shadow:0 12px 48px rgba(5,28,44,.3);color:#222;font-size:15px;line-height:1.5}' +
    '.topp{background:#051c2c;color:#fff;padding:14px 16px;display:flex;align-items:center;gap:12px}.topp b{font-weight:500;font-size:16px;display:block}.topp span{font-size:13px;color:#c9d3dc}.topp div{flex:1}.topp button{background:none;border:0;color:#fff;font-size:13px;padding:6px}.topp .lukk{font-size:22px;line-height:1}' +
    '.start{padding:16px;border-bottom:1px solid #ddd;background:#f5f5f3}.start p{margin:0 0 10px}.start .tid{display:flex;justify-content:space-between;font-weight:500}.start small{display:block;font-size:13px;color:#555;margin-top:10px}' +
    '.spor{height:8px;background:#dcdfe3;overflow:hidden}.fyll{height:100%;width:0;background:#2251ff;transition:width .25s linear}' +
    '.logg{flex:1;overflow-y:auto;padding:16px;display:flex;flex-direction:column;gap:12px}.m{max-width:88%;padding:10px 13px;white-space:pre-wrap;overflow-wrap:anywhere}.kunde{align-self:flex-end;background:#2251ff;color:#fff}.hjelper{align-self:flex-start;background:#f0f1f3}.feil{align-self:flex-start;background:#fdecea;color:#8a1c12}.m a{color:#2251ff}' +
    '.prikker i{display:inline-block;width:7px;height:7px;margin-right:4px;background:#8a94a0;border-radius:50%;animation:p 1s infinite}.prikker i:nth-child(2){animation-delay:.15s}.prikker i:nth-child(3){animation-delay:.3s}@keyframes p{50%{opacity:.25}}' +
    'form{border-top:1px solid #ddd;padding:12px}textarea{width:100%;height:64px;resize:none;border:1px solid #bbb;padding:10px;font-size:16px;line-height:1.4;color:#222;background:#fff;border-radius:0}.rad{display:flex;gap:8px;margin-top:8px}.rad button{padding:10px 14px;border:1px solid #bbb;background:#fff;color:#222}.rad .send{margin-left:auto;background:#00a9f4;border-color:#00a9f4;color:#000;font-weight:500}.rad .send:disabled{opacity:.5;cursor:default}' +
    '.bilde{display:flex;align-items:center;gap:8px;margin-bottom:8px;font-size:13px}.bilde img{height:44px}.bilde button{border:0;background:none;color:#2251ff;font-size:13px}.info{font-size:12px;color:#555;margin:8px 0 0}' +
    '.intro{flex:1;overflow-y:auto;padding:24px 20px}.intro h2{font-size:22px;font-weight:500;line-height:1.25;margin:0 0 12px;color:#000}.intro p{margin:0 0 12px}.intro ul{margin:0 0 20px;padding-left:20px}.intro li{margin-bottom:6px}.intro .ok{display:block;width:100%;background:#00a9f4;color:#000;border:0;padding:14px;font-size:16px;font-weight:500}.intro .ok:hover{background:#2251ff;color:#fff}.intro a{display:block;text-align:center;margin-top:14px;color:#2251ff;font-size:14px}.intro:not([hidden])~*{display:none}' +
    '@media(max-width:520px){.panel{right:0;bottom:0;width:100%;height:100dvh;border:0}.apne{right:14px;bottom:14px}}@media(prefers-reduced-motion:reduce){.fyll{transition:none}.prikker i{animation:none}}@media print{.apne,.panel{display:none}}' +
    '</style>' +
    '<button class="apne" type="button">Ask for help</button>' +
    '<section class="panel" role="dialog" aria-label="Help with the course" hidden>' +
      '<div class="topp"><div><b>Help with the course</b><span class="hvor"></span></div><button type="button" class="ny">New conversation</button><button type="button" class="lukk" aria-label="Close">×</button></div>' +
      '<div class="intro" hidden><h2>Try the chatbot first</h2><p>Are you stuck? We recommend asking the chatbot. You usually get faster and more precise help here than by email.</p>' +
        '<ul><li>It sees which module you are on.</li><li>You can send screenshots of what you see.</li><li>It answers in seconds, around the clock.</li></ul>' +
        '<button type="button" class="ok">OK, start the chatbot</button><a href="mailto:adrian@etdconsulting.no">I would rather send an email</a></div>' +
      '<div class="start" hidden><p class="tid"><span class="status" role="status">The helper is starting up</span><span class="ned"></span></p>' +
        '<div class="spor" role="progressbar" aria-label="Start-up" aria-valuemin="0" aria-valuemax="100"><div class="fyll"></div></div>' +
        '<small class="hvorfor">The helper is switched off when nobody uses it, to keep costs down. That is why it needs a few seconds to start. You can write your question right away.</small></div>' +
      '<div class="logg" role="log" aria-live="polite"></div>' +
      '<form><div class="bilde" hidden><img alt="Your screenshot"><span>Screenshot attached</span><button type="button">Remove</button></div>' +
        '<textarea maxlength="2000" aria-label="Your question" placeholder="What are you stuck on?"></textarea>' +
        '<div class="rad"><button type="button" class="velg">Attach screenshot</button><button class="send">Send</button></div>' +
        '<input type="file" accept="image/*" hidden><p class="info">The answers are made by AI and can be wrong. Questions and images are sent to OpenAI to create the answer. Don\'t share passwords or card numbers.</p></form>' +
    '</section>';
  var $ = function (q) { return rot.querySelector(q); };
  var panel = $('.panel'), logg = $('.logg'), felt = $('textarea'), send = $('.send'), fil = $('input[type=file]');
  var tilstand = 'av', opptatt = false, venter = false, bilde = '', sistBrukt = 0, teller;

  var tittel = document.querySelector('h1');
  var sidenavn = side && tittel ? tittel.textContent.trim() : 'The overview';
  $('.hvor').textContent = 'You are on: ' + sidenavn;

  function tryggHtml(t) {
    return t.replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; })
      .replace(/\[([^\]\n]+)\]\((\/kurs\/[a-z0-9\/-]*)\)/g, '<a href="$2">$1</a>')
      .replace(/\*\*([^*\n]+)\*\*/g, '<b>$1</b>');
  }
  function boble(fra, tekst) {
    var d = document.createElement('div');
    d.className = 'm ' + fra;
    if (fra === 'hjelper') d.innerHTML = tryggHtml(tekst); else d.textContent = tekst;
    logg.appendChild(d); logg.scrollTop = logg.scrollHeight;
    return d;
  }
  function tegn() {
    logg.innerHTML = '';
    boble('hjelper', 'Hi! I know the whole course and can see that you are on “' + sidenavn + '”. What are you stuck on? Feel free to attach a screenshot.');
    meldinger.forEach(function (m) { boble(m.fra, m.tekst); });
  }
  function kall(sti, data) {
    data.email = s.email; data.hash = s.hash;
    var stopp = new AbortController(), t = setTimeout(function () { stopp.abort(); }, 90000);
    return fetch(API + sti, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(data), signal: stopp.signal })
      .then(function (r) {
        if (r.status === 401) { window.kursLogout(); throw new Error('You need to log in again.'); }
        return r.json().then(function (d) { if (!d.ok) throw new Error(r.status === 429 ? 'The helper has reached its limit for now. Write to adrian@etdconsulting.no, and we will help you.' : 'The helper is not answering right now. Try again, or write to adrian@etdconsulting.no.'); return d; });
      })
      .catch(function (e) { throw e instanceof TypeError || e.name === 'AbortError' || e.name === 'SyntaxError' ? new Error('Cannot reach the helper. Check your connection and try again.') : e; })
      .finally(function () { clearTimeout(t); });
  }

  function start() {
    if (tilstand === 'starter') return;
    tilstand = 'starter';
    var t0 = Date.now();
    $('.status').textContent = 'The helper is starting up'; $('.hvorfor').hidden = false;
    function oppdater() {
      var gatt = (Date.now() - t0) / 1000, igjen = Math.ceil(STARTTID - gatt);
      var pst = Math.round(gatt < STARTTID ? gatt / STARTTID * 90 : 90 + 9 * (1 - Math.exp((STARTTID - gatt) / STARTTID)));
      if (gatt > 0.6) $('.start').hidden = false; // våken allerede: ikke vis noe
      $('.fyll').style.width = pst + '%'; $('.spor').setAttribute('aria-valuenow', pst);
      $('.ned').textContent = pst + '% · ' + (igjen > 0 ? 'about ' + igjen + ' sec left' : 'almost ready');
    }
    clearInterval(teller); oppdater(); teller = setInterval(oppdater, 250);
    kall('/hjelp-start', {}).then(function () {
      clearInterval(teller); tilstand = 'klar'; sistBrukt = Date.now();
      $('.fyll').style.width = '100%'; $('.ned').textContent = '100%'; $('.status').textContent = 'Ready to help';
      setTimeout(function () { if (tilstand === 'klar') $('.start').hidden = true; }, 700);
      if (venter) { venter = false; spor(); }
    }).catch(function (e) {
      clearInterval(teller); tilstand = 'av'; $('.start').hidden = true;
      feil(e.message);
    });
  }
  function feil(tekst) {
    venter = false; opptatt = false; send.disabled = false;
    var p = $('.prikker'); if (p) p.remove();
    var d = boble('feil', tekst + ' ');
    var b = document.createElement('button'); b.type = 'button'; b.textContent = 'Try again';
    b.onclick = function () { d.remove(); var sist = meldinger[meldinger.length - 1]; if (sist && sist.fra === 'kunde') { opptatt = true; send.disabled = true; visPrikker(); venter = true; } start(); };
    d.appendChild(b);
  }
  function visPrikker() {
    var d = boble('hjelper', ''); d.classList.add('prikker'); d.setAttribute('aria-label', 'Writing an answer'); d.innerHTML = '<i></i><i></i><i></i>';
  }
  function avsnitt() {
    var treff = '';
    document.querySelectorAll('article h2, article h3').forEach(function (h) { var r = h.getBoundingClientRect(); if (r.height && r.top < innerHeight * 0.6) treff = h.textContent.trim(); });
    return treff;
  }
  function spor() {
    var lop = ''; try { lop = localStorage.getItem('kurs_lop') || ''; } catch (e) {}
    var medBilde = bilde;
    kall('/hjelp', { side: side, lop: lop, avsnitt: avsnitt(), meldinger: meldinger.slice(-12), bilde: medBilde }).then(function (d) {
      var p = $('.prikker'); if (p) p.remove();
      meldinger.push({ fra: 'hjelper', tekst: d.svar }); lagre();
      var b = boble('hjelper', d.svar); logg.scrollTop = b.offsetTop - logg.offsetTop - 12;
      settBilde(''); opptatt = false; send.disabled = false; sistBrukt = Date.now();
    }).catch(function (e) { feil(e.message); });
  }
  $('form').addEventListener('submit', function (e) {
    e.preventDefault();
    var t = felt.value.trim();
    if (opptatt || (!t && !bilde)) return;
    opptatt = true; send.disabled = true;
    meldinger.push({ fra: 'kunde', tekst: t || 'What should I do here? See the screenshot.' }); lagre();
    boble('kunde', meldinger[meldinger.length - 1].tekst + (bilde ? '\n(screenshot attached)' : ''));
    felt.value = ''; $('.bilde').hidden = true; visPrikker();
    // Etter 10 minutter uten bruk kan hjelperen ha slått seg av: start den på nytt.
    if (tilstand === 'klar' && Date.now() - sistBrukt < 600000) spor(); else { venter = true; start(); }
  });
  felt.addEventListener('keydown', function (e) { if (e.key === 'Enter' && !e.shiftKey && !e.isComposing) { e.preventDefault(); $('form').requestSubmit(); } });

  function settBilde(url) { bilde = url; $('.bilde').hidden = !url; if (url) $('.bilde img').src = url; fil.value = ''; }
  function lesBilde(f) {
    if (!f || f.type.indexOf('image/') !== 0 || opptatt) return;
    var img = new Image(), u = URL.createObjectURL(f);
    img.onload = function () {
      var k = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
      c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(u); settBilde(c.toDataURL('image/jpeg', 0.85)); felt.focus();
    };
    img.onerror = function () { URL.revokeObjectURL(u); boble('feil', 'Could not read the image. Try a PNG or JPG image.'); };
    img.src = u;
  }
  $('.velg').onclick = function () { fil.click(); };
  fil.onchange = function () { lesBilde(fil.files[0]); };
  $('.bilde button').onclick = function () { settBilde(''); };
  felt.addEventListener('paste', function (e) { var f = [].find.call(e.clipboardData.files, function (x) { return x.type.indexOf('image/') === 0; }); if (f) { e.preventDefault(); lesBilde(f); } });

  // Anbefalingen vises én gang per besøk. Chatboten startes først når kunden trykker OK.
  function harSettIntro() { try { return sessionStorage.getItem('kurs_hjelp_intro') === '1'; } catch (e) { return false; } }
  function apne() {
    panel.hidden = false; $('.apne').hidden = true;
    if (harSettIntro() || meldinger.length) { visChat(); return; }
    $('.ny').hidden = true; $('.intro').hidden = false; $('.ok').focus();
  }
  $('.ok').onclick = function () { try { sessionStorage.setItem('kurs_hjelp_intro', '1'); } catch (e) {} visChat(); };
  function visChat() { $('.intro').hidden = true; $('.ny').hidden = false; tegn(); if (opptatt) visPrikker(); felt.focus(); if (tilstand !== 'klar' || Date.now() - sistBrukt > 600000) start(); }
  function lukk() { panel.hidden = true; $('.apne').hidden = false; $('.apne').focus(); }
  $('.apne').onclick = apne; $('.lukk').onclick = lukk;
  // «Trenger du hjelp?» øverst på siden åpner chatten i stedet for e-post
  document.addEventListener('click', function (e) {
    var l = e.target.closest && e.target.closest('a[href^="mailto:"]');
    if (l && l.textContent.trim() === 'Need help?') { e.preventDefault(); if (panel.hidden) apne(); }
  });
  $('.ny').onclick = function () { if (opptatt) return; meldinger = []; lagre(); settBilde(''); tegn(); felt.focus(); };
  panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') lukk(); });
})();
