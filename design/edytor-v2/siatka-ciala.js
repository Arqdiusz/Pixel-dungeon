// siatka-ciala.js — P2 i P3 z MODEL-CIALA.md (sekcja 7): jedna siatka ciała w staniu i zwykłe skórowanie.
// Siatka powstaje z modelu liczbowego (EdytorV2.modelCiala): tułów ze stacji M (przekroje z pośladkami jako
// płatami skóry, piersi jako wypukłość na klatce), nogi i ręce jako rury o promieniach z rysunków 2D.
// Nic jeszcze jej nie rysuje (rysunki i kukła 3D bez zmian), więc wygląd gry się nie zmienia.
// Układ jak w model-ciala.js: x w prawo, y w dół (jak w rysunku 2D), z do przodu.
//
//   S = EdytorV2.siatkaCiala(rig, M, { piersi: true })
//   S.czesci: [{ nazwa, seg, ys, v }]  v = Float64Array xyz, wiersz po wierszu (ys[i] = wysokość wiersza i)
//   S.F: trójkąty po częściach, S.obrys(czesc, 'przod'|'bok', y) = { min, max } rzutu części (x albo z) na wysokości y
//   S.skin: P3, wagi automatyczne (S.waga[nazwa] = Float32Array n×kości) i S.skoruj(poza) = nowe położenia wierzchołków
// Test: tools/test-siatka.js
(function () {
  'use strict';
  const E0 = () => window.EdytorV2;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const EPS = 1e-7;
  const SEG_TULOW = 120, SEG_KONCZ = 24;
  const KROK_Y = 2;                    // największy odstęp wierszy tułowia, px
  const KROK_NOGI = 3;

  // Wartość odcinkami liniowa po punktach [x, y] (y rosnące lub malejące).
  function poLinii(pts, y) {
    const a = pts.slice().sort((p, q) => p[1] - q[1]);
    if (y <= a[0][1]) return a[0][0];
    for (let i = 1; i < a.length; i++) {
      if (y <= a[i][1]) return lerp(a[i - 1][0], a[i][0], (y - a[i - 1][1]) / ((a[i][1] - a[i - 1][1]) || 1));
    }
    return a[a.length - 1][0];
  }

  // Głębokość nogi z boku wzdłuż osi (z = 0 to oś ciała; kolano i biodro w z = 1 jak w szkielecie). Wzory z drawOrganicLegSide.
  function glebokoscNogi(rig, y, dome) {
    const hipY = rig.yC - 2;
    if (y <= rig.yK) {
      const s = clamp((y - hipY) / (rig.yK - hipY), 0, 1);
      const quad = rig.thighR0 * (0.94 - 0.34 * s) + rig.thighR0 * 0.14 * Math.sin(s * Math.PI);
      const ham = rig.thighR0 * (0.88 - 0.34 * s) + rig.thighR0 * 0.10 * Math.sin(s * Math.PI);
      return { przod: 1 + quad, tyl: ham - 1 };
    }
    const s = clamp((y - rig.yK) / (rig.yAnk - rig.yK), 0, 1);
    const shinR = lerp(rig.kn * 0.92, rig.an * 0.96, Math.pow(s, 0.8));
    const calfBase = lerp(rig.kn * 0.86, rig.an * 0.98, s);
    const calfBelly = Math.max(0, rig.cf - calfBase * 0.68) * dome(s, 0.34, 0.34, 0.65, 0.84);
    return { przod: 1 + shinR, tyl: calfBase + calfBelly - 1 };
  }

  // Promień ręki w odległości s (0–1) wzdłuż górnej (g) i dolnej (d) części, jak w drawOrganicArm.
  function promienRamienia(rig, czesc, s, dome) {
    if (czesc === 'g') return lerp(rig.armR, rig.foreR * 0.96, s) + rig.armR * 0.08 * Math.sin(s * Math.PI);
    return lerp(rig.foreR, rig.wristR, Math.pow(s, 0.78)) + rig.foreR * 0.08 * dome(s, 0.25, 0.25, 0.55, 0.9);
  }

  function siatkaCiala(rig, M, opcje) {
    const E = E0(), MC = E.MODEL_CIALA, dome = E.dome, sstep = E.sstep;
    const opt = Object.assign({ piersi: true }, opcje);
    const czesci = [];
    const dodaj = (nazwa, seg, wiersze) => {
      // wiersze: [{ y, pts: [[x, z], ...seg] }]
      const v = new Float64Array(wiersze.length * seg * 3), ys = [];
      wiersze.forEach((w, i) => {
        ys.push(w.y);
        for (let j = 0; j < seg; j++) {
          const o = (i * seg + j) * 3;
          v[o] = w.pts[j][0]; v[o + 1] = w.y; v[o + 2] = w.pts[j][1];
        }
      });
      const c = { nazwa, seg, ys, v, n: wiersze.length * seg };
      czesci.push(c);
      return c;
    };

    // ---------- tułów: wiersze co ≤ 2 px, w stacjach (przy skoku obrysu dwa wiersze tuż nad i tuż pod) ----------
    const st = M.stations.filter((s) => s.part !== 'uda');
    const wierszeY = [];
    const wpisz = (y, side) => wierszeY.push({ y, side });
    for (let i = 0; i < st.length; i++) {
      const s = st[i], d = (fn) => Math.abs(fn(s.y - EPS) - fn(s.y + EPS)) > 1e-3;
      const skok = i > 0 && i < st.length - 1 && (d(M.widthAt) || d(M.frontAt) || d(M.backAt) || d((y) => M.backAt(y, 0)));
      if (skok) { wpisz(s.y, -1); wpisz(s.y, 1); } else wpisz(s.y, 0);
      if (i < st.length - 1) {
        const n = Math.ceil((st[i + 1].y - s.y) / KROK_Y);
        for (let k = 1; k < n; k++) wpisz(lerp(s.y, st[i + 1].y, k / n), 0);
      }
    }
    const bp = M.butt ? M.butt.params : null;
    function stacjaWiersza(y) {
      let i = 0;
      while (i < st.length - 2 && st[i + 1].y < y) i++;
      const a = st[i], b = st[i + 1], t = clamp((y - a.y) / ((b.y - a.y) || 1), 0, 1);
      const r = { s: M.widthAt(y), f: M.frontAt(y), b: M.backAt(y), b0: M.backAt(y, 0) };
      const o = { y, r, n: { f: lerp(a.n.f, b.n.f, t), b: lerp(a.n.b, b.n.b, t) } };
      if (bp && r.b - r.b0 > 0.05) MC.makeLobe(o, r.b - r.b0, bp);
      return o;
    }
    // piersi: wypukłość na klatce (kopuła nad owalem podstawy z M.piersi), szczyt = zMid + h
    const piersi = [];
    if (opt.piersi && rig.fem) {
      for (const k of [-1, 1]) {
        const Pi = M.piersi(k), B = Pi.podstawa, sh = Pi.bustY || 0;
        const yMid = lerp(B.yTop, B.yFold, 0.55) + sh;
        const cx = B.srodek[0];
        piersi.push({
          k, cx, rx: Math.max(1, B.rx), yMid,
          up: Math.max(1, yMid - (B.yTop + sh)), dn: Math.max(1, B.yFold + sh - yMid),
          h: Math.max(0, Pi.objetosc.h + B.zMid - M.frontZAt(cx, yMid - sh))
        });
      }
    }
    const tulow = wierszeY.map(({ y, side }) => {
      const stn = stacjaWiersza(y + side * EPS);
      const pts = MC.ring(stn, SEG_TULOW);
      for (const p of piersi) {
        for (const q of pts) {
          if (q[1] <= 0) continue;
          const dx = (q[0] - p.cx) / p.rx, dy = (y - p.yMid) / (y < p.yMid ? p.up : p.dn);
          const d = Math.hypot(dx, dy);
          if (d < 1) { const dz = p.h * Math.pow(0.5 + 0.5 * Math.cos(Math.PI * d), 1.2); q[1] += dz; q[2] = (q[2] || 0) + dz; }
        }
      }
      return { y, pts };
    });
    const ctul = dodaj('tulow', SEG_TULOW, tulow);
    // wysokość wypukłości piersi w każdym wierzchołku tułowia (P4: opad piersi w pozie)
    ctul.piersiH = Float32Array.from(tulow.flatMap((w) => w.pts.map((q) => q[2] || 0)));

    // ---------- nogi: rury od krocza do kostki; obrys z przodu z buildStandingLegsFrontPoints, z boku z drawOrganicLegSide ----------
    const { outLeg, inLeg } = E.buildStandingLegsFrontPoints(rig);
    const yC = rig.yC, yKonca = yC + 14;
    const ysN = new Set([yC, rig.yK, rig.yAnk, yKonca]);
    for (const p of outLeg) if (p[1] > yC) ysN.add(p[1]);
    for (const p of inLeg) if (p[1] > yC) ysN.add(p[1]);
    let lista = [...ysN].sort((a, b) => a - b), ys2 = [lista[0]];
    for (let i = 1; i < lista.length; i++) {
      const n = Math.ceil((lista[i] - lista[i - 1]) / KROK_NOGI);
      for (let k = 1; k <= n; k++) ys2.push(lerp(lista[i - 1], lista[i], k / n));
    }
    // skoki obrysu z boku (kolano: udo → goleń, koniec obrysu tułowia pod kroczem): dwa wiersze tuż nad i tuż pod
    ys2 = ys2.flatMap((y) => (y === rig.yK || y === yKonca) ? [y - EPS, y + EPS] : [y]);
    for (const k of [-1, 1]) {
      const w = ys2.map((y) => {
        const out = poLinii(outLeg, y), inn = poLinii(inLeg, y);
        const g = glebokoscNogi(rig, y, dome);
        let zf = g.przod, zb = g.tyl;
        if (y <= yKonca) { zf = Math.max(zf, M.frontAt(y)); zb = Math.max(zb, M.backAt(y)); }
        const cx = (out + inn) / 2, rx = (out - inn) / 2, pts = [];
        for (let j = 0; j < SEG_KONCZ; j++) {
          const th = (j / SEG_KONCZ) * Math.PI * 2, c = Math.cos(th);
          pts.push([k * (cx + rx * Math.sin(th)), (c >= 0 ? zf : zb) * c]);
        }
        return { y, pts };
      });
      dodaj('noga' + (k < 0 ? 'L' : 'P'), SEG_KONCZ, w);
    }

    const osRamion = {};   // oś ręki siatki w staniu (bark, łokieć, nadgarstek); P4 zgina rękę wokół niej
    // ---------- ręce: rury wzdłuż barku–łokcia–nadgarstka z rysunku z przodu (armSide), promień jak w drawOrganicArm ----------
    for (const k of [-1, 1]) {
      const sx = k * rig.shX, sy = rig.shY, wx = k * rig.handRestX, wy = sy + rig.armLen * 0.86;
      const ex = lerp(sx, wx, 0.48) + k * 1.2, ey = lerp(sy, wy, 0.49);
      const z0 = -rig.armR * 0.46;
      osRamion[k < 0 ? 'L' : 'P'] = { bark: { x: sx, y: sy, z: z0 }, lokiec: { x: ex, y: ey, z: z0 }, nadgarstek: { x: wx, y: wy, z: z0 } };
      const ysR = [];
      for (const [a, b] of [[sy, ey], [ey, wy]]) {
        const n = Math.ceil((b - a) / KROK_NOGI);
        for (let i = ysR.length ? 1 : 0; i <= n; i++) ysR.push(lerp(a, b, i / n));
      }
      const w = ysR.map((y) => {
        const gora = y <= ey;
        const [ax, ay, bx, by] = gora ? [sx, sy, ex, ey] : [ex, ey, wx, wy];
        const s = clamp((y - ay) / ((by - ay) || 1), 0, 1);
        const cx = lerp(ax, bx, s), r = promienRamienia(rig, gora ? 'g' : 'd', s, dome);
        const cosA = Math.abs(by - ay) / Math.hypot(bx - ax, by - ay);
        const rx = r / cosA, pts = [];
        for (let j = 0; j < SEG_KONCZ; j++) {
          const th = (j / SEG_KONCZ) * Math.PI * 2;
          pts.push([cx + rx * Math.sin(th), z0 + r * Math.cos(th)]);
        }
        return { y, pts };
      });
      dodaj('ramie' + (k < 0 ? 'L' : 'P'), SEG_KONCZ, w);
    }

    // ---------- trójkąty (rzędy między wierszami, szwy zamknięte) ----------
    const F = {};
    for (const c of czesci) {
      const rows = c.ys.length, f = [];
      for (let i = 0; i < rows - 1; i++) {
        for (let j = 0; j < c.seg; j++) {
          const a = i * c.seg + j, b = i * c.seg + (j + 1) % c.seg, a2 = a + c.seg, b2 = b + c.seg;
          f.push(a, b, a2, b, b2, a2);
        }
      }
      F[c.nazwa] = new Uint32Array(f);
    }

    // Rzut części na oś x (przod) albo z (bok) na wysokości y: liniowo między wierszami, po kolumnach.
    function obrys(nazwa, widok, y) {
      const c = czesci.find((q) => q.nazwa === nazwa), o = widok === 'przod' ? 0 : 2;
      const ys = c.ys;
      if (y < ys[0] - 1e-9 || y > ys[ys.length - 1] + 1e-9) return null;
      let i = 0;
      while (i < ys.length - 2 && ys[i + 1] < y) i++;
      const h = ys[i + 1] - ys[i], t = h > 1e-9 ? clamp((y - ys[i]) / h, 0, 1) : 0;
      let mn = Infinity, mx = -Infinity;
      for (let j = 0; j < c.seg; j++) {
        const a = c.v[(i * c.seg + j) * 3 + o], b = c.v[((i + 1) * c.seg + j) * 3 + o], v = lerp(a, b, t);
        if (v < mn) mn = v;
        if (v > mx) mx = v;
      }
      return { min: mn, max: mx };
    }

    const S = { czesci, F, obrys, opcje: opt, osRamion, glebokoscNogi: (y) => glebokoscNogi(rig, y, dome) };
    skin(S, rig, M, sstep);
    return S;
  }

  // ---------- P3: wagi automatyczne i zwykłe skórowanie (liniowe, bez poprawek) ----------
  // Kości = odcinki szkieletu M.szkielet (spoczynek vs poza). Waga wychodzi z położenia punktu względem stawu:
  // w strefie ±R wokół stawu (R zależy od grubości kończyny lub tułowia) kość nadrzędna przechodzi gładko w podrzędną.
  const KOSCI = [
    ['kr1', 'krocze', 'ledzwie'], ['kr2', 'ledzwie', 'klatka'], ['kr3', 'klatka', 'szyja'],
    ['udoL', 'biodroL', 'kolanoL'], ['golenL', 'kolanoL', 'kostkaL'], ['udoP', 'biodroP', 'kolanoP'], ['golenP', 'kolanoP', 'kostkaP'],
    ['ramieL', 'barkL', 'lokiecL'], ['przedramieL', 'lokiecL', 'nadgarstekL'], ['ramieP', 'barkP', 'lokiecP'], ['przedramieP', 'lokiecP', 'nadgarstekP']
  ];
  const IDX = {};
  KOSCI.forEach((k, i) => { IDX[k[0]] = i; });

  function skin(S, rig, M, sstep) {
    const SK = M.szkielet, R0 = SK.spoczynek;
    const yC = rig.yC;
    // spine: wysokości stawów od krocza w górę, promienie stref
    const yS = [R0.krocze.y, R0.ledzwie.y, R0.klatka.y, R0.szyja.y];
    const rS = [0, 1, 2].map((j) => j === 0 ? 0 : 0.4 * Math.min(Math.abs(yS[j - 1] - yS[j]), Math.abs(yS[j] - yS[j + 1])));
    const rHip = rig.thighR0 * 0.8, rKnee = rig.kn * 1.1, rSh = rig.armR, rEl = rig.foreR;
    const yHip = R0.biodroL.y, yKn = R0.kolanoL.y, ySh = R0.barkL.y, yEl = R0.lokiecL.y;
    const nb = KOSCI.length;
    const ss = (r, d) => sstep(-r, r, d);
    const waga = {};
    for (const c of S.czesci) {
      const w = new Float64Array(c.n * nb);
      for (let i = 0; i < c.ys.length; i++) {
        const y = c.ys[i];
        for (let j = 0; j < c.seg; j++) {
          const o = (i * c.seg + j) * nb, x = c.v[(i * c.seg + j) * 3];
          const kon = c.nazwa === 'tulow' ? 0 : c.nazwa[c.nazwa.length - 1];
          const a = new Float64Array(nb);
          // kręgosłup: t1, t2 = przejścia na stawach lędźwie i klatka (a rośnie ku górze)
          const sp = (mnoz) => {
            const t1 = ss(rS[1], yS[1] - y), t2 = ss(rS[2], yS[2] - y);
            a[0] += mnoz * (1 - t1); a[1] += mnoz * t1 * (1 - t2); a[2] += mnoz * t2;
          };
          if (c.nazwa === 'tulow') {
            const strona = x < 0 ? 'L' : 'P';
            const hx = sstep(0.1 * Math.abs(R0.biodroP.x), 0.9 * Math.abs(R0.biodroP.x), Math.abs(x));
            const wl = hx * ss(rHip, y - yHip);
            sp(1 - wl);
            const tk = ss(rKnee, y - yKn);
            a[IDX['udo' + strona]] += wl * (1 - tk); a[IDX['golen' + strona]] += wl * tk;
          } else if (c.nazwa.startsWith('noga')) {
            const th = ss(rHip, y - yHip), tk = ss(rKnee, y - yKn);
            a[0] += 1 - th;
            a[IDX['udo' + kon]] += th * (1 - tk); a[IDX['golen' + kon]] += th * tk;
          } else {
            const ts = ss(rSh, y - ySh), te = ss(rEl, y - yEl);
            a[2] += 1 - ts;
            a[IDX['ramie' + kon]] += ts * (1 - te); a[IDX['przedramie' + kon]] += ts * te;
          }
          let sum = 0;
          for (let b = 0; b < nb; b++) sum += a[b];
          for (let b = 0; b < nb; b++) w[o + b] = a[b] / sum;
        }
      }
      waga[c.nazwa] = w;
    }
    S.waga = waga;
    S.kosci = KOSCI.map((k) => k[0]);
    S.obrot = (p, q, r, t) => obrot(norm(p, q), norm(r, t));   // obrót z kierunku p→q na kierunek r→t

    // Obrót najkrótszą drogą z kierunku u do kierunku v (macierz 3×3 wierszami).
    const norm = (p, q) => { const d = [q.x - p.x, q.y - p.y, q.z - p.z], l = Math.hypot(...d) || 1; return d.map((t) => t / l); };
    function obrot(u, v) {
      const c = u[0] * v[0] + u[1] * v[1] + u[2] * v[2];
      let ax = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
      let s = Math.hypot(...ax);
      if (s < 1e-9) {
        if (c > 0) return [1, 0, 0, 0, 1, 0, 0, 0, 1];
        ax = Math.abs(u[0]) < 0.9 ? [0, -u[2], u[1]] : [u[2], 0, -u[0]];   // przeciwny kierunek: oś prostopadła do u
        s = Math.hypot(...ax);
      }
      const [x, y, z] = ax.map((t) => t / s), ang = s < 1e-9 ? Math.PI : Math.atan2(s, c) , co = Math.cos(ang), si = Math.sin(ang), k = 1 - co;
      return [co + x * x * k, x * y * k - z * si, x * z * k + y * si,
        y * x * k + z * si, co + y * y * k, y * z * k - x * si,
        z * x * k - y * si, z * y * k + x * si, co + z * z * k];
    }

    // Przekształcenia kości w pozie (zmien: opcjonalna poprawka stawów): v' = R·(v − A) + B (R wierszami). P4 (poza-z-siatki.js) miesza je kwaternionami.
    S.kosciPozy = (poza, zmien) => {
      const P = SK.ustaw(poza);
      if (zmien) zmien(P);                 // poprawki położeń stawów (np. dłonie na kolanach) przed liczeniem kości
      return { P, T: KOSCI.map(([, a, b]) => ({ R: obrot(norm(R0[a], R0[b]), norm(P[a], P[b])), A: R0[a], B: P[a] })) };
    };
    S.skoruj = (poza) => {
      const T = S.kosciPozy(poza).T;
      const out = {};
      for (const c of S.czesci) {
        const w = S.waga[c.nazwa], v = new Float64Array(c.n * 3);
        for (let i = 0; i < c.n; i++) {
          const x = c.v[i * 3], y = c.v[i * 3 + 1], z = c.v[i * 3 + 2];
          let px = 0, py = 0, pz = 0;
          for (let b = 0; b < nb; b++) {
            const wb = w[i * nb + b];
            if (!wb) continue;
            const t = T[b], r = t.R, dx = x - t.A.x, dy = y - t.A.y, dz = z - t.A.z;
            px += wb * (r[0] * dx + r[1] * dy + r[2] * dz + t.B.x);
            py += wb * (r[3] * dx + r[4] * dy + r[5] * dz + t.B.y);
            pz += wb * (r[6] * dx + r[7] * dy + r[8] * dz + t.B.z);
          }
          v[i * 3] = px; v[i * 3 + 1] = py; v[i * 3 + 2] = pz;
        }
        out[c.nazwa] = v;
      }
      return out;
    };
  }

  const api = { siatkaCiala };
  if (typeof window !== 'undefined') window.EdytorV2 = Object.assign(window.EdytorV2 || {}, api);
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
