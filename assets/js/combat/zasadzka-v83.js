'use strict';
/* zasadzka-v83.js — wejście zasadzki: błysk, drżenie planszy, baner „ZASADZKA!” przelatujący przez środek
 * okna gry (rysuje go baner-v83.js), a wrogowie wbiegają na swoje pola, gdy baner odlatuje.
 *
 * Owija: spawnWolves (wilki w prologu), spawnBandits (napad Brunona), enterCampBattle (napad na obóz),
 * startCombat z powodem „Dzik wypada z trzcin.” (zadanie Stacha). Zasady walki bez zmian.
 * Na czas wejścia: canAct() = false, resumeScene() czeka (rozmowa otwiera się po animacji).
 * Kolory: --zs-* w theme.css, warstwy w assets/css/zasadzka-v83.css. API: window.Zasadzka83.start(opcje). */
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
    if (performance.now() < w.t0) return { ...v, x: v.x + 999 }; // jeszcze za krawędzią, pod banerem nikogo nie widać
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

  /* ── Kto jest na banerze ───────────────────────────────────────────── */
  const ZBOJE = ['zboj_osilek', 'zboj_drwal', 'zboj_klusownik', 'zboj_zlodziejka', 'zboj_mlocarz', 'zboj_procarz', 'zboj_przybleda', 'zboj_wyrostek', 'kolek', 'pniak', 'szczurek', 'dlugi', 'zbojca_koscielny'];
  const WILKI = ['wilk_szary', 'wilk_siwy', 'wilk_wadera'];
  // Prawdziwi napastnicy, najgroźniejszy pierwszy; tłum w tle jest losowy, ale tego samego rodzaju.
  function obsada(wrogowie) {
    const ranga = (e) => (e.boss || e.prologueBoss || e.basior ? 1000 : 0) + e.max;
    const klucz = (e) => {
      const k = Grafiki61.ktoTo(e) || 'typ' + e.type;
      if (!Baner83.POSTAC[k]) Baner83.dodaj(k, Chars39.svgFor(e, 'portrait'));
      return k;
    };
    const sklad = [...wrogowie].sort((a, b) => ranga(b) - ranga(a)).map(klucz);
    const tlum = [...(sklad.some((k) => !/^(wilk|typ)/.test(k)) ? ZBOJE : []), ...(sklad.some((k) => /^wilk/.test(k)) ? WILKI : [])];
    return { sklad: [...new Set(sklad)], tlum };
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
    const obs = obsada(wrogowie),
      baner = obs.sklad.length ? Baner83.pokaz(widok, { napis: o.napis || 'ZASADZKA!', podpis: o.podpis || '', ...obs, tempo: k, cicho }) : null,
      start = baner ? baner.dl * (cicho ? 0.5 : Baner83.WYLOT - 0.06) : 260 * k;
    wrogowie.forEach((e, i) => {
      const dx = e.x - a.x || (e.y === a.y ? 1 : 0),
        dy = e.y - a.y,
        d = Math.hypot(dx, dy) || 1;
      wejscia.set(e.id, {
        dx: (dx / d) * ODLEGLOSC,
        dy: (dy / d) * ODLEGLOSC,
        t0: t0 + start + (cicho ? 0 : i * 90 * k),
        dl: cicho ? 1 : 560 * k,
      });
    });
    const ostatni = Math.max(0, ...[...wejscia.values()].map((w) => w.t0 + w.dl - t0));
    let blysk = null;
    if (!cicho) {
      // Błysk i drżenie w chwili, gdy baner uderza w środek okna.
      blysk = document.createElement('div');
      blysk.className = 'zs83-blysk' + (o.rodzaj === 'zwierz' ? ' zwierz' : '');
      widok.append(blysk);
      widok.classList.remove('zs83-drzy');
      void widok.offsetWidth;
      widok.classList.add('zs83-drzy');
    }
    gra = { t0, dl: Math.max(ostatni, baner ? baner.dl : 0) + 120, wejscia, baner, blysk, scena: false };
    if (typeof stopHold === 'function') stopHold();
    const krok = (t) => {
      if (!gra) return;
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
    g.baner && g.baner.usun();
    g.blysk && g.blysk.remove();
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
