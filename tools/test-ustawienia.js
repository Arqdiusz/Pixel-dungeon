// Test modułu ustawień (core/ustawienia.js): migracja dawnych kluczy localStorage i zapis w 'giermekUstawienia'.
// Serwer: python3 -m http.server 8765 w katalogu gry; uruchom: node tools/test-ustawienia.js
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK   ' : 'BŁĄD ') + m); if (!c) process.exitCode = 1; };
const U = 'http://127.0.0.1:8765/index.html';
(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 });
  const p = await ctx.newPage(); const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  // Gracz z zapisem sprzed zmiany: wszystkie cztery dawne klucze.
  await p.addInitScript(() => { if (!sessionStorage.getItem('init')) { sessionStorage.setItem('init', '1'); localStorage.clear();
    localStorage.setItem('giermekMotyw', 'ciemny'); localStorage.setItem('giermekUklad', 'poziom');
    localStorage.setItem('giermek-zoom', '2'); localStorage.setItem('giermek-windowed', '1'); } });
  await p.goto(U); await p.waitForTimeout(1500);
  const F = () => p.frames().find(f => f.url().includes('game.html'));
  const s = await p.evaluate(() => ({ all: Ustawienia.wszystkie(), raw: localStorage.getItem('giermekUstawienia'),
    stare: ['giermekMotyw', 'giermekUklad', 'giermek-zoom', 'giermek-windowed'].map(k => localStorage.getItem(k)) }));
  ok(JSON.stringify(s.all) === JSON.stringify({ motyw: 'ciemny', uklad: 'poziom', zoom: 2, wOknie: true }), 'migracja: ' + JSON.stringify(s.all));
  ok(s.stare.every(v => v === null), 'dawne klucze usunięte po przeniesieniu');
  ok(JSON.parse(s.raw).v === 1, 'wspólny zapis ma wersję 1: ' + s.raw);
  const g = await F().evaluate(() => ({ ciemny: document.documentElement.classList.contains('ciemny'), poziom: document.documentElement.classList.contains('poziom'),
    fs: document.getElementById('fsNote')?.textContent || '' }));
  ok(g.ciemny, 'gra: motyw ciemny z dawnego klucza'); ok(g.poziom, 'gra: układ poziomy z dawnego klucza na pionowym ekranie');
  ok(g.fs.includes('w oknie') || g.fs === '', 'ekran startowy: „w oknie” (' + g.fs + ')');
  await F().evaluate(() => start(true)); await p.waitForTimeout(800);
  ok(await F().evaluate(() => document.querySelector('#zoom38 .badge39')?.textContent) === '×1', 'zoom: Daleki (×1) z dawnego klucza');
  // Zmiana w grze zapisuje się do wspólnego klucza i przetrwa przeładowanie.
  await F().evaluate(() => { $('zoom38').click(); Motyw.set('jasny'); }); await p.waitForTimeout(300);
  await p.reload(); await p.waitForTimeout(1500);
  const s2 = await p.evaluate(() => Ustawienia.wszystkie());
  ok(s2.zoom === 0 && s2.motyw === 'jasny', 'po przeładowaniu: ' + JSON.stringify(s2));
  ok(!(await F().evaluate(() => document.documentElement.classList.contains('ciemny'))), 'gra: jasny po przeładowaniu');
  // Dawny klucz ustawiony później (stare narzędzia) nadal działa.
  await p.evaluate(() => localStorage.setItem('giermekMotyw', 'ciemny'));
  ok(await F().evaluate(() => Motyw.get()) === 'ciemny', 'dawny klucz ustawiony po migracji jest przejmowany');
  // Złe wartości = domyślne; brak localStorage nie wywraca gry.
  await p.evaluate(() => localStorage.setItem('giermekUstawienia', '{"motyw":"fiolet","zoom":7,"uklad":5}'));
  ok(JSON.stringify(await p.evaluate(() => Ustawienia.wszystkie())) === JSON.stringify({ motyw: 'auto', uklad: 'auto', zoom: 1, wOknie: false }), 'złe wartości → domyślne');
  await p.evaluate(() => localStorage.setItem('giermekUstawienia', 'nie-json'));
  ok(await p.evaluate(() => Ustawienia.get('zoom')) === 1, 'zepsuty JSON → domyślne');
  ok(errs.length === 0, 'zero błędów w konsoli ' + JSON.stringify(errs));
  await b.close();
})();
