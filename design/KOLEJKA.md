# Kolejka prac dla Claude Code

Jedno zadanie na sesję. Po wykonaniu przenieś je do „Zrobione” (jedna linijka). Po każdym wdrożeniu w grze: bump wersji, CHANGELOG.md, VERSION.txt, Status i Do zrobienia w CLAUDE.md, commit, push.

Uporządkowana 9.12.2026. Numery kroków fabuły (1–4) zostały, bo odwołują się do nich inne pliki.

## Co brać teraz

**Zacznij od planu lub pytania do użytkownika:**
- Mikstury (Opus). Najpierw potwierdzenie ustaleń.

**Od ręki (dialogi zaakceptowane 9.12.2026):**
- 4. Rodzina z łaźni, etap 2: kroki 4–6 (Opus). Etap 1 (kroki 1–3) jest w v50.0.

## Opisy zadań

### [ ] 4. Rodzina z łaźni (Opus, kroki 2 i 3 zrobione)
Czytaj: design/ZARYS.md, design/ZADANIA.md, design/PROLOG.md., design/DIALOGI-RODZINA.md (kroki 1–3) i design/DIALOGI-RODZINA-2.md (kroki 4–6 i romans) i design/BOGNA-WIECZERZA.md (obiad u Bogny, opcja), szkice czekają na akceptację użytkownika.
Dialogi zaakceptowane 9.12.2026. Wdrażane etapami (PROMPT-CC.md, sesja 3): **etap 1, kroki 1–3, zrobiony w v50.0** (`rodzina-v50.js`, stan `S.flags.rodz`). Następny etap 2: kroki 4–6 (4a–4d Mateusz, księga, Jagna i Bogna; 5 zbroja po dziadku; 6 grób, w tym droga z wioski na trakt prologu `road3`, gdzie stoi kopiec z v48.0). Uwaga przy 4a: od v48.1 Mateusz po kielichu mówi już „Tu są imiona, młody. Pierwsze: Bogna, z łaźni.” (`mateusz-v48.js`), trzeba to pogodzić z dłuższą sceną 4a (np. usunąć krótszą kwestię). Etap 3: romans R1–R4 i obiad u Bogny (osobny punkt niżej).

### [ ] Romans z Jagną, opcja (Opus, po kroku 4)
Czytaj: design/ZADANIA.md (sekcja „Romans z Jagną”) i sceny R1–R4 w design/DIALOGI-RODZINA-2.md. Najpierw plan do akceptacji: liczniki zażyłości Jagny i zaufania Bogny w stanie gry (z migracją zapisów), źródła punktów, odpowiedź otwierana przy zażyłości 6 i więcej, krótkie sceny bez dosłowności. Teksty po drugiej korekcie jak w CLAUDE.md.

### [ ] Mikstury (Opus, w dowolnym momencie)
Czytaj: design/OBOZ.md i punkt o miksturach w Do zrobienia w CLAUDE.md. Najpierw potwierdź z użytkownikiem ustalenia.

## Zrobione

- [x] 4. Rodzina z łaźni, etap 1: kroki 1–3 (Gniewosz, Bogna, Jagna, zioła z trzema drogami u Marty). v50.0 (`rodzina-v50.js`).
- [x] 3. Dziennik zadań i sława. v49.0 (`zadania-v49.js`). Nowe zadanie = wpis w `Zadania.DEF`, sława przez `Zadania.slawa(n, powód)`.
- [x] Scena Mateusza z tarczą i kwestia o imionach po kielichu. v48.1 (`mateusz-v48.js`).
- [x] 2. Grafiki: projekt w artefakcie, wybór użytkownika, wdrożone w v48.0 (`postacie-v48.js`).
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
