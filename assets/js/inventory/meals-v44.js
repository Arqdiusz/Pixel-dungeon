/* meals-v44.js — posiłki i gotowanie w obozie (v44, posiłki 2 w v46). Projekt: design/OBOZ.md.
 *
 * Każdy posiłek odnawia życie: obozowy 50%, na drogę 25%. Surowe owoce i warzywa to przekąska
 * (+10% życia, najwyżej do 50% maks., bez bonusu i bez sytości).
 * Bonus działa tylko z ostatniego posiłku: z obozu 24 godziny gry, na drogę 12. Sen go nie kasuje.
 * Sytość: +1 za posiłek, −1 co 12 godzin. 3: −2 odnawiania STA w turze walki; 4: −3 i −25% maks. STA;
 * 5+: STA w walce nie odnawia się wcale (także z obrony i parowania) i −50% maks. STA.
 * Zupy i gulasz zjada się od razu w obozie. Na drogę: pieczone mięso, suszone grzyby.
 * Głód: po dobie bez posiłku (survival-v37). Część przepisów uczą zielarka Marta i łowczy Bartosz.
 *
 * Stan: S.meals = {v:2, known, last, until, sat, satAt, fed, frac}. Jedzenie leży w sakwie i jukach (Items40).
 * Owija: effects (Siła, maks. STA z posiłku i przejedzenia), defend i applyEnemyStrike (sytość 5+).
 * Dla survival-v37: turnRegen, noFatigue, starving, sleep.
 * Dla forage-v43: guard (kompot), npcOptions. Trujaki: Forage43.fs().toxic / .tainted.
 */
