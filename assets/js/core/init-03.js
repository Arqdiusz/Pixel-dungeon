'use strict';

const eqOld32 = { panel, inspect, equip, tile, portrait };

let eqPick32 = null,
  eqTab32 = 'gear',
  eqFilter32 = 'all',
  eqSearch32 = '';

portrait = function (cv, type = -1, override = null) {
  let actor = type === 10 ? S?.master : type < 0 ? S?.p : null;
  if (!actor && !override) return eqOld32.portrait(cv, type);
  let eq = override || actor.eq,
    c = cv.getContext('2d'),
    r = (x, y, w, h, col) => rect(c, x, y, w, h, col);
  r(0, 0, 64, 70, '#2b412d');
  let col = eq.armor ? ['#c8b88f', '#96a098', '#8d7750'][eqModel32(eq.armor)] : '#b8ae87';
  r(25, 48, 6, 15, '#5b6350');
  r(35, 48, 6, 15, '#5b6350');
  r(23, 61, 9, 4, '#513d2c');
  r(35, 61, 9, 4, '#513d2c');
  r(24, 32, 18, 18, col);
  r(20, 34, 4, 10, col);
  r(42, 34, 4, 10, col);
  if (eq.armor && eqModel32(eq.armor) === 1)
    for (let yy = 34; yy < 47; yy += 3) r(25, yy, 16, 1, '#bac6b4');
  r(24, 47, 18, 3, '#51412b');
  r(31, 47, 5, 3, '#cbb367');
  r(29, 27, 9, 6, '#b58d6b');
  r(19, 7, 28, 22, '#dbb48b');
  r(16, 11, 34, 13, '#dbb48b');
  r(19, 5, 28, 8, type === 10 ? '#d0ccaf' : '#624930');
  r(23, 20, 4, 2, '#273124');
  r(39, 20, 4, 2, '#273124');
  if (eq.helm) eqPart32(c, eq.helm, 32, 16);
  r(14, 40, 10, 5, '#dbb48b');
  r(42, 40, 9, 5, '#dbb48b');
  if (eq.weapon) {
    eqPart32(c, eq.weapon, 14, 44);
    r(13, 43, 3, 3, '#dbb48b');
  }
  if (eq.left) {
    eqPart32(c, eq.left, 50, 44);
    r(49, 43, 3, 3, '#dbb48b');
  }
  if (eq.backpack) r(42, 47, 4, 5, '#936f43');
  if (eq.ring) r(47, 44, 2, 1, '#d6bc78');
};

tile = function (d, i, fn, empty = false, sl = null, label = null) {
  let b = eqOld32.tile(d, i, fn, empty, sl, label);
  if (!empty && i.kind === 'gear') {
    if (['weapon', 'left', 'helm'].includes(i.slot)) {
      let cv = document.createElement('canvas');
      cv.width = 64;
      cv.height = 70;
      cv.className = 'eqArt32';
      eqPart32(cv.getContext('2d'), i, 32, i.slot === 'weapon' ? 48 : i.slot === 'helm' ? 31 : 35);
      b.querySelector('span:not(.slotlabel)').replaceChildren(cv);
    }
    if (!label) b.querySelector('.kind').textContent = i.name;
  }
  return b;
};

