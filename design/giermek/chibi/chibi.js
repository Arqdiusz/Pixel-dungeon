// Mini ludzik chibi rysowany kodem (piksel po pikselu, bez obrazków).
// API: rysujChibi(ctx, opcje, kierunek, tryb, klatka, x, y, skala)
//   opcje: {ubior, helm, tarcza, bron, skora, wlosy}
//     ubior:  tunika | gambeson | kolczuga | polplyta | plyta
//     helm:   brak | kapalin | szyszak | wielki
//     tarcza: brak | okragla | herbowa
//     bron:   brak | miecz | topor | bulawa | wlocznia
//     skora:  jasna | sniada | ciemna ; wlosy: blond | braz | czarne | rude
//   kierunek: przod | tyl | prawo | lewo ; tryb: chod | idle ; klatka 0..3
// Siatka 26×22, stopy na wierszu 17. Warstwy składane po kolei; warstwa z obrysem
// zostawia ciemną linię na tym, co leży pod nią, a całość dostaje obrys zewnętrzny.

const CH_W = 26, CH_H = 22, CH_OX = 4, CH_OY = 2;

const CH = {
  obrys: '#1e1a24',
  cien: 'rgba(24,18,32,0.38)',
  oko: '#2a1e2e',
  skora: { jasna: ['#f4c59c', '#d99c76'], sniada: ['#d9a070', '#b47a50'], ciemna: ['#9a6644', '#774a30'] },
  wlosy: { blond: ['#e6c873', '#b8943e'], braz: ['#8a5a30', '#62401f'], czarne: ['#40364a', '#2a2432'], rude: ['#c8642c', '#93451c'] },
  stal: ['#c3d0da', '#8e9fae', '#617283'],      // jasny, bazowy, ciemny
  kolcz: ['#9ea7b0', '#78818c'],
  drewno: ['#a06c3c', '#7a5030', '#5a3820'],
  pas: '#5a3a22', klamra: '#e0c060',
  zloto: '#d8b048',
  herb: ['#7a58a8', '#5c3f86', '#45306a'],
  ubiory: {
    tunika:   { tul: ['#6f8c4c', '#56703a'], rek: ['#6f8c4c', '#56703a'], noga: ['#6b4e36', '#523a28'], but: ['#4a3426', '#33241a'], dlon: null },
    gambeson: { tul: ['#d2bd92', '#ab966c'], rek: ['#d2bd92', '#ab966c'], noga: ['#6b4e36', '#523a28'], but: ['#4a3426', '#33241a'], dlon: null },
    kolczuga: { tul: 'kolcz', rek: 'kolcz', noga: ['#5b4a3e', '#45372d'], but: ['#4a3426', '#33241a'], dlon: ['#7a5a3a', '#5e432a'] },
    polplyta: { tul: 'plyta', rek: 'kolcz', noga: ['#5b4a3e', '#45372d'], but: ['#4a3426', '#33241a'], dlon: ['#7a5a3a', '#5e432a'] },
    plyta:    { tul: 'plyta', rek: 'stal', noga: 'stal', but: ['#617283', '#4a5866'], dlon: ['#8e9fae', '#617283'] },
  },
};

// ---------- warstwy ----------
function chWarstwa(obrys) { return { obrys, px: new Map() }; }
function chP(w, x, y, c) { w.px.set((x + CH_OX) + ',' + (y + CH_OY), c); }
function chR(w, x, y, ww, hh, c) { for (let j = 0; j < hh; j++) for (let i = 0; i < ww; i++) chP(w, x + i, y + j, c); }
function chLinia(w, x0, y0, x1, y1, c) {
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let e = dx + dy, pts = [];
  for (;;) { pts.push([x0, y0]); if (x0 === x1 && y0 === y1) break; const e2 = 2 * e; if (e2 >= dy) { e += dy; x0 += sx; } if (e2 <= dx) { e += dx; y0 += sy; } }
  pts.forEach((p, i) => chP(w, p[0], p[1], typeof c === 'function' ? c(i, pts.length) : c));
}

