// ---------- Kraina prologu, szkic E0: rysowanie mapy tekstowej w stylu B ----------
// Wymaga: stylB-teren.js (teren, drzewa), mapy.js (window.MAPY z gen.py).
// Nic z gry: samodzielne zastępstwa R, hsh, shade, mk, PAL, zone.
const T = 32, K = 1;
let MW = 0, MH = 0, zone = [];
function hsh(x, y, s = 0) { let h = (Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 2147483647)) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return (h ^ (h >>> 16)) >>> 0 }
function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); const g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g] }
const R = (g, x, y, w, h, col) => { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(w)), Math.max(1, Math.round(h))) };
function shade(hex, k) { const n = parseInt(hex.slice(1), 16), c = [n >> 16, n >> 8 & 255, n & 255].map(v => Math.max(0, Math.min(255, Math.round(v * k)))); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join('') }
const PAL = { oak: {}, birch: {}, lime: {} };
const isRoad = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH && ['road', 'bridge'].includes(zone[y][x]);
const ZMAP = { ' ': 'void', '=': 'road', '-': 'path', '~': 'water', 'b': 'bridge', 'f': 'field', 'q': 'meadow' };
const r01 = (x, y, s) => hsh(x, y, s) / 4294967296;

// ---------- rekwizyty prologu (piksel 4 px, światło z lewej góry) ----------
const FL = ['#f2a0b8', '#fff2d8', '#f6d55c', '#e8706a', '#b9a0e8', '#ffffff'];
const SKALA = ['#5d6152', '#69705c', '#7a8169', '#8f957b', '#a7ab8f', '#bfc2a6'];
const DESKA = ['#4a3322', '#5b3f27', '#6b4a2e', '#7d5835', '#8f6a40'];
const SH = 'rgba(40,30,24,.28)';
function meadowTile(g, x, y) {
  grassTile(g, x, y);
  for (let i = 0; i < 5; i++) { const a = hsh(x, y, 120 + i), px = x * T + (a % 7) * 4 + 2, py = y * T + ((a >>> 5) % 7) * 4 + 2;
    if (a % 3) { R(g, px, py, 2, 4, '#4d8526'); R(g, px + 2, py - 2, 2, 4, '#a9d860') } else { R(g, px + 1, py + 2, 1, 3, '#4d8526'); R(g, px, py, 3, 3, FL[(a >>> 12) % FL.length]) } }
}
function stone(g, cx, cy, rx, ry, seed) { R(g, cx - rx + 4, cy + ry - 4, rx * 2, 6, SH); B_blob(g, cx, cy, rx, ry, SKALA, seed) }
function rockP(g, x, y) { const a = hsh(x, y, 9), X = x * T + 16 + (a % 7) - 3, Y = (y + 1) * T - 4; stone(g, X, Y - 14, 17 + a % 5, 15 + (a >>> 4) % 4, a); if (a % 2) stone(g, X + 14, Y - 4, 8, 6, a + 1); else stone(g, X - 14, Y - 2, 6, 5, a + 2) }
function logP(g, x, y) { const X = x * T, Y = y * T + 14; R(g, X - 2, Y + 12, T + 4, 5, SH); R(g, X, Y, T, 12, DESKA[2]); R(g, X, Y, T, 4, DESKA[3]); R(g, X, Y + 8, T, 4, DESKA[1]);
  if (hsh(x, y, 3) % 2) { R(g, X + T - 4, Y, 6, 12, '#c49a62'); R(g, X + T - 2, Y + 4, 2, 4, '#8f6a40') } R(g, X + 10, Y - 4, 4, 4, '#4d8526') }
function oakBig(g, x, y) { const X = x * T + 16, Y = (y + 1) * T - 2; R(g, X - 30, Y - 8, 80, 12, 'rgba(16,40,20,.3)'); R(g, X - 6, Y - 30, 12, 30, '#4a3322'); R(g, X - 2, Y - 28, 4, 26, '#5b3f27');
  R(g, X - 12, Y - 4, 24, 4, '#4a3322'); B_blob(g, X - 14, Y - 48, 22, 18, B_TP.oak, 5); B_blob(g, X + 14, Y - 46, 22, 18, B_TP.oak, 6); B_blob(g, X, Y - 66, 30, 22, B_TP.oak, 7) }
