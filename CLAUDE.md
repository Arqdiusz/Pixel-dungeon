# CLAUDE.md — Ostatnia droga (Giermek)

## O grze
Przeglądarkowe RPG turowe w prostym pikselowym stylu, po polsku. Gracz to giermek Dobromira, na mapach kafelkowych walczy pieszo i konno, rozmawia z NPC, zbiera ekwipunek. Czysty HTML/CSS/JS bez bibliotek i bez budowania. Repo: github.com/Arqdiusz/Pixel-dungeon, gałąź main, strona: https://arqdiusz.github.io/Pixel-dungeon/

## Struktura plików
- `index.html`, `game.html`: ramka 420×(740–980) w pionie, (840–960)×420 w poziomie i właściwa gra (lista skryptów, kolejność ma znaczenie).
- `assets/js/*.js`: klasyczne skrypty `defer`, bez import/export. Rdzeń: core, world-1/2, combat, story, equipment, ui, render-1/2, init-01..03. Warstwy wersji: v33-world, dialog-v45 (okno rozmowy), travel/survival/turnbased/ui/cards/eq/items-v3x..v40, chars-v39 (postacie SVG), village-v41 (wieś), rycerz-v47 (rzeczy po rycerzu), mateusz-v48 (scena z tarczą), zadania-v49 (dziennik i sława), rodzina-v50 (linia rodziny z łaźni).
- `assets/css/`: theme.css (wszystkie kolory jako zmienne + blok `html.ciemny`, ładowany pierwszy), motyw-v46.css, opcje-v47.css, game.css, ui-v39.css, ui-v40.css, dialog-v45.css, poziom.css, viewport.css, zadania-v49.css.
- `design/`: zaakceptowane wzorce, `STYL.md` i `zrodla/` (pełne generatory postaci, twarzy, ekwipunku, karty wroga). `CODE-MAP.md`: gdzie jest dana funkcja. `CHANGELOG.md`, `VERSION.txt`. `tools/bump-version.py`, `tools/porownaj-style.js` (jasny motyw bez zmian), `tools/kontrast.js`, `tools/test-motyw.js`.
- `.scratch/` (gitignore): brudnopisy i skrypty zrzutów ekranu Playwright.

## Zasady
- Każdy nowy lub zmieniony tekst po polsku (dialogi, narracja) przed zapisem przeczytaj drugi raz jako korektor: składnia, odmiana, interpunkcja, do czego odnoszą się zaimki, styl postaci. Popraw sam; użytkownika pytaj tylko przy wątpliwościach co do sensu.
- Gdy użytkownik pisze „zrób następne z kolejki” albo „zrób krok N”, otwórz `design/KOLEJKA.md`, weź pierwszy nieodhaczony (albo wskazany) punkt i trzymaj się jego opisu. Na start powiedz, który to punkt i jaki model zaleca.
- Przed rysowaniem przeczytaj design/STYL.md. Na koniec każdej sesji zaktualizuj Status i Do zrobienia.
- Odpowiadaj po polsku. Rób to, co wybrał użytkownik, nie szerzej.
- Styl: płaskie prostokąty, `rect()`, funkcje z gry (`little`, `horseDraw`, `tree`). Kobiety z „Sylwetki kobiet", twarze dziewcząt z „Sympatia i łaziebne", reszta z „Osiłki pół-chibi".
- Przed wdrożeniem: `python3 tools/bump-version.py`, wpis w CHANGELOG.md i VERSION.txt, commit na main, push.
- Stopka commita: `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>` i `Claude-Session: <adres sesji>`.
- Nowy wygląd najpierw jako projekt do oceny w artefakcie, dopiero po akceptacji do gry.
- Zapisy gracza są w localStorage. Zmiana map wymaga migracji stanu (patrz `upgradeState41`).
- NPC nie wchodzą za budynki. Zwierzęta w tle nie zajmują pól.
- Każdy nowy lub zmieniany ekran ma działać w pionie i w poziomie oraz w jasnym i ciemnym motywie. Kolory tylko ze zmiennych z `theme.css`, nie nowe `#rrggbb` (nowy kolor = nowa zmienna w `theme.css` z wartością jasną i ciemną; w JS `Kolor('--nazwa')`). Szczegóły i plan: `design/UKLAD.md`.
- Nazwy: **okno gry** = kwadrat z planszą, po której chodzi bohater (`#view`). **Mapa** = okno otwierane ikoną kompasu, zakładki „Mapa lokalna" i „Świat i zadania" (mapa świata).
- Testy: zrzuty ekranu Playwright (`.scratch/real/shot2.js`, `chk.js`), zero błędów w konsoli.

