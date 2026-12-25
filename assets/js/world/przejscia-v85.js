/* v85: wyraźne przejścia między krainami.
   Zamiast bladej plamy i małej tabliczki: jasna ścieżka z poświatą ku krawędzi,
   strzałki na ziemi, dwa słupki po bokach przejścia i drogowskaz z nazwą krainy.
   Zamknięte przejście: szara poświata i szlaban w poprzek.
   Rysuje render-1.js (draw), kolory z theme.css (--px-…). */
(() => {
  const K = {};
  const kol = (n) => K[n] || (K[n] = Kolor('--px-' + n));
  const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };

  // Kierunek na zewnątrz mapy: {dx, dy}. Przejścia w głębi planszy dostają kierunek do najbliższego brzegu.
  function kierunek(e, m) {
    const odl = [[e.x, -1, 0], [m.w - 1 - e.x, 1, 0], [e.y, 0, -1], [m.h - 1 - e.y, 0, 1]].sort((a, b) => a[0] - b[0])[0];
    return { dx: odl[1], dy: odl[2] };
  }

  // Strzałka-szewron wskazująca (dx,dy), środek (cx,cy), ramię r, grubość 3 px z obrysem.
  function szewron(c, cx, cy, d, r, col, obrys) {
    const pts = [];
    for (let i = -r; i <= r; i++) {
      const a = r - Math.abs(i); // wierzchołek najdalej na zewnątrz
      pts.push(d.dx ? [cx + d.dx * (a - r / 2), cy + i] : [cx + i, cy + d.dy * (a - r / 2)]);
    }
    for (const [x, y] of pts) R(c, x - 2, y - 2, 5, 5, obrys);
    for (const [x, y] of pts) R(c, x - 1, y - 1, 3, 3, col);
  }

  function slupek(c, x, y, wys) {
    R(c, x - 3, y - wys - 1, 7, wys + 3, kol('obrys'));
    R(c, x - 2, y - wys, 5, wys + 1, kol('drewno'));
    R(c, x - 2, y - wys, 2, wys + 1, kol('drewno-jasne'));
    R(c, x - 3, y - wys - 3, 7, 3, kol('obrys'));
    R(c, x - 2, y - wys - 2, 5, 2, kol('drewno-jasne'));
  }

  // Drogowskaz: deska ze strzałką w stronę wyjścia i nazwą krainy, na słupku.
  function drogowskaz(c, px, py, d, tekst, zamkniete) {
    c.font = 'bold 12px system-ui, sans-serif';
    const tw = Math.ceil(c.measureText(tekst).width), w = tw + 12, h = 17, grot = 6;
    const slupH = 22;
    slupek(c, px, py, slupH);
    // deska nad słupkiem; poziome wyjście = deska-strzałka, pionowe = deska z grotem ^ / v
    const left = d.dx < 0, y0 = py - slupH - h + 2;
    let x0 = d.dx > 0 ? px - w + 6 : d.dx < 0 ? px - 6 : px - w / 2; // deska w głąb planszy, grot ku wyjściu
    const deska = zamkniete ? kol('deska-zamk') : kol('deska');
    // obrys
    R(c, x0 - 1, y0 - 1, w + 2, h + 2, kol('obrys'));
    if (d.dx) for (let i = 0; i <= grot; i++) { const s = h / 2 + 1 - (i * (h / 2 + 1)) / grot; R(c, left ? x0 - 1 - i : x0 + w + i, y0 + h / 2 - s, 1, s * 2, kol('obrys')); }
    R(c, x0, y0, w, h, deska);
    if (d.dx) for (let i = 0; i < grot; i++) { const s = h / 2 - (i * (h / 2)) / grot; R(c, left ? x0 - 1 - i : x0 + w + i, y0 + h / 2 - s, 1, s * 2, deska); }
    R(c, x0, y0 + h - 3, w, 2, kol('deska-cien'));
    R(c, x0, y0, w, 1, kol('deska-blask'));
    c.fillStyle = zamkniete ? kol('napis-zamk') : kol('napis');
    c.textBaseline = 'middle';
    c.fillText(tekst, Math.round(x0 + 6), Math.round(y0 + h / 2));
    if (!d.dx) szewron(c, Math.round(x0 + w / 2), d.dy < 0 ? y0 - 6 : y0 + h + 6, d, 3, deska, kol('obrys'));
  }

  function rysuj(c, m, e) {
    const ps = exitCells33(e, m), d = kierunek(e, m), zamk = !!e.locked;
    // 1. poświata: jaśniej ku krawędzi mapy (pole przed przejściem już lekko świeci)
    const pas = (x, y, od, ku) => {
      const g = d.dx
        ? c.createLinearGradient(d.dx > 0 ? x : x + T, 0, d.dx > 0 ? x + T : x, 0)
        : c.createLinearGradient(0, d.dy > 0 ? y : y + T, 0, d.dy > 0 ? y + T : y);
      g.addColorStop(0, kol(od));
      g.addColorStop(1, kol(ku));
      c.fillStyle = g;
      c.fillRect(x, y, T, T);
    };
    if (!zamk) for (const p of ps) pas((p.x - d.dx) * T, (p.y - d.dy) * T, 'swiatlo0', 'swiatlo-pol');
    for (const p of ps) {
      const x = p.x * T, y = p.y * T, g = d.dx
        ? c.createLinearGradient(d.dx > 0 ? x : x + T, 0, d.dx > 0 ? x + T : x, 0)
        : c.createLinearGradient(0, d.dy > 0 ? y : y + T, 0, d.dy > 0 ? y + T : y);
      g.addColorStop(0, kol(zamk ? 'swiatlo-zamk0' : 'swiatlo-pol'));
      g.addColorStop(1, kol(zamk ? 'swiatlo-zamk' : 'swiatlo'));
      c.fillStyle = g;
      c.fillRect(x, y, T, T);
    }
    // pas poświaty za krawędzią (pole poza przejściem, jeśli jest w granicach płótna)
    const za = ps.map((p) => ({ x: p.x + d.dx, y: p.y + d.dy })).filter((p) => p.x >= 0 && p.y >= 0 && p.x < m.w && p.y < m.h);
    for (const p of za) {
      const x = p.x * T, y = p.y * T, g = d.dx
        ? c.createLinearGradient(d.dx > 0 ? x : x + T, 0, d.dx > 0 ? x + T : x, 0)
        : c.createLinearGradient(0, d.dy > 0 ? y : y + T, 0, d.dy > 0 ? y + T : y);
      g.addColorStop(0, kol(zamk ? 'swiatlo-zamk' : 'swiatlo'));
      g.addColorStop(1, kol('swiatlo0'));
      c.fillStyle = g;
      c.fillRect(x, y, T, T);
    }
    // 2. strzałki na ziemi (dwie w środkowym polu, po jednej na bocznych)
    if (!zamk)
      for (const p of ps) {
        const sr = p.x === e.x && p.y === e.y, cx = p.x * T + 16, cy = p.y * T + 16;
        if (sr) { szewron(c, cx - d.dx * 6, cy - d.dy * 6, d, 5, kol('strzalka'), kol('strzalka-obrys')); szewron(c, cx + d.dx * 6, cy + d.dy * 6, d, 5, kol('strzalka'), kol('strzalka-obrys')); }
        else szewron(c, cx, cy, d, 4, kol('strzalka2'), kol('strzalka-obrys'));
      }
    // 3. słupki po bokach przejścia
    const pion = !d.dx, pierwszy = ps[0], ostatni = ps[ps.length - 1];
    const bok = (p, s) => pion ? { x: (s < 0 ? p.x : p.x + 1) * T, y: p.y * T + 22 } : { x: p.x * T + 16, y: (s < 0 ? p.y : p.y + 1) * T + 4 };
    const a = bok(pierwszy, -1), b = bok(ostatni, 1);
    slupek(c, a.x, a.y, 14);
    slupek(c, b.x, b.y, 14);
    if (zamk) {
      // szlaban
      const x0 = Math.min(a.x, b.x), y0 = Math.min(a.y, b.y);
      if (pion) { R(c, x0, a.y - 11, b.x - a.x, 5, kol('obrys')); R(c, x0 + 1, a.y - 10, b.x - a.x - 2, 3, kol('szlaban')); for (let x = x0 + 6; x < b.x - 4; x += 10) R(c, x, a.y - 10, 4, 3, kol('szlaban2')); }
      else { R(c, a.x - 2, y0 - 10, 5, b.y - a.y, kol('obrys')); R(c, a.x - 1, y0 - 9, 3, b.y - a.y - 2, kol('szlaban')); for (let y = y0 - 4; y < b.y - 14; y += 10) R(c, a.x - 1, y, 3, 4, kol('szlaban2')); }
    }
    // 4. drogowskaz z nazwą, krok w głąb planszy, przy słupku od strony „za plecami” tekstu
    const wg = { x: e.x - 2 * d.dx, y: e.y - 2 * d.dy };
    const spot = pion ? { x: (e.x + 2) * T - 4, y: wg.y * T + (d.dy < 0 ? 30 : 10) } : { x: wg.x * T + 16, y: (e.y - 1) * T + 6 };
    kolejka.push([spot.x, spot.y, d, e.label + (zamk ? ' (zamknięte)' : ''), zamk]);
  }

  // Deski rysowane na końcu klatki, żeby nie zasłaniały ich dachy ani drzewa.
  const kolejka = [];
  function tablice(c) {
    for (const t of kolejka.splice(0)) drogowskaz(c, ...t);
  }

  window.Przejscia85 = { rysuj, tablice, kierunek };
})();
