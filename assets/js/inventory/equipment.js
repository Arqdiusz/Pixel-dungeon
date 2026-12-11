'use strict';

function potion(k, qty = 1) {
  return {
    kind: 'potion',
    potion: k,
    name: { hp: 'Mikstura życia', sta: 'Mikstura staminy', power: 'Mikstura mocy' }[k],
    qty,
    rarity: 0,
  };
}

function book() {
  return {
    kind: 'quest',
    questId: 'book',
    name: 'Księga szerokiego zamachu',
    rarity: 1,
    quest: true,
    read: false,
  };
}

function chalice() {
  return { kind: 'quest', questId: 'chalice', name: 'Srebrny kielich', rarity: 2, quest: true };
}

function hasQuestItem(id) {
  return S.p.bag.some((i) => i.questId === id);
}

function gear(slot) {
  let r = rng(0, 4),
    keys = ['hp', 'sta', 'str', 'regen'],
    k = keys[rng(0, 3)],
    stats = { [k]: rng(1, 2) * (r + 1) };
  if (rng(0, 99) < 65) {
    let rest = keys.filter((x) => x !== k);
    stats[rest[rng(0, 2)]] = -1;
  }
  if (slot === 'weapon') stats.parry = rng(1, 3);
  if (slot === 'left') stats.parry = rng(3, 8);
  return {
    kind: 'gear',
    slot,
    name: RAR[r] + ' — ' + SLOTS[slot],
    rarity: r,
    stats,
    ...(slot === 'backpack' ? { capacity: 2 + r * 2 } : {}),
  };
}

function inspect(n) {
  if (busy) return;
  let i = S.p.bag[n],
    d = open(i.name);
  para(d, desc(i), 'numeric');
  if (i.kind === 'quest') {
    progress('Zamknij', closeDialog);
    return;
  }
  btn(d, i.kind === 'potion' ? 'Wypij — ' + hero().name : 'Załóż', () => equip(n));
  btn(d, 'Zniszcz', () => {
    if (!active() || busy || tutorialLock() || fighting()) return;
    S.p.bag.splice(n, 1);
    panel('bag');
    render();
    save();
  });
}

function equip(n) {
  if (!active() || busy || tutorialLock()) return;
  let i = S.p.bag[n],
    a = hero();
  if (i.kind === 'quest') return;
  if (i.kind === 'potion') {
    let k = i.potion;
    if (a[k] >= total(k)) {
      para($('dialogBody'), 'Zasób pełny — mikstura zachowana.');
      return;
    }
    if (fighting()) begin();
    let before = snapshot(),
      old = a[k];
    a[k] = Math.min(total(k), a[k] + { hp: 16, sta: 18, power: 12 }[k]);
    let gain = a[k] - old;
    if (--i.qty === 0) S.p.bag.splice(n, 1);
    if (fighting()) a.counter = false;
    log(i.name + ': +' + gain + '. Siła bez zmian.', 'heal');
    record(
      {
        kind: 'potion',
        from: { x: a.x, y: a.y },
        targets: [{ x: a.x, y: a.y }],
        value: gain,
        resource: k,
      },
      before,
    );
    closeDialog();
    if (fighting()) enemyPhase();
    else {
      save();
      playTimeline(render);
    }
    return;
  }
  if (asMaster() || fighting()) {
    para($('dialogBody'), 'Strój zmienisz giermkiem poza walką.');
    return;
  }
  let old = S.p.eq[i.slot],
    capacity = i.slot === 'backpack' ? 10 + i.capacity : cap();
  if (S.p.bag.filter((x) => x.kind !== 'quest').length - 1 + (old ? 1 : 0) > capacity) {
    para($('dialogBody'), 'Zwolnij miejsce.');
    return;
  }
  S.p.bag.splice(n, 1);
  S.p.eq[i.slot] = i;
  if (old) S.p.bag.push(old);
  clamp();
  panel('gear');
  render();
  save();
}

