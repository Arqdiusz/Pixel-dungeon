'use strict';
/* exp-v67.js — EXP i poziomy postaci (v67.0, design/MISJE-WSI.md, sekcja 3).
 * Stan: S.p.xp (łącznie), S.flags.exp67 = { id: 1 } — za co EXP już było (zadania i „pierwszy raz”).
 * Awans: +3 życia, +2 staminy i punkt do Siły albo Koncentracji (S.p.points, zakładka Postać; design/EQ-GIERMEK.md, sekcja 3).
 * Zadania: wpis w KAMIENIE z warunkiem na stanie gry. sync() sprawdza je przy każdym upgradeState33 (render, wczytanie),
 * więc nowe zadanie potrzebuje tylko wpisu. Walka: defeat(), liczy się tylko giermek, nie Dobromir w prologu. */
(() => {
  const PROGI = [0, 0, 100, 300, 600, 1000, 1500]; // indeks = poziom
  const MAX = PROGI.length - 1;
  const RAZ = 10;
  const rodz = (st) => (st.flags && st.flags.rodz) || {};
  const KAMIENIE = [
    ['kielich', 80, 'oddany kielich', (st) => st.quest && st.quest.stage === 'completed'],
    ['rodz-miecz', 10, 'Gniewosz poznał miecz', (st) => rodz(st).krok >= 1],
    ['rodz-ziola', 30, 'zioła dla łaźni', (st) => rodz(st).krok >= 3],
    ['rodz-ksiega', 20, 'przeczytana księga Dobromira', (st) => rodz(st).imiona],
    ['rodz-zbroja', 30, 'przekuta zbroja Dobromira', (st) => rodz(st).zbroja >= 2],
    ['rodz-kopiec', 10, 'odwiedzony kopiec Dobromira', (st) => rodz(st).grob],
    ['rodz-grob', 20, 'rodzina wie o grobie Dobromira', (st) => { const r = rodz(st); return (r.grob === 'bogna' && r.grobEtap >= 2) || (r.grob === 'jagna' && r.grobEtap >= 1); }],
  ];
  const PIERWSZE = { gotowanie: 'pierwsza ugotowana potrawa', polowanie: 'pierwsza upolowana zwierzyna', dopasowanie: 'pierwsza rzecz dopasowana u rzemieślnika', karmienie: 'pierwsze karmienie Chabra' };

  const poziomZa = (xp) => { let l = 1; while (l < MAX && xp >= PROGI[l + 1]) l++; return l; };

  function rosnij(p, poziomy) {
    p.base.hp += 3 * poziomy;
    p.hp += 3 * poziomy;
    p.base.sta += 2 * poziomy;
    p.sta += 2 * poziomy;
  }

  function daj(ile, za, st = S) {
    if (!st || !st.p || !(ile > 0)) return;
    const p = st.p, moje = st === S;
    p.xp = (p.xp || 0) + ile;
    if (moje) log('EXP +' + ile + ': ' + za + '.', 'heal');
    for (const cel = poziomZa(p.xp); (p.level || 1) < cel; ) {
      p.level = (p.level || 1) + 1;
      p.points = (p.points || 0) + 1;
      rosnij(p, 1);
      if (moje) log('AWANS na poziom ' + p.level + ': +3 życia, +2 staminy. Punkt do Siły albo Koncentracji czeka w zakładce Postać.', 'hit');
    }
  }
  function raz(id) {
    const f = S.flags.exp67 || (S.flags.exp67 = {});
    if (f[id] || !PIERWSZE[id]) return;
    f[id] = 1;
    daj(RAZ, PIERWSZE[id]);
  }

  /* Stary zapis: poziom zdobyty kamieniem milowym zostaje (tyle EXP, ile wynosi jego próg), bez drugiego punktu.
   * Ukończone wcześniej kroki rodziny z łaźni dostają EXP od razu. */
  function sync(st) {
    if (!st || !st.p || !st.flags) return;
    // Zapis sprzed Koncentracji: trening parowania przechodzi na nią (4% = punkt), życie i stamina za zdobyte poziomy.
    if (st.p.base.kon == null) {
      const p = st.p;
      p.base.kon = 4 + Math.round((p.parryTraining || 0) / 4);
      p.parryTraining = 0;
      p.parryBase = 10;
      p.base.regen = Math.max(0, p.base.regen - 2);
      rosnij(p, (p.level || 1) - 1);
    }
    if (st.p.xp == null) {
      st.p.xp = PROGI[Math.min(MAX, st.p.level || 1)];
      st.flags.exp67 = st.flags.exp67 || {};
      if (st.flags.milestones && st.flags.milestones.chalice) st.flags.exp67.kielich = 1;
    }
    const f = st.flags.exp67 || (st.flags.exp67 = {});
    for (const [id, ile, za, gotowe] of KAMIENIE)
      if (!f[id] && gotowe(st)) {
        f[id] = 1;
        daj(ile, za, st);
      }
  }
  Hooks.wrap('upgradeState33', function (next, st) {
    const r = next(st);
    sync(st);
    return r;
  });

  /* ── Walka ─────────────────────────────────────────────────────── */
  // Zwykły wróg: 4 + 2 × poziom. Szefowie mają własną liczbę (pole exp w TYPES albo e.boss).
  const zaWroga = (e) => (TYPES[e.type] && TYPES[e.type].exp) || (e.boss ? 50 : 4 + 2 * (e.level || 1));
  Hooks.wrap('defeat', function (next, e) {
    const byl = map().enemies.includes(e), r = next(e);
    if (byl && !e.prologueBoss && !asMaster() && !map().enemies.includes(e)) daj(zaWroga(e), TYPES[e.type].name);
    return r;
  });

  /* ── Pokazywanie ───────────────────────────────────────────────── */
  // Pasek na karcie postaci: EXP w obrębie poziomu.
  function pasek() {
    const l = S.p.level || 1, xp = S.p.xp || 0;
    if (l >= MAX) return { v: 1, max: 1, opis: String(xp), tip: 'EXP\nNajwyższy poziom. Razem masz ' + xp + ' EXP.' };
    const od = PROGI[l], v = Math.max(0, xp - od), max = PROGI[l + 1] - od;
    return { v, max, opis: v + '/' + max, tip: 'EXP\nDo poziomu ' + (l + 1) + ' brakuje ' + (max - v) + '.\nDają je zadania, wygrane walki i rzeczy zrobione pierwszy raz. Awans: +3 życia, +2 staminy i punkt do Siły albo Koncentracji.' };
  }
  // Punkt do wydania: złoty znaczek poziomu w nagłówku.
  Hooks.wrap('render', function (next, ...args) {
    const r = next(...args), z = $('lvl39');
    if (S && z) {
      const jest = !asMaster() && S.p.points > 0;
      z.classList.toggle('awans67', jest);
      if (jest) z.textContent += ' ▲';
    }
    return r;
  });

  window.Exp67 = { PROGI, MAX, KAMIENIE, daj, raz, sync, pasek, poziomZa, zaWroga };
})();
