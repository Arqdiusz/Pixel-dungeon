'use strict';

function freshState() {
  S = {
    version: 29,
    seed: Date.now() >>> 0,
    map: 'road1',
    maps: {},
    minutes: 480,
    steps: 0,
    turn: 1,
    combat: { active: false, ids: [], movesUsed: 0, reactions: {}, lost: 0, round: 1 },
    campSession: null,
    scene: null,
    outcome: null,
    tutorial: { forceSpecial: false, done: false },
    story: { bossSeen: false, bossWounds: 0, banditsStarted: false },
    quest: { stage: 'notStarted', chaliceDropped: false, discovered: false },
    world: { visited: {}, known: {}, interest: {} },
    flags: { thief: false, milestones: {} },
    prologue: {
      done: false,
      knighted: false,
      choices: [],
      intro: false,
      introAt: 0,
      traveller: false,
      wolves: false,
      wolvesWon: false,
    },
    master: {
      name: 'Pan Dobromir',
      level: 6,
      x: 3,
      y: 18,
      dir: 'right',
      mounted: true,
      hp: 110,
      sta: 90,
      power: 0,
      guard: false,
      counter: false,
      parryBase: 35,
      parryTraining: 0,
      base: { hp: 110, sta: 90, power: 0, str: 18, regen: 8 },
      eq: {
        weapon: { kind: 'gear', slot: 'weapon', name: 'Miecz Dobromira', rarity: 2, stats: {} },
        helm: { kind: 'gear', slot: 'helm', name: 'Hełm weterana', rarity: 1, stats: {} },
        armor: { kind: 'gear', slot: 'armor', name: 'Stara zbroja', rarity: 1, stats: {} },
      },
      effects: [],
      alive: true,
    },
    p: {
      name: 'Giermek',
      level: 1,
      points: 0,
      parryBase: 10,
      parryTraining: 0,
      counter: false,
      x: 2,
      y: 18,
      dir: 'right',
      mounted: false,
      hp: 32,
      sta: 28,
      power: 0,
      gold: 0,
      specialUnlocked: false,
      guard: false,
      effects: [],
      horse: {
        name: 'Chaber',
        map: 'road1',
        x: 3,
        y: 18,
        rider: 'master',
        level: 1,
        training: 0,
        power: 30,
        maxPower: 30,
      },
      camp: { level: 1 },
      base: { hp: 32, sta: 28, power: 0, str: 4, kon: 4, regen: 1 },
      eq: {
        weapon: {
          kind: 'gear',
          slot: 'weapon',
          name: 'Miecz treningowy',
          rarity: 0,
          stats: { str: 1 },
        },
        armor: { kind: 'gear', slot: 'armor', name: 'Łatany kaftan', rarity: 0, stats: {} },
        pants: { kind: 'gear', slot: 'pants', name: 'Znoszone spodnie', rarity: 0, stats: {} },
      },
      bag: [potion('hp', 2), potion('sta', 2)],
    },
    messages: [],
  };
  history = [];
  pending = null;
  target = null;
  timeline = [];
  replay = null;
  fx = null;
  S.maps = makeMaps();
  initPatrols();
  S.prologue.introAt = rng(3, 5);
}

function open(title, v = null) {
  if (busy) return null;
  stopHold();
  hideTip();
  document.body.append($('tip'));
  view = v;
  choiceHandlers = [];
  $('dialogTitle').textContent = title;
  $('dialogBody').replaceChildren();
  $('dialogBody').scrollTop = 0;
  $('closeDialog').hidden = false;
  $('progressButton').hidden = true;
  $('progressButton').onclick = null;
  if (!$('dialog').open) $('dialog').showModal();
  scheduleScroll();
  return $('dialogBody');
}

function para(d, t, cls = '') {
  let p = document.createElement('p');
  p.textContent = t;
  p.className = cls;
  d.append(p);
}

function btn(d, t, fn) {
  let b = document.createElement('button');
  b.textContent = t;
  b.onclick = fn;
  d.append(b);
  scheduleScroll();
  return b;
}