panel = function (type) {
  if (!['bag', 'gear', 'character'].includes(type)) return eqOld32.panel(type);
  if (busy) return;
  eqTab32 = type;
  if (type === 'character') {
    eqOld32.panel(type);
    let d = $('dialogBody'),
      nav = document.createElement('div');
    eqNav32(nav);
    d.prepend(nav);
    return;
  }
  let d = open('Strój, oręż i sakwa', 'equipment32');
  if (!d) return;
  eqNav32(d);
  let heroLine = document.createElement('div');
  heroLine.className = 'eqHeroLine32';
  let cv = document.createElement('canvas');
  cv.width = 64;
  cv.height = 70;
  cv.className = 'eqHero32';
  portrait(cv, asMaster() ? 10 : -1);
  let info = document.createElement('div');
  para(
    info,
    hero().name + ' · sakwa ' + eqCount32() + '/' + cap() + ' · ' + S.p.gold + ' monet.',
    'fine',
  );
  para(info, 'Postać pokazuje tylko założone przedmioty.', 'fine');
  heroLine.append(cv, info);
  d.append(heroLine);
  if (type === 'gear') {
    let grid = document.createElement('div');
    grid.className = 'bodyGrid';
    d.append(grid);
    for (let sl of ['helm', 'weapon', 'armor', 'left', 'pants', 'ring', 'backpack']) {
      let it = hero().eq[sl],
        b = tile(
          grid,
          it,
          () => {
            eqPick32 = { slot: sl };
            if (!it) {
              eqFilter32 = sl;
              panel('bag');
            } else {
              panel('gear');
              requestAnimationFrame(() => $('eqCompare32').scrollIntoView({ block: 'start' }));
            }
          },
          !it,
          sl,
          {
            helm: 'Głowa',
            weapon: 'Prawa ręka',
            left: 'Lewa ręka',
            armor: 'Tors',
            pants: 'Nogi',
            ring: 'Pierścień',
            backpack: 'Torba',
          }[sl],
        );
      b.style.gridArea = sl;
      if (eqPick32?.item?.slot === sl || eqPick32?.slot === sl) b.classList.add('selected');
    }
    let b = btn(grid, 'Obóz P' + S.p.camp.level, () => panel('camp'));
    b.style.gridArea = 'camp';
    b.className = 'tile';
  } else {
    let tools = document.createElement('div');
    tools.className = 'eqTools32';
    let filter = document.createElement('select');
    filter.setAttribute('aria-label', 'Rodzaj przedmiotów');
    for (let [val, label] of [
      ['all', 'Wszystkie'],
      ...Object.entries(SLOTS),
      ['potion', 'Mikstury'],
      ['quest', 'Fabularne'],
    ]) {
      let o = document.createElement('option');
      o.value = val;
      o.textContent = label;
      filter.append(o);
    }
    filter.value = eqFilter32;
    filter.onchange = () => {
      eqFilter32 = filter.value;
      panel('bag');
    };
    let q = document.createElement('input');
    q.type = 'search';
    q.placeholder = 'Szukaj po nazwie…';
    q.value = eqSearch32;
    q.onchange = () => {
      eqSearch32 = q.value;
      panel('bag');
    };
    tools.append(filter, q);
    d.append(tools);
    let grid = document.createElement('div');
    grid.className = 'inventory';
    d.append(grid);
    for (let it of S.p.bag.filter(
      (i) =>
        (eqFilter32 === 'all' || i.slot === eqFilter32 || i.kind === eqFilter32) &&
        i.name.toLowerCase().includes(eqSearch32.toLowerCase()),
    )) {
      let b = tile(grid, it, () => {
        eqPick32 = { item: it };
        panel('bag');
        requestAnimationFrame(() => $('eqCompare32').scrollIntoView({ block: 'start' }));
      });
      if (eqPick32?.item === it) b.classList.add('selected');
    }
    para(
      d,
      'Wolne miejsca: ' + (cap() - eqCount32()) + '. Przedmioty fabularne nie zajmują miejsca.',
      'fine',
    );
  }
  eqCompare32(d);
  scheduleScroll();
};

inspect = function (n) {
  if (busy || !S.p.bag[n]) return;
  eqPick32 = { item: S.p.bag[n] };
  panel('bag');
  requestAnimationFrame(() => $('eqCompare32').scrollIntoView({ block: 'start' }));
};

equip = function (n) {
  const i = S.p.bag[n];
  if (!i) return;
  if (i.kind === 'potion') eqOld32.equip(n);
  else if (i.kind === 'gear') eqApply32(i);
};

document.addEventListener('keydown', (e) => {
  if (
    e.key.toLowerCase() !== 'i' ||
    e.repeat ||
    e.target.closest('input,select,textarea') ||
    titleActive ||
    busy ||
    locked ||
    !S
  )
    return;
  e.preventDefault();
  if ($('dialog').open && view === 'equipment32') closeDialog();
  else if (!$('dialog').open) panel('bag');
});

showTitle(false);

requestAnimationFrame(loop);
