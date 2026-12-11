# HANDOFF — Edytor Postaci v2 (`design/edytor-v2/`)

> **Notatka przekazania kontekstu dla agenta AI (Antigravity) na drugim komputerze.**
> Przed dalszymi pracami **przeczytaj ten plik w całości** oraz obejrzyj 4 arkusze referencyjne w `design/edytor-v2/referencje/` za pomocą `read_file`!

---

## 1. Cel zadania i główne wytyczne użytkownika
1. **Budujemy zupełnie od zera nowy Edytor Postaci (`design/edytor-v2/`)**, z którego postacie docelowo trafią do gry.
   - **NIE opieraj się na starym `design/edytor-postaci/`** (`cialo.js`, `stawy.js`, `edytor.js`) — stary edytor miał fundamentalne błędy konstrukcyjne i nie dawał precyzyjnej, spójnej kontroli nad proporcjami ciała. Zostawiamy go nietkniętego jako archiwum.
   - Nie modyfikuj jeszcze plików samej gry (`assets/js/*`) — jesteśmy na **etapie wizualnej akceptacji modelu anatomicznego, propozycji sylwetek, kształtów piersi i ruchomej kukły**.
2. **Styl graficzny i wymagania anatomiczne (bardzo ważne!)**:
   - Postacie mają być **lekko karykaturalne**, czytelne, płasko-wektorowe z wyraźnym konturem tuszu (`#221c16`), wierne wzorcom w `design/edytor-v2/referencje/`:
     - `referencje/01-sylwetki-1-12-front-profil.jpg` — 12 kobiecych typów budowy od bardzo szczupłej (P1–P2) po bardzo tęgą (P11–P12), Front i Profil.
     - `referencje/02-manekiny-1-12-5-poz-profil.jpg` — manekiny 1–12 w 5 pozach z profilu (`Kucanie`, `Schylanie`, `Leżenie`, `Klęczenie`, `Siedzenie`).
     - `referencje/03-karta-animatora-12-poz-szczupla.jpg` — karta 12 póz animatora (Front i Profil, sylwetka szczupła).
     - `referencje/04-karta-animatora-12-poz-kragla.jpg` — karta 12 póz animatora (Front i Profil, sylwetka pełna/krągła).
   - **100% zgodności `Postać (Bez ubrania)` vs `Kukła`**:
     - `Bez ubrania` i `Kukła` muszą korzystać z **jednego wspólnego modelu ciała**: **identyczne piersi** (rozmiar, osadzenie, opad, kształt z frontu i z profilu), **identyczne obłe pośladki**, **identyczne obłe łydki**, te same proporcje ramion, dłoni i stóp.
     - **Kukła MUSI mieć włosy i zarost postaci** (długie falowane włosy, kok, krótkie włosy, pełna broda). Jedynie nakrycia głowy (kapelusz słomkowy, chusta) występują tylko w widoku `Ubranie` (zarówno `Bez ubrania`, jak i `Kukła` pokazują naturalne włosy postaci).
     - **ZERO drewnianych patyków / kiełbasek ze stawami-kółkami** — kończyny są rysowane ciągłym obrysem anatomicznym (`drawOrganicArm`, `drawOrganicLegSide`) z płynnym wtopieniem w bark i biodro, jak na kartach referencyjnych.
   - **Obłe kształty (`obłość`), zero trójkątnych szpiców i kantów**:
     - Pośladki: szeroki, łagodny pół-owal (nigdy trójkątny dziób `<`).
     - Brzuch: okrągły łuk `)` z profilu oraz gładkie przejście po bokach z przodu (bez ostrych trójkątnych „boczków” `< >` wystających nad biodrami i bez skóry przebijającej przez ubranie/spódnicę).
     - Biodra i uda kobiece z przodu: długi, gładki łuk od talii przez biodro w udo (bez ostrego rombowego kantu na wysokości bioder).
     - Łydki: obły mięsień brzuchaty łydki zarówno na `Bez ubrania`, jak i na `Kukle`.

---

## 2. Co zostało już zrobione (aktualny stan `v2.1`)
W folderze `design/edytor-v2/` znajdują się:
1. **`engine.js` (silnik v2.1 napisany od zera)**:
   - Analityczny model ciała `buildBody(C)` oparty na funkcjach bazowych `dome(y, center, rUp, rDown, power)` (`C²` gładkie kopuły kosinusowe) + gęstym próbkowaniu krzywych Catmull-Rom (`polyCurve` co ~4 px).
   - Wspólny 4-parametrowy generator piersi (`bust`, `bustDroop`, `bustTop`, `bustSpread`) w `buildBreastProfileSVG` i `buildBreastFrontSVG` — używany identycznie w `Ubraniu`, `Bez ubrania` i `Kukle`.
   - `BUST_PROPOSALS` + `renderBustCardSVG` — katalog **6 różnych wariantów piersi (Front + Profil)**: drobne/dziewczęce, jędrne kule, naturalne łezki, pełne szerzej rozstawione, duże ciężkie z opadem, bardzo obfite nisko osadzone (z przełącznikiem tułowia: szczuplejszy / pełniejszy).
   - Wspólny renderer profilu `renderProfileUnified(rig, mode, poseKey)` — obsługuje `Ubranie`, `Bez ubrania` (`stoi`) oraz `Kukłę` w każdej pozie (`1. Stawanie`, `2. Kucanie`, `3. Schylanie się`, `5. Klęczenie`, `6. Siedzenie`, `8. Bieganie`). W pozie `3. Schylanie się` ręce wiszą pionowo w dół pod grawitacją (`armW: [4, 4]`).
   - Poprawiony renderer przodu kukły `renderMannequinFront(rig, poseKey)` — w tym:
     - dedykowany rzut 3D dla `3. Schylanie się · Front` (stojące nogi w tle, gładka kopuła grzbietu/barków bez bocznych skrzydełek, piersi zamknięte między wiszącymi rękami, długie pionowe ręce, pochylona głowa z czubkiem włosów i opuszczonymi oczami),
     - ciągły anatomiczny obrys dla `5. Klęczenie · Front` (płynne przejście bioder w uda do kolan na ziemi, bez „pieluchy”),
     - poprawione `2. Kucanie · Front` (szeroko otwarte kolana, pionowe golenie i stopy na ziemi — bez krzyżujących się nóg),
     - dopasowana szerokość ud do bioder w `6. Siedzenie · Front` i `8. Bieganie · Front`.
   - Dopracowano też zaokrąglony łuk mięśnia naramiennego u góry barku w profilu (`drawOrganicArm`), szerszy i łagodniejszy łuk pośladków (`torsoBackAt`), łagodniejsze zejście łydki w ścięgno Achillesa (`drawOrganicLegSide`) oraz przycięcie spodni/pasa Stacha w profilu do obrysu ciała.
