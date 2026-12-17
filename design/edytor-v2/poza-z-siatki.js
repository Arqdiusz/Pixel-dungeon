// poza-z-siatki.js — P4a z MODEL-CIALA.md (sekcja 7): poza Kucanie rysowana z jednej siatki ciała.
// Siatka ze stacji M (siatka-ciala.js) zginana przez szkielet z MODEL_CIALA.POSES, z poprawkami automatycznymi:
//   1. skórowanie kwaternionami (dual quaternion) zamiast liniowego: przy biodrze i kolanie skóra obraca się wokół stawu
//      i zachowuje odległość od kości, więc zgięcie się nie zapada (objętość uda i pośladka wynika z kątów i suwaków sylwetki),
//   2. dłonie opierają się na kolanach (ręce dobrane do położenia kolan, bez nowych kątów w tabeli),
//   3. całe ciało stoi stopami na ziemi (grd).
// Rysunek: płaski rzut z bufora głębokości (wypełnienie skórą, dalsza strona ciemniejsza, obrys tuszem z krawędzi sylwetki),
// głowa i włosy z rysunku 2D (drawHead) na stawie głowy. Na razie tylko Kucanie; inne pozy rysują się po staremu.
(function () {
  'use strict';
  const E0 = () => window.EdytorV2;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const f = (v) => (Math.round(v * 10) / 10).toString();
  const INK = '#221c16';
  const POZY_Z_SIATKI = ['kucanie'];   // + pozy testowe dopisane w E.pozaZSiatki.POZY_Z_SIATKI
  const SKALA = 4;               // pikseli rastra na jednostkę rysunku
  const PROG_TA_SAMA = 3.2;      // skok głębokości (jedn.) dający kreskę w obrębie jednej kości
  const PROG_INNA = 0.9;         // skok głębokości dający kreskę między różnymi kośćmi (np. udo na łydce)
  const SZCZELINA = 60;          // największe pole (jedn.²) szczeliny zalewanej skórą

  // ---------- kwaterniony ----------
  function quatZ(R) {            // macierz 3×3 wierszami → [w, x, y, z]
    const t = R[0] + R[4] + R[8];
    let w, x, y, z;
    if (t > 0) { const s = Math.sqrt(t + 1) * 2; w = s / 4; x = (R[7] - R[5]) / s; y = (R[2] - R[6]) / s; z = (R[3] - R[1]) / s; }
    else if (R[0] > R[4] && R[0] > R[8]) { const s = Math.sqrt(1 + R[0] - R[4] - R[8]) * 2; w = (R[7] - R[5]) / s; x = s / 4; y = (R[1] + R[3]) / s; z = (R[2] + R[6]) / s; }
    else if (R[4] > R[8]) { const s = Math.sqrt(1 + R[4] - R[0] - R[8]) * 2; w = (R[2] - R[6]) / s; x = (R[1] + R[3]) / s; y = s / 4; z = (R[5] + R[7]) / s; }
    else { const s = Math.sqrt(1 + R[8] - R[0] - R[4]) * 2; w = (R[3] - R[1]) / s; x = (R[2] + R[6]) / s; y = (R[5] + R[7]) / s; z = s / 4; }
    return [w, x, y, z];
  }
  const qmul = (a, b) => [
    a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
    a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
    a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
    a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0]
  ];

  // Poprawka 1: skórowanie podwójnymi kwaternionami. T[b]: v' = R(v − A) + B, czyli obrót R i przesunięcie t = B − R·A.
  function skorujDQ(S, T, waga) {
    const nb = T.length;
    const DQ = T.map(({ R, A, B }) => {
      const q = quatZ(R);
      const t = [B.x - (R[0] * A.x + R[1] * A.y + R[2] * A.z), B.y - (R[3] * A.x + R[4] * A.y + R[5] * A.z), B.z - (R[6] * A.x + R[7] * A.y + R[8] * A.z)];
      const d = qmul([0, t[0], t[1], t[2]], q).map((v) => v / 2);
      return { q, d };
    });
    const out = {};
    for (const c of S.czesci) {
      const w = (waga || S.waga)[c.nazwa], v = new Float64Array(c.n * 3), kosc = new Uint8Array(c.n);
      for (let i = 0; i < c.n; i++) {
        let q0 = null, Q = [0, 0, 0, 0], D = [0, 0, 0, 0], best = -1, wb = 0;
        for (let b = 0; b < nb; b++) {
          const wi = w[i * nb + b];
          if (!wi) continue;
          if (wi > wb) { wb = wi; best = b; }
          const { q, d } = DQ[b];
          if (!q0) q0 = q;
          const sg = (q[0] * q0[0] + q[1] * q0[1] + q[2] * q0[2] + q[3] * q0[3]) < 0 ? -wi : wi;
          for (let k = 0; k < 4; k++) { Q[k] += sg * q[k]; D[k] += sg * d[k]; }
        }
        const n = Math.hypot(...Q);
        for (let k = 0; k < 4; k++) { Q[k] /= n; D[k] /= n; }
        const [qw, qx, qy, qz] = Q;
        const x = c.v[i * 3], y = c.v[i * 3 + 1], z = c.v[i * 3 + 2];
        // obrót: v + 2·q⃗ × (q⃗ × v + w·v)
        const cx = qy * z - qz * y + qw * x, cy = qz * x - qx * z + qw * y, cz = qx * y - qy * x + qw * z;
        const rx = x + 2 * (qy * cz - qz * cy), ry = y + 2 * (qz * cx - qx * cz), rz = z + 2 * (qx * cy - qy * cx);
        // przesunięcie: 2·(D · Q*) (część wektorowa)
        const tx = 2 * (-D[0] * qx + D[1] * qw - D[2] * qz + D[3] * qy);
        const ty = 2 * (-D[0] * qy + D[1] * qz + D[2] * qw - D[3] * qx);
        const tz = 2 * (-D[0] * qz - D[1] * qy + D[2] * qx + D[3] * qw);
        v[i * 3] = rx + tx; v[i * 3 + 1] = ry + ty; v[i * 3 + 2] = rz + tz;
        kosc[i] = best;
      }
      out[c.nazwa] = { v, kosc };
    }
    return out;
  }

  // Poprawka 2: dłonie na kolanach. Dwuczłonowe IK (bez nowych kątów w tabeli): nadgarstek na wierzchu kolana, łokieć
  // odchylony na zewnątrz i w tył. Ręka siatki ma własną oś w staniu (z rysunku z przodu, S.osRamion), więc długości
  // ramienia i przedramienia bierzemy z niej, a kości ręki obracamy z jej osi na nowe położenie (T[7..10]).
  function rekiNaKolana(S, rig, J, T) {
    const odl = (p, q) => Math.hypot(q.x - p.x, q.y - p.y, q.z - p.z);
    for (const [s, n] of [[-1, 'L'], [1, 'P']]) {
      const O = S.osRamion[n], B = J['bark' + n], K = J['kolano' + n];
      const a = odl(O.bark, O.lokiec), b = odl(O.lokiec, O.nadgarstek);
      const T0 = [K.x - s * rig.kn * 0.25, K.y - rig.kn * 0.95, K.z - rig.kn * 0.1];
      const d = [T0[0] - B.x, T0[1] - B.y, T0[2] - B.z];
      let L = Math.hypot(...d);
      const Lmax = (a + b) * 0.999;
      if (L > Lmax) { for (let k = 0; k < 3; k++) d[k] *= Lmax / L; L = Lmax; }
      const u = d.map((t) => t / L);
      const pole = [s * 0.7, 0.2, -1], pd = pole[0] * u[0] + pole[1] * u[1] + pole[2] * u[2];
      const pv = pole.map((t, k) => t - pd * u[k]), pl = Math.hypot(...pv);
      const x = (a * a - b * b + L * L) / (2 * L), h = Math.sqrt(Math.max(0, a * a - x * x));
      const E1 = { x: B.x + u[0] * x + pv[0] / pl * h, y: B.y + u[1] * x + pv[1] / pl * h, z: B.z + u[2] * x + pv[2] / pl * h };
      const W1 = { x: B.x + d[0], y: B.y + d[1], z: B.z + d[2] };
      J['lokiec' + n] = E1; J['nadgarstek' + n] = W1;
      const iR = S.kosci.indexOf('ramie' + n), iP = S.kosci.indexOf('przedramie' + n);
      T[iR] = { R: S.obrot(O.bark, O.lokiec, B, E1), A: O.bark, B };
      T[iP] = { R: S.obrot(O.lokiec, O.nadgarstek, E1, W1), A: O.lokiec, B: E1 };
    }
  }

  // Poprawka 7: stopy pod kolanami. Szkielet odwodzi goleń tak jak udo (0,85·hipB), więc przy mocno zgiętym kolanie
  // kostki wychodzą daleko na zewnątrz kolan. Przy zgięciu kolana powyżej 90° goleń wraca do pionu w widoku z przodu
  // (kostka pod kolanem); długość goleni i stopa bez zmian.
  function stopyPodKolanami(S, M, P, J, T) {
    const R0 = M.szkielet.spoczynek, ss = E0().sstep;
    P.kn.forEach((kn, i) => {
      const n = i ? 'P' : 'L', t = ss(90, 150, kn);
      if (t <= 0) return;
      const K = J['kolano' + n], A = J['kostka' + n], F = J['srodstopie' + n];
      const L = Math.hypot(A.x - K.x, A.y - K.y, A.z - K.z);
      const dx = (A.x - K.x) * (1 - t), rest = Math.sqrt(Math.max(0, L * L - dx * dx)), yz = Math.hypot(A.y - K.y, A.z - K.z) || 1;
      const A1 = { x: K.x + dx, y: K.y + (A.y - K.y) / yz * rest, z: K.z + (A.z - K.z) / yz * rest };
      J['srodstopie' + n] = { x: F.x - A.x + A1.x, y: F.y - A.y + A1.y, z: F.z - A.z + A1.z };
      J['kostka' + n] = A1;
      T[S.kosci.indexOf('golen' + n)] = { R: S.obrot(R0['kolano' + n], R0['kostka' + n], K, A1), A: R0['kolano' + n], B: K };
    });
  }

  // Poprawka 4: fałd pachwiny i pośladek. W staniu dół tułowia (od bioder do krocza) szedł prawie tylko za miednicą,
  // więc przy zgiętym biodrze zostawał jak balon przed udami. Tu dół tułowia przechodzi płynnie na kości ud:
  // z przodu (podbrzusze, pachwina) w całości, z tyłu (pośladek) w połowie, z boku jak udo. Strona L/P według x.
  // Stałe reguły z kształtu (wysokość bioder, krocza, głębokość tułowia), bez suwaków pozy.
  function wagiPachwiny(S, rig, M) {
    const c = S.czesci.find((q) => q.nazwa === 'tulow'), nb = S.kosci.length, w = Float64Array.from(S.waga.tulow);
    const R0 = M.szkielet.spoczynek, yTop = rig.yH - (rig.yC - rig.yH) * 0.6, yC = rig.yC, hx = Math.abs(R0.biodroP.x);
    const ss = E0().sstep;
    for (let i = 0; i < c.n; i++) {
      const x = c.v[i * 3], y = c.v[i * 3 + 1], z = c.v[i * 3 + 2];
      const ty = ss(yTop, yC, y);
      if (ty <= 0) continue;
      const zn = z / Math.max(1e-6, Math.hypot(x, z));
      const wl = ty * Math.min(1, lerp(0.5, 1, ss(-0.7, 0.5, zn)) + 0.5 * ss(0.3 * hx, hx, Math.abs(x)));
      const pL = ss(-0.25 * hx, 0.25 * hx, -x), o = i * nb;
      const reszta = 1 - wl;
      // stare wagi kręgosłupa skalowane do (1 − wl), udo L/P dostaje wl
      let sp = w[o] + w[o + 1] + w[o + 2];
      for (let b = 0; b < nb; b++) w[o + b] = b < 3 && sp > 0 ? w[o + b] / sp * reszta : 0;
      if (sp <= 0) w[o] = reszta;
      w[o + 3] = wl * pL; w[o + 5] = wl * (1 - pL);
    }
    return Object.assign({}, S.waga, { tulow: w });
  }

  // Poprawka 6: opad piersi. W staniu kształt piersi ma już w sobie ciężar skierowany wzdłuż tułowia; gdy klatka się
  // pochyla o kąt a, ciężar obraca się względem niej: wypukłość przesuwa się o (0, 1 − cos a, sin a) razy jej wysokość
  // i miękkość (bustSoft), czyli pierś zwisa od klatki w dół.
  function opadPiersi(S, v, J, rig) {
    const c = S.czesci.find((q) => q.nazwa === 'tulow');
    if (!c.piersiH) return;
    const a = Math.atan2(J.szyja.z - J.klatka.z, J.klatka.y - J.szyja.y);
    const body = (rig.C && rig.C.body) || {};
    const soft = clamp(Number.isFinite(body.bustSoft) ? body.bustSoft : 0.5, 0, 1);
    const k = 0.35 + 0.45 * soft, gy = (1 - Math.cos(a)) * k, gz = Math.sin(a) * k;
    for (let i = 0; i < c.n; i++) {
      const h = c.piersiH[i];
      if (!h) continue;
      v[i * 3 + 1] += h * gy;
      v[i * 3 + 2] += h * gz * 0.5;
    }
  }

  // Bryły bez skórowania: szyja, stopy, dłonie (elipsoidy osadzone na stawach pozy).
  function elipsoida(a, b, r0, r1, seg, rzedy, szer) {
    // od punktu a do b; promień od r0 do r1 (z zaokrąglonymi końcami); szer: mnożnik szerokości wzdłuż osi x (stopa)
    const d = [b.x - a.x, b.y - a.y, b.z - a.z], L = Math.hypot(...d) || 1, u = d.map((t) => t / L);
    // v1: kierunek szerokości (oś x świata rzutowana prostopadle do osi bryły), v2 = u × v1
    const ux = u[0], v1 = [1 - ux * ux, -ux * u[1], -ux * u[2]];
    const l1 = Math.hypot(...v1); for (let k = 0; k < 3; k++) v1[k] /= l1;
    const v2 = [u[1] * v1[2] - u[2] * v1[1], u[2] * v1[0] - u[0] * v1[2], u[0] * v1[1] - u[1] * v1[0]];
    const v = [], ys = [];
    for (let i = 0; i <= rzedy; i++) {
      const s = i / rzedy, ang = (s - 0.5) * Math.PI, cs = Math.cos(ang);
      const r = lerp(r0, r1, s) * Math.max(cs, 0.0001), ax = L * s;
      ys.push(i);
      for (let j = 0; j < seg; j++) {
        const th = (j / seg) * Math.PI * 2;
        let c1 = Math.cos(th) * r, c2 = Math.sin(th) * r;
        if (szer) c1 *= szer;
        v.push(a.x + u[0] * ax + v1[0] * c1 + v2[0] * c2, a.y + u[1] * ax + v1[1] * c1 + v2[1] * c2, a.z + u[2] * ax + v1[2] * c1 + v2[2] * c2);
      }
    }
    return { seg, ys, v: Float64Array.from(v), n: v.length / 3 };
  }

  function trojkaty(c) {
    const f = [];
    for (let i = 0; i < c.ys.length - 1; i++) for (let j = 0; j < c.seg; j++) {
      const a = i * c.seg + j, b = i * c.seg + (j + 1) % c.seg;
      f.push(a, b, a + c.seg, b, b + c.seg, a + c.seg);
    }
    return f;
  }

  // ---------- raster z buforem głębokości ----------
  // czesci: [{ v (xyz), F (trójkąty), kosc (Uint8 na wierzchołek) , dalsza (bool) }], widok 'bok' | 'przod'
  function rasteruj(czesci, widok, ramka) {
    const { x0, y0, W, H } = ramka, K = SKALA, w = Math.ceil(W * K), h = Math.ceil(H * K);
    const zb = new Float32Array(w * h).fill(-Infinity), lab = new Int16Array(w * h).fill(-1), dal = new Uint8Array(w * h);
    const sx = (p) => widok === 'bok' ? p[2] : p[0];
    const gl = (p) => widok === 'bok' ? -p[0] : p[2];
    czesci.forEach((c, ci) => {
      const V = c.v, F = c.F;
      for (let t = 0; t < F.length; t += 3) {
        const ia = F[t], ib = F[t + 1], ic = F[t + 2];
        const P = [ia, ib, ic].map((i) => [V[i * 3], V[i * 3 + 1], V[i * 3 + 2]]);
        const X = P.map((p) => (sx(p) - x0) * K), Y = P.map((p) => (p[1] - y0) * K), Z = P.map(gl);
        const ar = (X[1] - X[0]) * (Y[2] - Y[0]) - (X[2] - X[0]) * (Y[1] - Y[0]);
        if (Math.abs(ar) < 1e-9) continue;
        const lb = c.kosc ? c.kosc[ia] : c.lab;
        const mnx = Math.max(0, Math.floor(Math.min(...X))), mxx = Math.min(w - 1, Math.ceil(Math.max(...X)));
        const mny = Math.max(0, Math.floor(Math.min(...Y))), mxy = Math.min(h - 1, Math.ceil(Math.max(...Y)));
        for (let py = mny; py <= mxy; py++) {
          const yy = py + 0.5;
          for (let px = mnx; px <= mxx; px++) {
            const xx = px + 0.5;
            const l0 = ((X[1] - xx) * (Y[2] - yy) - (X[2] - xx) * (Y[1] - yy)) / ar;
            const l1 = ((X[2] - xx) * (Y[0] - yy) - (X[0] - xx) * (Y[2] - yy)) / ar;
            const l2 = 1 - l0 - l1;
            if (l0 < -1e-6 || l1 < -1e-6 || l2 < -1e-6) continue;
            const z = l0 * Z[0] + l1 * Z[1] + l2 * Z[2], o = py * w + px;
            if (z > zb[o]) { zb[o] = z; lab[o] = lb; dal[o] = c.dalsza ? 1 : 0; }
          }
        }
      }
    });
    return { w, h, zb, lab, dal };
  }

  // Wypełnienie i obrys tuszem → obraz PNG (data URL). Kreska: 2 jedn. szerokości, na krawędzi sylwetki i na skokach głębokości.
  function obraz(R, skin, farSkin) {
    const { w, h, zb, lab, dal } = R, K = SKALA;
    const hex = (c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
    const cS = hex(skin), cF = hex(farSkin), cI = hex(INK);
    // Poprawka 5: małe zamknięte szczeliny między stykającymi się częściami (udo przy łydce i pośladku) to ściśnięte ciało,
    // nie tło: wypełnia je sąsiednia skóra. Większe otwory (np. między ręką a tułowiem) zostają.
    zalejSzczeliny(R, SZCZELINA * K * K);
    const kr = new Uint8Array(w * h);
    // krawędź między sąsiadami p, q (prawo i dół)
    const brzeg = (p, q) => {
      const a = lab[p] >= 0, b = lab[q] >= 0;
      if (a !== b) return true;
      if (!a) return false;
      const dz = Math.abs(zb[p] - zb[q]);
      return dz > ((lab[p] === lab[q] || sasiednie(lab[p], lab[q])) ? PROG_TA_SAMA : PROG_INNA);
    };
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const o = y * w + x;
      if (x + 1 < w && brzeg(o, o + 1)) { kr[o] = 1; kr[o + 1] = 1; }
      if (y + 1 < h && brzeg(o, o + w)) { kr[o] = 1; kr[o + w] = 1; }
    }
    // pogrubienie krawędzi do promienia K (czyli kreska 2 jedn.)
    const r = K - 0.5, ri = Math.ceil(r), off = [];
    for (let dy = -ri; dy <= ri; dy++) for (let dx = -ri; dx <= ri; dx++) if (dx * dx + dy * dy <= r * r) off.push([dx, dy]);
    const ink = new Uint8Array(w * h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (!kr[y * w + x]) continue;
      for (const [dx, dy] of off) {
        const xx = x + dx, yy = y + dy;
        if (xx >= 0 && yy >= 0 && xx < w && yy < h) ink[yy * w + xx] = 1;
      }
    }
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const g = cv.getContext('2d'), im = g.createImageData(w, h), d = im.data;
    for (let o = 0; o < w * h; o++) {
      let c = null;
      if (ink[o]) c = cI; else if (lab[o] >= 0) c = dal[o] ? cF : cS;
      if (!c) continue;
      d[o * 4] = c[0]; d[o * 4 + 1] = c[1]; d[o * 4 + 2] = c[2]; d[o * 4 + 3] = 255;
    }
    g.putImageData(im, 0, 0);
    return cv.toDataURL('image/png');
  }
  function zalejSzczeliny(R, maxPole) {
    const { w, h, zb, lab, dal } = R, seen = new Uint8Array(w * h), st = [];
    for (let o0 = 0; o0 < w * h; o0++) {
      if (lab[o0] >= 0 || seen[o0]) continue;
      const pole = [];
      let brzeg = false;
      st.push(o0); seen[o0] = 1;
      while (st.length) {
        const o = st.pop(), x = o % w, y = (o - x) / w;
        pole.push(o);
        if (x === 0 || y === 0 || x === w - 1 || y === h - 1) brzeg = true;
        for (const q of [x > 0 ? o - 1 : -1, x < w - 1 ? o + 1 : -1, y > 0 ? o - w : -1, y < h - 1 ? o + w : -1]) {
          if (q >= 0 && !seen[q] && lab[q] < 0) { seen[q] = 1; st.push(q); }
        }
      }
      if (brzeg || pole.length > maxPole) continue;
      // wypełnij od brzegów do środka: każdy piksel bierze etykietę i głębokość od sąsiada (najpłytszego)
      let zostalo = pole;
      while (zostalo.length) {
        const nast = [], zm = [];
        for (const o of zostalo) {
          const x = o % w;
          let best = -1;
          for (const q of [x > 0 ? o - 1 : -1, x < w - 1 ? o + 1 : -1, o - w, o + w]) {
            if (q >= 0 && q < w * h && lab[q] >= 0 && (best < 0 || zb[q] < zb[best])) best = q;
          }
          if (best >= 0) zm.push([o, best]); else nast.push(o);
        }
        if (!zm.length) break;
        for (const [o, q] of zm) { lab[o] = lab[q]; zb[o] = zb[q]; dal[o] = dal[q]; }
        zostalo = nast;
      }
    }
  }

  // Etykiety = numer kości z siatka-ciala.js (0–10); bryły: stopa L/P 11/12, dłoń L/P 13/14, szyja = kość 2.
  const SASIEDZI = ['0,1', '1,2', '3,4', '5,6', '7,8', '9,10', '0,3', '0,5', '2,7', '2,9', '4,11', '6,12', '8,13', '10,14'];
  // Kości tej samej części stykające się w stawie (udo–goleń, ramię–przedramię, kręgosłup): ciągła skóra, bez kreski.
  function sasiednie(a, b) {
    const k = a < b ? a + ',' + b : b + ',' + a;
    return SASIEDZI.includes(k);
  }

  function renderPozaZSiatki(rig, poseKey, boczny) {
    const E = E0(), MC = E.MODEL_CIALA;
    const M = E.modelCiala(rig), S = E.siatkaCiala(rig, M);
    const { P: J, T } = S.kosciPozy(MC.POSES[poseKey]);
    stopyPodKolanami(S, M, MC.POSES[poseKey], J, T);
    rekiNaKolana(S, rig, J, T);
    const sk = skorujDQ(S, T, wagiPachwiny(S, rig, M));
    opadPiersi(S, sk.tulow.v, J, rig);
    const czesci = [];
    // przy widoku z boku patrzymy od strony L (x < 0): strona P jest dalsza i ciemniejsza
    const dalsza = (nazwa) => boczny && /P$/.test(nazwa);
    for (const c of S.czesci) czesci.push({ nazwa: c.nazwa, v: sk[c.nazwa].v, kosc: sk[c.nazwa].kosc, F: S.F[c.nazwa], dalsza: dalsza(c.nazwa) });
    const bryla = (nazwa, e, dal, lab) => czesci.push({ nazwa, v: e.v, F: trojkaty(e), kosc: null, lab, dalsza: dal });
    // szyja od podstawy do głowy
    bryla('szyja', elipsoida(J.szyja, J.glowa, rig.nw * 1.05, rig.nw * 0.95, 20, 10), false, 2);
    for (const n of ['L', 'P']) {
      const k = J['kostka' + n], s = J['srodstopie' + n];
      const d = [s.x - k.x, s.y - k.y, s.z - k.z], L = Math.hypot(...d);
      const pal = { x: k.x + d[0] / L * rig.footLen * 0.95, y: k.y + d[1] / L * rig.footLen * 0.95, z: k.z + d[2] / L * rig.footLen * 0.95 };
      const piet = { x: k.x - d[0] / L * rig.an * 0.9, y: k.y - d[1] / L * rig.an * 0.9 + rig.an * 0.5, z: k.z - d[2] / L * rig.an * 0.9 };
      bryla('stopa' + n, elipsoida(piet, pal, rig.an * 0.8, rig.an * 0.6, 16, 10, 1.6), dalsza('x' + n), n === 'L' ? 11 : 12);
      const l = J['lokiec' + n], w = J['nadgarstek' + n];
      const e0 = [w.x - l.x, w.y - l.y, w.z - l.z], L0 = Math.hypot(...e0);
      const e = [e0[0] / L0 * 0.4, e0[1] / L0 * 0.4 + 0.45, e0[2] / L0 * 0.4 + 0.8], Le = Math.hypot(...e);   // dłoń przewieszona przez kolano
      const dl = { x: w.x + e[0] / Le * rig.handW * 2.3, y: w.y + e[1] / Le * rig.handW * 2.3, z: w.z + e[2] / Le * rig.handW * 2.3 };
      bryla('dlon' + n, elipsoida(w, dl, rig.wristR * 1.25, rig.wristR * 1.0, 16, 8), dalsza('x' + n), n === 'L' ? 13 : 14);
    }
    // poprawka 3: stopy na ziemi
    let maxY = -Infinity;
    for (const c of czesci) for (let i = 1; i < c.v.length; i += 3) maxY = Math.max(maxY, c.v[i]);
    const dy = rig.grd - maxY;
    for (const c of czesci) for (let i = 1; i < c.v.length; i += 3) c.v[i] += dy;
    // wyśrodkowanie w poziomie (z boku), jak w starym rysunku
    const sx = (o) => boczny ? o[2] : o[0];
    let mn = Infinity, mx = -Infinity;
    for (const c of czesci) for (let i = 0; i < c.v.length; i += 3) { const v = sx([c.v[i], 0, c.v[i + 2]]); mn = Math.min(mn, v); mx = Math.max(mx, v); }
    const CX = 100, dx = boczny ? CX - (mn + mx) / 2 : CX;
    // raster w ramce rysunku
    const ramka = { x0: mn - 4, y0: Math.min(...czesci.map((c) => Math.min(...c.v.filter((_, i) => i % 3 === 1)))) - 4 };
    ramka.W = mx - mn + 8; ramka.H = rig.grd + 4 - ramka.y0;
    const R = rasteruj(czesci, boczny ? 'bok' : 'przod', ramka);
    const skin = rig.C.look.skin || '#e6b894', farSkin = E.shadeHex(skin, 0.86);
    const png = obraz(R, skin, farSkin);
    // głowa 2D na stawie głowy (środek głowy = staw glowa, jak w staniu)
    const gA = Math.atan2(J.glowa.z - J.szyjaGora.z, J.szyjaGora.y - J.glowa.y) * 180 / Math.PI;
    const H = E.drawHead(rig, boczny, boczny ? {} : { pitchDeg: clamp(gA, -10, 30) });
    const hx = (boczny ? J.glowa.z : J.glowa.x) + dx, hy = J.glowa.y + dy;
    const hT = boczny ? `translate(${f(hx)} ${f(hy)}) rotate(${f(gA)})` : `translate(${f(hx)} ${f(hy)})`;
    let s = `<ellipse fill="#000" opacity=".17" cx="100" cy="${rig.grd + 2}" rx="${f(Math.max(28, (mx - mn) * 0.5))}" ry="5.5"/>`;
    s += `<g transform="${hT}">${H.back}</g>`;
    s += `<image href="${png}" x="${f(ramka.x0 + dx)}" y="${f(ramka.y0)}" width="${f(R.w / SKALA)}" height="${f(R.h / SKALA)}" preserveAspectRatio="none"/>`;
    s += `<g transform="${hT}">${H.face}</g>`;
    return `<svg viewBox="0 -10 200 302" xmlns="http://www.w3.org/2000/svg"><g transform="translate(100 ${rig.grd}) scale(${f(rig.sc)}) translate(-100 ${-rig.grd})">${s}</g></svg>`;
  }

  // Przełączenie tylko wybranych póz (na razie Kucanie); reszta zostaje na starych rysunkach.
  const E = E0();
  if (E && E.renderMannequin && E.drawHead) {
    const stary = E.renderMannequin;
    E.renderMannequinStary = stary;
    E.renderMannequin = (rig, poseKey, sideView) => POZY_Z_SIATKI.includes(poseKey) && E.modelCiala && E.siatkaCiala
      ? renderPozaZSiatki(rig, poseKey, sideView) : stary(rig, poseKey, sideView);
    E.renderPozaZSiatki = renderPozaZSiatki;
    E.POZY_Z_SIATKI = POZY_Z_SIATKI;
    E.pozaZSiatki = { rekiNaKolana, skorujDQ, POZY_Z_SIATKI };
  }
})();