(() => {
  'use strict';
  const I = window.Items40;
  // bonus: str (Siła), staPct (% maks. STA), half (co drugą turę walki +1 STA), march (marsz nie męczy), guard (zatrucie)
  const R = {
    gulasz: { name: 'Gulasz', camp: 1, needs: { meat: 3, veggie: 2 }, heal: .5, bonus: { str: 2 }, txt: '+2 Siły', short: '+2 Siły', from: 'hunter', price: 8 },
    rosol: { name: 'Rosół myśliwski', camp: 1, needs: { meat: 2, veggie: 3 }, heal: .5, bonus: { half: 1, march: 1 }, txt: 'co drugą turę walki +1 STA, marsz nie męczy', short: '+1 STA co 2. turę', from: 'hunter', price: 6 },
    grzybowa: { name: 'Zupa grzybowa', camp: 1, needs: { mushroom: 4, veggie: 2 }, heal: .5, bonus: { staPct: 20 }, txt: '+20% maks. staminy', short: '+20% maks. STA', from: 'herb', price: 5 },
    kompot: { name: 'Kompot', camp: 1, needs: { fruit: 5 }, heal: .5, bonus: { guard: 1 }, txt: 'trujaki i zatrucie nie szkodzą', short: 'ochrona przed zatruciem' },
    roast: { name: 'Pieczone mięso', needs: { meat: 2 }, gives: 'roast', heal: .25, bonus: { str: 1 }, txt: '+1 Siły', short: '+1 Siły' },
    dshroom: { name: 'Suszone grzyby', needs: { mushroom: 4 }, gives: 'dshroom', heal: .25, bonus: { staPct: 10 }, txt: '+10% maks. staminy', short: '+10% maks. STA' }
  };
  const ORDER = ['gulasz', 'rosol', 'grzybowa', 'kompot', 'roast', 'dshroom'];
  const BYFOOD = { roast: 'roast', ration: 'roast', dshroom: 'dshroom' };
  const START = ['roast', 'dshroom', 'kompot'];
  const HOURS = r => r.camp ? 24 : 12;
  const SNACK = { fruit: 'garść owoców', veggie: 'surowe warzywa' };
  const ING = { meat: 'mięso', veggie: 'warzywa', mushroom: 'grzyby', fruit: 'owoce' };
  const WHO = { herb: 'zielarka Marta', hunter: 'łowczy Bartosz' };
  const coins = n => n + ' ' + (n === 1 ? 'moneta' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? 'monety' : 'monet');

  const fresh = () => ({ v: 2, known: START.slice(), last: null, until: 0, sat: 0, satAt: S.minutes, fed: S.minutes, frac: 0 });
  function ms() {
    if (!S.meals) S.meals = fresh();
    const m = S.meals;
    if (m.v !== 2) migrate(m);
    // Sytość: −1 co 12 godzin gry, licząc od posiłku, który podniósł ją z zera.
    while (m.sat > 0 && S.minutes - m.satAt >= 720) { m.sat--; m.satAt += 720; }
    if (m.last && S.minutes >= m.until) { m.last = null; m.frac = 0; }
    return m;
  }
  // Stary zapis (v44): suszone owoce → 2 owoce za porcję, liczba posiłków dnia → sytość, bonus na 12 godzin.
  function migrate(m) {
    const d = Math.floor(S.minutes / 1440);
    m.known = Array.from(new Set((m.known || []).filter(id => R[id]).concat(START)));
    m.sat = m.over ? 3 : m.day === d ? Math.min(2, m.count || 0) : 0;
    m.satAt = S.minutes;
    if (m.last && !R[m.last]) m.last = null;
    m.until = m.last ? S.minutes + 720 : 0;
    delete m.over; delete m.count; delete m.day;
    m.v = 2;
    let n = 0;
    for (const list of [S.p.bag, S.p.juki]) {
      if (!Array.isArray(list)) continue;
      for (let i = list.length - 1; i >= 0; i--) {
        const it = list[i]; if (it.kind !== 'food' || it.food !== 'dfruit') continue;
        const q = it.qty * 2; n += it.qty;
        it.food = 'fruit'; it.name = I.FOOD.fruit[0]; it.qty = Math.min(5, q);
        for (let left = q - 5; left > 0; left -= 5) list.splice(i + 1, 0, I.foodItem('fruit', Math.min(5, left)));
      }
    }
    if (n) log('Suszone owoce zniknęły z przepisów: ' + n + ' porcji zamieniono na ' + n * 2 + ' owoców.', 'info');
  }
  const lastR = () => S && S.p && ms().last ? R[S.meals.last] : null;
  const bonus = k => { const r = lastR(); return !!(r && r.bonus[k]); };
  const sat = () => S && S.p ? ms().sat : 0;
  const hoursLeft = () => { const m = ms(); return m.last ? Math.max(1, Math.ceil((m.until - S.minutes) / 60)) : 0; };

  /* ── Bonusy w cechach (kolumna „Chwilowe” na karcie postaci) ─────── */
  const _effects = effects;
  effects = function (k, a = hero()) {
    const out = _effects(k, a);
    if (!S || a !== hero()) return out; // v62: je ten, kogo prowadzi gracz (w prologu Dobromir)
    const st = sat();
    if (k === 'sta' && st >= 4) {
      const base = a.base.sta + equipment('sta', a).reduce((s, e) => s + e.value, 0);
      out.push({ name: 'Przejedzenie', value: -Math.round(base * (st >= 5 ? .5 : .25)) });
    }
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
    if (SNACK[k] || BYFOOD[k]) return '';
    return 'Na surowo tego nie zjesz. Przyrządź w obozie.';
  }
  function heal(part) {
    const a = hero(), old = a.hp;
    a.hp = Math.min(total('hp', a), a.hp + Math.max(1, Math.round(total('hp', a) * part)));
    return a.hp - old;
  }
  // Zjedzenie posiłku: życie, bonus (zastępuje poprzedni), licznik dnia, przejedzenie, głód.
  const SATTXT = ['', '', '', 'w walce odnawiasz 2 STA mniej na turę', 'w walce odnawiasz 3 STA mniej na turę, maks. STA −25%', 'w walce STA się nie odnawia, maks. STA −50%'];
  const satTxt = n => SATTXT[Math.min(5, n)];
  function meal(id) {
    const m = ms(), r = R[id], a = hero(), prev = m.last;
    if (m.sat <= 0) { m.sat = 0; m.satAt = S.minutes; }
    m.sat++;
    const sta0 = total('sta', a);
    m.last = id; m.until = S.minutes + HOURS(r) * 60; m.fed = S.minutes; m.frac = 0;
    if (S.survival) S.survival.hunger = 'full';
    const hp = heal(r.heal);
    const sta1 = total('sta', a);
    if (sta1 > sta0) a.sta = Math.min(sta1, a.sta + sta1 - sta0);
    clamp(a);
    log(r.name + ': +' + hp + ' życia. Przez ' + HOURS(r) + ' godz.: ' + r.txt + '.' + (prev && prev !== id ? ' Bonus z poprzedniego posiłku przepada.' : ''), 'heal');
    if (m.sat >= 3) log('Sytość ' + m.sat + ': przejedzenie, ' + satTxt(m.sat) + '. Schodzi o 1 co 12 godzin.', 'miss');
  }
  // Wywołuje Items40.eat po zdjęciu sztuki z sakwy lub juk.
  function eatFood(k) {
    if (SNACK[k]) {
      const a = hero(), cap = Math.ceil(total('hp', a) * .5), old = a.hp;
      if (a.hp < cap) a.hp = Math.min(cap, a.hp + Math.max(1, Math.round(total('hp', a) * .1)));
      log('Przekąska: ' + SNACK[k] + ', +' + (a.hp - old) + ' życia' + (a.hp >= cap ? ' (przekąska leczy najwyżej do połowy życia)' : '') + '. Bez bonusu i bez sytości.', 'heal');
      return;
    }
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
    Exp67.raz('gotowanie');
    save(); return '';
  }

  /* ── Sen, walka, marsz, głód (wołane z survival-v37) ──────────── */
  // Sen nie kasuje bonusu ani sytości (posiłki 2); zostaje dla zgodności z survival-v37.
  function sleep() { clamp(S.p); }
  // Odnawianie STA w turze walki: rosół +0,5 (co drugą turę +1), przejedzenie −2 / −3 / brak odnawiania.
  function turnRegen(want) {
    const m = S && S.meals; if (!m || asMaster()) return want;
    const st = ms().sat;
    if (bonus('half')) { m.frac = (m.frac || 0) + .5; if (m.frac >= 1) { m.frac -= 1; want += 1; } }
    if (st >= 5) return 0;
    if (st === 4) want -= 3; else if (st === 3) want -= 2;
    return Math.max(0, want);
  }
  // Sytość 5+: STA w walce nie rośnie także z obrony i parowania (konno: travel-v36).
  function blockGain(fn) {
    return function (...args) {
      const a = S && hero(), s0 = a ? a.sta : 0;
      const out = fn.apply(this, args);
      if (a && a === S.p && fighting() && sat() >= 5 && a.sta > s0) a.sta = s0;
      return out;
    };
  }
  defend = blockGain(defend);
  applyEnemyStrike = blockGain(applyEnemyStrike);
  const noFatigue = () => bonus('march');
  const guard = () => bonus('guard');
  const starving = () => S.minutes - ms().fed >= 1440;
  function satLabel() { const n = ms().sat; return n ? 'Sytość ' + n + (n >= 3 ? ': przejedzenie' : '') : ''; }
  function hud() {
    const r = lastR();
    return [r ? r.name + ' ' + r.short + ' (' + hoursLeft() + ' h)' : 'bez bonusu z posiłku', satLabel()].filter(Boolean).join(' · ');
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
    if (SNACK[k]) return 'Przekąska na surowo: +10% życia (najwyżej do połowy), bez bonusu i bez sytości.';
    const id = BYFOOD[k]; if (!id) return 'Surowy składnik. Przyrządzisz go w obozie.';
    const r = R[id]; return 'Posiłek na drogę: +25% życia, przez 12 godzin ' + r.txt + '. Zastępuje bonus z poprzedniego posiłku, +1 sytości.';
  }

  // Stan przy wczytaniu zapisu: S.meals; posiłek „teraz”, żeby stary zapis nie budził się głodny.
  Hooks.wrap('upgradeState33', function (_up, st) { const r = _up(st); if (st && !st.meals) st.meals = { v: 2, known: START.slice(), last: null, until: 0, sat: 0, satAt: st.minutes || 0, fed: st.minutes || 0, frac: 0 }; return r; });

  window.Meals44 = { R, ORDER, ING, WHO, SNACK, ms, canEat, eatFood, eatAny, cook, cookWhy, have, needsTxt, sleep, turnRegen, noFatigue, guard, starving, hud, satLabel, satTxt, hoursLeft, npcOptions, foodInfo, last: lastR };
})();