2. **`index.html`**:
   - Strona prezentująca na górze **6 propozycji piersi (Front + Profil)** z przełącznikiem tułowia (`Szczuplejszy` / `Pełniejszy`), a poniżej **4 wstępne propozycje postaci** (`1. Jagna`, `2. Bogna`, `3. Małgorzata`, `4. Stach`) — każda w 6 panelach (`Ubranie Front/Profil`, `Bez ubrania Front/Profil`, `Kukła Front/Profil`) z paskiem wyboru pozy u góry.
3. **`serve.ps1`**:
   - Lokalny serwer HTTP (`http://127.0.0.1:8765/design/edytor-v2/`).

---

## 3. Na czym dokładnie zatrzymaliśmy się i co trzeba zrobić OD RAZU po wznowieniu!

> **WAŻNE:** Ostatnia paczka 11 poprawek szlifujących w `design/edytor-v2/engine.js` (poprawa `2. Kucanie · Front`, `5. Klęczenie · Front`, `3. Schylanie się · Front` bez bocznych skrzydełek, zaokrąglenie góry barku w profilu, łagodniejszy łuk pośladka i łydki, brak czapki/chusty w `Bez ubrania`, przycięcie pasa Stacha w profilu) **została właśnie zapisana w pliku `engine.js`, ale NIE została jeszcze zweryfikowana na żywo w przeglądarce po zapisie**, ponieważ użytkownik poprosił o zatrzymanie prac i przygotowanie projektu do wysyłki na GitHuba przed zmianą komputera.

### Podział dalszych prac na 4 małe etapy (OSZCZĘDZANIE ZASOBÓW!)

> **ZASADA DLA AGENTA:** Wykonuj **WYŁĄCZNIE jeden etap**, o który poprosi użytkownik, po czym **zatrzymaj się** i pokaż wynik do akceptacji. Nie rób kolejnych etapów naraz i nie zużywaj niepotrzebnie kontekstu! Po każdym zatwierdzonym etapie aktualizuj status w tym pliku (`HANDOFF.md`), żeby kolejny etap można było odpalić nawet w świeżym czacie (`/compact` lub nowa rozmowa).

- **ETAP A — Weryfikacja i domknięcie podglądu propozycji v2.1 (TERAZ)**:
  1. Uruchom lokalny serwer HTTP (`BypassSandbox: true`, `IsDaemon: true`):
     `powershell -NoProfile -ExecutionPolicy Bypass -File "design\edytor-v2\serve.ps1"`
     *(w środowisku zdalnym/Linux uruchom `python3 -m http.server 8765` z katalogu głównego repo)*.
  2. Otwórz podgląd `/design/edytor-v2/` przez subagenta `browser` i obejrzyj zrzuty ekranu (`read_file` na PNG):
     - sprawdź `0` błędów JS,
     - oceń 6 propozycji piersi (tułów szczuplejszy i pełniejszy),
     - oceń 4 postacie (`Jagna`, `Bogna`, `Małgorzata`, `Stach`) oraz nowe pozy kukieł (`5. Klęczenie`, `2. Kucanie`, `3. Schylanie się`, `8. Bieganie`, `1. Stawanie`).
  3. Jeśli na zrzutach widać drobny artefakt kresek SVG — popraw go od razu w `engine.js`, odśwież i **ZATRZYMAJ SIĘ**, prosząc użytkownika o ocenę wyglądu.

- **ETAP B — Interaktywne suwaki sylwetki, piersi, twarzy i włosów**:
  - Zbudowanie wygodnego UI suwaków sprzężonych parametrów ciała (wzrost, barki, klatka, 4 parametry piersi, brzuch/opad, talia, biodra, pośladki, uda, kolana, łydki, ramiona, twarz + opcja podwójnego podbródka, fryzury/zarost, presety bazowe P1–P12). Stop na testy użytkownika.

- **ETAP C — Ruchoma kukła: pełny zestaw póz animatora + suwaki stawów**:
  - Dodanie pozostałych póz z karty 12 póz (`Leżenie`, `Chodzenie`, `Skakanie`, `Sięganie`, `Dźwiganie`, `Opieranie`) + suwaki ręcznego ustawiania kątów stawów kukły (tułów, głowa, barki, łokcie, biodra, kolana, kostki). Stop na testy użytkownika.

- **ETAP D — Ubrania dopasowane do ciała + zapis/eksport do gry**:
  - Warstwa ubrań automatycznie dopasowująca się do każdego kształtu sylwetki oraz zapis/wczytywanie presetów i eksport gotowych postaci do formatu gry.
