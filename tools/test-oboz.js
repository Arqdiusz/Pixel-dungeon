// Test obozu (model v2): E1 godzinowe ryzyko napadu (campRisk), E2 cztery tryby odpoczynku (restAtCamp) i łyki we flaszkach.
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

  // E2: cztery tryby odpoczynku. Wieś (ryzyko 0%), żeby nie było napadu.
  const tryb = (mode, opt = {}) => F.evaluate(([mode, opt]) => {
    closeDialog(); if ($('dialog').open) $('dialog').close(); S.prologue.done = true; S.campSession = null; S.map = 'village'; S.scene = null;
    S.survival.hunger = 'fed'; S.p.camp.level = 1; S.minutes = 12 * 60;
    for (const k of ['hp', 'sta', 'power']) S.p[k] = Math.max(1, Math.floor(total(k, S.p) * (opt.zasoby ?? 0.5)));
    S.p.horse.power = Math.floor(S.p.horse.maxPower * (opt.zasoby ?? 0.5));
    const z = Mikstury53.P(); z.hp.l = 0; z.sta.l = 0;
    const t0 = S.minutes; restAtCamp(mode);
    const pelne = k => z[k].l === Mikstury53.maxL(k, z[k].q);
    return { godz: (S.minutes - t0) / 60, hp: z.hp.l, sta: z.sta.l, pelne: pelne('hp') && pelne('sta'),
      zasobyPelne: ['hp', 'sta', 'power'].every(k => S.p[k] === total(k, S.p)) && S.p.horse.power === S.p.horse.maxPower,
      zycie: S.p.hp / total('hp', S.p) };
  }, [mode, opt]);
  let r = await tryb('drzemka');
  ok(r.godz === 1 && r.hp === 0 && r.sta === 0 && r.zycie > 0.5, 'drzemka: 1 h, bez łyku, życie rośnie');
  r = await tryb('postoj');
  ok(r.godz === 2 && r.hp === 1 && r.sta === 1, 'postój: 2 h, +1 łyk');
  r = await tryb('short');
  ok(r.godz === 2 && r.hp === 1, "stare 'short' = postój");
  r = await tryb('nocleg', { zasoby: 1 });
  ok(r.godz === 8 && r.pelne, 'nocleg: stałe 8 h także przy pełnych zasobach, flaszki pełne');
  r = await tryb('pelna', { zasoby: 0.05 });
  ok(r.godz >= 6 && r.pelne && r.zasobyPelne, 'do pełna od 6 h: zasoby i flaszki pełne (' + r.godz + ' h)');
  r = await tryb('pelna', { zasoby: 0.8 });
  ok(r.godz > 0 && r.godz < 6 && r.hp === 1 && r.sta === 1 && r.zasobyPelne, 'do pełna krócej niż 6 h: zasoby pełne, flaszki +1 (' + r.godz + ' h)');
  r = await tryb('full', { zasoby: 0.05 });
  ok(r.zasobyPelne, "stare 'full' = do pełna");
  ok(await F.evaluate(() => { const z = Mikstury53.P(); z.hp.l = 0; forceFullRecovery(); return z.hp.l === Mikstury53.maxL('hp', z.hp.q); }),
    'forceFullRecovery() bez godzin (noc u Jagny, po obronie): flaszki pełne');
  r = await tryb('drzemka', { zasoby: 0.5 });
  const glod = await F.evaluate(() => { S.survival.hunger = 'hungry'; S.minutes = 12 * 60; if ($('dialog').open) $('dialog').close(); const hp = S.p.hp = 5; restAtCamp('drzemka'); return { hp: S.p.hp === hp, sta: S.p.sta === total('sta', S.p) }; });
  ok(glod.hp && glod.sta, 'głodny, drzemka: życie bez zmian, STA pełna');

  ok(errs.length === 0, 'konsola bez błędów' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close();
})();
