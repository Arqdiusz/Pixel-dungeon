/* meals-v44.js — posiłki i gotowanie w obozie (v44). Projekt: design/OBOZ.md.
 *
 * Każdy posiłek odnawia życie: obozowy 50%, na drogę 25%. Owoc na surowo to przekąska (10%, bez bonusu).
 * Bonus działa tylko z ostatniego posiłku i trwa do snu (odpoczynek od 6 godzin, survival-v37).
 * 1–2 posiłki dziennie bez kary, trzeci i kolejne: przejedzenie (co drugą turę walki −1 STA) do snu.
 * Zupy i gulasz zjada się od razu w obozie. Na drogę: pieczone mięso, suszone grzyby i owoce.
 * Głód: po dobie bez posiłku (survival-v37). Część przepisów uczą zielarka Marta i łowczy Bartosz.
 *
 * Stan: S.meals = {known, last, day, count, over, fed, frac}. Jedzenie leży w sakwie i jukach (Items40).
 * Owija: effects (Siła, maks. STA z posiłku). Dla survival-v37: turnAdj, noFatigue, starving, sleep.
 * Dla forage-v43: guard (kompot), npcOptions. Trujaki: Forage43.fs().toxic / .tainted.
 */
(() => {
  'use strict';
  const I = window.Items40;
  // bonus: str (Siła), staPct (% maks. STA), half (co drugą turę walki +1 STA), march (marsz nie męczy), guard (zatrucie)
  const R = {
    gulasz: { name: 'Gulasz', camp: 1, needs: { meat: 1, veggie: 1 }, heal: .5, bonus: { str: 2 }, txt: '+2 Siły' },
    rosol: { name: 'Rosół myśliwski', camp: 1, needs: { meat: 1, veggie: 2 }, heal: .5, bonus: { half: 1, march: 1 }, txt: 'co drugą turę walki +1 STA, marsz nie męczy', from: 'hunter', price: 6 },
    grzybowa: { name: 'Zupa grzybowa', camp: 1, needs: { mushroom: 2, veggie: 1 }, heal: .5, bonus: { staPct: 20 }, txt: '+20% maks. staminy', from: 'herb', price: 5 },
    kompot: { name: 'Kompot', camp: 1, needs: { fruit: 2 }, heal: .5, bonus: { guard: 1 }, txt: 'trujaki i zatrucie nie szkodzą', from: 'herb', price: 4 },
    roast: { name: 'Pieczone mięso', needs: { meat: 1 }, gives: 'roast', heal: .25, bonus: { str: 1 }, txt: '+1 Siły' },
    dshroom: { name: 'Suszone grzyby', needs: { mushroom: 2 }, gives: 'dshroom', heal: .25, bonus: { staPct: 10 }, txt: '+10% maks. staminy', from: 'herb', price: 4 },
    dfruit: { name: 'Suszone owoce', needs: { fruit: 2 }, gives: 'dfruit', heal: .25, bonus: { march: 1 }, txt: 'marsz pieszo nie męczy' }
  };
  const ORDER = ['gulasz', 'rosol', 'grzybowa', 'kompot', 'roast', 'dshroom', 'dfruit'];
  const BYFOOD = { roast: 'roast', ration: 'roast', dshroom: 'dshroom', dfruit: 'dfruit' };
  const ING = { meat: 'mięso', veggie: 'warzywa', mushroom: 'grzyby', fruit: 'owoce' };
  const WHO = { herb: 'zielarka Marta', hunter: 'łowczy Bartosz' };
  const day = () => Math.floor(S.minutes / 1440);
  const coins = n => n + ' ' + (n === 1 ? 'moneta' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'monety' : 'monet');

  function ms() {
    if (!S.meals) S.meals = { known: ['gulasz', 'roast', 'dfruit'], last: null, day: -1, count: 0, over: false, fed: S.minutes, frac: 0 };
    return S.meals;
  }
  const lastR = () => S && S.meals && S.meals.last ? R[S.meals.last] : null;
  const bonus = k => { const r = lastR(); return !!(r && r.bonus[k]); };

  /* ── Bonusy w cechach (kolumna „Chwilowe” na karcie postaci) ─────── */
  const _effects = effects;
  effects = function (k, a = hero()) {
    const out = _effects(k, a);
    if (!S || a !== S.p) return out;
    const r = lastR(); if (!r) return out;
    if (k === 'str' && r.bonus.str) out.push({ name: r.name, value: r.bonus.str });
    if (k === 'sta' && r.bonus.staPct) {
      const base = a.base.sta + equipment('sta', a).reduce((s, e) => s + e.value, 0);
      out.push({ name: r.name, value: Math.max(1, Math.round(base * r.bonus.staPct / 100)) });
    }
    return out;
  };

  /* ── Jedzenie ─────────────────────────────────────────────────── */
  function canEat(k) {
    if (fighting()) return 'Nie w trakcie walki.';
    if (k === 'fruit' || BYFOOD[k]) return '';
    return 'Na surowo tego nie zjesz. Przyrządź w obozie.';
  }
  function heal(part) {
    const a = S.p, old = a.hp;
    a.hp = Math.min(total('hp', a), a.hp + Math.max(1, Math.round(total('hp', a) * part)));
    return a.hp - old;
  }
  // Zjedzenie posiłku: życie, bonus (zastępuje poprzedni), licznik dnia, przejedzenie, głód.
  function meal(id) {
    const m = ms(), r = R[id], a = S.p, prev = m.last;
    if (m.day !== day()) { m.day = day(); m.count = 0; }
    m.count++;
    const sta0 = total('sta', a);
    m.last = id; m.fed = S.minutes;
    if (S.survival) S.survival.hunger = 'full';
    const hp = heal(r.heal);
    const sta1 = total('sta', a);
    if (sta1 > sta0) a.sta = Math.min(sta1, a.sta + sta1 - sta0);
    clamp(a);
    log(r.name + ': +' + hp + ' życia. Do snu: ' + r.txt + '.' + (prev && prev !== id ? ' Bonus z poprzedniego posiłku przepada.' : ''), 'heal');
    if (m.count > 2 && !m.over) { m.over = true; log('Przejedzenie: to już ' + m.count + '. posiłek dziś. Do snu co drugą turę walki regenerujesz 1 STA mniej.', 'miss'); }
  }
  // Wywołuje Items40.eat po zdjęciu sztuki z sakwy lub juk.
  function eatFood(k) {
    if (k === 'fruit') { const hp = heal(.1); log('Przekąska: garść owoców, +' + hp + ' życia. Bez bonusu i bez liczenia do posiłków.', 'heal'); return; }
    meal(BYFOOD[k]);
    if (k === 'dshroom' && window.Forage43) {
      const f = Forage43.fs(), left = I.countFood('dshroom', true) + 1;
      if (f.tainted > 0 && Math.random() < f.tainted / left) { f.tainted--; Forage43.poisonNow(); }
      f.tainted = Math.min(f.tainted, left - 1);
    }
  }
  // Zjedz pierwszą dostępną sztukę danego rodzaju (sakwa, potem juki).
  function eatAny(k) {
    const b = S.p.bag.findIndex(i => i.kind === 'food' && i.food === k);
    if (b >= 0) return I.eat('bag', b);
    const j = I.jukiList().findIndex(i => i.kind === 'food' && i.food === k);
    if (j >= 0) return I.eat('juki', j);
    return 'Nie masz tego przy sobie.';
  }

  /* ── Gotowanie (panel obozu) ──────────────────────────────────── */
  const have = needs => Object.entries(needs).every(([k, n]) => I.countFood(k) >= n);
  function cookWhy(id) {
    const r = R[id], m = ms();
    if (fighting()) return 'Nie w trakcie walki.';
    if (asMaster()) return 'Gotuje giermek.';
    if (!m.known.includes(id)) return 'Nie znasz przepisu. Nauczy Cię ' + WHO[r.from] + '.';
    if (!have(r.needs)) return 'Brakuje składników' + (I.horseNear() ? '.' : ' (juki są przy Chabrze).');
    if (r.gives && !I.room('juki', I.foodItem(r.gives, 1)) && !I.room('bag', I.foodItem(r.gives, 1))) return 'Nie masz gdzie schować porcji.';
    return '';
  }
  // Trujaki: ile z n zużytych grzybów było trujących (losowo wśród wszystkich trzymanych).
  function toxicUsed(n) {
    if (!window.Forage43) return 0;
    const f = Forage43.fs();
    let left = I.countFood('mushroom', true), t = Math.min(f.toxic, left), bad = 0;
    for (let i = 0; i < n; i++) { if (left > 0 && Math.random() < t / left) { bad++; t--; } left--; }
    f.toxic = Math.max(0, t);
    return bad;
  }
  function cook(id) {
    const why = cookWhy(id); if (why) return why;
    const r = R[id];
    const bad = r.needs.mushroom ? toxicUsed(r.needs.mushroom) : 0;
    for (const [k, n] of Object.entries(r.needs)) I.takeFood(k, n);
    addTime(r.camp ? 30 : 20);
    if (r.camp) {
      log('Ognisko, kociołek, chwila czekania: ' + r.name.toLowerCase() + ' gotowy.', 'info');
      meal(id);
      if (bad && window.Forage43) Forage43.poisonNow();
    } else {
      const where = I.addFood(r.gives, 1);
      if (bad && window.Forage43) Forage43.fs().tainted++;
      log(r.name + ': gotowe na drogę' + (where ? '' : ', ale nie zmieściło się') + '.', where ? 'heal' : 'miss');
    }
    save(); return '';
  }

  /* ── Sen, walka, marsz, głód (wołane z survival-v37) ──────────── */
  function sleep() {
    const m = ms(), had = m.last || m.over;
    m.last = null; m.over = false; m.frac = 0;
    clamp(S.p);
    if (had) log('Po śnie bonus z posiłku i przejedzenie mijają.', 'info');
  }
  // Rosół: +0,5 STA na turę walki, przejedzenie: −0,5. Wynik w całych punktach.
  function turnAdj() {
    const m = S && S.meals; if (!m || asMaster()) return 0;
    const step = (bonus('half') ? .5 : 0) - (m.over ? .5 : 0);
    if (!step) return 0;
    m.frac = (m.frac || 0) + step;
    const n = m.frac >= 1 ? 1 : m.frac <= -1 ? -1 : 0;
    m.frac -= n; return n;
  }
  const noFatigue = () => bonus('march');
  const guard = () => bonus('guard');
  const starving = () => S.minutes - ms().fed >= 1440;
  function hud() {
    const m = ms(), r = lastR();
    return (r ? r.name + ' (' + r.txt + ')' : 'bez bonusu z posiłku') + (m.over ? ' · PRZEJEDZENIE' : '') + ' · posiłki dziś: ' + (m.day === day() ? m.count : 0);
  }
  const needsTxt = n => Object.entries(n).map(([k, q]) => (q > 1 ? q + ' ' : '') + ING[k]).join(', ');

  /* ── Nauka przepisów u NPC ────────────────────────────────────── */
  function npcOptions(who) {
    const m = ms();
    return ORDER.filter(id => R[id].from === who && !m.known.includes(id)).map(id => {
      const r = R[id];
      return {
        text: 'Naucz mnie: ' + r.name.toLowerCase() + '.',
        meta: 'Koszt: ' + coins(r.price) + '. ' + (r.camp ? 'W obozie' : 'Na drogę') + ': ' + needsTxt(r.needs) + ' → ' + r.txt + '.',
        disabled: S.p.gold < r.price,
        fn: () => {
          if (S.p.gold < r.price) return;
          S.p.gold -= r.price; m.known.push(id);
          log('Nowy przepis: ' + r.name + '. −' + coins(r.price) + '.', 'heal');
          save(); closeDialog(); render();
        }
      };
    });
  }

  // Opis jedzenia na karcie przedmiotu.
  function foodInfo(k) {
    if (k === 'fruit') return 'Przekąska na surowo: +10% życia, bez bonusu, nie liczy się do posiłków.';
    const id = BYFOOD[k]; if (!id) return 'Surowy składnik. Przyrządzisz go w obozie.';
    const r = R[id]; return 'Posiłek na drogę: +25% życia, do snu ' + r.txt + '. Zastępuje bonus z poprzedniego posiłku.';
  }

  // Stan przy wczytaniu zapisu: S.meals; posiłek „teraz”, żeby stary zapis nie budził się głodny.
  const _up = upgradeState33;
  upgradeState33 = function (st) { const r = _up(st); if (st && !st.meals) st.meals = { known: ['gulasz', 'roast', 'dfruit'], last: null, day: -1, count: 0, over: false, fed: st.minutes || 0, frac: 0 }; return r; };

  window.Meals44 = { R, ORDER, ING, WHO, ms, canEat, eatFood, eatAny, cook, cookWhy, have, needsTxt, sleep, turnAdj, noFatigue, guard, starving, hud, npcOptions, foodInfo, last: lastR };
})();
