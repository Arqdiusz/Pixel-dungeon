# Kolejka prac dla Claude Code

Jedno zadanie na sesję. Po wykonaniu przenieś je do „Zrobione” (jedna linijka). Po każdym wdrożeniu w grze: bump wersji, CHANGELOG.md, VERSION.txt, Status i Do zrobienia w CLAUDE.md, commit, push.

Uporządkowana 9.12.2026. Numery kroków fabuły (1–4) zostały, bo odwołują się do nich inne pliki.

## Co brać teraz

**Od ręki, bez czekania na użytkownika:**
- Scena Mateusza z tarczą (Sonnet). Zatwierdzona 9.12.2026.
- 2. Grafiki (Opus). Projekt do oceny, nie kod w grze.

**Zacznij od planu lub pytania do użytkownika:**
- 3. Dziennik zadań i sława (Opus). Najpierw plan do akceptacji.
- Mikstury (Opus). Najpierw potwierdzenie ustaleń.

**Czeka na użytkownika (nie zaczynaj):**
- 4. Rodzina z łaźni. Dialogi gotowe (DIALOGI-RODZINA.md, DIALOGI-RODZINA-2.md, BOGNA-WIECZERZA.md), czeka na akceptację użytkownika i na grafiki z punktu 2. Gotowe prompty: design/PROMPT-CC.md.

## Opisy zadań

### [ ] Scena Mateusza z tarczą (Sonnet)
Czytaj: design/PROLOG.md (sekcje „Mateusz rozpoznaje tarczę” i „Po kielichu”), design/DIALOG.md, kod rozmowy z Mateuszem (`priestDialog` w story.js).
Wdróż zatwierdzoną scenę: przy pierwszej rozmowie z Mateuszem, jeśli gracz ma tarczę Dobromira w ekwipunku lub jukach, Mateusz ją rozpoznaje, wybór odpowiedzi bez skutków, dalej zwykłe zadanie z kielichem. Po oddaniu kielicha dopisz kwestię o imionach w księdze (pierwsze: Bogna, z łaźni). Stare zapisy mają działać. Teksty po drugiej korekcie jak w CLAUDE.md.

### [ ] 2. Grafiki (Opus)
Czytaj: design/STYL.md, design/ZADANIA.md.
Projekt do oceny, po 3 warianty: Bogna (szefowa łaźni ok. 40 lat, córka Dobromira; portret i postać na mapie, opis w `design/ZADANIA.md`), grób Dobromira (kopiec pod starym dębem). Rysuje Claude Code, tutaj tylko spisujemy instrukcje. Do sprawdzenia: czy istniejący portret Jagny pasuje do córki Bogny. Bez nowych budynków. Nie wdrażaj do gry. Po wyborze użytkownika zapisz wzorce w design/, commit, push.
Uwaga: rysowanie robi się w osobnej sesji, a Claude z czatu daje do niej dokładny tekst do wklejenia.
Stan 9.12: projekt gotowy, [artefakt](https://claude.ai/artifact/Grsuc9rgcmX21mGa8iYNGy), źródła `design/grafiki-krok2/`. Wybór użytkownika (9.12): Bogna A, Jagna B, Stach A, Olek A, Jakub Bednarz A, grób A, przepisany wpis C, napierśnik dopasowany A, trzewiki gońca C, skóra Alfy A, kaftan z Alfy B. Postacie można później dopracować w edytorze (`design/edytor-postaci/`) i podmienić ustawieniami JSON; następny krok: wzorce do `design/` i wdrożenie.

### [ ] 3. Dziennik zadań i sława (Opus)
Czytaj: design/ZARYS.md, design/ZADANIA.md.
Dziennik wielu zadań i licznik sławy, z migracją starych zapisów. Zadanie z kielichem ma działać jak dotąd. Bez nowych zadań. Najpierw pokaż krótki plan i poczekaj na akceptację.

### [ ] 4. Rodzina z łaźni (Opus, po krokach 2 i 3)
Czytaj: design/ZARYS.md, design/ZADANIA.md, design/PROLOG.md., design/DIALOGI-RODZINA.md (kroki 1–3) i design/DIALOGI-RODZINA-2.md (kroki 4–6 i romans) i design/BOGNA-WIECZERZA.md (obiad u Bogny, opcja), szkice czekają na akceptację użytkownika.
Najpierw przejdź z użytkownikiem linię rodziny i poczekaj na akceptację (zadania są propozycjami). Potem grób, pierwsze dwa zadania i scena u Mateusza.

### [ ] Romans z Jagną, opcja (Opus, po kroku 4)
Czytaj: design/ZADANIA.md (sekcja „Romans z Jagną”) i sceny R1–R4 w design/DIALOGI-RODZINA-2.md. Najpierw plan do akceptacji: liczniki zażyłości Jagny i zaufania Bogny w stanie gry (z migracją zapisów), źródła punktów, odpowiedź otwierana przy zażyłości 6 i więcej, krótkie sceny bez dosłowności. Teksty po drugiej korekcie jak w CLAUDE.md.

### [ ] Mikstury (Opus, w dowolnym momencie)
Czytaj: design/OBOZ.md i punkt o miksturach w Do zrobienia w CLAUDE.md. Najpierw potwierdź z użytkownikiem ustalenia.

## Zrobione

- [x] Prolog: rzeczy po rycerzu. v47.0 (`rycerz-v47.js`). Statystyki hełmu i napierśnika wybrał Claude (użytkownik: „na razie losowo”), do dostrojenia. Odkup czeka na handel u Kupca.
- [x] UI: ekrany poziome. v46.7 nagłówek okna gry, v46.8 sakwa i Opcje w rogu okna gry, nowe Opcje, zwarta rozmowa, Mapa i Świat w dwóch kolumnach, v46.9 karty w walce i ramka z proporcji ekranu, v46.10 naprawa zmiany układu na telefonie. Zaakceptowane.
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

### [ ] Zadania wioski A–F (Opus, po akceptacji dialogów)
Czytaj: design/DIALOGI-ZADANIA.md (dialogi, wybory, skutki) i design/ZADANIA.md (tabela). Najpierw plan do akceptacji: stan `S.quest43`, dziennik zadań (krok 3 kolejki), nowi NPC (Stach, Olek, Jakub Bednarz), mechaniki: czuwanie w nocy (A), eskorta (C), wilk alfa (F). Każde zadanie można wdrożyć osobno.
