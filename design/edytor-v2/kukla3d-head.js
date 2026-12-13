(function () {
  'use strict';

  var K3D = (window.Kukla3D = window.Kukla3D || {});

  function num(v, def) {
    return typeof v === 'number' && Number.isFinite(v) ? v : def;
  }

  function sstep(e0, e1, x) {
    var t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0 || 1)));
    return t * t * (3 - 2 * t);
  }

  function clamp(v, lo, hi) {
    return Math.max(lo, Math.min(hi, v));
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function norm3(v, fallback) {
    var len = Math.hypot(v[0], v[1], v[2]);
    if (!Number.isFinite(len) || len < 1e-6) return fallback;
    return [v[0] / len, v[1] / len, v[2] / len];
  }

  function vec3Ok(v) {
    return (
      Array.isArray(v) &&
      v.length >= 3 &&
      Number.isFinite(v[0]) &&
      Number.isFinite(v[1]) &&
      Number.isFinite(v[2])
    );
  }

  function basisFromAng(angDeg) {
    var a = (num(angDeg, 0) * Math.PI) / 180;
    var c = Math.cos(a);
    var s = Math.sin(a);
    return {
      right: [1, 0, 0],
      up: [0, c, s],
      fwd: [0, -s, c]
    };
  }

  function normalizeAnchor(anchor, fallbackPos, fallbackAng) {
    var ang = anchor && Number.isFinite(anchor.angDeg) ? anchor.angDeg : fallbackAng;
    var b = basisFromAng(ang);
    return {
      pos: vec3Ok(anchor && anchor.pos)
        ? [anchor.pos[0], anchor.pos[1], anchor.pos[2]]
        : [fallbackPos[0], fallbackPos[1], fallbackPos[2]],
      right: vec3Ok(anchor && anchor.right)
        ? norm3(anchor.right, b.right)
        : b.right,
      up: vec3Ok(anchor && anchor.up)
        ? norm3(anchor.up, b.up)
        : b.up,
      fwd: vec3Ok(anchor && anchor.fwd)
        ? norm3(anchor.fwd, b.fwd)
        : b.fwd,
      angDeg: num(ang, 0),
      hairBackAngDeg:
        anchor && Number.isFinite(anchor.hairBackAngDeg)
          ? anchor.hairBackAngDeg
          : null
    };
  }

  function toWorld(anchor, lx, ly, lz) {
    var x = num(lx, 0);
    var y = num(ly, 0);
    var z = num(lz, 0);
    return [
      anchor.pos[0] + anchor.right[0] * x + anchor.up[0] * y + anchor.fwd[0] * z,
      anchor.pos[1] + anchor.right[1] * x + anchor.up[1] * y + anchor.fwd[1] * z,
      anchor.pos[2] + anchor.right[2] * x + anchor.up[2] * y + anchor.fwd[2] * z
    ];
  }

  function buildEllipsoidMesh(anchor, cx, cy, cz, rx, ry, rz, opts) {
    var o = opts || {};
    var Qm = typeof K3D.getMeshQuality === 'function' ? K3D.getMeshQuality() : 1;
    if (num(o.uSegs, 12) < 12) Qm = 1;   // drobne rysy twarzy zostają bez zmian
    var uSegs = Math.max(6, Math.round(num(o.uSegs, 12))) * Qm;
    var vSegs = Math.max(3, Math.round(num(o.vSegs, 8))) * Qm;
    var deform = typeof o.deform === 'function' ? o.deform : null;
    var verts = [];
    var faces = [];

    function pushPt(lx, ly, lz, sinLat, cosLat, cosLon, sinLon) {
      var p = deform
        ? deform(lx, ly, lz, sinLat, cosLat, cosLon, sinLon)
        : [lx, ly, lz];
      verts.push(toWorld(anchor, cx + p[0], cy + p[1], cz + p[2]));
    }

    pushPt(0, -ry, 0, -1, 0, 1, 0);
    for (var iv = 1; iv < vSegs; iv++) {
      var lat = -Math.PI / 2 + (iv / vSegs) * Math.PI;
      var sinLat = Math.sin(lat);
      var cosLat = Math.cos(lat);
      for (var iu = 0; iu < uSegs; iu++) {
        var lon = (iu / uSegs) * Math.PI * 2;
        var cosLon = Math.cos(lon);
        var sinLon = Math.sin(lon);
        pushPt(
          rx * cosLat * cosLon,
          ry * sinLat,
          rz * cosLat * sinLon,
          sinLat,
          cosLat,
          cosLon,
          sinLon
        );
      }
    }
    var topIdx = verts.length;
    pushPt(0, ry, 0, 1, 0, 1, 0);

    for (var i = 0; i < uSegs; i++) {
      var iNext = (i + 1) % uSegs;
      faces.push([0, 1 + i, 1 + iNext]);
    }

    for (var ir = 0; ir < vSegs - 2; ir++) {
      var b0 = 1 + ir * uSegs;
      var b1 = 1 + (ir + 1) * uSegs;
      for (var j = 0; j < uSegs; j++) {
        var jNext = (j + 1) % uSegs;
        faces.push([b0 + j, b1 + j, b1 + jNext, b0 + jNext]);
      }
    }

    var lastBase = 1 + (vSegs - 2) * uSegs;
    for (var k = 0; k < uSegs; k++) {
      var kNext = (k + 1) % uSegs;
      faces.push([topIdx, lastBase + kNext, lastBase + k]);
    }

    return {
      part: o.part || 'head',
      color: o.color || '#e6b894',
      stroke: o.stroke !== undefined ? o.stroke : '#221c16',
      verts: verts,
      faces: faces,
      flat: !!o.flat,
      doubleSided: !!o.doubleSided,
      zBias: num(o.zBias, 0),
      opacity: num(o.opacity, 1)
    };
  }

  function buildLoftMesh(rings, uSegs, opts) {
    var o = opts || {};
    var segs = Math.max(6, Math.round(num(uSegs, 12))) * (typeof K3D.getMeshQuality === 'function' ? K3D.getMeshQuality() : 1);
    var verts = [];
    var faces = [];

    for (var ir = 0; ir < rings.length; ir++) {
      var r = rings[ir];
      for (var iu = 0; iu < segs; iu++) {
        var lon = (iu / segs) * Math.PI * 2;
        var cosLon = Math.cos(lon);
        var sinLon = Math.sin(lon);
        var dx = r.rx * cosLon;
        var dz = (sinLon >= 0 ? r.rzFront : r.rzBack) * sinLon;
        verts.push([
          r.pos[0] + r.right[0] * dx + r.fwd[0] * dz,
          r.pos[1] + r.right[1] * dx + r.fwd[1] * dz,
          r.pos[2] + r.right[2] * dx + r.fwd[2] * dz
        ]);
      }
    }

    for (var rIdx = 0; rIdx < rings.length - 1; rIdx++) {
      var b0 = rIdx * segs;
      var b1 = (rIdx + 1) * segs;
      for (var j = 0; j < segs; j++) {
        var jNext = (j + 1) % segs;
        faces.push([b0 + j, b1 + j, b1 + jNext, b0 + jNext]);
      }
    }

    if (o.capBottom !== false && rings.length > 0) {
      var botIdx = verts.length;
      verts.push([rings[0].pos[0], rings[0].pos[1], rings[0].pos[2]]);
      for (var i = 0; i < segs; i++) {
        var iNext = (i + 1) % segs;
        faces.push([botIdx, i, iNext]);
      }
    }

    if (o.capTop !== false && rings.length > 0) {
      var topRing = rings[rings.length - 1];
      var lastBase = (rings.length - 1) * segs;
      var topIdx = verts.length;
      verts.push([topRing.pos[0], topRing.pos[1], topRing.pos[2]]);
      for (var k = 0; k < segs; k++) {
        var kNext = (k + 1) % segs;
        faces.push([topIdx, lastBase + kNext, lastBase + k]);
      }
    }

    return {
      part: o.part || 'neck',
      color: o.color || '#e6b894',
      stroke: o.stroke !== undefined ? o.stroke : '#221c16',
      verts: verts,
      faces: faces,
      flat: !!o.flat,
      doubleSided: !!o.doubleSided,
      zBias: num(o.zBias, 0),
      opacity: num(o.opacity, 1)
    };
  }

  function buildHeadMeshes(rig, skeleton) {
    var r = rig || {};
    var sk = skeleton || {};
    var C = r.C || {};
    var look = C.look || {};
    var face = C.face || {};

    var skin = sk.skin || look.skin || '#e6b894';
    var hairCol = look.hair || '#5a3a22';
    var eyeCol = face.eyeCol || '#3a4a5e';
    var fem = clamp(num(r.fem, 0.5), 0, 1);
    var lipCol = face.lipCol || (fem > 0.5 ? '#b85c5c' : '#9c6658');
    var stroke = '#221c16';

    var headW = Math.max(4, num(r.headW, 11.5));
    var headH = Math.max(5, num(r.headH, 14.5));
    var headD = headW * 1.02;
    var nw = Math.max(2, num(r.nw, headW * 0.48));
    var neckLen = Math.max(3, num(r.neckLen, 10));

    var P0 = sk.P0 || { tp: 0, gp: 0 };
    var tp = num(P0.tp, 0);
    var gp = num(P0.gp, 0);
    var headAng = tp + gp;

    var grd = num(r.grd, 278);
    var headY = grd - num(r.headCY, 70) + num(sk.groundShiftY, 0);
    var anchors = sk.anchors || {};
    var hc = normalizeAnchor(anchors.headCenter, [0, headY, 0], headAng);
    var nbFallback = [
      hc.pos[0] - hc.up[0] * (headH * 0.55 + neckLen),
      hc.pos[1] - hc.up[1] * (headH * 0.55 + neckLen),
      hc.pos[2] - hc.up[2] * (headH * 0.55 + neckLen)
    ];
    var nb = normalizeAnchor(anchors.neckBase, nbFallback, tp);

    var meshes = [];

    // 1. Szyja (od neckBase do podstawy głowy)
    var neckBot = [
      nb.pos[0] - nb.up[0] * 1.0,
      nb.pos[1] - nb.up[1] * 1.0,
      nb.pos[2] - nb.up[2] * 1.0
    ];
    var neckTop = toWorld(hc, 0, -headH * 0.44, 0);
    var neckRings = [];
    var neckSteps = [0, 0.35, 0.7, 1.0];
    for (var ni = 0; ni < neckSteps.length; ni++) {
      var nt = neckSteps[ni];
      var nRx = nw * lerp(1.06, 0.9, nt);
      var nRzF = nw * lerp(0.96, 0.86, nt);
      var nRzB = nw * lerp(1.02, 0.94, nt);
      neckRings.push({
        pos: [
          lerp(neckBot[0], neckTop[0], nt),
          lerp(neckBot[1], neckTop[1], nt),
          lerp(neckBot[2], neckTop[2], nt)
        ],
        right: norm3(
          [
            lerp(nb.right[0], hc.right[0], nt),
            lerp(nb.right[1], hc.right[1], nt),
            lerp(nb.right[2], hc.right[2], nt)
          ],
          [1, 0, 0]
        ),
        fwd: norm3(
          [
            lerp(nb.fwd[0], hc.fwd[0], nt),
            lerp(nb.fwd[1], hc.fwd[1], nt),
            lerp(nb.fwd[2], hc.fwd[2], nt)
          ],
          hc.fwd
        ),
        rx: nRx,
        rzFront: nRzF,
        rzBack: nRzB
      });
    }
    meshes.push(
      buildLoftMesh(neckRings, 12, {
        part: 'neck',
        color: skin,
        stroke: stroke
      })
    );

    // 2. Głowa (elipsoida w headCenter, obrócona zgodnie z P0.tp + P0.gp)
    var jawK = clamp(num(face.jaw, 0.5), 0, 1);
    var chinWK = clamp(num(face.chinW, 0.5), 0, 1);
    meshes.push(
      buildEllipsoidMesh(hc, 0, 0, 0, headW, headH, headD, {
        part: 'head',
        color: skin,
        stroke: stroke,
        uSegs: 14,
        vSegs: 8,
        deform: function (lx, ly, lz, sinLat, cosLat, cosLon, sinLon) {
          var sx = 1;
          var sz = 1;
          if (sinLat < 0) {
            var lowT = -sinLat;
            var jawScale = lerp(0.84, 1.0, jawK) * (1 - 0.08 * fem);
            var chinScale = lerp(0.68, 0.94, chinWK);
            sx = lerp(jawScale, chinScale, lowT * lowT);
            if (sinLon > 0) {
              sz = lerp(1.0, 0.94, lowT);
            }
          } else {
            sx = 1 + 0.03 * Math.sin(sinLat * Math.PI);
          }
          if (sinLon < 0 && sinLat > -0.45 && sinLat < 0.35) {
            sz = 1.05;
          }
          return [lx * sx, ly, lz * sz];
        }
      })
    );

    // 3. Rysy na froncie (+Z) i uszy po bokach (±X)
    var noseLen = clamp(num(face.noseLen, 0.5), 0, 1.4);
    var noseProj = (1.5 + noseLen * 1.4) * (headW / 11.5);
    meshes.push(
      buildEllipsoidMesh(
        hc,
        0,
        -headH * 0.08,
        headD * 0.94,
        headW * 0.12,
        headH * 0.17,
        noseProj,
        {
          part: 'face',
          color: skin,
          stroke: stroke,
          uSegs: 8,
          vSegs: 4,
          zBias: 0.25,
          deform: function (lx, ly, lz, sinLat) {
            var wK = sinLat < 0 ? 1.15 : lerp(1.0, 0.65, sinLat);
            var zK = sinLat < 0 ? 1.1 : lerp(1.0, 0.45, sinLat);
            return [lx * wK, ly, lz * zK];
          }
        }
      )
    );

    for (var s = -1; s <= 1; s += 2) {
      var eyeX = s * headW * 0.36;
      var eyeY = headH * 0.08;
      var eyeZ = headD * 0.87;
      meshes.push(
        buildEllipsoidMesh(
          hc,
          eyeX,
          eyeY,
          eyeZ,
          headW * 0.17,
          headH * 0.085,
          headD * 0.09,
          {
            part: 'face',
            color: '#f4f1ea',
            stroke: stroke,
            flat: true,
            uSegs: 8,
            vSegs: 4,
            zBias: 0.3
          }
        )
      );
      meshes.push(
        buildEllipsoidMesh(
          hc,
          eyeX,
          eyeY,
          eyeZ + headD * 0.055,
          headW * 0.085,
          headH * 0.075,
          headD * 0.05,
          {
            part: 'face',
            color: eyeCol,
            stroke: null,
            flat: true,
            uSegs: 8,
            vSegs: 4,
            zBias: 0.45
          }
        )
      );
      // Uszy (±X)
      meshes.push(
        buildEllipsoidMesh(
          hc,
          s * headW * 0.95,
          -headH * 0.02,
          -headD * 0.04,
          headW * 0.13,
          headH * 0.21,
          headD * 0.13,
          {
            part: 'face',
            color: skin,
            stroke: stroke,
            uSegs: 8,
            vSegs: 4,
            zBias: 0.1
          }
        )
      );
    }

    // Usta
    meshes.push(
      buildEllipsoidMesh(
        hc,
        0,
        -headH * 0.43,
        headD * 0.87,
        headW * 0.22,
        headH * 0.052,
        headD * 0.075,
        {
          part: 'face',
          color: lipCol,
          stroke: stroke,
          flat: true,
          uSegs: 8,
          vSegs: 4,
          zBias: 0.3
        }
      )
    );

    // 4. Włosy (góra i tył głowy, zawsze za karkiem/barkami) i zarost
    var style = look.style || 'short';
    if (style !== 'bald') {
      meshes.push(
        buildEllipsoidMesh(
          hc,
          0,
          headH * 0.18,
          -headD * 0.18,
          headW * 1.07,
          headH * 0.96,
          headD * 1.05,
          {
            part: 'hair',
            color: hairCol,
            stroke: stroke,
            uSegs: 12,
            vSegs: 7,
            zBias: 0.4,
            deform: function (lx, ly, lz, sinLat, cosLat, cosLon, sinLon) {
              if (sinLon > 0.05 && sinLat < 0.42) {
                var tuck = clamp((0.42 - sinLat) / 0.65, 0, 1);
                var zMax = lerp(headD * 0.82, -headD * 0.05, tuck);
                if (lz > zMax) lz = zMax;
              }
              return [lx, ly, lz];
            }
          }
        )
      );

      if (style === 'bun') {
        meshes.push(
          buildEllipsoidMesh(
            hc,
            0,
            headH * 0.22,
            -headD * 1.15,
            headW * 0.48,
            headH * 0.36,
            headD * 0.42,
            {
              part: 'hair',
              color: hairCol,
              stroke: stroke,
              uSegs: 10,
              vSegs: 5,
              zBias: 0.4
            }
          )
        );
      } else if (style === 'long' || style === 'wavy' || style === 'braid') {
        var backAng =
          hc.hairBackAngDeg !== null ? hc.hairBackAngDeg : Math.min(headAng, tp) - 6;
        var hb = basisFromAng(backAng);
        var backDir = norm3(
          [
            -hb.up[0] * 0.995 - hb.fwd[0] * 0.10,
            -hb.up[1] * 0.995 - hb.fwd[1] * 0.10,
            -hb.up[2] * 0.995 - hb.fwd[2] * 0.10
          ],
          [0, -0.995, -0.10]
        );
        // Poprawka: przy opuszczonej głowie (czworaka, pochylenie) włosy nie zwisają pionowo przed klatką
        // i nie zasłaniają piersi, tylko opadają skosem do tyłu, na kark i plecy.
        var hangK = sstep(35, 75, Math.max(headAng, tp));
        if (hangK > 0) {
          backDir = norm3(
            [backDir[0], lerp(backDir[1], -0.45, hangK), lerp(backDir[2], -0.89, hangK)],
            backDir
          );
        }
        var drapeOrigin = toWorld(hc, 0, -headH * 0.12, -headD * 0.54);
        var drapeLen =
          style === 'braid' ? neckLen + headH * 1.8 : neckLen + headH * 1.55;
        var nSegs = 5;
        var drapeRings = [];
        for (var di = nSegs - 1; di >= 0; di--) {
          var dt = di / (nSegs - 1);
          var dDist = drapeLen * dt;
          var rxD =
            style === 'braid'
              ? headW * lerp(0.36, 0.14, dt)
              : style === 'wavy'
                ? headW * (lerp(0.95, 1.12, dt) + 0.08 * Math.sin(dt * Math.PI * 3))
                : headW * lerp(0.95, 1.04, dt);
          var rzD =
            style === 'braid'
              ? headD * lerp(0.28, 0.12, dt)
              : headD * lerp(0.36, 0.22, dt);
          drapeRings.push({
            pos: [
              drapeOrigin[0] + backDir[0] * dDist,
              drapeOrigin[1] + backDir[1] * dDist,
              drapeOrigin[2] + backDir[2] * dDist
            ],
            right: hb.right,
            fwd: hb.fwd,
            rx: rxD,
            rzFront: rzD * 0.7,
            rzBack: rzD
          });
        }
        meshes.push(
          buildLoftMesh(drapeRings, 10, {
            part: 'hair',
            color: hairCol,
            stroke: stroke,
            zBias: 0.4
          })
        );
      }
    }

    if (look.beard === 'full') {
      meshes.push(
        buildEllipsoidMesh(
          hc,
          0,
          -headH * 0.62,
          headD * 0.28,
          headW * 0.86,
          headH * 0.46,
          headD * 0.76,
          {
            part: 'hair',
            color: hairCol,
            stroke: stroke,
            uSegs: 10,
            vSegs: 5,
            zBias: 0.25,
            deform: function (lx, ly, lz, sinLat, cosLat, cosLon, sinLon) {
              if (sinLon < -0.1) lz *= 0.4;
              return [lx, ly, lz];
            }
          }
        )
      );
    }

    return meshes;
  }

  function buildHead(rig, poseKey, skel) {
    var resolved =
      skel || (K3D.buildSkeleton ? K3D.buildSkeleton(rig, poseKey || 'stoi') : null);
    return buildHeadMeshes(rig, resolved);
  }

  K3D.buildHeadMeshes = buildHeadMeshes;
  K3D.buildHead = buildHead;
})();
