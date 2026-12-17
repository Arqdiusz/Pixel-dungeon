# POPRAWKI-CIALA: wygląd ciała kukły 3D według arkuszy 360°

Analiza z 17.12.2026, **bez zmian w kodzie**. Zastępuje listę 7 punktów z `POPRAWKI-POZ.md` (PR 36): to, co z niej nadal aktualne, jest tu przeniesione i rozszerzone.

Podstawa porównania:
- Kukła zbudowana z `main` + PR 37 (stopa i kolano) + PR 38 (bez kreski na grzbiecie), jakość siatki ×3, 8 kątów (0°, 45°, 90°, 135°, 180°, 225°, 270°, 315°), pozy `stoi`, `kucanie`, `czworaka` oraz `schylanie`.
- Zrzut Arka „profil: przed | po” z zaznaczeniem na czerwono (Bogna i Jagna, Na czworaka i Pochylenie).
- Cztery arkusze obrotu 360° od Arka („modele”): **gruba – średni biust**, **gruba – duży biust**, **chuda – duży biust**, **chuda – normalny biust**. W każdym są trzy rzędy: I. na stojąco, II. kucająca, III. na czworaka.

Zrzuty porównawcze (góra wzór, dół kukła) są w plikach projektu, w folderze `kukla3d-cialo/`:
`bogna-vs-gruba-sredni.png`, `jagna-vs-chuda-normalny.png`, `malgorzata-vs-gruba-duzy.png`, zbliżenia `bogna-zblizenie-*.png`, `jagna-zblizenie-*.png`, `bogna-stoi-zblizenie.png`.

## Która postać do którego arkusza

| Postać w kukle | Najbliższy arkusz | Uwagi |
|---|---|---|
| Jagna | chuda – normalny biust | główny wzorzec dla szczupłej sylwetki |
| Jagna z biustem ok. 0,9 | chuda – duży biust | do sprawdzania piersi (krok K9) |
| Bogna | gruba – średni biust | główny wzorzec dla pełnej sylwetki |
| Małgorzata | gruba – duży biust | najcięższy przypadek, do kroku K11 |

Arkusze nie mają pozy **Pochylenie** (`schylanie`) ani siedzenia i klęczenia. Dla Pochylenia bierzemy zasady tułowia z rzędu III (na czworaka), bo tułów jest tak samo poziomy, a różnią się tylko nogi.

## Co Arek zaznaczył na czerwono i skąd to się bierze

Na czworaka i w Pochyleniu tułów od łopatek do kolan jest jedną bryłą bez kształtu:
- najwyższy punkt pleców to garb w połowie grzbietu, a nie pośladek; nie ma dołka w krzyżu,
- nie ma talii ani z boku, ani z góry,
- brzuch przechodzi prosto w przód uda, bez fałdu w pachwinie,
- pośladek to worek, który ciągnie się prawie do kolana; udo nie jest widoczne jako osobna bryła,
- od tyłu (180°) pośladek wygląda jak odwrócony trójkąt (tarcza), a spod niego wystają kolana jak kule.

Na arkuszach (rząd III, 90° i 270°) jest odwrotnie: grzbiet prawie poziomy, lekko wklęsły w lędźwiach, najwyższy punkt tyłu to pośladek tuż nad biodrem, potem łuk w dół do pionowego uda z wyraźnym fałdem pod pośladkiem; brzuch zwisa między klatką a udem i kończy się fałdem w pachwinie.

