/* uklad-v46.js — wybór układu: Auto / Pion / Poziom, wiersz w panelu „Opcje” (pod wierszem Motyw).
 * Zapis w localStorage ('giermekUklad'), ramkę (index.html + viewport.js) informujemy wiadomością i zdarzeniem storage.
 * Ma sens tylko wewnątrz ramki; przy otwarciu game.html bezpośrednio wiersz się nie pokazuje. */
(() => {
  'use strict';
  const KEY = 'giermekUklad';
  const MODES = [['auto', 'Auto'], ['pion', 'Pion'], ['poziom', 'Poziom']];
  const get = () => { try { const v = localStorage.getItem(KEY); return MODES.some(m => m[0] === v) ? v : 'auto'; } catch (e) { return 'auto'; } };
  const set = m => {
    try { localStorage.setItem(KEY, m); } catch (e) { /* zapis zablokowany: układ zmieni się do odświeżenia */ }
    try { parent.postMessage({ type: 'giermek-uklad' }, location.origin); } catch (e) { /* brak ramki */ }
  };
  window.Uklad = { get, set };

  function row(after) {
    const r = document.createElement('div');
    r.className = 'motyw46 uklad46'; r.setAttribute('role', 'group'); r.setAttribute('aria-label', 'Układ ekranu');
    const t = document.createElement('span'); t.textContent = 'Układ'; r.append(t);
    const sync = () => r.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === get())));
    for (const [m, label] of MODES) {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.m = m; b.textContent = label;
      b.onclick = () => { set(m); sync(); };
      r.append(b);
    }
    sync(); after.after(r);
  }

  const old = { panel };
  panel = function (type) {
    old.panel(type);
    if (type === 'menu' && !busy && window.parent !== window) {
      const body = $('dialogBody'), anchor = body.querySelector('.motyw46') || body.querySelector('.menuGrid');
      if (anchor && !body.querySelector('.uklad46')) row(anchor);
    }
  };
})();
