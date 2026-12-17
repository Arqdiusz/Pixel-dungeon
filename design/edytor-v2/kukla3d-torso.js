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

  // ---- Stopa: wspólna geometria dla szkieletu (oparcie o podłogę) i siatki nogi (kukla3d-limbs.js) ----
  // footDirDeg: 0 = palce w przód, 90 = w dół, 180 = w tył (footFwd = [0, -sin, cos]).
  // Kąt goleni kDeg liczony jest od pionu w dół ku przodowi, więc sztywna stopa obraca się o -kDeg,
  // a ankDeg to zgięcie kostki względem goleni (ta sama konwencja co w 2D: fDir = kA + 90 - ank).
  // Uniesienie pięty (stopa na palcach): cała stopa obraca się palcami w dół, a palce zginają się
  // w stawie śródstopia z powrotem płasko (toeBend), więc stopa opiera się na palcach i śródstopiu.
  // Na czworaka: stopa na palcach jak na wzorcu (podeszwa w tył, palce podwinięte płasko na podłodze).
  const FOOT_HEEL_LIFT = { kucanie: 26, czworaka: 75 };
  const FOOT_BALL_F = 0.70;

  function footDims(rig) {
    const anR = num(rig.an, 4.4);
    const footLen = num(rig.footLen, 18);
    const footH = clamp(
      (Number.isFinite(rig.grd) && Number.isFinite(rig.yAnk)) ? (rig.grd - rig.yAnk) : anR * 1.6,
      Math.max(4, anR * 1.1),
      anR * 2.1
    );
    return { anR: anR, footLen: footLen, footH: footH };
  }

  // Punkt stopy w jej układzie: f = wzdłuż stopy od kostki, d = w stronę podeszwy.
  // Za śródstopiem (f > FOOT_BALL_F·footLen) palce obracają się o toeBendDeg wokół punktu podeszwy pod śródstopiem.
  function footPoint(anklePos, footFwd, footDown, toeBendDeg, dims, f, d) {
    const fb = FOOT_BALL_F * dims.footLen;
    if (!toeBendDeg || f <= fb) {
      return vAdd(anklePos, vAdd(vScale(footFwd, f), vScale(footDown, d)));
    }
    const t = (toeBendDeg * Math.PI) / 180;
    const ct = Math.cos(t);
    const st = Math.sin(t);
    const toeFwd = vSub(vScale(footFwd, ct), vScale(footDown, st));
    const toeDown = vAdd(vScale(footDown, ct), vScale(footFwd, st));
    const pivot = vAdd(anklePos, vAdd(vScale(footFwd, fb), vScale(footDown, dims.footH)));
    return vAdd(pivot, vAdd(vScale(toeFwd, f - fb), vScale(toeDown, d - dims.footH)));
  }

  // Długość ręki w kukle 3D (bark–nadgarstek). W 2D rig.armLen sięga 14 j. poniżej krocza, co w 3D (z dłonią)
  // daje za długie ręce; tu domyślnie nadgarstek na wysokości krocza, jak u człowieka.
  // Suwak C.body.armLen3d (0,85–1,15) mnoży tę długość; edytor 2D go nie używa.
  function armLen3D(rig) {
    const body = (rig && rig.C && rig.C.body) || {};
    const base = num(rig.yC, 160) - num(rig.shY, num(rig.yS, 102));
    const k = clamp(num(body.armLen3d, 1), 0.8, 1.2);
    return base > 20 ? base * k : num(rig.armLen, 76) * k;
  }

  K3D.armLen3D = armLen3D;
  K3D.footDims = footDims;
  K3D.footPoint = footPoint;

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

  // K1a (decyzja D1): kąty póz jak na arkuszach wzorcowych, tylko w kukle 3D.
  // POSES w engine.js i edytor 2D bez zmian; korekty użytkownika (rig.poseJoints) dodają się jak w 2D.
  // Na czworaka: tułów mniej pochylony (barki trochę wyżej niż biodra), proste ręce pionowo pod barkami,
  // głowa uniesiona, patrzy w przód.
  const POSE_3D_FIX = {
    czworaka: { tp: 55, gp: -47, armW: [0, 0], el: [0, 0], kn: [105, 105], ank: [-99, -99] }
  };

  function applyPose3DFix(p, rig, poseKey) {
    const fix = POSE_3D_FIX[poseKey];
    if (!fix) return p;
    const pj = rig && rig.poseJoints && typeof rig.poseJoints === 'object' && !Array.isArray(rig.poseJoints)
      ? rig.poseJoints
      : null;
    const out = Object.assign({}, p);
    for (const k of Object.keys(fix)) {
      const v = fix[k];
      const d = pj ? pj[k] : undefined;
      if (Array.isArray(v)) {
        out[k] = [
          v[0] + (Array.isArray(d) ? num(d[0], 0) : 0),
          v[1] + (Array.isArray(d) ? num(d[1], 0) : 0)
        ];
      } else {
        out[k] = v + num(d, 0);
      }
    }
    return out;
  }

  function resolvePoseSafe(E2, rig, poseKey) {
    if (typeof E2.resolvePose === 'function') {
      const p = E2.resolvePose(rig, poseKey);
      if (p) return applyPose3DFix(p, rig, poseKey);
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
    const isLying = Boolean(P0.lying);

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
    const armLen = armLen3D(rig);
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
    const flexK = isLying ? 0 : clamp((hipFlexDeg - 15) / 75, 0, 1);

    const corr = getCorrFactors(E2, rig);
    const poseButtK = clamp((1 + 0.16 * flexK) * (1 + (corr.buttCorr - 1) * (0.4 + 0.6 * flexK)), 0.4, 2.2);

    // Build 17-node spine from yC (t=0) to torsoTop (t=1)
    const N_SPINE = 17;
    const spanY = Math.max(1, yC - torsoTop);
    const spine = [];
    const ang0 = (Math.abs(tp) < 1 || isLying)
      ? tp
      : isAllFours
        ? tp + 22   // miednica pochylona do przodu (krzyż prawie poziomo), lędźwie wklęsłe aż do klatki
        : poseKey === 'schylanie'
          ? tp * 0.75
          : tp * 0.82;

    for (let i = 0; i < N_SPINE; i++) {
      const t = i / (N_SPINE - 1);
      const srcY = lerp(yC, torsoTop, t);
      const bellT = Math.sin(Math.PI * t);
      const angDeg = (Math.abs(tp) < 1 || isLying)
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

      const heelLift = isLying ? 0 : num(FOOT_HEEL_LIFT[poseKey], 0);
      return {
        hip: { pos: hipPos, sideK: sideK },
        knee: { pos: kneePos, sideK: sideK },
        ankle: {
          pos: anklePos,
          footDirDeg: isLying ? -82 : ankDeg - kDeg + heelLift,
          toeBendDeg: heelLift,
          sideK: sideK
        }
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
      if (!isAllFours && !isLying && Math.abs(uDeg) < 28 && Math.abs(tp) < 22) {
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
        // K1a: ręka prosta jak na arkuszu. Gdy bark jest niżej niż długość ręki, dłoń wysuwa się
        // przed bark (ręka lekko skośna), zamiast zginać łokieć w tył.
        const targetD = clamp(dy, 12, maxReach);
        const fwdOff = Math.sqrt(Math.max(0, maxReach * maxReach - targetD * targetD));
        arm.wrist.pos = [sh[0], wristFloorY, sh[2] + 1.5 + fwdOff];
        arm.elbow.pos = [
          sh[0],
          lerp(sh[1], wristFloorY, upperArmLen / (upperArmLen + foreArmLen)),
          lerp(sh[2], arm.wrist.pos[2], upperArmLen / (upperArmLen + foreArmLen))
        ];
      }
    }

    // Grounding: shift Y so lowest foot (or knees+hands in czworaka) rests at y = airLift
    const airLift = num(P0.airLift, 0);
    const kneeFloorY = Math.min(
      legLData.knee.pos[1] - num(rig.kn, 7) * 0.85,
      legRData.knee.pos[1] - num(rig.kn, 7) * 0.85
    );
    // Stopa na palcach (FOOT_HEEL_LIFT): podłogi dotyka najniższy punkt podeszwy (pięta, śródstopie, czubek palców).
    function soleBottomY(ankle) {
      const dims = footDims(rig);
      const fd = (ankle.footDirDeg * Math.PI) / 180;
      const fwd = [0, -Math.sin(fd), Math.cos(fd)];
      const down = [0, -Math.cos(fd), -Math.sin(fd)];
      let lo = Infinity;
      for (const fd2 of [[0, dims.footH], [FOOT_BALL_F * dims.footLen, dims.footH], [dims.footLen * 0.98, dims.footH * 0.92]]) {
        lo = Math.min(lo, footPoint(ankle.pos, fwd, down, ankle.toeBendDeg, dims, fd2[0], fd2[1])[1]);
      }
      return lo;
    }
    const minFootBottom = (!isLying && FOOT_HEEL_LIFT[poseKey])
      ? Math.min(soleBottomY(legLData.ankle), soleBottomY(legRData.ankle))
      : Math.min(
        legLData.ankle.pos[1] - (isAllFours ? footDrop * 0.65 : footDrop),
        legRData.ankle.pos[1] - (isAllFours ? footDrop * 0.65 : footDrop)
      );
    const minContactY = isAllFours
      ? Math.min(kneeFloorY, armLData.wrist.pos[1] - 3.5, armRData.wrist.pos[1] - 3.5, minFootBottom)
      : minFootBottom;
    // Leżenie na plecach: podłogi dotyka tył tułowia (lub pośladek), nie stopy.
    let lyingContactY = minContactY;
    if (isLying) {
      lyingContactY = Infinity;
      const yB = num(rig.yButt, yH);
      for (let i = 0; i < spine.length; i++) {
        const back = typeof rig.torsoBackAt === 'function' ? num(rig.torsoBackAt(spine[i].srcY, poseButtK), 12) : 12;
        lyingContactY = Math.min(lyingContactY, spine[i].pos[1] - back * 0.97);
      }
      const buttBackL = typeof rig.torsoBackAt === 'function' ? num(rig.torsoBackAt(yB, poseButtK), 14) : 14;
      lyingContactY = Math.min(lyingContactY, spine[0].pos[1] - buttBackL * 0.97);
    }
    const groundShiftY = -(isLying ? lyingContactY : minContactY) + airLift;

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
        if (typeof b === 'number') anchor = spineAtOut(b);
        else if (typeof b === 'string') anchor = anchors[b] || pelvis;
        else anchor = b || pelvis;
      } else {
        if (typeof a === 'number') anchor = spineAtOut(a);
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

    // P.19: leżenie na boku = leżenie na plecach obrócone wokół osi ciała (Z) o P0.roll stopni.
    // Obracamy gotowy szkielet (punkty i ramki kotwic), potem przesuwamy tak, by bok ciała i głowa dotykały podłogi.
    let spineAtOut = spineAtRaw;
    let sideShift = 0;
    const rollDeg = num(P0.roll, 0);
    if (isLying && rollDeg !== 0) {
      const ra = (rollDeg * Math.PI) / 180;
      const rc = Math.cos(ra);
      const rs = Math.sin(ra);
      const pivY = spine[0].pos[1];
      const rotV = function (v) { return [v[0] * rc - v[1] * rs, v[0] * rs + v[1] * rc, v[2]]; };
      const rotP = function (p) { const r = rotV([p[0], p[1] - pivY, p[2]]); return [r[0], r[1] + pivY, r[2]]; };
      const rotFrame = function (o) {
        if (o.pos) o.pos = rotP(o.pos);
        if (o.chestOrigin) o.chestOrigin = rotP(o.chestOrigin);
        for (const k of ['up', 'fwd', 'right', 'dir']) if (o[k]) o[k] = rotV(o[k]);
        return o;
      };
      for (let i = 0; i < spine.length; i++) rotFrame(spine[i]);
      const seen = new Set();
      for (const k of Object.keys(anchors)) {
        const an = anchors[k];
        if (seen.has(an)) continue;
        seen.add(an);
        rotFrame(an);
        if (an.footDirDeg !== undefined) {
          const fd = (an.footDirDeg * Math.PI) / 180;
          an.footFwdVec = rotV([0, -Math.sin(fd), Math.cos(fd)]);
        }
      }
      // Dół: bok tułowia, biodra i bok głowy.
      let minY = Infinity;
      for (let i = 0; i < spine.length; i++) {
        const hw = typeof rig.torsoWidthAt === 'function' ? num(rig.torsoWidthAt(spine[i].srcY), 14) : 14;
        minY = Math.min(minY, spine[i].pos[1] - Math.abs(spine[i].right[1]) * hw * 0.95);
      }
      minY = Math.min(minY, anchors.headCenter.pos[1] - headH * 0.5);
      sideShift = -minY + airLift;
      const shiftP = function (o) {
        if (o.pos) o.pos[1] += sideShift;
        if (o.chestOrigin) o.chestOrigin[1] += sideShift;
      };
      for (let i = 0; i < spine.length; i++) shiftP(spine[i]);
      seen.forEach(shiftP);
      spineAtOut = function (arg) {
        const o = spineAtRaw(arg);
        o.pos = rotP(o.pos);
        o.pos[1] += sideShift;
        o.up = rotV(o.up);
        o.fwd = rotV(o.fwd);
        o.right = rotV(o.right);
        return o;
      };
    }

    return {
      rig: rig,
      poseKey: poseKey,
      P0: P0,
      rollDeg: rollDeg,
      isAllFours: isAllFours,
      isLying: isLying,
      skin: skin,
      farSkin: farSkin,
      poseButtK: poseButtK,
      flexK: flexK,
      corr: corr,
      spine: spine,
      anchors: anchors,
      groundShiftY: groundShiftY + sideShift,
      airLift: airLift,
      bench: bench,
      localToWorld: localToWorld,
      spineAt: spineAtOut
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

    // P.3/P.4: pośladek jest częścią loftu miednicy (zamiast osobnych elipsoid).
    // Pod kroczem (y2d > yC) dokładamy pierścienie, które ciągną tył tułowia
    // dokładnie po torsoBackAt (kopuła pośladka z suwaków butt/buttPos/buttSag)
    // aż do fałdu pośladkowego, a przód chowają między udami.
    // P.6: w pozach ze zgiętym biodrem pośladek jest dłuższy (rozciąga się nad udem).
    // Kopuła na krzyżu przechodzi za biodro tylko przy mocno pochylonym tułowiu
    // (Pochylenie, Na czworaka); w Kucaniu tułów stoi prawie pionowo i pośladek zostaje z tyłu.
    // Na czworaka pochylenie liczymy po miednicy (pierwszy węzeł kręgosłupa), bo tułów jest wygięty w lędźwiach.
    const pitchDeg = skel.isAllFours && skel.spine && skel.spine[0]
      ? Math.max(Math.abs(num(skel.P0 && skel.P0.tp, 0)), Math.abs(num(skel.spine[0].angDeg, 0)))
      : Math.abs(num(skel.P0 && skel.P0.tp, 0));
    const pitchK = sstep(30, 75, pitchDeg) * flexK;
    // Na czworaka: pośladek wynika z miednicy i góry uda, nie zwisa po udzie jak balon (AF = 0 w innych pozach).
    const AF = skel.isAllFours ? 1 : 0;
    const extDrop = Math.max(8, 12 + num(rig.buttSag, 0) * 5) * (1 + 1.1 * pitchK * (1 - 0.55 * AF));
    const EXT_T = [1.0, 0.93, 0.84, 0.74, 0.63, 0.52, 0.41, 0.3, 0.19, 0.09];   // od najniższego (fałd) w górę, ułamek extDrop
    const SEG = 24;
    const rings = [];
    // Poprawka 1 (POPRAWKI-POZ): przy pochylonym tułowiu (Pochylenie, Na czworaka) kopuła pośladka leży
    // w pierścieniach pod kroczem, a pierścienie tułowia od krocza w górę to już grzbiet (krzyż).
    // Tam nie ma ani rowka, ani dwóch półkul pośladka: grzbiet jest gładki. 0 = stanie/kucanie, 1 = pochylenie.
    const cleftCut = Math.max(sstep(0.15, 0.6, pitchK), AF);

    function ringFromFrame(center, right, fwd, rx, rzF, rzB, y2d, extT) {
      const ring = [];
      const buttZone = y2d !== null
        ? Math.exp(-Math.pow((y2d - yButt) / Math.max(6, (yC - yH) * 0.55), 2))
        : 0;
      const lumbarZone = y2d !== null
        ? Math.exp(-Math.pow((y2d - lerp(yW, yH, 0.42)) / Math.max(6, (yH - yW) * 0.5), 2))
        : 0;
      const rzBeff = Math.max(2, rzB + (1 - AF) * flexK * lumbarZone * (1.5 - 2.8 * (corr.lumbarCorr - 1)));
      // extT: 0 = w kroczu i wyżej, 1 = na fałdzie pośladkowym (najniższy pierścień)
      const e = num(extT, 0);
      const frontK = 1 - 0.78 * (1 - 0.6 * pitchK) * sstep(0, 0.7, e);        // przód chowa się między udami
      const sideK2 = (1 - 0.22 * e * e) * (1 - 0.3 * pitchK * (1 - 0.6 * AF) * sstep(0.3, 1, e));   // boki schodzą do środka (przy pochyleniu bardziej: pośladek zwęża się ku udom)
      // Koniec bryły zaokrąglony jak półkula (bez płaskiego denka): od e = 0.55 promienie maleją po ćwiartce koła.
      const endU = clamp((e - lerp(0.55, 0.3, pitchK)) / lerp(0.45, 0.7, pitchK), 0, 1);
      // Przy pochylonym tułowiu koniec bryły też domykamy (prawie jak w staniu), żeby nie sterczał z tyłu uda jak płaski klocek.
      const roundK = lerp(Math.max(0.22, Math.sqrt(1 - endU * endU)), 1, 0);
      const lowK = lerp(roundK, 1, AF);
      const cleftK = 0.16 + 0.20 * sstep(0, 1, e);         // rowek między pośladkami pogłębia się w dół

      for (let j = 0; j < SEG; j++) {
        const theta = (j / SEG) * Math.PI * 2;
        const c = Math.cos(theta);
        const s = Math.sin(theta);
        // Na czworaka od tyłu: pośladek szeroki i okrągły (najszerszy w połowie), każda półkula nad swoim udem,
        // zamiast zwężać się do kolan jak odwrócone serce.
        const wAF = (1 + 0.10 * Math.sin(Math.PI * clamp(e / 0.75, 0, 1))) * (1 - 0.12 * sstep(0.7, 1, e));
        const lx = AF > 0 ? rx * lerp(sideK2 * lerp(1, roundK, 0.75), wAF, AF) * c : rx * sideK2 * lerp(1, roundK, 0.75) * c;
        let lz;
        if (s >= 0) {
          lz = rzF * frontK * s;
        } else {
          const bz = Math.max(buttZone * (1 - cleftCut), sstep(0, 0.3, e));
          const lobeK = lerp(0.14, 0.22, AF);
          const cleftAF = lerp(cleftK, 0.18 + 0.42 * sstep(0, 1, e), AF);
          const gluteShape = 1 + bz * (-s) * (
            lobeK * Math.sin(Math.PI * Math.min(1, Math.abs(c) * 1.4)) -
            cleftAF * Math.pow(1 - Math.abs(c), lerp(3, 2.4, AF))
          );
          lz = rzBeff * lowK * s * gluteShape;
        }
        ring.push([
          center[0] + right[0] * lx + fwd[0] * lz,
          center[1] + right[1] * lx + fwd[1] * lz,
          center[2] + right[2] * lx + fwd[2] * lz
        ]);
      }
      return ring;
    }

    const backAt = function (y) {
      return typeof rig.torsoBackAt === 'function' ? num(rig.torsoBackAt(y, poseButtK), 9) : 9;
    };
    // P.6: przy zgiętym biodrze kopuła pośladka nie rośnie na krzyżu (garb),
    // tylko przechodzi do pierścieni pod kroczem, które patrzą w tył, za biodro
    // (jak w 2D: w Na czworaka tylko 22% kopuły zostaje na linii grzbietu).
    const bWaistRef = backAt(yW);
    const buttPeakY = yButt + num(rig.buttSag, 0) * 5;
    const buttPeak = backAt(buttPeakY);
    function sectionAt(y, extT) {
      let rzB = backAt(y);
      if (pitchK > 0) {
        if (extT === undefined) {
          const keep = 1 - lerp(0.3, 0.05, AF) * pitchK * sstep(yW, lerp(yW, yC, 0.6), y);
          rzB = bWaistRef + (rzB - bWaistRef) * keep;
        } else {
          const atC = bWaistRef + (backAt(yC) - bWaistRef) * (1 - lerp(0.3, 0.05, AF) * pitchK);
          const peak = Math.max(buttPeak, rzB) * 1.05;
          const thighBack = num(rig.thighR0, 12) * 0.95;
          const tPk = lerp(0.4, 0.22, AF);
          const bent = extT < tPk
            ? lerp(atC, peak, Math.sin(Math.PI * 0.5 * extT / tPk))
            : thighBack + (peak - thighBack) * Math.sqrt(Math.max(0, 1 - Math.pow((extT - tPk) / (1 - tPk), 2)));   // ćwiartka koła: obły łuk w tył uda, bez pionowej ścianki
          rzB = lerp(rzB, bent, pitchK);
        }
      }
      return {
        rx: Math.max(2.5, typeof rig.torsoWidthAt === 'function' ? num(rig.torsoWidthAt(y), 12) : 12),
        rzF: Math.max(2.5, typeof rig.torsoFrontAt === 'function' ? num(rig.torsoFrontAt(y), 9) : 9),
        rzB: Math.max(2.5, rzB)
      };
    }

    // Pierścienie pod kroczem: oś wychodzi z węzła yC wzdłuż -up kręgosłupa
    // i (P.6) skręca w płaszczyźnie YZ ku kierunkowi ud. Przy zgiętym biodrze
    // (Kucanie, Pochylenie, Na czworaka) tył pierścieni rozkłada się wachlarzem
    // w obłą kopułę za biodrem, która schodzi łukiem w tył uda, jak w 2D.
    const crotchNode = skel.spineAt(yC);
    const an = skel.anchors || {};
    // Tor osi: w staniu prosto wzdłuż -up; przy pochylonym tułowiu krzywa Béziera
    // od krocza (styczna -up, czyli w tył) do osi ud, więc kopuła za biodrem
    // schodzi długim łukiem C w tył uda zamiast kończyć się „ryjkiem”.
    const negUp = vScale(crotchNode.up, -1);
    let thighDir = negUp;
    let thighStart = crotchNode.pos;
    if (an.hipL && an.hipR && an.kneeL && an.kneeR) {
      const hipMid = vScale(vAdd(an.hipL.pos, an.hipR.pos), 0.5);
      const kneeMid = vScale(vAdd(an.kneeL.pos, an.kneeR.pos), 0.5);
      const td = vSub(kneeMid, hipMid);
      const tl = Math.hypot(td[0], td[1], td[2]);
      if (tl > 1e-3) thighDir = vScale(td, 1 / tl);
      thighStart = hipMid;
    }
    const P0b = crotchNode.pos;
    const P1b = vAdd(P0b, vScale(negUp, extDrop * 0.4));
    const pDir = thighDir;
    const P2b = vAdd([0, thighStart[1], thighStart[2]], vScale([0, pDir[1], pDir[2]], extDrop * 0.95));
    function pathAt(t) {
      const straight = vAdd(P0b, vScale(negUp, extDrop * t));
      const u = 1 - t;
      const bez = vAdd(vAdd(vScale(P0b, u * u), vScale(P1b, 2 * u * t)), vScale(P2b, t * t));
      return [straight[0], lerp(straight[1], bez[1], pitchK), lerp(straight[2], bez[2], pitchK)];
    }
    // Na czworaka: linia grzbietu z jednej krzywej (profil YZ) od łopatek przez dołek w krzyżu,
    // szczyt pośladka nad biodrem, tył pośladka, aż do tyłu uda. Tył każdego pierścienia
    // (rzB) sięga dokładnie do tej krzywej, więc grzbiet i pośladek są jedną bryłą, bez garbu i bez „piłki”.
    let dorsal = null;
    let cheekSpec = null;
    if (AF > 0 && an.hipL && an.hipR) {
      const thighR = num(rig.thighR0, 12);
      const thighLen = Math.max(18, num(rig.yK, 214) - yC + 2);
      const H = [0, thighStart[1], thighStart[2]];
      const back = function (y) {
        const nd = skel.spineAt(y);
        const b = backAt(y);
        return [0, nd.pos[1] - nd.fwd[1] * b, nd.pos[2] - nd.fwd[2] * b];
      };
      const bC = backAt(yC);
      const bPk = Math.max(buttPeak, bC);
      const dz = [0, thighDir[1], thighDir[2]];   // oś uda (w dół)
      const bz = [0, dz[2], -dz[1]];               // prostopadle do uda, w przód
      // Grzbiet: od karku prosto do szczytu pośladka, z łagodnym dołkiem w krzyżu (bez garbu na łopatkach).
      const N0 = back(torsoTop);
      const Bt = [0, H[1] + bC * 1.05, H[2] - bPk * 0.30];             // szczyt pośladka nad biodrem
      const L = [0, Bt[1] - N0[1], Bt[2] - N0[2]];
      const Ll = Math.hypot(L[1], L[2]) || 1;
      const inward = [0, -L[2] / Ll, L[1] / Ll];                          // prostopadle do linii grzbietu
      const inwardK = inward[1] > 0 ? -1 : 1;                             // w stronę ciała (w dół)
      const sag = Ll * 0.07;
      const pts = [N0];
      for (const f of [0.2, 0.4, 0.58, 0.72, 0.86]) {
        const w = Math.sin(Math.PI * Math.pow(f, 1.4)) * sag;
        pts.push([0, lerp(N0[1], Bt[1], f) + inward[1] * inwardK * w, lerp(N0[2], Bt[2], f) + inward[2] * inwardK * w]);
      }
      pts.push(
        Bt,
        [0, H[1] + bC * 0.55, H[2] - bPk * 0.62],
        [0, H[1] + bC * 0.05, H[2] - bPk * 0.70],                       // rdzeń miednicy (półkule pośladka są osobno)
        vAdd(vAdd(H, vScale(dz, thighLen * 0.22)), vScale(bz, -thighR * 0.95)),
        vAdd(vAdd(H, vScale(dz, thighLen * 0.32)), vScale(bz, -thighR * 0.90)),
        vAdd(vAdd(H, vScale(dz, thighLen * 0.48)), vScale(bz, -thighR * 0.98)),   // tył uda
        vAdd(vAdd(H, vScale(dz, thighLen * 0.75)), vScale(bz, -thighR * 0.90))
      );
      // Catmull-Rom: gładka łamana gęsto próbkowana
      dorsal = [];
      for (let i = 0; i + 1 < pts.length; i++) {
        const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
        for (let k = 0; k < 8; k++) {
          const u = k / 8, u2 = u * u, u3 = u2 * u;
          const f = function (a, b, c, d) { return 0.5 * (2 * b + (-a + c) * u + (2 * a - 5 * b + 4 * c - d) * u2 + (-a + 3 * b - 3 * c + d) * u3); };
          dorsal.push([0, f(p0[1], p1[1], p2[1], p3[1]), f(p0[2], p1[2], p2[2], p3[2])]);
        }
      }
      dorsal.push(pts[pts.length - 1]);
      cheekSpec = { H: H, bC: bC, bPk: bPk, thighR: thighR, Bt: Bt };
    }
    // Odległość od środka pierścienia do krzywej grzbietu wzdłuż -fwd (tył pierścienia); null = brak przecięcia.
    function dorsalDist(c, fwd) {
      if (!dorsal) return null;
      const dy = -fwd[1], dzz = -fwd[2];
      let best = null;
      for (let i = 0; i + 1 < dorsal.length; i++) {
        const a = dorsal[i], b = dorsal[i + 1];
        const ey = b[1] - a[1], ez = b[2] - a[2];
        const den = dy * ez - dzz * ey;
        if (Math.abs(den) < 1e-9) continue;
        const wy = a[1] - c[1], wz = a[2] - c[2];
        const t = (wy * ez - wz * ey) / den;
        const u = (wy * dzz - wz * dy) / den;
        if (t > 0.5 && u >= 0 && u <= 1 && (best === null || t < best)) best = t;
      }
      return best;
    }
    const extUp = EXT_T.slice().reverse();      // od krocza w dół
    const extRings = [];
    for (let k = 0; k < extUp.length; k++) {
      const t = extUp[k];
      const pos = pathAt(t);
      const pa = pathAt(Math.max(0, t - 0.04));
      const pb = pathAt(Math.min(1, t + 0.04));
      let dir = vSub(pb, pa);
      const dl = Math.hypot(dir[1], dir[2]) || 1;
      dir = [0, dir[1] / dl, dir[2] / dl];
      const up = [0, -dir[1], -dir[2]];
      const fwd = [0, -up[2], up[1]];        // right × up, right = +X
      const y = yC + extDrop * t / (1 + 1.1 * pitchK);
      const sec = sectionAt(y, t);
      const dd = dorsalDist(pos, fwd);
      if (dd !== null) sec.rzB = lerp(sec.rzB, dd, AF);
      extRings.push(ringFromFrame(pos, crotchNode.right, fwd, sec.rx, sec.rzF, sec.rzB, y, t));
    }
    for (let k = extRings.length - 1; k >= 0; k--) rings.push(extRings[k]);

    // Rowek między pośladkami: pionowa linia tuszu na środku tyłu (theta = 270°)
    // od fałdu pośladkowego do kości krzyżowej. Pierścienie loftu leżą w verts po kolei.
    // Przy pochyleniu (cleftCut) rowek kończy się na szczycie kopuły i nie przechodzi kreską na grzbiet.
    const cleftJ = Math.round(SEG * 0.75);
    const cleftTopY = lerp(lerp(num(rig.yH, yH), yW, 0.25), yC - 0.5, cleftCut);
    const cleftRings = [];
    for (let k = 0; k < EXT_T.length; k++) cleftRings.push(k);
    for (let i = 0; i < yList.length; i++) {
      const y = yList[i];
      if (y >= cleftTopY) cleftRings.push(EXT_T.length + i);
      const node = skel.spineAt(y);
      const sec = sectionAt(y);
      const dd = dorsalDist(node.pos, node.fwd);
      if (dd !== null) sec.rzB = lerp(sec.rzB, dd, AF);
      rings.push(ringFromFrame(node.pos, node.right, node.fwd, sec.rx, sec.rzF, sec.rzB, y, 0));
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
      0
    ));
    rings.push(ringFromFrame(neckTopPos, hc.right, hc.fwd, rxTop, rzFTop, rzBTop, null, 0));

    const loftFn = typeof K3D.loftRings === 'function' ? K3D.loftRings : defaultLoftRings;
    const Q = typeof K3D.getMeshQuality === 'function' ? K3D.getMeshQuality() : 1;
    const loftRingsIn = Q > 1 ? K3D.refineRings(rings, Q) : rings;
    const SEGQ = SEG * Q;
    let lofted = loftFn(loftRingsIn, {
      capStart: true,
      capEnd: true,
      part: 'torso',
      color: skin,
      stroke: stroke
    });
    if (!lofted || !Array.isArray(lofted.verts) || !Array.isArray(lofted.faces) || lofted.verts.length === 0) {
      lofted = defaultLoftRings(loftRingsIn, { capStart: true, capEnd: true });
    }

    const inkEdges = [];
    for (let k = 0; !cheekSpec && k + 1 < cleftRings.length; k++) {
      if (cleftRings[k + 1] !== cleftRings[k] + 1) break;
      for (let r = cleftRings[k] * Q; r < cleftRings[k + 1] * Q; r++) {
        inkEdges.push([r * SEGQ + cleftJ * Q, (r + 1) * SEGQ + cleftJ * Q]);
      }
    }

    const meshes = [{
      part: 'torso',
      inkEdges: inkEdges,
      color: skin,
      stroke: stroke,
      verts: lofted.verts,
      faces: lofted.faces,
      flat: false,
      doubleSided: false,
      zBias: 0,
      opacity: 1
    }];

    // Na czworaka: pośladek to dwie półkule, każda nad swoim udem. Ich obrys tworzy rowek między nimi
    // i fałd w miejscu przejścia w udo; góra półkul wtapia się w krzyż bez kreski (noInkVerts).
    if (cheekSpec) {
      const cs = cheekSpec;
      const wHipC = typeof rig.torsoWidthAt === 'function' ? num(rig.torsoWidthAt(yH), 16) : 16;
      const rxC = Math.max(wHipC * 0.56, cs.thighR * 1.05);
      const ryC = cs.bC * 1.05;
      const rzC = cs.bPk * 0.56;
      const cy = cs.H[1] - cs.bC * 0.08;
      const cz = cs.H[2] - cs.bPk * 0.46;
      const segU = 20 * Q, segV = 12 * Q;
      for (const sideK of [-1, 1]) {
        const cx = sideK * rxC * 0.80;
        const rs = [];
        const noInk = [];
        let vi = 0;
        rs.push([[cx, cy - ryC, cz]]); vi += 1;
        for (let iv = 1; iv < segV; iv++) {
          const phi = -Math.PI * 0.5 + (iv / segV) * Math.PI;
          const sp = Math.sin(phi), cp = Math.cos(phi);
          const ring = [];
          for (let iu = 0; iu < segU; iu++) {
            const th = (iu / segU) * Math.PI * 2;
            const lx = Math.cos(th), lz = -Math.sin(th);   // lz > 0: w przód (pod krzyż), lz < 0: w tył
            // Spód półkuli lekko spłaszczony i podwinięty ku udu (fałd), tył najbardziej wypukły.
            // Kształt brzoskwini: najszersza i najgłębsza poniżej środka, góra wąska i płytka (wtapia się w krzyż).
            const up = Math.max(0, sp);
            const wK = 1 - 0.28 * up * up;
            const dK = lz > 0 ? 1.25 : 1 - 0.45 * up * up;
            const pt = [cx + rxC * cp * lx * wK, cy + ryC * sp, cz + rzC * cp * lz * dK];
            ring.push(pt);
            // bez kreski: góra i przód (tam, gdzie półkula wchodzi w krzyż i miednicę)
            if (sp > -0.15 && (lz > -0.35 || sp > 0.55)) noInk.push(vi);
            vi++;
          }
          rs.push(ring);
        }
        rs.push([[cx, cy + ryC, cz]]); noInk.push(vi);
        const m = loftFn(rs, { capStart: false, capEnd: false, part: 'butt', color: skin, stroke: stroke });
        if (m && Array.isArray(m.verts) && m.verts.length) {
          meshes.push({
            part: 'butt',
            color: skin,
            stroke: stroke,
            verts: m.verts,
            faces: m.faces,
            noInkVerts: noInk,
            flat: false,
            doubleSided: false,
            zBias: 0,
            opacity: 1
          });
        }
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
  // P.20: leżenie. Ciało nie jest sztywne: dół kukły (plecy, pośladki, bok, głowa, dolna pierś) zapada się o `depth`
  // i zostaje spłaszczony na podłodze (y = 0), więc przy kontakcie robi się płaska, szersza plama.
  K3D.pressToFloor = function (meshes, depth) {
    const d = num(depth, 3.5);
    for (const m of meshes || []) {
      if (!m || !Array.isArray(m.verts)) continue;
      for (const v of m.verts) {
        if (v[1] < d) v[1] = v[1] - d < 0 ? 0 : v[1] - d;
        else v[1] -= d;
      }
    }
    return meshes;
  };

  K3D.buildTorso = function (rig, poseKey, skel) {
    const s = skel || (poseKey && poseKey.spine ? poseKey : buildSkeleton(rig, poseKey));
    return buildTorsoMeshes(rig, s);
  };
})();
