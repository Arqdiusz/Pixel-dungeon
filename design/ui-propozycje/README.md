# Wygląd UI: trzy propozycje (22.12.2026)

Projekt do oceny, bez zmian w grze. Artefakt: [Wygląd UI: trzy propozycje](https://claude.ai/artifact/NLXc5ggJkp7cbsZAra54PM).
`index.html` to źródło prototypu; do uruchomienia potrzebuje `assets.js` (obrazy giermka jako data URI, kopia w plikach projektu `ui-propozycje/`, nie w repo).

- **A · Złota kuta:** ciemne panele, cienka podwójna złota linia, ścięte rogi z rombami, przyciski jak wydłużony sześciokąt ze złotym gradientem, poziom rzeczy jako chorągiewka z numerem. Tytuły Cinzel.
- **B · Skóra i pergamin:** rozwinięcie obecnej gry: pergamin w skórzanej oprawie, przeszycia, mosiężne nity, zakładki jak fiszki, woskowy przycisk, poziom jako pieczęć. Tytuły Cormorant Garamond (już w grze).
- **C · Żelazo pikselowe:** schodkowe rogi co 3 px, okucia, faza (jasna krawędź u góry, ciemna u dołu), paski z kratek. Tytuły Pixelify Sans.

Zasada techniczna: każda ramka, przycisk, zakładka, slot, pasek, suwak przewijania i ikona to SVG liczone w JS z wymiarów elementu (`FR[styl][rodzaj](w, h, opcje)`, `decorate()`), kolory tylko ze zmiennych `--u-…` (wartość jasna i ciemna). Przy wdrożeniu zmienne trafią do `theme.css`, a funkcje do jednego modułu UI. Ikony: jeden zestaw ścieżek 24×24 (`IP`), kolor z `currentColor`.
