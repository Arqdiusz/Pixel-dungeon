'use strict';
/* samouczek-v89.js — prolog jako samouczek (design/PROLOG-SAMOUCZEK.md).
 *
 * 1. Plansze fabuły: dwie na start, trzecia po przysiędze (S.scene.kind 'plansza89'). Obrazy z assets/images/prolog/
 *    (kadr_prolog_N.png); dopóki ich nie ma, pergamin z tekstem.
 * 2. Kółko celu: numer zadania i strzałka na krawędzi okna gry (#cel89). Cel liczy cel(); na innej krainie wskazuje wyjście.
 * 3. Swoboda ruchu: odkryte miejsca (Jama wilków) trafiają na mapę. Kto długo nie zbliża się do celu albo chce wyjść
 *    z krainy bocznym przejściem przed rozmową z księdzem, dostaje duży monit na środku okna gry (#monit89).
 * 4. Moc: umiejętność specjalna (atak 3) kosztuje 1 Moc (a.moc, maks. mocMax(a) = 1). Moc wraca tylko po pełnym odpoczynku
 *    (Nocleg albo „Do pełna” od 6 godzin), który daje też premię „Wypoczęty” (+25% maks. staminy przez 12 godzin).
 *    Premia z posiłku stoi w czasie snu. Dawna „moc” z liczbami (bazaCechy 'power') znika.
 * 5. Obóz po wilkach (S.prologue.oboz89: 'zejdz' → 'gotuj' → 'spij' → 'swit' → 'walka' → 'po-walce' → 'po'): po wilkach gracz
 *    schodzi z traktu na polanę (OBOZ), tam staje namiot z ogniskiem (S.prologue.obozowisko). Okno Obóz działa w prologu, Zbyszko gotuje z juków. Nocleg przerywa po 4 godzinach napad (stamina tylko do 40%, Mocy brak).
 * 6. Napad w nocy (baner „NAPAD!”): dwóch zwiadowców zbójów (bohaterowie jeszcze nie znają Brunona). Pierwsza runda:
 *    tylko obrona. Po ruchu Dobromira gracz wybiera ruch Zbyszka (#ruch89). Zwiadowca z e.naZbyszka bije Zbyszka
 *    (Zbyszko nie spada poniżej 1 HP), drugi Dobromira. Po walce wybór jak po obronie obozu: „Odpoczynek do pełna.”
 *    (wymuszony, do świtu, daje Moc i Wypoczęty) albo „Zwiń obóz.” (w samouczku wyłączone). */
