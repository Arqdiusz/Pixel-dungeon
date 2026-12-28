'use strict';

function chance(a, b) {
  return Math.max(65, Math.min(98, 90 + 4 * ((a.level || 1) - (b.level || 1))));
}

function rollHit(a, b, training = false) {
  let threshold = training ? 100 : chance(a, b),
    roll = training ? 1 : rng(1, 100);
  return { hit: roll <= threshold, roll, chance: threshold };
}

function parryItems(a = hero()) {
  return Object.values(a.eq || {})
    .filter((i) => i.stats.parry)
    .map((i) => ({ name: i.name, value: i.stats.parry }));
}

function parryChance(a = hero()) {
  return Math.min(60, (a.parryBase ?? 10) + 3 * koncentracja(a) + sum(parryItems(a)) + Bieglosc95.parowanie(a));
}

// Koncentracja (design/EQ-GIERMEK.md, sekcja 3). Wrogowie jej nie mają: 0.
function koncentracja(a = hero()) {
  return a.base?.kon ? total('kon', a) : 0;
}

// Unik: 1% za punkt Koncentracji, także bez obrony. Kolczuga −2%, w płycie nie ma uniku.
function unikChance(a = hero()) {
  const z = a.eq?.armor,
    kara = !z || z.weight !== 'Ciężka' ? 0 : z.base === 'plate' && !z.uniq ? 100 : 2;
  return Math.max(0, Math.min(15, koncentracja(a) - kara));
}

// Odpowiedź po parowaniu: o ile procent mocniejszy jest następny zwykły atak.
function kontraProc(a = hero()) {
  return 20 + 2 * koncentracja(a);
}

function dismountFree() {
  let a = hero(),
    h = S.p.horse;
  a.mounted = false;
  h.rider = null;
  h.map = S.map;
  h.x = a.x;
  h.y = a.y;
}

function startCombat(ids, reason = 'Przeciwnik cię zauważył.', keepMounted = false) {
  stopHold();
  motions.clear();
  /* v32: wykrycie przeciwnika nie zrzuca z siodła */ S.combat = {
    active: true,
    ids: [...new Set(ids)],
    movesUsed: 0,
    reactions: {},
    lost: 0,
    round: 1,
  };
  hero().counter = false;
  hero().guard = false;
  for (let e of map().enemies) if (ids.includes(e.id)) e.state = 'alert';
  pending = null;
  target = ids[0] || null;
  log('WALKA: ' + reason + (!mounted() ? ' Walczysz pieszo.' : S.prologue.done ? ' Pozostajesz w siodle.' : ''));
  render();
  save();
}

function toggleMount() {
  if (!canAct() || tutorialLock()) return;
  let a = hero(),
    h = S.p.horse;
  if (!a.mounted && (h.power <= 0 || (h.fled && fighting()))) {
    log('Chaber jest wyczerpany lub wycofał się z tej walki. Daj mu odpocząć.');
    render();
    return;
  }
  if (!a.mounted && (h.map !== S.map || Math.abs(h.x - a.x) + Math.abs(h.y - a.y) > 1)) {
    log('Podejdź do Chabra na sąsiednie pole.');
    render();
    return;
  }
  if (fighting()) begin();
  if (a.mounted) dismountFree();
  else {
    a.mounted = true;
    syncHorse();
  }
  log(
    a.mounted
      ? 'Dosiadasz Chabra. W siodle masz 2 kroki i szarżę.'
      : 'Zsiadasz. Pieszo masz 1 krok, ciężki atak i specjalny zamach.',
  );
  a.counter = false;
  if (fighting()) {
    S.combat.movesUsed = moveBudget();
    enemyPhase();
  } else {
    addTime(1);
    render();
    save();
  }
}

