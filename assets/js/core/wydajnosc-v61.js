/* wydajnosc-v61.js — płynny chód i mniejsze zużycie procesora (v60.1). Ładowany jako ostatni.
 *
 * Pomiar przed zmianą (przytrzymana strzałka we wsi, procesor spowolniony 6×, jak słabszy telefon):
 * na jeden krok szło 4–5 przerysowań paneli (render), 2 zapisy do localStorage (stan + 5 kopii
 * do cofania), 2 rysowania planszy na każde render i wymuszone przeliczanie układu strony przy
 * każdym VW()/VH(). Krok kosztował ok. 300 ms przy rytmie 155 ms, więc bohater szarpał.
 *
 * 1) VW()/VH(): rozmiar okna gry z pamięci (ResizeObserver), bez czytania clientWidth w każdej klatce.
 * 2) Jeden krok = jedno render(), jedno draw(): wywołania w trakcie move() są zbierane i wykonywane raz
 *    na końcu. Rysowania planszy wewnątrz render() też łączone w jedno.
 * 3) Zapis w marszu odkładany o 700 ms (kolejny krok przesuwa termin); każdy inny zapis od razu
 *    dopisuje odłożony. Przy zamknięciu, przeładowaniu i schowaniu karty zapis leci natychmiast.
 * 4) Sam spacer NPC (bohater stoi) rysowany co ~33 ms zamiast w każdej klatce.
 */
(() => {
  'use strict';

  /* ── 1. Rozmiar okna gry z pamięci ──────────────────────────────────── */
  const view = $('view');
  const _VW = VW,
    _VH = VH;
  let rozmiar = null;
  function zmierz() {
    if (rozmiar) return rozmiar;
    const r = { w: _VW(), h: _VH() };
    if (view && view.clientWidth) rozmiar = r; // ukryte okno (0 px): nie zapamiętujemy
    return r;
  }
  VW = () => zmierz().w;
  VH = () => zmierz().h;
  if (view && window.ResizeObserver) {
    new ResizeObserver(() => {
      const stary = rozmiar;
      rozmiar = null;
      const r = zmierz();
      // okno zmieniło rozmiar już po narysowaniu klatki: rysujemy jeszcze raz w dobrym rozmiarze
      if (stary && (stary.w !== r.w || stary.h !== r.h) && S && !titleActive) draw();
    }).observe(view);
  }
  addEventListener('resize', () => (rozmiar = null), true);

  /* ── 2. Łączenie render() i draw() ───────────────────────────────────── */
  let wKroku = 0, // głębokość move()
    wRender = 0, // głębokość render()
    chceRender = false,
    chceDraw = false,
    chceZapis = false,
    ostatniDraw = 0,
    wPetli = false; // draw() wołane wprost z pętli animacji (nie z render ani move)

  Hooks.wrap('draw', function (next, ...a) {
    if (wKroku || wRender) {
      chceDraw = true;
      return;
    }
    chceDraw = false;
    ostatniDraw = performance.now();
    return next(...a);
  });

  Hooks.wrap('render', function (next, ...a) {
    if (wKroku) {
      chceRender = true;
      return;
    }
    if (wRender) return next(...a); // render w render: jak dawniej, rysowanie i tak raz na końcu
    const p = wPetli;
    wPetli = false;
    wRender++;
    try {
      return next(...a);
    } finally {
      wRender--;
      if (chceDraw) draw();
      wPetli = p;
    }
  });

  const _move = move;
  move = function (...a) {
    const p = wPetli;
    wPetli = false;
    wKroku++;
    try {
      return _move.apply(this, a);
    } finally {
      if (--wKroku) wPetli = p;
      else {
        const r = chceRender,
          d = chceDraw,
          z = chceZapis;
        chceRender = chceZapis = false;
        if (r) render();
        else if (d) draw();
        if (z) zapiszPozniej();
        wPetli = p;
      }
    }
  };

  /* ── 3. Zapis odkładany w marszu ─────────────────────────────────────── */
  const _save = save;
  let termin = 0;
  function zapiszTeraz() {
    clearTimeout(termin);
    termin = 0;
    return _save();
  }
  function zapiszPozniej() {
    clearTimeout(termin);
    termin = setTimeout(zapiszTeraz, 700);
  }
  save = function () {
    if (wKroku) {
      chceZapis = true;
      return true;
    }
    return zapiszTeraz();
  };
  const dopisz = () => {
    if (termin) zapiszTeraz();
  };
  addEventListener('pagehide', dopisz);
  addEventListener('beforeunload', dopisz);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) dopisz();
  });

  /* ── 4. Spacer NPC rysowany ~30 razy na sekundę ──────────────────────── */
  function bohaterIdzie() {
    const a = S && hero();
    return motions.has((a && a.id) || 'actor') || motions.has('squire') || motions.has('horse');
  }
  Hooks.wrap('draw', function (next, ...a) {
    if (wPetli && performance.now() - ostatniDraw < 30 && !bohaterIdzie()) return;
    return next(...a);
  });
  const _loop = loop;
  loop = function (now) {
    wPetli = true;
    try {
      _loop(now); // stara pętla zleca requestAnimationFrame(loop), czyli tę funkcję
    } finally {
      wPetli = false;
    }
  };

  window.Wydajnosc61 = { zapiszTeraz, get odlozony() { return !!termin; } };
})();
