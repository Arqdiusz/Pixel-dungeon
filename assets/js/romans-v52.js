/* romans-v52.js — romans z Jagną (R1–R4) i obiad u Bogny (v52.0, opcja w linii „Rodzina z łaźni”).
 * Teksty: design/DIALOGI-RODZINA-2.md (R1–R4) i design/BOGNA-WIECZERZA.md (zaakceptowane 9.12.2026).
 * Nowe teksty spoza tych plików (rozmowy z Jagną, krótkie kwestie) są w design/UWAGI-TEKST.md do oceny.
 * Zażyłość Jagny (0–10, ukryta): prawda w kroku 2 +2, wpis 4c +2/+1, grób 6b +2, rozmowa z Jagną raz dziennie +1 (4 razy).
 * R1 przy zażyłości ≥ 6 po scenie 4c; R2 dzień później (odmowa: wraca po 3 dniach); R3 po obietnicy; R4 u Bogny dzień po R3.
 * Obiad u Bogny: dzień po 4d albo po 6a, zaufanie ≥ 3, bez R3. Noc → Dorota zaczepia po 5 dniach przy łaźni,
 * a bez uciszenia Jagna dowiaduje się po tygodniu. Sceny nocne bez dosłowności, z przyciemnieniem ekranu.
 * v55.0: R5 (Jagna zostaje w Brzezinach), wieczory z Jagną, Bogna po tygodniu; teksty w design/DIALOGI-ROMANS-DALEJ.md.
 * Stan: pola w S.flags.rodz (lista w POLA), migracja w upgradeState33. */
