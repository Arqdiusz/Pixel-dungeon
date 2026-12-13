// Edytor postaci v2 — rdzeń 3D: matematyka, kamera orbitująca i renderer <canvas> 2D.
// Klasyczny skrypt bez import/export i bez bibliotek zewnętrznych; eksportuje window.Kukla3D.
(function () {
  'use strict';

  const root = typeof window !== 'undefined' ? window : globalThis;
  const K3D = (root.Kukla3D = root.Kukla3D || {});

  const DEFAULT_INK = '#221c16';

  // ---------- 1. Pomocniki liczbowe i kolory ----------
  function clamp(v, a, b) {
    return v < a ? a : (v > b ? b : v);
  }

  function degToRad(deg) {
    return deg * (Math.PI / 180);
  }

  function radToDeg(rad) {
    return rad * (180 / Math.PI);
  }

  function isFiniteVec3(v) {
    return Boolean(
      v &&
      v.length >= 3 &&
      Number.isFinite(v[0]) &&
      Number.isFinite(v[1]) &&
      Number.isFinite(v[2])
    );
  }

  function fallbackShadeHex(hex, k) {
    if (!hex || typeof hex !== 'string' || !hex.startsWith('#')) return hex || '#888888';
    const h = hex.length === 4
      ? '#' + hex[1] + hex[1] + hex[2] + hex[2] + hex[3] + hex[3]
      : hex;
    const n = parseInt(h.slice(1, 7), 16);
    if (!Number.isFinite(n)) return hex;
    const r = clamp(Math.round(((n >> 16) & 255) * k), 0, 255);
    const g = clamp(Math.round(((n >> 8) & 255) * k), 0, 255);
    const b = clamp(Math.round((n & 255) * k), 0, 255);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function shadeHex(hex, k) {
    if (root.EdytorV2 && typeof root.EdytorV2.shadeHex === 'function') {
      return root.EdytorV2.shadeHex(hex, k);
    }
    return fallbackShadeHex(hex, k);
  }

  // ---------- 2. Matematyka 3D (prawoskrętna, bez alokacji zbędnych obiektów) ----------
  const vec3 = {
    create(x, y, z) {
      return [x || 0, y || 0, z || 0];
    },
    clone(v) {
      return [v[0], v[1], v[2]];
    },
    add(a, b) {
      return [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
    },
    sub(a, b) {
      return [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    },
    scale(v, s) {
      return [v[0] * s, v[1] * s, v[2] * s];
    },
    dot(a, b) {
      return a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    },
    cross(a, b) {
      return [
        a[1] * b[2] - a[2] * b[1],
        a[2] * b[0] - a[0] * b[2],
        a[0] * b[1] - a[1] * b[0]
      ];
    },
    len(v) {
      return Math.hypot(v[0], v[1], v[2]);
    },
    norm(v) {
      const l = Math.hypot(v[0], v[1], v[2]);
      if (!Number.isFinite(l) || l < 1e-9) return [0, 0, 0];
      const inv = 1 / l;
      return [v[0] * inv, v[1] * inv, v[2] * inv];
    },
    lerp(a, b, t) {
      return [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
        a[2] + (b[2] - a[2]) * t
      ];
    }
  };

  function rotX(v, rad) {
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return [v[0], v[1] * c - v[2] * s, v[1] * s + v[2] * c];
  }

  function rotY(v, rad) {
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return [v[0] * c + v[2] * s, v[1], -v[0] * s + v[2] * c];
  }

  function rotZ(v, rad) {
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    return [v[0] * c - v[1] * s, v[0] * s + v[1] * c, v[2]];
  }

  // Obrót wektora v wokół dowolnej osi axis o kąt rad (wzór Rodriguesa)
  function rotAxis(v, axis, rad) {
    const k = vec3.norm(axis);
    if (k[0] === 0 && k[1] === 0 && k[2] === 0) return [v[0], v[1], v[2]];
    const c = Math.cos(rad);
    const s = Math.sin(rad);
    const kv = vec3.cross(k, v);
    const kdotv = vec3.dot(k, v) * (1 - c);
    return [
      v[0] * c + kv[0] * s + k[0] * kdotv,
      v[1] * c + kv[1] * s + k[1] * kdotv,
      v[2] * c + kv[2] * s + k[2] * kdotv
    ];
  }

  const math = {
    vec3,
    create: vec3.create,
    clone: vec3.clone,
    add: vec3.add,
    sub: vec3.sub,
    scale: vec3.scale,
    dot: vec3.dot,
    cross: vec3.cross,
    len: vec3.len,
    norm: vec3.norm,
    lerp: vec3.lerp,
    rotX,
    rotY,
    rotZ,
    rotAxis,
    clamp,
    degToRad,
    radToDeg
  };

  // ---------- 3. Pomocniki geometrii ----------
  function computeFaceNormalRaw(verts, face) {
    if (!face || face.length < 3) return null;
    const v0 = verts[face[0]];
    if (!isFiniteVec3(v0)) return null;
    let nx = 0;
    let ny = 0;
    let nz = 0;
    for (let i = 1; i < face.length - 1; i++) {
      const v1 = verts[face[i]];
      const v2 = verts[face[i + 1]];
      if (!isFiniteVec3(v1) || !isFiniteVec3(v2)) return null;
      const ax = v1[0] - v0[0];
      const ay = v1[1] - v0[1];
      const az = v1[2] - v0[2];
      const bx = v2[0] - v0[0];
      const by = v2[1] - v0[1];
      const bz = v2[2] - v0[2];
      nx += ay * bz - az * by;
      ny += az * bx - ax * bz;
      nz += ax * by - ay * bx;
    }
    if (!Number.isFinite(nx) || !Number.isFinite(ny) || !Number.isFinite(nz)) return null;
    return [nx, ny, nz];
  }

  function computeFaceCentroid(verts, face) {
    let cx = 0;
    let cy = 0;
    let cz = 0;
    const n = face.length;
    for (let i = 0; i < n; i++) {
      const v = verts[face[i]];
      cx += v[0];
      cy += v[1];
      cz += v[2];
    }
    const inv = 1 / n;
    return [cx * inv, cy * inv, cz * inv];
  }

  function computeRingCenter(ring) {
    let cx = 0;
    let cy = 0;
    let cz = 0;
    const n = ring.length;
    for (let i = 0; i < n; i++) {
      cx += ring[i][0];
      cy += ring[i][1];
      cz += ring[i][2];
    }
    const inv = 1 / (n || 1);
    return [cx * inv, cy * inv, cz * inv];
  }

  function attachMeshOptions(mesh, opts) {
    if (!opts) return mesh;
    if (opts.part !== undefined) mesh.part = opts.part;
    if (opts.color !== undefined) mesh.color = opts.color;
    if (opts.stroke !== undefined) mesh.stroke = opts.stroke;
    if (opts.strokeWidth !== undefined) mesh.strokeWidth = opts.strokeWidth;
    if (opts.flat !== undefined) mesh.flat = Boolean(opts.flat);
    if (opts.doubleSided !== undefined) mesh.doubleSided = Boolean(opts.doubleSided);
    if (opts.zBias !== undefined) mesh.zBias = opts.zBias;
    if (opts.opacity !== undefined) mesh.opacity = opts.opacity;
    return mesh;
  }

  // Jakość siatki: mnożnik gęstości (1 = bez zmian, 2, 3). Ustawiany z kukla3d.html.
  // refineRings(rings, q): Catmull-Rom wzdłuż brył i po obwodzie. Pierścień i -> i*q, wierzchołek j -> j*q
  // (stare indeksy zostają dokładnie na swoich miejscach).
  function meshQuality() {
    const q = Math.round(Number(K3D.meshQuality));
    return q >= 2 ? Math.min(q, 4) : 1;
  }
  function cr(p0, p1, p2, p3, t) {
    const t2 = t * t, t3 = t2 * t;
    return 0.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 + (-p0 + 3 * p1 - 3 * p2 + p3) * t3);
  }
  function refineRings(rings, q) {
    if (!(q >= 2)) return rings;
    const n = rings.length;
    const circ = rings.map(function (r) {
      const m = r.length;
      if (m < 3) return r;
      const out = [];
      for (let j = 0; j < m; j++) {
        const a = r[(j + m - 1) % m], b = r[j], c = r[(j + 1) % m], d = r[(j + 2) % m];
        for (let k = 0; k < q; k++) {
          const t = k / q;
          out.push([cr(a[0], b[0], c[0], d[0], t), cr(a[1], b[1], c[1], d[1], t), cr(a[2], b[2], c[2], d[2], t)]);
        }
      }
      return out;
    });
    const res = [];
    for (let i = 0; i < n - 1; i++) {
      const A = circ[Math.max(0, i - 1)], B = circ[i], C = circ[i + 1], D = circ[Math.min(n - 1, i + 2)];
      for (let k = 0; k < q; k++) {
        const t = k / q;
        if (k === 0) { res.push(B); continue; }
        if (A.length !== B.length || C.length !== B.length || D.length !== B.length) {
          res.push(B.map(function (v, j) { const w = C[j] || v; return [v[0] + (w[0] - v[0]) * t, v[1] + (w[1] - v[1]) * t, v[2] + (w[2] - v[2]) * t]; }));
          continue;
        }
        res.push(B.map(function (_, j) {
          return [cr(A[j][0], B[j][0], C[j][0], D[j][0], t), cr(A[j][1], B[j][1], C[j][1], D[j][1], t), cr(A[j][2], B[j][2], C[j][2], D[j][2], t)];
        }));
      }
    }
    res.push(circ[n - 1]);
    return res;
  }

  // Buduje bryłę loftowaną z kolejnych pierścieni punktów [[x, y, z], ...].
  // Pierścień może mieć >= 3 punkty lub być 1-punktowym biegunem ([[x, y, z]] albo [x, y, z]).
  function loftRings(rings, opts) {
    const o = opts || {};
    const mesh = attachMeshOptions({
      part: 'loft',
      color: '#e6b894',
      verts: [],
      faces: []
    }, o);

    if (!Array.isArray(rings) || rings.length < 2) return mesh;

    // Znormalizuj wejściowe pierścienie (wsparcie dla 1-punktowego bieguna [x, y, z])
    const normRings = [];
    for (let i = 0; i < rings.length; i++) {
      const r = rings[i];
      if (!Array.isArray(r) || r.length === 0) continue;
      if (typeof r[0] === 'number') {
        normRings.push([[r[0], r[1], r[2]]]);
      } else {
        const copy = [];
        for (let j = 0; j < r.length; j++) {
          if (isFiniteVec3(r[j])) copy.push([r[j][0], r[j][1], r[j][2]]);
        }
        if (copy.length > 0) normRings.push(copy);
      }
    }
    if (normRings.length < 2) return mesh;

    const verts = mesh.verts;
    const ringIndices = [];
    const ringCenters = [];
    for (let i = 0; i < normRings.length; i++) {
      const ring = normRings[i];
      const idxList = [];
      for (let j = 0; j < ring.length; j++) {
        idxList.push(verts.length);
        verts.push(ring[j]);
      }
      ringIndices.push(idxList);
      ringCenters.push(computeRingCenter(ring));
    }

    const closedRing = o.closedRing !== false;
    const triangulate = Boolean(o.triangulate);
    const autoOrient = o.autoOrient !== false;
    const capBottom = Boolean(o.capBottom || o.capStart || o.cap || o.closed || o.capped);
    const capTop = Boolean(o.capTop || o.capEnd || o.cap || o.closed || o.capped);
    const capFan = o.capFan !== false;

    const sideFaces = [];
    let sideOrientScore = 0;

    function pushSideFace(face, axisRef) {
      sideFaces.push(face);
      if (autoOrient && axisRef) {
        const n = computeFaceNormalRaw(verts, face);
        if (n) {
          const c = computeFaceCentroid(verts, face);
          sideOrientScore += vec3.dot(n, vec3.sub(c, axisRef));
        }
      }
    }

    for (let i = 0; i < ringIndices.length - 1; i++) {
      const rA = ringIndices[i];
      const rB = ringIndices[i + 1];
      const cA = ringCenters[i];
      const cB = ringCenters[i + 1];

      if (rA.length === 1 && rB.length >= 3) {
        // Dolny biegun -> pierścień rB
        const poleIdx = rA[0];
        const segCount = closedRing ? rB.length : rB.length - 1;
        const axisRef = vec3.lerp(verts[poleIdx], cB, 2 / 3);
        for (let j = 0; j < segCount; j++) {
          const j1 = (j + 1) % rB.length;
          pushSideFace([poleIdx, rB[j1], rB[j]], axisRef);
        }
      } else if (rB.length === 1 && rA.length >= 3) {
        // Pierścień rA -> górny biegun
        const poleIdx = rB[0];
        const segCount = closedRing ? rA.length : rA.length - 1;
        const axisRef = vec3.lerp(verts[poleIdx], cA, 2 / 3);
        for (let j = 0; j < segCount; j++) {
          const j1 = (j + 1) % rA.length;
          pushSideFace([rA[j], rA[j1], poleIdx], axisRef);
        }
      } else if (rA.length >= 2 && rB.length >= 2) {
        const n = Math.min(rA.length, rB.length);
        const segCount = closedRing ? n : n - 1;
        const axisRef = vec3.lerp(cA, cB, 0.5);
        for (let j = 0; j < segCount; j++) {
          const j1 = (j + 1) % n;
          const a0 = rA[j];
          const a1 = rA[j1];
          const b1 = rB[j1];
          const b0 = rB[j];
          if (triangulate) {
            pushSideFace([a0, a1, b1], axisRef);
            pushSideFace([a0, b1, b0], axisRef);
          } else {
            pushSideFace([a0, a1, b1, b0], axisRef);
          }
        }
      }
    }

    if (autoOrient && sideOrientScore < 0) {
      for (let i = 0; i < sideFaces.length; i++) sideFaces[i].reverse();
    }

    function buildCap(ringIdxList, center, outDir) {
      if (ringIdxList.length < 3) return [];
      const capFaces = [];
      if (capFan) {
        const cIdx = verts.length;
        verts.push([center[0], center[1], center[2]]);
        for (let j = 0; j < ringIdxList.length; j++) {
          const j1 = (j + 1) % ringIdxList.length;
          capFaces.push([cIdx, ringIdxList[j1], ringIdxList[j]]);
        }
      } else {
        capFaces.push(ringIdxList.slice());
      }

      if (autoOrient && outDir) {
        let score = 0;
        for (let i = 0; i < capFaces.length; i++) {
          const n = computeFaceNormalRaw(verts, capFaces[i]);
          if (n) score += vec3.dot(n, outDir);
        }
        if (score < 0) {
          for (let i = 0; i < capFaces.length; i++) capFaces[i].reverse();
        }
      }
      return capFaces;
    }

    const faces = sideFaces.slice();
    if (capBottom && ringIndices[0].length >= 3) {
      const outBot = vec3.sub(ringCenters[0], ringCenters[1]);
      const botFaces = buildCap(ringIndices[0], ringCenters[0], outBot);
      for (let i = 0; i < botFaces.length; i++) faces.push(botFaces[i]);
    }
    if (capTop && ringIndices[ringIndices.length - 1].length >= 3) {
      const last = ringIndices.length - 1;
      const outTop = vec3.sub(ringCenters[last], ringCenters[last - 1]);
      const topFaces = buildCap(ringIndices[last], ringCenters[last], outTop);
      for (let i = 0; i < topFaces.length; i++) faces.push(topFaces[i]);
    }

    if (o.flip) {
      for (let i = 0; i < faces.length; i++) faces[i].reverse();
    }

    mesh.faces = faces;
    return mesh;
  }

  function makeTestCube(size, center, opts) {
    const sx = Array.isArray(size) ? size[0] : (size || 40);
    const sy = Array.isArray(size) ? size[1] : sx;
    const sz = Array.isArray(size) ? size[2] : sx;
    const cx = center ? center[0] : 0;
    const cy = center ? center[1] : 0;
    const cz = center ? center[2] : 0;
    const hx = sx * 0.5;
    const hy = sy * 0.5;
    const hz = sz * 0.5;

    const verts = [
      [cx - hx, cy - hy, cz - hz], // 0: lewo-dół-tył
      [cx + hx, cy - hy, cz - hz], // 1: prawo-dół-tył
      [cx + hx, cy + hy, cz - hz], // 2: prawo-góra-tył
      [cx - hx, cy + hy, cz - hz], // 3: lewo-góra-tył
      [cx - hx, cy - hy, cz + hz], // 4: lewo-dół-przód
      [cx + hx, cy - hy, cz + hz], // 5: prawo-dół-przód
      [cx + hx, cy + hy, cz + hz], // 6: prawo-góra-przód
      [cx - hx, cy + hy, cz + hz]  // 7: lewo-góra-przód
    ];

    // Wszystkie 6 ścianek nawinięte CCW patrząc z zewnątrz bryły
    const faces = [
      [4, 5, 6, 7], // przód (+Z)
      [1, 0, 3, 2], // tył (-Z)
      [5, 1, 2, 6], // prawo (+X)
      [0, 4, 7, 3], // lewo (-X)
      [7, 6, 2, 3], // góra (+Y)
      [0, 1, 5, 4]  // dół (-Y)
    ];

    return attachMeshOptions({
      part: 'testCube',
      color: '#e6b894',
      stroke: DEFAULT_INK,
      verts,
      faces
    }, opts);
  }

  function makeEllipsoid(cx, cy, cz, rx, ry, rz, segU, segV, opts) {
    const x0 = cx || 0;
    const y0 = cy || 0;
    const z0 = cz || 0;
    const rX = rx || 20;
    const rY = ry || rX;
    const rZ = rz || rX;
    const uSeg = Math.max(3, Math.round(segU || 16));
    const vSeg = Math.max(2, Math.round(segV || 10));

    const rings = [];
    rings.push([[x0, y0 - rY, z0]]);
    for (let iv = 1; iv < vSeg; iv++) {
      const phi = -Math.PI * 0.5 + (iv / vSeg) * Math.PI;
      const sinP = Math.sin(phi);
      const cosP = Math.cos(phi);
      const y = y0 + rY * sinP;
      const ring = [];
      for (let iu = 0; iu < uSeg; iu++) {
        const theta = (iu / uSeg) * Math.PI * 2;
        ring.push([
          x0 + rX * cosP * Math.cos(theta),
          y,
          z0 - rZ * cosP * Math.sin(theta)
        ]);
      }
      rings.push(ring);
    }
    rings.push([[x0, y0 + rY, z0]]);

    const o = Object.assign({ part: 'ellipsoid', color: '#e6b894' }, opts || {});
    return loftRings(rings, o);
  }

  // ---------- 4. Kamera orbitująca i projekcja ----------
  const VIEW_PRESETS = {
    front:   { yaw: 0,               pitch: 0 },
    '3/4':   { yaw: 0.62,            pitch: 0.16 },
    profile: { yaw: Math.PI * 0.5,   pitch: 0 },
    back:    { yaw: Math.PI,         pitch: 0 }
  };

  function createCamera(opts) {
    const o = opts || {};
    const t = Array.isArray(o.target) ? o.target : [0, 115, 0];
    return {
      yaw: Number.isFinite(o.yaw) ? o.yaw : 0,
      pitch: Number.isFinite(o.pitch) ? clamp(o.pitch, -1.45, 1.45) : 0,
      dist: Number.isFinite(o.dist) ? Math.max(50, o.dist) : 520,
      zoom: Number.isFinite(o.zoom) ? Math.max(0.1, o.zoom) : 1,
      target: [t[0] || 0, t[1] || 0, t[2] || 0],
      ortho: Boolean(o.ortho),
      fitHeight: Number.isFinite(o.fitHeight) ? Math.max(20, o.fitHeight) : 290,
      worldScale: Number.isFinite(o.worldScale) ? o.worldScale : 1
    };
  }

  function setView(cam, name) {
    if (!cam) return cam;
    const key = String(name || 'front').toLowerCase();
    let preset = VIEW_PRESETS[key];
    if (!preset) {
      if (key === '34' || key === 'threequarter' || key === 'three-quarter') preset = VIEW_PRESETS['3/4'];
      else if (key === 'profil') preset = VIEW_PRESETS.profile;
      else if (key === 'tyl' || key === 'tył') preset = VIEW_PRESETS.back;
      else preset = VIEW_PRESETS.front;
    }
    cam.yaw = preset.yaw;
    cam.pitch = preset.pitch;
    return cam;
  }

  function orbitCamera(cam, dYaw, dPitch) {
    if (!cam) return cam;
    cam.yaw = (cam.yaw || 0) + (dYaw || 0);
    cam.pitch = clamp((cam.pitch || 0) + (dPitch || 0), -1.45, 1.45);
    return cam;
  }

  // Rzutuje punkt świata 3D na ekran <canvas>.
  // Zwraca { sx, sy, depth, view } (depth rosnące ku kamerze, zgodne z zBias).
  function projectPoint(p, cam, width, height) {
    if (!isFiniteVec3(p)) return null;
    const c = cam || createCamera();
    const w = width || 320;
    const h = height || 320;
    const ws = Number.isFinite(c.worldScale) ? c.worldScale : 1;

    const rx = p[0] * ws - c.target[0];
    const ry = p[1] * ws - c.target[1];
    const rz = p[2] * ws - c.target[2];

    const p1 = rotY([rx, ry, rz], c.yaw || 0);
    const view = rotX(p1, c.pitch || 0);

    const dist = Math.max(50, c.dist || 520);
    const persp = c.ortho ? 1 : dist / Math.max(20, dist - view[2]);
    const baseScale = (h / (c.fitHeight || 290)) * (c.zoom || 1);

    const sx = w * 0.5 + view[0] * baseScale * persp;
    const sy = h * 0.5 - view[1] * baseScale * persp;
    const depth = view[2];

    if (!Number.isFinite(sx) || !Number.isFinite(sy) || !Number.isFinite(depth)) return null;
    return { sx, sy, depth, view };
  }

  // ---------- 5. Cieniowanie i renderer <canvas> 2D ----------
  function computeShadedColor(baseColor, normal, lightDir, mesh, opts) {
    if (mesh && mesh.flat) return baseColor;
    const ndotl = vec3.dot(normal, lightDir);
    if (!Number.isFinite(ndotl)) return baseColor;

    if (opts && opts.smoothShading) {
      const k = clamp(0.78 + 0.32 * Math.max(0, ndotl), 0.72, 1.14);
      return shadeHex(baseColor, k);
    }

    // Stylizowane cieniowanie 3-tonowe w stylu gry (światło / baza / cień)
    if (ndotl >= 0.52) return shadeHex(baseColor, 1.09);
    if (ndotl >= 0.10) return baseColor;
    return shadeHex(baseColor, 0.85);
  }

  function drawGround(ctx, cam, width, height, opts) {
    const o = opts || {};
    const rx = o.groundRadiusX || 38;
    const rz = o.groundRadiusZ || 24;
    const segs = 28;
    const pts = [];
    for (let i = 0; i < segs; i++) {
      const a = (i / segs) * Math.PI * 2;
      const pr = projectPoint([Math.cos(a) * rx, 0, Math.sin(a) * rz], cam, width, height);
      if (pr) pts.push(pr);
    }
    if (pts.length >= 3) {
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(pts[0].sx, pts[0].sy);
      for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].sx, pts[i].sy);
      ctx.closePath();
      ctx.fillStyle = o.groundColor || 'rgba(34, 28, 22, 0.10)';
      ctx.fill();
      ctx.strokeStyle = o.groundStroke || 'rgba(34, 28, 22, 0.18)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();
    }

    if (o.groundGrid) {
      ctx.save();
      ctx.strokeStyle = 'rgba(34, 28, 22, 0.10)';
      ctx.lineWidth = 1;
      const half = 60;
      const step = 20;
      for (let g = -half; g <= half; g += step) {
        const a1 = projectPoint([g, 0, -half], cam, width, height);
        const a2 = projectPoint([g, 0, half], cam, width, height);
        if (a1 && a2) {
          ctx.beginPath();
          ctx.moveTo(a1.sx, a1.sy);
          ctx.lineTo(a2.sx, a2.sy);
          ctx.stroke();
        }
        const b1 = projectPoint([-half, 0, g], cam, width, height);
        const b2 = projectPoint([half, 0, g], cam, width, height);
        if (b1 && b2) {
          ctx.beginPath();
          ctx.moveTo(b1.sx, b1.sy);
          ctx.lineTo(b2.sx, b2.sy);
          ctx.stroke();
        }
      }
      ctx.restore();
    }
  }

  function drawAxes(ctx, cam, width, height, opts) {
    const len = (opts && opts.axisLength) || 40;
    const origin = projectPoint([0, 0, 0], cam, width, height);
    if (!origin) return;
    const axes = [
      { to: [len, 0, 0], color: '#c04848', label: 'X' },
      { to: [0, len, 0], color: '#4a8c4a', label: 'Y' },
      { to: [0, 0, len], color: '#3d6da8', label: 'Z' }
    ];
    ctx.save();
    ctx.lineWidth = 1.6;
    ctx.font = 'bold 11px sans-serif';
    for (let i = 0; i < axes.length; i++) {
      const ax = axes[i];
      const end = projectPoint(ax.to, cam, width, height);
      if (!end) continue;
      ctx.strokeStyle = ax.color;
      ctx.beginPath();
      ctx.moveTo(origin.sx, origin.sy);
      ctx.lineTo(end.sx, end.sy);
      ctx.stroke();
      ctx.fillStyle = ax.color;
      ctx.fillText(ax.label, end.sx + 4, end.sy + 3);
    }
    ctx.restore();
  }

  // Krawędzie graniczne sylwetki (P.2): krawędź między ścianką widoczną a odwróconą
  // albo otwarty brzeg widocznej ścianki. Wierzchołki łączone po położeniu,
  // więc szwy i zdublowane bieguny brył nie dają fałszywych kresek.
  // inkEdges (opcjonalnie): [[i, j], ...] pary indeksów wierzchołków, które bryła każe
  // dorysować tuszem, gdy widać przylegającą ściankę (np. rowek między pośladkami).
  // noInkVerts (opcjonalnie): indeksy wierzchołków, między którymi nie rysujemy obrysu
  // (np. nasada piersi wtopiona w klatkę).
  function collectSilhouetteEdges(verts, faces, faceFacing, faceItem, projVerts, inkEdges, noInkVerts) {
    const posKey = new Array(verts.length);
    for (let vi = 0; vi < verts.length; vi++) {
      const v = verts[vi];
      posKey[vi] = v
        ? Math.round(v[0] * 64) + ',' + Math.round(v[1] * 64) + ',' + Math.round(v[2] * 64)
        : 'x' + vi;
    }
    const edges = new Map();
    for (let fi = 0; fi < faces.length; fi++) {
      if (faceFacing[fi] < 0) continue;
      const face = faces[fi];
      const n = face.length;
      for (let k = 0; k < n; k++) {
        const a = face[k];
        const b = face[(k + 1) % n];
        const ka = posKey[a];
        const kb = posKey[b];
        if (ka === kb) continue;
        const key = ka < kb ? ka + '|' + kb : kb + '|' + ka;
        let e = edges.get(key);
        if (!e) {
          e = { a, b, front: -1, count: 0, backs: 0, ink: false };
          edges.set(key, e);
        }
        e.count++;
        if (faceFacing[fi] === 1) {
          if (e.front < 0) e.front = fi;
        } else {
          e.backs++;
        }
      }
    }
    if (Array.isArray(inkEdges)) {
      for (let k = 0; k < inkEdges.length; k++) {
        const pr = inkEdges[k];
        if (!pr || pr.length < 2) continue;
        const ka = posKey[pr[0]];
        const kb = posKey[pr[1]];
        if (ka === undefined || kb === undefined) continue;
        const e = edges.get(ka < kb ? ka + '|' + kb : kb + '|' + ka);
        if (e) e.ink = true;
      }
    }
    let noInk = null;
    if (Array.isArray(noInkVerts) && noInkVerts.length) {
      noInk = new Set();
      for (let k = 0; k < noInkVerts.length; k++) {
        const key = posKey[noInkVerts[k]];
        if (key !== undefined) noInk.add(key);
      }
    }
    edges.forEach((e) => {
      if (e.front < 0) return;
      if (noInk && noInk.has(posKey[e.a]) && noInk.has(posKey[e.b])) return;
      const isBorder = e.count === 1;
      const isTurn = e.count === 2 && e.backs === 1;
      const isInk = e.ink === true;
      if (!isBorder && !isTurn && !isInk) return;
      const item = faceItem[e.front];
      const pa = projVerts[e.a];
      const pb = projVerts[e.b];
      if (!item || !pa || !pb) return;
      if (!item.outline) item.outline = [];
      item.outline.push(pa.sx, pa.sy, pb.sx, pb.sy);
    });
  }

  // Główny renderer meshy 3D do kontekstu <canvas> 2D.
  function renderMeshes(ctx, meshes, cam, opts) {
    if (!ctx) return { drawnFaces: 0, culledFaces: 0, skippedFaces: 0 };
    const o = opts || {};
    const c = cam || createCamera();
    const width = o.width || (ctx.canvas ? ctx.canvas.width : 320);
    const height = o.height || (ctx.canvas ? ctx.canvas.height : 320);

    // Opcjonalna skala sceny (np. rig.sc przekazywane przez 3D.3)
    const camWithScale = (o.worldScale !== undefined || o.scale !== undefined)
      ? Object.assign({}, c, { worldScale: o.worldScale ?? o.scale })
      : c;

    if (o.background) {
      ctx.save();
      ctx.fillStyle = o.background;
      ctx.fillRect(0, 0, width, height);
      ctx.restore();
    } else if (o.clear) {
      ctx.clearRect(0, 0, width, height);
    }

    if (o.showGround) {
      drawGround(ctx, camWithScale, width, height, o);
    }

    const lightDir = vec3.norm(o.lightDir || [-0.35, 0.62, 0.70]);
    const wireframe = Boolean(o.wireframe || o.showGrid);
    const wireframeOnly = Boolean(o.wireframeOnly);
    // Obrys sylwetki tuszem (P.2): domyślnie włączony, gdy nie rysujemy siatki.
    const outlineOn = o.outline !== false && !wireframe && !wireframeOnly;
    const outlineColor = o.outlineColor || DEFAULT_INK;
    const outlineWidth = Number.isFinite(o.outlineWidth) ? o.outlineWidth : 1.6;
    const dist = Math.max(50, camWithScale.dist || 520);
    const list = Array.isArray(meshes) ? meshes : [];

    const drawList = [];
    let culledFaces = 0;
    let skippedFaces = 0;

    for (let mi = 0; mi < list.length; mi++) {
      const mesh = list[mi];
      if (!mesh || !Array.isArray(mesh.verts) || !Array.isArray(mesh.faces)) continue;
      const opacity = mesh.opacity === undefined ? 1 : clamp(mesh.opacity, 0, 1);
      if (opacity <= 0) continue;

      const verts = mesh.verts;
      const projVerts = new Array(verts.length);
      for (let vi = 0; vi < verts.length; vi++) {
        projVerts[vi] = projectPoint(verts[vi], camWithScale, width, height);
      }

      const zBias = Number.isFinite(mesh.zBias) ? mesh.zBias : 0;
      const baseColor = mesh.color || '#e6b894';
      const doubleSided = Boolean(mesh.doubleSided);
      const faces = mesh.faces;
      // Obrys: mesh bez obrysu, gdy stroke === null (np. sutki) albo outline === false.
      const meshOutline = outlineOn && mesh.outline !== false && mesh.stroke !== null;
      // Dla każdej ścianki: 1 = przodem do kamery, 0 = tyłem, -1 = zdegenerowana/pominięta.
      const faceFacing = meshOutline ? new Int8Array(faces.length).fill(-1) : null;
      const faceItem = meshOutline ? new Array(faces.length) : null;

      for (let fi = 0; fi < faces.length; fi++) {
        const face = faces[fi];
        if (!Array.isArray(face) || face.length < 3) {
          skippedFaces++;
          continue;
        }

        const fLen = face.length;
        const pts = new Array(fLen);
        let valid = true;
        for (let k = 0; k < fLen; k++) {
          const idx = face[k];
          const p = (idx >= 0 && idx < projVerts.length) ? projVerts[idx] : null;
          if (!p) {
            valid = false;
            break;
          }
          pts[k] = p;
        }
        if (!valid) {
          skippedFaces++;
          continue;
        }

        // Normalna w przestrzeni widoku kamery (identyczna długość jak w świecie, bo obrót jest ortogonalny)
        const v0 = pts[0].view;
        let nx = 0;
        let ny = 0;
        let nz = 0;
        for (let k = 1; k < fLen - 1; k++) {
          const v1 = pts[k].view;
          const v2 = pts[k + 1].view;
          const ax = v1[0] - v0[0];
          const ay = v1[1] - v0[1];
          const az = v1[2] - v0[2];
          const bx = v2[0] - v0[0];
          const by = v2[1] - v0[1];
          const bz = v2[2] - v0[2];
          nx += ay * bz - az * by;
          ny += az * bx - ax * bz;
          nz += ax * by - ay * bx;
        }
        const nLen = Math.hypot(nx, ny, nz);
        if (!Number.isFinite(nLen) || nLen < 1e-6) {
          skippedFaces++;
          continue;
        }
        const invN = 1 / nLen;
        let vnx = nx * invN;
        let vny = ny * invN;
        let vnz = nz * invN;

        // Środek ścianki w przestrzeni kamery i sprawdzenie widoczności (back-face culling)
        let cx = 0;
        let cy = 0;
        let cz = 0;
        for (let k = 0; k < fLen; k++) {
          const pv = pts[k].view;
          cx += pv[0];
          cy += pv[1];
          cz += pv[2];
        }
        const invF = 1 / fLen;
        cx *= invF;
        cy *= invF;
        cz *= invF;

        let facing;
        if (camWithScale.ortho) {
          facing = vnz;
        } else {
          const tx = -cx;
          const ty = -cy;
          const tz = dist - cz;
          const tLen = Math.hypot(tx, ty, tz) || 1;
          facing = (vnx * tx + vny * ty + vnz * tz) / tLen;
        }

        if (faceFacing) faceFacing[fi] = (doubleSided || facing > -1e-4) ? 1 : 0;

        if (!doubleSided && facing <= -1e-4) {
          culledFaces++;
          continue;
        }
        if (doubleSided && facing < 0) {
          vnx = -vnx;
          vny = -vny;
          vnz = -vnz;
        }

        const depth = cz + zBias;
        if (!Number.isFinite(depth)) {
          skippedFaces++;
          continue;
        }

        // Normalna świata (jeśli podano światło w świecie) lub kamery (domyślnie dla spójności w 360°)
        let shadeNormal = [vnx, vny, vnz];
        if (o.worldLight) {
          const wnRaw = computeFaceNormalRaw(verts, face);
          const wn = wnRaw ? vec3.norm(wnRaw) : shadeNormal;
          shadeNormal = (doubleSided && facing < 0) ? vec3.scale(wn, -1) : wn;
        }

        const fill = computeShadedColor(baseColor, shadeNormal, lightDir, mesh, o);

        const item = {
          pts,
          depth,
          order: drawList.length,
          fill,
          mesh,
          opacity,
          outline: null
        };
        drawList.push(item);
        if (faceItem) faceItem[fi] = item;
      }

      if (faceFacing) {
        collectSilhouetteEdges(verts, faces, faceFacing, faceItem, projVerts, mesh.inkEdges, mesh.noInkVerts);
      }
    }

    // Painter's algorithm: od najdalszych (mniejsze depth) do najbliższych (większe depth)
    drawList.sort((a, b) => (a.depth - b.depth) || (a.order - b.order));

    ctx.save();
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';

    for (let i = 0; i < drawList.length; i++) {
      const item = drawList[i];
      const pts = item.pts;
      const mesh = item.mesh;

      ctx.globalAlpha = item.opacity;
      ctx.beginPath();
      ctx.moveTo(pts[0].sx, pts[0].sy);
      for (let k = 1; k < pts.length; k++) {
        ctx.lineTo(pts[k].sx, pts[k].sy);
      }
      ctx.closePath();

      if (!wireframeOnly) {
        ctx.fillStyle = item.fill;
        ctx.fill();
      }

      if (wireframe) {
        ctx.strokeStyle = o.wireColor || (typeof mesh.stroke === 'string' ? mesh.stroke : DEFAULT_INK);
        ctx.lineWidth = mesh.strokeWidth || o.strokeWidth || 1;
        ctx.stroke();
      } else if (o.showGrid) {
        ctx.strokeStyle = (typeof mesh.stroke === 'string' && mesh.stroke) ? mesh.stroke : (o.defaultStroke || DEFAULT_INK);
        ctx.lineWidth = mesh.strokeWidth || o.strokeWidth || 0.75;
        ctx.stroke();
      } else if (!wireframeOnly) {
        // Domyka subpikselowe szpary antyaliasingowe między sąsiednimi ściankami (bez siatki!)
        ctx.strokeStyle = item.fill;
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      if (item.outline) {
        const seg = item.outline;
        ctx.beginPath();
        for (let k = 0; k < seg.length; k += 4) {
          ctx.moveTo(seg[k], seg[k + 1]);
          ctx.lineTo(seg[k + 2], seg[k + 3]);
        }
        ctx.strokeStyle = outlineColor;
        ctx.lineWidth = outlineWidth;
        ctx.stroke();
      }
    }

    ctx.restore();

    if (o.showAxes) {
      drawAxes(ctx, camWithScale, width, height, o);
    }

    return {
      drawnFaces: drawList.length,
      culledFaces,
      skippedFaces
    };
  }

  // ---------- 6. Rejestracja na window.Kukla3D ----------
  K3D.math = math;
  K3D.shadeHex = shadeHex;
  K3D.loftRings = loftRings;
  K3D.meshQuality = 1;
  K3D.getMeshQuality = meshQuality;
  K3D.refineRings = refineRings;
  K3D.makeTestCube = makeTestCube;
  K3D.makeEllipsoid = makeEllipsoid;
  K3D.createCamera = createCamera;
  K3D.setView = setView;
  K3D.orbitCamera = orbitCamera;
  K3D.projectPoint = projectPoint;
  K3D.renderMeshes = renderMeshes;
})();
