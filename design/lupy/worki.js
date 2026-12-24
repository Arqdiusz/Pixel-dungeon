'use strict';
// Propozycje worków. Siatka: 1 znak = 1 piksel grafiki (w grze 2×2 piksele świata). Bez konturu, światło z lewej góry.
const KOL = {
  // len
  a: '#fbf3dc', b: '#e8d8b2', c: '#c7b083', d: '#957a50', r: '#b23a2e', R: '#7d2620',
  // skóra
  L: '#b87a48', M: '#8f5631', D: '#673a20', X: '#472513', s: '#7a4a2a',
  // chusta
  p: '#9dbfde', q: '#5f8bbb', t: '#41658f', u: '#2c4767', P: '#e6eef5',
  // złoto, stal, mięso, kość, wnętrze, szkło
  Z: '#fff0a6', z: '#f0bd3c', y: '#b57a1c', Y: '#7d4c10', S: '#f3f7f8', m: '#b4c0c6', n: '#75838b',
  E: '#e2715c', e: '#b8423a', f: '#842a2a', K: '#f6ecd4', k: '#4a321f', h: '#c98f58', H: '#a06a3c', i: '#744625',
  N: '#8fa6ad', g: '#d9eef0', w: '#d8403a', W: '#9c2530',
};
const WZ = {
  len: ['..a..b..', '..abbc..', '...rR...', '..abbc..', '.aabbcc.', 'aabbbccd', 'abbbbccd', '.bccddd.'],
  skora: ['..L.LM..', '..LMMD..', '..yzzy..', '.LLMMDz.', 'LLMMMDDz', 'LMMMMDDX', 'MMMMDDDX', '.DDDDXX.'],
  tobolek: ['..........h', '.........hi', '.pp.....hi.', '..pqqt.hi..', '...ttuhi...', '..pqqthi...', '.ppqqPqt...', 'pPqqqqttu..', 'pqqPqqtPu..', '.qttttuu...'],
  otwarty: ['...zZz.....', '.bkZzzyk...', 'aaaabbbcc..', '.bccccdd...', '.aabbbcd...', 'aabbbbccd..', 'abbbbbccdZz', 'abbbbcccdzy', '.bccccdd.y.'],
  monety: ['...Zz...', '..zZzy..', '.Zz.Zzy.', 'zZzyzZzy', '.yy.yyy.'],
  mieso: ['...EEe..', '..EEeee.', '..EeeefK', '.KKeeff.', 'KK.fff..', '.K......'],
  futro: ['.h.hh.H.', 'hhhhhHHi', '.hhhHHi.', '.hhhHHi.', '.hhhHHi.', 'hhHHHHii', '.i....i.'],
  miecz: ['........SS', '.......Smn', '......Smn.', '.y...Smn..', '.zy.Smn...', '..zymn....', '..kzy.....', '.kX.zy....', 'zX........'],
  kielich: ['YZzzyY', 'YZzzyY', '.YzyY.', '..YY..', '..zy..', '.YzyY.'],
  flaszka: ['..hi..', '..Sn..', '.SggN.', '.wEwW.', 'SwEwWn', 'nwwwWn', '.nWWn.'],
};
const BL = { zwykly: ['#fff8d6', '#ffe48a'], rzadki: ['#d6f0ff', '#3b9dff'], zadanie: ['#ffe98a', '#ff9d12'] };
const px = (c, x, y, k) => { c.fillStyle = k; c.fillRect(x, y, 1, 1); };
// Poświata: plama na ziemi z łagodnym spadkiem (skokowym, na siatce pikseli). oddech 0..1
function plama(c, x, y, kol, moc = 1, rx = 9, ry = 6) {
  const [s, z] = BL[kol];
  for (let j = -ry; j <= ry; j++) for (let i = -rx; i <= rx; i++) {
    const d = Math.hypot(i / (rx + .5), j / (ry + .5)); if (d >= 1) continue;
    const t = Math.ceil((1 - d) * 5) / 5;
    c.globalAlpha = Math.min(.95, kol === 'zwykly' ? (t * t * .85 + .07) * moc : (.18 + t * .55) * moc); px(c, x + i, y + j, t > .55 ? s : z);
  }
  c.globalAlpha = 1;
}
// Obwódka: światło przy samym kształcie, dwa piksele szerokości
function obwodka(c, x, y, w, kol, moc = 1) {
  const jest = (i, j) => w[j] && w[j][i] && w[j][i] !== '.';
  for (let j = -3; j < w.length + 2; j++) for (let i = -3; i < 17; i++) {
    if (jest(i, j)) continue;
    let d = 9; for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) if (jest(i + a, j + b)) d = Math.min(d, Math.hypot(a, b));
    if (d > 2.9) continue;
    c.globalAlpha = (d <= 1 ? .8 : d < 2.1 ? .42 : .18) * moc; px(c, x + i, y + j, BL[kol][d <= 1 ? 0 : 1]);
  }
  c.globalAlpha = 1;
}
function iskry(c, x, y, kol, t) {
  for (let n = 0; n < 4; n++) {
    const f = (t / 2200 + n / 4) % 1, i = [-5, 3, -2, 6][n] + Math.round(Math.sin(f * 5 + n * 2));
    c.globalAlpha = Math.sin(f * Math.PI); px(c, x + i, Math.round(y - 1 - f * 12), BL[kol][n % 2]);
  }
  c.globalAlpha = 1;
}
// x, y: środek podstawy. swiatlo: 'plama' | 'iskry' | 'obwodka' | ''
function lup(c, x, y, nazwa, { kol = 'zwykly', swiatlo = 'plama', t = 0 } = {}) {
  const w = WZ[nazwa], sz = Math.max(...w.map(l => l.length)), lx = x - (sz >> 1), gy = y - w.length + 1;
  const oddech = 1 + .14 * Math.sin(t / 520);
  if (swiatlo === 'plama' || swiatlo === 'iskry') plama(c, x, y - 2, kol, oddech * (kol === 'zwykly' ? .95 : 1.15), sz > 10 ? 11 : 9);
  c.globalAlpha = .26; c.fillStyle = '#2b2408'; c.fillRect(lx + 1, y, sz + 1, 1); c.fillRect(lx + 3, y + 1, sz - 1, 1); c.globalAlpha = 1;
  if (swiatlo === 'obwodka') obwodka(c, lx, gy, w, kol, oddech);
  w.forEach((l, j) => [...l].forEach((z, i) => { if (KOL[z]) px(c, lx + i, gy + j, KOL[z]); }));
  if (swiatlo === 'iskry') iskry(c, x, y, kol, t);
}