function applyEnemyStrike(e, reaction = false) {
  let a = hero(),
    t = TYPES[e.type],
    before = snapshot(),
    cost = reaction ? Math.max(1, Math.ceil(t.cost / 2)) : t.cost;
  e.dir = direction(a.x - e.x, a.y - e.y);
  if (e.sta < cost) {
    if (!reaction) {
      e.guard = true;
      let old = e.sta;
      e.sta = Math.min(e.maxSta, e.sta + 7);
      log(t.name + ' odpoczywa: +' + (e.sta - old) + ' STA; obrona 50%.', 'heal');
      record(
        {
          kind: 'rest',
          from: { x: e.x, y: e.y },
          targets: [{ x: e.x, y: e.y }],
          value: e.sta - old,
        },
        before,
      );
    } else log(t.name + ': brak staminy na reakcję.');
    return;
  }
  let special = !reaction && e.sta >= t.cost * 2 && S.combat.round % 3 === 0;
  if (special) cost = t.cost * 2;
  e.sta -= cost;
  let hit = rollHit(e, a),
    unik = hit.hit && unikChance(a) > 0 && rng(1, 100) <= unikChance(a);
  if (unik) hit.hit = false;
  let range = t.d.map((v) => Math.max(1, Math.floor(v * (e.damageScale || 1)))),
    raw = hit.hit ? rng(...range) : 0;
  if (special) raw = Math.ceil(raw * 1.5);
  if (reaction) raw = Math.ceil(raw * 0.5);
  let parried = hit.hit && a.guard && !reaction && rng(1, 100) <= parryChance(a);
  if (parried) {
    a.counter = true;
    Bieglosc95.punkty(2);
  }
  if (a.mounted && !mountedCounter32(e)) raw = Math.ceil((raw * (100 - Konie.cechy().oslona)) / 100);
  let d = parried ? 0 : a.guard ? Math.ceil((raw * (100 - zastaw(a))) / 100) : raw;
  a.hp = Math.max(0, a.hp - d);
  log(
    t.name +
      ' — ' +
      (reaction ? 'reakcja' : special ? t.special : 'atak') +
      ': ' +
      (parried ? 'PAROWANIE' : unik ? 'UNIK' : hit.hit ? d + ' obrażeń' : 'PUDŁO') +
      '; Koszt: ' +
      cost +
      ' STA' +
      (parried ? '. Następny zwykły atak +' + kontraProc(a) + '%.' : ''),
    parried ? 'parry' : hit.hit ? 'enemy' : 'miss',
  );
  record(
    {
      kind: 'hit',
      from: { x: e.x, y: e.y },
      targets: [
        {
          x: a.x,
          y: a.y,
          damage: d,
          miss: !hit.hit,
          parry: parried,
          unik,
          kill: a.hp <= 0,
          max: total('hp'),
          info: {
            chance: hit.chance,
            roll: hit.roll,
            raw,
            range,
            guard: !!a.guard,
            parryChance: a.guard && !reaction ? parryChance(a) : 0,
            unikChance: unikChance(a),
            special,
            reaction,
            mounted: a.mounted && !mountedCounter32(e),
          },
        },
      ],
      enemy: true,
    },
    before,
  );
}

function prologueFatal() {
  let boss = map().enemies.find((e) => e.id === 'brunonPrologue');
  if (boss) S.story.bossWounds = Math.min(12, Math.max(0, boss.max - boss.hp));
  if (hero().hp > 0) {
    let before = snapshot(),
      a = hero();
    a.hp = 0;
    record(
      {
        kind: 'hit',
        from: { x: boss?.x ?? a.x + 1, y: boss?.y ?? a.y },
        targets: [{ x: a.x, y: a.y, damage: 0, scripted: true }],
        enemy: true,
      },
      before,
    );
  }
  log('Brunon uderza podstępnie. Walka dobiega końca, a giermek uchodzi z życiem.', 'enemy');
  S.combat.active = false;
  S.scene = { kind: 'farewell', step: 0 };
  S.maps.road3.enemies = [];
  S.p.horse.rider = null;
  S.p.horse.map = 'road3';
  S.p.horse.x = hero().x;
  S.p.horse.y = hero().y;
  history = [];
  pending = null;
}

