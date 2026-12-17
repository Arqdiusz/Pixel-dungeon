# HANDOFF — Edytor Postaci v2 (`design/edytor-v2/`)

> **Nowa osoba lub agent: zacznij od sekcji 0 („START TUTAJ”) poniżej. Reszta pliku to szczegółowy dziennik etapów.**

> **Notatka przekazania kontekstu dla agenta AI (Antigravity / Claude).**
> Przed dalszymi pracami **przeczytaj ten plik oraz [`design/edytor-v2/UWAGI.md`](UWAGI.md) w całości**, a także obejrzyj arkusze referencyjne w `design/edytor-v2/referencje/` za pomocą `view_file`!

---

## 0. START TUTAJ: stan na 13.12.2026 (kukła 3D po krokach P.2–P.14, PR #15–#22), skrót dla nowej osoby lub agenta

**Co to jest.** Edytor postaci do gry „Ostatnia droga (Giermek)": jeden wspólny model ciała rysowany jako płasko-wektorowe SVG (front i profil), w widokach „Bez ubrania", „Kukła" (10 póz) i „Ubranie", oraz nowy **prototyp kukły 3D** w czystym HTML/JS (bez bibliotek). Czysty HTML/JS, bez budowania. **Do gry jeszcze nie przeniesiony** (Etap D, wymaga wyraźnej decyzji Arka). Nie ruszać `assets/js/*` ani `design/edytor-postaci/` (stary edytor, archiwum).

**Publiczne podglądy (GitHub Pages):**
- Panel suwaków 2D: https://arqdiusz.github.io/Pixel-dungeon/design/edytor-v2/suwaki.html
- Kukła 3D: https://arqdiusz.github.io/Pixel-dungeon/design/edytor-v2/kukla3d.html
- Galeria Etapu A: https://arqdiusz.github.io/Pixel-dungeon/design/edytor-v2/index.html

