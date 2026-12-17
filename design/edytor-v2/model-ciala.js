// model-ciala.js — model liczbowy ciała (etapy M1–M3 i M4a z MODEL-CIALA.md).
// Same liczby, bez rysowania. Suwaki ustawiają funkcje sylwetki w engine.js
// (torsoWidthAt/FrontAt/BackAt), model z nich wychodzi, a od M2 rysunki 2D tułowia
// (przód, profil, pozy) czytają obrys z modelu (rig.bodyWidthAt/FrontAt/BackAt).
// Przy dzisiejszych suwakach obrys z modelu = obrys z funkcji (test: tools/test-model-ciala.js).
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
//
// M4a: piersi są częścią klatki. M.piersi(k) = { podstawa, objetosc }: podstawa to owal na powierzchni
// klatki z modelu (górny brzeg, fałd, szerokość z przodu, punkty brzegu leżące na skórze), objętość to liczby
// z suwaków (computeBreastSpec) z wysokością szczytu nad klatką. Krzywe piersi 2D (breastProfileCurve,
// breastFrontCurve) biorą podstawę stąd (M.podstawaPiersi), więc wygląd jest ten sam co przed M4a.
(function () {
  'use strict';

  // Stacja zerowa na torsoTop − 2 (nad nią obrys jest stały, to szyja), potem
  // stacje od szyi (torsoTop) do krocza (yC): stała liczba 19, zaczepione o punkty ciała
  // (torsoTop, barki yS, pacha yA, talia yW, biodra yH, krocze yC), między nimi równo. Te same indeksy
  // znaczą u każdej postaci to samo miejsce, a załamania obrysu (bark, pacha) trafiają w stację.
  const TORSO_SEG = [['torsoTop', 'yS', 3], ['yS', 'yA', 3], ['yA', 'yW', 5], ['yW', 'yH', 4], ['yH', 'yC', 3]];
  const N_TORSO = 1 + TORSO_SEG.reduce((a, q) => a + q[2], 0);
  const NECK_DY = 2;                   // stacja szyi: torsoTop − 2 (powyżej obrys stały)
  const THIGH_DY = [3.5, 7, 10.5, 14]; // stacje pod kroczem (góra ud z pośladkiem), w px od yC; poniżej obrys stały
  const SQ2 = Math.SQRT2;
  const BASE_SIDE = 0.9;               // M4a: nasada piersi sięga najdalej do 0,9 szerokości klatki
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;

  // Ten sam dzwon co dome() w engine.js (kopuła brzucha i pośladka).
  function dome(y, center, rUp, rDown, power) {
    const r = y < center ? rUp : rDown;
    if (r <= 0.001) return 0;
    const u = Math.abs(y - center) / r;
    if (u >= 1) return 0;
    return Math.pow(0.5 + 0.5 * Math.cos(Math.PI * u), power);
  }

  // ---------- M3: pośladki ----------
  // Wartości obojętne nowych suwaków (= wygląd sprzed M3) i ich zakresy.
  const BUTT_KEYS = {
    buttProj:   { neutral: 1,   min: 0.5, max: 1.6 }, // wysunięcie w tył (mnożnik kopuły w profilu)
    buttWidth:  { neutral: 1,   min: 0.5, max: 1.4 }, // jak daleko płat sięga na boki
    buttSpread: { neutral: 1,   min: 0.5, max: 1.5 }, // odległość środków płatów
    buttRound:  { neutral: 0.5, min: 0,   max: 1 },   // od płaskiego do kulistego
    buttTop:    { neutral: 0,   min: -1,  max: 1 },   // −1 łagodne wejście z krzyża, +1 „półka”
    buttCleft:  { neutral: 0.5, min: 0,   max: 1 },   // głębokość i długość rowka
    buttFold:   { neutral: 0,   min: 0,   max: 1 },   // ostrość fałdu pod pośladkiem
    buttHollow: { neutral: 0,   min: 0,   max: 1 }    // dołek z boku biodra
  };

  function buttParams(P) {
    const o = {};
    for (const k in BUTT_KEYS) {
      const d = BUTT_KEYS[k], v = P && P[k];
      o[k] = clamp(Number.isFinite(v) ? v : d.neutral, d.min, d.max);
    }
    return o;
  }

  // Kształt płatów w przekroju: L(u) dla u = |x| / s (0 = rowek, 1 = bok), 1 na szczycie płata.
  function lobeShape(lo, u) {
    if (u <= lo.c) {
      const t = (lo.c - u) / lo.c;          // 0 na szczycie płata, 1 w rowku
      return 1 - (1 - lo.cl) * Math.pow(t, 3);
    }
    const t = (u - lo.c) / lo.h;
    if (t >= 1) return 0;
    return Math.pow(1 - Math.pow(t, lo.m), 1 / lo.m);
  }

  // Tył przekroju ze stacją z płatami: głębokość z(u) >= 0 dla u w [0, 1].
  // Podstawa (elipsa o półosiach s i b − A) plus płat o wysokości A, przeskalowane tak,
  // żeby najdalszy punkt był równo r.b (obrys w profilu się nie zmienia) i z(1) = 0 (szerokość s).
  function lobeBackZ(st, u) {
    const lo = st.lobe;
    const se = Math.sqrt(Math.max(0, 1 - u * u));
    return lo.k * ((st.r.b - lo.A) * se + lo.A * lobeShape(lo, u));
  }

  function makeLobe(st, A, bp) {
    const c = clamp(0.40 * bp.buttSpread, 0.2, 0.7);
    const lo = {
      A, c,
      h: clamp((1 - c) * bp.buttWidth, 0.15, 1 - c),
      m: 1.4 + 2.6 * bp.buttRound,
      cl: 1 - (0.15 + 0.6 * bp.buttCleft),
      k: 1
    };
    st.lobe = lo;
    let zmax = 0;
    for (let i = 0; i <= 400; i++) zmax = Math.max(zmax, lobeBackZ(st, i / 400));
    lo.k = zmax > 0 ? st.r.b / zmax : 1;
    st.r.bs = radiusAt(st, 3 * Math.PI / 4);
    return lo;
  }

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
      if (!front && st.lobe) {
        const u = Math.abs(sx);
        out.push([st.r.s * sx, -lobeBackZ(st, u)]);
        continue;
      }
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
    if (!front && st.lobe) {
      // przecięcie promienia (sx, |cz|) z tyłem z płatami; szukamy najbardziej zewnętrznego
      const az = -cz, s = st.r.s;
      const h = (u) => lobeBackZ(st, u) * sx - az * s * u;
      const N = 200;
      let hi = 1, lo = 1;
      for (let i = N - 1; i >= 0; i--) {
        const u = i / N;
        if (h(u) >= 0) { lo = u; hi = (i + 1) / N; break; }
      }
      for (let i = 0; i < 40; i++) {
        const mid = 0.5 * (lo + hi);
        if (h(mid) >= 0) lo = mid; else hi = mid;
      }
      const u = 0.5 * (lo + hi);
      return Math.hypot(s * u, lobeBackZ(st, u));
    }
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
    // W kilku miejscach obrys 2D ma skok dokładnie na stacji (szyja, pacha), więc odcinek bierze
    // wartość tuż pod stacją p1 (vp) i tuż nad stacją p2 (vm), a nie samą wartość stacji (r).
    const v1 = p1.vp ? p1.vp[key] : p1.r[key], v2 = p2.vm ? p2.vm[key] : p2.r[key];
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

  // Opis płatów do widoku z tyłu i do 3D (T2): środek płata, zasięg w pionie, rowek, fałd, dołek.
  function buildButt(rig, bp, D, stations, hol) {
    if (!D) return null;
    const lob = stations.filter((st) => st.lobe);
    if (!lob.length) return null;
    // szczyt płata = stacja, gdzie płat najbardziej wystaje
    const peak = lob.reduce((a, st) => (st.lobe.A > a.lobe.A ? st : a), lob[0]);
    const up = D.up * (1 + 0.12 * bp.buttTop);
    const dn = D.dn2;
    const yFold = Math.max(rig.yC + 1, D.center + dn * 0.9);
    return {
      params: bp,
      center: { y: D.center, x: peak.r.s * peak.lobe.c },   // środek prawego płata (lewy: −x)
      halfW: peak.r.s * peak.lobe.h,                         // zasięg płata na bok od środka
      top: D.center - up * 0.85,
      bottom: D.center + dn,
      cleft: { top: D.center - up * (0.25 + 0.35 * bp.buttCleft), bottom: rig.yC, depth: 1 - peak.lobe.cl },
      fold: { y: yFold, sharp: bp.buttFold, sag: rig.P.buttSag || 0 },
      hollow: { y: hol.y, r: hol.r, depth: hol.depth },
      peakAmp: peak.lobe.A
    };
  }

  // Model ciała w pozie stojącej, z obecnego rig (EdytorV2.buildBody).
  // Poza promieniami stacja niesie r.b0: tył bez kopuły pośladka (torsoBackAt(y, 0)),
  // bo pozy 2D skalują samą kopułę (buttK); M.backAt(y, k) = b0 + k·(b − b0), jak w engine.js.
  function engineApi() {
    return (typeof window !== 'undefined' && window.EdytorV2) || {};
  }

  function modelCiala(rig) {
    const stations = [];
    const yC = rig.yC;
    const back0 = (y) => rig.torsoBackAt(y, 0);

    // M3: źródła obrysu. Przy obojętnych suwakach pośladków to wprost funkcje z engine.js.
    const bp = buttParams(rig.P);
    const D = rig.buttDome;
    const backFn = D ? (y) => rig.profileBackAt(y, 1, bp) : (y) => rig.torsoBackAt(y);
    // dołek boczny: wgłębienie obrysu między grzebieniem biodra a krętarzem (nad yH)
    const hol = {
      y: lerp(rig.yW, rig.yH, 0.6),
      r: Math.max(4, (rig.yH - rig.yW) * 0.45),
      depth: 3.2 * (rig.hp / 30) * bp.buttHollow
    };
    const widthFn = bp.buttHollow === 0 ? rig.torsoWidthAt : (y) => rig.torsoWidthAt(y) - hol.depth * dome(y, hol.y, hol.r, hol.r, 1);
    const fns = { s: widthFn, f: rig.torsoFrontAt, b: backFn, b0: back0 };
    const ys = [rig.torsoTop];
    for (const [a, b, n] of TORSO_SEG) {
      for (let i = 1; i <= n; i++) ys.push(rig[a] + (rig[b] - rig[a]) * (i / n));
    }
    {
      const y = rig.torsoTop - NECK_DY;
      stations.push(makeStation(y, fns.s(y), fns.f(y), fns.b(y), { part: 'szyja' }));
    }
    for (const y of ys) {
      stations.push(makeStation(y, fns.s(y), fns.f(y), fns.b(y), { part: 'tulow' }));
    }
    for (const dy of THIGH_DY) {
      const y = yC + dy;
      // pod kroczem przekrój dzieli się na dwa uda; s to zewnętrzny obrys obu ud razem (jak w 2D)
      stations.push(makeStation(y, fns.s(y), fns.f(y), fns.b(y), { part: 'uda', split: true }));
    }

    for (const st of stations) {
      st.r.b0 = back0(st.y);
      st.d = {};
      st.vm = {};
      st.vp = {};
      for (const k in fns) {
        st.d[k] = slopes(fns[k], st.y);
        st.vm[k] = fns[k](st.y - 1e-7);
        st.vp[k] = fns[k](st.y + 1e-7);
      }
    }

    // Płaty pośladków: na każdej stacji, gdzie kopuła wystaje ponad tył bez pośladka.
    for (const st of stations) {
      const A = st.r.b - st.r.b0;
      if (D && A > 0.05) makeLobe(st, A, bp);
    }
    const butt = buildButt(rig, bp, D, stations, hol);

    const M = {
      stations,
      butt,
      zrodlo: fns,
      // obrys z przodu i z boku liczony z modelu (do porównania z rysunkami 2D)
      widthAt: (y) => profileAt(stations, 's', y),
      frontAt: (y) => profileAt(stations, 'f', y),
      backAt: (y, buttK = 1) => {
        const b = profileAt(stations, 'b', y);
        if (buttK === 1) return b;
        const b0 = profileAt(stations, 'b0', y);
        return b0 + buttK * (b - b0);
      },
      ring,
      radiusAt,
      updateExponents
    };

    // Głębokość skóry z przodu (z ≥ 0) w punkcie (x, y) przekroju: superelipsa stacji (wykładnik z najbliższych
    // stacji, liniowo), na osi ciała równa M.frontAt(y). Poza obrysem (|x| ≥ szerokość) zwraca 0.
    M.frontZAt = (x, y) => {
      const sw = M.widthAt(y), fz = M.frontAt(y);
      if (Math.abs(x) >= sw) return 0;
      let i = 0;
      while (i < stations.length - 2 && stations[i + 1].y < y) i++;
      const a = stations[i], b = stations[i + 1];
      const t = Math.max(0, Math.min(1, (y - a.y) / ((b.y - a.y) || 1)));
      const n = a.n.f + (b.n.f - a.n.f) * t;
      return fz * Math.pow(1 - Math.pow(Math.abs(x) / sw, n), 1 / n);
    };

    // Piersi (M4a). Podstawa liczona na powierzchni klatki z modelu; sp to liczby z suwaków (computeBreastSpec),
    // także dla rig ze zmienionym zwisem (pozy z grawitacją), bo powierzchnia klatki od zwisu nie zależy.
    const E = engineApi();
    M.podstawaPiersi = (sp) => E.breastBaseOn(rig, sp, M.frontAt);
    // k = -1 lewa, +1 prawa; P = suwaki (domyślnie rig). Pozycje bez bustY (rysunek przesuwa całość o bustY).
    M.piersi = (k = 1, P = rig) => {
      const sp = E.computeBreastSpec(P, k);
      const B = M.podstawaPiersi(sp);
      const cy = (B.yTop + B.yFold) / 2, ry = (B.yFold - B.yTop) / 2;
      // Nasada nie wychodzi za bok klatki (BASE_SIDE szerokości przekroju). Duża pierś z przodu jest szersza
      // niż nasada (B.xOut): ta różnica to objętość wylewająca się na bok, nie podstawa.
      const xOutBase = Math.min(B.xOut, BASE_SIDE * M.widthAt(cy));
      const cx = k * (B.xIn + xOutBase) / 2, rx = (xOutBase - B.xIn) / 2;
      // Brzeg podstawy: owal (x od mostka do boku, y od górnego brzegu do fałdu) przyklejony do skóry klatki.
      const krawedz = (seg = 16) => {
        const out = [];
        for (let j = 0; j < seg; j++) {
          const a = (j / seg) * Math.PI * 2;
          const y = cy + ry * Math.sin(a);
          const lim = BASE_SIDE * M.widthAt(y);
          const x = Math.max(-lim, Math.min(lim, cx + rx * Math.cos(a)));
          out.push([x, y, M.frontZAt(x, y)]);
        }
        return out;
      };
      return {
        k,
        podstawa: {
          yTop: B.yTop, yFold: B.yFold, yBot: B.yBot, yApex: B.yApex,
          srodek: [cx, cy, M.frontZAt(cx, cy)], rx, ry,
          xIn: k * B.xIn, xOut: k * xOutBase, xPrzod: k * B.xOut, zTop: B.zTop, zMid: B.zMid, zFold: B.zFold,
          krawedz
        },
        // h: szczyt nad klatką (profil); reszta to dotychczasowe liczby kształtu (projekcja, zwis, stożek, hak…).
        objetosc: Object.assign({ h: B.h }, sp),
        bustY: P.bustY || 0
      };
    };

    // P1: szkielet ze stawami liczonymi z kształtu (patrz szkielet() niżej). M.joints = stawy w spoczynku.
    M.szkielet = szkielet(rig, M);
    M.joints = M.szkielet.spoczynek;
    return M;
  }

  // ---------- P1: jedna tabela póz i szkielet z modelu ----------
  // POSES: same kąty stawów (stopnie), jedna tabela dla przodu, profilu i 3D (MODEL-CIALA.md, sekcja 7).
  // Rysunki jeszcze jej nie czytają (do P6 rysują z E.POSES, PROFILE_POSE_FIX i POSE_3D_FIX).
  // Kąty jak w kukle 3D (buildSkeleton): kończyny w układzie świata od pionu w dół (+ w przód),
  //   tp: tułów nad lędźwiami (od pionu, + w przód), miednica: dół kręgosłupa (kąt przechodzi w tp do 0,65 wysokości tułowia),
  //   gp: głowa względem szyi, roll: obrót całego ciała wokół osi tułowia (leżenie na boku),
  //   armW/armB: ramię przód-tył/na bok, el: łokieć (przedramię = armW + el), hip/hipB: udo, kn: kolano (goleń = hip − kn),
  //   ank: kostka względem goleni, pieta: uniesienie pięty (stopa na palcach).
  // Skąd liczby: E.POSES; kucanie z PROFILE_POSE_FIX (wzorzec Arka 17.12; P4a: biodro 118, kolano 160, żeby pośladek
  // zszedł tuż nad pięty), czworaka z POSE_3D_FIX (arkusz);
  // miednica = dawne reguły 3D (tp·0,82; pochylenie tp·0,75; czworaka tp + 22; leżenie tp); pieta z FOOT_HEEL_LIFT.
  const POSE_KEYS = ['tp', 'miednica', 'gp', 'roll', 'armW', 'armB', 'el', 'hip', 'hipB', 'kn', 'ank', 'pieta'];
  const POSES = {
    stoi:       { tp: 0,   miednica: 0,    gp: 0,   roll: 0,  armW: [3, 3],       armB: [0, 0],   el: [6, 6],     hip: [0, 0],     hipB: [0, 0],  kn: [0, 0],     ank: [0, 0],     pieta: [0, 0] },
    kucanie:    { tp: 40,  miednica: 32.8, gp: -34, roll: 0,  armW: [32, 32],     armB: [-6, 6],  el: [12, 12],   hip: [118, 118], hipB: [22, 22], kn: [160, 160], ank: [-30, -30], pieta: [26, 26] },
    schylanie:  { tp: 82,  miednica: 61.5, gp: -54, roll: 0,  armW: [2, 2],       armB: [-2, 2],  el: [4, 4],     hip: [-4, -4],   hipB: [0, 0],  kn: [4, 4],     ank: [-4, -4],   pieta: [0, 0] },
    kleczy:     { tp: 3,   miednica: 2.5,  gp: 0,   roll: 0,  armW: [10, 10],     armB: [2, -2],  el: [18, 18],   hip: [2, 2],     hipB: [2, 2],  kn: [95, 95],   ank: [65, 65],   pieta: [0, 0] },
    lawa:       { tp: 2,   miednica: 1.6,  gp: 0,   roll: 0,  armW: [24, 24],     armB: [2, -2],  el: [48, 48],   hip: [88, 88],   hipB: [2, 2],  kn: [88, 88],   ank: [0, 0],     pieta: [0, 0] },
    czworaka:   { tp: 63,  miednica: 85,   gp: -67, roll: 0,  armW: [0, 0],       armB: [0, 0],   el: [0, 0],     hip: [6, 6],     hipB: [0, 0],  kn: [105, 105], ank: [-99, -99], pieta: [75, 75] },
    bieg:       { tp: 16,  miednica: 13.1, gp: -8,  roll: 0,  armW: [46, -34],    armB: [5, -5],  el: [88, 82],   hip: [54, -30],  hipB: [0, 0],  kn: [78, 92],   ank: [-10, 24],  pieta: [0, 0] },
    chod:       { tp: 4,   miednica: 3.3,  gp: -2,  roll: 0,  armW: [22, -20],    armB: [3, -3],  el: [18, 12],   hip: [26, -22],  hipB: [0, 0],  kn: [14, 24],   ank: [-4, 12],   pieta: [0, 0] },
    skok:       { tp: -5,  miednica: -4.1, gp: 3,   roll: 0,  armW: [-148, -160], armB: [40, 40], el: [-14, -10], hip: [18, 12],   hipB: [10, 10], kn: [104, 114], ank: [38, 44],  pieta: [0, 0] },
    lezy_plecy: { tp: -90, miednica: -90,  gp: 0,   roll: 0,  armW: [84, 84],     armB: [14, 14], el: [4, 4],     hip: [90, 90],   hipB: [6, 6],  kn: [4, 4],     ank: [0, 0],     pieta: [0, 0] },
    lezy_bok:   { tp: -90, miednica: -90,  gp: 0,   roll: 90, armW: [100, 100],   armB: [6, 6],   el: [100, 100], hip: [112, 120], hipB: [4, 4],  kn: [48, 58],   ank: [0, 0],     pieta: [0, 0] },
    sieganie:   { tp: 5,   miednica: 4.1,  gp: -3,  roll: 0,  armW: [80, 20],     armB: [48, 12], el: [16, 26],   hip: [2, -2],    hipB: [3, 3],  kn: [4, 6],     ank: [-2, 2],    pieta: [0, 0] }
  };
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const rad = (d) => (d * Math.PI) / 180;

  // Kierunek kończyny (jak limbDir w kukle 3D, ale w układzie rysunku: y w dół, z w przód).
  function limbDir(side, sagDeg, abdDeg) {
    const a = rad(sagDeg), b = rad(abdDeg), cb = Math.cos(b);
    return [side * Math.sin(b), Math.cos(a) * cb, Math.sin(a) * cb];
  }
  const add = (p, d, s) => [p[0] + d[0] * s, p[1] + d[1] * s, p[2] + d[2] * s];
  const pt = (p) => ({ x: p[0], y: p[1], z: p[2] });

  // Szkielet: stawy i długości kości z kształtu postaci (rig + M), te same wzory co dziś w kukle 3D
  // (biodro z szerokości M na wysokości bioder, kolano yK, kostka yAnk, bark shX/shY, ręka bark–krocze).
  // ustaw(poza) = kinematyka prosta: krocze stoi w miejscu (oparcie o podłogę przyjdzie w P3/P4),
  // kręgosłup całkowany w 16 odcinkach od krocza do szyi, kończyny według kątów z POSES.
  // Poprawki zależne od pozy (ręka omija biodro, dłonie do podłogi na czworaka) nie należą do P1.
  function szkielet(rig, M) {
    const yC = rig.yC, top = rig.torsoTop;
    const wHip = M.widthAt(rig.yH);
    const hipX = Math.max(rig.gap + rig.thighR0 * 0.90, wHip - rig.thighR0 * 0.94);
    const body = (rig.C && rig.C.body) || {};
    const armK = clamp(Number.isFinite(body.armLen3d) ? body.armLen3d : 1, 0.8, 1.2);
    const armBase = yC - rig.shY;
    const armLen = (armBase > 20 ? armBase : rig.armLen) * armK; // = armLen3D w kukla3d-torso.js
    const shZ = -rig.armR * 0.46;                                 // bark lekko za osią, jak w 3D
    const headDist = Math.max(rig.headH * 0.65, top - rig.headCY);
    const kosci = {
      udo: Math.max(18, rig.yK - yC + 2),
      golen: Math.max(18, rig.yAnk - rig.yK),
      stopa: rig.footLen * 0.70,         // kostka–śródstopie (FOOT_BALL_F w 3D)
      ramie: armLen * 0.5,
      przedramie: armLen * 0.5,
      szyja: Math.max(4, headDist - rig.headH * 0.55),
      glowa: rig.headH * 0.55
    };
    const N = 16, span = Math.max(1, yC - top);

    function ustaw(poza) {
      const P = typeof poza === 'string' ? (POSES[poza] || POSES.stoi) : poza;
      // kręgosłup: węzły od krocza (t = 0) do szyi (t = 1)
      const ang = (t) => lerp(P.miednica, P.tp, sstep(0, 0.65, t));
      const sp = [{ p: [0, yC, 0], a: ang(0) }];
      for (let i = 1; i <= N; i++) {
        const a = ang(i / N), mid = rad((sp[i - 1].a + a) / 2), ds = span / N;
        const q = sp[i - 1].p;
        sp.push({ p: [0, q[1] - ds * Math.cos(mid), q[2] + ds * Math.sin(mid)], a });
      }
      const at = (y) => {
        const f = clamp((yC - y) / span, 0, 1) * N, i = Math.min(N - 1, Math.floor(f)), u = f - i;
        const a = sp[i], b = sp[i + 1], d = rad(lerp(a.a, b.a, u));
        return {
          p: [0, lerp(a.p[1], b.p[1], u), lerp(a.p[2], b.p[2], u)],
          up: [0, -Math.cos(d), Math.sin(d)], fwd: [0, Math.sin(d), Math.cos(d)], a: lerp(a.a, b.a, u)
        };
      };
      const S = {};
      const miedn = at(yC), szyja = at(top), barki = at(rig.shY);
      S.krocze = miedn.p;
      S.ledzwie = at(rig.yW).p;
      S.klatka = at(rig.yA).p;
      S.szyja = szyja.p;
      S.szyjaGora = add(szyja.p, szyja.up, kosci.szyja);
      const ga = rad(szyja.a + P.gp);
      S.glowa = add(S.szyjaGora, [0, -Math.cos(ga), Math.sin(ga)], kosci.glowa);
      for (const [i, s, n] of [[0, -1, 'L'], [1, 1, 'P']]) {
        let b = add(add(barki.p, [s, 0, 0], rig.shX), barki.fwd, shZ);
        S['bark' + n] = b;
        S['lokiec' + n] = b = add(b, limbDir(s, P.armW[i], P.armB[i]), kosci.ramie);
        S['nadgarstek' + n] = add(b, limbDir(s, P.armW[i] + P.el[i], P.armB[i] * 0.6), kosci.przedramie);
        let h = add(add(add(miedn.p, [s, 0, 0], hipX), miedn.up, 2), miedn.fwd, 1);
        S['biodro' + n] = h;
        S['kolano' + n] = h = add(h, limbDir(s, P.hip[i], P.hipB[i]), kosci.udo);
        const kDeg = P.hip[i] - P.kn[i];
        S['kostka' + n] = h = add(h, limbDir(s, kDeg, P.hipB[i] * 0.85), kosci.golen);
        const fd = rad(P.ank[i] - kDeg + P.pieta[i]);
        S['srodstopie' + n] = add(h, [0, Math.sin(fd), Math.cos(fd)], kosci.stopa);
      }
      if (P.roll) {
        // obrót wokół osi przez krocze wzdłuż z (przy leżeniu to oś tułowia), jak P.19 w 3D
        const c = Math.cos(rad(P.roll)), s = Math.sin(rad(P.roll));
        for (const k in S) {
          const [x, y, z] = S[k], dy = y - yC;
          S[k] = [x * c + dy * s, yC - x * s + dy * c, z];
        }
      }
      const out = {};
      for (const k in S) out[k] = pt(S[k]);
      return out;
    }
    // Kości (rodzic, dziecko, długość) do sprawdzania, że poza ich nie rozciąga.
    const lista = [['szyja', 'szyjaGora', kosci.szyja], ['szyjaGora', 'glowa', kosci.glowa]];
    for (const n of ['L', 'P']) {
      lista.push(['bark' + n, 'lokiec' + n, kosci.ramie], ['lokiec' + n, 'nadgarstek' + n, kosci.przedramie],
        ['biodro' + n, 'kolano' + n, kosci.udo], ['kolano' + n, 'kostka' + n, kosci.golen], ['kostka' + n, 'srodstopie' + n, kosci.stopa]);
    }
    const zero = { tp: 0, miednica: 0, gp: 0, roll: 0 };
    for (const k of POSE_KEYS) if (!(k in zero)) zero[k] = [0, 0];
    return { kosci, lista, ustaw, spoczynek: ustaw(zero), POSES };
  }

  const api = { modelCiala, MODEL_CIALA: { POSES, POSE_KEYS, N_TORSO, NECK_DY, TORSO_SEG, THIGH_DY, BUTT_KEYS, ellipseDiag, exponentFor, ring, radiusAt, lobeBackZ, makeLobe, sstep } };
  if (typeof window !== 'undefined') {
    window.EdytorV2 = Object.assign(window.EdytorV2 || {}, api);
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
