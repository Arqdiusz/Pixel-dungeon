# Mapa fabuły: kotwice, flagi, kamienie milowe (9.12.2026)

Jedno miejsce prawdy o tym, co jest ustalone, gdzie leży tekst i na jakim etapie jest każdy wątek. Aktualizuj po każdej sesji fabularnej. Zasada: **jeden wątek = jedna sesja = jedna karta** (szablon na końcu). Czat „fabuła” jest centrum: ustala wątki i pilnuje spójności, a osobne sesje rozpisują dialogi pojedynczego wątku i dopisują jego kartę tutaj.

## Etapy wątku
`P` pomysł → `D` dialogi napisane i po korekcie → `A` zaakceptowane przez użytkownika → `G` grafiki gotowe → `K` kod w grze → `T` przetestowane na telefonie.

## Kamienie milowe (oś czasu gry)
1. Prolog: podróż z Dobromirem, jego śmierć, pochówek pod dębem (kopiec), rzeczy po rycerzu w jukach. `K` (v44.1, v47.0)
2. Brzeziny: Mateusz rozpoznaje tarczę, kielich Brunona, nauka liter. Scena tarczy `A`, kielich `K`.
3. Pierwsze zadania wsi A–F (kolejność dowolna). `D`
4. Linia rodziny z łaźni, kroki 1–6, obiad u Bogny, romans z Jagną. `D`
5. Brunon i las (finał wątku rabunku). `D`
6. Dalsze dzieci z księgi: Hubert, brat Tomasz, Lis. `P`
7. Wyjście poza Brzeziny (miasto pod zamkiem, rozdział drugi). `P`

## Flagi i liczniki (stan gry)
| Nazwa | Wartości | Ustawia | Czyta |
|---|---|---|---|
| `S.flags.slawa` | liczba | zadania, wybory | przydomek, NPC |
| `S.flags.litosc / chciwosc / srogosc` | liczby | wybory w zadaniach | przydomek (Litościwy, Chciwy, Srogi) |
| `S.flags.rycerz47` | 0/1 | migracja v47.0 | rzeczy Dobromira |
| `rodz.krok` | 0–6 | rozmowy linii rodziny | wyzwalacze kroków |
| `rodz.jagnaOdp` | prawda / klamstwo / odmowa | krok 2 | krok 4c |
| `rodz.zazylosc` | 0–10 | rozmowy z Jagną, wybory | opcja romansu (≥6) |
| `rodz.zaufanieBogny` | liczba | kroki 3–6, obiad | krok 5a, R4, grób |
| `rodz.droga` | kupno / zbieranie / pogodzenie | krok 3 | oddanie ziół |
| `rodz.imiona`, `rodz.wpisBogna`, `rodz.przepis` | 0/1 | krok 4 | 4c, 4d |
| `rodz.grob` | bogna / jagna / nikt | krok 6 | zakończenia, romans |
| `rodz.romans`, `rodz.obietnica` | 0/1 | sceny R1–R3 | R4, obiad |
| `rodz.bognaNoc`, `rodz.dorota`, `rodz.tajemnica` | patrz BOGNA-WIECZERZA.md | obiad u Bogny | wyjście sekretu |
| `quest43.<id>` (ule, dzik, trzewiki, dluznik, barwnik, alfa) | 0–3 | zadania A–F | dziennik |
| `brunon.pojedynek` | 0/1 | wyzwanie przy wejściu do obozu | walka (Brunon łamie słowo), scena po walce |
| `brunon.losy` | zabity / wolny / okup / pokuta | scena po walce w obozie | Mateusz, Gniewosz, Bartosz, Janek, krok 6c, rozdział drugi |
| `brunon.kopiec` | 0/1 | scena „Brunon pyta o grób” (tylko pokuta) | krzyż na kopcu, Bogna (krok 6) |

Nowa flaga: dopisz wiersz tutaj, zanim trafi do dialogów.

