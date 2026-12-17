// P2 i P3 (MODEL-CIALA.md, sekcja 7): jedna siatka ciała w staniu i zwykłe skórowanie.
// P2: dla 4 postaci wzorcowych (PROPOZYCJE) i 3 skrajnych rzut siatki z przodu i z boku różni się od obrysu 2D najwyżej o 1 px:
//   tułów (bez piersi) od funkcji obrysu z modelu (szerokość, przód, tył z pośladkami), z piersiami szczyt = zMid + h,
//   nogi od obrysu z przodu (buildStandingLegsFrontPoints) i z boku (wzory z drawOrganicLegSide, z obrysem tułowia pod kroczem),
//   ręce od promieni z drawOrganicArm. Nie sprawdza obrysu sumy wszystkich części (ręce wystają poza tułów też w rysunku).
// P3: waga każdego wierzchołka sumuje się do 1 (i jest ≥ 0); skórowanie w spoczynku zwraca siatkę spoczynkową (0 px);
//   każda poza z tabeli daje same skończone liczby.
// Uruchom: node tools/test-siatka.js
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const dir = path.join(__dirname, '..', 'design', 'edytor-v2');
const ctx = { window: {}, console };
vm.createContext(ctx);
for (const f of ['engine.js', 'model-ciala.js', 'siatka-ciala.js']) {
  vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f });
}
const E = ctx.window.EdytorV2;
const TOL = 1;
let fails = 0, worstTul = 0, worstNog = 0, worstRam = 0, worstPier = 0, worstSkin = 0, worstW = 0, nBad = 0;
const bad = (m) => { fails++; console.log('BŁĄD ' + m); };

const SKRAJNE = [
  { C: { look: {}, name: 'skrajna-1', body: { sex: 'f', belly: 1.1, bellySag: 1, butt: 1.8, buttSag: 1, hips: 46, waist: 14 } } },
  { C: { look: {}, name: 'domyślny-m', body: { sex: 'm' } } },
  { C: { look: {}, name: 'skrajna-2', body: { sex: 'f', buttPos: 0.85, bellyPos: 0.35, shoulders: 40, chest: 18, armLen3d: 1.15 } } }
];
const lin = (pts, y) => {
  const a = pts.slice().sort((p, q) => p[1] - q[1]);
  if (y <= a[0][1]) return a[0][0];
  for (let i = 1; i < a.length; i++) if (y <= a[i][1]) return a[i - 1][0] + (a[i][0] - a[i - 1][0]) * (y - a[i - 1][1]) / (a[i][1] - a[i - 1][1]);
  return a[a.length - 1][0];
};