function moundP(g, x, y) { const X = x * T + 16, Y = (y + 1) * T - 6; R(g, X - 22, Y - 2, 46, 6, SH);
  B_blob(g, X, Y - 8, 22, 10, ['#5d4830', '#6c5538', '#7b6240', '#8a7048', '#9a8058'], 11);
  for (let i = 0; i < 6; i++) { const a = hsh(x, y, 30 + i); stone(g, X - 20 + i * 8, Y - 2 + (a % 3) - 1, 4, 3, a) }
  R(g, X - 2, Y - 34, 5, 26, '#5b3f27'); R(g, X - 10, Y - 28, 21, 5, '#6b4a2e'); R(g, X - 10, Y - 28, 21, 2, '#8f6a40') }
function denP(g, x, y) { const X = x * T + 16, Y = (y + 1) * T - 2; stone(g, X - 14, Y - 16, 16, 14, 21); stone(g, X + 16, Y - 14, 14, 12, 22); stone(g, X, Y - 28, 18, 12, 23);
  R(g, X - 8, Y - 16, 16, 12, '#1d1a17'); R(g, X - 6, Y - 18, 12, 2, '#1d1a17'); R(g, X - 18, Y, 8, 2, '#e9e3d0'); R(g, X - 16, Y - 2, 2, 6, '#e9e3d0'); R(g, X + 10, Y + 2, 10, 2, '#d8cfb8'); R(g, X + 12, Y, 2, 2, '#d8cfb8') }
function signP(g, x, y) { const X = x * T + 14, Y = (y + 1) * T - 4; R(g, X - 2, Y - 2, 12, 4, SH); R(g, X, Y - 36, 4, 36, '#5b3f27'); R(g, X - 8, Y - 34, 28, 10, '#8f6a40'); R(g, X - 8, Y - 26, 28, 2, '#6b4a2e'); R(g, X + 20, Y - 32, 4, 6, '#8f6a40'); R(g, X - 4, Y - 31, 18, 2, '#4a3322') }
function crateP(g, x, y) { const a = hsh(x, y, 4), X = x * T + 4 + a % 6, Y = y * T + 8; R(g, X - 2, Y + 18, 26, 5, SH);
  if (a % 3 === 0) { // rozbita
    R(g, X, Y + 8, 22, 12, DESKA[3]); R(g, X, Y + 8, 22, 3, DESKA[4]); R(g, X + 2, Y + 2, 4, 14, DESKA[2]); R(g, X + 14, Y + 4, 10, 4, DESKA[3]); R(g, X + 6, Y + 12, 4, 4, '#d9534a'); R(g, X + 12, Y + 14, 4, 4, '#e8c87c') }
  else { R(g, X, Y, 22, 20, DESKA[3]); R(g, X, Y, 22, 6, DESKA[4]); R(g, X, Y + 12, 22, 2, DESKA[1]); R(g, X, Y, 2, 20, DESKA[1]); R(g, X + 20, Y, 2, 20, DESKA[1]) } }
function wheelP(g, x, y, X = x * T + 16, Y = y * T + 18, flat = true) { const rx = 14, ry = flat ? 8 : 14; R(g, X - rx + 2, Y + ry - 2, rx * 2, 4, SH);
  for (let a = 0; a < 24; a++) { const t = a / 24 * Math.PI * 2; R(g, X + Math.cos(t) * rx - 2, Y + Math.sin(t) * ry - 2, 4, 4, a < 12 ? '#6b4a2e' : '#8f6a40') }
  for (let a = 0; a < 4; a++) { const t = a / 4 * Math.PI; R(g, X + Math.cos(t) * rx * .55 - 1, Y + Math.sin(t) * ry * .55 - 1, 3, 3, '#5b3f27'); R(g, X - Math.cos(t) * rx * .55 - 1, Y - Math.sin(t) * ry * .55 - 1, 3, 3, '#5b3f27') }
  R(g, X - 3, Y - 3, 6, 6, '#4a3322') }
