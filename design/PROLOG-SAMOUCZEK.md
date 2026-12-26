# Prolog jako samouczek (26.12.2026)

Nowy przebieg prologu po uwagach Arka z 26.12. Zastępuje kolejność scen z `design/PROLOG.md` (sekcje 1–2) tam, gdzie się różni; reszta tamtego dokumentu (sprzęt, wybór po zbirach, zadania po prologu) zostaje.

Problem: tester chodził, gdzie chciał, i nie poznał podstaw. Cel: prolog prowadzi jedną linią, każda scena uczy jednej rzeczy, a kończy się jednym zadaniem: **giermek idzie do księdza w Brzezinach**.

## 0. Zasady

1. **Krótko.** Dymek ma najwyżej dwa krótkie zdania. Najwyżej 3–4 dymki z rzędu, potem gracz coś robi. W każdej scenie jest przycisk **„Pomiń”**, który przeskakuje do wyboru albo do końca rozmowy.
2. **Jeden cel naraz.** Na krawędzi okna gry stoi kółko z numerem zadania i strzałka w stronę celu. Gdy cel jest w oknie, kółko stoi nad nim. W prologu jest jedno zadanie („1”). Śledzenie do trzech zadań przyjdzie później.
3. **Bez zwiedzania.** Boczne przejścia są zamknięte do rozmowy z księdzem. Przy zamkniętym wyjściu bohater mówi jedno zdanie i zawraca. Otwarte są tylko przejścia na drodze do celu.
4. **Moc.** Nowy pasek: umiejętność specjalna (szeroki zamach Dobromira, później cios giermka) kosztuje 1 Moc. Na start Moc ma 1 punkt, więc specjał jest raz na walkę albo rzadziej. Moc wraca **tylko po pełnym odpoczynku**. Na wyższych poziomach Moc rośnie (później).
5. **Pełny odpoczynek** to Nocleg albo „Do pełna” trwające co najmniej 6 godzin. Daje Moc do pełna i premię **„Wypoczęty”**: +25% maks. staminy do końca następnej walki.
6. **Posiłek a sen.** Czas premii z posiłku stoi w miejscu, kiedy śpisz, i rusza po przebudzeniu. Bez snu biegnie od razu. Obóz można rozbić tylko po to, żeby ugotować.

## 1. Przebieg

| # | Scena | Gdzie | Czego uczy | Cel na mapie (kółko „1”) |
|---|---|---|---|---|
| 0 | Plansze 1–2 | ekran startowy | fabuła w dwóch obrazach | — |
| 1 | Na trakcie, dwie lekcje | Wilczy trakt, start | ruch, lekcje = stałe premie | polana pod lasem (wilki) |
| 2 | Wataha | polana | walka turowa, zsiadanie, **Moc**, **krwawienie**, **opatrunek w walce** | — |
| 3 | Obóz | polana | **gotowanie**, **pełny odpoczynek**, **Wypoczęty** | — |
| 4 | Napad o świcie | polana | **obrona**, **dwóch bohaterów w walce** | — |
| 5 | Rozbity wóz | za mostkiem | wybór z ukrytą konsekwencją | kupiec przy wozie |
| 6 | Brunon | Kamienny zakręt | parowanie, okazja sztyletem | zakręt pod dębem |
| 7 | Przysięga i plansza 3 | ten sam zakręt | — | — |
| 8 | Broń po zbirach | ten sam zakręt | wybór startowy (bez zmian, `wybor-v60.js`) | — |
| 9 | Pierwsze zadanie giermka | do Brzezin | jazda konna, zadanie w dzienniku | ksiądz Mateusz w kościele |

Prolog zaczyna się o 18:00. Wilki wychodzą o zmierzchu, obóz rozbijacie wieczorem, napad przychodzi o świcie. Dzięki temu nocleg w scenie 3 ma sens.

## 2. Teksty

Imię giermka w dymkach: **Zbyszko**.

### Plansza 1 (start)
> Stary rycerz Dobromir jedzie traktem na wschód. Za nim jego giermek, Zbyszko.
> Dobromir nie mówi, dokąd jadą.

### Plansza 2 (start)
> W lasach przy trakcie grasuje banda Brunona Żelaznego.
> Kupcy jeżdżą tylko za dnia i nigdy sami.

### Scena 1: na trakcie
- Zbyszko: „Panie, dokąd właściwie jedziemy?”
- Dobromir: „Przed siebie. Na razie ci wystarczy.”
- Dobromir: „Póki droga spokojna, lekcja. Co ważniejsze w marszu?” → **wybór** (Wytrwałość +3 STA / Siła +1)
- Dobromir: „A w walce? Oddech czy twarda skóra?” → **wybór** (Spokój +1 regeneracji / Hart +3 HP)
- Dobromir: „Pilnuj jucznego. Wszystkie zapasy na nim. Prowadź.”