function enemyPhase() {
  let a = hero();
  for (let e of map().enemies) {
    if (a.hp <= 0) break;
    if (!S.combat.ids.includes(e.id) && visible(e, a)) S.combat.ids.push(e.id);
    if (!S.combat.ids.includes(e.id)) continue;
    e.guard = false;
    if (e.stagger > 0) {
      e.stagger--;
      log(TYPES[e.type].name + ' odzyskuje równowagę po szarży i pomija odpowiedź.');
      continue;
    }
    if (line(e, a, TYPES[e.type].range, e.id)) applyEnemyStrike(e);
    else {
      let gs = [];
      for (let [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ])
        for (let r = 1; r <= TYPES[e.type].range; r++) {
          let g = { x: a.x + dx * r, y: a.y + dy * r };
          if (blocked(g.x, g.y) || occupied(g.x, g.y, e.id)) continue;
          let p = path(e, g);
          if (p?.first) gs.push(p);
        }
      gs.sort((u, v) => u.n - v.n);
      if (gs.length) {
        stepEntity(e, gs[0].first, true);
        log(TYPES[e.type].name + ' zbliża się.');
      }
    }
  }
  for (let e of map().enemies) e.sta = Math.min(e.maxSta, e.sta + 3);
  a.guard = false;
  S.combat.round++;
  S.combat.movesUsed = 0;
  S.combat.reactions = {};
  S.turn++;
  for (let e of a.effects || []) e.turns--;
  a.effects = (a.effects || []).filter((e) => e.turns > 0);
  clamp();
  commit();
  if (
    S.map === 'road3' &&
    !S.prologue.done &&
    S.story.banditsStarted &&
    (a.hp <= 0 || S.combat.round >= 4)
  ) {
    prologueFatal();
  } else {
    if (a.hp <= 0) log(a.name + ' poległ. Cofnij turę.', 'enemy');
    let es = map().enemies.filter((e) => S.combat.ids.includes(e.id)),
      lost =
        es.length &&
        es.every((e) => !visible(e, a) && Math.abs(e.x - a.x) + Math.abs(e.y - a.y) > 7);
    S.combat.lost = lost ? S.combat.lost + 1 : 0;
    if (!es.length || S.combat.lost >= 2) {
      S.combat.active = false;
      a.counter = false;
      for (let e of es) e.state = 'idle';
      log('Walka zakończona. Wracasz do eksploracji.');
      if (S.map === 'road1' && S.prologue.wolves && !S.prologue.wolvesWon) {
        S.prologue.wolvesWon = true;
        S.scene = { kind: 'wolfVictory', step: 0 };
      }
      if (S.map === '_camp' && !es.length) {
        S.campSession.stage = S.campSession.secondaryUsed ? 'secondVictory' : 'afterDefense';
        S.scene = { kind: 'campVictory', step: 0 };
      }
    }
  }
  save();
  playTimeline(() => {
    render();
    resumeScene();
  });
}

