'use strict';
/* v58: krainy prologu — Wilczy trakt (road1) i Kamienny zakręt (road3). Projekt: design/kraina-prologu/ (PLAN.md, gen.py).
 * Mapa tekstowa 1:1 (1 znak = kafel 32 px), teren w stylu B (piksel 4 px), wyspa w pustce, pod brzegiem przepaść.
 * Kolory: zmienne --kr-* w theme.css. Wszystko (teren, drzewa, rekwizyty) malowane raz do obrazu, jak wieś v41. */
(function () {
const T = 32, P4 = 4, N4 = T / P4;
const MAPY = {
  plansza1: [
    "        TTTTTT    TTT                                   ",
    "        TTTTTTTTTTTTT                                   ",
    "        TTTTTTTTTTTTT             TT  T                 ",
    "      TTTTTTTTTTTTTTT          TT TTT T .  .            ",
    "      TTTTTTTTTTTTTTTTTT      TTTTTTTTTqqqqqq           ",
    "      TTTTTTTTTTTTTTTTTT.j..TTTTTTTTTTTqqqqqq~  q   q   ",
    "      TTTTTTTTTTTTTTTTTT....TTTTTTTTTTTqqqqqq~~qqqqqq.  ",
    "  TTTTTTTTTTTTTTTTTTTTTT....TTTTTTTTTTTqqqqqq~~qqqqqq.. ",
    " .TTTTTTTTTTTTTTTTTTTT...T...kkTTTTTTTTqqqqqq~~qqqqqq.  ",
    " ...........TTTTTTTTTTo.........TTTTTTTqqqqqq~~qqqqqq.  ",
    " ..qqqqqqq..TTTTTTTTT...........oTTTTTT......~~.......  ",
    " ..qqqqqqq..TTTTTT.T..............TTTTT..o...~~.......  ",
    "  .qqqqqqq..TTTTTTT...............TTTTT.......~~........",
    "  .qqqqqqq..TTTTTTT................TTTT.......~~........",
    "  .qqqqqqq..TTTT==============================bb========",
    "  ..........TTTT==============================bb========",
    "......M..o..TTTT==T......qqqqqqq..TTTTT.......~~.WWWc...",
    "............TTTT==.......qqqqqqq..TTTTT.......~~.WWW..h.",
    "==================T.......qqqqq...TTTTT.......~~c...wc  ",
    "==================TTTo..........TTTTTTTttttt..~~......  ",
    "............TTTTTTTTTT.....T.TTTTTTTTTTttttt...~~.....  ",
    "............TTTTTTTTTTTTTTT.TTTTTTTToTTttttt...~~.....  ",
    "  .. q qqq..TTTTTTTTTTTTTTTTTTTTTTTTTTTttttt...~~. ..   ",
    "       qqq..TTTTTTTTTTTTTTTTTTTTTTTTTTTttttt...~   .    ",
    "       qqq..TTTTTTTTTTTTTTTTTTTTTTTTTTTttttt...~        ",
    "       .....TTTTTTTTTTTTTTTTTTTTTTTTTTT........~        ",
    "       . ... .......... .  ..... ..............~        ",
    "       . .      .  .. . .         ...........  ~        ",
    "                                  ...........           ",
    "                                  ... .. ..             "
  ].join('\n'),
  plansza2: [
    "                TTTT-TTT TT                     ",
    "              TTTTTT-TTTTTT                     ",
    "         TT   TTTTTT-TTTTTT     T               ",
    "      TTTTT T TTTTTT-TTTTTT TTTTT T             ",
    "       TTTTTTTTTTTTT-TTTTTTTTTTTTTT             ",
    "       TTTTTTTTTTTTT-TTTTTTTTTTTTTT  T T    T   ",
    "       TTTTTTTTTTTTT-TTTTTTTTTTTTTTTTTTT T TT   ",
    "  T    TTTTTTTTTT...-...TTTTTTTTTTTTTTTTTTTTTT. ",
    " .TTTTTTTTTTTTTTT.M.-...ToTTTTTTTTTTTTTTTTTTTT. ",
    " ..........o........-................TTTTTTTTT. ",
    " .........o.=================qqqqq...TTTTTTTTT. ",
    " ...........=================qqDqqq..TTTTTTTTT. ",
    "............==.............==qqqqKq..TTTTTTTTT  ",
    "............==.oo.o..o.....==qqqqqq...........  ",
    "==============.ooo.oo.o....==.qqq.............  ",
    "==============.oooo..o.o...==.................  ",
    "................oo.oo...o..==...................",
    "................o.o..o.....==...............s...",
    "  .ttttttttt.....o....o....=====================",
    "  .ttttttttt.......o.......=====================",
    "  .ttttttttt....................................",
    "  .ttttttttt....................................",
    "  .ttttttttt...........~~~~.....ffffff......... ",
    "  .ttttttttt...........~~~~~....ffffff......... ",
    "  .ttttttttt....qqqqqqq.~~~~....ffffff......... ",
    "  .   tttttt...qqqqqqqqq......................  ",
    "  .    ........qqqqqqqqqq.........ffffff......  ",
    "       .......qqqqqqqqqq..........ffffff.       ",
    "       .........qqqqqqq..................       ",
    "        .................................       ",
    "        .  ............................         ",
    "           .  . .................               ",
    "                .................               ",
    "                . ..  . ..... ...               "
  ].join('\n')
};
// ---------- kolory z theme.css ----------
const GR = { trawa: 6, ziemia: 5, woda: 4, pole: 5, sciana: 7, dab: 6, brzoza: 6, sosna: 5, kwiat: 6, skala: 6, deska: 5, plotno: 5, kopiec: 5, ogien: 3, snop: 3, dach: 4 };
let C = null;
function kolory() { const K = n => Kolor('--kr-' + n); const o = {}; for (const [k, n] of Object.entries(GR)) o[k] = Array.from({ length: n }, (_, i) => K(k + (i + 1)));
  for (const k of ['trawa-jasna', 'trawa-ciemna', 'woda-blysk', 'woda-jasna', 'piana', 'brzeg-piasek', 'brzeg-ziel', 'pustka', 'pien', 'pien-brzozy', 'brzoza-pasek', 'pien-sosny', 'skala-rysa', 'os', 'ciecie', 'plotno-rysa', 'towar1', 'towar2', 'towar3', 'kon', 'kon-ciemny', 'kon-jasny', 'czern', 'jama', 'kosc1', 'kosc2', 'mech1', 'mech2', 'trzcina', 'palka', 'pien-sloj']) o[k] = K(k);
  return o }
// ---------- narzędzia ----------
function hsh(x, y, s = 0) { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647)) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return (h ^ (h >>> 16)) >>> 0 }
const R = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))) };
function jasniej(hex, k) { const n = parseInt(hex.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * k)))); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('') }
const rr = (u, v, s) => hsh(u, v, s) / 4294967296;
function vn(u, v, sc, s) { const fx = u / sc, fy = v / sc, x0 = Math.floor(fx), y0 = Math.floor(fy), tx = fx - x0, ty = fy - y0, sm = t => t * t * (3 - 2 * t), a = rr(x0, y0, s), b = rr(x0 + 1, y0, s), c = rr(x0, y0 + 1, s), d = rr(x0 + 1, y0 + 1, s), X = sm(tx), Y = sm(ty); return a + (b - a) * X + (c - a) * Y + (a - b - c + d) * X * Y }
const pick = (arr, n) => arr[Math.max(0, Math.min(arr.length - 1, Math.floor(n * arr.length)))];
const szum = (u, v, s) => vn(u, v, 9, s) * .7 + vn(u, v, 2.5, s + 1) * .2 + rr(u, v, s + 2) * .16 - .04;
const SH = 'rgba(40,30,24,.28)', SH_DRZ = 'rgba(16,40,20,.28)';
const ZN = { ' ': 'void', '=': 'road', '-': 'path', '~': 'water', 'b': 'bridge', 'f': 'field', 'q': 'meadow' };