Przyczyna (sprawdzona w kodzie, nie tylko na zrzutach), dwie główne rzeczy:
1. **Tułów to stojąca sylwetka 2D obrócona prawie w całości.** `buildSkeleton` w `kukla3d-torso.js` buduje kręgosłup z 17 węzłów, ale kąt idzie tylko od `tp·0,88` przy kroczu do `tp` u góry, czyli kręgosłup jest prawie prosty. Przekroje bierze `sectionAt` z `torsoWidthAt`, `torsoFrontAt` i `torsoBackAt` sylwetki **stojącej**. Kopuła pośladka z `torsoBackAt` leży więc na krzyżu i po obrocie o 88° staje się garbem na górze grzbietu (`keep` zdejmuje z niej tylko 30%).
2. **Pośladek to rura doklejona pod kroczem, która skręca w stronę kolan.** Pierścienie `extRings` idą po krzywej `pathAt` od krocza w kierunku osi ud (`P2b` leży na linii biodro–kolano), a `extDrop` rośnie przy pochyleniu do 2,1 raza. Dlatego pośladek „spływa” po udzie i zakrywa je aż do kolana.

Tego nie da się naprawić jedną stałą. Trzeba po kolei: rozdzielić kręgosłup na odcinki, zmienić przekroje w pochyleniu, przypiąć pośladek do miednicy, a potem dopracować styk tułów–udo. To są kroki K2–K5 poniżej.

## Decyzje Arka

**D1. Ułożenie ciała w pozach różni się od arkuszy.** To nie jest wada kształtu, tylko kątów stawów, ale bez tego porównanie z arkuszem zawsze będzie wyglądać źle.
- Na czworaka, arkusz: ręce proste i pionowe pod barkami, barki trochę wyżej niż biodra, głowa uniesiona, patrzy w przód, uda pionowo. Kukła: łokcie ugięte, barki niżej niż biodra, głowa opuszczona prawie do ziemi (`tp` 88, `gp` −68).
- Kucanie, arkusz: kolana szeroko na boki (uda pod ok. 40° od osi), przedramiona oparte na kolanach, pośladek nisko, tuż nad piętami. Kukła: kolana prawie do przodu (`hipB` 22), ręce zwisają do podłogi.
- **Decyzja Arka (17.12.2026):** kąty jak na arkuszach, **tylko w kukle 3D** (nadpisanie w `resolvePoseSafe` w `kukla3d-torso.js`). `POSES` w `engine.js` i edytor 2D zostają bez zmian.

**D2. Pięty w Kucaniu.** Na arkuszach stopy w kucaniu stoją płasko, pięty na podłodze (najlepiej widać: gruba – średni, kucanie 90°). Po PR 37 kukła ma piętę uniesioną (`FOOT_HEEL_LIFT.kucanie = 26`). **Decyzja Arka (17.12.2026):** zostawić uniesioną piętę jak po PR 37 i ocenić ją jeszcze raz po K1 i K6.

**D3. Pochylenie bez arkusza.** **Decyzja Arka (17.12.2026):** tułów według rzędu III (na czworaka), nogi według sylwetki stojącej (rząd I, 90°).

## Co jest dobre (nie ruszać)

Głowa i włosy w pozach, piersi na stojąco, leżenie na plecach i na boku, stopy i kolana po PR 37 (kształt), gładki grzbiet bez kreski po PR 38.

## Lista kroków

Każdy krok to osobny wątek i osobny PR ze zrzutem przed/po. „Arkusz” mówi, na który wzorzec patrzeć i pod jakimi kątami. „Model AI” to sugestia, którym modelem Claude robić wątek: Opus do zmian w geometrii, Sonnet do drobnych zmian.

### K0. Arkusz porównawczy kukły (narzędzie)
- **Co jest nie tak:** każde sprawdzenie robimy ręcznie, obracając kukłę myszą. Trudno porównać 8 kątów z arkuszem.
- **Kod:** nowy plik `design/edytor-v2/porownanie-360.html` (tylko czyta moduły kukły, niczego w nich nie zmienia). Siatka 8 kątów × 3 pozy jak na arkuszach, wybór postaci, przybliżenie, przycisk „zapisz PNG”. Prototyp tej strony powstał przy tej analizie.
- **Arkusz:** układ kolumn i rzędów jak na wszystkich czterech arkuszach.
- **Sprawdzenie:** strona pokazuje Jagnę, Bognę i Małgorzatę w 24 kadrach bez błędów w konsoli; kadr 90° patrzy w prawo jak na arkuszu.
- **Model AI:** Sonnet.

