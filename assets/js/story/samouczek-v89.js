'use strict';
/* samouczek-v89.js — prolog jako samouczek (design/PROLOG-SAMOUCZEK.md).
 *
 * 1. Plansze fabuły: dwie na start, trzecia po przysiędze (S.scene.kind 'plansza89'). Obrazy z assets/images/prolog/
 *    (kadr_prolog_N.png); dopóki ich nie ma, pergamin z tekstem.
 * 2. Kółko celu: numer zadania i strzałka na krawędzi okna gry (#cel89). Cel liczy cel(); na innej krainie wskazuje wyjście.
 * 3. Swoboda ruchu: odkryte miejsca (Jama wilków) trafiają na mapę; kto długo nie zbliża się do celu, słyszy monit Zbyszka.
 * 4. Moc: umiejętność specjalna (atak 3) kosztuje 1 Moc (a.moc, maks. mocMax(a) = 1). Moc wraca tylko po pełnym odpoczynku
 *    (Nocleg albo „Do pełna” od 6 godzin), który daje też premię „Wypoczęty” (+25% maks. staminy przez 12 godzin).
 *    Premia z posiłku stoi w czasie snu. Dawna „moc” z liczbami (bazaCechy 'power') znika.
 * 5. Obóz po wilkach (S.prologue.oboz89: 'gotuj' → 'spij' → 'swit' → 'walka' → 'po'): okno Obóz działa w prologu,
 *    Zbyszko gotuje z juków, nocleg trwa do świtu (6:00), bez napadu w czasie snu.
 * 6. Napad o świcie: dwóch zwiadowców zbójów (bohaterowie jeszcze nie znają Brunona). Pierwsza runda: tylko obrona. Po ruchu Dobromira gracz wybiera ruch Zbyszka
 *    (#ruch89). Zwiadowca z e.naZbyszka bije Zbyszka (Zbyszko nie spada poniżej 1 HP), drugi Dobromira. */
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
  const ZWIAD = TYPES.push({ name: 'Zwiadowca zbójów', level: 1, hp: 26, sta: 24, cost: 6, d: [4, 7], range: 1, color: '#6b5a45', special: 'Pchnięcie', ludzik: 'szczurek' }) - 1;
  const ZWIAD2 = TYPES.push({ name: 'Zwiadowca z pałką', level: 1, hp: 26, sta: 24, cost: 6, d: [4, 7], range: 1, color: '#6b5a45', special: 'Mocny cios', ludzik: 'kolek' }) - 1;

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
    2: ['Dobromir jedzie do Brzezin.', 'Po co, nie mówi nawet giermkowi.'],
    3: ['Pod starym dębem Zbyszko usypuje kopiec.', 'Na Chabrze, z księgą przy piersi, rusza do Brzezin.'],
  };
  // Numery plansz, które mają już obraz w assets/images/prolog/ (bez listy przeglądarka zgłaszałaby błąd 404).
  const GOTOWE = [];
  const obrazy = {};
  function obraz(n, gotowe) {
    if (!GOTOWE.includes(n)) return gotowe(null);
    if (n in obrazy) return gotowe(obrazy[n]);
    const img = new Image();
    img.onload = () => { obrazy[n] = img.src; gotowe(img.src); };
    img.onerror = () => { obrazy[n] = null; gotowe(null); };
    img.src = 'assets/images/prolog/kadr_prolog_' + n + '.png';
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
    plansza.innerHTML = `<div class="pl89karta"><div class="pl89rama"><div class="pl89obraz" data-n="${n}"><span class="pl89inicjal">${esc(a[0])}</span></div></div>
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
    plansza.querySelector('[data-dalej]').focus({ preventScroll: true });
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
    if (kind === 'wolfVictory' && pr().v89 && !etapObozu()) rozbijObozPoWilkach();
    return r;
  });

  /* ── Własne sceny w oknie rozmowy ──────────────────────────────── */
  const SCENY = {
    swit89(d) {
      para(d, 'Świta. Trzask gałęzi. Dwóch ludzi z nożami skrada się do juków.');
      say(d, 'Pan Dobromir', 10, 'Zbóje. Zbyszko, miecz w dłoń!', 'gniew');
      para(d, 'Moc odnowiona. Wypoczęty: +25% staminy przez 12 godzin. Premia z posiłku liczy się od teraz. Walczycie obaj: najpierw ruch Dobromira, potem Zbyszka.', 'fine');
      progress('Do broni', zacznijNapad);
    },
    poswicie89(d) {
      say(d, 'Pan Dobromir', 10, 'To byli zwiadowcy. Ktoś na nas czeka. Zwijaj obóz.');
      say(d, 'Zbyszko', -1, 'Zawracamy, panie?', 'zaskoczenie');
      say(d, 'Pan Dobromir', 10, 'Rycerz nie zawraca.', 'kpina');
      progress('W drogę', () => {
        S.prologue.oboz89 = 'po';
        zamknijScene();
        log('Cel: trakt na wschód, za mostkiem. Kółko z jedynką pokazuje drogę.', 'scene');
      });
    },
  };
  const TYTUL = { swit89: 'Napad o świcie', poswicie89: 'Po napadzie' };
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
    return next(...args);
  });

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
    S.prologue.oboz89 = 'gotuj';
    const I = window.Items40;
    S.p.juki = S.p.juki || [];
    if (I && I.foodItem) S.p.juki.push(I.foodItem('meat', 2), I.foodItem('veggie', 3));
    const m = S.meals || (window.Meals44 && Meals44.ms());
    if (m && m.known && !m.known.includes('rosol')) m.known.push('rosol'); // Dobromir zna rosół myśliwski
    log('Obóz: Zbyszko gotuje. W jukach starczy na jedną potrawę.', 'scene');
    save();
    render();
    if (window.Oboz70) Oboz70.panel('rosol');
    pasObozu();
  }
  const doSwitu = () => {
    const m = S.minutes % 1440;
    return Math.max(6, Math.min(12, Math.ceil(((SWIT - m + 1440) % 1440) / 60)));
  };
  if (typeof TRYBY_ODPOCZYNKU === 'object' && TRYBY_ODPOCZYNKU.nocleg) {
    const _g = TRYBY_ODPOCZYNKU.nocleg.godziny;
    TRYBY_ODPOCZYNKU.nocleg.godziny = () => (obozWolny() ? doSwitu() : _g());
  }
  Hooks.wrap('campRisk', function (next, ...args) { return obozWolny() ? 0 : next(...args); });
  if (window.Meals44) {
    for (const fn of ['cook', 'eatAny', 'eatFood']) {
      const o = Meals44[fn];
      if (typeof o !== 'function') continue;
      Meals44[fn] = function (...a) {
        const r = o.apply(this, a);
        if (!r && obozWolny() && etapObozu() === 'gotuj') {
          S.prologue.oboz89 = 'spij';
          log('Pan Dobromir: „Starczy. Teraz spać, do świtu.”', 'scene');
          pasObozu();
        }
        return r;
      };
    }
  }
  Hooks.wrap('restAtCamp', function (next, mode = 'postoj', ...rest) {
    const sam = obozWolny();
    if (sam && canAct() && !fighting()) {
      if (etapObozu() === 'gotuj') { log('Pan Dobromir: „Najpierw coś zjedzmy.” Ugotuj potrawę w zakładce Gotowanie.', 'scene'); render(); return; }
      if (mode !== 'nocleg') { log('Pan Dobromir: „Śpimy do świtu.” Wybierz Nocleg.', 'scene'); render(); return; }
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
      if (sam) {
        S.prologue.oboz89 = 'swit';
        S.scene = { kind: 'swit89' };
        save();
        render();
        resumeScene();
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
  // Podpowiedź w oknie Obóz (nad zakładkami, poza treścią, którą okno przerysowuje).
  function pasObozu() {
    const dlg = $('dialog');
    let p = document.getElementById('pas89oboz');
    if (!obozWolny() || !dlg.open) { if (p) p.remove(); return; }
    if (!p) {
      p = document.createElement('p');
      p.id = 'pas89oboz';
      $('dialogTitle').after(p);
    }
    p.textContent = etapObozu() === 'gotuj'
      ? 'Zbyszko gotuje. W jukach starczy na jedną potrawę: wybierz ją w zakładce Gotowanie i ugotuj.'
      : 'Teraz sen: zakładka Odpoczynek, Nocleg do świtu. Pełny odpoczynek odnawia Moc i daje premię Wypoczęty.';
  }
  if (window.Oboz70) {
    const _p = Oboz70.panel;
    Oboz70.panel = function (...a) { const r = _p.apply(this, a); pasObozu(); return r; };
  }
  Hooks.wrap('panel', function (next, type, ...rest) {
    const r = next(type, ...rest);
    if (type === 'camp') pasObozu();
    else { const p = document.getElementById('pas89oboz'); if (p) p.remove(); }
    return r;
  });
  document.addEventListener('DOMContentLoaded', () => {
    $('dialog').addEventListener('close', () => { const p = document.getElementById('pas89oboz'); if (p) p.remove(); });
  });

  /* ── 6. Napad o świcie ─────────────────────────────────────────── */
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
    startCombat([e1.id, e2.id], 'Napad o świcie. Walczycie obaj.');
    target = e1.id;
    save();
    render();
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
      log('Zbyszko pada na kolano. Zwiadowca rzuca się na Dobromira.', 'enemy');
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
    if (napad()) {
      if (!map().enemies.some((e) => !e.naZbyszka && e.hp > 0)) for (const e of map().enemies) e.naZbyszka = false;
      for (const e of map().enemies.filter((x) => x.naZbyszka && x.hp > 0)) {
        ciosNaZbyszka(e);
        if (e.naZbyszka) e.stagger = Math.max(1, e.stagger || 0);
      }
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
    if (napad() && fighting() && !S.combat.zbyszko89 && S.p.hp > 1 && zywi().length) {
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
        const hit = rollHit(z, cel), s = total('str', z), d = hit.hit ? rng(s, s + 2) : 0;
        cel.hp -= d;
        cel.state = 'alert';
        log('Zbyszko pchnięcie → ' + TYPES[cel.type].name + ': ' + (hit.hit ? d + ' obrażeń' : 'PUDŁO') + '; Koszt: ' + koszt + ' STA', hit.hit ? 'hit' : 'miss');
        if (cel.hp <= 0) { log('Zbyszko powalił zwiadowcę!', 'hit'); defeat(cel); if (target === cel.id) target = null; }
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
    log(!pr().done ? 'Zbyszko: „Panie, powinniśmy wrócić na trakt i udać się do Brzezin!”' : 'Zbyszko: „Powinienem wrócić na trakt i udać się do Brzezin.”', 'scene');
  }
  Hooks.wrap('move', function (next, ...args) {
    const r = next(...args);
    try { if (S && !titleActive && !fighting() && S.map !== '_camp') { odkrywaj(); pilnujDrogi(); } } catch (e) { console.warn('[samouczek89] droga', e); }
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
  /* ── 2. Kółko celu na krawędzi okna gry ────────────────────────── */
  function cel() {
    if (!S || titleActive || S.map === '_camp') return null;
    const p = pr();
    if (!p.done) {
      if (!p.v89 || fighting()) return null;
      if (!p.wolves) return { map: 'road1', x: 22, y: 14 };
      if (p.oboz89 && p.oboz89 !== 'po') return null;
      if (!p.traveller) {
        const n = (S.maps.road1.npcs || []).find((x) => x.id === 'wojciech60');
        return n ? { map: 'road1', x: n.x, y: n.y } : { map: 'road1', x: 52, y: 17 };
      }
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

  /* ── Pas podpowiedzi nad planszą i Moc w nagłówku ──────────────── */
  let pas = null;
  function tekstPasa() {
    const p = pr();
    if (!S || p.done || $('dialog').open || titleActive) return '';
    if (fighting() && S.map === 'road1' && p.wolves && !p.wolvesWon && !tutorialLock()) {
      const b = map().enemies.find((e) => e.basior);
      if (window.Prolog60 && Prolog60.krwawi(S.master)) return 'Krwawienie: −2 HP na rundę. Opatrz ranę: Ekwipunek, Opatrunek w sakwie (kosztuje turę, +8 STA).';
      if (b) return 'Moc zużyta, zamachu nie powtórzysz. Wróci po pełnym odpoczynku. Basior idzie na ciebie: atakuj [1].';
    }
    if (obozWolny()) return etapObozu() === 'gotuj' ? 'Obóz: otwórz Obóz (ognisko) i ugotuj potrawę z juków.' : 'Obóz: Odpoczynek, Nocleg do świtu.';
    if (napad() && fighting()) return p.swit89 === 'obrona'
      ? 'Zwiadowca bierze zamach. Użyj Obrony [E]: połowa obrażeń, szansa na parowanie, wraca stamina.'
      : 'Najpierw ruch Dobromira, potem Zbyszka. Szeroki zamach [3] kosztuje 1 Moc.';
    return '';
  }
  Hooks.wrap('render', function (next, ...args) {
    const r = next(...args);
    if (!S || titleActive) return r;
    ukryjPlansze();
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
      // Pas podpowiedzi.
      const t = tekstPasa(), v = $('view');
      if (!pas && v) { pas = document.createElement('div'); pas.id = 'pas89'; v.append(pas); }
      if (pas) { pas.hidden = !t || !$('tutorialBanner').hidden; pas.textContent = t; }
      pasObozu();
      // Pierwsze zadanie giermka.
      if (pr().done && S.quest && !S.quest.discovered && S.flags.wybor60 === 1 && !S.flags.misja89 && !$('dialog').open) {
        S.flags.misja89 = 1;
        log('Zadanie 1: Ostatnia wola. Idź do księdza Mateusza w Brzezinach. Kółko z jedynką pokazuje drogę.', 'scene');
        log('Jedziesz na Chabrze: szybciej, ale koń się męczy. Zadanie widać też w dzienniku i na mapie.', 'scene');
        save();
      }
    } catch (e) { console.warn('[samouczek89]', e); }
    return r;
  });

  window.Samouczek89 = { obozWolny, mocMax, cel, poi, wypoczety, zacznijNapad, PLANSZE, MIEJSCA };
})();
