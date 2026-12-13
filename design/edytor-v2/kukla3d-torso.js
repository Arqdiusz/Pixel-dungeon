(function () {
  'use strict';

  const K3D = (window.Kukla3D = window.Kukla3D || {});

  function num(v, d) {
    return typeof v === 'number' && Number.isFinite(v) ? v : d;
  }

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function sstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0 || 1), 0, 1);
    return t * t * (3 - 2 * t);
  }

  function vAdd(a, b) {
    return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
  }

  function vSub(a, b) {
    return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
  }

  function vScale(a, s) {
    return [a[0] * s, a[1] * s, a[2] * s];
  }

  function frameFromAng(angDeg) {
    const a = (num(angDeg, 0) * Math.PI) / 180;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    return {
      angDeg: num(angDeg, 0),
      up: [0, ca, sa],
      fwd: [0, -sa, ca],
      right: [1, 0, 0]
    };
  }

  function limbDir(sideK, sagDeg, abdDeg) {
    const a = (num(sagDeg, 0) * Math.PI) / 180;
    const b = (num(abdDeg, 0) * Math.PI) / 180;
    const cb = Math.cos(b);
    return [
      sideK * Math.sin(b),
      -Math.cos(a) * cb,
      Math.sin(a) * cb
    ];
  }

  function getCorrFactors(E2, rig) {
    const bg = E2.BUTT_GAIN;
    const gUp = typeof bg === 'number' ? bg : (bg && typeof bg.up === 'number' ? bg.up : 0.35);
    const gDn = typeof bg === 'number' ? bg : (bg && typeof bg.dn === 'number' ? bg.dn : gUp);
    const corrFn = typeof E2.corrK === 'function'
      ? E2.corrK
      : function (c, u, d) {
          const v = num(c, 0);
          return v >= 0 ? 1 + v * u : 1 + v * d;
        };
    const buttCorr = num(corrFn(num(rig.buttCorrect, 0), gUp, gDn), 1);
    const lumbarCorr = num(corrFn(num(rig.lumbarCorrect, 0), 0.35, 0.35), 1);
    return { buttCorr: buttCorr, lumbarCorr: lumbarCorr };
  }

  function resolvePoseSafe(E2, rig, poseKey) {
    if (typeof E2.resolvePose === 'function') {
      const p = E2.resolvePose(rig, poseKey);
      if (p) return p;
    }
    return {
      n: poseKey || 'stoj',
      tp: 0,
      gp: 0,
      armW: [0, 0],
      armB: [6, 6],
      el: [8, 8],
      hip: [0, 0],
      hipB: [2, 2],
      kn: [0, 0],
      ank: [0, 0],
      airLift: 0
    };
  }

  function buildSkeleton(rig, poseKey) {
    const E2 = window.EdytorV2 || {};
    const P0 = resolvePoseSafe(E2, rig, poseKey);
    const isAllFours = poseKey === 'czworaka';

    const grd = num(rig.grd, 278);
    const torsoTop = num(rig.torsoTop, 94);
    const yC = num(rig.yC, 160);
    const yH = num(rig.yH, 146);
    const yW = num(rig.yW, 130);
    const yA = num(rig.yA, 112);
    const yK = num(rig.yK, 214);
    const yAnk = num(rig.yAnk, 266);
    const shY = num(rig.shY, num(rig.yS, 102));
    const shX = num(rig.shX, 18);
    const armR = num(rig.armR, 6);
    const armLen = num(rig.armLen, 76);
    const thighR0 = num(rig.thighR0, 12);
    const gap = num(rig.gap, 1.5);
    const headH = num(rig.headH, 34);
    const headCY = num(rig.headCY, 66);

    const skin = (rig.C && rig.C.look && rig.C.look.skin) || '#e6b894';
    const farSkin = typeof E2.shadeHex === 'function' ? E2.shadeHex(skin, -18) : skin;

    const tp = num(P0.tp, 0);
    const gp = num(P0.gp, 0);
    const hipL = P0.hip ? num(P0.hip[0], 0) : 0;
    const hipR = P0.hip ? num(P0.hip[1], 0) : 0;
    const hipAvg = 0.5 * (hipL + hipR);
    const hipFlexDeg = Math.abs(tp) + Math.max(0, hipAvg);
    const flexK = clamp((hipFlexDeg - 15) / 75, 0, 1);

    const corr = getCorrFactors(E2, rig);
    const poseButtK = clamp((1 + 0.16 * flexK) * (1 + (corr.buttCorr - 1) * (0.4 + 0.6 * flexK)), 0.4, 2.2);

    // Build 17-node spine from yC (t=0) to torsoTop (t=1)
    const N_SPINE = 17;
    const spanY = Math.max(1, yC - torsoTop);
    const spine = [];
    const ang0 = Math.abs(tp) < 1
      ? tp
      : isAllFours
        ? tp * 0.88
        : poseKey === 'schylanie'
          ? tp * 0.75
          : tp * 0.82;

    for (let i = 0; i < N_SPINE; i++) {
      const t = i / (N_SPINE - 1);
      const srcY = lerp(yC, torsoTop, t);
      const bellT = Math.sin(Math.PI * t);
      const angDeg = Math.abs(tp) < 1
        ? tp
        : lerp(ang0, tp, sstep(0, 0.65, t)) - (corr.lumbarCorr - 1) * 5 * flexK * bellT * (1 - t);
      const fr = frameFromAng(angDeg);
      let pos;
      if (i === 0) {
        pos = [0, grd - yC, 0];
      } else {
        const prev = spine[i - 1];
        const ds = prev.srcY - srcY;
        const midRad = (0.5 * (prev.angDeg + angDeg) * Math.PI) / 180;
        pos = [
          0,
          prev.pos[1] + ds * Math.cos(midRad),
          prev.pos[2] + ds * Math.sin(midRad)
        ];
      }
      spine.push({
        pos: pos,
        srcY: srcY,
        angDeg: angDeg,
        up: fr.up,
        fwd: fr.fwd,
        right: fr.right
      });
    }

    function spineAtRaw(arg) {
      let t;
      if (arg >= 0 && arg <= 1) {
        t = arg;
      } else {
        t = clamp((yC - num(arg, yC)) / spanY, 0, 1);
      }
      const idxF = t * (spine.length - 1);
      const i0 = Math.floor(idxF);
      const i1 = Math.min(spine.length - 1, i0 + 1);
      const f = idxF - i0;
      const a = spine[i0];
      const b = spine[i1];
      const angDeg = lerp(a.angDeg, b.angDeg, f);
      const fr = frameFromAng(angDeg);
      return {
        pos: [
          lerp(a.pos[0], b.pos[0], f),
          lerp(a.pos[1], b.pos[1], f),
          lerp(a.pos[2], b.pos[2], f)
        ],
        srcY: lerp(a.srcY, b.srcY, f),
        angDeg: angDeg,
        up: fr.up,
        fwd: fr.fwd,
        right: fr.right
      };
    }

    const pelvisRaw = spineAtRaw(yC);
    const shNodeRaw = spineAtRaw(shY);
    const neckBaseRaw = spineAtRaw(torsoTop);

    const wHip = typeof rig.torsoWidthAt === 'function' ? num(rig.torsoWidthAt(yH), 16) : 16;
    const legCenterX = Math.max(gap + thighR0 * 0.90, wHip - thighR0 * 0.94);
    const thighLen = Math.max(18, yK - yC + 2);
    const shinLen = Math.max(18, yAnk - yK);
    const footDrop = Math.max(4, grd - yAnk);

    function makeLeg(idx) {
      const sideK = idx === 0 ? -1 : 1;
      const hipPos = [
        sideK * legCenterX,
        pelvisRaw.pos[1] + 2,
        pelvisRaw.pos[2] + 1
      ];
      const tDeg = P0.hip ? num(P0.hip[idx], 0) : 0;
      const bDeg = P0.hipB ? num(P0.hipB[idx], 0) : 0;
      const knDeg = P0.kn ? num(P0.kn[idx], 0) : 0;
      const ankDeg = P0.ank ? num(P0.ank[idx], 0) : 0;
      const kDeg = tDeg - knDeg;

      const tDir = limbDir(sideK, tDeg, bDeg);
      const kneePos = vAdd(hipPos, vScale(tDir, thighLen));
      const sDir = limbDir(sideK, kDeg, bDeg * 0.85);
      const anklePos = vAdd(kneePos, vScale(sDir, shinLen));

      return {
        hip: { pos: hipPos, sideK: sideK },
        knee: { pos: kneePos, sideK: sideK },
        ankle: { pos: anklePos, footDirDeg: kDeg + ankDeg, sideK: sideK }
      };
    }

    const legLData = makeLeg(0);
    const legRData = makeLeg(1);

    const upperArmLen = armLen * 0.50;
    const foreArmLen = armLen * 0.50;

    function makeArm(idx) {
      const sideK = idx === 0 ? -1 : 1;
      const shPos = [
        sideK * shX,
        shNodeRaw.pos[1] - shNodeRaw.fwd[1] * (armR * 0.46),
        shNodeRaw.pos[2] - shNodeRaw.fwd[2] * (armR * 0.46)
      ];
      const uDeg = P0.armW ? num(P0.armW[idx], 0) : 0;
      let bDeg = P0.armB ? num(P0.armB[idx], 0) : 0;
      const elDeg = P0.el ? num(P0.el[idx], 0) : 0;
      const eDeg = uDeg + elDeg;

      // P.7: w staniu / lekkim ruchu ręce nie mogą przechodzić przez szersze biodra
      if (!isAllFours && Math.abs(uDeg) < 28 && Math.abs(tp) < 22) {
        const clearance = (wHip + armR * 1.15 + 2.5) - shX;
        if (clearance > 0) {
          const minAbd = (Math.asin(clamp(clearance / Math.max(20, armLen * 0.72), 0, 0.45)) * 180) / Math.PI;
          if (bDeg < minAbd) bDeg = minAbd;
        }
      }

      const uDir = limbDir(sideK, uDeg, bDeg);
      const elPos = vAdd(shPos, vScale(uDir, upperArmLen));
      const fDir = limbDir(sideK, eDeg, bDeg * 0.6);
      const wrPos = vAdd(elPos, vScale(fDir, foreArmLen));

      return {
        shoulder: {
          pos: shPos,
          up: shNodeRaw.up.slice(),
          fwd: shNodeRaw.fwd.slice(),
          right: shNodeRaw.right.slice(),
          sideK: sideK
        },
        elbow: { pos: elPos, dir: uDir, sideK: sideK },
        wrist: { pos: wrPos, dir: fDir, flatHand: isAllFours, sideK: sideK }
      };
    }

    const armLData = makeArm(0);
    const armRData = makeArm(1);

    // W pozie czworaka: kolana i dłonie muszą leżeć na tej samej płaszczyźnie podłogi.
    // Zamiast prostych rąk podnoszących kolana w powietrze, zginamy lekko łokcie (IK 2-odcinkowe)
    // tak, aby nadgarstki dosięgały dokładnie poziomu spodu kolan.
    if (isAllFours) {
      const kneeR = num(rig.kn, 7);
      const targetFloorY = Math.min(legLData.knee.pos[1], legRData.knee.pos[1]) - kneeR * 0.85;
      for (const arm of [armLData, armRData]) {
        const sh = arm.shoulder.pos;
        const wristFloorY = targetFloorY + 3.5;
        const dy = sh[1] - wristFloorY;
        const maxReach = Math.max(8, upperArmLen + foreArmLen - 1);
        const targetD = clamp(dy, 12, maxReach);
        const cosHalf = clamp(targetD / (upperArmLen + foreArmLen), 0.25, 0.999);
        const bendOff = Math.sqrt(Math.max(0, 1 - cosHalf * cosHalf)) * upperArmLen;
        // Łokieć cofnięty w -Z (naturalne ugięcie ludzkiego łokcia), dłoń bezpośrednio pod barkiem na podłodze
        arm.elbow.pos = [sh[0] + arm.shoulder.sideK * bendOff * 0.12, sh[1] - targetD * 0.5, sh[2] - bendOff];
        arm.wrist.pos = [sh[0], wristFloorY, sh[2] + 1.5];
      }
    }

    // Grounding: shift Y so lowest foot (or knees+hands in czworaka) rests at y = airLift
    const airLift = num(P0.airLift, 0);
    const kneeFloorY = Math.min(
      legLData.knee.pos[1] - num(rig.kn, 7) * 0.85,
      legRData.knee.pos[1] - num(rig.kn, 7) * 0.85
    );
    const minFootBottom = Math.min(
      legLData.ankle.pos[1] - (isAllFours ? footDrop * 0.65 : footDrop),
      legRData.ankle.pos[1] - (isAllFours ? footDrop * 0.65 : footDrop)
    );
    const minContactY = isAllFours
      ? Math.min(kneeFloorY, armLData.wrist.pos[1] - 3.5, armRData.wrist.pos[1] - 3.5)
      : minFootBottom;
    const groundShiftY = -minContactY + airLift;

    function shiftY(pt) {
      pt[1] += groundShiftY;
    }

    for (let i = 0; i < spine.length; i++) shiftY(spine[i].pos);
    shiftY(legLData.hip.pos); shiftY(legLData.knee.pos); shiftY(legLData.ankle.pos);
    shiftY(legRData.hip.pos); shiftY(legRData.knee.pos); shiftY(legRData.ankle.pos);
    shiftY(armLData.shoulder.pos); shiftY(armLData.elbow.pos); shiftY(armLData.wrist.pos);
    shiftY(armRData.shoulder.pos); shiftY(armRData.elbow.pos); shiftY(armRData.wrist.pos);

    const pelvis = spineAtRaw(yC);
    const waist = spineAtRaw(yW);
    const chestBase = spineAtRaw(yA);
    const neckBase = spineAtRaw(torsoTop);

    const frontDepth = typeof rig.torsoFrontAt === 'function' ? num(rig.torsoFrontAt(yA), 12) : 12;
    const chest = {
      pos: chestBase.pos,
      up: chestBase.up,
      fwd: chestBase.fwd,
      right: chestBase.right,
      angDeg: chestBase.angDeg,
      srcY: yA,
      frontDepth: frontDepth
    };

    // Head anchor
    const headAngDeg = neckBase.angDeg + gp;
    const headFr = frameFromAng(headAngDeg);
    const headDist = Math.max(headH * 0.65, torsoTop - headCY);
    const neckRise = Math.max(4, headDist - headH * 0.55);
    const neckJoin = vAdd(neckBase.pos, vScale(neckBase.up, neckRise));
    const headPos = vAdd(neckJoin, vScale(headFr.up, headH * 0.55));
    const hairBackAngDeg = headAngDeg > 35
      ? lerp(headAngDeg * 0.4, 0, sstep(35, 75, headAngDeg))
      : headAngDeg * 0.45;

    const headCenter = {
      pos: headPos,
      up: headFr.up,
      fwd: headFr.fwd,
      right: headFr.right,
      angDeg: headAngDeg,
      hairBackAngDeg: hairBackAngDeg
    };

    // Bust anchors
    const bustYOff = num(rig.bustY, 0);
    const chestOrigin = vSub(
      vAdd(chest.pos, vScale(chest.fwd, frontDepth)),
      vScale(chest.up, bustYOff)
    );
    const isGravity = tp >= 45;

    function makeBustBase(sideK) {
      const spec = typeof E2.computeBreastSpec === 'function' ? E2.computeBreastSpec(rig, sideK) : null;
      const wA = typeof rig.torsoWidthAt === 'function' ? num(rig.torsoWidthAt(yA), 16) : 16;
      const centerSep = spec && Number.isFinite(spec.centerSep)
        ? spec.centerSep
        : wA * 0.42 + num(rig.bustSpread, 0) * 3;
      const pos = vSub(
        vAdd(chestOrigin, vScale(chest.right, sideK * centerSep)),
        vScale(chest.fwd, 1.5)
      );
      const maxOuterHalfW = Math.max(6, shX - armR * 0.85 - centerSep);
      return {
        pos: pos,
        chestOrigin: chestOrigin.slice(),
        right: chest.right.slice(),
        up: chest.up.slice(),
        fwd: chest.fwd.slice(),
        sideK: sideK,
        frontDepth: frontDepth,
        isGravity: isGravity,
        maxOuterHalfW: maxOuterHalfW
      };
    }

    // Bench for 'lawa'
    let bench = null;
    if (poseKey === 'lawa') {
      const buttBack = typeof rig.torsoBackAt === 'function' ? num(rig.torsoBackAt(num(rig.yButt, yH), poseButtK), 14) : 14;
      const yTop = Math.min(legLData.hip.pos[1], legRData.hip.pos[1]) - thighR0 * 0.85;
      const zBack = pelvis.pos[2] - buttBack - 4;
      const zFront = Math.max(legLData.knee.pos[2], legRData.knee.pos[2]) - 4;
      const halfW = Math.max(30, wHip + 18);
      bench = { yTop: yTop, zBack: zBack, zFront: zFront, halfW: halfW };
    }

    const anchors = {
      pelvis: pelvis,
      waist: waist,
      chest: chest,
      neckBase: neckBase,
      headCenter: headCenter,
      shoulderL: armLData.shoulder,
      shoulderR: armRData.shoulder,
      elbowL: armLData.elbow,
      elbowR: armRData.elbow,
      wristL: armLData.wrist,
      wristR: armRData.wrist,
      hipL: legLData.hip,
      hipR: legRData.hip,
      kneeL: legLData.knee,
      kneeR: legRData.knee,
      ankleL: legLData.ankle,
      ankleR: legRData.ankle,
      bustBaseL: makeBustBase(-1),
      bustBaseR: makeBustBase(1)
    };

    function localToWorld(a, b, c, d) {
      let anchor, lx, ly, lz;
      if (Array.isArray(a)) {
        lx = num(a[0], 0);
        ly = num(a[1], 0);
        lz = num(a[2], 0);
        if (typeof b === 'number') anchor = spineAtRaw(b);
        else if (typeof b === 'string') anchor = anchors[b] || pelvis;
        else anchor = b || pelvis;
      } else {
        if (typeof a === 'number') anchor = spineAtRaw(a);
        else if (typeof a === 'string') anchor = anchors[a] || pelvis;
        else anchor = a || pelvis;
        lx = num(b, 0);
        ly = num(c, 0);
        lz = num(d, 0);
      }
      const r = anchor.right || [1, 0, 0];
      const u = anchor.up || [0, 1, 0];
      const f = anchor.fwd || [0, 0, 1];
      const p = anchor.pos || [0, 0, 0];
      return [
        p[0] + r[0] * lx + u[0] * ly + f[0] * lz,
        p[1] + r[1] * lx + u[1] * ly + f[1] * lz,
        p[2] + r[2] * lx + u[2] * ly + f[2] * lz
      ];
    }

    return {
      rig: rig,
      poseKey: poseKey,
      P0: P0,
      isAllFours: isAllFours,
      skin: skin,
      farSkin: farSkin,
      poseButtK: poseButtK,
      flexK: flexK,
      corr: corr,
      spine: spine,
      anchors: anchors,
      groundShiftY: groundShiftY,
      airLift: airLift,
      bench: bench,
      localToWorld: localToWorld,
      spineAt: spineAtRaw
    };
  }

  function defaultLoftRings(rings, opts) {
    const capStart = !opts || opts.capStart !== false;
    const capEnd = !opts || opts.capEnd !== false;
    const verts = [];
    const faces = [];
    if (!rings || rings.length < 2) return { verts: verts, faces: faces };

    const segCount = rings[0].length;
    const ringOffsets = [];

    for (let r = 0; r < rings.length; r++) {
      ringOffsets.push(verts.length);
      for (let j = 0; j < segCount; j++) {
        verts.push(rings[r][j]);
      }
    }

    for (let r = 0; r < rings.length - 1; r++) {
      const a0 = ringOffsets[r];
      const b0 = ringOffsets[r + 1];
      for (let j = 0; j < segCount; j++) {
        const j1 = (j + 1) % segCount;
        faces.push([a0 + j, b0 + j, b0 + j1, a0 + j1]);
      }
    }

    if (capStart) {
      const c = [0, 0, 0];
      for (let j = 0; j < segCount; j++) {
        c[0] += rings[0][j][0];
        c[1] += rings[0][j][1];
        c[2] += rings[0][j][2];
      }
      c[0] /= segCount; c[1] /= segCount; c[2] /= segCount;
      const ci = verts.length;
      verts.push(c);
      const a0 = ringOffsets[0];
      for (let j = 0; j < segCount; j++) {
        const j1 = (j + 1) % segCount;
        faces.push([ci, a0 + j, a0 + j1]);
      }
    }

    if (capEnd) {
      const last = rings.length - 1;
      const c = [0, 0, 0];
      for (let j = 0; j < segCount; j++) {
        c[0] += rings[last][j][0];
        c[1] += rings[last][j][1];
        c[2] += rings[last][j][2];
      }
      c[0] /= segCount; c[1] /= segCount; c[2] /= segCount;
      const ci = verts.length;
      verts.push(c);
      const aLast = ringOffsets[last];
      for (let j = 0; j < segCount; j++) {
        const j1 = (j + 1) % segCount;
        faces.push([ci, aLast + j1, aLast + j]);
      }
    }

    return { verts: verts, faces: faces };
  }

  function makeBoxMesh(x0, x1, y0, y1, z0, z1, part, color, stroke) {
    const verts = [
      [x0, y0, z0],
      [x1, y0, z0],
      [x1, y1, z0],
      [x0, y1, z0],
      [x0, y0, z1],
      [x1, y0, z1],
      [x1, y1, z1],
      [x0, y1, z1]
    ];
    const faces = [
      [4, 5, 6, 7],
      [1, 0, 3, 2],
      [7, 6, 2, 3],
      [0, 1, 5, 4],
      [5, 1, 2, 6],
      [0, 4, 7, 3]
    ];
    return {
      part: part,
      color: color,
      stroke: stroke,
      verts: verts,
      faces: faces,
      flat: true,
      doubleSided: false,
      zBias: 0,
      opacity: 1
    };
  }

  function buildTorsoMeshes(rig, skeleton) {
    const skel = skeleton || buildSkeleton(rig, 'stoj');
    const E2 = window.EdytorV2 || {};
    const skin = (rig.C && rig.C.look && rig.C.look.skin) || skel.skin || '#e6b894';
    const stroke = '#221c16';

    const torsoTop = num(rig.torsoTop, 94);
    const yS = num(rig.yS, 102);
    const yA = num(rig.yA, 112);
    const yW = num(rig.yW, 130);
    const yBel = num(rig.yBel, 138);
    const yH = num(rig.yH, 146);
    const yButt = num(rig.yButt, 152);
    const yC = num(rig.yC, 160);
    const nw = num(rig.nw, 7);
    const headH = num(rig.headH, 34);

    const corr = skel.corr || getCorrFactors(E2, rig);
    const flexK = num(skel.flexK, 0);
    const poseButtK = num(skel.poseButtK, 1);

    // Ordered from crotch (yC) upward to torsoTop (descending 2D Y)
    const rawY = [
      yC,
      lerp(yC, yButt, 0.55),
      yButt,
      yH,
      lerp(yH, yBel, 0.5),
      yBel,
      lerp(yBel, yW, 0.5),
      yW,
      lerp(yW, yA, 0.5),
      yA,
      lerp(yA, yS, 0.5),
      yS,
      lerp(yS, torsoTop, 0.55),
      torsoTop
    ].sort(function (a, b) { return b - a; });

    const yList = [];
    for (let i = 0; i < rawY.length; i++) {
      const y = clamp(rawY[i], torsoTop, yC);
      if (yList.length === 0 || yList[yList.length - 1] - y > 1.2) {
        yList.push(y);
      }
    }
    if (yList[yList.length - 1] > torsoTop + 0.5) yList.push(torsoTop);

    const SEG = 20;
    const rings = [];

    function ringFromFrame(center, right, fwd, rx, rzF, rzB, y2d, isCrotch) {
      const ring = [];
      const buttZone = y2d !== null
        ? Math.exp(-Math.pow((y2d - yButt) / Math.max(6, (yC - yH) * 0.55), 2))
        : 0;
      const lumbarZone = y2d !== null
        ? Math.exp(-Math.pow((y2d - lerp(yW, yH, 0.42)) / Math.max(6, (yH - yW) * 0.5), 2))
        : 0;
      const rzBeff = Math.max(2, rzB + flexK * lumbarZone * (1.5 - 2.8 * (corr.lumbarCorr - 1)));
      const crotchScale = isCrotch ? 0.58 : 1;

      for (let j = 0; j < SEG; j++) {
        const theta = (j / SEG) * Math.PI * 2;
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        const lx = rx * crotchScale * c;
        let lz;
        if (s >= 0) {
          lz = rzF * crotchScale * s;
        } else {
          const gluteShape = 1 + buttZone * (-s) * (
            0.14 * Math.sin(Math.PI * Math.min(1, Math.abs(c) * 1.4)) -
            0.10 * Math.pow(1 - Math.abs(c), 3)
          );
          lz = rzBeff * crotchScale * s * gluteShape;
        }
        ring.push([
          center[0] + right[0] * lx + fwd[0] * lz,
          center[1] + right[1] * lx + fwd[1] * lz,
          center[2] + right[2] * lx + fwd[2] * lz
        ]);
      }
      return ring;
    }

    for (let i = 0; i < yList.length; i++) {
      const y = yList[i];
      const node = skel.spineAt(y);
      const rx = Math.max(2.5, typeof rig.torsoWidthAt === 'function' ? num(rig.torsoWidthAt(y), 12) : 12);
      const rzF = Math.max(2.5, typeof rig.torsoFrontAt === 'function' ? num(rig.torsoFrontAt(y), 9) : 9);
      const rzB = Math.max(2.5, typeof rig.torsoBackAt === 'function' ? num(rig.torsoBackAt(y, poseButtK), 9) : 9);
      rings.push(ringFromFrame(node.pos, node.right, node.fwd, rx, rzF, rzB, y, i === 0));
    }

    // Neck rings up to headCenter.pos - headCenter.up * (headH * 0.55)
    const hc = skel.anchors.headCenter;
    const nb = skel.anchors.neckBase;
    const neckTopPos = vSub(hc.pos, vScale(hc.up, headH * 0.55));
    const rxTop = Math.max(2.5, nw * 0.92);
    const rzFTop = Math.max(2.5, nw * 0.88);
    const rzBTop = Math.max(2.5, nw * 0.95);
    const rxBase = Math.max(rxTop, typeof rig.torsoWidthAt === 'function' ? num(rig.torsoWidthAt(torsoTop), nw) : nw);
    const rzFBase = Math.max(rzFTop, typeof rig.torsoFrontAt === 'function' ? num(rig.torsoFrontAt(torsoTop), nw) : nw);
    const rzBBase = Math.max(rzBTop, typeof rig.torsoBackAt === 'function' ? num(rig.torsoBackAt(torsoTop, poseButtK), nw) : nw);

    const neckMidPos = [
      lerp(nb.pos[0], neckTopPos[0], 0.5),
      lerp(nb.pos[1], neckTopPos[1], 0.5),
      lerp(nb.pos[2], neckTopPos[2], 0.5)
    ];
    const midAng = lerp(nb.angDeg, hc.angDeg, 0.5);
    const midFr = frameFromAng(midAng);
    rings.push(ringFromFrame(
      neckMidPos,
      midFr.right,
      midFr.fwd,
      lerp(rxBase, rxTop, 0.55),
      lerp(rzFBase, rzFTop, 0.55),
      lerp(rzBBase, rzBTop, 0.55),
      null,
      false
    ));
    rings.push(ringFromFrame(neckTopPos, hc.right, hc.fwd, rxTop, rzFTop, rzBTop, null, false));

    const loftFn = typeof K3D.loftRings === 'function' ? K3D.loftRings : defaultLoftRings;
    let lofted = loftFn(rings, {
      capStart: true,
      capEnd: true,
      part: 'torso',
      color: skin,
      stroke: stroke
    });
    if (!lofted || !Array.isArray(lofted.verts) || !Array.isArray(lofted.faces) || lofted.verts.length === 0) {
      lofted = defaultLoftRings(rings, { capStart: true, capEnd: true });
    }

    const meshes = [{
      part: 'torso',
      color: skin,
      stroke: stroke,
      verts: lofted.verts,
      faces: lofted.faces,
      flat: false,
      doubleSided: false,
      zBias: 0,
      opacity: 1
    }];

    // Obłe pośladki 3D (gluteL / gluteR) — gładko łączą dół pleców/miednicy z tyłem ud
    // (eliminują prostokątny schodek na końcu tułowia w czworakach, staniu, kucaniu i pochyleniu)
    if (typeof K3D.makeEllipsoid === 'function') {
      const wHipG = Math.max(10, typeof rig.torsoWidthAt === 'function' ? num(rig.torsoWidthAt(yH), 16) : 16);
      const buttBackG = Math.max(6, typeof rig.torsoBackAt === 'function' ? num(rig.torsoBackAt(yButt, poseButtK), 12) : 12);
      const buttVal = num(rig.butt, num(rig.C && rig.C.body && rig.C.body.butt, 0.5));
      const buttSag = num(rig.buttSag, 0);
      const thighRG = num(rig.thighR0, 11);
      const buttNode = skel.spineAt(lerp(yButt, yC, 0.35));
      const pelNode = skel.anchors.pelvis;
      const rxG = Math.max(7, wHipG * 0.54);
      const ryG = Math.max(10, (yC - yH) * 0.90 + thighRG * 0.65);
      const rzG = Math.max(7, buttBackG * 0.62 + buttVal * 4.5);
      const cxOff = Math.max(4, wHipG * 0.36);
      const sagOff = buttSag * 5;
      // Łagodne cofnięcie kopuły w tył (-fwd) oraz w dół (-up) w głąb nasady ud
      for (const sideK of [-1, 1]) {
        const gLocal = K3D.makeEllipsoid(0, 0, 0, rxG, ryG, rzG, 14, 10, {
          part: sideK < 0 ? 'gluteL' : 'gluteR',
          color: skin,
          stroke: stroke
        });
        const baseNode = skel.isAllFours ? pelNode : buttNode;
        const cPos = [
          baseNode.pos[0] + baseNode.right[0] * (sideK * cxOff) - baseNode.up[0] * (ryG * 0.16 + sagOff) - baseNode.fwd[0] * (rzG * 0.52),
          baseNode.pos[1] + baseNode.right[1] * (sideK * cxOff) - baseNode.up[1] * (ryG * 0.16 + sagOff) - baseNode.fwd[1] * (rzG * 0.52),
          baseNode.pos[2] + baseNode.right[2] * (sideK * cxOff) - baseNode.up[2] * (ryG * 0.16 + sagOff) - baseNode.fwd[2] * (rzG * 0.52)
        ];
        // W czworakach lekko obróć oś elipsoidy w stronę uda, żeby łuk schodził gładko jak czerwona linia Arka
        const tilt = skel.isAllFours ? 0.55 : 0;
        const axU = [
          lerp(baseNode.up[0], 0, tilt),
          lerp(baseNode.up[1], 1, tilt),
          lerp(baseNode.up[2], 0, tilt)
        ];
        const ul = Math.hypot(axU[0], axU[1], axU[2]) || 1;
        axU[0] /= ul; axU[1] /= ul; axU[2] /= ul;
        const axR = baseNode.right;
        const axF = [
          axR[1] * axU[2] - axR[2] * axU[1],
          axR[2] * axU[0] - axR[0] * axU[2],
          axR[0] * axU[1] - axR[1] * axU[0]
        ];
        const vertsW = gLocal.verts.map(function (v) {
          return [
            cPos[0] + axR[0] * v[0] + axU[0] * v[1] + axF[0] * v[2],
            cPos[1] + axR[1] * v[0] + axU[1] * v[1] + axF[1] * v[2],
            cPos[2] + axR[2] * v[0] + axU[2] * v[1] + axF[2] * v[2]
          ];
        });
        meshes.push({
          part: sideK < 0 ? 'gluteL' : 'gluteR',
          color: skin,
          stroke: stroke,
          verts: vertsW,
          faces: gLocal.faces,
          flat: false,
          doubleSided: false,
          zBias: 0,
          opacity: 1
        });
      }
    }

    if (skel.bench) {
      const b = skel.bench;
      const yTop = num(b.yTop, 60);
      const zBack = num(b.zBack, -16);
      const zFront = Math.max(zBack + 10, num(b.zFront, 16));
      const halfW = num(b.halfW, 36);
      const plankThick = 5;
      meshes.push(makeBoxMesh(-halfW, halfW, yTop - plankThick, yTop, zBack, zFront, 'bench', '#7a5230', stroke));
      if (yTop - plankThick > 1) {
        const legW = 5;
        const legZ0 = zBack + 2;
        const legZ1 = Math.max(legZ0 + 4, zFront - 2);
        meshes.push(makeBoxMesh(-halfW + 3, -halfW + 3 + legW, 0, yTop - plankThick, legZ0, legZ1, 'bench', '#634124', stroke));
        meshes.push(makeBoxMesh(halfW - 3 - legW, halfW - 3, 0, yTop - plankThick, legZ0, legZ1, 'bench', '#634124', stroke));
      }
    }

    return meshes;
  }

  K3D.buildSkeleton = buildSkeleton;
  K3D.buildTorsoMeshes = buildTorsoMeshes;
  K3D.buildTorso = function (rig, poseKey, skel) {
    const s = skel || (poseKey && poseKey.spine ? poseKey : buildSkeleton(rig, poseKey));
    return buildTorsoMeshes(rig, s);
  };
})();
