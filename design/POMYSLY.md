# Pomysły na później (bez terminu)

Rzeczy ustalone lub zapisane wcześniej, które nie są w kolejce prac (`KOLEJKA.md`) ani w „Do zrobienia" w CLAUDE.md. Przeniesione ze starego `TODO.md` (plan z wersji v37–v40, usunięty 9.12.2026, został w historii gita). Przed wzięciem pozycji do kolejki sprawdź w grze, czy nie jest już zrobiona, bo plan był pisany przy v38.

## UI
- Prawdziwe ikony pixel-art (rect po rect, 32×32) zamiast ikon z `init-01.js`. Najpierw projekt w artefakcie (zadanie dla osobnej sesji z rysowaniem). Razem z ikonami potraw (patrz CLAUDE.md).
- Joystick analogowy jako opcja obok krzyżaka, wybór w Opcjach. W grze go nie ma.
- Czcionki Redaction / Redaction 50 w finalnym wyglądzie (były tylko w obszarze testowym; w grze ich nie ma).

## System walki: przebudowa (ustalone, na później)
Ma być coś nowego, ale nie skomplikowanego.
- Unikalne efekty ataków specjalnych zamiast wspólnego „1,5× obrażeń" (np. Doskok sięga 2 pola).
- Zmęczenie wpływa na celność (dziś zmienia tylko obrażenia: odpoczynek + obrona 50%).
- Parowanie u przeciwników (dziś paruje tylko gracz).
- Ataki mocą u bossów (Brunon dziś nie używa mocy; pasek Mocy na karcie już czeka).

## Świat i handel (z dawnych v39 / v40, do sprawdzenia, co już jest)
- Ceny i sprzedaż przedmiotów (część działa: skup skór, zakupy w sadach).
- NPC: wędrowiec (rzadkie przedmioty, mikstury), farmer (owoce, warzywa, mięso), zbrojmistrz, aptekarz.
- Eskorta kupca (to samo co zadanie „Trzewiki Gońca" w CLAUDE.md).
- Dodatkowe krainy pośrednie, rozbudowa miast (patrz CLAUDE.md: osady w trzech rozmiarach, średnie miasto).

## Bez numeru wersji
- Galop: trzecia kratka i kolejne poziomy szkolenia Chabra.
- Szarża: nauka u stajennego w zamku (zadanie do wymyślenia).
- Kuchnia rozszerzona: ciasta, zupy owocowe, terminarz ważności.
- Psucie się produktów.

## Odłożone
- Automatyczna ocena polszczyzny lokalnym modelem Basal (próba 9.12.2026 nie wyszła, użytkownik może wrócić do tematu kiedyś). Do tego czasu Claude sam czyta teksty drugi raz jako korektor (zasada w CLAUDE.md). Pełny opis zadania (3 etapy, skala 1–10, pętla poprawek) jest w historii gita: `git log -p -- design/KOLEJKA.md`, sekcja „Ocena polszczyzny Basalem".
