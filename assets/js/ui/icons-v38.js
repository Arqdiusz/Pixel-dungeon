/* icons-v38.js — nowy zestaw ikon wektorowych (wybór autora gry, 2026-12-03)
 * Ładowany jako ostatni moduł.
 *
 * Gra wstawia ikony przez <use href="#ic-KLUCZ"> (init-01.js: ART → <symbol>).
 * Tu podmieniamy zawartość tych symboli, więc żaden przycisk nie wymaga zmian.
 * Siatka 24×24, linia 1,65, zaokrąglone końce. Kolory dojdą w kolejnym kroku.
 *
 * Dodatkowo:
 *  - przycisk „Wycentruj” usunięty (kamera i tak zawsze śledzi bohatera),
 *  - przycisk galopu: głowa konia + 1 strzałka (zwykła jazda) / 2 strzałki (galop),
 *  - przycisk zoomu: lupa z plusem (layout-v38.js).
 */
(() => {
  'use strict';
  const DOT = 'fill="currentColor" stroke="none"';
  const HEAD = '<path d="M10 21v-3.8l-3.6.9-2.6-1.9.9-3.7C5.7 9 8.2 6 11.6 5.1L12.8 2.5l1.5 2.6c3.7.9 6.2 4.3 6.2 8.4V21z"/><path d="M14.6 6.2c1.6 2 2.3 4.8 1.8 7.6"/><circle ' + DOT + ' cx="10.6" cy="9.6" r="1"/>';
  // Jazda / galop: pełna głowa konia przygaszona do 50%, strzałki „›” w prawym dolnym rogu
  // (wysokość 7/24) z obwódką w kolorze tła przycisku, żeby nie zlewały się z koniem.
  const chev = (double) => {
    const s = 7, tip = 21.6, bottom = 22, top = bottom - s, mid = bottom - s / 2, w = s / 2;
    const one = x => 'M' + (x - w).toFixed(2) + ' ' + top + 'L' + x.toFixed(2) + ' ' + mid + 'L' + (x - w).toFixed(2) + ' ' + bottom;
    return double ? one(tip - s * .58) + one(tip) : one(tip);
  };
  // Kolor tła przycisków — zasłony muszą być wpisane w rysunek, bo CSS nie sięga do wnętrza <use>.
  const BG = '#1e3028';
  // v46.5: cieńsza strzałka (1,7) i obwódka w kolorze tła przycisku (zmienna --knock, jak przy ikonach Wsiądź/Zsiądź), nie na sztywno w zieleni.
  const RIDE = double => '<g opacity=".5">' + HEAD + '</g><path stroke="var(--knock,var(--parch2))" stroke-width="3.8" d="' + chev(double) + '"/><path stroke-width="1.7" d="' + chev(double) + '"/>';
  // Atak specjalny: młot kowalski obuchem w dół, prawie dotyka ziemi (długi trzonek).
  // Wybuch z 4 kolcami zasłania dolną połowę obucha; zewnętrzne kolce rozchodzą się na boki.
  const star = (() => {
    const R = 7.5, r = 4;
    const pts = [[180, R * .75], [196, r], [214, R + 1.6], [230, r], [250, R], [270, r], [290, R], [310, r], [326, R + 1.6], [344, r], [360, R * .75]];
    return 'M' + pts.map(([a, q]) => (12 + q * Math.cos(a * Math.PI / 180)).toFixed(2) + ' ' + (21.5 + q * Math.sin(a * Math.PI / 180)).toFixed(2)).join('L');
  })();

  const SET = {
    person: '<rect x="3" y="5" width="18" height="14" rx="1.5"/><circle cx="8.5" cy="10.5" r="2.2"/><path d="M5.5 16.5c.5-1.8 1.6-2.8 3-2.8s2.5 1 3 2.8"/><path d="M14 9.5h4.5M14 12.5h4.5M14 15.5h3"/>',
    bag: '<path d="M3 10h18v9.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M3 10V8a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v2"/><rect x="10.5" y="8.5" width="3" height="4" rx=".5"/><path d="M7 4.2v16.3M17 4.2v16.3"/>',
    gear: '<path d="M6 4h3a3 3 0 0 0 6 0h3l2 4-2 2v8.5a1.5 1.5 0 0 1-1.5 1.5h-9A1.5 1.5 0 0 1 6 18.5V10L4 8z"/><path d="M12 9.5V20M8.5 13.5c2 1 5 1 7 0"/>',
    horse: HEAD,
    ride1: RIDE(false),
    ride2: RIDE(true),
    map: '<circle cx="12" cy="12" r="9"/><path d="M12 5.5l2.2 6.5L12 18.5 9.8 12z"/><path d="M9.8 12h4.4"/><path d="M12 3v1M12 20v1M3 12h1M20 12h1"/>',
    camp: '<path d="M12 3c1 3 4 4.5 4 8a4 4 0 0 1-8 0c0-2 1-3 2-4 .3 1.5 1 2 2 2-.5-2 0-4 0-6z"/><path d="M4 21l16-4M20 21 4 17"/>',
    weapon: '<path d="M20.5 3.5 19 8.3 9.4 17.9 6.1 14.6 15.7 5z"/><path d="M4.5 13.8l5.7 5.7M7 17 3.5 20.5"/>',
    // Mocny cios — prosty młot, obuch u góry, bez efektów.
    strong: '<rect x="3.5" y="3.5" width="13" height="6.5" rx="1"/><path d="M10 10v11"/>',
    // Atak specjalny — młot kowalski wbity w ziemię, wybuch zasłania dół obucha.
    special: '<path d="M12 1.8v9.7"/><rect fill="' + BG + '" x="5.5" y="11.5" width="13" height="9.5" rx="1.2"/><path fill="' + BG + '" d="' + star + '"/><path d="M1.5 21.5h21"/>',
    shield: '<path d="M12 3l8 3v6c0 4.9-3.4 8-8 9-4.6-1-8-4.1-8-9V6z"/><path d="M12 3v18"/>',
    menu: '<path d="M4 6.5h16M4 12h16M4 17.5h16"/>',
    log: '<path d="M7 4h11a2 2 0 0 1 2 2v.5h-3M7 4a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V6.5"/><path d="M8.5 9h6M8.5 12.5h6M8.5 16h4"/>',
    full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.6 9.4a2.5 2.5 0 1 1 3.6 2.3c-.8.4-1.2 1-1.2 1.8v.6"/><circle ' + DOT + ' cx="12" cy="17" r="1.1"/>',
    eye: '<path d="M2 12s3.6-6.2 10-6.2S22 12 22 12s-3.6 6.2-10 6.2S2 12 2 12z"/><circle cx="12" cy="12" r="3.1"/>',
    undo: '<path d="M4 12a8 8 0 1 0 2.4-5.7"/><path d="M4 4v5h5"/>',
    talk: '<path d="M4 4.5h16v11.5H10.5L5.5 20v-4H4z"/><circle ' + DOT + ' cx="8" cy="10.3" r="1.1"/><circle ' + DOT + ' cx="12" cy="10.3" r="1.1"/><circle ' + DOT + ' cx="16" cy="10.3" r="1.1"/>',
    // Kierunki ruchu: 1 strzałka = chód / zwykła jazda, 2 strzałki = galop (obracane w CSS).
    mv1: '<path stroke-width="2.4" d="M9 4.5 16.5 12 9 19.5"/>',
    mv2: '<path stroke-width="2.4" d="M5 4.5 12.5 12 5 19.5M11.5 4.5 19 12l-7.5 7.5"/>',
    zoom: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.4 15.4 21 21M8 10.5h5M10.5 8v5"/>'
  };

  const host = $('icons');
  for (const [k, v] of Object.entries(SET)) {
    let sym = document.getElementById('ic-' + k);
    if (!sym) {
      sym = document.createElementNS('http://www.w3.org/2000/svg', 'symbol');
      sym.id = 'ic-' + k; sym.setAttribute('viewBox', '0 0 24 24');
      host.append(sym);
    }
    sym.innerHTML = v;
  }

  // „Wycentruj” — niepotrzebny.
  for (const b of document.querySelectorAll('#toolRow button')) if (b.innerHTML.includes('#ic-camera')) b.remove();

  // Galop: ikona pokazuje aktualny tryb jazdy.
  const old = { render };
  render = function () {
    old.render();
    const g = $('gallop36');
    if (!g || !S || titleActive) return;
    const gallop = S.travel36?.mode === 'gallop';
    const want = gallop ? 'ride2' : 'ride1';
    // travel-v36 przy każdym render() wpisuje tu tekst „GALOP” — ikonę trzeba wstawiać za każdym razem, gdy jej brak.
    if (g.dataset.icon !== want || !g.querySelector('use')) { g.innerHTML = icon(want); g.dataset.icon = want; }
    g.dataset.help = (gallop ? 'Galop — włączony' : 'Zwykła jazda') + ' [G]\n1 strzałka: spokojna jazda, 1 pole na minutę.\n2 strzałki: galop, do 2 pól na minutę — dwa razy więcej wysiłku, bez odnawiania STA.\nKliknij, aby przełączyć.';
  };

  // Pad kierunków: strzałki jak przy koniu, liczba strzałek = tempo ruchu.
  const DIRS = { '0,-1': 'up', '-1,0': 'left', '1,0': 'right', '0,1': 'down' };
  for (const b of document.querySelectorAll('#pad button[data-dx]')) b.classList.add('mv-' + DIRS[b.dataset.dx + ',' + b.dataset.dy]);
  function padPace() {
    const fast = !!(S && mounted() && S.travel36?.mode === 'gallop' && !fighting());
    const want = fast ? 'mv2' : 'mv1';
    for (const b of document.querySelectorAll('#pad button[data-dx]')) {
      if (b.dataset.icon === want) continue;
      b.innerHTML = icon(want); b.dataset.icon = want;
      b.removeAttribute('data-help');   // v46.5: strzałki ruchu bez podpowiedzi przy przytrzymaniu
    }
  }
  padPace();

  // Przyciski ataku: sama ikona. Obrażenia i koszt są w dymku (przytrzymanie / najechanie).
  const oldR2 = render;
  render = function () {
    oldR2();
    if (!S || titleActive) return;
    padPace();
    for (let i = 0; i < 3; i++) {
      const b = $('attack' + i), t = $('a' + i)?.textContent || '';
      if (!b) continue;
      const locked = t === 'NAUKA' || t === 'Pieszo';
      b.classList.toggle('lockedAtk', locked);
      if (!locked && /DMG/.test(t) && !/Obrażenia/.test(b.dataset.help || '')) {
        const [dmg, cost] = t.split('\n');
        b.dataset.help += '\nObrażenia ' + dmg.replace(' DMG', '') + (cost ? ' · koszt ' + cost.replace('·', '+').replace(/\s+/g, ' ') : '');
      }
    }
  };

  console.log('[icons-v38] załadowany — nowy zestaw ikon wektorowych.');
})();
