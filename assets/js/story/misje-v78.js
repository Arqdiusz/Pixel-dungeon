'use strict';
/* misje-v78.js — wspólne części zadań wsi z v78.0 (design/MISJE-WSI.md, sekcje 5 i 6).
 * Same zadania: mlyn-v78.js (M4 i owies z M5), ule-v78.js (M9), barwnik-v78.js (M10), dluznik-v78.js (M11), woz-v78.js (M6), jama-v78.js (M8).
 * Misje78.dodaj(id NPC, { tekst, rozmowa, opcje }): tekst() zmienia zwykłą kwestię NPC (null = bez zmian), rozmowa(n) przejmuje całą
 * rozmowę (zwraca true), opcje(n) dopisuje odpowiedzi na początku zwykłej rozmowy.
 * Misje78.pilnuj(fn): wywołanie po prologu, poza walką i oknami, przed każdym render(); fn zwraca true, gdy trzeba zapisać grę.
 * Stan zadań: S.flags.<id>78 (etap), szczegóły w S.misje78. */
(() => {
  const I = window.Items40;
  const REJ = {}, STRAZ = [];
  const dodaj = (id, r) => (REJ[id] = REJ[id] || []).push(r);
  const pilnuj = (fn) => STRAZ.push(fn);
  const gotowe = () => !!S && !!S.prologue && S.prologue.done && !!S.flags && !!S.maps;
  const dane = () => (S.misje78 = S.misje78 || {});
  const dzien = () => Math.floor(S.minutes / 1440);
  const koniec = () => { closeDialog(); save(); render(); };
  function etap(id, e) { S.flags[id] = e; Zadania.sync(S); save(); }
  const monety = (n) => n + (n === 1 ? ' moneta' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? ' monety' : ' monet');

  // Okno rozmowy z jednym NPC.
  function okno(n) {
    const d = open(n.name, 'scene'); // 'scene': narracja przed pierwszą kwestią też trafia do okna rozmowy
    return {
      m: (t) => say(d, n.name, n.type, t),
      ja: (t) => say(d, 'Giermek', -1, t),
      p: (t, kl) => para(d, t, kl),
      wybor: (o) => choices(d, o),
      koniec: (t = 'Zakończ rozmowę') => progress(t, koniec),
      wroc: (t = 'Dobrze.') => progress(t, () => Materialy66.wroc(n)),
    };
  }

  /* ── Przedmioty fabularne ──────────────────────────────────────── */
  const daj = (id, name, desc, juki) => {
    (juki ? (S.p.juki = S.p.juki || []) : S.p.bag).push({ kind: 'quest', questId: id, name, qty: 1, rarity: 0, quest: true, desc });
    log('Otrzymano: ' + name + (juki ? ' (juki Chabra).' : '.'), 'heal');
  };
  const ma = (id) => [...S.p.bag, ...(S.p.juki || [])].some((i) => i.questId === id);
  function zabierz(id) {
    S.p.bag = S.p.bag.filter((i) => i.questId !== id);
    if (S.p.juki) S.p.juki = S.p.juki.filter((i) => i.questId !== id);
  }
  // Jedzenie, które się nie mieści, ląduje pod nogami.
  function jedzenie(k, ile) {
    const n = ile - I.addFood(k, ile);
    if (n > 0) { map().drops.push({ x: hero().x, y: hero().y, item: I.foodItem(k, n) }); log('Część się nie mieści i leży u Twoich stóp.', 'miss'); }
  }

  /* ── NPC i wrogowie na mapach ──────────────────────────────────── */
  function wolne(id, x, y) {
    const m = S.maps[id], a = hero();
    const tak = (X, Y) => X > 0 && Y > 0 && X < m.w - 1 && Y < m.h - 1 && !blocked(X, Y, m) && !m.npcs.some((n) => n.x === X && n.y === Y) && !m.enemies.some((e) => e.x === X && e.y === Y) && !(S.map === id && a.x === X && a.y === Y);
    for (let d = 0; d < 8; d++) for (let j = -d; j <= d; j++) for (let i = -d; i <= d; i++) if (Math.max(Math.abs(i), Math.abs(j)) === d && tak(x + i, y + j)) return { x: x + i, y: y + j };
    return { x, y };
  }
  const usunNpc = (id, npc) => { S.maps[id].npcs = S.maps[id].npcs.filter((n) => n.id !== npc); };
  function postawNpc(id, npc, x, y) {
    const p = wolne(id, x, y);
    S.maps[id].npcs.push({ dir: 'down', wander: false, stoi59: true, ...npc, ...p, home: { ...p } });
  }
  function postawWroga(id, eid, typ, x, y, pola = {}) {
    const p = wolne(id, x, y), e = Object.assign(enemy(eid, typ, p.x, p.y), pola);
    S.maps[id].enemies.push(e);
    return e;
  }
  // Wrogowie z jednej grupy walczą razem: kto zaczepi jednego, ma na głowie wszystkich.
  const GRUPY = [];
  const grupa = (re) => GRUPY.push(re);
  Hooks.wrap('startCombat', function (next, ids, ...reszta) {
    const l = map().enemies;
    for (const re of GRUPY) if (l.some((e) => ids.includes(e.id) && re.test(e.id))) ids = [...new Set([...ids, ...l.filter((e) => re.test(e.id)).map((e) => e.id)])];
    return next(ids, ...reszta);
  });

  /* ── Sprzedaż jedzenia z dziennym zapasem ──────────────────────── */
  function kram(n, k, cena, naDzien, glos) {
    const z = (dane().kram = dane().kram || {}), id = n.id + ':' + k;
    if (!z[id] || z[id].d !== dzien()) z[id] = { d: dzien(), n: 0 };
    const zostalo = naDzien - z[id].n, nazwa = I.FOOD[k][0].toLowerCase(), o = okno(n);
    o.m(glos);
    o.wybor([
      { text: 'Kup: ' + nazwa + '.', meta: zostalo > 0 ? 'Koszt: ' + monety(cena) + ' za porcję. Na dziś zostało: ' + zostalo + '. Masz: ' + I.countFood(k) + '.' : 'Na dziś wszystko sprzedane.', disabled: zostalo <= 0 || S.p.gold < cena, fn: () => {
        if (!I.addFood(k, 1)) return kram(n, k, cena, naDzien, 'A gdzie ty to schowasz? Sakwa ci pęka.');
        S.p.gold -= cena;
        z[id].n++;
        log('Kupione: ' + nazwa + ' ×1. −' + monety(cena) + '.', 'heal');
        save();
        render();
        kram(n, k, cena, naDzien, 'Proszę. Coś jeszcze?');
      } },
      { text: 'Wróć.', fn: () => Materialy66.wroc(n) },
    ]);
  }

  /* ── Rozmowy ───────────────────────────────────────────────────── */
  Hooks.wrap('talk', function (next, n = null) {
    if (!gotowe() || !canAct() || tutorialLock() || fighting() || asMaster() || $('dialog').open) return next(n);
    const a = hero(), obok = (x) => Math.abs(x.x - a.x) + Math.abs(x.y - a.y) <= 1;
    const kto = n ? (n.id ? n : null) : map().npcs.find(obok), R = kto && obok(kto) && REJ[kto.id];
    if (!R) return next(n);
    for (const r of R) { const t = r.tekst && r.tekst(kto); if (t) kto.text = t; }
    for (const r of R) if (r.rozmowa && r.rozmowa(kto)) { log('Rozmowa: ' + kto.name); return; }
    const o = R.flatMap((r) => (r.opcje ? r.opcje(kto) : []));
    if (!o.length) return next(kto);
    let zrobione = false;
    const moje = () => !zrobione && $('dialogTitle').textContent === kto.name && (zrobione = true);
    const off = [
      Hooks.wrap('choices', (dalej, d, opts) => dalej(d, moje() ? [...o, ...opts] : opts)),
      Hooks.wrap('progress', (dalej, t, fn) => (moje() ? choices($('dialogBody'), [...o, { text: 'Do widzenia.', fn }]) : dalej(t, fn))),
    ];
    try { return next(kto); } finally { off.forEach((f) => f()); }
  });
  Hooks.wrap('render', function (next, ...args) {
    if (gotowe() && !busy && !fighting() && !$('dialog').open) {
      let zmiana = false;
      for (const f of STRAZ) try { if (f()) zmiana = true; } catch (e) { console.warn('[misje78]', e); }
      if (zmiana) save();
    }
    return next(...args);
  });

  /* ── Ikony 16×16 (design/misje-wsi/ikony.py) ───────────────────── */
  const IKONY = { czop78: 'czop', os78: 'os', kolo78: 'kolo', futro78: 'futro', kiel78: 'kiel', dlug78: 'sakiewka', proca: 'proca' };
  const _itemSVG = Chars39.itemSVG;
  Chars39.itemSVG = function (it, mode) {
    const f = it && (it.kind === 'quest' ? IKONY[it.questId] : it.uniq ? IKONY[it.uniq] : it.slot === 'podreczna' ? IKONY[it.base] : null);
    return f ? `<svg xmlns="http://www.w3.org/2000/svg" class="g61 mat66" viewBox="-1 -1 18 18" aria-hidden="true"><image href="assets/images/eq/${f}.png" width="16" height="16"/></svg>` : _itemSVG.call(this, it, mode);
  };

  // Wróg, który jest zwykłym człowiekiem ze wsi: w walce jego własna twarz z rozmów (TYPES[].portret).
  const _svgFor = Chars39.svgFor;
  Chars39.svgFor = function (ent, mode) {
    const t = ent && TYPES[ent.type];
    return t && t.portret && (mode === 'portrait' || mode === 'face') ? Chars39.speaker(9, t.name) : _svgFor.call(this, ent, mode);
  };

  window.Misje78 = { dodaj, pilnuj, gotowe, dane, dzien, koniec, etap, monety, okno, daj, ma, zabierz, jedzenie, wolne, usunNpc, postawNpc, postawWroga, grupa, kram };
})();