function choices(d, opts) {
  let ol = document.createElement('ol');
  ol.className = 'choices';
  choiceHandlers = [];
  for (let [j, o] of opts.entries()) {
    let li = document.createElement('li'),
      b = document.createElement('button'),
      n = document.createElement('span'),
      t = document.createElement('span'),
      m = document.createElement('span');
    n.className = 'choiceNo';
    n.textContent = j + 1;
    t.className = 'choiceText';
    m.textContent = o.text;
    t.append(m);
    if (o.meta) {
      let s = document.createElement('small');
      s.className = 'choiceMeta';
      s.textContent = o.meta;
      t.append(s);
    }
    b.append(n, t);
    b.disabled = !!o.disabled;
    b.onclick = o.fn;
    choiceHandlers.push(b);
    li.append(b);
    ol.append(li);
  }
  d.append(ol);
  scheduleScroll();
}

function progress(t, fn) {
  $('closeDialog').hidden = true;
  $('progressButton').hidden = false;
  $('progressButton').textContent = t + ' →';
  $('progressButton').onclick = fn;
  scheduleScroll();
}

function closeDialog() {
  if (locked) return;
  if (view === 'outcome' && S) {
    S.outcome = null;
    save();
  }
  hideTip();
  document.body.append($('tip'));
  $('dialog').close();
  view = null;
  choiceHandlers = [];
  lastWorld = performance.now();
}

function scrollCue() {
  let b = $('dialogBody');
  $('scrollCue').classList.toggle('hidden', b.scrollHeight <= b.clientHeight + 3);
  $('scrollCue').textContent =
    b.scrollTop + b.clientHeight < b.scrollHeight - 8
      ? '↓ Przewiń, aby zobaczyć więcej ↓'
      : '↑ Przewiń w górę, aby wrócić ↑';
}

function scheduleScroll() {
  requestAnimationFrame(scrollCue);
}

function worldMapPanel(d) {
  if (asMaster()) para(d, 'Prolog rozgrywa się poza siatką głównej krainy.', 'fine');
  let layout = document.createElement('div');
  layout.className = 'mapLayout';
  let left = document.createElement('div'),
    right = document.createElement('aside');
  right.className = 'questList';
  layout.append(left, right);
  d.append(layout);
  let grid = document.createElement('div');
  grid.className = 'worldGrid';
  left.append(grid);
  let anyKnown = Object.keys(REGIONS).some((id) => S.world.known[id] || S.world.visited[id]);
  for (let [id, r] of Object.entries(REGIONS)) {
    let known = S.world.known[id] || S.world.visited[id],
      near = Object.keys(REGIONS).some(
        (k) =>
          (S.world.known[k] || S.world.visited[k]) &&
          Math.abs(REGIONS[k].x - r.x) + Math.abs(REGIONS[k].y - r.y) === 1,
      );
    if (!known && !near && (anyKnown || id !== 'village')) continue;
    let b = document.createElement('button');
    b.className =
      'region' +
      (S.map === id ? ' current' : '') +
      (!known ? ' unknown' : '') +
      (known && r.locked ? ' locked' : '');
    b.style.gridColumn = r.x + 1;
    b.style.gridRow = r.y + 1;
    b.textContent = known ? r.name : 'Nieodkryte';
    let m = document.createElement('span');
    m.className = 'marker';
    m.textContent = known ? questMarker(id) : '?';
    b.append(m);
    b.dataset.help = regionTooltip(id);
    b.onclick = () => {
      detail.replaceChildren();
      para(detail, regionTooltip(id), 'fine');
    };
    grid.append(b);
  }
  let detail = document.createElement('div');
  left.append(detail);
  para(
    detail,
    'Mapa nie służy do teleportacji. Regiony poznajesz podróżując lub rozmawiając.',
    'fine',
  );
  renderQuestList(right);
}

function localPOIs() {
  let out = map().exits.map((e) => {
    const ps = exitCells33(e),
      xs = ps.map((p) => p.x),
      ys = ps.map((p) => p.y);
    return {
      x: Math.min(...xs),
      y: Math.min(...ys),
      w: Math.max(...xs) - Math.min(...xs) + 1,
      h: Math.max(...ys) - Math.min(...ys) + 1,
      name: e.label,
      text: 'Przejście o szerokości trzech pól. Wejdź w żółty obszar.',
    };
  });
  for (let o of map().obstacles)
    if (o.type === 'church')
      out.push({
        x: o.x,
        y: o.y,
        w: o.w,
        h: o.h,
        name: 'Kościół w Brzezinach',
        text:
          'Przy wejściu stoi ksiądz Mateusz.' +
          (S.quest.discovered
            ? '\nKielich i księga: ' + questText()
            : '\n? Nieodkryty punkt zainteresowania.'),
      });
  for (let n of map().npcs)
    out.push({
      x: n.x,
      y: n.y,
      w: 1,
      h: 1,
      name: n.name,
      text: 'Podejdź na sąsiednie pole i porozmawiaj.',
    });
  return out;
}

