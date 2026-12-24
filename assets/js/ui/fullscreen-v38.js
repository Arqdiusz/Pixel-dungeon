/* fullscreen-v38.js — start gry od razu na pełnym ekranie (z opcją „w oknie”)
 *
 * Ekran startowy: „Kontynuuj” i „Nowa gra” włączają pełny ekran (prośba musi paść
 * w kliknięciu, więc łapiemy je w fazie capture, zanim ruszy właściwa akcja).
 * Pod przyciskami mała informacja z przełącznikiem „W oknie” / „Pełny ekran”.
 * Wybór zapamiętany w Ustawienia.wOknie (core/ustawienia.js). Przeglądarki bez pełnego ekranu (np. Safari
 * na iPhonie) nie widzą informacji wcale.
 * Przycisk pełnego ekranu w nagłówku gry działa jak dotąd.
 */
(() => {
  'use strict';
  const can = !!((document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen) && document.fullscreenEnabled !== false);
  let windowed = false;
  windowed = Ustawienia.get('wOknie');

  const note = document.createElement('div');
  note.id = 'fsNote';
  $('titleButtons').after(note);
  $('titleFullscreen')?.remove();

  function paint() {
    note.hidden = !can;
    if (!can) return;
    note.innerHTML = windowed
      ? '<span>Gra otworzy się <b>w oknie</b>.</span><button type="button">Pełny ekran</button>'
      : '<span>Gra otworzy się <b>na pełnym ekranie</b>.</span><button type="button">W oknie</button>';
    note.querySelector('button').onclick = () => {
      windowed = !windowed;
      Ustawienia.set('wOknie', windowed);
      paint();
    };
  }
  // Dawny przycisk „Pełny ekran” na ekranie startowym zniknął — zamiast niego odświeżamy informację.
  updateTitleFullscreen = paint;

  function goFull() {
    // v76: wybór zmienia się też w Opcjach (gra i ekran startowy), więc czytamy go przy każdym starcie.
    windowed = Ustawienia.get('wOknie');
    if (!can || windowed || document.fullscreenElement) return;
    // Część przeglądarek (np. Safari, starsze WebView) nie zwraca obietnicy albo zna tylko wersję webkit.
    const el = document.documentElement, req = el.requestFullscreen || el.webkitRequestFullscreen;
    let res;
    try { res = req && req.call(el); } catch (e) { res = null; }
    Promise.resolve(res).catch(() => {}).finally(() => { if (!titleActive) draw(); });
  }
  for (const id of ['continueButton', 'newGameButton']) $(id).addEventListener('click', goFull, true);

  paint();
  console.log('[fullscreen-v38] załadowany — start na pełnym ekranie, opcja „w oknie”.');
})();
