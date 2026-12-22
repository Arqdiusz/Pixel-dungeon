'use strict';
/* prolog-v60.js — Prolog v2, kraina 1 „Wilczy trakt” (design/PROLOG.md, sceny 3–5).
 * 1. Wataha: trzy wilki i Basior, szef watahy. Basior stoi dwa pola dalej (szeroki zamach go nie sięga),
 *    pierwszy jego cios zawsze trafia i nakłada na Dobromira krwawienie, po kolejnej turze ucieka do wilczej jamy
 *    (S.prologue.basior: 'walka' → 'jama'; wraca później w zadaniu kupca).
 * 2. Krwawienie: efekt „Krwawienie” w a.effects (krwawi60). W walce −2 HP na rundę, poza walką −1 HP co 6 kroków
 *    (nie niżej niż 40). Zastępuje bełt przed napadem Brunona (world-1.js, story.js).
 * 3. Kupiec Wojciech przy rozbitym wozie (scena traveller w story.js). Pomoc: ukryta flaga S.flags.kupiec60 = 1,
 *    w Brzezinach kupiec poznaje giermka i sprzedaje taniej (Prolog60.cena, rodzina-v50.js, przyslugi-v54.js).
 *    S.flags.kupiecPoznal60 = 1 po pierwszej rozmowie we wsi. */
