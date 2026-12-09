# Kolejka prac dla Claude Code

Jedno zadanie na sesję. Po wykonaniu przenieś je do „Zrobione” (jedna linijka). Po każdym wdrożeniu w grze: bump wersji, CHANGELOG.md, VERSION.txt, Status i Do zrobienia w CLAUDE.md, commit, push.

Uporządkowana 9.12.2026. Numery kroków fabuły (1–4) zostały, bo odwołują się do nich inne pliki.

## Co brać teraz

**Zacznij od planu lub pytania do użytkownika:**
- Mikstury (Opus). Najpierw potwierdzenie ustaleń.

**Od ręki (dialogi zaakceptowane 9.12.2026):**
- Romans z Jagną i obiad u Bogny (Opus). Najpierw plan do akceptacji.

## Opisy zadań

### [ ] Romans z Jagną i obiad u Bogny, opcja (Opus, krok 4 zrobiony)
Czytaj: design/ZADANIA.md (sekcja „Romans z Jagną”), sceny R1–R4 w design/DIALOGI-RODZINA-2.md i design/BOGNA-WIECZERZA.md (zaakceptowane 9.12.2026). Liczniki `zazylosc` i `zaufanieBogny` już są w `S.flags.rodz` (`rodzina-v50.js`). Najpierw plan do akceptacji: liczniki zażyłości Jagny i zaufania Bogny w stanie gry (z migracją zapisów), źródła punktów, odpowiedź otwierana przy zażyłości 6 i więcej, krótkie sceny bez dosłowności. Teksty po drugiej korekcie jak w CLAUDE.md.

### [ ] Mikstury (Opus, w dowolnym momencie)
Czytaj: design/OBOZ.md i punkt o miksturach w Do zrobienia w CLAUDE.md. Najpierw potwierdź z użytkownikiem ustalenia.

## Zrobione

- [x] 4. Rodzina z łaźni, etap 2: kroki 4–6 (księga, zbroja po dziadku, grób z wyjściem „Trakt”). v51.0. Krótka kwestia o imionach z v48.1 zastąpiona sceną 4a. Brak: rozkopany grób (po handlu), wizyty Bogny przy kopcu.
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
