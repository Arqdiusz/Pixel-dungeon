/* dev-v38.js — panel DEV do testów
 * Otwieranie: Menu gry → „Panel DEV” albo klawisz ` (tylda).
 * Generuje przeciwników (typ, poziom względem bohatera, liczba, tryb),
 * leczy bohatera, czyści mapę z wrogów, kończy walkę.
 * Zmiany trafiają do zapisu jak każda inna akcja w grze.
 */
(() => {
  'use strict';
  const old = { panel };
  const opt = { type: 0, level: 0, count: 1, mode: 'fight' };
  const LEVELS = [[-2, 'Słabszy (−2)'], [0, 'Równy'], [2, 'Silniejszy (+2)']];
  const MODES = [['fight', 'Od razu walka'], ['sleep', 'Uśpiony, plecami']];

  function freeCells(a, rMin, rMax) {
    const out = [];
    for (let r = rMin; r <= rMax; r++)
      for (let dy = -r; dy <= r; dy++)
        for (let dx = -r; dx <= r; dx++) {
          if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
          const x = a.x + dx, y = a.y + dy;
          if (!blocked(x, y) && !occupied(x, y) && !(x === a.x && y === a.y) && !(S.p.horse.map === S.map && S.p.horse.x === x && S.p.horse.y === y && !a.mounted)) out.push({ x, y });
        }
    return out.sort((u, v) => (Math.abs(u.x - a.x) + Math.abs(u.y - a.y)) - (Math.abs(v.x - a.x) + Math.abs(v.y - a.y)));
  }

  function spawn() {
    const a = hero(), t = TYPES[opt.type], L = Math.max(1, (a.level || 1) + opt.level);
    const cells = opt.mode === 'fight' ? freeCells(a, 1, 2) : freeCells(a, 5, 6);
    const made = [];
    for (let i = 0; i < opt.count && cells.length; i++) {
      const c = cells.splice(opt.mode === 'fight' ? 0 : Math.floor(Math.random() * cells.length), 1)[0];
      const e = enemy('dev' + Date.now().toString(36) + i, opt.type, c.x, c.y, opt.mode === 'fight');
      const f = Math.max(.4, 1 + .2 * (L - t.level));
      e.level = L;
      e.hp = e.max = Math.max(1, Math.round(e.max * f));
      e.sta = e.maxSta = Math.max(1, Math.round(e.maxSta * f));
      e.damageScale = (e.damageScale || 1) * f;
      if (opt.mode === 'sleep') e.dir = direction(e.x - a.x, e.y - a.y);
      map().enemies.push(e); made.push(e);
    }
    closeDialog();
    if (!made.length) { log('DEV: brak wolnego miejsca na przeciwnika.'); render(); return; }
    log('DEV: ' + made.length + '× ' + t.name + ' LVL' + L + (opt.mode === 'fight' ? ' — do walki.' : ' — uśpiony w pobliżu.'));
    if (opt.mode === 'fight') {
      if (fighting()) { for (const e of made) if (!S.combat.ids.includes(e.id)) S.combat.ids.push(e.id); render(); }
      else startCombat(made.map(e => e.id), 'DEV — wygenerowani przeciwnicy.');
    } else render();
    save();
  }

  function heal() {
    const a = hero(), h = S.p.horse;
    a.hp = total('hp'); a.sta = total('sta'); a.power = total('power');
    h.power = h.maxPower;
    closeDialog(); log('DEV: bohater i Chaber w pełni sił.', 'heal'); render(); save();
  }

  function clearEnemies() {
    map().enemies = [];
    S.combat.active = false; S.combat.ids = []; target = null;
    closeDialog(); log('DEV: mapa oczyszczona z wrogów.'); render(); save();
  }

  function endCombat() {
    for (const e of map().enemies) if (S.combat.ids.includes(e.id)) e.state = 'idle';
    S.combat.active = false; S.combat.ids = []; hero().counter = false; hero().guard = false;
    closeDialog(); log('DEV: walka przerwana.'); render(); save();
  }

  function row(d, items, cur, set) {
    const r = document.createElement('div'); r.className = 'devRow';
    for (const [v, label] of items) {
      const b = btn(r, label, () => { set(v); panel('dev'); });
      if (v === cur) b.classList.add('on');
    }
    d.append(r);
  }

  Hooks.wrap('panel', function (next, type) {
    if (type !== 'dev') {
      next(type);
      if (type === 'menu' && !busy) {
        const g = $('dialogBody').querySelector('.menuGrid');
        if (g && !g.querySelector('.devEntry')) menuChoice(g, 'menu', 'Panel DEV', () => panel('dev')).classList.add('devEntry');
      }
      return;
    }
    if (busy || !S) return;
    const d = open('Panel DEV');
    if (!d) return;
    const a = hero();
    para(d, 'Bohater: ' + a.name + ' LVL' + (a.level || 1) + ' · ' + (fighting() ? 'w walce (' + S.combat.ids.length + ' wrogów)' : 'eksploracja') + ' · mapa: ' + map().name, 'fine');
    d.append(Object.assign(document.createElement('h3'), { textContent: 'Generuj przeciwników' }));
    row(d, TYPES.map((t, i) => [i, t.name + ' (' + t.level + ')']), opt.type, v => opt.type = v);
    row(d, LEVELS, opt.level, v => opt.level = v);
    row(d, [[1, '1 wróg'], [3, '3 wrogów'], [5, '5 wrogów']], opt.count, v => opt.count = v);
    row(d, MODES, opt.mode, v => opt.mode = v);
    const L = Math.max(1, (a.level || 1) + opt.level);
    para(d, 'Poziom wroga: LVL' + L + '. Statystyki skalowane o 20% na każdy poziom ponad poziom bazowy typu. „Uśpiony” stoi 5–6 pól dalej, plecami do Ciebie — do testów podglądu i zaskoczenia.', 'fine');
    btn(d, '▶ Generuj', spawn).classList.add('devGo');
    d.append(Object.assign(document.createElement('h3'), { textContent: 'Narzędzia' }));
    const r = document.createElement('div'); r.className = 'devRow';
    btn(r, 'Ulecz bohatera i konia', heal);
    btn(r, 'Przerwij walkę', endCombat).disabled = !fighting();
    btn(r, 'Usuń wszystkich wrogów', clearEnemies);
    d.append(r);
  });

  addEventListener('keydown', e => { if (e.key === '`' && !titleActive && S && !$('dialog').open) panel('dev'); });
  console.log('[dev-v38] załadowany — panel DEV (Menu gry lub klawisz `).');
})();
