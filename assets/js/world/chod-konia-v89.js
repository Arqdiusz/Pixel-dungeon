'use strict';
/* chod-konia-v89.js — płynny chód konia za giermkiem (prośba Arka 26.12).
 * Koń na planszy nie skacze po polach. Idzie dokładnie po śladzie giermka (tak samo skręca), tuż za nim, w drugim planie.
 * Ślad to łamana z rysowanych pozycji giermka, s = droga konia po śladzie. Koń dąży do miejsca ODSTEP pól za giermkiem:
 * im dalej został, tym szybciej idzie, więc sam rusza, zwalnia i staje bez szarpnięć.
 * Położenie w zasadach gry (h.x, h.y) to dalej całe pole obok giermka; tu jest tylko obraz.
 * Woła: travel-v36.js (sladem, cofnij), rysuje render-1.js (poz). */
(() => {
  const ODSTEP = 0.5, // pola za giermkiem, gdy stoją
    GONI = 0.085, // s: mniejsza liczba = koń trzyma się bliżej w marszu
    MAKS = 11, // pól na sekundę, najszybszy bieg po gwizdnięciu
    KLATEK = 3; // klatek kroku na pole
  let st = null;
  const odl = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const pola = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  // Za kim idzie koń: zwykle za bohaterem; w prologu (gracz prowadzi Dobromira) Chaber idzie za giermkiem.
  const pan = () => (asMaster() ? S.p : hero());

  function nowy(h, punkty) {
    st = { h, map: h.map, lx: h.x, ly: h.y, pkt: [], s: 0, droga: 0, t: 0, dir: h.dir || 'right', idzie: false };
    punkty.forEach(dodaj);
    return st;
  }
  function dodaj(p) {
    const o = st.pkt.at(-1), d = o ? odl(o, p) : 0;
    if (o && d < 0.001) return;
    st.pkt.push({ x: p.x, y: p.y, l: o ? o.l + d : 0 });
  }
  const aktualny = (h) => st && st.h === h && st.map === h.map && st.lx === h.x && st.ly === h.y;
  function miejsce(s) {
    const P = st.pkt;
    let i = 1;
    while (i < P.length - 1 && P[i].l < s) i++;
    if (P.length < 2) return { x: P[0].x, y: P[0].y, dx: 0, dy: 0 };
    const a = P[i - 1], b = P[i], k = Math.max(0, Math.min(1, (s - a.l) / (b.l - a.l)));
    return { x: a.x + (b.x - a.x) * k, y: a.y + (b.y - a.y) * k, dx: b.x - a.x, dy: b.y - a.y };
  }

  // Najkrótsza droga po planszy od konia do giermka (pola razem z końcami) albo null.
  function trasa(od, cel) {
    const q = [{ x: od.x, y: od.y }], byly = new Set([od.x + ',' + od.y]);
    for (const p of q) {
      if (p.x === cel.x && p.y === cel.y) {
        const t = [];
        for (let k = p; k; k = k.z) t.unshift({ x: k.x, y: k.y });
        return t;
      }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = p.x + dx, y = p.y + dy, k = x + ',' + y;
        if (byly.has(k) || blocked(x, y)) continue;
        byly.add(k);
        q.push({ x, y, z: p });
      }
    }
    return null;
  }

  // Giermek zrobił krok albo gwizdnął: koń przechodzi na pole za nim. Z daleka biegnie całą trasę.
  function sladem(h, a) {
    if (pola(h, a) <= 1) return;
    const [vx, vy] = vector(a), za = { x: a.x - vx, y: a.y - vy };
    if (pola(h, za) <= 1 && !blocked(za.x, za.y)) {
      const byl = aktualny(h);
      h.x = za.x;
      h.y = za.y;
      if (byl) { st.lx = h.x; st.ly = h.y; }
      return;
    }
    const t = trasa(h, a);
    if (!t) return;
    const start = aktualny(h) ? miejsce(st.s) : t[0];
    h.x = t.at(-2).x;
    h.y = t.at(-2).y;
    nowy(h, [start, ...t.slice(1)]);
  }
  // Po zejściu z siodła koń stoi tam, gdzie giermek, i cofa się o pół pola.
  function cofnij(h, a) {
    nowy(h, [h, a]);
    st.s = st.pkt.at(-1).l;
    st.dir = h.dir = a.dir || 'right';
  }

  // Obraz konia w tej klatce; g = rysowana pozycja giermka, za = koń idzie za nim (inaczej stoi).
  function poz(h, g, za) {
    const t = performance.now();
    if (!aktualny(h)) nowy(h, za && pola(h, pan()) <= 1 ? [h, g] : [h]);
    if (za) {
      const o = st.pkt.at(-1);
      const blisko = pola(h, pan()) <= 1;
      if (odl(o, g) > 2.5 && blisko) nowy(h, [h, g]); // cofnięcie ruchu, wczytanie, przeniesienie
      else if (blisko || odl(o, g) < 1.6) dodaj(g); // z daleka czeka na trasę z następnego kroku
    }
    const dt = st.t ? Math.min(0.1, (t - st.t) / 1000) : 0,
      cel = Math.max(st.s, st.pkt.at(-1).l - ODSTEP),
      cofa = za && st.pkt.at(-1).l - st.s < ODSTEP - 0.01 && st.s > 0 && !motions.has(asMaster() ? 'squire' : 'actor');
    st.t = t;
    const brak = cofa ? Math.max(0, st.pkt.at(-1).l - ODSTEP) - st.s : cel - st.s,
      krok = Math.sign(brak) * Math.min(Math.abs(brak) * (1 - Math.exp(-dt / GONI)), MAKS * dt);
    st.s += krok;
    st.droga += Math.abs(krok);
    st.idzie = Math.abs(brak) > 0.03;
    const m = miejsce(st.s);
    if (krok > 0.001 && (m.dx || m.dy)) st.dir = h.dir = direction(m.dx, m.dy);
    // Zużyty ślad za koniem znika.
    while (st.pkt.length > 2 && st.pkt[1].l < st.s - 2) st.pkt.shift(); // pole zapasu na drugiego konia (drugi)
    // Wpis w motions trzyma odrysowywanie planszy, dopóki koń nie stanie.
    if (st.idzie) motions.set('horse', { from: m, to: m, start: t, duration: 1000 });
    else motions.delete('horse');
    return { x: m.x, y: m.y, dir: st.dir, klatka: st.idzie ? Math.floor(st.droga * KLATEK) % 4 : null };
  }

  // Drugi koń na tym samym śladzie, pole za pierwszym (w prologu juczny za Chabrem). Przed początkiem śladu stoi.
  function drugi() {
    if (!st || st.pkt.length < 2) return st ? { x: st.pkt[0].x - 1, y: st.pkt[0].y, dir: st.dir, klatka: null } : null;
    const s = st.s - 1, m = miejsce(Math.max(st.pkt[0].l, s));
    let { x, y } = m;
    if (s < st.pkt[0].l) { const p0 = st.pkt[0], p1 = st.pkt[1], d = odl(p0, p1) || 1, r = st.pkt[0].l - s; x = p0.x - ((p1.x - p0.x) / d) * r; y = p0.y - ((p1.y - p0.y) / d) * r; }
    return { x, y, dir: (m.dx || m.dy) ? direction(m.dx, m.dy) : st.dir, klatka: st.idzie ? Math.floor(st.droga * KLATEK + 2) % 4 : null };
  }

  window.ChodKonia = { sladem, cofnij, poz, pan, drugi, get stan() { return st; } };
})();
