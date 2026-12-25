# STYL — Ostatnia droga / Giermek

Czytaj przed rysowaniem czegokolwiek. Wzorce w tym folderze są ostateczne i zaakceptowane. Wszystko poza nimi to propozycje do oceny.

## Zasada naczelna
Bardzo uproszczona pikseloza z płaskich prostokątów, bez konturów i bez wygładzania. Wybacza błędy graficzne, więc trzymamy ją wszędzie. Dozwolony jest „szum": pojedyncze piksele w nieco innym odcieniu na płaskich powierzchniach.

## Siatka i proporcje
- Kafel 32×32 px (`T=32`). Mapa wsi 48×48 kafli, pozostałe regiony 64×48.
- Postać na mapie ok. 14×20 px, rysowana funkcją `little()` (render-1.js). Koń `horseDraw()`, drzewo `tree()`. Nie rysuj ich od nowa, wołaj te funkcje.
- Budynek = przęsła po 32 px szerokości. Stopa (zablokowana) ma 2 rzędy kafli, kościół i obora 3. Nad stopą okap dachu o wysokości 22 px (`RISE`), pas pod nim jest przejezdny tylko dla gracza.
- Okno 10×10 px, drzwi 14×28 px, siedzą w osi przęsła. Dach schodkowy z trzech pasów w trzech tonach.
- Budynek wiejski ma 1 piętro (karczma też). Piętra i kamień tylko w miastach.

## Paleta (kody)
- Trawa: `#487233` `#466d30` `#527939`, kropki `#648d47` `#375f2c`.
- Droga: `#9c8c5c` `#958655` `#a09364`, kropki `#bbab79` `#85764a`.
- Woda: `#3b6f8f` `#427a9a`, błyski `#5a97b5` `#8fc0d6`, brzeg `#cdbd88`.
- Bruk: `#8f8c7e` `#77746a` `#a09d8f`.
- Ściany: `#c3b88d` `#d8cfa6` `#b08a5a` (deski), kamień `#8b8a7e`.
- Dachy: strzecha `#b59a4e`, gont `#87523c`, dachówka `#8a3b2e`, biały (łaźnia) `#ece9de`.
- Drewno: `#8a5f3a` `#6b4a2e` `#4a3322`, cień `rgba(0,0,0,.22)`.
- Koń: korpus `#927654`, głowa `#a18562`, nogi `#5b4835`, grzywa `#4e3c2c`.
- UI: tło `#1e3028`, ramka `#5a7a60`, akcent `#e8c87c`, tekst `#eee2c5`, panel `#0e1a12`, złoto przygaszone `#b89c61`.
- Skóra postaci: `#e8bb92` `#dcae86` `#d9a27c` `#efc6a0`. Kolory każdej postaci są pod jej rysunkiem w `postacie.html`.

## Linie
Brak konturów na mapie. Wyjątek: jasny zarys `#f6edc8` postaci gracza za dachem. Postacie w dialogach (SVG) mają ciemny kontur i płaskie wypełnienie.

## Postacie (szczegóły i kolory: postacie.html)
- Giermek: młody rycerz, wąska kanciasta szczęka z dołkiem, rzymski nos, półuśmiech, krótkie włosy, piegi.
- Pan Dobromir: szeroki, siwa broda, spokojne zmrużone oczy, hełm z nosalem, tarcza niebiesko-złota.
- Brunon: duży, tępy rozbójnik, zez, jeden ząb, kartoflany nos, młot dwuręczny.
- Ksiądz Mateusz: chudy, tonsura, łagodna twarz, sutanna ze stułą i księga.
- Kupiec: okrągły, czerwona suknia z futrem, kaptur z ogonem, sakiewka.
- Rolnik: krępy, wąs, fartuch, słomkowy kapelusz, widły.
- Kobiety: sylwetki z artefaktu „Sylwetki kobiet", twarze z „Sympatia i łaziebne". Są to Jagna (przykład), Zosia (córka młynarza, złote włosy, wianek), Marysia (uczennica zielarki), Hanka (córka karczmarza, warkocz, czerwona suknia), łaziebne Dorota, Agata, Kasia, Ewa.
- Reszta postaci: z „Osiłki pół-chibi". Wygląd NPC wybiera funkcja `speaker()` po imieniu (chars-v39.js).

## Zasady UI
Pion 9:16 (kolumna min(100vw, 100dvh·9/16)). Płaskie, kwadratowe przyciski bez okręgów i gradientów, ramka 2 px, wewnętrzny cień 1 px. Tap na wroga wybiera, przytrzymanie otwiera kartę. Obrona odnawia staminę. W walce tylko atak i potrzebne akcje, poza walką rozmowa i centrowanie. Ruch świata jest turowy. Okno gry: prawy dolny róg ma zoom, pola widzenia i mapę (rząd od lewej), nad nimi kronika na półprzezroczystym tle z małą ikoną kroniki po prawej. Menu ≡ ma tylko Postać, Ekwipunek, Chaber i Opcje. Wzorzec: `ui.html`. Rozmowy: stały kadr na dole kolumny, kwestie jedna po drugiej, lista odpowiedzi (`design/DIALOG.md`).