function wagonP(g, x, y) { // wóz przewrócony na bok, spód skrzyni do oglądającego, płótno wysypane na południe
  const X = x * T, Y = y * T; R(g, X + 6, Y + 52, 92, 10, SH);
  R(g, X + 4, Y + 10, 86, 40, DESKA[2]); for (let i = 0; i < 5; i++) R(g, X + 4, Y + 10 + i * 8, 86, 2, DESKA[i % 2 ? 0 : 3]);
  R(g, X + 4, Y + 10, 86, 3, DESKA[4]); R(g, X + 16, Y + 6, 6, 46, '#3e2b1c'); R(g, X + 68, Y + 6, 6, 46, '#3e2b1c');
  R(g, X + 90, Y + 26, 18, 4, '#5b3f27'); R(g, X + 104, Y + 18, 4, 14, '#5b3f27'); // dyszel
  wheelP(g, 0, 0, X + 19, Y + 4, false); // koło sterczy w górę
  B_blob(g, X + 40, Y + 56, 26, 9, ['#a89a7c', '#c2b593', '#d8cdb0', '#e9e1cb', '#f3eedf'], 31); R(g, X + 30, Y + 54, 14, 2, '#7d705a'); R(g, X + 50, Y + 58, 10, 2, '#7d705a');
  R(g, X + 22, Y + 60, 4, 4, '#d9534a'); R(g, X + 64, Y + 58, 4, 4, '#e8c87c'); R(g, X + 8, Y + 58, 4, 4, '#8fc46a') }
function horseP(g, x, y) { const X = x * T + 4, Y = y * T + 10, c = '#7a4e2c', d = '#5b3a20'; R(g, X + 2, Y + 20, 30, 4, SH);
  R(g, X + 4, Y + 4, 20, 10, c); R(g, X + 4, Y + 4, 20, 3, '#8f6038'); R(g, X + 4, Y + 14, 3, 8, d); R(g, X + 9, Y + 14, 3, 8, c); R(g, X + 18, Y + 14, 3, 8, d); R(g, X + 22, Y + 14, 3, 8, c);
  R(g, X + 22, Y, 4, 8, c); R(g, X + 24, Y - 2, 8, 5, c); R(g, X + 30, Y, 3, 3, '#2a1f16'); R(g, X + 22, Y - 2, 3, 6, '#2a1f16'); R(g, X + 1, Y + 5, 3, 9, '#2a1f16');
  R(g, X + 34, Y + 2, 2, 18, '#5b3f27'); R(g, X + 30, Y + 2, 4, 1, '#c2b593') }

function mileP(g, x, y) { // kamień milowy: słup z ciosanego kamienia, znak wyryty, mech u podstawy (pod szybką podróż)
  const X = x * T + 16, Y = (y + 1) * T - 4; R(g, X - 10, Y - 2, 26, 6, SH); stone(g, X - 10, Y - 2, 6, 4, 77); stone(g, X + 10, Y - 1, 5, 3, 78);
  R(g, X - 8, Y - 44, 16, 44, '#8f957b'); R(g, X - 8, Y - 44, 4, 44, '#a7ab8f'); R(g, X + 4, Y - 44, 4, 44, '#69705c'); R(g, X - 6, Y - 48, 12, 4, '#a7ab8f');
  R(g, X - 2, Y - 38, 4, 14, '#4a4e40'); R(g, X - 6, Y - 32, 12, 3, '#4a4e40'); R(g, X - 8, Y - 8, 16, 8, '#5a8b3d'); R(g, X - 4, Y - 12, 4, 4, '#73ad38') }
