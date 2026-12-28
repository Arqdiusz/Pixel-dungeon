'use strict';
/* prolog-v60.js — Prolog v2, kraina 1 „Wilczy trakt” (design/PROLOG.md, sceny 3–5).
 * 1. Wataha: trzy wilki i Basior, szef watahy. Basior stoi dwa pola dalej (szeroki zamach go nie sięga),
 *    pierwszy jego cios zawsze trafia i nakłada na Dobromira krwawienie, po kolejnej turze ucieka do wilczej jamy
 *    (S.prologue.basior: 'walka' → 'jama'; wraca później w zadaniu kupca).
 * 2. Krwawienie: efekt „Krwawienie” w a.effects (krwawi60). W walce −2 HP na rundę, poza walką −1 HP co 6 kroków
 *    (nie niżej niż 40). Zastępuje bełt przed napadem Brunona (world-1.js, story.js).
 * 3. Kupiec Wojciech przy rozbitym wozie (scena traveller w story.js). Od v84 scena nie zaczyna się sama: kupiec ma znacznik
 *    nad głową, nad wozem unosi się dym (woz-v78.js), a rozmowę zaczyna gracz. Za mostkiem jedna linijka w dzienniku zwraca uwagę
 *    na wóz (S.prologue.wozHint). Po pomocy kupiec zostaje przy wozie i sprząta, do Brzeziny dociera po prologu.
 *    Pomoc: ukryta flaga S.flags.kupiec60 = 1,
 *    w Brzezinie kupiec poznaje giermka i sprzedaje taniej (Prolog60.cena, rodzina-v50.js, przyslugi-v54.js).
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
  const WOZ = { x: 48, y: 16 }; // v84.6: przy drodze, tuż za mostkiem (dawniej 52,17 za wozem: trudno było podejść)

  const krwawi = (a) => !!(a && (a.effects || []).some((e) => e.krwawi60 && e.turns > 0));
  function zran(a, tury = 9999) {
    if (krwawi(a)) return;
    a.effects = a.effects || [];
    a.effects.push({ name: 'Krwawienie', opis: '−2 HP na rundę w walce, poza walką powoli', stats: {}, turns: tury, krwawi60: true });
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
  Hooks.wrap('unikChance', function (next, ...args) { return wymus ? 0 : next(...args); }); // v89: ugryzienie bez uniku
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
    if (b && b.ugryzl && (b.uciekaj || S.combat.round > b.ugryzl + 1)) { // v89: Basior zostaje dwie rundy po ugryzieniu (czas na opatrunek)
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
      text: tekstKupca(st),
    });
  }
  function tekstKupca(st) {
    const k = st.flags && st.flags.kupiec60;
    if (!st.prologue.traveller) return 'Koło, oś, skrzynie… Wszystko do niczego.';
    return k === 1 ? 'Najpierw pozbieram, co się da, a potem ruszę do Brzeziny. Tam mnie znajdziecie.' : 'Jedźcie, jedźcie. Jakoś sobie poradzę.';
  }
  if (window.Ruch59) Ruch59.AKTYWNI.wojciech60 = [/Wojciech/, false]; // znacznik: zielony, dopóki nie zagadasz
  // Rozmowa z kupcem na trakcie otwiera scenę wozu (zamiast kroku za mostkiem).
  Hooks.wrap('talk', function (next, n = null) {
    if (!S || S.map !== 'road1' || S.prologue.done || S.prologue.traveller || !S.prologue.wolvesWon || !canAct() || tutorialLock() || fighting()) return next(n);
    const a = hero(),
      who = n && n.id ? n : map().npcs.find((x) => Math.abs(x.x - a.x) + Math.abs(x.y - a.y) <= 1);
    if (!who || who.id !== 'wojciech60' || Math.abs(who.x - a.x) + Math.abs(who.y - a.y) > 1) return next(n);
    // Po wilkach jest wieczór: najpierw obóz, wóz poczeka do rana (samouczek-v89.js).
    if (S.prologue.oboz89 === 'zejdz') {
      stopHold();
      log('Pan Dobromir: „Najpierw nocleg. Do wozu zajrzymy rano.”', 'scene');
      render();
      return;
    }
    S.prologue.traveller = true;
    S.scene = { kind: 'traveller', step: 0 };
    stopHold();
    render();
    save();
    resumeScene();
  });
  // Kamienny zakręt przed zasadzką: kto minął kupca, dostaje przypomnienie, że można zawrócić.
  Hooks.wrap('useExit', function (next, e, ...rest) {
    const r = next(e, ...rest);
    if (S && S.map === 'road3' && e && e.to === 'road3' && !S.prologue.done && !S.prologue.traveller && !S.story.banditsStarted && !S.prologue.wozWroc) {
      S.prologue.wozWroc = true;
      log('Za plecami został kupiec przy przewróconym wozie. Możesz jeszcze zawrócić na Wilczy trakt.', 'scene');
      save();
    }
    return r;
  });
  // Za mostkiem: wóz widać już z daleka, więc tylko jedna linijka, bez okna.
  Hooks.wrap('move', function (next, ...args) {
    const r = next(...args);
    if (S && S.map === 'road1' && !S.prologue.done && S.prologue.wolvesWon && !S.prologue.traveller && !S.prologue.wozHint && hero().x >= 46 && !S.scene) {
      S.prologue.wozHint = true;
      log('Za mostkiem nad przewróconym wozem snuje się dym. Ktoś klęczy przy koniu.', 'scene');
      save();
    }
    return r;
  });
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
    // v84.6: stare zapisy z kupcem za wozem przenosimy na pole przy drodze
    const w = st && st.maps && st.maps.road1 && (st.maps.road1.npcs || []).find((n) => n.id === 'wojciech60');
    if (w && w.x === 52 && w.y === 17 && st.prologue && !st.prologue.done) { w.x = WOZ.x; w.y = WOZ.y; w.home = { ...WOZ }; }
    return r;
  });
  // Po pożegnaniu mistrza kupca już nie ma na trakcie (dotarł do Brzeziny pieszo, wóz znów leży: woz-v78.js).
  Hooks.wrap('applyFarewell', function (next, ...args) {
    const r = next(...args);
    kupiecNaTrakcie(S);
    if (window.Woz78) Woz78.ustawWrak(S);
    return r;
  });
  Hooks.wrap('resolveTraveller', function (next, help) {
    const r = next(help);
    const n = S.maps.road1 && (S.maps.road1.npcs || []).find((x) => x.id === 'wojciech60');
    if (n) n.text = tekstKupca(S);
    if (window.Ruch59) (S.npc59 = S.npc59 || {}).wojciech60 = Ruch59.zadaniaPrzy('wojciech60'); // rozmowa odbyta: znacznik gaśnie
    if (window.Woz78) Woz78.ustawWrak(S); // po pomocy wóz stoi na kołach
    save();
    return r;
  });

  /* ── Kupiec w Brzezinie: konsekwencja ────────────────────────── */
  function cena(n) {
    const c = S && S.flags && S.flags.kupiec60 === 1 && S.flags.kupiecPoznal60 ? Math.max(1, Math.round(n * ZNIZKA)) : n, w = Woz78.ceny();
    return w === 1 ? c : Math.max(1, w > 1 ? Math.ceil(c * w) : Math.floor(c * w)); // zapłata za wóz (woz-v78.js): co najmniej moneta różnicy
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
      say(d, 'Kupiec Wojciech', 9, 'Chłopak od wozu! Bez ciebie do dziś siedziałbym w rowie.', 'smiech');
      say(d, 'Kupiec Wojciech', 9, 'Sam jesteś? I na koniu swojego pana? Czyli ten z młotem was dopadł… Szkoda pana rycerza, porządny był człowiek.');
      say(d, 'Kupiec Wojciech', 9, 'U mnie zawsze kupisz taniej. Wojciech nie zapomina.');
      para(d, 'Kupiec Wojciech sprzedaje ci taniej.', 'fine');
      log('Kupiec Wojciech pamięta pomoc przy wozie: u niego taniej.', 'heal');
    } else {
      say(d, 'Kupiec Wojciech', 9, 'A, to ty. Pamiętam cię z traktu.', 'kpina');
      say(d, 'Kupiec Wojciech', 9, 'Towar z miasta, cena uczciwa. Dla wszystkich taka sama.');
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

  /* ── Samouczek 2.4a: opatrunek z juk Chabra ───────────────────── */
  // Po wilkach gracz sam opatruje Dobromira: karta postaci (efekty) → juki przy Chabrze → „Opatrz ranę”.
  // S.prologue.opatrunek: 'karta' (otwórz kartę) → 'juki' (otwórz juki) → 'zrobione'.
  // Opatrunek zatrzymuje krwawienie i daje +5 HP; w napadzie Brunona rana otwiera się znowu.
  const OPATRUNEK_HP = 5, OPATRUNEK_STA = 8;
  if (C && C.MISC && !C.MISC.opatrunek60) {
    const pl = Kolor('--pg-plotno'), cien = Kolor('--pg-plotno-cien'), de = Kolor('--pg-derka'), pas = Kolor('--pg-derka-pas');
    C.MISC.opatrunek60 = `<path d="M22 31h18v-7H28" fill="${pl}"/><path d="M33 24v7" stroke="${cien}"/><circle cx="20" cy="21" r="11" fill="${pl}"/><circle cx="20" cy="21" r="6" stroke="${cien}"/><circle cx="20" cy="21" r="2"/>`;
    C.MISC.derka60 = `<rect x="8" y="12" width="32" height="24" fill="${de}"/><path d="M8 20h32M8 28h32" stroke="${pas}" stroke-width="3"/><path d="M8 12h32v24H8z"/>`;
  }
  const opatrunek = () => ({ kind: 'opatrunek', name: 'Opatrunek', rarity: 0, kicker: 'Opatrunek', desc: 'Czyste płótno w rolce. Zatrzymuje krwawienie, daje +' + OPATRUNEK_HP + ' życia i +' + OPATRUNEK_STA + ' staminy. Poza walką za darmo, w walce za turę.' });
  const derka = () => ({ kind: 'rzecz', name: 'Derka', rarity: 0, kicker: 'Wyposażenie', desc: 'Gruba derka. Okrywa konia na postoju, w razie potrzeby także człowieka.' });
  if (C && C.itemSVG) {
    const _svg2 = C.itemSVG;
    C.itemSVG = function (it, mode) {
      if (it && it.kind === 'opatrunek') return C.miscSVG('opatrunek60');
      if (it && it.kind === 'rzecz' && it.name === 'Derka') return C.miscSVG('derka60');
      return _svg2.call(this, it, mode);
    };
  }
  function jukiStart(p) {
    p.juki = p.juki || [];
    p.juki.push(opatrunek(), opatrunek(), I.foodItem ? I.foodItem('roast', 4) : { kind: 'food', food: 'roast', name: 'Pieczone mięso', qty: 4, rarity: 0 }, derka());
  }
  Hooks.wrap('freshState', function (next, ...args) {
    const r = next(...args);
    if (S && S.p && !S.flags.juki60) { jukiStart(S.p); S.flags.juki60 = 1; }
    return r;
  });
  Hooks.wrap('upgradeState33', function (next, st) {
    const r = next(st);
    // Stary zapis: opatrunki dostaje tylko ten, kto jest jeszcze w prologu (Dobromir żyje).
    if (st && st.p && st.flags && !st.flags.juki60) {
      if (st.prologue && !st.prologue.done && st.master && st.master.alive) jukiStart(st.p);
      st.flags.juki60 = 1;
    }
    return r;
  });
  const etap = () => S && S.prologue && S.prologue.opatrunek;
  const podpowiedz = (t) => log(t, 'scene');
  function opatrz(it) {
    const a = hero();
    const krew91 = !!(window.Statusy91 && Statusy91.aktywny(a, 'krew')); // v91: krwawienie z walki
    if (!krwawi(a) && !krew91) return 'Nikt tu nie krwawi. Zachowaj płótno na później.';
    const w = I.whereIs ? I.whereIs(it) : (S.p.juki || []).includes(it) ? 'juki' : 'bag';
    if (w === 'juki') { const why = I.jukiAccess(); if (why) return why; }
    return I.inTurn(() => {
      const list = w === 'juki' ? S.p.juki : S.p.bag;
      list.splice(list.indexOf(it), 1);
      a.effects = (a.effects || []).filter((e) => !e.krwawi60 && e.st91 !== 'krew');
      a.hp = Math.min(total('hp', a), a.hp + OPATRUNEK_HP);
      a.sta = Math.min(total('sta', a), a.sta + OPATRUNEK_STA); // v89: chwila oddechu
      if (a === S.master) {
        S.flags.opatrzony60 = 1;
        log((fighting() ? '' : 'Dobromir zaciska płótno nad raną. ') + 'Krwawienie ustało. +' + OPATRUNEK_HP + ' HP, +' + OPATRUNEK_STA + ' STA.', 'heal');
        if (etap() && etap() !== 'zrobione') {
          S.prologue.opatrunek = 'zrobione';
          log('Pan Dobromir: „Starczy. Na resztę przyjdzie czas w Brzezinie.”', 'scene');
        }
      } else log('Zaciskasz płótno nad raną. Krwawienie ustało. +' + OPATRUNEK_HP + ' HP.', 'heal');
      return '';
    });
  }
  window.PrzedmiotAkcje = (it, ctx) =>
    it.kind === 'opatrunek' && ctx && (ctx.from === 'juki' || ctx.from === 'bag') ? [[krwawi(hero()) ? 'Opatrz ranę' : 'Opatrz ranę (nikt nie krwawi)', () => opatrz(it)]] : [];
  // Podpowiedzi: po rozmowie po walce, po otwarciu karty, przy Chabrze.
  Hooks.wrap('finishScene', function (next, ...args) {
    const kind = S.scene && S.scene.kind;
    const r = next(...args);
    if (kind === 'wolfVictory' && krwawi(S.master) && !etap() && !S.prologue.v89) { // v89: opatrunek uczy walka i obóz (samouczek-v89.js)
      S.prologue.opatrunek = 'karta';
      podpowiedz('Samouczek: otwórz kartę Dobromira (portret w lewym górnym rogu).');
      save();
      render();
    }
    return r;
  });
  Hooks.wrap('panel', function (next, type, ...rest) {
    const r = next(type, ...rest);
    if (type === 'character' && etap() === 'karta') {
      S.prologue.opatrunek = 'juki';
      podpowiedz('Samouczek: otwórz Ekwipunek i zajrzyj do juk. Opatrunek leży w jukach jucznego konia.');
      save();
    }
    return r;
  });
  // Podświetlenie portretu, dopóki karta nie została otwarta.
  Hooks.wrap('render', function (next, ...args) {
    const r = next(...args);
    const f = document.getElementById('face39');
    if (f) f.classList.toggle('puls60', etap() === 'karta' && !fighting());
    return r;
  });
  // W napadzie Brunona rana otwiera się znowu (scena 2.6).
  Hooks.wrap('spawnBandits', function (next, ...args) {
    if (S.flags.opatrzony60 && S.master && S.master.alive) zran(S.master);
    return next(...args);
  });

  /* ── Juczny koń giermka (v81) ─────────────────────────────────── */
  // W prologu giermek jedzie na jucznym koniu i na nim leżą zapasy. Po walce z Brunonem koń się płoszy i ucieka
  // z jadłem, opatrunkami, derką i materiałami. Rzeczy po rycerzu i broń zostają przy Chabrze.
  const ZAPASY = ['food', 'potion', 'mat', 'opatrunek', 'rzecz'];
  const sploszJucznego = () => { if (S && S.p) S.p.juki = (S.p.juki || []).filter((i) => !ZAPASY.includes(i.kind)); };
  Hooks.wrap('applyFarewell', function (next, ...args) {
    if (S.prologue.done) return next(...args);
    sploszJucznego();
    return next(...args);
  });
  Hooks.wrap('start', function (next, skip, ...args) {
    const r = next(skip, ...args);
    if (skip) { sploszJucznego(); save(); }
    return r;
  });

  window.Prolog60 = { krwawi, basior: () => !!(S && S.prologue && S.prologue.basior), cena, opatrunek, BASIOR, WYGLAD, zran };
})();
