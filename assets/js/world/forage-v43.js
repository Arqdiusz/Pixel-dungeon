/* forage-v43.js — zbieractwo (owoce, warzywa, grzyby z trujakami), zatrucie, łowczy i polowanie.
 * Projekt: design/POLOWANIE.md. Ładowany jako ostatni, owija funkcje globalne:
 *   blocked, fog32 (rysowanie punktów przed mgłą), talk, render, addTime, enemyPhase,
 *   upgradeState33. Trujaki przy gotowaniu i jedzeniu liczy meals-v44.js (window.Forage43).
 * Stan: S.forage (zbieractwo, zatrucie), S.hunt (polowanie). Punkty leżą w danych map:
 *   m.forage43 = [{x,y,k,used,owner,price,stock,day}], m.hunt43 = [{x,y,day,tut}].
 */
(() => {
  'use strict';
  const T32 = 32;
  const XPL = [0, 30, 80, 150, 250]; // progi poziomów 1..5
  const TOXIC = [0.15, 0.12, 0.09, 0.06, 0.03]; // szansa na trujaka wg poziomu zbieractwa
  const KIND = {
    berry: { food: 'fruit', name: 'Krzak jagód', what: 'jagody', regrow: 1 },
    veg: {
      food: 'veggie',
      name: 'Dzikie warzywa',
      what: 'szczaw i czosnek niedźwiedzi',
      regrow: 1,
    },
    shroom: { food: 'mushroom', name: 'Grzyby', what: 'grzyby', regrow: 1 },
    apple: { food: 'fruit', name: 'Jabłoń', what: 'jabłka', regrow: 1 },
    garden: { food: 'veggie', name: 'Ogródek', what: 'warzywa', regrow: 1 },
    // zioła do zadania „Rodzina z łaźni” (rodzina-v50.js): jednorazowe, zbiera je Rodzina50.zbierz
    rumianek: { herb: 1, name: 'Rumianek', what: 'rumianek' },
    szarotka: { herb: 1, name: 'Szarotka', what: 'szarotkę' },
  };
  const FOODNAME = { fruit: 'owoce', veggie: 'warzywa', mushroom: 'grzyby', meat: 'mięso' };
  const day = () => Math.floor(S.minutes / 1440);
  const WILD_DAYS = 3;
  const rnd = (a, b) => a + Math.random() * (b - a),
    pick = (a) => a[Math.floor(Math.random() * a.length)];
  const cheb = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
  const lvlOf = (xp) => {
    let l = 1;
    while (l < 5 && xp >= XPL[l]) l++;
    return l;
  };

  /* ── Stan ──────────────────────────────────────────────────────── */
  function fs() {
    if (!S.forage)
      S.forage = {
        xp: 0,
        toxic: 0,
        tainted: 0,
        poison: 0,
        steps: 0,
        lesson: { herb: -1, hunt: -1 },
        phase: -1,
      };
    return S.forage;
  }
  function hs() {
    if (!S.hunt) S.hunt = { learned: false, xp: 0, skins: 0, spawnDay: -1 };
    return S.hunt;
  }
  const flvl = () => lvlOf(fs().xp),
    hlvl = () => lvlOf(hs().xp);
  function gainForage(n) {
    const b = flvl();
    fs().xp += n;
    if (flvl() > b)
      log('Zbieractwo: poziom ' + flvl() + '. Trujaki rzadziej trafiają do koszyka.', 'heal');
  }
  function gainHunt(n) {
    const b = hlvl();
    hs().xp += n;
    if (hlvl() > b) log('Polowanie: poziom ' + hlvl() + '.', 'heal');
  }

  /* ── Rozmieszczenie punktów ────────────────────────────────────── */
  function nodesOf(m) {
    return (m && m.forage43) || [];
  }
  function groundsOf(m) {
    return (m && m.hunt43) || [];
  }
  const shroomGone = (n) => n.k === 'shroom' && n.used != null && day() <= n.used;
  const bushAt = (m, x, y) => !!(m && m.bush43 && m.bush43.some((b) => b.x === x && b.y === y));
  // Skupiska krzaków: przejezdne (później kryjówka do ataku z zaskoczenia). Jeden krzak w skupisku ma owoce.
  function seedBushes(m, clusters, avoidRoad) {
    m.bush43 = m.bush43 || [];
    m.forage43 = (m.forage43 || []).filter((n) => n.k !== 'berry');
    for (let c = 0; c < clusters; c++) {
      const start = randomTile(m, avoidRoad);
      if (!start) continue;
      const id = c,
        tiles = [start],
        want = 4 + Math.floor(Math.random() * 6);
      for (let tries = 0; tiles.length < want && tries < 60; tries++) {
        const b = pick(tiles),
          d = pick([
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1],
            [1, 1],
            [-1, 1],
          ]),
          x = b.x + d[0],
          y = b.y + d[1];
        if (
          tiles.some((t) => t.x === x && t.y === y) ||
          x < 2 ||
          y < 2 ||
          x > m.w - 3 ||
          y > m.h - 3 ||
          _blocked(x, y, m) ||
          nodeAt(m, x, y) ||
          bushAt(m, x, y)
        )
          continue;
        if (avoidRoad && ((y >= 9 && y <= 15) || (x >= 13 && x <= 19))) continue;
        if (
          (m.exits || []).some((e) => Math.abs(e.x - x) + Math.abs(e.y - y) < 4) ||
          (m.npcs || []).some((n) => n.x === x && n.y === y)
        )
          continue;
        tiles.push({ x, y });
      }
      for (const t of tiles) m.bush43.push({ x: t.x, y: t.y, c: id });
      const f = pick(tiles);
      m.forage43.push({ x: f.x, y: f.y, k: 'berry', used: null, cluster: id });
    }
  }
  function nodeAt(m, x, y) {
    return (
      nodesOf(m).find((n) => n.x === x && n.y === y && !shroomGone(n)) ||
      groundsOf(m).find((g) => g.x === x && g.y === y)
    );
  }
  function freeTile(m, x, y, avoidRoad) {
    if (x < 3 || y < 3 || x > m.w - 4 || y > m.h - 4) return false;
    if (_blocked(x, y, m) || nodeAt(m, x, y) || bushAt(m, x, y)) return false;
    if (avoidRoad && ((y >= 8 && y <= 16) || (x >= 12 && x <= 20))) return false;
    if ((m.exits || []).some((e) => Math.abs(e.x - x) + Math.abs(e.y - y) < 6)) return false;
    if ((m.enemies || []).some((e) => cheb(e, { x, y }) < 7)) return false;
    if ((m.npcs || []).some((n) => cheb(n, { x, y }) < 2)) return false;
    if (
      nodesOf(m)
        .concat(groundsOf(m))
        .some((n) => cheb(n, { x, y }) < 3)
    )
      return false;
    return true;
  }
  function randomTile(m, avoidRoad, tries = 400) {
    for (let i = 0; i < tries; i++) {
      const x = Math.floor(rnd(3, m.w - 3)),
        y = Math.floor(rnd(3, m.h - 3));
      if (freeTile(m, x, y, avoidRoad)) return { x, y };
    }
    return null;
  }
  function near(m, cx, cy, r) {
    for (let d = 1; d <= r; d++)
      for (let dy = -d; dy <= d; dy++)
        for (let dx = -d; dx <= d; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== d) continue;
          const x = cx + dx,
            y = cy + dy;
          if (x < 2 || y < 2 || x > m.w - 3 || y > m.h - 3 || _blocked(x, y, m) || nodeAt(m, x, y))
            continue;
          if (
            (m.npcs || []).some(
              (n) => (n.x === x && n.y === y) || (n.home && n.home.x === x && n.home.y === y),
            )
          )
            continue;
          if ((m.exits || []).some((e) => Math.abs(e.x - x) + Math.abs(e.y - y) < 3)) continue;
          if (nodesOf(m).some((n) => cheb(n, { x, y }) < 2)) continue;
          return { x, y };
        }
    return null;
  }
  function seedMap(m, plan, avoidRoad) {
    m.forage43 = m.forage43 || [];
    for (const [k, n] of plan)
      for (let i = 0; i < n; i++) {
        const p = randomTile(m, avoidRoad);
        if (p) m.forage43.push({ x: p.x, y: p.y, k, used: null });
      }
  }
  // Chata łowczego w południowo-wschodniej części lasu.
  const HUT = { x: 47, y: 33, w: 3, h: 2 },
    HUNTER = { x: 48, y: 36 };
  function setupForest(m) {
    m.obstacles = m.obstacles.filter(
      (o) =>
        !(
          o.x >= HUT.x - 3 &&
          o.x <= HUT.x + HUT.w + 2 &&
          o.y >= HUT.y - 2 &&
          o.y <= HUT.y + HUT.h + 4
        ),
    );
    m.obstacles.push({ x: HUT.x, y: HUT.y, w: HUT.w, h: HUT.h, type: 'house', hut43: true });
    if (!m.npcs.some((n) => n.id === 'hunter'))
      m.npcs.push({
        id: 'hunter',
        name: 'Bartosz, łowczy',
        x: HUNTER.x,
        y: HUNTER.y,
        type: 9,
        dir: 'down',
        wander: false,
        home: { ...HUNTER },
        text: 'Zwierzyny tu dość. Trzeba tylko wiedzieć, gdzie patrzeć.',
      });
    seedMap(
      m,
      [
        ['veg', 4],
        ['shroom', 7],
      ],
      true,
    );
    seedBushes(m, 9, true);
  }
  function setupVillage(m) {
    m.forage43 = m.forage43 || [];
    const add = (cx, cy, k, owner, gen, price) => {
      if (window.V41 && V41.przenies) [cx, cy] = V41.przenies(cx, cy); // v58: współrzędne ze starego układu wsi
      const p = near(m, cx, cy, 4);
      if (p)
        m.forage43.push({ x: p.x, y: p.y, k, used: null, owner, gen, price, stock: 3, day: -1 });
    };
    add(18, 25, 'apple', 'Bogdan, karczmarz', 'karczmarza Bogdana', 2); // jabłonie za karczmą
    add(13, 24, 'garden', 'Anna, tkaczka', 'tkaczki Anny', 2); // ogródek tkaczki
    add(4, 17, 'garden', 'Marta, zielarka', 'zielarki Marty', 3); // grządki zielarki
  }
  function upgrade(st) {
    if (!st || !st.maps || !st.maps.forest) return;
    const S0 = S;
    S = st; // funkcje pomocnicze patrzą na S
    try {
      if (!st.forage || !st.forage.v43) {
        fs().v43 = 1;
        fs().village43 = 1;
        hs();
        setupForest(st.maps.forest);
        if (st.maps.meadow) {
          seedMap(
            st.maps.meadow,
            [
              ['veg', 3],
              ['shroom', 2],
            ],
            false,
          );
          seedBushes(st.maps.meadow, 4, false);
        }
        fs().bush43 = 1;
        if (st.maps.village && st.maps.village.v41) setupVillage(st.maps.village);
      }
      if (!st.forage.bush43) {
        st.forage.bush43 = 1;
        seedBushes(st.maps.forest, 9, true);
        if (st.maps.meadow) seedBushes(st.maps.meadow, 4, false);
      }
      if (st.maps.village && st.maps.village.v41 && !st.forage.village43) {
        st.forage.village43 = 1;
        setupVillage(st.maps.village);
      }
      spawnGrounds();
    } finally {
      S = S0;
    }
  }
  // Łowiska: losowo w lesie (2) i na łąkach (1). Odnawiają się co dzień.
  function spawnGrounds() {
    const h = hs(),
      d = day();
    if (h.spawnDay === d) return;
    h.spawnDay = d;
    for (const [id, want] of [
      ['forest', 2],
      ['meadow', 1],
    ]) {
      const m = S.maps[id];
      if (!m) continue;
      m.hunt43 = (m.hunt43 || []).filter((g) => g.tut || d - g.day < 2);
      while (m.hunt43.filter((g) => !g.tut).length < want) {
        const p = randomTile(m, id === 'forest');
        if (!p) break;
        m.hunt43.push({ x: p.x, y: p.y, day: d });
      }
    }
  }

  /* ── Owijki świata ─────────────────────────────────────────────── */
  const _blocked = blocked;
  blocked = function (x, y, m = map()) {
    return (
      _blocked(x, y, m) ||
      !!(
        m &&
        (groundsOf(m).some((g) => g.x === x && g.y === y) ||
          nodesOf(m).some((n) => n.owner && n.x === x && n.y === y))
      )
    );
  };
  Hooks.wrap('upgradeState33', function (_up, st) {
    _up(st);
    if (
      st &&
      (!st.forage ||
        !st.forage.v43 ||
        !st.forage.bush43 ||
        (st.hunt && st.hunt.spawnDay !== Math.floor(st.minutes / 1440)))
    )
      upgrade(st);
  });

  // Co jest w zasięgu ręki: najpierw NPC (rozmowa ma pierwszeństwo), potem punkt obok bohatera.
  function npcNear() {
    const a = hero();
    return map().npcs.find((n) => Math.abs(n.x - a.x) + Math.abs(n.y - a.y) <= 1);
  }
  // Zasięg zbierania i polowania: pole obok albo dwa pola dalej, jeśli między nimi jest wolne przejście.
  const ZASIEG = 2;
  function wZasiegu(p, a = hero()) {
    const d = cheb(p, a);
    if (d <= 1) return true;
    if (d > ZASIEG) return false;
    for (let x = a.x - 1; x <= a.x + 1; x++)
      for (let y = a.y - 1; y <= a.y + 1; y++)
        if (cheb({ x, y }, p) <= 1 && !blocked(x, y)) return true;
    return false;
  }
  // Czy jest tu dziś coś do wzięcia.
  const doWziecia = (n) =>
    !shroomGone(n) && (n.owner ? n.stock !== 0 || n.day !== day() : n.used == null || day() > n.used);
  // Rośliny ze znacznikiem: wszystkie do wzięcia w zasięgu, najbliższa pierwsza.
  function rosliny() {
    const a = hero();
    return nodesOf(map())
      .filter((n) => doWziecia(n) && wZasiegu(n, a))
      .sort((p, q) => cheb(p, a) - cheb(q, a));
  }
  function targetNear() {
    if (!S || asMaster() || fighting()) return null;
    const a = hero(),
      m = map();
    const g = groundsOf(m)
      .filter((g) => wZasiegu(g, a))
      .sort((p, q) => cheb(p, a) - cheb(q, a))[0];
    if (g) return { g };
    // Obrane krzaki tylko z sąsiedniego pola (przypomną, kiedy odrosną).
    const n = rosliny()[0] || nodesOf(m).find((n) => cheb(n, a) <= 1 && !shroomGone(n));
    if (n) return { n };
    return null;
  }

  /* ── Rysowanie (przed mgłą, w układzie świata) ─────────────────── */
  const R = (c, x, y, w, h, col) => {
    c.fillStyle = col;
    c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
  };
  // Niski krzak na całe pole: bohater w środku widać od pasa w górę.
  function drawBush(c, x, y, v) {
    R(c, x + 1, y + 27, 30, 4, 'rgba(0,0,0,.18)');
    R(c, x, y + 16, 32, 13, '#2f5a2a');
    R(c, x + 2, y + 11, 28, 8, '#3a6a30');
    R(c, x + 6 + (v % 5), y + 8, 14, 5, '#477d39');
    R(c, x + 4 + (v % 9), y + 18, 5, 2, '#24482a');
    R(c, x + 18 + (v % 7), y + 22, 6, 2, '#24482a');
    R(c, x + 9 + (v % 11), y + 12, 4, 2, '#5a8d45');
  }
  function drawNode(c, n) {
    const x = n.x * T32,
      y = n.y * T32,
      used = (n.used != null && day() <= n.used) || (n.stock === 0 && n.day === day());
    R(c, x + 3, y + 26, 26, 5, 'rgba(0,0,0,.18)');
    if (n.k === 'berry') {
      drawBush(c, x, y, n.x * 7 + n.y * 13);
      if (!used)
        for (const [a, b] of [
          [8, 13],
          [15, 10],
          [21, 15],
          [11, 20],
          [19, 21],
          [25, 19],
        ])
          R(c, x + a, y + b, 2, 2, '#3b3f8a');
    } else if (n.k === 'veg' || (KIND[n.k] && KIND[n.k].herb)) {
      for (const [a, h] of [
        [6, 10],
        [10, 14],
        [14, 9],
        [18, 13],
        [22, 11],
        [25, 8],
      ])
        R(c, x + a, y + 27 - h, 3, h, used ? '#5e6b3e' : '#6a9a3a');
      if (!used) {
        R(c, x + 9, y + 12, 2, 2, '#efe6cf');
        R(c, x + 20, y + 13, 2, 2, '#efe6cf');
      }
    } else if (n.k === 'shroom') {
      for (const [a, b, s] of [
        [8, 20, 1],
        [17, 16, 1.3],
        [23, 22, 0.9],
      ]) {
        R(c, x + a + 2 * s, y + b + 3 * s, 3 * s, 5 * s, '#efe3c6');
        R(c, x + a - s, y + b, 9 * s, 4 * s, '#8a5a34');
        R(c, x + a, y + b - s, 7 * s, 2 * s, '#a8784c');
      }
    } else if (n.k === 'apple') {
      R(c, x + 13, y + 16, 6, 14, '#67482b');
      R(c, x + 3, y + 3, 26, 16, '#326933');
      R(c, x + 6, y + 1, 20, 4, '#477d39');
      if (!used)
        for (const [a, b] of [
          [7, 8],
          [14, 5],
          [22, 10],
          [10, 14],
          [19, 15],
        ])
          R(c, x + a, y + b, 3, 3, '#b8402f');
      R(c, x + 23, y + 22, 6, 6, '#8a5f3a'); // koszyk z ceną
    } else if (n.k === 'garden') {
      R(c, x + 2, y + 10, 28, 20, '#6b4a2e');
      for (let r = 0; r < 3; r++)
        for (let i = 0; i < 4; i++)
          R(
            c,
            x + 5 + i * 7,
            y + 12 + r * 6,
            4,
            4,
            used ? '#6b7a45' : ['#5f8a3a', '#d98a2f', '#5f8a3a'][r],
          );
      R(c, x + 2, y + 9, 28, 2, '#8a5f3a');
    }
  }
  function drawGround(c, g, t) {
    const x = g.x * T32,
      y = g.y * T32;
    R(c, x + 1, y + 6, 30, 22, '#24482a');
    R(c, x + 3, y + 3, 26, 8, '#2f5a2a');
    R(c, x + 6, y + 1, 8, 4, '#3a6a30');
    R(c, x + 19, y + 2, 9, 4, '#3a6a30');
    for (const [a, b] of [
      [5, 26],
      [12, 29],
      [20, 26],
      [26, 29],
    ]) {
      R(c, x + a, y + b, 2, 3, '#4a3322');
      R(c, x + a + 3, y + b, 2, 3, '#4a3322');
    }
    // poroże nad zaroślami: znak łowiska, lekko się kołysze
    const bob = Math.round(Math.sin(t / 400 + g.x) * 1.5),
      ax = x + 16,
      ay = y - 4 + bob;
    c.globalAlpha = 0.9;
    R(c, ax - 1, ay, 2, 6, '#e8d9b0');
    R(c, ax - 7, ay - 4, 2, 6, '#e8d9b0');
    R(c, ax + 5, ay - 4, 2, 6, '#e8d9b0');
    R(c, ax - 7, ay + 1, 14, 2, '#e8d9b0');
    R(c, ax - 10, ay - 6, 2, 3, '#e8d9b0');
    R(c, ax + 8, ay - 6, 2, 3, '#e8d9b0');
    c.globalAlpha = 1;
  }
  // Ikona akcji nad każdą rośliną i łowiskiem w zasięgu; ta, którą weźmie przycisk (cel), podskakuje.
  function drawPrompt(c, p, t, hunt, cel = true) {
    const x = p.x * T32 + 8,
      y = p.y * T32 - 22 + (cel ? Math.round(Math.sin(t / 180) * 2) : 0);
    R(c, x - 1, y - 1, 18, 18, '#4a3220');
    R(c, x, y, 16, 16, '#f4ead2');
    R(c, x + 6, y + 17, 4, 3, '#4a3220');
    if (hunt) {
      R(c, x + 4, y + 3, 2, 10, '#8a5f3a');
      R(c, x + 6, y + 2, 2, 2, '#8a5f3a');
      R(c, x + 6, y + 12, 2, 2, '#8a5f3a');
      R(c, x + 8, y + 3, 1, 10, '#2b1d12');
      R(c, x + 3, y + 7, 10, 2, '#4a3322');
      R(c, x + 11, y + 6, 2, 4, '#4a3322');
    } else {
      R(c, x + 5, y + 6, 7, 6, '#5f8a3a');
      R(c, x + 4, y + 8, 2, 3, '#5f8a3a');
      R(c, x + 7, y + 3, 4, 4, '#6a9a3a');
      R(c, x + 6, y + 12, 1, 2, '#4a3322');
    }
  }
  const _fog = fog32;
  fog32 = function (c) {
    try {
      const m = map(),
        t = performance.now(),
        tg = targetNear();
      const me = hero(),
        inMe = (o) => o.x === me.x && o.y === me.y; // krzak z bohaterem półprzezroczysty: widać, że się w nim kryje
      for (const b of m.bush43 || []) {
        if (!known32(b.x, b.y) || nodesOf(m).some((n) => n.x === b.x && n.y === b.y)) continue;
        c.globalAlpha = inMe(b) ? 0.55 : 1;
        drawBush(c, b.x * T32, b.y * T32, b.x * 7 + b.y * 13);
        c.globalAlpha = 1;
      }
      for (const n of nodesOf(m)) {
        if (shroomGone(n) || !known32(n.x, n.y)) continue;
        c.globalAlpha = inMe(n) && n.k === 'berry' ? 0.55 : 1;
        drawNode(c, n);
        c.globalAlpha = 1;
        hits.push({ x: n.x * T32, y: n.y * T32, npc: { forage: n }, text: KIND[n.k].name });
      }
      for (const g of groundsOf(m)) {
        if (!known32(g.x, g.y)) continue;
        drawGround(c, g, t);
        hits.push({ x: g.x * T32, y: g.y * T32, npc: { ground: g }, text: 'Łowisko' });
      }
      if (tg && !npcNear()) {
        for (const g of groundsOf(m)) if (wZasiegu(g)) drawPrompt(c, g, t, true, g === tg.g);
        for (const n of rosliny()) drawPrompt(c, n, t, false, n === tg.n);
      }
    } catch (e) {
      console.error(e);
    }
    return _fog(c);
  };
  // Las nie ma animacji świata: dorysuj ikonę akcji i znak łowiska, gdy są na ekranie.
  let lastAnim = 0;
  (function anim(now) {
    if (
      S &&
      !titleActive &&
      active() &&
      !busy &&
      !$('dialog').open &&
      !fighting() &&
      now - lastAnim > 120 &&
      !map().v41
    ) {
      const m = map();
      if (targetNear() || groundsOf(m).length) {
        lastAnim = now;
        draw();
      }
    }
    requestAnimationFrame(anim);
  })(0);

  /* ── Akcje ─────────────────────────────────────────────────────── */
  function addFoodN(k, n) {
    let got = 0;
    for (let i = 0; i < n; i++) {
      if (!Items40.addFood(k, 1)) break;
      got++;
    }
    return got;
  }
  function gather(n) {
    const K = KIND[n.k],
      lv = flvl();
    if (K.herb) {
      if (window.Rodzina50) Rodzina50.zbierz(n);
      return;
    }
    if (n.owner) return buyDialog(n);
    if (n.used != null && day() <= n.used) {
      const left = n.used - day() + 1;
      log(
        (n.spoiled
          ? 'Zdeptane. Nic tu dziś nie zbierzesz.'
          : n.k === 'berry'
            ? 'Krzak już obrany.'
            : 'Tu już zbierałeś.') + (left > 1 ? ' Odrośnie za ' + left + ' dni.' : ' Wróć jutro.'),
        'miss',
      );
      render();
      return;
    }
    n.spoiled = 0;
    let amount = 1 + Math.floor(Math.random() * 3) + (lv >= 4 && Math.random() < 0.5 ? 1 : 0);
    let toxic = 0,
      spotted = 0;
    if (n.k === 'shroom')
      for (let i = 0; i < amount; i++)
        if (Math.random() < TOXIC[lv - 1]) {
          if (lv >= 3 && Math.random() < (lv - 2) * 0.3) spotted++;
          else toxic++;
        }
    amount -= spotted;
    const got = amount > 0 ? addFoodN(K.food, amount) : 0;
    if (amount > 0 && !got) {
      log(
        'Nie masz gdzie schować ' +
          K.what +
          '. ' +
          (Items40.horseNear()
            ? 'Juki i sakwa są pełne.'
            : 'Sakwa jest pełna, juki są przy Chabrze.'),
        'miss',
      );
      render();
      return;
    }
    if (n.k === 'shroom') fs().toxic += Math.min(toxic, got);
    n.used = day() + WILD_DAYS - 1; // v46: dzikie zbiory odrastają po 3 dniach
    addTime(10);
    gainForage(3 + spotted * 2);
    log(
      'Zebrałeś ' +
        K.what +
        ': ' +
        got +
        ' szt.' +
        (got < amount ? ' Reszta się nie zmieściła.' : ''),
      'heal',
    );
    if (spotted)
      log(
        spotted > 1
          ? 'Kilka kapeluszy wyglądało podejrzanie. Zostawiasz je w mchu.'
          : 'Ten wygląda na muchomora. Zostawiam.',
        'info',
      );
    save();
    render();
  }
  // Zbieranie w osadach: najpierw płacisz. Kradzieży nie ma.
  function buyDialog(n) {
    const K = KIND[n.k];
    if (n.day !== day()) {
      n.day = day();
      n.stock = 3;
    }
    const d = open(K.name + ' — ' + n.owner.split(',')[0]);
    if (!d) return;
    if (!n.stock) {
      para(d, 'Na dziś wszystko zerwane. Gospodarz każe przyjść jutro.');
      progress('Zakończ', closeDialog);
      return;
    }
    para(
      d,
      (n.k === 'apple' ? 'Te jabłka są ' : 'Ten ogródek jest ') +
        (n.gen || n.owner) +
        '. Zerwać? ' +
        n.price +
        ' ' +
        (n.price === 1 ? 'moneta' : 'monety') +
        ' za sztukę. Masz ' +
        S.p.gold +
        ' monet.',
    );
    const opts = [];
    for (let q = 1; q <= n.stock; q++)
      opts.push({
        text: q + ' szt.',
        meta: 'Koszt: ' + q * n.price + ' monet.',
        disabled: S.p.gold < q * n.price,
        fn: () => buy(n, q),
      });
    opts.push({
      text: 'Zerwać po cichu, bez płacenia.',
      meta: 'Koszt: sumienie.',
      fn: () => {
        closeDialog();
        log(
          pick([
            'Twoje sumienie mówi: nie. Twoja sakiewka też.',
            'Ręka sięga po ' +
              K.what +
              ', ale giermek Dobromira nie kradnie. Wstyd byłoby przed panem.',
            'Już miałeś zerwać, gdy z okna łypnęło na ciebie czyjeś oko. Może jednak zapłacisz?',
          ]),
          'miss',
        );
        render();
      },
    });
    opts.push({ text: 'Nie, dziękuję.', fn: closeDialog });
    choices(d, opts);
  }
  function buy(n, q) {
    const K = KIND[n.k],
      got = addFoodN(K.food, q);
    closeDialog();
    if (!got) {
      log(
        'Nie masz gdzie schować. ' +
          (Items40.horseNear()
            ? 'Juki i sakwa są pełne.'
            : 'Sakwa jest pełna. Przyprowadź Chabra z jukami.'),
        'miss',
      );
      render();
      return;
    }
    S.p.gold -= got * n.price;
    n.stock -= got;
    addTime(5);
    gainForage(1);
    log(
      'Kupiono ' +
        got +
        ' szt. (' +
        K.what +
        ') za ' +
        got * n.price +
        ' monet.' +
        (got < q ? ' Więcej się nie zmieściło.' : ''),
      'heal',
    );
    save();
    render();
  }
  function groundAction(g) {
    if (g.dzik72) return Stach72.legowisko(g); // zadanie „Dzik w kapuście”
    const d = open('Łowisko');
    if (!d) return;
    if (!hs().learned) {
      para(
        d,
        'Świeże tropy jelenia i zająca, zryta ziemia przy zaroślach. Zwierzyna tu bywa, ale bez wprawy tylko ją spłoszysz.',
      );
      para(d, 'Najpierw odnajdź łowczego. Bartosz ma chatę w południowo-wschodniej części lasu.');
      progress('Zakończ', closeDialog);
      return;
    }
    para(
      d,
      'Świeże tropy. Zwierzęta będą się wychylać zza krzaków, kamieni i kłody albo przebiegać przez polanę. Dotknij, żeby strzelić. ' +
        (hlvl() >= 3 ? 'Masz 4 strzały.' : 'Masz 3 strzały.') +
        ' Polowanie zajmie około godziny.',
    );
    para(d, 'Polowanie: poziom ' + hlvl() + ' (' + hs().xp + ' XP).');
    choices(d, [
      {
        text: 'Poluj.',
        meta: 'Czas: ok. 1 godzina.',
        fn: () => {
          closeDialog();
          Hunt.start(g);
        },
      },
      { text: 'Nie teraz.', fn: closeDialog },
    ]);
  }
  function act(tg) {
    if (tg.g) groundAction(tg.g);
    else gather(tg.n);
  }

  /* ── Rozmowy: łowczy i zielarka ───────────────────────────────── */
  const _talk = talk;
  talk = function (n = null) {
    if (!canAct() || tutorialLock()) return _talk(n);
    if (n && (n.forage || n.ground)) {
      const a = hero(),
        p = n.forage || n.ground;
      if (fighting()) return _talk(null);
      if (!wZasiegu(p, a)) {
        const d = open(n.forage ? KIND[n.forage.k].name : 'Łowisko');
        para(
          d,
          n.ground
            ? 'Zarośla z tropami zwierzyny. Podejdź bliżej.'
            : 'Podejdź bliżej, żeby zbierać.',
        );
        progress('Zakończ', closeDialog);
        return;
      }
      return act(n.forage ? { n: n.forage } : { g: n.ground });
    }
    const who = n || (!fighting() && npcNear());
    if (!who) {
      const tg = targetNear();
      if (tg) return act(tg);
      return _talk(n);
    }
    if (Math.abs(who.x - hero().x) + Math.abs(who.y - hero().y) > 1) return _talk(n);
    if (who.id === 'hunter') return hunterDialog(who);
    if (who.id === 'c0' && map().v41) return herbDialog(who);
    return _talk(n);
  };
  const lessonFree = (k) => fs().lesson[k] !== day();
  function pay(n) {
    if (S.p.gold < n) return false;
    S.p.gold -= n;
    return true;
  }
  function hunterDialog(n) {
    const h = hs(),
      d = open(n.name);
    if (!d) return;
    if (!h.learned) {
      say(
        d,
        n.name,
        n.type,
        'Giermek, co? Dobromir dobrze o tobie mówił. Zwierzyny w tym lesie dość, tylko trzeba wiedzieć, gdzie patrzeć i kiedy puścić cięciwę. Chcesz, to cię nauczę.',
      );
      choices(d, [
        { text: 'Naucz mnie polować.', meta: 'Dostaniesz łuk myśliwski.', fn: () => learnHunt(n) },
        { text: 'Może później.', fn: closeDialog },
      ]);
      log('Rozmowa: ' + n.name);
      save();
      return;
    }
    say(
      d,
      n.name,
      n.type,
      pick([
        'Łowiska poznasz po tropach i zrytej ziemi. Co dzień zwierzyna chodzi gdzie indziej.',
        'Dzika nie lekceważ. Spudłujesz, to pędzi prosto na ciebie.',
        'Grzybów nie zbieraj byle jak. Muchomor też ma ładny kapelusz.',
      ]),
    );
    const o = [];
    o.push({
      text: 'Lekcja tropienia.',
      meta: lessonFree('hunt')
        ? 'Koszt: 5 monet. Polowanie +15 XP, zbieractwo +10 XP.'
        : 'Na dziś starczy. Wróć jutro.',
      disabled: !lessonFree('hunt') || S.p.gold < 5,
      fn: () => {
        if (!pay(5)) return;
        fs().lesson.hunt = day();
        gainHunt(15);
        gainForage(10);
        addTime(60);
        log('Bartosz pokazał ci tropy i grzyby, których trzeba unikać. −5 monet.', 'heal');
        save();
        closeDialog();
        render();
      },
    });
    const skory = Items40.countMat('skora');
    if (skory)
      o.push({
        text: 'Sprzedaj wszystkie skóry (' + skory + ').',
        meta: 'Bartosz płaci 4 monety za sztukę.',
        fn: () => {
          const g = Items40.takeMat('skora', skory) * 4;
          S.p.gold += g;
          log('Sprzedane skóry: ' + skory + ', za ' + g + ' monet.', 'heal');
          save();
          closeDialog();
          render();
        },
      });
    if (window.Meals44) o.push(...Meals44.npcOptions('hunter'));
    o.push({ text: 'Do widzenia.', fn: closeDialog });
    choices(d, o);
    log('Rozmowa: ' + n.name);
    save();
  }
  function learnHunt(n) {
    const h = hs();
    h.learned = true;
    if (!S.p.bag.some((i) => i.kind === 'quest' && i.questId === 'bow'))
      S.p.bag.push({
        kind: 'quest',
        questId: 'bow',
        name: 'Łuk myśliwski',
        qty: 1,
        rarity: 0,
        desc: 'Od łowczego Bartosza. Na razie tylko do polowania.',
      });
    const m = map(),
      p = near(m, HUT.x + HUT.w + 2, HUT.y + 1, 8);
    if (p) {
      m.hunt43 = m.hunt43 || [];
      m.hunt43.push({ x: p.x, y: p.y, day: day(), tut: true });
    }
    closeDialog();
    const d = open(n.name);
    say(
      d,
      n.name,
      n.type,
      'Masz, mój stary łuk. Na łowisku patrz na krzaki, kamienie i zwalone drzewa: zwierz wychyla się tylko na chwilę. Zając jest szybki, jeleń wolniejszy. A dzik… jak spudłujesz, to uskakuj. Pierwsze łowisko masz zaraz za moją chatą, na wschód.',
    );
    progress('Zakończ', closeDialog);
    log('Nauczyłeś się polować. Otrzymano: Łuk myśliwski.', 'heal');
    save();
    render();
  }
  function herbDialog(n) {
    const f = fs(),
      d = open(n.name);
    if (!d) return;
    const shrooms = Items40.countFood('mushroom');
    const poisoned = f.poison > S.minutes;
    say(
      d,
      n.name,
      n.type,
      poisoned
        ? 'Blady jesteś jak ściana. Grzybki, co? Mam na to odtrutkę.'
        : n.text || 'Zioła zbieram w lesie.',
    );
    choices(d, [
      {
        text: 'Odtrutka.',
        meta: poisoned ? 'Koszt: 6 monet. Zatrucie mija od razu.' : 'Nie jesteś zatruty.',
        disabled: !poisoned || S.p.gold < 6,
        fn: () => {
          if (!pay(6)) return;
          f.poison = 0;
          log('Odtrutka Marty: zatrucie minęło. −6 monet.', 'heal');
          save();
          closeDialog();
          render();
        },
      },
      {
        text: 'Przejrzyj moje grzyby.',
        meta: shrooms ? 'Koszt: 2 monety. Marta wyrzuci trujaki.' : 'Nie masz grzybów.',
        disabled: !shrooms || S.p.gold < 2,
        fn: () => sortShrooms(),
      },
      {
        text: 'Lekcja zbieractwa.',
        meta: lessonFree('herb')
          ? 'Koszt: 5 monet. Zbieractwo +15 XP.'
          : 'Na dziś starczy. Wróć jutro.',
        disabled: !lessonFree('herb') || S.p.gold < 5,
        fn: () => {
          if (!pay(5)) return;
          f.lesson.herb = day();
          gainForage(15);
          addTime(60);
          log('Marta pokazała ci, jak odróżnić prawdziwka od szatana. −5 monet.', 'heal');
          save();
          closeDialog();
          render();
        },
      },
      ...(window.Meals44 ? Meals44.npcOptions('herb') : []),
      { text: 'Do widzenia.', fn: closeDialog },
    ]);
    log('Rozmowa: ' + n.name);
    save();
  }
  function sortShrooms() {
    const f = fs();
    if (!pay(2)) return;
    let bad = f.toxic;
    f.toxic = 0;
    // trujaki wyrzucamy najpierw z juków, potem z sakwy
    bad = Items40.takeFood('mushroom', Math.min(bad, Items40.countFood('mushroom')));
    closeDialog();
    log(
      bad
        ? 'Marta odrzuciła trujaki: ' +
            bad +
            ' szt. „Ten byś zjadł, to byś jutro z księdzem rozmawiał.” −2 monety.'
        : 'Marta przejrzała grzyby: wszystkie dobre. −2 monety.',
      bad ? 'miss' : 'heal',
    );
    save();
    render();
  }

  /* ── Trujaki i zatrucie ─────────────────────────────────────────
   * f.toxic: trujaki wśród surowych grzybów, f.tainted: zatrute porcje suszonych grzybów.
   * Gotowanie i jedzenie liczy meals-v44.js. Kompot (Meals44.guard) chroni przed zatruciem. */
  const guard = () => !!(window.Meals44 && Meals44.guard());
  function poisonNow() {
    if (guard()) {
      log('Coś było nie tak z grzybami, ale kompot uspokoił brzuch. Bez zatrucia.', 'heal');
      return;
    }
    const f = fs(),
      was = f.poison > S.minutes;
    f.poison = S.minutes + 1440;
    f.steps = 0;
    log(
      was
        ? 'Kolejny trujak. Brzuch protestuje jeszcze głośniej.'
        : pick([
            'Ten kapelusz był podejrzanie czerwony. Zatrucie!',
            'Coś w tej zupie było nie tak. Kręci ci się w głowie. Zatrucie!',
          ]) + ' Tracisz siły, aż minie (ok. doba) albo kupisz odtrutkę u zielarki.',
      'enemy',
    );
  }
  window.Forage43 = { fs, poisonNow, gainForage: (n) => gainForage(n) };
  const phaseIdx = () => {
    const h = Math.floor(S.minutes / 60) % 24;
    return h >= 6 && h < 12 ? 1 : h >= 12 && h < 18 ? 2 : h >= 18 && h < 22 ? 3 : 0;
  };
  function hurt(n, why) {
    const a = S.p;
    if (a.hp <= 1) return;
    const before = a.hp;
    a.hp = Math.max(1, a.hp - n);
    log(why + ': −' + (before - a.hp) + ' HP.', 'enemy');
  }
  const _add = addTime;
  addTime = function (n) {
    _add(n);
    if (!S || !S.forage || asMaster()) return;
    const f = fs();
    if (f.poison && S.minutes >= f.poison) {
      f.poison = 0;
      log('Zatrucie minęło. Wraca apetyt.', 'heal');
    }
    const p = phaseIdx();
    if (f.phase !== p) {
      const first = f.phase === -1;
      f.phase = p;
      if (!first && f.poison > S.minutes && !guard()) hurt(5, 'Zatrucie');
    }
    if (f.poison > S.minutes && n === 1 && !fighting() && !guard()) {
      f.steps++;
      if (f.steps >= 100) {
        f.steps = 0;
        hurt(1, 'Zatrucie w marszu');
      }
    }
  };
  // Wejście na niezebrany krzak, warzywa albo grzyby psuje zbiory na dziś.
  const TRAMPLE = {
    berry: [
      'Przedarłeś się przez krzak. Jagody rozgniecione, zostały tylko fioletowe plamy na portkach.',
      'Krzak z jagodami poturbowany. Na dziś po zbiorach.',
    ],
    veg: [
      'Podeptałeś dziki czosnek. Pachnie pięknie, ale do jedzenia się już nie nada.',
      'Szczaw rozdeptany. Trzeba było patrzeć pod nogi.',
    ],
    shroom: ['Chrup. To były grzyby. Były.', 'Rozdeptałeś grzyby. Zostało tylko błoto i żal.'],
  };
  const _pickup = pickup;
  pickup = function () {
    const r = _pickup.apply(this, arguments);
    try {
      if (S && S.forage && !asMaster()) {
        const a = hero(),
          n = nodesOf(map()).find(
            (n) => !n.owner && n.x === a.x && n.y === a.y && !(n.used != null && day() <= n.used),
          );
        if (n && TRAMPLE[n.k]) {
          n.used = day();
          n.spoiled = 1;
          log(
            (S.p.mounted
              ? 'Chaber wlazł w ' + { berry: 'krzak', veg: 'zielsko', shroom: 'grzyby' }[n.k] + '. '
              : '') +
              pick(TRAMPLE[n.k]) +
              ' Odrośnie jutro.',
            'miss',
          );
        }
      }
    } catch (e) {
      console.error(e);
    }
    return r;
  };
  const _enemyPhase = enemyPhase;
  enemyPhase = function () {
    const r = _enemyPhase.apply(this, arguments);
    if (S && S.forage && S.forage.poison > S.minutes && fighting() && !asMaster() && !guard()) {
      const a = S.p,
        k = 1 + Math.floor(Math.random() * 2),
        b = a.sta;
      a.sta = Math.max(0, a.sta - k);
      if (b > a.sta) log('Zatrucie: regeneracja słabsza o ' + (b - a.sta) + ' STA.', 'enemy');
    }
    return r;
  };

  /* ── Przycisk akcji i pasek stanu ──────────────────────────────── */
  const SYM = {
    gather:
      '<path d="M12 21c0-6 0-9 0-11"/><path d="M12 12c-5 0-8-3-8-8 5 0 8 3 8 8z"/><path d="M12 14c4 0 7-2.5 7-7-4 0-7 2.5-7 7z"/>',
    hunt: '<path d="M6 3c8 3 8 15 0 18"/><path d="M6 3v18"/><path d="M3 12h17M17 9l3 3-3 3"/>',
  };
  for (const [k, v] of Object.entries(SYM)) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'symbol');
    s.id = 'ic-' + k;
    s.setAttribute('viewBox', '0 0 24 24');
    s.innerHTML = v;
    $('icons').append(s);
  }
  const css = document.createElement('style');
  css.textContent = `#act39 .a39.act43{background:#e8c87c!important;border-color:#4a3220!important;animation:act43 .9s ease-in-out infinite alternate}
@keyframes act43{to{box-shadow:inset 0 0 0 3px #b5851f}}
@media (prefers-reduced-motion:reduce){#act39 .a39.act43{animation:none}}`;
  document.head.append(css);
  Hooks.wrap('render', function (_render, ...__a) {
    _render.apply(this, __a);
    if (!S || titleActive || !S.forage) return;
    const grid = $('act39');
    if (grid && !fighting()) {
      const talkB = grid.querySelector('button[aria-label="Rozmowa"]'),
        tg = !npcNear() && targetNear();
      if (talkB && tg) {
        const hunt = !!tg.g,
          n = tg.n,
          paid = n && n.owner;
        const lab = hunt ? 'Poluj' : paid ? 'Kup' : 'Zbierz';
        talkB.classList.add('act43');
        talkB.setAttribute('aria-label', lab);
        talkB.dataset.help = hunt
          ? 'Łowisko [F]\nŚwieże tropy. ' +
            (hs().learned ? 'Zapoluj łukiem.' : 'Najpierw odnajdź łowczego w lesie.')
          : paid
            ? 'Kup [F]\n' +
              KIND[n.k].name +
              ' — własność ' +
              (n.gen || n.owner) +
              '. Najpierw zapłać.'
            : 'Zbierz [F]\n' + KIND[n.k].name + '.';
        talkB.innerHTML =
          icon(hunt ? 'hunt' : 'gather') + '<small>' + lab.toLowerCase() + '</small>';
        talkB.onclick = () => act(tg);
      }
    }
    const st = $('survivalStatus');
    if (st && !asMaster() && !/Zbieractwo/.test(st.textContent)) {
      const f = fs();
      st.textContent +=
        ' · Zbieractwo P' +
        flvl() +
        ' · Polowanie ' +
        (hs().learned ? 'P' + hlvl() : '—') +
        (f.poison > S.minutes ? ' · ZATRUTY' : '');
    }
  });

  /* ── Mini-gra polowania ────────────────────────────────────────── */
  const Hunt = (() => {
    const W = 210,
      H = 250;
    // Zwierzęta z ludziki-v63.js (te same co na mapie). h i x0…x1: wymiary trafienia przy skali 1.
    const SPR = {
      zajac: { h: 14, x0: -8, x1: 8, name: 'Zając', real: 1, stay: 650, v: 78 },
      jelen: { h: 40, x0: -16, x1: 18, name: 'Jeleń', real: 1, stay: 1100, v: 62 },
      dzik: { h: 20, x0: -14, x1: 14, name: 'Dzik', real: 1, stay: 1000, v: 52 },
      lis: { h: 18, x0: -16, x1: 16, name: 'Lis', real: 1, stay: 750, v: 74 },
      wiewiorka: { h: 18, x0: -8, x1: 8, name: 'Wiewiórka', real: 0, stay: 900 },
      sojka: { h: 12, x0: -10, x1: 10, name: 'Sójka', real: 0, stay: 900 },
    };
    // Zasłony: h = wysokość, peek = ile zasłony zostaje przed zwierzęciem, które się wychyliło.
    const COV = { krzak: { h: 24, peek: 10 }, kamien: { h: 22, peek: 12 }, kloda: { h: 12, peek: 6 }, trawa: { h: 20, peek: 8 } };
    const COVERS = [
      { t: 'krzak', x: 42, y: 146, k: 1 },
      { t: 'kamien', x: 156, y: 140, k: 1 },
      { t: 'kloda', x: 104, y: 184, k: 1.5 },
      { t: 'krzak', x: 48, y: 234, k: 2 },
      { t: 'trawa', x: 164, y: 232, k: 2 },
    ];
    const COVNAME = { krzak: 'krzakiem', kamien: 'kamieniem', kloda: 'kłodą', trawa: 'trawą' };
    const sprite = (g, t, x, y, k, dir, f = null) => Ludziki.zwierz(g, Math.round(x), Math.round(y), t, f, dir < 0, k);
    // Zasłony i tło malowane tym samym pędzlem co krainy (kraina-v58.js), raz do płótna.
    function malujZaslone(g, o) {
      const { kepa, kamien, rr, C } = KR.kraina('forest').mal,
        { x, y, k } = o;
      if (o.t === 'krzak') {
        kepa(g, x - 11 * k, y - 8 * k, 11 * k, 9 * k, C.dab, 3);
        kepa(g, x + 11 * k, y - 8 * k, 11 * k, 9 * k, C.dab, 4);
        kepa(g, x, y - 13 * k, 15 * k, 12 * k, C.brzoza, 5);
        for (let i = 0; i < 9; i++) R(g, x - 16 * k + rr(i, 1, 7) * 32 * k, y - 4 * k - rr(i, 2, 7) * 14 * k, 2 * k, 2 * k, C.kwiat[3]);
      } else if (o.t === 'kamien') {
        kamien(g, x + 10 * k, y - 7 * k, 11 * k, 7 * k, 12);
        kamien(g, x - 3 * k, y - 11 * k, 16 * k, 11 * k, 11);
        R(g, x - 14 * k, y - 5 * k, 8 * k, 4 * k, C.mech1);
        R(g, x - 10 * k, y - 8 * k, 6 * k, 4 * k, C.mech2);
      } else if (o.t === 'kloda') {
        R(g, x - 26 * k, y - 1, 56 * k, 4, 'rgba(40,30,24,.28)');
        for (let i = 0; i < 14; i++) for (let j = 0; j < 3; j++) R(g, x - 28 * k + i * 4 * k, y - (12 - j * 4) * k, 4 * k, 4 * k, C.deska[Math.max(0, 3 - j + (rr(i, j, 21) < 0.3 ? 1 : 0))]);
        R(g, x + 22 * k, y - 12 * k, 7 * k, 12 * k, C.deska[1]);
        R(g, x + 23 * k, y - 11 * k, 5 * k, 10 * k, C['pien-sloj']);
        R(g, x + 25 * k, y - 8 * k, 2 * k, 4 * k, C.pien);
        for (let i = 0; i < 4; i++) R(g, x - 22 * k + i * 6 * k, y - 13 * k, 4 * k, 2 * k, C.mech1);
      } else
        for (let i = 0; i < 24; i++) {
          const h = (12 + Math.floor(rr(i, 1, 31) * 5) * 2) * k;
          R(g, x - 23 * k + i * 2 * k, y - h, 2 * k, h, C.trawa[Math.floor(rr(i, 2, 31) * 4)]);
          if (i % 4 === 1) R(g, x - 23 * k + i * 2 * k, y - h - 3 * k, 2 * k, 4 * k, C.snop[1]);
        }
    }
    const cover = (g, o) => {
      if (!o.cv) {
        o.cv = document.createElement('canvas');
        o.cv.width = W + 80;
        o.cv.height = H + 40;
        const q = o.cv.getContext('2d');
        q.translate(40, 20);
        malujZaslone(q, o);
      }
      g.drawImage(o.cv, -40, -20);
    };
    let bg = null;
    function background() {
      bg = document.createElement('canvas');
      bg.width = W;
      bg.height = H;
      const g = bg.getContext('2d'),
        { drzewo, sosna, szum, pick: zPalety, rr, C } = KR.kraina('forest').mal,
        pora = timePhase() === 'Noc' ? 'noc' : timePhase() === 'Wieczór' ? 'wieczor' : 'dzien';
      R(g, 0, 0, W, 90, Kolor('--low-niebo-' + pora));
      R(g, 0, 0, W, 24, Kolor('--low-niebo-gora-' + pora));
      R(g, 166, 12, 12, 12, Kolor('--low-slonce-' + pora));
      for (let x = 0; x < W; x += 6) {
        const h = 18 + Math.floor(rr(x, 1, 41) * 12);
        R(g, x, 80 - h, 6, h, Kolor('--low-dal'));
      }
      for (let y = 76; y < H; y += 4) for (let x = 0; x < W; x += 4) R(g, x, y, 4, 4, zPalety(C.trawa, szum(x / 4, y / 4, 1)));
      for (let x = -6; x < W + 10; x += 15) sosna(g, x, 84 + Math.floor(rr(x, 2, 42) * 6), 1 + rr(x, 3, 42) * 0.5);
      for (let x = 4; x < W + 10; x += 31) drzewo(g, x, 98 + Math.floor(rr(x, 4, 42) * 6), 1.1, rr(x, 5, 42) < 0.4);
      for (let i = 0; i < 90; i++) {
        const x = Math.floor(rr(i, 6, 43) * W),
          y = 108 + Math.floor(rr(i, 7, 43) * (H - 112));
        R(g, x, y, 1, 4, C['trawa-jasna']);
        R(g, x + 1, y + 1, 1, 3, C['trawa-ciemna']);
        if (i % 5 === 0) R(g, x + 4, y, 3, 3, C.kwiat[i % 6]);
      }
    }
    let st = null,
      phase = 'off',
      ground = null,
      el = null,
      c = null,
      last = 0,
      hover = null,
      raf = 0;
    const q = (s) => el.querySelector(s);
    function build() {
      const css = document.createElement('style');
      css.textContent = `#hunt43{position:fixed;inset:0;z-index:60;background:#050907e8;display:flex;justify-content:center;align-items:center;font-family:var(--body,'Alegreya Sans',sans-serif)}
#hunt43 .box{width:min(100vw,420px,calc(100dvh*9/16));max-height:100dvh;overflow:auto;padding:10px;display:grid;gap:8px}
#hunt43 .hud{display:grid;grid-template-columns:1fr auto;gap:6px 10px;align-items:center;background:var(--parch2,#f4ead2);color:var(--ink,#2b1d12);border:2px solid #4a3220;padding:8px 10px}
#hunt43 h2{margin:0;font:700 22px/1.1 var(--disp,'Cormorant Garamond',serif)}#hunt43 .hud small{font-size:13px;color:#6b4a2e}
#hunt43 .shots{display:flex;gap:4px}#hunt43 .shots i{width:6px;height:22px;background:#8a5f3a;position:relative}#hunt43 .shots i::before{content:"";position:absolute;left:-2px;top:-3px;width:10px;height:5px;background:#4a3322}#hunt43 .shots i.used{opacity:.25}
#hunt43 .time{grid-column:1/-1;height:6px;background:#d8c9a0}#hunt43 .time b{display:block;height:100%;background:#8e2b20}
#hunt43 .stage{position:relative;border:2px solid #4a3220;aspect-ratio:210/250;touch-action:manipulation;user-select:none}
#hunt43 canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;cursor:crosshair}
#hunt43 .ov{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:10px;padding:20px;background:#f4ead2f2;color:#2b1d12;text-align:center}
#hunt43 .ov[hidden],#hunt43 [hidden]{display:none}#hunt43 .ov h3{margin:0;font:700 28px/1.1 var(--disp,'Cormorant Garamond',serif)}#hunt43 .ov p{margin:0}
#hunt43 button{font:700 16px var(--body,'Alegreya Sans',sans-serif);min-height:44px;padding:0 18px;color:#fbf1dc;background:var(--wax,#8e2b20);border:2px solid #4a1810;border-radius:3px;cursor:pointer}
#hunt43 .dodge{position:absolute;bottom:14%;width:34%;min-height:64px;font-size:20px;animation:dodge43 .35s infinite alternate}#hunt43 .dodge.l{left:6%}#hunt43 .dodge.r{right:6%}
@keyframes dodge43{to{transform:scale(1.06)}}
#hunt43 .log{background:var(--parch2,#f4ead2);color:var(--ink,#2b1d12);border:2px solid #4a3220;padding:6px 10px;min-height:66px;font-size:14px}#hunt43 .log div:not(:last-child){opacity:.6}`;
      document.head.append(css);
      el = document.createElement('div');
      el.id = 'hunt43';
      el.hidden = true;
      el.innerHTML = `<div class="box"><div class="hud"><div><h2>Łowisko</h2><small class="sub"></small></div><div class="shots"></div><div class="time"><b></b></div></div>
<div class="stage"><canvas width="${W}" height="${H}"></canvas><button class="dodge" hidden>UNIK!</button>
<div class="ov intro"><h3>Polowanie</h3><p>Zwierzęta wychylają się zza krzaków, kamieni i kłody albo przebiegają przez polanę. Dotknij, żeby strzelić; w biegu celuj w tułów. Wiewiórki i sójki to fałszywe alarmy, a dzik po pudle szarżuje.</p><button class="go">Zaczynamy</button></div>
<div class="ov end" hidden><h3 class="endT"></h3><div class="endB"></div><button class="close">Wracam na szlak</button></div></div><div class="log"></div></div>`;
      document.body.append(el);
      c = q('canvas').getContext('2d');
      c.imageSmoothingEnabled = false;
      q('.go').onclick = play;
      q('.close').onclick = close;
      q('.dodge').onclick = () => {
        if (phase === 'charge') endCharge(true);
      };
      const pos = (e) => {
        const r = q('canvas').getBoundingClientRect();
        return [((e.clientX - r.left) / r.width) * W, ((e.clientY - r.top) / r.height) * H];
      };
      q('canvas').addEventListener('pointerdown', (e) => {
        const [x, y] = pos(e);
        shoot(x, y);
      });
      q('canvas').addEventListener('pointermove', (e) => {
        if (e.pointerType === 'mouse') hover = pos(e);
      });
      q('canvas').addEventListener('pointerleave', () => (hover = null));
    }
    const LOG = [];
    function hlog(s) {
      LOG.push(s);
      if (LOG.length > 3) LOG.shift();
      const L = q('.log');
      L.replaceChildren(
        ...LOG.map((t) => {
          const d = document.createElement('div');
          d.textContent = t;
          return d;
        }),
      );
    }
    function shotsRender() {
      q('.shots').innerHTML = Array.from(
        { length: st.max },
        (_, i) => `<i class="${i >= st.shots ? 'used' : ''}"></i>`,
      ).join('');
      q('.sub').textContent = 'Polowanie: poziom ' + hlvl() + ' · ' + hs().xp + ' XP';
    }
    function start(g) {
      if (!el) build();
      ground = g;
      LOG.length = 0;
      background();
      const lv = hlvl();
      st = {
        shots: lv >= 3 ? 4 : 3,
        max: lv >= 3 ? 4 : 3,
        time: 30,
        peeks: [],
        fx: [],
        next: 0.8,
        hits: 0,
        pity: 0,
        meat: 0,
        skin: 0,
        sta: 0,
        bag: [],
        charge: null,
      };
      phase = 'intro';
      busy = true;
      el.hidden = false;
      q('.intro').hidden = false;
      q('.end').hidden = true;
      q('.dodge').hidden = true;
      shotsRender();
      hlog(
        g.dzik72
          ? 'Trzciny się ruszają. To on.'
          : g.tut
          ? 'Bartosz szepcze zza pleców: „Cierpliwie. Patrz na krzaki.”'
          : 'Przyczaiłeś się przy tropach.',
      );
      last = performance.now();
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(loop);
    }
    function play() {
      phase = 'play';
      q('.intro').hidden = true;
      hlog('Łuk naciągnięty. Cisza w lesie…');
    }
    function spawn(force) {
      if (ground.dzik72 && st.peeks.some((p) => !p.dead)) return; // w legowisku jest jeden dzik
      const free = COVERS.filter((o) => !st.peeks.some((p) => p.o === o));
      if (!free.length) return;
      const o = pick(free),
        lv = hlvl(),
        bieg = !force && Math.random() < 0.35 && !st.peeks.some((p) => p.bieg);
      let t;
      if (ground.dzik72) t = 'dzik';
      else if (force) t = Math.random() < 0.5 ? 'zajac' : 'jelen';
      else {
        const w = [
          ['zajac', 35],
          ['jelen', 22],
          ['dzik', 15],
          ['wiewiorka', 14],
          ['sojka', 10],
        ];
        if (lv >= 4) w.push(['lis', 7]);
        let s = Math.random() * w.reduce((a, b) => a + b[1], 0);
        t = w.find(([, v]) => (s -= v) < 0)[0];
      }
      if (bieg && SPR[t].v) {
        const pas = pick(PASY),
          dir = Math.random() < 0.5 ? 1 : -1,
          v = SPR[t].v * pas.k,
          szer = 40 * pas.k;
        // o: punkt startu jak przy zasłonie, żeby szarża dzika działała tak samo
        st.peeks.push({ o: { x: W / 2, y: pas.y, k: pas.k }, bieg: { x: dir > 0 ? -szer : W + szer, v }, t, dir, age: 0, up: 0, stay: (W + 2 * szer) / v, down: 0, dead: 0, gone: 0 });
        return;
      }
      const stay = SPR[t].stay * (1 + 0.12 * (lv - 1)) * (force ? 1.9 : 1);
      st.peeks.push({
        o,
        t,
        dir: Math.random() < 0.5 ? 1 : -1,
        age: 0,
        up: 0.25,
        stay: stay / 1000,
        down: 0.25,
        dead: 0,
        gone: 0,
      });
      if (force) hlog(pick(['Ciii… coś się rusza za ' + COVNAME[o.t] + '.', 'Teraz. Spokojnie.']));
    }
    function vis(p) {
      if (p.dead) return Math.max(0, 1 - p.dead * 4);
      if (p.age < p.up) return p.age / p.up;
      if (p.age < p.up + p.stay) return 1;
      return Math.max(0, 1 - (p.age - p.up - p.stay) / p.down);
    }
    const PASY = [
      { y: 158, k: 1 },
      { y: 206, k: 1.5 },
    ];
    function geo(p) {
      if (p.bieg) {
        const k = p.o.k,
          Sp = SPR[p.t],
          x = p.bieg.x + p.dir * p.bieg.v * (p.dead ? p.age - p.dead : p.age);
        return { x, base: p.o.y, x0: x + (p.dir > 0 ? Sp.x0 : -Sp.x1) * k, x1: x + (p.dir > 0 ? Sp.x1 : -Sp.x0) * k, y0: p.o.y - Sp.h * k, yCut: H, v: p.dead ? 0 : 1 };
      }
      const o = p.o,
        C = COV[o.t],
        Sp = SPR[p.t],
        k = o.k,
        v = vis(p),
        e = v < 0.5 ? 2 * v * v : 1 - 2 * (1 - v) * (1 - v);
      const hid = o.y - C.h * k + Sp.h * k + 2,
        shown = o.y - C.peek * k,
        base = hid + (shown - hid) * e;
      return {
        base,
        x0: o.x + (p.dir > 0 ? Sp.x0 : -Sp.x1) * k,
        x1: o.x + (p.dir > 0 ? Sp.x1 : -Sp.x0) * k,
        y0: base - Sp.h * k,
        yCut: o.y - C.h * k + 2 * k,
        v,
      };
    }
    function reward(t) {
      if (ground.dzik72) return { m: 0, s: 0, xp: 25 }; // mięso i skóry dzieli Stach
      const lv = hlvl(),
        bonus = Math.random() < 0.25 * (lv - 1) ? 1 : 0;
      let m = 0,
        s = 0;
      if (t === 'zajac') m = 1 + bonus;
      if (t === 'jelen') {
        m = 3 + bonus;
        s = Math.random() < 0.6 + 0.08 * (lv - 1) ? 1 : 0;
      }
      if (t === 'dzik') {
        m = 3 + bonus;
        s = Math.random() < 0.4 + 0.08 * (lv - 1) ? 1 : 0;
      }
      if (t === 'lis') s = 1;
      return { m, s, xp: { zajac: 10, jelen: 15, dzik: 25, lis: 20 }[t] };
    }
    function shoot(x, y) {
      if (phase !== 'play' || st.shots <= 0) return;
      st.shots--;
      shotsRender();
      st.fx.push({ k: 'arrow', x, y, a: 0 });
      let hit = null;
      for (const p of st.peeks) {
        if (p.dead || p.gone) continue;
        const g = geo(p);
        if (g.v < 0.35) continue;
        if (x >= g.x0 - 2 && x <= g.x1 + 2 && y >= g.y0 - 2 && y <= Math.min(g.base, g.yCut) + 1)
          hit = p;
      }
      if (hit) {
        const Sp = SPR[hit.t],
          g = geo(hit);
        hit.dead = 0.001;
        if (Sp.real) {
          st.hits++;
          const r = reward(hit.t);
          st.meat += r.m;
          st.skin += r.s;
          st.bag.push(Sp.name);
          gainHunt(r.xp);
          const txt = (r.m ? '+' + r.m + ' mięsa' : '') + (r.s ? (r.m ? ', ' : '+') + 'skóra' : '');
          st.fx.push({ k: 'txt', x: (g.x0 + g.x1) / 2, y: g.y0, s: txt || 'TRAFIONY', col: '#fff0a9', a: 0 });
          hlog(Sp.name + ' trafiony!' + (txt ? ' ' + txt + '.' : ''));
          if (ground.dzik72) st.shots = 0;
          shotsRender();
        } else {
          st.fx.push({
            k: 'txt',
            x: (g.x0 + g.x1) / 2,
            y: g.y0,
            s: 'UCIEKŁA',
            col: '#a9daff',
            a: 0,
          });
          hlog(
            hit.t === 'sojka'
              ? 'Sójka zaskrzeczała z pogardą i odleciała. Strzała przepadła w krzakach.'
              : 'Wiewiórka uskoczyła i fuknęła na ciebie z obrażoną miną.',
          );
        }
      } else {
        st.fx.push({ k: 'txt', x, y, s: 'PUDŁO', col: '#a9daff', a: 0 });
        const boar = st.peeks.find((p) => p.t === 'dzik' && !p.dead && geo(p).v > 0.3);
        if (boar) {
          startCharge(boar);
          return;
        }
        hlog(
          pick([
            'Strzała świsnęła w krzaki.',
            'Pudło. Zając chyba się zaśmiał.',
            'Za wysoko. Wiatr? Na pewno wiatr.',
            'Strzała utkwiła w pniu. Pień przeżyje.',
          ]),
        );
      }
      if (st.shots === 1 && st.hits === 0 && !st.pity) {
        st.pity = 1;
        st.next = 0.5;
        st.force = 1;
      }
    }
    function startCharge(p) {
      phase = 'charge';
      p.gone = 1;
      hlog('Pudło! Dzik ryknął i szarżuje prosto na ciebie!');
      st.charge = { o: p.bieg ? { ...p.o, x: Math.max(20, Math.min(W - 20, geo(p).x)) } : p.o, dir: p.dir, a: 0 };
      const b = q('.dodge');
      b.className = 'dodge ' + (Math.random() < 0.5 ? 'l' : 'r');
      b.hidden = false;
    }
    function endCharge(ok) {
      q('.dodge').hidden = true;
      if (ok) hlog('Uskoczyłeś w ostatniej chwili. Dzik zniknął w zaroślach.');
      else {
        st.sta += 15;
        hlog('Dzik cię staranował i zniknął w lesie. −15 STA.');
      }
      st.charge = null;
      phase = 'play';
      if (st.shots === 1 && st.hits === 0 && !st.pity) {
        st.pity = 1;
        st.next = 0.6;
        st.force = 1;
      }
    }
    function finish() {
      phase = 'end';
      const rows = [],
        dzik = ground.dzik72;
      let fruit = 0;
      if (dzik) rows.push(st.hits ? 'Dzik leży przy rzece. Wróć do Stacha.' : 'Dzik zaszył się w trzcinach. Wróci w to samo miejsce, możesz spróbować jeszcze raz.');
      else if (!st.hits) {
        fruit = addFoodN('fruit', 2);
        hlog('Pusto. Ale w drodze powrotnej znalazłeś garść jagód.');
      }
      const meat = st.meat ? addFoodN('meat', st.meat) : 0;
      if (st.skin) Items40.addMat('skora', st.skin);
      if (st.hits) Exp67.raz('polowanie');
      if (st.bag.length && !dzik) rows.push('Upolowane: ' + st.bag.join(', '));
      if (st.meat)
        rows.push(
          'Mięso: ' +
            meat +
            (meat < st.meat
              ? ' (reszta się nie zmieściła — ' +
                (Items40.horseNear() ? 'juki i sakwa pełne' : 'Chaber daleko, sakwa pełna') +
                ')'
              : ''),
        );
      if (st.skin) rows.push('Skóry: ' + st.skin + ' (materiał, Bartosz też je skupuje)');
      if (!st.hits && !dzik)
        rows.push(
          fruit
            ? 'Jagody: ' + fruit + ' (nagroda pocieszenia)'
            : 'Jagody nie zmieściły się w sakwie.',
        );
      if (st.sta) rows.push('Stracona stamina: ' + st.sta);
      q('.endT').textContent = dzik ? (st.hits ? 'Dzik ubity' : 'Dzik uciekł') : st.hits ? 'Udane polowanie' : 'Las dziś skąpy';
      q('.endB').replaceChildren(
        ...rows.map((t) => {
          const p = document.createElement('p');
          p.textContent = t;
          return p;
        }),
      );
      q('.end').hidden = false;
      // skutki w świecie
      S.p.sta = Math.max(0, S.p.sta - st.sta);
      const m = map();
      if (st.hits || !dzik) m.hunt43 = (m.hunt43 || []).filter((x) => x !== ground);
      busy = false;
      addTime(60);
      busy = true;
      if (dzik) {
        if (st.hits) Stach72.ubity();
        else log('Dzik uciekł w trzciny. Legowisko zostaje.', 'miss');
      } else log(
        st.hits
          ? 'Polowanie: ' +
              st.bag.join(', ') +
              '. Mięso: ' +
              meat +
              (st.skin ? ', skóry: ' + st.skin : '') +
              '.'
          : 'Polowanie bez zdobyczy. Łowisko spłoszone, ale znalazłeś jagody.',
        st.hits ? 'heal' : 'miss',
      );
      save();
    }
    function close() {
      el.hidden = true;
      phase = 'off';
      cancelAnimationFrame(raf);
      busy = false;
      render();
    }
    function step(dt) {
      if (phase === 'play') {
        st.time -= dt;
        st.next -= dt;
        if (st.next <= 0) {
          spawn(st.force);
          st.force = 0;
          st.next = rnd(0.7, 1.6);
        }
        if (st.time < 6 && !st.hits && !st.pity && st.shots > 0) {
          st.pity = 1;
          spawn(true);
        }
        if ((st.shots <= 0 && !st.peeks.some((p) => p.dead && p.dead < 0.3)) || st.time <= 0) {
          st.time = Math.max(0, st.time);
          finish();
        }
      }
      if (phase === 'charge') {
        st.charge.a += dt;
        if (st.charge.a > 1.3) endCharge(false);
      }
      if (phase !== 'charge') {
        for (const p of st.peeks) {
          p.age += dt;
          if (p.dead) p.dead += dt;
        }
        st.peeks = st.peeks.filter(
          (p) => !p.gone && !(p.dead > 0.3) && p.age < p.up + p.stay + p.down,
        );
      }
      for (const f of st.fx) f.a += dt;
      st.fx = st.fx.filter((f) => f.a < (f.k === 'arrow' ? 0.15 : 0.9));
    }
    function paint() {
      c.drawImage(bg, 0, 0);
      const biegna = st.peeks.filter((p) => p.bieg);
      const rysujBieg = (p) => {
        const g = geo(p);
        c.globalAlpha = p.dead ? Math.max(0, 1 - p.dead * 3) : 1;
        Ludziki.cien(c, Math.round(g.x), p.o.y, 11 * p.o.k);
        sprite(c, p.t, g.x, g.base, p.o.k, p.dir, Math.floor(p.age * 9) % 4);
        c.globalAlpha = 1;
      };
      let nr = -1e9;
      for (const o of [...COVERS].sort((a, b) => a.y - b.y)) {
        for (const p of biegna) if (p.o.y > nr && p.o.y <= o.y) rysujBieg(p);
        nr = o.y;
        const p = st.peeks.find((qq) => qq.o === o);
        if (p) {
          const g = geo(p);
          c.save();
          c.beginPath();
          c.rect(0, 0, W, o.y);
          c.clip();
          sprite(c, p.t, o.x, g.base + (p.dead ? p.dead * 30 : 0), o.k, p.dir);
          c.restore();
        }
        cover(c, o);
      }
      if (st.charge) {
        const ch = st.charge,
          qq = Math.min(1, ch.a / 1.3),
          k = ch.o.k + qq * qq * 5;
        sprite(c, 'dzik', ch.o.x + (105 - ch.o.x) * qq, ch.o.y + (262 - ch.o.y) * qq, k, ch.dir, Math.floor(ch.a * 12) % 4);
        c.fillStyle = '#ff968722';
        c.fillRect(0, 0, W, H);
      }
      for (const f of st.fx) {
        if (f.k === 'arrow') {
          c.strokeStyle = '#e8c87c';
          c.globalAlpha = 1 - f.a / 0.15;
          c.lineWidth = 1;
          c.beginPath();
          c.moveTo(105, H);
          c.lineTo(f.x, f.y);
          c.stroke();
          c.globalAlpha = 1;
        } else {
          c.font = "800 8px 'Alegreya Sans',system-ui";
          c.textAlign = 'center';
          c.lineWidth = 3;
          c.strokeStyle = '#152316';
          const yy = f.y - 4 - f.a * 14;
          c.globalAlpha = Math.min(1, (0.9 - f.a) * 3);
          c.strokeText(f.s, f.x, yy);
          c.fillStyle = f.col;
          c.fillText(f.s, f.x, yy);
          c.globalAlpha = 1;
        }
      }
      if (hover && phase === 'play') {
        const [x, y] = hover.map(Math.round);
        R(c, x - 5, y, 3, 1, '#f6edc8');
        R(c, x + 3, y, 3, 1, '#f6edc8');
        R(c, x, y - 5, 1, 3, '#f6edc8');
        R(c, x, y + 3, 1, 3, '#f6edc8');
      }
      if (timePhase() === 'Noc') {
        c.fillStyle = '#10203f55';
        c.fillRect(0, 0, W, H);
      }
      q('.time b').style.width = Math.max(0, (st.time / 30) * 100) + '%';
    }
    function loop(t) {
      const dt = Math.min(0.05, (t - last) / 1000 || 0);
      last = t;
      step(dt);
      paint();
      if (phase !== 'off') raf = requestAnimationFrame(loop);
    }
    return {
      start,
      get phase() {
        return phase;
      },
    };
  })();

  window.Forage43 = {
    fs,
    hs,
    flvl,
    hlvl,
    targetNear,
    act,
    Hunt,
    upgrade,
    nodesOf,
    groundsOf,
    HUT,
    HUNTER,
    randomTile,
    near,
    KIND,
  };
  console.log('[forage-v43] załadowany — zbieractwo, trujaki, łowczy i polowanie.');
})();