function playTimeline(done) {
  if (!timeline.length) {
    done();
    return;
  }
  busy = true;
  stopHold();
  hideTip();
  let q = timeline.splice(0),
    i = 0,
    reduced =
      typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches,
    hasCombat = q.some((f) => f.kind === 'hit');
  function finish() {
    replay = null;
    fx = null;
    if (hasCombat && (S.scene || S.outcome)) {
      render();
      $('busyLabel').textContent = 'Za chwilę rozmowa…';
      setTimeout(() => {
        busy = false;
        render();
        done();
      }, 2000);
    } else {
      busy = false;
      render();
      done();
    }
  }
  function next() {
    if (i >= q.length) {
      finish();
      return;
    }
    let f = q[i++],
      dur =
        f.kind === 'hit'
          ? reduced
            ? 1300
            : 1900
          : f.kind === 'move'
            ? reduced
              ? 220
              : 360
            : 1100,
      start = performance.now(),
      sw = false;
    replay = f.kind === 'move' ? f.after : f.before;
    fx = { frame: f, progress: 0 };
    render();
    function tick(now) {
      let p = Math.min(1, (now - start) / dur);
      fx.progress = p;
      if (p > 0.34 && !sw && f.kind !== 'move') {
        sw = true;
        replay = f.after;
        render();
      }
      draw();
      if (p < 1) requestAnimationFrame(tick);
      else {
        fx = null;
        next();
      }
    }
    requestAnimationFrame(tick);
  }
  next();
}

// Właściwa obrona: survival-v37.js (nadpisuje tę deklarację).
function defend() {}

function attackCost(i) {
  if (i === 0 && hero().mounted) return Konie.STA_SIODLO; // v88: cios z siodła
  if (asMaster()) return [6, 30, 22][i];
  // v95: biegłość broni (Mocny cios taniej, riposta po parowaniu za darmo)
  if (i === 0 && Bieglosc95.riposta()) return 0;
  return [5, 20, 12][i] - (i === 1 ? Bieglosc95.taniej() : 0);
}

function powerCost(i) {
  return i === 2 && !asMaster() ? 8 : 0;
}

// v92: zastaw w obronie, gdy nie sparujesz: 40% + 2% za punkt Siły, najwyżej 70% (design/EQ-GIERMEK.md, sekcja 3).
// Dobromir w prologu zostaje przy dawnych 50%.
function zastaw(a = hero()) {
  if (a !== S.p) return 50;
  return Math.min(70, 40 + 2 * total('str', a));
}

// v92: cios giermka = obrażenia broni + połowa Siły (Items40.ciosBroni). Mocny cios podwójny, Zamach z górną granicą +1.
// Dobromir liczy po staremu: Siła plus dolna granica obrażeń broni (dawniej broń dodawała tyle Siły).
function damage(i) {
  let r;
  if (asMaster()) {
    const w = hero().eq && hero().eq.weapon,
      s = total('str') + (w && w.dmg ? w.dmg[0] : 0);
    r = [
      [s, s + 6],
      [s * 2, s * 2 + 12],
      [28, 40],
    ][i];
  } else {
    const [a, b] = window.Items40 ? Items40.ciosBroni(hero()) : [total('str'), total('str') + 2];
    r = [
      [a, b],
      [a * 2, b * 2],
      [a, b + 1],
    ][i];
  }
  return i === 0 && hero().counter ? r.map((v) => Math.round(v * (1 + kontraProc() / 100))) : r;
}

function weakArea(a) {
  let [dx, dy] = vector(a),
    out = [];
  for (let r = 1; r <= 2; r++) {
    let p = { x: a.x + dx * r, y: a.y + dy * r };
    if (blocked(p.x, p.y)) break;
    out.push(p);
  }
  return out;
}

function defeat(e) {
  if (e.prologueBoss) {
    e.hp = 1;
    return;
  }
  map().enemies = map().enemies.filter((x) => x !== e);
  if (S.map !== '_camp' && e.type !== 3) {
    map().drops.push({ x: e.x, y: e.y, item: { kind: 'gold', name: 'Monety', qty: rng(2, 5) } });
    if (rng(0, 2)) map().drops.push({ x: e.x, y: e.y, item: gear(Object.keys(SLOTS)[rng(0, 6)]) });
  }
  if (e.id === 'brunonCamp' && !S.quest.chaliceDropped) {
    S.quest.chaliceDropped = true;
    S.story.bossDefeated = true;
    map().drops.push({ x: e.x, y: e.y, item: chalice() });
    log('BRUNON POKONANY. Srebrny kielich wypada z jego torby. Podnieś go.', 'hit');
  }
}

