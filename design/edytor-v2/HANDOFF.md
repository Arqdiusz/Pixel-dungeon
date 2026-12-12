# HANDOFF — Edytor Postaci v2 (`design/edytor-v2/`)

> **Notatka przekazania kontekstu dla agenta AI (Antigravity / Claude).**
> Przed dalszymi pracami **przeczytaj ten plik oraz [`design/edytor-v2/UWAGI.md`](UWAGI.md) w całości**, a także obejrzyj arkusze referencyjne w `design/edytor-v2/referencje/` za pomocą `view_file`!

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

## 2. Co zostało zrobione (stan na 12.12.2026, commity `04e8dee` i `271d2d3`)
- **Publiczny podgląd (GitHub Pages):** https://arqdiusz.github.io/Pixel-dungeon/design/edytor-v2/
  *(użytkownik ogląda postępy przez ten adres po wypchnięciu zmian w `design/edytor-v2/` na `main` — pliki gry `assets/js/*` pozostają nietknięte)*.
- **Zrobione w `engine.js` i `index.html`:**
  1. **Wspólny parametryczny model piersi (`computeBreastSpec` + `buildBreastSVG`)** — zastąpił dwa osobne generatory, dodał 7 kształtów wg *Breast Shape Dictionary* (`Athletic`, `Tear Drop`, `Round`, `Bell`, `East West / Side Set`, `Relaxed`, `Asymmetric`), tryb grawitacyjny (`gravity: true`) oraz parametry pod przyszłe suwaki Etapu B (`bust`, `bustDroop`, `bustWidth`, `bustTop`, `bustProj`, `bustSpread`, `bustBell`, `bustAsym`). *(Zaakceptowane z uwagą nr 2 w `UWAGI.md` o domyślnym poszerzeniu miseczki Front względem Profilu).*
  2. **Z-order w `Ubranie · Front`** — piersi rysowane jako najwyższa warstwa tułowia nad rękawami, gorsetem, spódnicą, paskiem i fartuchem. *(Zaakceptowane na ten etap; delikatniejsze wkomponowanie w tkaninę odłożone na Etap D).*
  3. **Pierwsza wersja dwuprzebiegowych łączeń (`outline`/`fill`), poprawy pętli brzucha w skłonie oraz póz `1..7` (w tym `6. Na czworaka`)** — po przeglądzie użytkownika spisano **5 konkretnych poprawek geometrycznych w [`design/edytor-v2/UWAGI.md`](UWAGI.md)**.

---

## 3. Co trzeba zrobić TERAZ (w świeżej sesji)

> **ZASADA DLA AGENTA:** Wykonuj **WYŁĄCZNIE jeden etap**, o który poprosi użytkownik, zawsze **sprawdź wyrenderowany wygląd na zrzutach ekranu z przeglądarki (`view_file` na PNG)** przed wypchnięciem zmian na `main`, a potem **zatrzymaj się** na ocenę użytkownika.

- **ETAP A.2 (TERAZ!) — Wdrożenie 5 poprawek z [`design/edytor-v2/UWAGI.md`](UWAGI.md)**:
  1. Przeczytaj w całości `design/edytor-v2/UWAGI.md` i obejrzyj `referencje/pozycje.jpg`, `referencje/pozycje_-_grubsza_postac.png` oraz `referencje/rodzaje_piersi.png`.
  2. Wdróż wszystkie **5 punktów z `UWAGI.md`**:
     - **(1)** usunięcie cypelka `pelvisCap` pod pośladkiem / w pachwinie przy zgiętym biodrze,
     - **(2)** domyślna zgodność szerokości/pełności piersi `Front` ↔ `Profil` (bez konieczności kręcenia suwakami),
     - **(3)** przebudowa `2. Kucanie` (`Front` + `Profil`: ręce szeroko na kolana, złożona łydka pod udem, wewnętrzne linie zgięcia udo–łydka i udo–brzuch),
     - **(4)** przebudowa `6. Na czworaka` (`Front` + `Profil`: włosy za barkami, kolana pośrodku, poziomy grzbiet, płaskie dłonie na ziemi),
     - **(5)** dopracowanie `3. Pochylenie` (`Front` + `Profil`: włosy zawsze na plecach/karku, nigdy na piersiach).
  3. Zweryfikuj wizualnie na zrzutach ekranu z przeglądarki (`0` błędów JS + porównanie kadrów z `pozycje.jpg` i `pozycje_-_grubsza_postac.png`), zaktualizuj `HANDOFF.md` / `UWAGI.md`, wypchnij na `main` i zatrzymaj się na ocenę.

- **ETAP B — Interaktywne suwaki sylwetki, 12 typów piersi, twarzy i włosów**:
  - UI suwaków sprzężonych parametrów ciała i piersi (wg `rodzaje_piersi.png` i `01-sylwetki-1-12-front-profil.jpg`), presety bazowe P1–P12. Stop na testy użytkownika.

- **ETAP C — Ruchoma kukła: pełny zestaw póz animatora + suwaki stawów (+ opcjonalny model 3D)**:
  - Pozostałe pozy + suwaki ręcznego ustawiania kątów stawów kukły (oraz ewentualna siatka 3D na przekrojach modelu). Stop na testy użytkownika.

- **ETAP D — Ubrania dopasowane do ciała (lepsze wkomponowanie biustu w materiał) + zapis/eksport do gry**.
