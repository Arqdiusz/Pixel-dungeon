/* naglowek-v94.js — zwarty nagłówek (v94.0, projekt design/hud-kronika, wariant A, zgoda Arka).
 *
 * Nagłówek #head39 i paski #bars to jeden blok: portret z cienkim paskiem EXP pod spodem; obok w linii 1 imię, „Poz. N”,
 * skrót miejsca i czasu (w walce runda) oraz złe stany jako ikonki (#stany94); w linii 2 cztery paski z ikoną i liczbą.
 * Menu po prawej. Umiejętności i bonus z posiłku nie stoją w nagłówku (trafią do zakładki Umiejętności).
 * #survivalStatus i #stany91 zostają w DOM (czytają je survival-v37, forage-v43, statusy-v91), ale są ukryte.
 * Pole kroniki nad belką: okno-gry-v76.js. Wygląd: naglowek-v94.css. Ładowany po przewodnik-v93.js.
 */
(() => {
  'use strict';
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');

  /* ── Ikony pasków i stanów (24×24, kreska jak w icons-v38.js) ───── */
  for (const [id, d] of [
    ['serce94', '<path d="M12 20S4 14.5 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 5.5-8 11-8 11z"/>'],
    ['blysk94', '<path d="M13 2 5 14h6l-1 8 9-13h-6z"/>'],
    ['moc94', '<path d="m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z"/>'],
    ['kropla94', '<path d="M12 3s6 8 6 12a6 6 0 0 1-12 0c0-4 6-12 6-12z"/>'],
    ['waga94', '<path d="M12 4v16M8 20h8M4 9l16-4M4 9l-2 5h6zM20 5l-2 5h6z"/>'],
    ['grzyb94', '<path d="M4 12a8 7 0 0 1 16 0zM10 12v7h4v-7"/>'],
    ['miska94', '<path d="M3 11h18a9 7 0 0 1-18 0zM9 7c0-2 2-2 2-4M14 7c0-2 2-2 2-4"/>'],
  ]) {
    if (document.getElementById('ic-' + id)) continue;
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'symbol');
    s.id = 'ic-' + id;
    s.setAttribute('viewBox', '0 0 24 24');
    s.innerHTML = d;
    $('icons').append(s);
  }

  /* ── Układ: portret z EXP, linia 1, paski w linii 2 ───────────── */
  const head = $('head39'), who = head.querySelector('.who39');
  const twarz = document.createElement('div');
  twarz.className = 'twarz94';
  $('face39').before(twarz);
  twarz.append($('face39'));
  if ($('exp72')) twarz.append($('exp72'));
  const lin = document.createElement('div');
  lin.className = 'lin94';
  const stany = document.createElement('div');
  stany.id = 'stany94';
  stany.hidden = true;
  lin.append(who.querySelector('.name39'), $('sub39'), stany);
  who.prepend(lin);
  who.append($('bars'));

  // Dotknięcie ikon stanów: pełny opis na karcie (przytrzymanie i najechanie myszą działają przez data-help).
  stany.onclick = () => {
    const l = [...stany.children].map((e) => e.dataset.help).filter(Boolean);
    if (!l.length || !window.Card39) return;
    Card39.info(l.length === 1 ? l[0] : 'Stany\n' + l.map((h) => h.replace('\n', ': ')).join('\n'));
  };

  /* ── Paski: ikona i liczba, pełna nazwa w podpowiedzi ──────────── */
  const RODZAJ = [
    [/^Życie/, 'hp', 'serce94'],
    [/^Stamina/, 'sta', 'blysk94'],
    [/^Chaber|^Koń|energia/, 'kon', 'horse'],
    [/^Moc/, 'moc', 'moc94'],
  ];
  function paski() {
    for (const b of $('bars').querySelectorAll('.bar')) {
      const sp = b.querySelector('span');
      if (!sp || sp.dataset.v94) continue;
      const txt = sp.textContent.trim();
      const r = RODZAJ.find(([re]) => re.test(txt));
      const m = txt.match(/(\d+)\s*\/\s*(\d+)\s*$/);
      if (!r || !m) continue;
      b.classList.add('b94', 'b94-' + r[1]);
      if (!b.dataset.help) b.dataset.help = txt.replace(/\s*\/\s*/, ' / ');
      sp.innerHTML = icon(r[2]) + '<b>' + m[1] + '/' + m[2] + '</b>';
      sp.dataset.v94 = '1';
    }
  }

  /* ── Złe stany: Krwawienie, Brak równowagi, Zatruty, Przejedzony ── */
  function lista() {
    const out = [];
    if (window.Statusy91) {
      for (const s of Statusy91.lista('hero')) {
        const n = s.k === 'krew' && Statusy91.zostalo ? Statusy91.zostalo(hero(), 'krew') : 0;
        out.push({ k: s.k, ic: s.k === 'krew' ? 'kropla94' : 'waga94', et: n ? String(n) : '', nazwa: s.nazwa, opis: s.opis });
      }
    }
    if (!asMaster()) {
      if (S.forage && S.forage.poison > S.minutes) {
        const h = Math.ceil((S.forage.poison - S.minutes) / 60);
        out.push({ k: 'trucizna', ic: 'grzyb94', et: '', nazwa: 'Zatruty', opis: 'Zepsute grzyby. Mija za ok. ' + h + ' h.' });
      }
      const sat = S.meals ? S.meals.sat || 0 : 0;
      if (sat >= 3 && window.Meals44) out.push({ k: 'syty', ic: 'miska94', et: '', nazwa: 'Przejedzony', opis: 'Sytość ' + sat + ': ' + Meals44.satTxt(sat) + '. Schodzi o 1 co 12 godzin.' });
    }
    return out;
  }
  function stanyRysuj() {
    const l = lista();
    const html = l.map((s) => '<span class="st94 ' + s.k + '" data-help="' + esc(s.nazwa + '\n' + s.opis) + '" aria-label="' + esc(s.nazwa) + '">' + icon(s.ic) + (s.et ? '<b>' + esc(s.et) + '</b>' : '') + '</span>').join('');
    if (stany._html !== html) { stany.innerHTML = html; stany._html = html; }
    stany.hidden = !l.length;
  }

  /* ── Linia 1: skrót miejsca i czasu (w pionie), w walce runda ──── */
  function podpis() {
    if (document.documentElement.classList.contains('poziom')) return;
    if (fighting()) {
      const f = $('sub39').querySelector('.fight39');
      if (f) { f.title = f.textContent; f.innerHTML = '<b>Runda ' + (S.combat.round || 1) + '</b>'; }
      return;
    }
    const w = $('sub39').querySelector('.when39');
    if (w) w.textContent = 'd.' + (1 + Math.floor(S.minutes / 1440)) + ' · ' + String(Math.floor(S.minutes / 60) % 24).padStart(2, '0') + ':' + String(S.minutes % 60).padStart(2, '0');
  }

  Hooks.wrap('render', function (next, ...args) {
    const r = next(...args);
    if (!S || titleActive) return r;
    paski();
    stanyRysuj();
    podpis();
    return r;
  });

  window.Naglowek94 = { paski, stany: stanyRysuj };
  console.log('[naglowek-v94] załadowany — zwarty nagłówek.');
})();
