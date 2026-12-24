'use strict';
/* lupy-v82.js — łup na planszy: pikselowe zawiniątka z małą poświatą (piksel grafiki = 2×2 piksele świata,
 * jak ludziki-v63) i dotknięcie łupu z daleka: okno worka z zawartością i przyciskiem „Podejdź”.
 * Lupy82.rysuj(c, x, y, rzeczy) woła render-1.js, Lupy82.klik(pole) woła init-02.js. Kolory: --lup-* w theme.css. */
(() => {
  // o obrys, p/P/q płótno (jasne, środek, cień), s sznurek, z/Z złoto, m/M stal, d drewno, h/H skóra, r/R mięso, k kość
  const WZORY = {
    worek: ['...oo..oo...', '...oppoppo..', '....oqPqo...', '....ossso...', '...opPPPqo..', '..opPPPPPqo.', '.opPPPPPPPqo', '.opPPPPPPPqo', '.oPPPPPPPqqo', '..oqqqqqqqo.', '...ooooooo..'],
    monety: ['...oo..oo.....', '...oppoppo....', '....oqPqo.....', '....ossso.....', '...opPPPqo....', '..opPPPPPqo...', '.opPPzzPPPqo..', '.opPzZZzPPqo..', '.oPPPzzPPqqooo', '..oqqqqqqqozzo', '...oooooooozZo'],
    orez: ['.........oo...', '.........ozo..', '.......oozzzo.', '...oo..omozoo.', '...oppoomMo...', '....oqPmMo....', '....ossMoo....', '...opPPPqo....', '..opPPPPPqo...', '.opPPPPPPPqo..', '.opPPPPPPPqo..', '.oPPPPPPPqqo..', '..oqqqqqqqo...', '...ooooooo....'],
    skora: ['.......ooo....', '......orrRo...', '..ooooorRRo...', '.ohhhhhoRokk..', 'ohhhhhhhoookko', 'ohsHHHHHshhoo.', 'ohsHHHHHsHHho.', 'ohsHHHHHsHHho.', '.oHsHHHHsHHo..', '..ooooooooo...'],
    kielich: ['.ooooooo.', 'ozZZzzzzo', 'ozZzzzzzo', '.ozzzzzo.', '..ozzzo..', '...ozo...', '...ozo...', '..ozzzo..', '.ozzzzzo.', '.ooooooo.'],
  };
  const KOLOR = { o: 'obrys', p: 'plotno-jasne', P: 'plotno', q: 'plotno-cien', s: 'sznur', z: 'zloto', Z: 'zloto-jasne', m: 'stal', M: 'stal-cien', h: 'skora-jasna', H: 'skora', r: 'mieso', R: 'mieso-cien', k: 'kosc' };
  const PAMIEC = new Map();
  function obraz(nazwa) {
    let cv = PAMIEC.get(nazwa);
    if (cv) return cv;
    const w = WZORY[nazwa];
    cv = document.createElement('canvas');
    cv.width = w[0].length * 2;
    cv.height = w.length * 2;
    const q = cv.getContext('2d');
    w.forEach((wiersz, y) => [...wiersz].forEach((z, x) => { if (KOLOR[z]) { q.fillStyle = Kolor('--lup-' + KOLOR[z]); q.fillRect(x * 2, y * 2, 2, 2); } }));
    PAMIEC.set(nazwa, cv);
    return cv;
  }
  // Co wystaje z worka: fabularne, oręż, skóra i mięso, same monety, reszta.
  function rodzaj(l) {
    if (l.some(d => d.item.questId === 'chalice')) return 'kielich';
    if (l.some(d => d.item.slot === 'weapon' || d.item.slot === 'podreczna')) return 'orez';
    if (l.some(d => d.item.food === 'meat' || d.item.mat === 'skora')) return 'skora';
    if (l.some(d => d.item.kind === 'gold')) return 'monety';
    return 'worek';
  }
  // Poświata z kwadratowych pikseli: ciepła dla zwykłego łupu, w kolorze rzadkości od „rzadkiego” w górę.
  function poswiata(c, x, y, kolor, moc) {
    c.save();
    c.fillStyle = kolor;
    for (const [rx, ry, a] of [[8, 5, .14], [6, 4, .18], [4, 2, .26]]) {
      c.globalAlpha = a * moc;
      for (let j = -ry; j < ry; j++) { const w = Math.round(rx * Math.sqrt(1 - ((j + .5) / ry) ** 2)); c.fillRect(x - w * 2, y + j * 2, w * 4, 2); }
    }
    c.restore();
  }
  function iskra(c, x, y, kolor) { c.fillStyle = kolor; c.fillRect(x - 2, y, 6, 2); c.fillRect(x, y - 2, 2, 6); }
  function rysuj(c, x, y, l) {
    const px = x * T + 16, stopy = y * T + 28;
    const rzadkosc = Math.max(0, ...l.map(d => d.item.rarity || 0)), zadanie = l.some(d => d.item.kind === 'quest');
    const kolor = zadanie ? Kolor('--lup-zadanie') : rzadkosc >= 2 ? Kolor('--rar' + Math.min(4, rzadkosc)) : Kolor('--lup-poswiata');
    const mocny = zadanie || rzadkosc >= 2, im = obraz(rodzaj(l));
    poswiata(c, px, stopy - 6, kolor, mocny ? 1.7 : 1);
    c.save();
    c.globalAlpha = .28;
    c.fillStyle = Kolor('--lup-obrys');
    c.fillRect(px - im.width / 2 + 2, stopy - 2, im.width - 4, 4);
    c.restore();
    c.drawImage(im, px - (im.width >> 1), stopy - im.height);
    iskra(c, px - 12, stopy - 18, mocny ? kolor : Kolor('--lup-poswiata'));
    if (mocny) iskra(c, px + 10, stopy - 22, kolor);
  }

  /* ── dotknięcie łupu ───────────────────────────────────────────── */
  let marsz = null;
  const stop = () => { clearTimeout(marsz); marsz = null; };
  // Najkrótsza droga bohatera (BFS po czterech stronach); null, gdy nie da się dojść.
  function droga(cel) {
    const m = map(), a = hero(), klucz = (x, y) => x + y * m.w, skad = new Map([[klucz(a.x, a.y), null]]), kolejka = [[a.x, a.y]];
    for (let i = 0; i < kolejka.length; i++) {
      const [x, y] = kolejka[i];
      if (x === cel.x && y === cel.y) {
        const out = [];
        for (let k = klucz(x, y), p = [x, y]; skad.get(k); p = skad.get(k), k = klucz(...p)) out.unshift(p);
        return out;
      }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nx = x + dx, ny = y + dy, k = klucz(nx, ny);
        if (skad.has(k) || heroBlocked(nx, ny)) continue;
        skad.set(k, [x, y]);
        kolejka.push([nx, ny]);
      }
    }
    return null;
  }
  function idz(cel) {
    stop();
    const mapa = S.map;
    const krok = () => {
      marsz = null;
      if (!S || titleActive || S.map !== mapa || fighting() || S.scene || S.outcome || $('dialog').open || Card39.isOpen()) return;
      if (busy || replay) { marsz = setTimeout(krok, 40); return; }
      const d = droga(cel);
      if (!d) { log('Nie ma tam przejścia.'); render(); return; }
      if (!d.length) return;
      const a = hero(), [x, y] = d[0], przed = a.x + ',' + a.y;
      move(x - a.x, y - a.y);
      if (hero().x + ',' + hero().y !== przed) marsz = setTimeout(krok, 155);
    };
    krok();
  }
  // Każdy inny ruch gracza przerywa marsz.
  addEventListener('keydown', stop, true);
  addEventListener('pointerdown', stop, true);

  window.Lupy82 = { rysuj, idz, klik: pole => window.Worek66.otworz(pole), stop };
})();
