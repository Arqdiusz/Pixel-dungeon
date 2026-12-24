/* rodzina-v50.js — linia „Rodzina z łaźni”, kroki 1–3 (v50.0, krok 4 kolejki, etap pierwszy).
 * Teksty: design/DIALOGI-RODZINA.md (zaakceptowane 9.12.2026). Kroki 4–6, romans i obiad u Bogny: kolejne etapy.
 *  1. Znajomy miecz: Gniewosz poznaje Miecz Pana Dobromira (na sobie, w sakwie albo w jukach) i odsyła do Bogny.
 *  2. Wyrzucony za drzwi: Bogna wyrzuca giermka, Jagna wybiega za nim (prawda / kłamstwo / odmowa).
 *     Otwiera się po kroku 1 albo po tym, jak Mateusz podał imię Bogny po kielichu (S.flags.imiona48).
 *  3. Zioła dla łaźni: po dwa pęki rumianku i szarotki. U Marty trzy drogi: kupno (12 monet), zbieranie
 *     (punkty na łąkach, szarotka przy skałach), pogodzenie (Bogna przyznaje się, Marta daje zioła).
 * Stan: S.flags.rodz = { krok, jagnaOdp, zazylosc, zaufanieBogny, ziola, droga, przyznala, martaDala, rum, szar }.
 * Zioła w sakwie jako przedmiot fabularny „Zioła dla łaźni” (questId ziola50). Dziennik: wpis „rodzina” w Zadania.DEF.
 * Kąpiel u Bogny (usługa łaźni, 3 monety, godzina, pełna stamina): liczby tymczasowe. */