function attack(i) {
  if (!canAct() || (tutorialLock() && i !== 2)) return;
  if (mounted() && i === 1) {
    charge();
    return;
  }
  if (mounted() && i === 2) {
    log('Zamach specjalny wykonasz pieszo. Zsiądź ikoną konia.');
    render();
    return;
  }
  if (i === 2 && !asMaster() && !S.p.specialUnlocked) {
    log('Trzecia umiejętność zablokowana. Pokaż księgę księdzu.');
    render();
    return;
  }
  autoTarget();
  let a = hero(),
    selected = map().enemies.find((e) => e.id === target),
    area = i === 2,
    wide = area && asMaster();
  if (selected && !wide) a.dir = direction(selected.x - a.x, selected.y - a.y);
  let fields = area && !asMaster() ? weakArea(a) : [],
    targets = wide
      ? map().enemies.filter((e) => Math.max(Math.abs(e.x - a.x), Math.abs(e.y - a.y)) <= 1)
      : area
        ? map().enemies.filter((e) => fields.some((p) => p.x === e.x && p.y === e.y))
        : [selected].filter(Boolean);
  if (!targets.length || (!area && !line(a, targets[0], 1))) {
    log('Brak celu w zasięgu.');
    render();
    return;
  }
  let cost = attackCost(i),
    pc = powerCost(i);
  if (a.mounted && i === 0 && S.p.horse.power < Konie.koszt()) {
    log((S.p.horse.name || 'Koń') + ' potrzebuje ' + Konie.koszt() + ' energii na cios z siodła. Broń się, jedź dalej albo zsiądź.');
    render();
    return;
  }
  if (a.sta < cost || a.power < pc) {
    log('Za mało zasobów. Koszt: ' + cost + ' STA' + (pc ? ' i 8 mocy' : '') + '.');
    render();
    return;
  }
  if (!fighting())
    startCombat(
      targets.map((e) => e.id),
      'Rozpocząłeś atak.',
      a.mounted,
    );
  begin();
  let before = snapshot(),
    results = [],
    training = tutorialLock(),
    range = damage(i),
    boost = i === 0 && a.counter;
  if (a.mounted && i === 0) {
    S.p.horse.power = Math.max(0, S.p.horse.power - Konie.koszt());
    log('Cios z siodła: koszt ' + Konie.koszt() + ' energii konia.');
  }
  a.sta -= cost;
  a.power -= pc;
  for (let e of targets) {
    let hit = rollHit(a, e, training),
      raw = hit.hit ? rng(...range) : 0,
      d = Math.ceil(raw * (1 - (e.armor || 0)) * (e.guard ? 0.5 : 1));
    e.hp -= d;
    e.state = 'alert';
    if (!S.combat.ids.includes(e.id)) S.combat.ids.push(e.id);
    // v77: szczegóły rzutu dla napisów walki (walka-v77.js); na zasady nie wpływają.
    results.push({
      x: e.x,
      y: e.y,
      damage: d,
      miss: !hit.hit,
      kill: e.hp <= 0,
      max: e.max,
      info: { chance: hit.chance, roll: hit.roll, raw, range, armor: e.armor || 0, guard: !!e.guard, boost: boost ? kontraProc(a) : 0 },
    });
    log(
      (boost ? 'Odpowiedź +' + kontraProc(a) + '%' : area ? 'Zamach' : 'Atak') +
        ' → ' +
        TYPES[e.type].name +
        ': ' +
        (hit.hit ? d + ' obrażeń' : 'PUDŁO') +
        '; Koszt: ' +
        cost +
        ' STA',
      hit.hit ? 'hit' : 'miss',
    );
    if (e.hp <= 0) defeat(e);
  }
  a.counter = false;
  if (results.some((r) => !r.miss)) Bieglosc95.punkty(1);
  if (a.mounted && i === 0 && results.some((r) => !r.miss)) Konie.trafienie();
  if (training) {
    S.tutorial.forceSpecial = false;
    S.tutorial.done = true;
  }
  record({ kind: 'hit', from: { x: a.x, y: a.y }, targets: results, enemy: false, area }, before);
  if (!map().enemies.some((e) => e.id === target)) target = null;
  horseExhaust32();
  enemyPhase();
}

