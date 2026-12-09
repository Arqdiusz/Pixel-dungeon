// tools/porownaj-style.js — porównuje obliczone kolory WSZYSTKICH elementów gry (też ::before/::after) w dwóch wersjach CSS.
// Użycie (po zmianie arkuszy): 1) git archive <stary commit> | tar -x -C /tmp/stara; 2) python3 -m http.server 8766 w /tmp/stara; 3) python3 -m http.server 8765 w katalogu gry; 4) node tools/porownaj-style.js
// Wynik „różnic: 0” = wygląd bez zmian (dokładniej niż porównanie zrzutów, które ma szum rastrowy). Stan startowy: start(true), 15 ekranów, pion i poziom.
// node styles.js — porównuje obliczone kolory wszystkich elementów: stary CSS (port 8766) vs nowy (8765)
const { chromium } = require('playwright');
const PROPS = ['color', 'background-color', 'background-image', 'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color', 'outline-color', 'box-shadow', 'text-shadow', 'fill', 'stroke', 'caret-color', 'text-decoration-color', 'scrollbar-color', 'accent-color', 'column-rule-color'];
const seed = () => { let s = 12345; Math.random = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
const dump = PROPS => {
  const out = [];
  const all = [document.documentElement, ...document.querySelectorAll('body, body *')];
  const key = el => { let k = el.tagName + (el.id ? '#' + el.id : '') + (typeof el.className === 'string' && el.className ? '.' + el.className.trim().replace(/\s+/g, '.') : ''); return k; };
  for (const el of all) {
    for (const ps of ['', '::before', '::after', '::backdrop', '::placeholder']) {
      if (ps === '::backdrop' && el.tagName !== 'DIALOG') continue;
      const cs = getComputedStyle(el, ps || null);
      if (ps && ps !== '::backdrop' && (!cs.content || cs.content === 'none' || cs.content === 'normal')) continue;
      out.push(key(el) + ps + ' | ' + PROPS.map(p => cs.getPropertyValue(p)).join(' ; '));
    }
  }
  return out;
};
const prep = async p => {
  await p.evaluate(() => { localStorage.clear(); start(true); });
  await p.waitForTimeout(300);
  for (let i = 0; i < 6; i++) { const b = await p.$('dialog[open] .choices button') || await p.$('dialog[open] button.cv45next:not([disabled])'); if (!b) break; await b.click(); await p.waitForTimeout(250); }
  await p.evaluate(() => { if (document.querySelector('dialog[open]')) closeDialog(); });
};
const P = t => async p => { await p.evaluate(t => { closeDialog(); panel(t); }, t); };
const STATES = {
  tytul: null, gra: async p => { await p.evaluate(() => closeDialog()); },
  ekwipunek: P('gear'), postac: P('character'), oboz: P('camp'), sakwa: P('bag'), chaber: P('horse'), kronika: P('logs'), opcje: P('menu'), pomoc: P('help'), mapa: P('map'), zadania: P('quest'), dev: P('dev'),
  mapaswiat: async p => { await p.evaluate(() => { closeDialog(); panel('map'); }); await p.waitForTimeout(300); const t = await p.$$('dialog[open] .tabs button'); if (t[1]) await t[1].click(); },
  rozmowa: async p => { await p.evaluate(() => { closeDialog(); talk(map().npcs.find(n => /Marta/.test(n.name))); }); },
  walka: async p => { await p.evaluate(() => { closeDialog(); const a = hero(); const made = []; for (const [dx, dy, t] of [[1, 0, 0], [0, 1, 3]]) { const e = enemy('dk' + dx + dy, t, a.x + dx, a.y + dy, true); map().enemies.push(e); made.push(e); } startCombat(made.map(e => e.id), 'Zasadzka.'); }); await p.waitForTimeout(700); },
  dymek: async p => { await p.evaluate(() => { closeDialog(); const t = document.getElementById('tip'); t.style.display = 'block'; t.innerHTML = '<div class="tiptitle">X</div>Y'; }); },
};
(async () => {
  const b = await chromium.launch(); let bad = 0, total = 0;
  for (const [ori, vw, vh, q] of [['pion', 420, 840, ''], ['poziom', 840, 420, '?poziom=1']]) {
    for (const [name, fn] of Object.entries(STATES)) {
      const res = [];
      for (const port of [8766, 8765]) {
        const ctx = await b.newContext({ viewport: { width: vw, height: vh }, reducedMotion: 'reduce' });
        const p = await ctx.newPage(); await p.addInitScript(`(${seed})()`);
        await p.goto(`http://127.0.0.1:${port}/game.html${q}`); await p.waitForTimeout(800);
        if (fn) { await prep(p); await fn(p); await p.waitForTimeout(400); }
        res.push(await p.evaluate(dump, PROPS)); await ctx.close();
      }
      const [A, B] = res; total += Math.max(A.length, B.length);
      if (A.length !== B.length) { console.log(`${ori}/${name}: różna liczba elementów ${A.length} vs ${B.length}`); }
      let n = 0;
      for (let i = 0; i < Math.min(A.length, B.length); i++) if (A[i] !== B[i]) { if (n++ < 3) console.log(`${ori}/${name}:\n  stary: ${A[i].slice(0, 330)}\n  nowy:  ${B[i].slice(0, 330)}`); }
      bad += n; if (n) console.log(`  → ${n} różnic w ${ori}/${name}`);
    }
  }
  console.log(`sprawdzono ${total} elementów, różnic: ${bad}`); await b.close();
})();
