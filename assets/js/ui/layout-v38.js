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

  // Zoom wybiera gracz (ten sam w eksploracji i w walce). Wartość = ile pól mieści się w szerokości okna.
  // v60.5 (decyzja Arka): tylko ×1 (dawne ×2, 18 pól, domyślny) i ×2 (dawne ×3, 12 pól).
  // Indeksy 0 i 1 zostają jak dawniej; dawny daleki (2, 26 pól) przechodzi na ×1.
  const ZOOMS = [{ tiles: 12, name: 'Bliski (×2)' }, { tiles: 18, name: 'Zwykły (×1)' }];
  let zoom = 1;
  {
    const z = Ustawienia.get('zoom');
    if (z >= 0 && z < ZOOMS.length) zoom = z;
    else if (z >= ZOOMS.length) Ustawienia.set('zoom', zoom);
  } // zapis: Ustawienia.zoom
  // v84: szczypanie dwoma palcami (dotyk-v84.js) przybliża płynnie: na czas gestu liczba pól jest ciągła (12–18).
  let ciagle = null;
  window.Zoom38 = {
    get: () => zoom, n: ZOOMS.length,
    pola: i => ZOOMS[i ?? zoom].tiles,
    szczypanie: () => ciagle !== null,
    ciagle(v) { ciagle = v; draw(); },
    set(i) { // wybór poziomu (przycisk, klawisz Z, koniec szczypania, kółko myszy)
      ciagle = null;
      if (i !== zoom && i >= 0 && i < ZOOMS.length) { zoom = i; Ustawienia.set('zoom', zoom); }
      zoomLabel(); hideTip(); draw();
      dispatchEvent(new Event('zoom38'));
    },
  };

  // Kamera zawsze śledzi bohatera i trzyma go na środku wolnego obszaru okna
  // (między rzędem wrogów u góry a kroniką). Karta przeciwnika to nakładka.
  // v60.2: sama skala bez czytania układu strony (ui-v39 liczy resztę kamery)
  window.camScale38 = () => VW() / ((ciagle ?? ZOOMS[zoom].tiles) * T);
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
    zb.dataset.help = 'Zoom [Z]: ' + ZOOMS[zoom].name + '\nPrzełącza: ×1 (zwykły) ↔ ×2 (bliski).\nTen sam w eksploracji i w walce.';
    zb.setAttribute('aria-label', 'Zoom: ' + ZOOMS[zoom].name);
  };
  const cycleZoom = () => Zoom38.set((zoom + 1) % ZOOMS.length);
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

  // Okno gry: kwadrat tuż pod panelem stanu, sterowanie zaraz pod nim. Wolne miejsce na wysokich telefonach dzieli się
  // po równo nad i pod kolumną (v46.6, CSS: align-content:center w pionie).
  // Bok kwadratu = mniejsze z: szerokość kolumny, wysokość pozostała po nagłówku, panelu i sterowaniu.
  function fitView() {
    const hud = $('hud');
    if (!hud || hud.hidden) return;
    const cs = getComputedStyle(hud), gap = parseFloat(cs.rowGap) || 0;
    const w = hud.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    const h = hud.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    // v94: odstępy liczone tylko między widocznymi częściami (od v94 #top jest ukryty, paski stoją w nagłówku).
    const czesci = [$('hudHead'), $('top'), $('viewBox'), $('controls')].filter((e) => getComputedStyle(e).display !== 'none');
    const used = $('hudHead').offsetHeight + $('top').offsetHeight + $('controls').offsetHeight + gap * (czesci.length - 1);
    // v76: okno gry zajmuje całą wolną wysokość (do 1,4 szerokości), więc na wysokich telefonach nie ma pustego pasa.
    const side = Math.max(160, Math.floor(Math.min(w, h - used)));
    const wys = Math.max(side, Math.floor(Math.min(w * 1.4, h - used)));
    const v = $('view');
    if (v.offsetWidth !== side || v.offsetHeight !== wys) { v.style.width = side + 'px'; v.style.height = wys + 'px'; $('viewBox').style.height = wys + 'px'; }
  }
  window.fitView38 = fitView;
  addEventListener('resize', fitView);
  if (window.ResizeObserver) { const ro = new ResizeObserver(fitView); ro.observe($('top')); ro.observe($('controls')); ro.observe($('hud')); }
  fitView();

  // Rozmiar okna zmienia się z orientacją / pełnym ekranem — przerysuj.
  if (window.ResizeObserver) new ResizeObserver(() => { if (S && !titleActive) draw(); }).observe($('view'));

  console.log('[layout-v38] załadowany — pionowy układ z oknem gry.');
})();
