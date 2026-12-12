# HANDOFF — Edytor Postaci v2 (`design/edytor-v2/`)

> **Nowa osoba lub agent: zacznij od sekcji 0 („START TUTAJ”) poniżej. Reszta pliku to szczegółowy dziennik etapów.**

> **Notatka przekazania kontekstu dla agenta AI (Antigravity / Claude).**
> Przed dalszymi pracami **przeczytaj ten plik oraz [`design/edytor-v2/UWAGI.md`](UWAGI.md) w całości**, a także obejrzyj arkusze referencyjne w `design/edytor-v2/referencje/` za pomocą `view_file`!

---

## 0. START TUTAJ: stan na 12.12.2026 (po PR #12), skrót dla nowej osoby lub agenta

**Co to jest.** Edytor postaci do gry „Ostatnia droga (Giermek)": jeden wspólny model ciała rysowany jako płasko-wektorowe SVG (front i profil), w widokach „Bez ubrania", „Kukła" (siedem póz) i „Ubranie". Czysty HTML/JS, bez bibliotek i bez budowania. **Do gry jeszcze nie przeniesiony** (Etap D, wymaga wyraźnej decyzji Arka). Nie ruszać `assets/js/*` ani `design/edytor-postaci/` (stary edytor, archiwum).

**Pliki.**
- `engine.js`: cały silnik. `buildBody` (model ciała z suwaków), `computeBreastSpec` i `buildBreastSVG` (piersi), `renderFrontStanding` (front na stojąco), `renderProfileUnified` (profil w każdej pozie, tu są krzywe pośladka), `renderMannequinFront` (front kukły w pozach), `POSES`, `BUST_PROPOSALS` (19 kształtów), `BUST_TYPES` (Typ 1–12), `SILHOUETTE_PRESETS` (P1–P12), `PROPOZYCJE` (Jagna, Bogna, Małgorzata, Stach). Wszystko wystawione jako `window.EdytorV2`.
- `suwaki.html`: panel suwaków z podglądem na żywo (Etap B) i kopiowaniem/wczytywaniem JSON. **To główna strona robocza.**
- `index.html`: galeria Etapu A (propozycje piersi i pozy).
- `referencje/`: arkusze wzorcowe, obowiązkowe do obejrzenia przed rysowaniem (`pozycje.jpg`, `pozycje_-_grubsza_postac.png`, `rodzaje_piersi.png` i pomocnicze).
- `UWAGI.md`: archiwalna lista poprawek Etapu A.2 (wszystkie wdrożone, zostawiona dla historii).
- Podgląd publiczny: https://arqdiusz.github.io/Pixel-dungeon/design/edytor-v2/suwaki.html. Lokalnie: `python3 -m http.server 8765` w katalogu repo, potem `/design/edytor-v2/suwaki.html` (na Windowsie jest też `serve.ps1`).