// Właściwa mapa lokalna: eq-v40.js (nadpisuje tę deklarację).
function localMapPanel() {}

function helpPanel(d) {
  let layout = document.createElement('div');
  layout.className = 'helpLayout';
  let side = document.createElement('details');
  side.open = true;
  let summary = document.createElement('summary');
  summary.textContent = 'Mechaniki ▾';
  let nav = document.createElement('nav');
  nav.className = 'helpNav';
  side.append(summary, nav);
  let content = document.createElement('article');
  content.className = 'helpContent';
  layout.append(side, content);
  d.append(layout);
  function show(id) {
    helpTab = id;
    content.replaceChildren();
    let h = document.createElement('h3');
    h.textContent = HELP[id][0];
    content.append(h);
    para(content, HELP[id][1]);
    for (let b of nav.children) b.classList.toggle('selected', b.dataset.tab === id);
    scheduleScroll();
  }
  for (let [id, v] of Object.entries(HELP)) {
    let b = btn(nav, v[0], () => show(id));
    b.dataset.tab = id;
  }
  show(HELP[helpTab] ? helpTab : 'controls');
}

function mapPanel(d) {
  let tabs = document.createElement('div');
  tabs.className = 'tabs';
  d.append(tabs);
  let content = document.createElement('div');
  d.append(content);
  function show(id) {
    mapTab = id;
    content.replaceChildren();
    for (let b of tabs.children) b.classList.toggle('active', b.dataset.tab === id);
    if (id === 'local') localMapPanel(content);
    else worldMapPanel(content);
    scheduleScroll();
  }
  for (let [id, t] of [
    ['local', 'Mapa lokalna'],
    ['world', 'Świat i zadania'],
  ]) {
    let b = btn(tabs, t, () => show(id));
    b.dataset.tab = id;
  }
  show(mapTab);
}

function menuChoice(d, k, t, fn) {
  let b = btn(d, '', fn);
  b.innerHTML = icon(k);
  b.append(document.createTextNode(t));
  return b;
}

function panel(type) {
  if (busy) return;
  let d = open(
    {
      character: 'Karta postaci',
      bag: 'Sakwa',
      gear: 'Strój i oręż',
      horse: 'Chaber — jazda i szarża',
      logs: 'Kronika',
      menu: 'Opcje',
      help: 'Pomoc',
      map: 'Mapy i zadania',
      quest: 'Odkryte zadania',
    }[type],
    type,
  );
  if (type === 'map') mapPanel(d);
  if (type === 'help') helpPanel(d);
  if (type === 'quest') {
    if (!S.quest.discovered) para(d, 'Nie odkryłeś jeszcze żadnego zadania.');
    else {
      para(d, 'Kielich i księga');
      para(d, questText());
      para(
        d,
        'Brunon: ' +
          (S.story.bossDefeated ? 'pokonany' : 'w obozie') +
          '\nKielich: ' +
          (hasQuestItem('chalice')
            ? 'w sakwie'
            : S.quest.stage === 'completed'
              ? 'zwrócony'
              : 'nieodzyskany'),
        'numeric',
      );
    }
    btn(d, 'Mapa świata', () => {
      mapTab = 'world';
      panel('map');
    });
  }
  if (type === 'logs') {
    para(d, 'Ostatnie 300 wpisów. Kolor wyróżnia tylko liczby i ważne zdarzenia.', 'fine');
    for (let e of [...S.messages].reverse()) {
      let b = document.createElement('article');
      b.className = 'logEntry';
      let m = document.createElement('small');
      m.textContent = 'Tura ' + e.turn + ' · ' + e.place;
      b.append(m);
      let p = document.createElement('p');
      richLog(p, e);
      b.append(p);
      d.append(b);
    }
  }
  if (type === 'menu') {
    let g = document.createElement('div');
    g.className = 'menuGrid';
    d.append(g);
    menuChoice(g, 'bag', 'Zapisz', () => {
      para(d, save() ? 'Zapisano.' : 'Zapis zablokowany.');
      scheduleScroll();
    });
    menuChoice(g, 'log', 'Wczytaj', () => loadSave(false));
    menuChoice(g, 'full', 'Pełny ekran', toggleFullscreen);
    menuChoice(g, 'help', 'Pomoc', () => panel('help'));
    menuChoice(g, 'menu', 'Ekran startowy', () => {
      save();
      closeDialog();
      showTitle(false);
    });
    menuChoice(g, 'person', 'Nowa gra', requestNewGame);
  }
  scheduleScroll();
}