function slot(s) {
  let i = hero().eq[s],
    d = open(SLOTS[s]);
  para(d, i ? desc(i) : 'Pusty slot.', 'numeric');
  if (asMaster() || fighting()) para(d, 'Strój zmienisz poza walką.', 'fine');
  else if (i)
    btn(d, 'Zdejmij', () => {
      if (S.p.bag.filter((x) => x.kind !== 'quest').length + 1 > (s === 'backpack' ? 10 : cap()))
        return;
      S.p.bag.push(i);
      delete S.p.eq[s];
      clamp();
      panel('gear');
      render();
      save();
    });
  btn(d, 'Wróć', () => panel('gear'));
}

function tile(d, i, fn, empty = false, s = null, label = null) {
  let b = btn(d, '', fn);
  b.className = 'tile' + (empty ? ' empty' : '');
  b.style.setProperty('--rarity', empty ? '#65765b' : COL[i.rarity]);
  if (label) {
    let l = document.createElement('span');
    l.className = 'slotlabel';
    l.textContent = label;
    b.append(l);
  }
  let v = document.createElement('span');
  v.innerHTML = icon(
    empty
      ? s
      : i.kind === 'quest'
        ? i.questId === 'chalice'
          ? 'chalice'
          : 'book'
        : i.kind === 'potion'
          ? 'potion'
          : i.slot,
  );
  b.append(v);
  let name = document.createElement('span');
  name.className = 'kind';
  name.textContent = empty
    ? SLOTS[s]
    : i.kind === 'quest'
      ? i.questId === 'chalice'
        ? 'Kielich'
        : 'Księga'
      : i.kind === 'potion'
        ? { hp: 'Życie', sta: 'Stamina', power: 'Moc' }[i.potion]
        : SLOTS[i.slot];
  b.append(name);
  let r = document.createElement('span');
  r.className = 'rarity';
  r.textContent = empty ? 'Pusto' : i.kind === 'quest' ? 'Fabularny' : RAR[i.rarity];
  b.append(r);
  let stripe = document.createElement('span');
  stripe.className = 'stripe';
  b.append(stripe);
  if (i?.qty) {
    let q = document.createElement('span');
    q.className = 'count';
    q.textContent = '×' + i.qty;
    b.append(q);
  }
  b.dataset.help = empty ? 'Pusty slot ' + SLOTS[s] : desc(i);
  b.setAttribute('aria-label', b.dataset.help);
  return b;
}

function bonusCell(td, k, temp) {
  let items = temp ? effects(k) : equipment(k),
    v = sum(items),
    b = btn(td, signed(v), () => {
      let r = b.getBoundingClientRect();
      tooltip(b.dataset.help, r.left, r.top);
      tipTimer = setTimeout(hideTip, 6000);
    });
  b.className = v < 0 ? 'negative' : v === 0 ? 'zero' : temp ? 'temporary' : 'positive';
  b.dataset.help =
    LAB[k] +
    ' — ' +
    (temp ? 'czasowe' : 'wyposażenie') +
    '\n' +
    (items.length
      ? items.map((i) => i.name + ': ' + signed(i.value)).join('\n')
      : 'Brak modyfikatorów.') +
    '\nŁącznie ' +
    signed(v);
}

