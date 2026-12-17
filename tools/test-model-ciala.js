// Test zgodności modelu liczbowego ciała (design/edytor-v2/model-ciala.js) z obecnym obrysem 2D.
// Dla każdej postaci z PROPOZYCJE i 3 skrajnych ustawień:
// 1) obrys z przodu (szerokość) i z boku (przód, tył; tył także z kopułą pośladka skalowaną jak w pozach)
//    liczony z M porównany z torsoWidthAt/FrontAt i profileBackAt (tył 2D z kopułą buttDomeAt) co 0,1 px;
// 2) przekrój: skrajne punkty = promienie stacji;
// 3) M2: rysunki 2D (przód i profil, ubrane i bez, kukła we wszystkich pozach) z modelem i bez modelu:
//    te same elementy SVG, liczby różnią się najwyżej o ułamek piksela.
// 4) M4a: piersi (19 kształtów, 12 typów, ustawienie skrajne): rysunki i krzywe piersi z modelem i bez,
//    podstawa leży na klatce z modelu (brzeg na skórze, w obrysie, górny brzeg = M.frontAt).
// 5) M3: pośladki jako dwa płaty. Nowe suwaki ustawione na wartości obojętne dają te same rysunki
//    co bez nich; po zmianie suwaków obrys z M trzyma się źródła (zrodlo), przekrój z płatami ma
//    szerokość s i głębokość b, a widok z tyłu rysuje się bez NaN.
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
const TOL = 0.2;    // px: największa dopuszczalna różnica obrysu (pod kroczem, gdzie kopuła pośladka kończy się łukiem, do 0,16)
const TOL_SVG = 0.21; // px: rysunek SVG ma liczby z 1 miejscem po przecinku; po zaokrągleniu różnica do 0,16 px daje najwyżej 0,2
const modelCiala = E.modelCiala;
function svgs(rig) {
  const out = [E.renderFront(rig, true), E.renderFront(rig, false), E.renderProfile(rig, true), E.renderProfile(rig, false)];
  for (const k of Object.keys(E.POSES || { stoi: 1 })) out.push(E.renderMannequin(rig, k, false), E.renderMannequin(rig, k, true));
  if (rig.fem) {
    for (const k of [-1, 1]) {
      out.push(JSON.stringify(E.breastProfileCurve(rig, E.computeBreastSpec(rig, k))),
        JSON.stringify(E.breastFrontCurve(rig, k, {})),
        JSON.stringify(E.breastFrontCurve({ ...rig, bustDroop: Math.min(1.05, rig.bustDroop + 0.35) }, k, { maxOuterHalfW: 12, gravity: true })));
    }
  }
  return out.join('\n')
    .replace(/v2(fs|pu)\d+/g, 'v2$1') // id przycięć to licznik wywołań, nie geometria
    .replace(/#[0-9a-fA-F]{3,8}\b/g, 'KOLOR'); // kolory nie są liczbami
}
// Porównanie dwóch SVG: tekst bez liczb musi być identyczny, liczby różnią się najwyżej o zwracaną wartość.
function svgDiff(a, b) {
  const num = /-?\d+(?:\.\d+)?(?:e-?\d+)?/g;
  if (a.replace(num, '#') !== b.replace(num, '#')) return Infinity;
  const na = a.match(num) || [], nb = b.match(num) || [];
  let d = 0;
  for (let i = 0; i < na.length; i++) d = Math.max(d, Math.abs(+na[i] - +nb[i]));
  return d;
}
let worst = 0, worstSvg = 0, fails = 0;

const SKRAJNE = [
  { C: { look: {}, name: 'skrajna-1', body: { sex: 'f', belly: 1.1, bellySag: 1, butt: 1.8, buttSag: 1, hips: 46, waist: 14 } } },
  { C: { look: {}, name: 'domyślny-m', body: { sex: 'm' } } },
  { C: { look: {}, name: 'skrajna-2', body: { sex: 'f', buttPos: 0.85, bellyPos: 0.35, shoulders: 40, chest: 18 } } }
];
// M4a: kształty i typy piersi na ciele Jagny (+ jedno ustawienie skrajne wszystkich suwaków biustu)
const BIUST = [...E.BUST_PROPOSALS, ...E.BUST_TYPES, { id: 'skrajny', p: { bust: 1.3, bustDroop: 1.05, bustY: 4, bustHook: 1, bustCone: 1, bustAsym: 0.5, bustRotL: -20, bustRotR: 20, bustSpread: 1, bustBell: 1, bustNippleStyle: 'wedge' } }]
  .map((q) => {
    const C = JSON.parse(JSON.stringify(E.PROPOZYCJE[0].C));
    Object.assign(C.body, q.p);
    C.name = 'biust-' + q.id;
    return { C };
  });
// Podstawa piersi na klatce z modelu: górny brzeg i środek na skórze, brzeg owalu w obrysie klatki.
function piersiErr(rig, M) {
  if (!rig.fem) return 0;
  let e = 0;
  for (const k of [-1, 1]) {
    const Pi = M.piersi(k), B = Pi.podstawa;
    e = Math.max(e, Math.abs(B.zTop - M.frontAt(B.yTop)), Math.abs(B.srodek[2] - M.frontZAt(B.srodek[0], B.srodek[1])));
    if (Math.sign(B.srodek[0]) !== k || !(Pi.objetosc.h > 0)) e = Infinity;
    for (const [x, y, z] of B.krawedz(24)) {
      if (!isFinite(z) || z <= 0 || Math.abs(x) >= M.widthAt(y)) e = Infinity;
    }
  }
  return e;
}
for (const p of [...E.PROPOZYCJE, ...SKRAJNE, ...BIUST]) {
  const rig = E.buildBody(p.C);
  const M = E.modelCiala(rig);
  let err = { s: 0, f: 0, b: 0 };
  for (let y = rig.torsoTop - 10; y <= rig.yC + 30; y += 0.1) {
    err.s = Math.max(err.s, Math.abs(M.widthAt(y) - rig.torsoWidthAt(y)));
    err.f = Math.max(err.f, Math.abs(M.frontAt(y) - rig.torsoFrontAt(y)));
    for (const k of [1, 0.6, 0.25, 0]) err.b = Math.max(err.b, Math.abs(M.backAt(y, k) - rig.profileBackAt(y, k)));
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
  const pErr = piersiErr(rig, M);
  const m = Math.max(err.s, err.f, err.b, ringErr, pErr);
  worst = Math.max(worst, m);
  // rysunki 2D: z modelem (rig.body* czyta M) i bez (rig.body* czyta funkcje)
  const withModel = svgs(E.buildBody(p.C));
  delete E.modelCiala;
  const without = svgs(E.buildBody(p.C));
  E.modelCiala = modelCiala;
  const dSvg = svgDiff(withModel, without);
  worstSvg = Math.max(worstSvg, dSvg);
  const ok = m <= TOL && dSvg <= TOL_SVG;
  if (!ok) fails++;
  console.log(`${ok ? 'OK  ' : 'BŁĄD'} ${p.C.name.padEnd(18)} stacje ${M.stations.length}  przód ${err.s.toFixed(3)}  profil-przód ${err.f.toFixed(3)}  profil-tył ${err.b.toFixed(3)}  przekrój ${ringErr.toFixed(4)}  piersi ${pErr.toFixed(4)}  rysunki ${dSvg.toFixed(3)} px`);
}
// ---------- M3 ----------
const BK = E.MODEL_CIALA.BUTT_KEYS;
const neutral = {};
for (const k in BK) neutral[k] = BK[k].neutral;
const USTAWIENIA = [
  { buttProj: 1.5 }, { buttProj: 0.6 }, { buttTop: 1 }, { buttTop: -1 }, { buttFold: 1 }, { buttHollow: 1 },
  { buttWidth: 0.5, buttSpread: 1.5, buttRound: 1, buttCleft: 1 }, { buttWidth: 1.4, buttSpread: 0.5, buttRound: 0, buttCleft: 0 },
  { buttProj: 1.4, buttTop: 0.8, buttFold: 0.8, buttHollow: 0.8, buttSag: 1 }
];
const TOL_M3 = 0.6; // px: przy ostrych kształtach (półka, fałd) model wygładza obrys między stacjami
let worstM3 = 0;
for (const p of [...E.PROPOZYCJE, ...SKRAJNE]) {
  const base = JSON.parse(JSON.stringify(p.C));
  const withNeutral = JSON.parse(JSON.stringify(p.C));
  Object.assign(withNeutral.body, neutral);
  const dN = svgDiff(svgs(E.buildBody(base)) + E.renderBack(E.buildBody(base)), svgs(E.buildBody(withNeutral)) + E.renderBack(E.buildBody(withNeutral)));
  let m3 = 0, bad = '';
  for (const u of USTAWIENIA) {
    const c = JSON.parse(JSON.stringify(p.C));
    Object.assign(c.body, u);
    const rig = E.buildBody(c);
    const M = rig.bodyModel();
    for (let y = rig.torsoTop - 10; y <= rig.yC + 30; y += 0.1) {
      m3 = Math.max(m3, Math.abs(M.widthAt(y) - M.zrodlo.s(y)), Math.abs(M.backAt(y) - M.zrodlo.b(y)), Math.abs(M.frontAt(y) - rig.torsoFrontAt(y)));
    }
    for (const st of M.stations.filter((q) => q.lobe)) {
      const R = M.ring(st, 400);
      const xs = R.map((q) => q[0]), zs = R.map((q) => q[1]);
      m3 = Math.max(m3, Math.abs(Math.max(...xs) - st.r.s), Math.abs(-Math.min(...zs) - st.r.b), Math.abs(M.radiusAt(st, 3 * Math.PI / 4) - st.r.bs));
    }
    const out = E.renderBack(rig) + E.renderProfile(rig, false) + E.renderFront(rig, false);
    if (/NaN|undefined|Infinity/.test(out) || !M.butt) bad = JSON.stringify(u);
  }
  worstM3 = Math.max(worstM3, m3);
  const ok = dN === 0 && m3 <= TOL_M3 && !bad;
  if (!ok) fails++;
  console.log(`${ok ? 'OK  ' : 'BŁĄD'} ${p.C.name.padEnd(12)} M3: obojętne suwaki ${dN === 0 ? 'bez zmian' : 'ZMIANA ' + dN}  obrys po zmianie suwaków ${m3.toFixed(3)} px${bad ? '  NaN przy ' + bad : ''}`);
}
console.log(`M3: największa różnica obrysu przy zmienionych suwakach ${worstM3.toFixed(3)} px (próg ${TOL_M3}).`);
console.log(`Największa różnica obrysu: ${worst.toFixed(3)} px (próg ${TOL}), rysunków: ${worstSvg.toFixed(3)} px (próg ${TOL_SVG}).`);
process.exit(fails ? 1 : 0);