function budujMape(txt) {
  const A = txt.split('\n'), MH = A.length, MW = Math.max(...A.map(r => r.length));
  const ch = (x, y) => (A[y] || '')[x] ?? ' ';
  const zone = Array.from({ length: MH }, (_, y) => Array.from({ length: MW }, (_, x) => ZN[ch(x, y)] ?? ''));
  return { A, MW, MH, ch, zone };
}

// ---------- malarz jednej krainy ----------
function maluj(M, plan) {
  const { MW, MH, zone, ch } = M;
  let ZY = null; // v84: zbiór dla wiatru (wiatr-v84.js), ustawiany tylko w trakcie M.bake()
  const land = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH && zone[y][x] !== 'void';
  const isRoad = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH && (zone[y][x] === 'road' || zone[y][x] === 'bridge');
  const cells = (g, x, y, fn) => { for (let j = 0; j < N4; j++) for (let i = 0; i < N4; i++) { const c = fn(x * N4 + i, y * N4 + j, i, j); if (c) R(g, x * T + i * P4, y * T + j * P4, P4, P4, c) } };
  function trawa(g, x, y) { cells(g, x, y, (u, v) => pick(C.trawa, szum(u, v, 1)));
    for (let k = 0; k < 3; k++) { const a = hsh(x, y, 70 + k); if (a % 3) continue; const X = x * T + (a % 7) * 4, Y = y * T + ((a >>> 5) % 7) * 4; if (ZY && (!zone[y][x] || zone[y][x] === 'meadow')) ZY.kepka(x, y, X + 1, Y, 2, 2); R(g, X + 1, Y, 1, 3, C['trawa-jasna']); R(g, X + 2, Y + 1, 1, 2, C['trawa-ciemna']) } }
  function laka(g, x, y) { trawa(g, x, y); for (let i = 0; i < 5; i++) { const a = hsh(x, y, 120 + i), px = x * T + (a % 7) * 4 + 2, py = y * T + ((a >>> 5) % 7) * 4 + 2;
    if (ZY) ZY.kepka(x, y, a % 3 ? px + 2 : px, a % 3 ? py - 2 : py, a % 3 ? 2 : 3, a % 3 ? 2 : 3, !(a % 3));
    if (a % 3) { R(g, px, py, 2, 4, C['trawa-ciemna']); R(g, px + 2, py - 2, 2, 4, C['trawa-jasna']) } else { R(g, px + 1, py + 2, 1, 3, C['trawa-ciemna']); R(g, px, py, 3, 3, C.kwiat[(a >>> 12) % 6]) } } }
  function droga(g, x, y, waska) { const rd = (a, b) => isRoad(x + a, y + b) || (zone[y + b] && zone[y + b][x + a] === 'path');
    cells(g, x, y, (u, v, i, j) => { let edge = 0; const lo = waska ? 2 : 0, hi = waska ? 5 : 7;
      if (waska) { const inX = i >= lo && i <= hi, inY = j >= lo && j <= hi; const on = (inX && inY) || (inY && i < lo && rd(-1, 0)) || (inY && i > hi && rd(1, 0)) || (inX && j < lo && rd(0, -1)) || (inX && j > hi && rd(0, 1)); if (!on) return null;
        if ((i === lo && !rd(-1, 0)) || (i === hi && !rd(1, 0)) || (j === lo && !rd(0, -1)) || (j === hi && !rd(0, 1))) edge = 1 }
      else if ((i === 0 && !rd(-1, 0)) || (i === 7 && !rd(1, 0)) || (j === 0 && !rd(0, -1)) || (j === 7 && !rd(0, 1))) edge = 1;
      if (edge && rr(u, v, 80) < .5) return null; return pick(C.ziemia, szum(u, v, 9) * .9 + .08) }) }
  function woda(g, x, y) { const w = a => zone[y] && (zone[y][x + a] === 'water' || zone[y][x + a] === 'bridge');
    cells(g, x, y, (u, v, i, j) => { if (plan.brzegi && ((j === 0 && zone[y - 1] && !'water bridge'.includes(zone[y - 1][x] || '-')) || (j === 7 && zone[y + 1] && !'water bridge void'.includes(zone[y + 1][x] || '-')))) return rr(u, v, 81) < .55 ? C['brzeg-piasek'] : C['brzeg-ziel']; if ((i === 0 && !w(-1)) || (i === 7 && !w(1))) return rr(u, v, 81) < .55 ? C['brzeg-piasek'] : C['brzeg-ziel']; const t = vn(u, v * .35, 3, 12); if (t > .78 && rr(u, v, 83) < .6) return C['woda-blysk']; return pick(C.woda, vn(u, v, 4, 11) * .8 + rr(u, v, 82) * .25) }) }
  function pole(g, x, y) { cells(g, x, y, (u, v, i, j) => { const n = rr(u, v, 90); return j % 2 === 0 ? (n < .5 ? C.pole[0] : C.pole[1]) : (n < .3 ? C.pole[2] : n < .8 ? C.pole[3] : C.pole[4]) }) }
  function most(g, x, y) { droga(g, x, y, false); R(g, x * T, y * T, T, T, C.deska[3]); for (let i = 0; i < 8; i++) R(g, x * T + i * 4, y * T, 1, T, C.deska[1]) }
  function pustka(g, x, y) { const X = x * T, Y = y * T; R(g, X, Y, T, T, C.pustka); const up = y > 0 ? zone[y - 1][x] : 'void', up2 = y > 1 ? zone[y - 2][x] : 'void';
    if (up === 'water' || up === 'bridge') { cells(g, x, y, (u, v, i, j) => j < 6 ? (rr(u, v, 91) < .3 ? C.piana : j < 3 ? C['woda-jasna'] : C.woda[3]) : j < 7 ? 'rgba(20,24,36,.5)' : null); return }
    if (up !== 'void') { cells(g, x, y, (u, v, i, j) => { if (j === 7) return 'rgba(15,18,28,.45)'; const c = C.sciana[j]; return rr(u, v, 92) < .2 ? jasniej(c, 1.12) : c }) }
    else if (up2 !== 'void' && y > 1) R(g, X, Y, T, 8, 'rgba(15,18,28,.35)') }
  function rant(g, x, y) { if (zone[y][x] === 'void') return;
    cells(g, x, y, (u, v, i, j) => { const lv = !land(x - 1, y), rv = !land(x + 1, y), tv = !land(x, y - 1);
      if ((i === 0 && lv) || (i === 7 && rv) || (j === 0 && tv)) return rr(u, v, 93) < .35 ? C.pustka : null;
      if ((i === 1 && lv) || (i === 6 && rv) || (j === 1 && tv)) return rr(u, v, 94) < .25 ? 'rgba(20,30,20,.25)' : null; return null }) }
  // drzewa: kępy z pikseli 4 px, światło z lewej góry
  function kepa(g, cx, cy, rx, ry, pal, seed) { const x0 = Math.floor((cx - rx) / P4) * P4, x1 = Math.ceil((cx + rx) / P4) * P4, y0 = Math.floor((cy - ry) / P4) * P4, y1 = Math.ceil((cy + ry) / P4) * P4;
    for (let py = y0; py < y1; py += P4) for (let px = x0; px < x1; px += P4) { const dx = (px + 2 - cx) / rx, dy = (py + 2 - cy) / ry, d = dx * dx + dy * dy, n = rr(px, py, seed);
      if (d > 1 + (n - .5) * .35) continue; let l = .62 - dx * .28 - dy * .42 + (n - .5) * .35; if (d > .72 && dy > 0) l -= .25; R(g, px, py, P4, P4, pick(pal, l)) } }
  function drzewo(g, x, y, k, brzoza) { const r = Math.round(15 * k), cy = y - Math.round(22 * k); if (ZY) ZY.drzewo(x, y, cy, r, Math.round(r * .92));
    R(g, x - r + 6, y - 6, r * 2 + 4, 8, SH_DRZ); R(g, x - r + 10, y - 2, r * 2 - 4, 4, 'rgba(16,40,20,.2)');
    R(g, x - 2, y - Math.round(10 * k), 5, Math.round(10 * k), brzoza ? C['pien-brzozy'] : C.pien); if (brzoza) R(g, x - 2, y - 6, 5, 2, C['brzoza-pasek']);
    kepa(g, x, cy, r, Math.round(r * .92), brzoza ? C.brzoza : C.dab, (x * 7 + y) | 0) }
  function sosna(g, x, y, k = 1) { if (ZY) ZY.sosna(x, y, k); R(g, x - 8, y - 6, 24, 7, SH_DRZ); R(g, x - 2, y - 8, 4, 8, C['pien-sosny']);
    for (let t = 0; t < 4; t++) { const w = Math.round((24 - t * 5) * k), top = y - Math.round((14 + t * 9) * k); for (let py = top; py < top + Math.round(12 * k); py += P4) { const f = (py - top) / (12 * k), ww = Math.round(w * (.45 + .55 * f) / P4) * P4; for (let px = x - ww / 2; px < x + ww / 2; px += P4) { const l = .55 - (px - x) / w * .6 + (f > .7 ? -.25 : 0) + (rr(px | 0, py, t) - .5) * .3; R(g, Math.round(px), py, P4, P4, pick(C.sosna, l)) } } } }
  // rekwizyty
  const kamien = (g, cx, cy, rx, ry, seed) => { R(g, cx - rx + 4, cy + ry - 4, rx * 2, 6, SH); kepa(g, cx, cy, rx, ry, C.skala, seed) };
  const REK = {
    o(g, x, y) { const a = hsh(x, y, 9), X = x * T + 16 + (a % 7) - 3, Y = (y + 1) * T - 4; kamien(g, X, Y - 14, 17 + a % 5, 15 + (a >>> 4) % 4, a); if (a % 2) kamien(g, X + 14, Y - 4, 8, 6, a + 1); else kamien(g, X - 14, Y - 2, 6, 5, a + 2) },
    k(g, x, y) { const X = x * T, Y = y * T + 14; R(g, X - 2, Y + 12, T + 4, 5, SH); R(g, X, Y, T, 12, C.deska[2]); R(g, X, Y, T, 4, C.deska[3]); R(g, X, Y + 8, T, 4, C.deska[1]);
      if (hsh(x, y, 3) % 2) { R(g, X + T - 4, Y, 6, 12, C.ciecie); R(g, X + T - 2, Y + 4, 2, 4, C.deska[4]) } R(g, X + 10, Y - 4, 4, 4, C['trawa-ciemna']) },
    D(g, x, y) { const X = x * T + 16, Y = (y + 1) * T - 2; R(g, X - 30, Y - 8, 80, 12, 'rgba(16,40,20,.3)'); R(g, X - 6, Y - 30, 12, 30, C['pien-sosny']); R(g, X - 2, Y - 28, 4, 26, C.pien);
      R(g, X - 12, Y - 4, 24, 4, C['pien-sosny']); kepa(g, X - 14, Y - 48, 22, 18, C.dab, 5); kepa(g, X + 14, Y - 46, 22, 18, C.dab, 6); kepa(g, X, Y - 66, 30, 22, C.dab, 7) },
    j(g, x, y) { const X = x * T + 16, Y = (y + 1) * T - 2; kamien(g, X - 14, Y - 16, 16, 14, 21); kamien(g, X + 16, Y - 14, 14, 12, 22); kamien(g, X, Y - 28, 18, 12, 23);
      R(g, X - 8, Y - 16, 16, 12, C.jama); R(g, X - 6, Y - 18, 12, 2, C.jama); R(g, X - 18, Y, 8, 2, C.kosc1); R(g, X - 16, Y - 2, 2, 6, C.kosc1); R(g, X + 10, Y + 2, 10, 2, C.kosc2); R(g, X + 12, Y, 2, 2, C.kosc2) },
    s(g, x, y) { const X = x * T + 14, Y = (y + 1) * T - 4; R(g, X - 2, Y - 2, 12, 4, SH); R(g, X, Y - 36, 4, 36, C.deska[1]); R(g, X - 8, Y - 34, 28, 10, C.deska[4]); R(g, X - 8, Y - 26, 28, 2, C.deska[2]); R(g, X + 20, Y - 32, 4, 6, C.deska[4]); R(g, X - 4, Y - 31, 18, 2, C.deska[0]) },
    M(g, x, y) { const X = x * T + 16, Y = (y + 1) * T - 4; R(g, X - 10, Y - 2, 26, 6, SH); kamien(g, X - 10, Y - 2, 6, 4, 77); kamien(g, X + 10, Y - 1, 5, 3, 78);
      R(g, X - 8, Y - 44, 16, 44, C.skala[3]); R(g, X - 8, Y - 44, 4, 44, C.skala[4]); R(g, X + 4, Y - 44, 4, 44, C.skala[1]); R(g, X - 6, Y - 48, 12, 4, C.skala[4]);
      R(g, X - 2, Y - 38, 4, 14, C['skala-rysa']); R(g, X - 6, Y - 32, 12, 3, C['skala-rysa']); R(g, X - 8, Y - 8, 16, 8, C.mech1); R(g, X - 4, Y - 12, 4, 4, C.mech2) },
    c(g, x, y) { const a = hsh(x, y, 4), X = x * T + 4 + a % 6, Y = y * T + 8; R(g, X - 2, Y + 18, 26, 5, SH);
      if (a % 3 === 0) { R(g, X, Y + 8, 22, 12, C.deska[3]); R(g, X, Y + 8, 22, 3, C.deska[4]); R(g, X + 2, Y + 2, 4, 14, C.deska[2]); R(g, X + 14, Y + 4, 10, 4, C.deska[3]); R(g, X + 6, Y + 12, 4, 4, C.towar1); R(g, X + 12, Y + 14, 4, 4, C.towar2) }
      else { R(g, X, Y, 22, 20, C.deska[3]); R(g, X, Y, 22, 6, C.deska[4]); R(g, X, Y + 12, 22, 2, C.deska[1]); R(g, X, Y, 2, 20, C.deska[1]); R(g, X + 20, Y, 2, 20, C.deska[1]) } },
    w(g, x, y, X = x * T + 16, Y = y * T + 18, plasko = true) { const rx = 14, ry = plasko ? 8 : 14; R(g, X - rx + 2, Y + ry - 2, rx * 2, 4, SH);
      for (let a = 0; a < 24; a++) { const t = a / 24 * Math.PI * 2; R(g, X + Math.cos(t) * rx - 2, Y + Math.sin(t) * ry - 2, 4, 4, a < 12 ? C.deska[2] : C.deska[4]) }
      for (let a = 0; a < 4; a++) { const t = a / 4 * Math.PI; R(g, X + Math.cos(t) * rx * .55 - 1, Y + Math.sin(t) * ry * .55 - 1, 3, 3, C.deska[1]); R(g, X - Math.cos(t) * rx * .55 - 1, Y - Math.sin(t) * ry * .55 - 1, 3, 3, C.deska[1]) }
      R(g, X - 3, Y - 3, 6, 6, C.deska[0]) },
    W(g, x, y) { const X = x * T, Y = y * T; R(g, X + 6, Y + 52, 92, 10, SH);
      R(g, X + 4, Y + 10, 86, 40, C.deska[2]); for (let i = 0; i < 5; i++) R(g, X + 4, Y + 10 + i * 8, 86, 2, C.deska[i % 2 ? 0 : 3]);
      R(g, X + 4, Y + 10, 86, 3, C.deska[4]); R(g, X + 16, Y + 6, 6, 46, C.os); R(g, X + 68, Y + 6, 6, 46, C.os);
      R(g, X + 90, Y + 26, 18, 4, C.deska[1]); R(g, X + 104, Y + 18, 4, 14, C.deska[1]);
      REK.w(g, 0, 0, X + 19, Y + 4, false);
      kepa(g, X + 40, Y + 56, 26, 9, C.plotno, 31); R(g, X + 30, Y + 54, 14, 2, C['plotno-rysa']); R(g, X + 50, Y + 58, 10, 2, C['plotno-rysa']);
      R(g, X + 22, Y + 60, 4, 4, C.towar1); R(g, X + 64, Y + 58, 4, 4, C.towar2); R(g, X + 8, Y + 58, 4, 4, C.towar3) },
    h(g, x, y) { const X = x * T + 4, Y = y * T + 10, c = C.kon, d = C['kon-ciemny']; R(g, X + 2, Y + 20, 30, 4, SH);
      R(g, X + 4, Y + 4, 20, 10, c); R(g, X + 4, Y + 4, 20, 3, C['kon-jasny']); R(g, X + 4, Y + 14, 3, 8, d); R(g, X + 9, Y + 14, 3, 8, c); R(g, X + 18, Y + 14, 3, 8, d); R(g, X + 22, Y + 14, 3, 8, c);
      R(g, X + 22, Y, 4, 8, c); R(g, X + 24, Y - 2, 8, 5, c); R(g, X + 30, Y, 3, 3, C.czern); R(g, X + 22, Y - 2, 3, 6, C.czern); R(g, X + 1, Y + 5, 3, 9, C.czern);
      R(g, X + 34, Y + 2, 2, 18, C.deska[1]); R(g, X + 30, Y + 2, 4, 1, C.plotno[1]) },
    // v63: rekwizyty lasu, młyna, łąk i strażnicy
    p(g, x, y) { const X = x * T, Y = (y + 1) * T; R(g, X, Y - 3, T + 2, 5, SH); for (let i = 0; i < 4; i++) { const h = 34 + hsh(x * 4 + i, y, 8) % 7, px = X + i * 8; R(g, px, Y - h, 8, h, C.deska[1 + (i + x) % 3]); R(g, px, Y - h, 2, h, C.deska[4]); R(g, px + 2, Y - h - 4, 4, 4, C.deska[3]); R(g, px + 7, Y - h + 2, 1, h - 2, C.deska[0]) } R(g, X, Y - 24, T, 3, C.deska[0]); R(g, X, Y - 10, T, 3, C.deska[0]) },
    n(g, x, y) { const X = x * T + 16, Y = (y + 1) * T; R(g, X - 26, Y - 4, 58, 8, SH); for (let j = 0; j < 12; j++) { const w = 4 + j * 4; R(g, X - w / 2 - 2, Y - 48 + j * 4, w + 4, 4, C.plotno[j % 4 === 3 ? 1 : 2]); R(g, X - w / 2 - 2, Y - 48 + j * 4, Math.ceil(w / 2), 4, C.plotno[j % 4 === 3 ? 2 : 3]) }
      for (let j = 0; j < 7; j++) R(g, X - 1 - j, Y - 28 + j * 4, 3 + j * 2, 4, C.jama); R(g, X - 3, Y - 54, 2, 8, C.deska[0]); R(g, X + 2, Y - 54, 2, 8, C.deska[0]) },
    F(g, x, y) { const X = x * T + 16, Y = (y + 1) * T - 8; R(g, X - 14, Y + 1, 30, 5, SH); for (let a = 0; a < 8; a++) { const t = a / 8 * Math.PI * 2; kamien(g, X + Math.cos(t) * 13, Y - 2 + Math.sin(t) * 7, 4, 3, a + 40) } R(g, X - 9, Y - 4, 18, 4, C.pien); R(g, X - 6, Y - 6, 12, 3, C.deska[1]); ogien(g, X, Y, 0) },
    S(g, x, y) { const X = x * T + 16, Y = (y + 1) * T - 3; R(g, X - 14, Y - 2, 32, 6, SH); for (let j = 0; j < 8; j++) { const w = [8, 14, 20, 24, 28, 28, 28, 26][j]; for (let i = 0; i < w; i += 4) { const n = rr(X + i, j, 61); R(g, X - w / 2 + i, Y - 32 + j * 4, 4, 4, C.snop[n < .25 ? 0 : n < .7 ? 1 : 2]) } } R(g, X - 1, Y - 38, 2, 8, C.deska[1]) },
    z(g, x, y) { const X = x * T + 4, Y = (y + 1) * T - 2; for (let i = 0; i < 9; i++) { const a = hsh(x * 9 + i, y, 62), h = 14 + a % 14; R(g, X + i * 3, Y - h, 1, h, C.trzcina); if (a % 3 === 0) R(g, X + i * 3 - 1, Y - h - 4, 3, 6, C.palka) } },
    l(g, x, y) { const X = x * T + 12, Y = y * T; R(g, X + 2, Y, 8, T + 4, SH); R(g, X, Y - 6, 6, T + 6, C.deska[2]); R(g, X, Y - 6, 2, T + 6, C.deska[4]); R(g, X - 2, Y + 8, 10, 6, C.deska[3]); R(g, X - 2, Y + 14, 10, 8, C.deska[1]) },
    e(g, x, y) { const X = x * T + 16, Y = (y + 1) * T - 5; R(g, X - 10, Y - 1, 24, 5, SH); R(g, X - 9, Y - 11, 18, 11, C.pien); R(g, X - 9, Y - 13, 18, 5, C['pien-sloj']); R(g, X - 4, Y - 12, 8, 2, C.pien); R(g, X - 12, Y - 3, 4, 3, C.pien); R(g, X + 9, Y - 4, 4, 4, C.mech1) }
  };
  function ogien(g, X, Y, t) { const f = Math.floor(t * 7) % 3; R(g, X - 6, Y - 12 - f, 12, 10 + f, C.ogien[0]); R(g, X - 4 + f, Y - 18 - f * 2, 6, 14, C.ogien[1]); R(g, X - 2, Y - 11, 5, 8, C.ogien[2]) }
  M.ogien = ogien;
  // koło młyńskie stoi bokiem do nurtu: widać łopatki, t przesuwa je w dół
  function kolo(g, X, Y, t) { const o = Math.floor(t * 9) % 12; R(g, X - 2, Y, 22, 84, C.deska[0]); for (let j = -12; j < 84; j += 12) { const yy = Math.max(0, j + o), h = Math.min(6, 84 - yy, j + o + 6); if (h > 0) { R(g, X, Y + yy, 18, h, C.deska[3]); R(g, X, Y + yy, 18, Math.min(2, h), C.deska[4]) } } R(g, X + 6, Y + 2, 6, 80, C.deska[1]) }
  M.kolo = kolo;
  M.mal = { kepa, drzewo, sosna, kamien, szum, pick, rr, C }; // używa też gra łowiecka (forage-v43.js)
  const obrazDomu = (g, b, o) => { const d = V41.dom({ bays: b.w, rows: b.h, ...o }), X = b.x * T, Y = (b.y + b.h) * T - d.h; R(g, X + 8, (b.y + b.h) * T - 6, b.w * T + 6, 14, SH); g.drawImage(d.c, X + d.ox, Y + d.oy) };
  const BUD = {
    dom(g, b) { obrazDomu(g, b, b.dom) },
    mlyn(g, b) { obrazDomu(g, b, b.dom); const X = b.x * T - 20, Y = (b.y + b.h) * T - 88; kolo(g, X, Y, 0); R(g, X + 16, Y + 36, 12, 8, C.deska[0]); M.koloXY = [X, Y] },
    wieza(g, b) { const X = b.x * T + 16, W = b.w * T - 32, Y = (b.y + b.h) * T, H = 150; R(g, X - 2, Y - 8, W + 26, 16, SH);
      for (let j = 0; j < H; j += 8) for (let i = 0; i < W; i += 16) { const o = (j / 8 % 2) * 8, n = rr(i + o, j, 63), x0 = X + Math.min(W, i + o), w = Math.min(16, W - i - o); if (w > 0) { R(g, x0, Y - H + j, w, 8, C.skala[(i < 24 ? 3 : i > W - 32 ? 1 : 2) + (n > .8 ? 1 : 0)]); R(g, x0, Y - H + j + 7, w, 1, C.skala[0]); R(g, x0 + w - 1, Y - H + j, 1, 8, C.skala[0]) } if (o && !i) R(g, X, Y - H + j, 8, 7, C.skala[3]) }
      for (const [a, c] of [[W / 2 - 4, 60], [18, 96], [W - 26, 96]]) { R(g, X + a - 2, Y - c - 2, 12, 24, C.skala[0]); R(g, X + a, Y - c, 8, 20, C.jama) }
      R(g, X + W / 2 - 15, Y - 42, 30, 42, C.skala[0]); R(g, X + W / 2 - 12, Y - 38, 24, 38, C.deska[1]); for (let i = 0; i < 4; i++) R(g, X + W / 2 - 12 + i * 6, Y - 38, 1, 38, C.deska[0]); R(g, X + W / 2 - 12, Y - 28, 24, 3, C.skala[1]); R(g, X + W / 2 - 12, Y - 12, 24, 3, C.skala[1]);
      const G = Y - H; R(g, X - 14, G - 6, W + 28, 10, C.deska[0]); R(g, X - 12, G - 34, W + 24, 30, C.deska[2]); for (let i = 0; i < W + 24; i += 8) R(g, X - 12 + i, G - 34, 1, 30, C.deska[0]); R(g, X - 12, G - 34, W + 24, 3, C.deska[4]); R(g, X + 4, G - 26, W - 8, 10, C.jama); for (let i = 20; i < W - 8; i += 24) R(g, X + i, G - 26, 4, 10, C.deska[3]);
      for (let j = 0; j < 11; j++) { const w = 8 + (W + 40) * j / 10, yy = G - 78 + j * 4; R(g, X + W / 2 - w / 2, yy, w, 4, C.dach[j % 3]); R(g, X + W / 2 - w / 2, yy, w * .45, 4, C.dach[1 + j % 3]) } R(g, X - 20, G - 34, W + 40, 2, C.dach[0]);
      R(g, X + W / 2 - 1, G - 104, 3, 28, C.deska[1]); R(g, X + W / 2 + 2, G - 102, 22, 12, C.towar1); R(g, X + W / 2 + 2, G - 98, 22, 3, C.plotno[3]); R(g, X + 4, Y - 8, 12, 8, C.mech1); R(g, X + W - 20, Y - 14, 12, 6, C.mech2) }
  };
  // v68: mur zamku z bramą między dwiema basztami; za murem wieża mieszkalna
  const mur = (g, x, y, w, h, zab = 24) => {
    for (let j = 0; j < h; j += 8) for (let i = -8; i < w; i += 16) { const o = (j / 8 % 2) * 8, a = Math.max(0, i + o), z = Math.min(w, i + o + 16); if (z <= a) continue; const n = rr(x + i + o, y + j, 63); R(g, x + a, y + j, z - a, 8, C.skala[n < .3 ? 2 : n < .8 ? 3 : 4]); R(g, x + a, y + j + 7, z - a, 1, C.skala[1]); R(g, x + a, y + j, 1, 8, C.skala[1]) }
    R(g, x + w - 6, y, 6, h, 'rgba(20,24,36,.22)');
    for (let i = 0; i < w - 6; i += zab) { R(g, x + i, y - 14, 14, 14, C.skala[3]); R(g, x + i, y - 14, 14, 3, C.skala[5]); R(g, x + i + 11, y - 11, 3, 11, C.skala[1]) }
    R(g, x, y, w, 3, C.skala[5]) };
  const dachStozek = (g, cx, y, w, h) => { for (let j = 0; j < h; j += 4) { const s = 4 + w * j / h; R(g, cx - s / 2, y + j, s, 4, C.dach[(j >> 2) % 3]); R(g, cx - s / 2, y + j, s * .4, 4, C.dach[1 + (j >> 2) % 3]) } R(g, cx - 1, y - 20, 3, 22, C.deska[1]); R(g, cx + 2, y - 20, 18, 10, C.towar1) };
  const okno = (g, x, y) => { R(g, x - 2, y - 2, 12, 24, C.skala[0]); R(g, x, y, 8, 20, C.jama) };
  BUD.brama = (g, b) => { const X = b.x * T, W = b.w * T, Y = (b.y + b.h) * T, cx = X + W / 2;
    R(g, X, Y - 8, W, 18, SH);
    mur(g, cx - 200, Y - 170, 96, 120); okno(g, cx - 176, Y - 146); okno(g, cx - 140, Y - 146);
    mur(g, cx + 120, Y - 150, 64, 100); dachStozek(g, cx + 152, Y - 196, 76, 44);
    mur(g, X, Y - 84, W, 84);
    for (let i = 28; i < W; i += 96) if (Math.abs(X + i - cx) > 110) R(g, X + i, Y - 58, 4, 18, C.jama);
    R(g, cx - 48, Y - 104, 96, 104, C.skala[2]); mur(g, cx - 48, Y - 104, 96, 104);
    for (const x of [cx - 100, cx + 44]) { R(g, x - 2, Y - 8, 64, 14, SH); mur(g, x, Y - 136, 56, 136, 21); okno(g, x + 24, Y - 108); R(g, x + 4, Y - 8, 12, 8, C.mech1); R(g, x + 38, Y - 12, 10, 6, C.mech2) }
    R(g, cx - 34, Y - 66, 68, 66, C.skala[0]); R(g, cx - 28, Y - 72, 56, 6, C.skala[0]);
    R(g, cx - 30, Y - 62, 60, 62, C.deska[1]); R(g, cx - 24, Y - 66, 48, 4, C.deska[1]);
    for (let i = 0; i < 60; i += 10) R(g, cx - 30 + i, Y - 64, 2, 64, C.deska[0]);
    for (const y of [50, 22]) R(g, cx - 30, Y - y, 60, 5, C.skala[1]); R(g, cx - 1, Y - 66, 3, 66, C.jama); R(g, cx - 10, Y - 34, 4, 8, C.skala[4]); R(g, cx + 7, Y - 34, 4, 8, C.skala[4]);
    for (const x of [cx - 80, cx + 64]) { R(g, x, Y - 78, 18, 40, C.towar1); R(g, x, Y - 78, 18, 3, C.deska[0]); R(g, x + 7, Y - 72, 4, 26, C.plotno[3]); R(g, x + 3, Y - 64, 12, 4, C.plotno[3]) } };
  const kopiec = (g, x, y) => { const X = x * T + 16, Y = (y + 1) * T - 6; R(g, X - 22, Y - 2, 46, 6, SH); kepa(g, X, Y - 8, 22, 10, C.kopiec, 11);
    for (let i = 0; i < 6; i++) { const a = hsh(x, y, 30 + i); kamien(g, X - 20 + i * 8, Y - 2 + (a % 3) - 1, 4, 3, a) }
    R(g, X - 2, Y - 34, 5, 26, C.deska[1]); R(g, X - 10, Y - 28, 21, 5, C.deska[2]); R(g, X - 10, Y - 28, 21, 2, C.deska[4]) };
  function kwiatki(g, x, y, seed) { for (let i = 0; i < 7; i++) { const a = hsh(x, y, seed + i), px = x - 12 + (a % 24), py = y - 14 + ((a >>> 6) % 14); if (ZY) ZY.kepka(Math.floor(x / T), Math.floor(y / T), px, py, 3, 3, true); R(g, px + 1, py + 2, 1, 3, C['trawa-ciemna']); R(g, px, py, 3, 3, C.kwiat[(a >>> 12) % 6]) } }
  // --- układ: przeszkody + elementy w kolejności głębi ---
  const obs = [], ents = [], wBudynku = new Set(), add = (y, fn) => ents.push({ y, fn }), blok = (x, y) => obs.push({ x, y, type: 'v41k' });
  const wozy = new Set(); const zajK = []; // v84: pola pod drzewami i rekwizytami (wiatr-v84.js)
  M.ogniska = [];
  for (const b of plan.budynki || []) { obs.push({ x: b.x, y: b.y, w: b.w, h: b.h, type: b.type, ...(b.hut43 ? { hut43: true } : {}) }); add((b.y + b.h) * T, g => BUD[b.rys](g, b));
    for (let j = 0; j < b.h; j++) for (let i = 0; i < b.w; i++) wBudynku.add((b.x + i) + ',' + (b.y + j)) }
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const s = ch(x, y), z = zone[y][x];
    if (z === 'void' || z === 'water') { blok(x, y); continue }
    if (wBudynku.has(x + ',' + y)) continue;
    if (s === 'K') { M.kopiec = { x, y }; continue }
    if (s === 'W') { blok(x, y); zajK.push(x, y); if (!wozy.size) { wozy.add(1); add((y + 2) * T, g => REK.W(g, x, y)) } continue }
    if (REK[s]) { blok(x, y); zajK.push(x, y); if (s === 'o') obs[obs.length - 1].skala = 1; if (s === 'F') M.ogniska.push([x * T + 16, (y + 1) * T - 8]); add((y + 1) * T - (s === 'k' ? 6 : 2), g => REK[s](g, x, y)); if (s === 'M') M.kamien = { x, y }; continue }
    if (z && z !== 'meadow') continue;
    const r = rr(x, y, 22), k = rr(x, y, 23), podDroga = isRoad(x, y + 1) || isRoad(x, y);
    const drz = (rodz, kk) => { blok(x, y); zajK.push(x, y); const px = x * T + 16 + (hsh(x, y, 2) % 9) - 4, py = (y + 1) * T - 2 - (hsh(x, y, 3) % 6);
      add(py, rodz === 'sosna' ? g => sosna(g, px, py, kk) : g => drzewo(g, px, py, kk, rodz === 'brzoza')) };
    if (s === 'T') { if (!podDroga && r < .9) drz(k < .55 ? 'sosna' : k < .9 ? 'dab' : 'brzoza', .95 + k * .25); continue }
    if (s === 't') { if (r < .55) drz(k < .7 ? 'brzoza' : 'dab', .9 + k * .2); continue }
    if (s === 'i') { drz('dab', .95); continue }
    const rim = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => !land(x + a, y + b));
    let p = rim ? .16 : .012; if (podDroga || z === 'meadow' || s !== '.' || plan.wolne(x, y)) p = 0;
    if (r < p) drz(k < .5 ? 'brzoza' : k < .8 ? 'dab' : 'sosna', .85 + k * .25);
    else if (!z && !podDroga && hsh(x, y, 34) % 29 === 0) add((y + 1) * T - 4, g => kwiatki(g, x * T + 16, (y + 1) * T - 4, 50));
  }
  M.obs = obs;
  M.bake = () => { ZY = M.zycie = window.Wiatr84 ? Wiatr84.zbior(MW, MH) : null;
    if (ZY) { for (let i = 0; i < zajK.length; i += 2) ZY.zajete(zajK[i], zajK[i + 1]); for (const o of obs) if (o.type !== 'v41k') for (let j = 0; j < (o.h || 1); j++) for (let i = 0; i < (o.w || 1); i++) ZY.zajete(o.x + i, o.y + j, 4) } const c = document.createElement('canvas'); c.width = MW * T; c.height = MH * T; const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) { const z = zone[y][x];
      if (z === 'void') pustka(g, x, y); else if (z === 'water') woda(g, x, y); else if (z === 'field') pole(g, x, y); else if (z === 'meadow') laka(g, x, y);
      else if (z === 'bridge') most(g, x, y); else { trawa(g, x, y); if (z === 'road') droga(g, x, y, false); else if (z === 'path') droga(g, x, y, true) } }
    for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) rant(g, x, y);
    ents.slice().sort((a, b) => a.y - b.y).forEach(e => e.fn(g));
    g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(255,176,96,.45)'; g.fillRect(0, 0, MW * T, MH * T); g.restore();
    ZY = null; return c };
  M.rysujKopiec = (g) => { if (M.kopiec) kopiec(g, M.kopiec.x, M.kopiec.y) };
  return M;
}

