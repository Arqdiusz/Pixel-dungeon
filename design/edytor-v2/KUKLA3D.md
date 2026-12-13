# KUKLA3D — Kontrakt modułów 3D (`design/edytor-v2/`)

> Dokument kontraktu dla Fali 2 (`kukla3d-torso.js`, `kukla3d-limbs.js`, `kukla3d-bust.js`, `kukla3d-head.js`) oraz Fali 3 (`kukla3d-core.js`).
> Wszystkie wymiary pochodzą 1:1 z `window.EdytorV2.buildBody(C)` i `resolvePose(rig, poseKey)`.

---

## 1. Zależności z `window.EdytorV2` (`engine.js`)

- `EdytorV2.buildBody(C)` → `rig`:
  - Pion 2D (`y2d` w dół, `grd = 278`, `torsoTop = 94`): `grd`, `torsoTop`, `yS`, `yA`, `yW`, `yBel`, `yH`, `yButt`, `yC`, `yK`, `yAnk`, `bh`, `headCY`, `headH`, `headW`, `neckLen`, `nw`.
  - Proporcje i korekty: `C`, `P`, `fem`, `sc`, `hs`, `sh`, `ch`, `wa`, `hp`, `bel`, `belSag`, `butt`, `buttCorrect`, `lumbarCorrect`, `poseJoints`.
  - Kończyny: `gap`, `thighR0`, `kn`, `cf`, `an`, `footLen`, `armR`, `foreR`, `wristR`, `handW`, `shX`, `shY`, `handRestX`, `armLen`.
  - Biust: `bust`, `bustDroop`, `bustWidth`, `bustFullTop`, `bustProj`, `bustSpread`, `bustBell`, `bustAsym`, `bustRotL`, `bustRotR`, `bustHook`, `bustCone`, `bustNippleStyle`, `bustNippleSize`, `bustNippleOffsetX`, `bustBaseY`, `bustY`.
  - Przekroje 2D: `torsoWidthAt(y2d)`, `torsoFrontAt(y2d)`, `torsoBackAt(y2d, buttK = 1)`.
- `EdytorV2.resolvePose(rig, poseKey)` → `P0`: `{ n, tp, gp, armW: [L,R], armB: [L,R], el: [L,R], hip: [L,R], hipB: [L,R], kn: [L,R], ank: [L,R], bench?, airLift? }`.
  - Indeks `0` = **lewa strona** (`sideK = -1`, `X < 0`), indeks `1` = **prawa strona** (`sideK = +1`, `X > 0`).
- `EdytorV2.computeBreastSpec(rig, sideK)` → `{ sz, droop, fullTop, bell, width, projMul, spread, rotDeg, hook, cone, grav, yTopOffset, span, yBotOffset, yFoldOffset, apexT, yApexOffset, proj, halfW, centerSep }`.
- Pomocniki: `EdytorV2.corrK(c, gUp, gDn)`, `EdytorV2.BUTT_GAIN`, `EdytorV2.lerp`, `EdytorV2.clamp`, `EdytorV2.sstep`, `EdytorV2.dome`, `EdytorV2.shadeHex`, `EdytorV2.POSES`.
- Uwaga o głowie: w `engine.js` nie ma `HEAD_VARIANTS` — warianty głowy wynikają z `rig.C.face` (`jaw`, `chinW`, `doubleChin`, `noseLen`, `eyeCol`, `lipCol`), `rig.C.look` (`skin`, `hair`, `style`: `'short'|'long'|'wavy'|'bun'|'braid'|'bald'`, `beard`: `'full'`), `rig.headW`, `rig.headH`, `rig.headCY`, `rig.fem`, `rig.bel`.

---

## 2. Układ współrzędnych 3D

Prawoskrętny układ kartezjański, **1 jednostka = 1 px modelu 2D** (przed skalą wzrostu `rig.sc`):

