/* v85: przejścia między krainami: droga jaśnieje aż do krawędzi mapy, na niej trzy blade strzałki ku wyjściu
   (bez drogowskazu, nazwę krainy pokazuje dotknięcie pola). Zamknięte: szara poświata i szlaban.
   Rysuje render-1.js (draw), kolory z theme.css (--px-…). Pozostałe warianty: design/przejscia/. */
(() => {
  const P = 4; // „piksel” poświaty, jak w malowaniu terenu
  window.Przejscia85 = { rysuj, blisko };
  const kol = (n) => Kolor('--px-' + n);
  const clamp = (v) => Math.max(0, Math.min(1, v));
  const gladko = (v) => { v = clamp(v); return v * v * (3 - 2 * v); };
  const szum = (x, y) => { const h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); };

  function strefa(m, x, y) {
    if (m.v41 && window.V41 && V41.strefa) return V41.strefa(x, y);
    if (m.kr && window.KR) return KR.zona(m.kr, x, y);
    return x < 0 || y < 0 || x >= m.w || y >= m.h ? 'void' : 'road';
  }
  const DROGA = ['road', 'path', 'cob', 'bridge'];

  // Geometria przejścia: kierunek na zewnątrz, środek i połowa szerokości drogi (px świata), pola pustki do pominięcia.
  function opis(e, m) {
    const [, dx, dy] = [[e.x, -1, 0], [m.w - 1 - e.x, 1, 0], [e.y, 0, -1], [m.h - 1 - e.y, 0, 1]].sort((a, b) => a[0] - b[0])[0];
    const ps = exitCells33(e, m), os = dx ? 'y' : 'x';
    let na = ps.filter((p) => DROGA.includes(strefa(m, p.x, p.y)));
    if (!na.length) na = ps;
    const a = Math.min(...na.map((p) => p[os])) * T, b = (Math.max(...na.map((p) => p[os])) + 1) * T;
    const pusto = [];
    for (let y = e.y - 4; y <= e.y + 4; y++) for (let x = e.x - 4; x <= e.x + 4; x++) if (strefa(m, x, y) === 'void') pusto.push(x + ',' + y);
    return { dx, dy, x: e.x * T + 16, y: e.y * T + 16, srodek: (a + b) / 2, pol: (b - a) / 2, pusto, zamk: !!e.locked };
  }

  // Siła światła: u = odległość od środka pola wyjścia (dodatnia na zewnątrz), v = odległość od osi drogi.
  function sila(u, v, o) {
    const w = clamp((u + 92) / 140); // 0 trzy pola przed wyjściem, 1 na krawędzi mapy
    return 0.88 * Math.pow(w, 1.9) * (1 - gladko((Math.abs(v) - o.pol * (0.72 + 0.28 * w) + 6) / 26));
  }

  const PAM = new Map();
  function poswiata(o) {
    const klucz = [o.dx, o.dy, o.x, o.y, o.srodek, o.pol, o.zamk, o.pusto.length].join();
    let cv = PAM.get(klucz);
    if (cv) return cv;
    cv = document.createElement('canvas');
    cv.width = cv.height = 288; // 9×9 pól wokół wyjścia
    const g = cv.getContext('2d'), x0 = o.x - 144, y0 = o.y - 144, pusto = new Set(o.pusto);
    g.fillStyle = kol(o.zamk ? 'swiatlo-zamk' : 'swiatlo');
    for (let y = 0; y < 288; y += P) for (let x = 0; x < 288; x += P) {
      const X = x0 + x + P / 2, Y = y0 + y + P / 2;
      if (pusto.has(Math.floor(X / T) + ',' + Math.floor(Y / T))) continue;
      const u = o.dx ? (X - o.x) * o.dx : (Y - o.y) * o.dy, v = (o.dx ? Y : X) - o.srodek;
      const s = Math.round((sila(u, v, o) + (szum(X, Y) - 0.5) * 0.035) * 24) / 24;
      if (s <= 0) continue;
      g.globalAlpha = Math.min(1, s);
      g.fillRect(x, y, P, P);
    }
    if (PAM.size > 24) PAM.clear();
    PAM.set(klucz, cv);
    return cv;
  }

  // Mała strzałka z pikseli 2×2, bez obrysu, z ledwie widocznym cieniem.
  function strzalka(c, o, u, v, r, alfa) {
    const kresl = (przes, barwa, al) => {
      c.globalAlpha = al;
      c.fillStyle = barwa;
      for (let i = -r; i <= r; i++) {
        const a = u + (r - Math.abs(i)) * 2 - r, b = o.srodek + v + i * 2;
        const x = o.dx ? o.x + o.dx * a : b, y = o.dx ? b : o.y + o.dy * a;
        c.fillRect(Math.round(x) - 1, Math.round(y) - 1 + przes, o.dx ? 3 : 2, o.dx ? 2 : 3);
      }
    };
    kresl(2, kol('strzalka-cien'), alfa * 0.35);
    kresl(0, kol('strzalka'), alfa);
    c.globalAlpha = 1;
  }

  function slupek(c, x, y) {
    x = Math.round(x); y = Math.round(y);
    c.fillStyle = kol('cien'); c.fillRect(x - 3, y - 1, 8, 3);
    c.fillStyle = kol('drewno'); c.fillRect(x - 2, y - 12, 4, 12);
    c.fillStyle = kol('drewno-jasne'); c.fillRect(x - 2, y - 12, 2, 12); c.fillRect(x - 2, y - 14, 4, 2);
  }
  function slupki(c, o) {
    if (o.dx) { slupek(c, o.x, o.srodek - o.pol - 2); slupek(c, o.x, o.srodek + o.pol + 12); }
    else { slupek(c, o.srodek - o.pol - 8, o.y + 6); slupek(c, o.srodek + o.pol + 8, o.y + 6); }
  }

  function szlaban(c, o) {
    const d = o.pol * 2 + 8;
    for (let i = 0; i < d; i += 8) {
      c.fillStyle = kol((i / 8) % 2 ? 'szlaban2' : 'szlaban');
      const v = o.srodek - d / 2 + i;
      if (o.dx) c.fillRect(o.x - 1, v, 4, 8); else c.fillRect(v, o.y - 4, 8, 4);
    }
  }

  function rysuj(c, m, e) {
    const o = opis(e, m);
    c.save();
    c.imageSmoothingEnabled = false;
    c.drawImage(poswiata(o), o.x - 144, o.y - 144);
    if (o.zamk) { slupki(c, o); szlaban(c, o); }
    else [-34, -14, 6].forEach((u, i) => strzalka(c, o, u, 0, 3, 0.35 + i * 0.22));
    c.restore();
  }

  // Ile pól od najbliższego przejścia; NPC i wrogowie trzymają się dalej (ruch-v59.js).
  function blisko(m, x, y) {
    let d = Infinity;
    for (const e of m.exits || []) for (const p of exitCells33(e, m)) d = Math.min(d, Math.abs(p.x - x) + Math.abs(p.y - y));
    return d;
  }
})();
