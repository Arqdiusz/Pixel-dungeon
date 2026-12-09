// Test układu automatycznego (v46.4). Serwer: python3 -m http.server 8765 w katalogu gry; uruchom z katalogu gry: node tools/test-uklad.js (zrzuty do .scratch/uklad/).
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK   ' : 'BŁĄD ') + m); if (!c) process.exitCode = 1; };
const U = 'http://127.0.0.1:8765/index.html';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(U); await p.waitForTimeout(1200);
  const F = () => p.frames().find(f => f.url().includes('game.html'));
  const info = () => p.evaluate(() => { const f = document.getElementById('game'); return { w: f.style.width, h: f.style.height, land: f.contentDocument.documentElement.classList.contains('poziom') }; });
  let i = await info(); ok(i.w === '420px' && !i.land, 'pion: 420×840, bez klasy poziom ' + JSON.stringify(i));
  await F().evaluate(() => { start(true); }); await p.waitForTimeout(400);
  for (let k = 0; k < 8; k++) { const bt = await F().$('dialog[open] .choices button') || await F().$('dialog[open] button.cv45next:not([disabled])'); if (!bt) break; await bt.click(); await p.waitForTimeout(250); }
  await F().evaluate(() => { try { closeDialog(); } catch (e) {} }); await p.waitForTimeout(300);
  const hero = () => F().evaluate(() => JSON.stringify([S.p.map, hero().x, hero().y]));
  const h0 = await hero();
  await p.screenshot({ path: '.scratch/uklad/pion.png' });
  await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(600);
  i = await info(); ok(i.w === '909px' && i.h === '420px' && i.land, 'obrót → 909×420 (z proporcji 844×390) + klasa poziom ' + JSON.stringify(i));
  ok(await hero() === h0, 'stan gry zostaje po obrocie ' + h0);
  await p.screenshot({ path: '.scratch/uklad/poziom.png' });
  await F().evaluate(() => panel('gear')); await p.waitForTimeout(500);
  const cols = () => F().evaluate(() => ({ cols: !!document.querySelector('.pzCols'), wide: document.getElementById('dialog').classList.contains('pz-wide') }));
  let c = await cols(); ok(c.cols && c.wide, 'poziom: Ekwipunek w dwóch kolumnach');
  const order0 = await F().evaluate(() => [...document.querySelectorAll('#dialogBody .pzCol > *')].length);
  await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(600);
  c = await cols(); ok(!c.cols && !c.wide, 'obrót w pion przy otwartym panelu: kolumny zdjęte');
  const n1 = await F().evaluate(() => document.getElementById('dialogBody').children.length);
  ok(n1 > 0, 'panel nadal ma treść (' + n1 + ' elementów, było w kolumnach ' + order0 + ')');
  await p.screenshot({ path: '.scratch/uklad/pion-panel.png' });
  await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(600);
  c = await cols(); ok(c.cols && c.wide, 'powrót w poziom: kolumny znów są');
  await p.screenshot({ path: '.scratch/uklad/poziom-panel.png' });
  await F().evaluate(() => { closeDialog(); panel('menu'); }); await p.waitForTimeout(500);
  const btns = await F().$$('.uklad46 button'); ok(btns.length === 3, 'Opcje: 3 przyciski układu');
  await btns[1].click(); await p.waitForTimeout(500);
  i = await info(); ok(i.w === '420px' && !i.land, 'Pion wymuszony na ekranie poziomym ' + JSON.stringify(i));
  ok(await p.evaluate(() => localStorage.getItem('giermekUklad')) === 'pion', 'zapis giermekUklad=pion');
  await p.screenshot({ path: '.scratch/uklad/wymuszony-pion.png' });
  await p.reload(); await p.waitForTimeout(1200);
  i = await info(); ok(i.w === '420px' && !i.land, 'po przeładowaniu wybór zostaje');
  await p.evaluate(() => localStorage.setItem('giermekUklad', 'poziom')); await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(600);
  i = await info(); ok(i.land && i.w === '840px', 'Poziom wymuszony na ekranie pionowym (najwęższa ramka 840)');
  await p.screenshot({ path: '.scratch/uklad/wymuszony-poziom.png' });
  await p.evaluate(() => localStorage.setItem('giermekUklad', 'auto')); await p.reload(); await p.waitForTimeout(1200);
  i = await info(); ok(!i.land, 'Auto na ekranie pionowym → pion');
  for (const [w, h, want] of [[915, 412, '933px'], [960, 412, '960px'], [1024, 600, '840px']]) {
    await p.evaluate(() => localStorage.setItem('giermekUklad', 'auto')); await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(400);
    i = await info(); ok(i.land && i.w === want, 'poziom ' + w + '×' + h + ' → szerokość ramki ' + want + ' ' + JSON.stringify(i));
  }
  await p.goto('http://127.0.0.1:8765/poziom.html'); await p.waitForTimeout(1500);
  ok(/uklad=poziom/.test(p.url()), 'poziom.html przekierowuje: ' + p.url());
  ok(errs.length === 0, 'brak błędów w konsoli ' + JSON.stringify(errs.slice(0, 3)));
  await b.close();
})();
