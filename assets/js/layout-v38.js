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

  // Zoom wybiera gracz (3 poziomy, ten sam w eksploracji i w walce).
  // Wartość = ile pól mieści się w szerokości okna.
  const ZOOMS = [{ tiles: 12, name: 'Bliski' }, { tiles: 18, name: 'Średni' }, { tiles: 26, name: 'Daleki' }];
  let zoom = 1;
  try { const v = localStorage.getItem('giermek-zoom'), z = v === null ? -1 : +v; if (z >= 0 && z < ZOOMS.length) zoom = z; } catch (e) {}

  // Kamera zawsze śledzi bohatera i trzyma go na środku wolnego obszaru okna
  // (między rzędem wrogów u góry a kroniką). Karta przeciwnika to nakładka.
  camera = function () {
    cam.follow = true;
    const w = VW();
    cam.scale = w / (ZOOMS[zoom].tiles * T);
    const vr = $('view').getBoundingClientRect(), rec = $('recent').getBoundingClientRect();
    const floor = Math.max(T * cam.scale * 2, rec.top - vr.top);
    const rail = $('threatTabs'), top = rail && !rail.hidden ? rail.getBoundingClientRect().bottom - vr.top : 0;
    const a = entityVisual(replay?.actor || hero(), 'actor');
    cam.x = a.x * T + 16 - (w * 0.5) / cam.scale;
    cam.y = a.y * T + 16 - ((top + floor) * 0.5) / cam.scale;
  };

  // Przycisk zoomu w pasku narzędzi — zawsze widoczny.
  const zb = document.createElement('button');
  zb.id = 'zoom38'; zb.className = 'round';
  const zoomLabel = () => {
    zb.innerHTML = icon('zoom') + '<small class="zoomDots">' + '●'.repeat(ZOOMS.length - zoom) + '○'.repeat(zoom) + '</small>';
    zb.dataset.help = 'Zoom [Z]: ' + ZOOMS[zoom].name + '\nPrzełącza: bliski → średni → daleki.\nTen sam w eksploracji i w walce.';
    zb.setAttribute('aria-label', 'Zoom: ' + ZOOMS[zoom].name);
  };
  const cycleZoom = () => {
    zoom = (zoom + 1) % ZOOMS.length;
    try { localStorage.setItem('giermek-zoom', zoom); } catch (e) {}
    zoomLabel(); hideTip(); draw();
  };
  zb.onclick = cycleZoom;
  zoomLabel();
  $('toolRow').prepend(zb);
  addEventListener('keydown', e => { if ((e.key === 'z' || e.key === 'Z') && !titleActive && !$('dialog').open && !e.ctrlKey && !e.metaKey) cycleZoom(); });

  // Współrzędne dotyku przychodzą względem ekranu — przeliczamy na okno gry.
  hit = function (x, y) {
    const r = $('world').getBoundingClientRect();
    return old.hit(x - r.left, y - r.top);
  };

  // Kronika ma stałe miejsce w oknie gry (CSS) — stare dopasowywanie nieaktualne.
  positionLog = function () {};
  $('recent').style.bottom = '';

  // Okno gry: tuż pod panelem stanu, sterowanie zaraz pod nim. Szerokość = kolumna, wysokość = reszta ekranu (najwyżej 1,75 szerokości);
  // gdy wolnego miejsca jest mniej niż szerokości, okno jest kwadratem.
  function fitView() {
    const hud = $('hud');
    if (!hud || hud.hidden) return;
    const cs = getComputedStyle(hud), gap = parseFloat(cs.rowGap) || 0;
    const w = hud.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const h = hud.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    const used = $('hudHead').offsetHeight + $('top').offsetHeight + $('controls').offsetHeight + gap * 4;
    // v46.5: na wysokich telefonach okno gry rośnie w dół (do 1,75 szerokości), zamiast zostawiać pusty pas pod sterowaniem.
    const free = h - used, vw = Math.max(160, Math.floor(Math.min(w, free))), vh = Math.max(160, Math.floor(Math.min(free, w * 1.75)));
    if ($('view').offsetWidth !== vw || $('view').offsetHeight !== vh) { $('view').style.width = vw + 'px'; $('view').style.height = vh + 'px'; $('viewBox').style.height = vh + 'px'; }
  }
  window.fitView38 = fitView;
  addEventListener('resize', fitView);
  if (window.ResizeObserver) { const ro = new ResizeObserver(fitView); ro.observe($('top')); ro.observe($('controls')); ro.observe($('hud')); }
  fitView();

  // Rozmiar okna zmienia się z orientacją / pełnym ekranem — przerysuj.
  if (window.ResizeObserver) new ResizeObserver(() => { if (S && !titleActive) draw(); }).observe($('view'));

  console.log('[layout-v38] załadowany — pionowy układ z oknem gry.');
})();