- **`X`**: lewo (`−`) / prawo (`+`) patrząc na postać z przodu: `x3d = x2d - 100`.
- **`Y`**: dół (`−`) / góra (`+`) względem podłoża `rig.grd`: `y3d = rig.grd - y2d` (stopy na podłożu mają `y3d ≈ 0`, głowa `y3d > 0`).
- **`Z`**: tył (`−`) / przód (`+`): `z3d > 0` to przód (twarz, piersi, palce stóp), `z3d < 0` to tył (plecy, pośladek, łydka, tylne włosy). W 2D Profilu `z3d` odpowiada `x2d - 100`.
- **Skala wzrostu (`rig.sc`)**: moduły Fali 2 budują siatki w skali `1.0` (bez mnożenia przez `rig.sc`). Całą scenę wokół `(0, 0, 0)` skaluje wyłącznie `kukla3d-core.js` przy rzutowaniu.

---

## 3. Format siatki (`Mesh`) i `window.Kukla3D`

Każdy builder zwraca tablicę obiektów `Mesh`:

```js
{
  part: 'torso',               // nazwa części (np. 'torso', 'armL', 'armR', 'legL', 'legR', 'bustL', 'bustR', 'head', 'hair', 'bench')
  color: '#e6b894',            // bazowy kolor wypełnienia (#rrggbb)
  stroke: '#221c16',           // opcjonalny obrys krawędzi (domyślnie '#221c16' lub null/false bez obrysu)
  verts: [[x, y, z], ...],     // wierzchołki w przestrzeni świata 3D (przed rig.sc)
  faces: [[i0, i1, i2, ...], ...], // trójkąty (3 indeksy) lub wypukłe wielokąty (4+ indeksy); nawijanie CCW patrząc Z ZEWNĄTRZ bryły
  flat: false,                 // opcjonalnie true = bez cieniowania kierunkowego (np. białko oka, źrenica, sutek, ławeczka)
  doubleSided: false,          // opcjonalnie true = wyłącz back-face culling (np. płaskie pasma włosów, detale)
  zBias: 0,                    // opcjonalnie: przesunięcie głębokości w sortowaniu malarskim; DODATNIE (+) = bliżej kamery / na wierzchu (np. sutek +0.6, oko +0.4)
  opacity: 1                   // opcjonalnie 0..1 (domyślnie 1)
}
```

Zasady geometrii dla `kukla3d-core.js`:
- Ścianki zamkniętych brył muszą mieć spójne nawijanie **CCW od zewnątrz** (normalna `(v1 - v0) × (v2 - v0)` skierowana na zewnątrz) — na tej podstawie renderer liczy cieniowanie i culling.
- Ścianki `faces` powinny być płaskie lub blisko płaskich (dla przekrojów eliptycznych zalecane czworokąty lub trójkąty przy czubkach/biegunach).
- `kukla3d-core.js` rejestruje na `window.Kukla3D` renderer (`render(container, rig, poseKey, camOpts)`, obrót myszą `yaw`/`pitch`, sortowanie ścianek z uwzględnieniem `zBias`, rysowanie do `<svg>` lub `<canvas>`).

---

## 4. Szkielet, rotacje i kotwice (`buildSkeleton`)

`kukla3d-torso.js` udostępnia `Kukla3D.buildSkeleton(rig, poseKey)` — jedno wspólne źródło pozycji i osi dla wszystkich modułów Fali 2.

### Konwencja kątów (identyczna jak w `engine.js`)
- **Tułów (`angDeg`, `P0.tp`)**: kąt w płaszczyźnie YZ względem pionu w górę (`+Y`). `0°` = pionowo, `+` = pochylenie w przód (`+Z`).
  - `up = [0, cos(a), sin(a)]`, `fwd = [0, -sin(a), cos(a)]`, `right = [1, 0, 0]` (`right × up === fwd`).