## Status (v51.0)
Działa: prolog i tutorial, walka turowa z kartami wrogów, ekwipunek v40, postacie SVG (Giermek, Dobromir, Brunon, Mateusz, Kupiec, Rolnik, 7 dziewcząt), nowa wieś Brzeziny 48×48 z generatorem budynków, stopą i okapem, zarysem gracza za dachem, zwierzętami w tle i 15 NPC. UI v42/v46.8: sakwa w nagłówku (Ekwipunek), Opcje w prawym górnym rogu okna gry, zoom, pola widzenia i mapa w prawym dolnym rogu okna gry, kronika na półprzezroczystym tle nad nimi.
Znane błędy i braki: Las, młyn, łąki i strażnica nadal w starym wyglądzie (kolorowe prostokąty). Szum strzechy wychodzi pojedynczymi pikselami poza dach. Zapis sprzed v41 traci odkrytą mapę wsi. Brak automatycznych testów w repo.
v43 (`forage-v43.js`): zbieranie owoców, warzyw i grzybów w lesie i na łąkach, płatne sady i ogródki we wsi, trujaki i zatrucie, zielarka Marta (odtrutka, przegląd grzybów, lekcje), łowczy Bartosz z chatą w lesie (nauka, łuk, lekcje, skup skór), losowe łowiska i mini-gra polowania. v43.1: przejezdne skupiska krzaków (`m.bush43`), jeden krzak z owocami na skupisko. v43.2: wejście na niezebrany punkt psuje zbiory do jutra. Projekt: `design/POLOWANIE.md`, prototyp: `design/polowanie-prototyp.html`.
Znane braki v43: ikony punktów są małe przy oddalonym widoku, chata łowczego w starym stylu lasu, skóry tylko do sprzedaży, łuk jeszcze nie działa w walce.
v44 (`meals-v44.js`, `design/OBOZ.md`): posiłki z bonusem z ostatniego (do snu), przejedzenie od 3. posiłku dnia, 7 przepisów (część od Marty i Bartosza), gotowanie w panelu obozu, głód po dobie bez posiłku. Sakwa 8 i juki 16 miejsc (`S.p.juki`), stosy po 5, juki mieszczą broń. Walka: łyk z pasa bez tury, sakwa i zmiana broni za turę, juki tylko z siodła za turę. Mikstury bez zmian poza kosztem tury.
v44.1: nowe dialogi prologu (cel podróży Dobromira, dzieci w księdze, kopiec pod dębem), także w wariancie z pominiętym tutorialem. Grób na mapie od v48.0 (trakt prologu).
v45 (`dialog-v45.js`, `design/DIALOG.md`): okno rozmowy jako stały kadr na dole kolumny, kwestie jedna po drugiej (Dalej/Wstecz), lista odpowiedzi; przechwytuje `say/para/choices/progress`, więc obejmuje wszystkie sceny i NPC. Wybór odpowiedzi w pożegnaniu Dobromira (bez skutków).
v46 (posiłki 2, `meals-v44.js`, `design/OBOZ.md`): nowe przepisy i składniki, bonus 24 h z obozu / 12 h na drogę (sen go nie kasuje), sytość z karami od 3 (−2/−3 odnawiania STA, −25%/−50% maks. STA, przy 5 brak odnawiania), przekąski z owoców i warzyw do 50% życia, dzikie zbiory co 3 dni, głodny nie leczy się przy żadnym odpoczynku. Suszone owoce usunięte (migracja).
Projekt grafik, krok 2 kolejki (9.12, bez zmian w grze): artefakt [Grafiki do oceny: Brzeziny](https://claude.ai/artifact/Grsuc9rgcmX21mGa8iYNGy), źródła w `design/grafiki-krok2/`. Po 3 warianty: Bogna, Jagna (portret, cała postać, postać na mapie), Stach, Olek, Jakub Bednarz, grób Dobromira (kopiec pod dębem), ikony: przepisany wpis, napierśnik dopasowany, trzewiki gońca, skóra i kaftan z Alfy. Kolory jako zmienne `--pg-…` (`proj.css`, do bloku „ręczne” w `theme.css`), łatki silnika postaci w `chars-proj.js` (oczy `mruz`, `kurze`, `eq.kerch`, `eq.apronCol`, `eq.keys`). Obecny portret Jagny (`HEROES.jagna`, strój do walki) nie pasuje do córki Bogny, twarz zachowuje wariant A. **Wdrożone w v48.0** (wybór: Bogna A, Jagna B, Stach A, Olek A, Jakub Bednarz A, grób A, przepisany wpis C, napierśnik dopasowany A, trzewiki gońca C, skóra Alfy A, kaftan z Alfy B).
Edytor postaci (9.12, narzędzie, bez zmian w grze): artefakt [Edytor postaci](https://claude.ai/artifact/3poPEQxhBwhRRWfP2tHeuC), źródła w `design/edytor-postaci/`. Suwaki do proporcji ciała i biustu, pozy (kąt i długość rąk, barki, rozstaw nóg, przechylenie, przesunięcie i wielkość głowy), każdej części twarzy (oczy, brwi, uszy, policzki parami z rozstawem, opcja lewe/prawe osobno; nos, usta, włosy, zarost, nakrycie: przesunięcie, wielkość, szerokość, wysokość, obrót wokół własnej osi i wokół środka twarzy), rodzaje oczu, nosa, ust, fryzur, strojów, przedmiotów, kolory, postać na mapie. Kształty twarzy: owalna i kanciasta z gry oraz owal łagodny, okrągła, serce, trójkąt, romb, prostokąt, pociągła (`JAWS`, czaszka zawsze okrągła). Nogi kobiet: grubość ud niezależnie od bioder (`udo`), prześwit między udami (`lgap`), rozstaw kolan (`kolX`). Biust: kształt, wielkość, rozstaw na klatce, obrót każdej piersi i całej pary, wysokość, przesunięcie, szerokość i wysokość kształtu, asymetria, opcja bez ograniczenia pasem. Przełącznik „Skrajne zakresy” (domyślnie włączony) poszerza wszystkie suwaki do absurdalnych wartości, wartości poza zwykłym zakresem są podświetlone, propozycje losują tylko w zwykłym. Start z wariantów A/B/C albo postaci z gry, „Pokaż 3 odmiany” (twarz/ciało/strój/wszystko, siła), cofnij/ponów, kopiowanie i wczytywanie ustawień (JSON). Silnik `chars-edytor.js` = `chars-v39.js` + `TF()` (`F.tf`) i `C.pose`, bez ustawień rysuje tak samo jak gra (sprawdzone porównaniem pikseli). Przy wdrożeniu przenieść te łatki do `chars-v39.js`, kolory z wklejonych ustawień zamienić na zmienne `--pg-…`. Uwaga: kadr twarzy w rozmowie (`speaker()`, stały viewBox) ucina niższe postacie, edytor liczy go z popiersia.
Projekt ciemnego motywu (9.12, bez zmian w grze): artefakt [Ciemny motyw — trzy palety](https://claude.ai/artifact/SgkHjmRecrdYS4ixnAGryf), wybrana paleta **Gorzkie kakao**, tabela zmiennych w `design/UKLAD.md`, prototyp zrzutów w `design/ciemny-motyw/`.
v48.0 (`postacie-v48.js`): grafiki z kroku 2 w grze (wybór: Bogna A, Jagna B, Stach A, Olek A, Jakub A, grób A, ikony wpis C, napierśnik A, trzewiki C, skóra A, kaftan B). Silnik `chars-v39.js` = silnik edytora postaci (ustawienia JSON z edytora działają w grze; postać podmienić w `postacie-v48.js`, kolory jako `--pg-…`). 5 NPC we wsi z jedną kwestią, portret po imieniu (`Chars39.NAMED`, kadr liczony z popiersia), sprite'y na mapie (`NPC48`), grób na trakcie prologu `road3` (nieosiągalny po prologu, droga w kroku 4), ikony przedmiotów unikatowych `MISC['u_'+uniq]`. Stara `HEROES.jagna` zostaje jako domyślna twarz kobiet bez portretu.
v51.0 (`rodzina-v50.js`, `design/DIALOGI-RODZINA-2.md`): Rodzina z łaźni, kroki 4–6. 4a Mateusz odczytuje imiona (zastępuje kwestię z v48.1), 4b „Czytaj wpis o Bognie” w karcie Księgi (`window.QuestAkcje`), 4c Jagna i przepisany wpis, 4d Bogna i wpis. 5 zbroja: żelazo u kupca (4/szt.), skóry u Bartosza (5/szt.) albo z polowań, 20 monet, Bogna dokłada 15 przy zaufaniu ≥4, „Napierśnik dopasowany” (`Items40.UNIQ.napiersnik`). 6 grób: wyjście „Trakt” na zachodnim skraju wsi (x1 y20) na `road3` („Trakt pod Brzezinami”), wybór Bogna/Jagna/nikt ze skutkami. Brak: rozkopany grób (po handlu), wizyty Bogny przy kopcu. Test: `.scratch/r50/test51.js`.
v50.0 (`rodzina-v50.js`, `design/DIALOGI-RODZINA.md`): Rodzina z łaźni, kroki 1–3. Gniewosz poznaje miecz (sława +1), Bogna wyrzuca giermka, Jagna przed łaźnią (prawda/kłamstwo/odmowa, zażyłość), zioła dla łaźni z trzema drogami u Marty (kupno 12 monet, zbieranie na łąkach, pogodzenie), oddanie: zaufanie Bogny, sława +3, wywar. Kąpiel u Bogny (3 monety, tymczasowo). Stan `S.flags.rodz`, dziennik `Zadania.DEF.rodzina`, rodzaje `rumianek`/`szarotka` w `forage-v43.js` (wygląd dzikich warzyw). Test: `.scratch/r50/test.js`. Dalej: kroki 4–6 (`KOLEJKA.md`).
v49.0 (`zadania-v49.js`, `zadania-v49.css`): dziennik wielu zadań i sława. Rejestr `Zadania.DEF` (etapy, znacznik regionu, sława), stan `S.zadania`, synchronizacja przy każdym `upgradeState33` (etap czytany funkcją `etap(st)`, kielich nadal w `S.quest`). Sława `S.slawa` (0 Gołowąs, 10 Zbrojny, 25 Rycerz z Brzezin), kielich +5, `Zadania.slawa(n, powód)`, przygotowane `przydomek()` i `sprzedazDobromira()` (−3, tymczasowo). Dziennik w „Świat i zadania” i panelu `quest`, sława w Karcie postaci. Migracja `S.flags.zadania49`. Test: `.scratch/z49/test.js`.
v48.1 (`mateusz-v48.js`): Mateusz rozpoznaje tarczę Dobromira przy pierwszej rozmowie (wybór bez skutków, dalej zadanie z kielichem), po oddaniu kielicha kwestia o imionach w księdze (Bogna z łaźni). Flagi `S.flags.tarcza48`, `S.flags.imiona48`. Test: `.scratch/test-mateusz.js`.
v47.0 (`rycerz-v47.js`, `design/PROLOG.md`): rzeczy po rycerzu. Miecz, tarcza, hełm i napierśnik Dobromira w jukach (od 5. poziomu), na start losowa broń i część rynsztunku po zbirze, nowe kwestie pożegnania i startu w Brzezinach, migracja starych zapisów (`S.flags.rycerz47`). Odkup czeka na handel.
v46.10: zmiana układu na telefonie naprawiona: ramka `position: fixed` (`viewport.css`), wcześniej szeroka ramka poszerzała stronę i rozjeżdżała obroty. `index.html` ładuje pliki ramki z `?v=`, podbijać ręcznie przy ich zmianie (bump-version.py ich nie dotyka).
v46.9: poziom: karty w walce w dwóch kolumnach (ataki obok postaci), ramka (840–960)×420 z proporcji ekranu, bez pasów po bokach (`viewport.js`).
v46.8: **nagłówek i Opcje**: sakwa w miejscu ≡ otwiera Ekwipunek (menu Postać/Ekwipunek/Chaber/Opcje usunięte), ikona Opcji w prawym górnym rogu okna gry, panel Opcje w sekcjach Gra i Ekran (`opcje-v47.js`, `opcje-v47.css`). Poziom: zwarte odpowiedzi w rozmowie, Mapa lokalna i Świat w dwóch kolumnach, `data-kol` w `poziom.js`.
v46.7: w poziomie miejsce, dzień, godzina i runda walki pod portretem, każde w swoim wierszu (`ui-v39.js`, `poziom.css`), wcześniej ucinane do nazwy miejsca.
v46.6: pusty pas pod sterowaniem naprawiony przez wyśrodkowanie: ramka w pionie ma wysokość 740–980 z proporcji ekranu, a kolumna (nagłówek, panel, okno gry, sterowanie) stoi na środku (`align-content:center`). Okno gry nadal kwadratowe. Zaakceptowane.
v46.5: strzałki ruchu bez podpowiedzi przy przytrzymaniu, cieńsza strzałka na ikonie krok/galop (obwódka z `--knock`). Strzałka „Zsiądź” (ui-v39.js) nadal ma grubość 2,4, jeśli ma pasować do reszty, dopasować.
v46.4: **układ automatyczny**: `index.html` + `viewport.js` wybierają pion (420×840) lub poziom (840×420) z orientacji ekranu, przełącznik Układ Auto/Pion/Poziom w Opcjach (`uklad-v46.js`, zapis `giermekUklad`, albo `?uklad=`), obrót bez utraty stanu gry, kolumny paneli składane na żywo (`poziom.js`), `poziom.html` tylko przekierowuje. Test: `tools/test-uklad.js`. Zaakceptowane.
v46.3: **ciemny motyw** (Gorzkie kakao): `html.ciemny` w `theme.css`, przełącznik Motyw Auto/Jasny/Ciemny w Opcjach (`motyw-v46.js`, zapis `giermekMotyw`), `Kolor('--nazwa')` czyta zmienne w JS (mapa lokalna, rzadkość). Kontrast sprawdzony `tools/kontrast.js`, przełącznik `tools/test-motyw.js`. Naprawiony kafel juków (kolizja `--r`).
v46.2: wszystkie kolory CSS jako zmienne w `assets/css/theme.css` (jasny motyw bez zmian, sprawdzone `tools/porownaj-style.js`). Grafika w JS (świat, postacie, portrety) ma własne kolory i się nie zmienia z motywem.
v46.1 (test): układ poziomy na stronie `poziom.html` (`poziom.css`, `poziom.js`, klasa `html.poziom` z `?poziom=1`). Kolumny: bohater i krzyżak · okno gry · akcje. Duże panele na cały ekran w dwóch kolumnach. Zwykła gra bez zmian.

## Do zrobienia
Kolejność prac dla Claude Code jest w `design/KOLEJKA.md` (na górze: co brać teraz). Pomysły bez terminu (ikony pixel-art, joystick, przebudowa walki, kuchnia rozszerzona, psucie produktów, ocena polszczyzny Basalem) są w `design/POMYSLY.md`.

**UI** (kroki w `design/KOLEJKA.md`, plan w `design/UKLAD.md`)
- Zaakceptowane na telefonie: ciemny motyw (v46.3), układ automatyczny (v46.4), wyśrodkowanie kolumny (v46.6), ekrany poziome i zmiana układu (v46.7–v46.10).
- Ekrany poziome dopracowane (v46.7–v46.10), zaakceptowane. Drobne poprawki ciemnego motywu wykreślone przez użytkownika.
- Ikony potraw (pieczone mięso, suszone grzyby i owoce, zupy) jako projekt w artefakcie; teraz tymczasowe przyciemnione surowce.

**Do oceny przez użytkownika na telefonie**
- Okno rozmowy v45 (wysokość kadru, długie listy odpowiedzi w sklepach NPC).
- Układ UI v42 (róg okna gry, kronika, menu). Ewentualnie dalsze porządki w pasku akcji.
- Posiłki 2 (v46): przetestować i dostroić liczby (`design/OBOZ.md`). Później ryby (wędka) i kasza (zakup we wsi).
- Polowanie i zbieractwo (v43): przetestować i dostroić liczby.

**Fabuła i zadania**
- Bękarty Dobromira, romans (dziennik i sława od v49.0, rodzina z łaźni kroki 1–6 od v51.0, dalej romans z Jagną i obiad u Bogny). Ustalenia i kolejność prac w `design/ZARYS.md`, propozycje zadań w `design/ZADANIA.md`, dialogi prologu (wdrożone w v44.1) w `design/PROLOG.md`. Rzeczy po rycerzu wdrożone (v47.0). Następny krok: `design/KOLEJKA.md`.
- Zadania: Miecz i Tarcza Dobromira, Skóra Alfy (wilk alfa), Trzewiki Gońca (eskorta Kupca).

**Mechaniki**
- **Najpierw (nowa sesja, ustalenia na czacie):** mikstury. Dwa stałe sloty w pasie (życie, stamina) odnawiane i działające wg jakości, trzeci slot w lepszym pasie na wzmocnienie Siły/STA/Parowania. Z pasa bez tury, z sakwy za turę. Kierunek w `design/OBOZ.md`.
- „Odeślij konia z walki”.
- Polowanie, dalej: ukrywanie się w krzakach i atak z zaskoczenia (osobna sesja), łuk w walce (bez strzał, koszt STA, obrażenia od STA), turniej strzelecki. Plan w `design/POLOWANIE.md`.
- Na później (osobny czat): łuk na wyposażeniu, wybór atak ręczny / dystansowy bez tury na zmianę broni.
- Założenia: profesje NPC i podstawowe wytwarzanie bohatera (co umie sam, a co tylko u fachowców). Osobna sesja.
- Liczba poziomów gry (do ustalenia).

**Świat**
- Średnie miasto pod zamkiem: projekt w artefakcie z generatora miejskiego, potem wdrożenie. Zamek jako osobna plansza.
- Trzy poziomy osad (mała, średnia, duża) dla wsi i miast, obozy między nimi.
- Przepisać las, młyn, łąki i strażnicę w stylu wsi.
- Handel i usługi NPC wsi (kowal, karczma, łaźnia, zielarka). Przy sprzedaży: odkup rzeczy Dobromira (`Rycerz47`), a po kroku 3 utrata sławy za ich sprzedaż.
