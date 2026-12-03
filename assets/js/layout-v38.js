/* layout-v38.js — pionowy układ 9:16 z oknem gry na środku
 * Ładowany po enemycard-v38.js (ostatni moduł).
 *
 * HUD jest kolumną (CSS grid w game.css): nagłówek z menu → panel stanu →
 * okno gry (#view: mapa, karta przeciwnika, kronika) → pas sterowania.
 * Mapa rysuje się w rozmiarze #view (VW()/VH() z core.js), nie całego ekranu.
 */
(() => {
  'use strict';
  const old = { hit };

  // Kamera zawsze śledzi bohatera i stawia go w największym wolnym miejscu okna:
  // pod kartą przeciwnika, a jeśli tam za ciasno — w pasie na lewo od niej.
  camera = function () {
    cam.follow = true;
    const w = VW(), h = VH(), combat = replay?.combat ?? fighting();
    const tiles = combat ? 9 : 15;              // ile pól mieści się w szerokości okna
    cam.scale = Math.max(0.6, w / (tiles * T));
    const tile = T * cam.scale, vr = $('view').getBoundingClientRect();
    const rec = $('recent').getBoundingClientRect(), floor = Math.max(tile * 2, rec.top - vr.top);
    let cx = w * 0.5, cy = floor / 2;
    const card = $('enemyCard');
    if (card && !card.hidden) {
      const cr = card.querySelector('#enemyBody').getBoundingClientRect(), rr = card.getBoundingClientRect();
      const below = floor - (cr.bottom - vr.top), left = rr.left - vr.left;
      if (below >= tile * 3) cy = (cr.bottom - vr.top) + below / 2;
      else if (left >= tile * 2.5) { cx = left / 2; cy = floor / 2; }
      else cy = Math.min(floor - tile, (cr.bottom - vr.top) + tile);
    }
    const a = entityVisual(replay?.actor || hero(), 'actor');
    cam.x = a.x * T + 16 - cx / cam.scale;
    cam.y = a.y * T + 16 - cy / cam.scale;
  };

  // Współrzędne dotyku przychodzą względem ekranu — przeliczamy na okno gry.
  hit = function (x, y) {
    const r = $('world').getBoundingClientRect();
    return old.hit(x - r.left, y - r.top);
  };

  // Kronika ma stałe miejsce w oknie gry (CSS) — stare dopasowywanie nieaktualne.
  positionLog = function () {};
  $('recent').style.bottom = '';

  // Rozmiar okna zmienia się z orientacją / pełnym ekranem — przerysuj.
  if (window.ResizeObserver) new ResizeObserver(() => { if (S && !titleActive) draw(); }).observe($('view'));

  console.log('[layout-v38] załadowany — pionowy układ z oknem gry.');
})();
