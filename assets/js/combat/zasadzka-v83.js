'use strict';
/* zasadzka-v83.js — wejście zasadzki: błysk, drżenie planszy, pas „ZASADZKA!” przelatujący przez środek
 * okna gry z napastnikami w biegu, a wrogowie wbiegają na swoje pola zamiast pojawiać się od razu.
 *
 * Owija: spawnWolves (wilki w prologu), spawnBandits (napad Brunona), enterCampBattle (napad na obóz),
 * startCombat z powodem „Dzik wypada z trzcin.” (zadanie Stacha). Zasady walki bez zmian.
 * Na czas wejścia: canAct() = false, resumeScene() czeka (rozmowa otwiera się po animacji).
 * Kolory: --zs-* w theme.css, wygląd pasa w assets/css/zasadzka-v83.css. API: window.Zasadzka83.start(opcje). */
(() => {
  const TEMPO = { spokojne: 1.35, zwykle: 1, szybkie: 0.7 };
  const ODLEGLOSC = 4.5; // z ilu pól wbiegają
  let gra = null; // { t0, dl, wejscia: Map(id → { dx, dy, t0, dl }), pas, raf, scena }

  const spokojnie = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const tempo = () => (window.Ustawienia ? TEMPO[Ustawienia.get('tempoWalki')] || 1 : 1);
  const wygladz = (p) => 1 - Math.pow(1 - p, 3);

  /* ── Wrogowie wbiegają: przesunięcie w entityVisual ─────────────────── */
  Hooks.wrap('entityVisual', function (next, a, id) {
    const v = next(a, id);
    const w = gra && gra.wejscia.get(id);
    if (!w) return v;
    const p = Math.max(0, Math.min(1, (performance.now() - w.t0) / w.dl)),
      r = 1 - wygladz(p);
    return { x: v.x + w.dx * r, y: v.y + w.dy * r, phase: p < 1 ? p * Math.PI * 6 : v.phase };
  });
  Hooks.wrap('canAct', function (next, ...a) {
    return gra ? false : next(...a);
  });
  Hooks.wrap('resumeScene', function (next, ...a) {
    if (gra) {
      gra.scena = true;
      return;
    }
    return next(...a);
  });

  /* ── Pas z napisem ─────────────────────────────────────────────────── */
  function zrobPas(napis, podpis, wrogowie) {
    const pas = document.createElement('div');
    pas.className = 'zs83';
    pas.setAttribute('role', 'alert');
    const tasma = document.createElement('div');
    tasma.className = 'zs83-tasma';
    const cv = document.createElement('canvas');
    cv.className = 'zs83-wrogowie';
    const n = Math.min(5, wrogowie.length);
    cv.width = Math.max(1, n) * 30 + 8;
    cv.height = 40;
    const tekst = document.createElement('div');
    tekst.className = 'zs83-tekst';
    const h = document.createElement('strong');
    h.textContent = napis;
    const s = document.createElement('span');
    s.textContent = podpis;
    tekst.append(h, s);
    tasma.append(cv, tekst);
    pas.append(tasma);
    // Napastnicy biegną w lewo, tak jak przelatuje pas.
    const kopie = wrogowie.slice(0, n).map((e) => ({ ...e, dir: 'left', mounted: false }));
    const rysuj = (t) => {
      const c = cv.getContext('2d');
      c.setTransform(1, 0, 0, 1, 0, 0);
      c.clearRect(0, 0, cv.width, cv.height);
      c.imageSmoothingEnabled = false;
      kopie.forEach((e, i) => {
        try {
          Ludziki.postac(c, 19 + i * 30, 35 + (i % 2) * 2, e, (t / 90 + i * 1.7) % (Math.PI * 2) || 0.01);
        } catch (err) {}
      });
    };
    return { el: pas, rysuj };
  }

  /* ── Start i pętla ─────────────────────────────────────────────────── */
  function start(o) {
    const widok = $('view');
    if (!widok || !S) return;
    koniec(true);
    const k = tempo(),
      cicho = spokojnie(),
      a = hero(),
      ids = o.ids || map().enemies.map((e) => e.id),
      wrogowie = map().enemies.filter((e) => ids.includes(e.id)),
      t0 = performance.now(),
      wejscia = new Map();
    wrogowie.forEach((e, i) => {
      let dx = e.x - a.x,
        dy = e.y - a.y;
      const d = Math.hypot(dx, dy) || 1;
      if (!dx && !dy) dx = 1;
      wejscia.set(e.id, {
        dx: (dx / d) * ODLEGLOSC,
        dy: (dy / d) * ODLEGLOSC,
        t0: t0 + (cicho ? 0 : (260 + i * 110) * k),
        dl: (cicho ? 200 : 620) * k,
      });
    });
    const ostatni = Math.max(0, ...[...wejscia.values()].map((w) => w.t0 + w.dl - t0));
    const pas = zrobPas(o.napis || 'ZASADZKA!', o.podpis || '', wrogowie);
    pas.el.style.setProperty('--zs-skala', Math.max(0.45, Math.min(1, widok.clientWidth / 520)).toFixed(2));
    pas.el.style.setProperty('--zs-czas', Math.round((cicho ? 900 : 1500) * k) + 'ms');
    widok.append(pas.el);
    if (!cicho) {
      widok.classList.remove('zs83-drzy');
      void widok.offsetWidth;
      widok.classList.add('zs83-drzy');
      const blysk = document.createElement('div');
      blysk.className = 'zs83-blysk' + (o.rodzaj === 'zwierz' ? ' zwierz' : '');
      widok.append(blysk);
      pas.blysk = blysk;
    }
    gra = { t0, dl: Math.max(ostatni, (cicho ? 900 : 1500) * k) + 120, wejscia, pas, scena: false };
    if (typeof stopHold === 'function') stopHold();
    const krok = (t) => {
      if (!gra) return;
      pas.rysuj(t);
      draw();
      if (t - gra.t0 >= gra.dl) koniec();
      else gra.raf = requestAnimationFrame(krok);
    };
    gra.raf = requestAnimationFrame(krok);
  }

  function koniec(cicho) {
    if (!gra) return;
    const g = gra;
    gra = null;
    cancelAnimationFrame(g.raf);
    g.pas.el.remove();
    g.pas.blysk && g.pas.blysk.remove();
    $('view')?.classList.remove('zs83-drzy');
    if (cicho) return;
    render();
    if (g.scena || S.scene) resumeScene();
  }

  const trwa = () => !!gra;

  /* ── Gdzie gra się włącza ──────────────────────────────────────────── */
  Hooks.wrap('spawnWolves', function (next, ...a) {
    const r = next(...a);
    start({
      rodzaj: 'zwierz',
      napis: 'ZASADZKA!',
      podpis: map().enemies.some((e) => e.id === 'basior60') ? 'Wilki i ich herszt' : 'Wilki wychodzą z lasu',
    });
    return r;
  });
  Hooks.wrap('spawnBandits', function (next, ...a) {
    const r = next(...a);
    start({ rodzaj: 'zboje', napis: 'ZASADZKA!', podpis: 'Brunon Żelazny odcina trakt' });
    return r;
  });
  Hooks.wrap('enterCampBattle', function (next, weak, ...a) {
    const r = next(weak, ...a);
    start({ rodzaj: 'zboje', napis: 'NAPAD NA OBÓZ!', podpis: weak ? 'Druga fala z ciemności' : 'Napastnicy wypadają z ciemności' });
    return r;
  });
  Hooks.wrap('startCombat', function (next, ids, powod, ...a) {
    const r = next(ids, powod, ...a);
    if (powod === 'Dzik wypada z trzcin.') start({ rodzaj: 'zwierz', napis: 'DZIK!', podpis: 'Wypada z trzcin', ids });
    return r;
  });

  window.Zasadzka83 = { start, koniec, trwa };
})();