- **Głowa (`headAngDeg = topSpineAng + P0.gp`)**: ten sam układ co tułów (`+` = skłon w przód/dół, `-` = odchylenie w górę przy pochyleniu tułowia).
- **Nogi (`hip`, `hipB`, `kn`, `ank`)**:
  - `tA = P0.hip[idx]`: `0°` = udo pionowo w dół (`-Y`), `+` = udo w przód (`+Z`).
  - `openB = P0.hipB[idx]`: `+` = odwiedzenie na zewnątrz w stronę `sideK * X`.
  - `kA = tA - P0.kn[idx]`: `kn > 0` zgina kolano w tył (`-Z`).
  - `ank = P0.ank[idx]`: zgięcie stopy wokół osi `X` względem położenia prostopadłego do goleni.
- **Ręce (`armW`, `armB`, `el`)** — kąty w układzie **świata**:
  - `uA = P0.armW[idx]`: `0°` = zwisa pionowo w dół (`-Y`), `+` = w przód (`+Z`), `-` = w tył (`-Z`).
  - `bA = P0.armB[idx]`: `+` = odwiedzenie na bok (`sideK * X`).
  - `eA = uA + P0.el[idx]`: `el > 0` zgina łokieć w przód (`+Z`).

### Obiekt `skel` zwracany przez `Kukla3D.buildSkeleton(rig, poseKey)`

```js
{
  rig, poseKey, P0, isAllFours,
  skin, farSkin, poseButtK,
  spine: [ { pos: [x,y,z], srcY, angDeg, up, fwd, right }, ... ], // 17 węzłów od yC do torsoTop (po uziemieniu)
  anchors: {
    pelvis:     { pos, up, fwd, right, angDeg },
    waist:      { pos, up, fwd, right, angDeg },
    chest:      { pos, up, fwd, right, angDeg, srcY, frontDepth },
    neckBase:   { pos, up, fwd, right, angDeg },
    headCenter: { pos, up, fwd, right, angDeg, hairBackAngDeg },
    shoulderL:  { pos, up, fwd, right },   // sideK = -1 (X < 0)
    shoulderR:  { pos, up, fwd, right },   // sideK = +1 (X > 0)
    elbowL:     { pos, dir, sideK: -1 },
    elbowR:     { pos, dir, sideK: +1 },
    wristL:     { pos, dir, flatHand, sideK: -1 },
    wristR:     { pos, dir, flatHand, sideK: +1 },
    hipL:       { pos, sideK: -1 },
    hipR:       { pos, sideK: +1 },
    kneeL:      { pos, sideK: -1 },
    kneeR:      { pos, sideK: +1 },
    ankleL:     { pos, footDirDeg, sideK: -1 },
    ankleR:     { pos, footDirDeg, sideK: +1 },
    bustBaseL:  { pos, chestOrigin, right, up, fwd, sideK: -1, frontDepth, isGravity, maxOuterHalfW },
    bustBaseR:  { pos, chestOrigin, right, up, fwd, sideK: +1, frontDepth, isGravity, maxOuterHalfW }
  },
  groundShiftY,   // zastosowane przesunięcie w +Y (uziemienie stóp na y = 0 + airLift)
  airLift,
  bench,          // null lub { yTop, zBack, zFront, halfW } dla poseKey === 'lawa'
  localToWorld(anchor, lx, ly, lz), // [x,y,z] = anchor.pos + right*lx + up*ly + fwd*lz
  spineAt(y2d)    // interpolowany węzeł kręgosłupa dla dowolnego y2d ∈ [torsoTop, yC]
}
```

### Kotwice graniczne między modułami (spasowanie co do piksela)
1. **Tułów ↔ Szyja ↔ Głowa**:
   - `torso` kończy górny pierścień szyi na wysokości `headCenter.pos - headCenter.up * (rig.headH * 0.55)` o półosiach `rx = rig.nw * 0.92`, `rzFront = rig.nw * 0.88`, `rzBack = rig.nw * 0.95`.
   - `head` osadza głowę w `anchors.headCenter` w lokalnej bazie `(right, up, fwd)` tej kotwicy (dzięki czemu szyja wchodzi czysto w żuchwę/podstawę czaszki).
