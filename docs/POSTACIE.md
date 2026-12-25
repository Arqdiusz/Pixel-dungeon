# POSTACIE.md: wszystkie postacie gry „Ostatnia droga (Giermek)”

Jedno miejsce z wiedzą o postaciach dla agentów i programistów: kto jest w grze, skąd się bierze, jak wygląda, co mówi i co zmienia, oraz w którym pliku tego szukać. Stan kodu na 19.12.2026 (gałąź `main`, wersja z `VERSION.txt`).

Zasada: **kod jest ważniejszy od tego dokumentu.** Numery linii są orientacyjne, szukaj po nazwie funkcji lub klucza. Po dodaniu albo zmianie postaci dopisz ją tutaj.

## Spis treści

1. [Szybka mapa: gdzie co jest w kodzie](#1-szybka-mapa-gdzie-co-jest-w-kodzie)
2. [Jak zbudowana jest postać (dane wspólne)](#2-jak-zbudowana-jest-postać-dane-wspólne)
3. [Bohater i prolog: Giermek, Pan Dobromir, Chaber](#3-bohater-i-prolog)
4. [Przeciwnicy stali: Brunon Żelazny](#4-brunon-żelazny)
5. [Zbóje, rozbójnicy i zwierzęta: typy wrogów i losowanie wyglądu](#5-zbóje-rozbójnicy-i-zwierzęta)
6. [Rodzina z łaźni: Bogna, Jagna, łaziebne](#6-rodzina-z-łaźni)
7. [Mieszkańcy Brzezin i okolic](#7-mieszkańcy-brzezin-i-okolic)
8. [Postacie tylko w scenach (bez figury na mapie)](#8-postacie-tylko-w-scenach)
9. [Postacie wzorcowe edytora v2 i kukły 3D (Jagna, Bogna, Małgorzata, Stach)](#9-postacie-wzorcowe-edytora-v2-i-kukły-3d)
10. [Gdzie zapisane są ustawienia wyglądu](#10-gdzie-zapisane-są-ustawienia-wyglądu)
11. [Jak dodać nową postać (lista kontrolna)](#11-jak-dodać-nową-postać)
12. [Znane osobliwości i pułapki](#12-znane-osobliwości-i-pułapki)

---

## 1. Szybka mapa: gdzie co jest w kodzie

| Co | Plik | Klucz / funkcja |
|---|---|---|
| Statystyki bohatera i Dobromira na starcie | `assets/js/ui/ui.js` | `freshState()` → `S.p`, `S.master` |
| Typy wrogów (statystyki walki) | `assets/js/core/init-01.js` | `TYPES[0..5]` |
| Tworzenie wroga na mapie | `assets/js/world/world-1.js` | `enemy(id, type, x, y, alert, weak)` |
| NPC na mapach (stare mapy) | `assets/js/world/world-1.js` | `makeMaps()`, `civilian()` |
| NPC wsi Brzeziny (nowa wieś 48×48) | `assets/js/world/village-v41.js` | `V.NPCS`, `V.apply()` |
| Dodatkowi NPC wsi (Bogna, Jagna, Stach, Olek, Jakub) | `assets/js/chars/postacie-v48.js` | `NPC`, `upgrade()`, flaga `S.flags.npc48` |
| Bartosz, łowczy | `assets/js/world/forage-v43.js` | `setupForest()`, `hunterDialog()` |
| Wygląd SVG (portrety, karty) wszystkich ludzi | `assets/js/chars/chars-v39.js` | `HEROES`, `GIRLS`, `NAMED`, `figure()` |
| Wygląd Bogny, Jagny, Stacha, Olka, Jakuba | `assets/js/chars/postacie-v48.js` | `H.bogna`, `H.jagna48`, `H.stach`… |
| Postacie na wspólnym modelu ciała (`cialo:true`) | `assets/js/chars/chars-cialo.js`, `cialo-v56.js` | `ChCialo`, `Cialo.front`, `figureCialo()` |
| Losowi zbóje (wygląd i przezwisko) | `assets/js/chars/chars-v39.js` | `bandit(seed)` |
| Zwierzęta (wilk, niedźwiedź, dzik) | `assets/js/chars/chars-v39.js` | `BEASTS`, `beastRoll()`, `beast()` |
| Który rysunek dla którego wroga | `assets/js/chars/chars-v39.js` | `TYPE39`, `personOf(e)`, `svgFor()` |
| Portret mówiącego w rozmowie | `assets/js/chars/chars-v39.js` | `speaker(type, name)` |
| Małe figurki na planszy | `assets/js/ui/render-1.js`, `postacie-v48.js` | `little()`, `NPC48.draw`, `SPR` |
| Rozmowa z NPC (domyślna) | `assets/js/story/story.js` | `talk()`, `priestDialog()` |
| Prolog i sceny | `assets/js/story/story.js` | `resumeScene()`, `applyFarewell()` |
| Linia „Rodzina z łaźni” | `assets/js/story/rodzina-v50.js` | `Rodzina50`, `S.flags.rodz` |
| Romans z Jagną, obiad u Bogny, Dorota | `assets/js/story/romans-v52.js` | `Romans52` |
| Przysługi dla Jagny, Maciek parobek | `assets/js/story/przyslugi-v54.js` | |
| Mateusz i tarcza | `assets/js/story/mateusz-v48.js` | `S.flags.tarcza48`, `imiona48` |
| Rzeczy po Dobromirze | `assets/js/story/rycerz-v47.js` | `Rycerz47`, `S.flags.rycerz47` |
| Dziennik zadań i sława | `assets/js/story/zadania-v49.js` | `Zadania.DEF`, `S.slawa` |
| Narzędzie do tworzenia wrogów (tryb deweloperski) | `assets/js/core/dev-v38.js` | |
| Edytor postaci v1 (archiwum) | `design/edytor-postaci/` | |
| Edytor postaci v2 i kukła 3D | `design/edytor-v2/` | `engine.js` → `PROPOZYCJE` |
| Teksty dialogów (źródło zaakceptowane) | `design/DIALOGI-*.md`, `design/PROLOG.md`, `design/BOGNA-WIECZERZA.md` | |
| Galeria zaakceptowanych postaci | `design/postacie.html`, `design/zrodla/*.html` | |

---

## 2. Jak zbudowana jest postać (dane wspólne)

### 2.1. Obiekt postaci w świecie (`S.maps[..].npcs`, `.enemies`)

- **NPC**: `{ id, name, x, y, type, dir, wander, home, text }`. `text` to kwestia domyślna, gdy NPC nie ma własnej rozmowy. `wander: true` = chodzi wokół `home`.
- **Wróg**: obiekt z `enemy()` w `world-1.js`: `{ id, type, name, level, hp, max, sta, maxSta, damageScale, weak, armor, state, patrol… }`. `name` i statystyki biorą się z `TYPES[type]`. `weak: true` daje 70% życia i staminy oraz 60% obrażeń.

### 2.2. Pole `type` (liczba)

Jedno pole służy trzem celom: statystykom wroga (`TYPES`), kolorowi figurki (`little()`) i wyborowi portretu (`speaker()`).

| `type` | Znaczenie |
|---|---|
| −1 | bohater (Giermek) w rozmowach |
| 0–5 | typy wrogów z `TYPES` (rozdz. 5) |
| 4 | **także** kobiety NPC (Bogna, Jagna, łaziebne, Hanka, Zosia, Marysia). Na planszy rysuje je `NPC48`/wieś, statystyk nie mają |
| 6 | strażnik (Radosz, Strażnik bramy) |
| 8 | ksiądz (Mateusz) |
| 9 | zwykły mieszkaniec (mężczyźni, Marta, Anna, Kupiec) |
| 10 | Dobromir |

### 2.3. Opis wyglądu (obiekt `C` w `HEROES`)

Każda postać SVG to obiekt `{ name, note, body, face, look, eq, pose?, profil?, cialo? }`:

- `body`: proporcje. Mężczyźni: `sw` barki, `w` pas, `belly` brzuch, `ct`/`hy` wysokości, `lw` nogi, `arm` ręce, `fr` przedramię, `hs` skala głowy, `nk` szyja, `h` wzrost. Kobiety (`fem:true, v2:true`): dodatkowo `sh` barki, `ch` klatka, `wa` talia, `hp` biodra, `bsz` rozmiar biustu (0–1), `btpl` kształt biustu (`drobne`, `rozchylone`, `zlaczone`, `lezki`, `kule`, `plaskie`, `plytkie`, `boczne`, `smukle`), `tum` brzuszek. Giermek ma też suwaki wspólnego modelu ciała (`tusza`, `pec`, `mies`, `pos`, `obrys`…).
- `face`: `hw`/`hh` wymiary głowy, `jaw`, `eyes` (`round`, `narrow`, `angry`, `sleepy`, `wide`, `patch`, `cross`, `happy`, `mruz`, `hero`), `brow`, `mouth`, `nose` (`n_roman`, `n_greek`, `n_snub`…), `ears`, `extras` (`scar`, `freckles`, `wrinkles`, `blush`, `mole`, `cleft`…), `tf` przesunięcia części twarzy.
- `look`: `skin`, `hair`, `style` (fryzura), `beard`, `herald`/`herald2` (barwy herbu).
- `eq`: rysowany strój i przedmioty: `helm`, `armor`, `pants`, `boots`, `weapon`, `left`, kolory `col`, `bodice`, `sash`, `apron`, `kerch`.
- `pose`, `profil`: poza i widok z boku z edytora.
- `cialo: true`: postać rysuje wspólny model ciała z edytora (`chars-cialo.js` + `cialo-v56.js`, funkcja `figureCialo()`), a nie zwykły `figure()`. Mają to Giermek i Bogna.

Kolory nowych postaci (od v48) są zmiennymi `--pg-…` w `assets/css/theme.css` i czyta się je przez `K('--pg-…')`/`Kolor()`. Starsze postacie (Dobromir, Mateusz, dziewczęta z `GIRLS`) mają kolory wpisane w kodzie.

### 2.4. Trzy sposoby rysowania

1. **Figurka na planszy**: `little()` w `render-1.js` (płaskie prostokąty, kolor z typu). Bogna, Jagna, Stach, Olek, Jakub mają własne figurki z `SPR` w `postacie-v48.js` (`NPC48.draw`).
2. **Postać SVG** (karta, oś tury, popiersie): `Chars39.svgFor(ent, 'full'|'bare'|'portrait'|'face')`.
3. **Portret w rozmowie**: `Chars39.speaker(type, name)`. Planowane: twarze w rozmowach będą generowane na nowo z wyglądu postaci z edytora lub generatora postaci (rozdz. 12, pkt 2). Kolejność wyboru: imię w `NAMED` (Bogna, Jagna, Stach, Olek, Jakub) → typ 10/Dobromir → 5/Brunon → 8/Mateusz → **9/Kupiec** → imię z `GIRLS` → imię kończące się na „a” = `HEROES.jagna` → typ 6/Strażnik (losowy zbój w hełmie) → `HEROES.rolnik`. Skutki tej kolejności opisuje rozdz. 12.

---

## 3. Bohater i prolog

### Giermek (postać gracza)

- **Rola**: bohater, giermek Pana Dobromira. Po prologu dostaje konia, księgę i rzeczy mistrza.
- **Statystyki startowe** (`freshState`, `S.p`): poziom 1, życie 32, stamina 28, siła 4, regeneracja 3, parowanie 15. Ekwipunek: Miecz treningowy, Łatany kaftan, Znoszone spodnie, 2 mikstury życia i 2 staminy. Po prologu (`rycerz-v47.js`): losowa broń i część rynsztunku po zbirze, a miecz, tarcza, hełm i zbroja Dobromira w jukach (od 5. poziomu).
- **Wygląd**: `HEROES.giermek` w `chars-v39.js` (ok. l. 98), `cialo: true`. Szczupły, kanciasta szczęka z dołkiem, rzymski nos, półuśmiech, krótkie włosy, piegi, zarost wzdłuż żuchwy. Skóra i włosy ze zmiennych `--pg-giermek-skora`, `--pg-giermek-wlosy` (nadpisuje `postacie-v48.js`). Rysowany strój zależy od założonego ekwipunku (`heroLook()`, wygląd przedmiotu wybiera `appearance % 3`).
- **Sława i przydomek**: `S.slawa` (`zadania-v49.js`), progi: Giermek, Zbrojny (10), Rycerz z Brzezin (25).

### Pan Dobromir

- **Rola**: rycerz, mistrz giermka. W prologu gracz nim steruje (`S.master`, `asMaster()`). Ginie z ręki Brunona w scenie „Ostatnia przysięga” (`applyFarewell()`). Ojciec Bogny i dziadek Jagny (o tym gra mówi dopiero w linii rodziny).
- **Statystyki** (`S.master`): poziom 6, życie 110, stamina 90, siła 18, Koncentracja 8, regeneracja 8, parowanie 35% (razem z ekwipunkiem). Rzeczy (`dobromir-v62.js`): miecz, Tarcza Rodu, sztylet, hełm, zbroja, rękawice z karwaszami, nogawice kolcze z trzewikami, krzyżyk (talizman) i własne flaszki przy pasie. Krzyżyk po jego śmierci nosi giermek.
- **Wygląd**: `HEROES.dobromir`: szeroki w barkach, lekki brzuszek, zmrużone oczy, duży nos, siwa broda. Hełm z nosalem, płyta, tarcza w herbie (złote pole).
- **Po śmierci**: grób (kopiec pod dębem) na trakcie `road3`, flaga `S.flags.grob48`, rysunek `NPC48.grave`. Przedmioty unikatowe `sword_d`, `shield_d`, `helm_d`, `armor_d`, `krzyzyk_d` (`items-v40.js`, `rycerz-v47.js`).
- **Dialogi**: sceny prologu w `story.js` (`intro`, `traveller`, `wolfAmbush`, `banditIntro`, `farewell`), teksty w `design/PROLOG.md`.

### Chaber (koń)

- `S.p.horse`: poziom 1, moc szarży 30. Wprawa rośnie z jazdą. Karta konia: `ui.js` (`type === 'horse'`). Rysunek: `horseDraw()` w `render-1.js`.

---

## 4. Brunon Żelazny

- **Rola**: główny przeciwnik etapu, przywódca zbójców. Zabija Dobromira w prologu, okradł kościół z kielicha.
- **Typ**: `TYPES[5]` „Brunon Żelazny”: poziom 2, życie 34, stamina 32, obrażenia 4–6, specjalność „Miażdżący cios”. W prologu (`spawnBandits()`) jest wzmocniony: życie 80, poziom 4, pancerz 0,45. W obozie (`brunonCamp`, mapa `forest`) po prologu ma `max(22, 34 − bossWounds)` życia, czyli mniej, jeśli Dobromir go ranił.
- **Wygląd**: `HEROES.brunon` (nazwa robocza): duży, tępy rozbójnik, zez, zdziwione brwi, rozdziawiona gęba z jednym zębem, kartoflany nos, łatany kaftan, młot dwuręczny (`maul`). Na planszy figurka powiększona o 12%.
- **Skutki**: pokonanie i podniesienie kielicha → zadanie „Kielich i księga” u Mateusza.

---

## 5. Zbóje, rozbójnicy i zwierzęta

W kodzie nazywają się **rozbójnicy** albo **zbójcy** (`bandit`, komentarz „rozbójnicy (losowi)”). To leśni napastnicy, zbóje i złodzieje, nie barbarzyńcy.

### 5.1. Typy wrogów (`TYPES` w `init-01.js`)

| Nr | Nazwa | Poz. | Życie | Stamina | Koszt ataku | Obrażenia | Zasięg | Specjalność | Rysunek (`TYPE39`) |
|---|---|---|---|---|---|---|---|---|---|
| 0 | Leśny napastnik | 1 | 16 | 24 | 6 | 2–4 | 1 | Mocny cios | losowy zbój z pałką (`club`) |
| 1 | Oskrzydlający | 2 | 16 | 22 | 6 | 2–4 | 1 | Doskok | losowy zbój z krótkim mieczem |
| 2 | Włócznik | 3 | 22 | 26 | 8 | 3–5 | 2 | Mocne pchnięcie | losowy zbój z włócznią |
| 3 | Wygłodniały wilk | 1 | 21 | 18 | 7 | 4–7 | 1 | Szarpnięcie | losowy wilk (`beastRoll('wolf')`) |
| 6 | Basior, szef watahy (v60) | 2 | 60 | 30 | 7 | 5–8 | 1 | Szarpnięcie | wilk, wygląd stały (`e.bestia`: siwy, większy, blizna, rozerwane ucho); prolog, nie ginie, ucieka do jamy (`prolog-v60.js`) |
| ostatnie | Jakub Bednarz (v78) | 1 | 12 | 20 | 6 | 2–3 | 1 | Zamach pobijakiem | tylko „Dłużnik Bogdana”, twarz z rozmów (`dluznik-v78.js`) |
| ostatnie | Basior w Wilczej jamie (v78) | 3 | 29 | 30 | 7 | 3–5 | 1 | Szarpnięcie | pierwsze trafienie: krwawienie na 3 tury, nie ucieka (`jama-v78.js`) |
| po Basiorze | Niedźwiedź (v66) | 3 | 34 | 30 | 9 | 4–7 | 1 | Cios łapą | `beast: 'bear'`; las, od 2. poziomu postaci (`bandy-v66.js`) |
| dalej | Zbóje z Kruczego Jaru (v66): Wyrostek, Przybłęda, Procarz, Złodziejka, Drwal, Młocarz, Osiłek, Kłusownik, Dezerter, Herszt | 1–4 | | | | | | | liczby i wygląd: `design/wrogowie/BANDA-LESNA.md`, kod: `JAR` w `bandy-v66.js` |
| 4 | Zbójca kościelny | 1 | 14 | 20 | 6 | 2–3 | 1 | Ciężkie cięcie | losowy zbój z buzdyganem |
| 5 | Brunon Żelazny | 2 | 34 | 32 | 8 | 4–6 | 1 | Miażdżący cios | `HEROES.brunon` |

### 5.2. Gdzie pojawiają się wrogowie

| Miejsce | Kto | Kod |
|---|---|---|
| Prolog, Wilcza polana (`road2`) | 3 wilki (lekcja walki) | `spawnWolves()` w `world-1.js` |
| Prolog, Napad Brunona (`road3`) | od v60.8 czterech zbirów: Zbójca kościelny z pałką (`escortA`), Oskrzydlający z kordem (`escortB`), Leśny napastnik z siekierą (`escortC`), Włócznik (`escortD`) + Brunon; broń z `e.bron` | `spawnBandits()` |
| Las, obóz Brunona (`forest`) | 2 Zbójców kościelnych (`church1/2`) + Brunon (`brunonCamp`) | `makeMaps()` |
| Napad na obóz gracza | wilk + Leśny napastnik, osłabieni (`weak`), jeśli obóz był bezpieczniejszy | `makeCampMap(weak)` |
| Tryb deweloperski | dowolny typ i liczba | `dev-v38.js` |

Typy 1 (Oskrzydlający) i 2 (Włócznik) są zdefiniowane, ale na stałych mapach ich nie ma (tylko przez `dev-v38.js`).

### 5.3. Jak losuje się wygląd zboja (`bandit(seed)` w `chars-v39.js`, ok. l. 627)

Wygląd nie jest zapisywany. Liczy się go za każdym razem z ziarna, więc ten sam wróg zawsze wygląda tak samo. Ziarno: `hash(e.id)` w `personOf(e)`. Generator `rng(seed)` jest deterministyczny.

1. **Płeć**: 35% kobieta, 65% mężczyzna.
2. **Ciało**:
   - mężczyzna: barki `sw` 40–64, pas `w` 20–34 (+ do 6 za tuszę), brzuch 6–20 przy tuszy > 0,55, inaczej 0–5, nogi, ręce, przedramię, głowa 0,8–1, szyja 0–8, wzrost `h` 0,88–1,12;
   - kobieta: jedna z 7 figur `FEM_TYPES` (Klepsydra, Gruszka, Łyżka, Odwrócony trójkąt, Prostokąt, Jabłko, Romb) × wariant `FEM_VAR` (szczupła, normalna, gruba), losowy kształt biustu z `FEM_BUSTS`, rozmiar `bsz` 0,05–1, wzrost 0,86–1,04.
3. **Twarz**: oczy, usta i nos z list (u mężczyzn więcej nosów i oczy `cross`), uszy 0,8–1,3. Dodatki: blizna 25%, piegi 20%, zmarszczki 25% (mężczyźni), zrośnięte brwi 15% (mężczyźni).
4. **Wygląd**: skóra z 7 odcieni (`SKINS`), włosy z 8 (`HAIRS`), fryzura (kobiety: `long`, `braid`, `bun`, `messy`; mężczyźni: `short`, `messy`, `bald`, `swept`), broda (brak, szczecina, pełna, długa, wąsy), barwa herbu z 5.
5. **Strój**: hełm (brak, czapka, kapalin), kaftan (koszula, tunika, przeszywanica, kolczuga), spodnie. **Broń i tarczę nadpisuje typ wroga** (`TYPE39`), więc z losowania zostaje tylko strój.
6. **Imię i przezwisko**: imię z `NAMES` (Bolko, Zdzich, Mszczuj, Wojsław, Racibor…) albo `NAMES_F` (Jadwiga, Zbysława, Dobrawa…). Przezwisko pasuje do wyglądu: Gruby/Brzuchaty, Łysy, Szczerbaty, Krzywonos, Nochal, Czerwononos, Rudy, Chudy, Byk/Tur, Jednooki, Szrama, Wesoły, Głupek/Gamoń, Ponury, Mały/Kurdupel, Długi, u kobiet Krągła, Pyszna. Słownik `FEM` zmienia je na formę żeńską. Bez dopasowania: Kulawy, Mrukliwy, Cichy, Prędki.
7. Wynik: `{ name, body, face, look, eq, note: 'Rozbójnik losowy — ziarno N.' }`. Imię zboja nie jest dziś nigdzie pokazywane w grze (karta wroga pokazuje nazwę typu).

`bandit()` służy też do portretu **Strażnika traktu** (typ 6) w rozmowie: zbój z ziarna imienia, w hełmie z nosalem.

### 5.4. Zwierzęta (`BEASTS`, `beastRoll(kind, seed)`)

- **Wilk** (w walce): imiona Szary, Basior, Wadera, Siwy, Czarny (Czarny i Siwy mają własny kolor futra), rozmiar ±4%.
- **Niedźwiedź** i **dzik**: rysunki gotowe w `BEASTS` (Bury, Kudłacz, Niedźwiedzica, Stary; Odyniec, Locha, Warchlak, Kudłaty), ale nie ma ich wśród `TYPES`, więc w walce jeszcze nie występują.
- Losowane: futro, brzuch, rozmiar, złość (60%), blizna (25%), naderwane ucho (25%), ślepe oko (10%).
- **Zwierzyna łowna** (zając, jeleń, dzik, lis) w polowaniu to osobny system w `forage-v43.js` (`S.hunt`), bez kart postaci.

### 5.5. Zbóje z historii (nie walczą)

- „Złodziej na rynku”: scena `thief` w `story.js`, okrada Kupca (`resolveThief()`, nagroda 6 monet, flaga `S.flags.savedMerchant`).
- „Zbójnicki ekwipunek”: zestaw przedmiotów w `items-v40.js` (`zboj`).

---

## 6. Rodzina z łaźni

Linia fabularna „Rodzina z łaźni” (`rodzina-v50.js`, `romans-v52.js`, `przyslugi-v54.js`). Stan całej linii: `S.flags.rodz` (pola opisane w nagłówkach plików). Teksty: `design/DIALOGI-RODZINA.md`, `DIALOGI-RODZINA-2.md`, `DIALOGI-ROMANS-DALEJ.md`, `DIALOGI-PRZYSLUGI.md`, `BOGNA-WIECZERZA.md`. Plan: `design/ZADANIA.md`.

Powiązania: Dobromir spędził w Brzezinach jedną zimę z Wiesławą z łaźni. Ich córka to **Bogna**, a jej córka to **Jagna**. Gniewosz pisał o tym Dobromirowi, ale ten nigdy nie odpisał.

### Bogna, gospodyni łaźni (`id: 'bogna'`)

- **Rola**: właścicielka łaźni, nieślubna córka Dobromira, matka Jagny. Szorstka, nieufna.
- **Na mapie**: wieś, przy łaźni (33, 30), typ 4. Dodana przez `postacie-v48.js`.
- **Wygląd**: `H.bogna` w `postacie-v48.js` (ok. l. 46), `cialo: true`. To ustawienia Arka z edytora (10.12, plik projektu `edytor/postacie/bogna-arek.json`): krągła, wysoko upięty kok, chusta, fartuch, klucze, zmrużone oczy. Kolory `--pg-bogna-*`. Figurka: `SPR.bogna`.
- **Rozmowy i skutki**:
  - kąpiel: 3 monety, godzina, pełna stamina;
  - krok 2: wyrzuca giermka (Dorota wyprowadza), krok 3: zleca zioła (po 2 pęki rumianku i szarotki);
  - 4d, 5a, 6a: rozmowy po wpisie w księdze, dokłada się do zbroi (`bognaDolozyla`), idzie na grób ojca (zaufanie +3, sława +2, przydomek „litościwy”);
  - zaufanie `zaufanieBogny`; obiad u Bogny (zaufanie ≥ 3), noc z Bogną jako opcja (`bognaNoc`), R4: Bogna widzi romans z Jagną.

### Jagna, córka Bogny (`id: 'jagna48'`)

- **Rola**: wnuczka Dobromira, ciekawa świata („świat kończy się za młynem”). Postać romansu.
- **Na mapie**: wieś (37, 30), typ 4.
- **Wygląd**: `H.jagna48` (wariant B z kroku 2 grafik): smukła, `btpl: 'zlaczone'`, falowane włosy, mrużone oczy, rumieńce, grecki nos, suknia z gorsetem i pasem (`--pg-jagna-b-*`). Starsza wersja `HEROES.jagna` w `chars-v39.js` („przykład postaci kobiecej”) zostaje jako zapasowy portret kobiet.
- **Zażyłość** `rodz.zazylosc` (0–10, ukryta): prawda w kroku 2 +2, wpis 4c +2/+1, grób 6b +2, rozmowa raz dziennie +1 (4 razy), każda przysługa +1.
- **Sceny**: krok 2 (wybiega za giermkiem: prawda / kłamstwo / odmowa), 4c (prosi o wpis z księgi), 6b (grób tylko dla Jagny), R1 spacer nad rzeką (zażyłość ≥ 6), R2 rozmowa o wyjeździe, R3 noc (bez dosłowności, z przyciemnieniem), R4 Bogna wie, R5 Jagna zostaje w Brzezinach, potem wieczory z Jagną. Gniew Jagny (`jagnaGniew`), gdy dowie się o nocy z Bogną.
- **Przysługi** (`przyslugi-v54.js`): wstążka od Kupca (3 monety), pomoc przy praniu (godzina, −6 STA), obrona przed zaczepką parobka Maćka (losowo 30% raz dziennie).

### Łaziebne: Dorota, Agata, Kasia, Ewa

- **Na mapie**: wieś przy łaźni (34–38, 29–30), typ 4. Dane w `V.NPCS` (`village-v41.js`), wygląd w `GIRLS` (`chars-v39.js`, ok. l. 420–580, kolory w kodzie).
- **Dorota**: najstarsza, krągła, roześmiana, chusta, cebrzyk. Ma rolę w fabule: wyprowadza giermka w kroku 2. Jeśli widziała noc z Bogną, zaczepia po 5 dniach i można ją uciszyć (`rodz.dorota`, `tajemnica`). Bez uciszenia Jagna dowiaduje się po tygodniu.
- **Agata** (wysoka, smukła, ciemne włosy, ręcznik), **Kasia** (najmłodsza, ruda, piegi, brzozowy wiecheć), **Ewa** (jasna, złoty warkocz, cebrzyk): na razie tylko kwestie domyślne.

---

## 7. Mieszkańcy Brzezin i okolic

Wieś: lista `V.NPCS` w `village-v41.js` (pozycje na mapie 48×48) plus `NPC` w `postacie-v48.js`. Stare pozycje z `makeMaps()` są nadpisywane migracją `upgradeState41`.

| Postać (`id`) | Gdzie | Typ | Wygląd (portret) | Rola i rozmowa |
|---|---|---|---|---|
| Ksiądz Mateusz (`priest`) | wieś, kościół | 8 | `HEROES.mateusz`: starszy, chudy, tonsura, sutanna, księga | Zadanie „Kielich i księga” (`priestDialog`): pokonaj Brunona, oddaj kielich → umiejętność piesza, awans, mikstury mocy, sława +5. Rozpoznaje tarczę Dobromira (`mateusz-v48.js`). Po kielichu 4a: odczytuje imiona z księgi (otwiera krok 2 rodziny). |
| Kupiec Wojciech (`merchant`) | wieś | 9 | `HEROES.kupiec`: okrągły, czerwona suknia z futrem, kaptur | Okradany przez złodzieja w scenie `thief`. Sprzedaje wstążkę dla Jagny i żelazo do zbroi (krok 5). |
| Gniewosz, kowal (`gniewosz`) | wieś | 9 | portret Kupca na razie (rozdz. 12) | Krok 1 rodziny: poznaje miecz Dobromira, sława +1. Krok 5: przekuwa zbroję (3 żelaza, 2 skóry, 20 monet; Bogna może dołożyć 15). Zadania „Stare graty” i „Prawdziwa robota”, poziom 2 sprzętu (`kowal-v70.js`). |
| Marta, zielarka (`c0`) | wieś | 9 | portret Kupca (rozdz. 12) | Zbieractwo i nauka ziół, odtrutka, przegląd grzybów, przepisy (`herbDialog` w `forage-v43.js`, `Meals44.npcOptions('herb')`). W kroku 3 rodziny: kupno ziół (12 monet), zbieranie albo pogodzenie z Bogną. |
| Marysia, uczennica zielarki (`marysia`) | wieś | 4 | `GIRLS.marysia`: ruda, piegi, zielona suknia, koszyk | Kwestia domyślna. |
| Bogdan, karczmarz (`bogdan`) | wieś, karczma „Pod Brzozą” | 9 | portret Kupca | Miska strawy za 3 monety (`meals-v44.js`), jabłonie za karczmą (`forage-v43.js`). |
| Hanka, córka karczmarza (`hanka`) | wieś | 4 | `GIRLS.hanka`: ciemny warkocz, pieprzyk, czerwona suknia | Kwestia domyślna. |
| Zosia, córka młynarza (`zosia`) | wieś | 4 | `GIRLS.zosia`: złote włosy, wianek, niebieska suknia | Kwestia domyślna. |
| Anna, tkaczka (`c3`) | wieś | 9 | portret Kupca | Kwestia domyślna, ogródek (zbieractwo). |
| Janek, wędrowiec (`c1`) | wieś | 9 | portret Kupca | Plotka o Brunonie i kościele. |
| Wojtek, stajenny (`c2`) | wieś | 9 | portret Kupca | Zadanie „Koń to nie wóz” (`chaber-v69.js`): trzy jabłka i nauka karmienia. Potem rada o szarży Chabra. |
| Stach, rolnik (`stach`) | wieś | 9 | `H.stach`: barczysty, broda, słomkowy kapelusz, widły | Zadanie „Dzik w kapuście”, potem sprzedaje warzywa (`stach-v72.js`). Wzorzec męskiej sylwetki w edytorze v2. |
| Olek (`olek`) | wieś | 9 | `H.olek`: chudy chłopak, piegi, zmartwiona mina | „Ja tu tylko przechodzę.” Sprawca z „Uli Marty” (v78): po 20:00 śpi w szopie przy młynie, potem pracuje u Marty albo u Rocha. |
| Jakub Bednarz (`jakub`) | wieś | 9 | `H.jakub`: krępy, broda, fartuch, młotek | „Dłużnik Bogdana” i koło do „Wozu Wojciecha” (v78). |
| Bartosz, łowczy (`hunter`) | las, chata | 9 | portret Kupca | Uczy polowania (daje łuk), przepisy myśliwskie (`Meals44.npcOptions('hunter')`), skóry do zbroi w kroku 5. `forage-v43.js`. |
| Radosz, strażnik traktu (`guard`) | strażnica | 6 | losowy zbój w hełmie z nosalem (tymczasowy) | Zadanie „Zupa dla strażnicy”: zupa i gulasz przy jego ognisku, potem miska raz dziennie. Żołnierz spod Głogowa, mówi krótko i z humorem. `radosz-v72.js`. Zleca też „Maruderów spod palisady” (`maruderzy-v73.js`). |
| Wróbel, młody zbój (`wrobel73`) | strażnica, ognisko maruderów | 7 | `HEROES.wrobel73`: wariant Olka (tymczasowo) | Stoi tylko po walce w zadaniu „Maruderzy spod palisady”: oddać, puścić albo zabić. Przestraszony, poszedł za Brunonem dla jedzenia. |
| Młynarz Roch (`miller`) | stary młyn | 9 | `H.roch78`, tymczasowy wariant Kupca | „Koło stoi” (v78), sprzedaje owies. |
| Mila (`mila79`) | wieś, nocą przy sznurze Anny | 4 | ogólny portret dziewczyny, tymczasowy | Przybłęda z Kruczego Jaru, „Ktoś kradnie ze sznura” (v79). |
| Siemek, pasterz (`shepherd`) | południowe łąki | 9 | `H.siemek78`, tymczasowy wariant Stacha | „Wilcza jama” (v78). |
| Gerard, sukiennik (`gerard68`) | wieś (północne wyjście) albo plac pod bramą zamku | 9 | `HEROES.gerard68`: wariant Kupca z pełną brodą (tymczasowy) | „Wóz do zamku” (`trakt-v68.js`): prosi o przejazd przodem, płaci do wyboru, potem sprzedaje płótno i skóry. Spokojny, bez straży. |
| Tomko, żelaźnik (`tomko68`) | jak wyżej | 9 | `HEROES.tomko68`: wariant Stacha (tymczasowy) | Jak wyżej, sprzedaje żelazo i stal. Mówi krótko, wszystko liczy. |
| Mira, handlarka (`mira68`) | jak wyżej | 4 | `HEROES.mira68`: wariant Bogny (tymczasowy) | Jak wyżej, sprzedaje mosiądz i płótno. Raz już straciła towar na trakcie. |
| Strażnik bramy (`brama68`) | Trakt zamkowy, brama | 6 | jak Strażnik traktu | Jedna kwestia: zamek zamknięty, kupcy handlują na placu. |

Postacie z `GIRLS` i `HEROES` mają w `note` krótki opis charakteru i wyglądu. Warto go czytać przed pisaniem dialogów.

---

## 8. Postacie tylko w scenach

| Postać | Gdzie | Skutek |
|---|---|---|
| Kupiec Wojciech na trakcie (v60, dawniej Woźnica) | prolog, scena `traveller` (wóz rozbity przez bandę Brunona, za mostkiem w krainie 1), NPC `wojciech60`; od v83.3 gracz sam go zagaduje (zielony znacznik, dym nad wozem), po pomocy zostaje przy postawionym wozie; od v84.6 stoi przy drodze za mostkiem (48,16) | pomoc: −10 STA giermka, 20 minut, mikstura staminy, ukryta zniżka 20% w Brzezinach (`S.flags.kupiec60`) |
| Złodziej | scena `thief` na rynku | pomoc: −15 STA, +6 monet od Kupca |
| Maciek, parobek | zaczepka Jagny przed łaźnią (`przyslugi-v54.js`) | obrona: zażyłość Jagny +1, pchnięcie −4 STA |
| Wiesława | tylko wspomniana w księdze (matka Bogny) | brak |

Portret w rozmowie wybiera dla nich `speaker()` według typu i imienia.

---

## 9. Postacie wzorcowe edytora v2 i kukły 3D

Edytor v2 (`design/edytor-v2/`, narzędzie poza grą, **nie jest jeszcze podłączony do gry**) ma 4 postacie wzorcowe w `engine.js` → `PROPOZYCJE` (ok. l. 2536). Ich dane mają inny format niż w grze (`body.sex`, `height`, `shoulders`, `chest`, `waist`, `hips`, `belly`, `butt`, `bust`, `bustDroop`…). Plan i stan: `design/edytor-v2/HANDOFF.md` (sekcja 0), `MODEL-CIALA.md`, `KUKLA3D.md`, `POPRAWKI-CIALA.md`.

| Wzorzec | Typ sylwetki | Domyślna poza | Odpowiednik na arkuszu wzorcowym | W grze? |
|---|---|---|---|---|
| Jagna | szczupła, lekka klepsydra (wzór P2), piersi łezki | klęczy | chuda, normalny biust | tak, ale w grze obowiązuje `H.jagna48` |
| Bogna | krągła gospodyni (P5–P6), miękki brzuch, cięższy biust | kucanie | gruba, średni biust | tak, w grze obowiązuje `H.bogna` |
| Małgorzata | bardzo pełna, tęga (P10–P11), duży brzuch z fałdem | schylanie | gruba, duży biust | **nie**, tylko w edytorze |
| Stach | barczysty chłop z okrągłym brzuchem, broda | bieg | brak | tak, w grze obowiązuje `H.stach` |

Ważne: wygląd w grze i w edytorze v2 to **dwa osobne zestawy liczb**. Zmiana suwaków w edytorze v2 nie zmienia gry. Przeniesienie do gry to osobny etap (Etap D), który wymaga decyzji Arka.

Edytor v1 (`design/edytor-postaci/`, archiwum) ma bazy „z gry” (`gra-…` kopiowane z `HEROES`) i Bognę. Z niego pochodzą liczby Giermka i Bogny w grze (`cialo: true`) oraz silnik `chars-cialo.js`/`cialo-v56.js` (kopie 1:1, przy zmianie w edytorze v1 trzeba skopiować ponownie).

---

## 10. Gdzie zapisane są ustawienia wyglądu

| Ustawienia | Miejsce | Uwagi |
|---|---|---|
| Wygląd postaci w grze | kod: `chars-v39.js` (`HEROES`, `GIRLS`), `postacie-v48.js` (`H.*`, `SPR`) | jedyne źródło dla gry |
| Kolory nowych postaci | `assets/css/theme.css`, zmienne `--pg-…` (jasny i ciemny motyw) | |
| Edytor v1 | `localStorage` przeglądarki, klucz `edytor-postaci:<id>` (+ `edytor-postaci:ostatnia`) | tylko na urządzeniu, na którym edytowano |
| Edytor v2, panel suwaków i kukła 3D | `localStorage`, klucz `edytorV2.C` (wspólny dla `suwaki.html` i `kukla3d.html`); eksport i import JSON w panelu | domyślne wartości: `PROPOZYCJE` w `engine.js` |
| JSON-y Arka | pliki projektu: `edytor/postacie/bogna-arek.json`, `edytor/postacie/jagna-stara.json`; przypadki testowe: `edytor-v2/przypadki/*.json` | poza repo |
| Wygląd losowych zbójów i zwierząt | nigdzie, liczony z ziarna przy każdym rysowaniu | rozdz. 5.3 |
| Stan fabularny postaci | zapis gry w `localStorage` (`Ustawienia.KLUCZ_ZAPISU`), pola `S.flags.rodz`, `S.flags.npc48`, `tarcza48`, `imiona48`, `rycerz47`, `S.zadania`, `S.slawa` | zmiany wymagają migracji w `upgradeState33` |

---

## 11. Jak dodać nową postać

1. **Projekt wyglądu** najpierw w artefakcie do oceny (zasada z `AGENTS.md`), styl wg `design/STYL.md`: kobiety z „Sylwetki kobiet”, twarze dziewcząt z „Sympatia i łaziebne”, reszta z „Osiłki pół-chibi” (`design/zrodla/`).
2. **Dane wyglądu**: wpis w `Chars39.HEROES` (najlepiej w nowym pliku warstwy, jak `postacie-v48.js`) i `Chars39.NAMED[Imię] = 'klucz'`, żeby rozmowa dostała właściwy portret. Kolory jako nowe zmienne `--pg-…` w `theme.css`, wartość jasna i ciemna.
3. **Figurka na planszy**: wpis w `SPR` (`postacie-v48.js`) albo zostaje `little()` z kolorem typu.
4. **Miejsce na mapie**: dopisz NPC przez migrację stanu (wzór: `upgrade()` w `postacie-v48.js` z flagą `S.flags.npcXX`), bo stare zapisy mają mapy w `localStorage`. NPC nie mogą stać za budynkami.
5. **Rozmowa**: przechwyć `talk` (wzór: `rodzina-v50.js`, „Rozmowy: przechwycenie talk”), teksty najpierw w `design/DIALOGI-*.md`, potem korekta polszczyzny.
6. **Wróg**: nowy wpis w `TYPES` (`init-01.js`) **na końcu listy** (numery są w zapisach), wpis w `TYPE39` (broń, zwierzę albo stała postać) i rozmieszczenie przez `enemy()`.
7. Dopisz postać do tego pliku, do `CODE-MAP.md` (jeśli są nowe funkcje) i do `STATUS.md`.

---

## 12. Znane osobliwości i pułapki

Stan na 19.12.2026, sprawdzone w kodzie. Tu tylko opis. Nie poprawiać bez osobnej prośby Arka (dotyczy też ziarna losowania zbójów z pkt 1).

1. **Wszyscy losowi zbóje i wszystkie wilki wyglądają tak samo.** `hash()` w `core.js` przyjmuje liczby, a `personOf()` podaje mu tekstowe `e.id` (`'church1'`, `'escortA'`…). `Math.imul('church157', …)` daje 0, więc każde id daje to samo ziarno 978089601. Z tego ziarna `bandit()` zwraca „Jadwiga Krągła” (kobieta, figura Gruszka, koszula, długie włosy). Różnią się tylko bronią z typu. Tak samo `beastRoll()` daje jednego wilka, a `speaker()` jednego Strażnika. Generator działa poprawnie dla liczb (ziarno 1 = „Racibor Krzywonos”, 2 = „Sobiesław Nochal”, 3 = „Bogna Szrama”).
2. **Portret Kupca u wielu mężczyzn i u Marty (stan przejściowy, nie poprawiać).** W `speaker()` warunek `type === 9` stoi przed listą `GIRLS` i przed regułą imion na „a”. Dlatego wszyscy NPC typu 9 spoza `NAMED` (Gniewosz, Bogdan, Janek, Wojtek, Roch, Pasterz, Bartosz, a także Marta i Anna) mają w rozmowie twarz Kupca Wojciecha. **Planowane (decyzja Arka, 19.12):** wszystkie twarze w rozmowach będą później generowane na nowo z wyglądu postaci z edytora lub generatora postaci (`design/edytor-v2/`, `design/generator-postaci/`). Do tego czasu nie łatać `speaker()` ani pojedynczych portretów.
3. **Typ 4 ma dwa znaczenia**: Zbójca kościelny w `TYPES` i kobiety NPC. Przy zmianach `little()` albo `TYPES[4]` sprawdź oba przypadki.
4. **Dwa silniki postaci**: `chars-v39.js` (`Chars39`, wszyscy) i `chars-cialo.js` (`ChCialo`, kopia z edytora v1, tylko postacie `cialo: true`). Obie kopie mają własne `bandit()`, `speaker()` itd. Gra używa wersji z `Chars39`.
5. **Dwie Jagny w kodzie**: `HEROES.jagna` (stary przykład, zapasowy portret kobiet) i `H.jagna48` (właściwa Jagna). `NAMED.Jagna` wskazuje na `jagna48`.
6. **Małgorzata** istnieje tylko w edytorze v2. W grze nie ma takiej postaci.
7. **Niedźwiedź i dzik** mają rysunki, ale nie mają typu wroga.