function characterPanel(d) {
  let a = hero(),
    head = document.createElement('div');
  head.className = 'heroPanel';
  let cv = document.createElement('canvas');
  cv.width = 64;
  cv.height = 70;
  cv.className = 'portrait';
  portrait(cv, asMaster() ? 10 : -1);
  let t = document.createElement('div');
  para(t, a.name + ' P' + a.level + ' · ' + (a.mounted ? 'w siodle' : 'pieszo'));
  head.append(cv, t);
  d.append(head);
  let table = document.createElement('table');
  table.className = 'stats';
  table.innerHTML =
    '<thead><tr><th>Statystyka</th><th>Baza</th><th>EQ</th><th>Czasowe</th><th>Razem</th></tr></thead>';
  let tb = document.createElement('tbody');
  for (let [k, n] of Object.entries(LAB)) {
    let tr = document.createElement('tr'),
      base = k === 'power' && a === S.p ? (a.specialUnlocked ? 20 + a.level - 1 : 0) : a.base[k];
    for (let x of [n, base]) {
      let td = document.createElement('td');
      td.textContent = x;
      tr.append(td);
    }
    for (let tmp of [false, true]) {
      let td = document.createElement('td');
      bonusCell(td, k, tmp);
      tr.append(td);
    }
    let r = document.createElement('td');
    r.className = 'sum';
    r.textContent = total(k);
    tr.append(r);
    tb.append(tr);
  }
  table.append(tb);
  d.append(table);
  let b = btn(d, 'Parowanie podczas obrony: ' + parryChance(a) + '%', () => {
    let r = b.getBoundingClientRect();
    tooltip(b.dataset.help, r.left, r.top);
  });
  b.dataset.help =
    'Parowanie\nBaza ' +
    a.parryBase +
    '%\nRozwój +' +
    a.parryTraining +
    ' pp\n' +
    parryItems(a)
      .map((i) => i.name + ': +' + i.value + ' pp')
      .join('\n') +
    '\nLimit 50%. Po sukcesie zwykły atak +20%.';
  if (S.p.points && !asMaster())
    choices(d, [
      {
        text: 'Wytrzymałość.',
        meta: 'Koszt: 1 punkt. +4 HP.',
        disabled: fighting(),
        fn: () => spendPoint('hp'),
      },
      {
        text: 'Siła.',
        meta: 'Koszt: 1 punkt. +1 siły.',
        disabled: fighting(),
        fn: () => spendPoint('str'),
      },
      {
        text: 'Parowanie.',
        meta: 'Koszt: 1 punkt. +4 pp. Limit 50%.',
        disabled: fighting() || parryChance(S.p) >= 50,
        fn: () => spendPoint('parry'),
      },
    ]);
  para(d, 'Próbny awans za misję z kielichem. Pełny system XP jeszcze nie istnieje.', 'fine');
}