// ---------- plany krain: nazwy, wyjścia, start ----------
const PLAN = {
  road1: { tekst: MAPY.plansza1, name: 'Wilczy trakt', exits: [{ x: 54, y: 14, to: 'road3', tx: 2, ty: 14, label: 'Kamienny zakręt' }],
    start: { x: 3, y: 18 }, wolne: (x, y) => x <= 4 && y >= 16 && y <= 20 },
  road3: { tekst: MAPY.plansza2, name: 'Kamienny zakręt', exits: [{ x: 1, y: 14, to: 'road1', tx: 53, ty: 14, label: 'Wilczy trakt' }, { x: 46, y: 18, to: 'village', tx: 2, ty: 23, label: 'Brzeziny' }, { x: 20, y: 1, to: 'forest', tx: 16, ty: 45, label: 'Las zbójców' }],
    start: { x: 3, y: 14 }, wolne: () => false }
};
const CACHE = {};
function kraina(id) { if (CACHE[id] && CACHE[id].tekst === PLAN[id].tekst) return CACHE[id]; // tekst może się zmienić po zadaniu (woz-v78.js)
  if (!C) C = kolory(); const M = budujMape(PLAN[id].tekst); maluj(M, PLAN[id]); M.tekst = PLAN[id].tekst; return CACHE[id] = M }

