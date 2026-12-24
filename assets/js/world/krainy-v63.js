'use strict';
/* krainy-v63.js — Las zbójców, strażnica, młyn, łąki, Trakt zamkowy (v68) i zasadzka w obozie w wyglądzie wsi (malarz: kraina-v58.js).
 * Mapy tekstowe: krainy-mapy-v63.js, generator design/krainy/gen.py. Rozmiar 64×48 i wyjścia jak dawniej,
 * więc odkryty teren w zapisach zostaje. Zmiana układu: podbij KR.rev63, stare zapisy przebudują się same.
 * KR.zycie(c, walka): zwierzęta w tle, ogień i koło młyńskie. Zwierzęta nie zajmują pól. */
(() => {
  const TXT = window.KRAINY_MAPY, T = 32;
  const nic = () => false;
  Object.assign(KR.PLAN, {
    forest: {
      tekst: TXT.forest, name: 'Las — obóz Brunona', start: { x: 16, y: 44 }, wolne: nic,
      budynki: [{ type: 'house', hut43: true, x: 47, y: 33, w: 3, h: 2, rys: 'dom', dom: { wall: '#a87c4e', tex: 'planks', roof: '#6b4a3a', kind: 'shingle', chim: 0.8, doorBay: 1, lit: true } }],
      zwierz: [['jelen', 50, 13, 5], ['lania', 53, 16, 4], ['zajac', 28, 26, 4], ['dzik', 8, 24, 3], ['lis', 30, 41, 4], ['zajac', 9, 39, 3]],
    },
    tower: {
      tekst: TXT.tower, name: 'Leśna strażnica', start: { x: 16, y: 44 }, wolne: nic,
      budynki: [{ type: 'tower', x: 17, y: 5, w: 5, h: 4, rys: 'wieza' }],
      zwierz: [['kon', 23, 10, 2], ['jelen', 44, 34, 5], ['lania', 48, 36, 4], ['zajac', 41, 13, 4], ['lis', 9, 30, 3]],
    },
    mill: {
      tekst: TXT.mill, name: 'Stary młyn', start: { x: 3, y: 12 }, wolne: nic,
      budynki: [
        { type: 'mill', x: 8, y: 6, w: 5, h: 5, rys: 'mlyn', dom: { WH: 56, wall: '#b08a5a', tex: 'planks', roof: '#b59a4e', kind: 'thatch', gable: true, doorBay: 3, beams: true } },
        { type: 'house', x: 16, y: 7, w: 4, h: 2, rys: 'dom', dom: { wall: '#d8cfa6', roof: '#87523c', kind: 'shingle', chim: 0.2, doorBay: 2, beams: true, box: true } },
      ],
      zwierz: [['kura', 16, 10, 2], ['kura', 19, 11, 2], ['kura', 14, 14, 2], ['pies', 20, 14, 3], ['krowa', 51, 26, 3], ['krowa2', 53, 22, 3], ['zajac', 12, 22, 3], ['kot', 18, 10, 1]],
    },
    meadow: {
      tekst: TXT.meadow, name: 'Południowe łąki', start: { x: 16, y: 4 }, wolne: nic,
      zwierz: [['owca', 7, 17, 2], ['owca', 9, 19, 2], ['owca', 6, 20, 2], ['owca', 9, 21, 2], ['owca', 17, 15, 2], ['pies', 14, 16, 2], ['lania', 30, 32, 4], ['jelen', 26, 35, 4], ['zajac', 22, 24, 4], ['zajac', 50, 40, 4], ['krowa', 24, 20, 3]],
    },
    capital: {
      tekst: TXT.capital, name: 'Trakt zamkowy', start: { x: 16, y: 44 }, wolne: nic, brzegi: true,
      budynki: [{ type: 'castle', x: 22, y: 4, w: 24, h: 4, rys: 'brama' }],
      zwierz: [['jelen', 52, 14, 4], ['lania', 50, 16, 3], ['zajac', 38, 30, 4], ['zajac', 11, 32, 3], ['lis', 9, 17, 3], ['krowa', 50, 37, 3], ['krowa2', 54, 39, 3], ['pies', 37, 11, 2]],
    },
    _camp: {
      tekst: ['TTTTTTTTTTT', 'T.......T.T', 'T.........T', 'T.........T', 'T....F....T', 'T.........T', 'T.........T', 'T........oT', 'TTTTTTTTTTT'].join('\n'),
      name: 'Zasadzka w obozie', start: { x: 3, y: 4 }, wolne: () => true,
    },
  });
  KR.rev63 = 2; // 2 (v73): obóz maruderów na mapie strażnicy
  const ID = ['forest', 'tower', 'mill', 'meadow', 'capital'];

  // Luki między drzewami, do których nie ma dojścia, też blokujemy: nic się tam nie wylosuje.
  function domknij(id) {
    const M = KR.kraina(id);
    if (M.domkniete) return M;
    M.domkniete = true;
    const zle = new Set(), st = KR.PLAN[id].start, ok = new Set([st.x + ',' + st.y]), q = [[st.x, st.y]];
    for (const o of M.obs) for (let j = 0; j < (o.h || 1); j++) for (let i = 0; i < (o.w || 1); i++) zle.add(o.x + i + ',' + (o.y + j));
    while (q.length) {
      const [x, y] = q.pop();
      for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
        const k = a + ',' + b;
        if (a < 0 || b < 0 || a >= M.MW || b >= M.MH || zle.has(k) || ok.has(k)) continue;
        ok.add(k);
        q.push([a, b]);
      }
    }
    for (let y = 0; y < M.MH; y++) for (let x = 0; x < M.MW; x++) if (!zle.has(x + ',' + y) && !ok.has(x + ',' + y)) M.obs.push({ x, y, type: 'v41k' });
    return M;
  }
  function przebuduj(m, id) {
    const M = domknij(id);
    m.kr = id;
    m.krRev = KR.rev63;
    m.w = M.MW;
    m.h = M.MH;
    m.obstacles = M.obs.map((o) => ({ ...o }));
    // nic nie znika: co stoi w nowym drzewie albo budynku, przechodzi na najbliższe wolne pole
    const zajete = new Set();
    const popraw = (o) => {
      if (!o) return;
      if (KR.blokuje(m, o.x, o.y) || zajete.has(o.x + ',' + o.y)) Object.assign(o, wolne(m, o.x, o.y, zajete));
      zajete.add(o.x + ',' + o.y);
    };
    (m.enemies || []).forEach(popraw);
    (m.npcs || []).forEach((n) => {
      popraw(n);
      if (n.home && KR.blokuje(m, n.home.x, n.home.y)) n.home = { x: n.x, y: n.y };
    });
    (m.forage43 || []).forEach(popraw);
    (m.hunt43 || []).forEach(popraw);
    (m.drops || []).forEach((d) => { if (KR.blokuje(m, d.x, d.y)) Object.assign(d, wolne(m, d.x, d.y)) });
    if (m.bush43) m.bush43 = m.bush43.filter((b) => !KR.blokuje(m, b.x, b.y));
    return m;
  }
  function wolne(m, x, y, zajete) {
    for (let d = 0; d < 20; d++)
      for (let dy = -d; dy <= d; dy++)
        for (let dx = -d; dx <= d; dx++)
          if (Math.max(Math.abs(dx), Math.abs(dy)) === d && !KR.blokuje(m, x + dx, y + dy) && !(zajete && zajete.has(x + dx + ',' + (y + dy))))
            return { x: x + dx, y: y + dy };
    return { ...KR.PLAN[m.kr].start };
  }

  const _makeMaps = makeMaps;
  makeMaps = function () {
    const ms = _makeMaps();
    for (const id of ID) przebuduj(ms[id], id);
    return ms;
  };
  const _camp = makeCampMap;
  makeCampMap = function (weak) {
    const m = _camp(weak);
    m.kr = '_camp';
    return m;
  };

  // stare zapisy: nowy układ map, bohater i koń na wolnych polach
  Hooks.wrap('upgradeState33', function (next, st) {
    next(st);
    if (!st || !st.maps) return;
    for (const id of ID) {
      const m = st.maps[id];
      if (!m || (m.kr === id && m.krRev === KR.rev63)) continue;
      przebuduj(m, id);
      const p = st.p;
      if (st.map === id && p && KR.blokuje(m, p.x, p.y)) Object.assign(p, wolne(m, p.x, p.y));
      if (p && p.horse && p.horse.map === id && KR.blokuje(m, p.horse.x, p.horse.y)) Object.assign(p.horse, wolne(m, p.horse.x, p.horse.y));
    }
  });

  /* ── Życie w tle ─────────────────────────────────────────────── */
  // Zwierzę chodzi po swoim rzędzie tam i z powrotem i staje na skubanie; położenie wynika z czasu, nie trafia do zapisu.
  const TEMPO = { zajac: 34, lis: 26, kura: 14, pies: 24, kot: 14, owca: 7, krowa: 7, krowa2: 7, kon: 9, jelen: 12, lania: 12, dzik: 13 };
  const SZER = { zajac: 5, kura: 5, kot: 7, kon: 16, jelen: 12, krowa: 13, krowa2: 13 };
  function stado(id) {
    const M = KR.kraina(id);
    if (M.stado) return M.stado;
    const m = { kr: id, w: M.MW, h: M.MH, obstacles: M.obs };
    const zle = new Set();
    for (const o of M.obs) for (let j = 0; j < (o.h || 1); j++) for (let i = 0; i < (o.w || 1); i++) zle.add(o.x + i + ',' + (o.y + j));
    return (M.stado = (KR.PLAN[id].zwierz || []).map(([n, x, y, r], i) => {
      const s = zle.has(x + ',' + y) ? wolne(m, x, y) : { x, y };
      let a = s.x, b = s.x;
      while (a > s.x - r && !zle.has(a - 1 + ',' + s.y)) a--;
      while (b < s.x + r && !zle.has(b + 1 + ',' + s.y)) b++;
      return { n, a: a * T + 16, b: b * T + 16, y: s.y * T + 24 + (i % 3) * 2, f: i * 7.3 };
    }));
  }
  function gdzie(z, t) {
    const L = z.b - z.a, v = TEMPO[z.n] || 10, stoi = 4 + (z.f % 3);
    if (L < 8) return { x: z.a, lewo: Math.floor((t + z.f) / 6) % 2 === 1, idzie: false };
    // odcinek: połowa drogi, postój, druga połowa, postój; potem z powrotem
    const pol = L / 2 / v, cykl = 2 * (L / v + 2 * stoi);
    let q = (t + z.f) % cykl;
    const lewo = q >= cykl / 2;
    if (lewo) q -= cykl / 2;
    const d = q < pol ? q * v : q < pol + stoi ? L / 2 : q < 2 * pol + stoi ? L / 2 + (q - pol - stoi) * v : L;
    return { x: lewo ? z.b - d : z.a + d, lewo, idzie: q < pol || (q >= pol + stoi && q < 2 * pol + stoi) };
  }
  const wOknie = (x, y) => {
    const s = cam.scale;
    return x > cam.x - 70 && x < cam.x + VW() / s + 70 && y > cam.y - 60 && y < cam.y + VH() / s + 90;
  };
  // Ognisko maruderów przy strażnicy pali się tylko w trakcie zadania (maruderzy-v73.js).
  const ogniska = (id, M) => (M.ogniska || []).filter(([x]) => id !== 'tower' || x < 40 * T || Maruderzy73.pali());
  const kr63 = () => { const m = S && map(); return m && m.kr && KR.PLAN[m.kr] ? m.kr : null };
  KR.zycie = function (c, walka) {
    const id = kr63();
    if (!id) return;
    const M = KR.kraina(id), t = performance.now() / 1000;
    for (const [x, y] of ogniska(id, M)) if (wOknie(x, y)) M.ogien(c, x, y, t);
    if (M.koloXY && wOknie(...M.koloXY)) M.kolo(c, M.koloXY[0], M.koloXY[1], Mlyn78.chodzi() ? t : 0); // stoi do końca zadania Rocha (mlyn-v78.js)
    if (walka) return; // w walce zwierzyna ucieka
    for (const z of stado(id)) {
      const g = gdzie(z, t), x = Math.round(g.x), f = g.idzie ? Math.floor(t * 7 + z.f) % 4 : null;
      if (!wOknie(x, z.y)) continue;
      Ludziki.cien(c, x, z.y, SZER[z.n] || 10);
      if (z.n === 'kon') Ludziki.kon(c, x, z.y, 'gniady', g.lewo ? 'left' : 'right', f, null, true);
      else Ludziki.zwierz(c, x, z.y, z.n, f, g.lewo);
    }
  };
  // Odświeżaj około 8 razy na sekundę, tylko gdy w oknie coś się rusza.
  let ostatnio = 0;
  const _loop = loop;
  loop = function (now) {
    if (now - ostatnio > 120 && S && !titleActive && active() && !busy && !$('dialog').open && !motions.size && !document.hidden) {
      const id = kr63(), M = id && KR.kraina(id);
      if (M) {
        const t = now / 1000, walka = fighting();
        if (ogniska(id, M).some((o) => wOknie(...o)) || (M.koloXY && Mlyn78.chodzi() && wOknie(...M.koloXY)) || (!walka && stado(id).some((z) => { const g = gdzie(z, t); return g.idzie && wOknie(g.x, z.y) }))) {
          ostatnio = now;
          draw();
        }
      }
    }
    _loop(now);
  };
})();
