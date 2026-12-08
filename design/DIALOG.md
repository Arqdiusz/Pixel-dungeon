# Okno dialogowe (v45, wariant A z listą)

Zaakceptowany wzorzec: wariant A z listą z artefaktu [Okno dialogowe — warianty](https://claude.ai/artifact/PFK4nzB7JY3KKahNr5vbuQ) (8.12.2026). Odrzucone: B (popiersia naprzeciw) i C (cała postać z dymkiem), kafle i karuzela odpowiedzi.

## Wygląd
- Stały kadr na dole kolumny gry, od dolnej krawędzi okna gry (`#view`) do dołu ekranu. Zakrywa sterowanie, okno gry zostaje widoczne i lekko przyciemnione.
- Ciemna rama `#2e2012`, w niej pergamin. Po lewej kwadratowy portret mówiącego (`Chars39.speaker`), obok imię (Cormorant, czerwony wosk) i kwestia (Alegreya Sans 18 px).
- Narracja bez portretu, kursywą. Uwagi o mechanice (`para(...,'fine')`) drobnym szarym pismem.
- Na dole: „‹ Wstecz”, licznik „2 / 4”, „Dalej ›”. Na ostatniej kwestii przycisk ma napis z `progress()`.
- Odpowiedzi to lista numerowana pod ostatnią kwestią (ten sam wygląd co `choices()`, z kosztem w drugiej linii). Przy wielu odpowiedziach okno rośnie w górę.

## Działanie (`assets/js/dialog-v45.js`, `assets/css/dialog-v45.css`)
- Kwestie pojawiają się jedna po drugiej, nie jedna pod drugą. Wstecz cofa w obrębie jednego kroku sceny.
- Moduł przechwytuje `say`, `para`, `choices`, `progress`. Tryb rozmowy włącza się w scenach (`open(...,'scene')`) i przy pierwszym `say()` w zwykłym oknie (rozmowy z NPC). Pozostałe okna (ekwipunek, postać, obóz) bez zmian.
- Klawisze: Enter i strzałka w prawo = Dalej, strzałka w lewo = Wstecz, cyfry = odpowiedzi.
- Nowe rozmowy pisz jak dotąd: `let d=open(nazwa); say(d,...); say(d,...); choices(d,[...])` albo `progress(...)`.
