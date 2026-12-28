/* dotyk-v84.js — gesty na telefonie
 * - Szczypanie dwoma palcami w oknie gry przybliża i oddala planszę (×1 ↔ ×2). Poza walką skala płynnie idzie za palcami,
 *   po puszczeniu dochodzi do bliższego poziomu; w walce gest tylko przełącza poziom. Kółko myszy (i szczypanie na gładziku) tak samo.
 * - Strona nie powiększa się sama (szczypanie, dwuklik): to szarpało całą ramką gry. Blokada: meta viewport, touch-action w CSS
 *   oraz gesturestart dla Safari na iPhonie.
 * - Tekst nie zaznacza się przy przewijaniu i przytrzymaniu (CSS w ui-v40.css).
 * Ładowany po layout-v38.js (Zoom38) i walka-v77.js (płynne dojście skali).
 */
(() => {
  'use strict';
  const view = $('view'), world = $('world');
  if (!view || !world || !window.Zoom38?.set) return;

  // Safari na iPhonie nie słucha user-scalable=no: gest powiększenia strony trzeba zatrzymać ręcznie.
  for (const t of ['gesturestart', 'gesturechange']) document.addEventListener(t, e => e.preventDefault(), { passive: false });

  const BLISKI = Zoom38.pola(0), DALEKI = Zoom38.pola(1); // 12 i 18 pól w szerokości okna
  const palce = new Map(); // pointerId → {x, y}
  let gest = null; // {d0, p0, przelaczone}
  let klatka = 0;
  const odl = () => { const [a, b] = [...palce.values()]; return Math.hypot(a.x - b.x, a.y - b.y) || 1; };
  const wolno = () => !titleActive && !$('dialog').open;

  function poczatek() {
    // Drugi palec: koniec przeciągania mapy i przytrzymania (karta postaci), bo to szczypanie, a nie ruch.
    drag = null;
    world.dispatchEvent(new PointerEvent('pointercancel', { bubbles: true }));
    hideTip();
    gest = { d0: odl(), p0: Zoom38.pola(), przelaczone: false };
  }
  function ruch() {
    const k = odl() / gest.d0; // >1 palce się rozchodzą = bliżej
    if (fighting() || busy) {
      if (gest.przelaczone) return;
      if (k > 1.2 && Zoom38.get() !== 0) { Zoom38.set(0); gest.przelaczone = true; }
      else if (k < 0.83 && Zoom38.get() !== 1) { Zoom38.set(1); gest.przelaczone = true; }
      return;
    }
    const pola = Math.max(BLISKI, Math.min(DALEKI, gest.p0 / k));
    if (klatka) return;
    klatka = requestAnimationFrame(() => { klatka = 0; if (gest) Zoom38.ciagle(pola); });
  }
  function koniec() {
    if (gest.konczy) return;
    if (klatka) { cancelAnimationFrame(klatka); klatka = 0; }
    if (Zoom38.szczypanie()) {
      // Po puszczeniu do bliższego poziomu (płynne dojście w walka-v77).
      const pola = Math.max(BLISKI, Math.min(DALEKI, gest.p0 / (odl() / gest.d0)));
      Zoom38.set(pola < (BLISKI + DALEKI) / 2 ? 0 : 1);
    }
  }

  // Faza przechwytywania na #view: zdarzenia drugiego palca i ruchy w czasie gestu nie dochodzą do planszy
  // (bez tego pierwszy palec przesuwał mapę, a drugi przejmował przeciąganie: obraz skakał).
  view.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'touch' || e.target !== world) return;
    palce.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (palce.size === 2 && wolno()) { poczatek(); e.stopPropagation(); }
    else if (palce.size > 2 || gest) e.stopPropagation();
  }, true);
  view.addEventListener('pointermove', e => {
    if (!palce.has(e.pointerId)) return;
    palce.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (!gest) return;
    e.stopPropagation();
    if (palce.size === 2 && !gest.konczy) ruch();
  }, true);
  const puszczenie = e => {
    if (!palce.has(e.pointerId)) return;
    if (gest) {
      e.stopPropagation(); // puszczenie palca po szczypaniu to nie stuknięcie w pole
      if (palce.size === 2) koniec();
      if (gest) gest.konczy = true;
    }
    palce.delete(e.pointerId);
    // Gdy po szczypaniu został jeden palec, jego ruchy dalej omijają planszę (gest trwa do puszczenia wszystkich).
    if (!palce.size) gest = null;
  };
  view.addEventListener('pointerup', puszczenie, true);
  view.addEventListener('pointercancel', e => {
    if (!e.isTrusted) return; // nasz własny pointercancel z poczatek()
    puszczenie(e);
  }, true);

  // Dotknięcie, które otworzyło okno, kończy się jeszcze „click” już nad tym oknem: zamykałby je (łup na planszy)
  // albo wciskał przypadkowy przycisk. Liczy się tylko click zaczęty w tym samym oknie.
  let start = null;
  window.addEventListener('pointerdown', e => { start = { okno: e.target.closest?.('dialog') || null }; }, true);
  window.addEventListener('click', e => {
    if (!e.isTrusted || !e.detail || !start) return; // klawiatura i kliknięcia z kodu
    const okno = e.target.closest?.('dialog') || null;
    if (okno && okno !== start.okno) { e.preventDefault(); e.stopImmediatePropagation(); }
  }, true);

  // Kółko myszy i szczypanie na gładziku (ctrl + kółko): w górę bliżej, w dół dalej.
  let ostatnie = 0;
  world.addEventListener('wheel', e => {
    e.preventDefault();
    if (!wolno() || Math.abs(e.deltaY) < 2) return;
    const t = performance.now();
    if (t - ostatnie < 250) return;
    ostatnie = t;
    const i = e.deltaY < 0 ? 0 : 1;
    if (i !== Zoom38.get()) Zoom38.set(i);
  }, { passive: false });

  console.log('[dotyk-v84] załadowany: szczypanie i kółko przybliżają planszę, strona się nie powiększa, tekst się nie zaznacza.');
})();
