# Kolejka prac dla Claude Code

Jedno zadanie na sesję. Po wykonaniu odhacz je tutaj. Po każdym wdrożeniu w grze: bump wersji, CHANGELOG.md, VERSION.txt, Status i Do zrobienia w CLAUDE.md, commit, push.

Uporządkowana 9.12.2026. Pozycje są ułożone według tego, co je blokuje. Numery kroków (1–4) zostały, bo odwołują się do nich inne pliki.

## Co brać teraz

**Od ręki, bez czekania na użytkownika:**
1. Grafiki, krok 2 (Opus). Projekt do oceny w artefakcie.

**Zacznij od planu lub pytania do użytkownika:**
- Prolog: rzeczy po rycerzu (Opus), potrzebuje potwierdzenia statystyk i ceny odkupu.
- Krok 3, dziennik zadań i sława (Opus), najpierw plan do akceptacji.
- Mikstury (Opus), najpierw potwierdzenie ustaleń.

**Czeka na użytkownika (nie zaczynaj):**
- Ocena ciemnego motywu (v46.3) na telefonie. Jest na gałęzi `claude/tender-wright-jz2ltr`, nie na `main`; na `main` trafia po Twojej akceptacji.
- UI: układ automatyczny, czeka na ocenę `poziom.html` na telefonie.
- Krok 4, rodzina z kuźni, czeka na kroki 2 i 3 oraz akceptację linii rodziny.
- Scena Mateusza z tarczą, czeka na zatwierdzenie.

## Zrobione

- [x] **Okno dialogowe** (Opus). Stały kadr, kwestie jedna po drugiej. Wdrożone w v45 (`design/DIALOG.md`).
- [x] **1. Prolog** (Sonnet). Nowe dialogi prologu, także w wariancie z pominiętym tutorialem. Wdrożone w v44.1 (`design/PROLOG.md`).
- [x] **Posiłki 2: przepisy, sytość, limity** (Opus). Wdrożone w v46 (`design/OBOZ.md`). Zostało tylko dostrojenie liczb po teście użytkownika na telefonie.
- [x] **UI: ciemny motyw, projekt** (Opus). Wybrana paleta **Gorzkie kakao** (9.12), tabela zmiennych w `design/UKLAD.md`, artefakt: https://claude.ai/artifact/SgkHjmRecrdYS4ixnAGryf.
- [x] **UI: porządek w zmiennych kolorów** (Sonnet, v46.2). `assets/css/theme.css`, sprawdzone `tools/porownaj-style.js` (0 różnic w obliczonych stylach jasnego motywu). W JS zostały kolory interfejsu do przejrzenia tylko tam, gdzie wyjdą na ciemnym tle źle.
- [x] **UI: ciemny motyw w grze** (Sonnet, v46.3, gałąź `claude/tender-wright-jz2ltr`, jeszcze nie na `main`). `html.ciemny`, przełącznik Motyw Auto / Jasny / Ciemny w Opcjach (`motyw-v46.js`), `Kolor('--nazwa')` w JS, kontrast 0 tekstów poniżej 4,5:1. Do oceny na telefonie: czytelność na zewnątrz i czy panele dość odcinają się od ramki. Poprawki wartości w bloku „ręczne” `theme.css`. Grafika świata i postaci w JS bez zmian.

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

## UI: układ pion/poziom (kolejność: od góry do dołu)
Plan i uzasadnienie: design/UKLAD.md. Zasada nr 1 stamtąd obowiązuje przy każdym kroku: nowy lub zmieniany ekran działa w pionie i w poziomie oraz w jasnym i ciemnym motywie.

## [ ] UI: układ automatyczny pion/poziom (model: Opus, po ocenie `poziom.html` przez użytkownika)
Czytaj: design/UKLAD.md (część A), assets/css/poziom.css, assets/js/poziom.js, assets/js/viewport.js.
Zamiast `?poziom=1` klasa z orientacji ekranu (zmienia się przy obrocie, stan gry zostaje), przełącznik Auto / Pion / Poziom w Opcjach, pełny ekran z blokadą orientacji. Najpierw użytkownik ocenia `poziom.html` na telefonie.

## [ ] UI: pusty obszar pod sterowaniem na wysokich telefonach (model: Sonnet, po kroku wyżej)
Czytaj: CLAUDE.md (Status, „Znane błędy"), assets/js/viewport.js, assets/css/viewport.css.
Znany błąd z pionu: na wysokich telefonach pod sterowaniem zostaje pusty pas. Zrób dopiero po układzie automatycznym, bo ten krok zmienia liczenie skali ramki i może sam to załatwić. Sprawdź zrzutami proporcje 9:16, 9:19,5 i 9:21.

## [ ] UI: ekrany poziome do dopracowania (model: Opus, po układzie automatycznym)
Czytaj: design/UKLAD.md (część A, „Do dopracowania").
Mapa, Opcje, sklepy NPC, walka (oś tury, karta wroga), okno rozmowy, proporcje różnych telefonów. Każdy panel deklaruje własne kolumny (`data-kol`).

## Odłożone

Pomysły bez terminu (ikony pixel-art, joystick, przebudowa walki, ocena polszczyzny Basalem i inne) są w `design/POMYSLY.md`.
