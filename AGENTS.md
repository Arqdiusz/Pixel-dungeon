# AGENTS.md — Ostatnia droga (Giermek)

Jedyne źródło zasad i kontekstu projektu dla wszystkich agentów AI (Antigravity, Claude, Perplexity).

## O grze
Przeglądarkowe RPG turowe w prostym pikselowym stylu, po polsku. Gracz to giermek Dobromira, na mapach kafelkowych walczy pieszo i konno, rozmawia z NPC, zbiera ekwipunek. Czysty HTML/CSS/JS bez bibliotek i bez budowania. Repo: github.com/Arqdiusz/Pixel-dungeon, gałąź main, strona: https://arqdiusz.github.io/Pixel-dungeon/

## Struktura plików
- `index.html`, `game.html`: ramka 420×(740–980) w pionie, (840–960)×420 w poziomie i właściwa gra (lista skryptów, kolejność ma znaczenie).
- `assets/js/*.js`: klasyczne skrypty `defer`, bez import/export. Rdzeń: core, world-1/2, combat, story, equipment, ui, render-1/2, init-01..03. Warstwy wersji: v33-world, dialog-v45 (okno rozmowy), travel/survival/turnbased/ui/cards/eq/items-v3x..v40, chars-v39 (postacie SVG), village-v41 (wieś), rycerz-v47 (rzeczy po rycerzu), mateusz-v48 (scena z tarczą), zadania-v49 (dziennik i sława), rodzina-v50 (linia rodziny z łaźni), romans-v52 (romans z Jagną, obiad u Bogny), mikstury-v53 (pas z flaszkami), przyslugi-v54 (przysługi dla Jagny), dobromir-v62 (rzeczy Dobromira w prologu), grafiki-v61 (karty, portrety, ikony i ubiór giermka z obrazów), ludziki-v63 (postacie, konie i zwierzęta na mapie), konie-v81 (rodzaje koni i ich liczby), chod-konia-v89 (płynny chód konia za giermkiem), krainy-v63 (las, strażnica, młyn, łąki), mapa-v64 (okno Mapa: teren, mgła, mapa świata w jednej skali, zadania na mapie), karta-v65 (karta przedmiotu), okno-v74 (zakładki Postać i Chaber, okno juk), umiejetnosci-v95 (zakładka Umiejętności), bieglosc-v95 (biegłość rodzin broni, riposta), worek-v66 (okno łupu), lupy-v82 (łup na planszy: plecak, worek po zwierzętach i skrzynia, „Podejdź”), materialy-v66 (rozbiórka, handel, dopasowanie), bandy-v66 (wędrowne bandy i zwierzęta), exp-v67 (EXP i poziomy), trakt-v68 (Trakt zamkowy i przejezdni kupcy), chaber-v69 (karmienie Chabra), oboz-v70 (okno Obóz), kowal-v70 (zadania Gniewosza, poziom 2 sprzętu), radosz-v72 (zupa dla strażnicy), stach-v72 (dzik w kapuście), maruderzy-v73 (maruderzy spod palisady), misje-v78 (wspólne części zadań wsi), mlyn-v78, ule-v78, barwnik-v78, dluznik-v78, woz-v78, jama-v78 (zadania wsi), sznur-v79, list-v79, mis-v79 (drugie zadania Anny, Radosza, Bartosza), okno-gry-v76 (okno gry, pole kroniki nad belką i podpowiedź, ekran startowy, kronika „Dziennik dni”), walka-v77 (animacje ciosów, liczby, tempo i przybliżenie w walce), zasadzka-v83 (wejście zasadzki: drżenie, błysk, wbieganie wrogów), baner-v83 (poszarpany baner „ZASADZKA!” z portretami), sterowanie-v86 (układ sterowania: belka podręczna, krzyżak, duży przycisk głównej akcji, komendy dla konia), kursor-v87 (kursor na planszy walki, opcje pola po łuku), statusy-v91 (stany w walce: Krwawienie i Brak równowagi), wiatr-v84 (podmuchy w trawie i drzewach, ptaki nad mapą), dotyk-v84 (szczypanie przybliża planszę, blokada powiększania strony), przejscia-v85 (wyjścia z krainy: poświata i małe strzałki), drobne-v90 (ikony drobnych przedmiotów z obrazów), samouczek-v89 (prolog jako samouczek: plansze fabuły, kółko celu, monit na środku ekranu, Moc, obóz i napad w nocy), final-v96 (koniec walki z Brunonem pokazany na planszy), przewodnik-v93 (wszystkie samouczki: lekcje krok po kroku, ramka z poleceniem, mrugające miejsca), naglowek-v94 (zwarty nagłówek: portret, imię, poziom, miejsce i czas, złe stany jako ikonki, cztery paski w jednym rzędzie).
- `assets/css/`: theme.css (wszystkie kolory jako zmienne + blok `html.ciemny`, ładowany pierwszy), motyw-v46.css, opcje-v47.css, game.css, ui-v39.css, ui-v40.css, dialog-v45.css, poziom.css, viewport.css, zadania-v49.css, karta-v65.css, okno-v74.css, umiejetnosci-v95.css, oboz-v70.css, okno-gry-v76.css, zasadzka-v83.css, sterowanie-v86.css, samouczek-v89.css, przewodnik-v93.css, naglowek-v94.css (nagłówek i pole kroniki nad belką).
- `design/`: zaakceptowane wzorce, `STYL.md` i `zrodla/` (pełne generatory postaci, twarzy, ekwipunku, karty wroga).
- `assets/images/`: grafiki gry, składane przez `tools/grafiki.py` z `design/` (nie poprawiaj ręcznie).
- `tools/`: `bump-version.py`, `grafiki.py`, `porownaj-style.js` (jasny motyw bez zmian), `kontrast.js`, `test-motyw.js`, `test-gra.py`.
- `.scratch/` (gitignore): brudnopisy i skrypty zrzutów ekranu Playwright.

