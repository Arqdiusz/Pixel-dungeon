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
