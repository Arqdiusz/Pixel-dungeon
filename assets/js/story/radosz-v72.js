'use strict';
/* radosz-v72.js — „Zupa dla strażnicy” (M2, v72.0, design/MISJE-WSI.md, sekcja 6): Radosz pilnuje traktu pod Leśną strażnicą.
 * Dwa etapy: zupa grzybowa i gulasz, ugotowane w zwykłym oknie Obóz przy ognisku Radosza (Oboz70.panel(potrawa)).
 * Przepisów uczy za darmo. Potem darmowa miska strawy raz na dobę. Noc pod wieżą jest bezpieczna (RYZYKO_BAZA.tower = 0 w world-1.js).
 * Zbieractwo: na mapie strażnicy rosną grzyby i warzywa (jednorazowo dosiane, S.flags.las72).
 * Stan: S.flags.zupa72 = null → 'zupa' → 'gulasz' → 'koniec'; S.flags.miska72 = dzień ostatniej miski. */
(() => {
  const I = window.Items40, M = window.Meals44, F = window.Forage43;
  const ID = 'guard', IMIE = 'Radosz, strażnik traktu', OGNISKO = { x: 12, y: 11 }, ZASIEG = 8;
  const DANIE = { zupa: 'grzybowa', gulasz: 'gulasz' };
  const dzien = () => Math.floor(S.minutes / 1440);
  const radosz = () => S.maps.tower.npcs.find((n) => n.id === ID);
  const koniec = () => { closeDialog(); render(); };
  const przyOgnisku = () => S.map === 'tower' && Math.max(Math.abs(hero().x - OGNISKO.x), Math.abs(hero().y - OGNISKO.y)) <= ZASIEG;
  const ustaw = (etap) => { S.flags.zupa72 = etap; Zadania.sync(S); save(); };

  /* ── Rozmowy ───────────────────────────────────────────────────── */
  function pierwsza(n) {
    const d = open(n.name), m = (t) => say(d, n.name, n.type, t);
    m('Stój. Kto idzie?… Giermek? Z Brzeziny? A masz coś do jedzenia?');
    m('Trzeci dzień gryzę suchary z robakami. Kocioł mam, ognisko mam, ręce mam. Tylko do garnka nie ma czego włożyć, a z wieży mi zejść nie wolno.');
    m('Las masz za palisadą. Grzyby, szczaw, czosnek. Przynieś, to cię nauczę zupy, jaką gotowaliśmy pod Głogowem.');
    choices(d, [
      { text: 'Przyniosę.', meta: 'Potrzebne: 4 grzyby i 2 warzywa.', fn: () => { ustaw('zupa'); koniec(); } },
      { text: 'Teraz nie mogę.', fn: koniec },
    ]);
  }
  const masz = (id) => Object.entries(M.R[id].needs).map(([k, x]) => M.ING[k] + ' ' + Math.min(x, I.countFood(k)) + '/' + x).join(', ');
  function czeka(n, etap) {
    const id = DANIE[etap], d = open(n.name);
    say(d, n.name, n.type, etap === 'zupa' ? 'I co? Woda mi już dwa razy wykipiała, a w kotle dalej pusto.' : 'Zupa była dobra, ale śni mi się mięso. Masz coś?');
    choices(d, [
      { text: etap === 'zupa' ? 'Gotujmy zupę.' : 'Gotujmy gulasz.', meta: 'Masz: ' + masz(id) + '.', disabled: !M.have(M.R[id].needs), fn: () => przepis(n, id) },
      { text: 'Jeszcze wrócę.', fn: koniec },
    ]);
  }
  const NAUKA = {
    grzybowa: 'Patrz i ucz się. Cztery grzyby, dwie garście zieleniny, a reszta to woda i cierpliwość.',
    gulasz: 'Mięso kroisz grubo, warzywa jeszcze grubiej. I nie mieszaj co chwilę, bo się obrazi.',
  };
  function przepis(n, id) {
    const m = M.ms();
    if (!m.known.includes(id)) {
      m.known.push(id);
      log('Nowy przepis: ' + M.R[id].name + '.', 'heal');
      save();
    }
    const d = open(n.name);
    say(d, n.name, n.type, NAUKA[id]);
    para(d, 'Otworzy się kuchnia obozowa. Potrawa jest już wybrana, zostaje ją ugotować. Składniki schodzą z sakwy i juk.', 'fine');
    progress('Do garnka', () => { closeDialog(); Oboz70.panel(id); });
  }
  function smak(id, struty) {
    const n = radosz(), d = open(n.name), m = (t) => say(d, n.name, n.type, t), r = M.R[id];
    if (id === 'grzybowa') {
      m(struty ? 'Gęsta. Tylko coś mnie po niej w brzuchu kręci. Następnym razem pokaż te grzyby zielarce.' : 'Ha! Gęsta. A grzyby nie były trujące? No, skoro żyję, to nie były.');
      m('Zupa zupą, ale żołnierz musi zjeść mięso. Upolujesz coś, to zrobimy gulasz. Ten przepis znam lepiej niż Bartosz, mnie uczył kucharz kasztelana.');
      ustaw('gulasz');
    } else {
      m('To jest gulasz! Kasztelan takiego nie jadał, bo kucharz najlepsze zjadał sam.');
      m('Weź ten kapalin. Kowal coś z niego wyciągnie. Dobra stal, tylko głowa pod nim była głupia.');
      m('I nocuj tu, kiedy zechcesz. Przy moim ogniu nikt cię nie ruszy. A miska strawy zawsze się znajdzie.');
      kapalin();
      ustaw('koniec');
    }
    para(d, 'Zjadłeś z Radoszem pół garnka. Przez ' + M.HOURS(r) + ' godziny: ' + r.txt + '.', 'fine');
    progress('Zakończ rozmowę', koniec);
  }
  function kapalin() {
    const it = I.make('helm', 'kettle', { name: 'Pęknięty kapalin', lvl: 1, str: 0, rarity: 0, desc: 'Od Radosza. Pęknięty na pół, ale stal jest dobra. Gniewosz rozbierze go na żelazo i stal.' });
    it.stats = { hp: 1 };
    const w = I.room('bag', it) ? 'bag' : I.horseNear() && I.room('juki', it) ? 'juki' : null;
    if (w) I.put(w, it, 1);
    else map().drops.push({ x: hero().x, y: hero().y, item: it });
    log('Radosz daje ci pęknięty kapalin.' + (w ? '' : ' Nie mieści się i leży u twoich stóp.'), 'heal');
  }
  // Dalszy ciąg u Radosza: maruderzy-v73.js.
  function przyjaciel(n) {
    if (Maruderzy73.raport(n)) return;
    const dym = Maruderzy73.opcja(n);
    const dzis = S.flags.miska72 === dzien(), pelny = S.p.hp >= total('hp', S.p), d = open(n.name);
    say(d, n.name, n.type, Maruderzy73.powitanie() || 'Trakt spokojny, ogień się pali. Siadaj, giermku.');
    choices(d, [
      ...(dym ? [dym] : []),
      { text: 'Poproszę miskę strawy.', disabled: dzis || pelny,
        meta: dzis ? 'Dziś już jadłeś. Wróć jutro.' : pelny ? 'Masz pełnię życia.' : 'Za darmo, raz dziennie. +' + M.leczy('strawa') + ' życia, bez bonusu, +1 sytości.',
        fn: () => {
          S.flags.miska72 = dzien();
          M.meal('strawa');
          save();
          const d2 = open(n.name);
          say(d2, n.name, n.type, 'Jedz, póki gorące. Jutro też coś w kotle będzie.');
          progress('Dziękuję', () => Materialy66.wroc(n));
        } },
      { text: 'Rozbiję tu obóz.', meta: 'Przy ognisku Radosza nikt nie napada.', fn: () => { closeDialog(); panel('camp'); } },
      { text: 'Do widzenia.', fn: koniec },
    ]);
  }
  Hooks.wrap('talk', function (next, n = null) {
    if (!S || !S.prologue || !S.prologue.done || S.map !== 'tower' || !canAct() || tutorialLock() || fighting() || asMaster()) return next(n);
    const a = hero(), obok = (x) => Math.abs(x.x - a.x) + Math.abs(x.y - a.y) <= 1;
    const kto = n && n.id ? n : map().npcs.find(obok);
    if (!kto || kto.id !== ID || !obok(kto) || $('dialog').open) return next(n);
    const etap = S.flags.zupa72;
    log('Rozmowa: ' + kto.name);
    return !etap ? pierwsza(kto) : etap === 'koniec' ? przyjaciel(kto) : czeka(kto, etap);
  });

  // Potrawa ugotowana przy ognisku Radosza kończy etap. Gdzie indziej to zwykłe gotowanie.
  const _cook = M.cook;
  M.cook = function (id, ile) {
    const liczySie = DANIE[S.flags.zupa72] === id && przyOgnisku(), trucizna = F.fs().poison;
    const nie = _cook(id, ile);
    if (!nie && liczySie) smak(id, F.fs().poison !== trucizna);
    return nie;
  };

  /* ── Dziennik, EXP, znacznik nad głową ─────────────────────────── */
  Zadania.DEF.zupa72 = {
    tytul: 'Zupa dla strażnicy', kto: 'Radosz, strażnik traktu', gdzie: 'Leśna strażnica', slawa: 0,
    etap: (st) => (st.flags && st.flags.zupa72) || null,
    etapy: {
      zupa: { t: 'Zbierz w lesie 4 grzyby i 2 warzywa i ugotuj z Radoszem zupę przy jego ognisku.', wpis: 'Radosz od trzech dni je suchary. Obiecałeś przynieść coś do garnka.', znak: 'tower' },
      gulasz: { t: 'Zdobądź 3 porcje mięsa i 2 warzywa i ugotuj z Radoszem gulasz przy jego ognisku.', wpis: 'Zupa się udała. Radosz chce jeszcze gulaszu, takiego jak u kasztelana.', znak: 'tower' },
      koniec: { t: 'Radosz najedzony. Pod wieżą możesz bezpiecznie nocować i raz dziennie dostaniesz miskę strawy.', wpis: 'Ugotowałeś gulasz. Radosz dał ci pęknięty kapalin i miejsce przy ogniu.', koniec: true },
    },
  };
  Exp67.KAMIENIE.push(
    ['zupa72', 20, 'zupa dla Radosza', (st) => ['gulasz', 'koniec'].includes(st.flags.zupa72)],
    ['gulasz72', 40, 'gulasz dla Radosza', (st) => st.flags.zupa72 === 'koniec'],
  );
  Ruch59.AKTYWNI[ID] = [/Radosz/, true];

  /* ── Stare zapisy: imię strażnika i zbiory w lesie przy wieży ──── */
  Hooks.wrap('upgradeState33', function (next, st) {
    const r = next(st), m = st && st.maps && st.maps.tower;
    if (!m || !st.flags) return r;
    const n = m.npcs.find((x) => x.id === ID);
    if (n) n.name = IMIE;
    if (!st.flags.las72) {
      st.flags.las72 = 1;
      m.forage43 = m.forage43 || [];
      for (const [k, ile] of [['shroom', 5], ['veg', 4]]) for (let i = 0; i < ile; i++) {
        const p = F.randomTile(m, false);
        if (p) m.forage43.push({ x: p.x, y: p.y, k, used: null });
      }
    }
    return r;
  });

  window.Radosz72 = { przyOgnisku, DANIE };
})();