const KR = {
  PLAN, kraina,
  rev: 58,
  // przebudowa mapy w stanie (nowa gra i stare zapisy)
  apply(m, id) {
    const M = kraina(id), p = PLAN[id];
    m.kr = id; m.krRev = KR.rev; m.w = M.MW; m.h = M.MH; m.name = p.name; delete m.layout33; delete m.previousSize33;
    m.obstacles = M.obs.map(o => ({ ...o }));
    const stare = Object.fromEntries((m.exits || []).map(e => [e.to, e]));
    m.exits = p.exits.map(e => ({ ...(stare[e.to] || {}), ...e }));
    m.enemies = (m.enemies || []).filter(e => !KR.blokuje(m, e.x, e.y));
    m.drops = (m.drops || []).filter(d => !KR.blokuje(m, d.x, d.y));
    m.npcs = (m.npcs || []).filter(n => !KR.blokuje(m, n.x, n.y));
    return m;
  },
  blokuje(m, x, y) { return x < 1 || y < 1 || x > m.w - 2 || y > m.h - 2 || m.obstacles.some(o => o.x === x && o.y === y) },
  // najbliższe wolne pole (po prologu bohater może stać tam, gdzie dawniej był las)
  wolne(m, x, y) { for (let d = 0; d < 12; d++) for (let dy = -d; dy <= d; dy++) for (let dx = -d; dx <= d; dx++) { if (Math.max(Math.abs(dx), Math.abs(dy)) !== d) continue; if (!KR.blokuje(m, x + dx, y + dy)) return { x: x + dx, y: y + dy } } return PLAN[m.kr].start },
  kopiec(id) { const M = kraina(id); return M.kopiec },
  zona(id, x, y) { const M = kraina(id); return (M.zone[y] && M.zone[y][x]) ?? 'void' },
  kamien(id) { return kraina(id).kamien },
  ground(c, xmin, ymin, xmax, ymax) {
    const m = map(), M = kraina(m.kr);
    if (!M.img) for (const k in CACHE) { CACHE[k].img = null } // w pamięci zostaje obraz tylko jednej krainy (duże płótna)
    const img = M.img || (M.img = M.bake());
    if (!M.tlo) { // kolor pustki po ciepłym filtrze: próbka z rogu mapy (róg zawsze jest pustką)
      const d = img.getContext('2d').getImageData(2, 2, 1, 1).data; M.tlo = 'rgb(' + d[0] + ',' + d[1] + ',' + d[2] + ')' }
    c.fillStyle = M.tlo; c.fillRect(xmin * T, ymin * T, (xmax - xmin + 1) * T, (ymax - ymin + 1) * T);
    const x0 = Math.max(0, xmin * T), y0 = Math.max(0, ymin * T), x1 = Math.min(M.MW * T, (xmax + 1) * T), y1 = Math.min(M.MH * T, (ymax + 1) * T);
    if (x1 > x0 && y1 > y0) c.drawImage(img, x0, y0, x1 - x0, y1 - y0, x0, y0, x1 - x0, y1 - y0);
    if (M.zycie && window.Wiatr84) Wiatr84.ground(c, img, M.zycie, xmin, ymin, xmax, ymax); // v84: wiatr w trawie i drzewach
    if (M.kopiec && S.prologue && S.prologue.done) {
      if (!m.obstacles.some(o => o.type === 'v41kk')) m.obstacles.push({ x: M.kopiec.x, y: M.kopiec.y, type: 'v41kk' });
      M.rysujKopiec(c);
    }
  },
  // po zmianie motywu kolory czytamy na nowo
  odswiez() { C = null; for (const k in CACHE) delete CACHE[k] }
};
window.KR = KR;

