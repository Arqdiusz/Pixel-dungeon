'use strict';
/* statusy-v91.js — stany w walce: Krwawienie i Brak równowagi (zamiast „Oszołomiony”).
 *
 * Krwawienie (kropla krwi):
 *   −2 HP na początku każdej z 3 kolejnych rund. Nowa rana odnawia licznik, rany się nie sumują.
 *   Bohatera krwawienie nie zabija (zostaje 1 HP), wróg może się wykrwawić. Kończy się z walką
 *   albo opatrunkiem. Krwawienie z prologu (Basior, prolog-v60.js, krwawi60) działa po staremu,
 *   tylko widać je tak samo.
 *   Kto rani: wróg ciosem specjalnym tnącym, kłutym albo kłami (ZRODLA.krew), giermek Mocnym ciosem.
 * Brak równowagi (przekrzywiona waga):
 *   Bohater: na najbliższą rundę −1 pole ruchu, bez parowania i bez uniku (obrona dalej −50%).
 *   Wróg: pomija najbliższą odpowiedź (dawne e.stagger, np. po szarży).
 *   Kto zbija z nóg: wróg ciosem specjalnym obuchowym albo naporem (ZRODLA.rownowaga), giermek szarżą.
 * Status wchodzi, gdy cios specjalny trafi i zada obrażenia (parowanie i unik go zatrzymują).
 * W prologu nowe stany nie spadają na bohatera (samouczek ma swój przebieg).
 *
 * Widać je: ikonki nad postaciami na planszy, plakietki pod paskami, rząd wrogów, karty postaci
 * (Statusy91.lista w ui-v39.js) i sekcja Efekty w oknie Postać.
 */
