// Edytor postaci v2 — jednolity model anatomiczny 3D/2D od zera.
// Zasada główna: "Bez ubrania" i "Kukła" używają DOKŁADNIE tego samego modelu ciała, tych samych piersi,
// tych samych obłych mięśni (pośladki, brzuch, biodra, uda, łydki, ramiona) oraz włosów i zarostu postaci.
(function () {
  'use strict';

  const INK = '#221c16';
  const NS = 'stroke-linecap="round" stroke-linejoin="round"';
  const rad = Math.PI / 180;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const f = v => (+v).toFixed(1);

  // Gładki dzwon cosinusowy C2 o płaskim szczycie (brak trójkątnych szpiców!)
  // power < 1 daje pełny, obły łuk (jak prawdziwy okrągły brzuch czy pośladek)
  function dome(y, center, rUp, rDown, power = 0.85) {
    const r = y < center ? rUp : rDown;
    if (r <= 0.001) return 0;
    const u = Math.abs(y - center) / r;
    if (u >= 1) return 0;
    return Math.pow(0.5 + 0.5 * Math.cos(Math.PI * u), power);
  }

  // Gładkie przejście S-krzywą (smoothstep C2)
  function sstep(a, b, y) {
    const t = clamp((y - a) / ((b - a) || 1), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function shadeHex(hex, k) {
    if (!hex || !hex.startsWith('#')) return hex || '#888';
    const h = hex.length === 4 ? '#' + [...hex.slice(1)].map(c => c + c).join('') : hex;
    const n = parseInt(h.slice(1), 16);
    const r = clamp(Math.round(((n >> 16) & 255) * k), 0, 255);
    const g = clamp(Math.round(((n >> 8) & 255) * k), 0, 255);
    const b = clamp(Math.round((n & 255) * k), 0, 255);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  // Gęsta ścieżka Catmull-Rom -> Cubic Bezier (dla gęstych próbek daje idealnie gładkie łuki)
  function polyCurve(pts, closed = false, tension = 0.5) {
    const n = pts.length;
    if (n < 2) return '';
    if (n === 2) return `M${f(pts[0][0])} ${f(pts[0][1])}L${f(pts[1][0])} ${f(pts[1][1])}` + (closed ? 'Z' : '');
    const pt = i => closed ? pts[(i + n) % n] : pts[clamp(i, 0, n - 1)];
    let d = `M${f(pts[0][0])} ${f(pts[0][1])}`;
    const end = closed ? n : n - 1;
    for (let i = 0; i < end; i++) {
      const p0 = pt(i - 1), p1 = pt(i), p2 = pt(i + 1), p3 = pt(i + 2);
      const c1x = p1[0] + (p2[0] - p0[0]) * (tension / 3);
      const c1y = p1[1] + (p2[1] - p0[1]) * (tension / 3);
      const c2x = p2[0] - (p3[0] - p1[0]) * (tension / 3);
      const c2y = p2[1] - (p3[1] - p1[1]) * (tension / 3);
      d += `C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(p2[0])} ${f(p2[1])}`;
    }
    return closed ? d + 'Z' : d;
  }

  // ---------- 1. Analityczny model anatomiczny postaci ----------
  // Kopuła pośladka w 2D: wykładnik góry (większy = łagodniejsze wejście z krzyża), wykładnik dołu
  // i koniec dołu w px pod kroczem.
  const BUTT_TOP_Q = 1.4;
  const BUTT_DN_P = 1.3;
  // Gładka wersja kopuły tylko dla profilu na stojąco (rysunek 2D): oba końce wchodzą w tył stycznie (wykładnik > 1,6).
  const BUTT_TOP_Q_SMOOTH = 1.9;
  const BUTT_DN_P_SMOOTH = 2.0;
  const BUTT_DN_END = 3.5; // = odstęp stacji uda w model-ciala.js (THIGH_DY), koniec kopuły trafia w stację

  function buildBody(C) {
    const P = C.body || {};
    const fem = P.sex !== 'm';
    const sc = P.height ?? 1;
    const hs = P.headScale ?? 1;

    const grd = 278;
    const torsoTop = 94;
    const yC = P.crotchY ?? (fem ? 180 : 184);
    const bh = yC - torsoTop;
    const neckLen = P.neckLen ?? (fem ? 10 : 8);
    const headH = 21.5 * hs;
    const headW = (P.headW ?? (fem ? 17.2 : 18.2)) * hs;
    const headCY = torsoTop - neckLen - headH * 0.84;
    const nw = (P.neckW ?? (fem ? 6.4 : 8.4)) * hs;

    const yS = torsoTop + 7;                         // barki
    const yA = torsoTop + 19;                        // pacha / klatka
    const yW = torsoTop + bh * (P.waistPos ?? (fem ? 0.45 : 0.52)); // talia
    const yH = lerp(yW, yC, 0.64);                   // najszersze biodra / krętarz
    const yBel = lerp(yW, yC, P.bellyPos ?? 0.46);   // szczyt brzucha
    const yButt = lerp(yW, yC, P.buttPos ?? 0.68);   // szczyt pośladków
    const yK = lerp(yC, grd - 12, 0.48);             // kolano
    const yAnk = grd - 11;                           // kostka

    const sh = P.shoulders ?? (fem ? 26 : 36);
    const ch = P.chest ?? (fem ? 24 : 33);
    const wa = P.waist ?? (fem ? 17 : 27);
    const hp = P.hips ?? (fem ? 30 : 28);
    const bel = P.belly ?? 0;                        // 0..1.1
    const belSag = P.bellySag ?? 0;                  // 0..1
    const butt = P.butt ?? (fem ? 1.0 : 0.65);       // 0.3..1.8

    // Krzywizna pośladka/lędźwi w pozach ze zgiętym biodrem: wspólne suwaki (butt/buttPos/buttSag/lumbar)
    // powyżej + osobne korekty dopieszczające tylko dla tych 4 póz (domyślnie 0 = brak zmiany)
    const BENT_HIP_POSES = ['kucanie', 'schylanie', 'czworaka', 'lawa'];
    const buttCorrect = {}, lumbarCorrect = {};
    for (const k of BENT_HIP_POSES) {
      buttCorrect[k] = clamp((P.buttCorrect && P.buttCorrect[k]) || 0, -1, 1);
      lumbarCorrect[k] = clamp((P.lumbarCorrect && P.lumbarCorrect[k]) || 0, -1, 1);
    }

    // Opcjonalne nadpisania kątów stawów kukły (delta względem pozy bazowej; puste/undefined = brak zmiany)
    const poseJoints = normalizePoseJoints(P.poseJoints);

    // Nogi sprzężone z biodrami (płynne zwężanie bez kanciastych "bryczesów")
    const gap = (fem ? (P.thighGap ?? 0.6) : 1.4) * 0.5;
    const thighR0 = Math.max(8, (hp - gap) * 0.5 * (P.thigh ?? 1));
    const kn = clamp(thighR0 * 0.54 * (P.knee ?? 1), 5.4, 14.5);
    const cf = clamp(kn * 1.12 * (P.calf ?? 1), 6.0, 15.8);
    const an = clamp(cf * 0.45 * (P.ankle ?? 1), 3.4, 7.8);
    const footLen = (15 + an * 1.35) * (P.footLen ?? 1);

    // Głębokości profilu (oś kręgosłupa = 0, + przód, + tył jako odległości od osi)
    const fChest0 = ch * 0.56 * (P.chestDepth ?? 1);
    const bChest0 = ch * 0.50 * (P.backFull ?? 1);
    const fWaist0 = wa * 0.56;
    const bWaist0 = Math.max(5.5, wa * 0.48 - (P.lumbar ?? 0.35) * 3.5);
    const fPelvis0 = hp * 0.46;
    const bPelvis0 = hp * 0.42;

    // Analityczna pół-szerokość tułowia i bioder z przodu wAt(y): ZERO szpiców!
    function torsoWidthAt(y) {
      if (y <= torsoTop - 2) return nw * 0.96;
      if (y < yS) {
        // Płynny spadek barku (trapez -> deltoid)
        const t = sstep(torsoTop - 2, yS, y);
        return lerp(nw * 0.98, sh, Math.pow(t, 0.75));
      }
      if (y < yA) {
        const t = sstep(yS, yA, y);
        return lerp(sh, ch, t);
      }
      // Bazowa klepsydra od pachy (ch) przez talię (wa) do bioder (hp) i krocza
      let base;
      if (y < yW) {
        base = lerp(ch, wa, sstep(yA, yW, y));
      } else if (y < yH) {
        // U kobiet miękki, długi łuk bioder; u mężczyzn prostszy korpus
        base = lerp(wa, hp, sstep(yW, yH, y));
      } else {
        base = lerp(hp, gap + thighR0 * 2 * 0.96, sstep(yH, yC + 6, y));
      }
      // Szeroki, łagodny dzwon brzucha w talii/brzuchu (rozciągnięty od żeber po biodra — brak ostrych boczków!)
      const belWide = bel * (fem ? 8.5 : 6.5) * dome(y, yBel, yBel - yA + 4, yC - yBel + 10, 0.9);
      return base + belWide;
    }

    // Analityczny przód tułowia w profilu fAt(y) — gładki, okrągły brzuch (dome power=0.8)
    function torsoFrontAt(y) {
      if (y <= torsoTop - 2) return nw * 0.88;
      let base;
      if (y < yA) base = lerp(nw * 0.9, fChest0, sstep(torsoTop - 2, yA, y));
      else if (y < yW) base = lerp(fChest0, fWaist0, sstep(yA, yW, y));
      else if (y < yC) base = lerp(fWaist0, fPelvis0, sstep(yW, yC, y));
      else base = lerp(fPelvis0, thighR0 * 0.92, sstep(yC, yC + 14, y));

      // Wypukłość klatki / mostka + obły brzuch (szeroki promień w górę i w dół -> gładki łuk, zero stożka!)
      const ribDome = fChest0 * 0.12 * dome(y, yA + 2, 16, 18, 1.0);
      const belCenter = yBel + belSag * 7;
      const belUp = Math.max(24, belCenter - (yA + 6));
      const belDn = Math.max(20, (yC + 6 + belSag * 6) - belCenter);
      const belDome = bel * 21 * dome(y, belCenter, belUp, belDn, 0.78);
      return base + ribDome + belDome;
    }

    // Analityczny tył tułowia w profilu bAt(y) — okrągłe łopatki, wcięcie lędźwi i bardzo obły pośladek!
    // buttK: mnożnik samej kopuły pośladka (1 = bez zmian); używany przez korekty pozowe (Pochylenie)
    function torsoBackAt(y, buttK = 1) {
      if (y <= torsoTop - 2) return nw * 0.98;
      let base;
      if (y < yA) base = lerp(nw * 1.0, bChest0, sstep(torsoTop - 2, yA, y));
      else if (y < yW) base = lerp(bChest0, bWaist0, sstep(yA, yW, y));
      else if (y < yC) base = lerp(bWaist0, bPelvis0, sstep(yW, yC, y));
      else base = lerp(bPelvis0, thighR0 * 0.85, sstep(yC, yC + 14, y));

      // Łopatki: płaska, szeroka kopuła (u człowieka łopatka ledwie zaznacza się na plecach, nie tworzy garbu)
      const scapDome = (bChest0 * 0.06) * dome(y, yA + 2, 22, 26, 1.0);
      // Pośladek: szeroki, łagodny pół-owal o dużym promieniu. Tej kopuły używa kukła 3D (do etapu T2);
      // rysunki 2D biorą tył z profileBackAt (kopuła buttDomeAt niżej).
      const buttDome = buttDomeP.amp * buttK * dome(y, buttDomeP.center, buttDomeP.up, buttDomeP.dn, 0.78);
      return base + scapDome + buttDome;
    }

    // Kopuła pośladka w rysunkach 2D (wysunięcie tyłu ponad plecy bez pośladka), z suwakami
    // buttProj, buttTop, buttFold. Obie połowy to krzywa (1 − u²)^q, wypukła na całej długości:
    // tył idzie od krzyża jednym łukiem przez szczyt do uda, bez wklęsłych ogonów (dawny „balon”).
    // Dół kończy się przy kroczu (rysunek tułowia w profilu kończy się na yC, niżej rysuje się udo),
    // więc pod pośladkiem nie zostaje półka.
    const buttCenter = yButt + (P.buttSag || 0) * 5;
    const buttDomeP = {
      center: buttCenter,
      up: Math.max(26, buttCenter - (yW - 7)),
      dn: Math.max(20, (yC + 12) - buttCenter),
      // dół kończy się na pierwszej stacji uda z modelu ciała (co 3,5 px pod kroczem), co najmniej 6 px pod szczytem
      amp: 4.2 + butt * 7.2 + bel * 1.4
    };
    buttDomeP.dn2 = (yC + BUTT_DN_END * Math.max(1, Math.ceil((buttCenter + 6 - yC) / BUTT_DN_END))) - buttCenter;
    // Dół gładkiej kopuły (profil na stojąco): co najmniej 6 px pod szczytem, a przy dużej wysokości kopuły ~0,9 jej wysokości
    // (bez płaskiej półki pod nią); kończy się na stacji uda (co 3,5 px pod kroczem, najniższa 14 px).
    buttDomeP.dn2s = (yC + BUTT_DN_END * clamp(Math.ceil((buttCenter + Math.max(6, 0.9 * buttDomeP.amp) - yC) / BUTT_DN_END), 1, 4)) - buttCenter;
    function buttDomeAt(y, o, smooth) {
      const D = buttDomeP;
      const qTop = smooth ? BUTT_TOP_Q_SMOOTH : BUTT_TOP_Q, qDn = smooth ? BUTT_DN_P_SMOOTH : BUTT_DN_P;
      const dn = smooth ? D.dn2s : D.dn2;
      const top = (o && o.buttTop) || 0, fold = (o && o.buttFold) || 0;
      const proj = o && Number.isFinite(o.buttProj) ? o.buttProj : 1;
      let v;
      if (y < D.center) {
        const u = (D.center - y) / (D.up * (1 + 0.12 * top));
        if (u >= 1) return 0;
        v = Math.pow(1 - u * u, qTop - 0.25 * top);
      } else {
        const u = (y - D.center) / dn;
        if (u >= 1) return 0;
        v = Math.pow(1 - u * u, qDn - 0.3 * fold);
      }
      return D.amp * proj * v;
    }

    // Ręce
    const armR = P.armThick ?? (fem ? 5.4 : 7.8);
    const foreR = armR * (P.forearmTaper ?? 0.78);
    const wristR = Math.max(2.7, foreR * 0.60);
    const handW = P.handSize ?? (fem ? 4.4 : 5.8);
    const shX = sh - armR * 0.72;
    const shY = yS + armR * 0.65;
    const maxTorsoW = Math.max(ch, torsoWidthAt(yBel), torsoWidthAt(yH));
    const handRestX = maxTorsoW + armR * 0.75 + 2.5;
    const armLen = (yC + 14) - shY;

    // Wspólny parametryczny system piersi (1:1 dla Front, Profil, Bez ubrania, Ubrania i Kukły)
    // Przygotowane pod przyszłe suwaki Etapu B: rozmiar, długość/zwis, szerokość, pełność/kształt, projekcja, rozstaw (+ asymetria)
    const bust = fem ? (P.bust ?? 0.48) : 0;           // 0..1.25   rozmiar
    const bustDroop = P.bustDroop ?? 0.22;             // -0.1..1.0 długość / zwis
    const bustWidth = P.bustWidth ?? 1.0;              // 0.65..1.4 szerokość podstawy
    const bustFullTop = P.bustTop ?? 0.45;             // 0..1      pełność góry / kształt (0 = łezka/dzwon, 1 = pełna kula)
    const bustProj = P.bustProj ?? 1.0;                // 0.55..1.45 projekcja (odstawanie)
    const bustSpread = P.bustSpread ?? 0.22;           // 0..0.75   rozstaw na boki (East-West)
    const bustBell = P.bustBell ?? 0;                  // 0..1      kształt dzwonu (węższe u góry, cięższy dół)
    const bustAsym = P.bustAsym ?? 0;                  // -0.5..0.5 asymetria lewa/prawa
    const bustRotL = clamp(P.bustRotL ?? 0, -20, 20);   // ° obrót lewej piersi wokół własnej osi
    const bustRotR = clamp(P.bustRotR ?? 0, -20, 20);   // ° obrót prawej piersi wokół własnej osi
    const bustHook = clamp(P.bustHook ?? 0, 0, 1);      // 0..1 wcięcie/"hak" górnej krzywej tuż przy klatce przed wybrzuszeniem
    const bustCone = clamp(P.bustCone ?? 0, 0, 1);      // 0..1 stożkowość: ostry czubek, dół w kształt V
    const bustNippleStyle = P.bustNippleStyle ?? 'dot';  // 'none'|'dot'|'areola'|'big'|'inverted'|'offset'
    const bustNippleSize = P.bustNippleSize ?? 1;        // 0.5..1.8
    const bustNippleOffsetX = P.bustNippleOffsetX ?? 3.2;
    const bustBaseY = yA + 4;

    const rig = {
      C, P, fem, sc, hs, grd, torsoTop, yS, yA, yW, yBel, yH, yButt, yC, yK, yAnk, bh,
      neckLen, headH, headW, headCY, nw,
      sh, ch, wa, hp, bel, belSag, butt, buttCorrect, lumbarCorrect, poseJoints,
      gap, thighR0, kn, cf, an, footLen,
      armR, foreR, wristR, handW, shX, shY, handRestX, armLen,
      bust, bustDroop, bustWidth, bustFullTop, bustProj, bustSpread, bustBell, bustAsym, bustRotL, bustRotR, bustHook, bustCone,
      bustNippleStyle, bustNippleSize, bustNippleOffsetX, bustBaseY, bustY: P.bustY ?? 0,
      torsoWidthAt, torsoFrontAt, torsoBackAt
    };
    // M3: kopuła pośladka dla modelu ciała (dwa płaty, suwaki buttProj, buttTop, buttFold).
    rig.buttDome = buttDomeP;
    rig.buttDomeAt = buttDomeAt;
    // Tył w profilu dla rysunków 2D: plecy bez pośladka + kopuła 2D (o = suwaki pośladka z modelu).
    rig.profileBackAt = (y, buttK = 1, o) => torsoBackAt(y, 0) + buttK * buttDomeAt(y, o);

    // M2 (MODEL-CIALA.md): rysunki 2D tułowia (przód, profil, pozy) czytają obrys z modelu ciała
    // (model-ciala.js), który powstaje z funkcji wyżej. Bez wczytanego model-ciala.js czytają funkcje.
    let model;
    const bodyModel = () => {
      if (model === undefined) {
        const mc = typeof window !== 'undefined' && window.EdytorV2 && window.EdytorV2.modelCiala;
        model = mc ? mc(rig) : null;
      }
      return model;
    };
    rig.bodyModel = bodyModel;
    rig.bodyWidthAt = (y) => { const M = bodyModel(); return M ? M.widthAt(y) : torsoWidthAt(y); };
    rig.bodyFrontAt = (y) => { const M = bodyModel(); return M ? M.frontAt(y) : torsoFrontAt(y); };
    rig.bodyBackAt = (y, buttK = 1) => { const M = bodyModel(); return M ? M.backAt(y, buttK) : rig.profileBackAt(y, buttK); };
    return rig;
  }

  // ---------- 2. Wspólny parametryczny model piersi (Front & Profil) ----------
  // Jedno źródło prawdy: ten sam rozmiar, wysokość kotwicy (yTopOffset), zwis (yBotOffset),
  // wysokość szczytu (yApexOffset), szerokość i projekcja zarówno dla widoku Front, jak i Profil.
  function computeBreastSpec(rig, sideK = 1) {
    const asym = sideK * (rig.bustAsym || 0);
    const sz = clamp(rig.bust * (1 + asym * 0.36), 0.08, 1.35);
    const droop = clamp(rig.bustDroop + asym * 0.22, -0.1, 1.05);
    const fullTop = rig.bustTop ?? rig.bustFullTop;
    const bell = rig.bustBell || 0;
    const width = rig.bustWidth || 1.0;
    const projMul = rig.bustProj || 1.0;
    const spread = rig.bustSpread || 0;
    const rotDeg = sideK < 0 ? (rig.bustRotL || 0) : (rig.bustRotR || 0);
    const hook = rig.bustHook || 0;

    // Wspólna wysokość kotwicy pod obojczykiem (względem rig.yA, gdzie yS + 6 === yA - 6)
    const yTopOffset = -6.0 + droop * 2.2 - fullTop * 1.4 + asym * 1.8;
    const span = (13.0 + sz * 15.0 + droop * 9.5) * (1 + bell * 0.08);
    const yBotOffset = yTopOffset + span;
    const foldFrac = clamp(0.84 - droop * 0.14, 0.62, 0.92);
    const yFoldOffset = yTopOffset + span * foldFrac;
    const cone = clamp(rig.bustCone || 0, 0, 1);
    // Grawitacja: domyślnie każda pierś lekko opada (bazowe 0.25), zwis/dzwon ją pogłębiają, pełna góra ją zmniejsza.
    const grav = clamp(0.25 + droop * 0.85 + bell * 0.20 - fullTop * 0.22 - cone * 0.15, 0, 1.15);
    const apexT = clamp(0.47 + grav * 0.20 - fullTop * 0.06, 0.40, 0.78);
    const yApexOffset = lerp(yTopOffset, yBotOffset, apexT);

    // Wspólna projekcja (Profil) i szerokość/rozstaw (Front)
    const proj = (3.4 + sz * 11.4) * projMul * (1 - spread * 0.16);
    const halfW = (5.4 + sz * 7.2) * width * (1 + bell * 0.06);
    const centerSep = rig.ch * (0.24 + spread * 0.36) + halfW * 0.18;

    return {
      sz, droop, fullTop, bell, width, projMul, spread, rotDeg, hook, cone, grav,
      yTopOffset, span, yBotOffset, yFoldOffset, apexT, yApexOffset,
      proj, halfW, centerSep
    };
  }

  // M4a (MODEL-CIALA.md 4.3): podstawa piersi na klatce. Pierś = podstawa (owal na powierzchni klatki:
  // górny brzeg pod obojczykiem, fałd podpiersiowy, szerokość z przodu) + objętość (wysokość szczytu h nad klatką
  // i reszta liczb z computeBreastSpec). frontAt = głębokość klatki z przodu w funkcji y: z modelu ciała
  // (model-ciala.js, M.podstawaPiersi), a bez modelu z torsoFrontAt. Liczby jak dawniej w krzywych piersi.
  function breastBaseOn(rig, sp, frontAt) {
    const yTop = rig.yA + sp.yTopOffset;
    const yBot = rig.yA + sp.yBotOffset;
    const yApex = rig.yA + sp.yApexOffset;
    // Przy zwisie dolna część piersi opada PONIŻEJ fałdu podpiersiowego i podwija się do niego od spodu
    const yFold = yBot - (yBot - yTop) * clamp(0.10 + sp.grav * 0.16, 0.08, 0.28);
    const yMid = lerp(yTop, yFold, 0.55);
    // Szerokość z przodu (bez zwężenia między rękami w pozach): rW na zewnątrz od środka bx, innerW do mostka
    const rW = (4.2 + sp.sz * 6.0 + sp.proj * 0.32) * sp.width * (1 + sp.bell * 0.06);
    const innerW = breastInnerW(sp, rW);
    const xC = 1.5 + sp.spread * 6.0 + innerW;   // środek bx od osi ciała (frontSep · 0,80)
    return {
      yTop, yBot, yApex, yFold, yMid,
      zTop: frontAt(yTop), zMid: frontAt(yMid), zFold: frontAt(yFold),
      rW, innerW, xC, xIn: xC - innerW, xOut: xC + rW,
      h: sp.proj * (1 - sp.grav * 0.10),         // szczyt nad klatką (w profilu, od zMid)
      frontAt                                     // powierzchnia klatki, z której pierś wyrasta
    };
  }
  // Wewnętrzna połowa szerokości (od środka piersi do mostka) przy zewnętrznej rW.
  function breastInnerW(sp, rW) {
    return rW * lerp(0.68, 0.82, sp.fullTop) * (1 - sp.bell * 0.14) * (1 - sp.hook * 0.32);
  }
  function breastBase(rig, sp) {
    const M = rig.bodyModel ? rig.bodyModel() : null;
    return M && M.podstawaPiersi ? M.podstawaPiersi(sp) : breastBaseOn(rig, sp, rig.torsoFrontAt);
  }

  // Styl sutka/otoczki — osobny, prosty element dorysowany na szczycie piersi (Front i Profil)
  function drawNipple(cxp, cyp, rig, skinFill, sideAng = 0, isProfile = false) {
    const style = rig.bustNippleStyle || 'none';
    if (style === 'none') return '';
    const sz = clamp(rig.bustNippleSize ?? 1, 0.5, 1.8);
    const areolaFill = shadeHex(skinFill, 0.88);
    const r = sideAng * rad, c = Math.cos(r), s = Math.sin(r);
    const off = (dx, dy) => [cxp + dx * c - dy * s, cyp + dx * s + dy * c];
    if (style === 'dot') {
      return `<circle cx="${f(cxp)}" cy="${f(cyp)}" r="${f(1.3 * sz)}" fill="${INK}" opacity="0.72"/>`;
    }
    if (style === 'ring') {
      const rA = 2.6 * sz;
      return `<circle cx="${f(cxp)}" cy="${f(cyp)}" r="${f(rA)}" fill="none" stroke="${INK}" stroke-width="1.3" opacity="0.85"/><circle cx="${f(cxp)}" cy="${f(cyp)}" r="${f(1.1 * sz)}" fill="${INK}" opacity="0.8"/>`;
    }
    if (style === 'areola' || style === 'big') {
      const rA = (style === 'big' ? 4.4 : 3.1) * sz;
      return `<circle cx="${f(cxp)}" cy="${f(cyp)}" r="${f(rA)}" fill="${areolaFill}" stroke="${INK}" stroke-width="1" opacity="0.9"/><circle cx="${f(cxp)}" cy="${f(cyp)}" r="${f(1.2 * sz)}" fill="${INK}" opacity="0.7"/>`;
    }
    if (style === 'inverted') {
      const rA = 3.1 * sz;
      const p1 = off(-rA * 0.55, 0), p2 = off(rA * 0.55, 0);
      return `<circle cx="${f(cxp)}" cy="${f(cyp)}" r="${f(rA)}" fill="${areolaFill}" stroke="${INK}" stroke-width="1" opacity="0.9"/><path fill="none" stroke="${INK}" stroke-width="1" opacity="0.6" d="M${f(p1[0])} ${f(p1[1])}Q${f(cxp)} ${f(cyp + rA * 0.5)} ${f(p2[0])} ${f(p2[1])}"/>`;
    }
    if (style === 'offset') {
      return `<circle cx="${f(cxp)}" cy="${f(cyp)}" r="${f(1.3 * sz)}" fill="${INK}" opacity="0.75"/>`;
    }
    if (style === 'wedge') {
      const rA = 3.8 * sz;
      if (isProfile) {
        // Duża, ostra, klinowa otoczka obejmująca czubek piersi (jak na arkuszu referencyjnym — profil)
        const a0 = -58 * rad, a1 = 58 * rad;
        const q0 = off(Math.cos(a0) * rA, Math.sin(a0) * rA);
        const q1 = off(Math.cos(a1) * rA, Math.sin(a1) * rA);
        return `<path fill="${INK}" opacity="0.82" d="M${f(cxp)} ${f(cyp)}L${f(q0[0])} ${f(q0[1])}A${f(rA)} ${f(rA)} 0 0 1 ${f(q1[0])} ${f(q1[1])}Z"/>`;
      }
      const p1 = [cxp, cyp - rA], p2 = [cxp + rA * 1.15, cyp], p3 = [cxp, cyp + rA], p4 = [cxp - rA * 0.45, cyp];
      return `<path fill="${INK}" opacity="0.8" d="M${f(p1[0])} ${f(p1[1])}Q${f(p2[0])} ${f(p2[1])} ${f(p3[0])} ${f(p3[1])}Q${f(p4[0])} ${f(p4[1])} ${f(p1[0])} ${f(p1[1])}Z"/>`;
    }
    return '';
  }

  // Krzywa piersi z profilu na stojąco (bez obrotu tułowia): punkty [x od osi kręgosłupa w przód, y2d],
  // od nasady na klatce przez sutek do fałdu podpiersiowego. Wspólna dla 2D (buildBreastSVGRaw) i kukły 3D (kukla3d-bust.js).
  function breastProfileCurve(rig, sp) {
    // M4a: podstawa na klatce i wysokość szczytu nad klatką z modelu ciała (breastBase).
    const B = breastBase(rig, sp);
    const { yTop, yBot, yApex, yFold } = B;
    const G = sp.grav;
    const wTop = B.zTop - 0.8;
    const wMid = B.zMid;
    const wFold = B.zFold - 1.5;
    const xApex = wMid + B.h;

    const pts = [];
    // 1) Górny stok: od nasady przy klatce do sutka. Pełna góra = wypukły łuk, grawitacja = długi, płaski/wklęsły stok.
    const NU = 12;
    for (let i = 0; i <= NU; i++) {
      const u = i / NU;
      const convex = Math.sin(u * Math.PI * 0.5);
      let sw = lerp(u, convex, clamp(0.35 + sp.fullTop * 0.75 - sp.bell * 0.25, 0, 1));
      sw = Math.pow(sw, 1 + G * 0.40 + sp.bell * 0.30);
      sw = lerp(sw, u, sp.cone * 0.85);                       // stożek: prosty stok
      sw -= sp.hook * Math.pow(Math.sin(u * Math.PI), 1.3) * 0.34;  // hak: wcięcie przy klatce
      // Stok liczony od skóry klatki na tej samej wysokości (nie od stałego wTop), więc pierś wyrasta
      // z obrysu klatki stycznie (początek kreski leży na kresce klatki) i nie chowa się pod wypukłość mostka (bez uskoku nad piersią).
      // Przy nasadzie stok odchodzi od klatki stycznie (zerowe nachylenie względem skóry), a nie pod kątem.
      sw *= sstep(0, 0.2, u);
      const yu = lerp(yTop, yApex, u);
      pts.push([lerp(B.frontAt(yu), xApex, clamp(sw, 0, 1)), yu]);
    }
    // Początek kreski piersi: ostatni punkt stoku, który leży jeszcze na kresce klatki (bliżej niż pół grubości kreski).
    // Wyżej pierś biegnie po skórze, więc rysuje ją sam obrys tułowia (bez podwójnej kreski i bez uskoku).
    let iStart = 0;
    while (iStart < NU - 1 && pts[iStart + 1][0] - B.frontAt(pts[iStart + 1][1]) < 0.1) iStart++;
    // Przedbieg kreski: kawałek po samej skórze klatki nad iStart. Kreska piersi zaczyna się wtedy w środku kreski
    // klatki (zaokrąglony początek się w niej chowa), więc obie linie przechodzą jedna w drugą bez ząbka.
    const yS0 = pts[iStart][1], lead = [];
    for (let k = 3; k >= 1; k--) {
      const yl = yS0 - k * 1.0;
      if (yl >= yTop - 3) lead.push([B.frontAt(yl), yl]);
    }
    // 2) Dolna część: ciężki, zaokrąglony spód. Najniższy punkt cofnięty pod sutek, potem podwinięcie do fałdu.
    const xLow = lerp(wFold, xApex, clamp(0.46 + G * 0.06 - sp.cone * 0.16, 0.3, 0.62));
    const rx1 = xApex - xLow, ry1 = Math.max(2, yBot - yApex);
    const NL = 7;
    for (let i = 1; i <= NL; i++) {
      const th = (i / NL) * Math.PI * 0.5;
      const cth = Math.pow(Math.cos(th), 0.75 + sp.cone * 1.4);   // <1 = pełny, ciężki spód   // stożek: ostrzejszy czubek
      pts.push([xLow + rx1 * cth, yApex + ry1 * Math.sin(th)]);
    }
    const rx2 = Math.max(1, xLow - wFold), ry2 = Math.max(0.6, yBot - yFold);
    for (let i = 1; i <= 4; i++) {
      const th = Math.PI * 0.5 + (i / 4) * Math.PI * 0.5;
      pts.push([xLow + rx2 * Math.cos(th), yFold + ry2 * Math.sin(th)]);
    }
    // Sutek: na dolnym łuku, skierowany do przodu i w dół proporcjonalnie do grawitacji
    const nipTh = clamp(G * 0.42, 0, 0.6);
    const nipP = [xLow + rx1 * Math.pow(Math.cos(nipTh), 0.75 + sp.cone * 1.4), yApex + ry1 * Math.sin(nipTh)];
    const nipAng = 90 + nipTh * 57.3;
    // Obrót piersi wokół własnej osi (szczytu) — niezależny od pochylenia tułowia
    if (sp.rotDeg) {
      const rr = sp.rotDeg * rad, rc = Math.cos(rr), rs = Math.sin(rr);
      for (const p of [...pts, nipP]) {
        const dx = p[0] - xApex, dy = p[1] - yApex;
        p[0] = xApex + dx * rc - dy * rs;
        p[1] = yApex + dx * rs + dy * rc;
      }
    }
    // Punkty kreski (bez obrotu piersi): przedbieg po klatce + krzywa od iStart. Obrys tułowia to kreska 4 px pod
    // wypełnieniem, więc widać jej zewnętrzną połowę: środek widocznej linii leży 1 px na zewnątrz skóry. Kreskę piersi
    // (2 px) przesuwamy o ten 1 px na zewnątrz tam, gdzie pierś leży jeszcze na klatce, i gasimy przesunięcie, gdy wznosi
    // się nad nią na 2,5 px. Linia klatki przechodzi wtedy w linię piersi płynnie, a reszta piersi wygląda jak dawniej.
    const raw = [...lead, ...pts.slice(iStart)];
    const nUp = lead.length + (NU + 1 - iStart);   // punkty przedbiegu i górnego stoku
    const strokePts = raw.map((q, i) => {
      if (i >= nUp) return q;
      const a0 = raw[Math.max(0, i - 1)], a1 = raw[Math.min(raw.length - 1, i + 1)];
      const dx = a1[0] - a0[0], dy = a1[1] - a0[1], L = Math.hypot(dx, dy) || 1;
      const w = 1 - sstep(0, 2.5, q[0] - B.frontAt(q[1]));
      return [q[0] + w * dy / L, q[1] - w * dx / L];
    });
    return { pts, iStart, lead, strokePts, nipP, nipAng, yTop, yBot, yApex, yFold, wTop, wMid, wFold, xApex, xLow };
  }

  // Obrys jednej piersi z przodu (k = -1 lewa, +1 prawa): punkty konturu po przechyle i ograniczeniach,
  // bez domknięcia u góry (to robi łuk Q przez [bx, yTop - hSpan * 0.12]). Wspólne dla 2D i kukły 3D.
  // Przy opts.gravity rig musi już mieć podniesiony zwis (jak w buildBreastSVGRaw).
  function breastFrontCurve(rig, k, opts = {}) {
    const cx = opts.cx ?? 100;
    const yRef = opts.yRef ?? rig.yA;
    const yScale = opts.yScale ?? 1;
    const maxOuterHalfW = opts.maxOuterHalfW ?? null;
    const sp = computeBreastSpec(rig, k);
    const yShift = opts.gravity ? -sp.yTopOffset * yScale + k * (rig.bustAsym || 0) * 2.2 : 0;
    const yTop = yRef + sp.yTopOffset * yScale + yShift;
    const yBot = yRef + sp.yBotOffset * yScale + yShift;
    const yApex = yRef + sp.yApexOffset * yScale + yShift;
    const yMid = lerp(yTop, yBot, 0.50);
    const hSpan = yBot - yTop;
    // Szerokość miseczki z przodu sprzężona z rozmiarem ORAZ projekcją z profilu (wg rodzaje_piersi.png):
    // większa, mocniej wysunięta pierś jest z przodu szeroka i pełna u dołu, a nie wąską pionową „rurką”.
    let rW = breastBase(rig, sp).rW;
    // Gdy pierś musi się zmieścić między rękami (widok z przodu w pozach z podparciem), zwężamy cały kształt
    // proporcjonalnie zamiast ściskać punkty konturu — piersi nie nachodzą na siebie, kształt zostaje ten sam.
    if (maxOuterHalfW) {
      const inK = lerp(0.68, 0.82, sp.fullTop) * (1 - sp.bell * 0.14) * (1 - sp.hook * 0.32);
      const outer = 1.5 + sp.spread * 6.0 + rW * (inK + 1.0 + sp.spread * 0.48 + sp.bell * 0.2);
      rW *= Math.min(1, (maxOuterHalfW * 0.97 - 1.5 - sp.spread * 6.0) / (outer - 1.5 - sp.spread * 6.0));
    }
    const innerW = breastInnerW(sp, rW);
    // Wewnętrzna krawędź tuż przy mostku, zewnętrzna sięga ku krawędzi klatki
    const frontSep = (1.5 + sp.spread * 6.0 + innerW) / 0.80;

    const bx = cx + k * frontSep * 0.80;
    const tilt = k * (sp.spread * 16 + (opts.gravity ? 0 : sp.droop * 4)) + sp.rotDeg;

    // Profil szerokości góra/środek/dół dla wyraźnego rozróżnienia kształtów (Bell, Round, Tear Drop, Relaxed, Athletic, East-West)
    const G = sp.grav, cone = sp.cone;
    const topW = rW * lerp(0.74, 0.94, sp.fullTop) * (1 - sp.bell * 0.30) * (1 - sp.hook * 0.30) * (1 - G * 0.16);
    const midW = rW * (0.94 + sp.spread * 0.08) * (1 - cone * 0.08);
    // Pełny, zaokrąglony dół miseczki (rośnie z rozmiarem i grawitacją); stożek = zwężony dół w kształt V
    const botW = rW * (0.86 + sp.sz * 0.08 + sp.bell * 0.20 + G * 0.10) * (1 - cone * 0.42);
    const yLowO = lerp(yApex, yBot, 0.58 - cone * 0.18);
    const yLowI = lerp(yApex, yBot, 0.54 - cone * 0.18);
    // Rozstaw (East-West): czubek i sutek odchylone na zewnątrz
    const tipX = bx + k * sp.spread * rW * 0.48;

    const rawPts = [
      [bx + k * topW * 0.85, yTop + hSpan * 0.04],
      ...(sp.hook > 0.05 ? [[bx + k * topW * (0.85 - sp.hook * 0.42), lerp(yTop, yApex, 0.36)]] : []),
      [bx + k * midW * 1.02, lerp(yTop, yApex, 0.72 + sp.hook * 0.12)],
      [bx + k * botW * 0.92, yLowO],
      [tipX, yBot + cone * hSpan * 0.05],
      [bx - k * botW * 0.76, yLowI],
      ...(sp.hook > 0.05 ? [[bx - k * innerW * (1 - sp.hook * 0.35), lerp(yTop, yApex, 0.78)]] : []),
      [bx - k * innerW, lerp(yTop, yApex, 0.65 - sp.hook * 0.25)]
    ];
    const pts = rawPts.map(([px, py]) => {
      const a = tilt * rad, dx = px - bx, dy = py - yMid;
      return [bx + dx * Math.cos(a) - dy * Math.sin(a), yMid + dx * Math.sin(a) + dy * Math.cos(a)];
    });

    const maxTopW = maxOuterHalfW ?? ((rig.bodyWidthAt || rig.torsoWidthAt)(clamp(pts[0][1], rig.yS, rig.yH)) - 0.9);
    if (Math.abs(pts[0][0] - cx) > maxTopW) pts[0][0] = cx + k * maxTopW;
    if (maxOuterHalfW) {
      for (const p of pts) {
        if (Math.abs(p[0] - cx) > maxOuterHalfW) p[0] = cx + k * maxOuterHalfW;
      }
    }
    const nipY = lerp(yApex, yBot, cone * 0.55);
    const nipX0 = lerp(bx, tipX, 0.75);
    const nipTip = rig.bustNippleStyle === 'offset' ? [nipX0 + k * rig.bustNippleOffsetX, nipY] : [nipX0, nipY];
    return { sp, pts, bx, yTop, yApex, yBot, yMid, hSpan, rW, tipX, tilt, nipTip };
  }

  // Wysokość piersi (bustY): przesunięcie całego biustu wzdłuż klatki (+ niżej, − wyżej), wspólne dla wszystkich widoków i póz
  function buildBreastSVG(rig, view, fillCol, opts = {}) {
    const s = buildBreastSVGRaw(rig, view, fillCol, opts);
    const by = rig.bustY || 0;
    if (!by || !s) return s;
    let dx = 0, dy = by * (opts.yScale ?? 1);
    if (view === 'profile' && (opts.chestAngDeg != null || opts.axisAng != null)) {
      const a = (opts.axisAng ?? opts.chestAngDeg) * Math.PI / 180;
      dx = -Math.sin(a) * by; dy = Math.cos(a) * by;
    }
    return `<g transform="translate(${dx.toFixed(2)} ${dy.toFixed(2)})">${s}</g>`;
  }
  function buildBreastSVGRaw(rig, view, fillCol, opts = {}) {
    if (!rig.fem || rig.bust <= 0.03) return '';

    if (view === 'profile') {
      const chestAngDeg = opts.chestAngDeg ?? 0;
      const chestOrigin = opts.chestOrigin ?? null;
      // W profilu pokazujemy dominującą (większą) pierś przy asymetrii
      const domK = (rig.bustAsym || 0) < 0 ? -1 : 1;
      const sp = computeBreastSpec(rig, domK);

      // Tryb grawitacyjny (Pochylenie, Na czworaka): łezka zwisająca pionowo w dół przed brzuchem!
      if (opts.gravity && chestOrigin) {
        const ox = chestOrigin[0], oy = chestOrigin[1];
        const dropLen = (11.5 + sp.sz * 15.0 + sp.droop * 9.0) * (0.92 + sp.projMul * 0.14);
        const radW = (4.6 + sp.sz * 5.8) * (0.85 + sp.width * 0.18);
        const fwdBias = 1.6 + sp.sz * 2.5;
        // Ten sam kształt co na stojąco: dzwon/grawitacja = wąska nasada i ciężki dół, stożek = zwężony, ostry czubek
        const topK = clamp(1 - sp.bell * 0.25 - sp.cone * 0.2 + sp.fullTop * 0.12, 0.55, 1.15);
        const botK = clamp(1 + sp.bell * 0.12 + sp.grav * 0.06 - sp.cone * 0.38, 0.55, 1.25);
        const tipY = oy + dropLen * (1 + sp.cone * 0.06);
        const pts = [
          [ox - radW * 0.72 * topK, oy - 1.5],
          [ox - radW * 0.88 * lerp(topK, botK, 0.4), oy + dropLen * 0.36],
          [ox - radW * 0.76 * botK, oy + dropLen * 0.78],
          [ox + fwdBias * 0.35, tipY],
          [ox + (radW * 0.92 * botK) + fwdBias * 0.5, oy + dropLen * 0.76],
          [ox + (radW * 0.88 * lerp(topK, botK, 0.4)) + fwdBias * 0.4, oy + dropLen * 0.34],
          [ox + radW * 0.68 * topK, oy - 2.0]
        ];
        const stD = polyCurve(pts, false, 0.5);
        const flD = stD + `Q${f(ox)} ${f(oy - 5)} ${f(pts[0][0])} ${f(pts[0][1])}Z`;
        const nP = [lerp(pts[3][0], pts[4][0], 0.38) - 0.6, lerp(pts[3][1], pts[4][1], 0.38) - 0.4];
        const nip = drawNipple(nP[0], nP[1], rig, fillCol, 140, true);
        return `<path fill="${fillCol}" d="${flD}"/><path fill="none" stroke="${INK}" stroke-width="2" ${NS} d="${stD}"/>${nip}`;
      }

      const curve = breastProfileCurve(rig, sp);
      const { nipP, nipAng, yTop, yFold, wTop, wFold, xApex, yApex } = curve;
      // Kreska i wypełnienie od miejsca, gdzie pierś odrywa się od klatki (iStart). Wyżej pierś leży na skórze, więc
      // rysuje ją obrys tułowia; wypełnienie domyka się poziomo na tej wysokości (p0) w głąb klatki, więc nie przykrywa
      // kreski klatki nad piersią (wcześniej ukośny brzeg wypełnienia ucinał ją i zostawał ząbek).
      const pts = curve.pts.slice(curve.iStart);
      const p0 = pts[0];
      const ptsSt = sp.rotDeg ? pts : curve.strokePts;   // kreska z przedbiegiem po klatce (patrz breastProfileCurve)

      if (chestOrigin) {
        const ox = chestOrigin[0], oy = chestOrigin[1];
        const r = chestAngDeg * rad, c = Math.cos(r), s = Math.sin(r);
        const trPts = pts.map(([x, y]) => {
          const dy = y - rig.yA;
          return [ox + c * x - s * dy, oy + s * x + c * dy];
        });
        const backTop = [ox + c * (p0[0] - 4.5) - s * (p0[1] - rig.yA), oy + s * (p0[0] - 4.5) + c * (p0[1] - rig.yA)];
        const backBot = [ox + c * (wFold - 4) - s * (yFold - rig.yA), oy + s * (wFold - 4) + c * (yFold - rig.yA)];
        const tr = ([x, y]) => { const dy = y - rig.yA; return [ox + c * x - s * dy, oy + s * x + c * dy]; };
        const dSt = polyCurve(ptsSt.map(tr), false, 0.5);
        const dFl = polyCurve(trPts, false, 0.5) + `L${f(backBot[0])} ${f(backBot[1])}L${f(backTop[0])} ${f(backTop[1])}Z`;
        const nipTip = [ox + c * nipP[0] - s * (nipP[1] - rig.yA), oy + s * nipP[0] + c * (nipP[1] - rig.yA)];
        const nip = drawNipple(nipTip[0], nipTip[1], rig, fillCol, chestAngDeg + nipAng + sp.rotDeg, true);
        return `<path fill="${fillCol}" d="${dFl}"/><path fill="none" stroke="${INK}" stroke-width="2" ${NS} d="${dSt}"/>${nip}`;
      }
      let closeA = [wTop - 3, yFold];
      if (sp.rotDeg) {
        const rr = sp.rotDeg * rad, rc = Math.cos(rr), rs = Math.sin(rr);
        const rot = ([x, y]) => { const dx = x - xApex, dy = y - yApex; return [xApex + dx * rc - dy * rs, yApex + dx * rs + dy * rc]; };
        closeA = rot(closeA);
      }
      const closeB = [p0[0] - 4.5, p0[1]];   // p0 jest już po obrocie piersi
      const strokeD = polyCurve(ptsSt, false, 0.5);
      const fillD = polyCurve(pts, false, 0.5) + `L${f(closeA[0])} ${f(closeA[1])}L${f(closeB[0])} ${f(closeB[1])}Z`;
      const nip = drawNipple(nipP[0] + 100, nipP[1], rig, fillCol, nipAng + sp.rotDeg, true);
      return `<path fill="${fillCol}" d="${fillD}" transform="translate(100 0)"/><path fill="none" stroke="${INK}" stroke-width="2" ${NS} d="${strokeD}" transform="translate(100 0)"/>${nip}`;
    }

    // Widok Front — dokładnie te same kotwice yTop, yApex, yBot co w Profilu!
    const cx = opts.cx ?? 100;
    const yRef = opts.yRef ?? rig.yA;
    const yScale = opts.yScale ?? 1;
    const maxOuterHalfW = opts.maxOuterHalfW ?? null;

    // Tryb grawitacyjny (Na czworaka / Pochylenie, widok z przodu): TEN SAM kształt co na stojąco
    // (kontur, dzwon, stożek, hak, rozstaw, sutek), tylko dłuższy — pierś wisi w dół od linii klatki (yRef).
    if (opts.gravity) {
      rig = { ...rig, bustDroop: Math.min(1.05, (rig.bustDroop || 0) + 0.35) };
    }

    let out = '';
    for (const k of [-1, 1]) {
      const { sp, pts, bx, yTop, hSpan, rW, tilt, nipTip } = breastFrontCurve(rig, k, { cx, yRef, yScale, maxOuterHalfW, gravity: opts.gravity });

      const stD = polyCurve(pts, false, 0.5);
      const flD = stD + `Q${f(bx)} ${f(yTop - hSpan * 0.12)} ${f(pts[0][0])} ${f(pts[0][1])}Z`;
      out += `<path fill="${fillCol}" d="${flD}"/><path fill="none" stroke="${INK}" stroke-width="1.85" ${NS} d="${stD}"/>`;
      if (!opts.gravity && sp.fullTop > 0.65 && sp.sz > 0.40) {
        out += `<path fill="none" stroke="${INK}" stroke-opacity="${f((sp.fullTop - 0.55) * 0.65)}" stroke-width="1.2" ${NS} d="M${f(pts[pts.length - 1][0])} ${f(pts[pts.length - 1][1] - hSpan * 0.14)}Q${f(bx)} ${f(yTop - hSpan * 0.08)} ${f(pts[0][0] - k * rW * 0.12)} ${f(pts[0][1])}"/>`;
      }
      out += drawNipple(nipTip[0], nipTip[1], rig, fillCol, tilt);
    }
    return out;
  }

  // ---------- 3. Organiczne kończyny z ciągłego obrysu (ZERO drewnianych kiełbasek!) ----------
  // Rysuje całą nogę (udo -> kolano -> obła łydka -> kostka -> wyprofilowana stopa) jedną gładką ścieżką!
  function drawOrganicLegSide(hip, kn, ank, fDirDeg, rig, col, openHip = true, pass = 'both') {
    const u1x = kn[0] - hip[0], u1y = kn[1] - hip[1], L1 = Math.hypot(u1x, u1y) || 1;
    const t1x = u1x / L1, t1y = u1y / L1, n1x = t1y, n1y = -t1x; // n1 wskazuje w PRZÓD uda (+X dla pionowej nogi)
    const u2x = ank[0] - kn[0], u2y = ank[1] - kn[1], L2 = Math.hypot(u2x, u2y) || 1;
    const t2x = u2x / L2, t2y = u2y / L2, n2x = t2y, n2y = -t2x; // n2 wskazuje w PRZÓD goleni
    const bendCos = t1x * t2x + t1y * t2y;

    const frontPts = [], thighBack = [], calfBack = [];
    // Udo: 8 próbek z obłym mięśniem czworogłowym z przodu i dwugłowym z tyłu
    for (let i = 0; i <= 7; i++) {
      const s = i / 7;
      const px = lerp(hip[0], kn[0], s), py = lerp(hip[1], kn[1], s);
      const quad = rig.thighR0 * (0.94 - 0.34 * s) + rig.thighR0 * 0.14 * Math.sin(s * Math.PI);
      const ham = rig.thighR0 * (0.88 - 0.34 * s) + rig.thighR0 * 0.10 * Math.sin(s * Math.PI);
      frontPts.push([px + n1x * quad, py + n1y * quad]);
      if (i <= 5) thighBack.push([px - n1x * ham, py - n1y * ham]);
    }
    // Kolano (zaokrąglona rzepka na zewnętrznym zgięciu)
    const knMidX = (n1x + n2x), knMidY = (n1y + n2y), knML = Math.hypot(knMidX, knMidY) || 1;
    frontPts.push([kn[0] + (knMidX / knML) * rig.kn * 1.04, kn[1] + (knMidY / knML) * rig.kn * 1.04]);

    // Łydka: 10 próbek — bardzo obły, okrągły brzusiec łydki z tyłu z łagodnym przejściem w ścięgno Achillesa
    for (let i = 1; i <= 9; i++) {
      const s = i / 9;
      const px = lerp(kn[0], ank[0], s), py = lerp(kn[1], ank[1], s);
      const shinR = lerp(rig.kn * 0.92, rig.an * 0.96, Math.pow(s, 0.8));
      const calfBase = lerp(rig.kn * 0.86, rig.an * 0.98, s);
      const calfBelly = Math.max(0, rig.cf - calfBase * 0.68) * dome(s, 0.34, 0.34, 0.65, 0.84);
      frontPts.push([px + n2x * shinR, py + n2y * shinR]);
      if (i >= 2) calfBack.push([px - n2x * (calfBase + calfBelly), py - n2y * (calfBase + calfBelly)]);
    }

    // Przy głębokim złożeniu nogi w kucki (bendCos < -0.58) łydka przylega od spodu do uda:
    // ucinamy wewnętrzną pętlę samoprzecięcia w kolanie i wyprowadzamy z miejsca styku linię zgięcia udo–łydka!
    let backPts, crease = '';
    if (bendCos < -0.58) {
      const visCalf = calfBack.slice(-3); // dolny odcinek łydki/Achillesa wychodzący spod uda
      const jPt = visCalf[0];
      const innerButtJoin = [
        hip[0] + t1x * 5 - n1x * rig.thighR0 * 0.68,
        hip[1] + t1y * 5 - n1y * rig.thighR0 * 0.68
      ];
      backPts = [innerButtJoin, ...visCalf];
      const kEnd = [
        kn[0] - t1x * rig.kn * 0.88 - n1x * rig.kn * 0.22,
        kn[1] - t1y * rig.kn * 0.88 - n1y * rig.kn * 0.22
      ];
      const kMid = [
        lerp(jPt[0], kEnd[0], 0.52) - n1x * 1.4,
        lerp(jPt[1], kEnd[1], 0.52) - n1y * 1.4
      ];
      crease = `<path fill="none" stroke="${INK}" stroke-opacity=".82" stroke-width="1.8" ${NS} d="M${f(jPt[0])} ${f(jPt[1])}Q${f(kMid[0])} ${f(kMid[1])} ${f(kEnd[0])} ${f(kEnd[1])}"/>`;
    } else {
      backPts = [...thighBack, ...calfBack];
      if (bendCos < 0.65) {
        const cx0 = kn[0] - (knMidX / knML) * rig.kn * 0.35, cy0 = kn[1] - (knMidY / knML) * rig.kn * 0.35;
        crease = `<path fill="none" stroke="${INK}" stroke-opacity=".45" stroke-width="1.4" ${NS} d="M${f(cx0)} ${f(cy0)}l${f(-n1x * 4)} ${f(-n1y * 4)}"/>`;
      }
    }

    // Wyprofilowana stopa (pięta -> podeszwa -> palce -> podbicie) w jednym obrysie z nogą!
    const fux = Math.sin(fDirDeg * rad), fuy = Math.cos(fDirDeg * rad); // kierunek ku palcom
    const fdx = -fuy, fdy = fux; // kierunek w dół podeszwy
    const fl = rig.footLen;
    const instep = [ank[0] + fux * fl * 0.28 + fdx * 2.2, ank[1] + fuy * fl * 0.28 + fdy * 2.2];
    const toeTop = [ank[0] + fux * fl * 0.86 + fdx * 3.8, ank[1] + fuy * fl * 0.86 + fdy * 3.8];
    const toeTip = [ank[0] + fux * fl * 0.94 + fdx * 7.2, ank[1] + fuy * fl * 0.94 + fdy * 7.2];
    const soleMid = [ank[0] + fux * fl * 0.42 + fdx * 7.6, ank[1] + fuy * fl * 0.42 + fdy * 7.6];
    const heelBot = [ank[0] - fux * rig.an * 1.15 + fdx * 7.4, ank[1] - fuy * rig.an * 1.15 + fdy * 7.4];
    const heelBack = [ank[0] - fux * rig.an * 1.25 + fdx * 2.5, ank[1] - fuy * rig.an * 1.25 + fdy * 2.5];

    const contour = [...frontPts, instep, toeTop, toeTip, soleMid, heelBot, heelBack, ...backPts.slice().reverse()];
    const hipCap = [hip[0] - t1x * rig.thighR0 * 0.25, hip[1] - t1y * rig.thighR0 * 0.25];
    const closedD = polyCurve([hipCap, ...contour], true, 0.45);
    if (pass === 'outline') return `<path fill="none" stroke="${INK}" stroke-width="4" ${NS} d="${closedD}"/>`;
    if (pass === 'fill') return `<path fill="${col}" d="${closedD}"/>`;
    if (pass === 'crease') return crease;
    if (!openHip) {
      return `<path fill="${col}" stroke="${INK}" stroke-width="2" ${NS} d="${closedD}"/>`;
    }
    // Góra uda otwarta w biodrze: wypełnienie łączy się płynnie z miednicą bez czarnego pierścienia!
    const strokeD = polyCurve(contour, false, 0.45);
    const fillD = strokeD + `Q${f(hip[0])} ${f(hip[1] - rig.thighR0 * 0.35)} ${f(contour[0][0])} ${f(contour[0][1])}Z`;
    return `<path fill="${col}" d="${fillD}"/><path fill="none" stroke="${INK}" stroke-width="2" ${NS} d="${strokeD}"/>${crease}`;
  }

  // Rysuje całą rękę (bark -> ramię -> łokieć -> zwężane przedramię -> nadgarstek -> dłoń) jedną gładką ścieżką!
  function drawOrganicArm(sh, elb, wr, rig, col, openShoulder = true, pass = 'both', flatHand = null) {
    const u1x = elb[0] - sh[0], u1y = elb[1] - sh[1], L1 = Math.hypot(u1x, u1y) || 1;
    const t1x = u1x / L1, t1y = u1y / L1, n1x = t1y, n1y = -t1x;
    const u2x = wr[0] - elb[0], u2y = wr[1] - elb[1], L2 = Math.hypot(u2x, u2y) || 1;
    const t2x = u2x / L2, t2y = u2y / L2, n2x = t2y, n2y = -t2x;

    const sideA = [], sideB = [];
    for (let i = 0; i <= 5; i++) {
      const s = i / 5;
      const px = lerp(sh[0], elb[0], s), py = lerp(sh[1], elb[1], s);
      const r = lerp(rig.armR, rig.foreR * 0.96, s) + rig.armR * 0.08 * Math.sin(s * Math.PI);
      sideA.push([px + n1x * r, py + n1y * r]);
      sideB.push([px - n1x * r * 0.94, py - n1y * r * 0.94]);
    }
    for (let i = 1; i <= 5; i++) {
      const s = i / 5;
      const px = lerp(elb[0], wr[0], s), py = lerp(elb[1], wr[1], s);
      const r = lerp(rig.foreR, rig.wristR, Math.pow(s, 0.78)) + rig.foreR * 0.08 * dome(s, 0.25, 0.25, 0.55, 0.9);
      sideA.push([px + n2x * r, py + n2y * r]);
      sideB.push([px - n2x * r, py - n2y * r]);
    }
    // Dłoń wyprofilowana na końcu nadgarstka (albo płasko oparta na ziemi w pozycji Na czworaka)
    const hw = rig.handW, hl = hw * 2.05;
    let handPts;
    if (flatHand === 'forward') {
      // Profil: dłoń oparta płasko poziomo na ziemi, palce skierowane w przód (+X)
      const gY = wr[1] + rig.wristR * 0.95;
      handPts = [
        [wr[0] + rig.wristR * 0.9 + hl * 0.45, gY - 3.6],
        [wr[0] + rig.wristR * 0.9 + hl * 1.35, gY - 2.2],
        [wr[0] + rig.wristR * 0.9 + hl * 1.42, gY + 0.4],
        [wr[0] + rig.wristR * 0.2, gY + 0.6],
        [wr[0] - rig.wristR * 1.05, gY - 0.6]
      ];
    } else if (flatHand === 'outL' || flatHand === 'outR') {
      // Front: dłoń oparta płasko na ziemi z palcami rozłożonymi lekko na zewnątrz
      const k = flatHand === 'outR' ? 1 : -1;
      const gY = wr[1] + rig.wristR * 0.9;
      handPts = k > 0
        ? [
            [wr[0] + rig.wristR * 0.8 + hl * 0.55, gY - 2.6],
            [wr[0] + rig.wristR * 0.8 + hl * 1.25, gY - 0.4],
            [wr[0] + rig.wristR * 0.8 + hl * 0.95, gY + 1.4],
            [wr[0] - rig.wristR * 0.8, gY + 1.0]
          ]
        : [
            [wr[0] + rig.wristR * 0.8, gY + 1.0],
            [wr[0] - rig.wristR * 0.8 - hl * 0.95, gY + 1.4],
            [wr[0] - rig.wristR * 0.8 - hl * 1.25, gY - 0.4],
            [wr[0] - rig.wristR * 0.8 - hl * 0.55, gY - 2.6]
          ];
    } else {
      const ts = (openShoulder === 'front' && t1y < -0.25) ? (sh[0] >= 100 ? 1 : -1) : 1;
      const flipThumb = ts === 1 && t2x < -0.5;
      const wP = flipThumb ? hw * 0.82 : hw * 0.98, lP = flipThumb ? hl * 0.55 : hl * 0.42;
      const wM = flipThumb ? hw * 0.98 : hw * 0.82, lM = flipThumb ? hl * 0.42 : hl * 0.55;
      const hThumb = [wr[0] + t2x * lP + n2x * wP * ts, wr[1] + t2y * lP + n2y * wP * ts];
      const hTip = [wr[0] + t2x * hl + n2x * hw * 0.12 * ts, wr[1] + t2y * hl + n2y * hw * 0.12 * ts];
      const hBack = [wr[0] + t2x * lM - n2x * wM * ts, wr[1] + t2y * lM - n2y * wM * ts];
      handPts = ts > 0 ? [hThumb, hTip, hBack] : [hBack, hTip, hThumb];
    }

    const contour = [...sideA, ...handPts, ...sideB.slice().reverse()];
    const cap = [sh[0] - t1x * rig.armR * 0.85, sh[1] - t1y * rig.armR * 0.85];
    const closedD = polyCurve([cap, ...contour], true, 0.45);
    if (pass === 'outline') return `<path fill="none" stroke="${INK}" stroke-width="4" ${NS} d="${closedD}"/>`;
    if (pass === 'fill') return `<path fill="${col}" d="${closedD}"/>`;
    if (!openShoulder) {
      return `<path fill="${col}" stroke="${INK}" stroke-width="2" ${NS} d="${closedD}"/>`;
    }
    if (openShoulder === 'front') {
      // Widok z przodu: deltoidTop trafia dokładnie w obrys barku tułowia (yS), dzięki czemu nie ma żadnego uskoku
      // ani przerwy w konturze barku, a cała ręka i dłoń mają wyraźny zarys!
      if (t1y < -0.25) {
        const stPts = [...sideA, ...handPts, ...sideB.slice().reverse()];
        const stD = polyCurve(stPts, false, 0.45);
        const flD = `${stD}Z`;
        return `<path fill="${col}" d="${flD}"/><path fill="none" stroke="${INK}" stroke-width="2" ${NS} d="${stD}"/>`;
      }
      const isRight = sh[0] >= 100;
      const sideAIsOuter = (Math.abs(t1x) > Math.abs(t1y))
        ? (sideA[1][1] <= sideB[1][1])
        : (isRight ? (sideA[1][0] >= sideB[1][0]) : (sideA[1][0] <= sideB[1][0]));
      const k = isRight ? 1 : -1;
      const deltoidTop = [sh[0] + k * rig.armR * 0.66, sh[1] - rig.armR * 0.66];
      const stPts = sideAIsOuter
        ? [deltoidTop, ...sideA.slice(1), ...handPts, ...sideB.slice(1).reverse()]
        : [...sideA.slice(1), ...handPts, ...sideB.slice(1).reverse(), deltoidTop];
      const stD = polyCurve(stPts, false, 0.45);
      const flD = `${stD}Z`;
      return `<path fill="${col}" d="${flD}"/><path fill="none" stroke="${INK}" stroke-width="2" ${NS} d="${stD}"/>`;
    }
    // Widok z profilu: zaokrąglony łuk mięśnia naramiennego u góry barku z otwartym przejściem pod pachą
    if (t1y < -0.25) {
      const capBot = [sh[0] - t1x * rig.armR * 0.76 - n1x * rig.armR * 0.14, sh[1] - t1y * rig.armR * 0.76 - n1y * rig.armR * 0.14];
      const strokePts = [capBot, ...sideA.slice(1), ...handPts, ...sideB.slice(1).reverse()];
      const strokeD = polyCurve(strokePts, false, 0.45);
      const fillD = `${strokeD}Z`;
      return `<path fill="${col}" d="${fillD}"/><path fill="none" stroke="${INK}" stroke-width="2" ${NS} d="${strokeD}"/>`;
    }
    // Kreska ramienia kończy się krótkim, płaskim łukiem na barku (bez haka zawiniętego w przód, który czytał się jak wystająca łopatka)
    const capTop = [sh[0] - t1x * rig.armR * 0.72 - n1x * rig.armR * 0.30, sh[1] - t1y * rig.armR * 0.72 - n1y * rig.armR * 0.30];
    const strokePts = [...sideA.slice(1), ...handPts, ...sideB.slice().reverse(), capTop];
    const strokeD = polyCurve(strokePts, false, 0.45);
    const fillD = strokeD + `L${f(sideA[1][0])} ${f(sideA[1][1])}Z`;
    return `<path fill="${col}" d="${fillD}"/><path fill="none" stroke="${INK}" stroke-width="2" ${NS} d="${strokeD}"/>`;
  }

  // ---------- 4. Głowa postaci (włosy i zarost ZAWSZE obecne także na Kukle!) ----------
  function drawHead(rig, side, opts = {}) {
    const { headW: hw, headH: hh, C, fem } = rig;
    const F = C.face || {}, L = C.look || {}, eq = C.eq || {};
    const skin = L.skin || '#e6b894', hair = L.hair || '#5a3a22';
    const dchin = F.doubleChin || (rig.bel > 0.65 ? 'heavy' : rig.bel > 0.35 ? 'soft' : 'none');
    const showHat = !!opts.dressed && !!eq.helm;
    const oSkin = `fill="${skin}" stroke="${INK}" stroke-width="2" ${NS}`;
    const oHair = `fill="${hair}" stroke="${INK}" stroke-width="2" ${NS}`;

    if (side) {
      const nL = 4.8 * (F.noseLen ?? 1);
      const chinDrop = dchin === 'heavy' ? 4.2 : dchin === 'soft' ? 2.2 : 0;
      const skullPts = [
        [-hw * 0.42, hh * 0.66],
        [-hw * 0.94, hh * 0.16],
        [-hw * 0.96, -hh * 0.42],
        [-hw * 0.62, -hh * 0.90],
        [-hw * 0.05, -hh * 1.02],
        [hw * 0.56, -hh * 0.88],
        [hw * 0.84, -hh * 0.38],
        [hw * 0.82, -hh * 0.10],
        [hw * 0.88 + nL, hh * 0.18],
        [hw * 0.84 + nL * 0.25, hh * 0.29],
        [hw * 0.90, hh * 0.42],
        [hw * 0.82, hh * 0.54],
        [hw * 0.86, hh * 0.78],
        [hw * 0.48, hh * 0.95 + chinDrop * 0.4],
        [-hw * 0.06, hh * 0.80 + chinDrop * 0.35]
      ];
      let back = '', face = '';
      // Włosy tylne ZAWSZE widoczne (także na kukle!)
      if (!showHat || eq.helm !== 'kerchief') {
        if (L.style === 'long' || L.style === 'wavy') {
          back += `<path ${oHair} d="M${f(-hw * 0.25)} ${f(-hh * 0.96)}C${f(-hw * 1.38)} ${f(-hh * 0.75)} ${f(-hw * 1.45)} ${f(hh * 0.72)} ${f(-hw * 1.08)} ${f(hh * 2.15)}Q${f(-hw * 0.42)} ${f(hh * 1.95)} ${f(-hw * 0.24)} ${f(hh * 0.55)}Z"/>`;
        } else if (L.style === 'bun') {
          back += `<circle ${oHair} cx="${f(-hw * 0.92)}" cy="${f(-hh * 0.78)}" r="${f(hw * 0.42)}"/>`;
        } else if (L.style === 'braid') {
          for (let i = 0; i < 4; i++) back += `<ellipse ${oHair} cx="${f(-hw * (0.98 + i * 0.06))}" cy="${f(hh * (0.45 + i * 0.38))}" rx="${f(hw * 0.24)}" ry="${f(hh * 0.22)}"/>`;
        }
      }
      if (showHat && eq.helm === 'straw') {
        back += `<path fill="#d6b462" stroke="${INK}" stroke-width="2" ${NS} d="M${f(-hw * 1.55)} ${f(-hh * 0.45)}Q0 ${f(-hh * 0.78)} ${f(hw * 1.45)} ${f(-hh * 0.42)}Q0 ${f(-hh * 0.35)} ${f(-hw * 1.55)} ${f(-hh * 0.45)}Z"/>`;
      }
      face += `<path ${oSkin} d="${polyCurve(skullPts, true, 0.42)}"/>`;
      if (dchin !== 'none') {
        face += `<path fill="none" stroke="${INK}" stroke-opacity=".46" stroke-width="1.35" ${NS} d="M${f(hw * 0.54)} ${f(hh * 0.84)}Q${f(hw * 0.2)} ${f(hh * 0.98 + chinDrop * 0.35)} ${f(-hw * 0.1)} ${f(hh * 0.74)}"/>`;
      }
      face += `<ellipse ${oSkin} cx="${f(-hw * 0.14)}" cy="${f(hh * 0.08)}" rx="${f(hw * 0.17)}" ry="${f(hh * 0.22)}"/>`;

      const ey = -hh * 0.1, ex = hw * 0.54;
      face += `<ellipse fill="#fff" stroke="${INK}" stroke-width="1.3" ${NS} cx="${f(ex)}" cy="${f(ey)}" rx="3.2" ry="2.5"/>`;
      face += `<circle fill="${F.eyeCol || '#4a6b82'}" cx="${f(ex + 1.0)}" cy="${f(ey)}" r="1.8"/><circle fill="${INK}" cx="${f(ex + 1.2)}" cy="${f(ey)}" r="1.0"/><circle fill="#fff" cx="${f(ex + 0.5)}" cy="${f(ey - 0.7)}" r=".65"/>`;
      face += `<path fill="none" stroke="${shadeHex(hair, 0.72)}" stroke-width="${fem ? 1.7 : 2.2}" ${NS} d="M${f(ex - 3.4)} ${f(ey - 4.2)}Q${f(ex)} ${f(ey - 6.0)} ${f(ex + 3.0)} ${f(ey - 4.4)}"/>`;
      if (fem) {
        face += `<path fill="none" stroke="${INK}" stroke-width="1.5" ${NS} d="M${f(ex - 3.0)} ${f(ey - 1.4)}Q${f(ex)} ${f(ey - 2.9)} ${f(ex + 3.0)} ${f(ey - 1.4)}"/>`;
        face += `<path fill="${F.lipCol || '#b85a4f'}" stroke="${INK}" stroke-width="1" ${NS} d="M${f(hw * 0.90)} ${f(hh * 0.40)}l-2.8-.5Q${f(hw * 0.65)} ${f(hh * 0.45)} ${f(hw * 0.88)} ${f(hh * 0.52)}Z"/>`;
      } else {
        face += `<path fill="none" stroke="${INK}" stroke-width="1.4" ${NS} d="M${f(hw * 0.66)} ${f(hh * 0.45)}H${f(hw * 0.88)}"/>`;
      }
      // Zarost ZAWSZE obecny (także na kukle!)
      if (L.beard === 'full') {
        face += `<path ${oHair} d="M${f(-hw * 0.05)} ${f(hh * 0.2)}Q${f(hw * 0.25)} ${f(hh * 0.6)} ${f(hw * 0.88)} ${f(hh * 0.54)}L${f(hw * 0.95)} ${f(hh * 0.98)}Q${f(hw * 0.4)} ${f(hh * 1.15)} ${f(-hw * 0.1)} ${f(hh * 0.78)}Z"/>`;
        face += `<path fill="none" stroke="${hair}" stroke-width="2.3" ${NS} d="M${f(hw * 0.65)} ${f(hh * 0.36)}q2.4-.5 3.6.8"/>`;
      }
      if (showHat && eq.helm === 'kerchief') {
        const kc = eq.kerch || '#efe7d2';
        face += `<path fill="${kc}" stroke="${INK}" stroke-width="2" ${NS} d="M${f(hw * 0.62)} ${f(-hh * 0.68)}Q${f(hw * 0.2)} ${f(-hh * 1.18)} ${f(-hw * 0.6)} ${f(-hh * 1.06)}Q${f(-hw * 1.24)} ${f(-hh * 0.72)} ${f(-hw * 1.08)} ${f(hh * 0.16)}Q${f(-hw * 0.65)} ${f(hh * 0.3)} ${f(-hw * 0.36)} ${f(hh * 0.08)}Q${f(-hw * 0.22)} ${f(-hh * 0.35)} ${f(hw * 0.28)} ${f(-hh * 0.46)}Z"/>`;
        face += `<path fill="${kc}" stroke="${INK}" stroke-width="1.8" ${NS} d="M${f(-hw * 1.02)} ${f(hh * 0.05)}l-6 8l4 1l3-6Z"/>`;
      } else if (L.style !== 'bald') {
        face += `<path ${oHair} d="M${f(hw * 0.56)} ${f(-hh * 0.85)}Q${f(-hw * 0.15)} ${f(-hh * 1.14)} ${f(-hw * 0.94)} ${f(-hh * 0.66)}Q${f(-hw * 1.12)} ${f(-hh * 0.05)} ${f(-hw * 0.90)} ${f(hh * 0.28)}Q${f(-hw * 0.45)} ${f(hh * 0.24)} ${f(-hw * 0.34)} ${f(-hh * 0.12)}Q${f(-hw * 0.1)} ${f(-hh * 0.46)} ${f(hw * 0.28)} ${f(-hh * 0.52)}Z"/>`;
      }
      if (showHat && eq.helm === 'straw') {
        face += `<path fill="#d6b462" stroke="${INK}" stroke-width="2" ${NS} d="M${f(-hw * 0.85)} ${f(-hh * 0.52)}Q0 ${f(-hh * 1.48)} ${f(hw * 0.85)} ${f(-hh * 0.52)}Z"/>`;
        face += `<path fill="#8a3b2e" stroke="${INK}" stroke-width="1.5" ${NS} d="M${f(-hw * 0.82)} ${f(-hh * 0.66)}H${f(hw * 0.82)}v4.2H${f(-hw * 0.82)}Z"/>`;
        face += `<path fill="#e3c676" stroke="${INK}" stroke-width="2" ${NS} d="M${f(-hw * 1.55)} ${f(-hh * 0.45)}Q0 ${f(-hh * 0.6)} ${f(hw * 1.45)} ${f(-hh * 0.42)}Q0 ${f(-hh * 0.34)} ${f(-hw * 1.55)} ${f(-hh * 0.45)}Z"/>`;
      }
      return { back, face };
    }

    // Widok z przodu (z obsługą pochylenia głowy pitchDeg np. przy Schylaniu się!)
    const pitch = opts.pitchDeg || 0;
    const jw = hw * (F.jaw ?? (fem ? 0.72 : 0.86));
    const cw = hw * (F.chinW ?? (fem ? 0.24 : 0.36));
    const headPts = [
      [0, -hh * 1.02],
      [hw * 0.88, -hh * 0.74],
      [hw * 1.02, -hh * 0.06],
      [jw, hh * 0.56],
      [cw, hh * 0.94],
      [0, hh * 1.0],
      [-cw, hh * 0.94],
      [-jw, hh * 0.56],
      [-hw * 1.02, -hh * 0.06],
      [-hw * 0.88, -hh * 0.74]
    ];
    let back = '', face = '';
    if (!showHat || eq.helm !== 'kerchief') {
      if (L.style === 'long' || L.style === 'wavy') {
        const drop = pitch > 45 ? hh * 2.5 : hh * 2.1;
        back += `<path ${oHair} d="M${f(-hw * 1.14)} ${f(-hh * 0.3)}Q${f(-hw * 1.42)} ${f(hh * 0.8)} ${f(-hw * 1.18)} ${f(drop)}Q0 ${f(drop + 4)} ${f(hw * 1.18)} ${f(drop)}Q${f(hw * 1.42)} ${f(hh * 0.8)} ${f(hw * 1.14)} ${f(-hh * 0.3)}Z"/>`;
      } else if (L.style === 'bun') {
        back += `<circle ${oHair} cx="0" cy="${f(-hh * (pitch > 45 ? 0.85 : 1.08))}" r="${f(hw * 0.42)}"/>`;
      }
    }
    if (dchin !== 'none' && pitch < 40) {
      const dw = dchin === 'heavy' ? 0.62 : 0.46, dd = dchin === 'heavy' ? 5.0 : 3.2;
      face += `<path ${oSkin} d="M${f(-hw * dw)} ${f(hh * 0.75)}Q0 ${f(hh + dd)} ${f(hw * dw)} ${f(hh * 0.75)}Z"/>`;
    }
    face += `<ellipse ${oSkin} cx="${f(-hw - 1.2)}" cy="${f(hh * 0.06)}" rx="${f(hw * 0.16)}" ry="${f(hh * 0.23)}"/>`;
    face += `<ellipse ${oSkin} cx="${f(hw + 1.2)}" cy="${f(hh * 0.06)}" rx="${f(hw * 0.16)}" ry="${f(hh * 0.23)}"/>`;
    face += `<path ${oSkin} d="${polyCurve(headPts, true, 0.48)}"/>`;

    if (pitch > 50) {
      // Przy głębokim skłonie (3. Schylanie się Front): widać głównie czubek głowy/włosy i opuszczone brwi/nos u dołu!
      if (L.style !== 'bald') {
        face += `<path ${oHair} d="M${f(-hw * 1.04)} ${f(hh * 0.25)}Q${f(-hw * 1.06)} ${f(-hh * 1.08)} 0 ${f(-hh * 1.08)}Q${f(hw * 1.06)} ${f(-hh * 1.08)} ${f(hw * 1.04)} ${f(hh * 0.25)}Q${f(hw * 0.55)} ${f(-hh * 0.12)} 0 ${f(-hh * 0.18)}Q${f(-hw * 0.55)} ${f(-hh * 0.12)} ${f(-hw * 1.04)} ${f(hh * 0.25)}Z"/>`;
      }
      const ey = hh * 0.36, ex = hw * 0.40;
      for (const sd of [-1, 1]) {
        face += `<path fill="none" stroke="${INK}" stroke-width="1.7" ${NS} d="M${f(sd * ex - 3.2)} ${f(ey)}Q${f(sd * ex)} ${f(ey + 2.2)} ${f(sd * ex + 3.2)} ${f(ey)}"/>`;
        face += `<path fill="none" stroke="${shadeHex(hair, 0.72)}" stroke-width="1.8" ${NS} d="M${f(sd * ex - 3.5)} ${f(ey - 3.2)}Q${f(sd * ex)} ${f(ey - 4.4)} ${f(sd * ex + 3.5)} ${f(ey - 3.2)}"/>`;
      }
      face += `<path fill="none" stroke="${INK}" stroke-opacity=".65" stroke-width="1.3" ${NS} d="M-2 ${f(hh * 0.62)}Q0 ${f(hh * 0.74)} 2 ${f(hh * 0.62)}"/>`;
      if (L.beard === 'full') {
        face += `<path ${oHair} d="M${f(-hw * 0.82)} ${f(hh * 0.55)}Q0 ${f(hh * 1.35)} ${f(hw * 0.82)} ${f(hh * 0.55)}Q0 ${f(hh * 0.92)} ${f(-hw * 0.82)} ${f(hh * 0.55)}Z"/>`;
      }
      return { back, face };
    }

    if (dchin !== 'none') {
      face += `<path fill="none" stroke="${INK}" stroke-opacity=".42" stroke-width="1.2" ${NS} d="M${f(-hw * 0.3)} ${f(hh * 0.92)}Q0 ${f(hh * 1.05)} ${f(hw * 0.3)} ${f(hh * 0.92)}"/>`;
    }
    const ey = -hh * 0.06 + pitch * 0.12, ex = hw * 0.42;
    for (const sd of [-1, 1]) {
      const cx = sd * ex;
      face += `<ellipse fill="#fff" stroke="${INK}" stroke-width="1.35" ${NS} cx="${f(cx)}" cy="${f(ey)}" rx="3.3" ry="${fem ? 2.9 : 2.5}"/>`;
      face += `<circle fill="${F.eyeCol || '#4a6b82'}" cx="${f(cx)}" cy="${f(ey + 0.2)}" r="1.9"/><circle fill="${INK}" cx="${f(cx)}" cy="${f(ey + 0.2)}" r="1.0"/><circle fill="#fff" cx="${f(cx + 0.65)}" cy="${f(ey - 0.75)}" r=".7"/>`;
      if (fem) face += `<path fill="none" stroke="${INK}" stroke-width="1.5" ${NS} d="M${f(cx - 3.5)} ${f(ey - 1.2)}Q${f(cx)} ${f(ey - 3.3)} ${f(cx + 3.5)} ${f(ey - 1.2)}"/>`;
      face += `<path fill="none" stroke="${shadeHex(hair, 0.72)}" stroke-width="${fem ? 1.75 : 2.2}" ${NS} d="M${f(cx - 3.5)} ${f(ey - 5.0)}Q${f(cx)} ${f(ey - 6.9)} ${f(cx + 3.5)} ${f(ey - 5.0)}"/>`;
    }
    if (fem) face += `<ellipse fill="#d9776a" opacity=".22" cx="${f(-hw * 0.58)}" cy="${f(hh * 0.24)}" rx="3.1" ry="1.7"/><ellipse fill="#d9776a" opacity=".22" cx="${f(hw * 0.58)}" cy="${f(hh * 0.24)}" rx="3.1" ry="1.7"/>`;
    face += `<path fill="none" stroke="${INK}" stroke-opacity=".68" stroke-width="1.35" ${NS} d="M0 ${f(ey + 1)}q-1 4.8 -.8 7.2q1.8 1.4 3.4.2"/>`;
    if (fem) {
      face += `<path fill="${F.lipCol || '#b85a4f'}" stroke="${INK}" stroke-width="1.05" ${NS} d="M-4.6 ${f(hh * 0.48)}Q-2 ${f(hh * 0.37)} 0 ${f(hh * 0.44)}Q2 ${f(hh * 0.37)} 4.6 ${f(hh * 0.48)}Q0 ${f(hh * 0.70)} -4.6 ${f(hh * 0.48)}Z"/><path fill="none" stroke="${INK}" stroke-opacity=".6" stroke-width="1" ${NS} d="M-4.0 ${f(hh * 0.48)}Q0 ${f(hh * 0.53)} 4.0 ${f(hh * 0.48)}"/>`;
    } else {
      face += `<path fill="none" stroke="${INK}" stroke-width="1.5" ${NS} d="M-4.4 ${f(hh * 0.50)}q4.4 1.3 8.8 0"/>`;
    }
    if (L.beard === 'full') {
      face += `<path ${oHair} d="M${f(-hw * 0.94)} ${f(hh * 0.08)}Q${f(-hw * 0.96)} ${f(hh * 1.15)} 0 ${f(hh * 1.24)}Q${f(hw * 0.96)} ${f(hh * 1.15)} ${f(hw * 0.94)} ${f(hh * 0.08)}Q${f(hw * 0.55)} ${f(hh * 0.38)} 0 ${f(hh * 0.36)}Q${f(-hw * 0.55)} ${f(hh * 0.38)} ${f(-hw * 0.94)} ${f(hh * 0.08)}Z"/>`;
      face += `<path fill="none" stroke="${INK}" stroke-opacity=".45" stroke-width="1.2" ${NS} d="M-4.4 ${f(hh * 0.50)}q4.4 1.2 8.8 0"/>`;
    }
    if (showHat && eq.helm === 'kerchief') {
      const kc = eq.kerch || '#efe7d2';
      face += `<path fill="${kc}" stroke="${INK}" stroke-width="2" ${NS} d="M${f(-hw * 1.12)} ${f(-hh * 0.08)}Q${f(-hw * 1.15)} ${f(-hh * 1.18)} 0 ${f(-hh * 1.22)}Q${f(hw * 1.15)} ${f(-hh * 1.18)} ${f(hw * 1.12)} ${f(-hh * 0.08)}Q${f(hw * 0.72)} ${f(-hh * 0.54)} 0 ${f(-hh * 0.58)}Q${f(-hw * 0.72)} ${f(-hh * 0.54)} ${f(-hw * 1.12)} ${f(-hh * 0.08)}Z"/>`;
    } else if (L.style !== 'bald') {
      face += `<path ${oHair} d="M${f(-hw * 1.04)} ${f(-hh * 0.06)}Q${f(-hw * 1.02)} ${f(-hh * 1.16)} 0 ${f(-hh * 1.16)}Q${f(hw * 1.02)} ${f(-hh * 1.16)} ${f(hw * 1.04)} ${f(-hh * 0.06)}Q${f(hw * 0.68)} ${f(-hh * 0.55)} 0 ${f(-hh * 0.64)}Q${f(-hw * 0.68)} ${f(-hh * 0.55)} ${f(-hw * 1.04)} ${f(-hh * 0.06)}Z"/>`;
    }
    if (showHat && eq.helm === 'straw') {
      face += `<path fill="#d6b462" stroke="${INK}" stroke-width="2" ${NS} d="M${f(-hw * 0.9)} ${f(-hh * 0.55)}Q0 ${f(-hh * 1.5)} ${f(hw * 0.9)} ${f(-hh * 0.55)}Z"/>`;
      face += `<path fill="#8a3b2e" stroke="${INK}" stroke-width="1.5" ${NS} d="M${f(-hw * 0.88)} ${f(-hh * 0.68)}H${f(hw * 0.88)}v4H${f(-hw * 0.88)}Z"/>`;
      face += `<path fill="#e3c676" stroke="${INK}" stroke-width="2" ${NS} d="M${f(-hw * 1.7)} ${f(-hh * 0.44)}Q0 ${f(-hh * 0.88)} ${f(hw * 1.7)} ${f(-hh * 0.44)}Q0 ${f(-hh * 0.6)} ${f(-hw * 1.7)} ${f(-hh * 0.44)}Z"/>`;
    }
    return { back, face };
  }

  // ---------- 5. Pozy animatora w spójnym układzie ----------
  // UWAGA: ramiona podawane są jako kąt w układzie świata względem pionu w dół (+ w przód, - w tył)!
  // Dzięki temu 0° = ręka zwisa naturalnie w dół pod wpływem grawitacji (np. w Schylaniu się ręce wiszą PIONOWO W DÓŁ!).
  const POSES = {
    stoi:      { n: '1. Stanie prosto', tp: 0,  gp: 0,  armW: [3, 3],    armB: [0, 0],   el: [6, 6],   hip: [0, 0],     hipB: [0, 0],   kn: [0, 0],     ank: [0, 0] },
    kucanie:   { n: '2. Kucanie',       tp: 24, gp: -16,armW: [32, 32],  armB: [-6, 6],  el: [12, 12], hip: [108, 108], hipB: [22, 22], kn: [148, 148], ank: [-40, -40] },
    schylanie: { n: '3. Pochylenie',    tp: 82, gp: -54,armW: [2, 2],    armB: [-2, 2],  el: [4, 4],   hip: [-4, -4],   hipB: [0, 0],   kn: [4, 4],     ank: [-4, -4] },
    kleczy:    { n: '4. Klęczenie',     tp: 3,  gp: 0,  armW: [10, 10],  armB: [2, -2],  el: [18, 18], hip: [2, 2],     hipB: [2, 2],   kn: [95, 95],   ank: [65, 65] },
    lawa:      { n: '5. Siedzenie',     tp: 2,  gp: 0,  armW: [24, 24],  armB: [2, -2],  el: [48, 48], hip: [88, 88],   hipB: [2, 2],   kn: [88, 88],   ank: [0, 0], bench: true },
    czworaka:  { n: '6. Na czworaka',   tp: 88, gp: -68,armW: [2, 2],    armB: [0, 0],   el: [2, 2],   hip: [6, 6],    hipB: [0, 0],   kn: [94, 94],   ank: [78, 78] },
    bieg:      { n: '7. Bieganie',      tp: 16, gp: -8, armW: [46, -34], armB: [5, -5],  el: [88, 82], hip: [54, -30],  hipB: [0, 0],   kn: [78, 92],   ank: [-10, 24] },
    chod:      { n: '8. Chodzenie',     tp: 4,  gp: -2, armW: [22, -20], armB: [3, -3],  el: [18, 12], hip: [26, -22],  hipB: [0, 0],   kn: [14, 24],   ank: [-4, 12] },
    skok:      { n: '9. Skakanie',      tp: -5, gp: 3,  armW: [-148, -160], armB: [40, 40], el: [-14, -10], hip: [18, 12], hipB: [10, 10], kn: [104, 114], ank: [38, 44], airLift: 28 },
    lezy_plecy:{ n: '11. Leżenie na plecach (3D)', tylko3d: true, lying: true, tp: -90, gp: 0, armW: [84, 84], armB: [14, 14], el: [4, 4], hip: [90, 90], hipB: [6, 6], kn: [4, 4], ank: [0, 0] },
    lezy_bok:  { n: '12. Leżenie na boku (3D)', tylko3d: true, lying: true, roll: 90, tp: -90, gp: 0, armW: [100, 100], armB: [6, 6], el: [100, 100], hip: [112, 120], hipB: [4, 4], kn: [48, 58], ank: [0, 0] },
    sieganie:  { n: '10. Gestykulacja / sięganie', tp: 5, gp: -3, armW: [80, 20], armB: [48, 12], el: [16, 26], hip: [2, -2], hipB: [3, 3], kn: [4, 6], ank: [-2, 2] }
  };

  // Obsługiwane nadpisania kątów stawów kukły (body.poseJoints).
  // Semantyka DELTA: wartości to przesunięcia w stopniach względem bieżącej pozy bazowej z POSES
  // (0 lub brak klucza = brak zmiany dla dowolnej pozy, np. armW[0] = +15 dodaje +15° do lewego ramienia).
  const POSE_SCALAR_KEYS = ['tp', 'gp'];
  const POSE_PAIR_KEYS = ['armW', 'armB', 'el', 'hip', 'hipB', 'kn', 'ank'];

  const JOINT_OFFSETS_SPEC = [
    { key: 'tp',   idx: null, label: 'Tułów — pochylenie (°)',       min: -90,  max: 90,  step: 1 },
    { key: 'gp',   idx: null, label: 'Głowa — pochylenie (°)',       min: -75,  max: 75,  step: 1 },
    { key: 'armW', idx: 0,    label: 'Ramię lewe — przód/tył (°)',   min: -180, max: 180, step: 1 },
    { key: 'armW', idx: 1,    label: 'Ramię prawe — przód/tył (°)',  min: -180, max: 180, step: 1 },
    { key: 'armB', idx: 0,    label: 'Ramię lewe — na bok (°)',      min: -90,  max: 90,  step: 1 },
    { key: 'armB', idx: 1,    label: 'Ramię prawe — na bok (°)',     min: -90,  max: 90,  step: 1 },
    { key: 'el',   idx: 0,    label: 'Łokieć lewy — zgięcie (°)',    min: -140, max: 140, step: 1 },
    { key: 'el',   idx: 1,    label: 'Łokieć prawy — zgięcie (°)',   min: -140, max: 140, step: 1 },
    { key: 'hip',  idx: 0,    label: 'Biodro lewe — przód/tył (°)',  min: -120, max: 120, step: 1 },
    { key: 'hip',  idx: 1,    label: 'Biodro prawe — przód/tył (°)', min: -120, max: 120, step: 1 },
    { key: 'hipB', idx: 0,    label: 'Biodro lewe — na bok (°)',     min: -60,  max: 60,  step: 1 },
    { key: 'hipB', idx: 1,    label: 'Biodro prawe — na bok (°)',    min: -60,  max: 60,  step: 1 },
    { key: 'kn',   idx: 0,    label: 'Kolano lewe — zgięcie (°)',    min: -150, max: 150, step: 1 },
    { key: 'kn',   idx: 1,    label: 'Kolano prawe — zgięcie (°)',   min: -150, max: 150, step: 1 },
    { key: 'ank',  idx: 0,    label: 'Kostka lewa — zgięcie (°)',    min: -90,  max: 90,  step: 1 },
    { key: 'ank',  idx: 1,    label: 'Kostka prawa — zgięcie (°)',   min: -90,  max: 90,  step: 1 }
  ];

  function normalizePoseJoints(raw) {
    const src = (raw && typeof raw === 'object' && !Array.isArray(raw)) ? raw : {};
    const out = {};
    for (const k of POSE_SCALAR_KEYS) {
      if (Number.isFinite(src[k])) out[k] = src[k];
    }
    for (const k of POSE_PAIR_KEYS) {
      if (Array.isArray(src[k])) {
        out[k] = [
          Number.isFinite(src[k][0]) ? src[k][0] : 0,
          Number.isFinite(src[k][1]) ? src[k][1] : 0
        ];
      }
    }
    return out;
  }

  function hasPoseJointOffsets(rig) {
    const pj = rig && rig.poseJoints;
    if (!pj || typeof pj !== 'object' || Array.isArray(pj)) return false;
    for (const k of POSE_SCALAR_KEYS) {
      if (Number.isFinite(pj[k]) && pj[k] !== 0) return true;
    }
    for (const k of POSE_PAIR_KEYS) {
      const pair = pj[k];
      if (Array.isArray(pair)) {
        if ((Number.isFinite(pair[0]) && pair[0] !== 0) || (Number.isFinite(pair[1]) && pair[1] !== 0)) return true;
      }
    }
    return false;
  }

  // Czysta funkcja zwracająca nową kopię pozy bazowej z nałożonymi delta-przesunięciami z rig.poseJoints.
  function resolvePose(rig, poseKey, baseOverride) {
    const base = baseOverride || POSES[poseKey] || POSES.stoi;
    const pj = (rig && rig.poseJoints && typeof rig.poseJoints === 'object' && !Array.isArray(rig.poseJoints)) ? rig.poseJoints : null;
    const out = {
      n: base.n,
      tp: base.tp + (pj && Number.isFinite(pj.tp) ? pj.tp : 0),
      gp: base.gp + (pj && Number.isFinite(pj.gp) ? pj.gp : 0)
    };
    if (base.bench !== undefined) out.bench = base.bench;
    if (base.lying !== undefined) out.lying = base.lying;
    if (base.roll !== undefined) out.roll = base.roll;
    if (base.airLift !== undefined) out.airLift = base.airLift;
    for (const k of POSE_PAIR_KEYS) {
      const bPair = base[k] || [0, 0];
      const dPair = pj && Array.isArray(pj[k]) ? pj[k] : null;
      out[k] = [
        bPair[0] + (dPair && Number.isFinite(dPair[0]) ? dPair[0] : 0),
        bPair[1] + (dPair && Number.isFinite(dPair[1]) ? dPair[1] : 0)
      ];
    }
    return out;
  }

  // ---------- 6. Jednolity renderer: Stojący (Ubranie / Bez ubrania) i Kukła w dowolnej pozie! ----------
  let uid = 0;

  // Pomocniczy obrys całej nogi z przodu (udo -> kolano -> łydka -> kostka -> stopa)
  function buildStandingLegsFrontPoints(rig) {
    const CX = 100, { yH, yC, yK, yAnk, grd, gap, thighR0, kn, cf, an } = rig;
    const xK = Math.max(gap + kn + 0.8, (gap + thighR0) * 0.66);
    const xA = Math.max(gap + an + 1.2, xK * 0.90);

    // Zewnętrzny łuk nogi od biodra (yH) po kostkę (yAnk) — 14 gładkich punktów bez kantów!
    const outLeg = [];
    const N = 14;
    for (let i = 0; i <= N; i++) {
      const t = i / N, y = lerp(yH, yAnk, t);
      let x;
      if (y < yK) {
        const u = (y - yH) / (yK - yH);
        const hipW = rig.bodyWidthAt(yH);
        const kneeOut = xK + kn;
        x = lerp(hipW, kneeOut, sstep(0, 1, u)) + thighR0 * 0.10 * Math.sin(u * Math.PI);
      } else {
        const u = (y - yK) / (yAnk - yK);
        const calfOut = dome(u, 0.34, 0.36, 0.60, 0.78) * (cf - lerp(kn, an, u) * 0.72);
        x = lerp(xK + kn, xA + an, u) + calfOut;
      }
      outLeg.push([x, y]);
    }
    // Wewnętrzny łuk nogi od kostki po krocze (yC)
    const inLeg = [];
    const M = 10;
    for (let i = 0; i <= M; i++) {
      const t = i / M, y = lerp(yAnk, yC + 2, t);
      let x;
      if (y > yK) {
        const u = (y - yK) / (yAnk - yK);
        const calfIn = dome(u, 0.36, 0.36, 0.60, 0.82) * (cf - lerp(kn, an, u)) * 0.55;
        x = Math.max(gap + 0.6, lerp(xK - kn * 0.84, xA - an, u) - calfIn);
      } else {
        const u = (y - (yC + 2)) / (yK - (yC + 2));
        x = Math.max(gap + 0.4, lerp(gap + 0.5, xK - kn * 0.84, sstep(0, 1, u)));
      }
      inLeg.push([x, y]);
    }
    return { outLeg, inLeg, xK, xA };
  }

  function renderFrontStanding(rig, mode) {
    // mode: 'dressed' | 'nude' | 'kukla'
    const id = 'v2fs' + (++uid);
    const CX = 100, skin = rig.C.look.skin || '#e6b894', eq = rig.C.eq || {};
    const { torsoTop, yS, yA, yW, yBel, yH, yC, yK, yAnk, grd, nw, headCY, headH, sh, wa, hp, bel, kn, an } = rig;
    const dressed = mode === 'dressed', isKukla = mode === 'kukla';

    // Górny obrys szyi -> barku -> talii -> bioder (gęsto próbkowany co ~4px!)
    const upperOut = [[nw * 0.94, headCY + headH * 0.62]];
    for (let y = torsoTop - 2; y < yH; y += 4.5) {
      upperOut.push([rig.bodyWidthAt(y), y]);
    }
    const { outLeg, inLeg, xK, xA } = buildStandingLegsFrontPoints(rig);

    const Lside = [...upperOut, ...outLeg].map(([x, y]) => [CX - x, y]);
    const Rside = [...upperOut, ...outLeg].slice().reverse().map(([x, y]) => [CX + x, y]);
    const Lin = inLeg.map(([x, y]) => [CX - x, y]);
    const Rin = inLeg.slice().reverse().map(([x, y]) => [CX + x, y]);

    const footL = [[CX - xA - an * 1.38, grd - 2.2], [CX - xA - an * 0.2, grd], [CX - xA + an * 1.12, grd - 1.8]];
    const footR = [[CX + xA - an * 1.12, grd - 1.8], [CX + xA + an * 0.2, grd], [CX + xA + an * 1.38, grd - 2.2]];

    const fullPts = [...Lside, ...footL, ...Lin, [CX, yC], ...Rin, ...footR, ...Rside];
    const bodyD = polyCurve(fullPts, true, 0.45);

    // Organiczne ręce po bokach
    const armSide = k => {
      const sx = CX + k * rig.shX, sy = rig.shY;
      const wx = CX + k * rig.handRestX, wy = sy + rig.armLen * 0.86;
      const ex = lerp(sx, wx, 0.48) + k * 1.2, ey = lerp(sy, wy, 0.49);
      return { sx, sy, ex, ey, wx, wy };
    };
    const AL = armSide(-1), AR = armSide(1);

    const H = drawHead(rig, false, { dressed });
    let s = `<ellipse fill="#000" opacity=".17" cx="100" cy="${grd + 2}" rx="${f(Math.max(32, xA + an + 14))}" ry="5.5"/>`;
    s += `<g transform="translate(100 ${f(headCY)})">${H.back}</g>`;

    const armCol = dressed ? (eq.col || '#8a3b2e') : skin;
    if (!dressed) {
      // Dwuprzebiegowy obrys (zero szwów na barkach i pachach — jedna ciągła sylwetka!)
      s += drawOrganicArm([AL.sx, AL.sy], [AL.ex, AL.ey], [AL.wx, AL.wy], rig, skin, false, 'outline');
      s += drawOrganicArm([AR.sx, AR.sy], [AR.ex, AR.ey], [AR.wx, AR.wy], rig, skin, false, 'outline');
      s += `<path fill="none" stroke="${INK}" stroke-width="4" ${NS} d="${bodyD}"/>`;
      s += drawOrganicArm([AL.sx, AL.sy], [AL.ex, AL.ey], [AL.wx, AL.wy], rig, skin, false, 'fill');
      s += drawOrganicArm([AR.sx, AR.sy], [AR.ex, AR.ey], [AR.wx, AR.wy], rig, skin, false, 'fill');
      s += `<path fill="${skin}" d="${bodyD}"/>`;
      // Subtelne linie pach po obu stronach (jak na pozycje.jpg)
      const pitY = yA + 4;
      const slArm = `fill="none" stroke="${INK}" stroke-opacity="0.45" stroke-width="1.4" ${NS}`;
      s += `<path ${slArm} d="M${f(CX - rig.ch * 0.88)} ${f(pitY)}q-1 7 -0.8 14M${f(CX + rig.ch * 0.88)} ${f(pitY)}q1 7 0.8 14"/>`;
    } else {
      s += drawOrganicArm([AL.sx, AL.sy], [AL.ex, AL.ey], [AL.wx, AL.wy], rig, !eq.rolled ? armCol : skin, false);
      s += drawOrganicArm([AR.sx, AR.sy], [AR.ex, AR.ey], [AR.wx, AR.wy], rig, !eq.rolled ? armCol : skin, false);
      s += `<path fill="${skin}" stroke="${INK}" stroke-width="2" ${NS} d="${bodyD}"/>`;
    }

    if (!dressed) {
      const sl = (op, w = 1.2) => `fill="none" stroke="${INK}" stroke-opacity="${op}" stroke-width="${w}" ${NS}`;
      // obojczyki: krótkie i delikatne, nie dochodzą do barku
      s += `<path ${sl(0.16)} d="M${f(CX - nw * 1.2)} ${f(torsoTop + 4.5)}Q${f(CX - sh * 0.36)} ${f(torsoTop + 6)} ${f(CX - sh * 0.5)} ${f(yS + 0.5)}M${f(CX + nw * 1.2)} ${f(torsoTop + 4.5)}Q${f(CX + sh * 0.36)} ${f(torsoTop + 6)} ${f(CX + sh * 0.5)} ${f(yS + 0.5)}"/>`;
      s += `<path ${sl(0.42)} d="M${CX - 1} ${f(lerp(yW, yBel, 0.68))}q1 1.4 2 0"/>`;
      if (bel > 0.16) {
        const bw = Math.min(hp * 0.85, lerp(wa, hp, 0.58) * 0.72 + bel * 11);
        const by = lerp(yBel, yC, clamp(0.44 + rig.belSag * 0.25, 0.4, 0.85));
        const bd = 3.5 + bel * 11 + rig.belSag * 4;
        if (bel > 0.35) s += `<path fill="#000" opacity=".06" d="M${f(CX - bw)} ${f(by - 2)}Q${CX} ${f(by + bd)} ${f(CX + bw)} ${f(by - 2)}Q${CX} ${f(by + bd + 2.4)} ${f(CX - bw)} ${f(by - 2)}Z"/>`;
        s += `<path ${sl(Math.min(0.62, 0.2 + bel * 0.4), 1.35)} d="M${f(CX - bw)} ${f(by - 2)}Q${CX} ${f(by + bd)} ${f(CX + bw)} ${f(by - 2)}"/>`;
      }
      s += `<path ${sl(0.25)} d="M${f(CX - hp * 0.42)} ${f(yH + 1)}Q${f(CX - rig.gap - 3)} ${f(yC - 1.5)} ${f(CX - rig.gap - 0.5)} ${f(yC + 2.5)}M${f(CX + hp * 0.42)} ${f(yH + 1)}Q${f(CX + rig.gap + 3)} ${f(yC - 1.5)} ${f(CX + rig.gap + 0.5)} ${f(yC + 2.5)}"/>`;
      s += [-1, 1].map(k => `<path ${sl(0.22)} d="M${f(CX + k * (xK - kn * 0.36))} ${f(yK + 2)}q${f(k * kn * 0.36)} 1.5 ${f(k * kn * 0.72)} 0"/>`).join('');
      s += buildBreastSVG(rig, 'front', skin);
    } else {
      const col = eq.col || '#8a3b2e';
      s += `<defs><clipPath id="${id}b"><path d="${bodyD}"/></clipPath></defs>`;
      let cl = '';
      if (rig.fem && eq.armor !== 'farmer') {
        const yHem = yAnk - 3;
        const nT = torsoTop - 1, nD = torsoTop + 11;
        cl += `<path fill="${col}" d="M0 ${f(nT)}H${f(CX - nw)}Q${CX} ${f(nD)} ${f(CX + nw)} ${f(nT)}H200V${f(yHem)}H0Z"/>`;
        cl += `<path fill="#f2ead6" d="M0 ${f(nT)}H${f(CX - nw)}Q${CX} ${f(nD)} ${f(CX + nw)} ${f(nT)}H200V${f(yS + 5)}Q${CX} ${f(yS + 14)} 0 ${f(yS + 5)}Z"/>`;
        cl += `<path fill="none" stroke="${INK}" stroke-width="1.3" ${NS} d="M${f(CX - sh * 0.9)} ${f(yS + 5)}Q${CX} ${f(yS + 14)} ${f(CX + sh * 0.9)} ${f(yS + 5)}"/>`;
        if (eq.bodice) {
          const wB = rig.bodyWidthAt(yW) + 2;
          cl += `<path fill="${eq.bodice}" stroke="${INK}" stroke-width="1.3" ${NS} d="M${f(CX - rig.ch * 0.95)} ${f(yA + 5)}L${f(CX - wB)} ${f(yW + 3)}H${f(CX + wB)}L${f(CX + rig.ch * 0.95)} ${f(yA + 5)}Z"/>`;
        }
        cl += `<path fill="#4b3423" stroke="${INK}" stroke-width="1.5" ${NS} d="M0 ${f(grd - 14)}H200V${grd + 4}H0Z"/>`;
        s += `<g clip-path="url(#${id}b)">${cl}</g>`;

        if (eq.rolled) {
          for (const A of [AL, AR]) {
            s += `<path fill="${col}" stroke="${INK}" stroke-width="2" ${NS} d="M${f(A.sx - rig.armR)} ${f(A.sy)}L${f(A.ex - rig.foreR)} ${f(A.ey)}L${f(A.ex + rig.foreR)} ${f(A.ey)}L${f(A.sx + rig.armR)} ${f(A.sy)}Z"/>`;
          }
        }

        // Spódnica ZAWSZE szersza niż biodra i uda na każdej wysokości (brak wystających bioder po bokach!)
        const skCol = eq.skirt || col;
        const w0 = rig.bodyWidthAt(yW) + 1.6;
        const wMid = Math.max(rig.bodyWidthAt(yH), rig.bodyWidthAt(yC)) + 4.5;
        const w1 = wMid + 7.5;
        const skPts = [
          [CX - w0, yW],
          [CX - wMid, lerp(yW, yHem, 0.36)],
          [CX - w1, yHem],
          [CX, yHem + 4.5],
          [CX + w1, yHem],
          [CX + wMid, lerp(yW, yHem, 0.36)],
          [CX + w0, yW]
        ];
        s += `<path fill="${skCol}" stroke="${INK}" stroke-width="2" ${NS} d="${polyCurve(skPts, true, 0.42)}"/>`;
        s += `<path fill="none" stroke="#000" stroke-opacity=".16" stroke-width="1.3" ${NS} d="M${f(CX - w1 * 0.42)} ${f(yC + 4)}L${f(CX - w1 * 0.56)} ${f(yHem)}M${CX} ${f(yC + 6)}V${f(yHem + 2)}M${f(CX + w1 * 0.42)} ${f(yC + 4)}L${f(CX + w1 * 0.56)} ${f(yHem)}"/>`;
        const sashC = eq.sash || '#2a1d14';
        s += `<path fill="${sashC}" stroke="${INK}" stroke-width="1.5" ${NS} d="M${f(CX - w0)} ${f(yW - 2.5)}H${f(CX + w0)}V${f(yW + 3.5)}H${f(CX - w0)}Z"/>`;
        if (eq.apron) {
          const apC = eq.apronCol || '#efe7d2', apW0 = w0 * 0.84, apW1 = w1 * 0.68, yApB = yHem - 11;
          s += `<path fill="${apC}" stroke="${INK}" stroke-width="1.5" ${NS} d="M${f(CX - apW0)} ${f(yW + 3.5)}L${f(CX - apW1)} ${f(yApB)}Q${CX} ${f(yApB + 4)} ${f(CX + apW1)} ${f(yApB)}L${f(CX + apW0)} ${f(yW + 3.5)}Z"/>`;
        }
        // Najwyższa warstwa tułowia: piersi/dekolt nad rękawami, gorsetem i paskiem
        s += buildBreastSVG(rig, 'front', col);
      } else {
        const pantsC = eq.pantsCol || '#6c5a46', yHem = lerp(yC, yK, 0.32);
        cl += `<path fill="${pantsC}" d="M0 ${f(yW)}H200V${grd + 4}H0Z"/>`;
        cl += `<path fill="#4b3423" stroke="${INK}" stroke-width="1.5" ${NS} d="M0 ${f(grd - 28)}H200V${grd + 4}H0Z"/>`;
        cl += `<path fill="${col}" stroke="${INK}" stroke-width="1.6" ${NS} d="M0 ${f(torsoTop - 1)}H${f(CX - nw)}Q${CX} ${f(torsoTop + 10)} ${f(CX + nw)} ${f(torsoTop - 1)}H200V${f(yHem)}H0Z"/>`;
        if (eq.apron) cl += `<path fill="${eq.apronCol || '#b9ab84'}" stroke="${INK}" stroke-width="1.4" ${NS} d="M${f(CX - rig.bodyWidthAt(yW) * 0.72)} ${f(yW)}H${f(CX + rig.bodyWidthAt(yW) * 0.72)}V${f(yK - 6)}H${f(CX - rig.bodyWidthAt(yW) * 0.72)}Z"/>`;
        cl += `<path fill="#4a3626" stroke="${INK}" stroke-width="1.4" ${NS} d="M0 ${f(yW - 2.5)}H200V${f(yW + 3.5)}H0Z"/>`;
        s += `<g clip-path="url(#${id}b)">${cl}</g>`;
        if (eq.rolled) {
          for (const A of [AL, AR]) {
            s += `<path fill="${col}" stroke="${INK}" stroke-width="2" ${NS} d="M${f(A.sx - rig.armR)} ${f(A.sy)}L${f(A.ex - rig.foreR)} ${f(A.ey)}L${f(A.ex + rig.foreR)} ${f(A.ey)}L${f(A.sx + rig.armR)} ${f(A.sy)}Z"/>`;
          }
        }
      }
    }

    s += `<g transform="translate(100 ${f(headCY)})">${H.face}</g>`;
    return `<svg viewBox="0 -10 200 302" xmlns="http://www.w3.org/2000/svg"><g transform="translate(100 ${grd}) scale(${f(rig.sc)}) translate(-100 ${-grd})">${s}</g></svg>`;
  }

  // ---------- 6b. Widok z tyłu (M3, tylko stojąca, bez ubrania) ----------
  // Obrys ten sam co z przodu (szerokość z modelu ciała), w środku płaty pośladków z M.butt:
  // rozstaw, szerokość, rowek, fałd pod pośladkiem i dołek boczny. Bez model-ciala.js same linie podstawowe.
  function renderBackStanding(rig) {
    const CX = 100, skin = rig.C.look.skin || '#e6b894', hair = rig.C.look.hair || '#5a3a22';
    const { torsoTop, yS, yA, yW, yH, yC, yK, grd, nw, headCY, headH, headW, an, kn } = rig;
    const upperOut = [[nw * 0.94, headCY + headH * 0.62]];
    for (let y = torsoTop - 2; y < yH; y += 4.5) upperOut.push([rig.bodyWidthAt(y), y]);
    const { outLeg, inLeg, xK, xA } = buildStandingLegsFrontPoints(rig);
    const Lside = [...upperOut, ...outLeg].map(([x, y]) => [CX - x, y]);
    const Rside = [...upperOut, ...outLeg].slice().reverse().map(([x, y]) => [CX + x, y]);
    const Lin = inLeg.map(([x, y]) => [CX - x, y]);
    const Rin = inLeg.slice().reverse().map(([x, y]) => [CX + x, y]);
    // stopy od tyłu: pięty bliżej środka, palce schowane
    const footL = [[CX - xA - an * 1.1, grd - 2.2], [CX - xA, grd], [CX - xA + an * 1.0, grd - 2.0]];
    const footR = [[CX + xA - an * 1.0, grd - 2.0], [CX + xA, grd], [CX + xA + an * 1.1, grd - 2.2]];
    const bodyD = polyCurve([...Lside, ...footL, ...Lin, [CX, yC], ...Rin, ...footR, ...Rside], true, 0.45);

    const armSide = k => {
      const sx = CX + k * rig.shX, sy = rig.shY;
      const wx = CX + k * rig.handRestX, wy = sy + rig.armLen * 0.86;
      return { sx, sy, ex: lerp(sx, wx, 0.48) + k * 1.2, ey: lerp(sy, wy, 0.49), wx, wy };
    };
    const AL = armSide(-1), AR = armSide(1);
    const hw = headW, hh = headH;

    let s = `<ellipse fill="#000" opacity=".17" cx="100" cy="${grd + 2}" rx="${f(Math.max(32, xA + an + 14))}" ry="5.5"/>`;
    s += drawOrganicArm([AL.sx, AL.sy], [AL.ex, AL.ey], [AL.wx, AL.wy], rig, skin, false, 'outline');
    s += drawOrganicArm([AR.sx, AR.sy], [AR.ex, AR.ey], [AR.wx, AR.wy], rig, skin, false, 'outline');
    s += `<path fill="none" stroke="${INK}" stroke-width="4" ${NS} d="${bodyD}"/>`;
    s += drawOrganicArm([AL.sx, AL.sy], [AL.ex, AL.ey], [AL.wx, AL.wy], rig, skin, false, 'fill');
    s += drawOrganicArm([AR.sx, AR.sy], [AR.ex, AR.ey], [AR.wx, AR.wy], rig, skin, false, 'fill');
    s += `<path fill="${skin}" d="${bodyD}"/>`;

    // głowa od tyłu: czaszka, uszy, włosy (łysy: sama skóra)
    const hy = headCY;
    s += `<g transform="translate(${CX} ${f(hy)})">`;
    s += `<ellipse fill="${skin}" stroke="${INK}" stroke-width="2" ${NS} cx="${f(-hw * 0.98)}" cy="${f(hh * 0.05)}" rx="2.4" ry="4"/><ellipse fill="${skin}" stroke="${INK}" stroke-width="2" ${NS} cx="${f(hw * 0.98)}" cy="${f(hh * 0.05)}" rx="2.4" ry="4"/>`;
    s += `<ellipse fill="${skin}" stroke="${INK}" stroke-width="2" ${NS} cx="0" cy="0" rx="${f(hw * 0.96)}" ry="${f(hh * 1.0)}"/>`;
    if (rig.C.look.style !== 'bald') {
      s += `<path fill="${hair}" stroke="${INK}" stroke-width="2" ${NS} d="M${f(-hw * 1.04)} ${f(hh * 0.25)}Q${f(-hw * 1.08)} ${f(-hh * 1.16)} 0 ${f(-hh * 1.16)}Q${f(hw * 1.08)} ${f(-hh * 1.16)} ${f(hw * 1.04)} ${f(hh * 0.25)}Q${f(hw * 0.6)} ${f(hh * (rig.fem ? 0.95 : 0.62))} 0 ${f(hh * (rig.fem ? 1.0 : 0.66))}Q${f(-hw * 0.6)} ${f(hh * (rig.fem ? 0.95 : 0.62))} ${f(-hw * 1.04)} ${f(hh * 0.25)}Z"/>`;
    }
    s += `</g>`;

    const sl = (op, w = 1.2) => `fill="none" stroke="${INK}" stroke-opacity="${op}" stroke-width="${w}" ${NS}`;
    // łopatki i kręgosłup
    const shw = rig.sh * 0.42;
    s += `<path ${sl(0.22)} d="M${f(CX - shw - 5)} ${f(yA - 4)}q2 9 ${f(4)} 13M${f(CX + shw + 5)} ${f(yA - 4)}q-2 9 ${f(-4)} 13"/>`;
    s += `<path ${sl(0.2)} d="M${CX} ${f(yS + 2)}V${f(yW + 6)}"/>`;
    // dołki nad pośladkami (krzyż)
    s += `<path ${sl(0.3)} d="M${f(CX - 5)} ${f(lerp(yW, yH, 0.45))}q.8 .9 1.6 0M${f(CX + 3.4)} ${f(lerp(yW, yH, 0.45))}q.8 .9 1.6 0"/>`;
    // dół kolan
    s += [-1, 1].map(k => `<path ${sl(0.22)} d="M${f(CX + k * (xK - kn * 0.4))} ${f(yK + 3)}q${f(k * kn * 0.4)} -1.2 ${f(k * kn * 0.8)} 0"/>`).join('');

    const M = rig.bodyModel && rig.bodyModel();
    const B = M && M.butt;
    if (B) {
      const bp = B.params;
      // cień pod płatami i fałd pod pośladkiem
      const fy = B.fold.y, xIn = rig.gap + 0.6;
      const xOut = Math.min(rig.bodyWidthAt(fy) - 1.5, B.center.x + B.halfW * 0.85);
      const sag = 1.2 + 2.2 * B.fold.sag + 1.2 * bp.buttFold;
      const foldOp = 0.3 + 0.4 * bp.buttFold;
      for (const k of [-1, 1]) {
        const xi = CX + k * xIn, xo = CX + k * xOut, xm = CX + k * lerp(xIn, xOut, 0.45);
        s += `<path fill="#000" opacity="${f(0.04 + 0.06 * bp.buttFold)}" d="M${f(xi)} ${f(fy - 1)}Q${f(xm)} ${f(fy + sag + 1.5)} ${f(xo)} ${f(fy - 3)}Q${f(xm)} ${f(fy + sag - 2.5)} ${f(xi)} ${f(fy - 1)}Z"/>`;
        s += `<path ${sl(foldOp.toFixed(2), 1.3)} d="M${f(xi)} ${f(fy - 1)}Q${f(xm)} ${f(fy + sag)} ${f(xo)} ${f(fy - 3)}"/>`;
        // obrys płata od boku (łagodny łuk górny i boczny), pokazuje szerokość i rozstaw
        const cx = CX + k * B.center.x, rw = B.halfW * 0.9;
        const yTop = lerp(B.top, B.center.y, 0.35);
        s += `<path ${sl(0.16)} d="M${f(cx - k * rw * 0.15)} ${f(yTop)}Q${f(cx + k * rw)} ${f(yTop + 1)} ${f(cx + k * rw)} ${f(lerp(yTop, fy, 0.6))}"/>`;
      }
      // rowek
      s += `<path ${sl((0.35 + 0.35 * B.cleft.depth).toFixed(2), 1.35)} d="M${CX} ${f(B.cleft.top)}Q${f(CX + 0.4)} ${f(lerp(B.cleft.top, yC, 0.6))} ${CX} ${f(yC + 1)}"/>`;
      // dołek boczny
      if (B.hollow.depth > 0.3) {
        for (const k of [-1, 1]) {
          const xh = CX + k * (rig.bodyWidthAt(B.hollow.y) - 2.2);
          s += `<path ${sl(Math.min(0.4, 0.1 * B.hollow.depth).toFixed(2))} d="M${f(xh)} ${f(B.hollow.y - B.hollow.r * 0.6)}q${f(-k * 1.4)} ${f(B.hollow.r * 0.6)} 0 ${f(B.hollow.r * 1.2)}"/>`;
        }
      }
    } else {
      s += `<path ${sl(0.45, 1.3)} d="M${CX} ${f(lerp(yH, yC, 0.2))}V${f(yC + 1)}"/>`;
    }
    return `<svg viewBox="0 -10 200 302" xmlns="http://www.w3.org/2000/svg"><g transform="translate(100 ${grd}) scale(${f(rig.sc)}) translate(-100 ${-grd})">${s}</g></svg>`;
  }

  // ---------- 7. Wspólny renderer PROFILU (obsługuje Ubranie, Bez ubrania ORAZ Kukłę w każdej pozie!) ----------
  // Korekta pośladka (-1..1) działa wykładniczo: 0 = bez zmiany, a cały zakres suwaka daje płynną, monotoniczną zmianę.
  // gUp = mnożnik przy +1, gDn = dzielnik przy -1 (np. 2 i 3: +1 → ×2, -1 → ×1/3).
  const corrK = (c, gUp, gDn = gUp) => Math.pow(c >= 0 ? gUp : gDn, c);
  // Pochylenie / Kucanie / Siedzenie: korekta skaluje samą kopułę pośladka w obwiedni pleców (backEnv).
  const BUTT_GAIN = { schylanie: [1.5, 2.6], kucanie: [2.1, 3.0], lawa: [1.9, 2.2] };

  // Kąty póz tylko dla rysunku z boku (kukła 2D, profil). POSES zostaje dla widoku z przodu i kukły 3D.
  // Kucanie wg wzorca: tułów wyraźnie pochylony w przód, głowa patrzy przed siebie, pięty lekko uniesione
  // (ręce opuszczone na kolana liczy calcArm).
  const PROFILE_POSE_FIX = {
    kucanie: Object.assign({}, POSES.kucanie, { tp: 40, gp: -34, ank: [-30, -30] })
  };

  // Gdy poseKey === 'stoi' i !dressed -> Bez ubrania i Kukła (1. Stawanie) mają IDENTYCZNY obrys co do piksela!
  function renderProfileUnified(rig, mode, poseKey = 'stoi') {
    const id = 'v2pu' + (++uid);
    const dressed = mode === 'dressed', isKukla = mode === 'kukla';
    const basePose = PROFILE_POSE_FIX[poseKey] || POSES[poseKey] || POSES.stoi;
    const P0 = isKukla ? resolvePose(rig, poseKey, basePose) : basePose;
    const hasLegOffsets = isKukla && (
      P0.hip[0] !== basePose.hip[0] || P0.hip[1] !== basePose.hip[1] ||
      P0.kn[0] !== basePose.kn[0] || P0.kn[1] !== basePose.kn[1] ||
      P0.ank[0] !== basePose.ank[0] || P0.ank[1] !== basePose.ank[1]
    );
    const CX = 100, skin = rig.C.look.skin || '#e6b894', farSkin = shadeHex(skin, 0.86), eq = rig.C.eq || {};

    // Gęsty łańcuch kręgosłupa od miednicy (yC) po podstawę szyi (torsoTop) — 16 punktów!
    const Nsp = 16;
    const spine = [];
    const isAllFours = poseKey === 'czworaka';
    let px = CX, py = rig.yC, curA = isAllFours ? 78 : 0;
    spine.push({ x: px, y: py, srcY: rig.yC, ang: curA });
    for (let i = 1; i <= Nsp; i++) {
      const t = i / Nsp;
      const srcY = lerp(rig.yC, rig.torsoTop, t);
      const prevY = lerp(rig.yC, rig.torsoTop, (i - 1) / Nsp);
      const dLen = prevY - srcY;
      if (isAllFours) {
        // Na czworaka: poziomy grzbiet (barki na zbliżonej wysokości do bioder, lekkie wygięcie lędźwi)
        curA = lerp(80, 92, sstep(0, 1, t)) - 4 * Math.sin(t * Math.PI);
      } else {
        // Rozkład zgięcia kręgosłupa: płynnie od miednicy przez lędźwie po klatkę (bez przeregulowania!)
        const w = (P0.tp >= 45)
          ? ((t < 0.72) ? (1.18 / Nsp) : (0.50 / Nsp))
          : ((t < 0.78) ? (1.28 / Nsp) : (0.15 / Nsp));
        curA = P0.tp >= 0 ? Math.min(P0.tp, curA + P0.tp * w) : Math.max(P0.tp, curA + P0.tp * w);
      }
      px += Math.sin(curA * rad) * dLen;
      py -= Math.cos(curA * rad) * dLen;
      spine.push({ x: px, y: py, srcY, ang: curA });
    }
    // Odcinek szyi do głowy
    const topSp = spine[spine.length - 1];
    const headA = topSp.ang + P0.gp;
    const neckDist = rig.torsoTop - rig.headCY;
    const headCenter = [topSp.x + Math.sin(headA * rad) * neckDist, topSp.y - Math.cos(headA * rad) * neckDist];

    // Pozycje nóg i rąk (w układzie świata — liczone przed obwiednią miednicy, żeby pośladek i pachwina zgrywały się stycznie z udem!)
    const hipJoint = [CX + 1, rig.yC - 2];
    const calcLeg = idx => {
      const tA = P0.hip[idx], kA = tA - P0.kn[idx], fDir = kA + 90 - P0.ank[idx];
      const L1 = rig.yK - hipJoint[1], L2 = rig.yAnk - rig.yK;
      const kn = [hipJoint[0] + Math.sin(tA * rad) * L1, hipJoint[1] + Math.cos(tA * rad) * L1];
      const ank = [kn[0] + Math.sin(kA * rad) * L2, kn[1] + Math.cos(kA * rad) * L2];
      return { hip: hipJoint, kn, ank, fDir, tA };
    };
    const L0 = calcLeg(0), L1 = calcLeg(1);
    const lu1x = L0.kn[0] - L0.hip[0], lu1y = L0.kn[1] - L0.hip[1], lLen1 = Math.hypot(lu1x, lu1y) || 1;
    const lt1x = lu1x / lLen1, lt1y = lu1y / lLen1, ln1x = lt1y, ln1y = -lt1x; // ln1 = przód/góra uda

    // Obwiednia przodu i tyłu tułowia + szyi (gęste punkty = idealnie gładki obrys bez szpiców i bez pętli na brzuchu!)
    const frontEnv = [], backEnv = [];
    const bWaistRef = rig.bodyBackAt(rig.yW);
    const bg = BUTT_GAIN[poseKey];
    const poseButtK = bg ? corrK(rig.buttCorrect[poseKey], bg[0], bg[1]) : 1;
    for (let i = 0; i < spine.length; i++) {
      const s0 = spine[i];
      const nx = Math.cos(s0.ang * rad), ny = Math.sin(s0.ang * rad);
      const t = i / Nsp;
      const bendTaper = (P0.tp >= 45) ? lerp(0.88, 0.97, sstep(0.0, 0.40, t)) : 1.0;
      const fR = rig.bodyFrontAt(s0.srcY) * bendTaper;
      const rawBack = rig.bodyBackAt(s0.srcY, poseButtK);
      // W Na czworaka pośladek buduje się ZA biodrem (-X), a nie jako pionowy „garb” na krzyżu (-Y)!
      const bR = (isAllFours && s0.srcY > rig.yW) ? (bWaistRef + (rawBack - bWaistRef) * 0.22) : rawBack;
      frontEnv.push([s0.x + nx * fR, s0.y + ny * fR]);
      backEnv.push([s0.x - nx * bR, s0.y - ny * bR]);
    }
    // W głębokim skłonie (Pochylenie / Na czworaka) kotwiczymy początek brzucha DOKŁADNIE na przedniej krawędzi uda (zero wcięcia i dzioba w pachwinie!)
    if (P0.tp >= 45) {
      if (L0.tA < 35) {
        frontEnv[0] = [hipJoint[0] + ln1x * rig.thighR0 * 0.94, hipJoint[1] + ln1y * rig.thighR0 * 0.94];
        if (frontEnv[1][1] > frontEnv[0][1] - 0.4) frontEnv[1][1] = frontEnv[0][1] - 0.4;
      }
      for (let i = 1; i < frontEnv.length; i++) {
        if (frontEnv[i][0] < frontEnv[i - 1][0] + 0.8) {
          frontEnv[i][0] = frontEnv[i - 1][0] + 0.8;
          frontEnv[i][1] = lerp(frontEnv[i - 1][1], frontEnv[i][1], 0.62);
        }
      }
      // Delikatne wygładzenie (2 przejścia) krzywej brzucha w skłonie przy zachowaniu kotwicy frontEnv[0]
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 1; i < frontEnv.length - 1; i++) {
          frontEnv[i][0] = (frontEnv[i - 1][0] + frontEnv[i][0] * 2 + frontEnv[i + 1][0]) * 0.25;
          frontEnv[i][1] = (frontEnv[i - 1][1] + frontEnv[i][1] * 2 + frontEnv[i + 1][1]) * 0.25;
        }
      }
    }
    const nhx = Math.cos(headA * rad), nhy = Math.sin(headA * rad);
    const neckTopY = rig.headH * 0.55;
    const neckBaseMid = [lerp(topSp.x, headCenter[0], 0.45), lerp(topSp.y, headCenter[1], 0.45)];
    frontEnv.push([neckBaseMid[0] + nhx * rig.nw * 0.90, neckBaseMid[1] + nhy * rig.nw * 0.90]);
    backEnv.push([neckBaseMid[0] - nhx * rig.nw * 0.96, neckBaseMid[1] - nhy * rig.nw * 0.96]);
    const neckHeadF = [headCenter[0] + nhx * rig.nw * 0.88 - Math.sin(headA * rad) * neckTopY, headCenter[1] + nhy * rig.nw * 0.88 + Math.cos(headA * rad) * neckTopY];
    const neckHeadB = [headCenter[0] - nhx * rig.nw * 0.95 - Math.sin(headA * rad) * neckTopY, headCenter[1] - nhy * rig.nw * 0.95 + Math.cos(headA * rad) * neckTopY];
    frontEnv.push(neckHeadF);
    backEnv.push(neckHeadB);

    // Klatka na wysokości yA i bark na wysokości shY
    const idxA = Math.round(((rig.yC - rig.yA) / (rig.yC - rig.torsoTop)) * Nsp);
    const chNode = spine[clamp(idxA, 0, Nsp)];
    const shIdx = Math.round(((rig.yC - rig.shY) / (rig.yC - rig.torsoTop)) * Nsp);
    const shNode = spine[clamp(shIdx, 0, Nsp)];
    const shJoint = [shNode.x - Math.cos(shNode.ang * rad) * rig.armR * 0.46, shNode.y - Math.sin(shNode.ang * rad) * rig.armR * 0.46];

    // Styczne przejście pośladka i dołu miednicy w udo dla każdej pozy (zero prostokątnych schodków i zero cypelków!)
    let torsoPts, hasButtTail = false;
    if (poseKey === 'stoi' && L0.tA < 35) {
      // Tył na stojąco: od talii w dół obrys liczony gęsto (co ~1,75 px) i prowadzony poniżej krocza aż do
      // tylnej krawędzi uda, więc pośladek płynie jedną krzywą w udo (bez uciętego dołu pod kopułą i bez kantu).
      let back = backEnv;
      if (P0.tp === 0) {
        const yEnd = rig.yC + 16, yTop = rig.yW;
        const thighBackX = y => {
          const sT = clamp((y - hipJoint[1]) / ((L0.kn[1] - hipJoint[1]) || 1), 0, 1);
          const hamR = rig.thighR0 * (0.88 - 0.34 * sT) + rig.thighR0 * 0.10 * Math.sin(sT * Math.PI);
          return lerp(hipJoint[0], L0.kn[0], sT) - ln1x * hamR;
        };
        const bpSt = (rig.bodyModel() && rig.bodyModel().butt && rig.bodyModel().butt.params) || undefined;
        const dense = [];
        const nD = Math.ceil((yEnd - yTop) / 1.75);
        for (let i = 0; i <= nD; i++) {
          const y = yEnd - (yEnd - yTop) * (i / nD);
          let x = CX - (rig.bodyBackAt(y, 0) + rig.buttDomeAt(y, bpSt, true));
          // przy małym pośladku tył uda w biodrze bywa szerszy niż miednica: tył tułowia nie schodzi poniżej niego
          const yLeg = Math.max(y, hipJoint[1]);
          x = lerp(x, Math.min(x, thighBackX(yLeg) - 1.2), sstep(rig.yC - 12, rig.yC - 4, y) * (1 - sstep(rig.yC, rig.yC + 11, y)));
          if (y > rig.yC) x = lerp(x, thighBackX(y), sstep(rig.yC, rig.yC + 11, y));
          dense.push([x, y]);
        }
        // wygładzenie (dwumian 1-2-1, 4 przejścia ≈ promień 2 px): usuwa ostatnie załamania przy skrajnych suwakach
        for (let pass = 0; pass < 4; pass++) {
          const prev = dense.map(q => q[0]);
          for (let i = 1; i < dense.length - 1; i++) dense[i][0] = (prev[i - 1] + 2 * prev[i] + prev[i + 1]) / 4;
        }
        dense.unshift([thighBackX(yEnd + 3) + 3, yEnd + 3]); // koniec ścieżki schowany w udzie, bez wystającego rogu obrysu
        back = [...dense, ...backEnv.filter((p, i) => i < spine.length && spine[i].srcY < yTop - 2.5 || i >= spine.length)];
      }
      torsoPts = [...back.slice().reverse(), [CX + 1, rig.yC + 8], ...frontEnv];
    } else if (isAllFours) {
      // Pełny, obły pośladek opadający długim łukiem C od lędźwi płynnie w tył uda (bez garbu na krzyżu i bez ostrego progu pod pośladkiem!)
      // Łuk lędźwie → pośladek → udo liczony Z USTAWIEŃ SYLWETKI (a nie z samej korekty pozowej):
      //  pośladek/biodra/brzuch  → wysokość kopuły ponad linią grzbietu i wysięg do tyłu,
      //  lędźwie/talia           → głębokość ugięcia grzbietu przed kopułą,
      //  pozycja pośladka        → gdzie leży szczyt kopuły wzdłuż grzbietu,
      //  opad pośladka           → obniżenie szczytu i tylnej krawędzi.
      // Korekta pośladka skaluje kopułę wykładniczo (corrK), korekta lędźwi liniowo: cały zakres suwaków daje płynną zmianę.
      const P4 = rig.P;
      const rHam = rig.thighR0 * 0.88;
      const bButt = rig.bodyBackAt(rig.yButt);
      const bc4f = rig.buttCorrect.czworaka, lc4f = rig.lumbarCorrect.czworaka;
      const butt01 = clamp(((P4.butt ?? 1) - 0.5) / 1.3, 0, 1);
      const hips01 = clamp((rig.hp - 24) / 22, 0, 1);
      const bel01 = clamp(rig.bel / 1.1, 0, 1);
      const sag4 = clamp(P4.buttSag || 0, 0, 1);
      const pos01 = clamp(((P4.buttPos ?? 0.68) - 0.5) / 0.35, 0, 1);
      const lum4 = clamp(P4.lumbar ?? 0.35, 0, 1);
      const rearProj = lerp(rHam, bButt, 0.56) * (1 + 0.22 * butt01 + 0.08 * hips01) * corrK(bc4f, 1.3);
      // nawet mały pośladek zostaje obłą kopułą (bazowe 4), korekta mnoży wysokość kopuły ×1,9 (+1) / ×0,5 (-1)
      const rise = (4 + 8 * butt01 + 3.2 * hips01 + 1.6 * bel01) * corrK(bc4f, 1.9, 2.0);
      const dip = Math.max(0, lum4 * 8 + lc4f * 6 - 1);
      // Ugięcie lędźwi: gładki dołek wbudowany w sam grzbiet (bez doklejonych punktów = zero załamań)
      for (let i = 2; i < backEnv.length - 4; i++) backEnv[i][1] += dip * Math.exp(-Math.pow((i - 8) / 2.4, 2));
      const A7 = backEnv[8], D5 = backEnv[7];
      const peakX = hipJoint[0] + lerp(21, 4, pos01) - sag4 * 3;
      const peakY = backEnv[8][1] - dip - rise + sag4 * 3.5;
      const rearX = hipJoint[0] - rearProj * 1.12;
      const rearY = lerp(peakY, hipJoint[1] + 3, 0.58 + 0.22 * sag4);
      const thighBackAt = sT => {
        const hamR = rig.thighR0 * (0.88 - 0.34 * sT) + rig.thighR0 * 0.10 * Math.sin(sT * Math.PI);
        return [lerp(hipJoint[0], L0.kn[0], sT) - ln1x * hamR, lerp(hipJoint[1], L0.kn[1], sT) - ln1y * hamR];
      };
      const buttArc = [
        [lerp(D5[0], peakX, 0.34), lerp(D5[1], peakY, sstep(0, 1, 0.34))],
        [lerp(D5[0], peakX, 0.68), lerp(D5[1], peakY, sstep(0, 1, 0.68))],
        [peakX, peakY],
        // ćwiartka elipsy (szczyt → tył): okrągły, bez kantów
        [lerp(peakX, rearX, 0.5), lerp(peakY, rearY, 0.134)],
        [lerp(peakX, rearX, 0.866), lerp(peakY, rearY, 0.5)],
        [rearX, rearY],
        // zejście w tył uda: punkty leżą DOKŁADNIE na tylnej krawędzi uda (jak w drawOrganicLegSide), więc obrys pośladka płynie w nogę bez kantu
        [lerp(rearX, thighBackAt(0.12)[0], 0.12), lerp(rearY, thighBackAt(0.12)[1], 0.32)],
        [lerp(rearX, thighBackAt(0.12)[0], 0.45), lerp(rearY, thighBackAt(0.12)[1], 0.7)],
        thighBackAt(0.2),
        thighBackAt(0.45),
        thighBackAt(0.71),
        [hipJoint[0] + lt1x * 8, hipJoint[1] + lt1y * 8]
      ];
      // Dodatkowe wygładzenie łuku (2 przejścia): okrągły, niekanciasty kształt jak na szkicu
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 1; i < buttArc.length - 2; i++) {
          buttArc[i] = [(buttArc[i - 1][0] + buttArc[i][0] * 2 + buttArc[i + 1][0]) * 0.25, (buttArc[i - 1][1] + buttArc[i][1] * 2 + buttArc[i + 1][1]) * 0.25];
        }
      }
      torsoPts = [...backEnv.slice(7).reverse(), ...buttArc, ...frontEnv];
    } else if (L0.tA >= 35) {
      // Siedzenie, Kucanie, Bieganie (udo uniesione w przód): pełny, okrągły dół pośladka przechodzący stycznie w spód uda!
      const backApex = backEnv[2];
      const rHam = rig.thighR0 * 0.88;
      const bentKey = (poseKey === 'kucanie' || poseKey === 'lawa') ? poseKey : null;
      const bcBent = bentKey ? rig.buttCorrect[bentKey] : 0, lcBent = bentKey ? rig.lumbarCorrect[bentKey] : 0;
      // Dół pośladka: przy większej kopule (korekta > 0) opada niżej, przy mniejszej podnosi się — przesunięcie
      // addytywne, proporcjonalne do zmiany samej kopuły (wcześniej mnożono całą współrzędną Y, co przy -1 wywracało kształt).
      const domeAmp = rig.bodyBackAt(rig.yButt, 1) - rig.bodyBackAt(rig.yButt, 0);
      const yUnder = hipJoint[1] + rHam * 0.96 + domeAmp * (poseButtK - 1) * 0.42;
      const buttArc = (L0.tA > 95)
        ? [
            [lerp(backApex[0], hipJoint[0], 0.14) + lcBent * 10, lerp(backApex[1], yUnder, 0.62)],
            [lerp(backApex[0], hipJoint[0], 0.56), yUnder],
            [hipJoint[0] + 15.5, yUnder - 2.0]
          ]
        : [
            [lerp(backApex[0], hipJoint[0], 0.14) + lcBent * 10, lerp(backApex[1], yUnder, 0.62)],
            [lerp(backApex[0], hipJoint[0], 0.52), yUnder],
            [hipJoint[0] + 2.2, yUnder - 0.8]
          ];
      if (poseKey === 'kucanie') {
        // Kucanie (wzorzec Arka 17.12): tył to jeden wypukły łuk. Od najdalej cofniętego punktu kopuły pośladka
        // obrys schodzi ćwiartką elipsy w dół i w przód, a najniższy punkt leży tuż nad piętami, bez worka pod pośladkiem.
        let m = 0;
        for (let i = 1; i < (backEnv.length >> 1); i++) if (backEnv[i][0] < backEnv[m][0]) m = i;
        const Pm = backEnv[m];
        const bot = [lerp(Pm[0], L0.ank[0], 0.55), yUnder];
        const arcK = [];
        for (const a of [0.2, 0.4, 0.6, 0.8]) {
          const th = a * Math.PI / 2;
          arcK.push([bot[0] - (bot[0] - Pm[0]) * Math.cos(th) + lcBent * 10 * (1 - a), Pm[1] + (bot[1] - Pm[1]) * Math.sin(th)]);
        }
        arcK.push(bot, [hipJoint[0] + 15.5, yUnder - 2.0]);
        torsoPts = [...backEnv.slice(m).reverse(), ...arcK, ...frontEnv.slice(1)];
      } else {
        torsoPts = [...backEnv.slice(2).reverse(), ...buttArc, ...frontEnv.slice(1)];
      }
    } else {
      // Pochylenie / Klęczenie (udo pionowo w dół): gładkie domknięcie wewnątrz nasady uda
      // korekta pośladka w Pochyleniu skaluje samą kopułę w backEnv (poseButtK powyżej)
      const lcSch = poseKey === 'schylanie' ? rig.lumbarCorrect.schylanie : 0;
      const innerHip = [hipJoint[0] + lt1x * 3.5 + lcSch * 7, hipJoint[1] + lt1y * 3.5];
      // Dół pośladka schodzi ćwiartką elipsy na tylną krawędź uda (ta sama krzywa co w drawOrganicLegSide),
      // więc pełny pośladek płynie w tył uda bez poziomej „półki” pod kopułą.
      const thighBackAt = sT => {
        const hamR = rig.thighR0 * (0.88 - 0.34 * sT) + rig.thighR0 * 0.10 * Math.sin(sT * Math.PI);
        return [lerp(hipJoint[0], L0.kn[0], sT) - ln1x * hamR, lerp(hipJoint[1], L0.kn[1], sT) - ln1y * hamR];
      };
      const B0 = backEnv[0], T0 = thighBackAt(0);
      const excess = Math.max(0, (B0[0] - T0[0]) * -ln1x + (B0[1] - T0[1]) * -ln1y);
      const tail = [];
      if (excess > 0.5 && (poseKey === 'schylanie' || poseKey === 'skok')) {
        const sEnd = clamp(0.16 + excess * 0.017, 0.16, 0.7);
        const T = thighBackAt(sEnd);
        // kubiczna Béziera: wychodzi z B0 wzdłuż pleców, wchodzi w T wzdłuż uda
        const B1 = backEnv[1], bl = Math.hypot(B0[0] - B1[0], B0[1] - B1[1]) || 1;
        // dolna połowa kopuły jak ćwiartka elipsy: schodzi wzdłuż pleców, potem skośnie (od tyłu) w fałd pod pośladkiem
        const gapY = Math.max(4, (T[0] - B0[0]) * lt1x + (T[1] - B0[1]) * lt1y);
        const C1 = [B0[0] + (B0[0] - B1[0]) / bl * gapY * 0.75, B0[1] + (B0[1] - B1[1]) / bl * gapY * 0.75];
        const C2 = [T[0] - ln1x * excess * 0.5 - lt1x * gapY * 0.12, T[1] - ln1y * excess * 0.5 - lt1y * gapY * 0.12];
        for (const u of [0.25, 0.5, 0.75]) {
          const v = 1 - u;
          tail.push([v * v * v * B0[0] + 3 * v * v * u * C1[0] + 3 * v * u * u * C2[0] + u * u * u * T[0],
                     v * v * v * B0[1] + 3 * v * v * u * C1[1] + 3 * v * u * u * C2[1] + u * u * u * T[1]]);
        }
        tail.push(T, thighBackAt(sEnd + 0.08));
        hasButtTail = true;
      }
      torsoPts = [...backEnv.slice().reverse(), ...tail, innerHip, ...frontEnv];
    }
    const torsoD = polyCurve(torsoPts, true, 0.48);

    // Ręce na kolanach tylko w podstawowej pozie kucania (bez ręcznych korekt rąk suwakami)
    const kucArmsOnKnees = poseKey === 'kucanie' && P0.armW[0] === basePose.armW[0] && P0.armW[1] === basePose.armW[1] &&
      P0.el[0] === basePose.el[0] && P0.el[1] === basePose.el[1];
    const L1Leg = L1;
    const calcArm = idx => {
      if (isAllFours) {
        // Na czworaka: ramię pionowo od barku do poziomu ziemi pod kolanem, dłoń płasko w przód
        const groundY = L0.kn[1] + rig.kn * 0.92;
        const wrY = groundY - rig.wristR * 0.95;
        const wr = [shJoint[0] + 2.5, wrY];
        const elb = [lerp(shJoint[0], wr[0], 0.5) - 1.5, lerp(shJoint[1], wr[1], 0.5)];
        return { sh: shJoint, elb, wr };
      }
      // Kąt ramienia armW jest względem PIONU W DÓŁ (0° = wisi pionowo w dół jak w Schylaniu się!)
      const uA = P0.armW[idx], eA = uA + P0.el[idx];
      const L1 = rig.armLen * 0.47, L2 = rig.armLen * 0.42;
      if (kucArmsOnKnees) {
        // Kucanie (wzorzec): ramię z barku na wierzch kolana, łokieć oparty o kolano, przedramię w przód i w dół, dłoń przed kolanem.
        const L = idx ? L1Leg : L0;
        const kTop = [L.kn[0] + ln1x * rig.kn, L.kn[1] + ln1y * rig.kn];
        const ux = kTop[0] - shJoint[0], uy = kTop[1] - shJoint[1], ul = Math.hypot(ux, uy) || 1;
        const elb = [shJoint[0] + ux / ul * L1, shJoint[1] + uy / ul * L1];
        const fa = 30 * rad; // przedramię 30° poniżej poziomu
        return { sh: shJoint, elb, wr: [elb[0] + Math.cos(fa) * L2, elb[1] + Math.sin(fa) * L2] };
      }
      const elb = [shJoint[0] + Math.sin(uA * rad) * L1, shJoint[1] + Math.cos(uA * rad) * L1];
      const wr = [elb[0] + Math.sin(eA * rad) * L2, elb[1] + Math.cos(eA * rad) * L2];
      return { sh: shJoint, elb, wr };
    };

    const A0 = calcArm(0), A1 = calcArm(1);
    const sameLegs = Math.abs(P0.hip[0] - P0.hip[1]) < 2 && Math.abs(P0.kn[0] - P0.kn[1]) < 2;
    const sameArms = Math.abs(P0.armW[0] - P0.armW[1]) < 2 && Math.abs(P0.el[0] - P0.el[1]) < 2;

    // Dopasowanie wysokości do ziemi (grd)
    const footLowY = L => {
      const fux = Math.sin(L.fDir * rad), fuy = Math.cos(L.fDir * rad), fdy = fux;
      return Math.max(L.kn[1] + rig.kn * 0.95, L.ank[1] + fdy * 7.6, L.ank[1] + fuy * rig.footLen * 0.94 + fdy * 7.4);
    };
    const maxY = Math.max(footLowY(L0), footLowY(L1));
    const xs = [...torsoPts.map(p => p[0]), L0.kn[0], L0.ank[0], L1.kn[0], L1.ank[0], headCenter[0]];
    const minX = Math.min(...xs) - 12, maxX = Math.max(...xs) + 14;
    const dy = (poseKey === 'stoi' && !hasLegOffsets) ? 0 : (rig.grd - maxY - (P0.airLift || 0));
    const dx = (poseKey === 'stoi' && !hasLegOffsets) ? 0 : (CX - (minX + maxX) / 2);

    const H = drawHead(rig, true, { dressed });
    let s = `<ellipse fill="#000" opacity=".17" cx="100" cy="${rig.grd + 2}" rx="${f(Math.max(28, (maxX - minX) * 0.45))}" ry="5.5"/>`;
    if (P0.bench) {
      const by = hipJoint[1] + dy + rig.thighR0 * 0.88;
      s += `<rect fill="#8a6a44" stroke="${INK}" stroke-width="1.8" x="${f(CX + dx - rig.bodyBackAt(rig.yButt) - 6)}" y="${f(by)}" width="56" height="6"/><rect fill="#8a6a44" stroke="${INK}" stroke-width="1.8" x="${f(CX + dx - rig.bodyBackAt(rig.yButt) - 2)}" y="${f(by + 6)}" width="6" height="${f(rig.grd - by - 6)}"/><rect fill="#8a6a44" stroke="${INK}" stroke-width="1.8" x="${f(CX + dx - rig.bodyBackAt(rig.yButt) + 40)}" y="${f(by + 6)}" width="6" height="${f(rig.grd - by - 6)}"/>`;
    }

    s += `<g transform="translate(${f(dx)} ${f(dy)})">`;
    if (!sameArms) s += drawOrganicArm(A1.sh, A1.elb, A1.wr, rig, farSkin, true, 'both', isAllFours ? 'forward' : null);
    if (!sameLegs) s += drawOrganicLegSide(L1.hip, L1.kn, L1.ank, L1.fDir, rig, farSkin, false);

    // Przy pochylonej głowie tylne włosy leżą wzdłuż karku na plecach zamiast wchodzić w szyję/klatkę
    const hairBackA = (P0.tp >= 45 && (rig.C.look.style === 'long' || rig.C.look.style === 'wavy' || rig.C.look.style === 'braid'))
      ? Math.max(headA, isAllFours ? 50 : 44)
      : headA;
    s += `<g transform="translate(${f(headCenter[0])} ${f(headCenter[1])}) rotate(${f(hairBackA)})">${H.back}</g>`;

    // Dwuprzebiegowy ciągły obrys (zero szwów na biodrze, kroczu, kolanie i barku!)
    if (!dressed) {
      s += `<path fill="none" stroke="${INK}" stroke-width="4" ${NS} d="${torsoD}"/>`;
      s += drawOrganicLegSide(L0.hip, L0.kn, L0.ank, L0.fDir, rig, skin, true, 'outline');
      s += `<path fill="${skin}" d="${torsoD}"/>`;
      s += drawOrganicLegSide(L0.hip, L0.kn, L0.ank, L0.fDir, rig, skin, true, 'fill');
      s += drawOrganicLegSide(L0.hip, L0.kn, L0.ank, L0.fDir, rig, skin, true, 'crease');

      // Kucanie Profil: linia fałdu pachwiny (udo–brzuch) zakotwiczona dokładnie w punkcie wyjścia uda przed obrys brzucha!
      if (poseKey === 'kucanie') {
        const bellyXAtY = y => {
          for (let i = 1; i < frontEnv.length; i++) {
            const p0 = frontEnv[i - 1], p1 = frontEnv[i];
            if ((y <= p0[1] && y >= p1[1]) || (y >= p0[1] && y <= p1[1])) {
              const u = (y - p0[1]) / ((p1[1] - p0[1]) || 1);
              return lerp(p0[0], p1[0], clamp(u, 0, 1));
            }
          }
          return frontEnv[0][0];
        };
        let gStart = null;
        for (let step = 2; step <= 20; step++) {
          const sv = step / 24;
          const quad = rig.thighR0 * (0.94 - 0.34 * sv) + rig.thighR0 * 0.14 * Math.sin(sv * Math.PI);
          const tx = lerp(L0.hip[0], L0.kn[0], sv) + ln1x * quad;
          const ty = lerp(L0.hip[1], L0.kn[1], sv) + ln1y * quad;
          if (tx >= bellyXAtY(ty) - 0.6) {
            gStart = [tx, ty];
            break;
          }
        }
        if (gStart) {
          const rawEnd = [L0.hip[0] + ln1x * rig.thighR0 * 0.44 - 1.5, L0.hip[1] + ln1y * rig.thighR0 * 0.44 + 1.0];
          const gdx = rawEnd[0] - gStart[0], gdy = rawEnd[1] - gStart[1], gd = Math.hypot(gdx, gdy) || 1;
          const capLen = Math.min(gd, 10.5);
          const gEnd = [gStart[0] + (gdx / gd) * capLen, gStart[1] + (gdy / gd) * capLen];
          s += `<path fill="none" stroke="${INK}" stroke-opacity=".78" stroke-width="1.75" ${NS} d="M${f(gStart[0])} ${f(gStart[1])}Q${f(lerp(gStart[0], gEnd[0], 0.55))} ${f(lerp(gStart[1], gEnd[1], 0.45))} ${f(gEnd[0])} ${f(gEnd[1])}"/>`;
        }
      }
      // Pochylenie u pełniejszych postaci: miękki fałd pachwiny pod zwisającym brzuchem (wg pozycje_-_grubsza_postac.png #3)
      if (poseKey === 'schylanie' && rig.bel > 0.28) {
        const gf = frontEnv[0];
        s += `<path fill="none" stroke="${INK}" stroke-opacity="${f(clamp(0.32 + rig.bel * 0.38, 0.38, 0.72))}" stroke-width="1.5" ${NS} d="M${f(gf[0])} ${f(gf[1])}q-3.0 -3.2 -5.2 -4.8"/>`;
      }
      // Delikatny fałd pod pośladkiem przy wyprostowanym biodrze
      if (Math.abs(L0.tA) < 18 && !isAllFours && !hasButtTail) {
        const bx = CX - rig.bodyBackAt(rig.yC + 2, poseButtK);
        s += `<path fill="none" stroke="${INK}" stroke-opacity=".35" stroke-width="1.4" ${NS} d="M${f(bx + 0.8)} ${f(rig.yC + 3)}q5 2.2 9 .5"/>`;
      }
      // Piersi: w głębokim skłonie (Pochylenie / Na czworaka) zwisają PIONOWO W DÓŁ zgodnie z grawitacją!
      if (P0.tp >= 45 || poseKey === 'kucanie') {
        const chF = rig.bodyFrontAt(chNode.srcY) * lerp(0.88, 0.97, sstep(0.0, 0.40, (rig.yC - chNode.srcY) / (rig.yC - rig.torsoTop)));
        const backShift = isAllFours ? -rig.armR * 1.15 : 0;
        const brOrigin = [chNode.x + Math.cos(chNode.ang * rad) * chF * 0.88 + backShift, chNode.y + Math.sin(chNode.ang * rad) * chF * 0.88];
        s += buildBreastSVG(rig, 'profile', skin, { gravity: true, chestOrigin: brOrigin, axisAng: chNode.ang });
      } else {
        // Nasada piersi zaczepiona na kręgosłupie dokładnie na wysokości yA (krzywa piersi liczy y względem yA).
        // Najbliższy węzeł chNode leży do pół odcinka obok, co przesuwało pierś w dół względem klatki (uskok nad piersią).
        const fiA = clamp(((rig.yC - rig.yA) / (rig.yC - rig.torsoTop)) * Nsp, 0, Nsp);
        const iA0 = Math.floor(fiA), iA1 = Math.min(Nsp, iA0 + 1), tA = fiA - iA0;
        const spA0 = spine[iA0], spA1 = spine[iA1];
        const chestA = [lerp(spA0.x, spA1.x, tA), lerp(spA0.y, spA1.y, tA)];
        s += buildBreastSVG(rig, 'profile', skin, { chestAngDeg: lerp(spA0.ang, spA1.ang, tA), chestOrigin: chestA });
      }
    } else {
      // Wersja w ubraniu (stojąca z profilu)
      const col = eq.col || '#8a3b2e';
      s += `<path fill="${skin}" stroke="${INK}" stroke-width="2" ${NS} d="${torsoD}"/>`;
      s += drawOrganicLegSide(L0.hip, L0.kn, L0.ank, L0.fDir, rig, skin, true);
      s += `<defs><clipPath id="${id}t"><path d="${torsoD}"/></clipPath></defs>`;
      if (rig.fem && eq.armor !== 'farmer') {
        const yHem = rig.yAnk - 3;
        let cl = `<path fill="${col}" d="M0 ${f(rig.torsoTop)}H200V${f(rig.yH)}H0Z"/>`;
        cl += `<path fill="#f2ead6" d="M0 ${f(rig.torsoTop)}H200V${f(rig.yS + 6)}H0Z"/>`;
        if (eq.bodice) cl += `<path fill="${eq.bodice}" stroke="${INK}" stroke-width="1.3" ${NS} d="M0 ${f(rig.yA + 5)}H200V${f(rig.yW + 3)}H0Z"/>`;
        s += `<g clip-path="url(#${id}t)">${cl}</g>`;
        s += `<path fill="#4b3423" stroke="${INK}" stroke-width="1.6" ${NS} d="M${f(CX - rig.an * 1.2)} ${f(rig.grd - 9)}H${f(CX + rig.footLen * 0.92)}L${f(CX + rig.footLen * 0.95)} ${f(rig.grd)}H${f(CX - rig.an * 1.2)}Z"/>`;

        const skCol = eq.skirt || col;
        const bW = rig.bodyBackAt(rig.yW) + 1.5, fW = rig.bodyFrontAt(rig.yW) + 1.5;
        const bH = rig.bodyBackAt(rig.yButt) + 5.5, fH = Math.max(rig.bodyFrontAt(rig.yBel), rig.bodyFrontAt(rig.yH)) + 7.5;
        const skPts = [
          [CX - bW, rig.yW],
          [CX - bH, lerp(rig.yW, yHem, 0.42)],
          [CX - bH - 2, yHem],
          [CX, yHem + 4],
          [CX + fH + 2, yHem],
          [CX + fH, lerp(rig.yW, yHem, 0.42)],
          [CX + fW, rig.yW]
        ];
        s += `<path fill="${skCol}" stroke="${INK}" stroke-width="2" ${NS} d="${polyCurve(skPts, true, 0.42)}"/>`;
        s += buildBreastSVG(rig, 'profile', col, { chestAngDeg: 0, chestOrigin: [CX, rig.yA] });
        s += `<path fill="${eq.sash || '#2a1d14'}" stroke="${INK}" stroke-width="1.4" ${NS} d="M${f(CX - bW)} ${f(rig.yW - 2.5)}H${f(CX + fW)}V${f(rig.yW + 3.5)}H${f(CX - bW)}Z"/>`;
        if (eq.apron) {
          const apC = eq.apronCol || '#efe7d2', yApB = yHem - 11;
          s += `<path fill="${apC}" stroke="${INK}" stroke-width="1.5" ${NS} d="M${f(CX + fW * 0.2)} ${f(rig.yW + 3.5)}L${f(CX + fW + 1.8)} ${f(rig.yW + 3.5)}Q${f(CX + fH + 3.5)} ${f(lerp(rig.yW, yApB, 0.5))} ${f(CX + fH + 2)} ${f(yApB)}L${f(CX + fH * 0.25)} ${f(yApB)}Z"/>`;
        }
      } else {
        const pantsC = eq.pantsCol || '#6c5a46', yHem = lerp(rig.yC, rig.yK, 0.3);
        const legClipD = drawOrganicLegSide(L0.hip, L0.kn, L0.ank, L0.fDir, rig, skin, false).match(/d="([^"]+)"/)[1];
        s += `<defs><clipPath id="${id}m"><path d="${torsoD} ${legClipD}"/></clipPath></defs>`;
        let mcl = `<rect fill="${pantsC}" x="0" y="${f(rig.yW)}" width="200" height="${f(rig.grd - rig.yW + 4)}"/>`;
        mcl += `<rect fill="#4b3423" stroke="${INK}" stroke-width="1.5" x="0" y="${f(rig.yAnk - 14)}" width="200" height="${f(rig.grd - rig.yAnk + 18)}"/>`;
        mcl += `<rect fill="${col}" stroke="${INK}" stroke-width="1.6" x="0" y="${f(rig.torsoTop - 2)}" width="200" height="${f(yHem - rig.torsoTop + 2)}"/>`;
        if (eq.apron) mcl += `<rect fill="${eq.apronCol || '#c4b48c'}" stroke="${INK}" stroke-width="1.3" x="${f(CX + 1)}" y="${f(rig.yW + 2)}" width="80" height="${f(rig.yK - rig.yW - 8)}"/>`;
        mcl += `<rect fill="#4a3626" stroke="${INK}" stroke-width="1.4" x="0" y="${f(rig.yW - 2.5)}" width="200" height="6"/>`;
        s += `<g clip-path="url(#${id}m)">${mcl}</g>`;
        s += `<path fill="none" stroke="${INK}" stroke-width="2" ${NS} d="${torsoD}"/>`;
      }
    }

    s += `<g transform="translate(${f(headCenter[0])} ${f(headCenter[1])}) rotate(${f(headA)})">${H.face}</g>`;
    const armCol = dressed ? (eq.rolled ? skin : (eq.col || '#8a3b2e')) : skin;
    s += drawOrganicArm(A0.sh, A0.elb, A0.wr, rig, armCol, true, 'both', isAllFours ? 'forward' : null);
    if (dressed && eq.rolled) {
      const mx = lerp(A0.sh[0], A0.elb[0], 0.85), my = lerp(A0.sh[1], A0.elb[1], 0.85);
      s += `<path fill="${eq.col || '#8a3b2e'}" stroke="${INK}" stroke-width="1.9" ${NS} d="M${f(A0.sh[0] - rig.armR)} ${f(A0.sh[1])}L${f(mx - rig.foreR)} ${f(my)}L${f(mx + rig.foreR)} ${f(my)}L${f(A0.sh[0] + rig.armR)} ${f(A0.sh[1])}Z"/>`;
    }
    s += `</g>`;
    return `<svg viewBox="0 -10 200 302" xmlns="http://www.w3.org/2000/svg"><g transform="translate(100 ${rig.grd}) scale(${f(rig.sc)}) translate(-100 ${-rig.grd})">${s}</g></svg>`;
  }

  // ---------- 8. Kukła z PRZODU (prawdziwy rzut 3D->2D bez deformacji "naleśnika"!) ----------
  function renderMannequinFront(rig, poseKey) {
    const hasOffsets = hasPoseJointOffsets(rig);
    if ((!poseKey || poseKey === 'stoi') && !hasOffsets) return renderFrontStanding(rig, 'kukla');
    const P0 = resolvePose(rig, poseKey);
    const CX = 100, skin = rig.C.look.skin || '#e6b894', farSkin = shadeHex(skin, 0.86);

    // 0) Na czworaka z przodu (6. Na czworaka wg pozycje.jpg i pozycje_-_grubsza_postac.png)
    if (poseKey === 'czworaka') {
      const yBack = rig.grd - rig.armLen * 0.72 - 8;
      const yChest = yBack + 12;
      const outerW = Math.max(rig.sh * 0.94, rig.hp * 0.84);
      const armInnerLimit = Math.max(11, outerW - rig.armR * 1.50);
      const H = drawHead(rig, false, { dressed: false, pitchDeg: 18 });
      const headY = yBack - 6;
      const thighCol = shadeHex(skin, 0.95);

      let s = `<ellipse fill="#000" opacity=".17" cx="100" cy="${rig.grd + 2}" rx="${f(outerW + 18)}" ry="5.5"/>`;
      // Tylne włosy zawsze za barkami/grzbietem
      s += `<g transform="translate(100 ${f(headY)})">${H.back}</g>`;

      // Uda i kolana pośrodku między rękami: sięgają wysoko POD brzuch/klatkę (yChest + 10 -> grd - 1),
      // dzięki czemu NIE MA żadnego pustego prześwitu między tułowiem a kolanami!
      const thOutW = Math.min(armInnerLimit - 0.6, Math.max(rig.kn * 1.95, rig.thighR0 * 1.18));
      const yThTop = yChest + 10;
      for (const k of [-1, 1]) {
        const thighD = polyCurve([
          [CX + k * 0.4, yThTop],
          [CX + k * (thOutW * 0.92), yThTop + 2],
          [CX + k * thOutW, lerp(yThTop, rig.grd, 0.58)],
          [CX + k * (thOutW * 0.86), rig.grd - 3.5],
          [CX + k * (thOutW * 0.46), rig.grd - 0.8],
          [CX + k * 0.7, rig.grd - 1.6],
          [CX + k * 0.35, lerp(yThTop, rig.grd, 0.55)]
        ], true, 0.44);
        s += `<path fill="${thighCol}" stroke="${INK}" stroke-width="2" ${NS} d="${thighD}"/>`;
      }

      // Poziomy grzbiet / barki + pełne podbrzusze/brzuch zachodzące gładkim łukiem U nad uda
      const bellyHang = (rig.bel > 0.12 ? (3 + rig.bel * 15) : 2);
      const yBellyBot = yChest + 25 + bellyHang;
      const backPts = [
        [CX - outerW * 0.86, yChest + 13],
        [CX - outerW * 0.96, yChest - 2],
        [CX - outerW * 0.76, yBack + 2],
        [CX, yBack - 3],
        [CX + outerW * 0.76, yBack + 2],
        [CX + outerW * 0.96, yChest - 2],
        [CX + outerW * 0.86, yChest + 13],
        [CX + armInnerLimit * 0.82, yBellyBot - 4],
        [CX, yBellyBot],
        [CX - armInnerLimit * 0.82, yBellyBot - 4]
      ];
      const backD = polyCurve(backPts, true, 0.46);
      s += `<path fill="${skin}" stroke="${INK}" stroke-width="2" ${NS} d="${backD}"/>`;

      // Pionowe ręce wtopione w barki z wyraźnym wewnętrznym zarysem kończyn i płaskimi dłońmi na ziemi
      const armSegs = [-1, 1].map(k => {
        const sx = CX + k * (outerW - rig.armR * 0.84), sy = yChest - 1;
        const ex = sx + k * 0.8, ey = lerp(sy, rig.grd - 4, 0.52);
        const wx = sx + k * 1.4, wy = rig.grd - rig.wristR * 0.95;
        return { k, sx, sy, ex, ey, wx, wy };
      });
      for (const A of armSegs) {
        s += drawOrganicArm([A.sx, A.sy], [A.ex, A.ey], [A.wx, A.wy], rig, skin, 'front', 'both', A.k < 0 ? 'outL' : 'outR');
      }

      // Piersi zwisające pionowo w dół między rękami
      if (rig.fem && rig.bust > 0.05) {
        s += buildBreastSVG(rig, 'front', skin, { gravity: true, cx: CX, yRef: yChest + 10, yScale: 0.90, maxOuterHalfW: armInnerLimit });
      }
      // Twarz na wierzchu
      s += `<g transform="translate(100 ${f(headY)})">${H.face}</g>`;
      return `<svg viewBox="0 -10 200 302" xmlns="http://www.w3.org/2000/svg"><g transform="translate(100 ${rig.grd}) scale(${f(rig.sc)}) translate(-100 ${-rig.grd})">${s}</g></svg>`;
    }

    // 1) Głęboki skłon (3. Pochylenie wg pozycje.jpg i pozycje_-_grubsza_postac.png):
    // Proste nogi w tle (zamknięte u góry łukiem wewnątrz miednicy — ZERO bocznych pętelek!), włosy za plecami, wyraźny zarys rąk!
    if (P0.tp >= 65) {
      const { outLeg, inLeg, xK, xA } = buildStandingLegsFrontPoints(rig);
      // Perspektywiczne zwężenie bioder cofniętych w głąb pod pochylonymi barkami (biodra nie wystają na zewnątrz zwisających ramion!)
      const outLegF = outLeg.map(([x, y]) => [x * lerp(0.80, 1.0, sstep(rig.yH, rig.yK, y)), y]);
      const Lleg = outLegF.map(([x, y]) => [CX - x, y]);
      const Rleg = outLegF.slice().reverse().map(([x, y]) => [CX + x, y]);
      const Lin = inLeg.map(([x, y]) => [CX - x, y]);
      const Rin = inLeg.slice().reverse().map(([x, y]) => [CX + x, y]);
      const footL = [[CX - xA - rig.an * 1.35, rig.grd - 2], [CX - xA, rig.grd], [CX - xA + rig.an * 1.1, rig.grd - 1.8]];
      const footR = [[CX + xA - rig.an * 1.1, rig.grd - 1.8], [CX + xA, rig.grd], [CX + xA + rig.an * 1.35, rig.grd - 2]];
      const hipW = rig.bodyWidthAt(rig.yH);
      const hipWF = hipW * 0.80;
      const topCap = [[CX + hipWF * 0.55, rig.yH - 6], [CX, rig.yH - 8], [CX - hipWF * 0.55, rig.yH - 6]];
      const legsD = polyCurve([...Lleg, ...footL, ...Lin, [CX, rig.yC], ...Rin, ...footR, ...Rleg, ...topCap], true, 0.45);

      const topBackY = rig.yH - 28;
      const outerW = Math.max(hipWF * 1.04, rig.sh * 0.96);
      const bellyHang = rig.bel > 0.18 ? (3 + rig.bel * 11) : 0;
      const backArchPts = [
        [CX - hipWF * 0.95, rig.yH],
        [CX - outerW * 0.94, topBackY + 15],
        [CX - outerW * 0.86, topBackY + 6],
        [CX - outerW * 0.44, topBackY + 1],
        [CX, topBackY - 1],
        [CX + outerW * 0.44, topBackY + 1],
        [CX + outerW * 0.86, topBackY + 6],
        [CX + outerW * 0.94, topBackY + 15],
        [CX + hipWF * 0.95, rig.yH],
        [CX + hipWF * 0.56, rig.yC + 4 + bellyHang * 0.4],
        [CX, rig.yC + 6 + bellyHang],
        [CX - hipWF * 0.56, rig.yC + 4 + bellyHang * 0.4]
      ];
      const backD = polyCurve(backArchPts, true, 0.46);

      const armSegs = [-1, 1].map(k => {
        const shAbs = outerW * 0.94 - rig.armR * 0.92;
        const knOuter = xK + rig.kn * 0.80;
        const sx = CX + k * shAbs, sy = topBackY + 13;
        const ex = CX + k * Math.max(lerp(shAbs, knOuter, 0.45), hipWF - rig.foreR * 0.35), ey = sy + rig.armLen * 0.48;
        const wx = CX + k * knOuter, wy = ey + rig.armLen * 0.42;
        return { sx, sy, ex, ey, wx, wy };
      });

      const H = drawHead(rig, false, { dressed: false, pitchDeg: 22 });
      const headY = topBackY - 2;

      let s = `<ellipse fill="#000" opacity=".17" cx="100" cy="${rig.grd + 2}" rx="${f(Math.max(32, xA + rig.an + 14))}" ry="5.5"/>`;
      s += `<path fill="${skin}" stroke="${INK}" stroke-width="2" ${NS} d="${legsD}"/>`;
      // Delikatne rzepki kolan
      s += [-1, 1].map(k => `<path fill="none" stroke="${INK}" stroke-opacity=".24" stroke-width="1.2" ${NS} d="M${f(CX + k * (xK - rig.kn * 0.36))} ${f(rig.yK + 2)}q${f(k * rig.kn * 0.36)} 1.5 ${f(k * rig.kn * 0.72)} 0"/>`).join('');
      // Tylne włosy POD obrysem barków/grzbietu
      s += `<g transform="translate(100 ${f(headY)})">${H.back}</g>`;
      s += `<path fill="${skin}" stroke="${INK}" stroke-width="2" ${NS} d="${backD}"/>`;

      // Zwisające pionowo w dół piersi poniżej brody
      const armInnerLimit = Math.max(10, outerW * 0.94 - rig.armR * 1.58);
      if (rig.fem && rig.bust > 0.05) {
        s += buildBreastSVG(rig, 'front', skin, { gravity: true, cx: CX, yRef: topBackY + 26, yScale: 0.94, maxOuterHalfW: armInnerLimit });
      }
      // Ręce wtopione w barki z pełnym wewnętrznym i zewnętrznym zarysem aż do dłoni na kolanach (jak na pozycje.jpg #3)
      for (const A of armSegs) s += drawOrganicArm([A.sx, A.sy], [A.ex, A.ey], [A.wx, A.wy], rig, skin, 'front');
      s += `<g transform="translate(100 ${f(headY)})">${H.face}</g>`;
      return `<svg viewBox="0 -10 200 302" xmlns="http://www.w3.org/2000/svg"><g transform="translate(100 ${rig.grd}) scale(${f(rig.sc)}) translate(-100 ${-rig.grd})">${s}</g></svg>`;
    }

    // 2) Klęczenie z przodu (4. Klęczenie Front) — ciągły obrys ciała i czytelny zarys dłoni/przedramion na udach
    if (poseKey === 'kleczy') {
      const dy = rig.grd - (rig.yK + rig.kn * 0.55);
      const { outLeg, xK } = buildStandingLegsFrontPoints(rig);
      const upperOut = [[rig.nw * 0.94, rig.headCY + rig.headH * 0.62]];
      for (let y = rig.torsoTop - 2; y < rig.yH; y += 4.5) upperOut.push([rig.bodyWidthAt(y), y]);
      const thighOut = outLeg.filter(([, y]) => y <= rig.yK + 1);
      const Lside = [...upperOut, ...thighOut].map(([x, y]) => [CX - x, y]);
      const Rside = [...upperOut, ...thighOut].slice().reverse().map(([x, y]) => [CX + x, y]);
      const knL = [[CX - xK - rig.kn * 0.65, rig.yK + rig.kn * 0.42], [CX - xK, rig.yK + rig.kn * 0.56], [CX - Math.max(rig.gap + 0.6, xK - rig.kn * 0.82), rig.yK + rig.kn * 0.35]];
      const knR = [[CX + Math.max(rig.gap + 0.6, xK - rig.kn * 0.82), rig.yK + rig.kn * 0.35], [CX + xK, rig.yK + rig.kn * 0.56], [CX + xK + rig.kn * 0.65, rig.yK + rig.kn * 0.42]];
      const inL = [[CX - Math.max(rig.gap + 0.5, (xK - rig.kn * 0.8) * 0.5), lerp(rig.yK, rig.yC, 0.5)], [CX - rig.gap - 0.3, rig.yC + 3]];
      const inR = [[CX + rig.gap + 0.3, rig.yC + 3], [CX + Math.max(rig.gap + 0.5, (xK - rig.kn * 0.8) * 0.5), lerp(rig.yK, rig.yC, 0.5)]];
      const bodyD = polyCurve([...Lside, ...knL, ...inL, [CX, rig.yC + 1], ...inR, ...knR, ...Rside], true, 0.45);

      const H = drawHead(rig, false, { dressed: false });
      const sl = (op, w = 1.25) => `fill="none" stroke="${INK}" stroke-opacity="${op}" stroke-width="${w}" ${NS}`;
      const armSegs = [-1, 1].map(k => {
        const sx = CX + k * rig.shX, sy = rig.shY;
        const ex = CX + k * (Math.max(rig.ch, rig.hp * 0.94) + rig.armR * 0.48), ey = sy + rig.armLen * 0.44;
        const wx = CX + k * (xK + rig.kn * 0.25), wy = rig.yC + 8;
        return { sx, sy, ex, ey, wx, wy };
      });
      let s = `<ellipse fill="#000" opacity=".17" cx="100" cy="${rig.grd + 2}" rx="${f(Math.max(32, xK + rig.kn + 14))}" ry="5.5"/>`;
      s += `<g transform="translate(0 ${f(dy)})">`;
      s += `<g transform="translate(100 ${f(rig.headCY)})">${H.back}</g>`;
      s += `<path fill="${skin}" stroke="${INK}" stroke-width="2" ${NS} d="${bodyD}"/>`;
      s += `<path ${sl(0.42)} d="M${CX - 1} ${f(lerp(rig.yW, rig.yBel, 0.68))}q1 1.4 2 0"/>`;
      if (rig.bel > 0.16) {
        const bw = Math.min(rig.hp * 0.85, lerp(rig.wa, rig.hp, 0.58) * 0.72 + rig.bel * 11);
        const by = lerp(rig.yBel, rig.yC, clamp(0.44 + rig.belSag * 0.25, 0.4, 0.85));
        const bd = 3.5 + rig.bel * 11 + rig.belSag * 4;
        s += `<path ${sl(Math.min(0.6, 0.2 + rig.bel * 0.4), 1.35)} d="M${f(CX - bw)} ${f(by - 2)}Q${CX} ${f(by + bd)} ${f(CX + bw)} ${f(by - 2)}"/>`;
      }
      s += `<path ${sl(0.28)} d="M${f(CX - rig.hp * 0.42)} ${f(rig.yH + 1)}Q${f(CX - rig.gap - 3)} ${f(rig.yC - 1.5)} ${f(CX - rig.gap - 0.5)} ${f(rig.yC + 2.5)}M${f(CX + rig.hp * 0.42)} ${f(rig.yH + 1)}Q${f(CX + rig.gap + 3)} ${f(rig.yC - 1.5)} ${f(CX + rig.gap + 0.5)} ${f(rig.yC + 2.5)}"/>`;
      if (rig.fem && rig.bust > 0.05) s += buildBreastSVG(rig, 'front', skin);
      for (const A of armSegs) s += drawOrganicArm([A.sx, A.sy], [A.ex, A.ey], [A.wx, A.wy], rig, skin, 'front');
      s += `<g transform="translate(100 ${f(rig.headCY)})">${H.face}</g>`;
      s += `</g>`;
      return `<svg viewBox="0 -10 200 302" xmlns="http://www.w3.org/2000/svg"><g transform="translate(100 ${rig.grd}) scale(${f(rig.sc)}) translate(-100 ${-rig.grd})">${s}</g></svg>`;
    }

    // 3) Kucanie z przodu (2. Kucanie Front wg pozycje.jpg i pozycje_-_grubsza_postac.png):
    // Szeroki, obły łuk U podbrzusza/miednicy na dole (zero szpica i zero fali!), uda skośnie w górę ku kolanom i czytelny zarys kończyn!
    if (poseKey === 'kucanie') {
      const cosT = 0.86;
      const mapY = y => rig.yC - (rig.yC - y) * cosT;
      const headY = mapY(rig.headCY);
      const footY = rig.yC + 30;
      const dy = rig.grd - footY;

      const tOut = [[rig.nw * 0.94, headY + rig.headH * 0.60]];
      for (let y = rig.torsoTop - 2; y <= rig.yH; y += 5) tOut.push([rig.bodyWidthAt(y), mapY(y)]);
      const Ltor = tOut.map(([x, y]) => [CX - x, y]);
      const Rtor = tOut.slice().reverse().map(([x, y]) => [CX + x, y]);

      // Szeroki, okrągły łuk U na dole miednicy/podbrzusza (bez ostrego czubka!)
      const groinW = Math.max(9.5, rig.hp * 0.44);
      const yPelvisBot = rig.yC + 10.5 + rig.bel * 2.0;
      const torsoD = polyCurve([
        ...Ltor,
        [CX - rig.hp * 0.66, rig.yC + 2],
        [CX - groinW, yPelvisBot - 3.2],
        [CX - groinW * 0.52, yPelvisBot - 0.5],
        [CX, yPelvisBot],
        [CX + groinW * 0.52, yPelvisBot - 0.5],
        [CX + groinW, yPelvisBot - 3.2],
        [CX + rig.hp * 0.66, rig.yC + 2],
        ...Rtor
      ], true, 0.45);

      const H = drawHead(rig, false, { dressed: false });
      const xFoot = Math.max(13, rig.hp * 0.52);
      const xKnee = Math.max(rig.hp + rig.thighR0 * 0.70, rig.sh + rig.thighR0 * 0.56);
      const yKnee = rig.yC - 13;

      let s = `<ellipse fill="#000" opacity=".18" cx="100" cy="${rig.grd + 2}" rx="${f(xKnee + 14)}" ry="5.5"/>`;
      s += `<g transform="translate(0 ${f(dy)})">`;
      s += `<g transform="translate(100 ${f(headY)})">${H.back}</g>`;

      const legParts = [-1, 1].map(k => {
        const kx = CX + k * xKnee, ky = yKnee;
        const ax = CX + k * xFoot, ay = footY - 5.5;
        // Goleń + stopa połączone w jeden ciągły obrys (zero doklejonej owalnej stopy na kostce!)
        const shinFootD = polyCurve([
          [kx - k * rig.kn * 0.55, ky + rig.kn * 0.42],
          [kx + k * rig.kn * 0.58, ky + rig.kn * 0.34],
          [lerp(kx + k * rig.kn * 0.42, ax + k * rig.an * 0.85, 0.45), lerp(ky + rig.kn * 0.48, ay, 0.48)],
          [ax + k * rig.an * 0.88, ay],
          [ax + k * (rig.an * 1.62 + 1.5), footY - 2.2],
          [ax + k * 2.0, footY - 0.2],
          [ax - k * rig.an * 0.95, footY - 1.8],
          [ax - k * rig.an * 0.82, ay],
          [lerp(kx - k * rig.kn * 0.55, ax - k * rig.an * 0.85, 0.48), lerp(ky + rig.kn * 0.58, ay, 0.52)]
        ], true, 0.44);

        // Rozłożone udo unoszące się skośnie ku kolanu (jak na pozycje.jpg #2)
        const hipInX = Math.min(rig.hp * 0.78, groinW + 3.5);
        const yGroinSide = yPelvisBot - 3.6;
        const thighPts = [
          [CX + k * hipInX, rig.yC - 6.0],
          [lerp(CX + k * hipInX, kx, 0.54), lerp(rig.yC - 7.5, ky - rig.kn * 0.94, 0.58)],
          [kx - k * rig.kn * 0.08, ky - rig.kn * 0.94],
          [kx + k * rig.kn * 0.85, ky + 0.8],
          [kx + k * rig.kn * 0.38, ky + rig.kn * 1.02],
          [lerp(kx, CX + k * groinW, 0.52), lerp(ky + rig.kn * 1.02, yGroinSide, 0.54)],
          [CX + k * groinW, yGroinSide]
        ];
        const thighStrokeD = polyCurve(thighPts, false, 0.45);
        const thighFillD = thighStrokeD + `L${f(CX + k * (groinW * 0.55))} ${f(rig.yC - 1)}Z`;
        return { k, shinFootD, thighStrokeD, thighFillD };
      });

      // 1) Golenie i stopy (pod udami, z czystym obrysem zewnętrznym)
      for (const L of legParts) {
        s += `<path fill="${skin}" stroke="${INK}" stroke-width="2" ${NS} d="${L.shinFootD}"/>`;
      }
      // 2) Tułów z szerokim gładkim łukiem U podbrzusza + rozłożone uda z czytelnym zarysem kończyn
      s += `<path fill="${skin}" stroke="${INK}" stroke-width="2" ${NS} d="${torsoD}"/>`;
      for (const L of legParts) {
        s += `<path fill="${skin}" d="${L.thighFillD}"/>`;
        s += `<path fill="none" stroke="${INK}" stroke-width="2" ${NS} d="${L.thighStrokeD}"/>`;
      }
      // Pępek i miękki łuk brzucha u pełniejszych postaci
      s += `<path fill="none" stroke="${INK}" stroke-opacity=".45" stroke-width="1.25" ${NS} d="M${CX - 1} ${f(mapY(lerp(rig.yW, rig.yBel, 0.65)))}q1 1.4 2 0"/>`;
      if (rig.bel > 0.16) {
        const bw = Math.min(rig.hp * 0.68, rig.wa * 0.58 + rig.bel * 8.5);
        const by = rig.yC - 1.5;
        s += `<path fill="none" stroke="${INK}" stroke-opacity=".55" stroke-width="1.45" ${NS} d="M${f(CX - bw)} ${f(by - 2)}Q${CX} ${f(by + 4.5 + rig.bel * 7.5)} ${f(CX + bw)} ${f(by - 2)}"/>`;
      }
      if (rig.fem && rig.bust > 0.05) s += buildBreastSVG(rig, 'front', skin, { cx: CX, yRef: mapY(rig.yA), yScale: cosT });

      // 3) Ręce szeroko na boki z pełnym zarysem przedramion i dłoni opartych na zewnętrznych kolanach (openShoulder='front')
      const armSegs = [-1, 1].map(k => {
        const sx = CX + k * rig.shX, sy = mapY(rig.shY);
        const ex = CX + k * (xKnee + rig.armR * 0.15), ey = lerp(sy, yKnee, 0.56);
        const wx = CX + k * (xKnee + rig.kn * 0.55), wy = yKnee + rig.kn * 0.45;
        return { sx, sy, ex, ey, wx, wy };
      });
      for (const A of armSegs) s += drawOrganicArm([A.sx, A.sy], [A.ex, A.ey], [A.wx, A.wy], rig, skin, 'front');

      s += `<g transform="translate(100 ${f(headY)})">${H.face}</g>`;
      s += `</g>`;
      return `<svg viewBox="0 -10 200 302" xmlns="http://www.w3.org/2000/svg"><g transform="translate(100 ${rig.grd}) scale(${f(rig.sc)}) translate(-100 ${-rig.grd})">${s}</g></svg>`;
    }

    // 4) Siedzenie z przodu (5. Siedzenie Front wg pozycje.jpg i pozycje_-_grubsza_postac.png):
    // JEDEN ciągły obrys tułowia -> obłych siedzących bioder -> kolan -> łydek -> kostek -> stóp (ZERO naklejonych owali!)
    if (poseKey === 'lawa') {
      const yAnkS = rig.grd - 10.5;
      const shinLen = (rig.yAnk - rig.yK) * 0.96;
      const yKneeS = yAnkS - shinLen;
      const ySeat = yKneeS + rig.kn * 0.72;
      const dyS = ySeat - (rig.yC + 6);
      const headY = rig.headCY + dyS;

      const xKS = Math.max(rig.gap + rig.kn + 1.0, (rig.gap + rig.thighR0) * 0.64);
      const xAS = Math.max(rig.gap + rig.an + 1.1, xKS * 0.88);
      const hipW = rig.bodyWidthAt(rig.yH);
      const seatHipW = Math.max(hipW * 0.96, xKS + rig.kn + 2.4);

      // Górna część tułowia aż do talii
      const sidePts = [[rig.nw * 0.94, headY + rig.headH * 0.62]];
      for (let y = rig.torsoTop - 2; y <= rig.yW + 2; y += 4.5) {
        sidePts.push([rig.bodyWidthAt(y), y + dyS]);
      }
      // Naturalny, obły łuk siedzących bioder (szczyt szerokości wyżej na biodrze, miękkie zwężenie ku kolanu — zero trapezowych rogów!)
      const yWaistS = rig.yW + dyS;
      sidePts.push(
        [lerp(rig.bodyWidthAt(rig.yW), seatHipW, 0.65), lerp(yWaistS, ySeat, 0.36)],
        [seatHipW, lerp(yWaistS, ySeat, 0.64)],
        [lerp(seatHipW, xKS + rig.kn, 0.45), ySeat - 2.5],
        [xKS + rig.kn * 1.02, ySeat + 1.5]
      );
      // Gładka łydka od kolana do wąskiej kostki
      for (let i = 1; i <= 7; i++) {
        const u = i / 7;
        const y = lerp(ySeat + 1.5, yAnkS, u);
        const calfOut = dome(u, 0.30, 0.34, 0.62, 0.78) * (rig.cf - lerp(rig.kn, rig.an, u) * 0.72);
        sidePts.push([lerp(xKS + rig.kn, xAS + rig.an, u) + calfOut, y]);
      }

      // Wewnętrzny obrys łydek od kostki do styku kolan/ud
      const inPts = [];
      for (let i = 0; i <= 6; i++) {
        const u = 1 - i / 6;
        const y = lerp(yKneeS + 2, yAnkS, u);
        const calfIn = dome(u, 0.34, 0.36, 0.60, 0.82) * (rig.cf - lerp(rig.kn, rig.an, u)) * 0.52;
        inPts.push([Math.max(rig.gap + 0.6, lerp(xKS - rig.kn * 0.84, xAS - rig.an, u) - calfIn), y]);
      }

      const Lside = sidePts.map(([x, y]) => [CX - x, y]);
      const Rside = sidePts.slice().reverse().map(([x, y]) => [CX + x, y]);
      const Lin = inPts.map(([x, y]) => [CX - x, y]);
      const Rin = inPts.slice().reverse().map(([x, y]) => [CX + x, y]);
      const footL = [[CX - xAS - rig.an * 1.38, rig.grd - 2.2], [CX - xAS - rig.an * 0.2, rig.grd], [CX - xAS + rig.an * 1.12, rig.grd - 1.8]];
      const footR = [[CX + xAS - rig.an * 1.12, rig.grd - 1.8], [CX + xAS + rig.an * 0.2, rig.grd], [CX + xAS + rig.an * 1.38, rig.grd - 2.2]];
      const bodyD = polyCurve([...Lside, ...footL, ...Lin, [CX, yKneeS + 0.5], ...Rin, ...footR, ...Rside], true, 0.45);

      const H = drawHead(rig, false, { dressed: false });
      const benchW = Math.max(76, (seatHipW + 12) * 2);
      const bx0 = CX - benchW * 0.5;
      let s = `<ellipse fill="#000" opacity=".17" cx="100" cy="${rig.grd + 2}" rx="${f(Math.max(36, seatHipW + 8))}" ry="5.5"/>`;
      s += `<rect fill="#8a6a44" stroke="${INK}" stroke-width="1.8" x="${f(bx0)}" y="${f(ySeat + 0.5)}" width="${f(benchW)}" height="6"/>`;
      s += `<rect fill="#8a6a44" stroke="${INK}" stroke-width="1.8" x="${f(bx0 + 6)}" y="${f(ySeat + 6.5)}" width="6" height="${f(rig.grd - ySeat - 6.5)}"/>`;
      s += `<rect fill="#8a6a44" stroke="${INK}" stroke-width="1.8" x="${f(bx0 + benchW - 12)}" y="${f(ySeat + 6.5)}" width="6" height="${f(rig.grd - ySeat - 6.5)}"/>`;

      s += `<g transform="translate(100 ${f(headY)})">${H.back}</g>`;
      s += `<path fill="${skin}" stroke="${INK}" stroke-width="2" ${NS} d="${bodyD}"/>`;

      // Anatomiczne linie wnętrza siedzącej sylwetki (kolana przed biodrami, łuk podbrzusza i styk ud kończący się NA łuku brzucha!)
      const yKnTop = yKneeS - rig.kn * 1.02;
      const belY = yKnTop - 2 + rig.bel * 4.5;
      const belW = Math.max(7.5, rig.wa * 0.42 + rig.bel * 10.5);
      for (const k of [-1, 1]) {
        s += `<path fill="none" stroke="${INK}" stroke-opacity=".75" stroke-width="1.65" ${NS} d="M${f(CX + k * (xKS + rig.kn * 1.0))} ${f(ySeat + 1.5)}Q${f(CX + k * (xKS + rig.kn * 1.02))} ${f(yKnTop + 2)} ${f(CX + k * (xKS + rig.kn * 0.18))} ${f(yKnTop)}"/>`;
        if (yKneeS + 1 > belY + 1.5) {
          s += `<path fill="none" stroke="${INK}" stroke-opacity=".62" stroke-width="1.45" ${NS} d="M${f(CX + k * Math.max(rig.gap + 0.6, xKS - rig.kn * 0.84))} ${f(yKneeS + 2)}L${f(CX + k * 0.9)} ${f(belY + 1.5)}"/>`;
        }
      }
      s += `<path fill="none" stroke="${INK}" stroke-opacity="${f(0.42 + rig.bel * 0.28)}" stroke-width="1.45" ${NS} d="M${f(CX - belW)} ${f(yKnTop - 5)}Q${CX} ${f(belY + 3.5)} ${f(CX + belW)} ${f(yKnTop - 5)}"/>`;
      s += `<path fill="none" stroke="${INK}" stroke-opacity=".42" stroke-width="1.2" ${NS} d="M${CX - 1} ${f(lerp(rig.yW, rig.yBel, 0.66) + dyS)}q1 1.4 2 0"/>`;

      if (rig.fem && rig.bust > 0.05) {
        s += buildBreastSVG(rig, 'front', skin, { cx: CX, yRef: rig.yA + dyS, yScale: 1 });
      }

      // Ręce płynnie wtopione w barki (openShoulder='front') z dłońmi ułożonymi naturalnie na udach (jak na pozycje.jpg #5)
      for (const k of [-1, 1]) {
        const sx = CX + k * rig.shX, sy = rig.shY + dyS;
        const ex = CX + k * (Math.max(rig.ch * 0.96, seatHipW * 0.90) + rig.armR * 0.35), ey = lerp(sy, yKnTop, 0.56);
        const wx = CX + k * (xKS + rig.kn * 0.26), wy = yKnTop - 3;
        s += drawOrganicArm([sx, sy], [ex, ey], [wx, wy], rig, skin, 'front');
      }

      s += `<g transform="translate(100 ${f(headY)})">${H.face}</g>`;
      return `<svg viewBox="0 -10 200 302" xmlns="http://www.w3.org/2000/svg"><g transform="translate(100 ${rig.grd}) scale(${f(rig.sc)}) translate(-100 ${-rig.grd})">${s}</g></svg>`;
    }

    // 5) Pozostałe pozy dynamiczne z przodu (np. 7. Bieganie): płynne łączenia kostek, bioder i barków bez naklejek!
    const cosT = Math.cos(P0.tp * rad);
    const mapY = y => rig.yC - (rig.yC - y) * lerp(1, cosT, 0.85);
    const headY = mapY(rig.headCY);

    const tOut = [[rig.nw * 0.94, headY + rig.headH * 0.60]];
    for (let y = rig.torsoTop - 2; y <= rig.yH; y += 5) {
      tOut.push([rig.bodyWidthAt(y), mapY(y)]);
    }
    const Ltor = tOut.map(([x, y]) => [CX - x, y]);
    const Rtor = tOut.slice().reverse().map(([x, y]) => [CX + x, y]);
    const groinW = Math.max(4.5, rig.wa * 0.28);
    const hipSideW = rig.bodyWidthAt(rig.yH);
    const pelvisSideW = P0.airLift ? rig.bodyWidthAt(rig.yC - 1) * 0.92 : hipSideW * 0.88;
    const pelvisPts = [
      ...Ltor,
      [CX - pelvisSideW, rig.yC - 1],
      [CX - groinW, rig.yC + 4],
      [CX, rig.yC + 4.5],
      [CX + groinW, rig.yC + 4],
      [CX + pelvisSideW, rig.yC - 1],
      ...Rtor
    ];
    const torsoD = polyCurve(pelvisPts, true, 0.45);

    const buildFrontLeg = k => {
      const idx = k < 0 ? 0 : 1;
      const hipA = P0.hip[idx], knA = P0.kn[idx], openB = P0.hipB[idx];
      const legCenter = Math.max(rig.gap + rig.thighR0 * 0.90, hipSideW - rig.thighR0 * 0.94);
      const hx = CX + k * legCenter, hy = lerp(rig.yH, rig.yC, 0.50);
      const L1 = rig.yK - hy, L2 = rig.yAnk - rig.yK;
      const kx = hx + k * Math.sin(openB * rad) * L1 * 0.65;
      const ky = hy + Math.cos(hipA * rad) * L1;
      const calfAng = hipA - knA;
      const ax = kx;
      const ay = ky + Math.cos(calfAng * rad) * L2;
      const calfBehind = Math.sin(calfAng * rad) < -0.25;

      // Udo otwarte u góry w biodrze (brak poziomej czarnej krechy odcinającej udo od miednicy!)
      const u1x = kx - hx, u1y = ky - hy, d1 = Math.hypot(u1x, u1y) || 1;
      const nx = -u1y / d1, ny = u1x / d1;
      const maxHipX = hipSideW * 0.90;
      const clampHipX = x => clamp(x, CX - maxHipX, CX + maxHipX);
      const ptsT = [], ptsB = [];
      for (let i = 0; i <= 6; i++) {
        const s = i / 6, px = lerp(hx, kx, s), py = lerp(hy, ky, s);
        const r = lerp(rig.thighR0 * 0.94, rig.kn, s) + rig.thighR0 * 0.06 * Math.sin(s * Math.PI);
        const rx = px + nx * r;
        ptsT.push([i === 0 ? clampHipX(rx) : rx, py + ny * r]);
      }
      for (let i = 6; i >= 0; i--) {
        const s = i / 6, px = lerp(hx, kx, s), py = lerp(hy, ky, s);
        const r = lerp(rig.thighR0 * 0.90, rig.kn, s);
        const rx = px - nx * r;
        ptsB.push([i === 0 ? clampHipX(rx) : rx, py - ny * r]);
      }
      const knCap = [kx + (u1x / d1) * rig.kn * 0.92, ky + (u1y / d1) * rig.kn * 0.92];
      const thStrokePts = P0.airLift
        ? (k > 0 ? [...ptsT.slice(1), knCap, ...ptsB] : [...ptsT, knCap, ...ptsB.slice(0, -1)])
        : [...ptsT.slice(1), knCap, ...ptsB.slice(0, -1)];
      const thStrokeD = polyCurve(thStrokePts, false, 0.45);
      const thFillD = polyCurve([...ptsT, knCap, ...ptsB], true, 0.45);
      const thighSvg = `<path fill="${skin}" d="${thFillD}"/><path fill="none" stroke="${INK}" stroke-width="2" ${NS} d="${thStrokeD}"/>`;

      // Łydka i stopa połączone w jeden ciągły obrys bez czarnej obrączki na kostce
      const d2 = Math.hypot(ax - kx, ay - ky);
      let calfSvg = '', lowY = ky + rig.kn;
      if (calfBehind && d2 < 12) {
        // Kolano mocno zgięte do tyłu (jak w skoku): pod kolanem widać fragment podwiniętej łydki i czubek stopy
        const colC = farSkin;
        const fx = kx - k * rig.kn * 0.30;
        const fTop = ky + rig.kn * 0.25;
        const fBot = ky + rig.kn * 0.92 + 6.8;
        const footW = Math.max(3.5, rig.an * 0.92);
        const tuckedPts = [
          [fx - footW * 0.95, fTop],
          [fx + footW * 0.95, fTop],
          [fx + footW * 0.80 - k * 0.5, lerp(fTop, fBot, 0.58)],
          [fx - k * 1.1, fBot],
          [fx - footW * 0.80 - k * 0.5, lerp(fTop, fBot, 0.58)]
        ];
        calfSvg += `<path fill="${colC}" stroke="${INK}" stroke-width="2" ${NS} d="${polyCurve(tuckedPts, true, 0.45)}"/>`;
        lowY = Math.max(lowY, fBot);
      } else if (!calfBehind || d2 > 10) {
        const colC = calfBehind ? farSkin : skin;
        if (d2 >= 8) {
          const u2x = (ax - kx) / d2, u2y = (ay - ky) / d2, n2x = -u2y, n2y = u2x;
          const cL = [], cR = [];
          for (let i = 0; i <= 6; i++) {
            const s = i / 6, px = lerp(kx, ax, s), py = lerp(ky, ay, s);
            const r = lerp(rig.kn * 0.94, rig.an, s) + Math.max(0, rig.cf - rig.kn * 0.8) * dome(s, 0.35, 0.35, 0.58, 0.82);
            cL.push([px + n2x * r, py + n2y * r]);
            cR.unshift([px - n2x * r, py - n2y * r]);
          }
          const footPts = !calfBehind
            ? [[ax + n2x * rig.an * 1.35, ay + 4.8], [ax + k * 0.8, ay + 6.4], [ax - n2x * rig.an * 1.35, ay + 4.8]]
            : [];
          if (!calfBehind) lowY = Math.max(lowY, ay + 6.4);
          calfSvg += `<path fill="${colC}" stroke="${INK}" stroke-width="2" ${NS} d="${polyCurve([...cL, ...footPts, ...cR], true, 0.45)}"/>`;
        }
      }
      return { calfBehind, thighSvg, calfSvg, lowY, thighInFront: hipA > 35 || !!P0.airLift };
    };

    const LL = buildFrontLeg(-1), LR = buildFrontLeg(1);
    const maxY = Math.max(LL.lowY, LR.lowY, rig.yC + 8);
    const dy = (rig.grd - maxY) - (P0.airLift || 0);

    const calcFrontArmPts = k => {
      const idx = k < 0 ? 0 : 1;
      const sx = CX + k * rig.shX, sy = mapY(rig.shY);
      const uA = P0.armW[idx], eA = uA + P0.el[idx], bA = P0.armB[idx];
      if (Math.abs(uA) > 110 || Math.abs(bA) > 18) {
        const L1 = rig.armLen * 0.47, L2 = rig.armLen * 0.42;
        const b1 = bA, b2 = bA * 0.72;
        const ex = sx + k * Math.sin(b1 * rad) * L1;
        const ey = sy + Math.cos(uA * rad) * Math.cos(b1 * rad * 0.5) * L1;
        const wx = ex + k * Math.sin(b2 * rad) * L2;
        const wy = ey + Math.cos(eA * rad) * Math.cos(b2 * rad * 0.5) * L2;
        return { k, bA, sh: [sx, sy], elb: [ex, ey], wr: [wx, wy] };
      }
      const L1 = rig.armLen * 0.47 * Math.max(0.38, Math.cos(uA * rad * 0.72));
      const L2 = rig.armLen * 0.42 * Math.max(0.38, Math.cos(eA * rad * 0.72));
      const hipClear = bA > 6 ? Math.max(0, rig.handRestX - rig.shX) * 0.38 : 0;
      const ex = sx + k * (Math.sin(bA * rad) * 20 + 2.5 + hipClear * 0.55), ey = sy + L1;
      const wx = ex + k * (Math.sin(bA * rad) * 14 + 1.5 + hipClear * 0.45), wy = ey + L2;
      return { k, bA, sh: [sx, sy], elb: [ex, ey], wr: [wx, wy] };
    };
    const buildFrontArm = k => {
      const A = calcFrontArmPts(k);
      return drawOrganicArm(A.sh, A.elb, A.wr, rig, skin, 'front');
    };

    const nearStanding = !P0.airLift && Math.max(
      Math.abs(P0.hip[0]), Math.abs(P0.hip[1]),
      Math.abs(P0.kn[0]), Math.abs(P0.kn[1])
    ) < 15;
    if (nearStanding && Math.abs(P0.tp) < 20) {
      const upperSt = [[rig.nw * 0.94, mapY(rig.headCY + rig.headH * 0.62)]];
      for (let y = rig.torsoTop - 2; y < rig.yH; y += 4.5) upperSt.push([rig.bodyWidthAt(y), mapY(y)]);
      const { outLeg, inLeg, xK, xA } = buildStandingLegsFrontPoints(rig);
      const Lside = [...upperSt, ...outLeg].map(([x, y]) => [CX - x, y]);
      const Rside = [...upperSt, ...outLeg].slice().reverse().map(([x, y]) => [CX + x, y]);
      const Lin = inLeg.map(([x, y]) => [CX - x, y]);
      const Rin = inLeg.slice().reverse().map(([x, y]) => [CX + x, y]);
      const footL = [[CX - xA - rig.an * 1.38, rig.grd - 2.2], [CX - xA - rig.an * 0.2, rig.grd], [CX - xA + rig.an * 1.12, rig.grd - 1.8]];
      const footR = [[CX + xA - rig.an * 1.12, rig.grd - 1.8], [CX + xA + rig.an * 0.2, rig.grd], [CX + xA + rig.an * 1.38, rig.grd - 2.2]];
      const bodyStD = polyCurve([...Lside, ...footL, ...Lin, [CX, rig.yC], ...Rin, ...footR, ...Rside], true, 0.45);

      const AL = calcFrontArmPts(-1), AR = calcFrontArmPts(1);
      const H = drawHead(rig, false, { dressed: false });
      const sl = (op, w = 1.2) => `fill="none" stroke="${INK}" stroke-opacity="${op}" stroke-width="${w}" ${NS}`;
      let s = `<ellipse fill="#000" opacity=".17" cx="100" cy="${rig.grd + 2}" rx="${f(Math.max(32, xA + rig.an + 14))}" ry="5.5"/>`;
      s += `<g transform="translate(100 ${f(headY)})">${H.back}</g>`;

      for (const A of [AL, AR]) {
        if (A.bA >= -2) s += drawOrganicArm(A.sh, A.elb, A.wr, rig, skin, false, 'outline');
      }
      s += `<path fill="none" stroke="${INK}" stroke-width="4" ${NS} d="${bodyStD}"/>`;
      for (const A of [AL, AR]) {
        if (A.bA >= -2) s += drawOrganicArm(A.sh, A.elb, A.wr, rig, skin, false, 'fill');
      }
      s += `<path fill="${skin}" d="${bodyStD}"/>`;

      const pitY = mapY(rig.yA + 4);
      for (const A of [AL, AR]) {
        if (A.bA >= 25) {
          s += `<path ${sl(0.45, 1.4)} d="M${f(CX + A.k * rig.ch * 0.88)} ${f(pitY + 4)}q${f(A.k * 1.5)} -5 ${f(A.k * 2.5)} -9"/>`;
        } else if (A.bA >= -2) {
          s += `<path ${sl(0.45, 1.4)} d="M${f(CX + A.k * rig.ch * 0.88)} ${f(pitY)}q${f(A.k * 1)} 7 ${f(A.k * 0.8)} 14"/>`;
        }
      }
      s += `<path ${sl(0.24)} d="M${f(CX - rig.nw * 1.15)} ${f(mapY(rig.torsoTop + 4))}Q${f(CX - rig.sh * 0.42)} ${f(mapY(rig.torsoTop + 6.5))} ${f(CX - rig.sh * 0.62)} ${f(mapY(rig.yS + 1))}M${f(CX + rig.nw * 1.15)} ${f(mapY(rig.torsoTop + 4))}Q${f(CX + rig.sh * 0.42)} ${f(mapY(rig.torsoTop + 6.5))} ${f(CX + rig.sh * 0.62)} ${f(mapY(rig.yS + 1))}"/>`;
      s += `<path ${sl(0.42)} d="M${CX - 1} ${f(mapY(lerp(rig.yW, rig.yBel, 0.68)))}q1 1.4 2 0"/>`;
      if (rig.bel > 0.16) {
        const bw = Math.min(rig.hp * 0.85, lerp(rig.wa, rig.hp, 0.58) * 0.72 + rig.bel * 11);
        const by = lerp(rig.yBel, rig.yC, clamp(0.44 + rig.belSag * 0.25, 0.4, 0.85));
        const bd = 3.5 + rig.bel * 11 + rig.belSag * 4;
        if (rig.bel > 0.35) s += `<path fill="#000" opacity=".06" d="M${f(CX - bw)} ${f(by - 2)}Q${CX} ${f(by + bd)} ${f(CX + bw)} ${f(by - 2)}Q${CX} ${f(by + bd + 2.4)} ${f(CX - bw)} ${f(by - 2)}Z"/>`;
        s += `<path ${sl(Math.min(0.62, 0.2 + rig.bel * 0.4), 1.35)} d="M${f(CX - bw)} ${f(by - 2)}Q${CX} ${f(by + bd)} ${f(CX + bw)} ${f(by - 2)}"/>`;
      }
      s += `<path ${sl(0.25)} d="M${f(CX - rig.hp * 0.42)} ${f(rig.yH + 1)}Q${f(CX - rig.gap - 3)} ${f(rig.yC - 1.5)} ${f(CX - rig.gap - 0.5)} ${f(rig.yC + 2.5)}M${f(CX + rig.hp * 0.42)} ${f(rig.yH + 1)}Q${f(CX + rig.gap + 3)} ${f(rig.yC - 1.5)} ${f(CX + rig.gap + 0.5)} ${f(rig.yC + 2.5)}"/>`;
      s += [-1, 1].map(k => `<path ${sl(0.22)} d="M${f(CX + k * (xK - rig.kn * 0.36))} ${f(rig.yK + 2)}q${f(k * rig.kn * 0.36)} 1.5 ${f(k * rig.kn * 0.72)} 0"/>`).join('');
      if (rig.fem && rig.bust > 0.05) {
        s += buildBreastSVG(rig, 'front', skin, { cx: CX, yRef: mapY(rig.yA), yScale: cosT });
      }
      for (const A of [AL, AR]) {
        if (A.bA < -2) s += drawOrganicArm(A.sh, A.elb, A.wr, rig, skin, 'front');
      }
      s += `<g transform="translate(100 ${f(headY)})">${H.face}</g>`;
      return `<svg viewBox="0 -10 200 302" xmlns="http://www.w3.org/2000/svg"><g transform="translate(100 ${rig.grd}) scale(${f(rig.sc)}) translate(-100 ${-rig.grd})">${s}</g></svg>`;
    }

    const H = drawHead(rig, false, { dressed: false });
    let s = `<ellipse fill="#000" opacity=".17" cx="100" cy="${rig.grd + 2}" rx="42" ry="5.5"/>`;
    s += `<g transform="translate(0 ${f(dy)})">`;
    s += `<g transform="translate(100 ${f(headY)})">${H.back}</g>`;

    if (LL.calfBehind) s += LL.calfSvg;
    if (LR.calfBehind) s += LR.calfSvg;
    if (!LL.thighInFront) s += LL.thighSvg;
    if (!LR.thighInFront) s += LR.thighSvg;

    s += `<path fill="${skin}" stroke="${INK}" stroke-width="2" ${NS} d="${torsoD}"/>`;
    if (!LL.calfBehind) s += LL.calfSvg;
    if (!LR.calfBehind) s += LR.calfSvg;
    if (LL.thighInFront) s += LL.thighSvg;
    if (LR.thighInFront) s += LR.thighSvg;

    if (rig.fem && rig.bust > 0.05) {
      s += buildBreastSVG(rig, 'front', skin, { cx: CX, yRef: mapY(rig.yA), yScale: cosT });
    }
    s += buildFrontArm(-1) + buildFrontArm(1);
    s += `<g transform="translate(100 ${f(headY)})">${H.face}</g>`;
    s += `</g>`;
    return `<svg viewBox="0 -10 200 302" xmlns="http://www.w3.org/2000/svg"><g transform="translate(100 ${rig.grd}) scale(${f(rig.sc)}) translate(-100 ${-rig.grd})">${s}</g></svg>`;
  }

  // Kadrowany podgląd samego popiersia (Front + Profil) do katalogu propozycji piersi
  function renderBustCardSVG(baseBody, bustParams, side) {
    const C = {
      body: { ...baseBody, ...bustParams },
      face: { jaw: 0.72, chinW: 0.24, doubleChin: 'none' },
      look: { skin: '#e6b894', hair: '#6b442a', style: 'bun' },
      eq: {}
    };
    const rig = buildBody(C);
    const full = side ? renderProfileUnified(rig, 'nude', 'stoi') : renderFrontStanding(rig, 'nude');
    return full.replace('viewBox="0 -10 200 302"', 'viewBox="46 76 108 106"');
  }

  // ---------- 9. 7 Propozycji kształtów piersi (wg Breast Shape Dictionary) ----------
  const BUST_PROPOSALS = [
    { id: 'athletic',   tytul: '1. Athletic (sportowe)',          opis: 'Niewielkie, szeroka podstawa, zwarte i wysoko osadzone, mała projekcja',       p: { bust: 0.30, bustDroop: 0.04, bustWidth: 1.12, bustTop: 0.42, bustProj: 0.76, bustSpread: 0.24, bustBell: 0,    bustAsym: 0 } },
    { id: 'teardrop',   tytul: '2. Tear Drop (łezki)',            opis: 'Łagodny, mniej pełny stok u góry i miękki, zaokrąglony dół',                 p: { bust: 0.58, bustDroop: 0.22, bustWidth: 0.96, bustTop: 0.18, bustProj: 1.00, bustSpread: 0.20, bustBell: 0,    bustAsym: 0 } },
    { id: 'round',      tytul: '3. Round (okrągłe / kule)',       opis: 'Jednolicie pełne u góry i na dole, wyraźna projekcja i wysoki profil',        p: { bust: 0.64, bustDroop: 0.06, bustWidth: 1.02, bustTop: 0.94, bustProj: 1.14, bustSpread: 0.16, bustBell: 0,    bustAsym: 0 } },
    { id: 'bell',       tytul: '4. Bell (dzwon)',                 opis: 'Wyraźnie węższe u góry/nasady, cięższy i szerszy dół',                       p: { bust: 0.80, bustDroop: 0.52, bustWidth: 0.94, bustTop: 0.12, bustProj: 1.04, bustSpread: 0.22, bustBell: 0.82, bustAsym: 0 } },
    { id: 'eastwest',   tytul: '5. East West / Side Set',         opis: 'Szeroki rozstaw z przerwą pośrodku, rozchylone na boki, mniejsza projekcja',   p: { bust: 0.58, bustDroop: 0.20, bustWidth: 1.04, bustTop: 0.40, bustProj: 0.84, bustSpread: 0.68, bustBell: 0,    bustAsym: 0 } },
    { id: 'relaxed',    tytul: '6. Relaxed (dłuższe / zwisające)', opis: 'Wydłużony pionowy zwis, nisko opuszczony szczyt i miękki fałd podpiersiowy', p: { bust: 0.84, bustDroop: 0.82, bustWidth: 0.92, bustTop: 0.14, bustProj: 0.96, bustSpread: 0.28, bustBell: 0.22, bustAsym: 0 } },
    { id: 'asymmetric', tytul: '7. Asymmetric (asymetryczne)',    opis: 'Jedna pierś wyraźnie większa i niżej osadzona od drugiej',                    p: { bust: 0.68, bustDroop: 0.30, bustWidth: 1.00, bustTop: 0.36, bustProj: 1.00, bustSpread: 0.22, bustBell: 0,    bustAsym: 0.38 } },
    { id: 'conical',    tytul: '8. Conical (stożkowe)',           opis: 'Wąska nasada, ostro zwężające się ku szczytowi, duża projekcja',              p: { bust: 0.46, bustDroop: 0.10, bustWidth: 0.84, bustTop: 0.10, bustProj: 1.22, bustSpread: 0.16, bustBell: 0,    bustAsym: 0, bustCone: 0.55 } },
    { id: 'closeset',   tytul: '9. Close Set (wąsko rozstawione)', opis: 'Niemal stykające się przy mostku, bez przerwy pośrodku',                     p: { bust: 0.52, bustDroop: 0.18, bustWidth: 0.98, bustTop: 0.46, bustProj: 0.96, bustSpread: 0.02, bustBell: 0,    bustAsym: 0 } },
    { id: 'slender',    tytul: '10. Slender (smukłe, wydłużone)', opis: 'Wąska podstawa, wydłużony, niezbyt pełny kształt o umiarkowanym zwisie',     p: { bust: 0.40, bustDroop: 0.46, bustWidth: 0.78, bustTop: 0.20, bustProj: 0.78, bustSpread: 0.18, bustBell: 0.10, bustAsym: 0, bustCone: 0.25 } },
    { id: 'fulltop',    tytul: '11. Full on Top (pełne u góry)',  opis: 'Jednakowa pełność nad i pod sutkiem, prawie bez opadania',                    p: { bust: 0.62, bustDroop: 0.02, bustWidth: 1.00, bustTop: 1.00, bustProj: 0.92, bustSpread: 0.14, bustBell: 0,    bustAsym: 0 } },
    { id: 'upturned',   tytul: '12. Upturned (zadarte)',          opis: 'Szczyt skierowany lekko ku górze, brak opadania, zwarta podstawa',            p: { bust: 0.44, bustDroop: -0.08, bustWidth: 0.96, bustTop: 0.62, bustProj: 1.02, bustSpread: 0.20, bustBell: 0,    bustAsym: 0 } },
    { id: 'petite',     tytul: '13. Petite (drobne)',             opis: 'Bardzo małe, delikatna projekcja, wysoko osadzone',                           p: { bust: 0.16, bustDroop: 0.04, bustWidth: 1.00, bustTop: 0.40, bustProj: 0.62, bustSpread: 0.22, bustBell: 0,    bustAsym: 0 } },
    { id: 'voluptuous', tytul: '14. Voluptuous (obfite)',         opis: 'Bardzo duże i pełne, wyraźny zwis i projekcja',                               p: { bust: 1.10, bustDroop: 0.42, bustWidth: 1.02, bustTop: 0.40, bustProj: 1.18, bustSpread: 0.26, bustBell: 0.18, bustAsym: 0 } },
    { id: 'pointed',    tytul: '15. Pointed (spiczaste)',         opis: 'Wąska, wyraźnie zaostrzona ku szczytowi, duża projekcja',                    p: { bust: 0.56, bustDroop: 0.14, bustWidth: 0.80, bustTop: 0.20, bustProj: 1.30, bustSpread: 0.14, bustBell: 0,    bustAsym: 0, bustCone: 0.7 } },
    { id: 'rotated',    tytul: '16. Rotated (asymetryczny obrót)', opis: 'Obie piersi przekręcone wokół własnej osi w przeciwne strony',               p: { bust: 0.56, bustDroop: 0.26, bustWidth: 1.00, bustTop: 0.40, bustProj: 1.00, bustSpread: 0.22, bustBell: 0,    bustAsym: 0, bustRotL: -14, bustRotR: 10 } },
    { id: 'hooked',     tytul: '17. Hooked (zaczepione / hak)',   opis: 'Wąska, wcięta przy klatce górna krzywa, która nagle wybrzusza się dopiero tuż przed sutkiem', p: { bust: 0.58, bustDroop: 0.14, bustWidth: 0.86, bustTop: 0.20, bustProj: 1.08, bustSpread: 0.10, bustBell: 0, bustAsym: 0, bustHook: 0.9 } },
    { id: 'pendulous',  tytul: '18. Pendulous (bardzo opadające / wiszące)', opis: 'Szerokie, nisko zwisające, sutek daleko w dole wewnętrznej krzywej',  p: { bust: 0.80, bustDroop: 1.0,  bustWidth: 1.12, bustTop: 0.10, bustProj: 0.68, bustSpread: 0.42, bustBell: 0.32, bustAsym: 0 } },
    { id: 'bullet',     tytul: '19. Bullet (stożek ostry / prosty)', opis: 'Wąska podstawa, niemal prosty stok ku szczytowi, bardzo duża projekcja', p: { bust: 0.42, bustDroop: -0.05, bustWidth: 0.66, bustTop: 0.0, bustProj: 1.45, bustSpread: 0.04, bustBell: 0, bustAsym: 0, bustCone: 0.9 } }
  ];

  // ---------- 9b. 12 presetów biustu „Typ 1"–„Typ 12" wg referencje/rodzaje_piersi.png ----------
  // Progresja od małego, zwartego (Typ 1) do bardzo dużego i opadającego (Typ 12); domyślne
  // sprzężenie Front<->Profil dziedziczone z computeBreastSpec — suwaki w panelu służą do dopieszczenia.
  const BUST_TYPES = Array.from({ length: 12 }, (_, i) => {
    const t = i / 11;
    const n = i + 1;
    return {
      id: 'typ' + n,
      tytul: 'Typ ' + n,
      p: {
        bust: +lerp(0.22, 1.22, t).toFixed(2),
        bustDroop: +lerp(0.05, 0.78, Math.pow(t, 1.15)).toFixed(2),
        bustWidth: +lerp(1.05, 1.08, t).toFixed(2),
        bustTop: +lerp(0.55, 0.20, t).toFixed(2),
        bustProj: +lerp(0.70, 1.18, t).toFixed(2),
        bustSpread: +lerp(0.18, 0.34, t).toFixed(2),
        bustBell: +lerp(0, 0.46, Math.max(0, t - 0.28) / 0.72).toFixed(2),
        bustAsym: 0
      }
    };
  });

  // ---------- 9c. 12 presetów sylwetki „P1"–„P12" wg referencje/01-sylwetki-1-12-front-profil.jpg ----------
  // Progresja proporcji kobiecej sylwetki od szczupłej (P1) po bardzo pełną/tęgą (P12).
  const SILHOUETTE_PRESETS = Array.from({ length: 12 }, (_, i) => {
    const t = i / 11;
    const n = i + 1;
    const r2 = v => +v.toFixed(2);
    return {
      id: 'p' + n,
      tytul: 'P' + n,
      p: {
        shoulders: r2(lerp(23, 38.5, t)),
        chest: r2(lerp(21, 37.5, t)),
        waist: r2(lerp(15, 35, t)),
        hips: r2(lerp(26, 44.5, t)),
        waistPos: r2(lerp(0.43, 0.46, t)),
        belly: r2(lerp(0.02, 1.02, t)),
        bellyPos: r2(lerp(0.47, 0.49, t)),
        bellySag: r2(lerp(0.02, 0.78, t)),
        butt: r2(lerp(0.85, 1.60, t)),
        buttPos: r2(lerp(0.64, 0.72, t)),
        buttSag: r2(lerp(0, 0.5, t)),
        lumbar: r2(lerp(0.2, 0.6, t)),
        thigh: r2(lerp(0.85, 1.32, t)),
        knee: r2(lerp(0.85, 1.32, t)),
        calf: r2(lerp(0.85, 1.32, t)),
        ankle: r2(lerp(0.85, 1.28, t)),
        armThick: r2(lerp(4.6, 8.2, t)),
        neckW: r2(lerp(6.0, 8.3, t)),
        neckLen: r2(lerp(10.0, 7.4, t)),
        bust: r2(lerp(0.30, 1.18, t)),
        bustDroop: r2(lerp(0.08, 0.72, t)),
        bustTop: r2(lerp(0.50, 0.22, t)),
        bustSpread: r2(lerp(0.18, 0.32, t))
      }
    };
  });

  // ---------- 10. 4 Wstępne Propozycje Postaci ----------
  const PROPOZYCJE = [
    {
      id: 'jagna',
      tytul: '1. Szczupła / lekka klepsydra (wzór P2)',
      opis: 'Smukła talia, długi łagodny łuk bioder i ud bez ostrych kantów, piersi typu naturalna łezka, długie włosy także na kukle.',
      C: {
        name: 'Jagna',
        body: { sex: 'f', height: 0.95, headScale: 0.98, shoulders: 25, chest: 23.5, waist: 16.5, hips: 28.5, waistPos: 0.44, belly: 0.06, bellyPos: 0.50, bellySag: 0.05, butt: 0.95, thigh: 0.96, knee: 0.94, calf: 0.98, ankle: 0.92, armThick: 4.9, handSize: 4.2, bust: 0.46, bustDroop: 0.20, bustTop: 0.30, bustSpread: 0.20, neckW: 6.1, neckLen: 10 },
        face: { jaw: 0.68, chinW: 0.22, doubleChin: 'none', eyeCol: '#4a7090', lipCol: '#c46458' },
        look: { skin: '#ecc2a0', hair: '#7c4e2a', style: 'wavy' },
        eq: { col: '#3a5870', bodice: '#263648', skirt: '#4a6b84', sash: '#c48f3a', apron: false, rolled: true }
      },
      defaultPose: 'kleczy'
    },
    {
      id: 'bogna',
      tytul: '2. Krągła gospodyni (wzór P5–P6)',
      opis: 'Obłe pośladki i łydki, miękki zaokrąglony brzuch, cięższy biust identyczny na postaci i kukle.',
      C: {
        name: 'Bogna',
        body: { sex: 'f', height: 1.0, headScale: 0.96, shoulders: 29, chest: 28.5, waist: 22.5, hips: 35, waistPos: 0.44, belly: 0.46, bellyPos: 0.48, bellySag: 0.35, butt: 1.32, thigh: 1.05, knee: 1.06, calf: 1.10, ankle: 1.0, armThick: 6.4, handSize: 4.6, bust: 0.84, bustDroop: 0.45, bustTop: 0.35, bustSpread: 0.30, neckW: 7.2, neckLen: 8.5 },
        face: { jaw: 0.76, chinW: 0.28, doubleChin: 'soft', eyeCol: '#4a6b52', lipCol: '#b0574c' },
        look: { skin: '#e3b48e', hair: '#5a3a22', style: 'bun' },
        eq: { helm: 'kerchief', kerch: '#efe7d2', col: '#7a3a2c', bodice: '#3e2018', skirt: '#7a3a2c', sash: '#2a1d14', apron: true, apronCol: '#efe7d2', rolled: true }
      },
      defaultPose: 'kucanie'
    },
    {
      id: 'malgorzata',
      tytul: '3. Bardzo pełna, tęga (wzór P10–P11)',
      opis: 'Duży okrągły brzuch z fałdem podbrzusza, obfite piersi opierające się nad brzuchem, gładkie obłe pośladki i łydki; w skłonie ręce wiszą pionowo w dół.',
      C: {
        name: 'Małgorzata',
        body: { sex: 'f', height: 0.99, headScale: 0.95, shoulders: 33, chest: 33.5, waist: 30, hips: 40.5, waistPos: 0.45, belly: 0.88, bellyPos: 0.48, bellySag: 0.65, butt: 1.50, thigh: 1.14, knee: 1.16, calf: 1.20, ankle: 1.12, armThick: 8.2, handSize: 5.0, bust: 1.06, bustDroop: 0.65, bustTop: 0.25, bustSpread: 0.42, neckW: 8.4, neckLen: 7 },
        face: { jaw: 0.84, chinW: 0.36, doubleChin: 'heavy', eyeCol: '#5a4a38', lipCol: '#b36258' },
        look: { skin: '#e8be9c', hair: '#72563c', style: 'bun' },
        eq: { col: '#5c6b48', bodice: '#3f4a32', skirt: '#525f40', sash: '#8a4e32', apron: true, apronCol: '#e4dac2', rolled: false }
      },
      defaultPose: 'schylanie'
    },
    {
      id: 'stach',
      tytul: '4. Barczysty chłop z okrągłym brzuchem (męski)',
      opis: 'Okrągły brzuch (bez trójkątnego szpica i bez ostrych boczków), pełna broda zachowana także na kukle.',
      C: {
        name: 'Stach',
        body: { sex: 'm', height: 1.01, headScale: 0.95, shoulders: 38, chest: 35, waist: 29.5, hips: 29.5, waistPos: 0.52, belly: 0.58, bellyPos: 0.47, bellySag: 0.20, butt: 0.72, thigh: 1.02, knee: 1.10, calf: 1.12, ankle: 1.08, armThick: 8.2, forearmTaper: 0.80, handSize: 5.8, chestDepth: 1.06, neckW: 8.6, neckLen: 7 },
        face: { jaw: 0.88, chinW: 0.42, doubleChin: 'soft', eyeCol: '#4a5a40' },
        look: { skin: '#cf9874', hair: '#6b4d32', style: 'short', beard: 'full' },
        eq: { helm: 'straw', armor: 'farmer', col: '#a89268', pantsCol: '#5e4c3a', apron: true, apronCol: '#c4b48c', rolled: true }
      },
      defaultPose: 'bieg'
    }
  ];

  window.EdytorV2 = {
    buildBody,
    computeBreastSpec,
    breastBaseOn,
    breastBase,
    buildStandingLegsFrontPoints,
    breastProfileCurve,
    breastFrontCurve,
    corrK,
    BUTT_GAIN,
    lerp,
    clamp,
    sstep,
    dome,
    shadeHex,
    renderFront: (rig, dressed) => renderFrontStanding(rig, dressed ? 'dressed' : 'nude'),
    renderProfile: (rig, dressed) => renderProfileUnified(rig, dressed ? 'dressed' : 'nude', 'stoi'),
    renderBack: (rig) => renderBackStanding(rig),
    renderMannequin: (rig, poseKey, sideView) => sideView ? renderProfileUnified(rig, 'kukla', poseKey) : renderMannequinFront(rig, poseKey),
    renderBustCardSVG,
    resolvePose,
    POSES,
    JOINT_OFFSETS_SPEC,
    BUST_PROPOSALS,
    BUST_TYPES,
    SILHOUETTE_PRESETS,
    PROPOZYCJE,
    BENT_HIP_POSES: ['kucanie', 'schylanie', 'czworaka', 'lawa'],
    NIPPLE_STYLES: [
      ['none',     'Brak'],
      ['dot',      'Mała kropka'],
      ['ring',     'Pierścień (kółko z kropką)'],
      ['areola',   'Wypełniona otoczka'],
      ['big',      'Duża otoczka'],
      ['inverted', 'Wklęsły'],
      ['offset',   'Przesunięty na bok (kropka)'],
      ['wedge',    'Klin (duża, ostra otoczka)']
    ]
  };
})();