for (const p of [...E.PROPOZYCJE, ...SKRAJNE]) {
  const rig = E.buildBody(p.C), M = E.modelCiala(rig), n = p.C.name;
  const S0 = E.siatkaCiala(rig, M, { piersi: false });
  const S = E.siatkaCiala(rig, M);

  // --- tułów bez piersi: rzut z przodu i z boku vs funkcje obrysu (źródła modelu)
  const tul = S0.czesci.find((c) => c.nazwa === 'tulow');
  const y0 = tul.ys[0], y1 = tul.ys[tul.ys.length - 1];
  let e = 0;
  for (let y = y0 + 0.05; y < y1; y += 0.1) {
    const pr = S0.obrys('tulow', 'przod', y), bk = S0.obrys('tulow', 'bok', y);
    e = Math.max(e, Math.abs(pr.max - M.zrodlo.s(y)), Math.abs(-pr.min - M.zrodlo.s(y)),
      Math.abs(bk.max - M.zrodlo.f(y)), Math.abs(-bk.min - M.zrodlo.b(y)));
  }
  worstTul = Math.max(worstTul, e);
  if (e > TOL) bad(`${n}: tułów różni się od obrysu o ${e.toFixed(2)} px`);

  // --- piersi: szczyt w profilu = zMid + h (± TOL), poza piersiami tułów bez zmian
  if (rig.fem) {
    for (const k of [-1, 1]) {
      const Pi = M.piersi(k), B = Pi.podstawa;
      let zmax = -Infinity;
      for (let y = B.yTop; y <= B.yFold; y += 0.1) zmax = Math.max(zmax, S.obrys('tulow', 'bok', y + (Pi.bustY || 0)).max);
      const err = Math.abs(zmax - (B.zMid + Pi.objetosc.h));
      worstPier = Math.max(worstPier, err);
      if (err > TOL) bad(`${n}: szczyt piersi ${zmax.toFixed(2)} zamiast ${(B.zMid + Pi.objetosc.h).toFixed(2)}`);
    }
  }

  // --- nogi (prawa; lewa jest lustrem): przód vs buildStandingLegsFrontPoints, bok vs wzory 2D i obrys tułowia pod kroczem
  const { outLeg, inLeg } = E.buildStandingLegsFrontPoints(rig);
  const nog = S.czesci.find((c) => c.nazwa === 'nogaP'), nogL = S.czesci.find((c) => c.nazwa === 'nogaL');
  e = 0;
  for (let y = nog.ys[0] + 0.05; y < nog.ys[nog.ys.length - 1]; y += 0.1) {
    const pr = S.obrys('nogaP', 'przod', y), bk = S.obrys('nogaP', 'bok', y), g = S.glebokoscNogi(y);
    const inn = lin(inLeg, y);
    const zf = y <= rig.yC + 14 ? Math.max(g.przod, M.frontAt(y)) : g.przod, zb = y <= rig.yC + 14 ? Math.max(g.tyl, M.backAt(y)) : g.tyl;
    e = Math.max(e, Math.abs(pr.max - lin(outLeg, y)), Math.abs(pr.min - inn), Math.abs(bk.max - zf), Math.abs(-bk.min - zb));
    const pl = S.obrys('nogaL', 'przod', y);
    e = Math.max(e, Math.abs(pl.min + lin(outLeg, y)), Math.abs(pl.max + inn));
  }
  worstNog = Math.max(worstNog, e);
  if (e > TOL) bad(`${n}: nogi różnią się od obrysu o ${e.toFixed(2)} px`);

  // --- ręce: zewnętrzna krawędź z przodu = oś ± promień/cos
  e = 0;
  const k = 1, ram = S.czesci.find((c) => c.nazwa === 'ramieP');
  {
    const sx = rig.shX, sy = rig.shY, wx = rig.handRestX, wy = sy + rig.armLen * 0.86;
    const ex = sx + (wx - sx) * 0.48 + 1.2, ey = sy + (wy - sy) * 0.49;
    for (let y = ram.ys[0] + 0.05; y < ram.ys[ram.ys.length - 1]; y += 0.1) {
      const gora = y <= ey, [ax, ay, bx, by] = gora ? [sx, sy, ex, ey] : [ex, ey, wx, wy];
      const s = (y - ay) / (by - ay), cx = ax + (bx - ax) * s;
      const r = gora ? rig.armR + (rig.foreR * 0.96 - rig.armR) * s + rig.armR * 0.08 * Math.sin(s * Math.PI)
        : rig.foreR + (rig.wristR - rig.foreR) * Math.pow(s, 0.78) + rig.foreR * 0.08 * E.dome(s, 0.25, 0.25, 0.55, 0.9);
      const rx = r / (Math.abs(by - ay) / Math.hypot(bx - ax, by - ay));
      const pr = S.obrys('ramieP', 'przod', y);
      e = Math.max(e, Math.abs(pr.max - (cx + rx)), Math.abs(pr.min - (cx - rx)));
    }
  }
  worstRam = Math.max(worstRam, e);
  if (e > TOL) bad(`${n}: ręka różni się od obrysu o ${e.toFixed(2)} px`);

  // --- P3: wagi
  const nb = S.kosci.length;
  for (const c of S.czesci) {
    const w = S.waga[c.nazwa];
    for (let i = 0; i < c.n; i++) {
      let sum = 0;
      for (let b = 0; b < nb; b++) { const t = w[i * nb + b]; if (!(t >= 0)) nBad++; sum += t; }
      worstW = Math.max(worstW, Math.abs(sum - 1));
    }
  }
  // spoczynek = siatka spoczynkowa
  const zero = { tp: 0, miednica: 0, gp: 0, roll: 0 };
  for (const q of E.MODEL_CIALA.POSE_KEYS) if (!(q in zero)) zero[q] = [0, 0];
  const R = S.skoruj(zero);
  for (const c of S.czesci) for (let i = 0; i < c.v.length; i++) worstSkin = Math.max(worstSkin, Math.abs(R[c.nazwa][i] - c.v[i]));
  // każda poza bez NaN
  for (const pk of Object.keys(E.MODEL_CIALA.POSES)) {
    const Q = S.skoruj(pk);
    for (const c of S.czesci) for (let i = 0; i < c.v.length; i++) if (!Number.isFinite(Q[c.nazwa][i])) { bad(`${n}: poza ${pk} ma NaN w ${c.nazwa}`); break; }
  }
}
if (worstW > 1e-5 || nBad) bad(`wagi: suma różni się od 1 o ${worstW}, ujemnych ${nBad}`);
if (worstSkin > 1e-9) bad(`skórowanie w spoczynku różni się od siatki o ${worstSkin}`);
console.log(`tułów ${worstTul.toFixed(2)} px, piersi ${worstPier.toFixed(2)} px, nogi ${worstNog.toFixed(2)} px, ręce ${worstRam.toFixed(2)} px (limit ${TOL}); wagi ${worstW.toExponential(1)}, spoczynek ${worstSkin.toExponential(1)}`);
console.log(fails ? `${fails} błędów` : 'OK');
process.exit(fails ? 1 : 0);
