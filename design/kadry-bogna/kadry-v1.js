/* Kadry (przerywniki) — silnik i sceny „Noc u Bogny”.
 * Kadr 128×128 pikseli, płaskie prostokąty jak w grze (STYL.md), skalowany bez wygładzania.
 * Jedyny ruch: migotanie świecy (t = numer klatki). Kolory: zmienne --kd-… z kadry.css. */
window.Kadry = (() => {
  const N = 128;
  let g, P = {}, seed = 1;
  const css = getComputedStyle(document.documentElement);
  const K = n => P[n] || (P[n] = css.getPropertyValue('--kd-' + n).trim() || '#f0f');

  /* --- prymitywy --- */
  const R = (x, y, w, h, c) => { g.fillStyle = K(c); g.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
  const px = (x, y, c) => R(x, y, 1, 1, c);
  const ell = (cx, cy, rx, ry, c) => { for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry))); R(cx - w, cy + y, 2 * w + 1, 1, c); } };
  // elipsa z cieniem po prawej (światło z lewej): frac = szerokość cienia
  const ellS = (cx, cy, rx, ry, c, s, frac = .3) => { for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry))), sw = Math.round((2 * w + 1) * frac); R(cx - w, cy + y, 2 * w + 1 - sw, 1, c); R(cx + w + 1 - sw, cy + y, sw, 1, s); } };
  const line = (x0, y0, x1, y1, t, c) => { const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) || 1; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; R(x - t / 2, y - t / 2, t, t, c); } };
  const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const szum = (x, y, w, h, c, n) => { for (let i = 0; i < n; i++) px(x + Math.floor(rnd() * w), y + Math.floor(rnd() * h), c); };
  // tułów wierszami: hw(y) = połowa szerokości, cx(y) = środek; pasy światła: jasny | zwykły | cień
  const tulow = (y0, y1, cx, hw, c, cs, cj) => {
    for (let y = y0; y <= y1; y++) {
      const m = typeof cx === 'function' ? cx(y) : cx, h = Math.round(hw(y)), w = 2 * h + 1, xl = m - h;
      R(xl, y, w, 1, c);
      if (cj) R(xl + 1, y, Math.round(w * .28), 1, cj);
      R(xl + w - Math.round(w * .26), y, Math.round(w * .26), 1, cs);
    }
  };
  const lerp = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
  const krzywa = pts => y => { for (let i = 1; i < pts.length; i++) if (y <= pts[i][0]) return lerp(pts[i - 1][1], pts[i][1], (y - pts[i - 1][0]) / (pts[i][0] - pts[i - 1][0])); return pts[pts.length - 1][1]; };
  // ciepłe światło świecy: schodkowe kręgi z przezroczystością (bez gradientów)
  const blask = (cx, cy, r, a = .09) => { g.globalAlpha = a; for (let k = 5; k >= 1; k--) ell(cx, cy, Math.round(r * k / 5), Math.round(r * k / 5), 'blask'); g.globalAlpha = 1; };
  const mig = t => [0, 1, 0, -1, 1, 0, 2, 0][t % 8];
  const swieca = (x, y, h, t, dl = 1) => {
    const f = mig(t);
    R(x - 4, y + h, 9, 2, 'zelazo'); R(x - 3, y + h - 1, 7, 1, 'zelazo-j');
    R(x - 1, y, 3, h, 'wosk'); R(x + 1, y, 1, h, 'wosk-c'); px(x - 1, y + 3, 'wosk-c');
    R(x, y - 1, 1, 1, 'czern');
    R(x - 1, y - 4 - dl - Math.max(0, f), 3, 3 + dl, 'plomien'); R(x, y - 6 - dl - f, 1, 3 + dl, 'plomien2');
  };
  const dlonGiermka = (x, y, s = 1) => { // grzbiet dłoni leżącej płasko, palce w prawo
    R(x, y, 22 * s, 13 * s, 'g-skora'); R(x, y + 9 * s, 22 * s, 4 * s, 'g-skora-c');
    [[0, 15], [4, 17], [8, 16], [11, 12]].forEach(([dy, w]) => { R(x + 21 * s, y + dy * s, w * s, 3 * s, 'g-skora'); R(x + 21 * s, y + (dy + 2) * s, w * s, 1, 'g-skora-c'); });
    R(x + 6 * s, y - 4 * s, 12 * s, 4 * s, 'g-skora'); R(x + 6 * s, y - 1 * s, 12 * s, 1, 'g-skora-c');
  };
  const scianaIzby = (t, sx, sy, r = 52) => {
    R(0, 0, N, N, 'sciana0');
    for (let x = 6; x < N; x += 17) R(x, 0, 1, N, 'czern');
    seed = 7; szum(0, 0, N, N, 'sciana1', 160);
    blask(sx, sy, r + mig(t));
  };
  const sylwetkaGiermka = (cx, cy) => { // z tyłu, w cieniu, na pierwszym planie (ujęcie zza ramienia)
    ell(cx + 10, cy + 30, 30, 16, 'sylweta'); R(cx - 6, cy + 8, 14, 14, 'sylweta'); ell(cx, cy, 12, 14, 'sylweta');
    px(cx - 9, cy - 6, 'g-wlosy-d'); px(cx - 7, cy - 10, 'g-wlosy-d'); px(cx - 3, cy - 13, 'g-wlosy-d');
  };

  /* --- Bogna --- */
  const glowaPrzod = (cx, cy, rozpuszczone) => {
    if (rozpuszczone) { ell(cx, cy + 4, 16, 18, 'b-wlosy'); R(cx - 17, cy + 4, 9, 34, 'b-wlosy'); R(cx + 9, cy + 4, 8, 28, 'b-wlosy-d'); }
    ellS(cx, cy, 10, 12, 'b-skora', 'b-skora-c', .28);
    R(cx - 4, cy + 12, 9, 1, 'b-skora-c');
    ell(cx, cy - 12, 11, 4, 'b-wlosy');
    for (let y = cy - 10; y <= cy + 8; y++) { const k = (y - cy + 10) / 18; R(cx - 11, y, Math.round(lerp(7, 2, k)), 1, 'b-wlosy'); R(cx + 11 - Math.round(lerp(7, 2, k)) + 1, y, Math.round(lerp(7, 2, k)), 1, 'b-wlosy-d'); }
    R(cx - 1, cy - 16, 2, 2, 'b-wlosy'); line(cx, cy - 15, cx - 5, cy - 9, 1, 'b-wlosy-j'); line(cx - 7, cy - 14, cx - 10, cy - 4, 1, 'siwe');
    px(cx - 9, cy + 1, 'b-skora-c'); px(cx - 9, cy - 1, 'b-skora-c');
    R(cx - 7, cy - 4, 4, 1, 'b-wlosy-d'); R(cx + 3, cy - 4, 4, 1, 'b-wlosy-d');
    R(cx - 7, cy - 1, 4, 1, 'b-skora-c'); R(cx + 3, cy - 1, 4, 1, 'b-skora-d');
    R(cx - 6, cy, 3, 1, 'oko'); R(cx + 4, cy, 3, 1, 'oko'); px(cx - 8, cy, 'b-skora-c'); px(cx + 8, cy, 'b-skora-d');
    R(cx, cy + 1, 1, 4, 'b-skora-c'); R(cx - 1, cy + 5, 3, 1, 'b-skora-c');
    R(cx - 3, cy + 8, 6, 1, 'usta'); R(cx - 2, cy + 9, 4, 1, 'usta2'); px(cx + 3, cy + 7, 'usta');
    R(cx - 8, cy + 4, 2, 1, 'rumieniec'); R(cx + 6, cy + 4, 2, 1, 'rumieniec');
  };
  // Bogna przodem: wariant 'koszula' (len zsunięty z jednego ramienia) albo 'plaszcz' (wełna z łaźni, oba ramiona odsłonięte, ręce skrzyżowane)
  const bognaPrzod = (w) => {
    const cx = 62, ty = 32;
    const sz = w === 'plaszcz' ? ['plaszcz', 'plaszcz-c', 'plaszcz-j'] : ['len', 'len-c', 'len-d'];
    glowaPrzod(cx, ty, true);
    R(cx - 6, ty + 12, 13, 10, 'b-skora'); R(cx + 3, ty + 12, 4, 10, 'b-skora-c'); R(cx - 6, ty + 12, 13, 2, 'b-skora-c');
    const hw = krzywa([[52, 31], [64, 30], [98, 24], [128, 29]]);
    tulow(52, 127, cx, hw, sz[0], sz[1], w === 'plaszcz' ? 'plaszcz-j' : null);
    if (w === 'plaszcz') {
      // oba ramiona i góra piersi odsłonięte, brzeg płaszcza poziomo
      for (let y = 52; y <= 66; y++) { const h = Math.round(hw(y)) - 1; R(cx - h, y, 2 * h + 1, 1, 'b-skora'); R(cx + h - 7, y, 8, 1, 'b-skora-c'); }
      ell(cx - 29, 58, 8, 6, 'b-skora'); ell(cx + 29, 58, 8, 6, 'b-skora-c');
      line(cx - 22, 56, cx - 6, 58, 1, 'b-skora-c'); line(cx + 6, 58, cx + 20, 56, 1, 'b-skora-d');
      line(cx, 61, cx, 66, 1, 'b-skora-c');
      R(cx - 29, 66, 58, 3, 'plaszcz-j'); R(cx - 29, 69, 58, 1, 'plaszcz-c');
      line(cx - 12, 74, cx - 2, 76, 1, 'plaszcz-c'); line(cx + 2, 76, cx + 14, 74, 1, 'plaszcz-c');
      // ręce skrzyżowane pod biustem
      line(cx - 31, 62, cx - 31, 72, 10, 'b-skora'); line(cx + 31, 62, cx + 31, 72, 10, 'b-skora-c');
      line(cx - 31, 74, cx - 30, 90, 12, 'plaszcz-j'); line(cx + 31, 74, cx + 30, 90, 12, 'plaszcz-c');
      R(cx - 37, 72, 13, 3, 'plaszcz-c'); R(cx + 25, 72, 13, 3, 'plaszcz-c');
      line(cx + 28, 90, cx - 8, 84, 9, 'plaszcz-c'); line(cx - 28, 90, cx + 8, 86, 9, 'plaszcz');
      ell(cx - 13, 83, 4, 4, 'b-skora'); ell(cx + 13, 88, 4, 4, 'b-skora-c');
      R(cx - 22, 92, 44, 2, 'plaszcz-c'); R(cx - 28, 104, 56, 3, 'plaszcz-c'); R(cx - 2, 106, 3, 22, 'plaszcz-c');
    } else {
      // len zsunięty z lewego ramienia (po lewej stronie kadru): skośny dekolt
      for (let y = 50; y <= 78; y++) {
        const xl = Math.round(cx - hw(y) - 2 + (y - 50) * .62), xr = Math.round(cx + 13 - (y - 50) * .5);
        if (xr > xl) R(xl, y, xr - xl, 1, 'b-skora');
        px(xr, y, 'len-c');
      }
      ell(cx - 31, 58, 9, 6, 'b-skora');
      line(cx - 26, 56, cx - 8, 59, 1, 'b-skora-c');
      line(cx + 1, 68, cx, 77, 1, 'b-skora-c');
      line(cx - 18, 84, cx - 4, 86, 1, 'len-d'); line(cx + 4, 86, cx + 20, 83, 1, 'len-d'); R(cx - 18, 85, 38, 2, 'len-c');
      line(cx + 31, 60, cx + 33, 100, 11, 'len-c'); line(cx + 36, 62, cx + 37, 100, 2, 'len-d');
      R(cx - 26, 100, 52, 2, 'len-d');
      // ręka przytrzymuje koszulę na piersi
      line(cx - 33, 62, cx - 32, 90, 10, 'b-skora'); line(cx - 30, 90, cx - 6, 76, 8, 'b-skora');
      ell(cx - 4, 75, 5, 4, 'b-skora'); R(cx - 6, 77, 7, 1, 'b-skora-c'); px(cx - 2, 73, 'kostki');
    }
    for (let y = ty + 6; y <= ty + 48; y++) { const k = (y - ty - 6) / 42, x = Math.round(cx + 9 + Math.sin(y / 5) * 1.5 + k * 3), w = Math.round(lerp(9, 3, k)); R(x, y, w, 1, 'b-wlosy'); R(x + w - 3, y, 3, 1, 'b-wlosy-d'); }
  };

  /* --- kadry --- */
  const S = {
    dlon(t) {
      R(0, 0, N, N, 'sciana0'); for (let x = 9; x < N; x += 17) R(x, 0, 1, 64, 'czern'); seed = 3; szum(0, 0, N, 64, 'sciana1', 90);
      R(0, 64, N, N - 64, 'drewno'); R(0, 64, N, 2, 'drewno-j'); R(0, 85, N, 1, 'drewno2'); R(0, 107, N, 1, 'drewno2'); seed = 4; szum(0, 66, N, 62, 'drewno2', 70);
      R(14, 30, 12, 34, 'butelka'); R(17, 22, 6, 8, 'butelka'); R(17, 19, 6, 3, 'korek'); R(16, 34, 2, 24, 'butelka-j');
      R(32, 48, 13, 17, 'glina'); R(41, 48, 4, 17, 'glina-c'); R(32, 48, 13, 2, 'glina-j'); R(45, 52, 3, 2, 'glina-c'); R(47, 52, 2, 8, 'glina-c'); R(45, 58, 3, 2, 'glina-c');
      R(72, 52, 11, 13, 'glina'); R(79, 52, 4, 13, 'glina-c'); R(72, 52, 11, 2, 'glina-j');
      swieca(106, 40, 25, t, 2); blask(106, 34, 54 + mig(t));
      line(0, 112, 26, 102, 18, 'g-tunika'); line(0, 120, 24, 112, 6, 'g-tunika-c'); R(26, 95, 5, 18, 'g-tunika-c');
      dlonGiermka(30, 98);
      line(128, 70, 84, 86, 13, 'suknia'); line(128, 76, 88, 90, 4, 'suknia-c'); line(86, 84, 80, 88, 13, 'len');
      ellS(68, 93, 13, 8, 'b-skora', 'b-skora-c', .22);
      [[0, 0], [3, 2], [6, 4], [8, 7]].forEach(([dx, dy], i) => { line(57 + dx, 93 + dy, 42 + dx + i * 2, 99 + dy, 3, 'b-skora'); line(57 + dx, 95 + dy, 43 + dx + i * 2, 100 + dy, 1, 'b-skora-c'); px(60 + dx, 92 + dy, 'kostki'); });
      line(73, 99, 66, 107, 3, 'b-skora'); line(74, 101, 68, 108, 1, 'b-skora-c');
    },
    klucz(t) {
      R(0, 0, N, N, 'drewno2'); for (let x = 4; x < N; x += 18) R(x, 0, 2, N, 'drewno3'); seed = 5; szum(0, 0, N, N, 'drewno3', 120); szum(0, 0, N, N, 'drewno', 60);
      R(0, 22, N, 5, 'zelazo'); R(0, 22, N, 1, 'zelazo-j'); R(0, 100, N, 5, 'zelazo'); R(0, 100, N, 1, 'zelazo-j');
      blask(-6, 64, 74 + mig(t), .1);
      R(70, 48, 24, 32, 'zelazo'); R(70, 48, 24, 2, 'zelazo-j'); [[72, 51], [90, 51], [72, 76], [90, 76]].forEach(([x, y]) => px(x, y, 'zelazo-j'));
      ell(82, 60, 2, 2, 'czern'); R(81, 60, 3, 7, 'czern');
      R(64, 62, 18, 3, 'zelazo-j'); ell(58, 63, 6, 6, 'zelazo-j'); ell(58, 63, 2, 2, 'drewno2');
      line(0, 116, 38, 86, 18, 'g-tunika'); line(4, 124, 40, 96, 6, 'g-tunika-c'); line(36, 86, 42, 80, 16, 'g-tunika-c');
      ellS(50, 74, 10, 8, 'g-skora', 'g-skora-c', .3);
      R(52, 60, 9, 4, 'g-skora'); R(52, 63, 9, 1, 'g-skora-c'); R(54, 65, 9, 4, 'g-skora'); R(54, 68, 9, 1, 'g-skora-c'); R(53, 70, 8, 3, 'g-skora');
      R(44, 61, 9, 5, 'g-skora'); R(44, 65, 9, 1, 'g-skora-c');
    },
    chusta(t) {
      scianaIzby(t, 16, 52); R(0, 0, N, 8, 'drewno3'); R(10, 64, 26, 3, 'drewno2'); swieca(22, 44, 20, t);
      const cx = 64, hw = krzywa([[48, 22], [54, 31], [70, 28], [98, 21], [128, 27]]);
      tulow(50, 127, cx, hw, 'suknia', 'suknia-c', 'suknia-j');
      tulow(58, 98, cx, krzywa([[58, 15], [98, 12]]), 'gorset', 'pas');
      for (let y = 60; y < 96; y += 5) { line(cx - 3, y, cx + 3, y + 4, 1, 'len-c'); line(cx + 3, y, cx - 3, y + 4, 1, 'len-c'); }
      R(cx - 23, 98, 47, 4, 'pas'); R(cx - 12, 47, 25, 4, 'len'); R(cx - 12, 50, 25, 1, 'len-c');
      for (let x = cx - 18; x < cx + 22; x += 9) R(x, 104, 1, 24, 'suknia-c');
      R(cx - 5, 40, 11, 9, 'b-skora'); R(cx + 2, 40, 4, 9, 'b-skora-c');
      ell(cx, 29, 12, 12, 'b-wlosy'); R(cx + 6, 22, 5, 14, 'b-wlosy-d'); R(cx - 9, 24, 2, 8, 'b-wlosy-j');
      // chusta z tyłu: trójkąt od czubka głowy do karku
      for (let y = 17; y <= 38; y++) { const w = y < 24 ? Math.round(12 * Math.sqrt(1 - ((y - 24) ** 2) / 49)) : Math.round(lerp(12, 1, (y - 24) / 14)); R(cx - w, y, 2 * w + 1, 1, 'len'); R(cx + Math.max(0, w - 3), y, Math.min(4, w + 1), 1, 'len-c'); }
      line(cx - 10, 26, cx, 37, 1, 'len-c');
      // ręce uniesione, dłonie przy węźle chusty
      line(cx - 27, 54, cx - 36, 30, 9, 'suknia-j'); line(cx - 36, 30, cx - 15, 27, 7, 'suknia');
      line(cx + 27, 54, cx + 36, 30, 9, 'suknia-c'); line(cx + 36, 30, cx + 15, 27, 7, 'suknia-c');
      ell(cx - 11, 28, 3, 3, 'b-skora'); px(cx - 11, 26, 'kostki'); ell(cx + 11, 28, 3, 3, 'b-skora-c');
    },
    plecy(t) {
      scianaIzby(t, 14, 66, 58); R(8, 78, 30, 3, 'drewno2'); swieca(20, 56, 22, t);
      R(114, 0, 14, N, 'drewno3'); R(114, 0, 2, N, 'drewno2');
      const cx = 64, hw = krzywa([[52, 32], [70, 28], [92, 21], [106, 25]]);
      // ręce wzdłuż boków, dłonie trzymają suknię na biodrach
      line(33, 56, 29, 86, 10, 'b-skora'); line(29, 86, 40, 99, 8, 'b-skora');
      line(95, 56, 99, 86, 10, 'b-skora-c'); line(99, 86, 88, 99, 8, 'b-skora-c');
      ell(cx, 53, 31, 6, 'b-skora');
      tulow(53, 106, cx, hw, 'b-skora', 'b-skora-c', 'b-skora-j');
      for (let y = 54; y <= 106; y++) { const h = Math.round(hw(y)); px(cx - h, y, 'b-skora-c'); px(cx + h, y, 'b-skora-d'); }
      for (let y = 56; y <= 96; y++) px(cx + Math.round(Math.sin(y / 14)), y, 'b-skora-c');
      R(47, 70, 7, 1, 'b-skora-c'); R(45, 69, 2, 1, 'b-skora-c'); R(76, 70, 7, 1, 'b-skora-d'); R(83, 69, 2, 1, 'b-skora-d');
      R(55, 97, 2, 1, 'b-skora-c'); R(72, 97, 2, 1, 'b-skora-c');
      // suknia zsunięta do bioder
      for (let x = 30; x <= 98; x++) { const y = 100 + ((x * 7) % 4); R(x, y, 1, N - y, 'suknia'); }
      R(30, 102, 69, 3, 'gorset'); for (let x = 36; x < 96; x += 7) R(x, 106, 2, 22, 'suknia-c'); R(30, 106, 8, 22, 'suknia-j');
      ell(41, 101, 4, 4, 'b-skora'); px(40, 99, 'kostki'); ell(87, 101, 4, 4, 'b-skora-c');
      // szyja i włosy przerzucone przez prawe ramię
      R(57, 36, 13, 16, 'b-skora'); R(57, 36, 2, 16, 'b-skora-c');
      ell(cx + 2, 26, 13, 14, 'b-wlosy');
      tulow(30, 84, y => Math.round(lerp(cx + 4, 80, (y - 30) / 54)), krzywa([[30, 11], [50, 10], [84, 4]]), 'b-wlosy', 'b-wlosy-d', 'b-wlosy-j');
      line(cx - 6, 20, cx - 9, 36, 1, 'siwe');
    },
    zaslona(t) {
      R(0, 0, N, N, 'sciana0'); seed = 9; szum(0, 0, N, N, 'sciana1', 140);
      R(8, 6, 112, 4, 'drewno2'); R(8, 6, 112, 1, 'drewno-j');
      R(14, 10, 100, 118, 'len-c');
      blask(88, 66, 50 + mig(t), .14);
      g.globalAlpha = .55; ell(88, 66, 26 + mig(t), 34, 'plomien2'); g.globalAlpha = 1;
      for (let x = 20; x < 114; x += 11) R(x, 10, 2, 118, 'len-d');
      for (let x = 18; x < 114; x += 22) ell(x, 9, 3, 2, 'zelazo');
      // cień na płótnie: profil, ręka w górze, wiesza koszulę na drążku
      g.globalAlpha = .5;
      const cx = 66;
      ell(cx - 4, 38, 9, 11, 'cien-sciana'); R(cx - 14, 36, 4, 3, 'cien-sciana');
      tulow(38, 70, y => cx + 4 + Math.round((y - 38) / 6), krzywa([[38, 5], [70, 4]]), 'cien-sciana', 'cien-sciana');
      R(cx - 7, 48, 8, 8, 'cien-sciana');
      tulow(54, 127, cx, krzywa([[54, 9], [62, 13], [70, 12], [80, 9], [96, 9], [108, 13], [127, 10]]), 'cien-sciana', 'cien-sciana');
      ell(cx - 11, 66, 4, 6, 'cien-sciana');
      line(cx - 2, 58, cx - 12, 30, 5, 'cien-sciana'); line(cx - 12, 30, cx - 18, 12, 4, 'cien-sciana');
      g.globalAlpha = 1;
      // suknia przewieszona przez drążek (przed zasłoną)
      R(26, 10, 22, 34, 'suknia'); R(26, 10, 22, 4, 'suknia-j'); R(40, 14, 8, 30, 'suknia-c'); R(29, 14, 3, 26, 'gorset'); R(24, 44, 6, 6, 'suknia');
      R(50, 10, 8, 18, 'len'); R(55, 10, 3, 18, 'len-d');
      sylwetkaGiermka(14, 104);
    },
    koszula(t) { scianaIzby(t, 14, 54, 60); R(116, 0, 12, N, 'drewno3'); bognaPrzod('koszula'); sylwetkaGiermka(110, 106); },
    plaszcz(t) { scianaIzby(t, 14, 54, 60); R(116, 0, 12, N, 'drewno3'); bognaPrzod('plaszcz'); sylwetkaGiermka(110, 106); },
    cienie(t) {
      const f = mig(t);
      R(0, 0, N, N, 'sciana1'); blask(64, 96, 80 + f, .12); seed = 11; szum(0, 0, N, 108, 'sciana2', 160);
      for (let x = 6; x < N; x += 17) R(x, 0, 1, 108, 'sciana0');
      g.globalAlpha = .9; const d = f;
      ell(52 - d, 42, 10, 12, 'cien-sciana'); R(61 - d, 41, 3, 4, 'cien-sciana'); R(61 - d, 47, 2, 2, 'cien-sciana'); R(46 - d, 52, 10, 12, 'cien-sciana'); ell(42 - d, 74, 26, 12, 'cien-sciana');
      ell(76 + d, 44, 9, 11, 'cien-sciana'); R(65 + d, 44, 3, 3, 'cien-sciana'); R(66 + d, 49, 2, 2, 'cien-sciana'); tulow(40, 82, 83 + d, krzywa([[40, 7], [82, 9]]), 'cien-sciana', 'cien-sciana');
      R(72 + d, 53, 8, 12, 'cien-sciana'); ell(84 + d, 76, 22, 12, 'cien-sciana');
      g.globalAlpha = 1;
      R(0, 108, N, 20, 'podloga'); R(0, 108, N, 1, 'drewno3'); seed = 12; szum(0, 109, N, 19, 'drewno3', 40);
      ell(22, 119, 15, 5, 'g-tunika'); ell(20, 117, 8, 2, 'g-tunika-c'); R(10, 114, 22, 2, 'pas'); R(36, 109, 5, 9, 'drewno3'); R(42, 111, 5, 7, 'drewno3');
      ell(100, 119, 18, 6, 'suknia'); R(88, 117, 22, 2, 'suknia-c'); R(84, 113, 11, 3, 'len'); R(106, 113, 9, 3, 'gorset');
      swieca(64, 98, 26, t, 3);
    },
    gasnie(t) {
      R(0, 0, N, N, 'czern'); blask(64, 60, 18, .05);
      R(56, 72, 16, 56, 'wosk-c'); R(56, 72, 5, 56, 'wosk'); R(68, 72, 4, 56, 'wosk-c'); R(60, 72, 3, 12, 'wosk'); R(65, 72, 2, 7, 'wosk');
      R(56, 70, 16, 2, 'wosk'); R(63, 64, 2, 7, 'czern'); R(63, 63, 2, 2, t % 4 < 2 ? 'zar' : 'kostki');
      for (let i = 0; i < 26; i++) { const y = 61 - i * 2 - (t % 2), x = 64 + Math.round(Math.sin(i / 3 + t / 4) * (2 + i / 5)); if (y > 4) { g.globalAlpha = Math.max(.15, .8 - i * .03); px(x, y, 'dym'); px(x + 1, y - 1, 'dym'); } }
      g.globalAlpha = 1;
    },
    swit(t) {
      R(0, 0, N, N, 'swit-sciana'); seed = 13; szum(0, 0, N, 80, 'swit-sciana2', 120);
      R(12, 12, 30, 24, 'swit-niebo'); R(12, 12, 30, 8, 'swit-niebo2'); R(26, 12, 2, 24, 'swit-drewno'); R(12, 23, 30, 2, 'swit-drewno'); R(10, 10, 34, 2, 'swit-drewno'); R(10, 36, 34, 3, 'swit-drewno');
      g.globalAlpha = .12; for (let i = 0; i < 4; i++) line(20 + i * 6, 38, 34 + i * 10, 90, 4, 'swit-niebo2'); g.globalAlpha = 1;
      R(0, 76, N, 24, 'swit-len'); R(0, 76, N, 2, 'swit-len-c');
      R(0, 98, N, 30, 'swit-drewno'); R(0, 98, N, 2, 'swit-skora-c');
      R(80, 66, 46, 14, 'swit-len'); R(80, 76, 46, 2, 'swit-len-c');
      ell(104, 70, 9, 7, 'swit-skora'); R(97, 70, 3, 1, 'oko'); R(98, 74, 4, 1, 'swit-skora-c'); ell(109, 66, 9, 6, 'g-wlosy-d'); px(112, 70, 'swit-skora-c');
      R(70, 76, 58, 22, 'swit-pierzyna'); for (let x = 74; x < N; x += 8) R(x, 76, 2, 22, 'swit-pas');
      // Bogna na brzegu łóżka, tyłem, w koszuli, zaplata warkocz
      const cx = 46;
      line(cx - 17, 58, cx - 25, 40, 7, 'swit-len'); line(cx + 17, 58, cx + 25, 40, 7, 'swit-len-c');
      ell(cx, 57, 19, 5, 'swit-len');
      tulow(57, 90, cx, krzywa([[57, 19], [66, 18], [82, 14], [90, 18]]), 'swit-len', 'swit-len-c');
      R(cx - 4, 44, 9, 12, 'swit-skora'); R(cx + 2, 44, 3, 12, 'swit-skora-c'); R(cx - 9, 54, 19, 2, 'swit-len-c');
      ell(cx, 36, 10, 11, 'swit-wlosy');
      for (let y = 46; y < 88; y += 4) { ell(cx + 1, y, 3, 2, 'swit-wlosy'); px(cx - 1, y, 'b-wlosy-j'); }
      line(cx - 25, 40, cx - 6, 36, 5, 'swit-skora'); line(cx + 25, 40, cx + 6, 37, 5, 'swit-skora-c');
      R(cx - 30, 88, 60, 10, 'swit-pierzyna'); for (let x = cx - 26; x < cx + 30; x += 8) R(x, 88, 2, 10, 'swit-pas'); R(cx - 30, 88, 60, 1, 'swit-len-c');
    },
  };

  const rysuj = (cv, kadr, t = 0) => {
    if (cv.width !== N) { cv.width = N; cv.height = N; }
    g = cv.getContext('2d'); g.imageSmoothingEnabled = false; g.globalAlpha = 1;
    (S[kadr] || S.gasnie)(t);
  };
  return { rysuj, kadry: Object.keys(S), odswiezKolory: () => { P = {}; } };
})();