## Zasady przejść i zasłaniania (wieś)
Stopa budynku jest ciemniejsza (`rgba(30,18,6,.12)`) i zablokowana. Pas pod okapem chodzi tylko gracz, NPC tam nie wchodzą. Gracz za dachem jest przykryty, widać jasny zarys. Zwierzęta i przechodnie w tle nie zajmują pól.

## Co odrzuciliśmy i dlaczego
- „Prawdziwa pikseloza" z konturami, cieniowaniem i szumem na wszystkim: za bardzo różniła się od gry, wybacza mniej błędów.
- Przerysowany bohater w innym stylu niż reszta postaci: bohater nie może się różnić od innych.
- Dwupiętrowa, ogromna karczma na wsi: wieś ma jedno piętro, duża karczma jest dla miast.
- Rynek, piekarnia, plebania, wiele sklepów we wsi: to elementy miasta, wieś ma jedną ulicę i studnię.
- Łby koni wyglądające jak byki: głowa konia ma profil z długim pyskiem i uszami jak w `horseDraw`.
- Błyski wody na moście: błyski tylko na kaflach wody.
- Okna w przypadkowych miejscach: tylko w osi przęsła.
- Postacie chodzące po budynkach: stopa jest blokadą.
- Okrągłe i gradientowe przyciski HUD: zastąpione płaskimi (v38).

## Pliki wzorcowe
- `design/postacie.html`: wszystkie postacie generowane z kodu gry, z opisem i kolorami. Artefakty źródłowe: [Osiłki pół-chibi](https://claude.ai/artifact/QYS1Qi3zvnWjP9g6knrjCX), [Sylwetki kobiet](https://claude.ai/artifact/WB2b3xu8FGvoNCmAdMDuCb), [Sympatia i łaziebne](https://claude.ai/artifact/GnRYf54KxiHmseCpzBxxBw), [Twarze Giermka](https://claude.ai/artifact/CXYKHnq1NUoupngKuFKmU), [Nosy Giermka](https://claude.ai/artifact/99ugF83qbmijiumzZkEgrg).
- `design/ui.html`: zrzut ekranu gry v41.0 z układem UI. Artefakty: [Nowe UI — Ostatnia droga](https://claude.ai/artifact/2TLtEqMYR8nzTBsfbsUCX3), [Karta przeciwnika](https://claude.ai/artifact/R2QMexKyNjzjKHkPUzvVyL), [Arsenał i ekwipunek](https://claude.ai/artifact/DAt4RjyMc1NREo7Pw7iPhi).
- `design/wioska/index.html`: projekt wsi Brzeziny (mapa, przejścia, zasłanianie, generator budynków, fauna). Otwieraj przez serwer lokalny albo bezpośrednio, pliki js leżą obok. Artefakt: [Brzeziny — projekt wioski](https://claude.ai/artifact/9WyFgS1q2b3ek73fjwS4PG).
- `design/zrodla/`: pełne kopie artefaktów-źródeł (samodzielne pliki HTML, działają offline). To tu są generatory wyglądu, z których powstał kod gry:
  - `osilki-pol-chibi.html`: bohaterowie i rozbójnicy, proporcje pół-chibi, wymienne wyposażenie.
  - `sylwetki-kobiet.html`: typy sylwetek kobiet (szczupła, normalna, gruba, popiersia).
  - `sympatia-i-laziebne.html`: twarze Zosi, Marysi, Hanki i łaziebnych.
  - `twarze-giermka.html`, `nosy-giermka.html`: rysy twarzy i nosy Giermka.
  - `arsenal-i-ekwipunek.html`: broń, tarcze, hełmy i pancerze.
  - `karta-przeciwnika.html`: układ karty wroga (wersja C2, przyjęta do gry).
- Artefakty w sieci są prywatne, otwierają się tylko u autora. Obowiązują kopie w repozytorium. Kod gry, który z nich korzysta: `assets/js/chars-v39.js` (postacie), `assets/js/eq-v40.js` i `items-v40.js` (ekwipunek).

## Ręce i zwrot postaci (Arek, 24.12.2026)
- Wszystkie postacie są praworęczne: broń w prawej ręce, tarcza na lewym ramieniu.
- Karty postaci i wrogów są zawsze zwrócone w lewo. Obrazu z bronią nie odbijamy w lustrze. Leworęczne karty (ośmiu zbójów i Dobromir) wygenerujemy od nowa w Gemini.
- Ludziki na mapie mają osobny układ broni dla marszu w lewo i w prawo.