(() => {
  'use strict';
  const N = { bogna: 'Bogna, gospodyni łaźni', jagna: 'Jagna, córka Bogny', dorota: 'Dorota, łaziebna' };
  const G = 'Giermek', PROG = 6, ROZMOWY = 4, ZAPLATA = 10;
  // rozmowyJ, rozmowaJDzien: rozmowy dzienne; rEtap 0–4 (R1–R4 za nami), rDzien, rOdl (dzień, po którym scena wraca),
  // obietnica, romans (0, 1 noc, −1 zamknięty), r4Wybor; obiad (0/1), obiadOdl, bognaWpisDzien, bognaNoc (0/1 noc/2 odmowa),
  // bognaNocDzien, dorota (0 nie wie, 1 wie, 2 uciszona, 3 sprawa wyszła), dorotaScena, dorotaDzien, dorotaBogna,
  // tajemnica (0/1 Dorota wie/2 dwie tajemnice), tajWygasla, jagnaWie, jagnaGniew, ciszaBogny, ciszaJagny (dzień końca blokady)
  const POLA = { rozmowyJ: 0, rozmowaJDzien: -1, rEtap: 0, rDzien: -1, rOdl: -1, obietnica: 0, romans: 0, r4Wybor: null, obiad: 0, obiadOdl: -1, bognaWpisDzien: -1, bognaNoc: 0, bognaNocDzien: -1, dorota: 0, dorotaScena: 0, dorotaDzien: -1, dorotaBogna: 0, tajemnica: 0, tajWygasla: 0, jagnaWie: 0, jagnaGniew: 0, ciszaBogny: -1, ciszaJagny: -1, r4Niskie: 0, r4Tydzien: 0, wieczorDzien: -1, wieczory: 0 };
  function Z(st = S) {
    const r = Rodzina50.R(st);
    for (const [k, v] of Object.entries(POLA)) if (r[k] === undefined) r[k] = v;
    return r;
  }
  const s = (d, k, t) => say(d, N[k], 4, t);
  const g = (d, t) => say(d, G, -1, t);
  const dzien = () => Math.floor(S.minutes / 1440);
  const zaz = (r, n) => { r.zazylosc = Math.max(0, Math.min(10, r.zazylosc + n)); };
  const ufa = (r, n) => { r.zaufanieBogny = Math.max(0, r.zaufanieBogny + n); };
  const wpis = t => Zadania.dopisz('rodzina', t);
  const done = () => { save(); render(); };
  const fin = () => progress('Zakończ', () => { closeDialog(); done(); });
  const bye = { text: 'Do widzenia.', fn: closeDialog };

  /* ── Czas: wieczór i ranek ─────────────────────────────────────── */
  function doWieczora() { const m = S.minutes % 1440; addTime(m < 19 * 60 ? 20 * 60 - m : 60); }
  function doRana() { const m = S.minutes % 1440; addTime(m < 6 * 60 ? 6 * 60 - m : 1440 - m + 6 * 60); forceFullRecovery(); }
  // Przyciemnienie ekranu: zasłona (--zaslona z theme.css) pojawia się, w środku zmienia się czas, potem znika.
  function zaciemnij(wpol, potem) {
    closeDialog();
    const z = document.createElement('div');
    z.className = 'zaslona52';
    z.style.cssText = 'position:fixed;inset:0;z-index:9000;background:var(--zaslona);opacity:0;transition:opacity .9s ease;pointer-events:all';
    document.body.append(z);
    requestAnimationFrame(() => requestAnimationFrame(() => { z.style.opacity = '1'; }));
    setTimeout(() => {
      try { wpol(); } catch (e) { console.warn('[romans52]', e); }
      save(); render();
      z.style.opacity = '0';
      setTimeout(() => { z.remove(); if (potem) potem(); }, 950);
    }, 1700);
  }

  /* ── Warunki ───────────────────────────────────────────────────── */
  const ciszaJ = (r, dd) => dd < r.ciszaJagny;
  const ciszaB = (r, dd) => dd < r.ciszaBogny;
  const romansMozliwy = r => r.romans !== -1 && !r.jagnaGniew && r.jagnaWpis;
  function jagnaZnaPrawde(r, dd) {
    if (r.bognaNoc !== 1 || r.tajWygasla || r.jagnaWie) return false;
    if (r.dorotaScena) return r.dorota < 2 && dd - r.dorotaDzien >= 7;
    return dd - r.bognaNocDzien >= 12;
  }
  const dorotaGotowa = (r, dd) => r.bognaNoc === 1 && !r.tajWygasla && !r.dorotaScena && dd - r.bognaNocDzien >= 5;
  function obiadGotowy(r, dd) {
    if (r.obiad || r.bognaNoc || !r.wpisBogna || r.zaufanieBogny < 3 || dd <= r.obiadOdl) return false;
    return (r.bognaWpis && dd > r.bognaWpisDzien) || (r.grob === 'bogna' && r.grobEtap === 2);
  }
  // Sceny z rodzina-v50.js, które mają pierwszeństwo przed nowymi.
  const staraJagna = r => (r.wpisBogna && !r.jagnaWpis) || (r.grob === 'jagna' && !r.grobEtap);
  const staraBogna = (r, dd) => (r.grob === 'bogna' && r.grobEtap === 1 && dd > r.grobDzien) || (r.grob === 'jagna' && r.grobEtap === 1 && dd - r.grobDzien >= 5);

  /* ── Rozmowy z Jagną raz dziennie (zażyłość +1) ────────────────── */
  const ROZM = [
    d => {
      s(d, 'jagna', 'To twój koń stoi przy stajni?');
      g(d, 'Chaber. Był Dobromira, teraz jest mój. Chyba.');
      s(d, 'jagna', 'Chyba?');
      g(d, 'Słucha mnie, kiedy ma ochotę.');
      s(d, 'jagna', 'Jak mama. Ją też trzeba najpierw nakarmić, a dopiero potem o coś prosić.');
    },
    d => {
      s(d, 'jagna', 'Wiesz, ile wiader wody trzeba, żeby napełnić jedną balię? Dwadzieścia. Liczyłam.');
      g(d, 'Codziennie?');
      s(d, 'jagna', 'Codziennie, odkąd umiem unieść wiadro.');
      para(d, 'Jagna pokazuje Ci dłonie zaczerwienione od gorącej wody.');
      s(d, 'jagna', 'Tylko nie mów mamie, że się skarżyłam.');
    },
    d => {
      s(d, 'jagna', 'Opowiedz mi coś z drogi. Byle nie o bitwach, o bitwach opowiadają wszyscy.');
      g(d, 'Raz spaliśmy w stodole, w której ktoś trzymał kozę. Rano zjadła Dobromirowi popręg.');
      s(d, 'jagna', 'I co on na to?');
      g(d, 'Kupił ją. Mówił, że takiego charakteru szkoda na rosół.');
      para(d, 'Jagna śmieje się tak głośno, że Dorota wygląda zza pralni.');
    },
    d => {
      s(d, 'jagna', 'Zawsze to ja pytam. Ty o nic nie pytasz.');
      g(d, 'To o co mam zapytać?');
      s(d, 'jagna', 'Na przykład o to, czego chcę.');
      g(d, 'Czego chcesz?');
      s(d, 'jagna', 'Jeszcze nie wiem. Ale miło, że ktoś w końcu zapytał.');
    }
  ];
  function rozmowa() {
    const r = Z(), dd = dzien();
    if (r.rozmowyJ >= ROZMOWY || r.rozmowaJDzien >= dd) return;
    const d = open(N.jagna);
    ROZM[r.rozmowyJ](d);
    r.rozmowyJ++; r.rozmowaJDzien = dd; zaz(r, 1); save();
    fin();
  }

  /* ── Jagna: rozmowa ────────────────────────────────────────────── */
  function jagna(who) {
    const r = Z(), dd = dzien();
    if (jagnaZnaPrawde(r, dd)) return jagnaWie();
    if (r.jagnaGniew) { const d = open(who.name); s(d, 'jagna', 'Nie mam ci nic do powiedzenia.'); progress('Zakończ', closeDialog); return; }
    if (ciszaJ(r, dd)) { const d = open(who.name); s(d, 'jagna', 'Nie teraz. Daj mi trochę czasu.'); progress('Zakończ', closeDialog); return; }
    if (romansMozliwy(r) && r.zazylosc >= PROG) {
      if (r.rEtap === 0 && dd > r.rOdl) return r1();
      if (r.rEtap === 1 && dd > r.rDzien && dd > r.rOdl) return r2();
    }
    if (romansMozliwy(r) && r.romans === 1 && r.rEtap === 4 && dd - r.rDzien >= 2) return r5();
    const o = [];
    if (r.rozmowyJ < ROZMOWY && r.rozmowaJDzien < dd) o.push({ text: 'Porozmawiaj z nią chwilę.', fn: rozmowa });
    if (window.Przyslugi54) o.push(...Przyslugi54.opcje());   // v54: wstążka, pranie
    if (romansMozliwy(r) && r.rEtap === 2 && r.obietnica && dd > r.rDzien) o.push({ text: 'Przejdziemy się dalej niż do rzeki?', fn: r3 });
    if (zostaje(r) && dd - r.wieczorDzien >= 3) o.push({ text: 'Spędźmy razem wieczór.', meta: 'Do wieczora. Stamina pełna. Raz na trzy dni.', fn: wieczor });
    const d = open(who.name);
    s(d, 'jagna', zostaje(r) ? 'Wracaj cały. Ja tu będę.' : who.text || 'Matka mówi, że świat kończy się za młynem. Kiedyś sprawdzę, czy ma rację.');
    choices(d, [...o, bye]);
    log('Rozmowa: ' + who.name);
  }

  /* ── R1. Spacer nad rzeką ──────────────────────────────────────── */
  function r1() {
    const d = open(N.jagna);
    s(d, 'jagna', 'Wieczorem nad rzeką jest spokojnie. Chcesz się przejść?');
    choices(d, [
      { text: 'Chętnie.', meta: 'Spacer do wieczora.', fn: r1Scena },
      { text: 'Dziś nie mogę.', fn: () => { const r = Z(); r.rOdl = dzien(); save(); const d2 = open(N.jagna); s(d2, 'jagna', 'Jak chcesz. Zapytam innym razem.'); fin(); } }
    ]);
  }
  function r1Scena() {
    const r = Z(); if (r.rEtap >= 1) return;
    doWieczora(); r.rEtap = 1; r.rDzien = dzien(); save(); render();
    const d = open('Nad rzeką', 'scene');
    para(d, 'Rzeka jest niska, a woda niesie zapach dymu z łaźni.');
    s(d, 'jagna', 'Wiesz, że nigdy nie byłam dalej niż w Brzezinach?');
    g(d, 'A chciałabyś?');
    s(d, 'jagna', 'Chciałabym zobaczyć morze. Ktoś mi mówił, że woda tam nie ma końca.');
    s(d, 'jagna', 'A ty? Dokąd jedziesz, kiedy nie ma już rycerza?');
    g(d, 'Nie wiem. Przed chwilą wiedziałem tylko, dokąd jechał on.');
    s(d, 'jagna', 'To chyba dobry początek.');
    para(d, 'Idziecie dalej, aż zapada zmierzch.');
    fin();
  }

  /* ── R2. Rozmowa o wyjeździe ───────────────────────────────────── */
  function r2() {
    const d = open(N.jagna);
    s(d, 'jagna', 'Mama mówi, że beze mnie łaźnia by się rozsypała. A ja myślę, że rozsypałaby się nie łaźnia, tylko mama.');
    s(d, 'jagna', 'Czy ty… nie, nic.');
    g(d, 'Mów.');
    s(d, 'jagna', 'Czy zabrałbyś mnie na drogę? Nie teraz. Kiedyś.');
    const odp = (k, t) => () => {
      const r = Z(); if (r.rEtap !== 1) return;
      const dd = dzien();
      if (k === 1) { r.rEtap = 2; r.rDzien = dd; r.obietnica = 1; zaz(r, 1); }
      else { r.rOdl = dd + 2; if (k === 3) zaz(r, -1); }
      save();
      const d2 = open(N.jagna); s(d2, 'jagna', t); fin();
    };
    choices(d, [
      { text: 'Kiedyś tak.', fn: odp(1, 'Obiecasz?') },
      { text: 'Nie wiem, czy to dla ciebie bezpieczne.', fn: odp(2, 'Nie pytam o bezpieczeństwo.') },
      { text: 'Zostań z matką. Ona cię potrzebuje.', fn: odp(3, 'Wiem. Dlatego nie wyjechałam.') }
    ]);
  }

  /* ── R3. Noc ───────────────────────────────────────────────────── */
  function r3() {
    const r = Z(); if (r.rEtap !== 2) return;
    doWieczora(); save(); render();
    const d = open(N.jagna);
    s(d, 'jagna', 'Wiem, gdzie nikt nas nie zobaczy.');
    para(d, 'Prowadzi Cię na skraj wsi, gdzie trakt znika w ciemności.');
    para(d, 'Wiatr niesie zapach rumianku i dymu. Reszta tej nocy należy do was.');
    progress('Dalej', () => zaciemnij(() => {
      const r2 = Z(); if (r2.rEtap !== 2) return;
      doRana();
      r2.rEtap = 3; r2.rDzien = dzien(); r2.romans = 1;
      if (r2.bognaNoc === 1 && !r2.tajWygasla) r2.tajemnica = 2;
      wpis('Romans z Jagną: spędziliście razem noc.');
      log('Budzisz się o świcie w obozie, wypoczęty.', 'heal');
    }));
  }

  /* ── R4. Bogna widzi, co się dzieje ────────────────────────────── */
  function r4() {
    const r = Z();
    const d = open(N.bogna);
    s(d, 'bogna', 'Nie rób takiej miny. Wiem, gdzie była moja córka.');
    if (r.bognaNoc === 1 && !r.tajWygasla) return r4Wybor(d);
    s(d, 'bogna', 'Jagna jest dorosła, ale jest też moja. Skrzywdzisz ją, a zostanie po tobie tylko ten wgnieciony napierśnik.');
    if (r.zaufanieBogny >= 5) s(d, 'bogna', 'Ale nie jesteś taki jak on. Ojciec odjechał, ty jeszcze tu stoisz.');
    else { s(d, 'bogna', 'Masz tydzień, żeby mnie przekonać, że nie jesteś kolejnym, który odjedzie.'); r.r4Niskie = 1; r.r4DzienB = dzien(); }
    r.rEtap = 4; r.rDzien = dzien();
    wpis('Romans z Jagną: Bogna wie. Zależy od Ciebie, czy ją przekonasz.'); save();
    fin();
  }
  function r4Wybor(d) {
    s(d, 'bogna', 'Nie spodziewałam się tego. Zostaw ją albo zostaw mnie. Obie naraz nie wchodzą w grę.');
    const wyb = k => () => {
      const r = Z(), dd = dzien(); if (r.rEtap !== 3) return;
      r.r4Wybor = k;
      if (k === 'bogna') { ufa(r, -2); r.tajWygasla = 1; r.tajemnica = 0; r.rEtap = 4; r.rDzien = dd; wpis('Romans z Jagną: Bogna wie o wszystkim. Wybrałeś Jagnę.'); }
      else if (k === 'jagna') { zaz(r, -4); r.romans = -1; r.rEtap = 4; r.rDzien = dd; wpis('Romans z Jagną: Bogna wie o wszystkim. Zostawiłeś Jagnę.'); }
      else { r.r4Wybor = null; r.ciszaBogny = dd + 7; r.ciszaJagny = dd + 7; wpis('Romans z Jagną: nie umiałeś wybrać. Bogna i Jagna nie chcą Cię widzieć przez tydzień.'); }
      save(); closeDialog(); done();
    };
    choices(d, [
      { text: 'Zostawiam ciebie.', fn: wyb('bogna') },
      { text: 'Zostawiam Jagnę.', fn: wyb('jagna') },
      { text: 'Nie mogę wybrać.', fn: wyb('nikt') }
    ]);
  }

  /* ── R5. Jagna zostaje w Brzezinach (decyzja użytkownika 10.12.2026) ── */
  const zostaje = r => romansMozliwy(r) && r.romans === 1 && r.rEtap >= 5;
  function r5() {
    const r = Z();
    const d = open(N.jagna);
    s(d, 'jagna', 'Myślałam o tym, o co cię wtedy pytałam. O drodze.');
    g(d, 'I?');
    if (r.grob === 'bogna' && r.grobEtap === 2) s(d, 'jagna', 'Mama chodzi na trakt, pod ten dąb. Wraca cicha, ale jakby lżejsza. Nie zostawię jej teraz.');
    else if (r.grob === 'jagna' && r.grobEtap) s(d, 'jagna', 'Ktoś musi doglądać kopca, a mama nie może o nim wiedzieć. Obiecałam ci to.');
    else s(d, 'jagna', 'Mama nigdy tego nie powie, ale beze mnie sobie nie poradzi. A ja bez niej chyba też nie.');
    s(d, 'jagna', 'Zwalniam cię z obietnicy. Nie zabierzesz mnie na drogę. Zostaję w Brzezinach.');
    const odp = (zz, t) => () => {
      const r2 = Z(); if (r2.rEtap !== 4) return;
      r2.rEtap = 5; r2.rDzien = dzien(); r2.obietnica = 0; zaz(r2, zz);
      wpis('Romans z Jagną: Jagna zostaje w Brzezinach. Zwolniła Cię z obietnicy, ale czeka, aż wrócisz.'); save();
      const d2 = open(N.jagna);
      s(d2, 'jagna', t);
      if (r2.wstazka === 2) para(d2, 'Jagna rozplata czerwoną wstążkę i zawiązuje ją na rękojeści Twojego miecza.');
      else para(d2, 'Jagna wciska Ci w dłoń lnianą chusteczkę z wyhaftowanym rumiankiem.');
      s(d2, 'jagna', 'Żebyś wiedział, dokąd wracać.');
      fin();
    };
    choices(d, [
      { text: 'Rozumiem. Będę wracał.', fn: odp(1, 'Wiem. Dlatego mogę zostać.') },
      { text: 'Mogę zostać z tobą.', fn: odp(0, 'Nie możesz. Ty masz drogę, a ja łaźnię. Ale możesz wracać.') },
      { text: 'Szkoda. Liczyłem, że pojedziesz.', fn: odp(0, 'Ja też liczyłam. Ale ktoś musi zostać.') }
    ]);
  }
  const WIECZORY = [
    'Siedzicie na pomoście przy łaźni. Jagna opowiada, kto we wsi z kim się kłóci, a Ty słuchasz bardziej jej głosu niż słów.',
    'Jagna uczy Cię splatać wianki z rumianku. Twój rozpada się w rękach, a ona śmieje się do łez.',
    'Nosisz z Jagną wodę do balii, a potem siedzicie przy piecu, aż nad stodołą pojawi się pierwsza gwiazda.'
  ];
  function wieczor() {
    const r = Z(), dd = dzien(); if (!zostaje(r) || dd - r.wieczorDzien < 3) return;
    doWieczora(); r.wieczorDzien = dzien(); S.p.sta = total('sta', S.p);
    const t = WIECZORY[r.wieczory % WIECZORY.length]; r.wieczory++;
    log('Wieczór z Jagną. Stamina pełna.', 'heal'); save(); render();
    const d = open('Wieczór z Jagną', 'scene');
    para(d, t);
    fin();
  }
  function r4Tydzien() {
    const r = Z(); if (r.r4Tydzien) return;
    r.r4Tydzien = 1;
    const d = open(N.bogna);
    if (r.zaufanieBogny >= 5) { ufa(r, 1); s(d, 'bogna', 'Zostałeś. Może jednak nie jesteś taki jak on.'); }
    else s(d, 'bogna', 'Dalej tu jesteś. Zobaczymy, na jak długo.');
    save(); fin();
  }

  /* ── Obiad u Bogny ─────────────────────────────────────────────── */
  function zaproszenie() {
    const d = open(N.bogna);
    s(d, 'bogna', 'Zostań dziś na obiedzie. Jagna ugotowała za dużo, a ja nie lubię marnować.');
    choices(d, [
      { text: 'Chętnie.', meta: 'Obiad do wieczora.', fn: obiad1 },
      { text: 'Dziś nie mogę.', fn: () => { const r = Z(); r.obiadOdl = dzien(); save(); const d2 = open(N.bogna); s(d2, 'bogna', 'To nie. Groch nie zając, nie ucieknie.'); fin(); } }
    ]);
  }
  function obiad1() {
    const r = Z(); if (r.obiad) return;
    doWieczora(); save(); render();
    const d = open('Izba nad łaźnią', 'scene');
    para(d, 'Stół w izbie jest za duży dla trzech osób. Z garnka unosi się para pachnąca grochem i wędzonką.');
    s(d, 'jagna', 'Uwaga, mama przyprawiała. Soli nie żałowała.');
    s(d, 'bogna', 'Nie żałowałam, bo nie żałuję niczego.');
    s(d, 'jagna', 'To widać po grochówce.');
    para(d, 'Bogna parska śmiechem, pierwszym, jaki od niej słyszysz.');
    s(d, 'jagna', 'Mamo, opowiedz o babce. Giermek przeczytał wpis i wiem tyle, co on. A ty znałaś ją najlepiej.');
    s(d, 'bogna', 'Matka mówiła, że on nie umiał przeprosić słowami. Raz przyniósł jej wianek z rumianku i zostawił na progu. Nie zapukał.');
    s(d, 'bogna', 'Wzięła ten wianek i powiesiła w łaźni. Wisiał, aż zbutwiał.');
    s(d, 'jagna', 'I tego jej nie wybaczyłaś? Że nie zapukał?');
    s(d, 'bogna', 'Wybaczyłam. Nie wybaczyłam, że nie wrócił.');
    para(d, 'Jagna odkłada łyżkę, wstaje i zbiera miski.');
    s(d, 'jagna', 'Idę do pralni, zanim się rozpłaczę. Zostańcie.');
    // Romans z Jagną trwa: obiad kończy się na wyjściu Jagny.
    if (r.romans === 1) {
      progress('Dalej', () => {
        const r2 = Z(); if (r2.obiad) return;
        r2.obiad = 1; ufa(r2, 1); wpis('Obiad u Bogny: zjadłeś obiad z Bogną i Jagną.'); save();
        const d2 = open(N.bogna);
        para(d2, 'Bogna odprowadza Cię do drzwi.');
        s(d2, 'bogna', 'Dziękuję, że przyszedłeś. Drzwi znasz.');
        fin();
      });
      return;
    }
    progress('Dalej', obiad2);
  }
  function obiad2() {
    const r = Z(), d = open(N.bogna);
    para(d, 'Bogna wyjmuje z półki małą butelkę i dwa kubki.');
    if (r.droga === 'pogodzenie') s(d, 'bogna', 'To nalewka od Marty. Przysłała ją w zeszłym tygodniu z karteczką: »Nie rozcieńczać«. Mnie to rozśmieszyło.');
    else s(d, 'bogna', 'To nalewka z szarotki. Moja własna, żadnej wody.');
    s(d, 'bogna', 'Wiesz, co jest najgorsze? Że mi go brakuje. Człowieka, którego nie znałam.');
    choices(d, [
      { text: 'Tęsknił za wami, choć nie umiał tego powiedzieć.', fn: () => { const d2 = open(N.bogna); s(d2, 'bogna', 'To ma mnie pocieszyć?'); g(d2, 'Nie. To prawda.'); s(d2, 'bogna', 'To jest w tym najgorsze. Że to zawsze prawda i zawsze za późno.'); obiad2b(d2); } },
      { text: 'Nie musisz nic mówić.', fn: () => { const d2 = open(N.bogna); s(d2, 'bogna', 'Nie muszę. Ale mogę. Jesteś jedyną osobą, przy której mogę.'); obiad2b(d2); } }
    ]);
  }
  function obiad2b(d) {
    para(d, 'Bogna dolewa nalewki, a jej ręka lekko drży.');
    s(d, 'bogna', 'Przepraszam. Nie płaczę przy obcych.');
    g(d, 'Nie jestem obcy.');
    s(d, 'bogna', 'Nie. Nie jesteś.');
    para(d, 'Bogna kładzie dłoń na Twojej. Jest ciepła i szorstka od wody.');
    choices(d, [
      { text: 'Zostanę.', fn: noc },
      { text: 'Wolałbym pójść. Jutro oboje będziemy tego żałować.', fn: odmowa },
      { text: 'Wyjdź bez słowa.', fn: () => { const r = Z(); if (r.obiad) return; ufa(r, -1); r.obiadOdl = dzien() + 2; save(); const d2 = open(N.bogna); para(d2, 'Wstajesz i wychodzisz. Bogna nie odprowadza Cię do drzwi.'); fin(); } }
    ]);
  }
  function noc() {
    const d = open(N.bogna);
    s(d, 'bogna', 'Zamknij drzwi na klucz.');
    para(d, 'Świeca dogasa, a na dole cicho szumi woda w rurach łaźni. Reszta nocy zostaje między wami.');
    progress('Dalej', () => zaciemnij(() => {
      const r = Z(); if (r.obiad) return;
      doRana();
      r.obiad = 1; r.bognaNoc = 1; r.bognaNocDzien = dzien(); r.dorota = 0; ufa(r, 2);
      wpis('Obiad u Bogny: zostałeś u niej do rana. To ma pozostać tajemnicą.');
    }, () => {
      const d2 = open(N.bogna);
      para(d2, 'Budzisz się o szóstej w izbie Bogny.');
      s(d2, 'bogna', 'Wyjdziesz tylnymi drzwiami. I to się nie zdarzyło. Rozumiesz?');
      g(d2, 'Jak sobie życzysz.');
      s(d2, 'bogna', 'Dziękuję. I… dziękuję.');
      fin();
    }));
  }
  function odmowa() {
    const r = Z(); if (r.obiad) return;
    r.obiad = 1; r.bognaNoc = 2; ufa(r, 3); addTime(60);
    Zadania.slawa(1, 'odmówiłeś Bognie'); Zadania.przydomek('litosciwy', 1);
    wpis('Obiad u Bogny: odmówiłeś. Bogna zaufała Ci jeszcze bardziej.'); save();
    const d = open(N.bogna);
    s(d, 'bogna', 'Masz rację. Dziękuję, że jesteś rozsądniejszy ode mnie.');
    para(d, 'Bogna cofa rękę i wstaje, żeby zapalić drugą świecę.');
    s(d, 'bogna', 'Zostaniesz jeszcze na jedną kolejkę? Bez wspomnień, tylko nalewka.');
    fin();
  }

  /* ── Dorota widziała ───────────────────────────────────────────── */
  function dorota() {
    const r = Z(), dd = dzien(); if (r.dorotaScena) return;
    r.dorotaScena = 1; r.dorotaDzien = dd; r.dorota = 1; r.tajemnica = Math.max(1, r.tajemnica); save();
    const d = open(N.dorota);
    s(d, 'dorota', 'Widziałam, kto wychodził tylnymi drzwiami o świcie.');
    para(d, 'Dorota nie patrzy Ci w oczy, tylko poprawia ręcznik na stosie.');
    const koniec = (fn, t) => () => { const r2 = Z(); fn(r2); save(); const d2 = open(N.dorota); s(d2, 'dorota', t); fin(); };
    choices(d, [
      { text: 'Ile?', meta: 'Zapłać ' + ZAPLATA + ' monet.', disabled: S.p.gold < ZAPLATA, fn: koniec(r2 => { S.p.gold -= ZAPLATA; r2.dorota = 2; }, 'Dziesięć monet za milczenie. Bogna to dobra kobieta, ale za darmo tajemnic nie trzymam.') },
      { text: 'Nie wiem, o czym mówisz.', fn: koniec(() => {}, 'Jak chcesz.') },
      { text: 'Nic nie widziałaś. A jeśli komuś powiesz, pożałujesz.', fn: koniec(r2 => { r2.dorota = 2; ufa(r2, -1); Zadania.przydomek('srogi', 1); }, 'Nie ma potrzeby tak się unosić.') },
      { text: 'Powiem o tym Bognie.', fn: koniec(r2 => { r2.dorotaBogna = 1; }, 'Powiedz. Ona i tak wie, co widzę.') }
    ]);
  }
  function dorotaWie() {
    const r = Z(); if (r.dorota !== 1) return;
    r.dorota = 2; ufa(r, 1); save();
    const d = open(N.bogna);
    g(d, 'Dorota wie.');
    s(d, 'bogna', 'Dorota jest po mojej stronie. Porozmawiam z nią.');
    fin();
  }

  /* ── Jagna się dowiaduje ───────────────────────────────────────── */
  function jagnaWie() {
    const r = Z(); if (r.jagnaWie) return;
    r.jagnaWie = 1; r.dorota = 3; save();
    const d = open(N.jagna);
    s(d, 'jagna', 'Dorota mi powiedziała. Z moją matką?');
    para(d, 'Jagna ma sztywne ramiona i nie podnosi głosu, a to gorsze niż krzyk.');
    const odp = (zz, uf, t) => () => {
      const r2 = Z(), dd = dzien();
      zaz(r2, zz); ufa(r2, uf); r2.romans = -1; r2.jagnaGniew = 1; r2.ciszaBogny = dd + 7;
      wpis('Jagna dowiedziała się o Bognie. Romans zakończony.'); save();
      const d2 = open(N.jagna); s(d2, 'jagna', t); fin();
    };
    choices(d, [
      { text: 'Tak. To się stało raz i nikogo nie chciałem skrzywdzić.', fn: odp(-6, -2, 'Nikogo. Tylko mnie i ją.') },
      { text: 'To nieprawda.', fn: odp(-8, 0, 'Mama się nie wyparła. Zapytałam ją. A ty się wypierasz.') },
      { text: 'Przepraszam.', fn: odp(-6, 0, 'To wszystko?') }
    ]);
  }

  /* ── Bogna: nowe sceny przed rozmową z rodzina-v50.js ──────────── */
  function bogna(who, n) {
    const r = Z(), dd = dzien();
    if (r.rEtap === 3 && dd > r.rDzien && !ciszaB(r, dd)) return r4();
    if (r.r4Niskie && !r.r4Tydzien && r.romans === 1 && r.rEtap >= 4 && dd - r.r4DzienB >= 7 && !ciszaB(r, dd)) return r4Tydzien();
    if (ciszaB(r, dd)) {
      const d = open(who.name); s(d, 'bogna', 'Kąpiel możesz wziąć. Rozmawiać nie będziemy.');
      choices(d, [{ text: 'Kąpiel.', meta: 'Koszt: 3 monety, godzina. Stamina pełna.', disabled: S.p.gold < 3, fn: kapiel }, bye]); return;
    }
    if (obiadGotowy(r, dd)) return zaproszenie();
    if (r.dorotaBogna && r.dorota === 1) return wstrzyknij([{ text: 'Dorota wie.', fn: dorotaWie }], who, n);
    return _talk(n);
  }
  function kapiel() {
    closeDialog();
    if (S.p.gold < 3) { render(); return; }
    S.p.gold -= 3; addTime(60); S.p.sta = total('sta', S.p);
    log('Kąpiel w łaźni: gorąca woda i czysty ręcznik. Stamina pełna. −3 monety.', 'heal'); done();
  }
  function wstrzyknij(extra, who, n) {
    const _ch = choices;
    choices = function (d, opts) { choices = _ch; return _ch(d, [...extra, ...opts]); };
    try { return _talk(n || who); } finally { if (choices !== _ch) choices = _ch; }
  }

  /* ── Przechwycenie rozmów ──────────────────────────────────────── */
  const _talk = talk;
  talk = function (n = null) {
    if (!S || !canAct() || tutorialLock() || fighting() || (n && !n.id) || !map().v41) return _talk(n);
    const a = hero(), who = n && n.id ? n : map().npcs.find(x => Math.abs(x.x - a.x) + Math.abs(x.y - a.y) <= 1);
    if (!who || Math.abs(who.x - a.x) + Math.abs(who.y - a.y) > 1) return _talk(n);
    const r = Z(), dd = dzien();
    if (who.id === 'jagna48' && r.krok >= 2 && !staraJagna(r)) return jagna(who);
    if (who.id === 'bogna' && r.krok >= 3 && !staraBogna(r, dd)) return bogna(who, n);
    if (who.id === 'dorota' && dorotaGotowa(r, dd)) return dorota();
    return _talk(n);
  };

  /* ── Zaczepki przy łaźni: Dorota po nocy, Jagna, gdy się dowie ─── */
  const blisko = id => { const m = map(), a = hero(), x = m && m.npcs && m.npcs.find(q => q.id === id); return !!x && Math.max(Math.abs(x.x - a.x), Math.abs(x.y - a.y)) <= 2; };
  let byl = '';
  const _render = render;
  render = function () {
    const out = _render.apply(this, arguments);
    try {
      if (S && S.map === 'village' && map().v41 && S.flags && S.flags.rodz && !$('dialog').open && !fighting() && !busy) {
        const r = Z(), dd = dzien();
        let teraz = '';
        if (dorotaGotowa(r, dd) && blisko('dorota')) teraz = 'dorota';
        else if (jagnaZnaPrawde(r, dd) && blisko('jagna48')) teraz = 'jagna';
        if (teraz && teraz !== byl) { byl = teraz; teraz === 'dorota' ? dorota() : jagnaWie(); }
        else byl = teraz;
      }
    } catch (e) { console.warn('[romans52]', e); }
    return out;
  };

  /* ── Migracja zapisów ──────────────────────────────────────────── */
  const _up = upgradeState33;
  upgradeState33 = function (st) {
    const out = _up(st);
    if (st && st.p && st.flags && st.flags.rodz) Z(st);
    return out;
  };

  window.Romans52 = { Z, POLA, PROG, rozmowa, r1, r2, r3, r4, r5, wieczor, r4Tydzien, zaproszenie, dorota, jagnaWie, obiadGotowy, jagnaZnaPrawde };
})();
