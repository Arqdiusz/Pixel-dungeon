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

Tak, pod jednym warunkiem: **model 2D opisuje ciało w staniu, w trzech widokach i w przekrojach, a nie rysunki póz.** Wtedy 2D i 3D to nie dwa byty, tylko jeden model: 2D jest jego „rysunkiem technicznym” (przód, profil, tył, przekroje z góry), a 3D tę samą powierzchnię zgina szkieletem. Póz nie rysujemy już w 2D osobno.

**Decyzja Arka (17.12):** 2D pokazuje tylko ciało w staniu; pozy robi szkielet 3D, a później rysunki póz w 2D zostaną zastąpione płaskim rzutem kukły 3D (etap T6). Do tego czasu stare rysunki póz w 2D zostają, ale ich już nie poprawiamy.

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
- Wszystkie obecne suwaki biustu i 19 kształtów zostają (kształty to dalej ustawienia suwaków). Dochodzą najwyżej: „Miękkość” (`bustSoft`, jak bardzo pierś reaguje na pozę) i ewentualnie „Szerokość podstawy” oddzielona od szerokości piersi.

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
| M1 | `model-ciala.js`: stacje z 8 promieniami z obecnych funkcji, bez zmian wyglądu. Test: obrys z przodu i z boku z `M` pokrywa się z obecnym. | `model-ciala.js` (nowy), `suwaki.html` (dołączenie skryptu) | — |
| M2 | Widok „Konstrukcja” w `suwaki.html`: przód, profil, tył i 3 przekroje z góry (klatka, talia, biodra), sam obrys z `M`. | `suwaki.html` | M1 |
| M3 | Pośladki jako dwa płaty w `M` + 8 nowych suwaków + widok z tyłu. Stare zapisy JSON bez zmian wyglądu. | `model-ciala.js`, `suwaki.html` | M2 |
| M4 | Piersi jako podstawa na klatce + objętość w `M`; obrys piersi w 2D z `M`. Stare suwaki i kształty działają. | `model-ciala.js`, `engine.js` (tylko odczyt piersi z `M`) | M2 |
| M5 | Stawy i wagi w `M`, pokazane w widoku „Konstrukcja”. | `model-ciala.js`, `suwaki.html` | M3, M4 |

M3 i M4 są niezależne, mogą iść równolegle.

**Część 3D (po akceptacji 2D):**

| Etap | Zakres | Pliki | Zależy od |
|---|---|---|---|
| T1 | Tułów w staniu ze stacji `M` (pierścienie z 8 promieni), stare pozy jeszcze po staremu. | `kukla3d-torso.js` | M1 |
| T2 | Pośladki i piersi w skórze tułowia (stojąca), bez osobnych siatek. | `kukla3d-torso.js`, `kukla3d-bust.js` | M3, M4, T1 |
| T3 | Zginanie wagami w pozach; usunięcie `pathAt`, `dorsal`, `cheekSpec`. | `kukla3d-torso.js` | M5, T2 |
| T4 | Poprawki pozy: grawitacja piersi, pośladek przy siedzeniu i klęczeniu. | `kukla3d-torso.js` | T3 |
| T5 | Udo jako przedłużenie stacji miednicy (bez `hipFit`). | `kukla3d-limbs.js` | T3 |
| T6 | Pozy w 2D jako płaski rzut kukły 3D (zamiast `renderProfileUnified` / `renderMannequinFront` dla póz); usunięcie `buttCorrect` / `lumbarCorrect`. | `suwaki.html`, `engine.js` | T4 |

Każdy wątek czyta tylko ten dokument, swój wiersz i podane pliki.