(() => {
  'use strict';
  const KAPIEL = 3, CENA_ZIOL = 12;
  const N = { bogna: 'Bogna, gospodyni łaźni', jagna: 'Jagna, córka Bogny', dorota: 'Dorota, łaziebna', gniewosz: 'Gniewosz, kowal', marta: 'Marta, zielarka' };
  const T = { bogna: 4, jagna: 4, dorota: 4, gniewosz: 9, marta: 9 };
  const G = 'Giermek';

  function R(st = S) {
    st.flags = st.flags || {};
    if (!st.flags.rodz) st.flags.rodz = { krok: 0, jagnaOdp: null, zazylosc: 0, zaufanieBogny: 0, ziola: 0, droga: null, przyznala: 0, martaDala: 0, rum: 0, szar: 0 };
    // v51, kroki 4–6: imiona, wpisBogna, jagnaWpis, przepis, bognaWpis, zbroja (0/1 zlecona/2 gotowa), bognaSkier, bognaDolozyla,
    // zelazo, skory, grob (null/'bogna'/'jagna'/'nikt'), grobEtap, grobDzien
    const z = st.flags.rodz;
    for (const [k, v] of Object.entries({ imiona: 0, wpisBogna: 0, jagnaWpis: 0, przepis: 0, bognaWpis: 0, zbroja: 0, bognaSkier: 0, bognaDolozyla: 0, zelazo: 0, skory: 0, grob: null, grobEtap: 0, grobDzien: -1 })) if (z[k] === undefined) z[k] = v;
    return st.flags.rodz;
  }
  const has = (id, st = S) => { const p = st.p, hit = it => it && it.uniq === id; return Object.values(p.eq || {}).some(hit) || (p.bag || []).some(hit) || (p.juki || []).some(hit); };
  const s = (d, k, t) => say(d, N[k], T[k], t);
  const g = (d, t) => say(d, G, -1, t);
  const done = () => { save(); render(); };
  const dzien = () => Math.floor(S.minutes / 1440);
  const zaz = (r, n) => { r.zazylosc = Math.max(0, Math.min(10, r.zazylosc + n)); };
  const wpis = t => Zadania.dopisz('rodzina', t);
  const fin = () => progress('Zakończ', () => { closeDialog(); done(); });

  /* ── Zioła: przedmiot w sakwie ─────────────────────────────────── */
  if (window.Chars39 && Chars39.MISC && Chars39.MISC.sack && !Chars39.MISC.ziola50) Chars39.MISC.ziola50 = Chars39.MISC.sack;
  function ziolaItem() {
    const r = R(); let it = S.p.bag.find(i => i.questId === 'ziola50');
    if (!it && (r.rum || r.szar)) { it = { kind: 'quest', questId: 'ziola50', name: 'Zioła dla łaźni', rarity: 0, quest: true }; S.p.bag.push(it); }
    if (it) it.desc = 'Rumianek: ' + r.rum + '/2 pęki, szarotka: ' + r.szar + '/2 pęki. Dla Bogny z łaźni.';
    return it;
  }
  const ziolaGotowe = () => { const r = R(); return r.rum >= 2 && r.szar >= 2; };
  function dajZiola() { const r = R(); r.rum = 2; r.szar = 2; ziolaItem(); }

  /* ── Krok 1. Gniewosz ───────────────────────────────────────────── */
  function gniewosz(n) {
    const d = open(n.name);
    s(d, 'gniewosz', n.text || 'Dobra stal kosztuje. Przynieś, co masz do naprawy.');
    choices(d, [{ text: 'Pokaż miecz Dobromira.', fn: krok1 }, { text: 'Do widzenia.', fn: closeDialog }]);
    log('Rozmowa: ' + n.name);
  }
  function krok1() {
    const d = open(N.gniewosz);
    para(d, 'Gniewosz bierze miecz, obraca go w świetle i przesuwa kciukiem po karbach przy głowicy.');
    s(d, 'gniewosz', 'To miecz Dobromira. Czterdzieści zim temu byłem tu uczniem i naprawiałem mu głowicę.');
    s(d, 'gniewosz', 'Siedział u nas cały dzień i gadał o koniach. Skąd go masz?');
    g(d, 'Byłem jego giermkiem. Zginął na trakcie z ręki Brunona. Pochowałem go sam.');
    para(d, 'Gniewosz odkłada miecz ostrożniej, niż go brał.');
    s(d, 'gniewosz', 'Przeżył tu jedną zimę. Na wiosnę odjechał i nie wrócił.');
    s(d, 'gniewosz', 'Zostawił po sobie dziewczynkę. Dziś ma własną łaźnię.');
    choices(d, [
      { text: 'Gdzie ją znajdę?', fn: () => krok1b('W łaźni. Nazywa się Bogna. Idź do niej, ale nie mów, że ode mnie. I nie zaczynaj od miecza.') },
      { text: 'Czy on o niej wiedział?', fn: () => krok1b('Tego nie wiem. Ma na imię Bogna i rządzi łaźnią. Nie mów, że ode mnie. I nie zaczynaj od miecza.') }
    ]);
  }
  function krok1b(odp) {
    const r = R();
    if (r.krok < 1) { r.krok = 1; Zadania.slawa(1, 'Gniewosz poznał miecz Dobromira'); }
    save();
    const d = open(N.gniewosz);
    s(d, 'gniewosz', odp);
    g(d, 'Dlaczego nie od miecza?');
    s(d, 'gniewosz', 'Bo miecz przypomni jej ojca, który odjechał. A ja wolałbym nie być w to wmieszany.');
    progress('Zakończ', () => { closeDialog(); done(); });
  }

  /* ── Bogna: rozmowa zależna od kroku ───────────────────────────── */
  function kapiel() {
    closeDialog();
    if (S.p.gold < KAPIEL) { log('Na kąpiel brakuje monet. Kosztuje ' + KAPIEL + '.', 'miss'); render(); return; }
    S.p.gold -= KAPIEL; addTime(60); S.p.sta = total('sta', S.p);
    log('Kąpiel w łaźni: gorąca woda i czysty ręcznik. Stamina pełna. −' + KAPIEL + ' monety.', 'heal');
    done();
  }
  const optKapiel = () => ({ text: 'Kąpiel.', meta: 'Koszt: ' + KAPIEL + ' monety, godzina. Stamina pełna.', disabled: S.p.gold < KAPIEL, fn: kapiel });
  const optBye = { text: 'Do widzenia.', fn: closeDialog };

  function bogna(n) {
    const r = R();
    log('Rozmowa: ' + n.name);
    if (r.krok === 1 || (r.krok === 0 && (S.flags.imiona48 || r.imiona))) {
      const d = open(n.name);
      s(d, 'bogna', 'Łaźnia czynna. Gorąca woda, ręcznik, miska. Za monety.');
      choices(d, [{ text: 'Jestem giermkiem Dobromira.', fn: krok2 }, { text: 'Przyszedłem tylko po kąpiel.', meta: 'Koszt: ' + KAPIEL + ' monety, godzina. Stamina pełna.', fn: kapiel }]);
      return;
    }
    if (r.krok === 2 && !r.ziola) {
      const d = open(n.name);
      s(d, 'bogna', 'Znowu ty. Kto wraca, ten czegoś chce.');
      choices(d, [{ text: 'Podobno brakuje ci ziół.', fn: krok3 }, { text: 'Nic, tylko zajrzałem.', fn: () => { const d2 = open(N.bogna); s(d2, 'bogna', 'To zajrzałeś. Drzwi znasz.'); progress('Zakończ', closeDialog); } }, optKapiel()]);
      return;
    }
    if (r.krok === 2 && r.ziola) {
      const d = open(n.name);
      s(d, 'bogna', 'Znowu ty. Kto wraca, ten czegoś chce.');
      const opts = [];
      if (ziolaGotowe()) opts.push({ text: 'Przyniosłem zioła.', meta: 'Po dwa pęki rumianku i szarotki.', fn: oddaj });
      if (r.droga === 'pogodzenie' && !r.przyznala) opts.push({ text: 'Marta mówi, że rozcieńczałaś jej nalewki.', fn: przyznanie });
      opts.push(optKapiel(), optBye);
      choices(d, opts);
      return;
    }
    return bognaDalej(n);
  }

  /* ── Krok 2. Wyrzucony za drzwi, Jagna przed łaźnią ─────────────── */
  function krok2() {
    const d = open(N.bogna);
    para(d, 'Bogna przestaje wycierać ręce w fartuch.');
    s(d, 'bogna', 'Kto cię przysłał?');
    g(d, 'Nikt mnie nie przysyłał. Wiem, kim jesteś.');
    s(d, 'bogna', 'Tego imienia nie wymawia się w mojej łaźni.');
    g(d, 'Nie żyje. Przed śmiercią prosił mnie, żebym…');
    s(d, 'bogna', 'Dość. Mój ojciec umarł dla mnie czterdzieści lat temu, w dniu, w którym odjechał z Brzezin.');
    s(d, 'bogna', 'Dorota, wyprowadź tego pana na ulicę.');
    s(d, 'dorota', 'Chodź, młody. Nie warto jej teraz drażnić.');
    para(d, 'Drzwi łaźni zamykają się za tobą z trzaskiem.');
    para(d, 'Z bocznych drzwi wybiega Jagna.');
    s(d, 'jagna', 'Hej, ty! Zaczekaj!');
    s(d, 'jagna', 'Słyszałam wszystko, ściany w łaźni są cienkie. Znałeś go? Jaki był?');
    choices(d, [
      { text: 'Szorstki, uparty, dobry dla koni. A tu jechał, żeby przeprosić.', meta: 'Prawda.', fn: () => krok2b('prawda') },
      { text: 'Ledwo go znałem. Służyłem u niego kilka tygodni.', meta: 'Kłamstwo.', fn: () => krok2b('klamstwo') },
      { text: 'To nie jest rozmowa na ulicę.', meta: 'Odmowa.', fn: () => krok2b('odmowa') }
    ]);
  }
  function krok2b(odp) {
    const r = R();
    if (r.krok < 2) { r.krok = 2; r.jagnaOdp = odp; if (odp === 'prawda') r.zazylosc += 2; }
    save();
    const d = open(N.jagna);
    if (odp === 'prawda') {
      s(d, 'jagna', 'Przeprosić? Kogo?');
      g(d, 'Waszą rodzinę.');
      para(d, 'Jagna odwraca wzrok i szybko mruga.');
      s(d, 'jagna', 'Mama nie może się dowiedzieć, że ci uwierzyłam.');
    } else if (odp === 'klamstwo') s(d, 'jagna', 'Szkoda. Liczyłam, że powiesz mi więcej.');
    else s(d, 'jagna', 'Wrócisz. Do łaźni zawsze się wraca.');
    s(d, 'jagna', 'Mama pokłóciła się z Martą o zioła i brakuje jej rumianku i szarotki.');
    s(d, 'jagna', 'Jeśli chcesz coś u niej zdziałać, przynieś jej te zioła. Przynajmniej cię wysłucha.');
    progress('Zakończ', () => { closeDialog(); done(); });
  }

  /* ── Krok 3. Zioła dla łaźni ────────────────────────────────────── */
  function krok3() {
    R().ziola = 1; save();
    const d = open(N.bogna);
    s(d, 'bogna', 'Jagna się wygadała. Dobrze, skoro się wpraszasz: po dwa pęki rumianku i szarotki.');
    s(d, 'bogna', 'Marta mi ich nie sprzeda. Nie pytaj dlaczego.');
    progress('Zakończ', () => { closeDialog(); done(); });
  }
  function przyznanie() {
    R().przyznala = 1; save();
    const d = open(N.bogna);
    s(d, 'bogna', 'Mówi.');
    para(d, 'Bogna długo wyciera ten sam dzban.');
    s(d, 'bogna', 'Miałam wtedy pełną łaźnię chorych i za mało nalewki. Dolałam wody, żeby starczyło dla wszystkich.');
    g(d, 'Ale sprzedałaś ją jako Marty.');
    s(d, 'bogna', 'Tak. I nikomu się do tego nie przyznałam.');
    g(d, 'Jeśli się przyznasz, Marta odda ci zioła za darmo.');
    s(d, 'bogna', 'Mam dumę, ale nie głupią. Powiedz jej, że miała rację i że ją przepraszam.');
    progress('Zakończ', () => { closeDialog(); done(); });
  }
  function oddaj() {
    const r = R();
    if (!ziolaGotowe() || r.krok !== 2) return;
    S.p.bag = S.p.bag.filter(i => i.questId !== 'ziola50');
    r.rum = 0; r.szar = 0; r.krok = 3;
    r.zaufanieBogny += r.droga === 'pogodzenie' ? 3 : r.droga === 'zbieranie' ? 2 : 1;
    S.p.sta = Math.min(total('sta', S.p), S.p.sta + Math.round(total('sta', S.p) * .5));
    Zadania.slawa(3, 'Bogna dostała zioła dla łaźni');
    log('Wywar na koszt łaźni: stamina odnowiona jak po lekkim posiłku.', 'heal');
    save();
    const d = open(N.bogna);
    s(d, 'bogna', 'Rumianek i szarotka. Dobre, świeże.');
    s(d, 'bogna', r.droga === 'pogodzenie' ? 'Zrobiłeś to, czego sama nie umiałam przez dwa lata. Siadaj, dostaniesz wywar na koszt łaźni.' : 'Nie spodziewałam się tego po tobie. Siadaj, dostaniesz wywar na koszt łaźni.');
    s(d, 'bogna', 'No dobrze. Co masz mi do powiedzenia o moim ojcu?');
    g(d, 'Jechał tu, żeby was przeprosić. Nie zdążył.');
    para(d, 'Bogna patrzy w okno, dopóki para z dzbana nie przestaje unosić się nad stołem.');
    s(d, 'bogna', 'Przeprosić… Pomyślę o tym. Wróć, gdy będziesz miał coś więcej niż słowa.');
    progress('Zakończ', () => { closeDialog(); render(); });
  }

  /* ── Marta: trzy drogi do ziół ─────────────────────────────────── */
  function martaOpcje() {
    const r = R(), out = [];
    if (r.krok !== 2 || !r.ziola) return out;
    if (!r.droga) out.push({ text: 'Bogna potrzebuje rumianku i szarotki.', fn: martaZiola });
    if (r.droga === 'pogodzenie' && r.przyznala && !r.martaDala) out.push({ text: 'Bogna przyznaje, że miałaś rację, i cię przeprasza.', fn: martaPogodzona });
    return out;
  }
  function martaZiola() {
    const d = open(N.marta);
    s(d, 'marta', 'Bogna. Ta, która rozcieńczała moje nalewki i sprzedawała je jako moje?');
    s(d, 'marta', 'Dla jej łaźni nie sprzedam ani pęczka. Powiedziałam to dwa lata temu i nie zmieniłam zdania.');
    choices(d, [
      { text: 'A dla mnie?', meta: 'Kupno.', fn: martaKupno },
      { text: 'Nazbieram sam.', meta: 'Zbieranie na łąkach.', fn: martaZbieranie },
      { text: 'Co się właściwie między wami stało?', meta: 'Pogodzenie.', fn: martaPogodzenie }
    ]);
  }
  function martaKupno() {
    const d = open(N.marta);
    s(d, 'marta', 'Dla ciebie tak. Płacisz za siebie, nie za nią. Rumianek i szarotka, po dwa pęki: ' + CENA_ZIOL + ' monet.');
    choices(d, [
      { text: 'Zapłać.', meta: 'Koszt: ' + CENA_ZIOL + ' monet. Masz ' + S.p.gold + '.', disabled: S.p.gold < CENA_ZIOL, fn: () => {
        const r = R(); if (S.p.gold < CENA_ZIOL || r.droga) return;
        S.p.gold -= CENA_ZIOL; r.droga = 'kupno'; dajZiola();
        log('Kupiono zioła od Marty: po dwa pęki rumianku i szarotki. −' + CENA_ZIOL + ' monet.', 'heal');
        closeDialog(); done();
      } },
      { text: 'Wrócę później.', fn: closeDialog }
    ]);
  }
  function martaZbieranie() {
    const r = R(); r.droga = 'zbieranie'; posadz(); save();
    const d = open(N.marta);
    s(d, 'marta', 'Rumianek rośnie na łąkach, w trawie, szarotka wyżej, na skałkach. Tylko nie depcz mi grządek.');
    progress('Zakończ', () => { closeDialog(); done(); });
  }
  function martaPogodzenie() {
    R().droga = 'pogodzenie'; save();
    const d = open(N.marta);
    s(d, 'marta', 'Nalewka z szarotki to tydzień mojej pracy. Bogna dolała do niej wody i sprzedała jako moją.');
    s(d, 'marta', 'Ludzie narzekali, że nie działa. Przez nią straciłam dobre imię.');
    s(d, 'marta', 'Jeśli to przyzna, zioła dostanie ode mnie za darmo.');
    progress('Zakończ', () => { closeDialog(); done(); });
  }
  function martaPogodzona() {
    const r = R(); r.martaDala = 1; dajZiola(); save();
    const d = open(N.marta);
    s(d, 'marta', 'Tak powiedziała? Sama Bogna?');
    s(d, 'marta', 'No proszę. Masz tu zioła. I przekaż jej, że w czwartek wpadnę do łaźni.');
    progress('Zakończ', () => { closeDialog(); done(); });
  }

  /* ── Zbieranie: po dwa punkty na łąkach (szarotka przy skałach) ─── */
  function posadz(st = S) {
    const m = st.maps && st.maps.meadow, F = window.Forage43;
    if (!m || !F) return;
    m.forage43 = (m.forage43 || []).filter(n => n.k !== 'rumianek' && n.k !== 'szarotka');
    const S0 = S; S = st;
    try {
      for (let i = 0; i < 2; i++) { const p = F.randomTile(m, false); if (p) m.forage43.push({ x: p.x, y: p.y, k: 'rumianek', used: null }); }
      const rocks = m.obstacles.filter(o => o.type === 'rock' || o.skala).sort(() => Math.random() - .5);
      let n = 0;
      for (const o of rocks) { if (n >= 2) break; const p = F.near(m, o.x, o.y, 2); if (p) { m.forage43.push({ x: p.x, y: p.y, k: 'szarotka', used: null }); n++; } }
      for (; n < 2; n++) { const p = F.randomTile(m, false); if (p) m.forage43.push({ x: p.x, y: p.y, k: 'szarotka', used: null }); }
    } finally { S = S0; }
  }
  function zbierz(node) {
    const r = R(), m = map();
    m.forage43 = (m.forage43 || []).filter(n => n !== node);
    if (node.k === 'rumianek') r.rum = Math.min(2, r.rum + 1); else r.szar = Math.min(2, r.szar + 1);
    ziolaItem(); addTime(10); if (window.Forage43 && Forage43.gainForage) Forage43.gainForage(2);
    log('Zebrałeś ' + (node.k === 'rumianek' ? 'pęk rumianku' : 'pęk szarotki') + '. Rumianek ' + r.rum + '/2, szarotka ' + r.szar + '/2.', 'heal');
    if (ziolaGotowe()) log('Masz po dwa pęki rumianku i szarotki. Zanieś je Bognie.', 'heal');
    done();
  }

  /* ══ Kroki 4–6 (v51.0, design/DIALOGI-RODZINA-2.md) ══════════════════ */
  const CENA_Z = 4, CENA_SKORY = 5, ROBOTA = 20, DOLOZY = 15;
  const N2 = { mateusz: 'Ksiądz Mateusz', kupiec: 'Kupiec Wojciech', bartosz: 'Bartosz, łowczy' };
  const s2 = (d, k, t) => say(d, N2[k], k === 'mateusz' ? 8 : 9, t);
  const pl = n => n === 1 ? 'sztabę' : n < 5 ? 'sztaby' : 'sztab';

  // Zbroja dopasowana: jak oryginał, bez kary za rozmiar (regeneracja −1 znika, Siła 6 zamiast 7). Liczby tymczasowe.
  Object.assign(Items40.UNIQ, { napiersnik: { slot: 'armor', draw: 'plate', name: 'Zbroja dopasowana', weight: 'Ciężka', stats: { hp: 12, parry: 2 }, lvl: 5, str: 6, src: 'Zbroja Pana Dobromira, przekuta przez Gniewosza',
    desc: 'Kolczuga i tunika mistrza, przerobione na Twoje ramiona. Z tyłu został ślad po młocie Brunona.' } });

  /* ── 4a. Mateusz odczytuje imiona ──────────────────────────────── */
  const _priest = priestDialog;
  priestDialog = function () {
    const r = R();
    if (S.quest.stage !== 'completed' || r.imiona) return _priest();
    discoverQuest();
    const d = open(N2.mateusz);
    s2(d, 'mateusz', 'Kielich wrócił. Dobromir byłby dumny. Ćwicz krótki zamach na nogach.');
    choices(d, [{ text: 'Pomóż mi przeczytać księgę Dobromira.', fn: krok4a }, optBye]);
  };
  function krok4a() {
    const r = R(), znana = r.krok >= 2;
    r.imiona = 1; if (r.krok >= 3) r.krok = Math.max(r.krok, 4);
    wpis('Księga i listy: w księdze Dobromira są cztery imiona: Bogna, Hubert, brat Tomasz i Lis. Przy każdym stoi słowo »winien«.');
    save();
    const d = open(N2.mateusz);
    s2(d, 'mateusz', 'Litery już znasz, ale pismo Dobromira to osobna nauka. Pisał jak kura łapą. Siadaj.');
    para(d, 'Mateusz kładzie księgę na pulpicie i prowadzi palcem po kartce.');
    s2(d, 'mateusz', 'Tu są imiona, młody. Pierwsze: Bogna, z łaźni w Brzezinach.');
    if (znana) { g(d, 'Znam ją. Wyrzuciła mnie za drzwi.'); s2(d, 'mateusz', 'Bo wie, kim był jej ojciec. Dalej: Hubert, najemnik, gdzieś na południu. Brat Tomasz, w klasztorze za rzeką. I jakiś Lis, bez nazwiska. Tego nie rozumiem.'); }
    else s2(d, 'mateusz', 'Dalej: Hubert, najemnik, gdzieś na południu. Brat Tomasz, w klasztorze za rzeką. I jakiś Lis, bez nazwiska. Tego nie rozumiem.');
    g(d, 'Czworo dzieci?');
    s2(d, 'mateusz', 'Czworo, o których wiedział. Przy każdym imieniu stoi to samo słowo: winien.');
    g(d, 'Winien czego?');
    s2(d, 'mateusz', 'Nie napisał. Pewnie dlatego tu jechał.');
    s2(d, 'mateusz', 'Wpis przy Bognie jest dłuższy niż reszta. Przeczytaj go sam, kiedy będziesz gotów.');
    fin();
  }

  /* ── 4b. Wpis o Bognie (z księgi w Ekwipunku albo z dziennika) ──── */
  function czytaj() {
    const r = R(), pierwszy = !r.wpisBogna;
    if (pierwszy) { r.wpisBogna = 1; addTime(30); wpis('Księga: wpis o Bognie. Dobromir dowiedział się o córce po pięciu latach i nie odpisał. Chciał, żeby ktoś przekazał im jego przeprosiny.'); save(); }
    const d = open('Księga Dobromira');
    para(d, '„Bogna. Córka Wiesławy z łaźni w Brzezinach. Urodziła się na wiosnę, kiedy już jechałem na wojnę.”');
    para(d, '„Gniewosz napisał mi o tym po pięciu latach. Nie odpisałem. Bałem się, że jak wrócę, nie będę wiedział, co powiedzieć.”');
    para(d, '„Wiesława pachniała rumiankiem i dymem. Śmiała się z moich opowieści o koniach, choć znała je na pamięć.”');
    para(d, '„Wiem, że to za mało. Jadę, żeby ich przeprosić. Jeśli nie zdążę, niech ktoś powie im to za mnie.”');
    para(d, 'Czytasz wolno, bo każde słowo wymaga wysiłku. Ostatnie zdanie czytasz dwa razy.');
    progress('Zamknij księgę', () => { closeDialog(); render(); });
  }
  window.QuestAkcje = it => it.questId === 'book' && S.flags.rodz && S.flags.rodz.imiona ? [['Czytaj wpis o Bognie', czytaj]] : [];

  /* ── 4c. Jagna prosi o wpis, 6b. grób tylko dla Jagny ──────────── */
  function jagna(n) {
    const r = R();
    if (r.wpisBogna && !r.jagnaWpis) return krok4c();
    if (r.grob === 'jagna' && !r.grobEtap) return krok6b();
    return null;
  }
  function krok4c() {
    const r = R(), d = open(N.jagna);
    s(d, 'jagna', 'Słyszałam, że ksiądz nauczył cię liter. Jest w tej księdze coś o mojej matce?');
    if (r.jagnaOdp === 'prawda') { g(d, 'Jest. Chcesz, żebym ci przeczytał?'); s(d, 'jagna', 'Tak. Tylko cicho.'); choices(d, [{ text: 'Czytaj.', fn: krok4cCzytanie }]); }
    else if (r.jagnaOdp === 'klamstwo') {
      s(d, 'jagna', 'Mówiłeś, że ledwo go znałeś. A teraz czytasz jego księgę. Okłamałeś mnie?');
      const k = t => () => { const r2 = R(); if (!r2.klamstwoWyszlo) { r2.klamstwoWyszlo = 1; zaz(r2, -3); } save(); const d2 = open(N.jagna); s(d2, 'jagna', t); choices(d2, [{ text: 'Czytaj.', fn: krok4cCzytanie }]); };
      choices(d, [{ text: 'Tak. Bałem się, że cię zranię.', fn: k('Mogłeś mi zaufać. Czytaj.') }, { text: 'Znałem go dobrze. Przepraszam.', fn: k('No właśnie. Czytaj.') }]);
    } else { s(d, 'jagna', 'Wtedy nie chciałeś rozmawiać na ulicy. Może teraz?'); g(d, 'Teraz mogę. Jest wpis o twojej matce.'); choices(d, [{ text: 'Czytaj.', fn: krok4cCzytanie }]); }
  }
  function krok4cCzytanie() {
    const d = open(N.jagna);
    para(d, 'Czytasz Jagnie wpis powoli, żeby nie zgubić żadnego słowa.');
    s(d, 'jagna', 'Wiesława… To była babka. Nie pamiętam jej twarzy, miałam trzy lata.');
    s(d, 'jagna', 'Mama do dziś pachnie rumiankiem, wiesz? Tylko nigdy tego nie powie.');
    s(d, 'jagna', 'Czy mogę mieć ten wpis? Chociaż kopię.');
    const koniec = (zz, t, przepis) => () => {
      const r = R(); if (r.jagnaWpis) return;
      r.jagnaWpis = 1; zaz(r, zz);
      if (przepis) { r.przepis = 1; addTime(60); S.p.bag.push({ kind: 'quest', questId: 'wpis48', name: 'Przepisany wpis', rarity: 1, quest: true, desc: 'Wpis Dobromira o Bognie i Wiesławie, przepisany Twoją ręką dla Jagny.' }); log('Przepisujesz wpis z księgi. Zajmuje Ci to godzinę.', 'heal'); }
      wpis('Księga i listy: Jagna usłyszała wpis o swojej babce. Ostatnie słowa Dobromira dotyczyły przeprosin.');
      save();
      const d2 = open(N.jagna); s(d2, 'jagna', t); fin();
    };
    choices(d, [
      { text: 'Przepiszę ci go.', meta: 'Godzina na przepisywanie.', fn: koniec(2, 'Dziękuję. Naprawdę.', true) },
      { text: 'Księga zostaje u mnie, ale możesz przyjść posłuchać.', fn: koniec(1, 'Dobrze. To lepsze niż nic.', false) }
    ]);
  }

  /* ── Bogna po kroku 2: 4d, 5a, 6a, 6b i zwykłe usługi ───────────── */
  function bognaDalej(n) {
    const r = R(), dd = dzien();
    // 6a, część 2: dzień po tym, jak Bogna poszła na grób
    if (r.grob === 'bogna' && r.grobEtap === 1 && dd > r.grobDzien) {
      r.grobEtap = 2; r.zaufanieBogny += 3; Zadania.slawa(2, 'Bogna odwiedziła grób ojca'); Zadania.przydomek('litosciwy', 1);
      wpis('Grób: Bogna była na grobie ojca. Dziękuje, że jej powiedziałeś.'); save();
      const d = open(n.name);
      s(d, 'bogna', 'Czterdzieści lat myślałam, że będzie we mnie więcej złości. Stałam tam i okazało się, że w środku nie ma nic oprócz zmęczenia.');
      s(d, 'bogna', 'Dziękuję, że mi powiedziałeś. Wiem, że mogłeś nie.');
      fin(); return;
    }
    // 6b: po pięciu dniach Bogna domyśla się, że Jagna wie więcej
    if (r.grob === 'jagna' && r.grobEtap === 1 && dd - r.grobDzien >= 5) {
      r.grobEtap = 2; r.zaufanieBogny -= 2; save();
      const d = open(n.name);
      s(d, 'bogna', 'Jagna coś przede mną ukrywa. Wiem, że to ty za tym stoisz. Nie pytam o co, ale pamiętam, że to ty.');
      fin(); return;
    }
    const d = open(n.name);
    s(d, 'bogna', n.text || 'Łaźnia jest moja. Kto płaci, ten się grzeje, a kto rozrabia, wylatuje za próg.');
    const o = [];
    if (r.wpisBogna && !r.bognaWpis && r.zaufanieBogny >= 2) o.push({ text: 'Dobromir zostawił księgę. Jest w niej twoje imię.', fn: krok4d });
    if (r.zbroja === 1 && r.bognaSkier && !r.bognaDolozyla) o.push({ text: 'Gniewosz przekuje zbroję twojego ojca. Brakuje mi monet.', fn: krok5a });
    if (r.grob === 'bogna' && !r.grobEtap && dd > r.grobDzien) o.push({ text: 'Pochowałem go pod starym dębem przy trakcie.', fn: krok6a });
    o.push(optKapiel(), optBye);
    choices(d, o);
  }
  function krok4d() {
    const d = open(N.bogna);
    s(d, 'bogna', 'Moje imię?');
    g(d, 'Przy nim stoi słowo »winien«. A obok długi wpis o twojej matce.');
    para(d, 'Bogna odkłada ścierkę i opiera dłonie o stół.');
    s(d, 'bogna', 'Czytaj.');
    const dalej = kartka => () => {
      const r = R(); if (r.bognaWpis) return;
      r.bognaWpis = 1; r.bognaWpisDzien = dzien();
      if (kartka) { S.p.bag = S.p.bag.filter(i => i.questId !== 'wpis48'); r.zaufanieBogny += 2; } else r.zaufanieBogny += 1;
      wpis('Księga i listy: Bogna wysłuchała wpisu o swojej matce. Prosiła, żebyś wrócił jutro.'); save();
      const d2 = open(N.bogna);
      if (kartka) { s(d2, 'bogna', 'To dla Jagny. Ale skoro nosisz to przy sobie, daj.'); para(d2, 'Bogna czyta w milczeniu, a potem chowa kartkę do fartucha.'); }
      else para(d2, 'Czytasz Bognie wpis na głos.');
      s(d2, 'bogna', 'Śmiała się z jego opowieści o koniach. Tyle po niej zostało w tej księdze?');
      s(d2, 'bogna', 'Dobrze. Wróć jutro. Muszę to przetrawić.');
      fin();
    };
    const o = [];
    if (S.p.bag.some(i => i.questId === 'wpis48')) o.push({ text: 'Wręcz jej przepisany wpis.', fn: dalej(true) });
    o.push({ text: 'Przeczytaj wpis na głos.', fn: dalej(false) });
    choices(d, o);
  }

  /* ── 5. Zbroja po dziadku ──────────────────────────────────────── */
  // v66: żelazo i skóry to materiały (Items40.countMat); r.zelazo i r.skory to zapas ze starych zapisów.
  function ileSkor() { return R().skory + Items40.countMat('skora'); }
  const ileZel = () => R().zelazo + Items40.countMat('zelazo');
  const gotowe5 = () => { const r = R(); return ileZel() >= 3 && ileSkor() >= 2 && S.p.gold >= ROBOTA; };
  function gdzieNapiersnik() {
    const p = S.p;
    if (p.eq && p.eq.armor && p.eq.armor.uniq === 'armor_d') return ['eq', 'armor'];
    for (const k of ['bag', 'juki']) { const i = (p[k] || []).findIndex(it => it && it.uniq === 'armor_d'); if (i >= 0) return [k, i]; }
    return null;
  }
  function gniewoszOpcje() {
    const r = R(), o = [];
    if (r.krok >= 3 && !r.zbroja && gdzieNapiersnik()) o.push({ text: 'Zbroja Dobromira jest na mnie za duża.', fn: krok5 });
    if (r.zbroja === 1) o.push({ text: 'Mam żelazo, skóry i monety.', meta: 'Żelazo ' + Math.min(3, ileZel()) + '/3, skóry ' + Math.min(2, ileSkor()) + '/2, monety ' + S.p.gold + '/' + ROBOTA + '.', disabled: !gotowe5() || !gdzieNapiersnik(), fn: krok5b });
    return o;
  }
  function krok5() {
    const d = open(N.gniewosz);
    s(d, 'gniewosz', 'Jest. Dobromir miał ramiona jak drzwi od stodoły. Ale stal dobra, stary kowal znał się na rzeczy.');
    s(d, 'gniewosz', 'Przekuję ją na ciebie. Potrzebuję trzech sztab żelaza i dwóch dobrych skór na podszewkę. Skóry weźmiesz u Bartosza w lesie.');
    s(d, 'gniewosz', 'Za robotę biorę dwadzieścia monet.');
    s(d, 'gniewosz', 'Z tyłu jest ślad po młocie. Zostawię go. To pamiątka po Brunonie, a on sam pewnie jej nie zapomni.');
    const zlec = (t, skier) => () => {
      const r = R(); if (!r.zbroja) { r.zbroja = 1; wpis('Zbroja po dziadku: Gniewosz przekuje zbroję Dobromira. Potrzebuje trzech sztab żelaza, dwóch skór od Bartosza i dwudziestu monet.'); }
      if (skier) r.bognaSkier = 1; save();
      const d2 = open(N.gniewosz); s(d2, 'gniewosz', t); fin();
    };
    choices(d, [{ text: 'Przyniosę wszystko.', fn: zlec('Wiedziałem, że przyniesiesz.', false) }, { text: 'Dwadzieścia monet to za dużo.', fn: zlec('To zapytaj Bognę. To zbroja jej ojca, a ona nie jest biedna.', true) }]);
  }
  function krok5a() {
    const r = R(), d = open(N.bogna);
    if (r.zaufanieBogny >= 4) {
      r.bognaDolozyla = 1; r.zaufanieBogny += 1; S.p.gold += DOLOZY; save();
      log('Bogna dokłada się do przekucia zbroi: +' + DOLOZY + ' monet.', 'heal');
      s(d, 'bogna', 'Mój ojciec nie zostawił mi nic poza imieniem i tym, co mam w sercu. Ale zbroję mu przekują.');
      para(d, 'Bogna wyjmuje z fartucha mieszek i, odliczając monety, nie patrzy Ci w oczy.');
      s(d, 'bogna', 'Masz piętnaście monet. Nie mów nikomu, że to ode mnie.');
    } else {
      if (!r.bognaOdmowila) { r.bognaOdmowila = 1; wpis('Zbroja po dziadku: Bogna nie chce się dokładać. Być może zmieni zdanie, gdy ją lepiej poznasz.'); save(); }
      s(d, 'bogna', 'Nie dam ani grosza. Zapracuj najpierw na moje zaufanie.');
    }
    fin();
  }
  function krok5b() {
    const r = R(), at = gdzieNapiersnik();
    if (!gotowe5() || !at || r.zbroja !== 1) return;
    let need = 2 - Math.min(2, r.skory); r.skory = Math.max(0, r.skory - 2); if (need > 0) Items40.takeMat('skora', need);
    const zel = 3 - Math.min(3, r.zelazo); r.zelazo = Math.max(0, r.zelazo - 3); if (zel > 0) Items40.takeMat('zelazo', zel);
    S.p.gold -= ROBOTA; r.zbroja = 2;
    const it = Items40.makeUnique('napiersnik');
    if (at[0] === 'eq') S.p.eq.armor = it; else S.p[at[0]][at[1]] = it;
    addTime(360); Zadania.slawa(3, 'Gniewosz przekuł zbroję Dobromira');
    wpis('Zbroja po dziadku: zbroja Dobromira została przekuta na Ciebie.'); save();
    const d = open(N.gniewosz);
    s(d, 'gniewosz', 'Dobrze. Siadaj, popatrz. To zajmie pół dnia.');
    para(d, 'Gniewosz rozgrzewa żar, a Ty patrzysz, jak stara zbroja zmienia kształt pod młotem.');
    s(d, 'gniewosz', 'Gotowe. Przymierz.');
    g(d, 'Leży jak ulał.');
    s(d, 'gniewosz', 'Bo to dobra robota. Dobromir byłby z ciebie dumny. Pewnie by tego nie powiedział.');
    fin();
  }
  // Żelazo u kupca Wojciecha, skóry u Bartosza (albo własne z polowań).
  // v60: cena u Kupca Wojciecha (zniżka za pomoc przy wozie w prologu, prolog-v60.js)
  const cenaKupca = n => (window.Prolog60 ? Prolog60.cena(n) : n);
  function kupiecOpcje() {
    const r = R(), need = 3 - ileZel(), CENA_ZELAZA = cenaKupca(CENA_Z);
    if (r.zbroja !== 1 || need <= 0) return [];
    return [{ text: 'Potrzebuję żelaza dla Gniewosza.', fn: () => {
      const d = open(N2.kupiec);
      s2(d, 'kupiec', 'Żelazo mam, w sztabach z miejskiej kuźni. Cztery monety za sztukę.');
      choices(d, [{ text: 'Kup ' + need + ' ' + pl(need) + '.', meta: 'Koszt: ' + need * CENA_ZELAZA + ' monet. Masz ' + S.p.gold + '.', disabled: S.p.gold < need * CENA_ZELAZA, fn: () => {
        const r2 = R(), n2 = 3 - ileZel(); if (n2 <= 0 || S.p.gold < n2 * CENA_ZELAZA) return;
        S.p.gold -= n2 * CENA_ZELAZA; r2.zelazo += n2; log('Kupiono ' + n2 + ' ' + pl(n2) + ' żelaza za ' + n2 * CENA_ZELAZA + ' monet.', 'heal'); closeDialog(); done();
      } }, { text: 'Wrócę później.', fn: closeDialog }]);
    } }];
  }
  function bartoszOpcje() {
    const r = R(), need = 2 - ileSkor();
    if (r.zbroja !== 1 || need <= 0) return [];
    return [{ text: 'Gniewosz potrzebuje dwóch skór na podszewkę.', fn: () => {
      const d = open(N2.bartosz);
      s2(d, 'bartosz', 'Dobre skóry zawsze mam. Pięć monet za sztukę, a jak upolujesz sam, to i taniej wyjdzie.');
      choices(d, [{ text: 'Kup ' + need + (need === 1 ? ' skórę.' : ' skóry.'), meta: 'Koszt: ' + need * CENA_SKORY + ' monet. Masz ' + S.p.gold + '.', disabled: S.p.gold < need * CENA_SKORY, fn: () => {
        const r2 = R(), n2 = 2 - ileSkor(); if (n2 <= 0 || S.p.gold < n2 * CENA_SKORY) return;
        S.p.gold -= n2 * CENA_SKORY; r2.skory += n2; log('Kupiono ' + n2 + (n2 === 1 ? ' skórę' : ' skóry') + ' od Bartosza za ' + n2 * CENA_SKORY + ' monet.', 'heal'); closeDialog(); done();
      } }, { text: 'Upoluję sam.', fn: closeDialog }]);
    } }];
  }

  /* ── 6. Grób ───────────────────────────────────────────────────── */
  const GROB = { x: 33, y: 12 }; // v58: kopiec pod dębem na Kamiennym zakręcie (kraina-v58.js)
  let blisko = false;
  function grobBlisko() {
    if (!S || S.map !== 'road3' || !S.prologue || !S.prologue.done) return false;
    const a = hero(); return Math.max(Math.abs(a.x - GROB.x), Math.abs(a.y - GROB.y)) <= 2;
  }
  function krok6() {
    const d = open('Kopiec pod dębem', 'scene');
    para(d, 'Stoisz przy kopcu. Ziemia na nim zdążyła już się osiąść, a wokół rośnie świeża trawa.');
    para(d, 'Dobromir kazał, żeby ktoś powiedział jego rodzinie, że chciał ich przeprosić. Pytanie, komu.');
    const wyb = k => () => {
      const r = R(); if (r.grob) return;
      r.grob = k; r.grobDzien = dzien();
      if (k === 'nikt') wpis('Grób: zdecydowałeś, że miejsce pochówku Dobromira zostanie Twoim sekretem.');
      else wpis(k === 'bogna' ? 'Grób: postanowiłeś powiedzieć Bognie, gdzie leży jej ojciec.' : 'Grób: postanowiłeś powiedzieć o kopcu tylko Jagnie.');
      closeDialog(); done();
    };
    choices(d, [{ text: 'Powiem Bognie.', fn: wyb('bogna') }, { text: 'Powiem tylko Jagnie.', fn: wyb('jagna') }, { text: 'Zostawię to dla siebie.', fn: wyb('nikt') }, { text: 'Jeszcze nie wiem.', meta: 'Wrócisz tu później.', fn: closeDialog }]);
  }
  function krok6a() {
    const r = R(); if (r.grobEtap) return;
    r.grobEtap = 1; r.grobDzien = dzien(); save();
    const d = open(N.bogna);
    g(d, 'Pochowałem go pod starym dębem przy trakcie. Chcesz tam pójść?');
    s(d, 'bogna', 'Powiedz drogę. Pójdę sama.');
    if (r.bognaNoc === 1) s(d, 'bogna', 'Ty i ja mamy swoje tajemnice. Ten kopiec będzie jedną z nich.');
    para(d, 'Wieczorem widzisz Bognę idącą traktem z pękiem rumianku w ręku.');
    fin();
  }
  function krok6b() {
    const r = R(); if (r.grobEtap) return;
    r.grobEtap = 1; r.grobDzien = dzien(); zaz(r, 2); Zadania.slawa(1, 'Jagna wie, gdzie leży jej dziadek');
    wpis('Grób: powiedziałeś Jagnie, gdzie leży jej dziadek. Obiecała, że matka się nie dowie.'); save();
    const d = open(N.jagna);
    g(d, 'Powiem ci, gdzie jest pochowany, ale na razie nikomu więcej.');
    s(d, 'jagna', 'Dlaczego mnie? Bo mama by nie chciała?');
    g(d, 'Bo wiem, że ty chcesz go zrozumieć.');
    s(d, 'jagna', 'Dobrze. Obiecuję, że mama się nie dowie.');
    para(d, 'Jagna odwraca głowę i długo patrzy na rzekę.');
    fin();
  }
  Hooks.wrap('render', function (_render6, ...__a) {
    const r0 = _render6.apply(this, __a);
    try {
      const teraz = grobBlisko();
      if (teraz && !blisko && S.flags.rodz && S.flags.rodz.krok >= 3 && !S.flags.rodz.grob && !$('dialog').open && !fighting() && !busy) { blisko = teraz; krok6(); }
      blisko = teraz;
    } catch (e) { console.warn('[rodzina50]', e); }
    return r0;
  });

  /* ── Droga z wioski na trakt z kopcem (zachodni skraj wsi) ─────── */
  function droga(st) {
    const v = st.maps && st.maps.village, r3 = st.maps && st.maps.road3;
    if (!v || !v.v41 || !r3 || !st.prologue || !st.prologue.done || st.flags.droga51) return;
    // v58: Kamienny zakręt (road3) ma stałe wyjście do wsi, a wieś stałe wyjście na zachód (kraina-v58.js, village-v41.js)
    if (r3.kr) { st.flags.droga51 = 1; return; }
    if (!v.exits.some(e => e.to === 'road3')) v.exits.push({ x: 1, y: 20, to: 'road3', tx: 61, ty: 12, label: 'Trakt' });
    for (const e of r3.exits) if (e.to === 'village') { e.tx = 2; e.ty = 20; }
    r3.name = 'Trakt pod Brzezinami';
    st.flags.droga51 = 1;
  }

  /* ── Rozmowy: przechwycenie talk ───────────────────────────────── */
  const _talk = talk;
  talk = function (n = null) {
    if (!S || !canAct() || tutorialLock() || fighting() || (n && !n.id)) return _talk(n);
    const a = hero(), who = n && n.id ? n : map().npcs.find(x => Math.abs(x.x - a.x) + Math.abs(x.y - a.y) <= 1);
    if (!who || Math.abs(who.x - a.x) + Math.abs(who.y - a.y) > 1) return _talk(n);
    const r = R();
    if (who.id === 'hunter') return wstrzyknij(bartoszOpcje(), who, n);
    if (!map().v41) return _talk(n);
    if (who.id === 'gniewosz' && r.krok === 0 && has('sword_d')) return gniewosz(who);
    if (who.id === 'gniewosz' && gniewoszOpcje().length) {
      const d = open(who.name); s(d, 'gniewosz', who.text || 'Dobra stal kosztuje. Przynieś, co masz do naprawy.');
      choices(d, [...gniewoszOpcje(), optBye]); log('Rozmowa: ' + who.name); return;
    }
    if (who.id === 'bogna') return bogna(who);
    if (who.id === 'jagna48' && jagna(who) !== null) return;
    if (who.id === 'merchant' && kupiecOpcje().length) {
      const d = open(who.name); s2(d, 'kupiec', 'Towar z miasta, uczciwa cena. Czego szukasz?');
      choices(d, [...kupiecOpcje(), optBye]); log('Rozmowa: ' + who.name); return;
    }
    if (who.id === 'c0') return wstrzyknij(martaOpcje(), who, n);
    return _talk(n);
  };
  // Nowe odpowiedzi na początku zwykłej rozmowy z NPC, którego okno buduje forage-v43.js (Marta, Bartosz).
  function wstrzyknij(extra, who, n) {
    if (!extra.length) return _talk(n);
    const off = Hooks.wrap('choices', function (next, d, opts) { off(); return next(d, [...extra, ...opts]); });
    try { return _talk(who); } finally { off(); }
  }

  /* ── Dziennik ──────────────────────────────────────────────────── */
  function etap(st) {
    const r = st.flags && st.flags.rodz;
    if (!r) return null;
    if (!r.krok) return r.imiona ? 'ksiega' : null;
    if (r.krok === 1) return 'miecz';
    if (r.krok >= 3) return 'wysluchala';
    if (!r.ziola) return 'zadrzwi';
    if (r.rum >= 2 && r.szar >= 2) return r.droga === 'pogodzenie' ? 'pogodzone' : r.droga === 'kupno' ? 'kupione' : 'zebrane';
    if (r.droga === 'zbieranie') return 'zbieranie';
    if (r.droga === 'pogodzenie') return r.przyznala ? 'przyznala' : 'pogodzenie';
    return 'ziola';
  }
  // Bieżące kroki po kroku 3 (wątki 4, 5 i 6 idą równolegle): lista tego, co jest do zrobienia.
  function dalejTekst(st) {
    const r = st.flags.rodz, o = [], q = st.quest || {};
    if (!r.imiona) o.push(q.stage === 'completed' ? 'Poproś Mateusza, żeby pomógł Ci przeczytać księgę Dobromira.' : 'Dalszy ciąg po kielichu i nauce liter u Mateusza.');
    else if (!r.wpisBogna) o.push('Przeczytaj w księdze wpis o Bognie (Ekwipunek, Księga).');
    else {
      if (!r.jagnaWpis) o.push('Jagna chce wiedzieć, czy w księdze jest coś o jej matce.');
      if (!r.bognaWpis && r.zaufanieBogny >= 2) o.push('Możesz powiedzieć Bognie o wpisie w księdze.');
    }
    if (r.krok >= 3) {
      if (r.zbroja === 1) o.push('Gniewosz przekuje zbroję: żelazo ' + Math.min(3, r.zelazo + Items40.countMat('zelazo', st.p)) + '/3 (kupiec Wojciech albo rozbiórka), skóry ' + Math.min(2, r.skory + Items40.countMat('skora', st.p)) + '/2 (Bartosz albo własne z polowań), 20 monet.');
      else if (!r.zbroja) o.push('Gniewosz może przekuć na Ciebie zbroję Dobromira.');
      if (!r.grob) o.push('Odwiedź kopiec Dobromira pod dębem przy trakcie (zachodni skraj wsi, wyjście „Trakt”).');
      else if (r.grob === 'bogna' && r.grobEtap < 2) o.push(r.grobEtap ? 'Porozmawiaj z Bogną przy łaźni.' : 'Powiedz Bognie, gdzie leży jej ojciec.');
      else if (r.grob === 'jagna' && !r.grobEtap) o.push('Powiedz Jagnie, gdzie leży jej dziadek.');
    }
    return o.join(' ') || 'Na razie nic więcej. Dalsze losy rodziny w kolejnych rozdziałach.';
  }
  Zadania.DEF.rodzina = {
    tytul: 'Rodzina z łaźni', kto: 'Bogna, gospodyni łaźni', gdzie: 'Brzeziny, łaźnia', slawa: 0, etap,
    etapy: {
      ksiega: { t: dalejTekst, znak: 'village' },
      miecz: { t: 'Idź do Bogny do łaźni. Nie mów, że od Gniewosza, i nie zaczynaj od miecza.', wpis: 'Znajomy miecz: Gniewosz odesłał Cię do Bogny, szefowej łaźni.', znak: 'village' },
      zadrzwi: { t: 'Porozmawiaj z Bogną jeszcze raz. Jagna radzi zacząć od ziół.', wpis: 'Wyrzucony za drzwi: Bogna nie chce słuchać o ojcu. Jagna radzi zacząć od ziół.', znak: 'village' },
      ziola: { t: 'Zdobądź po dwa pęki rumianku i szarotki. Marta, zielarka, nie sprzeda ich Bognie.', wpis: 'Zioła dla łaźni: przynieś Bognie po dwa pęki rumianku i szarotki. Marta jej nie sprzeda.', znak: 'village' },
      zbieranie: { t: 'Nazbieraj po dwa pęki rumianku i szarotki na łąkach na południe od wsi. Szarotka rośnie przy skałach.', wpis: 'Zioła dla łaźni: Marta powiedziała, gdzie rosną rumianek i szarotka. Nazbierasz je sam na łąkach.', znak: 'meadow' },
      pogodzenie: { t: 'Namów Bognę, żeby przyznała się Marcie do rozcieńczonych nalewek.', wpis: 'Zioła dla łaźni: Marta odda zioła za darmo, jeśli Bogna przyzna się do rozcieńczonych nalewek.', znak: 'village' },
      przyznala: { t: 'Przekaż Marcie, że Bogna przyznała jej rację i przeprasza.', wpis: 'Zioła dla łaźni: Bogna przyznała się i przeprasza Martę. Przekaż jej to.', znak: 'village' },
      pogodzone: { t: 'Zanieś zioła Bognie.', wpis: 'Zioła dla łaźni: Marta i Bogna wreszcie się dogadały. Zanieś zioła Bognie.', znak: 'village' },
      kupione: { t: 'Zanieś zioła Bognie.', wpis: 'Zioła dla łaźni: kupiłeś zioła od Marty. Zanieś je Bognie.', znak: 'village' },
      zebrane: { t: 'Zanieś zioła Bognie.', wpis: 'Zioła dla łaźni: masz po dwa pęki rumianku i szarotki. Zanieś je Bognie.', znak: 'village' },
      wysluchala: { t: dalejTekst, znak: 'village', wpis: 'Zioła dla łaźni: Bogna zgodziła się Cię wysłuchać. Wróć z czymś więcej niż słowami.' }
    }
  };

  /* ── Migracja zapisów: stan rodz i brakujące punkty ziół ──────────── */
  Hooks.wrap('upgradeState33', function (_up, st) {
    const r = _up(st);
    if (st && st.p && st.flags) {
      const z = R(st);
      droga(st);
      if (z.droga === 'zbieranie' && z.krok === 2 && !(z.rum >= 2 && z.szar >= 2) && st.maps && st.maps.meadow) {
        const left = (st.maps.meadow.forage43 || []).filter(n => n.k === 'rumianek' || n.k === 'szarotka').length;
        if (!left) posadz(st);
      }
    }
    return r;
  });

  window.Rodzina50 = { R, zbierz, posadz, etap, czytaj, dalejTekst, GROB };
})();
