'use strict';
/* lupy-v82.js — łup na planszy: plecak (zwykły), mały lniany worek (po zwierzętach)
 * albo okuta skrzynia (rzadki od „Rzadki” w górę i fabularny),
 * bez konturu, z poświatą i iskrami (projekt: design/lupy/). Skrzynia, do której gracz zajrzał, zostaje otwarta.
 * Dotknięcie łupu z daleka otwiera okno worka z zawartością i przyciskiem „Podejdź”.
 * Lupy82.rysuj(c, x, y, rzeczy) woła render-1.js, Lupy82.klik(pole) woła init-02.js. Kolory: --lup-* w theme.css. */
(() => {
  // 1 znak = 1 piksel świata. L/M/D/X skóra (od jasnej do ciemnej), h pasek, s pas na ramię, E/e/f/B koc,
  // O/Q/V/T deski, m/n żelazo, Z/z/y złoto, k wnętrze, a/b/c/d len, r/R sznurek
  const WZORY = {
    plecak: ['EEhEEEehefB', 'eehefffhfBB', '.LLLLLMMMD.', '.LhLLMMhMD.', 'sLhLLMMhMDX', 'sLhLMMMhMDX', 'sXhXXXXhXDX', '.MzMMMMzDX.', '.MyMMMMyDX.', '.MMMMMDDDX.', '.DDDDDDDXX.'],
    worek: ['...a..b....', '...abbc....', '....rR.....', '...abbc....', '..aabbcc...', '.aabbbbcc..', '.abbbbbccd.', '.abbbbbccd.', '..cccccdd..'],
    skrzynia: ['OOmOOOOOmQV', 'OQmQQQQQmVV', 'QQmQQQQQmVV', 'QVnVVVVVnVT', 'kknkZZzknkk', 'QQmQZzyQmVT', 'QQmQQyQQmVT', 'QQmQQQQQmVT', 'QQmQQQQVmVT', 'QVnVVVVVnTT', 'TTnTTTTTnTT'],
    otwarta: ['OOmOOOOOmQV', 'QTnTTTTTnTV', 'QTnTTTTTnTV', 'QkkkZZkkkkV', 'kkZZzZZzzkk', 'kZzZZzzZzyk', 'OOmOZZzOmQV', 'QQmQzyyQmVT', 'QQmQQQQQmVT', 'QQmQQQQVmVT', 'QVnVVVVVnTT', 'TTnTTTTTnTT'],
  };
  const KOLOR = { L: 'skora1', M: 'skora2', D: 'skora3', X: 'skora4', h: 'pasek', s: 'pas', E: 'koc1', e: 'koc2', f: 'koc3', B: 'koc4', O: 'deska1', Q: 'deska2', V: 'deska3', T: 'deska4', m: 'zelazo1', n: 'zelazo2', Z: 'zloto1', z: 'zloto2', y: 'zloto3', k: 'wnetrze', a: 'len1', b: 'len2', c: 'len3', d: 'len4', r: 'sznurek1', R: 'sznurek2' };
  const PAMIEC = new Map();
  function plotno(klucz, w, h, maluj) {
    let cv = PAMIEC.get(klucz);
    if (!cv) {
      cv = document.createElement('canvas');
      cv.width = w;
      cv.height = h;
      maluj(cv.getContext('2d'));
      PAMIEC.set(klucz, cv);
    }
    return cv;
  }
  const obraz = nazwa => plotno(nazwa, 11, WZORY[nazwa].length, q => WZORY[nazwa].forEach((wiersz, y) => [...wiersz].forEach((z, x) => {
    if (KOLOR[z]) { q.fillStyle = Kolor('--lup-' + KOLOR[z]); q.fillRect(x, y, 1, 1); }
  })));
  // Poświata na ziemi: siatka 2×2, jasna w środku, w kolorze łupu na brzegu.
  const RX = 7, RY = 5;
  const plama = barwa => plotno('plama-' + barwa, (RX * 2 + 1) * 2, (RY * 2 + 1) * 2, q => {
    const srodek = Kolor(`--lup-${barwa}1`), brzeg = Kolor(`--lup-${barwa}2`);
    for (let j = -RY; j <= RY; j++) for (let i = -RX; i <= RX; i++) {
      const d = Math.hypot(i / (RX + .5), j / (RY + .5));
      if (d >= 1) continue;
      const t = Math.ceil((1 - d) * 5) / 5;
      q.globalAlpha = barwa === 'zwykly' ? t * t * .75 + .07 : .16 + t * .5;
      q.fillStyle = t > .55 ? srodek : brzeg;
      q.fillRect((i + RX) * 2, (j + RY) * 2, 2, 2);
    }
  });
  const spokojnie = matchMedia('(prefers-reduced-motion: reduce)');
  function iskry(c, x, y, barwa, t) {
    for (let n = 0; n < 4; n++) {
      const f = (t / 2200 + n / 4) % 1, dx = [-8, 5, -3, 9][n] + Math.round(Math.sin(f * 5 + n * 2));
      c.globalAlpha = Math.sin(f * Math.PI);
      c.fillStyle = Kolor(`--lup-${barwa}${1 + n % 2}`);
      c.fillRect(x + dx, Math.round(y - 3 - f * 17), 2, 2);
    }
  }
  // Po zwierzętach: znacznik z defeat() (items-v40.js); w starszych zapisach poznajemy je po surowym mięsie i skórze.
  const poZwierzu = l => l.every(d => d.zwierz) || (l.some(d => d.item.food === 'meat') && l.every(d => d.zwierz || d.item.food === 'meat' || d.item.mat === 'skora'));
  function rysuj(c, x, y, l) {
    const px = x * T + 16, stopy = y * T + 24;
    const rzadkosc = Math.max(0, ...l.map(d => d.item.rarity || 0)), fabula = l.some(d => d.item.kind === 'quest');
    const barwa = fabula ? 'fabula' : rzadkosc >= 4 ? 'legenda' : rzadkosc === 3 ? 'epicki' : rzadkosc === 2 ? 'rzadki' : 'zwykly';
    const im = obraz(barwa === 'zwykly' ? (poZwierzu(l) ? 'worek' : 'plecak') : l.some(d => d.zajrzane) ? 'otwarta' : 'skrzynia');
    // Każdy łup miga w swoim rytmie; przy ograniczonym ruchu światło stoi.
    const t = spokojnie.matches ? 500 : performance.now() + (x * 37 + y * 91) % 11 * 230;
    c.save();
    c.globalAlpha = .86 + .14 * Math.sin(t / 520);
    c.drawImage(plama(barwa), px - RX * 2 - 1, stopy - 4 - RY * 2);
    c.globalAlpha = .26;
    c.fillStyle = Kolor('--lup-cien');
    c.fillRect(px - 4, stopy, 12, 1);
    c.fillRect(px - 2, stopy + 1, 11, 1);
    c.globalAlpha = 1;
    c.drawImage(im, px - 5, stopy - im.height);
    iskry(c, px, stopy, barwa, t);
    c.restore();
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
      const h = hero();
      if (h.x === cel.x && h.y === cel.y) return; // na miejscu okno otwiera Items40.onLoot
      if (h.x + ',' + h.y !== przed) marsz = setTimeout(krok, 155);
    };
    krok();
  }
  // Każdy inny ruch gracza przerywa marsz.
  addEventListener('keydown', stop, true);
  addEventListener('pointerdown', stop, true);

  /* Iskry żyją także tam, gdzie nic innego się nie rusza (we wsi planszę odświeża pętla gry). */
  const widac = d => { const x = (d.x * T - cam.x) * cam.scale, y = (d.y * T - cam.y) * cam.scale, w = $('world'); return x > -40 && y > -40 && x < w.clientWidth + 40 && y < w.clientHeight + 40; };
  setInterval(() => {
    if (document.hidden || spokojnie.matches || !active() || busy || replay || $('dialog').open || Card39.isOpen()) return;
    if (map().v41 && window.V41 && V41.live()) return;
    if (map().drops.some(widac)) draw();
  }, 110);

  window.Lupy82 = { idzie: () => !!marsz, rysuj, idz, klik: pole => window.Worek66.otworz(pole) };
})();
