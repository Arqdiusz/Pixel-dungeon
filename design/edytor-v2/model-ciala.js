// model-ciala.js — model liczbowy ciała (etap M1 z MODEL-CIALA.md).
// Same liczby, bez rysowania. Nic tu nie zmienia wyglądu 2D ani 3D: rysunki 2D
// (przód, profil, pozy) zostają źródłem, a ten model z nich wychodzi.
//
// Układ: x w prawo (pół-szerokość), y jak w rysunku 2D (w dół, ten sam co rig.yS, rig.yC...),
// z do przodu (+) od osi kręgosłupa, tył to z ujemne.
//
// Stacja = poziomy przekrój tułowia opisany promieniami w 8 kierunkach co 45°.
// Lewa strona jest lustrem prawej, więc zapisujemy 5 liczb:
//   f (przód, 0°), fs (przód-bok, 45°), s (bok, 90°), bs (tył-bok, 135°), b (tył, 180°).
// Ćwiartka przednia i tylna to superelipsy |x/s|^n + |z/f|^n = 1 (z f albo b).
// Wykładnik n wynika z promienia skośnego: n = 2 to elipsa (dzisiejszy kształt 3D),
// większe n to pełniejszy, „kanciasty” bok, mniejsze n to bardziej spłaszczony.
// Na promieniach 0°, 90° i 180° krzywa trafia dokładnie w f, s i b, więc obrys
// z przodu (s) i z boku (f, b) jest taki sam jak z torsoWidthAt/FrontAt/BackAt.
(function () {
  'use strict';

  // Stacje od szyi (torsoTop) do krocza (yC): stała liczba 18, zaczepione o punkty ciała
  // (torsoTop, barki yS, pacha yA, talia yW, krocze yC), między nimi równo. Te same indeksy
  // znaczą u każdej postaci to samo miejsce, a załamania obrysu (bark, pacha) trafiają w stację.
  const TORSO_SEG = [['torsoTop', 'yS', 3], ['yS', 'yA', 3], ['yA', 'yW', 5], ['yW', 'yC', 6]];
  const N_TORSO = 1 + TORSO_SEG.reduce((a, q) => a + q[2], 0);
  const THIGH_DY = [3.5, 7, 10.5, 14]; // stacje pod kroczem (góra ud z pośladkiem), w px od yC
  const SQ2 = Math.SQRT2;

  // Promień skośny (45°) elipsy o półosiach a (bok) i c (przód lub tył).
  function ellipseDiag(a, c) {
    return SQ2 * a * c / Math.sqrt(a * a + c * c);
  }

  // Promień skośny superelipsy o wykładniku n.
  function diagOf(a, c, n) {
    return SQ2 * Math.pow(Math.pow(a, -n) + Math.pow(c, -n), -1 / n);
  }

  // Wykładnik n, przy którym superelipsa (a, c) ma promień skośny d (bisekcja, diagOf rośnie z n).
  function exponentFor(a, c, d) {
    let lo = 1.2, hi = 8;
    if (d <= diagOf(a, c, lo)) return lo;
    if (d >= diagOf(a, c, hi)) return hi;
    for (let i = 0; i < 40; i++) {
      const mid = 0.5 * (lo + hi);
      if (diagOf(a, c, mid) < d) lo = mid; else hi = mid;
    }
    return 0.5 * (lo + hi);
  }

  function makeStation(y, s, f, b, extra) {
    // M1: skosy domyślne = elipsa, czyli dokładnie dzisiejszy przekrój kukły 3D.
    // Pełność skosów (płaskie plecy, okrągłe biodra) dojdzie w kolejnych etapach.
    const r = { f, fs: ellipseDiag(s, f), s, bs: ellipseDiag(s, b), b };
    const st = Object.assign({ y, r, n: { f: 2, b: 2 } }, extra || {});
    return st;
  }

  // Po zmianie r.fs / r.bs trzeba przeliczyć wykładniki.
  function updateExponents(st) {
    st.n.f = exponentFor(st.r.s, st.r.f, st.r.fs);
    st.n.b = exponentFor(st.r.s, st.r.b, st.r.bs);
    return st;
  }

  // Zamknięty przekrój stacji: seg punktów [x, z], od przodu (0°) przez prawy bok, tył, lewy bok.
  function ring(st, seg) {
    seg = seg || 24;
    const out = [];
    for (let j = 0; j < seg; j++) {
      const th = (j / seg) * Math.PI * 2;
      const sx = Math.sin(th), cz = Math.cos(th);
      const front = cz >= 0;
      const n = front ? st.n.f : st.n.b;
      const c = front ? st.r.f : st.r.b;
      const e = 2 / n;
      out.push([
        st.r.s * Math.sign(sx) * Math.pow(Math.abs(sx), e),
        c * Math.sign(cz) * Math.pow(Math.abs(cz), e)
      ]);
    }
    return out;
  }

  // Promień przekroju w kierunku kąta phi (0 = przód, PI/2 = bok, PI = tył), dokładnie na krzywej.
  function radiusAt(st, phi) {
    const sx = Math.abs(Math.sin(phi)), cz = Math.cos(phi);
    const front = cz >= 0;
    const n = front ? st.n.f : st.n.b;
    const c = front ? st.r.f : st.r.b;
    const az = Math.abs(cz);
    // punkt na promieniu: (t·sx, t·az), szukamy t z (t·sx/s)^n + (t·az/c)^n = 1
    return Math.pow(Math.pow(sx / st.r.s, n) + Math.pow(az / c, n), -1 / n);
  }

  // Interpolacja Hermite'a po wysokości. Każda stacja niesie nachylenie obrysu nad sobą (dm)
  // i pod sobą (dp), więc załamania (bark, pacha, krocze) zostają ostre jak w rysunku 2D.
  // Bez nachyleń (np. stacja zmieniona ręcznie) bierzemy styczne Catmulla-Roma.
  function profileAt(stations, key, y) {
    const S = stations;
    if (y <= S[0].y) return S[0].r[key];
    const last = S.length - 1;
    if (y >= S[last].y) return S[last].r[key];
    let i = 0;
    while (i < last - 1 && S[i + 1].y < y) i++;
    const p1 = S[i], p2 = S[i + 1];
    const p0 = S[Math.max(0, i - 1)], p3 = S[Math.min(last, i + 2)];
    const h = p2.y - p1.y;
    const t = (y - p1.y) / h;
    const v1 = p1.r[key], v2 = p2.r[key];
    const m1 = (p1.d ? p1.d[key][1] : (p0 === p1 ? (v2 - v1) / h : (v2 - p0.r[key]) / (p2.y - p0.y))) * h;
    const m2 = (p2.d ? p2.d[key][0] : (p3 === p2 ? (v2 - v1) / h : (p3.r[key] - v1) / (p3.y - p1.y))) * h;
    const t2 = t * t, t3 = t2 * t;
    return (2 * t3 - 3 * t2 + 1) * v1 + (t3 - 2 * t2 + t) * m1 + (-2 * t3 + 3 * t2) * v2 + (t3 - t2) * m2;
  }

  // Jednostronne nachylenia obrysu (nad stacją, pod stacją) z funkcji 2D. Mierzone obok stacji,
  // nie przez nią, bo funkcje 2D mają w kilku miejscach drobne skoki (np. pacha: +brzuch od yA).
  function slopes(fn, y) {
    const h = 0.05;
    return [(fn(y - h) - fn(y - 2 * h)) / h, (fn(y + 2 * h) - fn(y + h)) / h];
  }

  // Model ciała w pozie stojącej, z obecnego rig (EdytorV2.buildBody).
  function modelCiala(rig) {
    const stations = [];
    const yC = rig.yC;
    const ys = [rig.torsoTop];
    for (const [a, b, n] of TORSO_SEG) {
      for (let i = 1; i <= n; i++) ys.push(rig[a] + (rig[b] - rig[a]) * (i / n));
    }
    for (const y of ys) {
      stations.push(makeStation(y, rig.torsoWidthAt(y), rig.torsoFrontAt(y), rig.torsoBackAt(y), { part: 'tulow' }));
    }
    for (const dy of THIGH_DY) {
      const y = yC + dy;
      // pod kroczem przekrój dzieli się na dwa uda; s to zewnętrzny obrys obu ud razem (jak w 2D)
      stations.push(makeStation(y, rig.torsoWidthAt(y), rig.torsoFrontAt(y), rig.torsoBackAt(y), { part: 'uda', split: true }));
    }

    for (const st of stations) {
      st.d = { s: slopes(rig.torsoWidthAt, st.y), f: slopes(rig.torsoFrontAt, st.y), b: slopes((y) => rig.torsoBackAt(y), st.y) };
    }

    const M = {
      stations,
      // obrys z przodu i z boku liczony z modelu (do porównania z rysunkami 2D)
      widthAt: (y) => profileAt(stations, 's', y),
      frontAt: (y) => profileAt(stations, 'f', y),
      backAt: (y) => profileAt(stations, 'b', y),
      ring,
      radiusAt,
      updateExponents
    };

    // Stawy liczone z kształtu (poza stojąca). Bark z rig (shX, shY), biodro z szerokości
    // przekroju na wysokości bioder: ten sam wzór co dziś w kukle 3D (legCenterX), ale z M.
    const wHip = M.widthAt(rig.yH);
    const hipX = Math.max(rig.gap + rig.thighR0 * 0.90, wHip - rig.thighR0 * 0.94);
    M.joints = {
      krocze: { x: 0, y: yC, z: 0 },
      biodroP: { x: hipX, y: yC - 2, z: 1 },
      biodroL: { x: -hipX, y: yC - 2, z: 1 },
      barkP: { x: rig.shX, y: rig.shY, z: 0 },
      barkL: { x: -rig.shX, y: rig.shY, z: 0 }
    };
    return M;
  }

  const api = { modelCiala, MODEL_CIALA: { N_TORSO, TORSO_SEG, THIGH_DY, ellipseDiag, exponentFor, ring, radiusAt } };
  if (typeof window !== 'undefined') {
    window.EdytorV2 = Object.assign(window.EdytorV2 || {}, api);
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