**Co działa (wszystko zaakceptowane przez Arka, PR #1–#12 na `main`).**
- Suwaki sylwetki sprzężone front↔profil (wzrost, barki, klatka, talia, biodra, brzuch, pośladek i jego pozycja/opad, lędźwie, uda, kolana, łydki, kostki, ramiona, szyja).
- Piersi: 19 kształtów, 12 typów, suwaki (rozmiar, zwis, szerokość, pełność góry, projekcja, rozstaw, dzwon, asymetria, obrót lewej/prawej, hak `bustHook`, stożkowość `bustCone`, wysokość `bustY`), 8 stylów sutka. W profilu piersi zwisają grawitacyjnie, w pozach z podparciem (Pochylenie, Na czworaka) z przodu mają ten sam kontur co na stojąco.
- Krzywizna pośladka w pozach ze zgiętym biodrem (Kucanie, Pochylenie, Na czworaka, Siedzenie): wspólne suwaki sylwetki plus osobne korekty `buttCorrect.<poza>` i `lumbarCorrect.<poza>` (−1…+1). Szczegóły niżej.
- Podgląd w `suwaki.html`: przyciski „Postać” (Bez ubrania, Ubranie, niezależnie) i „Poza kukły” (do 3 póz naraz); każdy wybrany wariant to para Front + Profil. Bez żadnego zaznaczenia pokazuje się podpowiedź.
- Zapis i odczyt ustawień jako JSON ("Kopiuj JSON", "Wczytaj JSON z pola", "Reset do Jagny").

**Krzywizna pośladka: jak to działa (stan końcowy po PR #12).**
- `torsoBackAt(y, buttK)` w `buildBody` liczy tył tułowia; `buttK` mnoży samą kopułę pośladka. Korekta pozowa wchodzi tam jako `poseButtK = corrK(buttCorrect[poza], gUp, gDn)`, gdzie `corrK` działa wykładniczo: +1 → ×`gUp`, −1 → ×1/`gDn`, 0 → bez zmiany. Mnożniki w `BUTT_GAIN`: Pochylenie 1,5 / 2,6, Kucanie 2,1 / 3,0, Siedzenie 1,9 / 2,2.
- Na czworaka ma osobną gałąź (`isAllFours`): łuk grzbiet → kopuła → tył uda liczony z `butt`, `hips`, `belly`, `lumbar`, `buttPos`, `buttSag`; korekta mnoży wysokość kopuły ×1,9 (+1) / ×0,5 (−1) i wysięg ×1,3 / ×0,77. Korekta lędźwi `lumbarCorrect` działa liniowo.
- Kucanie: dół pośladka przesuwa się addytywnie (`yUnder`), łuk zaczyna się od `backEnv[0]`. Pochylenie: dół kopuły schodzi krzywą Béziera w tył uda (zmienna `tail`), bez poziomej „półki".
- **Przypadki testowe Arka** (JSON-y i zrzuty z zieloną linią pożądanego kształtu) leżą w plikach projektu w `edytor-v2/przypadki/`, porównania przed/po w `przypadki/wynik/`. Wzorzec pracy: wczytać JSON w `suwaki.html`, widok „Kukła", przełączyć pozę, porównać obrys z zieloną linią.

**Jak weryfikować zmiany.** Playwright (`chromium.launch()`, strona `suwaki.html`), zero błędów w `pageerror`/konsoli, obejrzeć zrzuty dla czterech postaci wzorcowych we wszystkich pozach i porównać z `referencje/`. Przy zmianach w pozach dobrze jest też przeliczyć siatkę wartości suwaków i sprawdzić, że w SVG nie ma `NaN`.

**Co dalej.**
- **Etap C:** pozostałe pozy z kart animatora (`referencje/03-…` i `04-…`) oraz suwaki ręcznego ustawiania stawów kukły; opcjonalnie siatka przekrojów 3D. Jeszcze nie rozpoczęty. Zatrzymać się na ocenę Arka.
- **Etap D:** ubrania dopasowane do ciała (biust w tkaninie) i przeniesienie silnika oraz JSON-ów postaci do gry, dopiero po wyraźnej decyzji Arka.
- Suwaki twarzy i włosów odłożone (edytor twarzy jest w archiwalnym `design/edytor-postaci/`).

**Zasady pracy z Arkiem.** Jeden etap na raz, po nim stop na ocenę; zmiany idą PR-em na `main` (GitHub Pages pokazuje wynik po scaleniu); odpowiedzi i opisy po polsku; wszystko, co nowe i widoczne, najpierw jako zrzut lub podgląd do oceny.

---

## 1. Cel zadania i główne wytyczne użytkownika
1. **Budujemy zupełnie od zera nowy Edytor Postaci (`design/edytor-v2/`)**, z którego postacie docelowo trafią do gry.
   - **NIE opieraj się na starym `design/edytor-postaci/`** (`cialo.js`, `stawy.js`, `edytor.js`) — stary edytor miał fundamentalne błędy konstrukcyjne i nie dawał precyzyjnej, spójnej kontroli nad proporcjami ciała. Zostawiamy go nietkniętego jako archiwum.
   - **NIE modyfikuj plików gry (`assets/js/*`)** — jesteśmy na etapie wizualnej akceptacji modelu anatomicznego, propozycji sylwetek, kształtów piersi i ruchomej kukły.
2. **Styl graficzny i wymagania anatomiczne (bardzo ważne!)**:
   - Postacie mają być **lekko karykaturalne**, czytelne, płasko-wektorowe z wyraźnym konturem tuszu (`#221c16`), wierne wzorcom w `design/edytor-v2/referencje/`:
     - **GŁÓWNE REFERENCJE PÓZ I PIERSI (najważniejsze!):**
       - `referencje/pozycje.jpg` — **główna referencja 6 póz** (`1. Stanie prosto`, `2. Kucanie`, `3. Pochylenie`, `4. Kucanie`, `5. Siedzenie`, `6. Na czworaka`), sylwetka szczupła, Front i Profil.
       - `referencje/pozycje_-_grubsza_postac.png` — **główna referencja tych samych 6 póz dla grubszej/pełniejszej postaci** (naturalne fałdy brzucha i zwis).
       - `referencje/rodzaje_piersi.png` — **12 wariantów piersi** (`Typ 1`–`Typ 12`, Front i Profil).
     - Arkusze pomocnicze:
       - `referencje/01-sylwetki-1-12-front-profil.jpg` — 12 kobiecych typów budowy od szczupłej (P1–P2) po tęgą (P11–P12), Front i Profil.
       - `referencje/02-manekiny-1-12-5-poz-profil.jpg` — manekiny 1–12 w 5 pozach z profilu.
       - `referencje/03-karta-animatora-12-poz-szczupla.jpg` — karta 12 póz animatora (sylwetka szczupła).
       - `referencje/04-karta-animatora-12-poz-kragla.jpg` — karta 12 póz animatora (sylwetka krągła).
   - **100% zgodności `Postać (Bez ubrania)` vs `Kukła`**:
     - `Bez ubrania` i `Kukła` muszą korzystać z **jednego wspólnego modelu ciała**: **identyczne piersi** (rozmiar, osadzenie, opad, kształt z frontu i z profilu), **identyczne obłe pośladki**, **identyczne obłe łydki**, te same proporcje ramion, dłoni i stóp.
     - **Kukła MUSI mieć włosy i zarost postaci** (długie falowane włosy, kok, krótkie włosy, pełna broda — zawsze na plecach/za barkami, nigdy spływające po klatce na piersi!). Jedynie nakrycia głowy (kapelusz słomkowy, chusta) występują tylko w widoku `Ubranie`.
     - **ZERO drewnianych patyków / kiełbasek ze stawami-kółkami** — kończyny są rysowane ciągłym obrysem anatomicznym (`drawOrganicArm`, `drawOrganicLegSide`) z płynnym wtopieniem w bark i biodro, ale z zachowaniem czytelnych wewnętrznych linii zgięcia (np. udo–łydka i udo–brzuch w kucaniu).
   - **Obłe kształty (`obłość`), zero trójkątnych szpiców i kantów**:
     - Pośladki: szeroki, łagodny pół-owal (nigdy trójkątny dziób `<`).
     - Brzuch: okrągły łuk `)` z profilu oraz gładkie przejście po bokach z przodu.
     - Biodra i uda kobiece z przodu: długi, gładki łuk od talii przez biodro w udo.
     - Łydki: obły mięsień brzuchaty łydki zarówno na `Bez ubrania`, jak i na `Kukle`.

---

## 2. Co zostało zrobione (stan na 12.12.2026)
- **Publiczny podgląd (GitHub Pages):** https://arqdiusz.github.io/Pixel-dungeon/design/edytor-v2/
  *(użytkownik ogląda postępy przez ten adres po wypchnięciu zmian w `design/edytor-v2/` na `main` — pliki gry `assets/js/*` pozostają nietknięte)*.
- **Zrobione w `engine.js` i `index.html`:**
  1. **Wspólny parametryczny model piersi (`computeBreastSpec` + `buildBreastSVG`)** — 7 kształtów wg *Breast Shape Dictionary*, tryb grawitacyjny (`gravity: true`), domyślne sprzężenie szerokości i dolnego zaokrąglenia miseczki `Front` z rozmiarem i projekcją z `Profilu` wg `rodzaje_piersi.png`.
  2. **Z-order w `Ubranie · Front`** — piersi rysowane jako najwyższa warstwa tułowia nad rękawami, gorsetem, spódnicą, paskiem i fartuchem. *(Delikatniejsze wkomponowanie w tkaninę odłożone na Etap D).*
  3. **Etap A.2 + poprawki łączeń i zarysu kończyn wg `pozycje.jpg` i `pozycje_-_grubsza_postac.png`:**
     - styczne przejście pośladka i dołu miednicy w udo w profilu (`Kucanie`, `Siedzenie`, `Na czworaka`, `Bieganie`, `Pochylenie`) — brak prostokątnych schodków pod pośladkiem, brak cypelka `pelvisCap`, brak wcięcia w pachwinie w skłonie oraz naturalny tylny łuk pośladka zamiast „garbu” na krzyżu w `Na czworaka`,
     - brak pętli samoprzecięcia z tyłu kolana w głębokim przysiadzie (`drawOrganicLegSide`, `bendCos < -0.35`) i zakotwiczone na konturze linie zgięcia `udo–łydka` oraz `udo–brzuch`,
     - czytelny zarys kończyn z przodu przy płynnym wtopieniu barków (`openShoulder === 'front'` z `deltoidTop`), szeroki zaokrąglony łuk podbrzusza w `2. Kucanie · Front`, jednolity ciągły obrys siedzącej sylwetki i stóp w `5. Siedzenie · Front` (zero naklejonych owali na kolanach i kostkach), wypełnione połączenie podbrzusza z udami/kolanami w `6. Na czworaka · Front` oraz włosy zawsze za plecami/karkiem w `3. Pochylenie` i `6. Na czworaka`.
  4. **ETAP B — panel suwaków (nowa strona `design/edytor-v2/suwaki.html`, link „Etap B: panel suwaków →” w nagłówku `index.html`):**
     - Suwaki sylwetki sprzężone `Front` ↔ `Profil` (wzrost, skala głowy, barki, klatka, talia + pozycja, biodra, brzuch + pozycja/opad, pośladek + pozycja/opad, lędźwie, uda, kolana, łydki, kostki, ramiona, szyja szerokość/długość) — jeden wspólny `buildBody(C)`, żadnych osobnych parametrów dla Frontu i Profilu.
     - Sekcja **Biust**: lista wyboru (`<select>`) z **19 kształtami** `BUST_PROPOSALS` (rozbudowane z 7 na prośbę użytkownika, patrz pełna lista i poprawki niżej w sekcji 3) + 12 presetów **Typ 1–12** (`BUST_TYPES`, progresja od małego/zwartego po duży/opadający wg `rodzaje_piersi.png`) + 10 suwaków dopieszczających (rozmiar, zwis, szerokość, pełność góry, projekcja, rozstaw, kształt dzwonu, asymetria, **obrót lewej/prawej piersi wokół własnej osi** `bustRotL`/`bustRotR`, -20°..20°, niezależny dla każdej strony, wpięty w `computeBreastSpec`/`buildBreastSVG` Front i Profil).
     - **12 presetów sylwetki P1–P12** (`SILHOUETTE_PRESETS` w `engine.js`, progresja szczupła → bardzo pełna wg `01-sylwetki-1-12-front-profil.jpg`) + przyciski 4 postaci wzorcowych (Jagna, Bogna, Małgorzata, Stach z `PROPOZYCJE`).
     - **Krzywizna pośladków/lędźwi — decyzja użytkownika: wariant A (wspólne + osobne korekty).** Wspólne suwaki (`butt`, `buttPos`, `buttSag`, `lumbar`) działają we wszystkich pozach przez `buildBody`/`torsoBackAt`. Dodatkowo nowe pola `body.buttCorrect`/`body.lumbarCorrect` (obiekt, klucze `kucanie`/`schylanie`/`czworaka`/`lawa`, zakres -1..1, domyślnie 0) dopieszczają krzywą tylko w tych 4 pozach ze zgiętym biodrem — wpięte w `renderProfileUnified` (gałęzie `isAllFours`, `L0.tA>=35` dla `kucanie`/`lawa`, gałąź `schylanie`/`kleczy`). Lista stałych pozy: `EdytorV2.BENT_HIP_POSES`.
     - **Podgląd na żywo**: Front + Profil obok siebie, przełącznik widoku `Bez ubrania` / `Kukła` / `Ubranie` i przełącznik 7 póz (poza działa tylko w widoku `Kukła` — `Bez ubrania`/`Ubranie` zawsze w pozie stojącej, zgodnie z istniejącym `renderFront`/`renderProfile`).
     - **JSON**: „Kopiuj JSON” (schowek + pole tekstowe), „Wczytaj JSON z pola” (parsuje i stosuje), „Reset do Jagny”.
     - Zweryfikowane Playwrightem (zrzuty ekranu + `page.on('console'/'pageerror')`) na wszystkich 4 postaciach wzorcowych, 12 presetach P1–P12, 12 presetach Typ 1–12, wszystkich 3 widokach i 7 pozach, oraz ekstremach suwaków korekt (±1) na wszystkich 4 pozach ze zgiętym biodrem — **zero błędów JS**.

---

## 3. Kolejne etapy (do wykonania w kolejnych wątkach)

> **ZASADA DLA AGENTA:** Wykonuj **WYŁĄCZNIE jeden etap**, o który poprosi użytkownik, zawsze **sprawdź wyrenderowany wygląd na zrzutach ekranu z przeglądarki (`view_file` na PNG)** przed wypchnięciem zmian na `main`, a potem **zatrzymaj się** na ocenę użytkownika.

- **ETAP A.2 — Zrobiony i wypchnięty na `main` (commity `3f1f6d1`, `11cec05`).**
  - Kosmetyka z ostatnich zrzutów (tylko jeśli użytkownik zgłosi): drobne ząbki/kreski przy barkach w niektórych pozach Front, pasek wypełnienia biodra w `Bieganie · Front` (poza #7, poza główną szóstką referencyjną).

- **ETAP B — Interaktywne suwaki sylwetki, 12 typów piersi i presety P1–P12 — Zrobiony i wdrożony (`design/edytor-v2/suwaki.html` + rozszerzenia `engine.js`: `buttCorrect`/`lumbarCorrect`, `BUST_TYPES`, `SILHOUETTE_PRESETS`, `BENT_HIP_POSES`).** Patrz pełny opis w sekcji 2 powyżej. Decyzja użytkownika o krzywiźnie pośladków/lędźwi: **wariant A — wspólne suwaki + osobne korekty** dla póz ze zgiętym biodrem.
  - Zakres **nie objęty** Etapem B (świadomie odłożony): suwaki twarzy i włosów — te zostają w Etapie C/D razem z pełną ruchomą kukłą, bo wymagają osobnej decyzji co do zakresu (edytor twarzy już istnieje w `design/edytor-postaci/`, do ew. przeniesienia tych elementów na wspólny silnik w kolejnym wątku).
  - **Poprawki po pierwszej turze oceny użytkownika (12.12, wdrożone):**
    - Korekty `buttCorrect`/`lumbarCorrect` były za słabe wizualnie — mnożniki w `renderProfileUnified` zwiększone ok. dwukrotnie (historyczne: od PR #12 mnożniki korekty pośladka to `BUTT_GAIN` i `corrK`, patrz sekcja 0), efekt teraz wyraźnie widoczny na zrzutach (np. `Na czworaka` przy suwaku na maksimum).
    - Panel podglądu (`Front`+`Profil`) w `suwaki.html` jest teraz **przyklejony (`position: sticky`)** do prawej kolumny — widoczny cały czas przy przewijaniu długiej listy suwaków po lewej (wyłączone na wąskich ekranach, gdzie układ i tak jest jednokolumnowy).
    - **Sutek/otoczka — nowy, osobny element**, którego wcześniej w ogóle nie było w silniku (stąd użytkownik nie widział różnic z arkusza referencyjnego kształtów piersi, który głównie różnicuje właśnie sutek/otoczkę, nie ogólną sylwetkę). Dodano `drawNipple()` w `engine.js`, parametry `body.bustNippleStyle` (`none`/`dot`/`areola`/`big`/`inverted`/`offset`, domyślnie `dot`), `body.bustNippleSize` (0.5–1.8) i `body.bustNippleOffsetX` (tylko dla `offset`), rysowane w `buildBreastSVG` dla Frontu i Profilu (obracane razem z `bustRotL`/`bustRotR`). Lista stylów: `EdytorV2.NIPPLE_STYLES`. Wybór z listy + 2 suwaki w sekcji „Biust" w `suwaki.html`.
  - Lista kształtów biustu rozbudowana z 7 do **16** (`BUST_PROPOSALS`, dodane: Conical, Close Set, Slender, Full on Top, Upturned, Petite, Voluptuous, Pointed, Rotated), prezentowana jako lista wyboru (`<select>`) zamiast przycisków — galeria Etapu A (`index.html`) pokazuje automatycznie wszystkie 16 kart.
  - Niezależne suwaki **obrotu lewej/prawej piersi wokół własnej osi** (`body.bustRotL`/`body.bustRotR`, -20°..20°), wpięte w `computeBreastSpec`/`buildBreastSVG` (Front i Profil, z poprawką domykania konturu w Profilu, żeby przy skrajnych wartościach nie powstawał samoprzecinający się kształt).
  - **Poprawki po drugiej turze oceny użytkownika (12.12, wdrożone)** — na podstawie 3 konkretnych wycinków z oryginalnego arkusza ikon, które użytkownik wskazał jako nieobecne na liście:
    - Nowy styl sutka **`ring`** („Pierścień") — pusty pierścień z kropką na środku (zamiast tylko pełnej kropki lub pełnej otoczki), odwzorowuje okrągłą pierś z wycinka 1.
    - Styl **`offset`** poprawiony — był wcześniej otoczką+kropką, teraz to **zwykła pojedyncza kropka** przesunięta na bok (`bustNippleOffsetX`), zgodnie z wycinkiem 2 (para piersi z opadem/asymetrią, prosty sutek przesunięty blisko krawędzi).
    - Nowy styl sutka **`wedge`** („Klin") — duża, ostra, klinowa/łezkowata otoczka: w Profilu rysowana jako wycinek koła (SVG arc) obejmujący czubek piersi, z Frontu jako łezkowaty kształt krzywymi Béziera — odwzorowuje wycinek 3 (ostry stożkowy profil z dużą ciemną otoczką przy czubku).
    - `drawNipple()` dostał nowy parametr `isProfile` (przekazywany z 3 miejsc wywołania w `buildBreastSVG`), bo orientacja klina różni się między Frontem a Profilem.
    - Zweryfikowane Playwrightem: przybliżone zrzuty klatki piersiowej dla `ring`/`wedge`/`offset` (Front + Profil) potwierdzają zgodność z wycinkami referencyjnymi; pełny przegląd regresji (4 postacie wzorcowe × 3 nowe style × wszystkie 7 póz) — **zero błędów JS**.
  - Drobne uwagi do ew. dalszego dopieszczenia przy okazji: style sutka `areola`/`big`/`inverted` są narysowane prostym kołem/pierścieniem — jeśli użytkownik chce bardziej „narysowanej ręcznie" stylistyki (np. nieregularny kontur otoczki), do ew. poprawy w `drawNipple()`.
  - **Korekta (12.12)**: użytkownik doprecyzował, że 3 przesłane wycinki (i reszta arkusza ikon) pokazują przede wszystkim różne **kształty/krzywizny całej piersi**, nie tylko style sutka — style sutka (`ring`/`wedge`/`offset` powyżej) zostają jako osobna, poprawna poprawka, ale dodatkowo przejrzano cały arkusz referencyjny (35 ikon) pod kątem konturu piersi i dodano:
    - Nowy parametr **`body.bustHook`** (0–1, suwak „Wcięcie / hak górnej krzywej" w sekcji Biust) — tworzy wcięcie/pinch górnej krzywej tuż przy klatce piersiowej, która potem nagle wybrzusza się dopiero bliżej sutka (S-kształt zamiast gładkiego łuku), wpięty w `computeBreastSpec`/`buildBreastSVG` (Front i Profil). Domyślnie 0 — brak wpływu na istniejące 16 kształtów.
    - **3 nowe pozycje na liście kształtów** (`BUST_PROPOSALS`, teraz **19**): **17. Hooked** (`bustHook: 0.9` — wycinek 1: wąska, zaczepiona krzywa), **18. Pendulous** (bardzo opadające/wiszące, szerokie, nisko zwisające — wycinek 2), **19. Bullet** (wąski, ostry stożek o dużej projekcji i niemal prostym stoku — wycinek 3).
    - Zweryfikowane Playwrightem: przybliżone zrzuty klatki piersiowej porównane bezpośrednio z 3 wycinkami referencyjnymi — kontur zgodny; pełny przegląd regresji (4 postacie × 3 nowe kształty × 7 póz + wybór wszystkich stylów sutka) — **zero błędów JS**.

- **POPRAWKA łuku lędźwie–biodra–pośladki (poza „Na czworaka”) — zrobiona w osobnym wątku, zaakceptowana przez Arka (PR #5 scalony).** W `renderProfileUnified` (gałąź `isAllFours`) łuk grzbietu → kopuła pośladka → udo jest liczony z suwaków sylwetki: `butt`/`hips`/`belly` (wysokość kopuły ponad grzbietem i wysięg do tyłu), `lumbar` (gładkie ugięcie grzbietu wbudowane w `backEnv`), `buttPos` (położenie szczytu kopuły), `buttSag` (obniżenie szczytu i tylnej krawędzi). Korekty `buttCorrect.czworaka`/`lumbarCorrect.czworaka` (−1…+1, krok 0,01): w PR #5 skalowały wynik liniowo, od PR #12 korekta pośladka działa wykładniczo (patrz sekcja 0). Odpowiedź jest płynna na całym zakresie suwaków (sprawdzone zrzutami przy 3–4 wartościach każdego suwaka i w ekstremach, zero błędów JS). Pozostałe pozy ze zgiętym biodrem (Kucanie, Pochylenie, Siedzenie) już reagowały płynnie na wspólne suwaki — bez zmian.
- **Dodatki w `suwaki.html` (po ocenie Arka):** korekty krzywizny w jednej kolumnie (suwaki są szerokie i widoczne), suwak `bustY` „Wysokość na klatce” (−8…+10; przesuwa biust wzdłuż klatki we wszystkich widokach i pozach, wrapper `buildBreastSVG` → `buildBreastSVGRaw`), tryb podglądu „Bez ubrania + Kukła” (4 panele naraz: Bez ubrania Front/Profil + Kukła wybranej pozy Front/Profil), suwaki Pozycja/Opad pośladka i Lędźwie pokazują domyślne wartości silnika zamiast 0.
- **Kształty i zwis piersi (12.12, osobny wątek, PR do oceny Arka):**
  - **Profil na stojąco przepisany pod grawitację** (`buildBreastSVGRaw`, gałąź profilu): górny stok od nasady to długa, płaska lub lekko wklęsła linia (pełna góra `bustTop` daje wypukły łuk), cała masa w zaokrąglonym spodzie, który opada poniżej fałdu podpiersiowego i podwija się do niego od spodu. Sutek siedzi na dolnym łuku i patrzy w przód i w dół. Ilość opadu to `sp.grav` z `computeBreastSpec` (bazowe 0,25 + zwis + dzwon − pełna góra − stożek); ta sama wartość obniża sutek z przodu (`apexT`).
  - **Nowy parametr `body.bustCone`** (0–1, suwak „Stożkowość (ostry czubek, dół w V)”): z przodu zwęża dół miseczki w V i obniża sutek, z profilu prostuje stok i zaostrza czubek. Ustawiony w presetach Conical 0,55, Pointed 0,7, Bullet 0,9, Slender 0,25. Wcześniej te kształty różniły się prawie tylko rozmiarem.
  - **Front**: hak (`bustHook`) daje teraz widoczny S-kształt boków (dodatkowe punkty konturu), rozstaw (`bustSpread`) odchyla czubek i sutek na zewnątrz, grawitacja zwęża górę i poszerza dół.
  - **„Na czworaka” / „Pochylenie” z przodu** (tryb `gravity`) nie mają już osobnego, sztywnego kształtu łezki: rysują ten sam kontur co na stojąco (zwis +0,35, bez przechyłu), zwężony proporcjonalnie, gdy musi się zmieścić między rękami (`maxOuterHalfW`), więc piersi nie nachodzą na siebie. Doszedł sutek. Profil w tych pozach też dostał sutek i reaguje na dzwon, stożek i pełną górę.
  - Zrzuty przed/po: `/mnt/project-files/ksztalty-piersi/` (pliki projektu). Sprawdzone: 4 postacie × 19 kształtów + 12 typów × 3 style sutka × 3 widoki × 7 póz (6912 renderów, zero `NaN`, zero błędów JS).
- **Balans krzywizny pośladka wg 4 przypadków testowych Arka (12.12, osobny wątek, PR do oceny):** przypadki (JSON + zrzut z zieloną linią) w plikach projektu `edytor-v2/przypadki/`, porównanie przed/po w `edytor-v2/przypadki/wynik/`.
  - Korekty `buttCorrect` działają teraz **wykładniczo** (`corrK(c, gUp, gDn)` w `renderProfileUnified`: +1 → ×gUp, −1 → ×1/gDn, 0 = bez zmiany), więc odpowiedź suwaka jest płynna i monotoniczna na całym zakresie. Mnożniki w `BUTT_GAIN`: Pochylenie 1,5 / 2,6, Kucanie 2,1 / 3,0, Siedzenie 1,9 / 2,2; Na czworaka: wysokość kopuły ×1,9 / ×0,5, wysięg ×1,3 / ×0,77.
  - `torsoBackAt(y, buttK)` w `buildBody` ma drugi argument: mnożnik samej kopuły pośladka (bez zmiany pleców i miednicy). Pochylenie, Kucanie i Siedzenie skalują nim obwiednię pleców.
  - **Kucanie/Siedzenie:** naprawiony błąd, w którym korekta mnożyła całą współrzędną Y dołu pośladka (przy −1 powstawała wielka „płetwa” nad głową, przy +1 prostokątny blok do ziemi). Dół pośladka przesuwa się teraz addytywnie, proporcjonalnie do zmiany kopuły. W Kucaniu łuk zaczyna się od dołu kopuły (`backEnv[0]`), bez „noska” na tylnej krawędzi; suwak `butt` wyraźnie zmienia pośladek także w tej pozie.
  - **Pochylenie:** dół kopuły schodzi krzywą Béziera skośnie w fałd na tylnej krawędzi uda (tylko ta poza), zamiast poziomej „półki” pod pośladkiem; fałd pod pośladkiem nie jest wtedy dorysowywany osobno.
  - **Na czworaka:** bazowa kopuła 4 (zamiast 0,4), więc nawet mały pośladek (`butt` 0,5) zostaje obły i reaguje na korektę.
  - Bez zmian przy korekcie 0: Stanie, Bieganie, Klęczenie, wszystkie widoki z przodu. Sprawdzone: 4 postacie × 5 wartości `butt` × 7 wartości korekty × 7 póz (980 renderów, zero `NaN`), strona `suwaki.html` z wczytanymi 4 JSON-ami, zero błędów JS.
- **ETAP C — Ruchoma kukła: pełny zestaw póz animatora + suwaki stawów (+ opcjonalny model 3D):**
  - Pozostałe pozy z kart `referencje/03-karta-animatora-12-poz-szczupla.jpg` i `referencje/04-karta-animatora-12-poz-kragla.jpg` oraz suwaki ręcznego ustawiania kątów stawów kukły (`POSES` / parametry kątowe).
  - Opcjonalnie: siatka przekrojów 3D (*lofted ellipses*) na tym samym szkielecie i `computeBreastSpec`.
  - Stop na testy użytkownika.

- **ETAP D — Ubrania dopasowane do ciała + zapis/eksport do gry:**
  - Lepsze wkomponowanie biustu w tkaninę (delikatne fałdy / cieniowanie zamiast pełnego obrysu obu miseczek na materiale).
  - Integracja zaakceptowanego silnika i JSON-ów postaci do gry (`assets/js/*`) dopiero po wyraźnej decyzji użytkownika.

