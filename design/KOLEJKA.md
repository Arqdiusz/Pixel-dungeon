# Kolejka prac dla Claude Code

Jedno zadanie na sesję. Po wykonaniu przenieś je do „Zrobione” (jedna linijka). Po każdym wdrożeniu w grze: bump wersji, CHANGELOG.md, VERSION.txt, Status i Do zrobienia w CLAUDE.md, commit, push.

Uporządkowana 9.12.2026. Numery kroków fabuły (1–4) zostały, bo odwołują się do nich inne pliki.

## Co brać teraz

**W toku:**
- UI: ekrany poziome do dopracowania (Opus).

**Od ręki, bez czekania na użytkownika:**
- 2. Grafiki (Opus). Projekt do oceny, nie kod w grze.

**Zacznij od planu lub pytania do użytkownika:**
- Prolog: rzeczy po rycerzu (Opus). Potrzebuje potwierdzenia statystyk i ceny odkupu.
- 3. Dziennik zadań i sława (Opus). Najpierw plan do akceptacji.
- Mikstury (Opus). Najpierw potwierdzenie ustaleń.
- UI: poprawki ciemnego motywu (Sonnet). Użytkownik ma listę drobnych poprawek: zapytaj o nią.

**Czeka na użytkownika (nie zaczynaj):**
- 4. Rodzina z kuźni. Czeka na kroki 2 i 3 oraz akceptację linii rodziny.
- Scena Mateusza z tarczą. Czeka na zatwierdzenie.

## Opisy zadań

### [ ] UI: ekrany poziome do dopracowania (Opus)
Czytaj: design/UKLAD.md (część A, „Do dopracowania”), assets/css/poziom.css, assets/js/poziom.js.
Najpierw główne okno gry: na telefonie użytkownika w poziomie źle widać informacje o miejscu, godzinie i czasie. Dalej Mapa, Opcje, sklepy NPC, walka (oś tury, karta wroga), okno rozmowy, proporcje różnych telefonów. Każdy panel deklaruje własne kolumny (`data-kol`). Zasada nr 1 z UKLAD.md: pion i poziom, jasny i ciemny motyw.
Stan 9.12: v46.7 naprawia nagłówek okna gry (miejsce, dzień, godzina w osobnych wierszach). Przegląd zrzutów 915×412: okno rozmowy (odpowiedzi w jednej kolumnie, widać 3–4, reszta pod przewinięciem), Mapa lokalna (mała mapa w szerokim pudełku, legenda i opis pod spodem), Opcje (Motyw i Układ pod przewinięciem), mapa świata (stopka ucięta). Chaber, Ekwipunek i Postać są czytelne. Propozycje czekają na decyzję użytkownika.

### [ ] UI: poprawki ciemnego motywu (Sonnet)
Motyw Gorzkie kakao (v46.3) jest zaakceptowany. Użytkownik poda listę drobnych poprawek. Uwagi z projektu (artefakt): wyłączone opcje za słabe, manekin w Ekwipunku, ikony potraw na ciemnym kaflu.

### [ ] Prolog: rzeczy po rycerzu (Opus, zrób przed krokiem 2)
Czytaj: design/PROLOG.md (sekcja „Rzeczy po rycerzu”), design/ZARYS.md, design/DIALOG.md.
Wdróż nowe kwestie i mechanikę: rzeczy mistrza w jukach, broń i część kompletu po zbirze (tarczę też zabiera gracz). Sceny Mateusza z tarczą nie wdrażaj, dopóki użytkownik jej nie zatwierdzi. Sprzedane rzeczy mistrza da się odkupić. Zadbaj o stare zapisy i wariant z pominiętym tutorialem. Statystyki hełmu i zbroi oraz cenę odkupu zaproponuj i potwierdź z użytkownikiem. Utrata sławy przy sprzedaży dopiero po kroku 3.

### [ ] 2. Grafiki (Opus)
Czytaj: design/STYL.md, design/ZADANIA.md.
Projekt do oceny, po 3 warianty: Bogna (kowalka ok. 40 lat, córka Dobromira; portret i postać na mapie), grób Dobromira (kopiec pod starym dębem), mała kuźnia Bogny w stylu Brzezin. Nie wdrażaj do gry. Po wyborze użytkownika zapisz wzorce w design/, commit, push.
Uwaga: rysowanie robi się w osobnej sesji, a Claude z czatu daje do niej dokładny tekst do wklejenia.

### [ ] 3. Dziennik zadań i sława (Opus)
Czytaj: design/ZARYS.md, design/ZADANIA.md.
Dziennik wielu zadań i licznik sławy, z migracją starych zapisów. Zadanie z kielichem ma działać jak dotąd. Bez nowych zadań. Najpierw pokaż krótki plan i poczekaj na akceptację.

### [ ] 4. Rodzina z kuźni (Opus, po krokach 2 i 3)
Czytaj: design/ZARYS.md, design/ZADANIA.md, design/PROLOG.md.
Najpierw przejdź z użytkownikiem linię rodziny i poczekaj na akceptację (zadania są propozycjami). Potem grób, pierwsze dwa zadania i scena u Mateusza.

### [ ] Mikstury (Opus, w dowolnym momencie)
Czytaj: design/OBOZ.md i punkt o miksturach w Do zrobienia w CLAUDE.md. Najpierw potwierdź z użytkownikiem ustalenia.

## Zrobione

- [x] UI: pusty pas pod sterowaniem na wysokich telefonach. v46.6, zaakceptowane.
- [x] UI: układ automatyczny pion/poziom, przełącznik w Opcjach. v46.4, zaakceptowane.
- [x] UI: ciemny motyw w grze (Gorzkie kakao). v46.3, zaakceptowany, drobne poprawki osobno.
- [x] UI: porządek w zmiennych kolorów (`theme.css`). v46.2.
- [x] UI: projekt ciemnego motywu, wybrane Gorzkie kakao ([artefakt](https://claude.ai/artifact/SgkHjmRecrdYS4ixnAGryf), tabela w UKLAD.md).
- [x] Posiłki 2: przepisy, sytość, limity. v46 (`design/OBOZ.md`). Zostało dostrojenie liczb po teście.
- [x] Okno dialogowe. v45 (`design/DIALOG.md`).
- [x] 1. Prolog: nowe dialogi. v44.1 (`design/PROLOG.md`).

## Odłożone

Pomysły bez terminu (ikony pixel-art, joystick, przebudowa walki, ocena polszczyzny Basalem i inne) są w `design/POMYSLY.md`.
