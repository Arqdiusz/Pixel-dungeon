// P1 (MODEL-CIALA.md, sekcja 7): szkielet ze stawów modelu ciała i jedna tabela póz.
// 1) W staniu stawy z M.szkielet pokrywają się z dzisiejszymi do 0,5 px:
//    biodra (legCenterX z kukły 3D, yC − 2), kolana (yK), kostki (yAnk), barki (shX, shY), głowa (headCY).
// 2) Tabela MODEL_CIALA.POSES jest kompletna: ma każdą pozę z E.POSES i każdy kąt z POSE_KEYS (liczby).
// 3) Każda poza daje skończone położenia wszystkich stawów, a kości mają długość jak w spoczynku.
// Uruchom: node tools/test-szkielet.js
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');

const dir = path.join(__dirname, '..', 'design', 'edytor-v2');
const ctx = { window: {}, console };
vm.createContext(ctx);
for (const f of ['engine.js', 'model-ciala.js']) {
  vm.runInContext(fs.readFileSync(path.join(dir, f), 'utf8'), ctx, { filename: f });
}
const E = ctx.window.EdytorV2;
const { POSES, POSE_KEYS } = E.MODEL_CIALA;
const TOL = 0.5;
let fails = 0;

// 2) kompletność tabeli
for (const k of Object.keys(E.POSES)) {
  const P = POSES[k];
  const braki = !P ? ['cała poza'] : POSE_KEYS.filter((q) => {
    const v = P[q];
    return Array.isArray(v) ? !(v.length === 2 && v.every(Number.isFinite)) : !Number.isFinite(v);
  });
  if (braki.length) { fails++; console.log(`BŁĄD tabela: ${k} bez ${braki.join(', ')}`); }
}
for (const k of Object.keys(POSES)) {
  const extra = Object.keys(POSES[k]).filter((q) => !POSE_KEYS.includes(q));
  if (extra.length) { fails++; console.log(`BŁĄD tabela: ${k} ma nie-kąty ${extra.join(', ')}`); }
}

const SKRAJNE = [
  { C: { look: {}, name: 'skrajna-1', body: { sex: 'f', belly: 1.1, bellySag: 1, butt: 1.8, buttSag: 1, hips: 46, waist: 14 } } },
  { C: { look: {}, name: 'domyślny-m', body: { sex: 'm' } } },
  { C: { look: {}, name: 'skrajna-2', body: { sex: 'f', buttPos: 0.85, bellyPos: 0.35, shoulders: 40, chest: 18, armLen3d: 1.15 } } }
];
let worst = 0;
for (const p of [...E.PROPOZYCJE, ...SKRAJNE]) {
  const rig = E.buildBody(p.C);
  const sk = E.modelCiala(rig).szkielet;
  // 1) stanie: dzisiejsze stawy (kukla3d-torso.js buildSkeleton, z szerokością bioder z torsoWidthAt)
  const wHip = rig.torsoWidthAt(rig.yH);
  const hipX = Math.max(rig.gap + rig.thighR0 * 0.90, wHip - rig.thighR0 * 0.94);
  const S = sk.ustaw('stoi');
  const wzor = [];
  for (const [n, s] of [['L', -1], ['P', 1]]) {
    wzor.push(['biodro' + n, s * hipX, rig.yC - 2, 1], ['kolano' + n, s * hipX, rig.yK, 1], ['kostka' + n, s * hipX, rig.yAnk, 1],
      ['bark' + n, s * rig.shX, rig.shY, -rig.armR * 0.46]);
  }
  wzor.push(['glowa', 0, rig.headCY, 0], ['krocze', 0, rig.yC, 0]);
  let e = 0;
  for (const [n, x, y, z] of wzor) e = Math.max(e, Math.abs(S[n].x - x), Math.abs(S[n].y - y), Math.abs(S[n].z - z));
  worst = Math.max(worst, e);
  // 3) wszystkie pozy
  const zle = [];
  let dl = 0;
  for (const k of Object.keys(POSES)) {
    const J = sk.ustaw(k);
    if (Object.keys(J).length !== Object.keys(S).length) zle.push(k + ' (brak stawów)');
    for (const q in J) if (![J[q].x, J[q].y, J[q].z].every(Number.isFinite)) zle.push(k + ':' + q);
    for (const [a, b, L] of sk.lista) dl = Math.max(dl, Math.abs(Math.hypot(J[a].x - J[b].x, J[a].y - J[b].y, J[a].z - J[b].z) - L));
  }
  const ok = e <= TOL && !zle.length && dl < 1e-6;
  if (!ok) fails++;
  console.log(`${ok ? 'OK  ' : 'BŁĄD'} ${p.C.name.padEnd(12)} stanie ${e.toFixed(3)} px  pozy ${Object.keys(POSES).length}${zle.length ? '  NaN: ' + zle.slice(0, 4).join(', ') : ''}  kości ${dl.toExponential(1)}`);
}
console.log(`Stawy w staniu: największa różnica ${worst.toFixed(3)} px (próg ${TOL}).`);
process.exit(fails ? 1 : 0);