(() => {
  const MOC_MAX = 1, WYPOCZETY = 0.25, WYPOCZETY_MIN = 12 * 60, START_MIN = 18 * 60, SWIT = 6 * 60;
  const mocMax = () => MOC_MAX; // później: więcej na wyższych poziomach
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const pr = () => (S && S.prologue) || {};
  const etapObozu = () => pr().oboz89;
  const obozWolny = () => !!(S && !pr().done && ['gotuj', 'spij'].includes(etapObozu()));
  const napad = () => !!(S && !pr().done && etapObozu() === 'walka' && S.map === 'road1');
  const blisko = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) <= 1;

  /* ── Typy wrogów: zwiadowcy Brunona ────────────────────────────── */
  const ZWIAD = TYPES.push({ name: 'Zwiadowca zbójów', level: 1, hp: 26, sta: 24, cost: 6, d: [4, 7], range: 1, color: '#6b5a45', special: 'Pchnięcie', graf: 'zboj_klusownik', ludzik: 'szczurek' }) - 1;
  const ZWIAD2 = TYPES.push({ name: 'Zwiadowca z pałką', level: 1, hp: 26, sta: 24, cost: 6, d: [4, 7], range: 1, color: '#6b5a45', special: 'Mocny cios', graf: 'zboj_dezerter', ludzik: 'kolek' }) - 1;
  // Słabi przeciwnicy Zbyszka: dwa pchnięcia wystarczą (życie = 2 × siła Zbyszka, pchnięcie zawsze trafia).
  const WILCZEK = TYPES.push({ name: 'Młody wilk', level: 1, hp: 10, sta: 20, cost: 5, d: [2, 3], range: 1, color: '#8f8a80', special: 'Ugryzienie', beast: 'wolf', graf: 'wilk_siwy', ludzik: 'wilk' }) - 1;
  const PYSZALEK = TYPES.push({ name: 'Pyszałek', level: 1, hp: 10, sta: 20, cost: 5, d: [2, 3], range: 1, color: '#6b5a45', special: 'Przechwałki', graf: 'zboj_wyrostek', ludzik: 'jar_wyrostek' }) - 1;
  const BIERNIK = { 'Młody wilk': 'młodego wilka', Pyszałek: 'pyszałka' };

  /* ── Stan: nowa gra, start, stare zapisy ───────────────────────── */
  function nowaMoc(st) {
    for (const a of [st.p, st.master]) if (a && a.moc == null) a.moc = mocMax(a);
  }
  Hooks.wrap('freshState', function (next, ...args) {
    const r = next(...args);
    nowaMoc(S);
    // Jeden opatrunek w sakwie: w walce z Basiorem nie trzeba szukać konia.
    const i = (S.p.juki || []).findIndex((x) => x.kind === 'opatrunek');
    if (i >= 0) S.p.bag.push(S.p.juki.splice(i, 1)[0]);
    return r;
  });
  Hooks.wrap('upgradeState33', function (next, st) {
    const r = next(st);
    if (st && st.p) {
      nowaMoc(st);
      const p = st.prologue;
      if (p && !p.done && !p.v89) { p.v89 = 1; if (p.wolvesWon) p.oboz89 = 'po'; }
    }
    // v89: wieś nazywa się Brzezina (dawniej Brzeziny): nazwy i podpisy przejść w zapisie.
    for (const m of Object.values((st && st.maps) || {})) {
      if (!m) continue;
      if (m.name === 'Wioska Brzeziny') m.name = 'Wioska Brzezina';
      for (const e of m.exits || []) if (e.label === 'Brzeziny') e.label = 'Brzezina';
    }
    return r;
  });
  Hooks.wrap('start', function (next, skip = false, ...args) {
    const r = next(skip, ...args);
    if (!skip && S && !S.prologue.done) {
      S.minutes = START_MIN;
      S.prologue.v89 = 1;
      S.scene = { kind: 'plansza89', lista: [1, 2], i: 0 };
      save();
      render();
      resumeScene();
    }
    return r;
  });

  /* ── 1. Plansze fabuły ─────────────────────────────────────────── */
  const PLANSZE = {
    1: ['Stary rycerz Dobromir i jego giermek Zbyszko.', 'Od trzech tygodni są w drodze.'],
    2: ['Dobromir jedzie do Brzeziny.', 'Po co, nie mówi nawet giermkowi.'],
    3: ['Pod starym dębem Zbyszko usypuje kopiec.', 'Na Chabrze, z księgą przy piersi, rusza do Brzeziny.'],
  };
  // Numery plansz, które mają już obraz w assets/images/prolog/ (bez listy przeglądarka zgłaszałaby błąd 404).
  const GOTOWE = [1, 2, 3];
  const obrazy = {};
  function obraz(n, gotowe) {
    if (!GOTOWE.includes(n)) return gotowe(null);
    if (n in obrazy) return gotowe(obrazy[n]);
    const img = new Image();
    img.onload = () => { obrazy[n] = img.src; gotowe(img.src); };
    img.onerror = () => { obrazy[n] = null; gotowe(null); };
    img.src = 'assets/images/prolog/kadr_prolog_' + n + '.jpg';
  }
  let plansza = null;
  function pokazPlansze() {
    const sc = S.scene, n = sc.lista[sc.i], ost = sc.i >= sc.lista.length - 1;
    if (!plansza) {
      plansza = document.createElement('div');
      plansza.id = 'plansza89';
      plansza.setAttribute('role', 'dialog');
      plansza.setAttribute('aria-label', 'Plansza fabuły');
      document.body.append(plansza);
    }
    busy = true;
    const [a, b] = PLANSZE[n];
    plansza.hidden = false;
    plansza.innerHTML = `<div class="pl89karta"><div class="pl89rama"><i class="pl89orn"></i><div class="pl89obraz" data-n="${n}"><span class="pl89inicjal">${esc(a[0])}</span></div><i class="pl89orn"></i></div>
<p class="pl89tekst">${esc(a)}<br>${esc(b)}</p>
<div class="pl89nav"><button class="b40" data-pomin="1">Pomiń</button><span>${sc.i + 1} / ${sc.lista.length}</span><button class="b40 p" data-dalej="1">${ost ? 'Zaczynamy' : 'Dalej'}</button></div></div>`;
    if (n === 3) plansza.querySelector('[data-pomin]').hidden = true;
    obraz(n, (src) => {
      const o = plansza && plansza.querySelector('.pl89obraz[data-n="' + n + '"]');
      if (o && src) { o.innerHTML = `<img src="${src}" alt="">`; o.classList.add('jest'); }
    });
    plansza.onclick = (e) => {
      const t = e.target.closest('button');
      if (!t) return;
      if (t.dataset.pomin || ost) return koniecPlansz();
      S.scene.i++;
      save();
      pokazPlansze();
    };
  }
  function koniecPlansz() {
    if (plansza) plansza.hidden = true;
    busy = false;
    S.scene = null;
    locked = false;
    save();
    render();
  }
  function ukryjPlansze() {
    if (plansza && !plansza.hidden && !(S && S.scene && S.scene.kind === 'plansza89')) { plansza.hidden = true; busy = false; }
  }
  document.addEventListener('keydown', (e) => {
    if (!plansza || plansza.hidden || e.repeat) return;
    if (e.key === 'Enter' || e.key === 'ArrowRight' || e.key === ' ') { e.preventDefault(); e.stopImmediatePropagation(); plansza.querySelector('[data-dalej]').click(); }
    else if (e.key === 'Escape') { e.preventDefault(); e.stopImmediatePropagation(); koniecPlansz(); }
  }, true);

  // Trzecia plansza po przysiędze, przed wyborem broni po zbirach (wybor-v60.js czeka, bo S.scene jest zajęte).
  Hooks.wrap('finishScene', function (next, ...args) {
    const kind = S.scene && S.scene.kind;
    if (kind === 'farewell' && pr().done && pr().v89 && !S.flags.plansza89) {
      busy = true; // ekran wyboru nie otworzy się w trakcie (open() przy busy nic nie robi)
      let r;
      try { r = next(...args); } finally { busy = false; }
      S.flags.plansza89 = 1;
      S.scene = { kind: 'plansza89', lista: [3], i: 0 };
      save();
      resumeScene();
      return r;
    }
    const r = next(...args);
    if (kind === 'banditIntro' && pr().rana89) {
      const a = hero(), ile = a.hp - pr().rana89;
      a.hp = pr().rana89;
      delete S.prologue.rana89;
      if (ile > 0) {
        log('Rana na udzie puściła: Dobromir traci ' + ile + ' życia.', 'enemy');
        window.Walka77?.napis(a.x, a.y, '−' + ile, 'stara rana');
      }
      save();
      render();
    }
    if (kind === 'wolfVictory' && pr().v89 && !etapObozu()) rozbijObozPoWilkach();
    return r;
  });

  /* ── Własne sceny w oknie rozmowy ──────────────────────────────── */
  const SCENY = {
    swit89(d) {
      para(d, 'Środek nocy. Trzask gałęzi. Dwóch ludzi z nożami skrada się do juków.');
      say(d, 'Pan Dobromir', 10, 'Zbóje! Zbyszko, miecz w dłoń!', 'gniew');
      para(d, 'Sen przerwany: Moc nie wróciła, a staminy jest mało. Walczycie obaj, najpierw Dobromir, potem Zbyszko.', 'fine');
      progress('Do broni', zacznijNapad);
    },
    poswicie89(d) {
      say(d, 'Pan Dobromir', 10, 'To nie byli zwykli złodzieje. Sprawdzali, co wieziemy i ilu nas jest.');
      say(d, 'Zbyszko', -1, 'To może zawrócimy, panie?', 'zaskoczenie');
      say(d, 'Pan Dobromir', 10, 'Rycerz nie zawraca. Ale niewyspany daleko nie zajedzie. Kładź się, do świtu jeszcze kawał nocy.', 'kpina');
      para(d, 'Pełny odpoczynek odnawia Moc i daje premię Wypoczęty: +25% maks. staminy przez 12 godzin.', 'fine');
      choices(d, [
        {
          text: 'Odpoczynek do pełna.',
          meta: 'Koszt: ' + doSwitu() + ' godz., do świtu. Moc, życie i stamina do pełna. Wypoczęty.',
          fn: odpocznijPoNapadzie,
        },
        {
          text: 'Zwiń obóz.',
          meta: 'Samouczek: najpierw pełny odpoczynek.',
          disabled: true,
          fn: () => {},
        },
      ]);
    },
  };
  // Po napadzie: wymuszony pełny odpoczynek do świtu, potem dalej w drogę.
  function odpocznijPoNapadzie() {
    if (S.scene?.kind !== 'poswicie89') return;
    const h = doSwitu(), zostalo = S.meals && S.meals.until > S.minutes ? S.meals.until - S.minutes : 0;
    addTime(h * 60);
    if (zostalo && S.meals) S.meals.until = S.minutes + zostalo; // premia z posiłku stała w czasie snu
    for (const a of [S.p, S.master]) if (a && a.alive !== false) { a.hp = total('hp', a); wypoczety(a); }
    S.prologue.oboz89 = 'po';
    delete S.prologue.obozowisko;
    zamknijScene();
    log('Odpoczynek do pełna: ' + h + ' godz. Moc odnowiona. Wypoczęty: +25% maks. staminy przez 12 godzin.', 'heal');
    log('Świt, obóz zwinięty. Wróć na trakt i jedź na wschód, za mostek. Kółko z jedynką pokazuje drogę.', 'scene');
  }
  const TYTUL = { swit89: 'Napad w nocy', poswicie89: 'Po napadzie' };
  function zamknijScene() {
    S.scene = null;
    locked = false;
    closeDialog();
    save();
    render();
  }
  Hooks.wrap('resumeScene', function (next, ...args) {
    if (!S || titleActive || !S.scene) return next(...args);
    const k = S.scene.kind;
    if (k === 'plansza89') { if (!$('dialog').open) pokazPlansze(); return; }
    if (SCENY[k]) {
      if (busy) return;
      const d = open(TYTUL[k], 'scene');
      if (!d) return;
      locked = true;
      $('closeDialog').hidden = true;
      SCENY[k](d);
      scheduleScroll();
      return;
    }
    return next(...args);
  });

  /* ── 4. Moc ────────────────────────────────────────────────────── */
  Hooks.wrap('bazaCechy', function (next, k, ...rest) { return k === 'power' ? 0 : next(k, ...rest); });
  Hooks.wrap('powerCost', function () { return 0; });
  let mocTrwa = null;
  Hooks.wrap('attack', function (next, i) {
    if (S && napad() && pr().swit89 === 'obrona' && fighting() && canAct()) {
      log('Pierwsza runda: użyj Obrony [E].', 'scene');
      render();
      return;
    }
    if (i === 2 && S && canAct() && !hero().mounted && (asMaster() || S.p.specialUnlocked)) {
      const a = hero();
      if ((a.moc || 0) < 1) {
        log('Brak Mocy. Moc wraca tylko po pełnym odpoczynku.', 'miss');
        render();
        return;
      }
      mocTrwa = a;
      try { return next(i); } finally { mocTrwa = null; }
    }
    return next(i);
  });
  Hooks.wrap('record', function (next, f, ...rest) {
    if (mocTrwa && f && f.kind === 'hit' && f.area && !f.enemy) {
      mocTrwa.moc = Math.max(0, (mocTrwa.moc || 0) - 1);
      log('Moc: −1 (zostało ' + mocTrwa.moc + '/' + mocMax(mocTrwa) + ').', 'info');
      mocTrwa = null;
    }
    return next(f, ...rest);
  });
  Hooks.wrap('spawnWolves', function (next, ...args) {
    S.master.moc = mocMax(S.master);
    const r = next(...args);
    if (S.map === 'road1' && pr().v89) przeciwnikZbyszka('wilczek89', WILCZEK, 'Młody wilk zachodzi Zbyszka od tyłu!');
    return r;
  });
  Hooks.wrap('spawnBandits', function (next, ...args) {
    const przed = hero().hp, r = next(...args);
    // Rana otwiera się na oczach gracza, na początku walki, a nie w tle rozmowy (finishScene niżej).
    if (pr().v89 && przed > hero().hp) { S.prologue.rana89 = hero().hp; hero().hp = przed; }
    if (pr().v89) przeciwnikZbyszka('pyszalek89', PYSZALEK, 'Pyszałek z bandy wybiera sobie Zbyszka: „Chodź no, chłopczyku!”');
    return r;
  });
  // Przeciwnik Zbyszka staje przy nim, z dala od Dobromira; walczy z nim tylko Zbyszko (ruch w #ruch89).
  function przeciwnikZbyszka(id, typ, tekst) {
    const a = hero(), z = S.p;
    if (!z || z === a || !S.combat.active) return;
    if (!blisko(a, z) || (a.x === z.x && a.y === z.y)) {
      const [p] = wolnePola(a, []);
      if (p) { z.x = p.x; z.y = p.y; }
    }
    const zajete = [{ x: a.x, y: a.y }, { x: z.x, y: z.y }];
    const p = wolnePola(z, zajete).find((q) => !blisko(q, a)) || wolnePola(z, zajete)[0];
    if (!p) return;
    const e = enemy(id, typ, p.x, p.y, true), sila = Math.max(1, total('str', z));
    e.hp = e.max = sila * 2;
    e.naZbyszka = true;
    e.slaby89 = true;
    e.dir = direction(z.x - e.x, z.y - e.y);
    map().enemies.push(e);
    if (!S.combat.ids.includes(e.id)) S.combat.ids.push(e.id);
    log(tekst, 'enemy');
  }

  // Pełny odpoczynek: Moc do pełna i „Wypoczęty”.
  function wypoczety(a) {
    a.effects = (a.effects || []).filter((e) => !e.wyp89);
    const plus = Math.max(1, Math.round(total('sta', a) * WYPOCZETY));
    a.effects.push({ name: 'Wypoczęty', opis: '+25% maks. staminy przez 12 godzin', stats: { sta: plus }, turns: 9999, wyp89: true, do89: S.minutes + WYPOCZETY_MIN });
    a.sta = total('sta', a);
    a.moc = mocMax(a);
  }
  // „Wypoczęty” mija po 12 godzinach czasu gry (sprawdzane przy każdym odświeżeniu).
  function wygasWypoczety() {
    for (const a of [S.p, S.master]) if (a && a.effects && a.effects.some((e) => e.wyp89 && !(S.minutes < e.do89))) {
      a.effects = a.effects.filter((e) => !(e.wyp89 && !(S.minutes < e.do89)));
      a.sta = Math.min(a.sta, total('sta', a));
    }
  }
  // Mikstura mocy (nagroda u księdza): oddaje Moc.
  if (window.Items40 && Items40.drink) {
    const I = Items40, _drink = I.drink;
    I.drink = function (src, j) {
      if (src === 'belt') return _drink.call(this, src, j);
      const list = src === 'juki' ? S.p.juki || [] : S.p.bag, it = list[j];
      if (!it || it.potion !== 'power') return _drink.call(this, src, j);
      if (!active() || busy || tutorialLock()) return 'Teraz nie możesz.';
      if (src === 'juki' && I.jukiAccess) { const w = I.jukiAccess(); if (w) return w; }
      const a = hero();
      if ((a.moc || 0) >= mocMax(a)) return 'Moc pełna, mikstura zostaje.';
      const walka = fighting();
      if (walka) begin();
      a.moc = mocMax(a);
      if (--it.qty <= 0) list.splice(j, 1);
      log('Mikstura mocy: Moc odnowiona.' + (walka ? ' Sięgnięcie zajęło turę.' : ''), 'heal');
      if ($('dialog').open) closeDialog();
      if (walka) enemyPhase(); else { save(); render(); }
      return '';
    };
  }

  /* ── 5. Obóz po wilkach ────────────────────────────────────────── */
  function rozbijObozPoWilkach() {
    S.prologue.oboz89 = 'zejdz';
    const I = window.Items40;
    S.p.juki = S.p.juki || [];
    if (I && I.foodItem) S.p.juki.push(I.foodItem('meat', 2), I.foodItem('veggie', 3));
    const m = S.meals || (window.Meals44 && Meals44.ms());
    if (m && m.known && !m.known.includes('rosol')) m.known.push('rosol'); // Dobromir zna rosół myśliwski
    const a = hero(), zmeczony = Math.round(total('sta', a) * STA_PO_WILKACH);
    if (a.sta > zmeczony) { a.sta = zmeczony; log('Po walce i całym dniu drogi Dobromir ledwie stoi na nogach.', 'scene'); }
    log('Zejdź z traktu na polanę po południowej stronie. Tam rozbijecie obóz.', 'scene');
    save();
    render();
  }
  // Obozowisko: polana na południe od traktu. Gracz dochodzi do OBOZ, Zbyszko stawia namiot i rozpala ogień.
  const OBOZ = { map: 'road1', x: 28, y: 18 }, OGIEN = { x: 29, y: 18 }, NAMIOT = { x: 31, y: 18 };
  const stoiOboz = () => !!(S && S.prologue && S.prologue.obozowisko);
  function naPolanie() {
    if (etapObozu() !== 'zejdz' || pr().done || S.map !== OBOZ.map || fighting()) return;
    const a = hero();
    if (Math.abs(a.x - OBOZ.x) + Math.abs(a.y - OBOZ.y) > 1) return;
    S.prologue.oboz89 = 'gotuj';
    if (a.mounted) dismountFree();
    a.x = OBOZ.x;
    a.y = OBOZ.y;
    a.dir = 'right';
    S.prologue.obozowisko = true;
    // Kto stał tam, gdzie teraz ogień albo namiot, przechodzi obok Dobromira.
    const [z, k] = wolnePola(a, []);
    if (z && (blocked(S.p.x, S.p.y) || (S.p.x === a.x && S.p.y === a.y))) { S.p.x = z.x; S.p.y = z.y; }
    const h = S.p.horse;
    if (k && h.map === S.map && (blocked(h.x, h.y) || (h.x === a.x && h.y === a.y))) { h.x = k.x; h.y = k.y; }
    history = []; // „Cofnij” nie wraca przed rozbicie obozu
    pending = null;
    log('Zbyszko stawia namiot i rozpala ogień. Z traktu was nie widać.', 'scene');
    if (typeof stopHold === 'function') stopHold();
    save();
    render();
  }
  // Namiot i ogień stoją na drodze tylko wtedy, gdy obóz stoi (bez wpisów w mapie, więc nic nie zostaje w zapisie).
  Hooks.wrap('blocked', function (next, x, y, m = map()) {
    return next(x, y, m) || (stoiOboz() && m === S.maps[OBOZ.map] && [OGIEN, NAMIOT].some((o) => o.x === x && o.y === y));
  });
  // Namiot i ognisko rysują te same funkcje co na stałych mapach (kraina-v58.js).
  const KR0 = KR.zycie;
  KR.zycie = function (c, walka) {
    if (stoiOboz() && S.map === OBOZ.map) {
      const M = KR.kraina('road1');
      M.rek.n(c, NAMIOT.x, NAMIOT.y);
      M.rek.F(c, OGIEN.x, OGIEN.y);
      M.ogien(c, OGIEN.x * T + 16, (OGIEN.y + 1) * T - 8, performance.now() / 1000);
    }
    return KR0(c, walka);
  };
  // Płomień rusza się także wtedy, gdy nikt nie idzie (na planszy, bez otwartego okna).
  setInterval(() => { if (stoiOboz() && S.map === OBOZ.map && !titleActive && !busy && !document.hidden && !$('dialog').open && !motions.size) draw(); }, 140);
  const doSwitu = () => {
    const m = S.minutes % 1440;
    return Math.max(6, Math.min(12, Math.ceil(((SWIT - m + 1440) % 1440) / 60)));
  };
  if (typeof TRYBY_ODPOCZYNKU === 'object' && TRYBY_ODPOCZYNKU.nocleg) {
    const _g = TRYBY_ODPOCZYNKU.nocleg.godziny;
    TRYBY_ODPOCZYNKU.nocleg.godziny = () => (obozWolny() ? doSwitu() : _g());
  }
  if (window.Meals44) {
    for (const fn of ['cook', 'eatAny', 'eatFood']) {
      const o = Meals44[fn];
      if (typeof o !== 'function') continue;
      Meals44[fn] = function (...a) {
        const r = o.apply(this, a);
        if (!r && obozWolny() && etapObozu() === 'gotuj') {
          S.prologue.oboz89 = 'spij';
          log('Pan Dobromir: „Starczy. Teraz spać, aż do świtu.”', 'scene');
        }
        return r;
      };
    }
  }
  // Samouczek: sen przerywa napad po kilku godzinach, zanim stamina wróci.
  const SEN_DO_NAPADU = 4, STA_PO_PRZERWANYM = 0.4, STA_PO_WILKACH = 0.2;
  Hooks.wrap('restAtCamp', function (next, mode = 'postoj', ...rest) {
    const sam = obozWolny();
    if (sam && canAct() && !fighting()) {
      if (etapObozu() === 'gotuj') { log('Pan Dobromir: „Najpierw coś zjedzmy.” Ugotuj potrawę w zakładce Gotowanie.', 'scene'); render(); return; }
      if (mode !== 'nocleg') { log('Pan Dobromir: „Śpimy do świtu.” Wybierz Nocleg.', 'scene'); render(); return; }
      const zostalo = S.meals && S.meals.until > S.minutes ? S.meals.until - S.minutes : 0;
      addTime(SEN_DO_NAPADU * 60);
      if (zostalo && S.meals) S.meals.until = S.minutes + zostalo;
      for (const a of [S.p, asMaster() ? S.master : null]) if (a) a.sta = Math.round(total('sta', a) * STA_PO_PRZERWANYM);
      log('Nocleg przerwany po ' + SEN_DO_NAPADU + ' godz. Stamina nie zdążyła wrócić.', 'enemy');
      S.prologue.oboz89 = 'swit';
      S.scene = { kind: 'swit89' };
      if ($('dialog').open) closeDialog();
      save();
      render();
      resumeScene();
      return;
    }
    const m0 = S.minutes, zostalo = S.meals && S.meals.until > m0 ? S.meals.until - m0 : 0;
    const r = next(mode, ...rest);
    const godz = (S.minutes - m0) / 60;
    if (!S.campSession && godz > 0) {
      if (zostalo && S.meals) S.meals.until = S.minutes + zostalo; // premia z posiłku stała w czasie snu
      if (mode === 'nocleg' || (['pelna', 'full'].includes(mode) && godz >= 6)) {
        wypoczety(S.p);
        if (asMaster()) { const a = S.master; a.hp = total('hp', a); wypoczety(a); }
        log('Pełny odpoczynek: Moc odnowiona. Wypoczęty: +25% maks. staminy przez 12 godzin.', 'heal');
      }
    }
    return r;
  });
  // W obozie się nie odchodzi.
  Hooks.wrap('move', function (next, ...args) {
    if (S && obozWolny() && canAct() && !fighting()) {
      log('Pan Dobromir: „Zostajemy tu na noc.” Otwórz Obóz.', 'scene');
      render();
      return;
    }
    if (S && napad() && pr().swit89 === 'obrona' && fighting() && canAct()) {
      log('Pierwsza runda: użyj Obrony [E].', 'scene');
      render();
      return;
    }
    return next(...args);
  });
  /* ── 6. Napad w nocy ─────────────────────────────────────────── */
  function wolnePola(c, zakaz) {
    const out = [];
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) {
      const p = { x: c.x + dx, y: c.y + dy };
      if (Math.abs(dx) + Math.abs(dy) !== 1) continue;
      if (blocked(p.x, p.y) || occupied(p.x, p.y) || zakaz.some((z) => z.x === p.x && z.y === p.y)) continue;
      out.push(p);
    }
    return out;
  }
  function zacznijNapad() {
    S.scene = null;
    locked = false;
    closeDialog();
    const a = hero(), z = S.p;
    if (!blisko(a, z) || (a.x === z.x && a.y === z.y)) {
      const [p] = wolnePola(a, []);
      if (p) { z.x = p.x; z.y = p.y; }
    }
    const zajete = [{ x: a.x, y: a.y }, { x: z.x, y: z.y }];
    let pa = wolnePola(a, zajete).find((p) => !blisko(p, z)) || wolnePola(a, zajete)[0];
    if (pa) zajete.push(pa);
    let pz = wolnePola(z, zajete).find((p) => !blisko(p, a)) || wolnePola(z, zajete)[0];
    [pa, pz] = spawnSpots([pa || { x: a.x + 1, y: a.y }, pz || { x: z.x - 1, y: z.y }], a, true);
    const e1 = enemy('zwiad89a', ZWIAD2, pa.x, pa.y, true), e2 = enemy('zwiad89b', ZWIAD, pz.x, pz.y, true);
    e2.naZbyszka = true;
    e1.dir = direction(a.x - e1.x, a.y - e1.y);
    e2.dir = direction(z.x - e2.x, z.y - e2.y);
    map().enemies.push(e1, e2);
    S.prologue.oboz89 = 'walka';
    S.prologue.swit89 = 'obrona';
    S.p.guard89 = false;
    history = [];
    pending = null;
    startCombat([e1.id, e2.id], 'Napad w nocy. Walczycie obaj.');
    target = e1.id;
    save();
    render();
    if (window.Zasadzka83) Zasadzka83.start({ rodzaj: 'zboje', napis: 'NAPAD!', podpis: 'Zbóje wypadają z ciemności', ids: [e1.id, e2.id] });
  }
  Hooks.wrap('defend', function (next, ...args) {
    if (S && napad() && pr().swit89 === 'obrona' && fighting() && canAct()) S.prologue.swit89 = 'walka';
    return next(...args);
  });

  let cichoStagger = false;
  Hooks.wrap('log', function (next, text, ...rest) {
    if (cichoStagger && /odzyskuje równowagę/.test(text)) return;
    return next(text, ...rest);
  });
  const zywi = () => map().enemies.filter((e) => e.hp > 0 && S.combat.ids.includes(e.id));
  function ciosNaZbyszka(e) {
    const z = S.p, t = TYPES[e.type];
    if (!blisko(e, z)) return;
    e.dir = direction(z.x - e.x, z.y - e.y);
    if (z.guard89 && rng(1, 100) <= parryChance(z)) {
      z.sta = Math.min(total('sta', z), z.sta + 5);
      log('Zbyszko paruje cios! +5 STA.', 'heal');
      return;
    }
    let d = rng(...t.d);
    if (z.guard89) d = Math.ceil(d / 2);
    z.hp = Math.max(1, z.hp - d);
    log(t.name + ' → Zbyszko: ' + d + ' obrażeń' + (z.guard89 ? ' (obrona −50%).' : '.'), 'enemy');
    if (z.guard89) z.sta = Math.min(total('sta', z), z.sta + 4);
    if (z.hp <= 1) {
      e.naZbyszka = false;
      log('Zbyszko pada na kolano. ' + t.name + (e.slaby89 ? ' odskakuje.' : ' rzuca się na Dobromira.'), 'enemy');
    }
  }
  // Wataha: po zamachu Basior od razu skacze na Dobromira i gryzie (prolog-v60.js nakłada krwawienie).
  function skokBasiora() {
    if (S.map !== 'road1' || !pr().wolves || pr().wolvesWon || tutorialLock()) return;
    const b = map().enemies.find((e) => e.basior), a = hero();
    if (!b || b.ugryzl || blisko(b, a)) return;
    const p = wolnePola(a, [{ x: S.p.x, y: S.p.y }]).sort((u, v) => Math.abs(u.x - b.x) + Math.abs(u.y - b.y) - (Math.abs(v.x - b.x) + Math.abs(v.y - b.y)))[0];
    if (!p) return;
    b.x = p.x;
    b.y = p.y;
    b.dir = direction(a.x - b.x, a.y - b.y);
    log('Basior skacze na Dobromira!', 'enemy');
  }
  function fazaWrogow(next, args) {
    const byla = fighting();
    skokBasiora();
    if (napad() && !map().enemies.some((e) => !e.naZbyszka && e.hp > 0)) for (const e of map().enemies) e.naZbyszka = false;
    if (fighting() && !pr().done) for (const e of zywi().filter((x) => x.naZbyszka)) {
      ciosNaZbyszka(e);
      if (e.naZbyszka || e.slaby89) e.stagger = Math.max(1, e.stagger || 0); // słaby przeciwnik Zbyszka nie idzie na Dobromira
    }
    let r;
    cichoStagger = true;
    try { r = next(...args); } finally { cichoStagger = false; }
    if (S.p) S.p.guard89 = false;
    if (byla && !fighting()) {
      if (etapObozu() === 'walka' && !pr().done) {
        S.prologue.oboz89 = 'po-walce';
        S.scene = { kind: 'poswicie89' };
        save();
        if (!busy) resumeScene();
      }
    }
    return r;
  }
  Hooks.wrap('enemyPhase', function (next, ...args) {
    if (zbyszkoWalczy() && !S.combat.zbyszko89 && S.p.hp > 1 && zywi().length) {
      S.combat.zbyszko89 = true;
      playTimeline(() => {
        render();
        ruchZbyszka(() => {
          S.combat.zbyszko89 = false;
          fazaWrogow(next, args);
        });
      });
      return;
    }
    return fazaWrogow(next, args);
  });

  // Zbyszko ma ruch w napadzie na obóz i wtedy, gdy ma własnego przeciwnika (młody wilk, pyszałek).
  const zbyszkoWalczy = () => !!(S && fighting() && !pr().done && asMaster() && (napad() || zywi().some((e) => e.naZbyszka)));
  let ruch = null;
  function ruchZbyszka(dalej) {
    const z = S.p, obok = zywi().filter((e) => blisko(e, z)).sort((u, v) => (v.naZbyszka ? 1 : 0) - (u.naZbyszka ? 1 : 0));
    if (!ruch) {
      ruch = document.createElement('div');
      ruch.id = 'ruch89';
      $('view').append(ruch);
    }
    const koszt = 5, cel = obok[0];
    busy = true;
    ruch.hidden = false;
    ruch.innerHTML = `<b>Ruch Zbyszka</b><small>Życie ${Math.max(0, z.hp)} · STA ${z.sta}</small>
<div><button class="b40 p" data-a="pchnij" ${cel && z.sta >= koszt ? '' : 'disabled'}>Pchnij mieczem<small>${cel ? koszt + ' STA' : 'nikt obok'}</small></button><button class="b40" data-a="zaslon">Zasłoń się<small>obrona</small></button></div>`;
    ruch.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      ruch.hidden = true;
      busy = false;
      if (b.dataset.a === 'pchnij') {
        z.sta -= koszt;
        const hit = cel.slaby89 ? { hit: true } : rollHit(z, cel), d = hit.hit ? rng(...window.Items40.ciosBroni(z)) : 0;
        cel.hp -= d;
        cel.state = 'alert';
        log('Zbyszko pchnięcie → ' + TYPES[cel.type].name + ': ' + (hit.hit ? d + ' obrażeń' : 'PUDŁO') + '; Koszt: ' + koszt + ' STA', hit.hit ? 'hit' : 'miss');
        if (cel.hp <= 0) { log('Zbyszko powala ' + (BIERNIK[TYPES[cel.type].name] || 'zwiadowcę') + '!', 'hit'); defeat(cel); if (target === cel.id) target = null; }
      } else {
        z.guard89 = true;
        log('Zbyszko zasłania się: −50% obrażeń, szansa na parowanie ' + parryChance(z) + '%.', 'heal');
      }
      render();
      dalej();
    };
    ruch.querySelector('button:not([disabled])').focus({ preventScroll: true });
  }
  document.addEventListener('keydown', (e) => {
    if (!ruch || ruch.hidden || e.repeat) return;
    const k = e.key.toLowerCase(), b = k === '1' ? ruch.querySelector('[data-a=pchnij]') : k === 'e' || k === '2' ? ruch.querySelector('[data-a=zaslon]') : null;
    if (b) { e.preventDefault(); e.stopImmediatePropagation(); b.click(); }
  }, true);

  /* ── 3. Swoboda ruchu: odkryte miejsca i monit, gdy gracz długo błądzi ─ */
  // Miejsca do odkrycia (na mapie jak znaczniki). Odkrywa je podejście na 4 pola.
  const MIEJSCA = [{ map: 'road1', k: 'jama', x: 25, y: 5, n: 'Jama wilków', t: 'Nora pod korzeniami. Czuć wilka.' }];
  const poi = (id) => MIEJSCA.filter((p) => p.map === id && S && S.world && S.world.poi89 && S.world.poi89[p.k]);
  function odkrywaj() {
    const a = hero();
    for (const p of MIEJSCA) {
      if (p.map !== S.map || (S.world.poi89 && S.world.poi89[p.k])) continue;
      if (Math.abs(a.x - p.x) + Math.abs(a.y - p.y) > 4) continue;
      (S.world.poi89 = S.world.poi89 || {})[p.k] = 1;
      log('Odkryto: „' + p.n + '”. Miejsce zaznaczone na mapie.', 'scene');
    }
  }
  const BLADZI = 35; // tyle kroków bez zbliżenia się do celu i jest monit
  function pilnujDrogi() {
    const c = cel(), p = c && punktNaMapie(c);
    if (!p) { S.blad89 = null; return; }
    const a = hero(), d = Math.abs(a.x - p.x) + Math.abs(a.y - p.y), k = S.map + ':' + p.x + ',' + p.y;
    const b = S.blad89 && S.blad89.k === k ? S.blad89 : (S.blad89 = { k, best: d, kroki: 0 });
    if (d < b.best) { b.best = d; b.kroki = 0; return; }
    if (++b.kroki < BLADZI) return;
    b.kroki = 0;
    b.best = d;
    pokazMonit();
  }
  // Monit na środku okna gry. Mówi ten, kim gracz chodzi: w prologu Dobromir, potem Zbyszko. Nie zatrzymuje gry.
  let monit = null, monitCzas = 0;
  function pokazMonit() {
    if (!monit) {
      monit = document.createElement('div');
      monit.id = 'monit89';
      monit.setAttribute('role', 'status');
      $('view').append(monit);
    }
    const tekst = etapObozu() === 'zejdz' && !pr().done ? 'Najpierw nocleg. Rozbijemy obóz na polanie, z dala od traktu.' : S.map === 'village' ? 'Najpierw muszę porozmawiać z księdzem Mateuszem.' : asMaster() ? 'Czas wrócić na trakt i iść do Brzeziny.' : 'Czas wrócić na trakt i iść do Brzeziny, do księdza.';
    monit.innerHTML = `<small>${asMaster() ? 'Pan Dobromir' : 'Zbyszko'}</small><b>${tekst}</b>`;
    monit.hidden = false;
    clearTimeout(monitCzas);
    monitCzas = setTimeout(ukryjMonit, 5000);
  }
  function ukryjMonit() { if (monit) monit.hidden = true; }
  Hooks.wrap('move', function (next, ...args) {
    const r = next(...args);
    try { if (S && !titleActive && !fighting() && S.map !== '_camp') { odkrywaj(); pilnujDrogi(); naPolanie(); } } catch (e) { console.warn('[samouczek89] droga', e); }
    return r;
  });

  function odleglosci(cel) {
    const d = { [cel]: 0 }, q = [cel];
    while (q.length) {
      const id = q.shift();
      for (const [k, m] of Object.entries(S.maps)) {
        if (k in d || k === '_camp') continue;
        if ((m.exits || []).some((e) => e.to === id)) { d[k] = d[id] + 1; q.push(k); }
      }
    }
    return d;
  }

  // Do końca pierwszego zadania (ksiądz w Brzezinie) otwarte są tylko przejścia w stronę celu.
  function zamkniete(e, mapId = S.map) {
    const c = cel(), cm = c && c.map;
    if (!cm || !e || e.locked || mapId === '_camp' || !S.maps[e.to]) return false;
    // Kto minął kupca, może wrócić do wozu, dopóki nie zacznie się zasadzka (v88.3).
    if (!pr().done && !pr().traveller && mapId === 'road3' && e.to === 'road1') return false;
    const d = odleglosci(cm);
    return !(d[e.to] != null && d[mapId] != null && d[e.to] < d[mapId]);
  }
  Hooks.wrap('useExit', function (next, e, ...rest) {
    if (S && !fighting() && zamkniete(e)) {
      const a = hero(), m = map();
      a.x = Math.max(2, Math.min(m.w - 3, a.x));
      a.y = Math.max(2, Math.min(m.h - 3, a.y));
      pokazMonit();
      if (typeof stopHold === 'function') stopHold();
      render();
      save();
      return;
    }
    return next(e, ...rest);
  });

  /* ── 2. Kółko celu na krawędzi okna gry ────────────────────────── */
  function cel() {
    if (!S || titleActive || S.map === '_camp') return null;
    const p = pr();
    if (!p.done) {
      if (!p.v89 || fighting()) return null;
      if (!p.wolves) return { map: 'road1', x: 22, y: 14 };
      if (p.oboz89 === 'zejdz') return { ...OBOZ };
      if (p.oboz89 && p.oboz89 !== 'po') return null;
      // Wóz kupca to sprawa poboczna: kupiec ma własny znacznik nad głową, kółko prowadzi dalej (Arek 27.12).
      if (!S.story.banditsStarted) return { map: 'road3', x: 15, y: 10 };
      return null;
    }
    if (S.quest && !S.quest.discovered && S.flags.wybor60 === 1) {
      const n = ((S.maps.village && S.maps.village.npcs) || []).find((x) => x.id === 'priest');
      return n ? { map: 'village', x: n.x, y: n.y } : { map: 'village' };
    }
    return null;
  }
  function punktNaMapie(c) {
    if (c.map === S.map) return c.x == null ? null : c;
    const d = odleglosci(c.map), ex = (map().exits || []).filter((e) => d[e.to] != null && d[e.to] < (d[S.map] ?? 99)).sort((u, v) => d[u.to] - d[v.to])[0];
    return ex ? { x: ex.x, y: ex.y, wyjscie: true } : null;
  }
  let znak = null;
  function rysujZnak() {
    const c = cel(), p = c && punktNaMapie(c), v = $('view');
    if (!p || !v || $('world').hidden) { if (znak) znak.hidden = true; return; }
    if (!znak) {
      znak = document.createElement('div');
      znak.id = 'cel89';
      znak.setAttribute('aria-hidden', 'true');
      znak.innerHTML = '<svg viewBox="-24 -24 48 48"><g class="str"><path d="M20 0L11 -7L11 7Z"/></g><circle r="11"/><text y="4.5" text-anchor="middle">1</text></svg>';
      v.append(znak);
    }
    const W = VW(), H = VH(), sc = cam.scale;
    const sx = (p.x * T + 16 - Math.round(cam.x)) * sc, sy = (p.y * T + 16 - Math.round(cam.y)) * sc;
    // Pole, w którym stoi kółko: z boku przyciski narzędzi (prawa krawędź), u góry dymki zdarzeń.
    const lewo = 4, prawo = W - 50, gora = 6, dol = H - 6, m = 20;
    const wOknie = sx > lewo + m && sx < prawo - m && sy - 30 > gora + m && sy < dol - m;
    let x, y, kat = 90;
    if (wOknie) { x = sx; y = sy - 30; }
    else {
      const cx = (lewo + prawo) / 2, cy = (gora + dol) / 2, dx = sx - cx, dy = sy - cy;
      const k = Math.min(((prawo - lewo) / 2 - m) / Math.max(1e-6, Math.abs(dx)), ((dol - gora) / 2 - m) / Math.max(1e-6, Math.abs(dy)));
      x = cx + dx * k;
      y = cy + dy * k;
      kat = (Math.atan2(dy, dx) * 180) / Math.PI;
    }
    znak.hidden = false;
    znak.classList.toggle('nad', wOknie);
    znak.style.transform = `translate(${Math.round(x - 24)}px, ${Math.round(y - 24)}px)`;
    znak.querySelector('.str').setAttribute('transform', `rotate(${Math.round(kat)})`);
  }
  Hooks.wrap('draw', function (next, ...args) {
    const r = next(...args);
    try { rysujZnak(); } catch (e) { console.warn('[samouczek89] znak', e); }
    return r;
  });

  /* ── Moc w nagłówku ──────────────── */
  Hooks.wrap('render', function (next, ...args) {
    const r = next(...args);
    if (!S || titleActive) return r;
    ukryjPlansze();
    if (fighting() || $('dialog').open || !cel()) ukryjMonit();
    wygasWypoczety();
    if (ruch && !ruch.hidden && !napad()) { ruch.hidden = true; busy = false; }
    try {
      // Moc: osobny pasek w nagłówku (dawny pasek „mocy” z liczbami znika).
      const bars = $('bars'), a = hero();
      if (bars) {
        for (const b of bars.querySelectorAll('.bar')) if (/^Moc/.test(b.textContent) && !b.classList.contains('moc89')) b.remove();
        let el = bars.querySelector('.moc89');
        if (!el) {
          const t = document.createElement('template');
          t.innerHTML = bar('Moc', 0, 1, 'var(--moc89)');
          el = t.content.firstElementChild;
          el.classList.add('moc89');
          const ost = [...bars.querySelectorAll('.bar')].pop();
          if (ost) ost.after(el); else bars.prepend(el);
        }
        const mx = mocMax(a), v = Math.max(0, Math.min(mx, a.moc || 0));
        el.querySelector('i').style.width = (v / mx) * 100 + '%';
        el.querySelector('span').textContent = 'Moc ' + v + ' / ' + mx;
        el.title = 'Moc\nUmiejętność specjalna kosztuje 1 Moc. Moc wraca tylko po pełnym odpoczynku (Nocleg albo „Do pełna” od 6 godzin).';
      }
      // Pierwsze zadanie giermka.
      if (pr().done && S.quest && !S.quest.discovered && S.flags.wybor60 === 1 && !S.flags.misja89 && !$('dialog').open) {
        S.flags.misja89 = 1;
        log('Zadanie 1: Ostatnia wola. Idź do księdza Mateusza w Brzezinie. Kółko z jedynką pokazuje drogę.', 'scene');
        log('Jedziesz na Chabrze: szybciej, ale koń się męczy. Zadanie widać też w dzienniku i na mapie.', 'scene');
        save();
      }
    } catch (e) { console.warn('[samouczek89]', e); }
    return r;
  });

  window.Samouczek89 = { obozWolny, mocMax, cel, zamkniete, poi, wypoczety, zacznijNapad, PLANSZE, MIEJSCA };
})();