function eqModel32(i) {
  if (!i) return 0;
  if (Number.isInteger(i.appearance)) return i.appearance % 3;
  let n = i.name.toLowerCase();
  if (/dobromir|weterana|zamknię|obręcz|kolcz/.test(n)) return 1;
  if (/szerok|kropl/.test(n)) return 2;
  if (/trening|łatany|znoszone|drewnian|nosal/.test(n)) return 0;
  let h = 0;
  for (let c of JSON.stringify([i.name, i.stats])) h = (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0;
  return h % 3;
}

function eqPart32(c, i, x, y) {
  if (!i) return;
  let m = eqModel32(i),
    r = (a, b, w, h, col) => rect(c, x + a, y + b, w, h, col),
    steel = '#b4bfb5',
    light = '#e3e3c9',
    dark = '#667a70',
    gold = '#c6aa68',
    wood = '#83613c';
  if (i.slot === 'weapon') {
    if (m === 0) {
      r(0, -30, 1, 2, light);
      r(-1, -28, 3, 23, steel);
      r(-1, -27, 1, 22, light);
    } else if (m === 1) {
      r(1, -32, 1, 2, light);
      r(0, -30, 2, 2, light);
      r(-1, -28, 3, 23, steel);
      r(-1, -28, 1, 23, dark);
    } else {
      r(0, -31, 1, 2, light);
      r(-1, -29, 3, 2, steel);
      r(-2, -27, 5, 22, steel);
      r(2, -27, 1, 22, dark);
    }
    let half = 4 + m;
    r(-half, -5, half * 2 + 1, 2, gold);
    r(-1, -3, 3, 7, wood);
    r(-1, 4, 3, 2, gold);
  } else if (i.slot === 'left') {
    if (m < 2) {
      r(-8, -11, 17, 22, m === 1 ? dark : wood);
      r(-6, -9, 13, 18, wood);
      r(-5, -8, 2, 16, '#ad8753');
      r(-2, -3, 5, 5, steel);
    } else {
      r(-8, -12, 17, 16, dark);
      r(-6, -10, 13, 13, '#805449');
      for (let j = 0; j < 7; j++) r(-8 + j, 4 + j, 17 - 2 * j, 1, dark);
      r(-1, -9, 3, 14, gold);
    }
  } else if (i.slot === 'helm') {
    r(-13, -13, 27, 5, dark);
    r(-15, -8, 31, 6, steel);
    r(-15, -2, 4, 12, dark);
    r(12, -2, 4, 12, dark);
    if (m === 0) r(0, -2, 2, 13, steel);
    if (m === 1) {
      r(-11, -2, 24, 13, steel);
      r(-8, 0, 17, 2, '#22362d');
      r(-6, 7, 2, 2, dark);
      r(4, 7, 2, 2, dark);
    }
  }
}

function eqNav32(d) {
  let nav = document.createElement('div');
  nav.className = 'eqNav32';
  for (let [key, name] of [
    ['character', 'Postać'],
    ['gear', 'Wyposażenie'],
    ['bag', 'Sakwa'],
  ]) {
    let b = btn(nav, name, () => panel(key));
    b.classList.toggle('selected', eqTab32 === key);
  }
  btn(nav, 'Wróć do gry', closeDialog);
  d.append(nav);
}

function eqLock32() {
  return !active() || busy || tutorialLock() || asMaster() || fighting();
}

function eqCount32() {
  return S.p.bag.filter((i) => i.kind !== 'quest').length;
}

function eqCapacity32(i) {
  return i.slot === 'backpack' ? 10 + (i.capacity || 0) : cap();
}

function eqNeed32(i) {
  return eqCount32() - 1 + (S.p.eq[i.slot] ? 1 : 0);
}

function eqApply32(i) {
  if (eqLock32() || !S.p.bag.includes(i) || eqNeed32(i) > eqCapacity32(i)) return;
  let old = S.p.eq[i.slot],
    n = S.p.bag.indexOf(i);
  S.p.bag.splice(n, 1);
  S.p.eq[i.slot] = i;
  if (old) S.p.bag.splice(n, 0, old);
  clamp();
  eqPick32 = { slot: i.slot };
  render();
  save();
  panel('gear');
}

function eqAfter32(k, a, eq) {
  let base = k === 'power' && a === S.p ? (a.specialUnlocked ? 20 + a.level - 1 : 0) : a.base[k];
  return Math.max(
    k === 'regen' || k === 'power' ? 0 : 1,
    base + Object.values(eq).reduce((n, i) => n + (i.stats[k] || 0), 0) + sum(effects(k, a)),
  );
}

function eqCompare32(d) {
  let sel = eqPick32,
    it = sel?.item
      ? S.p.bag.includes(sel.item)
        ? sel.item
        : null
      : sel?.slot
        ? hero().eq[sel.slot]
        : null;
  let box = document.createElement('section');
  box.id = 'eqCompare32';
  box.className = 'eqCompare32';
  d.append(box);
  if (!it) {
    para(
      box,
      'Kliknij przedmiot w sakwie, aby porównać go z wyposażonym w tym samym slocie.',
      'fine',
    );
    return;
  }
  if (sel.slot) {
    para(box, 'Używane: ' + it.name, 'numeric');
    para(box, desc(it), 'numeric');
    btn(box, 'Pokaż zamienniki w sakwie', () => {
      eqFilter32 = it.slot;
      panel('bag');
    });
    let b = btn(box, 'Zdejmij do sakwy', () => {
      if (eqLock32() || eqCount32() + 1 > (it.slot === 'backpack' ? 10 : cap())) return;
      S.p.bag.push(it);
      delete S.p.eq[it.slot];
      clamp();
      eqPick32 = { item: it };
      render();
      save();
      panel('bag');
    });
    b.disabled = eqLock32() || eqCount32() + 1 > (it.slot === 'backpack' ? 10 : cap());
    return;
  }
  if (it.kind === 'potion' || it.kind === 'quest') {
    para(box, it.name);
    para(box, desc(it), 'numeric');
    if (it.kind === 'potion') {
      let b = btn(box, 'Wypij — ' + hero().name, () => {
        let n = S.p.bag.indexOf(it);
        if (n >= 0) eqOld32.equip(n);
      });
      b.disabled = !active() || busy || tutorialLock();
    }
    return;
  }
  let a = hero(),
    old = a.eq[it.slot],
    eq = { ...a.eq, [it.slot]: it },
    cols = document.createElement('div');
  cols.className = 'eqColumns32';
  for (let [label, thing] of [
    ['Teraz wyposażone', old],
    ['Wybrane z sakwy', it],
  ]) {
    let col = document.createElement('div');
    para(col, label, 'fine');
    tile(col, thing, () => {}, !thing, it.slot);
    cols.append(col);
  }
  box.append(cols);
  let table = document.createElement('table');
  table.className = 'eqTable32';
  table.innerHTML =
    '<thead><tr><th>Cała postać</th><th>Teraz</th><th>Po zmianie</th><th>Różnica</th></tr></thead>';
  function row(label, before, after, unit = '') {
    let tr = document.createElement('tr');
    for (let text of [label, before + unit, after + unit]) {
      let td = document.createElement('td');
      td.textContent = text;
      tr.append(td);
    }
    let td = document.createElement('td'),
      delta = after - before;
    td.textContent = (delta > 0 ? '↑ +' : delta < 0 ? '↓ ' : '') + delta + (unit ? ' pp' : '');
    td.className = delta > 0 ? 'positive' : delta < 0 ? 'negative' : 'zero';
    tr.append(td);
    table.append(tr);
  }
  for (let [k, label] of Object.entries(LAB)) row(label, total(k, a), eqAfter32(k, a, eq));
  row('Parowanie', parryChance(a), parryChance({ ...a, eq }), '%');
  if (it.slot === 'backpack') row('Miejsca', cap(), eqCapacity32(it));
  box.append(table);
  let previews = document.createElement('div');
  previews.className = 'eqColumns32';
  for (let [name, e] of [
    ['Teraz', a.eq],
    ['Podgląd po zmianie', eq],
  ]) {
    let f = document.createElement('figure'),
      cv = document.createElement('canvas');
    cv.width = 64;
    cv.height = 70;
    cv.className = 'eqHero32';
    portrait(cv, asMaster() ? 10 : -1, e);
    let label = document.createElement('figcaption');
    label.textContent = name;
    f.append(cv, label);
    previews.append(f);
  }
  box.append(previews);
  para(
    box,
    'Zaznaczenie nie zakłada przedmiotu. ↑ wzrost · ↓ spadek. Uwzględnione są efekty czasowe.',
    'fine',
  );
  let blocked = eqLock32() || eqNeed32(it) > eqCapacity32(it);
  if (eqLock32()) para(box, 'Strój zmienisz giermkiem poza walką i tutorialem.', 'fine');
  else
    para(
      box,
      'Sakwa po zamianie: ' +
        eqNeed32(it) +
        '/' +
        eqCapacity32(it) +
        (blocked ? ' — za mała torba.' : '. Poprzedni przedmiot wróci do sakwy.'),
      'fine',
    );
  let b = btn(box, old ? 'Załóż i zamień' : 'Załóż', () => eqApply32(it));
  b.disabled = blocked;
  btn(box, 'Wróć do sakwy', () => {
    panel('bag');
  });
  let destroy = btn(box, 'Zniszcz', () => {
    if (eqLock32() || !confirm('Zniszczyć „' + it.name + '”?')) return;
    let n = S.p.bag.indexOf(it);
    if (n < 0) return;
    S.p.bag.splice(n, 1);
    eqPick32 = null;
    save();
    render();
    panel('bag');
  });
  destroy.disabled = eqLock32();
}
