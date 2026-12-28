'use strict';
/* przewodnik-v93.js — samouczki, które prowadzą krok po kroku (prośba Arka 27.12: czytelnie, za rękę, z mrugającymi ikonami).
 *
 * Lekcja to krótka lista kroków. Na ekranie jest zawsze jeden krok: karta #prz93 z poleceniem i zwijanym wyjaśnieniem
 * „Dlaczego?”, a na miejscu, którego trzeba dotknąć, mruga ramka ze strzałką (#mig93). Krok mija sam, gdy gracz zrobi,
 * co trzeba. Krok z samym wyjaśnieniem ma przycisk „Rozumiem”.
 *
 * Krok wynika ze stanu gry, a nie z licznika: pokazuje się pierwszy krok, którego `jest()` nie zwraca prawdy. Gdy gracz
 * zamknie okno w połowie, karta wraca do „otwórz okno”. Zapis i cofanie niczego nie psują.
 *
 * Lekcja: { id, nazwa, kiedy(), kroki: [krok] } albo { ..., wybierz() → krok|null } dla walki, gdzie kolejność zależy od planszy.
 * Krok: { k, t: tytuł, x: polecenie, d: wyjaśnienie, cel: () => selektor | element | [..] | {x, y} pole planszy, jest(), ok: 1 }.
 * Pamięć: S.flags.prz93 = { lekcje: {id: 1}, ok: {'id:k': 1}, n: {licznik: ile} }. Wyłącznik: Opcje → Samouczki.
 * Karta stoi w oknie gry, a gdy krok dzieje się w oknie dialogowym, pod jego tytułem. Teksty bez liczb z walki, bo te się zmieniają.
 * Kolory: --pas89-…, --prz93-… w theme.css. Wygląd: przewodnik-v93.css. Ładowany po samouczek-v89.js. */
