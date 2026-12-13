# POPRAWKI-POZ: plecy, uda i pośladki w pozach (kukła 3D)

Analiza z 13.12.2026, **bez zmian w kodzie**. Podstawa: zrzuty Bogny i Jagny (profil i 3/4) w pozach `stoi`, `kucanie`, `schylanie`, `czworaka`, `lawa`, `kleczy`, `lezy_plecy`, `lezy_bok`, oraz rysunki referencyjne od Arka (Na czworaka w dwóch wersjach, arkusz póz). Pliki: `kukla3d-torso.js` (`buildSkeleton`, `buildTorsoMeshes` → `sectionAt`, `pathAt`, `ringFromFrame`), `kukla3d-limbs.js` (`makeLeg`), `kukla3d-core.js` (render `inkEdges`).

Przyczyny podane jako „pewnie”: nie były jeszcze sprawdzane w kodzie, tylko wnioskowane z kształtu na zrzutach.

## Co jest dobre (nie ruszać)
Stanie, leżenie na plecach i na boku, pierś w pozach, głowa i włosy. Pozy leżące mają poprawny grzbiet i pośladek.

## Lista poprawek (7)

### 1. Czworaka i Pochylenie: czarna kreska w poprzek pleców
- **Problem:** na górze grzbietu widać poziomą ciemną kreskę, której nie ma na rysunku. To rowek między pośladkami (`inkEdges`) rysowany tam, gdzie leży na wierzchu pleców.
- **Pewna przyczyna:** `kukla3d-torso.js`, budowa `inkEdges` (pętla po `cleftRings`, ok. linii 888) oraz rysowanie w `kukla3d-core.js` (`inkEdges` w `renderMeshes`). Przy `pitchK` > 0,5 rowek ma się zamykać w górę krzyża, a krawędź rysować tylko gdy obie sąsiednie ścianki są zwrócone do kamery.
- **Oczekiwane:** brak kreski na grzbiecie, rowek widoczny tylko od tyłu/z góry, jak na rysunku (gładki grzbiet).
- **Sprawdzenie:** zrzut Bogna `czworaka` i `schylanie`, profil + 3/4, przed/po.

### 2. Czworaka i Pochylenie: przejście krzyż → pośladek
- **Problem:** linia grzbietu idzie sztywno do kopuły pośladka, bez łagodnego dołka w krzyżu (rysunek: lekkie wklęśnięcie lędźwi, potem wybrzuszenie pośladka, które jest najwyższym punktem tyłu).
- **Pewna przyczyna:** `sectionAt` w `kukla3d-torso.js` (blok `if (pitchK > 0)`, stałe `keep` = 1 − 0,3·`pitchK` i `atC`), plus `lumbarCorr` w `ringFromFrame`.
- **Oczekiwane:** krzywa S: plecy lekko w dół w lędźwiach, szczyt pośladka tuż za biodrem, spadek łukiem do uda.
- **Sprawdzenie:** zrzut profilu z nałożoną linią grzbietu (zielona linia jak w `przypadki/`), przed/po; przypadki 01–04 z `przypadki/` nie mogą się pogorszyć.

### 3. Czworaka i Pochylenie: pośladek wygląda jak worek, uda zlewają się z nim
- **Problem:** pośladek jest „ziemniakiem”, który kończy się tuż nad kolanem, a udo nie jest widoczne jako osobna bryła; na rysunku uda wychodzą spod pośladka jako wyraźne cylindry do kolan.
- **Pewna przyczyna:** `bent` w `sectionAt` (`thighBack`, ćwiartka koła) i `endU/roundK` w `ringFromFrame`; od strony ud pierścienie `makeLeg` w `kukla3d-limbs.js` (`hipOverlap`, pierwszy pierścień `thighR0 * 0,9`).
- **Oczekiwane:** pośladek kończy się pod miejscem, gdzie zaczyna się udo; widoczny „fałd” podpośladkowy w profilu, udo o stałej grubości do kolana.
- **Sprawdzenie:** zrzuty profil i 3/4 `czworaka` i `schylanie`, Bogna i Jagna.

### 4. Kucanie: pośladek jako balon za piętami
- **Problem:** pośladek jest dużą kulą sterczącą do tyłu i w dół, a uda ginęły w środku; na rysunku pośladek opiera się o łydki, uda są ściśnięte pod klatką piersiową, a plecy są zaokrąglone.
- **Pewna przyczyna:** `poseButtK` (`flexK` ≈ 1) i `extDrop` w `buildTorsoMeshes` (przy `pitchK` ≈ 0 pierścienie rozszerzenia idą po `torsoBackAt` aż do `yC + 12 + buttSag·5`); `tp` kucania to tylko 24°, więc ścieżka Béziera z poprawki 3 się nie włącza.
- **Oczekiwane:** pośladek mniejszy i bliżej łydek, zaokrąglony grzbiet od karku do ogonka, uda wyraźnie widoczne z przodu.
- **Sprawdzenie:** zrzut profilu `kucanie`, Bogna i Jagna, przed/po.

