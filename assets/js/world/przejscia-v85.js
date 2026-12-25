/* v85: przejścia między krainami: poświata na drodze i delikatne strzałki ku wyjściu (bez drogowskazu,
   nazwę krainy pokazuje dotknięcie pola). Rysuje render-1.js (draw), kolory z theme.css (--px-…).
   Warianty do oceny Arka (design/przejscia/): 'prog', 'blask', 'oddech', 'mgla'. W grze: WARIANT. */
(() => {
  const P = 4; // „piksel” poświaty, jak w malowaniu terenu
  const Przejscia85 = (window.Przejscia85 = { WARIANT: 'prog', opis, maluj, rysuj, blisko });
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
  const SILA = {
    prog: (u, v, o) => {
      const bok = 1 - gladko((Math.abs(v) - o.pol + 8) / 22);
      return bok * (0.62 * Math.exp(-(u * u) / 220) + 0.3 * Math.exp(-(u * u) / 1700));
    },
    blask: (u, v, o) => Math.pow(clamp((u + 92) / 140), 1.9) * 0.88 * (1 - gladko((Math.abs(v) - o.pol * (0.72 + 0.28 * clamp((u + 92) / 140)) + 6) / 26)),
    oddech: (u, v, o) => 0.72 * Math.exp(-(u * u) / 900 - Math.pow(Math.abs(v) / (o.pol + 8), 4)),
    mgla: (u, v, o) => clamp(Math.pow(clamp((u + 74) / 122), 1.5) * (0.72 + 0.4 * szum(Math.round(u / 12), Math.round(v / 8)))) * 0.9 * (1 - gladko((Math.abs(v) - o.pol) / 30)),
  };

  const PAM = new Map();
  function poswiata(o, w) {
    const klucz = [w, o.dx, o.dy, o.x, o.y, o.srodek, o.pol, o.zamk, o.pusto.length].join();
    let cv = PAM.get(klucz);
    if (cv) return cv;
    cv = document.createElement('canvas');
    cv.width = cv.height = 288; // 9×9 pól wokół wyjścia
    const g = cv.getContext('2d'), x0 = o.x - 144, y0 = o.y - 144, pusto = new Set(o.pusto);
    g.fillStyle = kol(o.zamk ? 'swiatlo-zamk' : w === 'mgla' ? 'mgla' : 'swiatlo');
    for (let y = 0; y < 288; y += P) for (let x = 0; x < 288; x += P) {
      const X = x0 + x + P / 2, Y = y0 + y + P / 2;
      if (pusto.has(Math.floor(X / T) + ',' + Math.floor(Y / T))) continue;
      const u = o.dx ? (X - o.x) * o.dx : (Y - o.y) * o.dy, v = (o.dx ? Y : X) - o.srodek;
      const s = Math.round((SILA[w](u, v, o) + (szum(X, Y) - 0.5) * 0.035) * 24) / 24;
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

  function maluj(c, o, w, t) {
    const obraz = poswiata(o, w), waska = o.pol < 24;
    c.save();
    c.imageSmoothingEnabled = false;
    c.globalAlpha = w === 'oddech' && !o.zamk ? 0.72 + 0.28 * Math.sin((t / 3600) * Math.PI * 2) : 1;
    c.drawImage(obraz, o.x - 144, o.y - 144);
    c.globalAlpha = 1;
    if (o.zamk) { slupki(c, o); szlaban(c, o); c.restore(); return; }
    if (w === 'prog') {
      for (const v of waska ? [0] : [-20, 0, 20]) strzalka(c, o, 0, v, 2, 0.8);
      slupki(c, o);
    } else if (w === 'blask') {
      [-34, -14, 6].forEach((u, i) => strzalka(c, o, u, 0, 3, 0.35 + i * 0.22));
    } else if (w === 'oddech') {
      // iskierki płyną powoli ku wyjściu
      c.fillStyle = kol('strzalka');
      for (let i = 0; i < 9; i++) {
        const f = (t / 4200 + szum(i, 3)) % 1, u = -44 + f * 62, v = (szum(i, 7) - 0.5) * 2 * (o.pol - 4);
        c.globalAlpha = Math.sin(f * Math.PI) * 0.9;
        c.fillRect(Math.round(o.dx ? o.x + o.dx * u : o.srodek + v), Math.round(o.dx ? o.srodek + v : o.y + o.dy * u), 2, 2);
      }
    } else if (w === 'mgla') {
      for (const u of [-26, -10]) strzalka(c, o, u, 0, 2, 0.6);
    }
    c.restore();
  }

  function rysuj(c, m, e) {
    maluj(c, opis(e, m), Przejscia85.WARIANT, performance.now());
  }

  // Ile pól od najbliższego przejścia; NPC i wrogowie trzymają się dalej (ruch-v59.js).
  function blisko(m, x, y) {
    let d = Infinity;
    for (const e of m.exits || []) for (const p of exitCells33(e, m)) d = Math.min(d, Math.abs(p.x - x) + Math.abs(p.y - y));
    return d;
  }
})();