const Statusy91 = (() => {
  const KREW_HP = 2, KREW_RUNDY = 3;
  const ZRODLA = {
    krew: ['Szarpnięcie', 'Doskok', 'Ciężkie cięcie', 'Dźgnięcie', 'Cięcie z doskoku', 'Pchnięcie rohatyną', 'Żołnierskie cięcie', 'Topór z góry'],
    rownowaga: ['Mocny cios', 'Mocne pchnięcie', 'Miażdżący cios', 'Cios łapą', 'Zamach kijem', 'Kamień w skroń', 'Rąbnięcie', 'Młócka', 'Taranowanie', 'Zamach pobijakiem', 'Szarża'],
  };
  const OPIS = {
    krew: 'Krwawienie',
    rownowaga: 'Brak równowagi',
  };
  const runda = () => (S && S.combat ? S.combat.round || 1 : 1);
  const walka = () => !!(S && S.combat && S.combat.active);

  /* ── Stan bohatera: wpisy w a.effects (sekcja Efekty w oknie Postać) ── */
  const wpis = (a, k) => (a.effects || []).find((e) => e.st91 === k);
  function aktywny(a, k) {
    const w = a && wpis(a, k);
    return !!(w && walka() && runda() <= w.do91);
  }
  const krwawi60 = (a) => !!(a && (a.effects || []).some((e) => e.krwawi60 && e.turns > 0));
  function zostalo(a, k) {
    const w = wpis(a, k);
    return w ? Math.max(0, w.do91 - runda() + 1) : 0;
  }
  function opis(a, k) {
    const n = zostalo(a, k);
    return k === 'krew'
      ? '−' + KREW_HP + ' HP na początku rundy, ' + (n === 1 ? 'jeszcze 1 runda' : 'jeszcze ' + n + ' rundy') + '. Mija po walce albo po opatrunku.'
      : 'W tej rundzie o 1 pole ruchu mniej, bez parowania i uniku.';
  }
  function naloz(a, k, od) {
    if (!a || a.hp <= 0) return;
    a.effects = a.effects || [];
    let w = wpis(a, k);
    if (!w) a.effects.push((w = { name: OPIS[k], stats: {}, turns: 9999, st91: k }));
    // Krwawienie: rundy od+1 … od+3 (każda zaczyna się od −2 HP). Równowaga: runda od+1.
    w.od91 = od;
    w.do91 = od + (k === 'krew' ? KREW_RUNDY : 1);
    w.opis = opis(a, k);
  }
  function sprzataj(a) {
    if (!a || !a.effects) return;
    const przed = a.effects.length;
    a.effects = a.effects.filter((e) => !e.st91 || (walka() && runda() <= e.do91));
    for (const e of a.effects) if (e.st91) e.opis = opis(a, e.st91);
    return przed !== a.effects.length;
  }

  /* ── Stan wroga: e.krew91 = { od, do }, e.stagger (brak równowagi) ── */
  const krwawiWrog = (e) => !!(e && e.krew91 && runda() <= e.krew91.do);

  /* ── Lista do wyświetlenia: [{ k, nazwa, opis, zle }] ── */
  function lista(ent) {
    const out = [];
    if (!S) return out;
    if (ent === 'hero' || ent === hero()) {
      const a = hero();
      if (aktywny(a, 'krew')) out.push({ k: 'krew', nazwa: 'Krwawienie', opis: opis(a, 'krew'), zle: true });
      else if (krwawi60(a)) out.push({ k: 'krew', nazwa: 'Krwawienie', opis: '−2 HP na rundę w walce, poza walką powoli. Zatrzyma je opatrunek.', zle: true });
      if (aktywny(a, 'rownowaga')) out.push({ k: 'rownowaga', nazwa: 'Brak równowagi', opis: opis(a, 'rownowaga'), zle: true });
      return out;
    }
    const e = ent;
    if (!e || typeof e !== 'object') return out;
    if (krwawiWrog(e)) {
      const n = e.krew91.do - runda() + 1;
      out.push({ k: 'krew', nazwa: 'Krwawi', opis: '−' + KREW_HP + ' HP na początku rundy, ' + (n === 1 ? 'jeszcze 1 runda' : 'jeszcze ' + n + ' rundy') + '.', zle: false });
    }
    if (e.stagger > 0) out.push({ k: 'rownowaga', nazwa: 'Brak równowagi', opis: 'Pominie najbliższą odpowiedź.', zle: false });
    return out;
  }

  /* ── Ciosy wrogów: nakładanie stanów na bohatera ── */
  Hooks.wrap('applyEnemyStrike', function (next, e, reaction = false) {
    const a = hero(), t = e && TYPES[e.type];
    if (!t || reaction || !S.prologue.done) return next(e, reaction);
    const special = e.sta >= t.cost * 2 && S.combat.round % 3 === 0, hp = a.hp;
    const r = next(e, reaction);
    if (!special || a.hp >= hp || a.hp <= 0) return r;
    if (ZRODLA.krew.includes(t.special) && !krwawi60(a)) {
      naloz(a, 'krew', runda());
      log(a.name + ' krwawi: −' + KREW_HP + ' HP na początku każdej z ' + KREW_RUNDY + ' rund.', 'enemy');
    }
    if (ZRODLA.rownowaga.includes(t.special)) {
      naloz(a, 'rownowaga', runda());
      log(t.special + ' zbija cię z nóg. Brak równowagi: w następnej rundzie −1 pole ruchu, bez parowania i uniku.', 'enemy');
    }
    return r;
  });

  // Brak równowagi: bez parowania i uniku.
  Hooks.wrap('parryChance', function (next, a = hero()) { return aktywny(a, 'rownowaga') ? 0 : next(a); });
  Hooks.wrap('unikChance', function (next, a = hero()) { return aktywny(a, 'rownowaga') ? 0 : next(a); });

  // Brak równowagi: −1 pole ruchu w rundzie po ciosie (moveAllowance36 z travel-v36.js czyta też ui-v39.js).
  Hooks.wrap('moveBudget', function (next, ...args) {
    const b = next(...args);
    const a = hero(), c = S && S.combat;
    if (!c || !walka() || !aktywny(a, 'rownowaga')) return b;
    const w = wpis(a, 'rownowaga');
    if (runda() !== w.od91 + 1) return b;
    if (c.chwiej91 !== c.round) {
      c.chwiej91 = c.round;
      c.moveAllowance36 = Math.max(0, (c.moveAllowance36 ?? b) - 1);
    }
    return c.moveAllowance36 ?? Math.max(0, b - 1);
  });
  Hooks.wrap('move', function (next, dx, dy, ...rest) {
    if (walka() && aktywny(hero(), 'rownowaga') && S.combat.movesUsed >= moveBudget()) {
      log('Brak równowagi: w tej rundzie nie zrobisz już kroku. Zaatakuj albo użyj obrony.');
      render();
      return;
    }
    return next(dx, dy, ...rest);
  });

  /* ── Ciosy giermka: Mocny cios rani (krwawienie) ── */
  let cios = null;
  Hooks.wrap('attack', function (next, i, ...rest) {
    cios = { i, hp: new Map(map().enemies.map((e) => [e.id, e.hp])), konno: !!hero().mounted };
    try { return next(i, ...rest); } finally { cios = null; }
  });

  /* ── Początek fazy wrogów: krwawienie bohatera i wrogów ── */
  Hooks.wrap('enemyPhase', function (next, ...args) {
    const a = hero(), R = runda();
    // Nowe rany od Mocnego ciosu (pieszo).
    if (cios && cios.i === 1 && !cios.konno)
      for (const e of map().enemies) {
        const przed = cios.hp.get(e.id);
        if (przed != null && e.hp > 0 && e.hp < przed) {
          const nowa = !krwawiWrog(e);
          e.krew91 = { od: R, do: R + KREW_RUNDY };
          if (nowa) log(TYPES[e.type].name + ' krwawi po Mocnym ciosie: −' + KREW_HP + ' HP przez ' + KREW_RUNDY + ' rundy.', 'hit');
        }
      }
    cios = null;
    // Krwawienie bohatera (rundy od+1 … do).
    const w = wpis(a, 'krew');
    if (w && aktywny(a, 'krew') && R > w.od91 && a.hp > 1) {
      const before = snapshot(), d = Math.min(KREW_HP, a.hp - 1);
      a.hp -= d;
      log(a.name + ' krwawi: −' + d + ' HP.', 'enemy');
      record({ kind: 'hit', from: { x: a.x, y: a.y }, targets: [{ x: a.x, y: a.y, damage: d, krew91: true, max: total('hp') }], enemy: true, label: 'Krwawienie' }, before);
    }
    // Krwawienie wrogów.
    for (const e of [...map().enemies]) {
      if (!krwawiWrog(e) || R <= e.krew91.od || e.hp <= 0 || !S.combat.ids.includes(e.id)) continue;
      const before = snapshot();
      e.hp -= KREW_HP;
      log(TYPES[e.type].name + ' krwawi: −' + KREW_HP + ' HP.', 'hit');
      record({ kind: 'hit', from: { x: e.x, y: e.y }, targets: [{ x: e.x, y: e.y, damage: KREW_HP, kill: e.hp <= 0, max: e.max, krew91: true }], enemy: false, label: 'Krwawienie' }, before);
      if (e.hp <= 0) {
        log(TYPES[e.type].name + ' wykrwawia się i pada.', 'hit');
        defeat(e);
      }
    }
    return next(...args);
  });

  Hooks.wrap('render', function (next, ...args) {
    if (S && !titleActive) {
      for (const a of [S.p, S.master]) {
        if (!a || !a.effects) continue;
        sprzataj(a);
      }
      if (!walka()) for (const e of map().enemies) if (e.krew91) delete e.krew91;
      if (walka()) moveBudget();
    }
    const r = next(...args);
    plakietki();
    return r;
  });

  /* ── Plakietki pod paskami (jak plakietki sytości, okno-gry-v76.js) ── */
  function plakietki() {
    let el = document.getElementById('stany91');
    const st = document.getElementById('survivalStatus');
    if (!el) {
      if (!st) return;
      el = document.createElement('div');
      el.id = 'stany91';
      st.after(el);
    }
    const l = S && !titleActive ? lista('hero') : [];
    el.hidden = !l.length;
    const html = l.map((s) => '<span class="pl72 zla st91 ' + s.k + ' hasHelp" data-help="' + Card38.esc(s.nazwa + '\n' + s.opis) + '"><i></i>' + Card38.esc(s.nazwa) + '</span>').join('');
    if (el.innerHTML !== html) el.innerHTML = html;
  }

  /* ── Ikonki nad postaciami na planszy (piksele, jak kropki statusu w combatfx-v38.js) ── */
  function kropla(c, x, y) {
    const o = Kolor('--st91-obrys'), k = Kolor('--st91-krew');
    x = Math.round(x); y = Math.round(y);
    c.fillStyle = o;
    c.fillRect(x + 1, y - 1, 3, 2); c.fillRect(x, y + 1, 5, 2); c.fillRect(x - 1, y + 3, 7, 5); c.fillRect(x, y + 8, 5, 1);
    c.fillStyle = k;
    c.fillRect(x + 2, y, 1, 1); c.fillRect(x + 1, y + 1, 3, 2); c.fillRect(x, y + 3, 5, 4); c.fillRect(x + 1, y + 7, 3, 1);
    c.fillStyle = Kolor('--st91-blysk'); c.fillRect(x + 1, y + 4, 1, 2);
  }
  function zygzak(c, x, y) {
    // przekrzywiona waga: słupek, belka po skosie i dwie szalki; obrys wokół każdego kawałka
    x = Math.round(x); y = Math.round(y);
    const r = [[4, 2, 1, 6], [2, 8, 5, 1], [0, 4, 2, 1], [2, 3, 2, 1], [5, 2, 2, 1], [7, 1, 2, 1], [-1, 5, 4, 2], [6, 2, 4, 2]];
    c.fillStyle = Kolor('--st91-obrys');
    for (const [a, b, w, h] of r) c.fillRect(x + a - 1, y + b - 1, w + 2, h + 2);
    c.fillStyle = Kolor('--st91-rownowaga');
    for (const [a, b, w, h] of r) c.fillRect(x + a, y + b, w, h);
  }
  const screen = (wx, wy) => [(wx - Math.round(cam.x)) * cam.scale, (wy - Math.round(cam.y)) * cam.scale];
  function rysuj() {
    if (!S || titleActive) return;
    const combat = replay?.combat ?? fighting();
    if (!combat) return;
    const cv = $('world'), c = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2);
    c.save();
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const znaczki = (l, px, py) => {
      let x = px;
      for (const s of l) { (s.k === 'krew' ? kropla : zygzak)(c, x, py); x += 11; }
    };
    const enemies = (replay?.enemies || map().enemies).filter((e) => e.hp > 0 && seenNow32(e) && S.combat.ids.includes(e.id));
    for (const e of enemies) {
      const l = lista(e);
      if (!l.length) continue;
      const v = entityVisual(e, e.id), [x, y] = screen(v.x * T + 2, v.y * T + 20);
      znaczki(l, x, y);
    }
    const a = replay?.actor || hero(), l = lista('hero');
    if (l.length) {
      const v = entityVisual(a, 'actor'), [x, y] = screen(v.x * T + 2, v.y * T + 20);
      znaczki(l, x, y);
    }
    c.restore();
  }
  Hooks.wrap('draw', function (next, ...args) {
    const r = next(...args);
    try { rysuj(); } catch (err) { console.warn('[statusy-v91]', err); }
    return r;
  });

  // Stan wroga do kropki i rzędu wrogów: Brak równowagi zamiast „Oszołomiony”, krwawienie na czerwono.
  const stan38 = window.enemyStatus38;
  window.enemyStatus38 = function (e) {
    if (e.stagger > 0) return ['stun', Kolor('--st91-rownowaga'), 'Brak równowagi'];
    const r = stan38(e);
    if (krwawiWrog(e) && r[0] === 'ready') return ['bleed', Kolor('--st91-krew'), 'Krwawi · gotowy do ataku'];
    return r;
  };

  // Dopisek do opisu ciosu specjalnego wroga na karcie (enemycard-v38.js).
  function skutek(nazwa) {
    if (ZRODLA.krew.includes(nazwa)) return '\nRani: krwawienie, −' + KREW_HP + ' HP na początku każdej z ' + KREW_RUNDY + ' rund.';
    if (ZRODLA.rownowaga.includes(nazwa)) return '\nZbija z nóg: brak równowagi, w następnej rundzie −1 pole ruchu, bez parowania i uniku.';
    return '';
  }

  console.log('[statusy-v91] załadowany — Krwawienie i Brak równowagi.');
  return { lista, aktywny, zostalo, naloz, skutek, ZRODLA, KREW_HP, KREW_RUNDY };
})();
window.Statusy91 = Statusy91;