## Mapa dokumentów (czytaj na żądanie)
- `STATUS.md`: aktualny stan gry (`Status`) oraz lista otwartych tematów (`Do zrobienia`).
- `docs/STUDIO.md`: zespół agentów studia (`.claude/agents/`), rozmiary zadań S/M/L, bramki, definicja ukończenia.
- `CODE-MAP.md`: gdzie znajduje się dana funkcja w kodzie.
- `docs/POSTACIE.md`: wszystkie postacie (bohater, NPC, wrogowie, losowi zbóje, wzorce edytora): rola, statystyki, wygląd, dialogi, pliki. Czytaj przed zmianą lub dodaniem postaci.
- `design/KOLEJKA.md`: bieżąca kolejność prac (pierwszy nieodhaczony punkt = co brać teraz).
- `design/TEKSTY.md`: zasady pisania dialogów i łańcuch zdarzeń fabuły (czytaj przed każdym nowym tekstem).
- `design/STYL.md`: zasady rysowania i stylu graficznego.
- `design/UKLAD.md`: szczegóły układu pion/poziom oraz ciemnego motywu.
- `design/edytor-v2/HANDOFF.md` (sekcja 0 „START TUTAJ”): Edytor Postaci v2 (`design/edytor-v2/`, narzędzie poza grą, nie dotykać `assets/js/*`), jego pliki, stan i plan etapów.
- `CHANGELOG.md`, `VERSION.txt`: historia wersji i numer bieżącej wersji.

## Zasady
- Pracuj według `docs/STUDIO.md`: oceń rozmiar zadania (S/M/L). Przy M zleć przegląd agentom `recenzent` i `tester`, przy L przejdź pełną ścieżkę z bramkami B1–B5. Przy S rób sam.
- Każdy nowy lub zmieniony tekst po polsku (dialogi, narracja) przed zapisem przeczytaj drugi raz jako korektor: składnia, odmiana, interpunkcja, do czego odnoszą się zaimki, styl postaci. Popraw sam; użytkownika pytaj tylko przy wątpliwościach co do sensu.
- Gdy użytkownik pisze „zrób następne z kolejki” albo „zrób krok N”, otwórz `design/KOLEJKA.md`, weź pierwszy nieodhaczony (albo wskazany) punkt i trzymaj się jego opisu. Na start powiedz, który to punkt i jaki model zaleca.
- Przed rysowaniem przeczytaj `design/STYL.md`. Na koniec każdej sesji zaktualizuj *Status* i *Do zrobienia* w `STATUS.md`.
- Odpowiadaj po polsku. Rób to, co wybrał użytkownik, nie szerzej.
- Styl: płaskie prostokąty, `rect()`, funkcje z gry (`little`, `horseDraw`, `tree`). Kobiety z „Sylwetki kobiet", twarze dziewcząt z „Sympatia i łaziebne", reszta z „Osiłki pół-chibi".
- Przed wdrożeniem: wpis w `CHANGELOG.md` i `VERSION.txt` (pierwsza linia „vXX.Y — opis” trafia na ekran startowy), potem `python3 tools/bump-version.py`, commit na `main`, push.
- Stopka commita: jeśli używane narzędzie wymaga atrybucji (np. Claude Code), dodaj odpowiednią stopkę (np. `Co-Authored-By:` / link sesji).
- Nowy wygląd najpierw jako projekt do oceny w artefakcie, dopiero po akceptacji do gry.
- Zapisy gracza są w localStorage. Zmiana map wymaga migracji stanu (patrz `upgradeState41`).
- NPC nie wchodzą za budynki i nie spacerują bliżej niż 5 pól od przejść między krainami. Zwierzęta w tle nie zajmują pól.
- Każdy nowy lub zmieniany ekran ma działać w pionie i w poziomie oraz w jasnym i ciemnym motywie. Kolory tylko ze zmiennych z `theme.css`, nie nowe `#rrggbb` (nowy kolor = nowa zmienna w `theme.css` z wartością jasną i ciemną; w JS `Kolor('--nazwa')`). Szczegóły i plan: `design/UKLAD.md`.
- Nazwy: **okno gry** = kwadrat z planszą, po której chodzi bohater (`#view`). **Mapa** = okno otwierane ikoną kompasu, zakładki „Mapa lokalna" i „Świat i zadania" (mapa świata).
- Testy: `python3 tools/test-gra.py` (73 sprawdzenia: start, ruch, panele, sterowanie, zapis, prolog z kartą Dobromira, walka turowa, rozmowa z NPC, obóz, ekwipunek, obrażenia broni, motyw z zapisem, układ, nagłówek i kronika; wymaga `pip install playwright`), zrzuty ekranu Playwright (`.scratch/real/shot2.js`, `chk.js`), zero błędów w konsoli.
