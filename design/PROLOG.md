# Prolog: przebieg, sprzęt i wdrożenie nowego oręża (22.12.2026)

Stan gry: v56.2 (`main`). Dokument opisuje prolog taki, jaki jest dziś w kodzie, zaznacza miejsca, w których zderza się z nowymi ustaleniami o orężu (`design/OREZ.md`, PR #71), i proponuje wdrożenie małymi krokami. **Kod gry bez zmian.**

Dawne notatki o kwestiach prologu (8.12, wdrożone w v44.1–v48.1) są na końcu, w sekcji 8.

---

## 1. Prolog w skrócie

W prologu **gracz prowadzi Dobromira**, a giermek idzie za nim krok w krok i nie walczy. Sterowanie przechodzi na giermka dopiero po śmierci mistrza (`hero()` i `asMaster()` w `core/init-01.js`, linie 191–192: dopóki prolog trwa i mistrz żyje, „bohaterem” jest Dobromir).

| # | Scena | Mapa | Co wywołuje | Kto | Decyzja / walka |
|---|---|---|---|---|---|
| 0 | Ekran tytułowy | — | `core.js` (ok. linii 253) | — | „Prolog z Dobromirem” albo „Pomiń tutorial” |
| 1 | Start na trakcie | road1 „Leśne podejście” | `start(false)` w `story.js` | Dobromir na Chabrze, giermek pieszo | — |
| 2 | Mistrz i uczeń (lekcje) | road1 | 3–5 kroków (`S.prologue.introAt`) | Dobromir, giermek | 2 lekcje po 2 do wyboru (stałe bonusy giermka) |
| 3 | Wóz na poboczu | road1, x ≥ 13 | `move()` w `world-1.js` | Woźnica | pomóc (10 STA mistrza, 10 min, mikstura STA) albo wskazać objazd |
| 4 | Lekcja walki pieszej | road2 „Wilcza polana”, x ≥ 8 | `spawnWolves()` w `world-1.js` | Dobromir, 3 wilki | walka turowa; wymuszony szeroki zamach (atak 3) |
| 5 | Po walce | road2 | koniec walki w `enemyPhase()` (`combat.js`) | Dobromir, giermek | — (księga, „Stare długi”) |
| 6 | Brunon Żelazny: zasadzka | road3 „Napad Brunona”, x ≥ 7 | `spawnBandits()` w `world-1.js` | Dobromir (ranny, maks. 35 HP), Brunon, 2 pomocników | walka turowa, najwyżej 3 rundy, finał ustalony |
| 7 | Ostatnia przysięga | road3 | `prologueFatal()` w `combat.js` | Dobromir, giermek, Brunon | pasowanie; wybór odpowiedzi bez skutków |
| 8 | Kopiec pod dębem | road3 | `applyFarewell()` w `story.js` + `rycerz-v47.js` | giermek | — (giermek dostaje rzeczy) |
| 9 | Droga do Brzezin | road3 → village | wyjście na wschodzie road3 | giermek na Chabrze | — |

Wariant „Pomiń tutorial”: od razu Brzeziny, dwie lekcje i ten sam sprzęt co po scenie 8 (sekcja 2.10).

---

## 2. Scena po scenie

### 2.0. Ekran tytułowy
- `core/core.js` (ok. linii 253–272): „Prolog z Dobromirem.” → `start(false)`, „Pomiń tutorial — start w Brzezinach.” → `start(true)`.
- `start()` (`story/story.js`, linia 3) woła `freshState()` (`ui/ui.js`, linia 3), czyli stan nowej gry. Nakładki na `freshState`: `items-v40.js` (przelicza stare przedmioty na v40, dodaje pas i buty), `rycerz-v47.js` (flaga `rycerz47 = 0`), `zadania-v49.js`.

### 2.1. Start na trakcie (road1)
- Kronika: „Prowadzisz Dobromira na Chabrze. Giermek idzie za Tobą.”
- Mapy prologu road1–road3 buduje `makeMaps()` (`world/world-1.js`, linia 38): pusty trakt z drzewami i kamieniami, wyjścia na wschód.
- Chaber niesie Dobromira (`S.p.horse.rider = 'master'`).

### 2.2. Mistrz i uczeń: lekcje (`intro`)
Kod: `resumeScene()` w `story.js`, gałąź `intro`/`skip`; bonusy daje `choiceBonus()`.
- Giermek: „Panie, trzeci tydzień w drodze. Dokąd my właściwie jedziemy?” Dobromir: „Przed siebie…”, potem pyta, co giermek zrobi, gdy przyjdzie mu prowadzić.
- **Lekcja 1**: „Wytrwałość w marszu” (+3 maks. staminy) albo „Gotowość do dźwigania” (+1 Siły).
- **Lekcja 2**: „Spokojny oddech” (+1 regeneracji staminy) albo „Hart ciała” (+3 maks. HP).
- Dobromir: „Rycerza nie robi tytuł. Robi go to, co zrobi, kiedy nikt mu nie każe. Prowadź.”
- Bonusy idą do giermka (`S.p.base`), wybory trafiają do `S.prologue.choices` (widać je w karcie, `eq-v40.js`, linia 665).

### 2.3. Wóz na poboczu (`traveller`)
Kod: `story.js`, `resolveTraveller()`.
- Woźnica: „Koło ugrzęzło. Pomożecie?”
- „Wypchnij wóz” (10 STA Dobromira, 10 minut, **mikstura staminy do sakwy giermka**) albo „Wskaż objazd” (nic).

### 2.4. Lekcja walki pieszej (`wolfAmbush`)
Kod: `spawnWolves()` w `world-1.js`, scena w `story.js`.
- Trzy wilki (typ 3) odcinają drogę. Dobromir zsiada (`dismountFree()` w `combat.js`).
- `S.tutorial.forceSpecial`: gracz musi użyć szerokiego zamachu (atak 3, trafienie gwarantowane). Dalej zwykła walka turowa Dobromirem.

### 2.5. Po walce (`wolfVictory`)
- Giermek: „Jednym zamachem… Jak pan to zrobił?” Dobromir: „Stopa, biodro, ostrze. Mam to w księdze.”
- Dobromir otwiera księgę i szybko ją zamyka: „Stare długi.”

### 2.6. Brunon Żelazny: zasadzka (`banditIntro`)
Kod: `spawnBandits()` w `world-1.js`, koniec w `prologueFatal()` (`combat.js`, linia 150) i w `enemyPhase()`.
- Bełt z zasadzki: Dobromir ma najwyżej 35 HP.
- Wrogowie: **dwóch pomocników typu 4 („Zbójca kościelny”, buława)** i Brunon (80 HP, poziom 4, pancerz 45%).
- Brunon: „Stary wilk i jego szczenię. Zostaw sakwy, rycerzu.” Dobromir: „Za mnie, młody. Zapamiętaj jego twarz.”
- Walka trwa najwyżej 3 odpowiedzi wrogów albo do upadku Dobromira, potem „podstępny cios” Brunona. Rany zadane Brunonowi (do 12) zapisują się w `S.story.bossWounds` i zmniejszają jego zdrowie w obozie w lesie (`applyFarewell`: `max(22, 34 − rany)`).
- Zabici pomocnicy zostawiają zwykły łup z tabeli „Zbójca kościelny” (`LOOT` w `items-v40.js`), leży na trakcie.

### 2.7. Ostatnia przysięga (`farewell`, kroki 0, 1, 3)
- Krok 0: cios pod uszkodzony napierśnik, Brunon: „Jeszcze się spotkamy, szczeniaku.”
- Krok 1, **pasowanie**: „Klęknij jako giermek. Powstań jako rycerz. Strzeż słabszych. Weź księgę. Miecz, tarczę, hełm i zbroję też. Za wcześnie ci na nie, ale dorośniesz.” Potem: „Jechałem przeprosić… Mam w tych stronach dzieci… Zapisałem je w księdze… powiedz któremuś, gdzie leżę.”
- Wybór bez skutków: „Tak, oczywiście.” albo „Ale nie umiem czytać.” (krok 3, dwie wersje odpowiedzi Dobromira, obie kierują do kościoła w Brzezinach).
- Flaga `S.prologue.knighted = true` jest ustawiana, ale **nic w grze jej nie czyta**.

### 2.8. Kopiec pod dębem (`farewell`, krok 2)
Kod: `applyFarewell()` w `story.js`, opakowany przez `rycerz-v47.js`.
- Narracja: „Mistrz umiera. Zawijasz rzeczy mistrza w derkę i troczysz do juków. Przy jednym ze zbirów znajdujesz broń i kawałek rynsztunku. Na początek musi wystarczyć. Dosiadasz Chabra.” oraz „Pod starym dębem przy trakcie usypujesz kopiec.”
- Mechanika: giermek staje w miejscu mistrza, na koniu; z sakwy znikają przedmioty zadań, dochodzi **księga**; Dobromir `alive = false`.
- `rycerz-v47.js` (`equipNew`): broń po zbirze **losowo** (pałka albo puginał, jakość −1…+1) od razu do ręki; jedna część **losowo** (czapka, kaptur albo puklerz), zakładana, jeśli miejsce wolne; **miecz, tarcza, hełm i napierśnik Dobromira do juków** (wymagają 5. poziomu). Log: „Po zbirze: …”.

### 2.9. Droga do Brzezin
- Giermek jedzie na wschód, wyjście road3 → village. Po prologu na road3 stoi kopiec (`postacie-v48.js`, `grob48`), a od v51 z wioski prowadzi tam droga (`rodzina-v50.js`, „Trakt pod Brzezinami”, scena przy grobie `krok6`).

### 2.10. Wariant „Pomiń tutorial” (`skip`)
- `start(true)`: prolog oznaczony jako zrobiony, giermek od razu we wsi (x 3, y 24), na koniu, z księgą.
- Narracja: „Mistrz zginął z ręki Brunona Żelaznego… Jego miecz, tarcza, hełm i zbroja jadą w jukach. Docierasz do Brzezin. Przydziel dwie lekcje.” Te same dwie lekcje co w 2.2.
- Koniec: „Masz konia, miecz i nieodczytaną księgę.” (**miecza w ręku już nie ma**, patrz K6).
- Sprzęt jak po scenie 8: `rycerz-v47.js` opakowuje też `start(true)`.

---

## 3. Sprzęt w każdym momencie

| Moment | Giermek: w ręku i na sobie | Sakwa i pas | Juki Chabra | Dobromir |
|---|---|---|---|---|
| Start (road1) | **Miecz treningowy** (krótki miecz, Siła +1), Łatana tunika, Znoszone portki, Trzewiki skórzane, Pas sznurkowy (2 pętle) | pas: 1× HP, 1× STA; sakwa: 1× HP, 1× STA | puste | Miecz Pana Dobromira, Hełm weterana (z nosalem), Stara zbroja (kolczuga), **bez tarczy**; na Chabrze |
| Po wozie (jeśli pomógł) | bez zmian | + mikstura STA | — | −10 STA |
| Wilki, Brunon | bez zmian (giermek nie walczy) | — | — | walczy, traci HP |
| Po kopcu | broń po zbirze: **pałka albo puginał** (losowa jakość); jeśli wylosowano: czapka skórzana albo kaptur na głowie, albo puklerz w lewej ręce. **Miecz treningowy znika** (nadpisany w `applyFarewell`) | + **księga** | **Miecz Pana Dobromira, Tarcza Rodu Dobromira, Hełm Pana Dobromira, Napierśnik Pana Dobromira** (od 5. poziomu) | nie żyje |
| Brzeziny | jak wyżej + Chaber | — | jak wyżej | — |

Pliki sprzętu: przedmioty i unikaty `inventory/items-v40.js` (`CAT`, `UNIQ`, `LEGACY`), rzeczy po rycerzu `story/rycerz-v47.js`, wygląd giermka z EQ `chars/chars-cialo.js` (`heroLook`).

### 3.1. Co dalej w grze zależy od prologu
- **Tarcza Rodu** (`shield_d`) gdziekolwiek u gracza → Mateusz ją rozpoznaje przy pierwszej rozmowie (`mateusz-v48.js`).
- **Miecz Dobromira** (`sword_d`) → „Pokaż miecz Dobromira” u Gniewosza otwiera linię rodziny i Bognę (`rodzina-v50.js`, `gniewosz`, `krok1`).
- **Napierśnik Dobromira** (`armor_d`) → Gniewosz przekuwa go na giermka za 3 żelaza, 2 skóry i 20 monet (`rodzina-v50.js`, `krok5`).
- **Księga** → zadanie u Mateusza (nauka liter za kielich).
- **Rany Brunona** → jego zdrowie w obozie w lesie.
- **Kopiec** → scena przy grobie (`rodzina-v50.js`, `krok6`).

---

## 4. Kolizje z nowymi ustaleniami

Nowe ustalenia (Arek, 21–22.12; `OREZ.md` sekcje 1.1, 1.4, 8; `EQ-GIERMEK.md` sekcje 3 i 5): start z nożem i kijem; po prologu jedna broń po zbójach do wyboru (pałka, kord, siekiera, włócznia); miecz kupny u Gniewosza; znaleziony sprzęt „cudzy” (−20%) do dopasowania; Rynsztunek Dobromira (hełm + napierśnik na kolczudze) z juk, przekuty przez Gniewosza; giermek pasowany, idzie drogą rycerza.

| # | Gdzie | Dziś | Nowe ustalenie | Ocena |
|---|---|---|---|---|
| K1 | `freshState()` w `ui.js`; `LEGACY` w `items-v40.js` | giermek zaczyna z „Mieczem treningowym” (krótki miecz) | start: **nóż** (podręczna) i **kij** (dwuręczny) | kolizja. W kodzie nie ma noża ani miejsca na broń podręczną; kij (`staff`) jest jednoręczny |
| K2 | `zbirLoot()` w `rycerz-v47.js` | broń losowa (pałka albo puginał) z losową jakością + losowa czapka, kaptur albo puklerz | **wybór** jednej z czterech: pałka, kord, siekiera, włócznia; bez losowej jakości | kolizja, do przepisania |
| K3 | `spawnBandits()` w `world-1.js` | pomocnicy Brunona to dwaj „Zbójcy kościelni” z buławami | gracz wybiera spośród pałki, kordu, siekiery i włóczni | niespójność: broni do wyboru nie było w ręku napastników |
| K4 | `rycerz-v47.js` (`UNIQ.helm_d`, `armor_d`), `items-v40.js` (`sword_d`, `shield_d`) | cztery osobne rzeczy z blokadą „od 5. poziomu” | Rynsztunek Dobromira jako **zestaw** (hełm + napierśnik), wymóg Siły zamiast poziomu, „cudzy” do dopasowania u Gniewosza | kolizja w liczbach i zasadzie; fabuła zgodna |
| K5 | `freshState()` (`S.master.eq`) | Dobromir nosi „Hełm weterana” i „Starą zbroję”, tarczy nie ma | giermek dziedziczy hełm z przyłbicą, napierśnik i Tarczę Rodu | niespójność: gracz nie widzi na mistrzu tego, co potem wiezie w jukach i co rozpoznaje Mateusz |
| K6 | `story.js` (`start`, `applyFarewell`, teksty) | „Wysłużony miecz Dobromira” (i tak nadpisywany przez `rycerz-v47.js`); w skip „Masz konia, miecz…”; narracja „Przy jednym ze zbirów znajdujesz broń i kawałek rynsztunku”; log „(od 5. poziomu)” | nóż, kij, wybór broni | teksty do poprawy |
| K7 | `farewell` krok 1, `S.prologue.knighted` | pasowanie jest w tekście, ale nic nie zmienia | kierunek rycerz | brak kolizji, luka: pasowanie bez śladu w grze |
| K8 | lekcje w `intro`/`skip` | bonusy: STA, Siła, regeneracja, HP | cechy **Siła i Koncentracja** (EQ-GIERMEK sekcja 3), kij i kord wymagają K 4 | kolizja dopiero przy wdrażaniu cech S/K; na razie bez zmian |
| K9 | prolog w ogóle | giermek nie walczy, gracz gra Dobromirem | nóż i kij giermka | brak kolizji: nóż i kij widać w EQ i na postaci, ale w prologu ich się nie używa |
| K10 | zapisy graczy (`upgradeState33` i nakładki) | po prologu mają pałkę albo puginał z jakością, czapkę/kaptur/puklerz, rzeczy pana „od 5. poziomu” | nowe przedmioty i zasady | potrzebna migracja (jak `upgradeState41`) |
| K11 | `tools/test-gra.py` | sprawdza tylko, czy prolog startuje | — | dopisać sprawdzenie sprzętu po kopcu |

---

## 5. Plan wdrożenia małymi krokami

Każdy krok to osobna wersja (bump, CHANGELOG, testy, zero błędów w konsoli), w pionie i poziomie, w obu motywach. Kroki 1–5 dotyczą tylko prologu i startu; reszta `OREZ.md` (poziomy 0–3 dla całego sprzętu, okazja, biegłość, nowi wrogowie) idzie osobno.

**Krok 1. Nóż, kij i kord w kodzie** (`items-v40.js`, `eq-v40.js`, `chars-cialo.js`)
- Nowe wpisy: nóż (broń podręczna), kij jako dwuręczny (bez tarczy), „Krótki miecz” → **Kord**.
- Miejsce na broń podręczną w EQ (na razie tylko pokazane, bez okazji w walce).
- Wygląd: kij i nóż na postaci giermka (dziś `heroLook` rysuje broń z EQ). Jeśli grafik Arka jeszcze nie ma, tymczasowo rysunek kodem.

**Krok 2. Start giermka** (`freshState()` w `ui.js`)
- Zamiast „Miecza treningowego”: kij w rękach, nóż przy pasie. Tunika, portki, trzewiki, pas i mikstury bez zmian.
- Usunąć martwy „Wysłużony miecz Dobromira” z `start()` i `applyFarewell()`.

**Krok 3. Wybór broni po zbójach** (`rycerz-v47.js` → nowy plik, `story.js`, `world-1.js`)
- Pomocnicy Brunona niosą te bronie, które potem leżą na trakcie (pytanie 2).
- Nowy krok sceny `farewell` po kopcu: „Na trakcie leży broń zbójów. Bierzesz jedną.” Cztery przyciski z krótkim opisem (obrażenia, parowanie, wymóg), jak przy lekcjach. Wybrana broń do ręki, kij do juków.
- To samo w wariancie „Pomiń tutorial”, po dwóch lekcjach.
- Losowa część rynsztunku znika albo zmienia się w stałą (pytanie 3).

**Krok 4. Rynsztunek Dobromira** (`rycerz-v47.js`, `items-v40.js`, `rodzina-v50.js`, `freshState`)
- Blokada „od 5. poziomu” → wymóg Siły (miecz S 6 i K 6, tarcza i rynsztunek S 6).
- Hełm i napierśnik jako zestaw „Rynsztunek Dobromira”; Gniewosz w `krok5` przekuwa całość.
- Dobromir w prologu nosi dokładnie te rzeczy (hełm, napierśnik na kolczudze, Tarcza Rodu), żeby gracz je znał, zanim trafią do juków (pytanie 5).

**Krok 5. Teksty i migracja** (`story.js`, `rycerz-v47.js`, `upgradeState33`, `tools/test-gra.py`)
- Poprawione kwestie (sekcja 6), korekta po polsku.
- Stare zapisy po prologu: pałka i puginał zostają (puginał staje się bronią podręczną), giermek dostaje nóż, jeśli nie ma podręcznej; „Krótki miecz” → kord; rzeczy pana tracą blokadę poziomu.
- Test: po kopcu giermek ma wybraną broń, nóż, kij w jukach i cztery rzeczy pana.

Potem (poza prologiem): poziomy 0–3 i „cudzy” dla całego sprzętu, Gniewosz jako pierwszy rzemieślnik do dopasowania; cechy S/K i nowe lekcje (K8); okazja w walce turowej (nóż).

---

## 6. Propozycje nowych kwestii (do oceny)

- farewell, krok 1, Dobromir (zamiast obecnego zdania o rzeczach): „Weź księgę. Miecz, tarczę i rynsztunek też. Za wcześnie ci na nie, ale dorośniesz.”
- farewell, krok 2, narracja: „Mistrz umiera. Zawijasz jego rzeczy w derkę i troczysz do juków. Masz swój kij i nóż. Na trakcie leży broń zbójów.”
- farewell, nowy krok 4 (wybór): „Bierzesz jedną. Na więcej nie masz siły ani miejsca.” Przyciski: „Pałka.” / „Kord.” / „Siekiera.” / „Włócznia.”, z opisem w drobnym druku.
- Po wyborze: „Kij przywiązujesz do juków. Dosiadasz Chabra.”
- skip, koniec (zamiast „Masz konia, miecz i nieodczytaną księgę”): „Masz konia, kij, nóż i nieodczytaną księgę. Rzeczy mistrza jadą w jukach. Misje poznasz w rozmowach.”

---

## 7. Pytania do Arka

1. **Broń wybrana po zbójach: „cudza” czy od razu na miarę?** Rekomendacja: cudza (−20%). Pierwsza rozmowa z Gniewoszem uczy wtedy dopasowania, a koszt jest mały (5 monet).
2. **Kto napada z Brunonem?** Dziś dwóch „Zbójców kościelnych” z buławami. Rekomendacja: czterech pomocników, każdy z jedną z broni do wyboru (Leśny napastnik z pałką, Leśny napastnik z siekierą, Oskrzydlający z kordem, Włócznik). Finał i tak jest ustalony po 3 rundach, więc trudność rośnie niewiele. Prostsza wersja: zostaje dwóch, a wybór tłumaczy narracja („banda zostawiła na trakcie broń”).
3. **Część rynsztunku po zbirze** (dziś losowo czapka, kaptur albo puklerz). Rekomendacja: zamiast tego **tarcza okrągła** (cudza), bo wszystkie cztery bronie są jednoręczne, a `OREZ.md` i tak nazywa ją tarczą startową po prologu. Czapka i kaptur odpadają: na start sama tunika.
4. **Kij po wyborze**: do juków (rekomendacja) czy zostaje w ręku, a wybrana broń jedzie w jukach?
5. **Dobromir w prologu w swoim rynsztunku i z Tarczą Rodu?** Rekomendacja: tak. Wymaga poprawki wyglądu Dobromira (`chars`), więc najpierw projekt w artefakcie.
6. **Pasowanie**: czy ma zostawić ślad w grze (np. „pasowany” w karcie postaci), czy na razie zostaje samo w tekście? Rekomendacja: na razie tekst, ślad razem z barwami rodu.
7. **Czy rzeczy pana są „cudze”?** Rekomendacja: tak, poziom 0, a przekucie u Gniewosza (`krok5`) daje poziom 1. To fabularnie to samo, co już jest („Dobromir miał ramiona jak drzwi od stodoły”).

---

## 8. Archiwum: kwestie prologu (8.12.2026, wdrożone v44.1–v48.1)

Cel podróży: Dobromir czuł, że to jego ostatnia droga, i chciał odnaleźć swoje dzieci i je przeprosić. Zapisał je w księdze. Giermek nie zna liter. Gracz niczego nie musi.
Zmieniamy tylko teksty i dodajemy kwestie, mechanika i bonusy bez zmian (`story.js`, `resumeScene`).

### intro, krok 0 (przed pytaniem o prowadzenie)
- Giermek: „Panie, trzeci tydzień w drodze. Dokąd my właściwie jedziemy?”
- Dobromir: „Przed siebie. Na razie ci wystarczy.”

### wolfVictory (po kwestii o księdze)
- Narracja: Dobromir otwiera księgę, wodzi palcem po jednej stronie i szybko ją zamyka.
- Giermek: „Co tam jest, panie?”
- Dobromir: „Stare długi.”

### farewell, krok 1 (po „Klęknij… Strzeż słabszych”)
- Dobromir: „Pytałeś, dokąd jedziemy. Nie na służbę, młody. Jechałem przeprosić.”
- Dobromir: „Mam w tych stronach dzieci. Nie wszystkie nawet widziałem. Zapisałem je w księdze.”
- Dobromir: „Nic im nie musisz. Ale gdybyś kiedy chciał… powiedz któremuś, gdzie leżę.”
- Giermek: „Przyrzekam strzec słabszych. Ale ja nie znam liter.”
- Dobromir: „W Brzezinach jest kościół. Znajdź kogoś, kto je zna.”

### farewell, wybór (wdrożone w v45)
Zamiast kwestii „Przyrzekam strzec słabszych. Ale ja nie znam liter.” gracz wybiera odpowiedź (iluzja wyboru, bez skutków):
- „Tak, oczywiście.” → Giermek: „Tak, oczywiście, panie. Przyrzekam.” Dobromir: „Wiedziałem, że mogę na ciebie liczyć. Tylko najpierw naucz się liter, bo imion nie przeczytasz.” „W Brzezinach jest kościół. Ksiądz cię nauczy.”
- „Ale nie umiem czytać.” → Giermek: „Przyrzekam strzec słabszych. Ale ja nie umiem czytać.” Dobromir: „Wiem, młody. To się naucz.” „W Brzezinach jest kościół. Znajdź kogoś, kto zna litery.”

### farewell, krok 2
- Narracja (dopisać): Pod starym dębem przy trakcie usypujesz kopiec. Tylko ty wiesz, gdzie leży.

### skip (pominięty tutorial)
- „Mistrz zginął z ręki Brunona Żelaznego. Przed śmiercią wyznał, że jechał odnaleźć swoje dzieci. Ich imiona są w księdze, której nie umiesz przeczytać. Pochowałeś go pod starym dębem. Docierasz do Brzezin. Przydziel dwie lekcje.”

### Po kielichu (wdrożone w v48.1, kwestia przy oddaniu kielicha; dalszy ciąg z linią rodziny)
- Mateusz: „Tu są imiona, młody. Pierwsze: Bogna, z łaźni.”

### Rzeczy po rycerzu (wdrożone w v47.0)
Wdrożenie: `assets/js/rycerz-v47.js`. Hełm Pana Dobromira: Życie +8, Parowanie +3 (poziom 5, Siła 6). Napierśnik Pana Dobromira: Życie +12, Parowanie +2, Regeneracja −1 (poziom 5, Siła 7). Po zbirze: pałka albo puginał i czapka, kaptur albo puklerz, losowej jakości. Liczby tymczasowe. Odkup sprzedanych rzeczy dojdzie razem z handlem.

Zastępuje „Weź miecz i księgę” oraz „Hełm i zbroja są zbyt duże… Zabierasz miecz i księgę”.
- farewell, krok 1, Dobromir: „Weź księgę. Miecz, tarczę, hełm i zbroję też. Za wcześnie ci na nie, ale dorośniesz.”
- farewell, krok 2, narracja: „Zawijasz rzeczy mistrza w derkę i troczysz do juków. Przy jednym ze zbirów znajdujesz broń i kawałek rynsztunku. Na początek musi wystarczyć.”
- skip: dopisać, że miecz, tarcza, hełm i zbroja mistrza jadą w jukach.

Mechanika:
- Miecz, tarcza, hełm i zbroja Dobromira to mocne przedmioty (od 5. poziomu) w jukach, zajmują miejsce. Miecz i tarcza są w `items-v40.js` (`sword_d`, `shield_d`), hełm i zbroję trzeba dodać.
- Startowa broń i jedna część zwykłego kompletu po zbirze, zawsze, bez względu na przebieg walki. Zastępują „Wysłużony miecz Dobromira”.

### Ciąg zdarzeń
1. Dawno temu: Dobromir i Mateusz walczyli ramię w ramię, Dobromir wyniósł go z bitwy.
2. Przed prologiem: banda Brunona ograbia kościół w Brzezinach (kielich).
3. Uciekając z łupem, banda trafia na Dobromira i giermka. Dobromir ginie, ale ciężko rani Brunona, który ucieka bez rzeczy rycerza do lasu za wsią.
4. Giermek chowa mistrza i z jego rzeczami jedzie do Brzezin.
5. Mateusz rozpoznaje tarczę.

### Mateusz rozpoznaje tarczę (wdrożone w v48.1, `mateusz-v48.js`)
- Mateusz: „Stój. Skąd masz tę tarczę?”
- Mateusz: „Znam to złote pole. Właściciel tej tarczy wyniósł mnie kiedyś z bitwy na plecach.”
- Mateusz: „Takiej tarczy nikt nie oddaje po dobroci. Jesteś jego giermkiem albo go okradłeś.”
Wybór (bez skutków):
- „Byłem jego giermkiem.” → Mateusz: „Byłeś… Więc on nie żyje.”
- „A jeśli ukradłem?” → Mateusz: „Złodziej nie przyniósłby jej do kościoła. Mów, co się stało.”
Dalej wspólnie:
- Giermek: „Napadli nas na trakcie. Ich herszt zezował i walczył młotem.”
- Mateusz: „Brunon. To on ograbił mój kościół. Mówią, że dowlókł się do lasu ledwo żywy. Teraz wiem, kto go tak urządził.”
- Mateusz: „Odzyskaj kielich, a nauczę cię liter. Wtedy sam przeczytasz, co ci zostawił.”
