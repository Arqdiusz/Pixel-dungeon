# Kolejka prac dla Claude Code

Jedno zadanie na sesję. Po wykonaniu odhacz je tutaj. Po każdym wdrożeniu w grze: bump wersji, CHANGELOG.md, VERSION.txt, Status i Do zrobienia w CLAUDE.md, commit, push.

## [x] Okno dialogowe (model: Opus, zrób przed kolejnymi dialogami i zadaniami)
Czytaj: design/STYL.md, design/PROLOG.md.
Problem: okno rozmowy rośnie i jest za duże. Chcemy stałego modułu, w którym kwestie pojawiają się jedna po drugiej, a nie jedna pod drugą.
Najpierw klikalny projekt w artefakcie: kilka układów portretów i kilka sposobów wybierania odpowiedzi, z portretami z gry (`Chars39`). Wdrażaj dopiero po wyborze.
Przykład wyboru (na razie iluzja ważności, bez skutków w grze): przy prośbie Dobromira o księgę i rodzinę gracz odpowiada np. „Tak, oczywiście” albo „Ale nie umiem czytać”. Dobromir reaguje stosownie, w obu przypadkach odsyła do księdza po naukę liter.

## [x] 1. Prolog (model: Sonnet)
Czytaj: design/PROLOG.md.
Wdróż nowe dialogi prologu, także w wariancie z pominiętym tutorialem. Tylko teksty z sekcji intro, wolfVictory, farewell i skip. Bez grobu na mapie i zmian mechanik.

## [x] Posiłki 2: przepisy, sytość, limity (model: Opus, zrób teraz)
Czytaj: design/OBOZ.md (sekcja „Do wdrożenia: posiłki 2”), assets/js/meals-v44.js, survival-v37.js, forage-v43.js.
Wdróż całą sekcję, razem z naprawą odpoczynku głodnego i migracją starych zapisów. Punkty „Do potwierdzenia” potwierdź z użytkownikiem przed wdrożeniem. Sprawdź w przeglądarce czas bonusu, sytość i kary.

## [ ] Prolog: rzeczy po rycerzu (model: Opus, zrób przed krokiem 2)
Czytaj: design/PROLOG.md (sekcja „Rzeczy po rycerzu”), design/ZARYS.md, design/DIALOG.md.
Wdróż nowe kwestie i mechanikę: rzeczy mistrza w jukach, broń i część kompletu po zbirze (tarczę też zabiera gracz). Sceny Mateusza z tarczą nie wdrażaj, dopóki użytkownik jej nie zatwierdzi. Sprzedane rzeczy mistrza da się odkupić. Zadbaj o stare zapisy i wariant z pominiętym tutorialem. Statystyki hełmu i zbroi oraz cenę odkupu zaproponuj i potwierdź z użytkownikiem. Utrata sławy przy sprzedaży dopiero po kroku 3.

## [ ] 2. Grafiki (model: Opus)
Czytaj: design/STYL.md, design/ZADANIA.md.
Projekt do oceny, po 3 warianty: Bogna (kowalka ok. 40 lat, córka Dobromira; portret i postać na mapie), grób Dobromira (kopiec pod starym dębem), mała kuźnia Bogny w stylu Brzezin. Nie wdrażaj do gry. Po wyborze użytkownika zapisz wzorce w design/, commit, push.

## [ ] 3. Dziennik zadań i sława (model: Opus)
Czytaj: design/ZARYS.md, design/ZADANIA.md.
Dziennik wielu zadań i licznik sławy, z migracją starych zapisów. Zadanie z kielichem ma działać jak dotąd. Bez nowych zadań. Najpierw pokaż krótki plan i poczekaj na akceptację.

## [ ] 4. Rodzina z kuźni (model: Opus, po krokach 2 i 3)
Czytaj: design/ZARYS.md, design/ZADANIA.md, design/PROLOG.md.
Najpierw przejdź z użytkownikiem linię rodziny i poczekaj na akceptację (zadania są propozycjami). Potem grób, pierwsze dwa zadania i scena u Mateusza.

## [ ] Mikstury (model: Opus, można w dowolnym momencie)
Czytaj: design/OBOZ.md i punkt o miksturach w Do zrobienia w CLAUDE.md. Najpierw potwierdź z użytkownikiem ustalenia.