2. **Tułów ↔ Ręce (`shoulderL/R`)**:
   - Środek barku `shoulderL/R.pos`: `X = sideK * rig.shX`, `YZ = shNode.pos - shNode.fwd * (rig.armR * 0.46)` (gdzie `shNode = spineAt(rig.shY)`).
   - Górna nasada ramienia w `limbs` ma promień `rig.armR` i lekko nachodzi (`~0.35 * armR`) do wnętrza barku tułowia, bez szpary przy dowolnym `armW`/`armB`.
3. **Tułów ↔ Nogi (`hipL/R`)**:
   - Środek biodra `hipL/R.pos`: `X = sideK * Math.max(rig.gap + rig.thighR0 * 0.90, rig.torsoWidthAt(rig.yH) - rig.thighR0 * 0.94)`, `YZ = pelvis.pos + [0, +2, +1]` (odpowiednik `[CX ± legCenter, rig.yC - 2]`).
   - Góra uda w `limbs` zaczyna się w `hipL/R.pos` o przekroju eliptycznym dopasowanym do `rig.thighR0` i płynnie wchodzi w miednicę.
4. **Tułów ↔ Biust (`bustBaseL/R`)**:
   - `chestOrigin` leży na przedniej ścianie klatki (`chest.pos + chest.fwd * chest.frontDepth` minus `bustY * chest.up`), w bazie klatki `(right, up, fwd)`.
   - Podstawa piersi cofa się o `~1.5 px` w głąb klatki (`-fwd`), żeby przy obrocie kamery nie było szczeliny między piersią a tułowiem.
   - Gdy `isGravity` (`P0.tp >= 45`), piersi zwisają w światowym `-Y` (jak w `buildBreastSVG(..., { gravity: true })`) i mieszczą się w `±maxOuterHalfW` między rękami.

---

## 5. Moduły Fali 2 — co każdy rejestruje na `window.Kukla3D`

Każdy plik ładuje się w IIFE `(function () { 'use strict'; const K3D = (window.Kukla3D = window.Kukla3D || {}); ... })();` i może korzystać z `window.EdytorV2`:

| Plik | Rejestruje na `window.Kukla3D` | Zakres siatek (`Mesh[]`) |
|---|---|---|
| `design/edytor-v2/kukla3d-torso.js` | `buildSkeleton(rig, poseKey)`, `buildTorso(rig, poseKey, skel)` | Loftowany tułów + szyja (niesymetryczne przekroje Z przód/tył z `torsoWidthAt`, `torsoFrontAt`, `torsoBackAt` + pełna geometria pośladka i lędźwi z `corrK`/`BUTT_GAIN` oraz `bench` dla `lawa`) |
| `design/edytor-v2/kukla3d-limbs.js` | `buildLimbs(rig, poseKey, skel)` | Obie ręce (bark–łokieć–nadgarstek–dłoń, także `flatHand` w `czworaka`) i obie nogi (udo–kolano–łydka–kostka–stopa) jako ciągłe loftowane rury eliptyczne |
| `design/edytor-v2/kukla3d-bust.js` | `buildBust(rig, poseKey, skel)` | Obie piersi z `computeBreastSpec(rig, ±1)` (w tym `grav`, `fullTop`, `bell`, `hook`, `cone`, `rotDeg`, `spread`, `bustY`, tryb `isGravity`) + sutek/otoczka (`bustNippleStyle`) z `zBias > 0` |
| `design/edytor-v2/kukla3d-head.js` | `buildHead(rig, poseKey, skel)` | Czaszka/twarz (żuchwa, podbródek, nos, uszy, oczy, usta), włosy (`short`/`long`/`wavy`/`bun`/`braid`) za plecami/karkiem i pełna broda (`beard === 'full'`) |