(() => {
  const el = (q) => [...document.querySelectorAll(q)].find((b) => b.getClientRects().length) || null;
  const okno = () => $('dialog').open;
  // Okno poznajemy po treści: nazwa widoku (dataset.view) zależy od tego, skąd je otwarto.
  const WIDOK = { gear: '.board40', camp: '.ob70', character: '.ok-poz', skills: '.um-sek', map: '.mp64' };
  const widok = (v) => okno() && !!$('dialog').querySelector(WIDOK[v]);
  const pam = () => {
    const f = S.flags.prz93 || (S.flags.prz93 = {});
    f.lekcje = f.lekcje || {};
    f.ok = f.ok || {};
    f.n = f.n || {};
    return f;
  };
  const ile = (k) => (S.flags.prz93 && S.flags.prz93.n && S.flags.prz93.n[k]) || 0;
  const licz = (k) => { const n = pam().n; n[k] = Math.min(99, (n[k] || 0) + 1); };
  const wlaczony = () => Ustawienia.get('samouczki') !== false;
  // Na telefonie klawiszy nie wymieniamy.
  const mysz = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const klaw = (k) => (mysz ? ' [' + k + ']' : '');
  const pr = () => S.prologue || {};
  const poPrologu = () => pr().done && S.flags.wybor60 === 1;
  const kto = () => (asMaster() ? 'Dobromir' : 'Zbyszko');
  const M = (n) => '#act39 [data-m="' + n + '"]';
  const PAS = (n) => '#pas86 [aria-label="' + n + '"]';

  /* ── Walka: co teraz ───────────────────────────────────────────── */
  const wrogowie = () => map().enemies.filter((e) => e.hp > 0 && S.combat.ids.includes(e.id));
  const odl = (e) => Math.abs(e.x - hero().x) + Math.abs(e.y - hero().y);
  const wZasiegu = () => wrogowie().filter((e) => line(hero(), e, Items40.reach())).sort((a, b) => odl(a) - odl(b));
  function poleDoWroga() {
    const pola = [...Ruch39.reachable().keys()].map((k) => k.split(',').map(Number)), w = wrogowie().sort((a, b) => odl(a) - odl(b))[0];
    if (!w || !pola.length) return null;
    const [x, y] = pola.sort((a, b) => Math.abs(a[0] - w.x) + Math.abs(a[1] - w.y) - Math.abs(b[0] - w.x) - Math.abs(b[1] - w.y))[0];
    return Math.abs(x - w.x) + Math.abs(y - w.y) < odl(w) ? { x, y } : null;
  }
  const krwawi = () => { const a = hero(); return Prolog60.krwawi(a) || Statusy91.aktywny(a, 'krew'); };
  const maOpatrunek = () => [...S.p.bag, ...(Items40.jukiAccess() ? [] : S.p.juki || [])].some((i) => i.kind === 'opatrunek');
  const przyciskOpatrz = () => [...document.querySelectorAll('.pkc button, .pkp button')].find((b) => /^Opatrz ranę/.test(b.textContent)) || null;

  const KROK = {
    oddech: { k: 'oddech', t: 'Złap oddech: Obrona', x: 'Brakuje staminy na cios. Dotknij mrugającej tarczy' + klaw('E') + '.', d: 'Każdy cios kosztuje staminę (żółty pasek). Obrona oddaje jej część i osłania przed ciosami. Możesz też łyknąć z flaszki staminy przy pasie.', cel: () => M(4) },
    cios: { k: 'cios', t: 'Uderz', x: 'Wróg jest w zasięgu. Dotknij dużego przycisku Cios' + klaw('1') + '.', d: 'Liczby na przycisku to obrażenia, a po kresce koszt staminy. O sile ciosu decydują broń i Siła. Po ciosie twoja tura się kończy i ruszają się wrogowie.', cel: () => M('g') },
    wskaz: { k: 'wskaz', t: 'Wskaż wroga', x: 'Dotknij wroga, który mruga na planszy.', d: 'Kwadrat na planszy to kursor. Duży przycisk robi to, na co pozwala pole pod kursorem: na wrogu jest Cios, na wolnym polu Idź.', cel: () => wZasiegu()[0] },
    podejdz: { k: 'podejdz', t: 'Podejdź do wroga', x: 'Wróg stoi za daleko. Dotknij mrugającego pola, a potem przycisku Idź.', d: 'Jasne pola to te, na które możesz wejść w tej turze. Po ruchu wciąż możesz uderzyć. Odejście od wroga, który stoi obok, daje mu darmowy cios.', cel: () => poleDoWroga() },
    idz: { k: 'idz', t: 'Idź', x: 'Pole wybrane. Dotknij dużego przycisku Idź.', d: 'Pomyłka? Przycisk Cofnij wraca o jeden ruch.', cel: () => M('g') },
    czekaj: { k: 'czekaj', t: 'Zasłoń się i czekaj', x: 'Dziś nie dosięgniesz wroga. Dotknij tarczy' + klaw('E') + ', niech podejdzie sam.', d: 'Obrona kończy turę, osłania i oddaje trochę staminy. To dobry sposób, żeby wróg zmarnował siły na dojście.', cel: () => M(4) },
  };
  function zwyklyCios() {
    const typ = Kursor87.stan().typ, blisko = wZasiegu();
    if (hero().sta < attackCost(0)) return KROK.oddech;
    if (blisko.length) return typ === 'atak' ? KROK.cios : KROK.wskaz;
    if (typ === 'idz') return KROK.idz;
    return poleDoWroga() ? KROK.podejdz : KROK.czekaj;
  }

  /* ── Lekcje (pierwsza pasująca wygrywa) ────────────────────────── */
  const LEKCJE = [
    /* Prolog */
    {
      id: 'zamach', nazwa: 'Walka z wilkami',
      kiedy: () => tutorialLock(),
      kroki: [
        { k: 'tury', t: 'Teraz twój ruch', x: 'Walka idzie na zmianę: najpierw ty, potem wrogowie. Wilki czekają, więc spokojnie się rozejrzyj.', d: 'U góry widzisz kolejność: Ty, a po tobie każdy z wrogów. Czerwony pasek nad wilkiem to jego życie, żółty to stamina.', cel: () => '#axis39', ok: 1 },
        { k: 'zamach', t: 'Użyj szerokiego zamachu', x: 'Dotknij mrugającego przycisku Zamach' + klaw('3') + '. Trafi wszystkich wokół Dobromira.', d: 'Zwykły cios trafia jednego wroga. Zamach zużywa Moc, czyli niebieski pasek u góry. Moc wraca dopiero po pełnym odpoczynku, więc trzymaj ją na trudną chwilę.', cel: () => M(2) },
      ],
    },
    {
      id: 'zbyszko', nazwa: 'Ruch Zbyszka',
      kiedy: () => !!el('#ruch89'),
      wybierz: () => (el('#ruch89 [data-a=pchnij]:not([disabled])')
        ? { k: 'pchnij', t: 'Teraz Zbyszko', x: 'Giermek ma własnego przeciwnika. Dotknij „Pchnij mieczem”.', d: 'Dobromir i Zbyszko ruszają się po kolei. „Zasłoń się” wybierz, gdy Zbyszko ma mało życia.', cel: () => '#ruch89 [data-a=pchnij]' }
        : { k: 'zaslon', t: 'Teraz Zbyszko', x: 'Zbyszko nie dosięgnie wroga albo jest zmęczony. Dotknij „Zasłoń się”.', d: 'Obrona osłania giermka i oddaje mu trochę staminy, gdy ktoś go uderzy.', cel: () => '#ruch89 [data-a=zaslon]' }),
    },
    {
      id: 'krew', nazwa: 'Krwawienie',
      kiedy: () => krwawi() && (maOpatrunek() || !!przyciskOpatrz()) && !tutorialLock() && (!okno() || widok('gear')),
      kroki: [
        { k: 'otworz', t: 'Zatrzymaj krwawienie', x: 'Rana krwawi i co rundę zabiera życie. Dotknij mrugającej ikony i otwórz ekwipunek' + klaw('I') + '.', d: 'Krwawienie poznasz po czerwonej kropli w nagłówku. Zatrzymuje je tylko opatrunek. Kupisz go potem u Marty, zielarki w Brzezinie.', cel: () => PAS('Ekwipunek'), jest: () => widok('gear') },
        { k: 'wez', t: 'Weź opatrunek', x: 'Dotknij opatrunku, który mruga.', d: 'Sakwę masz przy sobie. Juki wiszą przy koniu i w walce sięgniesz do nich tylko z siodła.', cel: () => el('dialog .t40[data-k^="bag:"][aria-label="Opatrunek"]') || el('dialog .t40[aria-label="Opatrunek"]'), jest: () => !!przyciskOpatrz() },
        { k: 'opatrz', t: 'Opatrz ranę', x: 'Dotknij „Opatrz ranę”.', d: 'W walce opatrywanie zajmuje turę, ale oddaje też trochę życia i staminy. Poza walką nic nie kosztuje.', cel: przyciskOpatrz },
      ],
    },
    {
      id: 'napad', nazwa: 'Obrona',
      kiedy: () => fighting() && pr().oboz89 === 'walka' && pr().swit89 === 'obrona' && !okno(),
      kroki: [{ k: 'obrona', t: 'Zasłoń się', x: 'Zbóje już biorą zamach. Dotknij mrugającej tarczy' + klaw('E') + '.', d: 'Obrona zmniejsza obrażenia, daje szansę na parowanie, czyli odbicie ciosu, i oddaje część staminy. Przydaje się, gdy jesteś zmęczony albo wrogów jest kilku.', cel: () => M(4) }],
    },
    {
      id: 'brunon', nazwa: 'Parowanie i okazja',
      kiedy: () => fighting() && S.map === 'road3' && !pr().done && !okno() && (!!S.combat.okazja || (!S.combat.lekcjaParowania60 && !S.combat.okazjaUzyta && wZasiegu().length > 0)),
      wybierz: () => (S.combat.okazja
        ? { k: 'okazja', t: 'Okazja! Pchnij sztyletem', x: 'Odbity cios odsłonił wroga. Dotknij mrugającego sztyletu.', d: 'Pchnięcie bronią podręczną nie zajmuje tury, więc zaraz po nim możesz jeszcze uderzyć mieczem. Taka okazja trafia się po parowaniu, raz na walkę.', cel: () => M(3) }
        : { k: 'garda', t: 'Przyjmij cios na tarczę', x: 'Wrogów jest wielu. Dotknij tarczy' + klaw('E') + ' i spróbuj odbić cios.', d: 'Odbity cios nie boli, a wróg na chwilę się odsłania. Szansę na to pokazuje cecha Parowanie w oknie Postać.', cel: () => M(4) }),
    },
    {
      id: 'cios', nazwa: 'Zwykły cios',
      kiedy: () => fighting() && asMaster() && !tutorialLock() && !okno() && ile('cios') < 3,
      wybierz: zwyklyCios,
    },
    {
      id: 'ruch', nazwa: 'Pierwsze kroki',
      kiedy: () => !pr().done && S.map === 'road1' && !pr().wolves && !fighting() && !okno(),
      kroki: [
        { k: 'idz', t: 'Rusz w drogę', x: mysz ? 'Trzymaj na klawiaturze strzałkę w prawo albo przytrzymaj mrugający przycisk.' : 'Przytrzymaj mrugającą strzałkę. Dobromir jedzie, dopóki trzymasz palec.', d: 'Romb pośrodku działa jak gałka: przeciągnij go w bok, a bohater ruszy w tę stronę.', cel: () => '#pad button[data-dx="1"]', jest: () => ile('krok') >= 3 },
        { k: 'cel', t: 'Jedź za kółkiem', x: 'Kółko z jedynką pokazuje, dokąd jechać. Gdy cel jest daleko, strzałka przy kółku wskazuje kierunek.', d: 'Kółko prowadzi do głównego zadania. Sprawy poboczne poznasz po strzałkach nad głowami ludzi i sam zdecydujesz, czy się nimi zająć.', cel: () => '#cel89', ok: 1 },
        { k: 'cofnij', t: 'Pomyłka? Cofnij', x: 'Ten przycisk cofa ostatni ruch, najwyżej pięć razy.', d: 'Działa także w walce, więc możesz spokojnie próbować.', cel: () => '#pas86 .undo39', ok: 1 },
      ],
    },
    {
      id: 'zejscie', nazwa: 'Miejsce na obóz',
      kiedy: () => pr().oboz89 === 'zejdz' && !pr().done && !fighting() && !okno(),
      kroki: [{ k: 'idz', t: 'Zejdź z traktu', x: 'Idź za kółkiem z jedynką na polanę po południowej stronie traktu.', d: 'Przy drodze ogień widać z daleka. Między drzewami trudniej was znaleźć, choć i tam w nocy bywa niebezpiecznie.', cel: () => '#cel89' }],
    },
    {
      id: 'oboz', nazwa: 'Obóz',
      kiedy: () => Samouczek89.obozWolny() && !fighting(),
      kroki: (() => {
        const spij = () => pr().oboz89 === 'spij', zak = (z) => !!el('#dialog .tabs40 .on[data-zak=' + z + ']');
        return [
          { k: 'otworz', t: 'Otwórz obóz', x: 'Dotknij mrugającego ogniska' + klaw('E') + '.', d: 'Po prologu rozbijesz obóz tak samo: tym przyciskiem, w każdym miejscu, poza walką.', cel: () => PAS('Obóz'), jest: () => widok('camp') },
          { k: 'poco', t: 'Do czego służy obóz', x: 'Tu odpoczywasz, gotujesz i karmisz konia. Każda z tych rzeczy ma swoją zakładkę.', d: 'Dziś zostajecie tu na noc: najpierw kolacja, potem sen.', cel: () => '#dialog .tabs40', jest: spij, ok: 1 },
          { k: 'kuchnia', t: 'Najpierw kolacja', x: 'Dotknij zakładki Gotowanie.', d: 'Posiłek leczy i daje bonus na wiele godzin, na przykład więcej siły albo staminy. Działa jeden bonus naraz.', cel: () => '#dialog [data-zak=g]', jest: () => spij() || zak('g') },
          { k: 'danie', t: 'Wybierz potrawę', x: 'Dotknij rosołu, który mruga.', d: 'Wyszarzonych potraw nie ugotujesz: nie znasz przepisu albo brakuje składników. Pod spodem widzisz, co masz, a czego potrzeba.', cel: () => '#dialog [data-dan=rosol]', jest: () => spij() || !!el('#dialog [data-gotuj]') },
          { k: 'skladniki', t: 'Sprawdź składniki', x: 'Pierwsza liczba mówi, ile masz, druga, ile zużyje potrawa. Na jeden rosół starczy.', d: 'Mięso daje polowanie, a warzywa, grzyby i owoce zbierzesz po drodze. Dotknij składnika, a zobaczysz, skąd go wziąć.', cel: () => '#dialog .skls', jest: spij, ok: 1 },
          { k: 'bonus', t: 'Co ci da posiłek', x: 'Po prawej widzisz bonus i to, na ile godzin starczy. Każda potrawa daje inny.', d: 'Działa jeden bonus naraz, nowy zastępuje stary. Kto je raz za razem, przejada się i słabnie.', cel: () => '#dialog .polki', jest: spij, ok: 1 },
          { k: 'gotuj', t: 'Ugotuj', x: 'Dotknij przycisku na dole okna.', d: 'Czas posiłku nie płynie, gdy śpisz, więc bonusu wystarczy na jutro.', cel: () => '#dialog [data-gotuj]', jest: spij },
          { k: 'sen', t: 'Teraz sen', x: 'Dotknij zakładki Odpoczynek.', d: 'Stamina wraca powoli także w marszu, ale Moc odnawia tylko pełny odpoczynek.', cel: () => '#dialog [data-zak=o]', jest: () => zak('o') },
          { k: 'rodzaje', t: 'Cztery rodzaje odpoczynku', x: 'Drzemka i Postój są krótkie i oddają trochę sił. Nocleg trwa osiem godzin. „Do pełna” kończy się, gdy odzyskasz wszystkie siły.', d: 'Pod nazwą widzisz, ile godzin prześpisz i jakie jest ryzyko napadu.', cel: () => '#dialog .tryby', ok: 1 },
          { k: 'ryzyko', t: 'Ryzyko napadu', x: 'Każdy słupek to jedna godzina. Im wyższy, tym łatwiej o napad.', d: 'Najgroźniej jest w nocy, w dziczy. We wsi nic ci nie grozi. Lepszy zestaw obozowy zmniejsza ryzyko.', cel: () => '#dialog .os', ok: 1 },
          { k: 'nocleg', t: 'Wybierz Nocleg', x: 'Dotknij Noclegu, który mruga.', d: 'To pełny odpoczynek: wraca Moc, flaszki się napełniają, a rano jesteś Wypoczęty i masz więcej staminy.', cel: () => '#dialog [data-tryb=nocleg]', jest: () => !!el('#dialog [data-tryb=nocleg][aria-pressed=true]') },
          { k: 'spij', t: 'Kładź się', x: 'Dotknij „Odpocznij” na dole.', d: 'Paski u góry pokazują, ile sił odzyskasz, jeśli nikt was nie obudzi.', cel: () => '#dialog [data-spij]' },
        ];
      })(),
    },
    {
      id: 'mapa', nazwa: 'Plansza i mapa',
      kiedy: () => !pr().done && pr().oboz89 === 'po' && S.map === 'road1' && !fighting() && (!okno() || widok('map')),
      kroki: (() => {
        const ok = (k) => !!pam().ok['mapa:' + k], swiat = () => !!el('#dialog .mp64.swiat');
        return [
          { k: 'lupa', t: 'Lupa', x: 'Przybliża i oddala planszę.', d: 'To samo zrobisz dwoma palcami na planszy.', cel: () => '#zoom38', jest: okno, ok: 1 },
          { k: 'oko', t: 'Oko', x: 'Pokazuje, dokąd patrzą wrogowie. Gdy wejdziesz na żółte pole, zaczną walkę.', d: 'Niebieskie pola to twoje pole widzenia. Dotknij oka jeszcze raz, a wszystko zniknie.', cel: () => '#mapbtn39 [aria-label="Pola widzenia wrogów"]', jest: okno, ok: 1 },
          { k: 'mapa', t: 'Otwórz mapę', x: 'Dotknij mrugającego kompasu' + klaw('M') + '.', cel: () => '#map39', jest: () => widok('map') || ok('swiatok') },
          { k: 'lokalna', t: 'Mapa okolicy', x: 'To kraina, w której jesteś. Czerwone kółko to ty. Puste miejsca dopiero odkryjesz.', d: 'Mapa odkrywa się, gdy idziesz. Zaznacza też wyjścia i ludzi, którzy mają do ciebie sprawę.', cel: () => '#dialog .mp64Mapa', jest: swiat, ok: 1 },
          { k: 'swiat', t: 'Teraz cały świat', x: 'Dotknij zakładki „Świat”.', cel: () => '#dialog .mp64Tabs button:nth-child(2)', jest: () => swiat() || ok('swiatok') },
          { k: 'swiatok', t: 'Mapa świata', x: 'Kolorowe miejsca już znasz, szare dopiero odkryjesz. Romb z jedynką to Brzezina, cel podróży.', d: 'Mapę przesuniesz palcem. Z każdą nową krainą robi się na niej więcej kolorów, a przy rombach zobaczysz swoje zadania.', cel: () => '#dialog .mp64Mapa', ok: 1 },
          { k: 'zamknij', t: 'Ruszaj w drogę', x: 'Zamknij mapę krzyżykiem i jedź za kółkiem.', d: 'W zakładce „Zadania” sprawdzisz później, co masz do zrobienia.', cel: () => '#closeDialog', jest: () => !okno() },
        ];
      })(),
    },
    {
      id: 'wybor', nazwa: 'Broń i zbroja',
      kiedy: () => S.flags.wybor60 === 'czeka' && !!el('.wyb60'),
      kroki: [
        { k: 'bron', t: 'Wybierz broń', x: 'Dotknij jednej z czterech broni. Każda jest dobra na początek.', d: 'Pałka bije mocno i nie wymaga wprawy. Kord jest lekki i lepiej paruje. Siekiera uderza najmocniej, ale męczy. Włócznia sięga wroga z dwóch pól.', cel: () => [...document.querySelectorAll('.wyb60[data-slot=weapon]')], jest: () => !!el('.wyb60[data-slot=weapon][aria-pressed=true]') },
        { k: 'zbroja', t: 'Wybierz zbroję', x: 'Teraz dotknij jednej z trzech zbroi.', d: 'Przeszywanica daje najwięcej życia, kubrak staminę, a w kożuszku szybciej odzyskujesz siły.', cel: () => [...document.querySelectorAll('.wyb60[data-slot=armor]')], jest: () => !!el('.wyb60[data-slot=armor][aria-pressed=true]') },
        { k: 'biore', t: 'Weź rzeczy', x: 'Dotknij „Biorę”. Do tej chwili możesz jeszcze zmienić wybór.', d: 'To cudze rzeczy, więc działają trochę słabiej. W Brzezinie rzemieślnicy dopasują je do ciebie.', cel: () => '#progressButton' },
      ],
    },

    /* Po prologu */
    {
      id: 'ekwipunek', nazwa: 'Ekwipunek',
      kiedy: () => poPrologu() && widok('gear') && !fighting(),
      kroki: [
        { k: 'slot', t: 'To masz na sobie', x: 'Ramki wokół Zbyszka to miejsca na broń i ubiór. Dotknij rzeczy, a zobaczysz, co daje. Plus oznacza wolne miejsce.', d: 'Liczba w rogu to poziom rzeczy. Zwykła rzecz pasuje od razu, lepsze wymagają poziomu albo Siły.', cel: () => [...document.querySelectorAll('.fr40[data-slot=weapon], .fr40[data-slot=armor]')], ok: 1 },
        { k: 'pas', t: 'Flaszki przy pasie', x: 'Czerwona leczy życie, żółta oddaje staminę. Wypijesz je też w środku walki.', d: 'Łyk w walce nie zajmuje tury, ale na turę możesz wypić tylko jeden. Flaszki napełniają się podczas snu. Dodatkowe miejsca przy pasie daje lepsza zbroja.', cel: () => [...document.querySelectorAll('.fl61')], ok: 1 },
        { k: 'sakwa', t: 'Sakwa i juki', x: 'Sakwę nosisz przy sobie. Juki wiszą przy siodle Chabra i mieszczą dwa razy więcej.', d: 'Gdy w sakwie brakuje miejsca, przełóż rzeczy do juków. Sięgniesz do nich, gdy koń stoi blisko.', cel: () => '#sakwa40', ok: 1 },
        { k: 'zamknij', t: 'Ruszaj dalej', x: 'Zamknij okno krzyżykiem.', d: 'Do ekwipunku wrócisz przyciskiem „ekwipunek”.', cel: () => '#closeDialog' },
      ],
    },
    {
      id: 'walka', nazwa: 'Pierwsza samodzielna walka',
      kiedy: () => fighting() && poPrologu() && !okno() && ile('sam') < 3,
      wybierz: () => (pam().ok['walka:tura'] ? zwyklyCios()
        : { k: 'tura', t: 'Walczysz sam', x: 'W swojej turze możesz się przesunąć i zrobić jedną rzecz: uderzyć albo się zasłonić.', d: 'Mocny cios zadaje więcej, ale kosztuje dużo staminy. Gdy brakuje życia lub staminy, łyknij z flaszki.', cel: () => '#axis39', ok: 1 }),
    },
    {
      id: 'flaszka', nazwa: 'Flaszka życia',
      kiedy: () => fighting() && poPrologu() && !okno() && hero().hp < total('hp') / 2 && Mikstury53.P().hp.l > 0 && S.combat.lyk53 !== S.combat.round,
      kroki: [
        { k: 'pas', t: 'Masz mało życia', x: 'Dotknij mrugających flaszek.', d: 'Łyk nie zajmuje tury, więc zaraz po nim możesz jeszcze uderzyć albo się zasłonić.', cel: () => '#pas86 .poty86', jest: () => !!el('#pas86 [data-f=hp]') },
        { k: 'lyk', t: 'Wypij łyk', x: 'Dotknij czerwonej flaszki.', d: 'Na turę możesz wypić jeden łyk. Flaszki napełniają się podczas snu, a ciężka wygrana walka dolewa po łyku.', cel: () => '#pas86 [data-f=hp]' },
      ],
    },
    {
      id: 'rownowaga', nazwa: 'Brak równowagi',
      kiedy: () => fighting() && !okno() && Statusy91.aktywny(hero(), 'rownowaga'),
      kroki: [{ k: 'info', t: 'Brak równowagi', x: 'Mocny cios zbił cię z nóg. Przez tę rundę ruszasz się wolniej i nie odbijesz ciosu.', d: 'Obrona nadal zmniejsza obrażenia. Za rundę wszystko wróci do normy.', cel: () => '#stany94', ok: 1 }],
    },
    {
      id: 'misja', nazwa: 'Pierwsze zadanie',
      kiedy: () => poPrologu() && S.quest && !S.quest.discovered && !fighting() && (!okno() || widok('map')),
      kroki: [
        { k: 'cel', t: 'Twoje pierwsze zadanie', x: 'Jedź do Brzeziny, do księdza Mateusza. Kółko z jedynką pokazuje drogę.', d: 'Zanim z nim porozmawiasz, inne wyjścia z krainy są zamknięte. Potem pojedziesz, dokąd chcesz.', cel: () => '#cel89', ok: 1 },
        { k: 'mapa', t: 'Otwórz mapę', x: 'Dotknij mrugającego kompasu' + klaw('M') + '.', d: 'Mapa odkrywa się w miarę jazdy.', cel: () => '#map39', jest: () => ile('mapa') > 0 },
        { k: 'wmapie', t: 'Mapa i zadania', x: 'Tu widzisz okolicę. W zakładce Zadania sprawdzisz, co masz do zrobienia. Obejrzyj i zamknij krzyżykiem.', d: 'Zielony znacznik to ktoś, kto ma dla ciebie coś nowego, żółty to zadanie w toku, a szary to usługi, na przykład kowal.', cel: () => '#closeDialog', jest: () => !okno() },
      ],
    },
    {
      id: 'ksiadz', nazwa: 'Pierwsze zadanie',
      kiedy: () => poPrologu() && S.quest && !S.quest.discovered && S.map === 'village' && !fighting() && !okno() && blisko(Samouczek89.cel()) && !!el('#act39 [data-m="g"][aria-label="Rozmowa"]'),
      kroki: [{ k: 'gadaj', t: 'To ksiądz Mateusz', x: 'Jesteś na miejscu. Dotknij dużego przycisku' + klaw('F') + ' i porozmawiaj.', d: 'Po tej rozmowie wszystkie drogi stoją otworem, a zadania znajdziesz w dzienniku.', cel: () => M('g') }],
    },
    {
      id: 'kon', nazwa: 'Jazda konna',
      kiedy: () => poPrologu() && mounted() && !fighting() && !okno() && ile('sam-krok') >= 6,
      kroki: [
        { k: 'tryb', t: 'Stęp i galop', x: 'Mrugający przycisk zmienia tempo jazdy.', d: 'Stępem jedziesz wolniej, ale odpoczywasz w siodle. Galopem jedziesz dwa razy szybciej, lecz stamina wtedy nie wraca.', cel: () => M(1), ok: 1 },
        { k: 'zsiadz', t: 'Zsiadanie', x: 'Tym przyciskiem zsiadasz i wsiadasz' + klaw('R') + '.', d: 'Koń ma własną energię i męczy się w drodze. Gdy zsiądziesz, idzie za tobą. Zawołasz go gwizdem, a sił dodasz mu paszą.', cel: () => M(4), ok: 1 },
      ],
    },
    {
      id: 'glodnykon', nazwa: 'Zmęczony koń',
      kiedy: () => poPrologu() && !fighting() && !okno() && S.p.horse.power <= S.p.horse.maxPower * 0.25 && !!el(M(3) + ':not([disabled])'),
      kroki: [{ k: 'karm', t: 'Koń opada z sił', x: 'Nakarm go mrugającym przyciskiem albo rozbij obóz.', d: 'Bez energii koń cię nie poniesie. Owoce, warzywa i owies dodają mu sił od razu, a sen odnawia je po kilku godzinach.', cel: () => M(3), ok: 1 }],
    },
    {
      id: 'rozmowa', nazwa: 'Rozmowa',
      kiedy: () => !fighting() && !okno() && !tutorialLock() && !!el('#act39 [data-m="g"][aria-label="Rozmowa"]') && !Samouczek89.obozWolny(),
      kroki: [{ k: 'gadaj', t: 'Porozmawiaj', x: 'Ktoś stoi obok. Dotknij dużego przycisku' + klaw('F') + '.', d: 'Duży przycisk zmienia się zależnie od tego, co jest obok: rozmowa, zbieranie, kupno albo polowanie. Gdy nie ma nic, pokazuje klepsydrę, czyli czekanie.', cel: () => M('g') }],
    },
    {
      id: 'zbior', nazwa: 'Zbieranie',
      kiedy: () => poPrologu() && S.quest?.discovered && !fighting() && !okno() && !!el('#act39 [data-m="g"].act43'),
      kroki: [{ k: 'zbierz', t: 'Coś tu jest', x: 'Obok jest coś dla ciebie. Dotknij dużego przycisku i sprawdź.', d: 'Zioła, grzyby, owoce i mięso przydadzą się do gotowania i dla konia. Za rzeczy z cudzego ogrodu trzeba zapłacić.', cel: () => M('g') }],
    },
    {
      id: 'lup', nazwa: 'Łup',
      kiedy: () => poPrologu() && !fighting() && !okno() && (!!lup() || !!el('.worek66')),
      kroki: [{ k: 'worek', t: 'Zabierz łup', x: 'Pokonany wróg coś zostawił. Dotknij mrugającego miejsca na planszy.', d: 'Zobaczysz, co jest w środku. Broni i zbroi po wrogach nie musisz nosić: rzemieślnicy rozbiorą je na materiały.', cel: () => lup(), jest: () => !!el('.worek66') || ile('lup') > 0 },
        { k: 'idz', t: 'Podejdź po łup', x: 'Leży za daleko. Dotknij „Podejdź”, a Zbyszko sam tam dojdzie.', cel: () => '.worek66 [data-a=idz]', jest: () => !el('.worek66 [data-a=idz]') || ile('lup') > 0 },
        { k: 'wez', t: 'Weź, co ci się przyda', x: 'Dotknij „Zabierz wszystko” albo wybierz pojedynczą rzecz.', cel: () => '.worek66 [data-a=all]', jest: () => ile('lup') > 0 }],
    },
    {
      id: 'awans', nazwa: 'Awans',
      kiedy: () => poPrologu() && S.p.points > 0 && !fighting() && (!okno() || widok('character')),
      kroki: [
        { k: 'otworz', t: 'Nowy poziom!', x: 'Masz punkt do rozdania. Dotknij portretu Zbyszka.', d: 'Poziom rośnie od doświadczenia (EXP), które dają zadania i wygrane walki.', cel: () => '#face39', jest: () => widok('character') },
        { k: 'cecha', t: 'Wybierz, co rośnie', x: 'Dotknij Siły albo Koncentracji.', d: 'Co dwa punkty Siły bijesz o 1 mocniej. Siła lepiej też osłania w obronie i pozwala nosić ciężki sprzęt. Koncentracja ułatwia odbijanie ciosów i szybciej oddaje staminę.', cel: () => [...document.querySelectorAll('[data-cecha]')], jest: () => !!el('[data-cecha][aria-pressed=true]') },
        { k: 'potw', t: 'Potwierdź', x: 'Dotknij „Potwierdź”. Tego wyboru nie cofniesz.', cel: () => '[data-potwierdz]' },
      ],
    },
    {
      id: 'umiej', nazwa: 'Umiejętności',
      kiedy: () => poPrologu() && !fighting() && (widok('skills') || (Umiej95.saNowe() && (!okno() || widok('character')))),
      kroki: [
        { k: 'otworz', t: 'Uczysz się!', x: 'Jedna z twoich umiejętności wzrosła. Dotknij portretu Zbyszka.', d: 'Umiejętności rosną same od tego, co robisz: od zbierania, polowania i walki.', cel: () => '#face39', jest: () => widok('character') || widok('skills') },
        { k: 'zakladka', t: 'Zajrzyj do umiejętności', x: 'Dotknij zakładki „Umiejętności”.', cel: () => '.cztery95 button:nth-child(2)', jest: () => widok('skills') },
        { k: 'czytaj', t: 'Co już umiesz', x: 'Romby to poziom. Dotknij karty, a zobaczysz wszystkie poziomy i to, skąd bierze się wprawa.', d: 'W walce uczysz się tej broni, którą trzymasz. Warto znaleźć swoją ulubioną.', cel: () => '.um-k', ok: 1 },
      ],
    },
    {
      id: 'moc', nazwa: 'Odpoczynek',
      kiedy: () => poPrologu() && !fighting() && !okno() && hero().sta < total('sta') * 0.3,
      kroki: [{ k: 'sen', t: 'Czas odpocząć', x: 'Masz mało staminy. Dotknij ogniska i prześpij się, zanim ruszysz do walki.', d: 'Pełny odpoczynek oddaje życie, staminę i Moc, a flaszki znów są pełne. Najbezpieczniej śpi się we wsi.', cel: () => PAS('Obóz'), ok: 1 }],
    },
  ];
  const blisko = (c) => !!c && c.x != null && Math.max(Math.abs(c.x - hero().x), Math.abs(c.y - hero().y)) <= 1;
  function lup() {
    const a = hero(), d = (map().drops || []).filter((x) => !x.dropped && Math.max(Math.abs(x.x - a.x), Math.abs(x.y - a.y)) <= 5);
    return d.sort((u, v) => odl(u) - odl(v))[0] || null;
  }

  /* ── Który krok teraz ──────────────────────────────────────────── */
  function teraz() {
    if (!S || titleActive || !wlaczony() || S.outcome) return null;
    if (S.scene && !(S.flags.wybor60 === 'czeka' && el('.wyb60'))) return null;
    if (window.Zasadzka83 && Zasadzka83.trwa()) return null;
    const kk = Card39.isOpen(); // karta przedmiotu, wroga albo okno łupu nad planszą
    const p = pam();
    const zb = !!el('#ruch89'); // ruch giermka: inne lekcje czekają
    for (const l of LEKCJE) {
      if (p.lekcje[l.id] || (zb && l.id !== 'zbyszko') || (kk && l.id !== 'lup') || !l.kiedy()) continue;
      if (l.wybierz) { const kr = l.wybierz(); if (kr) return { l, kr, i: 0, n: 0 }; continue; }
      const i = l.kroki.findIndex((kr) => !(kr.ok && p.ok[l.id + ':' + kr.k]) && !(kr.jest && kr.jest()));
      if (i >= 0) return { l, kr: l.kroki[i], i, n: l.kroki.length };
      p.lekcje[l.id] = 1;
    }
    return null;
  }
  // Lekcje bez kroku na koniec: zalicza je zdarzenie, a nie stan.
  const zalicz = (id) => { if (S) pam().lekcje[id] = 1; };

  /* ── Karta ─────────────────────────────────────────────────────── */
  const karta = document.createElement('section');
  karta.id = 'prz93';
  karta.hidden = true;
  karta.setAttribute('role', 'status');
  const warstwa = document.createElement('div');
  warstwa.id = 'mig93';
  warstwa.setAttribute('aria-hidden', 'true');
  if (warstwa.showPopover) warstwa.setAttribute('popover', 'manual'); // nad oknami dialogowymi (top layer)
  const ramy = document.createElement('div');
  warstwa.append(ramy);
  document.body.append(warstwa);
  let klucz = '', biezacy = null, celeEl = [], bylOkno = '';
  const stanOkien = () => okno() + '|' + Card39.isOpen();
  const wObrebieOkna = () => okno() && $('dialogBody').offsetParent !== null;

  // Numer kroku liczymy od pierwszego pokazanego: kroki załatwione wcześniej nie robią dziury („krok 4 z 7” na start).
  const odKroku = {};
  function rysujKarte(t) {
    const { l, kr } = t, od = (odKroku[l.id] = Math.min(odKroku[l.id] ?? t.i, t.i)), i = t.i - od, n = t.n - od;
    karta.innerHTML = `<header><small>${l.nazwa}${n > 1 ? ` · krok ${i + 1} z ${n}` : ''}</small></header>
<b>${kr.t}</b><p>${kr.x}</p><div class="dol93">${kr.d ? `<details><summary>Dlaczego?</summary><p>${kr.d}</p></details>` : ''}<button type="button" data-prz="pomin">Pomiń lekcję</button>${kr.ok ? '<button type="button" class="ok93" data-prz="ok">Rozumiem</button>' : ''}</div>`;
    karta.style.animation = 'none';
    void karta.offsetWidth;
    karta.style.animation = '';
  }
  // Karta schodzi z drogi: gdy mrugające miejsce albo okienko Zbyszka leży w dolnej części planszy, staje u góry.
  function polozenie() {
    const v = $('view');
    if (karta.parentNode !== v) return;
    const r = v.getBoundingClientRect(), dol = r.bottom - karta.offsetHeight - 12, os = $('axis39');
    const gora = (os && !os.hidden ? os.offsetHeight : 0) + 6, h = karta.offsetHeight;
    // Waga zasłoniętych rzeczy: cel kroku najwięcej, potem bohater i wrogowie w walce.
    const rzeczy = [...celeEl.map((c) => [prostokat(c), 10]), ...(fighting() ? [hero(), ...wrogowie()].map((e) => [prostokat({ x: e.x, y: e.y }), 1]) : [])].filter(([q]) => q && q.top >= r.top - 40 && q.top < r.bottom);
    const waga = (a, b) => rzeczy.reduce((w, [q, n]) => w + (q.bottom > a && q.top < b ? n : 0), 0);
    const zaslania = !!el('#ruch89') || waga(dol, r.bottom) > waga(r.top + gora, r.top + gora + h);
    karta.classList.toggle('gora', zaslania);
    karta.style.top = zaslania ? gora + 'px' : '';
  }

  /* ── Mrugająca ramka ───────────────────────────────────────────── */
  function cele(kr) {
    let c = kr.cel ? kr.cel() : null;
    if (!c) return [];
    if (!Array.isArray(c)) c = [c];
    return c.map((x) => (typeof x === 'string' ? el(x) : x)).filter(Boolean);
  }
  function prostokat(c) {
    if (c instanceof Element) {
      const r = c.getBoundingClientRect();
      return r.width && r.height ? r : null;
    }
    const w = $('world').getBoundingClientRect(), s = T * cam.scale;
    const x = w.left + (c.x * T - Math.round(cam.x)) * cam.scale, y = w.top + (c.y * T - Math.round(cam.y)) * cam.scale;
    if (x + s / 2 < w.left || x + s / 2 > w.right || y + s / 2 < w.top || y + s / 2 > w.bottom) return null;
    return new DOMRect(x, y, s, s);
  }
  // Część elementu widoczna w przewijanym oknie.
  function przytnij(c, r) {
    if (!(c instanceof Element)) return r;
    let [l, t, p, d] = [r.left, r.top, r.right, r.bottom];
    for (let q = c.parentElement; q && q !== document.body; q = q.parentElement) {
      if (getComputedStyle(q).overflowY === 'visible') continue;
      const o = q.getBoundingClientRect();
      [l, t, p, d] = [Math.max(l, o.left), Math.max(t, o.top), Math.min(p, o.right), Math.min(d, o.bottom)];
    }
    return p - l > 8 && d - t > 8 ? new DOMRect(l, t, p - l, d - t) : null;
  }
  function ramki() {
    const widac = celeEl.map((c) => { const r = prostokat(c); return r && [c, przytnij(c, r)]; }).filter((x) => x && x[1]);
    while (ramy.children.length > widac.length) ramy.lastChild.remove();
    while (ramy.children.length < widac.length) ramy.append(document.createElement('i'));
    widac.forEach(([c, r], i) => {
      const n = ramy.children[i], z = 4;
      n.className = (c instanceof Element && Math.abs(r.width - r.height) < 6 && getComputedStyle(c).borderRadius.includes('%') ? 'kolo ' : '') + (r.top < 46 ? 'pod' : '');
      n.style.cssText = `left:${r.left - z}px;top:${r.top - z}px;width:${r.width + 2 * z}px;height:${r.height + 2 * z}px`;
      n.classList.toggle('bez', widac.length > 1 && i > 0);
    });
    if (warstwa.showPopover) {
      const chce = widac.length > 0 || karta.parentNode === warstwa && !karta.hidden, jest = warstwa.matches(':popover-open');
      if (jest && (!chce || stanOkien() !== bylOkno)) warstwa.hidePopover();
      if (chce && !warstwa.matches(':popover-open')) warstwa.showPopover();
      bylOkno = stanOkien();
    } else warstwa.hidden = !widac.length;
  }

  /* ── Odświeżanie ───────────────────────────────────────────────── */
  function ukryj() {
    klucz = '';
    biezacy = null;
    celeEl = [];
    karta.hidden = true;
    ramki();
  }
  function odswiez() {
    let t = null;
    document.body.classList.toggle('prz93', !!S && wlaczony());
    // Trwa animacja: karta zostaje, ramka znika, żeby nie zachęcać do dotykania zablokowanych przycisków.
    if (S && busy && !el('#ruch89')) { if (klucz && fighting()) { celeEl = []; karta.classList.add('czeka'); return ramki(); } return ukryj(); }
    karta.classList.remove('czeka');
    try { t = teraz(); } catch (e) { console.warn('[przewodnik93]', e); }
    if (!t) return ukryj();
    const w = wObrebieOkna(), k = t.l.id + ':' + t.kr.k + ':' + w + Card39.isOpen();
    const nad = Card39.isOpen(); // nad oknem łupu stoi sama karta, bez przycisków (reszta strony jest wtedy zablokowana)
    if (nad) { if (karta.parentNode !== warstwa) warstwa.append(karta); } else if (w) { if (karta.previousElementSibling !== $('dialogTitle')) $('dialogTitle').after(karta); } else if (karta.parentNode !== $('view')) $('view').append(karta);
    celeEl = cele(t.kr);
    if (k !== klucz) {
      klucz = k;
      biezacy = t;
      rysujKarte(t);
      const c = celeEl[0];
      if (w && c instanceof Element) c.scrollIntoView({ block: 'nearest' });
    }
    karta.hidden = false;
    polozenie();
    ramki();
  }
  // Przyciski karty na oknie (window), przed blokadą lekcji wilków w init-02.js, która łapie wszystkie dotknięcia w #hud.
  window.addEventListener('click', (e) => {
    const b = e.target.closest && e.target.closest('#prz93');
    if (!b) return;
    e.stopPropagation();
    const co = e.target.closest('[data-prz]')?.dataset.prz;
    if (!co || !biezacy) return;
    if (co === 'ok') pam().ok[biezacy.l.id + ':' + biezacy.kr.k] = 1;
    else pam().lekcje[biezacy.l.id] = 1;
    save();
    odswiez();
  }, true);
  setInterval(() => { if (!document.hidden && S) odswiez(); }, 150);

  /* ── Zdarzenia, które zaliczają lekcje ─────────────────────────── */
  Hooks.wrap('move', function (next, ...a) {
    const h = S && hero(), x = h && h.x, y = h && h.y, r = next(...a);
    if (S && h === hero() && !fighting() && (h.x !== x || h.y !== y)) { licz('krok'); if (poPrologu()) licz('sam-krok'); }
    return r;
  });
  Hooks.wrap('attack', function (next, i) {
    const moze = S && fighting() && canAct() && !tutorialLock() && i === 0, sta = moze && hero().sta, darmo = moze && Bieglosc95.riposta();
    const r = next(i);
    if (moze && (darmo || hero().sta < sta)) licz(asMaster() ? 'cios' : 'sam');
    return r;
  });
  Hooks.wrap('panel', function (next, type, ...a) {
    const r = next(type, ...a);
    if (S && type === 'map' && okno()) licz('mapa');
    return r;
  });
  Hooks.wrap('talk', function (next, ...a) {
    const r = next(...a);
    if (S && okno()) zalicz('rozmowa');
    return r;
  });
  document.addEventListener('click', (e) => {
    if (!S || !(e.target instanceof Element)) return;
    if (e.target.closest('#ruch89 button')) licz('zbyszko');
    if (e.target.closest('#act39 .act43')) zalicz('zbior');
    if (e.target.closest('.worek66 :is([data-a=all],[data-wez],[data-zaloz])')) licz('lup');
  }, true);
  // Każde nowo otwarte okno przykrywa ramkę, więc trzeba ją podnieść (też gdy jedno okno od razu zastępuje drugie).
  const pilnuj = new MutationObserver(() => { bylOkno = ''; });
  for (const d of [$('dialog'), Card39.el.closest('dialog')]) if (d) pilnuj.observe(d, { attributes: true, attributeFilter: ['open'] });
  $('dialog').addEventListener('close', () => {
    if (S && biezacy && biezacy.l.id === 'ekwipunek' && biezacy.kr.k === 'zamknij') zalicz('ekwipunek');
  });
  Hooks.wrap('spendPoint', function (next, ...a) { const r = next(...a); if (S) zalicz('awans'); return r; });
  // Zablokowany przycisk w lekcji wilków: zamiast okna z instrukcją karta i ramka mrugają mocniej.
  Hooks.wrap('tutorialPrompt32', function (next, ...a) {
    if (!wlaczony()) return next(...a);
    pam().ok['zamach:tury'] = 1;
    odswiez();
    for (const n of [karta, warstwa]) {
      n.classList.remove('uwaga');
      void n.offsetWidth;
      n.classList.add('uwaga');
    }
  });

  /* ── Opcje → Samouczki ─────────────────────────────────────────── */
  Hooks.wrap('panel', function (next, type, ...a) {
    const r = next(type, ...a), body = $('dialogBody');
    if (type !== 'menu' || busy || !okno() || body.querySelector('.prz93sec')) return r;
    const sec = document.createElement('section');
    sec.className = 'sec40 opt47sec prz93sec';
    sec.dataset.kol = 'l';
    sec.innerHTML = '<h3>Samouczki</h3><div class="motyw46" role="group" aria-label="Podpowiedzi krok po kroku"><span>Podpowiedzi</span><button type="button" data-v="1">Włączone</button><button type="button" data-v="0">Wyłączone</button></div><div class="motyw46"><span>Lekcje</span><button type="button" data-od="1">Pokaż od nowa</button></div>';
    const stan = () => sec.querySelectorAll('[data-v]').forEach((b) => b.setAttribute('aria-pressed', String((b.dataset.v === '1') === wlaczony())));
    stan();
    sec.onclick = (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.dataset.v) { Ustawienia.set('samouczki', b.dataset.v === '1'); stan(); }
      else if (S) { delete S.flags.prz93; Ustawienia.set('samouczki', true); stan(); save(); b.textContent = 'Gotowe'; }
    };
    body.append(sec);
    return r;
  });

  window.Przewodnik93 = { teraz, odswiez, LEKCJE, wlaczony };
})();