**Pliki w `design/edytor-v2/`.**
- `engine.js`: cały silnik 2D (`buildBody`, `computeBreastSpec`, `buildBreastSVG`, `renderFrontStanding`, `renderProfileUnified`, `renderMannequinFront`, `resolvePose`, `POSES`, `JOINT_OFFSETS_SPEC`, `BUST_PROPOSALS`, `BUST_TYPES`, `SILHOUETTE_PRESETS`, `PROPOZYCJE`). Wyeksportowane pomocniki dla 3D na `window.EdytorV2`: `computeBreastSpec`, `corrK`, `BUTT_GAIN`, `lerp`, `clamp`, `sstep`, `dome`, `shadeHex`.
- `suwaki.html`: panel suwaków 2D z podglądem na żywo (Etap B + sekcja **„Stawy kukły (ręczne poprawki °)”** z 16 suwakami i przyciskiem „Reset stawów” z C.2) i JSON.
- `index.html`: galeria Etapu A (propozycje piersi i pozy).
- **Kukła 3D (nowe moduły, bez bibliotek):**
  - `KUKLA3D.md`: **obowiązkowy kontrakt** dla wszystkich plików 3D (układ `1 u = 1 px`, `X` lewo−/prawo+, `Y` góra+ od podłogi `rig.grd`, `Z` przód+, format `Mesh`, kotwice `buildSkeleton`).
  - `kukla3d-core.js`: matematyka 3D (`vec3`, obroty, `rotAxis`), `loftRings`, `makeTestCube`, `makeEllipsoid`, kamera orbitująca (`front`, `3/4`, `profile`, `back`), renderer `<canvas>` 2D (*painter's algorithm*, back-face culling, 3-tonowe cieniowanie, siatka rysowana **tylko** przy `showGrid` lub `wireframe`).
  - `kukla3d-torso.js`: `buildSkeleton(rig, poseKey)` (17-węzłowy szkielet, `anchors`, `localToWorld`, `spineAt`, ławka dla `lawa`, 2-odcinkowe ugięcie łokci w `czworaka` do poziomu kolan, automatyczny odstęp ramion od bioder w staniu z P.7) oraz `buildTorsoMeshes` (tułów loftowany + obecne tymczasowe elipsoidy pośladków `gluteL`/`gluteR` — **do przebudowy w P.3–P.6**).
  - `kukla3d-limbs.js`: `buildLimbsMeshes` (nogi, ramiona, uproszczone dłonie i stopy).
  - `kukla3d-bust.js`: `buildBustMeshes` (piersi 3D z `computeBreastSpec` + łaty sutków `zBias: 2`).
  - `kukla3d-head.js`: `buildHeadMeshes` (szyja, głowa, rysy twarzy, uszy, włosy/zarost — z P.8 tylny płat włosów opada prosto za karkiem).
  - `kukla3d.html`: podgląd interaktywny (obrót myszą/dotykiem, zoom kółkiem, wybór postaci z `PROPOZYCJE` i póz z `POSES`, przyciski `Front`/`3/4`/`Profil`/`Tył`, przełączniki `Siatka`/`Osie`/`Podłoga`/`Orto`/`Wireframe`).
- `referencje/`: arkusze wzorcowe (`pozycje.jpg`, `pozycje_-_grubsza_postac.png`, `rodzaje_piersi.png`, `03-karta-animatora-12-poz-szczupla.jpg`, `04-karta-animatora-12-poz-kragla.jpg`).
- `UWAGI.md`: archiwalna lista poprawek Etapu A.2.

**Co zostało zrobione w sesji 12–13.12.2026 (commit `3e86d40`, na `main`).**
- **C.1 (`engine.js`)**: opcjonalne delty stawów `body.poseJoints` (`tp`, `gp`, `armW`, `armB`, `el`, `hip`, `hipB`, `kn`, `ank`), `resolvePose(rig, poseKey)` i `JOINT_OFFSETS_SPEC` (16 pól).
- **C.2 (`suwaki.html`)**: sekcja **„Stawy kukły (ręczne poprawki °)”** (16 suwaków, format `+15°`, przycisk „Reset stawów”, pełny zapis/odczyt w JSON).
- **C.3–C.5 (`engine.js`)**: 3 nowe pozy w `POSES`: `chod` („8. Chodzenie”), `skok` („9. Skakanie” z `airLift: 28`, rękami w V i podwiniętymi stopami), `sieganie` („10. Gestykulacja / sięganie” z asymetrycznymi rękami). *(Pozostałe pozy animatora: Leżenie, Pchanie, Oparcie — **odłożone decyzją Arka**, priorytet to kukła 3D.)*
- **Kukła 3D Fala 1–2 + P.1/P.7/P.8**: powstały `KUKLA3D.md`, `kukla3d-core/torso/limbs/bust/head.js` i `kukla3d.html`.
  - **P.1**: wyłączona domyślna kratka siatki (widać tylko przy `Siatka`/`Wireframe`).
  - **P.7**: ramiona w staniu nie kolidują z biodrami.
  - **P.8**: włosy z profilu przylegają bliżej karku i pleców.
  - **`czworaka`**: kolana i dłonie leżą na jednej płaszczyźnie podłogi `y = 0`, łokcie ugięte do tyłu.

**Znane braki kukły 3D (kolejność prac dla kolejnego agenta).**
- ~~Pośladki jak „dwa przypięte arbuzy"~~ — **P.3+P.4**: elipsoidy `gluteL`/`gluteR` usunięte; pośladek to część loftu tułowia: 4 pierścienie pod kroczem (`EXT_T`, do `yC + 12 + buttSag·5`) idą tyłem dokładnie po `torsoBackAt` (suwaki `butt`/`buttPos`/`buttSag`), przód chowa się między udami, rowek między pośladkami to `inkEdges` (nowa opcja bryły w `kukla3d-core.js`: pary wierzchołków dorysowane tuszem). **P.6**: przy pochylonym tułowiu (`pitchK` = pochylenie `tp` 30–75° × zgięcie biodra; Pochylenie, Na czworaka) kopuła schodzi z krzyża (zostaje 40%) do pierścieni pod kroczem, a ich oś biegnie krzywą Béziera od krocza (w tył) do osi ud, więc pośladek tworzy łuk C w tył uda jak w 2D; korekty `buttCorrect` działają przez `poseButtK`. Kucanie bez zmian względem P.4 (tułów prawie pionowy).
- ~~Brak ciemnego obrysu sylwetki `#221c16`~~ — **zrobione w P.2**: `renderMeshes` rysuje krawędzie graniczne (przód/tył ścianki albo otwarty brzeg) tuszem `#221c16`, opcje `outline` (domyślnie włączony bez siatki), `outlineColor`, `outlineWidth` (1,6); mesh bez obrysu przy `stroke: null` lub `outline: false`.
- **Piersi 3D — P.9 zrobione**: na stojąco (i w pozach bez trybu grawitacji) `buildProfileBreast` w `kukla3d-bust.js` buduje pierś z tej samej krzywej profilu co 2D (`EdytorV2.breastProfileCurve`, wydzielona z `buildBreastSVGRaw` bez zmiany wyniku 2D): poziome przekroje, przód na krzywej, tył na klatce lub na podwinięciu do fałdu; szerokość z 2D (`rW`, góra/środek/dół). Pochylenie i Na czworaka nadal starą łezką. **P.10**: szerokość i środek każdego przekroju z obrysu 2D z przodu (`EdytorV2.breastFrontCurve`, wydzielona z `buildBreastSVGRaw`, wynik 2D bez zmian): hak, dół w V, przechył, rozstaw czubka, obrót `bustRotL/R`; sutek w bok wg `nipTip` (też styl `offset`), na powierzchni przekroju. Nasada piersi bez tuszu (`noInkVerts`, nowa opcja bryły w `kukla3d-core.js`).
- ~~Brak połączenia suwaków 2D ↔ kukła 3D~~ — **P.11–P.13** (osobny wątek, PR #18, #20, #21): panel suwaków ciała i biustu, suwaki stawów z „Reset stawów” i mostek „Otwórz w 3D” (`localStorage`, JSON) między `suwaki.html` a `kukla3d.html`.
- **Przegląd P.14 (13.12)**: 4 postacie × 10 póz: 812 brył, 88 716 ścianek, zero `NaN`, zero wyjątków, zero błędów w konsoli; arkusze 4 kątów na postać w plikach projektu `kukla3d/p14/`. Uwagi do dalszych kroków: piersi w Pochyleniu i Na czworaka to jeszcze stara łezka (plan P.15–P.20, osobny wątek); bryły są dość kanciaste (przełącznik gęstości siatki do zrobienia); `skok` wygląda raczej jak przysiad z podwiniętymi nogami niż skok w powietrzu.
- Drobiazg z C.3: **8. Chodzenie (`chod`) · Front** używa prostego fallbacku (płaski dół miednicy i poziome kreski na kolanach).

**Plan dalszych małych kroków dla kukły 3D (P.2–P.14) i zalecane modele.**
*(Zasada oszczędzania limitu: 1–3 małe kroki na turę, `node --check` na zmienionych plikach, bez ciężkich macierzy regresji; 1 zrzut Playwright tylko gdy zmienia się geometria.)*

| Krok | Zakres | Model |
|---|---|---|
| ~~**P.2**~~ ✓ | Obrys sylwetki `#221c16` w `kukla3d-core.js` (tylko krawędzie graniczne przód/tył) | **Pro** |
| ~~**P.3**~~ ✓ | Wyrzucić elipsoidy `gluteL`/`gluteR` z `kukla3d-torso.js`, przygotować płynny loft tyłu miednicy | **Flash** |
| ~~**P.4**~~ ✓ | Pośladki w profilu stojącym pod `torsoBackAt` i `butt` (bez wystającej piłki u Jagny i Bogny) | **Pro** |
| ~~**P.5**~~ ✓ (w P.4/P.6) | Płynne łączenie pośladek → udo (`kukla3d-limbs.js` + `kukla3d-torso.js`) | **Pro** |
| ~~**P.6**~~ ✓ | Pośladek w `czworaka` / `kucanie` / `schylanie` (z `buttCorrect`/`lumbarCorrect`) | **Pro** |
| ~~**P.9**~~ ✓ | Piersi 3D w `kukla3d-bust.js`: krzywa profilu grawitacyjnego z 2D | **Pro** |
| ~~**P.10**~~ ✓ | Piersi 3D: przód, rozstaw, `bustRotL/R` i style sutka z `NIPPLE_STYLES` | **Flash** |
| ~~**P.11**~~ ✓ | Zwijalny panel suwaków ciała/biustu w `kukla3d.html` | **Flash** |
| ~~**P.12**~~ ✓ | Podpięcie `JOINT_OFFSETS_SPEC` + „Reset stawów” w `kukla3d.html` | **Flash Lite** |
| ~~**P.13**~~ ✓ | Mostek `suwaki.html` ↔ `kukla3d.html` (przycisk „Otwórz w 3D”, `localStorage`, JSON) | **Flash Lite** |
| ~~**P.14**~~ ✓ | Zbiorczy przegląd Playwright (Jagna + Bogna × `stoi`/`czworaka` × 4 kąty, zero `NaN`) + aktualizacja `HANDOFF.md` | **Flash** |
| **S.1** ✓ | Gęstość siatki, krok 1: `K3D.meshQuality` (×1/×2/×3, lista „Jakość siatki” w `kukla3d.html`), `K3D.refineRings` (Catmull-Rom wzdłuż i po obwodzie) w `kukla3d-core.js`, użyte w tułowiu. Pomiar renderu klatki (headless): ×1 ok. 3–4,5 ms, ×2 ok. 6 ms, ×3 ok. 10 ms. Dalej S.2: reszta brył (kończyny, biust, głowa) | **Flash** |
| **S.2** ✓ | Gęstość siatki, krok 2: kończyny (`refineRings`), piersi z profilu (nowa), czaszka i szyja (więcej segmentów); drobne rysy twarzy, włosy-draperia i stara „łezka” piersi bez zmian. Pomiar klatki (headless): ×1 3–4 ms, ×2 11–12 ms, ×3 25–39 ms (17,5 tys. ścianek) | **Flash** |
| ~~**P.15**~~ ✓ | Piersi w pozach, krok 1: zrzuty diagnostyczne Jagna × `stoi`/`schylanie`/`czworaka`/`kucanie`/`lawa`, lista błędów (bez zmian kodu) | **Flash** |
> **Wnioski z P.15 (diagnoza piersi w pozach, zrzuty w `kukla3d-p15/`):** na stojąco pierś wystaje do przodu poprawnie. W `schylanie` i `czworaka` jest za mała, płaska i przylega do klatki zamiast zwisać ku podłodze (zwis nadal liczony wzdłuż osi tułowia, a nie świata; `isGravity` zależy tylko od `tp >= 45`). W `kucanie`, `lawa` i `kleczy` piersi wyglądają jak na stojąco (poprawnie, tułów prawie pionowy). Brak pozy leżącej. Włosy zasłaniają bok klatki przy czworakach, co utrudnia ocenę. Dla P.16: wektor „w dół” ze świata w lokalny układ klatki, zwis i projekcja z niego, bez zmniejszania objętości.
| ~~**P.16**~~ ✓ | Piersi w pozach, krok 2: wektor „w dół” ze świata rzutowany na układ klatki (`kukla3d-bust.js`), zwis idzie za grawitacją przy pochyleniu i `czworaka` | **Pro** |
> **P.16 zrobione:** `buildProfileBreast` (kształt z krzywej 2D) działa teraz w każdej pozie (stary kształt „grawitacyjny” już nieużywany). Cała pierś jest obracana sztywno wokół nasady o kąt między osią zwisu tułowia a światowym „w dół”, razy `GRAV_K` = 0,75 (na stojąco obrót 0). Na czworaka pierś zwisa ku podłodze z pełną objętością. Znane: w widoku 3/4 przy czworakach i pochyleniu włosy (płaska zasłona) zasłaniają piersi, do osobnej poprawki włosów; do rozważenia `GRAV_K` = 1 po ocenie Arka.
> **P.17 zrobione:** nowa poza `lezy_plecy` („11. Leżenie na plecach (3D)”, flagi `lying` i `tylko3d` w `POSES`; w 2D ukryta w `suwaki.html` i `index.html`). Szkielet: `tp = -90`, głowa w stronę −Z, twarz w górę, nogi i ręce wzdłuż +Z, stopy palcami w górę. `kukla3d-torso.js`: `isLying`, `flexK = 0` (pośladek jak na stojąco), podłoże liczone z tyłu tułowia, nie ze stóp. Kamera w `kukla3d.html` celuje w środek ciała. Piersi na razie bez zmian (P.18).
> **P.18 zrobione:** w `kukla3d-bust.js` przy `skeleton.isLying` (bez `roll`) piersi nie są obracane grawitacją (poprzednio uciekały na plecy), tylko zostają na klatce: projekcja ×0,55, szerokość ×1,16 i lekkie rozlanie na zewnątrz; sutek patrzy w górę i trochę w bok. Stałe `LY_FLAT`, `LY_WIDE`.
> **P.19 zrobione:** poza `lezy_bok` („12. Leżenie na boku (3D)”, `roll: 90`). Szkielet leżenia na plecach obracany po zbudowaniu wokół osi ciała (`kukla3d-torso.js`: `rollDeg`, obrót kotwic i `spineAt`, podłoga liczona od boku tułowia i głowy); stopy dostają `footFwdVec` (`kukla3d-limbs.js`). Nogi zgięte (górna bardziej), ręce przed klatką. Piersi korzystają z grawitacji z P.16. Do dopracowania w P.20: przyciśnięcie dolnej piersi do podłogi.
> **P.20 zrobione:** w pozach leżących ciało przyciska się do podłogi (`K3D.pressToFloor` w `kukla3d-torso.js`, wywołanie w `kukla3d.html`): dół kukły (plecy, pośladki, bok, głowa, dolna pierś) zapada się o 3,5 i zostaje płasko na `y = 0`. Przegląd: 4 postacie × 12 póz, zero `NaN`. Poprawka włosów (osobny PR): przy opuszczonej głowie (czworaka, pochylenie) długie włosy opadają skosem do tyłu na kark i plecy, więc nie zasłaniają piersi (`kukla3d-head.js`, `hangK`).
> **Poprawka pośladków (Na czworaka/Pochylenie, 13.12):** w `kukla3d-torso.js` koniec pośladka przy zgiętym biodrze nie jest już płaskim klockiem: końcówka domyka się jak kopuła (`roundK` bez przytrzymania, `endU` od `e` 0,3), boki zwężają się ku udom (`sideK2`), a tył schodzi w udo ćwiartką koła zamiast pionową ścianką. Nie zmieniono mechanizmu siatki. Zrzuty: `kukla3d-p-posladki/`.
> **P.21 zrobione (piersi na czworaka i w pochyleniu przy klatce):** w `kukla3d-bust.js` (`buildProfileBreast`) nasada piersi zostaje na powierzchni klatki, a obracamy tylko część wystającą przed klatkę (ku światowemu „w dół”, siła z pochylenia tułowia, `GRAV_K` = 1). Dolne przekroje dodatkowo opadają. Wcześniej cała pierś obracała się wokół górnego punktu i odrywała od klatki jak bombka. Stojąca i pozy leżące bez zmian. Zrzuty: `kukla3d-p21/`.
| ~~**P.17**~~ ✓ | Nowa poza „Leżenie na plecach” (`POSES` + szkielet w `kukla3d-torso.js`, dopiero gdy P.9/P.10 i prace nad torsem są scalone) | **Pro** |
| ~~**P.18**~~ ✓ | Piersi w pozach, krok 3: leżenie na plecach — rozlanie na boki, spłaszczenie projekcji, sutek w bok-do góry | **Pro** |
| ~~**P.19**~~ ✓ | Piersi w pozach, krok 4: poza „Leżenie na boku” (jedna pierś przyciśnięta, druga opada) | **Flash** |
| ~~**P.20**~~ ✓ | Piersi w pozach, krok 5: przegląd zrzutów wszystkich póz, korekta suwaków `bustCone`/`bustDroop` w pozach, wpis w dzienniku | **Flash** |
| **PP.1** ✓ | Poprawki póz (lista `POPRAWKI-POZ.md`), punkt 1: kreska na grzbiecie w `schylanie`/`czworaka`. Pozioma kreska to był obrys pierwszego pierścienia uda (zakładka `hipOverlap` w środku tułowia, rysowana na wierzchu przez sortowanie ścianek), więc przy pochyleniu ten brzeg ma `noInkVerts` (`kukla3d-limbs.js`). Rowek (`inkEdges` i wcięcie `cleftK`) kończy się na szczycie kopuły pośladka, grzbiet nad nim gładki (`cleftCut` w `kukla3d-torso.js`). Pozostałe pozy bez zmian (porównanie pikseli 4 postacie × 12 póz × 4 kąty) | **Opus** |
| **K1a** ✓ | Na czworaka (tylko w kukle 3D, D1): `POSE_3D_FIX` w `resolvePoseSafe` (`tp` 55, `gp` −47, ręce proste). Budowa: miednica pochylona do przodu (`ang0 = tp + 22`), więc grzbiet ma dołek w krzyżu, a najwyżej z tyłu jest pośladek; pośladek krótszy (`extDrop`), skierowany w tył zamiast wzdłuż uda, szczyt bliżej krocza, kopuła nie jest ścinana z grzbietu (`AF` w `buildTorsoMeshes`). Pozostałe pozy bez zmian (skrót siatek 4 postacie × 12 póz) | **Opus** |
| **PC.1** ✓ | `POPRAWKI-CIALA.md` (lista od nowa), poprawka 1: Na czworaka grzbiet i pośladek z jednej krzywej `dorsal` w `buildTorsoMeshes` (kark → dołek w krzyżu → szczyt pośladka nad biodrem → tył uda, Catmull-Rom); tył każdego pierścienia (`rzB`) sięga do tej krzywej, pierścienie pod kroczem idą wzdłuż uda. Tylko `czworaka` (`AF`), inne pozy bez zmian | **Opus** |

*(Etap D — przeniesienie do gry i ubrania dopasowane do biustu — dopiero po wyraźnej decyzji Arka.)*

**Zasady pracy z Arkiem.** Jeden mały etap / paczka na raz, po nim stop na ocenę; odpowiedzi po polsku; zmiany w `design/edytor-v2/` wypchnięte na `main` Arek ogląda przez GitHub Pages (pliki `file://` w czacie otwierają mu tylko kod źródłowy). **Nie dotykać `assets/js/*` ani `design/edytor-postaci/`.**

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
     - **Krzywizna pośladków/lędźwi — decyzja użytkownika: wariant A (wspólne + osobne korekty).** Wspólne suwaki (`butt`, `buttPos`, `buttSag`, `lumbar`) działają we wszystkich pozach przez `buildBody`/`torsoBackAt`. Dodatkowo nowe pola `body.buttCorrect`/`body.lumbarCorrect` (obiekt, klucze `kucanie`/`schylanie`/`czworaka`/`lawa`, zakres -1..1, domyślnie 0) dopieszczają krzywą tylko w tych 4 pozach ze zgiętym biodrem — wpięte w `renderProfileUnified` (gałęzie `isAllFours`, `L0.tA>=35` dla `kucanie`/`lawa`, gałąź `schylanie`/`kleczy`). Lista stałych pozy: `EdytorV2.BENT_HIP_POSES`. **Od 17.12 (decyzja Arka) ręczne korekty usunięte z panelu:** kształt wynika tylko ze wspólnych suwaków, w `buildBody` korekty są stałymi 0 (dotychczasowy domyślny wygląd), klucze ze starych JSON-ów są pomijane, a `suwaki.html` usuwa je z wczytanego zapisu.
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