### Scena 2: wataha
- Opis: „Z lasu wychodzą trzy wilki. Za nimi czwarty, większy.”
- Dobromir: „Herszt. Najpierw jego psy.”
- Drobnym drukiem: „Szeroki zamach [3] bije wszystkich wokół. Kosztuje 1 Moc. Moc wraca tylko po pełnym odpoczynku.”
- (Zamach kładzie trzy wilki. Moc 0. Basior skacze i gryzie: krwawienie.)
- Pas nad planszą: „Basior gryzie. Krwawienie: −2 HP na rundę. Moc zużyta, zamachu nie powtórzysz. Opatrz ranę: Ekwipunek → Opatrunek (kosztuje turę, oddaje 8 STA).”
- (Basior ucieka do jamy po swojej drugiej rundzie albo gdy straci połowę życia.)

### Scena 2a: po walce
- Opis: „Basior znika w jamie pod korzeniami.”
- Zbyszko: „Wróci, panie?”
- Dobromir: „Takie zawsze wracają.”
- Jeśli dalej krwawi: Zbyszko: „Krwawi pan. Opatrunek jest w jukach.” Dobromir: „Uparty jesteś. Dawaj.” (stary samouczek opatrunku, skrócony)
- Dobromir: „Zmierzcha. Zostajemy tu na noc. Rozpal ogień, Zbyszko.”

### Scena 3: obóz
Otwiera się zwykłe okno Obóz z dwoma krokami samouczka.
1. Zakładka **Gotowanie**, pas: „Zbyszko gotuje. W jukach starczy na jedną potrawę. Wybierz ją i ugotuj.” W jukach: 2 mięsa i 3 warzywa, a przepis na rosół myśliwski Dobromir zna (dostaje go giermek). Inne potrawy z tych składników też można.
2. Zakładka **Odpoczynek**, pas: „Dobromir: «Śpimy do świtu.» Pełny odpoczynek odnawia Moc i daje premię Wypoczęty.” W samouczku działa tylko Nocleg; trwa do świtu (ok. 6:00).
- Po przebudzeniu drobny druk: „Moc odnowiona. Wypoczęty: +25% maks. staminy do końca następnej walki. Premia z posiłku liczy się od teraz.”

### Scena 4: napad o świcie
- Opis: „Świta. Trzask gałęzi. Dwóch ludzi z nożami skrada się do juków.”
- Dobromir: „Zwiadowcy Brunona. Zbyszko, miecz w dłoń!”
- Drobnym drukiem: „Walczycie obaj. Najpierw ruch Dobromira, potem Zbyszka.”
- Pas w pierwszej rundzie: „Zwiadowca bierze zamach. Użyj Obrony [E]: połowa obrażeń, szansa na parowanie, odzyskujesz staminę.” (W pierwszej rundzie Dobromir może tylko się bronić.)
- Pas w ruchu Zbyszka: „Ruch Zbyszka: pchnij mieczem albo zasłoń się.” Okienko z dwoma przyciskami.
- Po walce: Dobromir: „Brunon wie, że jedziemy. Zwijaj obóz.” Zbyszko: „Zawracamy, panie?” Dobromir: „Rycerz nie zawraca.”

### Scena 5: rozbity wóz (skrócona)
- Opis: „Wóz leży na boku. Koło wyrwane, skrzynie rozbite.”
- Kupiec Wojciech: „Zbóje, panie! Herszt z młotem i zezem.”
- Jeśli Dobromir krwawi: Kupiec: „Krwawicie, panie.” Dobromir: „Nie moja krew tu ważna.”
- Dobromir: „Zapamiętaj ten młot, Zbyszko.”
- Kupiec: „Pomożecie postawić wóz?” → wybór jak dziś (10 STA i 20 minut albo „Nie mamy czasu.”)

### Scena 6: Brunon (skrócona)
- Brunon: „Stary wilk i jego szczenię. Zostaw sakwy, rycerzu.”
- Dobromir: „Za mną, Zbyszko. Zapamiętaj jego twarz.”
- Drobnym drukiem: „Broń się jak o świcie. Po udanym parowaniu zaświeci sztylet: pchnięcie bez tury, raz na walkę.”

### Scena 7: przysięga
- Opis: „Brunon tnie pod zbroję. Dobromir pada, ale zdąży ciąć go przez bok. Brunon ucieka z tarczą mistrza. Juczny koń zrywa wodze i gna w las.”
- Brunon: „Jeszcze się spotkamy, szczeniaku.”
- Dobromir: „Klęknij jako giermek. Powstań jako rycerz.”
- Dobromir: „Weź księgę i moje rzeczy. Tarczę odbierz mu kiedyś.”
- Dobromir: „Jechałem przeprosić. Mam w tych stronach dzieci. Ich imiona są w księdze.”
- Dobromir: „Naucz się liter. W Brzezinach jest ksiądz.” → wybór „Przyrzekam.” / „Nie umiem czytać.”
- „Przyrzekam”: Dobromir: „Wiedziałem.” — „Nie umiem czytać”: Dobromir: „To się naucz.”

### Plansza 3 (po przysiędze)
> Pod starym dębem Zbyszko usypuje kopiec.
> Na Chabrze, z księgą przy piersi, rusza do Brzezin.

