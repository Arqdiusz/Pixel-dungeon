# Lista uwag do poprawy — Edytor Postaci v2 (`design/edytor-v2/`)

> **ARCHIWUM: lista poprawek Etapu A.2, wszystkie wdrożone. Aktualny stan i plan: `HANDOFF.md`, sekcja 0.**
> **Stan na 12.12.2026 (Etap A.2 wdrożony)**
> Podgląd publiczny (GitHub Pages): https://arqdiusz.github.io/Pixel-dungeon/design/edytor-v2/
> Główny kod: `design/edytor-v2/engine.js` (nie modyfikować `assets/js/*` ani `design/edytor-postaci/`!).
> **Wszystkie 5 poprawek poniżej zostało wdrożonych w `engine.js` i zweryfikowanych na zrzutach ekranu z przeglądarki (`0` błędów JS).**

## Główne arkusze referencyjne (OBOWIĄZKOWO obejrzeć przez `view_file` przed kodowaniem!)
- `design/edytor-v2/referencje/pozycje.jpg` — **główna referencja póz** (sylwetka szczupła, Front + Profil: `1. Stanie prosto`, `2. Kucanie`, `3. Pochylenie`, `4. Kucanie`, `5. Siedzenie`, `6. Na czworaka`).
- `design/edytor-v2/referencje/pozycje_-_grubsza_postac.png` — **główna referencja póz dla pełniejszej/grubszej sylwetki** (te same 6 póz z naturalnym brzuchem, fałdami i zwisem).
- `design/edytor-v2/referencje/rodzaje_piersi.png` — **12 wariantów piersi** (`Typ 1`–`Typ 12`, Front + Profil) pokazujących właściwą proporcję szerokości z przodu do wielkości/projekcji z profilu.

---

## Lista poprawek do wdrożenia w kolejnej sesji (przed przejściem do suwaków Etapu B)

### 1. Usunięcie wystającego cypelka pod pośladkiem / w pachwinie (`pelvisCap`)
- **Objaw:** W `2. Kucanie · Profil`, `6. Na czworaka · Profil` i innych pozach ze zgiętym biodrem pod pośladkiem lub z przodu uda wystaje w dół mały cypelek.
- **Przyczyna w `engine.js`:** W `renderProfileUnified` dół tułowia zamyka sztywny punkt `const pelvisCap = [CX + 1, rig.yC + 8];`. Przy staniu chowa się on w pionowym udzie, ale gdy udo unosi się w przód/górę (`hipJoint = [CX + 1, rig.yC - 2]`), punkt `yC + 8` wystaje `10 px` w powietrze pod miednicą.
- **Co zrobić:** Zamknąć dół obwiedni miednicy na wysokości stawu biodrowego (`hipJoint`) po łuku zgodnym z kątem uda (`L0.tA`), tak aby obrys pośladka płynnie przechodził w spód uda bez żadnej narośli.

### 2. Domyślna zgodność pełności piersi `Front` ↔ `Profil` (bez ratowania suwakami)
- **Objaw:** Przy większym biuście (np. Bogna, Małgorzata) z profilu pierś jest duża, pełna i mocno wysunięta, natomiast z przodu wygląda jak wąska pionowa rurka `)(`.
- **Przyczyna w `engine.js`:** W `computeBreastSpec` / `buildBreastSVG` (`view === 'front'`) pionowy wymiar `span` rośnie z `bust` i `bustDroop` dużo szybciej niż pozioma pół-szerokość `halfW`, przez co miseczka z przodu robi się podłużna i za wąska względem klatki.
- **Co zrobić:** Domyślnie sprzęgnąć szerokość i dolne zaokrąglenie miseczki z przodu z rozmiarem i projekcją z profilu wg `referencje/rodzaje_piersi.png` (`Typ 2`, `6`, `8`, `10`, `12` — większy biust z przodu jest szeroki, pełny u dołu i lekko wychodzi ku krawędzi klatki). Suwaki w Etapie B mają służyć już tylko do dopieszczania detali.

### 3. Przebudowa `2. Kucanie` (`Front` i `Profil`) wg `pozycje.jpg` i `pozycje_-_grubsza_postac.png`
- **Objawy:**
  - **Front:** Ręce schodzą wąsko z przodu klatki do stóp i obcinają zewnętrzne połowy piersi; udo i goleń zlały się po bokach w jedną bezkształtną bryłę („płetwę”) bez widocznej kostki i bez linii oddzielającej udo od łydki.
  - **Profil:** Przez całkowity brak wewnętrznych linii zgięcia oraz zbyt pionową goleń pośladek, brzuch, udo i łydka zlały się w jednego dużego „ziemniaka”.
- **Co zrobić:**
  - **Front (`renderMannequinFront`, `poseKey === 'kucanie'`):**
    - poprowadzić ręce **szeroko na boki na zewnątrz kolan** (jak w `2. Kucanie` na `pozycje.jpg` i `pozycje_-_grubsza_postac.png`), odsłaniając w całości piersi oraz okrągły łuk brzucha z pępkiem,
    - wyraźnie zwęzić goleń ku kostce i stopie oraz narysować wewnętrzną linię zgięcia oddzielającą spód uda od schowanej pod nim łydki.
  - **Profil (`renderProfileUnified`, `poseKey === 'kucanie'`):**
    - mocniej złożyć nogę w kucki (udo skierowane w przód/lekko w górę, łydka cofnięta ostro pod udo ku pięcie),
    - dodać czytelne wewnętrzne linie anatomiczne na zgięciach: **udo–łydka** (od tyłu kolana w głąb pod udo) oraz **udo–brzuch** (fałd pachwiny/podbrzusza), tak jak na obu arkuszach referencyjnych.

