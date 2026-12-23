/* rycerz-v47.js — rzeczy po rycerzu (v47.0, design/PROLOG.md, „Rzeczy po rycerzu”).
 * Po śmierci Dobromira giermek zabiera wszystko: miecz, tarczę, hełm i napierśnik mistrza jadą w jukach
 * (od 5. poziomu, zajmują miejsce). Na start zamiast „Wysłużonego miecza” broń i jedna część rynsztunku
 * po zbirze, losowane. To samo w wariancie z pominiętym tutorialem.
 * Stare zapisy (prolog za sobą, bez rzeczy mistrza): rzeczy mistrza dochodzą do juków przy wczytaniu.
 * Sprzedaży przedmiotów w grze jeszcze nie ma, więc odkup dojdzie razem z handlem (KOLEJKA.md).
 * S.flags.rycerz47: undefined = zapis sprzed v47 (do migracji), 0 = nowa gra przed pożegnaniem, 1 = rzeczy wydane. */
(() => {
  'use strict';
  const I = window.Items40;
  const SRC = 'Spuścizna po Panu Dobromirze';
  Object.assign(I.UNIQ, {
    helm_d: { slot: 'helm', draw: 'great', name: 'Hełm Pana Dobromira', weight: 'Ciężka', stats: { hp: 8, parry: 3 }, lvl: 5, str: 6, src: SRC,
      desc: 'Zamknięty hełm z mosiężnym krzyżem na przyłbicy. Mistrz nosił go w każdej bitwie.' },
    armor_d: { slot: 'armor', draw: 'plate', name: 'Napierśnik Pana Dobromira', weight: 'Ciężka', stats: { hp: 12, parry: 2, regen: -1 }, lvl: 5, str: 7, src: SRC,
      desc: 'Stalowa płyta na błękitnym kaftanie. Pod pachą świeże wgniecenie po ciosie Brunona.' }
  });
  I.UNIQ.sword_d.src = SRC;
  I.UNIQ.shield_d.src = SRC;
  // v60: Tarcza Rodu nie jedzie w jukach: Brunon uciekł z nią z traktu (prolog-v60.js, odzyskasz ją w jego obozie).
  const MASTER = ['sword_d', 'helm_d', 'armor_d'];

  const pick = a => a[Math.floor(Math.random() * a.length)];
  // Czy gracz ma już dany unikat (na sobie, w sakwie, w jukach albo na ziemi na którejś mapie).
  function owned(id) {
    const p = S.p, hit = it => it && it.uniq === id;
    if (Object.values(p.eq || {}).some(hit) || (p.bag || []).some(hit) || (p.juki || []).some(hit)) return true;
    return Object.values(S.maps || {}).some(m => (m.drops || []).some(d => hit(d.item)));
  }
  // Rzeczy mistrza do juków; gdy brak miejsca, do sakwy, a w ostateczności na ziemię obok bohatera.
  function giveMaster() {
    const lost = [];
    for (const id of MASTER) {
      if (owned(id)) continue;
      const it = I.makeUnique(id);
      if (!I.put('juki', it) && !I.put('bag', it)) { (map().drops || (map().drops = [])).push({ x: S.p.x, y: S.p.y, item: it, dropped: true }); lost.push(it.name); }
    }
    S.flags.rycerz47 = 1;
    return lost;
  }
  // Broń i jedna część rynsztunku po zbirze. Broń od razu w ręce, część zakładana, jeśli to miejsce jest wolne.
  function zbirLoot() {
    const q = () => pick([-1, 0, 0, 1]);
    const w = I.make('weapon', pick(['club', 'dagger']), { q: q() });
    const [slot, base] = pick([['helm', 'cap'], ['helm', 'hood'], ['left', 'buckler']]);
    const part = I.make(slot, base, { q: q() });
    const old = S.p.eq.weapon;
    S.p.eq.weapon = w;
    if (old && old.name !== 'Wysłużony miecz Dobromira' && !I.put('bag', old)) I.put('juki', old);
    if (!S.p.eq[slot]) S.p.eq[slot] = part; else if (!I.put('bag', part)) I.put('juki', part);
    return [w, part];
  }
  const lower1 = s => s[0].toLowerCase() + s.slice(1);
  function equipNew() {
    // v60.8: zamiast losowego łupu wybór broni i zbroi po zbirach (wybor-v60.js); zbirLoot zostaje dla porządku.
    if (window.Wybor60) Wybor60.przygotuj();
    else zbirLoot();
    const lost = giveMaster();
    log('Miecz, hełm i napierśnik mistrza jadą w jukach (od 5. poziomu). Tarczę zabrał Brunon.', 'heal');
    if (lost.length) log('Nie zmieściło się i leży obok: ' + lost.join(', ') + '.', 'miss');
  }

  const _fresh = freshState;
  freshState = function () { const r = _fresh(); S.flags.rycerz47 = 0; return r; };

  const _farewell = applyFarewell;
  applyFarewell = function () {
    const was = S.prologue.done;
    _farewell();
    if (!was && S.prologue.done && S.flags.rycerz47 !== 1) { equipNew(); render(); save(); }
  };

  const _start = start;
  start = function (skip = false) {
    const r = _start(skip);
    if (skip && S && S.flags.rycerz47 !== 1) { equipNew(); render(); save(); }
    return r;
  };

  // Stary zapis: prolog za sobą, a rzeczy mistrza nigdy nie wydane.
  Hooks.wrap('upgradeState33', function (_up, st) {
    const r = _up(st);
    if (st === S && st.flags && st.flags.rycerz47 === undefined && st.prologue && st.prologue.done && st.p) {
      const lost = giveMaster();
      log('W jukach odnajdujesz rzeczy mistrza: miecz, tarczę, hełm i napierśnik. Za wcześnie ci na nie, ale dorośniesz.', 'heal');
      if (lost.length) log('Nie zmieściło się i leży obok: ' + lost.join(', ') + '.', 'miss');
    } else if (st && st.flags && st.flags.rycerz47 === undefined && st.prologue && !st.prologue.done) st.flags.rycerz47 = 0;
    return r;
  });
  window.Rycerz47 = { owned, giveMaster, MASTER };
})();