// kolor materiału w punkcie (x,y); prawy brzeg = cień
function chMat(m, x, y, brzeg) {
  if (m === 'kolcz') return (x + y) % 2 ? CH.kolcz[0] : CH.kolcz[1];
  if (m === 'stal' || m === 'plyta') return brzeg === 'L' ? CH.stal[0] : brzeg === 'P' ? CH.stal[2] : CH.stal[1];
  return brzeg === 'P' ? m[1] : m[0];
}

// ---------- głowa i hełmy ----------
function chGlowa(w, o, kier, hy) {
  const sk = CH.skora[o.skora] || CH.skora.jasna, wl = CH.wlosy[o.wlosy] || CH.wlosy.braz;
  const S = CH.stal, y0 = 3 + hy;
  const okragle = (x0, x1, ya, yb, c) => { for (let y = ya; y <= yb; y++) for (let x = x0; x <= x1; x++) {
    if ((y === ya || y === yb) && (x === x0 || x === x1)) continue; chP(w, x, y, typeof c === 'function' ? c(x, y) : c); } };
  // sh: 0 przód, +1 skos w prawo (¾), -1 skos w lewo (¾)
  const sh = kier === 'prawo' ? 1 : kier === 'lewo' ? -1 : 0;
  const przodem = kier !== 'tyl';
  const fa = sh > 0 ? 8 : sh < 0 ? 6 : 7, fb = fa + 5;           // kolumny twarzy
  const cienK = sh < 0 ? -1 : fb;
  const twarz = () => {
    okragle(6, 13, y0, y0 + 7, (x, y) => (x < fa || x > fb || y < y0 + 3) ? (x === 13 ? wl[1] : wl[0]) : (x === cienK ? sk[1] : sk[0]));
    for (let x = fa; x <= fb; x++) if (x !== 10 + sh) chP(w, x, y0 + 3, x === 13 ? wl[1] : wl[0]);   // grzywka
    for (const ex of [8 + sh, 11 + sh]) { chP(w, ex, y0 + 4, CH.oko); chP(w, ex, y0 + 5, CH.oko); }
  };
  const tyl = () => okragle(6, 13, y0, y0 + 7, (x) => x === 13 ? wl[1] : wl[0]);

  if (przodem) twarz(); else tyl();
  if (o.helm === 'brak') return;

  const stal = (x, y, xl, xp) => x <= xl ? S[0] : x >= xp ? S[2] : S[1];
  if (o.helm === 'kapalin') {
    for (let y = y0 - 1; y <= y0 + 2; y++) for (let x = 6; x <= 13; x++) {
      if (y === y0 - 1 && (x < 8 || x > 11)) continue;
      if (y === y0 && (x === 6 || x === 13)) continue;
      chP(w, x, y, (y === y0 && x <= 9) ? S[0] : stal(x, y, 7, 12));
    }
    for (let x = 4; x <= 15; x++) chP(w, x, y0 + 3, x <= 5 ? S[1] : S[2]);   // rondo
    if (przodem) { chP(w, 8 + sh, y0 + 4, CH.oko); chP(w, 11 + sh, y0 + 4, CH.oko); }
  } else if (o.helm === 'szyszak') {
    const rows = (y) => y === y0 - 1 ? [8, 11] : y === y0 ? [6, 13] : [5, 14];
    for (let y = y0 - 1; y <= y0 + 7; y++) { const [a, b] = rows(y); for (let x = a; x <= b; x++) {
      if (przodem && y >= y0 + 3 && x >= 7 + sh && x <= 12 + sh) continue;      // otwór na twarz
      chP(w, x, y, y === y0 + 2 ? S[2] : (y <= y0 + 1 && x <= 8 && x >= 6) ? S[0] : stal(x, y, 5, 14));
    } }
    if (przodem) chR(w, 9 + sh, y0 + 3, 2, 2, S[1]);                       // nosal
  } else if (o.helm === 'wielki') {
    const rows = (y) => y === y0 - 1 ? [7, 12] : y === y0 ? [6, 13] : [5, 14];
    for (let y = y0 - 1; y <= y0 + 8; y++) { const [a, b] = rows(y); for (let x = a; x <= b; x++)
      chP(w, x, y, (y <= y0 + 3 && x <= 7 && x >= 6) ? S[0] : stal(x, y, 5, 14)); }
    if (przodem) {
      chR(w, Math.max(6, 6 + sh), y0 + 4, 8 - Math.abs(sh), 1, CH.obrys);   // wizura w kształcie T
      chR(w, 9 + sh, y0 + 5, 2, 3, CH.obrys);
      chR(w, 8 + sh, y0 + 5, 1, 3, S[0]);
    } else {
      chR(w, 9, y0, 2, 8, S[0]);                                             // grzbiet z tyłu
    }
  }
}