function richLog(d, e) {
  let text = e.text || '',
    rx =
      /(PAROWANIE|PUDŁO|AWANS|SZARŻA|ZASKOCZENIE|BRUNON POKONANY|NAPAD NA OBÓZ|DRUGI NAPAD|WALKA|ZADANIE|[+−-]?\d+(?:[.,]\d+)?(?:%|\s*(?:HP|STA|pp|godz\.?|minut|mocy|obrażeń|monet))?)/g,
    last = 0,
    m;
  while ((m = rx.exec(text))) {
    if (m.index > last) d.append(document.createTextNode(text.slice(last, m.index)));
    let s = document.createElement('span');
    s.className =
      'num ' +
      (/PAROWANIE/.test(m[0])
        ? 'parry'
        : /PUDŁO/.test(m[0])
          ? 'miss'
          : /AWANS|ZADANIE/.test(m[0])
            ? 'heal'
            : /NAPAD|WALKA/.test(m[0])
              ? 'enemy'
              : e.kind === 'enemy'
                ? 'enemy'
                : e.kind === 'heal'
                  ? 'heal'
                  : e.kind === 'miss'
                    ? 'miss'
                    : e.kind === 'hit'
                      ? 'hit'
                      : 'info');
    s.textContent = m[0];
    d.append(s);
    last = rx.lastIndex;
  }
  if (last < text.length) d.append(document.createTextNode(text.slice(last)));
}

function hideTip() {
  clearTimeout(tipTimer);
  $('tip').style.display = 'none';
}

function tooltip(text, x, y) {
  let t = $('tip'),
    host = $('dialog').open ? $('dialog') : document.body;
  if (t.parentElement !== host) host.append(t);
  t.replaceChildren();
  for (let [j, line] of text.split('\n').entries()) {
    let s = document.createElement('div');
    s.textContent = line;
    if (j === 0) s.className = 'tiptitle';
    t.append(s);
  }
  t.style.display = 'block';
  t.style.left = Math.max(6, Math.min(x + 10, innerWidth - t.offsetWidth - 8)) + 'px';
  t.style.top =
    Math.max(6, Math.min(y - 12 - t.offsetHeight, innerHeight - t.offsetHeight - 8)) + 'px';
}

function action(d, k, label, fn, cls = 'round', extra = '') {
  let b = document.createElement('button');
  b.className = cls;
  b.innerHTML = icon(k) + extra;
  b.dataset.help = label;
  b.setAttribute('aria-label', label.split('\n')[0]);
  b.onclick = fn;
  d.append(b);
  return b;
}

async function toggleFullscreen() {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else if (document.documentElement.requestFullscreen && document.fullscreenEnabled !== false)
      await document.documentElement.requestFullscreen();
    else throw Error();
  } catch (e) {
    if (titleActive && !$('dialog').open) $('saveSummary').textContent = 'Pełny ekran niedostępny.';
    else if ($('dialog').open) {
      para($('dialogBody'), 'Pełny ekran niedostępny.');
      scheduleScroll();
    }
  }
  updateTitleFullscreen();
  titleActive ? drawLandscape() : draw();
}

function updateTitleFullscreen() {
  $('titleFullscreen').innerHTML =
    icon('full') + (document.fullscreenElement ? 'Wróć do okna' : 'Pełny ekran');
}

function helpTarget(e) {
  return e.target.closest('[data-help]');
}

function stopHold() {
  heldDirection = null;
}