## Gdzie leży tekst
- Prolog: `design/PROLOG.md`. Zarys i decyzje: `design/ZARYS.md`. Wątki i tabela zadań: `design/ZADANIA.md`.
- Dialogi rodziny: `DIALOGI-RODZINA.md` (kroki 1–3), `DIALOGI-RODZINA-2.md` (4–6, romans), `BOGNA-WIECZERZA.md`.
- Dialogi zadań wsi: `DIALOGI-ZADANIA.md`.
- Brunon i las (obóz, wybór po walce, skutki we wsi): `WATEK-BRUNON.md`.
- Prompty dla Claude Code: `PROMPT-CC.md`. Kolejka kodowania: `KOLEJKA.md`.

## Karty wątków (status)
| Wątek | Plik | Etap | Zależy od |
|---|---|---|---|
| Scena tarczy Mateusza | PROLOG.md | A | prolog |
| Rodzina z łaźni, kroki 1–6 | DIALOGI-RODZINA*.md | D | Mateusz, dziennik |
| Romans z Jagną | DIALOGI-RODZINA-2.md | D | krok 4 |
| Obiad u Bogny | BOGNA-WIECZERZA.md | D | krok 4d |
| Zadania wsi A–F | DIALOGI-ZADANIA.md | D | dziennik i sława |
| Brunon i las | WATEK-BRUNON.md | D | kielich, tarcza, krok 6 (grób) |
| Hubert, Tomasz, Lis | (do utworzenia) | P | krok 4 |

## Szablon karty nowego wątku (kopiuj do pliku wątku)
```
# Wątek: <nazwa>
Cel w jednym zdaniu. Wyzwalacz. Kto uczestniczy. Wybory gracza i skutki (flagi, sława).
Zakończenia. Zależności od innych wątków. Co trzeba narysować. Status (etap P/D/A/G/K/T).
Dialogi: kwestie jedna po drugiej, narracja wielką literą („Cię”), postacie małą („ci”).
```

## Plan sesji (kolejność, 9.12.2026)
Typy: **[F]** fabuła i dialogi (czat, bez kodu), **[CC]** Claude Code (kod i grafika). Model: Opus do nowych mechanik i rysowania, Sonnet do małych zmian tekstu.

| # | Sesja | Typ | Wynik | Zależy od |
|---|---|---|---|---|
| 1 | Brunon i las | F | `WATEK-BRUNON.md` (szkic gotowy 9.12, etap D) | kielich, tarcza |
| 2 | Grafiki: Bogna, Jagna, Stach, Olek, Jakub, kopiec, ikony | CC | projekt do oceny w artefakcie | — |
| 3 | Dziennik zadań i sława | CC | działający dziennik, liczniki | — |
| 4 | Scena Mateusza z tarczą | CC (Sonnet) | scena w grze | — |
| 5 | Linia rodziny, kroki 1–3 | CC | gra | 2, 3 |
| 6 | Zadania wsi B, E, D (na gotowych mechanikach) | CC | gra | 3 |
| 7 | Linia rodziny, kroki 4–6 i kopiec | CC | gra | 5 |
| 8 | Zadania wsi A, C, F (nowe mechaniki: czuwanie, eskorta, boss) | CC (po jednym) | gra | 3 |
| 9 | Romans z Jagną i obiad u Bogny | CC | gra | 7 |
| 10 | Brunon i las: kod | CC | gra | 1, 7 |
| 11 | Hubert, brat Tomasz, Lis: ustalenie wątków | F | `WATEK-HUBERT.md` itd. | 7 |
| 12 | Przydomki i sława: skutki w rozmowach, rabaty | F, potem CC | `SLAWA.md` | 3 |
| 13 | Rozdział drugi: miasto pod zamkiem, cel długoterminowy, liczba poziomów | F | `ROZDZIAL-2.md` | 10 |
| 14 | Mikstury, polowanie i inne mechaniki z `CLAUDE.md` | CC | gra | niezależne |

Po każdej sesji CC: test na telefonie, scalenie gałęzi `szkice` z `main`, aktualizacja etapów w tabeli „Karty wątków”.
