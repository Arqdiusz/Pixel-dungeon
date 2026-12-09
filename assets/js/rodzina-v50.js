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
    return st.flags.rodz;
  }
  const has = (id, st = S) => { const p = st.p, hit = it => it && it.uniq === id; return Object.values(p.eq || {}).some(hit) || (p.bag || []).some(hit) || (p.juki || []).some(hit); };
  const s = (d, k, t) => say(d, N[k], T[k], t);
  const g = (d, t) => say(d, G, -1, t);
  const done = () => { save(); render(); };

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
    if (r.krok === 1 || (r.krok === 0 && S.flags.imiona48)) {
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
    const d = open(n.name);
    s(d, 'bogna', n.text || 'Łaźnia jest moja. Kto płaci, ten się grzeje, a kto rozrabia, wylatuje za próg.');
    choices(d, [optKapiel(), optBye]);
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
    para(d, 'Drzwi łaźni zamykają się za Tobą z trzaskiem.');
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
    s(d, 'marta', 'Rumianek rośnie przy strumieniu, szarotka wyżej, na skałkach. Tylko nie depcz mi grządek.');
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
      const rocks = m.obstacles.filter(o => o.type === 'rock').sort(() => Math.random() - .5);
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

  /* ── Rozmowy: przechwycenie talk ───────────────────────────────── */
  const _talk = talk;
  talk = function (n = null) {
    if (!S || !canAct() || tutorialLock() || fighting() || !map().v41 || (n && !n.id)) return _talk(n);
    const a = hero(), who = n && n.id ? n : map().npcs.find(x => Math.abs(x.x - a.x) + Math.abs(x.y - a.y) <= 1);
    if (!who || Math.abs(who.x - a.x) + Math.abs(who.y - a.y) > 1) return _talk(n);
    const r = R();
    if (who.id === 'gniewosz' && r.krok === 0 && has('sword_d')) return gniewosz(who);
    if (who.id === 'bogna') return bogna(who);
    if (who.id === 'c0') {
      const extra = martaOpcje();
      if (extra.length) {
        // nowa odpowiedź na początku zwykłej rozmowy z Martą (forage-v43.js)
        const _ch = choices;
        choices = function (d, opts) { choices = _ch; return _ch(d, [...extra, ...opts]); };
        try { return _talk(who); } finally { if (choices !== _ch) choices = _ch; }
      }
    }
    return _talk(n);
  };

  /* ── Dziennik ──────────────────────────────────────────────────── */
  function etap(st) {
    const r = st.flags && st.flags.rodz;
    if (!r || !r.krok) return null;
    if (r.krok === 1) return 'miecz';
    if (r.krok >= 3) return 'wysluchala';
    if (!r.ziola) return 'zadrzwi';
    if (r.rum >= 2 && r.szar >= 2) return r.droga === 'pogodzenie' ? 'pogodzone' : r.droga === 'kupno' ? 'kupione' : 'zebrane';
    if (r.droga === 'zbieranie') return 'zbieranie';
    if (r.droga === 'pogodzenie') return r.przyznala ? 'przyznala' : 'pogodzenie';
    return 'ziola';
  }
  Zadania.DEF.rodzina = {
    tytul: 'Rodzina z łaźni', kto: 'Bogna, gospodyni łaźni', gdzie: 'Brzeziny, łaźnia', slawa: 0, etap,
    etapy: {
      miecz: { t: 'Idź do Bogny do łaźni. Nie mów, że od Gniewosza, i nie zaczynaj od miecza.', wpis: 'Znajomy miecz: Gniewosz odesłał Cię do Bogny, szefowej łaźni.', znak: 'village' },
      zadrzwi: { t: 'Porozmawiaj z Bogną jeszcze raz. Jagna radzi zacząć od ziół.', wpis: 'Wyrzucony za drzwi: Bogna nie chce słuchać o ojcu. Jagna radzi zacząć od ziół.', znak: 'village' },
      ziola: { t: 'Zdobądź po dwa pęki rumianku i szarotki. Marta, zielarka, nie sprzeda ich Bognie.', wpis: 'Zioła dla łaźni: przynieś Bognie po dwa pęki rumianku i szarotki. Marta jej nie sprzeda.', znak: 'village' },
      zbieranie: { t: 'Nazbieraj po dwa pęki rumianku i szarotki na łąkach na południe od wsi. Szarotka rośnie przy skałach.', wpis: 'Zioła dla łaźni: Marta powiedziała, gdzie rosną rumianek i szarotka. Nazbierasz je sam na łąkach.', znak: 'meadow' },
      pogodzenie: { t: 'Namów Bognę, żeby przyznała się Marcie do rozcieńczonych nalewek.', wpis: 'Zioła dla łaźni: Marta odda zioła za darmo, jeśli Bogna przyzna się do rozcieńczonych nalewek.', znak: 'village' },
      przyznala: { t: 'Przekaż Marcie, że Bogna przyznała jej rację i przeprasza.', wpis: 'Zioła dla łaźni: Bogna przyznała się i przeprasza Martę. Przekaż jej to.', znak: 'village' },
      pogodzone: { t: 'Zanieś zioła Bognie.', wpis: 'Zioła dla łaźni: Marta i Bogna wreszcie się dogadały. Zanieś zioła Bognie.', znak: 'village' },
      kupione: { t: 'Zanieś zioła Bognie.', wpis: 'Zioła dla łaźni: kupiłeś zioła od Marty. Zanieś je Bognie.', znak: 'village' },
      zebrane: { t: 'Zanieś zioła Bognie.', wpis: 'Zioła dla łaźni: masz po dwa pęki rumianku i szarotki. Zanieś je Bognie.', znak: 'village' },
      wysluchala: { t: 'Bogna zgodziła się Cię wysłuchać. Dalszy ciąg po kielichu i nauce liter u Mateusza.', wpis: 'Zioła dla łaźni: Bogna zgodziła się Cię wysłuchać. Wróć z czymś więcej niż słowami.' }
    }
  };

  /* ── Migracja zapisów: stan rodz i brakujące punkty ziół ──────────── */
  const _up = upgradeState33;
  upgradeState33 = function (st) {
    const r = _up(st);
    if (st && st.p && st.flags) {
      const z = R(st);
      if (z.droga === 'zbieranie' && z.krok === 2 && !(z.rum >= 2 && z.szar >= 2) && st.maps && st.maps.meadow) {
        const left = (st.maps.meadow.forage43 || []).filter(n => n.k === 'rumianek' || n.k === 'szarotka').length;
        if (!left) posadz(st);
      }
    }
    return r;
  };

  window.Rodzina50 = { R, zbierz, posadz, etap };
})();