### 5. Kucanie i Czworaka: kolano, łydka i stopa
- **Problem:** w kucaniu łydka kończy się szpiczastą stopą (klin) zwisającą nad podłogą; na czworaka podudzie i stopa to płaski klocek wystający za pośladek, bez kolana jako zaokrąglenia.
- **Pewna przyczyna:** `makeLeg` w `kukla3d-limbs.js` (pierścienie przy kolanie `knR * 1,04`, stopa z `footFwdVec`/`footH`), `ank` w `POSES` (`kucanie` −4, `czworaka` 78).
- **Oczekiwane:** wyraźne kolano (obły garb), stopa płasko na podłodze w kucaniu, na czworaka podbicie ułożone po podłodze za kolanem.
- **Sprawdzenie:** zrzut profilu obu póz z bliska (kamera na nogi), przed/po.

### 6. Siedzenie i Klęczenie: pośladek i udo
- **Problem:** w `lawa` pośladek wystaje jak kula za plecami nad ławką, a udo przylega do niego bez przejścia; w `kleczy` pośladek jest wielką bulwą za plecami (u Bogny jak ciąża z tyłu), a na rysunku opiera się o pięty i ma płynny łuk od pleców.
- **Pewna przyczyna:** `poseButtK` i `buttPos`/`buttSag` w `buildTorsoMeshes` dla pozy o `hip` 88° (`lawa`) i prawie prostym tułowiu (`kleczy`: `flexK` ≈ 0 przy `hip` 2°, pośladek liczony jak na stojąco bez opadu na pięty).
- **Oczekiwane:** `lawa`: pośladek spłaszczony od spodu przez ławkę, udo poziome, kolano zaokrąglone. `kleczy`: pośladek lekko zbity i oparty na piętach, plecy prawie proste.
- **Sprawdzenie:** profil `lawa` i `kleczy`, Bogna i Jagna.

### 7. Wspólny hamulec na grubsze postacie (Bogna, Małgorzata)
- **Problem:** przy dużych `butt`, `thigh`, `buttSag` wady z punktów 3, 4 i 6 są mocno wyolbrzymione (kula zamiast pośladka, brak ud).
- **Pewna przyczyna:** `corr.buttCorr` i `poseButtK` ograniczone tylko do 0,4–2,2 w `buildSkeleton` (linia ok. 128), bez ograniczenia przez grubość ud.
- **Oczekiwane:** pośladek nigdy nie szerszy w profilu niż ok. 1,35× udo przy pozach ze zgiętym biodrem.
- **Sprawdzenie:** 4 postacie × `kucanie`/`czworaka`: pośladek nie jest szerszy niż udo × 1,35; zero `NaN`.

## Kolejność i równoległość

| Nr | Plik | Zależy od | Może iść równolegle z |
|---|---|---|---|
| 1 | `kukla3d-torso.js` (budowa `inkEdges`), `kukla3d-core.js` | brak | 5 |
| 5 | `kukla3d-limbs.js` | brak | wszystkie |
| 2 | `kukla3d-torso.js` (`sectionAt`) | brak | 5 |
| 3 | `kukla3d-torso.js` + `kukla3d-limbs.js` (pierwsze pierścienie uda) | po 2 | 5 tylko poza `makeLeg` |
| 4 | `kukla3d-torso.js` (`extDrop`, ścieżka) | po 2 | 5 |
| 6 | `kukla3d-torso.js` (parametry póz `lawa`, `kleczy`) | po 4 | 5 |
| 7 | `kukla3d-torso.js` (`buildSkeleton`) | na końcu, po 2–6 | nic |

Wszystkie poza 1 i 5 dotykają `kukla3d-torso.js`, więc idą **po kolei**. Proponowana kolejność: **{1, 5} równolegle → 2 → 3 → 4 → 6 → 7**. Każdy punkt to osobny wątek i osobny PR ze zrzutem przed/po, jak w poprzednich krokach.

Zasada kontrolna dla wszystkich: `node --check` na zmienionych plikach, przegląd 4 postacie × 12 póz bez `NaN`, zrzuty Playwright tylko tam, gdzie zmienia się geometria.