## [ ] Ocena polszczyzny Basalem (model: Opus, Claude Code na komputerze użytkownika)
Użytkownik chce najnowszej wersji na pełnej mocy: sprawdź, co jest aktualne (8.12.2026: basal-3.0-max, 11B), i dobierz największy wariant, który udźwignie sprzęt.
Źródło: github.com/rkinas/basal (przeczytaj aktualny README; są nowsze modele i porty GGUF). Sprawdź najpierw sprzęt (karta CUDA, pamięć) i przed instalacją zapytaj użytkownika o zgodę.
Cel: każda kwestia dialogowa dostaje ocenę 1–10 (10 = bez błędów), pytanie typu `score` z 10 opisanymi poziomami, od poważnego błędu po tekst bezbłędny; osobno składnia i błędy językowe.
Etap 1, próba: ok. 20 zdań poprawnych i 20 z celowymi błędami różnej wagi (przygotuj je i pokaż użytkownikowi). Sprawdź, czy oceny je rozróżniają. Jeśli nie, powiedz to i nie buduj dalej.
Etap 2, tylko po udanej próbie: skrypt `tools/ocen-polszczyzne.py`. Pętla: ocena, poprawka Claude, ponowna ocena. Cel 10; po 3 nieudanych próbach wystarczy 9, po kolejnych 3 wystarczy 8. Poniżej 8 pokaż zdanie użytkownikowi. Poprawka nie może zmieniać sensu ani stylu postaci. Poprawki z oceną 8 lub wyższą nanoś sam i wypisz w raporcie.
Etap 3, automat (użytkownik pracuje tylko przez GitHub i chce, żeby działo się to samo): komputer z Windows. Raz sklonuj repo do Dokumentów, potem zadanie cykliczne (np. Harmonogram zadań Windows): pull, jeśli zmieniły się dialogi to oceń, popraw (Claude), oceń ponownie, zapisz raport w `design/OCENY.md`. Poprawki z oceną 8 lub wyższą, które nie zmieniają sensu, commituj sam i wypisz w raporcie (przed i po). Użytkownika wołaj tylko, gdy zdanie nie osiąga 8 lub jest błąd. Basal na Windows jest niesprawdzony (może być potrzebne WSL). Nie używaj self-hosted runnera GitHuba, jeśli repo jest publiczne.

## [x] UI: ciemny motyw, projekt (model: Opus, zrób przed kodowaniem motywu)
Czytaj: design/UKLAD.md (część B), design/STYL.md, assets/css/ui-v39.css, ui-v40.css.
Projekt do oceny w artefakcie, nie wdrażaj do gry: 3 palety ciemnego brązu pokazane na tych samych ekranach (gra, Ekwipunek, Postać, Obóz, okno rozmowy, walka), w pionie i w poziomie. Po wyborze użytkownika zapisz paletę w design/UKLAD.md.
Stan 9.12: artefakt gotowy (https://claude.ai/artifact/SgkHjmRecrdYS4ixnAGryf), tabela zmiennych w UKLAD.md. Wybrana paleta: **Gorzkie kakao** (zapisana w UKLAD.md).

## [x] UI: porządek w zmiennych kolorów (model: Sonnet)
Czytaj: design/UKLAD.md (część B, punkt 2).
Zamień kolory wpisane na sztywno w CSS na zmienne, bez zmiany wyglądu jasnego motywu. Sprawdź zrzutami, że przed i po wygląda tak samo (gra, Ekwipunek, Postać, Obóz, Mapa, Opcje, okno rozmowy).
Zrobione 9.12 (v46.2): `assets/css/theme.css`, sprawdzone `tools/porownaj-style.js` (0 różnic w obliczonych stylach). Zostały w JS kolory interfejsu: `eq-v40.js`, `ui-v39.js`, `init-03.js`, `combatfx-v38.js` i drobne w `ui.js`, `init-01/02.js`, `equipment.js`: przejrzeć przy kroku „ciemny motyw w grze”.

## [x] UI: ciemny motyw w grze (model: Sonnet, po porządku w zmiennych; paleta Gorzkie kakao)
Czytaj: design/UKLAD.md (część B).
`html.ciemny`, przełącznik Auto / Jasny / Ciemny w Opcjach, zapis w localStorage, brak błysku przy starcie. Sprawdź kontrast i elementy rysowane w JS/SVG. Zrzuty: pion i poziom, oba motywy.
Zrobione 9.12 (v46.3): `html.ciemny` w `theme.css`, przełącznik w Opcjach (`motyw-v46.js`), `Kolor()` dla JS, kontrast 0 poniżej 4,5:1. Do oceny na telefonie: ciemny motyw w grze (czy paleta jest czytelna na zewnątrz, czy panele dość odcinają się od ramki). Zostało w JS bez zmian: grafika świata i postaci.

## [ ] UI: układ automatyczny pion/poziom (model: Opus)
Czytaj: design/UKLAD.md (część A), assets/css/poziom.css, assets/js/poziom.js, assets/js/viewport.js.
Zamiast `?poziom=1` klasa z orientacji ekranu (zmienia się przy obrocie, stan gry zostaje), przełącznik Auto / Pion / Poziom w Opcjach, pełny ekran z blokadą orientacji. Najpierw użytkownik ocenia `poziom.html` na telefonie.

## [ ] UI: ekrany poziome do dopracowania (model: Opus, po kroku wyżej)
Czytaj: design/UKLAD.md (część A, „Do dopracowania").
Mapa, Opcje, sklepy NPC, walka (oś tury, karta wroga), okno rozmowy, proporcje różnych telefonów. Każdy panel deklaruje własne kolumny (`data-kol`).

