(function () {
  'use strict';

  const K3D = (window.Kukla3D = window.Kukla3D || {});
  const DEG = Math.PI / 180;

  function num(v, fallback) {
    return typeof v === 'number' && Number.isFinite(v) ? v : fallback;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function vAdd(a, b) {
    return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  }

  function vSub(a, b) {
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  }

  function vScale(v, s) {
    return [v[0] * s, v[1] * s, v[2] * s];
  }

  function vDot(a, b) {
    return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  }

  function vCross(a, b) {
    return [
      a[1] * b[2] - a[2] * b[1],
      a[2] * b[0] - a[0] * b[2],
      a[0] * b[1] - a[1] * b[0]
    ];
  }

  function vLen(v) {
    return Math.hypot(v[0], v[1], v[2]);
  }

  function vNorm(v, fallback) {
    const l = vLen(v);
    if (!Number.isFinite(l) || l < 1e-6) return fallback ? fallback.slice() : [0, -1, 0];
    return [v[0] / l, v[1] / l, v[2] / l];
  }

  function vFinite(v) {
    return Array.isArray(v) && v.length >= 3 &&
      Number.isFinite(v[0]) && Number.isFinite(v[1]) && Number.isFinite(v[2]);
  }

  // Kierunek kości w dół: 0° = -Y, +angDeg = +Z (przód), +abductDeg = sideK * X
  function limbDir(angDeg, abductDeg, sideK) {
    const a = num(angDeg, 0) * DEG;
    const b = num(abductDeg, 0) * DEG;
    return vNorm([
      sideK * Math.sin(b),
      -Math.cos(a) * Math.cos(b),
      Math.sin(a) * Math.cos(b)
    ], [0, -1, 0]);
  }

  function buildRingPoints(center, rAxis, fAxis, rx, rz, segs) {
    const pts = [];
    const rxSafe = Math.max(0.2, num(rx, 1));
    const rzSafe = Math.max(0.2, num(rz, 1));
    for (let i = 0; i < segs; i++) {
      const th = (Math.PI * 2 * i) / segs;
      const c = Math.cos(th) * rxSafe;
      const s = Math.sin(th) * rzSafe;
      pts.push([
        center[0] + rAxis[0] * c + fAxis[0] * s,
        center[1] + rAxis[1] * c + fAxis[1] * s,
        center[2] + rAxis[2] * c + fAxis[2] * s
      ]);
    }
    return pts;
  }

  // Równoległy transport ramki (R, F) prostopadłej do osi stacji
  function stationsToRings(stations, segs, initR) {
    const n = stations.length;
    const tangents = new Array(n);
    for (let i = 0; i < n; i++) {
      if (i === 0) {
        tangents[i] = vNorm(vSub(stations[1].pos, stations[0].pos), [0, -1, 0]);
      } else if (i === n - 1) {
        tangents[i] = vNorm(vSub(stations[i].pos, stations[i - 1].pos), tangents[i - 1]);
      } else {
        const d1 = vNorm(vSub(stations[i].pos, stations[i - 1].pos), tangents[i - 1]);
        const d2 = vNorm(vSub(stations[i + 1].pos, stations[i].pos), d1);
        tangents[i] = vNorm(vAdd(d1, d2), d1);
      }
    }

    const t0 = tangents[0];
    let rAxis = vSub(initR, vScale(t0, vDot(initR, t0)));
    if (vLen(rAxis) < 1e-4) {
      rAxis = vCross(t0, [0, 0, 1]);
      if (vLen(rAxis) < 1e-4) rAxis = [1, 0, 0];
    }
    rAxis = vNorm(rAxis, [1, 0, 0]);
    let fAxis = vNorm(vCross(t0, rAxis), [0, 0, 1]);

    const rings = [];
    for (let i = 0; i < n; i++) {
      const st = stations[i];
      const t = tangents[i];
      if (i > 0) {
        let nextR = vSub(rAxis, vScale(t, vDot(rAxis, t)));
        if (vLen(nextR) < 1e-4) {
          nextR = vCross(fAxis, t);
          if (vLen(nextR) < 1e-4) nextR = [1, 0, 0];
        }
        rAxis = vNorm(nextR, rAxis);
        fAxis = vNorm(vCross(t, rAxis), fAxis);
      }
      const center = st.offF ? vAdd(st.pos, vScale(fAxis, st.offF)) : st.pos;
      rings.push(buildRingPoints(center, rAxis, fAxis, st.rx, st.rz, segs));
    }
    return rings;
  }

  function loftRingsLocal(rings) {
    const m = rings.length;
    const segs = rings[0].length;
    const verts = [];
    const faces = [];

    for (let i = 0; i < m; i++) {
      for (let j = 0; j < segs; j++) verts.push(rings[i][j]);
    }

    for (let i = 0; i < m - 1; i++) {
      const a0 = i * segs;
      const b0 = (i + 1) * segs;
      for (let j = 0; j < segs; j++) {
        const jn = (j + 1) % segs;
        faces.push([a0 + j, b0 + j, b0 + jn, a0 + jn]);
      }
    }

    const startCenter = [0, 0, 0];
    const endCenter = [0, 0, 0];
    for (let j = 0; j < segs; j++) {
      startCenter[0] += rings[0][j][0];
      startCenter[1] += rings[0][j][1];
      startCenter[2] += rings[0][j][2];
      endCenter[0] += rings[m - 1][j][0];
      endCenter[1] += rings[m - 1][j][1];
      endCenter[2] += rings[m - 1][j][2];
    }
    const inv = 1 / segs;
    const cStartIdx = verts.length;
    verts.push([startCenter[0] * inv, startCenter[1] * inv, startCenter[2] * inv]);
    const cEndIdx = verts.length;
    verts.push([endCenter[0] * inv, endCenter[1] * inv, endCenter[2] * inv]);

    const lastBase = (m - 1) * segs;
    for (let j = 0; j < segs; j++) {
      const jn = (j + 1) % segs;
      faces.push([cStartIdx, j, jn]);
      faces.push([cEndIdx, lastBase + jn, lastBase + j]);
    }

    return { verts, faces };
  }

  // Zapewnia spójne nawijanie CCW od zewnątrz (dodatnia objętość ze znakiem)
  function ensureOutwardCCW(verts, faces) {
    if (!faces || !faces.length || !verts || !verts.length) return faces || [];
    let vol6 = 0;
    for (let i = 0; i < faces.length; i++) {
      const f = faces[i];
      if (!f || f.length < 3) continue;
      const v0 = verts[f[0]];
      for (let k = 1; k < f.length - 1; k++) {
        const v1 = verts[f[k]];
        const v2 = verts[f[k + 1]];
        if (!v0 || !v1 || !v2) continue;
        vol6 += vDot(v0, vCross(v1, v2));
      }
    }
    if (vol6 < 0) {
      return faces.map(function (f) { return f.slice().reverse(); });
    }
    return faces;
  }

  function buildLoftedLimbMesh(rings, part, color, noInkFirstRing) {
    const opts = {
      part: part,
      color: color,
      stroke: '#221c16',
      capStart: true,
      capEnd: true,
      closeStart: true,
      closeEnd: true
    };
    const Qm = typeof K3D.getMeshQuality === 'function' ? K3D.getMeshQuality() : 1;
    if (Qm > 1 && typeof K3D.refineRings === 'function') rings = K3D.refineRings(rings, Qm);
    const raw = typeof K3D.loftRings === 'function'
      ? (K3D.loftRings.length === 3 ? K3D.loftRings(rings, true, true) : K3D.loftRings(rings, opts))
      : loftRingsLocal(rings);

    const verts = (raw && Array.isArray(raw.verts) ? raw.verts : []).map(function (v) {
      return vFinite(v) ? [v[0], v[1], v[2]] : [0, 0, 0];
    });
    const faces = ensureOutwardCCW(verts, raw && Array.isArray(raw.faces) ? raw.faces : []);

    const mesh = {
      part: part,
      color: color,
      stroke: '#221c16',
      verts: verts,
      faces: faces
    };
    // Poprawka 1 (POPRAWKI-POZ): pierwszy pierścień uda (zakładka hipOverlap) leży w środku tułowia.
    // Ścianki są sortowane po głębi, więc przy pochylonym tułowiu ścianka uda bywa rysowana na wierzchu
    // grzbietu i jej brzeg dawał czarną kreskę w poprzek pleców. Brzegu tej zakładki nie obrysowujemy.
    if (noInkFirstRing && Array.isArray(rings[0]) && rings[0].length > 2) {
      const n0 = rings[0].length;
      mesh.noInkVerts = [];
      for (let k = 0; k < n0 && k < verts.length; k++) mesh.noInkVerts.push(k);
    }
    return mesh;
  }

  function buildLegMesh(rig, skeleton, idx, skin) {
    const isLeft = idx === 0;
    const sideK = isLeft ? -1 : 1;
    const part = isLeft ? 'legL' : 'legR';
    const P0 = (skeleton && skeleton.P0) || {};
    const anchors = (skeleton && skeleton.anchors) || {};

    const thighR0 = num(rig.thighR0, 9.5);
    const knR = num(rig.kn, 6.2);
    const cfR = num(rig.cf, 7.2);
    const anR = num(rig.an, 4.4);
    const footLen = num(rig.footLen, 18);
    const footH = clamp(
      (Number.isFinite(rig.grd) && Number.isFinite(rig.yAnk)) ? (rig.grd - rig.yAnk) : anR * 1.6,
      Math.max(4, anR * 1.1),
      anR * 2.1
    );

    const hipAnchor = isLeft ? anchors.hipL : anchors.hipR;
    const kneeAnchor = isLeft ? anchors.kneeL : anchors.kneeR;
    const ankleAnchor = isLeft ? anchors.ankleL : anchors.ankleR;

    const hipA = Array.isArray(P0.hip) ? num(P0.hip[idx], 0) : 0;
    const hipB = Array.isArray(P0.hipB) ? num(P0.hipB[idx], 0) : 0;
    const knBend = Array.isArray(P0.kn) ? num(P0.kn[idx], 0) : 0;
    const ankDeg = Array.isArray(P0.ank) ? num(P0.ank[idx], 0) : 0;

    const defaultThighLen = Math.max(16, (Number.isFinite(rig.yK) && Number.isFinite(rig.yC)) ? (rig.yK - (rig.yC - 2)) : 46);
    const defaultShinLen = Math.max(16, (Number.isFinite(rig.yAnk) && Number.isFinite(rig.yK)) ? (rig.yAnk - rig.yK) : 52);

    const hipPos = (hipAnchor && vFinite(hipAnchor.pos))
      ? hipAnchor.pos
      : [sideK * Math.max(num(rig.gap, 2) + thighR0 * 0.9, 10), defaultThighLen + defaultShinLen + footH, 0];

    const fallbackThighDir = limbDir(hipA, hipB, sideK);
    const kneePos = (kneeAnchor && vFinite(kneeAnchor.pos))
      ? kneeAnchor.pos
      : vAdd(hipPos, vScale(fallbackThighDir, defaultThighLen));

    const kA = hipA - knBend;
    const fallbackShinDir = limbDir(kA, hipB, sideK);
    const anklePos = (ankleAnchor && vFinite(ankleAnchor.pos))
      ? ankleAnchor.pos
      : vAdd(kneePos, vScale(fallbackShinDir, defaultShinLen));

    const thighVec = vSub(kneePos, hipPos);
    const thighLen = Math.max(8, vLen(thighVec));
    const thighDir = vNorm(thighVec, fallbackThighDir);

    const shinVec = vSub(anklePos, kneePos);
    const shinLen = Math.max(8, vLen(shinVec));
    const shinDir = vNorm(shinVec, fallbackShinDir);

    // Oś boczna nogi i kierunek stopy wysuniętej w +Z
    let latR = vSub([1, 0, 0], vScale(shinDir, shinDir[0]));
    latR = vNorm(latR, [1, 0, 0]);
    const perpFwd = vNorm(vCross(shinDir, latR), [0, 0, 1]);

    let footFwd;
    if (ankleAnchor && Array.isArray(ankleAnchor.footFwdVec)) {
      footFwd = vNorm(ankleAnchor.footFwdVec, perpFwd);
    } else if (ankleAnchor && Number.isFinite(ankleAnchor.footDirDeg)) {
      const fd = ankleAnchor.footDirDeg * DEG;
      footFwd = vNorm([0, -Math.sin(fd), Math.cos(fd)], perpFwd);
    } else {
      const ankRad = ankDeg * DEG;
      footFwd = vNorm(
        vAdd(vScale(perpFwd, Math.cos(ankRad)), vScale(shinDir, Math.sin(ankRad))),
        perpFwd
      );
    }
    const footDown = vNorm(vCross(latR, footFwd), [0, -1, 0]);
    const toeBend = ankleAnchor ? num(ankleAnchor.toeBendDeg, 0) : 0;
    const footDimsV = { anR: anR, footLen: footLen, footH: footH };
    // Stopa wyprostowana w linii goleni (Na czworaka, Klęczenie: palce do tyłu, podbicie na podłodze):
    // grzbiet stopy ma przechodzić w przód goleni bez schodka, więc stopa przesuwa się o promień kostki
    // w stronę grzbietu. Przy stopie prostopadłej do goleni (stanie, chód) pointK = 0 i nic się nie zmienia.
    const pointK = clamp((vDot(footFwd, shinDir) - 0.3) / 0.6, 0, 1);
    const ankleBase = vAdd(anklePos, vScale(footDown, -anR * 0.95 * pointK));
    function footPt(f, d) {
      if (typeof K3D.footPoint === 'function') return K3D.footPoint(ankleBase, footFwd, footDown, toeBend, footDimsV, f, d);
      return vAdd(ankleBase, vAdd(vScale(footFwd, f), vScale(footDown, d)));
    }

    const kneeFlexK = clamp((Math.abs(knBend) - 60) / 60, 0, 1);
    const kneePre = Math.min(knR * 0.85, thighLen * 0.22);
    const kneePost = Math.min(knR * 0.85, shinLen * 0.22);
    const hipOverlap = Math.min(thighR0 * 0.35, thighLen * 0.15);

    // K5a: styk biodra z udem na stojąco. Staw biodrowy leży bardziej na zewnątrz niż środek uda,
    // więc góra uda wystawała poza linię biodra (próg), a między udami została prostokątna dziura.
    // Przy wyprostowanym tułowiu i udzie w dół pierwsze stacje uda przesuwają się do środka:
    // od zewnątrz kończą się na dolnej szerokości tułowia, od wewnątrz dochodzą do krocza (litera V).
    const gapV = num(rig.gap, 1.5);
    const pelvisA = anchors.pelvis;
    const pelvisPos = (pelvisA && vFinite(pelvisA.pos)) ? pelvisA.pos : [0, hipPos[1], hipPos[2]];
    const pelvisRight = (pelvisA && vFinite(pelvisA.right)) ? vNorm(pelvisA.right, [1, 0, 0]) : [1, 0, 0];
    const uprightK = 1 - clamp((Math.abs(num(P0.tp, 0)) - 10) / 20, 0, 1);
    const legDownK = clamp((-thighDir[1] - 0.94) / 0.05, 0, 1);
    const standK = uprightK * legDownK;
    const hipEdgeX = gapV + thighR0 * 2 * 0.96;
    function hipFit(pos, rx, innerX, outerX) {
      if (standK <= 0) return { pos: pos, rx: rx };
      const cx = sideK * vDot(vSub(pos, pelvisPos), pelvisRight);
      const outer = Math.min(cx + rx, outerX);
      const inner = Math.min(cx - rx, innerX);
      const shift = ((outer + inner) * 0.5 - cx) * standK;
      return {
        pos: vAdd(pos, vScale(pelvisRight, sideK * shift)),
        rx: lerp(rx, (outer - inner) * 0.5, standK)
      };
    }
    const st0 = hipFit(vSub(hipPos, vScale(thighDir, hipOverlap)), thighR0 * 0.90, gapV + thighR0 * 0.06, hipEdgeX - thighR0 * 0.12);
    const st1 = hipFit(hipPos, thighR0 * 0.96, gapV, hipEdgeX);
    const st2R = lerp(thighR0, knR, 0.24);
    const st2 = hipFit(vAdd(hipPos, vScale(thighDir, thighLen * 0.28)), st2R * 0.98, gapV + thighR0 * 0.08, hipEdgeX);

    const stations = [
      { pos: st0.pos, rx: st0.rx, rz: thighR0 * 0.96 },
      { pos: st1.pos, rx: st1.rx, rz: thighR0 * 1.05 },
      { pos: st2.pos, rx: st2.rx, rz: st2R * 1.06 },
      { pos: vAdd(hipPos, vScale(thighDir, thighLen * 0.64)), rx: lerp(thighR0, knR, 0.62), rz: lerp(thighR0, knR, 0.62) * 1.02 },
      { pos: vSub(kneePos, vScale(thighDir, kneePre)), rx: knR * 1.04, rz: knR * (1.04 + 0.06 * kneeFlexK), offF: knR * 0.12 * kneeFlexK },
      // Kolano: im mocniej zgięte, tym wyraźniej rzepka wychodzi na zewnątrz zgięcia (przód nogi = offF > 0),
      // żeby w Kucaniu i Na czworaka był widoczny obły garb kolana, a nie ścięty róg dwóch walców.
      { pos: kneePos, rx: knR * (1 + 0.06 * kneeFlexK), rz: knR * (1.04 + 0.20 * kneeFlexK), offF: knR * (0.08 + 0.30 * kneeFlexK) },
      { pos: vAdd(kneePos, vScale(shinDir, kneePost)), rx: lerp(knR, cfR, 0.30), rz: lerp(knR, cfR, 0.30), offF: knR * 0.12 * kneeFlexK },
      { pos: vAdd(kneePos, vScale(shinDir, shinLen * 0.32)), rx: cfR, rz: cfR * 1.08, offF: -Math.max(0.4, (cfR - knR) * 0.45) },
      { pos: vAdd(kneePos, vScale(shinDir, shinLen * 0.65)), rx: lerp(cfR, anR, 0.60), rz: lerp(cfR, anR, 0.62) },
      { pos: vSub(anklePos, vScale(shinDir, Math.min(anR * 0.55, shinLen * 0.12))), rx: anR * 1.06, rz: anR * 1.12 },
      // Płynne przejście kostka -> pięta -> stopa oparta w kierunku podłoża.
      // Punkty stopy z K3D.footPoint (kukla3d-torso.js): przy uniesionej pięcie palce zginają się płasko na podłodze.
      // Pięta: pierścień cofnięty za oś goleni, żeby za kostką był widoczny garb pięty.
      // Tylko przy mocno zgiętym kolanie (Kucanie, Na czworaka), stanie zostaje bez zmian.
      { pos: footPt(-anR * lerp(0.18, 0.42, kneeFlexK), footH * lerp(0.30, 0.40, kneeFlexK)), rx: anR * lerp(1.08, 1.10, kneeFlexK), rz: anR * lerp(1.24, 1.30, kneeFlexK) },
      { pos: footPt(footLen * 0.24, footH * 0.56), rx: anR * 1.18, rz: footH * 0.44 },
      { pos: footPt(footLen * 0.62, footH * 0.63), rx: anR * 1.26, rz: footH * 0.37 },
      { pos: footPt(footLen * 0.86, footH * 0.69), rx: anR * 1.08, rz: footH * 0.31 },
      { pos: footPt(footLen * 0.98, footH * 0.74), rx: anR * 0.62, rz: footH * 0.18 }
    ];

    const rings = stationsToRings(stations, 12, [1, 0, 0]);
    // Tylko przy pochylonym tułowiu (Pochylenie, Na czworaka), tak samo jak pitchK w kukla3d-torso.js.
    const tpAbs = Math.abs(num(P0.tp, 0));
    const tpK = clamp((tpAbs - 30) / 45, 0, 1);
    const pitchK = tpK * tpK * (3 - 2 * tpK) * num(skeleton && skeleton.flexK, 0);
    return buildLoftedLimbMesh(rings, part, skin, pitchK > 0.5);
  }

  function buildArmMesh(rig, skeleton, idx, skin) {
    const isLeft = idx === 0;
    const sideK = isLeft ? -1 : 1;
    const part = isLeft ? 'armL' : 'armR';
    const P0 = (skeleton && skeleton.P0) || {};
    const anchors = (skeleton && skeleton.anchors) || {};

    const armR = num(rig.armR, 6.2);
    const foreR = num(rig.foreR, armR * 0.84);
    const wristR = num(rig.wristR, armR * 0.62);
    const handW = num(rig.handW, wristR * 1.18);
    const armLen = typeof K3D.armLen3D === 'function' ? K3D.armLen3D(rig) : num(rig.armLen, 74);
    const upperLenDefault = Math.max(14, armLen * 0.48);
    const foreLenDefault = Math.max(14, armLen * 0.52);
    const handLen = Math.max(7, armLen * 0.19);

    const shAnchor = isLeft ? anchors.shoulderL : anchors.shoulderR;
    const elAnchor = isLeft ? anchors.elbowL : anchors.elbowR;
    const wrAnchor = isLeft ? anchors.wristL : anchors.wristR;

    const armW = Array.isArray(P0.armW) ? num(P0.armW[idx], 0) : 0;
    const armB = Array.isArray(P0.armB) ? num(P0.armB[idx], 0) : 0;
    const elBend = Array.isArray(P0.el) ? num(P0.el[idx], 0) : 0;

    const shPos = (shAnchor && vFinite(shAnchor.pos))
      ? shAnchor.pos
      : [sideK * num(rig.shX, 24), (Number.isFinite(rig.grd) && Number.isFinite(rig.shY)) ? (rig.grd - rig.shY) : 145, 0];

    const fallbackUpperDir = limbDir(armW, armB, sideK);
    const elPos = (elAnchor && vFinite(elAnchor.pos))
      ? elAnchor.pos
      : vAdd(shPos, vScale(fallbackUpperDir, upperLenDefault));

    const fallbackForeDir = limbDir(armW + elBend, armB * 0.85, sideK);
    const wrPos = (wrAnchor && vFinite(wrAnchor.pos))
      ? wrAnchor.pos
      : vAdd(elPos, vScale(fallbackForeDir, foreLenDefault));

    const upperVec = vSub(elPos, shPos);
    const upperLen = Math.max(8, vLen(upperVec));
    const upperDir = vNorm(upperVec, fallbackUpperDir);

    const foreVec = vSub(wrPos, elPos);
    const foreLen = Math.max(8, vLen(foreVec));
    const foreDir = vNorm(foreVec, fallbackForeDir);

    const flatHand = Boolean(wrAnchor && wrAnchor.flatHand);
    const handDir = flatHand ? [0, 0, 1] : foreDir;

    const elPre = Math.min(foreR * 0.80, upperLen * 0.24);
    const elPost = Math.min(foreR * 0.80, foreLen * 0.24);
    const shOverlap = Math.min(armR * 0.35, upperLen * 0.16);

    const palmThin = wristR * 0.72;
    const palmBroad = handW;
    const handRx = flatHand ? palmBroad : palmThin;
    const handRz = flatHand ? palmThin : palmBroad;

    const stations = [
      { pos: vSub(shPos, vScale(upperDir, shOverlap)), rx: armR * 0.88, rz: armR * 0.92 },
      { pos: shPos, rx: armR, rz: armR * 1.04 },
      { pos: vAdd(shPos, vScale(upperDir, upperLen * 0.30)), rx: armR * 0.98, rz: armR * 1.02 },
      { pos: vAdd(shPos, vScale(upperDir, upperLen * 0.68)), rx: lerp(armR, foreR, 0.52), rz: lerp(armR, foreR, 0.52) },
      { pos: vSub(elPos, vScale(upperDir, elPre)), rx: foreR * 0.95, rz: foreR * 0.95 },
      { pos: elPos, rx: foreR * 0.96, rz: foreR * 0.94 },
      { pos: vAdd(elPos, vScale(foreDir, elPost)), rx: foreR * 1.02, rz: foreR * 1.00 },
      { pos: vAdd(elPos, vScale(foreDir, foreLen * 0.56)), rx: lerp(foreR, wristR, 0.56), rz: lerp(foreR, wristR, 0.52) },
      { pos: wrPos, rx: flatHand ? wristR * 1.06 : wristR * 0.82, rz: flatHand ? wristR * 0.82 : wristR * 1.06 },
      // Uproszczona dłoń na końcu przedramienia
      { pos: vAdd(wrPos, vScale(handDir, handLen * 0.30)), rx: handRx, rz: handRz },
      { pos: vAdd(wrPos, vScale(handDir, handLen * 0.68)), rx: handRx * 0.92, rz: handRz * 0.94 },
      { pos: vAdd(wrPos, vScale(handDir, handLen)), rx: handRx * 0.54, rz: handRz * 0.56 }
    ];

    const rings = stationsToRings(stations, 10, [1, 0, 0]);
    return buildLoftedLimbMesh(rings, part, skin);
  }

  function buildLimbsMeshes(rig, skeleton) {
    if (!rig) return [];
    const look = (rig.C && rig.C.look) || {};
    const skin = look.skin || (skeleton && skeleton.skin) || '#e6b894';
    return [
      buildLegMesh(rig, skeleton, 0, skin),
      buildLegMesh(rig, skeleton, 1, skin),
      buildArmMesh(rig, skeleton, 0, skin),
      buildArmMesh(rig, skeleton, 1, skin)
    ];
  }

  K3D.buildLimbsMeshes = buildLimbsMeshes;
  K3D.buildLimbs = function (rig, poseKey, skel) {
    const s = skel || (typeof K3D.buildSkeleton === 'function' ? K3D.buildSkeleton(rig, poseKey) : null);
    return buildLimbsMeshes(rig, s);
  };
})();