### Scena 9: pierwsze zadanie
- Dziennik: **„Ostatnia wola”**: „Idź do księdza Mateusza w Brzezinach.” Kółko „1” prowadzi do wyjścia na Brzeziny, potem do kościoła.
- Drobnym drukiem przy pierwszym kroku: „Jedziesz na Chabrze: szybciej, ale koń się męczy. Zadanie widać w dzienniku i na mapie.”
- Przejścia do Lasu zbójców, młyna i dalej są zamknięte, dopóki nie porozmawiasz z księdzem. Przy wyjściu: „Najpierw ksiądz. Obiecałem.”

## 3. Prompty do plansz (Gemini)

Wspólny opis (doklej na początku każdego promptu):

```
Medieval illuminated manuscript miniature, early 15th century book of hours style. Gouache on parchment with gold leaf accents, flat perspective, simple stylised landscape, thin black outlines, rich red, ultramarine and green, a red painted frame with small gold dots around the picture, plain aged parchment margin outside the frame. No text, no letters, no captions, no watermark. Portrait format 4:5.
Characters (keep consistent between pictures):
- Sir Dobromir: old knight in his sixties, long grey beard, patched mail hauberk under a faded dark blue surcoat with a small gold emblem, conical helmet with a nasal guard and mail coif, round dark blue and gold shield with an iron boss, sword at his hip. Rides Chaber, an old dapple-grey warhorse with saddlebags and a rolled blanket.
- Zbyszko: squire about sixteen, short brown hair, no helmet, plain undyed wool tunic, belt with a small knife, a blunt training sword. Rides a sturdy brown packhorse loaded with bundles, sacks and a cooking pot.
- Brunon the Iron: broad bandit leader, black beard, visible squint, leather and rusty mail, a big war hammer.
```

**Plansza 1, trakt.** `kadr_prolog_1.png`
```
Scene: a dirt road winding east through green hills at late afternoon. Sir Dobromir rides ahead on the grey warhorse, upright and calm. Zbyszko follows on the loaded packhorse, looking at his master's back with curiosity. In the distance, small trees and a far forest. Warm golden sky.
```

**Plansza 2, banda.** `kadr_prolog_2.png`
```
Scene: a dark forest edge beside the same road. Brunon the Iron stands half hidden between tree trunks, war hammer on his shoulder, watching the road. Behind him four ragged bandits with a club, a short falchion, an axe and a spear. On the road in the far distance two tiny riders (the knight and the squire) approaching. Muted greens and browns, a threatening mood but still in illuminated miniature style.
```

**Plansza 3, kopiec.** `kadr_prolog_3.png`
```
Scene: an old oak tree by a road bend at dusk. Under the oak a fresh earth burial mound with a simple wooden cross and a knight's sword laid on it. Zbyszko, alone, sits on the dapple-grey warhorse Chaber, holding a closed leather-bound book against his chest, turning his head back toward the grave. Far away on the right, a small village with a wooden church tower. Calm, sad, evening sky in soft pink and blue.
```

Pliki wrzuć do `design/prolog-plansze/` (PNG albo JPG, najlepiej ok. 1024×1280). Gra bierze je z `assets/images/prolog/kadr_prolog_N.png`, gdy numer planszy jest na liście `GOTOWE` w `samouczek-v89.js` (bez listy przeglądarka zgłaszałaby błąd przy brakującym pliku). Dopóki ich nie ma, rysuje zastępczy pergamin z ramką i tekstem planszy.

## 4. Kod (v89)

- `assets/js/story/samouczek-v89.js` i `assets/css/samouczek-v89.css`: plansze, kółko celu, zamknięte przejścia, Moc, nowa wataha, obóz, napad o świcie, krótsze sceny.
- Moc: pole `moc` u Dobromira i giermka, maksimum `Samouczek89.mocMax(a)` (dziś 1). Specjał (atak 3) kosztuje 1 Moc zamiast dawnych 8 punktów „mocy”. Dawny pasek mocy z przedmiotów znika z nagłówka.
- Pełny odpoczynek: `restAtCamp` (nocleg albo do pełna od 6 h) odnawia Moc obu postaci i nakłada „Wypoczęty”; premia z posiłku przesuwa się o czas snu.
- Obóz w prologu: okno Obóz działa wyjątkowo przed końcem prologu (tylko w scenie 3), bez ryzyka napadu w czasie snu.
- Napad o świcie: dwóch „Zwiadowców Brunona” na polanie. Po ruchu Dobromira gracz wybiera ruch Zbyszka w małym okienku. Jeden zwiadowca bije Zbyszka, drugi Dobromira; gdy jeden padnie, drugi idzie na Dobromira. Zbyszko nie spada poniżej 1 HP.

## 5. Pytania do Arka
1. **Mikstura mocy** (nagroda u księdza) przywraca dziś dawną „moc”. Czy ma oddawać 1 punkt Mocy (wyjątek od zasady „tylko pełny odpoczynek”), czy ją usunąć? Na razie oddaje 1 Moc.
2. Czy „Pełny odpoczynek” to Nocleg i „Do pełna” od 6 godzin (tak przyjąłem), czy tylko „Do pełna”?
3. Imię giermka w dymkach: **Zbyszko** (jak w portretach). W nagłówku dalej „Giermek”?
