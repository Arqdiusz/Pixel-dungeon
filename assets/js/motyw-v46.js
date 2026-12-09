/* motyw-v46.js — motyw jasny / ciemny. Tryb: auto (z systemu) | jasny | ciemny, zapis w localStorage ('giermekMotyw').
 * Klasę html.ciemny ustawia też mały skrypt w <head> game.html (przed pierwszym rysowaniem, bez błysku).
 * Wartości kolorów ciemnego motywu: assets/css/theme.css (blok html.ciemny). Przełącznik w panelu „Opcje”. */
(() => {
  'use strict';
  const KEY = 'giermekMotyw';
  const MODES = [['auto', 'Auto'], ['jasny', 'Jasny'], ['ciemny', 'Ciemny']];
  const mq = matchMedia('(prefers-color-scheme: dark)');
  const get = () => { try { const v = localStorage.getItem(KEY); return MODES.some(m => m[0] === v) ? v : 'auto'; } catch (e) { return 'auto'; } };
  const isDark = m => m === 'ciemny' || (m === 'auto' && mq.matches);
  // Kolor('--nazwa') = aktualna wartość zmiennej z theme.css (dla canvasu i HTML budowanego w JS). Pamięć podręczna czyszczona przy zmianie motywu.
  let cache = {};
  const Kolor = n => cache[n] || (cache[n] = getComputedStyle(document.documentElement).getPropertyValue(n).trim());
  const apply = () => { const d = isDark(get()); if (document.documentElement.classList.contains('ciemny') !== d) cache = {}; document.documentElement.classList.toggle('ciemny', d); };
  const set = m => { try { localStorage.setItem(KEY, m); } catch (e) { /* zapis zablokowany: motyw działa do końca sesji strony */ } apply(); };
  if (mq.addEventListener) mq.addEventListener('change', apply);
  addEventListener('storage', e => { if (e.key === KEY) apply(); });
  window.Motyw = { get, set, apply, ciemny: () => isDark(get()) };
  window.Kolor = Kolor;
  apply();

  function row(g) {
    const r = document.createElement('div');
    r.className = 'motyw46'; r.setAttribute('role', 'group'); r.setAttribute('aria-label', 'Motyw');
    const t = document.createElement('span'); t.textContent = 'Motyw'; r.append(t);
    const sync = () => r.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.m === get())));
    for (const [m, label] of MODES) {
      const b = document.createElement('button'); b.type = 'button'; b.dataset.m = m; b.textContent = label;
      b.onclick = () => { set(m); sync(); };
      r.append(b);
    }
    sync(); g.after(r);
  }

  const old = { panel };
  panel = function (type) {
    old.panel(type);
    if (type === 'menu' && !busy) {
      const g = $('dialogBody').querySelector('.menuGrid');
      if (g && !$('dialogBody').querySelector('.motyw46')) row(g);
    }
  };
})();