### K1. Kąty stawów na czworaka i w kucaniu (D1: tylko w kukle)
- **Co jest nie tak:** patrz D1. Na czworaka zgięte łokcie i opuszczona głowa „zwijają” tułów w kulę; w kucaniu kolana zasłaniają brzuch, a pośladek nie ma gdzie się oprzeć.
- **Kod:** `kukla3d-torso.js`, `resolvePoseSafe` (nadpisanie `tp`, `gp`, `armW`, `el`, `hip`, `hipB`, `kn` dla `czworaka` i `kucanie`); dłonie i przedramiona: `makeArm` w `buildSkeleton`.
- **Arkusz:** chuda – normalny biust, rząd III 90° i 0° (ręce, głowa, wysokość barków), rząd II 0° i 180° (rozstaw kolan, przedramiona na kolanach).
- **Sprawdzenie:** profil 90°: linia barki–biodra prawie pozioma, barki nieco wyżej; dłonie pod barkami. Kucanie 0°: kolana szerzej niż barki. Inne pozy bez zmian (porównanie zrzutów 12 póz).
- **Model AI:** Opus.

### K2. Kręgosłup w odcinkach: miednica, lędźwie, klatka (dawny punkt 2, rozszerzony)
- **Co jest nie tak:** garb w połowie grzbietu, brak dołka w krzyżu na czworaka i w Pochyleniu; w kucaniu plecy są proste zamiast lekko zaokrąglone.
- **Kod:** `kukla3d-torso.js`, `buildSkeleton`, pętla budująca `spine` (`ang0`, `angDeg`, `lumbarCorr`). Miednica (od `yC` do `yH`) dostaje własny kąt, lędźwie (`yH` do `yW`) wygięcie: wklęsłe na czworaka i w Pochyleniu, wypukłe w kucaniu; klatka od `yW` w górę prawie sztywna.
- **Arkusz:** chuda – normalny i chuda – duży biust, rząd III 90° i 270° (linia grzbietu), 135° (dołek w krzyżu); rząd II 90° (zaokrąglone plecy).
- **Sprawdzenie:** profil Jagny i Bogny na czworaka: najniższy punkt grzbietu w lędźwiach, najwyższy na pośladku; w kucaniu grzbiet to jeden łagodny łuk. Przypadki z `edytor-v2/przypadki/` się nie pogarszają. Na stojąco bez zmian.
- **Model AI:** Opus.

### K3. Przekrój tułowia w pochyleniu: grzbiet, talia, brzuch
- **Co jest nie tak:** na grzbiecie leży kopuła pośladka ze stojącej sylwetki; z boku i z góry nie ma talii; brzuch u Bogny i Małgorzaty przechodzi w przód uda bez fałdu w pachwinie.
- **Kod:** `kukla3d-torso.js`, `sectionAt` (gałąź `extT === undefined`: `keep`, `bWaistRef`), `ringFromFrame` (`lumbarZone`, `buttZone`, `rzBeff`). Przy pochyleniu tył przekroju od `yW` w dół ma iść po linii grzbietu, nie po kopule; szerokość w talii (`torsoWidthAt(yW)`) ma być widoczna w kadrach 45° i 135°; przód (`rzF`) przy kroczu ma się chować, żeby powstał fałd w pachwinie. Można to rozbić na dwa PR: K3a grzbiet i talia, K3b brzuch.
- **Arkusz:** gruba – średni i gruba – duży biust, rząd III 90° (brzuch zwisa między klatką a udem), 45° i 315° (talia z boku, fałd w pachwinie), 135° i 225° (talia z tyłu); chuda – normalny rząd III 135° (talia u szczupłej).
- **Sprawdzenie:** profil na czworaka i w Pochyleniu: grzbiet bez garbu; widać wcięcie talii w 135°; brzuch kończy się nad udem, między nimi jest kąt, a nie gładka ściana.
- **Model AI:** Opus.