function retreatPathOK(from, to, ignored) {
  if (blocked(to.x, to.y) || occupied(to.x, to.y, ignored)) return false;
  let dx = to.x - from.x,
    dy = to.y - from.y;
  if (Math.abs(dx) + Math.abs(dy) !== 2) return false;
  let mids =
    dx && dy
      ? [
          { x: from.x + dx, y: from.y },
          { x: from.x, y: from.y + dy },
        ]
      : [{ x: from.x + Math.sign(dx), y: from.y + Math.sign(dy) }];
  return mids.some((p) => !blocked(p.x, p.y) && !occupied(p.x, p.y, ignored));
}

function chargeLanding(e) {
  let a = hero(),
    dx = Math.sign(e.x - a.x),
    dy = Math.sign(e.y - a.y),
    offsets = [
      [dx * 2, dy * 2],
      [-dy * 2, dx * 2],
      [dy * 2, -dx * 2],
      [dx - dy, dy + dx],
      [dx + dy, dy - dx],
      [-dx * 2, -dy * 2],
    ];
  for (let [ox, oy] of offsets) {
    let p = { x: e.x + ox, y: e.y + oy };
    if (!retreatPathOK(e, p, e.id)) continue;
    let unsafe = map().enemies.some((other) => line(other, p, TYPES[other.type].range, other.id));
    if (!unsafe) return p;
  }
  return null;
}

function charge() {
  if (!canAct() || tutorialLock()) return;
  let a = hero(),
    h = S.p.horse,
    e = map().enemies.find((e) => e.id === target);
  if (!a.mounted) {
    log('Szarża wymaga konia.');
    render();
    return;
  }
  if (!e || Math.abs(e.x - a.x) + Math.abs(e.y - a.y) !== 2 || !line(a, e, 2)) {
    log('Szarża wymaga celu dokładnie 2 pola po prostej i wolnej drogi.');
    render();
    return;
  }
  if (fighting() && S.combat.movesUsed !== 0) {
    log('Szarża wymaga niewykorzystanego ruchu w tej turze.');
    render();
    return;
  }
  let landing = chargeLanding(e);
  if (!landing) {
    log('Brak bezpiecznego odjazdu o 2 pola. Szarża nie została wykonana.');
    render();
    return;
  }
  if (h.power < 15 || a.sta < 6) {
    log('Koszt szarży: 15 energii Chabra i 6 STA. Za mało zasobów.');
    render();
    return;
  }
  let surprise = !fighting() && e.state === 'idle' && (!visible(e, a) || behind(e, a)),
    instant = surprise && !e.boss && !mountedCounter32(e);
  if (!fighting()) startCombat([e.id], 'Szarża z inicjatywą.', true);
  begin();
  let before = snapshot(),
    from = { x: a.x, y: a.y },
    impact = { x: e.x, y: e.y };
  a.counter = false;
  h.power -= 15;
  a.sta -= 6;
  a.dir = direction(e.x - a.x, e.y - a.y);
  let hit = instant ? { hit: true } : rollHit(a, e),
    raw = hit.hit ? rng(...chargeRange32(e)) : 0,
    d = instant ? e.hp : Math.ceil(raw * (1 - (e.armor || 0)) * (e.guard ? 0.5 : 1));
  e.hp -= d;
  if (hit.hit) e.stagger = 1;
  a.x = e.x;
  a.y = e.y;
  syncHorse();
  e.state = 'alert';
  if (!S.combat.ids.includes(e.id)) S.combat.ids.push(e.id);
  log(
    'SZARŻA → ' +
      TYPES[e.type].name +
      ': ' +
      (instant ? 'ZASKOCZENIE — eliminacja' : hit.hit ? d + ' obrażeń' : 'PUDŁO') +
      '; Koszt: 15 energii konia i 6 STA.',
    hit.hit ? 'hit' : 'miss',
  );
  if (surprise && e.boss) log('Boss nie może zostać wyeliminowany jednym atakiem z zaskoczenia.');
  if (e.hp <= 0) defeat(e);
  if (hit.hit) {
    h.training++;
    if (h.training >= 3) {
      h.training -= 3;
      h.level++;
      h.maxPower += 5;
      h.power = Math.min(h.maxPower, h.power + 5);
      log('Chaber zdobywa wprawę: poziom ' + h.level + ', +5 maks. energii.', 'heal');
    }
  }
  record(
    {
      kind: 'hit',
      from,
      targets: [{ x: impact.x, y: impact.y, damage: d, miss: !hit.hit, instant }],
      charge: true,
    },
    before,
  );
  let prior = snapshot();
  a.x = landing.x;
  a.y = landing.y;
  syncHorse();
  S.combat.movesUsed = 2;
  record({ kind: 'move', entity: 'actor', from: impact, to: landing, targets: [] }, prior);
  log('Odjazd po szarży: 2 pola do bezpiecznej pozycji.');
  if (!map().enemies.some((x) => x.id === target)) target = null;
  horseExhaust32();
  enemyPhase();
}