// ---------- broń (dir = kierunek ostrza: -1 w lewo, +1 w prawo) ----------
function chBron(w, typ, hx, hy, dir, styl) {   // styl: poziom | nisko (ostrze w dół po skosie)
  const S = CH.stal, D = CH.drewno;
  if (styl === 'nisko' && typ !== 'wlocznia') {
    const P = (i, j, c) => chP(w, hx + i * dir, hy + j, c);
    if (typ === 'miecz') {
      P(-1, -1, CH.zloto); P(0, 0, D[1]); P(1, 0, CH.zloto); P(0, 1, CH.zloto);
      for (let i = 1; i <= 4; i++) P(i, i, S[0]);
      for (let i = 1; i <= 3; i++) P(i + 1, i, S[1]);
    } else if (typ === 'topor') {
      for (let i = -1; i <= 3; i++) P(i, i, D[0]);
      for (let k = 0; k <= 1; k++) for (let j = 2; j <= 4; j++) P(4 + k, j, k ? S[0] : S[1]);
    } else if (typ === 'bulawa') {
      for (let i = -1; i <= 2; i++) P(i, i, D[0]);
      for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) P(4 + a, 4 + c, (a === 0 && c === 0) ? S[0] : (a === 0 || c === 0) ? S[1] : S[2]);
    }
    return;
  }
  if (typ === 'miecz') {
    chP(w, hx - dir, hy, CH.zloto);                                          // głowica
    chP(w, hx, hy, D[1]);
    chR(w, hx + dir, hy - 1, 1, 3, CH.zloto);                                // jelec
    for (let i = 2; i <= 6; i++) { chP(w, hx + i * dir, hy - 1, S[0]); chP(w, hx + i * dir, hy, S[1]); }
    chP(w, hx + 7 * dir, hy, S[0]);
  } else if (typ === 'topor') {
    for (let i = -1; i <= 5; i++) chP(w, hx + i * dir, hy, i === 5 ? D[2] : D[0]);
    chR(w, hx + 4 * dir, hy - 2, 1, 2, S[2]); chP(w, hx + 4 * dir, hy + 1, S[2]);
    for (let y = hy - 3; y <= hy + 2; y++) chP(w, hx + 5 * dir, y, y === hy ? D[2] : S[1]);
    for (let y = hy - 3; y <= hy + 2; y++) chP(w, hx + 6 * dir, y, S[0]);
  } else if (typ === 'bulawa') {
    for (let i = -1; i <= 4; i++) chP(w, hx + i * dir, hy, D[0]);
    for (let j = -1; j <= 1; j++) for (let i = 5; i <= 7; i++) chP(w, hx + i * dir, hy + j, (i === 6 && j === 0) ? S[0] : (i === 6 || j === 0) ? S[1] : S[2]);
    chP(w, hx + 6 * dir, hy - 2, S[2]); chP(w, hx + 6 * dir, hy + 2, S[2]); chP(w, hx + 8 * dir, hy, S[2]);
  } else if (typ === 'wlocznia') {
    const [x0, y0, x1, y1] = [hx - dir, hy + 4, hx + 3 * dir, hy - 11];
    chLinia(w, x0, y0, x1, y1, (i, n) => i >= n - 3 ? (i === n - 1 ? S[0] : S[1]) : D[0]);
  }
}

