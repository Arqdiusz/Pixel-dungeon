(function () {
  'use strict';

  const K3D = (window.Kukla3D = window.Kukla3D || {});

  function clamp(v, lo, hi) {
    return v < lo ? lo : (v > hi ? hi : v);
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function finiteOr(v, fallback) {
    return Number.isFinite(v) ? v : fallback;
  }

  function normalize3(x, y, z, fallback) {
    const len = Math.hypot(x, y, z);
    if (!Number.isFinite(len) || len < 1e-6) return fallback || [0, 0, 1];
    return [x / len, y / len, z / len];
  }

  function cross3(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }

  function shadeHexFallback(hex, amt) {
    const E = window.EdytorV2;
    if (E && typeof E.shadeHex === 'function') return E.shadeHex(hex, amt);
    if (typeof hex !== 'string' || !/^#[0-9a-fA-F]{6}$/.test(hex)) return '#b87a5e';
    const f = clamp(1 + amt, 0, 2);
    const r = clamp(Math.round(parseInt(hex.slice(1, 3), 16) * f), 0, 255);
    const g = clamp(Math.round(parseInt(hex.slice(3, 5), 16) * f), 0, 255);
    const b = clamp(Math.round(parseInt(hex.slice(5, 7), 16) * f), 0, 255);
    return '#' + [r, g, b].map(function (n) {
      return n.toString(16).padStart(2, '0');
    }).join('');
  }

  function getBreastSpec(rig, sideK) {
    const E = window.EdytorV2;
    if (E && typeof E.computeBreastSpec === 'function') {
      const s = E.computeBreastSpec(rig, sideK);
      if (s && Number.isFinite(s.proj) && Number.isFinite(s.halfW)) return s;
    }

    const asym = sideK * finiteOr(rig.bustAsym, 0);
    const sz = clamp(finiteOr(rig.bust, 0) * (1 + asym * 0.36), 0.08, 1.35);
    const droop = clamp(finiteOr(rig.bustDroop, 0.2) + asym * 0.22, -0.1, 1.05);
    const fullTop = finiteOr(rig.bustTop, finiteOr(rig.bustFullTop, 0.3));
    const bell = finiteOr(rig.bustBell, 0);
    const width = finiteOr(rig.bustWidth, 1.0);
    const projMul = finiteOr(rig.bustProj, 1.0);
    const spread = finiteOr(rig.bustSpread, 0.22);
    const rotDeg = sideK < 0 ? finiteOr(rig.bustRotL, 0) : finiteOr(rig.bustRotR, 0);
    const hook = clamp(finiteOr(rig.bustHook, 0), 0, 1);
    const cone = clamp(finiteOr(rig.bustCone, 0), 0, 1);

    const yTopOffset = -6.0 + droop * 2.2 - fullTop * 1.4 + asym * 1.8;
    const span = (13.0 + sz * 15.0 + droop * 9.5) * (1 + bell * 0.08);
    const yBotOffset = yTopOffset + span;
    const foldFrac = clamp(0.84 - droop * 0.14, 0.62, 0.92);
    const yFoldOffset = yTopOffset + span * foldFrac;
    const grav = clamp(0.25 + droop * 0.85 + bell * 0.20 - fullTop * 0.22 - cone * 0.15, 0, 1.15);
    const apexT = clamp(0.47 + grav * 0.20 - fullTop * 0.06, 0.40, 0.78);
    const yApexOffset = lerp(yTopOffset, yBotOffset, apexT);

    const proj = (3.4 + sz * 11.4) * projMul * (1 - spread * 0.16);
    const halfW = (5.4 + sz * 7.2) * width * (1 + bell * 0.06);
    const ch = finiteOr(rig.ch, 20);
    const centerSep = ch * (0.24 + spread * 0.36) + halfW * 0.18;

    return {
      sz, droop, fullTop, bell, width, projMul, spread, rotDeg, hook, cone, grav,
      yTopOffset, span, yBotOffset, yFoldOffset, apexT, yApexOffset,
      proj, halfW, centerSep
    };
  }

  // Sutek/otoczka jako mała łata na czubku piersi. cBase→cTip wyznacza kierunek sutka,
  // toWorld przelicza współrzędne (lokalne kotwicy albo już światowe) na świat.
  function addNipple(meshes, rig, spec, sideK, skinColor, toWorld, cBase, cTip) {
    const nippleStyle = (rig.C && rig.C.body && rig.C.body.bustNippleStyle !== undefined)
      ? rig.C.body.bustNippleStyle
      : (rig.bustNippleStyle || 'dot');

    if (nippleStyle && nippleStyle !== 'none') {
      const nipSize = clamp(finiteOr(rig.bustNippleSize, 1), 0.5, 1.8);
      const nipR = (nippleStyle === 'areola' ? 2.0 : nippleStyle === 'big' ? 1.75 : 1.1)
        * nipSize * clamp(0.7 + spec.sz * 0.35, 0.7, 1.35);
      const nipH = nippleStyle === 'areola'
        ? 0.25
        : nippleStyle === 'inverted'
          ? 0.08
          : (nippleStyle === 'big' ? 0.8 : 0.5) * nipSize;

      const tipDir = normalize3(
        cTip[0] - cBase[0],
        cTip[1] - cBase[1],
        cTip[2] - cBase[2],
        [0, 0, 1]
      );
      let tRight = cross3([0, 1, 0], tipDir);
      if (Math.hypot(tRight[0], tRight[1], tRight[2]) < 1e-4) {
        tRight = [1, 0, 0];
      } else {
        tRight = normalize3(tRight[0], tRight[1], tRight[2], [1, 0, 0]);
      }
      const crUp = cross3(tipDir, tRight);
      const tUp = normalize3(crUp[0], crUp[1], crUp[2], [0, 1, 0]);

      const offX = nippleStyle === 'offset'
        ? sideK * finiteOr(rig.bustNippleOffsetX, 3.2) * 0.45
        : 0;
      const nipCenter = [
        cTip[0] + tRight[0] * offX - tipDir[0] * 0.12,
        cTip[1] + tRight[1] * offX - tipDir[1] * 0.12,
        cTip[2] + tRight[2] * offX - tipDir[2] * 0.12
      ];

      const nipSegs = 10;
      const nipRing = [];
      for (let j = 0; j < nipSegs; j++) {
        const th = (j / nipSegs) * Math.PI * 2;
        const cu = Math.cos(th);
        const sv = Math.sin(th);
        const px = nipCenter[0] + (tRight[0] * cu + tUp[0] * sv) * nipR;
        const py = nipCenter[1] + (tRight[1] * cu + tUp[1] * sv) * nipR;
        const pz = nipCenter[2] + (tRight[2] * cu + tUp[2] * sv) * nipR;
        nipRing.push(toWorld(px, py, pz));
      }
      const nipApex = toWorld(
        nipCenter[0] + tipDir[0] * (nipH + 0.12),
        nipCenter[1] + tipDir[1] * (nipH + 0.12),
        nipCenter[2] + tipDir[2] * (nipH + 0.12)
      );

      const nipTone = nippleStyle === 'inverted' ? -0.30 : (nippleStyle === 'areola' ? -0.22 : -0.25);
      meshes.push(K3D.loftRings([nipRing, nipApex], {
        part: sideK < 0 ? 'nippleL' : 'nippleR',
        color: shadeHexFallback(skinColor, nipTone),
        stroke: null,
        flat: true,
        zBias: 2,
        capStart: true
      }));
    }

  }

  // Domknięta krzywa obrysu z przodu: Catmull-Rom przez punkty 2D + łuk Q przez punkt kontrolny u góry.
  function sampleFrontLoop(pts, ctrl) {
    if (!Array.isArray(pts) || pts.length < 3) return null;
    const out = [];
    const n = pts.length;
    const P = function (i) { return pts[Math.max(0, Math.min(n - 1, i))]; };
    for (let i = 0; i < n - 1; i++) {
      const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
      for (let k = 0; k < 8; k++) {
        const t = k / 8, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(function (d) {
          return 0.5 * ((2 * p1[d]) + (-p0[d] + p2[d]) * t + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * t2 + (-p0[d] + 3 * p1[d] - 3 * p2[d] + p3[d]) * t3);
        }));
      }
    }
    const last = pts[n - 1];
    const first = pts[0];
    for (let k = 0; k < 8; k++) {
      const t = k / 8, u = 1 - t;
      out.push([u * u * last[0] + 2 * u * t * ctrl[0] + t * t * first[0], u * u * last[1] + 2 * u * t * ctrl[1] + t * t * first[1]]);
    }
    return out;
  }

  // P.9: pierś na stojąco budowana z tej samej krzywej profilu co w 2D (EdytorV2.breastProfileCurve):
  // poziome przekroje od nasady (yTop) do dołu (yBot); przód każdego przekroju leży dokładnie na krzywej
  // profilu, tył na klatce (albo na podwinięciu do fałdu podpiersiowego). Szerokość i środek z obrysu 2D
  // z przodu (P.10: breastFrontCurve).
  function buildProfileBreast(rig, skeleton, sideK, skinColor) {
    const E = window.EdytorV2;
    const spec = E.computeBreastSpec(rig, sideK);
    const cur = E.breastProfileCurve(rig, spec);
    const pts = cur.pts;
    const yTop = cur.yTop;
    const yBot = cur.yBot;
    if (!(yBot > yTop + 1) || !Array.isArray(pts) || pts.length < 3) return null;
    const bustY = finiteOr(rig.bustY, 0);

    // P.10: obrys z przodu z tej samej funkcji co 2D (EdytorV2.breastFrontCurve): hak, dół w V, przechył,
    // rozstaw czubka, obrót bustRotL/R. Krzywa domknięta u góry łukiem jak w 2D, próbkowana gęsto.
    const fr = typeof E.breastFrontCurve === 'function'
      ? E.breastFrontCurve(rig, sideK, { cx: 0, yRef: rig.yA, yScale: 1 })
      : null;
    const loop = fr ? sampleFrontLoop(fr.pts, [fr.bx, fr.yTop - fr.hSpan * 0.12]) : null;
    const fallbackC = fr ? fr.bx : sideK * (1.5 + spec.spread * 6.0 + spec.halfW * 0.7);
    const fallbackW = Math.max(2, finiteOr(spec.halfW, 6) * 0.9);
    function frontAt(y) {
      if (!loop) return { c: fallbackC, w: fallbackW };
      let lo = Infinity;
      let hi = -Infinity;
      for (let i = 0; i < loop.length; i++) {
        const a = loop[i];
        const b = loop[(i + 1) % loop.length];
        if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) {
          const x = lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1]));
          if (x < lo) lo = x;
          if (x > hi) hi = x;
        }
      }
      if (!(hi > lo)) return null;
      return { c: 0.5 * (lo + hi), w: 0.5 * (hi - lo) };
    }

    // Przecięcia krzywej profilu z poziomem y: przód = największe x, tył = najmniejsze (gdy są 2+)
    function depthAt(y) {
      const xs = [];
      for (let i = 0; i + 1 < pts.length; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) {
          xs.push(lerp(a[0], b[0], (y - a[1]) / (b[1] - a[1])));
        }
      }
      const chest = (typeof rig.torsoFrontAt === 'function' ? finiteOr(rig.torsoFrontAt(y), 10) : 10) - 1.5;
      if (xs.length === 0) return null;
      const zF = Math.max.apply(null, xs);
      const zB = xs.length >= 2 && y > cur.yFold ? Math.min.apply(null, xs) : chest;
      return { zF: Math.max(zF, zB + 0.4), zB: Math.min(zB, zF - 0.4) };
    }

    // P.16: grawitacja. Pierś zbudowana w układzie klatki zwisa wzdłuż osi tułowia w dół (h = -up). Cały
    // kształt obracamy sztywno wokół nasady (górny punkt na klatce) o kąt między h a światem w dół (g),
    // pomnożony przez GRAV_K. Na stojąco h = g, więc obrót = 0; przy pochyleniu / na czworaka zwis skręca ku
    // podłodze razem z objętością i projekcją (nic się nie zapada).
    const GRAV_K = 1.0;
    const base0 = skeleton.spineAt(yTop + bustY);
    const hDir = [-base0.up[0], -base0.up[1], -base0.up[2]];
    const cosA = Math.max(-1, Math.min(1, -hDir[1]));
    const ang = Math.acos(cosA) * GRAV_K;
    let axis = [hDir[1] * 0 - hDir[2] * -1, hDir[2] * 0 - hDir[0] * 0, hDir[0] * -1 - hDir[1] * 0]; // h × g, g=(0,-1,0)
    const axLen = Math.hypot(axis[0], axis[1], axis[2]);
    if (axLen > 1e-6) axis = [axis[0] / axLen, axis[1] / axLen, axis[2] / axLen];
    // P.18: leżenie na plecach. Grawitacja ciągnie w głąb klatki, więc nie obracamy piersi na plecy.
    // Zamiast tego zostają na klatce, spłaszczone (projekcja ×0,55) i rozlane na boki (szerzej, lekko na zewnątrz).
    const lying = Boolean(skeleton.isLying);
    const LY_FLAT = 0.55;
    const LY_WIDE = 1.16;
    const canRot = !lying && axLen > 1e-6 && ang > 1e-4;
    function rotAround(pivot, p) {
      const v = [p[0] - pivot[0], p[1] - pivot[1], p[2] - pivot[2]];
      const c = Math.cos(ang);
      const sn = Math.sin(ang);
      const dot = axis[0] * v[0] + axis[1] * v[1] + axis[2] * v[2];
      const cr = [axis[1] * v[2] - axis[2] * v[1], axis[2] * v[0] - axis[0] * v[2], axis[0] * v[1] - axis[1] * v[0]];
      return [
        pivot[0] + v[0] * c + cr[0] * sn + axis[0] * dot * (1 - c),
        pivot[1] + v[1] * c + cr[1] * sn + axis[1] * dot * (1 - c),
        pivot[2] + v[2] * c + cr[2] * sn + axis[2] * dot * (1 - c)
      ];
    }
    function toWorldAt(y2d, lx, z) {
      const node = skeleton.spineAt(y2d + bustY);
      if (lying) {
        const zS = (typeof rig.torsoFrontAt === 'function' ? finiteOr(rig.torsoFrontAt(y2d), 10) : 10) - 1.5;
        const zz = z > zS ? zS + (z - zS) * LY_FLAT : z;
        lx = lx * LY_WIDE + sideK * Math.max(0, z - zS) * 0.35;
        z = zz;
      }
      const p = [
        node.pos[0] + node.right[0] * lx + node.fwd[0] * z,
        node.pos[1] + node.right[1] * lx + node.fwd[1] * z,
        node.pos[2] + node.right[2] * lx + node.fwd[2] * z
      ];
      if (!canRot) return p;
      // Nasada zostaje na powierzchni klatki; obracamy tylko część wystającą przed klatkę (z - zS),
      // więc pierś wyrasta z klatki i zwisa ku podłodze, a nie wisi na górnym punkcie jak bombka.
      const zS = (typeof rig.torsoFrontAt === 'function' ? finiteOr(rig.torsoFrontAt(y2d), 10) : 10) - 1.5;
      const prot = Math.max(0, z - zS);
      const zb = z - prot;
      const q = [
        node.pos[0] + node.right[0] * lx + node.fwd[0] * zb,
        node.pos[1] + node.right[1] * lx + node.fwd[1] * zb,
        node.pos[2] + node.right[2] * lx + node.fwd[2] * zb
      ];
      // Kierunek wystawania: od normalnej klatki (fwd) ku światowemu „w dół”, tym mocniej, im bardziej tułów jest pochylony.
      const kG = clamp((1 - cosA) * GRAV_K, 0, 1);
      let dx = node.fwd[0] * (1 - kG);
      let dy = node.fwd[1] * (1 - kG) - kG;
      let dz = node.fwd[2] * (1 - kG);
      const dl = Math.hypot(dx, dy, dz) || 1;
      // Dolne przekroje dodatkowo opadają (ciężar), tym mocniej, im dalej od nasady; nasada (prot = 0) zostaje na klatce.
      const drop = kG * 0.7 * Math.max(0, y2d - yTop) * Math.min(1, prot / 5);
      const pp = prot * (1 + 0.6 * kG);
      return [q[0] + dx / dl * pp, q[1] + dy / dl * pp - drop, q[2] + dz / dl * pp];
    }

    const NS = 14;
    const SEG = 16;
    const rings = [];
    for (let i = 0; i <= NS; i++) {
      const u = lerp(0.02, 0.985, i / NS);
      const y = lerp(yTop, yBot, u);
      const d = depthAt(y);
      const fw = frontAt(y);
      if (!d || !fw) continue;
      const w = Math.max(0.3, fw.w);
      const cx = fw.c;
      const ring = [];
      for (let j = 0; j < SEG; j++) {
        const th = (j / SEG) * Math.PI * 2;
        const c = Math.cos(th);
        const sn = Math.sin(th);
        const z = sn >= 0 ? d.zB + (d.zF - d.zB) * sn : d.zB + 1.5 * sn;
        ring.push(toWorldAt(y, cx + w * c, z));
      }
      rings.push(ring);
    }
    if (rings.length < 3) return null;

    const Qm = typeof K3D.getMeshQuality === 'function' ? K3D.getMeshQuality() : 1;
    const SEGQ = SEG * Qm;
    const nRings0 = rings.length;
    const ringsIn = Qm > 1 ? K3D.refineRings(rings, Qm) : rings;
    const breastMesh = K3D.loftRings(ringsIn, {
      part: sideK < 0 ? 'bustL' : 'bustR',
      color: skinColor,
      stroke: '#221c16',
      capStart: true,
      capEnd: true
    });
    // Nasada (dwa górne pierścienie i środek górnej czapki) wtapia się w klatkę jak w 2D: bez kreski tuszu.
    const noInk = [];
    for (let k = 0; k < SEGQ * (Qm + 1) && k < breastMesh.verts.length; k++) noInk.push(k);
    const nRingVerts = ringsIn.length * SEGQ;
    if (breastMesh.verts.length > nRingVerts) noInk.push(nRingVerts); // środek czapki startowej
    breastMesh.noInkVerts = noInk;
    const meshes = [breastMesh];

    // Sutek: wysokość i kierunek z profilu (nipP, nipAng), położenie w bok z przodu (nipTip z 2D),
    // głębokość na powierzchni przekroju w tym miejscu.
    const a = ((finiteOr(cur.nipAng, 90) - 90 + finiteOr(spec.rotDeg, 0)) * Math.PI) / 180;
    const node = skeleton.spineAt(cur.nipP[1] + bustY);
    const lyTilt = lying ? 0.45 : 0;   // leżenie: sutek patrzy w górę i trochę w bok
    const dir = [
      sideK * lyTilt +
      node.fwd[0] * Math.cos(a) - node.up[0] * Math.sin(a),
      node.fwd[1] * Math.cos(a) - node.up[1] * Math.sin(a),
      node.fwd[2] * Math.cos(a) - node.up[2] * Math.sin(a)
    ];
    const nipY = cur.nipP[1];
    const nfw = frontAt(nipY) || { c: fallbackC, w: fallbackW };
    const nd = depthAt(nipY) || { zF: cur.nipP[0], zB: cur.nipP[0] - 4 };
    const nipX = fr && fr.nipTip ? fr.nipTip[0] : nfw.c;
    const rel = clamp((nipX - nfw.c) / Math.max(0.5, nfw.w), -0.95, 0.95);
    const nipZ = nd.zB + (Math.min(cur.nipP[0], nd.zF) - nd.zB) * Math.sqrt(1 - rel * rel);
    const cTip = toWorldAt(nipY, nipX, nipZ);
    const cBase = [cTip[0] - dir[0] * 5, cTip[1] - dir[1] * 5, cTip[2] - dir[2] * 5];
    addNipple(meshes, rig, spec, sideK, skinColor, function (x, y, z) { return [x, y, z]; }, cBase, cTip);
    return meshes;
  }

  function buildSingleBreast(rig, skeleton, anchor, sideK, skinColor) {
    const E0 = window.EdytorV2;
    const gravityPose = Boolean(anchor.isGravity || (skeleton.P0 && skeleton.P0.tp >= 45));
    if (E0 && typeof E0.breastProfileCurve === 'function' && typeof skeleton.spineAt === 'function') {
      const built = buildProfileBreast(rig, skeleton, sideK, skinColor);
      if (built) return built;
    }

    const meshes = [];
    const spec = getBreastSpec(rig, sideK);

    let sep = Math.max(1.5, finiteOr(spec.centerSep, 7));
    let hw = Math.max(2.0, finiteOr(spec.halfW, 6));
    const proj = Math.max(1.5, finiteOr(spec.proj, 5));
    const span = Math.max(4.0, finiteOr(spec.span, 14));
    const halfH = span * 0.5;
    const isGravity = Boolean(anchor.isGravity || (skeleton.P0 && skeleton.P0.tp >= 45));

    if (isGravity && Number.isFinite(anchor.maxOuterHalfW) && anchor.maxOuterHalfW > 2) {
      const maxW = anchor.maxOuterHalfW;
      if (sep + hw > maxW) {
        const ratio = maxW / (sep + hw);
        sep *= lerp(1, ratio, 0.72);
        hw = Math.min(hw, Math.max(2.2, maxW - sep));
      }
    }

    const hasChestOrigin = Array.isArray(anchor.chestOrigin) && anchor.chestOrigin.length === 3;
    const alreadyOffsetX = hasChestOrigin && Math.abs(anchor.pos[0] - anchor.chestOrigin[0]) > 0.5;
    const baseLx = alreadyOffsetX ? 0 : sideK * sep;

    const right = anchor.right || [1, 0, 0];
    const up = anchor.up || [0, 1, 0];
    const fwd = anchor.fwd || [0, 0, 1];

    let baseLz = -1.5;
    if (hasChestOrigin) {
      const dx = anchor.pos[0] - anchor.chestOrigin[0];
      const dy = anchor.pos[1] - anchor.chestOrigin[1];
      const dz = anchor.pos[2] - anchor.chestOrigin[2];
      const dFwd = dx * fwd[0] + dy * fwd[1] + dz * fwd[2];
      if (dFwd <= -0.5) baseLz = 0;
    }

    const lyTop = -finiteOr(spec.yTopOffset, -5);
    const lyBot = -finiteOr(spec.yBotOffset, 10);
    const lyBaseCenter = 0.5 * (lyTop + lyBot);
    const lyApexTarget = -finiteOr(spec.yApexOffset, 3);

    const rotRad = (finiteOr(spec.rotDeg, 0) * Math.PI) / 180;
    const rollRad = sideK * finiteOr(spec.spread, 0) * 0.25 + rotRad * 0.85;
    const cosR = Math.cos(rollRad);
    const sinR = Math.sin(rollRad);

    const totalFwd = proj + (baseLz < 0 ? 1.5 : 0);
    const lateralSplay = sideK * finiteOr(spec.spread, 0) * 0.25 * proj + rotRad * 0.28 * proj;

    // Wektor grawitacji (światowe -Y) w bazie lokalnej kotwicy
    const gLx = -right[1];
    const gLy = -up[1];
    const gLz = -fwd[1];
    const gravWeight = 0.45 + 0.35 * clamp(finiteOr(spec.grav, 0.25), 0, 1);
    const gravDir = normalize3(
      lerp(0, gLx, gravWeight),
      lerp(0, gLy, gravWeight),
      lerp(1, gLz, gravWeight),
      [0, 0, 1]
    );
    const hangLen = totalFwd * (1.06 + clamp(finiteOr(spec.grav, 0.25), 0, 1.15) * 0.26);

    function centerAt(t) {
      const phi = t * Math.PI * 0.5;
      const zProg = lerp(Math.sin(phi), t, clamp(spec.cone, 0, 1) * 0.75);
      if (isGravity) {
        return [
          baseLx + lateralSplay * 0.45 * Math.pow(t, 1.15) + gravDir[0] * hangLen * zProg,
          lyBaseCenter * 0.75 + gravDir[1] * hangLen * zProg,
          baseLz + gravDir[2] * hangLen * zProg
        ];
      }
      return [
        baseLx + lateralSplay * Math.pow(t, 1.15),
        lyBaseCenter + (lyApexTarget - lyBaseCenter) * Math.pow(t, 1.25) - spec.hook * proj * 0.16 * t * t,
        baseLz + totalFwd * zProg
      ];
    }

    const tVals = [0.0, 0.18, 0.36, 0.54, 0.72, 0.88, 0.97];
    const segs = 12;
    const rings = [];

    for (let i = 0; i < tVals.length; i++) {
      const t = tVals[i];
      const c = centerAt(t);
      const phi = t * Math.PI * 0.5;
      const roundR = Math.pow(Math.max(0, Math.cos(phi)), 0.88);
      const coneR = Math.pow(Math.max(0, 1 - t), 0.92);
      const baseRad = lerp(roundR, coneR, clamp(spec.cone, 0, 1) * 0.85);
      const upperEnv = Math.sin(t * Math.PI);
      const hookScoop = spec.hook * 0.36 * Math.sin(Math.min(1, t * 1.35) * Math.PI) * (1 - t);

      const ring = [];
      for (let j = 0; j < segs; j++) {
        const theta = (j / segs) * Math.PI * 2;
        const u = Math.cos(theta);
        const v = Math.sin(theta);

        let vScale;
        if (v > 0) {
          vScale = Math.max(0.35, 1 + spec.fullTop * 0.16 * upperEnv - spec.grav * 0.16 * t - hookScoop);
        } else {
          vScale = Math.max(0.45, 1 + (spec.bell * 0.20 + spec.grav * 0.14) * Math.sin(t * Math.PI * 0.85));
        }
        const uScale = 1 + spec.bell * 0.18 * Math.max(0, -v) * (1 - 0.5 * t);

        const rx = hw * baseRad * uScale * u;
        const ry = halfH * baseRad * vScale * v;
        const dx = rx * cosR - ry * sinR;
        const dy = rx * sinR + ry * cosR;

        ring.push(skeleton.localToWorld(anchor, c[0] + dx, c[1] + dy, c[2]));
      }
      rings.push(ring);
    }

    const cBase = centerAt(0);
    const cTip = centerAt(1.0);
    rings.push(skeleton.localToWorld(anchor, cTip[0], cTip[1], cTip[2]));

    meshes.push(K3D.loftRings(rings, {
      part: sideK < 0 ? 'bustL' : 'bustR',
      color: skinColor,
      stroke: '#221c16',
      capStart: true
    }));

    addNipple(meshes, rig, spec, sideK, skinColor, function (x, y, z) {
      return skeleton.localToWorld(anchor, x, y, z);
    }, cBase, cTip);

    return meshes;
  }

  function buildBustMeshes(rig, skeleton) {
    if (!rig || !rig.fem || finiteOr(rig.bust, 0) <= 0.05) return [];
    if (!skeleton || !skeleton.anchors || typeof skeleton.localToWorld !== 'function') return [];
    if (typeof K3D.loftRings !== 'function') return [];

    const skinColor = (rig.C && rig.C.look && rig.C.look.skin) || '#e6b894';
    const out = [];

    if (skeleton.anchors.bustBaseL) {
      Array.prototype.push.apply(out, buildSingleBreast(rig, skeleton, skeleton.anchors.bustBaseL, -1, skinColor));
    }
    if (skeleton.anchors.bustBaseR) {
      Array.prototype.push.apply(out, buildSingleBreast(rig, skeleton, skeleton.anchors.bustBaseR, 1, skinColor));
    }

    return out;
  }

  K3D.buildBustMeshes = buildBustMeshes;
  K3D.buildBust = function buildBust(rig, poseKey, skel) {
    const s = skel || (typeof K3D.buildSkeleton === 'function' ? K3D.buildSkeleton(rig, poseKey) : null);
    return buildBustMeshes(rig, s);
  };
})();