function mountedCounter32(e) {
  return (
    !!e &&
    (e.type === 2 ||
      e.giant === true ||
      e.size >= 2 ||
      e.tags?.includes('giant') ||
      /gigant|olbrzym/i.test(TYPES[e.type]?.name || ''))
  );
}

function chargeRange32(e) {
  let h = S.p.horse,
    r = Konie.szarza(h);
  return mountedCounter32(e) ? r.map((n) => Math.floor(n * 0.5)) : r;
}

function horseExhaust32() {
  let a = hero(),
    h = S.p.horse;
  if (!a.mounted || h.power > 0) return;
  dismountFree();
  h.fled = true;
  let choices = [];
  for (let dy = -4; dy <= 4; dy++)
    for (let dx = -4; dx <= 4; dx++) {
      let p = { x: a.x + dx, y: a.y + dy };
      if (
        Math.abs(dx) + Math.abs(dy) > 4 ||
        blocked(p.x, p.y) ||
        occupied(p.x, p.y) ||
        (p.x === a.x && p.y === a.y) ||
        !terrainSight(a, p)
      )
        continue;
      let danger = map().enemies.filter((e) => line(e, p, TYPES[e.type].range, e.id)).length;
      choices.push({ ...p, score: danger * 100 - Math.abs(dx) - Math.abs(dy) });
    }
  choices.sort((a, b) => a.score - b.score);
  if (choices[0]) {
    h.x = choices[0].x;
    h.y = choices[0].y;
  }
  log(
    'Chaber wyczerpał energię i wycofał się! Walczysz pieszo. Koń nie ginie; po walce odpocznij, aby znów go dosiąść.',
    'enemy',
  );
}

function tutorialPrompt32() {
  if (!tutorialLock() || busy || $('dialog').open) return;
  let d = open('Lekcja Dobromira — szeroki zamach', 'tutorial32');
  locked = true;
  para(
    d,
    'Wilki otoczyły Dobromira. Użyj trzeciego ataku — przycisk po prawej lub klawisz 3. Ten cios trafi kilku przeciwników.',
  );
  para(
    d,
    'Zamknij tę instrukcję, aby zobaczyć przeciwników. Pozostałe akcje przypomną lekcję.',
    'fine',
  );
  progress('Rozumiem — pokaż wilki', () => {
    locked = false;
    closeDialog();
    render();
  });
}