(() => {
  const BASIOR = TYPES.push({
    name: 'Basior, szef watahy',
    level: 2,
    hp: 60,
    sta: 30,
    cost: 7,
    d: [5, 8],
    range: 1,
    color: '#8f8a80',
    special: 'Szarpnięcie',
    beast: 'wolf',
  }) - 1;
  const WYGLAD = { name: 'Basior', fur: '#a8a092', size: 1.22, angry: true, scar: true, torn: true, eye: 'ok', young: false };
  const KRWAWIENIE = 2, ZNIZKA = 0.8;
  const WOZ = { x: 52, y: 17 };

  const krwawi = (a) => !!(a && (a.effects || []).some((e) => e.krwawi60 && e.turns > 0));
  function zran(a) {
    if (krwawi(a)) return;
    a.effects = a.effects || [];
    a.effects.push({ name: 'Krwawienie', stats: {}, turns: 9999, krwawi60: true });
  }
  const basior = () => map().enemies.find((e) => e.basior);

  /* ── Wataha ───────────────────────────────────────────────────── */
  Hooks.wrap('spawnWolves', function (next, ...args) {
    const r = next(...args);
    if (S.map !== 'road1' || S.prologue.basior) return r;
    const a = hero(),
      daleko = (p) => Math.max(Math.abs(p.x - a.x), Math.abs(p.y - a.y)) >= 2,
      kandydaci = [{ x: a.x + 2, y: a.y - 1 }, { x: a.x + 2, y: a.y }, { x: a.x + 2, y: a.y + 1 }, { x: a.x - 2, y: a.y }, { x: a.x, y: a.y - 2 }];
    let p = null;
    for (const k of kandydaci) {
      const [q] = spawnSpots([k], a, false);
      if (daleko(q) && !blocked(q.x, q.y) && !occupied(q.x, q.y)) { p = q; break; }
    }
    if (!p) return r;
    const b = enemy('basior60', BASIOR, p.x, p.y, true);
    b.basior = true;
    b.bestia = WYGLAD;
    b.dir = 'left';
    map().enemies.push(b);
    if (!S.combat.ids.includes(b.id)) S.combat.ids.push(b.id);
    S.prologue.basior = 'walka';
    return r;
  });

  // Basior nie ginie w prologu: przy „śmierci” zostaje z 1 HP i ucieka po swoim ciosie.
  Hooks.wrap('defeat', function (next, e) {
    if (e && e.basior) { e.hp = 1; e.uciekaj = true; return; }
    return next(e);
  });

  // Pierwszy cios Basiora zawsze trafia (bez parowania) i nakłada krwawienie.
  let wymus = false;
  Hooks.wrap('rollHit', function (next, a, b, training) {
    if (wymus) return { hit: true, roll: 1, chance: 100 };
    return next(a, b, training);
  });
  Hooks.wrap('applyEnemyStrike', function (next, e, reaction = false) {
    if (!e || !e.basior || e.ugryzl || reaction) return next(e, reaction);
    const a = hero(), hp = a.hp, guard = a.guard;
    wymus = true;
    a.guard = false;
    try { next(e, reaction); } finally { wymus = false; a.guard = guard; }
    if (a.hp < hp) {
      e.ugryzl = S.combat.round;
      zran(a);
      log('Basior szarpie Dobromira za udo. Krwawienie: −' + KRWAWIENIE + ' HP na rundę.', 'enemy');
    }
  });

  // Początek fazy wrogów: ucieczka Basiora (rundę po ugryzieniu) i krwawienie.
  Hooks.wrap('enemyPhase', function (next, ...args) {
    const b = S && map() && basior();
    if (b && b.ugryzl && (b.uciekaj || S.combat.round > b.ugryzl)) {
      map().enemies = map().enemies.filter((e) => e !== b);
      S.combat.ids = S.combat.ids.filter((id) => id !== b.id);
      if (target === b.id) target = null;
      S.prologue.basior = 'jama';
      log('Basior skowyczy i ucieka do wilczej jamy.', 'miss');
    }
    const a = hero();
    if (fighting() && krwawi(a) && a.hp > 1) {
      a.hp = Math.max(1, a.hp - KRWAWIENIE);
      log(a.name + ' krwawi: −' + KRWAWIENIE + ' HP.', 'enemy');
    }
    return next(...args);
  });

  // Poza walką rana sączy się powoli, ale nie zabija.
  Hooks.wrap('move', function (next, ...args) {
    const r = next(...args), a = S && hero();
    if (a && !fighting() && krwawi(a) && S.steps % 6 === 0 && a.hp > 40) a.hp -= 1;
    return r;
  });

  /* ── Kupiec Wojciech przy wozie (kraina 1, za mostkiem) ───────── */
  function kupiecNaTrakcie(st) {
    const m = st && st.maps && st.maps.road1;
    if (!m || !st.prologue) return;
    m.npcs = (m.npcs || []).filter((n) => n.id !== 'wojciech60');
    if (st.prologue.done) return;
    const p = window.KR && m.kr ? KR.wolne(m, WOZ.x, WOZ.y) : WOZ;
    m.npcs.push({
      id: 'wojciech60', name: 'Kupiec Wojciech', type: 9, x: p.x, y: p.y, dir: 'left', wander: false, home: { ...p },
      text: st.prologue.traveller ? 'Jadę do Brzezin. Tam mnie znajdziecie.' : 'Koło, oś, skrzynie… Wszystko do niczego.',
    });
  }
  Hooks.wrap('makeMaps', function (next, ...args) {
    const ms = next(...args);
    kupiecNaTrakcie({ maps: ms, prologue: { done: false, traveller: false } });
    return ms;
  });
  Hooks.wrap('upgradeState33', function (next, st) {
    const r = next(st);
    if (st && st.maps && st.maps.road1 && !(st.flags && st.flags.kupiecTrakt60)) {
      kupiecNaTrakcie(st);
      st.flags = st.flags || {};
      st.flags.kupiecTrakt60 = 1;
    }
    return r;
  });
  // Po pożegnaniu mistrza kupca już nie ma na trakcie (pojechał do Brzezin).
  Hooks.wrap('applyFarewell', function (next, ...args) {
    const r = next(...args);
    kupiecNaTrakcie(S);
    return r;
  });
  Hooks.wrap('resolveTraveller', function (next, help) {
    const r = next(help);
    const n = S.maps.road1 && (S.maps.road1.npcs || []).find((x) => x.id === 'wojciech60');
    if (n) n.text = 'Jadę do Brzezin. Tam mnie znajdziecie.';
    return r;
  });

  /* ── Kupiec w Brzezinach: konsekwencja ────────────────────────── */
  function cena(n) {
    return S && S.flags && S.flags.kupiec60 === 1 && S.flags.kupiecPoznal60 ? Math.max(1, Math.round(n * ZNIZKA)) : n;
  }
  Hooks.wrap('talk', function (next, n = null) {
    if (!S || !canAct() || tutorialLock() || fighting() || S.map !== 'village' || !S.prologue.traveller || S.flags.kupiecPoznal60) return next(n);
    const a = hero(),
      who = n && n.id ? n : map().npcs.find((x) => Math.abs(x.x - a.x) + Math.abs(x.y - a.y) <= 1);
    if (!who || who.id !== 'merchant' || Math.abs(who.x - a.x) + Math.abs(who.y - a.y) > 1) return next(n);
    S.flags.kupiecPoznal60 = 1;
    save();
    const d = open(who.name);
    if (S.flags.kupiec60 === 1) {
      say(d, 'Kupiec Wojciech', 9, 'To ty! Postawiłeś mi wóz na trakcie.');
      say(d, 'Kupiec Wojciech', 9, 'Słyszałem, co spotkało twojego pana. Niech mu ziemia lekką będzie.');
      say(d, 'Kupiec Wojciech', 9, 'Dla ciebie u mnie zawsze taniej. Wojciech nie zapomina.');
      para(d, 'Kupiec Wojciech sprzedaje ci taniej.', 'fine');
      log('Kupiec Wojciech pamięta pomoc przy wozie: u niego taniej.', 'heal');
    } else {
      say(d, 'Kupiec Wojciech', 9, 'A, to ty. Pamiętam.');
      say(d, 'Kupiec Wojciech', 9, 'Towar z miasta, uczciwa cena. Dla wszystkich taka sama.');
    }
    progress('Dalej', () => { closeDialog(); next(who); });
  });

  /* ── Zestaw startowy: miecz treningowy i nóż (broń podręczna) ───── */
  // Broń podręczna (design/OREZ.md 1.1 i 1.5): osobne miejsce w ekwipunku. Okazja w walce przyjdzie w następnym kroku.
  const I = window.Items40;
  I.CAT.podreczna = {
    noz: ['Nóż', 'm', 0, 'Lekka', 'przy pasie', {}, 'Zwykły nóż giermka: do chleba, do rzemienia i na czarną godzinę. Broń podręczna.', 1, 0],
  };
  I.SLOTNAME.podreczna = 'Podręczna';
  if (!I.SLOTS40.includes('podreczna')) I.SLOTS40.push('podreczna');
  const noz = () => I.make('podreczna', 'noz', { lvl: 1, str: 0, rarity: 0 });
  const C = window.Chars39;
  if (C && C.MISC && !C.MISC.noz60) {
    const o = Kolor('--pg-noz-ostrze'), r = Kolor('--pg-noz-rek');
    C.MISC.noz60 = `<path d="M30 8L20 30l4 2L32 10z" fill="${o}"/><path d="M17 31l9 4" /><path d="M21 33l-7 9 3 2 7-9z" fill="${r}"/>`;
  }
  if (C && C.itemSVG) {
    const _svg = C.itemSVG;
    C.itemSVG = function (it, mode) {
      if (it === 'podreczna' || (it && it.slot === 'podreczna')) return C.miscSVG('noz60');
      return _svg.call(this, it, mode);
    };
  }
  Hooks.wrap('freshState', function (next, ...args) {
    const r = next(...args);
    if (S && S.p && S.p.eq && !S.p.eq.podreczna) S.p.eq.podreczna = noz();
    S.flags.noz60 = 1;
    return r;
  });
  Hooks.wrap('upgradeState33', function (next, st) {
    const r = next(st);
    if (st && st.p && st.p.eq && st.flags && !st.flags.noz60) {
      if (!st.p.eq.podreczna) st.p.eq.podreczna = noz();
      st.flags.noz60 = 1;
    }
    return r;
  });

  /* ── Tarcza Dobromira u Brunona ───────────────────────────────── */
  // Ranny Brunon uciekł z traktu z tarczą mistrza. Leży przy nim w obozie, obok kielicha.
  Hooks.wrap('defeat', function (next, e) {
    const r = next(e);
    if (e && e.id === 'brunonCamp' && !(window.Rycerz47 && Rycerz47.owned('shield_d'))) {
      map().drops.push({ x: e.x, y: e.y, item: I.makeUnique('shield_d') });
      log('Przy Brunonie leży Tarcza Rodu Dobromira. Odbierz ją.', 'hit');
    }
    return r;
  });

  window.Prolog60 = { krwawi, basior: () => !!(S && S.prologue && S.prologue.basior), cena, BASIOR };
})();
