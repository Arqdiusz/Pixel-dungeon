// tools/test-motyw.js — test przełącznika motywu (Auto/Jasny/Ciemny): klasa z <head>, zapis, przeładowanie, zmiana systemu na żywo.
// Użycie (serwer na porcie 8765 w katalogu gry): node tools/test-motyw.js
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK   ' : 'BŁĄD ') + m); if (!c) process.exitCode = 1; };
(async () => {
  const b = await chromium.launch();
  const mk = async (scheme, store, blockJs) => {
    const ctx = await b.newContext({ viewport: { width: 420, height: 840 }, colorScheme: scheme });
    const p = await ctx.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    if (blockJs) await p.route('**/motyw-v46.js*', r => r.abort());
    if (store !== undefined) await p.addInitScript(s => { try { if (!sessionStorage.getItem('init')) { localStorage.setItem('giermekMotyw', s); sessionStorage.setItem('init', '1'); } } catch (e) {} }, store);
    await p.goto('http://127.0.0.1:8765/game.html'); await p.waitForTimeout(600);
    return { ctx, p, errs, dark: () => p.evaluate(() => document.documentElement.classList.contains('ciemny')) };
  };
  // skrypt w <head> (moduł zablokowany): klasa jest od początku
  let t = await mk('light', 'ciemny', true); ok(await t.dark(), 'zapis „ciemny” → klasa z samego <head> (bez motyw-v46.js)'); await t.ctx.close();
  t = await mk('dark', 'jasny', true); ok(!(await t.dark()), 'zapis „jasny” + system ciemny → jasny'); await t.ctx.close();
  t = await mk('dark', undefined, true); ok(await t.dark(), 'brak zapisu + system ciemny → ciemny (Auto)'); await t.ctx.close();
  t = await mk('light', undefined, true); ok(!(await t.dark()), 'brak zapisu + system jasny → jasny (Auto)'); await t.ctx.close();
  t = await mk('dark', 'cokolwiek', true); ok(await t.dark(), 'zapis uszkodzony → traktowany jak Auto'); await t.ctx.close();
  // pełny przepływ w grze
  t = await mk('light', undefined, false); const p = t.p;
  await p.evaluate(() => { start(true); }); await p.waitForTimeout(300);
  for (let i = 0; i < 6; i++) { const bt = await p.$('dialog[open] .choices button') || await p.$('dialog[open] button.cv45next:not([disabled])'); if (!bt) break; await bt.click(); await p.waitForTimeout(250); }
  await p.evaluate(() => { closeDialog(); panel('menu'); }); await p.waitForTimeout(400);
  const btns = await p.$$('.motyw46:not(.uklad46):not(.full47) button'); ok(btns.length === 3, 'w Opcjach są 3 przyciski motywu');
  const pressed = () => p.evaluate(() => [...document.querySelectorAll('.motyw46 button')].filter(b => b.getAttribute('aria-pressed') === 'true').map(b => b.textContent).join());
  ok(await pressed() === 'Auto', 'domyślnie wybrane: Auto');
  const rar = () => p.evaluate(() => Kolor('--rar1'));
  const r0 = await rar();
  await btns[2].click(); await p.waitForTimeout(150);
  ok(await t.dark(), 'klik „Ciemny” → klasa na żywo'); ok(await pressed() === 'Ciemny', 'przycisk Ciemny zaznaczony');
  ok(await p.evaluate(() => localStorage.getItem('giermekMotyw')) === 'ciemny', 'zapis w localStorage = ciemny');
  const r1 = await rar(); ok(r0 !== r1, `Kolor() po zmianie motywu żywo (${r0} → ${r1})`);
  await p.evaluate(() => { closeDialog(); panel('gear'); }); await p.waitForTimeout(300);
  const stripe = await p.evaluate(() => getComputedStyle(document.querySelector('.fr40:not(.empty)')).getPropertyValue('--r').trim());
  ok(/^#?[0-9a-f]{3,8}$|^rgb/i.test(stripe), 'kolor rzadkości przedmiotu ze zmiennej: ' + stripe);
  await p.reload(); await p.waitForTimeout(800); ok(await t.dark(), 'po przeładowaniu motyw ciemny zostaje');
  await p.evaluate(() => { try { continueGame(); } catch (e) {} }); await p.waitForTimeout(300);
  await p.evaluate(() => { try { closeDialog(); } catch (e) {} });
  await p.evaluate(() => { start(true); }); await p.waitForTimeout(300);
  for (let i = 0; i < 6; i++) { const bt = await p.$('dialog[open] .choices button') || await p.$('dialog[open] button.cv45next:not([disabled])'); if (!bt) break; await bt.click(); await p.waitForTimeout(250); }
  await p.evaluate(() => { closeDialog(); panel('menu'); }); await p.waitForTimeout(300);
  const bb = await p.$$('.motyw46 button'); await bb[1].click(); await p.waitForTimeout(150);
  ok(!(await t.dark()), 'klik „Jasny” → jasny'); await bb[0].click(); await p.waitForTimeout(150);
  ok(!(await t.dark()), 'Auto + system jasny → jasny');
  await p.emulateMedia({ colorScheme: 'dark' }); await p.waitForTimeout(200);
  ok(await t.dark(), 'Auto: zmiana ustawienia systemu na ciemne działa na żywo');
  ok(t.errs.length === 0, 'brak błędów JS' + (t.errs.length ? ': ' + t.errs[0] : ''));
  await b.close();
})();
