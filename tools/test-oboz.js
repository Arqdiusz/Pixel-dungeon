// Test obozu, etap E1 (model v2): godzinowe ryzyko napadu z limitem 10% (campRisk w world-1.js).
// Serwer: python3 -m http.server 8765 w katalogu gry; uruchom: node tools/test-oboz.js
// Wypisuje też tabelę ryzyka dla typowych przypadków (do opisu PR).
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK   ' : 'BŁĄD ') + m); if (!c) process.exitCode = 1; };
const U = 'http://127.0.0.1:8765/index.html';
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 })).newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.addInitScript(() => { if (!sessionStorage.getItem('init')) { sessionStorage.setItem('init', '1'); localStorage.clear(); } });
  await p.goto(U); await p.waitForTimeout(1500);
  const F = p.frames().find(f => f.url().includes('game.html'));
  await F.evaluate(() => start(true)); await p.waitForTimeout(500);
  await F.evaluate(() => { try { closeDialog(); } catch (e) {} });

  // Ryzyko: miejsce, liczba godzin, godzina startu (0–23), poziom zestawu.
  const risk = (map, hours, startHour, level = 1) => F.evaluate(([m, h, s, l]) => campRisk(m, s * 60, h, l), [map, hours, startHour, level]);

  ok(await risk('village', 8, 22) === 0, 'wieś: 0% także nocą');
  ok(await risk('tower', 12, 0) === 0 && await risk('mill', 12, 0) === 0, 'strażnica i młyn: 0%');
  ok(await risk('forest', 1, 12) === 0.8, 'las, dzień, 1 h: 0,8%');
  ok(await risk('road1', 1, 12) === 0.5, 'pole, dzień, 1 h: 0,5%');
  ok(await risk('forest', 1, 19) === 1.2, 'las, wieczór, 1 h: 1,2% (×1,5)');
  ok(await risk('forest', 1, 23) === 1.6, 'las, noc, 1 h: 1,6% (×2)');
  ok(await risk('forest', 1, 23, 3) === 0.8, 'las, noc, P3: 0,8% (×0,5)');
  ok(await risk('forest', 8, 22) === 10, 'las, noc 8 h: limit 10%');
  ok(await risk('forest', 2, 23) === 3.2, 'las, noc, P1, 2 h: 3,2% (tabela v2)');
  ok(await risk('road1', 10, 12) === 5.8, 'pole, 12:00, P1, 10 h: 5,8% (tabela v2)');
  ok(await F.evaluate(() => { S.map = 'forest'; S.p.camp.level = 1; S.minutes = 23 * 60; return campRiskAt(); }) === 1.6,
    'campRiskAt (zgodność): ryzyko 1 godziny');
  const dwa = await risk('forest', 2, 21);
  ok(dwa === 2.8, 'las, 21:00 + 2 h: godzina wieczorna i nocna (' + dwa + '%)');
  ok(await risk('forest', 8, 22) <= 10 && await risk('road1', 24, 0) <= 10, 'nigdy ponad 10%');

  // Tabela do PR: dawne ryzyko (stałe) i nowe.
  const old = (map, startHour, level) => (['village', 'tower', 'mill'].includes(map) ? 0
    : Math.max(0, (map === 'forest' ? 3 : 2) + (startHour >= 18 || startHour < 6 ? 2 : 0) - (level - 1) * 0.5));
  const cases = [
    ['Las, noc (22:00), 8 h, P1', 'forest', 8, 22, 1],
    ['Las, wieczór (18:00), 2 h, P1', 'forest', 2, 18, 1],
    ['Las, wieczór (18:00), 2 h, P2', 'forest', 2, 18, 2],
    ['Las, dzień (12:00), 1 h, P1', 'forest', 1, 12, 1],
    ['Pole, dzień (12:00), 2 h, P1', 'road1', 2, 12, 1],
    ['Pole, noc (22:00), 8 h, P1', 'road1', 8, 22, 1],
    ['Pole, noc (22:00), 8 h, P3', 'road1', 8, 22, 3],
    ['Las, wieczór (20:00), 8 h, P3', 'forest', 8, 20, 3],
  ];
  console.log('\n| Przypadek | Dawniej | Teraz |\n|---|---|---|');
  for (const [n, m, h, s, l] of cases)
    console.log('| ' + n + ' | ' + String(old(m, s, l)).replace('.', ',') + '% | ' + String(await risk(m, h, s, l)).replace('.', ',') + '% |');
  console.log('');

  ok(errs.length === 0, 'konsola bez błędów' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close();
})();
