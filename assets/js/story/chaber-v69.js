'use strict';
/* chaber-v69.js — Chaber je (v69.0, design/MISJE-WSI.md, sekcja 4) i zadanie Wojtka „Koń to nie wóz” (M5, pierwsza część).
 * v88: energia z karmienia wraca od razu, bez limitu na dobę; w walce karmić nie można. Stare S.karma69 nieużywane.
 * Dla innych okien (obóz): Chaber69.nakarm(pokarm), dlaczegoNie(pokarm), pokarmy(), stan(), zaCzas(minuty). Bez własnego okna.
 * Zadanie: S.flags.kon69 = null → 'karm' (jabłka od Wojtka) → 'koniec'. Owies i dalszy ciąg dojdą z zadaniem o młynie (M4). */
(() => {
  const I = window.Items40, M = window.Meals44;
  // v88 (zgoda Arka 25.12): energia wraca od razu, bez limitu karmień na dobę. W walce karmić nie można.
  // razem = energia od razu, co4 = biernik do kroniki
  const POKARM = {
    fruit: { razem: 4, co4: 'owoce' },
    veggie: { razem: 6, co4: 'warzywa' },
    owies: { razem: 12, co4: 'owies' },
  };
  const ODRZUCA = { meat: 1, mushroom: 1 };

  I.FOOD.owies = ['Owies', 'Porcja dla konia. Chaber lubi go najbardziej.'];

  /* ── Karmienie ─────────────────────────────────────────────────── */
  // Pusty tekst = można karmić, inaczej powód.
  function dlaczegoNie(k) {
    if (!S || asMaster()) return 'Teraz to koń pana Dobromira.';
    if (fighting()) return 'Nie w trakcie walki.';
    if (!I.horseNear()) return 'Chaber jest za daleko. Zagwiżdż na niego.';
    if (!POKARM[k] && !ODRZUCA[k]) return 'Tego się koniowi nie daje.';
    if (!I.countFood(k)) return 'Nie masz tego przy sobie.';
    if (POKARM[k] && S.p.horse.power >= S.p.horse.maxPower) return 'Chaber jest wypoczęty, nie chce jeść.';
    return '';
  }
  // Zwraca pusty tekst po udanym karmieniu albo powód odmowy (jak inne czynności na karcie przedmiotu).
  function nakarm(k) {
    const nie = dlaczegoNie(k);
    if (nie) return nie;
    if (ODRZUCA[k]) return 'Chaber parska i odwraca łeb. Tego nie zje.';
    const p = POKARM[k], h = S.p.horse, przed = h.power;
    I.takeFood(k, 1);
    h.power = Math.min(h.maxPower, h.power + p.razem);
    log('Chaber zjada ' + p.co4 + '. Energia +' + (h.power - przed) + '.', 'heal');
    Exp67.raz('karmienie');
    if (S.flags.kon69 === 'karm') S.flags.kon69 = 'koniec';
    save();
    return '';
  }
  // Zgodność z oknem obozu: pasza już nie spływa z czasem.
  const zaCzas = () => 0;
  const pokarmy = () => Object.entries(POKARM).map(([id, p]) => ({ id, nazwa: I.FOOD[id][0], razem: p.razem, masz: I.countFood(id), nie: dlaczegoNie(id) }));
  const stan = () => ({ co: null, zostalo: 0, minuty: 0 });

  /* ── Karta jedzenia ────────────────────────────────────────────── */
  const opis = (k) => (POKARM[k] ? 'Dla Chabra: +' + POKARM[k].razem + ' energii od razu, poza walką.' : '');
  const _info = M.foodInfo;
  M.foodInfo = (k) => (k === 'owies' ? opis(k) : [_info(k), opis(k)].filter(Boolean).join(' '));
  Hooks.wrap('PrzedmiotAkcje', function (next, it, ctx) {
    const l = next(it, ctx);
    if (it.kind !== 'food' || (!POKARM[it.food] && !ODRZUCA[it.food]) || !ctx || (ctx.from !== 'bag' && ctx.from !== 'juki') || fighting() || asMaster()) return l;
    return [...l, ['Nakarm Chabra', () => nakarm(it.food)]];
  });

  /* ── Zadanie „Koń to nie wóz” ──────────────────────────────────── */
  const WOJTEK = 'c2';
  const jablka = () => {
    const n = 3 - I.addFood('fruit', 3);
    if (n) { map().drops.push({ x: hero().x, y: hero().y, item: I.foodItem('fruit', n) }); log('Brak miejsca na owoce, część leży u Twoich stóp.', 'miss'); }
  };
  function rozmowa(n) {
    const m = (t) => say(d, n.name, n.type, t), ja = (t) => say(d, 'Giermek', -1, t);
    const d = open(n.name);
    if (!S.flags.kon69) {
      m('To Chaber? Rycerski koń, a chudy jak szkapa z młyna. Czym go karmisz?');
      ja('Tym, co sam znajdę.');
      m('Jabłko zje, marchew zje. Najlepszy byłby owies, ale młyn stoi.');
      m('Masz tu trzy jabłka. Każde doda mu trochę sił, a owies doda najwięcej.');
      S.flags.kon69 = 'karm';
      jablka();
      Zadania.sync(S);
      save();
    } else m('Jabłka masz? To daj mu jedno. Koń nie wóz, na samym smarze nie pojedzie.');
    const nie = dlaczegoNie('fruit');
    choices(d, [
      { text: 'Daj Chabrowi jabłko.', meta: nie || 'Energia +' + POKARM.fruit.razem + ' od razu.', disabled: !!nie, fn: () => {
        nakarm('fruit');
        const d2 = open(n.name);
        say(d2, n.name, n.type, 'Widzisz, jak strzyże uszami? Od razu mu lepiej. Tylko go nie zajeżdżaj.');
        progress('Zakończ rozmowę', () => { closeDialog(); render(); });
      } },
      { text: 'Nakarmię go później.', fn: () => { closeDialog(); render(); } },
    ]);
  }
  Hooks.wrap('talk', function (next, n = null) {
    if (!S || !S.prologue || !S.prologue.done || !canAct() || tutorialLock() || fighting() || S.flags.kon69 === 'koniec') return next(n);
    const a = hero(), obok = (x) => Math.abs(x.x - a.x) + Math.abs(x.y - a.y) <= 1;
    const kto = n && n.id ? n : map().npcs.find(obok);
    return kto && kto.id === WOJTEK && obok(kto) ? rozmowa(kto) : next(n);
  });
  Zadania.DEF.kon69 = {
    tytul: 'Koń to nie wóz', kto: 'Wojtek, stajenny', gdzie: 'Brzezina', slawa: 0,
    etap: (st) => (st.flags && st.flags.kon69) || null,
    etapy: {
      karm: { t: 'Nakarm Chabra. Stań obok niego i wybierz owoce w Ekwipunku albo wróć do Wojtka.', wpis: 'Wojtek mówi, że Chaber jest za chudy. Dał Ci trzy jabłka.', znak: 'village' },
      koniec: { t: 'Chaber nakarmiony.', wpis: 'Nakarmiłeś Chabra. Owoce, warzywa i owies od razu dodają mu sił.', koniec: true },
    },
  };
  Exp67.KAMIENIE.push(['kon69', 20, 'nakarmiony Chaber', (st) => st.flags.kon69 === 'koniec']);
  Ruch59.AKTYWNI[WOJTEK] = [/Wojtk|Wojtek/, true];

  window.Chaber69 = { POKARM, nakarm, dlaczegoNie, pokarmy, stan, zaCzas, opis };
})();