// v58: nowa geografia. Wieś: zachód → Kamienny zakręt, wschód → młyn. Las Brunona: wejście od południa, z Kamiennego zakrętu.
function swiat58(ms) {
  const v = ms.village, mill = ms.mill, f = ms.forest;
  if (v && v.v41) {
    const ex = Object.fromEntries((v.exits || []).map(e => [e.to, e]));
    v.exits = [{ x: 1, y: 23, to: 'road3', tx: 45, ty: 18, label: 'Kamienny zakręt' }, { ...(ex.mill || {}), x: 46, y: 23, to: 'mill', tx: 2, ty: 12, label: 'Młyn' },
      ex.meadow, ex.capital].filter(Boolean);
  }
  if (mill) for (const e of mill.exits) if (e.to === 'village') { e.x = 1; e.y = 12; e.tx = 45; e.ty = 23 }
  if (f) {
    f.exits = f.exits.filter(e => e.to !== 'village' && e.to !== 'road3');
    f.exits.push({ x: 16, y: f.h - 2, to: 'road3', tx: 20, ty: 2, label: 'Kamienny zakręt' });
    f.obstacles = f.obstacles.filter(o => !(Math.abs(o.x - 16) <= 3 && o.y >= f.h - 6));
  }
}
KR.swiat58 = swiat58;

