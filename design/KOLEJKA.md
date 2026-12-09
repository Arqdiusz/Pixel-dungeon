# Kolejka prac dla Claude Code

Jedno zadanie na sesję. Po wykonaniu odhacz je tutaj. Po każdym wdrożeniu w grze: bump wersji, CHANGELOG.md, VERSION.txt, Status i Do zrobienia w CLAUDE.md, commit, push.

Uporządkowana 9.12.2026. Pozycje są ułożone według tego, co je blokuje. Numery kroków (1–4) zostały, bo odwołują się do nich inne pliki.

## Co brać teraz

**Od ręki, bez czekania na użytkownika:**
1. UI: porządek w zmiennych kolorów (Sonnet). Nic go nie blokuje.
2. UI: ciemny motyw, projekt (Opus). Wynik to artefakt do oceny, nie kod w grze.
3. Grafiki, krok 2 (Opus). Też projekt do oceny.

**Zacznij od planu lub pytania do użytkownika:**
- Prolog: rzeczy po rycerzu (Opus), potrzebuje potwierdzenia statystyk i ceny odkupu.
- Krok 3, dziennik zadań i sława (Opus), najpierw plan do akceptacji.
- Mikstury (Opus), najpierw potwierdzenie ustaleń.

**Czeka na użytkownika (nie zaczynaj):**
- UI: układ automatyczny, czeka na ocenę `poziom.html` na telefonie.
- UI: ciemny motyw w grze, czeka na wybór palety.
- Krok 4, rodzina z kuźni, czeka na kroki 2 i 3 oraz akceptację linii rodziny.
- Scena Mateusza z tarczą, czeka na zatwierdzenie.

## Zrobione

- [x] **Okno dialogowe** (Opus). Stały kadr, kwestie jedna po drugiej. Wdrożone w v45 (`design/DIALOG.md`).
- [x] **1. Prolog** (Sonnet). Nowe dialogi prologu, także w wariancie z pominiętym tutorialem. Wdrożone w v44.1 (`design/PROLOG.md`).
- [x] **Posiłki 2: przepisy, sytość, limity** (Opus). Wdrożone w v46 (`design/OBOZ.md`). Zostało tylko dostrojenie liczb po teście użytkownika na telefonie.

## Fabuła i mechaniki (po kolei)

## [ ] Prolog: rzeczy po rycerzu (model: Opus, zrób przed krokiem 2)
Czytaj: design/PROLOG.md (sekcja „Rzeczy po rycerzu”), design/ZARYS.md, design/DIALOG.md.
Wdróż nowe kwestie i mechanikę: rzeczy mistrza w jukach, broń i część kompletu po zbirze (tarczę też zabiera gracz). Sceny Mateusza z tarczą nie wdrażaj, dopóki użytkownik jej nie zatwierdzi. Sprzedane rzeczy mistrza da się odkupić. Zadbaj o stare zapisy i wariant z pominiętym tutorialem. Statystyki hełmu i zbroi oraz cenę odkupu zaproponuj i potwierdź z użytkownikiem. Utrata sławy przy sprzedaży dopiero po kroku 3.

## [ ] 2. Grafiki (model: Opus)
Czytaj: design/STYL.md, design/ZADANIA.md.
Projekt do oceny, po 3 warianty: Bogna (kowalka ok. 40 lat, córka Dobromira; portret i postać na mapie), grób Dobromira (kopiec pod starym dębem), mała kuźnia Bogny w stylu Brzezin. Nie wdrażaj do gry. Po wyborze użytkownika zapisz wzorce w design/, commit, push.
Uwaga: rysowanie robi się w osobnej sesji, a Claude z czatu daje do niej dokładny tekst do wklejenia.

## [ ] 3. Dziennik zadań i sława (model: Opus)
Czytaj: design/ZARYS.md, design/ZADANIA.md.
Dziennik wielu zadań i licznik sławy, z migracją starych zapisów. Zadanie z kielichem ma działać jak dotąd. Bez nowych zadań. Najpierw pokaż krótki plan i poczekaj na akceptację.

## [ ] 4. Rodzina z kuźni (model: Opus, po krokach 2 i 3)
Czytaj: design/ZARYS.md, design/ZADANIA.md, design/PROLOG.md.
Najpierw przejdź z użytkownikiem linię rodziny i poczekaj na akceptację (zadania są propozycjami). Potem grób, pierwsze dwa zadania i scena u Mateusza.

## [ ] Mikstury (model: Opus, można w dowolnym momencie)
Czytaj: design/OBOZ.md i punkt o miksturach w Do zrobienia w CLAUDE.md. Najpierw potwierdź z użytkownikiem ustalenia.

## UI: ciemny motyw i układ pion/poziom (kolejność: od góry do dołu)
Plan i uzasadnienie: design/UKLAD.md. Zasada nr 1 stamtąd obowiązuje przy każdym kroku: nowy lub zmieniany ekran działa w pionie i w poziomie oraz w jasnym i ciemnym motywie.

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

## [x] UI: układ automatyczny pion/poziom (model: Opus)
Czytaj: design/UKLAD.md (część A), assets/css/poziom.css, assets/js/poziom.js, assets/js/viewport.js.
Zamiast `?poziom=1` klasa z orientacji ekranu (zmienia się przy obrocie, stan gry zostaje), przełącznik Auto / Pion / Poziom w Opcjach, pełny ekran z blokadą orientacji. Najpierw użytkownik ocenia `poziom.html` na telefonie. Może być robiony równolegle z krokami ciemnego motywu, bo dotyka innych plików (viewport, poziom.*).
Zrobione 9.12 (v46.4): `viewport.js`, `uklad-v46.js`, `poziom.js` reaguje na żywo, `poziom.html` to przekierowanie, test `tools/test-uklad.js`. Pełny ekran z blokadą orientacji sprawdzić na prawdziwym telefonie.

## [x] UI: pusty obszar pod sterowaniem na wysokich telefonach (model: Sonnet)
Czytaj: CLAUDE.md (Status, „Znane błędy"), assets/js/viewport.js, assets/css/viewport.css.
Znany błąd z pionu: na wysokich telefonach pod sterowaniem zostaje pusty pas. Zrób dopiero po układzie automatycznym, bo ten krok zmienia liczenie skali ramki i może sam to załatwić. Sprawdź zrzutami proporcje 9:16, 9:19,5 i 9:21.
Zrobione 9.12 (v46.6): wysokość ramki z proporcji ekranu, kolumna wyśrodkowana w pionie, okno gry zostaje kwadratem (`viewport.js`, `game.css`).

## [ ] UI: ekrany poziome do dopracowania (model: Opus, po układzie automatycznym)
Czytaj: design/UKLAD.md (część A, „Do dopracowania").
Mapa, Opcje, sklepy NPC, walka (oś tury, karta wroga), okno rozmowy, proporcje różnych telefonów. Każdy panel deklaruje własne kolumny (`data-kol`).

## Odłożone

Pomysły bez terminu (ikony pixel-art, joystick, przebudowa walki, ocena polszczyzny Basalem i inne) są w `design/POMYSLY.md`.