### 4. Przebudowa `6. Na czworaka` (`Front` i `Profil`) wg `pozycje.jpg` i `pozycje_-_grubsza_postac.png`
- **Objawy:**
  - **Front:** Tylne włosy (`H.back`) rysują się na wierzchu klatki i zasłaniają piersi brązową kurtyną; kolana rozjechały się szeroko pod dłonie; dłonie wiszą jak pionowe pięści.
  - **Profil:** Tułów zadziera pod kątem ~45° w górę zamiast biec poziomo (wyprostowana ręka jest prawie 2× dłuższa niż udo), dłoń wisi w powietrzu jako pionowa pięść, w pachwinie wystaje `pelvisCap`, a pierś chowa się za ramieniem.
- **Co zrobić:**
  - **Front (`renderMannequinFront`, `poseKey === 'czworaka'`):**
    - włosy (`H.back`) schować **za barkami/grzbietem** — pod brodą ma być czysta klatka, dwie zwisające piersi oraz zaokrąglony dół brzucha/pachwiny,
    - oba kolana/uda ustawić **blisko siebie pośrodku między rękami** (z pionową linią styku pośrodku),
    - dłonie oprzeć **płasko na ziemi** z palcami rozłożonymi lekko na boki.
  - **Profil (`renderProfileUnified` / dedykowana geometria `czworaka`):**
    - wypoziomować grzbiet (barki na zbliżonej wysokości do bioder — udo lekko odchylone w tył/dół do kolana, ramię pionowo od barku do ziemi o dopasowanej wysokości podparcia),
    - oprzeć dłoń **płasko poziomo na ziemi** skierowaną w przód,
    - odsłonić za pionowym ramieniem zwisającą pionowo pierś oraz (u pełniejszych postaci) miękko zwisający brzuch z fałdem wg `pozycje_-_grubsza_postac.png`.

### 5. Dopracowanie `3. Pochylenie` (`Front` i `Profil`) — włosy zawsze na plecach
- **Objawy:**
  - **Front:** Długie włosy (`H.back`) były rysowane w jednej grupie z `H.face` na wierzchu i spadały w dół na piersi.
  - **Profil:** Przy pochylonej głowie `H.back` obraca się razem z czaszką w dół i wchodzi w szyję/klatkę zamiast leżeć wzdłuż karku na plecach.
- **Co zrobić:**
  - **Front:** Rysować `H.back` **pod** obrysem barków/grzbietu (włosy spływają po plecach, nigdy na klatkę i piersi); pod brodą czysty dekolt, dwie grawitacyjnie zwisające piersi, pod nimi łuk brzucha, a dłonie schodzące miękko na kolana.
  - **Profil:** Odchylić pasmo tylnych włosów/kucyka wzdłuż karku na plecy (wg `pozycje.jpg` #3 i `pozycje_-_grubsza_postac.png` #3); dopilnować czystego widoku zwisającej piersi i brzucha przed pionowym ramieniem.

---

## Odłożone na kolejne etapy (zgodnie z decyzją użytkownika)
- **Suwaki sylwetki i 12 typów piersi — Etap B zrobiony:** `design/edytor-v2/suwaki.html` (pełna regulacja suwakami wg `referencje/rodzaje_piersi.png` oraz `referencje/01-sylwetki-1-12-front-profil.jpg`, presety P1–P12, Typ 1–12, podgląd na żywo i eksport JSON).
  - **Pytanie od użytkownika rozstrzygnięte w Etapie B (wariant A):** krzywizna pośladków/lędźwi jest regulowana **wspólnymi** suwakami (`butt`, `buttPos`, `buttSag`, `lumbar` w `buildBody`, działają we wszystkich pozach) **oraz dodatkowo oddzielnymi korektami** `buttCorrect`/`lumbarCorrect` dla 4 póz ze zgiętym biodrem (`Kucanie`, `Pochylenie`, `Na czworaka`, `Siedzenie`), wpiętymi w `renderProfileUnified`.
- **Lepsze wkomponowanie biustu w materiał ubrania (Etap D):** delikatne fałdy / cieniowanie materiału wokół piersi zamiast pełnego obrysu obu miseczek na tkaninie.
- **Opcjonalny model 3D kukły (po ustabilizowaniu 2D, Etap C):** wygenerowanie siatki przekrojów 3D (*lofted ellipses*) na tym samym szkielecie `POSES` i `computeBreastSpec`.

---

## Obowiązkowa procedura weryfikacji dla agenta AI
1. Po każdej zmianie w `engine.js` uruchom lokalny serwer (`python3 -m http.server 8765`) i **obejrzyj wyrenderowane postacie na zrzutach ekranu z przeglądarki** (`view_file` na PNG z Playwrighta lub subagenta `browser`) dla wszystkich póz (`Jagna`, `Bogna`, `Małgorzata`, `Stach`) **ZANIM** wypchniesz commit i pokażesz wynik użytkownikowi.
2. Porównaj każdy zrzut 1:1 z `referencje/pozycje.jpg` oraz `referencje/pozycje_-_grubsza_postac.png`.
3. Po weryfikacji wypchnij zmiany w `design/edytor-v2/` na `main`, żeby zaktualizować podgląd na GitHub Pages.