### K4. Pośladek przypięty do miednicy, a nie rura wzdłuż uda (dawny punkt 3)
- **Co jest nie tak:** pośladek ciągnie się po udzie prawie do kolana („worek”), udo nie jest osobną bryłą; od tyłu pośladek to trójkątna tarcza, a nie dwie okrągłe półkule.
- **Kod:** `kukla3d-torso.js`, `extDrop`, `EXT_T`, `pathAt` (punkt `P2b` na osi ud), `sectionAt` (gałąź `extT`, `bent`, `thighBack`), `ringFromFrame` (`sideK2`, `endU`, `roundK`, `gluteShape`). Kopuła ma się kończyć na wysokości ok. 1/4 uda licząc od biodra, a w przekroju mieć dwie półkule z rowkiem.
- **Arkusz:** chuda – normalny biust, rząd III 135°, 180°, 225° (dwie półkule, pod nimi uda z przerwą); gruba – średni biust, rząd III 180° i 90° (pełny pośladek, ale wciąż kończy się wysoko na udzie).
- **Sprawdzenie:** 180° na czworaka: dwie półkule, pod nimi widać oba uda i przerwę między nimi. Profil: od kolana do fałdu pod pośladkiem jest co najmniej połowa długości uda.
- **Model AI:** Opus.

### K5. Styk tułów–udo i fałd pod pośladkiem (dawny punkt 3, część od strony nóg)
- **Co jest nie tak:** na stojąco biodro kończy się poziomym progiem, a nogi zaczynają się od niego jak dwie rury; między udami jest prostokątna dziura zamiast litery V. Od tyłu brak fałdu pod pośladkiem, a rowek zaczyna się w połowie pleców. Na czworaka udo nie ma fałdu, gdzie kończy się pośladek.
- **Kod:** `kukla3d-limbs.js`, `buildLegMesh`: pierwsze pierścienie uda (`hipOverlap`, `thighR0 * 0,90`, `thighR0 * 0,96`) mają wchodzić w tułów i od zewnątrz łączyć się z linią biodra; `kukla3d-torso.js`: najniższe pierścienie `extRings` (fałd) i przód pod kroczem (`frontK`).
- **Arkusz:** wszystkie cztery, rząd I 0° (linia biodro–udo bez progu, V w kroczu) i 180° (fałd pod pośladkiem); rząd III 90° i 180°.
- **Sprawdzenie:** na stojąco 0° i 180° kontur biodra przechodzi w udo bez schodka; widać fałd pod pośladkiem. Czworaka 180°: fałd na granicy pośladek–udo.
- **Model AI:** Opus.

### K6. Kucanie: pośladek nisko nad piętami, uda widoczne (dawny punkt 4, po K1)
- **Co jest nie tak:** pośladek to balon za plecami, który ciągnie się od łopatek do pięt; od tyłu tworzy szeroką poduszkę, a uda wychodzą z jej środka na boki jak kikuty.
- **Kod:** `kukla3d-torso.js`, `extDrop` i `pathAt` przy `pitchK` ≈ 0 i `flexK` ≈ 1, `poseButtK` w `buildSkeleton`, `BUTT_GAIN.kucanie` w `engine.js` (tylko odczyt, chyba że Arek zgodzi się na zmianę w 2D).
- **Arkusz:** chuda – normalny i gruba – średni biust, rząd II 90° (pośladek nisko, za piętami), 135° i 180° (dwie półkule nad stopami, uda rozchodzą się w bok), 0° (uda widoczne z przodu).
- **Sprawdzenie:** profil: pośladek nie wystaje za łopatki; 180°: pośladek kończy się nad piętami, a uda zaczynają się z boku bioder, nie z jego środka.
- **Model AI:** Opus.

