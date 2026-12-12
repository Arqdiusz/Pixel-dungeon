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

---

## 3. Kolejne etapy (po akceptacji Etapu A.2 przez użytkownika)

> **ZASADA DLA AGENTA:** Wykonuj **WYŁĄCZNIE jeden etap**, o który poprosi użytkownik, zawsze **sprawdź wyrenderowany wygląd na zrzutach ekranu z przeglądarki (`view_file` na PNG)** przed wypchnięciem zmian na `main`, a potem **zatrzymaj się** na ocenę użytkownika.

- **ETAP A.2 — Wdrożony, czeka na ocenę wizualną użytkownika na GitHub Pages.**

- **ETAP B — Interaktywne suwaki sylwetki, 12 typów piersi, twarzy i włosów**:
  - UI suwaków sprzężonych parametrów ciała i piersi (wg `rodzaje_piersi.png` i `01-sylwetki-1-12-front-profil.jpg`), presety bazowe P1–P12. Stop na testy użytkownika.

- **ETAP C — Ruchoma kukła: pełny zestaw póz animatora + suwaki stawów (+ opcjonalny model 3D)**:
  - Pozostałe pozy + suwaki ręcznego ustawiania kątów stawów kukły (oraz ewentualna siatka 3D na przekrojach modelu). Stop na testy użytkownika.

- **ETAP D — Ubrania dopasowane do ciała (lepsze wkomponowanie biustu w materiał) + zapis/eksport do gry**.
