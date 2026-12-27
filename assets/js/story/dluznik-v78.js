'use strict';
/* dluznik-v78.js — „Dłużnik Bogdana” (M11, design/MISJE-WSI.md, sekcja 5): Jakub Bednarz winien jest karczmarzowi trzydzieści monet.
 * Siłą: walka z Jakubem, a potem Jakub nie rozmawia z graczem i koło do wozu robi drożej Gniewosz (woz-v78.js).
 * Robotą: beczki dla młyna (gdy młyn chodzi) albo koło dla Wojciecha (w trakcie „Wozu Wojciecha”). Po trzech dniach płaci pierwszą ratę.
 * Stan: S.flags.dluznik78 = null → 'jakub' → 'oddaj' albo 'raty' → 'koniec'; S.flags.jakub78 = 'sila' | 'robota'; S.misje78.ratyDzien. */
(() => {
  const M = window.Misje78;
  const DLUG = 30, FATYGA = 5, DNI = 3, NPC = { id: 'jakub', name: 'Jakub Bednarz', type: 9 }, WROG = 'jakub78';
  // Kolejność TYPES jest w zapisach, więc nowe typy tylko na końcu listy skryptów z wrogami.
  const TYP = TYPES.push({
    name: 'Jakub Bednarz', level: 1, hp: 12, sta: 20, cost: 6, d: [2, 3], range: 1, color: '#8a6a48', ludzik: 'jakub', portret: 1, special: 'Zamach pobijakiem', opis: 'Macha na odlew, jakby nabijał obręcz na beczkę.', exp: 6,
    lup: { gold: [0, 0], gear: 0, pool: [], potion: 0 },
  }) - 1;
  const stan = () => S.flags.dluznik78;
  const wies = () => S.maps.village;

  /* ── Bogdan ────────────────────────────────────────────────────── */
  function zlecenie(n) {
    const o = M.okno(n);
    o.m('Jakub Bednarz wisi mi trzydzieści monet. Piwo, nocleg, wszystko na kreskę. Od trzech miesięcy omija karczmę łukiem.');
    o.m('Pójdziesz do niego? Zapytaj po dobroci. A jak się nie da po dobroci, to po swojemu.');
    o.wybor([
      { text: 'Pójdę.', fn: () => {
        M.etap('dluznik78', 'jakub');
        const d = M.okno(n);
        d.m('Tylko mi nie podpalcie wsi. Karczma jest z drewna.');
        d.koniec();
      } },
      { text: 'To nie moja sprawa.', fn: () => Materialy66.wroc(n) },
    ]);
  }
  function rozliczenie(n) {
    const o = M.okno(n);
    if (stan() === 'oddaj') {
      M.zabierz('dlug78');
      S.p.gold += FATYGA;
      o.m('Trzydzieści, co do grosza. Nie pytam, skąd masz siniaka.');
      o.m('Pięć monet za fatygę. Szkoda chłopa, ale dług to dług.');
      log('Bogdan płaci ' + M.monety(FATYGA) + ' za fatygę.', 'heal');
    } else {
      o.m('Jakub był tu wczoraj i oddał dziesięć monet. Resztę da w ratach, bo ma wreszcie robotę. To twoja sprawka?');
      o.ja('Moja.');
      o.m('No to jedna miska na koszt karczmy. Siadaj.');
      if (S.p.hp < total('hp', S.p)) Meals44.meal('strawa');
    }
    M.etap('dluznik78', 'koniec');
    o.koniec();
  }
  M.dodaj('bogdan', {
    rozmowa: (n) => ((stan() === 'oddaj' && M.ma('dlug78')) || (stan() === 'raty' && M.dzien() >= M.dane().ratyDzien + DNI) ? (rozliczenie(n), true) : false),
    tekst: () => (Mlyn78.chodzi() ? 'Jest mąka, jest chleb, jest i strawa taniej. Tak się prowadzi karczmę.' : null),
    opcje: (n) => (!stan() ? [{ text: 'Ponuro tu dzisiaj. Co się dzieje?', fn: () => zlecenie(n) }] : []),
  });

  /* ── Jakub ─────────────────────────────────────────────────────── */
  function robota(n, kwestie) {
    S.flags.jakub78 = 'robota';
    M.dane().ratyDzien = M.dzien();
    Zadania.przydomek('litosciwy');
    M.etap('dluznik78', 'raty');
    const o = M.okno(n);
    for (const t of kwestie) o.m(t);
    return o;
  }
  function sila(n) {
    const m = wies(), { x, y } = n;
    M.usunNpc('village', 'jakub');
    m.enemies = m.enemies.filter((e) => e.id !== WROG);
    const e = M.postawWroga('village', WROG, TYP, x, y, { sztywny: true });
    closeDialog();
    startCombat([e.id], 'Jakub łapie za pobijak.', true);
  }
  function odlug(n) {
    const o = M.okno(n), mlyn = Mlyn78.chodzi(), kolo = Woz78.trzebaKola();
    o.m('Bogdan cię przysłał? Nie mam. Od żniw nikt nie kupił ode mnie ani jednej beczki.');
    o.m('Gdybym miał robotę, oddałbym wszystko co do grosza.');
    o.wybor([
      { text: 'Młyn znowu miele. Roch potrzebuje beczek na mąkę.', meta: mlyn ? '' : 'Na razie młyn stoi.', disabled: !mlyn, fn: () =>
        robota(n, ['Na mąkę? To dębowe, suche, z ciasnym wiekiem. Zaraz idę do niego!', 'Powiedz Bogdanowi, że za trzy dni będzie pierwsza rata.']).koniec() },
      { text: 'Kupiec Wojciech potrzebuje koła do wozu.', meta: kolo ? 'Jakub zrobi je od ręki.' : 'Nikt o koło teraz nie pyta.', disabled: !kolo, fn: () => {
        const o2 = robota(n, ['Koło? Umiem giąć drewno jak nikt tutaj. Mam nawet jedno na ukończeniu.', 'Bierz. Za ciebie nic nie policzę, z kupcem sam się rozliczę. A Bogdan dostanie ratę za trzy dni.']);
        Woz78.maszKolo();
        o2.koniec();
      } },
      { text: 'Oddasz dziś albo wyniosę z chaty, co się da.', meta: 'Walka z Jakubem.', fn: () => sila(n) },
      { text: 'Wrócę do tego.', fn: M.koniec },
    ]);
  }
  Hooks.wrap('defeat', function (next, e) {
    const r = next(e);
    if (e.id === WROG && stan() === 'jakub') {
      S.flags.jakub78 = 'sila';
      Zadania.przydomek('srogi');
      log('Jakub siada na ziemi i rzuca Ci pod nogi sakiewkę: „Bierz. I nie pokazuj mi się więcej”.', 'scene');
      M.daj('dlug78', 'Sakiewka Jakuba', 'Trzydzieści monet, które Jakub winien jest Bogdanowi. Policzone dwa razy.');
      M.etap('dluznik78', 'oddaj');
    }
    return r;
  });
  // Po walce (wygranej albo przerwanej) Jakub wraca na swoje miejsce.
  M.pilnuj(() => {
    const m = wies(), wrog = m.enemies.some((e) => e.id === WROG);
    if (!wrog && (!stan() || m.npcs.some((n) => n.id === 'jakub'))) return false;
    if (wrog) m.enemies = m.enemies.filter((e) => e.id !== WROG);
    if (!m.npcs.some((n) => n.id === 'jakub')) M.postawNpc('village', NPC, ...V41.przenies(11, 22));
    return true;
  });
  M.dodaj('jakub', {
    rozmowa(n) {
      if (S.flags.jakub78 !== 'sila') return false;
      const o = M.okno(n);
      o.p('Jakub spluwa pod nogi i wraca do swoich klepek.');
      o.koniec('Odejdź');
      return true;
    },
    tekst: () => (S.flags.jakub78 === 'robota' ? 'Robota jest, to i człowiek prosto chodzi. Dziękuję.' : null),
    opcje: (n) => [
      ...(stan() === 'jakub' ? [{ text: 'Bogdan pyta o trzydzieści monet.', fn: () => odlug(n) }] : []),
      ...Woz78.opcjeJakuba(n),
    ],
  });

  /* ── Dziennik i EXP ────────────────────────────────────────────── */
  Zadania.DEF.dluznik78 = {
    tytul: 'Dłużnik Bogdana', kto: 'Bogdan, karczmarz', gdzie: 'Brzezina', slawa: 2, etap: (st) => (st.flags && st.flags.dluznik78) || null,
    etapy: {
      jakub: { t: 'Pogadaj z Jakubem Bednarzem o długu. Możesz odebrać go siłą albo znaleźć mu robotę: w młynie lub przy wozie kupca.', wpis: 'Jakub Bednarz winien jest karczmarzowi trzydzieści monet.', znak: 'village' },
      oddaj: { t: 'Zanieś Bogdanowi sakiewkę z pieniędzmi.', wpis: 'Odebrałeś dług siłą.', znak: 'village' },
      raty: { t: (st) => 'Jakub ma robotę. ' + (Math.floor(st.minutes / 1440) < st.misje78.ratyDzien + DNI ? 'Za trzy dni od umowy zapłaci pierwszą ratę.' : 'Zajrzyj do Bogdana i spytaj o ratę.'), wpis: 'Znalazłeś Jakubowi robotę. Odda dług w ratach.', znak: 'village' },
      koniec: { t: (st) => (st.flags.jakub78 === 'sila' ? 'Dług odebrany siłą. Jakub już się do Ciebie nie odezwie.' : 'Jakub pracuje i spłaca dług.'), wpis: 'Bogdan jest zadowolony.', koniec: true },
    },
  };
  Exp67.KAMIENIE.push(['dluznik78', 30, 'dłużnik Bogdana', (st) => st.flags.dluznik78 === 'koniec']);
  Ruch59.AKTYWNI.jakub = [/Jakub/, false];

  window.Dluznik78 = { TYP };
})();