### K7. Rowek pośladków i linia kręgosłupa
- **Co jest nie tak:** kreska rowka na stojąco i w kucaniu zaczyna się wysoko (w kucaniu prawie w połowie pleców); na pośladku w Pochyleniu jest pozioma kreska w poprzek góry. Na arkuszach rowek jest krótki, a kręgosłup widać tylko jako delikatną linię na plecach.
- **Kod:** `kukla3d-torso.js`, `cleftTopY`, `cleftRings` i budowa `inkEdges`; rysowanie w `kukla3d-core.js` (`renderMeshes`, `inkEdges`).
- **Arkusz:** wszystkie, rząd I i II 180° (długość rowka, linia kręgosłupa); rząd III 180°.
- **Sprawdzenie:** 180° we wszystkich pozach: rowek od fałdu do ok. połowy wysokości pośladka; brak poziomych kresek.
- **Model AI:** Sonnet.

### K8. Nogi: udo, kolano, łydka bez schodków
- **Co jest nie tak:** u Bogny i Małgorzaty noga to rury z progami przy kolanie i nad kostką; na arkuszach udo zwęża się płynnie do kolana, a łydka ma łagodny brzuchaty kształt.
- **Kod:** `kukla3d-limbs.js`, `buildLegMesh` (stacje: promienie od `thighR0` przez `kn`, `cf` do `an`) i `stationsToRings`.
- **Arkusz:** gruba – duży i gruba – średni biust, rząd I 0°, 90°, 180°; chuda – normalny rząd I 90° (łydka u szczupłej).
- **Sprawdzenie:** na stojąco 0° i 90° kontur nogi bez schodków; kucanie i czworaka bez dziur przy kolanie.
- **Model AI:** Opus. Po K5 (ten sam plik).

### K9. Piersi na czworaka i w Pochyleniu
- **Co jest nie tak:** u Bogny piersi zwisają jak długie walce prawie do podłogi, w Pochyleniu u Jagny jak klocki. Na arkuszach zwisają jak krople, są zaokrąglone i kończą się mniej więcej w połowie wysokości między klatką a podłogą.
- **Kod:** `kukla3d-bust.js`: `gravityPose`, `gravWeight`, `gravDir` i długość zwisu ze `spec.grav`.
- **Arkusz:** chuda – duży biust, rząd III 0°, 45°, 90°; gruba – duży biust, rząd III 0° i 45°; gruba – średni rząd III 0°.
- **Sprawdzenie:** czworaka 0° i 45°: piersi kroplowe, czubek wyraźnie nad podłogą; na stojąco bez zmian.
- **Model AI:** Opus. Może iść równolegle z K2–K8 (osobny plik), ale najlepiej po K1, bo kąt tułowia zmienia zwis.

### K10. Siedzenie i Klęczenie (dawny punkt 6)
- **Co jest nie tak:** bez zmian względem PR 36: na ławie pośladek wystaje jak kula, w klęczeniu jest bulwą za plecami zamiast oprzeć się na piętach.
- **Kod:** `kukla3d-torso.js`, `poseButtK`, `extDrop` dla `lawa` i `kleczy`.
- **Arkusz:** brak tych póz. Rząd II (kucanie) do kształtu pośladka przy zgiętym biodrze, plus rysunki Arka z wątku „Rozpisz poprawki pleców, ud i pośladków”.
- **Sprawdzenie:** profil `lawa` i `kleczy`, Bogna i Jagna.
- **Model AI:** Opus.

### K11. Hamulec dla grubszych postaci (dawny punkt 7, na końcu)
- **Co jest nie tak:** przy dużych `butt`, `thigh`, `buttSag` każda wada z K3–K6 jest wyolbrzymiona (Małgorzata).
- **Kod:** `kukla3d-torso.js`, `buildSkeleton`: `poseButtK` i `corr.buttCorr` (teraz ograniczone tylko do 0,4–2,2).
- **Arkusz:** gruba – duży biust (Małgorzata), wszystkie trzy rzędy, szczególnie III 90° i 180°, II 135°.
- **Sprawdzenie:** pośladek w profilu nie szerszy niż ok. 1,35× udo w pozach ze zgiętym biodrem; Małgorzata wygląda jak arkusz gruba – duży, a nie jak balon; zero `NaN`.
- **Model AI:** Opus.