// nowe gry: makeMaps z world-1.js tworzy road1–3; podmieniamy road1 i road3, road2 znika
const _makeMaps = makeMaps;
makeMaps = function () { const ms = _makeMaps(); KR.apply(ms.road1, 'road1'); KR.apply(ms.road3, 'road3'); delete ms.road2; swiat58(ms); return ms };

// stare zapisy: przebuduj obie krainy, przenieś z road2, ustaw bohatera i konia na wolnych polach
function upgradeState58(st) {
  if (!st || !st.maps || !st.maps.road1 || !st.maps.road3) return;
  st.flags = st.flags || {};
  if (!st.flags.swiat58 && st.maps.village && st.maps.village.v41) { swiat58(st.maps); st.flags.swiat58 = 1 }
  if (st.maps.road1.krRev === KR.rev && st.maps.road3.krRev === KR.rev && !st.maps.road2) return;
  const pr = st.prologue || {};
  const gdzie = (map, x, y) => {
    if (map === 'road2') return pr.wolvesWon ? { map: 'road1', x: 40, y: 14 } : { map: 'road1', x: 17, y: 14 };
    if (map === 'road1') return pr.wolvesWon ? { map: 'road1', x: 40, y: 14 } : { map: 'road1', ...PLAN.road1.start };
    if (map === 'road3') return pr.done ? { map: 'road3', x: 30, y: 14 } : { map: 'road3', ...PLAN.road3.start };
    return null };
  const przenies = (o, mapKey) => { const cel = gdzie(o[mapKey], o.x, o.y); if (!cel) return; if (cel.map) o[mapKey] = cel.map; o.x = cel.x; o.y = cel.y };
  for (const id of ['road1', 'road3']) { KR.apply(st.maps[id], id); if (st.world && st.world.explored) delete st.world.explored[id] }
  if (st.world && st.world.explored) delete st.world.explored.road2;
  if (st.world && st.world.known) { delete st.world.known.road2; st.world.known.road1 = st.world.known.road1 || true }
  const mapa = st.map;
  if (mapa === 'road1' || mapa === 'road2' || mapa === 'road3') {
    const cel = gdzie(mapa); st.map = cel.map || mapa;
    const hero = st.master && st.master.alive && !pr.done ? st.master : st.p;
    if (hero) { hero.x = cel.x; hero.y = cel.y }
    if (st.p && hero !== st.p) { st.p.x = cel.x - 1; st.p.y = cel.y }
  }
  const h = st.p && st.p.horse;
  if (h && (h.map === 'road1' || h.map === 'road2' || h.map === 'road3')) { const cel = gdzie(h.map); if (cel.map) h.map = cel.map; h.x = cel.x; h.y = cel.y }
  delete st.maps.road2;
}
Hooks.wrap('upgradeState33', function (next, st) { next(st); upgradeState58(st) });
})();