// ---------- budowa planszy z tekstu ----------
function rysuj(txt, opt = {}) {
  const A = txt.split('\n'); MH = A.length; MW = Math.max(...A.map(r => r.length));
  zone = A.map(r => Array.from({ length: MW }, (_, x) => ZMAP[r[x] ?? ' '] ?? ''));
  const ch = (x, y) => (A[y] || '')[x] ?? ' ', isVoid = (x, y) => x < 0 || y < 0 || x >= MW || y >= MH || zone[y][x] === 'void';
  const [c, g] = mk(MW * T, MH * T);
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const z = zone[y][x];
    if (z === 'void') { voidTile(g, x, y); continue }
    if (z === 'water') { waterTile(g, x, y); continue }
    if (z === 'field') { fieldTile(g, x, y); continue }
    if (z === 'meadow') { meadowTile(g, x, y); continue }
    grassTile(g, x, y);
    if (z === 'road' || z === 'bridge') dirtTile(g, x, y); else if (z === 'path') pathTile(g, x, y);
    if (z === 'bridge') { R(g, x * T, y * T, T, T, '#7d5835'); for (let i = 0; i < 8; i++) R(g, x * T + i * 4, y * T, 1, T, '#5b3f27') }
  }
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) rimTile(g, x, y);
  const ents = [], add = (yy, fn) => ents.push({ y: yy, fn });
  const tree = (x, y, kind, k) => { const px = x * T + 16 + (hsh(x, y, 2) % 9) - 4, py = (y + 1) * T - 2 - (hsh(x, y, 3) % 6);
    add(py, kind === 'pine' ? gg => pine(gg, px, py, k) : gg => treeK(gg, px, py, k, kind === 'birch' ? PAL.birch : PAL.oak)) };
  const PROP = { M: mileP, o: rockP, k: logP, D: oakBig, K: moundP, j: denP, s: signP, c: crateP, w: wheelP, h: horseP };
  const wag = new Set();
  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const s = ch(x, y);
    if (s === 'W') { if (!wag.size) { wag.add(1); add((y + 2) * T, gg => wagonP(gg, x, y)) } continue }
    if (PROP[s]) { add((y + 1) * T - (s === 'k' ? 6 : 2), gg => PROP[s](gg, x, y)); continue }
    if (zone[y][x] && zone[y][x] !== 'meadow') continue;
    const r = r01(x, y, 22), k = r01(x, y, 23), roadBelow = isRoad(x, y + 1) || isRoad(x, y);
    if (s === 'T') { if (!roadBelow && r < .9) tree(x, y, k < .55 ? 'pine' : k < .9 ? 'oak' : 'birch', .95 + k * .25); continue }
    if (s === 't') { if (r < .55) tree(x, y, k < .7 ? 'birch' : 'oak', .9 + k * .2); continue }
    if (s === 'i') { tree(x, y, 'oak', .95); continue }
    const rim = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => isVoid(x + a, y + b));
    let p = rim ? .16 : .012; if (roadBelow || zone[y][x] === 'meadow') p = 0;
    if (r < p) tree(x, y, k < .5 ? 'birch' : k < .8 ? 'oak' : 'pine', .85 + k * .25);
    else if (!zone[y][x] && !roadBelow && hsh(x, y, 34) % 29 === 0) add((y + 1) * T - 4, gg => B_flowers(gg, x * T + 16, (y + 1) * T - 4, 50));
  }
  ents.sort((a, b) => a.y - b.y).forEach(e => e.fn(g));
  // ciepły filtr jak w szkicu wsi (cozy)
  g.save(); g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(255,176,96,.45)'; g.fillRect(0, 0, MW * T, MH * T); g.restore();
  return c;
}
function B_flowers(g, x, y, seed) { for (let i = 0; i < 7; i++) { const a = hsh(x, y, seed + i), px = x - 12 + (a % 24), py = y - 14 + ((a >>> 6) % 14); R(g, px + 1, py + 2, 1, 3, '#4d8526'); R(g, px, py, 3, 3, FL[(a >>> 12) % FL.length]) } }
