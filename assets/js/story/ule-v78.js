'use strict';
/* ule-v78.js — „Ule Marty” (M9, design/MISJE-WSI.md, sekcja 5): kto rozbija ule za chatą zielarki.
 * Ślad prowadzi od Marty przez Marysię do młyna: Olek w dzień kręci się po wsi, a od 20:00 do 6:00 śpi w szopie Rocha.
 * Gracz decyduje o jego losie: odpracuje u Marty, praca za dziesięć monet gracza albo praca w młynie (tylko gdy młyn chodzi).
 * Skutki: 'praca' → Marta sprzedaje flaszki i wywary o 2 monety taniej (mikstury-v53.js), 'mlyn' → co 3 dni worek owsa od Rocha.
 * Stan: S.flags.ule78 = null → 'szukaj' → 'szopa' → 'raport' → 'koniec'; S.flags.olek78 = 'kara' | 'praca' | 'mlyn';
 *       S.misje78.worekDzien = dzień ostatniego worka. */
(() => {
  const M = window.Misje78;
  const OLEK = { id: 'olek', name: 'Olek', type: 9 };
  const OKUP = 10, WOREK = 3, CO_ILE = 3, TANIEJ = 2;
  const PRZY_WSI = [3, 16], PRZY_SZOPIE = [19, 9], PRZY_ULACH = [7, 12], PRZY_WORKACH = [15, 12];
  const stan = () => S.flags.ule78;
  const noc = () => { const h = (S.minutes % 1440) / 60; return h >= 20 || h < 6; };

  /* ── Gdzie jest Olek ───────────────────────────────────────────── */
  function miejsce() {
    if (S.flags.olek78 === 'mlyn') return ['mill', ...PRZY_WORKACH];
    if (S.flags.olek78) return ['village', ...V41.przenies(...PRZY_ULACH)];
    if (stan() === 'szopa' && noc()) return ['mill', ...PRZY_SZOPIE];
    return ['village', ...V41.przenies(...PRZY_WSI)];
  }
  M.pilnuj(() => {
    if (!stan()) return false; // przed zadaniem Olek chodzi po wsi po staremu
    const [mapa, x, y] = miejsce(), klucz = mapa + x + ',' + y, d = M.dane();
    if (d.olek === klucz && S.maps[mapa].npcs.some((n) => n.id === 'olek')) return false;
    d.olek = klucz;
    for (const id of ['village', 'mill']) M.usunNpc(id, 'olek');
    M.postawNpc(mapa, OLEK, x, y);
    return true;
  });

  /* ── Marta ─────────────────────────────────────────────────────── */
  function zlecenie(n) {
    const o = M.okno(n);
    o.m('Mam. Ktoś rozbija mi ule za chatą. Trzeci raz w tym miesiącu. Dwa roje poszły w las.');
    o.m('Marysia chodzi rano po zioła, może coś widziała. Mnie mówi tylko to, czego się boi nie powiedzieć.');
    o.wybor([
      { text: 'Znajdę go.', fn: () => {
        M.etap('ule78', 'szukaj');
        const d = M.okno(n);
        d.m('Tylko go nie zabijaj. Chcę mu najpierw coś powiedzieć.');
        d.koniec();
      } },
      { text: 'Nie mam czasu.', fn: () => Materialy66.wroc(n) },
    ]);
  }
  const RAPORT = {
    kara: ['Ty łobuzie! Dwa roje przez ciebie poszły!', 'Odpracujesz. Trzy tygodnie przy ulach, za strawę. Później pogadamy.'],
    praca: ['Dziesięć monet za szkody i chłopak do roboty? Niech ci będzie.', 'Chudy jak patyk. Najpierw zje, potem popracuje. A ty bierz u mnie flaszki taniej.'],
    mlyn: ['Do młyna, mówisz? Roch go utuczy. I dobrze, byle daleko od moich pszczół.', 'Roje złapię nowe, a chłopaka by nie było skąd wziąć.'],
  };
  function nagroda() {
    const P = Mikstury53.P(), k = ['hp', 'sta'].find((x) => P[x].q < 1);
    if (k) {
      P[k] = { q: 1, l: Mikstury53.maxL(k, 1) };
      log('Od Marty: ' + Mikstury53.NAZWA[k].toLowerCase() + ', dobra, pełna. Wisi już przy pasie.', 'heal');
    } else {
      S.p.gold += 15;
      log('Marta płaci 15 monet, bo lepsze flaszki już masz.', 'heal');
    }
  }
  function raport(n) {
    const o = M.okno(n), los = S.flags.olek78;
    o.ja(los === 'kara' ? 'To Olek rozbijał ule. Przyprowadziłem go.' : 'To Olek. Był głodny, nie zły. ' + (los === 'praca' ? 'Weź go do roboty, a za szkody zapłacę.' : 'Znalazłem mu pracę w młynie.'));
    for (const t of RAPORT[los]) o.m(t);
    nagroda();
    M.etap('ule78', 'koniec');
    o.koniec();
  }
  M.dodaj('c0', {
    rozmowa: (n) => (stan() === 'raport' ? (raport(n), true) : false),
    opcje: (n) => (!stan() ? [{ text: 'Masz jakąś robotę?', fn: () => zlecenie(n) }] : []),
  });

  /* ── Tropy: Marysia, Roch, Zosia ───────────────────────────────── */
  const pyta = (text, kwestie, dalej) => (n) => (stan() !== 'szukaj' ? [] : [{ text, fn: () => {
    const o = M.okno(n);
    for (const t of kwestie) o.m(t);
    if (dalej) M.etap('ule78', 'szopa');
    o.koniec();
  } }]);
  M.dodaj('marysia', { opcje: pyta('Widziałaś kogoś przy ulach?', ['Nie widziałam. Ale rano w krzakach za młynem leżały puste plastry. Ktoś je tam wyjadał.', 'Nie mów Marcie, że tam chodzę. Ma mnie za śpiocha.']) });
  M.dodaj('miller', { opcje: pyta('Kręci się tu ktoś obcy?', ['Jakiś chudzielec śpi w mojej szopie. Myślałem, że to kot.', 'Przychodzi, jak się ściemni, a rano już go nie ma. Nic nie ukradł, to nie gonię.'], true) });
  M.dodaj('zosia', { opcje: pyta('Kręci się ktoś przy młynie?', ['U nas w szopie ktoś śpi. Ojciec mówi, że kot, ale koty nie zostawiają butów pod drzwiami.', 'Przychodzi po zmroku. Proszę, nie rób mu krzywdy.'], true) });

  /* ── Olek ──────────────────────────────────────────────────────── */
  function rozstrzygnij(n, los, kwestie) {
    if (los === 'praca') S.p.gold -= OKUP;
    S.flags.olek78 = los;
    Zadania.przydomek(los === 'kara' ? 'srogi' : 'litosciwy');
    if (los === 'praca') log('Odkładasz ' + M.monety(OKUP) + ' na szkody Marty.', 'info');
    if (los === 'mlyn') M.dane().worekDzien = M.dzien();
    M.etap('ule78', 'raport');
    const o = M.okno(n);
    for (const [kto, t] of kwestie) o[kto](t);
    o.koniec();
  }
  function wSzopie(n) {
    const o = M.okno(n), mlyn = Mlyn78.chodzi();
    o.p('W szopie, na pustych workach, leży chudy chłopak. Palce ma lepkie od miodu.');
    o.m('Ja nic nie… Miodu chciałem, panie. Od trzech dni nic nie jadłem.');
    o.m('Ojciec mnie wygnał po żniwach, bo nie było czym nas karmić. Nie bij.');
    o.wybor([
      { text: 'Pójdziesz ze mną do Marty.', meta: 'Odpracuje szkody.', fn: () => rozstrzygnij(n, 'kara', [['m', 'Nie! Ona mnie zamieni w ropuchę!'], ['ja', 'Nie zamieni. Ale odpracujesz, co zepsułeś.']]) },
      { text: 'Zapłacę za szkody, a Marta da ci pracę.', meta: 'Koszt: ' + M.monety(OKUP) + '.', disabled: S.p.gold < OKUP, fn: () => rozstrzygnij(n, 'praca', [['m', 'Naprawdę? Dlaczego?'], ['ja', 'Bo głodny człowiek robi głupoty. Idź do niej rano, ja ją uprzedzę.']]) },
      { text: 'Roch potrzebuje rąk do worków.', meta: mlyn ? 'Olek zostanie w młynie.' : 'Młyn stoi, Roch nie ma teraz pracy.', disabled: !mlyn, fn: () => rozstrzygnij(n, 'mlyn', [['m', 'Do młyna? Tam zawsze jest chleb!'], ['ja', 'I worki po sto funtów. Pogadam z Rochem.']]) },
      { text: 'Jeszcze się zastanowię.', fn: M.koniec },
    ]);
  }
  M.dodaj('olek', {
    rozmowa: (n) => (stan() === 'szopa' && S.map === 'mill' ? (wSzopie(n), true) : false),
    tekst: () => ({ kara: 'Jeszcze dwa tygodnie. Pszczoły już mnie prawie nie żądlą.', praca: 'Ten chleb jest pyszny. Dziękuję, że się za mną wstawiłeś.', mlyn: 'Noszę worki i jem chleb. Roch mówi, że do wiosny będę miał bary.' }[S.flags.olek78]),
  });

  /* ── Skutki ────────────────────────────────────────────────────── */
  M.dodaj('miller', {
    opcje: (n) => (S.flags.olek78 !== 'mlyn' || stan() !== 'koniec' || M.dzien() < M.dane().worekDzien + CO_ILE ? [] : [{ text: 'Jak się sprawuje Olek?', fn: () => {
      M.dane().worekDzien = M.dzien();
      M.jedzenie('owies', WOREK);
      log('Roch daje Ci worek owsa za Olka: ×' + WOREK + '.', 'heal');
      save();
      const o = M.okno(n);
      o.m('Je za dwóch, ale nosi za trzech. Weź worek owsa, należy ci się za tego chłopaka.');
      o.m('Zajrzyj za parę dni, znowu coś odłożę.');
      o.koniec();
    } }]),
  });
  // Ceny u Marty: tabela z mikstury-v53.js, obniżona po zapłaceniu za szkody.
  const C = Mikstury53.CENA, PELNE = { flaszka: [...C.flaszka], boost: [...C.boost] };
  M.pilnuj(() => {
    const mniej = S.flags.olek78 === 'praca' && stan() === 'koniec' ? TANIEJ : 0;
    for (const k of ['flaszka', 'boost']) PELNE[k].forEach((c, i) => { C[k][i] = Math.max(0, c - mniej); });
    return false;
  });

  /* ── Dziennik i EXP ────────────────────────────────────────────── */
  const WPIS = { kara: 'Olek odpracowuje szkody przy ulach Marty.', praca: 'Zapłaciłeś za szkody, a Olek dostał pracę u Marty.', mlyn: 'Olek nosi worki w młynie u Rocha.' };
  Zadania.DEF.ule78 = {
    tytul: 'Ule Marty', kto: 'Marta, zielarka', gdzie: 'Brzeziny', slawa: 3, etap: (st) => (st.flags && st.flags.ule78) || null,
    etapy: {
      szukaj: { t: 'Popytaj, kto rozbija ule: najpierw Marysię, potem ludzi z młyna.', wpis: 'Ktoś rozbija ule za chatą zielarki.', znak: 'village' },
      szopa: { t: 'Zajrzyj po zmroku do szopy przy młynie. Ktoś tam nocuje między 20:00 a 6:00.', wpis: 'W szopie przy młynie nocuje ktoś obcy.', znak: 'mill', cel: { map: 'mill', x: PRZY_SZOPIE[0], y: PRZY_SZOPIE[1] } },
      raport: { t: 'Wróć do Marty i powiedz jej, kto rozbijał ule.', wpis: 'Ule rozbijał Olek, głodny chłopak wygnany z domu.', znak: 'village' },
      koniec: { t: (st) => WPIS[st.flags.olek78] || '', wpis: 'Nikt już nie rusza uli Marty.', koniec: true },
    },
  };
  Exp67.KAMIENIE.push(['ule78', 40, 'ule Marty', (st) => st.flags.ule78 === 'koniec']);
  Ruch59.AKTYWNI.marysia = [/Marysi/, false];
  Ruch59.AKTYWNI.olek = [/nocuje/, false];

  window.Ule78 = { miejsce };
})();
