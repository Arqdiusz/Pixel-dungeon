// node shots.js [paleta...] — zrzuty 6 ekranów w pionie i poziomie dla motywu jasnego i 3 palet ciemnych
const { chromium } = require('playwright');
const fs = require('fs');
const PAL = require('./palettes.js');
const OUT = process.env.OUT || __dirname + '/out'; // zrzuty poza repo: OUT=.scratch/ciemny/out
fs.mkdirSync(OUT, { recursive: true });
const only = process.argv.slice(2);
const SCREENS = {
  gra: async p => { await p.evaluate(() => { closeDialog(); render(); }); },
  ekwipunek: async p => { await p.evaluate(() => { closeDialog(); panel('gear'); }); },
  postac: async p => { await p.evaluate(() => { closeDialog(); panel('character'); }); },
  oboz: async p => { await p.evaluate(() => { closeDialog(); panel('camp'); }); },
  rozmowa: async p => { await p.evaluate(() => { closeDialog(); const n = map().npcs.find(n => /Marta/.test(n.name)); const a = hero(); a.x = n.x + 1; a.y = n.y; if (!blocked(a.x, a.y)) {} talk(n); }); },
  walka: async p => {
    await p.evaluate(() => {
      closeDialog();
      const a = hero(); const made = [];
      for (const [dx, dy, t] of [[1, 0, 0], [0, 1, 3]]) { let x = a.x + dx, y = a.y + dy; const e = enemy('dk' + dx + dy, t, x, y, true); map().enemies.push(e); made.push(e); }
      startCombat(made.map(e => e.id), 'Zasadzka.');
    });
    await p.waitForTimeout(900);
    await p.evaluate(() => { const e = map().enemies[0]; if (typeof selectTarget === 'function') selectTarget(e); else { target = e; render(); } });
  },
};
(async () => {
  const b = await chromium.launch();
  const themes = ['jasny', ...Object.keys(PAL)].filter(t => !only.length || only.includes(t));
  const errs = [];
  for (const th of themes) for (const [ori, vw, vh, q] of [['pion', 420, 840, ''], ['poziom', 840, 420, '?poziom=1']]) {
    for (const [name, fn] of Object.entries(SCREENS)) {
      const ctx = await b.newContext({ viewport: { width: vw, height: vh }, deviceScaleFactor: 2 });
      const p = await ctx.newPage();
      p.on('pageerror', e => errs.push(`${th}/${ori}/${name}: ${e.message}`));
      await p.goto('http://localhost:8765/game.html' + q); await p.waitForTimeout(1200);
      await p.evaluate(() => { localStorage.clear(); start(true); closeDialog(); render(); });
      await p.waitForTimeout(400);
      for (let i = 0; i < 6; i++) { const btn = await p.$('dialog[open] .choices button') || await p.$('dialog[open] button.cv45next:not([disabled])'); if (!btn) break; await btn.click(); await p.waitForTimeout(350); }
      await p.evaluate(() => { if (document.querySelector('dialog[open]')) closeDialog(); });
      // przenieś bohatera obok Marty dla czytelniejszego kadru
      await p.evaluate(() => { const n = map().npcs.find(n => /Marta/.test(n.name)); const a = hero(); for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (!blocked(n.x + dx, n.y + dy) && !occupied(n.x + dx, n.y + dy)) { a.x = n.x + dx; a.y = n.y + dy; break; } S.p.horse.x = a.x; S.p.horse.y = a.y; render(); });
      await fn(p); await p.waitForTimeout(700);
      if (th !== 'jasny') { await p.addScriptTag({ path: __dirname + '/dark-proto.js' }); await p.evaluate(P => window.__darkApply(P), PAL[th]); await p.waitForTimeout(250); }
      await p.mouse.move(1, 1);
      await p.screenshot({ path: `${OUT}/${th}-${ori}-${name}.jpg`, type: 'jpeg', quality: 84 });
      await ctx.close();
    }
  }
  console.log(errs.length ? errs.join('\n') : 'bez błędów');
  await b.close();
})();
