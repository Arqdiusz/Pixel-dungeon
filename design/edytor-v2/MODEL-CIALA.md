# MODEL-CIALA: model 2D jako podstawa kukły 3D

Projekt (17.12.2026), bez zmian w kodzie. Cel: jeden porządny model ciała 2D w edytorze v2, z którego kukła 3D tylko czyta, zamiast budować własne bryły. Wzór konstrukcji: SMPL-X (https://github.com/vchoutas/smplx), wzięty wyłącznie jako idea. Niczego stamtąd nie wczytujemy ani nie generujemy.

## 1. Jak zbudowany jest SMPL-X (to, co bierzemy)

1. **Jedna powierzchnia ciała w pozie spoczynkowej.** Całe ciało to jedna siatka o stałej budowie (te same punkty u każdej postaci). Piersi, pośladki, brzuch nie są osobnymi bryłami, tylko miejscami tej samej skóry.
2. **Kształt z kilku parametrów.** Każdy parametr kształtu przesuwa punkty powierzchni o wyliczony wektor (u nas: suwak zmienia przekroje). Parametry się sumują, więc każdy suwak robi jedną rzecz.
3. **Stawy liczone z kształtu.** Położenie bioder, barków i kolan wynika z powierzchni (np. środek przekroju w danym miejscu), a nie jest wpisane osobno. Szersze biodra przesuwają staw biodrowy razem z ciałem.
4. **Wagi skórowania.** Każdy punkt skóry ma wagi: ile należy do miednicy, ile do odcinka kręgosłupa, ile do uda. W pozie punkt rusza się jako średnia ruchów tych kości. Pierś ma wagę klatki, pośladek wagę miednicy z domieszką uda, więc nie mogą „odpłynąć”.
5. **Poprawki zależne od pozy.** Dopiero na koniec dodaje się małe przesunięcia zależne od kątów stawów (np. pośladek spłaszcza się przy siedzeniu, pierś opada przy pochyleniu). To korekta, a nie budowanie bryły od nowa dla każdej pozy.

Najważniejsze: **kształt ustala się raz, w staniu; pozy robi szkielet.**

## 2. Jak jest u nas dziś (stan kodu, main po PR #47–#48)

### Co jest wspólne
- `engine.js`, `buildBody(C)`: wysokości (`yS`, `yA`, `yW`, `yBel`, `yH`, `yButt`, `yC`, `yK`…) i trzy funkcje sylwetki stojącej: `torsoWidthAt(y)` (połowa szerokości z przodu), `torsoFrontAt(y)` i `torsoBackAt(y)` (głębokość z przodu i z tyłu od osi kręgosłupa).
- Piersi: `computeBreastSpec`, `breastProfileCurve`, `breastFrontCurve`; z nich rysuje 2D i z nich też 3D bierze obrys piersi.
- 3D (`kukla3d-torso.js`) robi tułów jako pierścienie wzdłuż kręgosłupa; każdy pierścień to elipsa o czterech półosiach wziętych z tych trzech funkcji.

### Co jest zbudowane osobno (tu się „rozjechało”)
- **Pozy w 2D i 3D to dwa niezależne systemy.** 2D rysuje każdą pozę osobno (`renderProfileUnified`, `renderMannequinFront`) z własnymi korektami `buttCorrect` / `lumbarCorrect`. 3D ma swoje kąty (`POSE_3D_FIX`, `resolvePoseSafe`) i swoje korekty.
- **Pośladek w 3D jest dobudowywany ręcznie.** W 2D pośladek to tylko kopuła w `torsoBackAt` (widok z boku), nie ma szerokości ani dwóch półkul. W 3D dorabiają go: wzór w `ringFromFrame` (`lobeK`, `cleftK`), pierścienie pod kroczem po krzywej `pathAt`, na czworaka osobna krzywa grzbietu `dorsal` i dwie osobne półkule-siatki `butt` (`cheekSpec`). Każda z tych rzeczy ma własne stałe dla pozy, a żadna nie pochodzi z suwaków 2D poza `butt`, `buttPos`, `buttSag`.
- **Piersi w 3D to osobne siatki** (`bustL`, `bustR` w `kukla3d-bust.js`) wsunięte w klatkę. Grawitacja obraca je wokół nasady (`toWorldAt`, `GRAV_K`). Nie są częścią skóry tułowia, więc przy pochyleniu nasada i klatka mogą się rozjechać, a pierś wisi tam, gdzie wypadnie z obrotu.
- **Przekrój jest zawsze elipsą.** Z trzech liczb (szerokość, przód, tył) nie da się opisać pleców płaskich przy łopatkach, boku bioder, dwóch półkul pośladka ani piersi na klatce. Stąd każda z tych rzeczy jest łatana osobnym wzorem.
- **Nogi i ręce to osobne rury** (`kukla3d-limbs.js`), dopasowane do tułowia (`hipFit`), a nie jego przedłużenie.

Wniosek: 3D czyta z 2D tylko sylwetkę w staniu, a wszystko, co trudne (pośladek, piersi w pozie, grzbiet zgięty), buduje samo.

## 3. Odpowiedź na pytanie: czy z 2D da się wyjść do 3D?

Tak. **Źródłem są rysunki 2D: przód i profil, tak jak dotąd ustawiane suwakami.** One zostają rysowane tak jak teraz (także pozy w 2D do scenek dialogowych). Pod tymi rysunkami dokładamy model liczbowy (stacje przekrojów, pośladki i piersi jako część skóry, stawy), który daje dokładnie ten sam obrys z przodu i z boku. 3D czyta ten model, czyli wychodzi z rysunków 2D, a nie buduje własnych brył.

**Decyzja Arka (17.12, po namyśle):** rysunki 2D zostają głównym źródłem i nie zastępujemy ich rzutem z 3D. Płaskie rzuty kukły 3D nie dałyby gwarancji jakości potrzebnej w scenkach dialogowych. Każda zmiana modelu 2D ma zachować obecny wygląd przodu i profilu, chyba że Arek sam zmieni suwak.

## 4. Projekt modelu 2D

Nowy plik `design/edytor-v2/model-ciala.js` (bez rysowania, same liczby), funkcja `EdytorV2.modelCiala(rig)`. Zwraca obiekt `M` w pozie stojącej:

### 4.1. Stacje (przekroje) zamiast trzech funkcji
- Lista stacji od krocza do szyi (jak dziś `yList`, ale stała liczba, np. 16), plus stacje uda pod kroczem.
- Każda stacja to zamknięta krzywa przekroju opisana **promieniami w 8 kierunkach co 45°** (lewa strona jest lustrem prawej, więc to 5 liczb: przód, przód-bok, bok, tył-bok, tył). Przód i tył biorą się z profilu, bok z widoku z przodu, a skosy z nowej „pełności” (płaskie plecy, okrągłe biodra). Pomiędzy kierunkami gładka krzywa (ta sama metoda dla 2D i 3D).
- Dzisiejsze `torsoWidthAt/FrontAt/BackAt` zostają jako źródło trzech z tych promieni, więc przy domyślnych skosach sylwetka z przodu i z boku wygląda tak jak teraz.

### 4.2. Pośladki: część powierzchni, dwa płaty, suwaki
Pośladek to **przesunięcie skóry** na tylnej części stacji miednicy i góry uda, osobno dla lewego i prawego płata, a nie osobna bryła. Środek płata siedzi nad stawem biodrowym, więc idzie z miednicą.

Proponowane suwaki (sekcja „Pośladki”, stare klucze zostają i znaczą to samo):

| Suwak | Klucz | Co robi |
|---|---|---|
| Wielkość | `butt` (jest) | objętość płata |
| Wysokość szczytu | `buttPos` (jest) | gdzie najdalej w tył |
| Opad | `buttSag` (jest) | dolny biegun schodzi niżej, głębszy fałd |
| Wysunięcie w tył | `buttProj` | projekcja w profilu niezależnie od szerokości |
| Szerokość | `buttWidth` | jak daleko płat sięga na boki (widok z tyłu) |
| Rozstaw | `buttSpread` | odległość środków płatów |
| Okrągłość | `buttRound` | od płaskiego do kulistego (pełność skosów) |
| Pełność góry | `buttTop` | „półka” u góry albo łagodne wejście z krzyża |
| Rowek | `buttCleft` | głębokość i długość rowka |
| Fałd pod pośladkiem | `buttFold` | ostrość przejścia w udo |
| Dołek boczny | `buttHollow` | wgłębienie z boku biodra |

Widok z tyłu w 2D (nowy) pokazuje szerokość, rozstaw, rowek i fałd. Profil pokazuje wysokość, wysunięcie, opad i pełność góry.

### 4.3. Piersi: część klatki
- **Podstawa na klatce**: owal na powierzchni stacji klatki (środek, szerokość, wysokość, górny brzeg pod obojczykiem, fałd podpiersiowy). Brzeg podstawy jest przyklejony do klatki zawsze, w każdej pozie.
- **Objętość** to przesunięcie skóry od podstawy na zewnątrz, opisane profilem (projekcja, pełność góry, dół, szczyt, zwis). To te same liczby, co dziś w `computeBreastSpec`, tylko liczone jako wysokość nad klatką, a nie osobny kształt.
- **Zachowanie (do 3D)**: ruch rośnie od brzegu podstawy (0) do szczytu (1). Grawitacja w pozie przesuwa tylko część „miękką”, proporcjonalnie do tej wagi; nasada nie odrywa się od klatki.
- Wszystkie obecne suwaki biustu (`bust`, `bustY`, `bustDroop`, `bustWidth`, `bustTop`, `bustProj`, `bustSpread`, `bustBell`, `bustAsym`, `bustRotL/R`, `bustHook`, `bustCone`) i 19 kształtów zostają. Stare zapisy JSON wyglądają tak samo.

**Nowe suwaki (szersza edycja, każdy robi jedną rzecz):**

| Suwak | Klucz | Zakres i działanie |
|---|---|---|
| Jędrność / miękkość | `bustSoft` | 0 = jędrna, trzyma kształt w każdej pozie; 1 = miękka, mocno opada i rozlewa się |
| Pełność dołu | `bustLow` | ile objętości siedzi w dolnej połowie (pod szczytem) |
| Zbocze górne | `bustSlope` | −1 wklęsłe (zapadnięte), 0 proste, +1 wypukłe (nabite) |
| Okrągłość | `bustRound` | przekrój od spłaszczonego (owal) do kulistego |
| Szerokość podstawy | `bustBase` | szerokość nasady na klatce, niezależnie od szerokości samej piersi |
| Wysokość podstawy | `bustBaseH` | od nasady wąskiej (pierś wyrasta z małego pola) do długiej, od obojczyka po fałd |
| Kierunek czubka w bok | `bustAim` | −1 do środka (schodzące do środka), +1 na zewnątrz (wywinięte), osobno dla lewej i prawej przez `bustAsym` |
| Kierunek czubka góra/dół | `bustTilt` | −1 czubek w dół, +1 czubek w górę (sterczące) |

`bustAim` i `bustTilt` obracają tylko część miękką od nasady do czubka, więc podstawa zostaje przyklejona do klatki (inaczej niż `bustRotL/R`, które obracają cały kształt).

**Typy (gotowe ustawienia suwaków, dalej poprawiane ręcznie):**

| Typ | Najważniejsze ustawienia |
|---|---|
| Normalne | wartości domyślne |
| Naturalne | lekki zwis, `bustSlope` ≈ 0 (proste zbocze), pełniejszy dół, średnia miękkość |
| Wiszące | duży `bustDroop`, wysoki `bustSoft`, `bustSlope` < 0, `bustTilt` < 0, długa podstawa |
| Sterczące | wysoki `bustProj`, `bustTilt` > 0, mały zwis, niski `bustSoft` |
| Nabite | `bustSlope` > 0, wysoka `bustRound` i `bustTop`, niski `bustSoft` |
| Płaskie | niski `bustProj`, szeroka niska podstawa, `bustRound` niski |
| Trójkątne | wysoki `bustCone`, wąska góra podstawy, `bustSlope` ≈ 0 |
| Wywinięte na zewnątrz | `bustAim` > 0, większy `bustSpread` |
| Schodzące do środka | `bustAim` < 0, mniejszy `bustSpread` |

Typy łączą się z resztą, np. wiszące i wywinięte na zewnątrz. Obecne 19 kształtów dostaje wartości nowych suwaków dobrane tak, żeby wyglądały jak dziś.

### 4.4. Stawy z kształtu
`M.joints`: biodro, bark, krocze, kolano liczone ze stacji (np. staw biodrowy = punkt w przekroju `yH` przesunięty o stały ułamek szerokości). Pokazywane w 2D jako kropki. 3D bierze je stąd, a nie liczy osobno.

### 4.5. Wagi
`M.weights`: dla każdej stacji (i każdego kierunku) przydział do kości: odcinki kręgosłupa, miednica, udo L/P. Na przykład dolne płaty pośladka: miednica 0,7, udo 0,3. W 2D jako kolorowe strefy (widok do sprawdzenia, nie do edycji).

## 5. Jak 3D ma to czytać
1. Zbudować **jedną siatkę tułowia w staniu** ze stacji `M` (pierścienie z 8 promieni zamiast elips), z pośladkami i piersiami już w skórze.
2. Zgiąć ją **szkieletem z wagami** (`buildSkeleton` zostaje jako źródło kości).
3. Dodać **małe poprawki pozy**: grawitacja dla piersi według `bustSoft`, spłaszczenie pośladka przy siedzeniu i klęczeniu, rozciągnięcie przy zgiętym biodrze.
4. Usunąć wtedy stare łatki: `ringFromFrame` (`lobeK`, `cleftK`), `pathAt`, `dorsal`, `cheekSpec`, osobne siatki piersi, `POSE_3D_FIX` tam, gdzie zbędne.

## 6. Etapy wdrożenia

Każdy etap to osobny wątek i PR ze zrzutem przed/po, do oceny Arka. Nie ruszamy `assets/js/*`.

**Część 2D (najpierw):**

| Etap | Zakres | Pliki | Zależy od |
|---|---|---|---|
| M1 ✓ | `model-ciala.js`: stacje z 8 promieniami z obecnych funkcji, bez zmian wyglądu. Test: obrys z przodu i z boku z `M` pokrywa się z obecnym. | `model-ciala.js` (nowy), `suwaki.html` (dołączenie skryptu) | — |
| M2 ✓ | Rysunki 2D tułowia (przód, profil, pozy kukły) czytają obrys z `M`, wygląd bez zmian. Widok „Konstrukcja” przesunięty do M5. | `engine.js`, `model-ciala.js`, `index.html` | M1 |
| M3 | Pośladki jako dwa płaty w `M` + 8 nowych suwaków + widok z tyłu. Stare zapisy JSON bez zmian wyglądu. | `model-ciala.js`, `suwaki.html` | M2 |
| M4a ✓ | Piersi jako podstawa na klatce + objętość w `M`; obrys piersi w 2D z `M`, bez zmiany wyglądu. Stare suwaki i kształty działają. | `model-ciala.js`, `engine.js` (tylko odczyt piersi z `M`) | M2 |
| M4b | 8 nowych suwaków piersi i 9 typów (sekcja 4.3), widoczne z przodu i z profilu. | `model-ciala.js`, `engine.js`, `suwaki.html` | M4a |
| M5 | Stawy i wagi w `M` oraz widok „Konstrukcja” w `suwaki.html` (przód, profil, tył, 3 przekroje z góry, stawy, wagi). | `model-ciala.js`, `suwaki.html` | M3, M4b |

**M1 zrobione (17.12):** `EdytorV2.modelCiala(rig)` zwraca 22 stacje (18 tułowia zaczepionych o `torsoTop`, `yS`, `yA`, `yW`, `yC` + 4 pod kroczem). Przekrój: dwie ćwiartki superelipsy (przód, tył), wykładnik z promienia skośnego; domyślnie skosy = elipsa (dzisiejszy przekrój 3D). Obrys po wysokości: Hermite z nachyleniami z funkcji 2D (`M.widthAt/frontAt/backAt`). Stawy (krocze, biodra, barki) w `M.joints`, biodro z szerokości przekroju jak `legCenterX` w 3D. Test `node tools/test-model-ciala.js`: 4 postacie + 3 skrajne ustawienia, największa różnica obrysu 0,26 px (to drobny skok samej funkcji `torsoWidthAt` przy pasze). Nic jeszcze nie czyta modelu.

**M2 zrobione (17.12):** `buildBody` daje `rig.bodyWidthAt/bodyFrontAt/bodyBackAt(y, buttK)` i `rig.bodyModel()`; wszystkie rysunki 2D tułowia i nóg z przodu (`renderFrontStanding`, `renderProfileUnified`, `renderMannequinFront`, `buildStandingLegsFrontPoints`) czytają obrys z `M`. Funkcje `torsoWidthAt/FrontAt/BackAt` zostają źródłem dla modelu (suwaki), dla piersi (do M4a) i dla 3D (do T1). Model dostał stację szyi (`torsoTop − 2`), stację w biodrach (`yH`), wartości z obu stron skoku na stacji (`vm`, `vp`) i tył bez kopuły pośladka (`r.b0`, dla `buttK` w pozach); razem 24 stacje. Bez `model-ciala.js` rysunki czytają funkcje jak dawniej. Test `node tools/test-model-ciala.js`: obrys z `M` różni się od funkcji najwyżej o 0,08 px, a SVG wszystkich rysunków (przód i profil, ubrane i bez, kukła w 12 pozach) z modelem i bez ma te same elementy i liczby różne najwyżej o ostatnią cyfrę (0,1 px).

**M4a zrobione (17.12):** `M.piersi(k, P)` (k = −1 lewa, +1 prawa, P = suwaki, domyślnie rig) zwraca `podstawa` (górny brzeg `yTop`, fałd `yFold`, środek na skórze, owal `rx`/`ry`, `krawedz(n)`: punkty brzegu `[x, y, z]` leżące na skórze klatki, nasada najdalej do 0,9 szerokości klatki, `xPrzod` = szerokość piersi z przodu, która może wychodzić za nasadę) i `objetosc` (`h` = szczyt nad klatką + liczby z `computeBreastSpec`). `M.frontZAt(x, y)`: głębokość skóry z przodu w punkcie przekroju. W `engine.js` podstawa liczona raz w `breastBaseOn(rig, sp, frontAt)`; `breastProfileCurve` i `breastFrontCurve` biorą ją przez `breastBase` z modelu (`M.podstawaPiersi`), a bez `model-ciala.js` (kukla3d.html) z `torsoFrontAt`, jak dawniej. Test `node tools/test-model-ciala.js`: 19 kształtów, 12 typów i ustawienie skrajne; rysunki i krzywe piersi z modelem i bez różnią się najwyżej o 0,1 px, bez modelu są identyczne jak przed M4a; brzeg podstawy na skórze i w obrysie klatki. Suwaki `bustY` dalej przesuwają cały rysunek (podstawa w `M.piersi` jest bez `bustY`, które jest polem obok). Poprawka po uwadze Arka (uskok nad piersią w profilu): pierś w profilu jest zaczepiona na kręgosłupie dokładnie na wysokości `yA` (wcześniej najbliższy węzeł, nawet 2,5 px niżej), górny stok liczony od skóry klatki i odchodzi od niej stycznie, a kreska piersi zaczyna się dopiero tam, gdzie odrywa się od kreski klatki (`iStart`), z krótkim przedbiegiem po klatce (`lead`). Obrys tułowia to kreska 4 px pod wypełnieniem (widać jej zewnętrzną połowę), więc przy nasadzie kreska piersi (2 px) jest przesunięta o 1 px na zewnątrz i to przesunięcie gaśnie, gdy pierś wznosi się 2,5 px nad klatkę (`strokePts`); wypełnienie piersi domyka się poziomo na wysokości `iStart`, więc nie ucina kreski klatki. To jedyna zmiana wyglądu w M4a.

M3 oraz para M4a → M4b nie zależą od siebie, mogą iść równolegle.

**M3 zrobione (17.12):** `model-ciala.js` czyta 8 nowych kluczy (`BUTT_KEYS`, wartości obojętne: `buttProj` 1, `buttWidth` 1, `buttSpread` 1, `buttRound` 0,5, `buttTop` 0, `buttCleft` 0,5, `buttFold` 0, `buttHollow` 0). Wysunięcie, pełność góry i fałd przebudowują kopułę pośladka w profilu (`buttDomeAt`, parametry kopuły z `rig.buttDome`), dołek boczny wcina obrys z przodu nad `yH`; szerokość, rozstaw, okrągłość i rowek zmieniają tylko przekrój i widok z tyłu. Stacje z kopułą dostają `st.lobe`: tył przekroju to elipsa plus dwa płaty z rowkiem, przeskalowane tak, że najdalszy punkt to dalej `r.b` (obrys w profilu), a szerokość to `r.s`. `M.butt` opisuje płaty (środek, zasięg, rowek, fałd, dołek) dla widoku z tyłu (`E.renderBack`, tylko stojąca bez ubrania) i dla T2. Test: obojętne suwaki dają identyczne SVG co brak kluczy; po zmianie suwaków obrys z `M` trzyma się źródła z dokładnością 0,6 px. Poza na czworaka w 2D ma własny łuk pośladka i nowych suwaków nie czyta.

**Poprawka M3 (17.12, uwaga Arka: pośladek odstawał jak doczepiony balon):** rysunki 2D biorą tył z `rig.profileBackAt` = plecy bez pośladka + `buttDomeAt`. Kopuła 2D ma obie połowy z krzywej (1 − u²)^q (góra q = 1,4, dół q = 1,3), wypukłej na całej długości, a dół kończy się na stacji uda tuż pod kroczem, więc tył idzie jednym łukiem od krzyża przez szczyt do uda, bez wklęsłego ogona i bez półki pod pośladkiem. To zmienia domyślny wygląd profilu (także w pozach) zgodnie z prośbą Arka. `torsoBackAt` zostaje z dawną kopułą tylko dla kukły 3D (do T2), więc 3D się nie zmienia. `buttTop` > 0 wydłuża i pełni górę (dawniej skracał), `buttFold` zaostrza przejście w udo wykładnikiem.

**Część 3D (po akceptacji 2D):**

| Etap | Zakres | Pliki | Zależy od |
|---|---|---|---|
| T1 | Tułów w staniu ze stacji `M` (pierścienie z 8 promieni), stare pozy jeszcze po staremu. | `kukla3d-torso.js` | M1 |
| T2 | Pośladki i piersi w skórze tułowia (stojąca), bez osobnych siatek. | `kukla3d-torso.js`, `kukla3d-bust.js` | M3, M4b, T1 |
| T3 | Zginanie wagami w pozach; usunięcie `pathAt`, `dorsal`, `cheekSpec`. | `kukla3d-torso.js` | M5, T2 |
| T4 | Poprawki pozy: grawitacja piersi, pośladek przy siedzeniu i klęczeniu. | `kukla3d-torso.js` | T3 |
| T5 | Udo jako przedłużenie stacji miednicy (bez `hipFit`). | `kukla3d-limbs.js` | T3 |

Każdy wątek czyta tylko ten dokument, swój wiersz i podane pliki.

## 7. Pozy z modelu stojącego (17.12)

**Decyzja Arka (17.12, 21:10):** tak, pozy powstają jako płaski rzut jednego ciała 3D, etapy P1–P6. Zastępuje to decyzję z 17.12, że pozy 2D nie pochodzą z 3D. Postać stojąca, głowa i twarz zostają rysunkami 2D. M5 i T1–T5 nie są już robione osobno (patrz 7.4).

**Cel Arka:** kształt ustawia się raz, suwakami, na postaci stojącej z przodu i z profilu (pośladki, piersi, wielkość części ciała). Potem wybiera się tylko pozę i ona powstaje sama, kompletna, bez suwaków i korekt dla danej pozy.

### 7.1. Jak pozy powstają dziś
- **Każda poza jest rysowana osobno, trzy razy.** Profil 2D: `renderProfileUnified` (ok. 430 linii, własny łańcuch kręgosłupa, gałęzie `isAllFours`, `kucanie`, `PROFILE_POSE_FIX`, `BUTT_GAIN`). Przód 2D: `renderMannequinFront` (ok. 600 linii, osobny rysunek „na czworaka” i „kucanie” z liczbami wpisanymi na sztywno, np. `cosT = 0.86`, `yBack = grd − armLen·0,72 − 8`). 3D: `buildSkeleton` z `POSE_3D_FIX` i łatkami tułowia (`dorsal`, `cheekSpec`, `pathAt`). Warunki na nazwę pozy są w 29 miejscach `engine.js` i w 34 miejscach `kukla3d-*.js`.
- **Te same pozy mają różne kąty** w profilu, z przodu i w 3D (np. czworaka: `tp` 88 w `POSES`, 63 w 3D). Przód i profil tej samej pozy nie opisują więc jednego ciała.
- **Model `M` (M1–M4a) opisuje tylko stanie.** Rysunki póz czytają z niego obrys tułowia, ale zginają go każdy po swojemu.
- Skutek: kucanie z przodu ma za szeroki tułów (przekrój stojący ściśnięty `cosT`, bez skrócenia głębokości), czworaka z przodu zlewa głowę z piersiami (płaski rysunek nie wie, co jest bliżej oka). Tego nie da się naprawić w 2D bez głębokości, bo w tych dwóch widokach ciało idzie w stronę patrzącego.

### 7.2. Proponowana droga: jedno ciało, jeden szkielet, rzut
1. **Ciało w staniu** = jedna siatka 3D zbudowana ze stacji `M` (tułów, uda, łydki, ramiona jako przedłużenia tej samej skóry; piersi i pośladki już w skórze). Ponieważ `M` powstaje z przodu i profilu 2D, rzut tej siatki z przodu i z boku w staniu daje dokładnie dzisiejszy obrys. **Źródłem kształtu dalej są rysunki 2D i suwaki.**
2. **Jeden szkielet** ze stawami liczonymi z `M` (kostki, kolana, biodra, kręgosłup w odcinkach, barki, łokcie, szyja). **Jedna tabela póz** `POSES`: tylko kąty stawów, wspólne dla przodu, profilu i 3D (znikają `PROFILE_POSE_FIX` i `POSE_3D_FIX`).
3. **Wagi skóry liczone automatycznie** z położenia punktu względem kości (strefa przejścia przy stawie zależna od grubości kończyny). Nikt ich nie ustawia.
4. **Poprawki automatyczne, zależne tylko od kątów stawów i suwaków kształtu:** zachowanie objętości przy biodrze i kolanie (żeby zgięcie się nie zapadało), fałd pachwiny, spłaszczenie pośladka przy siedzeniu, opad piersi według grawitacji i `bustSoft`. To są stałe reguły, a nie suwaki pozy.
5. **Płaski rzut w stylu 2D:** każdy widok póz (przód, profil, także 3/4) to rzut siatki, narysowany jak dziś: płaskie wypełnienie, kolor skóry z cieniem odległej strony, obrys tuszem z krawędzi sylwetki (`collectSilhouetteEdges` już jest), wygładzony krzywą. Głowa, twarz i włosy zostają rysunkami 2D, przypiętymi do stawu szyi (przód albo profil, zależnie od obrotu głowy).

**Różnica wobec dziś:** zamiast trzech osobnych rysunków każdej pozy jest jedno ciało i jeden zestaw kątów, a każdy widok jest jego rzutem. Nowa poza = jeden wiersz kątów w `POSES`, bez kodu rysującego. Przód i profil tej samej pozy zawsze opisują to samo ciało, a zasłanianie (głowa przed piersiami) wynika z głębokości.

### 7.3. Szczerze o jakości płaskiego rzutu
- **Stanie z przodu i z profilu:** bez zmian. Te rysunki zostają dzisiejszymi rysunkami 2D (i są źródłem `M`). Rzut potrzebny jest tylko w pozach.
- **Pozy:** sylwetka, proporcje i zasłanianie będą poprawne i spójne między widokami, czego dzisiejsze rysunki nie dają. Jakość konturu zależy od gęstości siatki i wygładzenia obrysu; przy wielkości kukły w edytorze i w scenkach jest to do osiągnięcia.
- **Ryzyka:** (1) mocne zgięcia (kucanie: biodro 108°, kolano 148°) przy zwykłym skórowaniu zapadają się albo skręcają; poprawki z punktu 4 trzeba dostroić i to jest najtrudniejszy etap. (2) Rzut nie ma „rysowniczych” uproszczeń, które dziś są w czworaka z przodu (np. pierś pokazana jak na stojąco); będzie wyglądał jak prawdziwe ciało z tego kąta. (3) Twarz i włosy z rzutu byłyby gorsze, dlatego zostają z 2D.
- **Wniosek:** do scenek dialogowych z ciałem w pozie rzut wystarczy, jeśli etap 4 się uda; twarze i stojące postacie zostają rysunkami 2D. To zmienia decyzję z 17.12 (pozy 2D nie z rzutu 3D); Arek ją zmienił (wyżej).

### 7.4. Co to zmienia w planie
- **M4b** zostaje bez zmian (suwaki piersi na postaci stojącej), może iść równolegle.
- **M5** (stawy i wagi) staje się etapami P1 i P3 niżej; widok „Konstrukcja” jest opcjonalny.
- **T1, T2, T5** łączą się w P2 (jedna siatka ciała ze stacji `M`), **T3 i T4** w P3–P4. Osobne pozy 3D znikają: kukła 3D i widoki 2D póz to ta sama siatka.
- **Do usunięcia na końcu:** gałęzie póz w `renderProfileUnified` i `renderMannequinFront`, `PROFILE_POSE_FIX`, `BUTT_GAIN`, `POSE_3D_FIX`, `dorsal`, `cheekSpec`, `pathAt`, osobne siatki piersi, `hipFit`.

### 7.5. Etapy (małe, każdy z jednym kryterium)

| Etap | Zakres | Kryterium ukończenia |
|---|---|---|
| P1 ✓ | Szkielet ze stawami z `M` (`M.szkielet`) i jedna tabela `POSES` (same kąty, `MODEL_CIALA.POSES` w `model-ciala.js`; test `tools/test-szkielet.js`). Rysunki jeszcze po staremu. | Test `node`: w staniu stawy pokrywają się z dzisiejszymi (`yK`, `yAnk`, biodra, barki) do 0,5 px; wszystkie pozy dają skończone położenia stawów. Bez zrzutu. |
| P2 ✓ | Jedna siatka ciała w staniu ze stacji `M` (tułów, nogi, ręce, piersi, pośladki w skórze). | Test: rzut siatki z przodu i z boku w staniu różni się od obrysu 2D najwyżej o 1 px dla 4 postaci wzorcowych. Jeden zrzut. Zrobione bez zrzutu (`siatka-ciala.js`, `node tools/test-siatka.js`): tułów ≤ 0,84 px, piersi 0,14, nogi 0,5, ręce 0,2. Ręce i nogi porównane ze wzorami rysunków 2D (nie z rysunkiem narysowanym), stopy, dłonie i głowa jeszcze bez siatki. |
| P3 ✓ | Wagi automatyczne i zwykłe skórowanie (bez poprawek). | Test: w staniu siatka po skórowaniu = siatka spoczynkowa; suma wag 1; każda poza bez `NaN`. Zrzut 3 póz (stanie, kucanie, czworaka) z boku. Zrobione testem bez zrzutu (`S.skoruj(poza)`, wagi = gładkie przejście w strefie ±R wokół stawu, liniowe skórowanie z najkrótszym obrotem kości). |
| P4 | Poprawki automatyczne: objętość przy biodrze i kolanie, fałd pachwiny, pośladek, grawitacja piersi. | Arek akceptuje kucanie i czworaka z przodu, z boku i z tyłu w porównaniu z kartą 360°. Test: objętość tułowia w pozach różni się od stania najwyżej o 5%. P4a (Kucanie, profil i przód): `poza-z-siatki.js`, skórowanie kwaternionami, fałd pachwiny (dół tułowia przechodzi na uda), opad piersi, dłonie na kolanach (IK), stopy pod kolanami, szczeliny zalane skórą, płaski raster z obrysem tuszem i głowa 2D. Kucanie w `POSES`: biodro 118, kolano 160. Inne pozy po staremu. Czeka na ocenę Arka. |
| P5 | Płaski rzut w stylu 2D (wypełnienie, cień, obrys tuszem, głowa 2D na stawie szyi) jako widok póz w `suwaki.html`, obok starego rysunku. | Arek akceptuje porównanie stary/nowy dla 4 postaci w 3 pozach. |
| P6 | Przełączenie póz na rzut i usunięcie starych gałęzi i łatek (lista w 7.4). | `grep` nie znajduje usuniętych nazw; `node tools/test-model-ciala.js` przechodzi; konsola bez błędów; zrzut wszystkich póz. |

P1 i P2 nie zmieniają wyglądu, więc są tanie (bez oceny Arka). Ocena Arka potrzebna jest dopiero przy P4 i P5.

## 7.6. Zmiana metody póz po P4a (17.12, wieczór)

**Ocena Arka (17.12, 23:05):** kucanie z siatki (P4a, PR 62) jest nieczytelne, „losowy zbiór kształtów”; PR 62 jest wycofywany. Do tego pośladek w profilu na stojąco ma kanciasty dół. Wzorzec: kobieta kucająca z profilu (rysunek z obrysem tuszem: udo poziomo przed tułowiem, łydka pionowo za udem, okrągły pośladek nad piętami, pierś oparta o udo, ręka przez kolano) oraz karta 360°.

**Co poszło źle:** skórowana siatka przy zgięciach 118° w biodrze i 160° w kolanie zgniata się i przenika, a obrys tuszem z rastra rysuje każdą fałdę i szczelinę. Wychodzi plama bez części, które oko rozpoznaje (udo, łydka, pośladek). Zostaje to, co zadziałało: `M`, szkielet z P1 (`M.szkielet`) i jedna tabela `POSES`. Odpada: rzut siatki jako rysunek (punkty 4 i 5 w 7.2, etapy P4–P5 w obecnej formie).

### Nowa droga: części ciała jako gładkie kształty na stawach
1. **Każda część to jeden zamknięty, gładki kształt 2D:** tułów (klatka z miednicą), pośladek, pierś, udo, łydka, stopa, ramię, przedramię, dłoń, szyja. Kształt części bierze szerokości z `M` (stacje uda, łydki, ramienia; pośladek z `M.butt`, pierś z `M.piersi`), więc suwaki wyglądu działają jak dziś i niczego nie ustawia się dla pozy.
2. **Osadzenie na szkielecie:** każda część wisi na swojej kości z P1 i obraca się z nią. Gdy kość idzie w stronę oka (udo w kucaniu z przodu), część skraca się według kąta kości, a jej koniec przechodzi w przekrój (owal o szerokości z `M`).
3. **Kolejność zasłaniania z głębokości stawów:** dalsza ręka i noga, tułów, pośladek, pierś, bliższe udo, bliższa łydka, bliższa ręka; kolejność liczona z głębokości środka kości w danej pozie, nie wpisywana dla pozy.
4. **Gładkie łączenia:** na każdym stawie okrągły „kapsel” o promieniu stawu z `M`, a obrys rysowany sposobem „kreska pod spodem”: najpierw grube kreski wszystkich części, potem wszystkie wypełnienia. Zewnętrzny obrys wychodzi jeden i ciągły, bez kresek w środku ciała. Kreska wewnętrzna zostaje tylko tam, gdzie część leży wyraźnie przed inną (udo przed brzuchem, ręka przed udem), tak jak we wzorcu.
5. **Kilka stałych reguł zależnych od kątów** (wspólne dla wszystkich póz i postaci): pośladek przy zgiętym biodrze obraca się z miednicą i zaokrągla w stronę pięt; pierś przy pochylonym tułowiu opada i może oprzeć się o udo; brzuch przy mocno zgiętym biodrze chowa się za udem. Głowa, twarz i włosy jak dziś, z 2D, na stawie szyi.

To jest zwykła metoda animacji wycinankowej („rig 2D”): nie liczy prawdziwej powierzchni, tylko układa czytelne części. Ten sam sposób daje przód i profil.

### Czego ta metoda nie zagwarantuje (szczerze)
- **Anatomicznej ciągłości na mocnych zgięciach.** W pachwinie i pod kolanem dwa kształty nachodzą na siebie; przy zgięciu 120–160° mogą powstać wcięcia albo zgrubienia. Reguły z punktu 5 to łagodzą, ale wynik nie dorówna rysunkowi ręcznemu z wzorca w każdym szczególe.
- **Ugniatania miękkich części.** Pośladek nie spłaszczy się na piętach, brzuch nie zrobi fałdy, chyba że dopiszemy osobną regułę.
- **Widoków skośnych (3/4).** Dobrze wychodzą przód, profil i tył; widok pod kątem będzie uproszczony.
- **Zgodności z kukłą 3D.** Kukła 3D zostaje osobnym widokiem i nie wynika z tych rysunków.
- Plus: każda część zawsze wygląda jak ta część, więc rysunek nie rozpadnie się na „losowe kształty”.

### Etapy

| Etap | Zakres | Kryterium ukończenia |
|---|---|---|
| L0 | Kanciasty dół pośladka w profilu na stojąco (rysunek 2D, niezależnie od póz). | Obrys tyłu od krzyża do uda bez załamania: kąt między sąsiednimi odcinkami najwyżej 12° dla 4 postaci wzorcowych; zrzut przed/po. |
| L1 | Części jako kształty na szkielecie, **tylko profil**: stanie i kucanie, obok obecnego rysunku. | Stanie z części różni się od obecnego profilu najwyżej o 1,5 px (poza kapslami stawów); Arek akceptuje kucanie z profilu obok wzorca kobiety kucającej. |
| L2 | Ten sam układ z przodu i z tyłu (skrót kości, przekrój na końcu) dla kucania i czworaka. | Arek akceptuje kucanie i czworaka z przodu w porównaniu z kartą 360°; głowa nie zlewa się z piersiami (kolejność zasłaniania z testu). |
| L3 | Pozostałe pozy z tabeli `POSES`, przełączenie i usunięcie starych gałęzi póz (lista z 7.4) oraz `poza-z-siatki.js`. | Wszystkie pozy z części; `grep` nie znajduje usuniętych nazw; testy `node` przechodzą; konsola bez błędów; jeden zrzut wszystkich póz. |

`siatka-ciala.js` (P2, P3) zostaje dla kukły 3D, ale rysunki 2D jej nie używają.
