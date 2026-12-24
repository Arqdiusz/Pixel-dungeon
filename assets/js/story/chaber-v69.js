'use strict';
/* chaber-v69.js — Chaber je (v69.0, design/MISJE-WSI.md, sekcja 4) i zadanie Wojtka „Koń to nie wóz” (M5, pierwsza część).
 * Energia z karmienia wraca z czasem gry (addTime), nie od razu; w walce się zatrzymuje. Nowe karmienie zastępuje resztę
 * poprzedniego, trzeciego w tej samej dobie Chaber nie chce. Stan: S.karma69 = { co, zostalo, licz, dzien, ile }.
 *   co = ostatni pokarm, zostalo = energia, która jeszcze spłynie, licz = minuty od ostatniego punktu, ile = karmienia w dniu `dzien`.
 * Dla innych okien (obóz): Chaber69.nakarm(pokarm), dlaczegoNie(pokarm), pokarmy(), stan(), zaCzas(minuty). Bez własnego okna.
 * Zadanie: S.flags.kon69 = null → 'karm' (jabłka od Wojtka) → 'koniec'. Owies i dalszy ciąg dojdą z zadaniem o młynie (M4). */
(() => {
  const I = window.Items40, M = window.Meals44;
  const NA_DOBE = 2;
  // razem = cała energia, co = co ile minut punkt, co4 = biernik do kroniki
  const POKARM = {
    fruit: { razem: 6, co: 30, co4: 'owoce' },
    veggie: { razem: 8, co: 30, co4: 'warzywa' },
    owies: { razem: 12, co: 20, co4: 'owies' },
  };
  const ODRZUCA = { meat: 1, mushroom: 1 };

  I.FOOD.owies = ['Owies', 'Porcja dla konia. Chaber lubi go najbardziej.'];

  const dzien = () => Math.floor(S.minutes / 1440);
  const K = () => S.karma69 || (S.karma69 = { co: null, zostalo: 0, licz: 0, dzien: -1, ile: 0 });
  const dzis = () => (K().dzien === dzien() ? K().ile : 0);
  const godzin = (p) => (p.razem * p.co) / 60;

  /* ── Karmienie ─────────────────────────────────────────────────── */
  // Pusty tekst = można karmić, inaczej powód.
  function dlaczegoNie(k) {
    if (!S || asMaster()) return 'Teraz to koń pana Dobromira.';
    if (fighting()) return 'Nie w trakcie walki.';
    if (!I.horseNear()) return 'Chaber jest za daleko. Gwizdnij na niego.';
    if (!POKARM[k] && !ODRZUCA[k]) return 'Tego się koniowi nie daje.';
    if (!I.countFood(k)) return 'Nie masz tego przy sobie.';
    if (POKARM[k] && dzis() >= NA_DOBE) return 'Chaber odwraca łeb, na dziś jest syty.';
    return '';
  }
  // Zwraca pusty tekst po udanym karmieniu albo powód odmowy (jak inne czynności na karcie przedmiotu).
  function nakarm(k) {
    const nie = dlaczegoNie(k);
    if (nie) return nie;
    if (ODRZUCA[k]) return 'Chaber parska i odwraca łeb. Tego nie zje.';
    const p = POKARM[k], z = K(), reszta = z.zostalo, ile = dzis() + 1;
    I.takeFood(k, 1);
    Object.assign(z, { co: k, zostalo: p.razem, licz: 0, dzien: dzien(), ile });
    log('Chaber zjada ' + p.co4 + '. Przez ' + godzin(p) + ' godz. odzyska ' + p.razem + ' energii.' + (reszta ? ' Reszta z poprzedniego karmienia przepada.' : ''), 'heal');
    Exp67.raz('karmienie');
    if (S.flags.kon69 === 'karm') S.flags.kon69 = 'koniec';
    save();
    return '';
  }
  // Ile energii spłynie w ciągu n minut (podgląd odpoczynku), bez patrzenia na pełny pasek.
  function zaCzas(n) {
    const z = S.karma69;
    return z && z.zostalo ? Math.min(z.zostalo, Math.floor((z.licz + n) / POKARM[z.co].co)) : 0;
  }
  function plyn(n) {
    const z = S.karma69, h = S.p.horse;
    if (!z || !z.zostalo || !h || n <= 0) return;
    const e = zaCzas(n);
    z.licz += n - e * POKARM[z.co].co;
    z.zostalo -= e;
    h.power = Math.min(h.maxPower, h.power + e);
  }
  // Czas gry liczony z zegara, bo w podróży kilka kroków potrafi kosztować jedną minutę.
  Hooks.wrap('addTime', function (next, ...args) {
    const przed = S.minutes, walka = fighting(), r = next(...args);
    if (!walka) plyn(S.minutes - przed);
    return r;
  });
  const pokarmy = () => Object.entries(POKARM).map(([id, p]) => ({ id, nazwa: I.FOOD[id][0], razem: p.razem, godziny: godzin(p), masz: I.countFood(id), nie: dlaczegoNie(id) }));
  function stan() {
    const z = K(), p = POKARM[z.co], trwa = z.zostalo > 0;
    return { co: trwa ? z.co : null, zostalo: z.zostalo, minuty: trwa ? z.zostalo * p.co - z.licz : 0, dzis: dzis(), naDobe: NA_DOBE };
  }

  /* ── Karta jedzenia ────────────────────────────────────────────── */
  const opis = (k) => (POKARM[k] ? 'Dla Chabra: ' + POKARM[k].razem + ' energii w ciągu ' + godzin(POKARM[k]) + ' godz., poza walką. Najwyżej ' + NA_DOBE + ' karmienia na dobę.' : '');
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
      m('Masz tu trzy jabłka. Siły wrócą mu w drodze, nie od razu. I nie dawaj więcej niż dwa razy dziennie, bo i tak nie ruszy.');
      S.flags.kon69 = 'karm';
      jablka();
      Zadania.sync(S);
      save();
    } else m('Jabłka masz? To daj mu jedno. Koń nie wóz, na samym smarze nie pojedzie.');
    const nie = dlaczegoNie('fruit');
    choices(d, [
      { text: 'Daj Chabrowi jabłko.', meta: nie || 'Energia +6 w ciągu 3 godzin.', disabled: !!nie, fn: () => {
        nakarm('fruit');
        const d2 = open(n.name);
        say(d2, n.name, n.type, 'Widzisz, jak strzyże uszami? Teraz go nie poganiaj, a wieczorem poniesie cię dalej.');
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
    tytul: 'Koń to nie wóz', kto: 'Wojtek, stajenny', gdzie: 'Brzeziny', slawa: 0,
    etap: (st) => (st.flags && st.flags.kon69) || null,
    etapy: {
      karm: { t: 'Nakarm Chabra. Stań obok niego i wybierz owoce w Ekwipunku albo wróć do Wojtka.', wpis: 'Wojtek mówi, że Chaber jest za chudy. Dał Ci trzy jabłka.', znak: 'village' },
      koniec: { t: 'Chaber nakarmiony. Energia wraca mu w drodze.', wpis: 'Nakarmiłeś Chabra. Owoce i warzywa dają mu siły na kilka godzin.', koniec: true },
    },
  };
  Exp67.KAMIENIE.push(['kon69', 20, 'nakarmiony Chaber', (st) => st.flags.kon69 === 'koniec']);
  Ruch59.AKTYWNI[WOJTEK] = [/Wojtk|Wojtek/, true];

  window.Chaber69 = { POKARM, NA_DOBE, nakarm, dlaczegoNie, pokarmy, stan, zaCzas, opis };
})();
