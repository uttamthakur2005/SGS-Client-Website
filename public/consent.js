(() => {
  const id = document.currentScript.dataset.ga;
  const read = () => { try { return localStorage.getItem('consent'); } catch { return null; } };
  const write = v => { try { v ? localStorage.setItem('consent', v) : localStorage.removeItem('consent'); } catch { /* storage band */ } };
  function start() {
    const s = document.createElement('script');
    s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + id;
    document.head.append(s);
    window.dataLayer = window.dataLayer || [];
    function gtag() { window.dataLayer.push(arguments); }
    window.gtag = gtag;
    gtag('js', new Date()); gtag('config', id);
  }
  function ask() {
    const box = document.createElement('div');
    box.className = 'consent';
    box.innerHTML = '<p>Allow Google Analytics cookies to help us measure website visits? <a href="/privacy">Privacy Policy</a></p><button data-v="yes">Accept</button><button data-v="no">Reject</button>';
    box.addEventListener('click', e => { const v = e.target.dataset.v; if (!v) return; write(v); box.remove(); if (v === 'yes') start(); });
    document.body.append(box);
  }
  document.addEventListener('click', e => { if (e.target.matches('[data-consent-reset]')) { write(''); location.reload(); } });
  const v = read();
  if (v === 'yes') start(); else if (!v) ask();
})();
