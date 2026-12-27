/* v36: całkowite minuty i energia.
 * v88 (zgoda Arka 25.12): koń po zsiadaniu idzie za giermkiem (h.zostan = czeka w miejscu), gwizd działa zawsze
 * i od razu: koń pojawia się 3–4 pola dalej i dobiega. Bez energii nie da się go dosiąść. Tura i obrona w siodle
 * nie ruszają energii; przy 0 energii giermek zsiada sam, a koń zostaje obok. API: window.Kon88. */
(() => {
  'use strict';
  const cfg = {
    rideRegenEvery: 2,
    rideRegen: 1,
    combatUpkeep: 1,
    defendHorse: 1,
    recoveryPool: 3,
    parrySta: 1,
    knockNormal: 8,
    knockSpear: 30,
    knockGiant: 20,
    knockWolf: 5,
  };
  const old = {
    step: originalMove32,
    start: startCombat,
    phase: enemyPhase,
    save,
    exit: useExit,
    time: addTime,
    strike: applyEnemyStrike,
    recover: recoverHours,
    full: forceFullRecovery,
    returnCamp: returnFromCamp,
    safeCamp: safeRecoveryAfterDefense,
  };
  let journey = null;
  function state(st = S) {
    if (!st) return;
    const h = st.p.horse;
    if (!st.travel36) {
      if (st.travel35?.seconds > 0) st.minutes++;
      st.minutes = Math.ceil(st.minutes);
      h.power = Math.floor(h.power);
      st.travel36 = { mode: 'walk', rideSteps: {} };
      delete st.travel35;
    }
    h.travelWork36 ??= 0;
    h.recoveryLeft36 ??= cfg.recoveryPool;
    st.travel36.rideSteps ??= {};
  }
  function budget() {
    if (!fighting()) return mounted() ? 2 : 1;
    const c = S.combat;
    if (c.allowanceRound36 !== c.round) {
      c.allowanceRound36 = c.round;
      c.moveAllowance36 = mounted() ? 2 : 1;
    }
    return c.moveAllowance36;
  }
  function calm() {
    state();
    if (S) S.travel36.mode = 'walk';
    stopHold();
  }
  // Wolne pole w odległości od min do max kroków od bohatera, najchętniej za jego plecami.
  function poleObok(min, max) {
    const a = hero(),
      [vx, vy] = vector(a),
      wolne = (x, y) =>
        x >= 0 && y >= 0 && x < map().w && y < map().h && !blocked(x, y) && !occupied(x, y) && !(x === a.x && y === a.y);
    const q = [{ x: a.x, y: a.y, n: 0 }],
      seen = new Set([a.x + ',' + a.y]),
      dobre = [];
    for (let i = 0; i < q.length; i++) {
      const p = q[i];
      if (p.n >= min) dobre.push(p);
      if (p.n >= max) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = p.x + dx,
          y = p.y + dy,
          k = x + ',' + y;
        if (seen.has(k) || !wolne(x, y)) continue;
        seen.add(k);
        q.push({ x, y, n: p.n + 1 });
      }
    }
    // za plecami = przeciwnie do kierunku patrzenia
    dobre.sort((p, r) => (p.x - a.x) * vx + (p.y - a.y) * vy - ((r.x - a.x) * vx + (r.y - a.y) * vy) || r.n - p.n);
    return dobre[0] || null;
  }
  function postawObok() {
    const h = S.p.horse,
      p = poleObok(1, 1);
    h.map = S.map;
    if (p) {
      h.x = p.x;
      h.y = p.y;
    }
  }
  // Zero energii w walce: giermek zsiada sam, koń zostaje obok i nie da się go znów dosiąść.
  function wyczerpany() {
    if (!mounted()) return;
    dismountFree();
    postawObok();
    S.p.horse.zostan = false;
    log((S.p.horse.name || 'Koń') + ' nie ma już sił. Zsiadasz, a on zostaje przy Tobie.', 'enemy');
  }
  function flee(reason) {
    const a = hero(),
      h = S.p.horse;
    if (!a.mounted) return;
    dismountFree();
    h.fled = true;
    h.blockFight36 = true;
    const q = [{ x: a.x, y: a.y, n: 0 }],
      seen = new Set([a.x + ',' + a.y]);
    let best = null;
    for (let i = 0; i < q.length; i++) {
      const p = q[i];
      if (p.n > 0) {
        const danger = map().enemies.filter((e) => line(e, p, TYPES[e.type].range, e.id)).length,
          score = danger * 100 - p.n;
        if (!best || score < best.score) best = { ...p, score };
      }
      if (p.n === 4) continue;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const x = p.x + dx,
          y = p.y + dy,
          k = x + ',' + y;
        if (seen.has(k) || blocked(x, y) || occupied(x, y)) continue;
        seen.add(k);
        q.push({ x, y, n: p.n + 1 });
      }
    }
    if (best) {
      h.x = best.x;
      h.y = best.y;
    }
    log(reason + ' Chaber wycofuje się do końca walki.', 'enemy');
  }
  function resetRest() {
    state();
    S.p.horse.travelWork36 = 0;
    S.p.horse.recoveryLeft36 = cfg.recoveryPool;
    if (!fighting()) {
      S.p.horse.fled = false;
      S.p.horse.blockFight36 = false;
    }
  }
  moveBudget = budget;
  save = function () {
    if (S) {
      state();
      if (fighting()) budget();
      for (const s of history) state(s);
      if (pending) state(pending);
    }
    return old.save();
  };
  // Koń stojący bez jeźdźca nie zmienia położenia.
  syncHorse = function () {
    if (mounted()) originalSync32();
    else if (!fighting()) followHorse32();
  };
  // v88: koń idzie za bohaterem, chyba że kazano mu zostać. v89: płynny obraz chodu w chod-konia-v89.js.
  followHorse32 = function () {
    const h = S.p.horse;
    if (!h || h.zostan || fighting() || mounted() || h.map !== S.map || S.map === '_camp') return;
    h.fled = false;
    ChodKonia.sladem(h, ChodKonia.pan()); // v89: w prologu Chaber idzie za giermkiem, który idzie za Dobromirem
  };
  useExit = function (e) {
    const h0 = S.p.horse,
      idzie = !mounted() && !h0.zostan && h0.map === S.map,
      keep = !mounted() && S.map !== '_camp' && !idzie,
      h = keep ? clone(S.p.horse) : null,
      origin = S.map;
    old.exit(e);
    if (idzie && S.map !== origin && S.map !== '_camp' && !mounted()) {
      postawObok();
      S.p.horse.rider = null;
      render();
      save();
    }
    if (keep && S.map !== origin) {
      const now = S.p.horse;
      now.map = h.map;
      now.x = h.x;
      now.y = h.y;
      now.rider = null;
      render();
      save();
    }
  };
  addTime = function (n) {
    if (journey && n === 1) {
      if (!journey.paid) {
        old.time(1);
        journey.paid = true;
      }
    } else old.time(n);
  };
  startCombat = function (...args) {
    calm();
    old.start(...args);
    S.combat.allowanceRound36 = null;
    budget();
    render();
    save();
  };
  enemyPhase = function () {
    state();
    calm();
    if (mounted() && S.p.horse.power <= 0) wyczerpany();
    old.phase();
    if (!fighting()) {
      S.p.horse.blockFight36 = false;
      S.p.horse.fled = false;
    }
    save();
  };
  horseExhaust32 = function () {
    if (mounted() && S.p.horse.power <= 0) wyczerpany();
  };
  damage = function (i) {
    let r = originalDamage32(i);
    if (i === 0 && mounted()) r = r.map((n) => Math.round((n * (100 + Konie.cechy().cios)) / 100));
    return r;
  };
  charge = function () {
    if (!canAct() || tutorialLock()) return;
    log('Szarża jest zablokowana. W przyszłości nauczysz się jej u stajennego w zamku.');
    render();
  };
  applyEnemyStrike = function (e, reaction = false) {
    state();
    const a = hero(),
      riding = a.mounted,
      first = timeline.length;
    old.strike(e, reaction);
    const frame = timeline.slice(first).find((f) => f.kind === 'hit'),
      hit = frame?.targets?.[0];
    if (!riding || !hit || a.hp <= 0) return;
    if (hit.parry) {
      const oldSta = a.sta;
      a.sta = Math.min(total('sta', a), a.sta + cfg.parrySta);
      log('Parowanie: +' + (a.sta - oldSta) + ' STA.', 'heal');
    } else if (!hit.miss && hit.damage > 0 && a.mounted && S.prologue.done) {
      let chance =
        e.type === 2
          ? cfg.knockSpear
          : mountedCounter32(e)
            ? cfg.knockGiant
            : e.type === 3
              ? cfg.knockWolf
              : cfg.knockNormal;
      if (reaction) chance = Math.floor(chance / 2);
      if (rng(1, 100) <= chance) flee(TYPES[e.type].name + ' strąca Cię z siodła!');
    }
    frame.after = snapshot();
  };
  recoverHours = function (hours) {
    const g = old.recover(hours);
    if (hours > 0) resetRest();
    return g;
  };
  forceFullRecovery = function () {
    const g = old.full();
    resetRest();
    return g;
  };
  returnFromCamp = function (...args) {
    state();
    const h = S.p.horse,
      work = h.travelWork36,
      pool = h.recoveryLeft36,
      fled = h.fled,
      blocked = h.blockFight36;
    old.returnCamp(...args);
    S.p.horse.travelWork36 = work;
    S.p.horse.recoveryLeft36 = pool;
    S.p.horse.fled = fled;
    S.p.horse.blockFight36 = blocked;
    save();
  };
  safeRecoveryAfterDefense = function () {
    if (S.campSession?.stage === 'afterDefense') resetRest();
    return old.safeCamp();
  };
  function exitAt(e, x, y) {
    return typeof exitContains33 === 'function' ? exitContains33(e, x, y) : e.x === x && e.y === y;
  }
  function important() {
    const a = hero();
    // v60.4: NPC już nie zatrzymują galopu (od v59 chodzą i da się przez nich przejechać),
    // więc mijanie ich nie zrzuca do stępa ani nie przerywa trzymanej strzałki.
    return (
      map().drops.some((d) => Math.abs(d.x - a.x) + Math.abs(d.y - a.y) <= 1) ||
      map().exits.some((e) => exitAt(e, a.x, a.y))
    );
  }
  function ridingStep() {
    const h = S.p.horse;
    h.travelWork36++;
    if (h.travelWork36 >= Konie.cechy().pola) {
      h.travelWork36 -= Konie.cechy().pola;
      h.power = Math.max(0, h.power - 1);
    }
  }
  function regen() {
    const t = S.travel36,
      id = asMaster() ? 'master' : 'player';
    t.rideSteps[id] = (t.rideSteps[id] || 0) + 1;
    if (t.rideSteps[id] >= cfg.rideRegenEvery) {
      t.rideSteps[id] = 0;
      hero().sta = Math.min(total('sta'), hero().sta + cfg.rideRegen);
    }
  }
  // v88.1 (Arek 25.12): giermek ze staminą 1 idzie pieszo o połowę wolniej: krok trwa 2 minuty,
  // a trzymany kierunek i animacja kroku są dwa razy wolniejsze. W walce i w siodle bez zmian.
  const ZMECZONY_STA = 1;
  let ostatniZmeczony = 0;
  const zmeczony = () => !!S && !mounted() && !fighting() && hero().sta <= ZMECZONY_STA;
  move = function (dx, dy) {
    if (tutorialLock() && !$('dialog').open) {
      tutorialPrompt32();
      return;
    }
    if (!canAct() || Math.abs(dx) + Math.abs(dy) !== 1) return;
    state();
    if (fighting()) {
      calm();
      budget();
      return old.step(dx, dy);
    }
    const wolno = zmeczony();
    if (wolno) {
      const t = performance.now();
      if (t - ostatniZmeczony < 300) return; // trzymany kierunek: co drugi takt
      ostatniZmeczony = t;
      if (!S.p.zmeczony88) log('Opadasz z sił: pieszo idziesz o połowę wolniej. Odpocznij albo wsiądź na konia.', 'enemy');
    }
    S.p.zmeczony88 = wolno;
    const a = hero(),
      h = S.p.horse,
      riding = a.mounted,
      gal = riding && S.travel36.mode === 'gallop',
      origin = S.map,
      before = clone(S);
    let moved = 0;
    const skad = entityVisual(a, 'actor'); // v89: skąd rusza obraz, gdy poprzedni krok jeszcze trwa
    journey = { paid: false };
    try {
      for (let i = 0; i < (gal ? 2 : 1); i++) {
        if (!canAct() || fighting() || S.scene || S.outcome || S.map !== origin) break;
        const x = a.x + dx,
          y = a.y + dy;
        if (heroBlocked(x, y)) break;
        if (riding && h.power <= 0) {
          log('Chaber nie ma sił, żeby nieść Cię dalej. Zsiądź i idź pieszo, nakarm go albo rozbij obóz.');
          calm();
          break;
        }
        const drop = map().drops.some((d) => d.x === x && d.y === y);
        if (riding) {
          ridingStep();
          if (!gal) regen();
        }
        old.step(dx, dy);
        moved++;
        // v89: krok trwa tyle, co odstęp między krokami przy trzymanym kierunku, więc marsz nie staje co pole
        const m = motions.get('actor');
        if (m && !fighting() && S.map === origin && Math.hypot(skad.x - a.x, skad.y - a.y) < 2.5) {
          m.from = { x: skad.x, y: skad.y };
          m.duration = wolno ? 335 : 170;
        }
        if (wolno && !fighting() && S.map === origin) {
          old.time(1); // druga minuta kroku (addTime w trakcie podróży liczy tylko pierwszą)
        }
        if (S.map !== origin || fighting() || busy || $('dialog').open || S.scene || S.outcome) {
          calm();
          break;
        }
        if (gal && (drop || important())) {
          calm();
          break;
        }
        if (riding && h.power === 0) {
          calm();
          log('Chaber opadł z sił. Zsiądź, nakarm go albo rozbij obóz.');
          break;
        }
      }
    } finally {
      journey = null;
    }
    if (!moved) {
      render();
      return;
    }
    if (fighting()) horseExhaust32();
    if (S.map === origin) {
      history.push(before);
      history = history.slice(-5);
    }
    render();
    save();
  };
  const przyTobie = () => {
    const h = S.p.horse,
      a = hero();
    return h.map === S.map && Math.abs(h.x - a.x) + Math.abs(h.y - a.y) <= 1;
  };
  // Gwizd: działa zawsze poza walką, nawet przy zerowej energii, od razu i za darmo. Koń zjawia się 3–4 pola dalej i dobiega.
  function whistle() {
    if (!canAct() || tutorialLock()) return;
    state();
    if (fighting()) {
      log('W walce nie możesz przywołać konia gwizdaniem.');
      render();
      return;
    }
    if (S.scene || S.outcome || mounted() || asMaster()) return;
    const h = S.p.horse;
    const before = clone(S);
    h.fled = false;
    h.blockFight36 = false;
    h.zostan = false;
    h.rider = null;
    if (!przyTobie()) {
      const p = poleObok(3, 4) || poleObok(2, 2) || poleObok(1, 1);
      if (p) {
        h.map = S.map;
        h.x = p.x;
        h.y = p.y;
      }
      followHorse32(); // cała droga do giermka, bieg rysuje chod-konia-v89.js
    }
    history.push(before);
    history = history.slice(-5);
    log('Gwiżdżesz. ' + (h.name || 'Koń') + ' przybiega do Ciebie.');
    render();
    save();
  }
  // Zostań: koń czeka w miejscu, a Ty idziesz bez niego.
  function zostan() {
    if (!canAct() || tutorialLock() || fighting() || mounted() || asMaster()) return;
    S.p.horse.zostan = true;
    log((S.p.horse.name || 'Koń') + ' zostaje tutaj. Zagwiżdż, gdy będzie Ci potrzebny.');
    render();
    save();
  }
  toggleMount = function () {
    if (!canAct() || tutorialLock()) return;
    state();
    if (!fighting() && !mounted()) {
      const h = S.p.horse;
      if (!Items40.horseNear()) log('Chaber jest daleko. Zagwiżdż na niego [H].');
      else if (h.power <= 0) log('Chaber nie ma sił, żeby Cię nieść. Nakarm go albo rozbij obóz.');
      else {
        const before = clone(S);
            h.fled = false;
        h.blockFight36 = false;
        hero().mounted = true;
        syncHorse();
        calm();
        history.push(before);
        history = history.slice(-5);
        log('Dosiadasz Chabra.');
        save();
      }
      render();
      return;
    }
    const a = hero(),
      h = S.p.horse,
      c = S.combat;
    if (fighting()) {
      budget();
      if (c.movesUsed >= budget()) {
        log('Brak ruchu na zmianę dosiadania. Akcja jest nadal dostępna.');
        render();
        return;
      }
      if (
        !mounted() &&
        (h.fled ||
          h.blockFight36 ||
          h.power <= 0 ||
          h.map !== S.map ||
          Math.abs(h.x - a.x) + Math.abs(h.y - a.y) > 1)
      ) {
        log('Chaber nie jest dostępny do dosiadania w tej walce.');
        render();
        return;
      }
      begin();
      const before = snapshot(),
        p = { x: a.x, y: a.y };
      if (mounted()) dismountFree();
      else {
        a.mounted = true;
        syncHorse();
      }
      c.movesUsed++;
      a.counter = false;
      calm();
      record({ kind: 'move', entity: 'actor', from: p, to: p, targets: [] }, before);
      save();
      playTimeline(render);
      return;
    }
    const before = clone(S);
    dismountFree();
    postawObok();
    ChodKonia.cofnij(S.p.horse, hero());
    S.p.horse.zostan = false;
    calm();
    history.push(before);
    history = history.slice(-5);
    log('Zsiadasz. Chaber idzie za Tobą.');
    render();
    save();
  };
  function toggleGallop() {
    if (!canAct() || !mounted() || fighting() || tutorialLock() || S.scene || S.outcome) return;
    state();
    S.travel36.mode = S.travel36.mode === 'gallop' ? 'walk' : 'gallop';
    stopHold();
    render();
    save();
  }
  const g = document.createElement('button');
  g.id = 'gallop36';
  g.className = 'round';
  g.style.fontSize = '8px';
  g.onclick = toggleGallop;
  g.setAttribute('aria-label', 'Galop [G]');
  $('toolRow').append(g);
  const wh = document.createElement('button');
  wh.id = 'whistle36';
  wh.className = 'round';
  wh.style.fontSize = '8px';
  wh.textContent = 'GWIZD';
  wh.onclick = whistle;
  wh.dataset.help =
    'Zagwiżdż [H]\nChaber przybiega do Ciebie, także zmęczony. Poza walką.';
  wh.setAttribute('aria-label', 'Gwizdnij po konia [H]');
  $('toolRow').append(wh);
  for (const b of $('toolRow').querySelectorAll('button')) {
    const href = b.querySelector('use')?.getAttribute('href');
    if (href === '#ic-horse') {
      b.onclick = () => toggleMount();
      b.dataset.help = 'Koń [R]: wsiądź / zsiądź. W walce zmiana dosiadania kosztuje 1 ruch.';
    }
    if (href === '#ic-shield') {
      b.onclick = () => defend();
      b.dataset.help =
        'Obrona [E]\nKończy turę. Po turze odzyskujesz 1,5× regeneracji STA (co najmniej 4), po udanym parowaniu 2× (co najmniej 5). Ciosy wroga tracą 40% i 2% za punkt Siły (najwyżej 70%), szansa na parowanie.';
    }
  }
  const info = document.createElement('div');
  info.id = 'horse36Status';
  info.style.cssText = 'font:10px/1.4 system-ui;color:#d6d7b6';
  $('top').append(info);
  Hooks.wrap('render', function (next) {
    if (S) {
      state();
      if (fighting() || !mounted()) S.travel36.mode = 'walk';
      if (fighting()) budget();
    }
    next();
    if (!S || titleActive) return;
    const h = S.p.horse;
    g.disabled = !mounted() || fighting() || busy || h.power <= 0 || tutorialLock();
    g.textContent = S.travel36.mode === 'gallop' ? 'GALOP ON' : 'GALOP';
    g.setAttribute('aria-pressed', String(S.travel36.mode === 'gallop'));
    g.dataset.help =
      'Galop [G]: do 2 pól za 1 minutę. Dwa razy więcej wysiłku na minutę niż spokojna jazda. Bez odnawiania STA.';
    wh.disabled = mounted() || fighting() || busy || tutorialLock();
    info.textContent =
      'Chaber: ' +
      h.power +
      '/' +
      h.maxPower +
      ' energii' +
      (fighting() ? ' · ruch ' + S.combat.movesUsed + '/' + budget() : '');
    if (mounted()) {
      $('attack1').disabled = true;
      $('a1').textContent = 'NAUKA';
      $('attack1').dataset.help = 'Szarża — przyszła nauka u stajennego w zamku.';
      $('attack0').dataset.help =
        'Cios z siodła: +' + Konie.cechy().cios + '% obrażeń. Koszt ' +
        attackCost(0) +
        ' STA i ' + Konie.koszt() + ' energii konia (zostało ' + h.power + ').';
    }
  });
  HELP.controls[1] =
    'WASD/strzałki: 1 pole. G: galop do 2 pól za minutę. H: zagwiżdż na konia poza walką. R: wsiądź / zsiądź. 1: atak, 2: ciężki pieszo (szarża zablokowana), 3: specjalny pieszo. E: obrona/obóz. Z: cofnij. Konno: 2 ruchy + akcja, pieszo: 1 ruch + akcja. Nie musisz zużywać wszystkich ruchów.';
  HELP.mounted[1] =
    'Spokojna jazda: 1 pole/1 minuta, +1 STA co 2 pola. Galop: 2 pola/1 minuta, bez STA. Chaber traci 1 energii co 20 przejechanych pól. Bez energii nie poniesie Cię dalej: zsiądź i idź pieszo, nakarm go (owoce, warzywa, owies od razu dodają energii) albo rozbij obóz. Po zsiadaniu koń idzie za Tobą; „Zostań” każe mu czekać, a gwizd [H] przywołuje go zawsze.\nWalka: 2 ruchy + akcja. Cios z siodła kosztuje 8 STA i porcję energii konia (bojowy 12, zwykły 10, wytrwały 16), więc wypoczęty koń starcza na 2 ciosy. Co 5 trafionych ciosów koń awansuje: +5 maks. energii. Tura i obrona w siodle nie zużywają energii. Włócznicy najłatwiej strącają; strącony koń ucieka do końca walki. Przy zerze energii zsiadasz sam. Wsiadanie nie resetuje budżetu ruchu.';
  HELP.charge[1] =
    'Szarża wyłączona. Naukę u stajennego w zamku i zadanie z nią związane dodamy później. Galop ma na razie 2 pola; kolejne poziomy szkolenia dopiero później.';
  HELP.time[1] =
    'Pieszo: 1 pole = 1 minuta. Spokojnie konno: 1 pole = 1 minuta. Galop: do 2 pól = 1 minuta. Bez sekund i dziesiętnych części energii. Stanie i czytanie dialogów nie przesuwają zegara.';
  HELP.parry[1] =
    'Obrona: wrogowie zadają Ci o 50% mniej obrażeń i możesz parować. Po turze odzyskujesz 1,5× regeneracji STA (co najmniej 4), a po udanym parowaniu 2× (co najmniej 5).\nSzansa na parowanie to 10% i 3% za punkt Koncentracji (na początku 22%) oraz premie z przedmiotów, razem najwyżej 60%. Udane parowanie zeruje cios i wzmacnia następny zwykły atak o 20% i 2% za punkt Koncentracji. Reakcji wroga nie sparujesz.\nUnik, 1% za punkt Koncentracji, działa też bez obrony (najwyżej 15%; kolczuga go zmniejsza, w płycie go nie ma).';
  document.addEventListener('keydown', (e) => {
    if (
      e.repeat ||
      titleActive ||
      busy ||
      $('dialog').open ||
      e.target.closest('input,select,textarea')
    )
      return;
    const k = e.key.toLowerCase();
    if (k === 'g') {
      e.preventDefault();
      toggleGallop();
    }
    if (k === 'h') {
      e.preventDefault();
      whistle();
    }
  });
  window.Kon88 = {
    zagwizdz: whistle,
    zostan,
    // koń idzie za bohaterem: nie dosiadany, nie czeka, ta sama kraina
    idzie: () => !!S && !mounted() && !S.p.horse.zostan && S.p.horse.map === S.map,
  };
  if (S) render();
})();
