/* sprak.js — engelsk versjon av innloggingssidene. Valget deles med kurset (kurs_sprak). */
(function () {
  var m = /[?&]lang=(en|no)\b/.exec(location.search), en = false;
  try { if (m) localStorage.setItem('kurs_sprak', m[1]); en = localStorage.getItem('kurs_sprak') === 'en'; } catch (e) { en = !!m && m[1] === 'en'; }

  var T = {
    'Nettsidekurs': 'Website course',
    'Nettsidekurs · ETD Consulting': 'Website course · ETD Consulting',
    'Logg inn for å fortsette': 'Log in to continue',
    'Kurset er kun tilgjengelig for kunder av ETD Consulting.': 'The course is only available to customers of ETD Consulting.',
    'E-post': 'Email', 'Passord': 'Password', 'din@epost.no': 'you@example.com', 'Ditt passord': 'Your password',
    'Logg inn': 'Log in', 'Sjekker…': 'Checking…', 'Glemt passordet?': 'Forgot your password?',
    'Har du ikke fått tilgang?': 'Don\'t have access?', 'Kontakt:': 'Contact:', 'Kontakt': 'Contact',
    'Feil e-post eller passord. Prøv igjen.': 'Wrong email or password. Try again.',
    'Fyll inn e-post og passord.': 'Enter your email and password.',
    'For mange forsøk. Vent et minutt og prøv igjen.': 'Too many attempts. Wait a minute and try again.',
    'Tjenesten er midlertidig utilgjengelig. Prøv igjen.': 'The service is temporarily unavailable. Try again.',
    'Noe gikk galt. Prøv igjen.': 'Something went wrong. Try again.',
    'Noe gikk galt. Sjekk internettforbindelsen.': 'Something went wrong. Check your internet connection.',
    'Noe gikk galt. Sjekk internettforbindelsen og prøv igjen.': 'Something went wrong. Check your internet connection and try again.',
    '← Tilbake til innlogging': '← Back to login', 'Tilbake til innlogging': 'Back to login',
    'Glemt passord?': 'Forgot your password?',
    'Skriv inn e-postadressen din, så sender vi deg en lenke for å tilbakestille passordet.': 'Enter your email address, and we will send you a link to reset your password.',
    'Send tilbakestillingslenke': 'Send reset link', 'Sender…': 'Sending…', 'Sjekk innboksen': 'Check your inbox',
    'Hvis e-postadressen finnes i systemet, har vi sendt en lenke for å tilbakestille passordet.': 'If the email address is in the system, we have sent a link to reset the password.',
    'Lenken er gyldig i': 'The link is valid for', '1 time': '1 hour',
    'Velg ditt passord': 'Choose your password', 'Velg nytt passord': 'Choose a new password',
    'Velg et passord for å få tilgang til kurset.': 'Choose a password to get access to the course.',
    'Velg et nytt passord for kurset ditt.': 'Choose a new password for your course.',
    'Minst 8 tegn': 'At least 8 characters', 'Gjenta passord': 'Repeat password', 'Gjenta passordet': 'Repeat the password',
    'Sett passord og start kurset': 'Set password and start the course', 'Sett nytt passord': 'Set new password',
    'Setter passord…': 'Setting password…', 'Passord satt!': 'Password set!', 'Du sendes videre til kurset…': 'You are being sent to the course…',
    'Passordet må være minst 8 tegn.': 'The password must be at least 8 characters.', 'Passordene er ikke like.': 'The passwords do not match.',
    'Ugyldig lenke': 'Invalid link', 'Lenken er ugyldig eller utløpt.': 'The link is invalid or has expired.',
    'Ugyldig eller utløpt invitasjonslenke': 'Invalid or expired invitation link', 'Ugyldig eller utløpt tilbakestillingslenke': 'Invalid or expired reset link',
    'Invitasjonslenken har utløpt': 'The invitation link has expired', 'Lenken har utløpt. Be om en ny.': 'The link has expired. Ask for a new one.',
    'Lenken har utløpt. Be om en ny tilbakestillingslenke.': 'The link has expired. Ask for a new reset link.'
  };

  function oversett(rot) {
    var g = document.createTreeWalker(rot, NodeFilter.SHOW_TEXT), n;
    while ((n = g.nextNode())) {
      var t = n.data.trim().replace(/\s+/g, ' ');
      if (T.hasOwnProperty(t)) n.data = n.data.replace(/\S[\s\S]*\S|\S/, T[t]);
    }
    rot.querySelectorAll('[placeholder]').forEach(function (e) { if (T.hasOwnProperty(e.placeholder)) e.placeholder = T[e.placeholder]; });
  }

  document.addEventListener('DOMContentLoaded', function () {
    var a = document.createElement('a'), q = new URLSearchParams(location.search);
    q.set('lang', en ? 'no' : 'en');
    a.href = '?' + q; a.lang = en ? 'no' : 'en'; a.textContent = en ? 'Norsk' : 'English';
    a.style.cssText = 'position:absolute;top:16px;right:20px;padding:6px;font-size:14px;color:#52525b;text-decoration:underline';
    if (en) {
      document.documentElement.lang = 'en';
      document.title = document.title.replace('Logg inn', 'Log in').replace('Glemt passord', 'Forgot password').replace('Velg passord', 'Choose password').replace('Nettsidekurs', 'Website course');
      oversett(document.body);
      new MutationObserver(function () { oversett(document.body); }).observe(document.body, { childList: true, subtree: true, characterData: true });
    }
    document.body.appendChild(a);
  });
})();
