# Mapa i dziennik zadań: propozycje (23.12.2026)

Projekt do oceny, gra bez zmian. Artefakt: [Mapa i dziennik zadań: propozycje](https://claude.ai/artifact/DvU83WhCthfmjqND7Ghd9L).

## Co jest w projekcie
1. **Mapa lokalna**: prawdziwy teren krainy pomniejszony 4 razy (obraz z `V41.ground` + budynki, 8 px na kafel), mgła nad nieodkrytym terenem, nazwy budynków, znaczniki jak nad NPC (zielony = nowe, żółty = w toku, szary = usługi, niebieskie strzałki = wyjścia), filtry, karta wybranego znacznika, pasek śledzonego zadania i strzałka „Do celu” na krawędzi, gdy cel jest w innej krainie. Cel w mgle = przerywane kółko (przybliżone miejsce).
2. **Mapa świata**: krainy jako wyspy z ich prawdziwego terenu (1/16), połączone drogami; odwiedzone w kolorze, znane z rozmów w sepii, stolica jako zarys „zamknięte”. Dotknięcie wyspy: opis i zadania w tej krainie.
3. **Dziennik**, trzy warianty: **A** trzecia zakładka „Zadania” (filtry W toku/Nowe/Ukończone, rozwinięte zadanie z miniaturą krainy i znacznikiem celu), **B** nakładka na mapę świata (zwijany panel, numerowane znaczniki, trasa do celu), **C** układ poziomy: mapa po lewej, lista i szczegóły po prawej.
4. Ciemny motyw (te same zmienne co `--zk-…` w `theme.css`).

Zadania „Gulasz dla strażnika” i „Dziki w zbożu” są przykładowe (treść pisze osobny wątek). Nowe pole danych potrzebne w grze: cel etapu jako punkt (`znak` dziś wskazuje tylko krainę), np. `cel: { mapa, x, y }`.

## Pliki
- `projekt/*.dc.html`, `canvas.json`: źródła plansz artefaktu (obrazy w artefakcie jako `/_blob/…`).
- `narzedzia/eksport.py`: Playwright eksportuje pełne obrazy krain z gry; `prep.py`: wyspy 1/16, mapa wsi 1/4, maska mgły.