### K12. Barki i ręce (dopisane na prośbę Arka, na końcu)
- **Co jest nie tak:** ręce to cienkie patyki doklejone do boku tułowia, bez zaokrąglenia barku; na stojąco między ręką a tułowiem widać szczelinę przy barku. Na arkuszach bark jest obły (mięsień naramienny), ramię wyraźnie grubsze od przedramienia, a u grubszych sylwetek pełne.
- **Kod:** `kukla3d-limbs.js`, `buildArmMesh` (pierwsze pierścienie ramienia, promienie `armR`, `foreR`, `wristR`); `kukla3d-torso.js`, górne pierścienie tułowia przy `yS` i `torsoTop` (linia barków); położenie barku `makeArm` w `buildSkeleton`.
- **Arkusz:** gruba – duży i gruba – średni biust, rząd I 0°, 90°, 180°; chuda – normalny rząd I 0° i 45°; rząd III 0° i 90° (ręce proste, podpierające).
- **Sprawdzenie:** na stojąco 0° i 180°: bark obły, bez szczeliny i bez schodka; ramię grubsze niż przedramię; na czworaka ręka łączy się z barkiem bez dziury.
- **Model AI:** Opus. Po K11.

## Kolejność i równoległość

| Krok | Plik | Zależy od | Może iść równolegle z |
|---|---|---|---|
| K0 | nowy `porownanie-360.html` | brak | wszystkie |
| K1 | `kukla3d-torso.js` (`resolvePoseSafe`, `makeArm`) | D1 | K0 |
| K2 | `kukla3d-torso.js` (`buildSkeleton`, kręgosłup) | K1 | K9 |
| K3 | `kukla3d-torso.js` (`sectionAt`, `ringFromFrame`) | K2 | K9 |
| K4 | `kukla3d-torso.js` (`extRings`, `pathAt`) | K3 | K9 |
| K5 | `kukla3d-limbs.js` + dół `extRings` | K4 | K9 |
| K6 | `kukla3d-torso.js` (kucanie) | K4 | K8, K9 |
| K7 | `kukla3d-torso.js` (`inkEdges`), `kukla3d-core.js` | K6 | K8, K9 |
| K8 | `kukla3d-limbs.js` | K5 | K6, K7, K9 |
| K9 | `kukla3d-bust.js` | K1 | K2–K8 |
| K10 | `kukla3d-torso.js` (`lawa`, `kleczy`) | K6 | K8, K9 |
| K11 | `kukla3d-torso.js` (`buildSkeleton`) | K10 | nic |
| K12 | `kukla3d-limbs.js` (`buildArmMesh`), góra tułowia | K11 | nic |

Proponowana kolejność: **K0 → K1 → K2 → K3 → K4 → K5 → K6 → K7 → K10 → K11 → K12**, a obok, gdy jest wolny wątek: **K9** (po K1) i **K8** (po K5).

Zasady kontrolne dla każdego kroku: `node --check` na zmienionych plikach; przegląd 4 postacie × 12 póz bez `NaN`; zrzut przed/po z arkusza porównawczego (K0) dla kątów podanych w kroku; pozy, których krok nie dotyczy, mają wyglądać tak samo jak przed nim.

## Podział na małe wątki (wersja oszczędna)

Na prośbę Arka kroki K0–K12 są rozbite na możliwie małe wątki. Każdy wątek ma czytać tylko swój fragment tego dokumentu, jedną funkcję w kodzie i jeden mały obrazek wzorca.

