// tools/kontrast.js — mierzy kontrast tekstu (WCAG, próg 4,5:1, 3:1 dla dużego) na 15 ekranach gry, pion i poziom.
// Użycie (serwer lokalny na porcie 8765 w katalogu gry): node tools/kontrast.js ciemny   (albo: jasny)
// Wypisuje teksty poniżej progu i zapisuje kontrast-<motyw>.json. Tło liczone z gradientów i przezroczystości (przybliżenie).
// node styles.js — porównuje obliczone kolory wszystkich elementów: stary CSS (port 8766) vs nowy (8765)
const { chromium } = require('playwright');
const PROPS_UNUSED = ['color', 'background-color', 'background-image', 'border-top-color', 'border-right-color', 'border-bottom-color', 'border-left-color', 'outline-color', 'box-shadow', 'text-shadow', 'fill', 'stroke', 'caret-color', 'text-decoration-color', 'scrollbar-color', 'accent-color', 'column-rule-color'];
const seed = () => { let s = 12345; Math.random = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; };
const PROPS_UNUSED_=0;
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

const audit = () => {
  const parse = c => { const m = c.match(/rgba?\(([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,\/]+/).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const over = (f, b) => ({ r: f.r * f.a + b.r * (1 - f.a), g: f.g * f.a + b.g * (1 - f.a), b: f.b * f.a + b.b * (1 - f.a), a: 1 });
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const bgOf = el => {
    const chain = []; for (let e = el; e; e = e.parentElement) chain.push(e);
    let base = { r: 255, g: 255, b: 255, a: 1 }, op = 1;
    for (let i = chain.length - 1; i >= 0; i--) {
      const cs = getComputedStyle(chain[i]); op *= parseFloat(cs.opacity);
      let bg = parse(cs.backgroundColor);
      if (cs.backgroundImage !== 'none') { const cols = [...cs.backgroundImage.matchAll(/rgba?\([^)]+\)/g)].map(m => parse(m[0])).filter(Boolean); if (cols.length) { const k = cols.length; bg = { r: cols.reduce((a, c) => a + c.r, 0) / k, g: cols.reduce((a, c) => a + c.g, 0) / k, b: cols.reduce((a, c) => a + c.b, 0) / k, a: Math.max(...cols.map(c => c.a)) }; } }
      if (bg && bg.a > 0) base = over(bg, base);
    }
    return { base, op };
  };
  const out = [];
  for (const el of document.body.querySelectorAll('*')) {
    if (['SCRIPT', 'STYLE', 'CANVAS', 'svg', 'path'].includes(el.tagName)) continue;
    const txt = [...el.childNodes].filter(n => n.nodeType === 3).map(n => n.textContent.trim()).join('');
    if (!txt) continue;
    const r = el.getBoundingClientRect(); if (r.width < 2 || r.height < 2) continue;
    const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
    // pomiń elementy zasłonięte (np. pod backdropem dialogu): sprawdź punkt środka
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    if (cx < 0 || cy < 0 || cx > innerWidth || cy > innerHeight) continue;
    const top = document.elementFromPoint(cx, cy); if (top && top !== el && !el.contains(top) && !top.contains(el)) continue;
    const fg = parse(cs.color); if (!fg) continue;
    const { base, op } = bgOf(el); const bg = base;
    const eff = over({ ...fg, a: fg.a * op }, bg);
    const size = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight) >= 700;
    const need = (size >= 24 || (size >= 18.66 && bold)) ? 3 : 4.5;
    const cr = ratio(eff, bg);
    if (cr < need) out.push({ k: el.tagName + (el.id ? '#' + el.id : '') + '.' + (typeof el.className === 'string' ? el.className.trim().replace(/\s+/g, '.') : ''), t: txt.slice(0, 28), cr: +cr.toFixed(2), need, size, op: +op.toFixed(2) });
  }
  return out;
};
(async () => {
  const b = await chromium.launch(); const MOT = process.argv[2] || 'ciemny'; const res = {};
  for (const [ori, vw, vh, q] of [['pion', 420, 840, ''], ['poziom', 840, 420, '?poziom=1']]) {
    for (const [name, fn] of Object.entries(STATES)) {
      if (name === 'dev') continue;
      const ctx = await b.newContext({ viewport: { width: vw, height: vh }, reducedMotion: 'reduce' });
      const p = await ctx.newPage(); await p.addInitScript(`(${seed})()`); await p.addInitScript(`try{localStorage.setItem('giermekMotyw','${MOT}')}catch(e){}`);
      await p.goto(`http://127.0.0.1:8765/game.html${q}`); await p.waitForTimeout(800);
      if (fn) { await p.evaluate(m => { localStorage.clear(); localStorage.setItem('giermekMotyw', m); Motyw.apply(); }, MOT); await prep(p); await fn(p); await p.waitForTimeout(400); }
      for (const o of await p.evaluate(audit)) { const key = o.k + ' | ' + o.t; if (!res[key] || res[key].cr > o.cr) res[key] = { ...o, where: ori + '/' + name }; }
      await ctx.close();
    }
  }
  const list = Object.values(res).sort((a, b) => a.cr - b.cr);
  console.log(MOT + ': ' + list.length + ' tekstów poniżej progu');
  for (const o of list.slice(0, 45)) console.log(`${o.cr} (min ${o.need}) ${o.k.slice(0, 60)} "${o.t}" ${o.size}px op=${o.op} [${o.where}]`);
  require('fs').writeFileSync('kontrast-' + MOT + '.json', JSON.stringify(list, null, 1)); await b.close();
})();