// ---------- tarcza ----------
function chTarcza(w, typ, sx, sy, widok) {   // widok: przod | tyl | bok
  if (typ === 'brak') return;
  const S = CH.stal, D = CH.drewno, H = CH.herb;
  let ksztalt;
  if (widok === 'bok') ksztalt = typ === 'okragla' ? [[0, 1, 1], [1, 0, 1], [2, 0, 1], [3, 0, 1], [4, 0, 1], [5, 1, 1]] : [[0, 0, 1], [1, 0, 1], [2, 0, 1], [3, 0, 1], [4, 0, 1], [5, 1, 0]];
  else ksztalt = typ === 'okragla' ? [[0, -1, 1], [1, -2, 2], [2, -2, 2], [3, -2, 2], [4, -2, 2], [5, -1, 1]] : [[0, -2, 2], [1, -2, 2], [2, -2, 2], [3, -2, 2], [4, -1, 1], [5, 0, 0]];
  const pts = new Set();
  ksztalt.forEach(([dy, a, b]) => { for (let x = a; x <= b; x++) pts.add((sx + x) + ',' + (sy + dy)); });
  const brzeg = (x, y) => !(pts.has((x - 1) + ',' + y) && pts.has((x + 1) + ',' + y) && pts.has(x + ',' + (y - 1)) && pts.has(x + ',' + (y + 1)));
  pts.forEach(k => {
    const [x, y] = k.split(',').map(Number);
    let c;
    if (widok === 'tyl') c = y === sy + 2 ? D[2] : (x === sx - 2 || x === sx + 2 ? D[1] : D[0]);
    else if (typ === 'okragla') c = brzeg(x, y) ? S[2] : (x === sx && (y === sy + 2 || y === sy + 3) && widok === 'przod') ? S[0] : (x < sx ? D[0] : D[1]);
    else c = brzeg(x, y) ? (x <= sx ? S[1] : S[2]) : (x < sx ? H[0] : H[1]);
    chP(w, x, y, c);
  });
}