### Co jest już przygotowane w plikach projektu
- `kukla3d-cialo/wzorce/<krok>.png`: dla każdego wątku tylko potrzebne kadry z arkuszy (2–6 kadrów z podpisem: sylwetka, rząd, kąt). Wątek **nie** otwiera pełnych arkuszy 2720×1530 ani ZIP-a.
- `kukla3d-cialo/narzedzie/_arkusz.html` i `shot.js`: prototyp renderu kukły w zadanych pozach i kątach (do K0 i do zrzutów przed/po). Wątek kopiuje `_arkusz.html` do `design/edytor-v2/` tylko na czas zrzutów i go nie commituje, dopóki K0 nie wejdzie do repo.
- `kukla3d-cialo/*-vs-*.png`: pełne porównania, tylko do wglądu Arka; wątki ich nie potrzebują.

### Zasady oszczędzania dla każdego wątku
1. Przeczytaj z tego pliku tylko sekcję swojego kroku. Kodu nie czytaj w całości: `grep -n` nazwę funkcji i czytaj tylko jej zakres (zwykle 30–120 linii).
2. Obejrzyj tylko swój obrazek z `wzorce/` i zrób najwyżej 2 zrzuty: przed i po, z kątami podanymi w tabeli (jedna postać lub dwie, nie cztery).
3. Sprawdzenie pozostałych póz: zamiast zrzutów skrypt w `node` liczący `NaN` i liczbę ścianek dla 4 postaci × 12 póz. Zrzut innych póz tylko, gdy liczby się zmieniły.
4. Jeden wątek = jeden PR = jedna funkcja. Nie poprawiać „przy okazji” rzeczy z innych kroków.

### Warunek startu
PR 37 i 38 zmieniają `buildSkeleton` (`makeLeg`, `soleBottomY`), `buildTorsoMeshes` (rowek) i `buildLegMesh`. Wątki, które dotykają `kukla3d-torso.js` albo `kukla3d-limbs.js`, startują **dopiero po scaleniu PR 37 i 38** (i najlepiej PR 39, żeby ten dokument był na `main`). PR 36 jest zastąpiony tym dokumentem i można go zamknąć. Przed scaleniem można puścić tylko K0.

### Wątki

