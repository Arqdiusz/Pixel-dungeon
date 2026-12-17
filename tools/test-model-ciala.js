// Test zgodności modelu liczbowego ciała (design/edytor-v2/model-ciala.js) z obecnym obrysem 2D.
// Dla każdej postaci z PROPOZYCJE i 3 skrajnych ustawień: obrys z przodu (szerokość) i z boku (przód, tył) liczony z M
// porównany z torsoWidthAt/FrontAt/BackAt co 0,5 px, oraz przekrój: skrajne punkty = promienie stacji.
// Uruchom: node tools/test-model-ciala.js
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
const TOL = 0.3;    // px: największa dopuszczalna różnica obrysu (w 2D przy pasze jest skok do ok. 0,26 px)
let worst = 0, fails = 0;

const SKRAJNE = [
  { C: { name: 'skrajna-1', body: { sex: 'f', belly: 1.1, bellySag: 1, butt: 1.8, buttSag: 1, hips: 46, waist: 14 } } },
  { C: { name: 'domyślny-m', body: { sex: 'm' } } },
  { C: { name: 'skrajna-2', body: { sex: 'f', buttPos: 0.85, bellyPos: 0.35, shoulders: 40, chest: 18 } } }
];
for (const p of [...E.PROPOZYCJE, ...SKRAJNE]) {
  const rig = E.buildBody(p.C);
  const M = E.modelCiala(rig);
  let err = { s: 0, f: 0, b: 0 };
  const y1 = rig.yC + 14;
  for (let y = rig.torsoTop; y <= y1 + 1e-9; y += 0.5) {
    err.s = Math.max(err.s, Math.abs(M.widthAt(y) - rig.torsoWidthAt(y)));
    err.f = Math.max(err.f, Math.abs(M.frontAt(y) - rig.torsoFrontAt(y)));
    err.b = Math.max(err.b, Math.abs(M.backAt(y) - rig.torsoBackAt(y)));
  }
  // przekrój: skrajne punkty krzywej = promienie stacji, brak NaN
  let ringErr = 0;
  for (const st of M.stations) {
    const R = M.ring(st, 48);
    if (R.some((q) => !isFinite(q[0]) || !isFinite(q[1]))) { ringErr = Infinity; break; }
    const xs = R.map((q) => q[0]), zs = R.map((q) => q[1]);
    ringErr = Math.max(ringErr,
      Math.abs(Math.max(...xs) - st.r.s), Math.abs(-Math.min(...xs) - st.r.s),
      Math.abs(Math.max(...zs) - st.r.f), Math.abs(-Math.min(...zs) - st.r.b),
      Math.abs(M.radiusAt(st, Math.PI / 4) - st.r.fs), Math.abs(M.radiusAt(st, 3 * Math.PI / 4) - st.r.bs));
  }
  const m = Math.max(err.s, err.f, err.b, ringErr);
  worst = Math.max(worst, m);
  const ok = m <= TOL;
  if (!ok) fails++;
  console.log(`${ok ? 'OK  ' : 'BŁĄD'} ${p.C.name.padEnd(12)} stacje ${M.stations.length}  przód ${err.s.toFixed(3)}  profil-przód ${err.f.toFixed(3)}  profil-tył ${err.b.toFixed(3)}  przekrój ${ringErr.toFixed(4)} px`);
}
console.log(`Największa różnica: ${worst.toFixed(3)} px (próg ${TOL}).`);
process.exit(fails ? 1 : 0);