// ---------- składanie ----------
function chKlatka(o, kier, tryb, f) {
  const U = CH.ubiory[o.ubior] || CH.ubiory.tunika;
  const sk = CH.skora[o.skora] || CH.skora.jasna;
  const dlon = U.dlon || sk;
  const sh = kier === 'prawo' ? 1 : kier === 'lewo' ? -1 : 0;      // boki w ¾, bez odbicia lustrzanego
  const tylem = kier === 'tyl';
  const chod = tryb === 'chod';
  const b = chod ? (sh ? (f % 2 === 0 ? 1 : 0) : f % 2) : 0;      // przysiad przy stawianiu kroku
  const hb = chod ? b : [0, 0, 1, 1][f];                          // głowa (idle: oddech)
  const nogi = chWarstwa(false), tul = chWarstwa(false), rece = chWarstwa(false), glowa = chWarstwa(true);
  const bron = chWarstwa(true), tarcza = chWarstwa(true), dlonie = chWarstwa(false);
  const noga = (x, dol, ciemna, czubek) => {
    for (let y = 15 + b; y < dol; y++) for (let i = 0; i < 2; i++) chP(nogi, x + i, y, chMat(U.noga, x + i, y, ciemna ? 'P' : (i === 0 ? 'L' : '')));
    const c = ciemna ? U.but[1] : U.but[0];
    chP(nogi, x, dol, c); chP(nogi, x + 1, dol, c);
    if (czubek > 0) chP(nogi, x + 2, dol, c); else if (czubek < 0) chP(nogi, x - 1, dol, c);
  };

  // nogi
  if (!sh) {
    noga(8, 17 - (chod && f === 0 ? 1 : 0), false, 0);
    noga(10, 17 - (chod && f === 2 ? 1 : 0), true, 0);
  } else if (chod && f % 2 === 0) {      // krok po skosie: tylna noga wyżej i dalej, przednia niżej
    const [xt, xp] = sh > 0 ? (f === 0 ? [7, 11] : [10, 9]) : (f === 0 ? [11, 7] : [8, 9]);
    noga(xt, 16, true, sh); noga(xp, 17, false, sh);
  } else { noga(8, 17, sh > 0, sh); noga(10, 17, sh <= 0, sh); }

  // tułów, pas, ręce
  for (let y = 11 + b; y <= 13 + b; y++) for (let x = 7; x <= 12; x++)
    chP(tul, x, y, chMat(U.tul, x, y, x === 7 ? (sh > 0 ? 'P' : 'L') : x === 12 ? 'P' : ''));
  for (let x = 7; x <= 12; x++) chP(tul, x, 14 + b, CH.pas);
  if (!tylem) chP(tul, sh > 0 ? 11 : sh < 0 ? 8 : 10, 14 + b, CH.klamra);
  if (!tylem && o.ubior === 'tunika') { chP(tul, 9 + sh, 11 + b, sk[1]); chP(tul, 10 + sh, 11 + b, sk[1]); }
  for (const x of [6, 13]) {
    chP(rece, x, 11 + b, chMat(U.rek, x, 11 + b, x === 13 ? 'P' : 'L'));
    chP(rece, x, 12 + b, chMat(U.rek, x, 12 + b, x === 13 ? 'P' : 'L'));
    chP(dlonie, x, 13 + b, x === 13 ? dlon[1] : dlon[0]);
  }
  chGlowa(glowa, o, kier, hb);

  // tarcza w lewej ręce postaci, broń w prawej (bez zamiany rąk w żadnym kierunku)
  let L;
  if (tylem) {
    chTarcza(tarcza, o.tarcza, 4, 9 + b, 'tyl');
    chBron(bron, o.bron, 13, 13 + b, 1, 'poziom');
    L = [nogi, tul, rece, glowa, tarcza, bron, dlonie];
  } else if (sh < 0) {                   // ¾ w lewo: broń prowadzi, tarcza za ciałem
    chTarcza(tarcza, o.tarcza, 15, 10 + b, 'przod');
    chBron(bron, o.bron, 6, 13 + b, -1, 'poziom');
    L = [tarcza, nogi, tul, rece, glowa, bron, dlonie];
  } else {                               // przód i ¾ w prawo: tarcza z przodu
    chTarcza(tarcza, o.tarcza, sh > 0 ? 15 : 15, 9 + b, 'przod');
    chBron(bron, o.bron, 6, 13 + b, -1, sh > 0 ? 'nisko' : 'poziom');
    L = [nogi, tul, rece, glowa, tarcza, bron, dlonie];
  }

  // składanie z obrysem
  const buf = new Array(CH_W * CH_H).fill(null);
  const id = (x, y) => y * CH_W + x;
  for (const w of L) {
    if (w.obrys) w.px.forEach((c, key) => {
      const [x, y] = key.split(',').map(Number);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= CH_W || ny >= CH_H) continue;
        if (!w.px.has(nx + ',' + ny) && buf[id(nx, ny)]) buf[id(nx, ny)] = CH.obrys;
      }
    });
    w.px.forEach((c, key) => { const [x, y] = key.split(',').map(Number); if (x >= 0 && y >= 0 && x < CH_W && y < CH_H) buf[id(x, y)] = c; });
  }
  const out = buf.slice();
  for (let y = 0; y < CH_H; y++) for (let x = 0; x < CH_W; x++) {
    if (buf[id(x, y)]) continue;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx, ny = y + dy;
      if (nx >= 0 && ny >= 0 && nx < CH_W && ny < CH_H && buf[id(nx, ny)]) { out[id(x, y)] = CH.obrys; break; }
    }
  }
  return out;
}

const chCache = new Map();
function rysujChibi(ctx, o, kier, tryb, f, x, y, s) {
  const key = JSON.stringify([o.ubior, o.helm, o.tarcza, o.bron, o.skora, o.wlosy, kier, tryb, f]);
  let px = chCache.get(key);
  if (!px) { px = chKlatka(o, kier, tryb, f); chCache.set(key, px); }
  s = s || 1;
  // cień pod stopami
  const cx = x + (CH_OX + 10) * s, gy = y + (CH_OY + 17) * s;
  ctx.fillStyle = CH.cien;
  ctx.fillRect(cx - 5 * s, gy, 10 * s, s); ctx.fillRect(cx - 4 * s, gy + s, 8 * s, s);
  for (let j = 0; j < CH_H; j++) for (let i = 0; i < CH_W; i++) {
    const c = px[j * CH_W + i]; if (!c) continue;
    ctx.fillStyle = c; ctx.fillRect(x + i * s, y + j * s, s, s);
  }
}
