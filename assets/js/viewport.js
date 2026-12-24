/* viewport.js — ramka gry (index.html). Wybiera układ i skaluje ramkę do ekranu.
 * Układ: Auto (z orientacji ekranu) / Pion / Poziom. Wybór w Opcjach gry zapisuje Ustawienia.uklad (core/ustawienia.js, ładowany przed tym plikiem);
 * do testów wymusza go też adres ?uklad=pion lub ?uklad=poziom (bez zapisu).
 * Pion: ramka 420 × (740–980, z proporcji ekranu), poziom: (840–960, z proporcji ekranu) × 420. Klasę html.poziom w grze ustawia ta ramka (stan gry zostaje przy obrocie). */
(() => {
  'use strict';
  const frame = document.getElementById('game'), stage = document.getElementById('stage');
  const q = new URLSearchParams(location.search).get('uklad');
  const pref = () => {
    if (q === 'pion' || q === 'poziom') return q;
    return Ustawienia.get('uklad');
  };
  const land = () => { const p = pref(); return p === 'poziom' || (p === 'auto' && innerWidth > innerHeight); };

  let cur = null;
  const apply = () => { try { frame.contentDocument.documentElement.classList.toggle('poziom', !!cur); } catch (e) { /* ramka jeszcze pusta */ } };
  // Blokada orientacji działa tylko na pełnym ekranie: Poziom → pozioma, Pion → pionowa, Auto → bez blokady.
  const lock = () => {
    const o = screen.orientation; if (!o) return;
    try {
      if (!document.fullscreenElement || pref() === 'auto') o.unlock && o.unlock();
      else Promise.resolve(o.lock && o.lock(pref() === 'poziom' ? 'landscape' : 'portrait')).catch(() => {});
    } catch (e) { /* przeglądarka bez blokady */ }
  };
  function fit() {
    const l = land();
    // Poziom: wysokość 420, szerokość z proporcji ekranu (840–960), żeby telefon 19,5:9 czy 20:9 nie miał pasów po bokach; zysk idzie w boczne kolumny.
    const W = l ? Math.max(840, Math.min(960, Math.round(420 * innerWidth / innerHeight))) : 420;
    // Pion: szerokość 420, wysokość z proporcji ekranu (740–980), żeby wysoki telefon nie miał pasów; okno gry wypełnia resztę.
    const H = l ? 420 : Math.max(740, Math.min(980, Math.round(420 * innerHeight / innerWidth)));
    stage.style.width = frame.style.width = W + 'px';
    stage.style.height = frame.style.height = H + 'px';
    const k = Math.min(innerWidth / W, innerHeight / H);
    stage.style.transform = 'scale(' + k + ')';
    stage.style.left = (innerWidth - W * k) / 2 + 'px';
    stage.style.top = (innerHeight - H * k) / 2 + 'px';
    if (l !== cur) { cur = l; apply(); lock(); }
  }
  // v84: Safari na iPhonie nie słucha user-scalable=no; powiększenie strony zatrzymujemy ręcznie (przybliża sama gra).
  for (const t of ['gesturestart', 'gesturechange']) document.addEventListener(t, e => e.preventDefault(), { passive: false });
  addEventListener('resize', fit);
  addEventListener('orientationchange', fit);
  addEventListener('storage', e => { if (Ustawienia.dotyczy(e, 'uklad')) { fit(); lock(); } });
  document.addEventListener('fullscreenchange', () => { fit(); lock(); });
  frame.addEventListener('load', apply);
  addEventListener('message', e => {
    if (e.source !== frame.contentWindow) return;
    if (e.data?.type === 'giermek-uklad') { fit(); lock(); return; }
    if (e.data?.type !== 'giermek-fullscreen') return;
    if (document.fullscreenElement) document.exitFullscreen?.();
    else document.documentElement.requestFullscreen?.().catch(() => {});
  });
  fit();
  // Adres gry z właściwym układem od pierwszej klatki (bez błysku pionu przy starcie w poziomie).
  // ?t=… : bez tego przeglądarka potrafi trzymać stary game.html (a w nim starą wersję), nawet po twardym odświeżeniu strony.
  frame.src = 'game.html?t=' + Date.now() + (cur ? '&poziom=1' : '');
})();