| Wątek | Zakres (plik → funkcja) | Wzorzec (`wzorce/`) | Zrzut przed/po | Model AI |
|---|---|---|---|---|
| K0 | nowy `porownanie-360.html` (na bazie prototypu) | żaden | 1 siatka, Jagna | Sonnet |
| K1a Czworaka: kąty | torso → `resolvePoseSafe` (tylko `czworaka`), `makeArm` | `K1a-czworaka-poza` | Jagna 0°, 90° | Sonnet |
| K1b Kucanie: kąty | torso → `resolvePoseSafe` (tylko `kucanie`), `makeArm` | `K1b-kucanie-poza` | Jagna 0°, 90°, 180° | Sonnet |
| K2a Dołek w krzyżu | torso → `buildSkeleton`, pętla `spine` (czworaka, schylanie) | `K2a-krzyz-czworaka` | Jagna 90°, 135° | Opus |
| K2b Plecy w kucaniu | torso → `buildSkeleton`, pętla `spine` (kucanie) | `K2b-plecy-kucanie` | Bogna 90° | Opus |
| K3a Grzbiet bez garbu | torso → `sectionAt` (gałąź bez `extT`: `keep`, `bWaistRef`) | `K3a-grzbiet` | Bogna, Jagna 90° | Opus |
| K3b Talia | torso → `sectionAt` (`rx` przy pochyleniu) | `K3b-talia` | Jagna 45°, 135° | Opus |
| K3c Brzuch i pachwina | torso → `sectionAt` (`rzF`), `ringFromFrame` (`frontK`) | `K3c-brzuch-pachwina` | Bogna 90°, 45° | Opus |
| K4a Długość pośladka | torso → `extDrop`, `pathAt` | `K4a-dlugosc-posladka` | Jagna, Bogna 90° | Opus |
| K4b Dwie półkule | torso → `ringFromFrame` (`gluteShape`, `sideK2`, `roundK`) | `K4b-dwie-polkule` | Jagna 180°, 225° | Opus |
| K5a Biodro–udo na stojąco | limbs → `buildLegMesh`, pierwsze 2 stacje uda | `K5a-biodro-udo-stoi` | Bogna 0°, 180° | Opus |
| K5b Fałd pod pośladkiem | torso → najniższe pierścienie `extRings` | `K5b-fald-posladek` | Jagna 180° stoi, 90° czworaka | Opus |
| K6 Kucanie: pośladek | torso → `extDrop`/`pathAt` przy `pitchK` ≈ 0, `poseButtK` | `K6-kucanie-posladek` | Jagna, Bogna 90°, 180° | Opus |
| K7 Rowek | torso → `cleftTopY`, `inkEdges` | `K7-rowek` | Jagna 180° (3 pozy) | Sonnet |
| K8a Kolano bez schodka | limbs → `buildLegMesh` (stacje kolana) | `K8-nogi` | Małgorzata 0°, 90° | Opus |
| K8b Łydka i kostka | limbs → `buildLegMesh` (stacje łydki) | `K8-nogi` | Małgorzata 90° | Sonnet |
| K9a Piersi na czworaka | bust → `gravityPose`, `gravWeight`, `gravDir` | `K9-piersi-czworaka` | Bogna 0°, 45° | Opus |
| K9b Piersi w Pochyleniu | bust → to samo, poza `schylanie` | `K9-piersi-czworaka` | Jagna, Bogna 90° | Sonnet |
| K10a Siedzenie | torso → `poseButtK`/`extDrop` dla `lawa` | `K10-siedzenie-kleczenie` | Bogna 90° | Opus |
| K10b Klęczenie | torso → to samo dla `kleczy` | `K10-siedzenie-kleczenie` | Bogna 90° | Opus |
| K11 Hamulec grubych | torso → `buildSkeleton` (`poseButtK`, `buttCorr`) | `K11-grube` | Małgorzata 90°, 180° | Opus |
| K12a Bark | torso → górne pierścienie (`yS`, `torsoTop`); limbs → pierwsze stacje `buildArmMesh` | `K12-barki-rece` | Bogna 0°, 180° | Opus |
| K12b Grubość ręki | limbs → `buildArmMesh` (`armR`, `foreR`, `wristR`) | `K12-barki-rece` | Małgorzata 0°, 90° | Sonnet |

### Trzy tory, które mogą iść równolegle

Wątki w jednym torze idą **po kolei** (ten sam plik, często ta sama funkcja; następny startuje po scaleniu poprzedniego). Tory między sobą nie kolidują.

- **Tor N (nowy plik):** K0. Może iść od razu, nawet przed scaleniem PR 37 i 38.
- **Tor T (`kukla3d-torso.js`):** K1a → K1b → K2a → K2b → K3a → K3b → K3c → K4a → K4b → K5b → K6 → K7 → K10a → K10b → K11 → K12a.
- **Tor L (`kukla3d-limbs.js`):** K5a → K8a → K8b → K12b. K5a może ruszyć razem z K1a (tylko stanie, inna funkcja). K12b dopiero po K12a (styk barku).
- **Tor B (`kukla3d-bust.js`):** K9a → K9b, po scaleniu K1a (K9b po K1a i K2a, bo kąt tułowia w Pochyleniu zmienia zwis).

Uwaga: K12a dotyka dwóch plików, więc idzie, gdy tor L jest wolny (po K8b).

### Gotowa kolejność puszczania
1. Teraz: **K0**.
2. Po scaleniu PR 37, 38, 39: **K1a** (tor T) i **K5a** (tor L) równolegle.
3. Po K1a: **K1b** (T) i **K9a** (B).
4. Dalej tor T po jednym wątku naraz według listy; tor L: K8a, K8b, gdy K5a jest scalony; tor B: K9b po K2a.
5. Na końcu: K11 → K12a → K12b.
