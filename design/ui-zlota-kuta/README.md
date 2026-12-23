# Złota kuta: trzy warianty (22.12.2026)

Arek wybrał styl A (Złota kuta) z `../ui-propozycje/`. Artefakt: [Złota kuta: trzy warianty](https://claude.ai/artifact/NHyn6KYH4MUZo43GQUt5TE).
`index.html` potrzebuje `assets.js` (kopia w plikach projektu `ui-zlota-kuta/`, nie w repo).

Uwagi Arka (17:01) wdrożone we wszystkich wariantach:
- proste rogi i prostokątne przyciski;
- bez podpisu na karcie (zasłaniał buty i oręż); imię **Zbyszko** i tytuł nad cechami, dotknięcie tytułu pokazuje sławę;
- na karcie przygaszone drzewo i oręż, giermek w pełnych barwach (warstwa `baza-tunika` na karcie, przesunięcie −41, 78 w pikselach gry);
- w Ekwipunku giermek w ubraniu, lekko przygaszony, oręż obok bardziej przygaszony; sloty w kolumnach po bokach (lewa: broń, tarcza, podręczna; prawa: głowa, tors, rękawice, buty), podpis nad slotem.

Warianty: **A1 Klasyczna** (podwójna linia, romby, chorągiewka z poziomem), **A2 Lekka** (cienka linia, narożniki L, kropki, poziom jako pasek u dołu slotu), **A3 Okuta** (gruba złota rama z fazą, okucia, poziom jako kolorowy róg).

## Poprawki Arka (22.12, 18:56): A1 jako baza
- Przyciski i krzyżyk zamykania z A3.
- Ramka slotu złota; poziom to delikatna kolorowa poświata (połowa intensywności z pierwszej karty) i chorągiewka z numerem.
- Ekwipunek: giermek i oręż wygaszone jak w pierwszej wersji (`grayscale(1) contrast(.8) opacity(.38)`, ciemny: `brightness(1.4) contrast(.75) opacity(.3)`), sloty po bokach.
- Karta Postać: giermek lekko zgaszony, drzewo w szarości jak postać w Ekwipunku, oręż przy drzewie lekko przygaszony.
- Miecz i tarcza z PNG Arka rozdzielone (`grafiki/`, skala karty 1/7). Miecz w slocie przycięty po skosie, po dotknięciu cały; tarcza i buty w slocie w całości.
- Trzy warianty sprzed poprawek: `trzy-warianty.html`.
- 19:01: drzewo na karcie w brązowym odcieniu (sepia), przy pniu nowy miecz i tarcza w pełnym kolorze (ten sam układ co w Ekwipunku).
- 19:04: oręż na karcie ułożony jak na wzorze Arka (miecz oparty o pień lekko w skos, tarcza przed nim na korzeniach), skala 0,63 rysunku z PNG; `grafiki/orez_karta.png` (216×384). Docelowe ułożenie jeszcze do ustalenia.
- 19:24: drzewo wygasza się ku krawędziom (maska radialna), za giermkiem ciepła poświata jak w Ekwipunku, słabsza winieta; w Ekwipunku więcej koloru (grayscale .55, opacity .55/.5).
- 19:26: drzewo z dwóch warstw: kolorowa w środku (maska 34%×32%) przechodzi w sepię, a ta zanika do zera przy krawędziach karty.
- 19:29: wróciły ozdoby z pierwszej wersji A (ścięte rogi okna, ośmiokątny krzyżyk, paski z ostrymi końcami, suwak w kształcie rombu); proste kąty tylko w przyciskach. Slot: jedyną ramką jest kolorowa poświata poziomu (bez złotej ramy i wewnętrznej linii).
- 19:36: w nagłówku Ataki „Broń główna: …” jako klikalny napis (kropkowane podkreślenie), otwiera okienko z pełnym mieczem. Zasada: wszystko klikalne w tekście ma drobne podkreślenie z kropek.
- 19:46: drzewo w tle Ekwipunku wypróbowane i odrzucone przez Arka (Ekwipunek bez drzewa).
- 19:48: slot broni = kadr pionowego obrazu z karty przedmiotu (głowica, rękojeść, jelec, początek ostrza), bez przekrzywienia.
- 19:49: rzeczy w slotach rysowane nad ramką i lekko z niej wystają (głowica miecza nad górną krawędzią, tarcza/tors/buty w lewo i w dół), z cieniem.
- 19:52: poświata poziomu łagodniejsza (ramka 50% krycia, poświata ok. 28%, chorągiewka 70%); to samo w grze (zlota-v57.css).
