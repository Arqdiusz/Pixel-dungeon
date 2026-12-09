/* opcje-v47.js — panel „Opcje” od nowa i nowe miejsca przycisków (v46.8).
 * Nagłówek: w miejscu dawnego ≡ (menu Postać/Ekwipunek/Chaber/Opcje) jest sakwa, która otwiera Ekwipunek.
 *   Postać otwiera portret, Chaber to zakładka w Ekwipunku, więc osobne menu nie jest potrzebne.
 * Okno gry: ikona Opcji (≡) w prawym górnym rogu, w pionie i w poziomie.
 * Panel Opcje: same opcje gry w dwóch sekcjach, „Gra” (zapis, wczytanie, nowa gra, ekran startowy, pomoc, DEV)
 *   i „Ekran” (motyw, układ, pełny ekran). Przyciski i wiersze budują ui.js, dev-v38.js, motyw-v46.js i uklad-v46.js;
 *   tu są tylko przenoszone do sekcji. Sekcje mają data-kol, więc w poziomie poziom.js stawia je obok siebie. */
(() => {
  'use strict';
  const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const ico = k => `<svg class="icon" aria-hidden="true"><use href="#ic-${k}"></use></svg>`;

  /* ── Nagłówek: sakwa zamiast menu ────────────────────────────────── */
  const bag = document.getElementById('menu39');
  if (bag) {
    bag.innerHTML = ico('bag');
    bag.setAttribute('aria-label', 'Ekwipunek');
    bag.dataset.help = 'Ekwipunek\nStrój, oręż, sakwa i juki. Zakładki: Postać, Ekwipunek, Chaber.';
    bag.onclick = () => { if (canAct()) panel('gear'); };
  }

  /* ── Okno gry: Opcje w prawym górnym rogu ────────────────────────── */
  const opt = mk('button', null, ico('menu'));
  opt.id = 'opt47'; opt.type = 'button';
  opt.setAttribute('aria-label', 'Opcje');
  opt.dataset.help = 'Opcje\nZapis, wczytanie, motyw, układ, pełny ekran, pomoc.';
  opt.onclick = () => { if (!busy) panel('menu'); };
  document.getElementById('view').append(opt);

  /* ── Panel Opcje ─────────────────────────────────────────────────── */
  // Pełny ekran włącza ramka (index.html), więc sprawdzamy też ją.
  const isFull = () => { try { return !!(document.fullscreenElement || parent.document.fullscreenElement); } catch (e) { return !!document.fullscreenElement; } };
  function section(title, kol) {
    const s = mk('section', 'sec40 opt47sec'); s.dataset.kol = kol;
    s.append(mk('h3', null, title));
    return s;
  }
  function rebuild() {
    const body = document.getElementById('dialogBody');
    const grid = body.querySelector('.menuGrid');
    if (!grid || body.querySelector('.opt47sec')) return;
    const by = t => [...grid.querySelectorAll('button')].find(b => b.textContent.trim() === t);
    const gra = section('Gra', 'l'), ekran = section('Ekran', 'p');
    const g1 = mk('div', 'menuGrid opt47grid');
    const zapisz = by('Zapisz');
    // Komunikat o zapisie na samym przycisku (wcześniej akapit pod spodem, w poziomie niewidoczny).
    if (zapisz) zapisz.onclick = () => {
      const ok = save(), t = zapisz.lastChild;
      t.textContent = ok ? 'Zapisano' : 'Zapis zablokowany';
      setTimeout(() => { if (t.isConnected) t.textContent = 'Zapisz'; }, 1600);
    };
    for (const t of ['Zapisz', 'Wczytaj', 'Nowa gra', 'Ekran startowy', 'Pomoc', 'Panel DEV']) { const b = by(t); if (b) g1.append(b); }
    gra.append(g1);
    const motyw = body.querySelector('.motyw46:not(.uklad46)'), uklad = body.querySelector('.uklad46');
    if (motyw) ekran.append(motyw);
    if (uklad) ekran.append(uklad);
    const full = by('Pełny ekran');
    if (full) {
      const r = mk('div', 'motyw46 full47'); r.append(mk('span', null, 'Pełny ekran'));
      full.innerHTML = ico('full') + '<span>' + (isFull() ? 'Wyłącz' : 'Włącz') + '</span>';
      const lab = () => { full.lastChild.textContent = isFull() ? 'Wyłącz' : 'Włącz'; };
      full.addEventListener('click', () => setTimeout(lab, 400));
      r.append(full); ekran.append(r);
    }
    grid.remove();
    body.prepend(gra, ekran);
  }

  const old = { panel };
  panel = function (type) {
    old.panel(type);
    if (type === 'menu' && !busy) rebuild();
  };
})();
