# Prolog jako samouczek (26.12.2026)

Nowy przebieg prologu po uwagach Arka z 26.12. Zastępuje kolejność scen z `design/PROLOG.md` (sekcje 1–2) tam, gdzie się różni; reszta tamtego dokumentu (sprzęt, wybór po zbirach, zadania po prologu) zostaje.

Problem: tester chodził, gdzie chciał, i nie poznał podstaw. Cel: prolog prowadzi jedną linią, każda scena uczy jednej rzeczy, a kończy się jednym zadaniem: **giermek idzie do księdza w Brzezinie**.

## 0. Zasady

1. **Krótko.** Dymek ma najwyżej dwa krótkie zdania. Najwyżej 3–4 dymki z rzędu, potem gracz coś robi. W każdej scenie jest przycisk **„Pomiń”**, który przeskakuje do wyboru albo do końca rozmowy.
2. **Jeden cel naraz.** Na krawędzi okna gry stoi kółko z numerem zadania i strzałka w stronę celu. Gdy cel jest w oknie, kółko stoi nad nim. W prologu jest jedno zadanie („1”). Śledzenie do trzech zadań przyjdzie później.
3. **Swoboda ruchu po krainie, monit na środku ekranu** (zmiany Arka 26.12 i 27.12). Po krainie gracz chodzi, gdzie chce. Ciekawe miejsca odkrywa się po drodze: komunikat „Odkryto: …” i znacznik na mapie (na start „Jama wilków”). Kto przez 35 kroków nie zbliża się do celu, dostaje duży monit na środku okna gry od tego, kim idzie: „Czas wrócić na trakt i iść do Brzeziny.” Ten sam monit pojawia się przy przejściu, które nie prowadzi do celu: gracz nie wychodzi z krainy, dopóki giermek nie porozmawia z księdzem w Brzezinie (pierwsze zadanie). Szlabany usunięte, przejścia wyglądają zwyczajnie. Potem świat stoi otworem.
4. **Moc.** Nowy pasek: umiejętność specjalna (szeroki zamach Dobromira, później cios giermka) kosztuje 1 Moc. Na start Moc ma 1 punkt, więc specjał jest raz na walkę albo rzadziej. Moc wraca **tylko po pełnym odpoczynku**. Na wyższych poziomach Moc rośnie (później).
5. **Pełny odpoczynek** to Nocleg albo „Do pełna” trwające co najmniej 6 godzin. Daje Moc do pełna i premię **„Wypoczęty”**: +25% maks. staminy przez 12 godzin czasu gry (zmiana Arka: ma zachęcać do obozu).
6. **Posiłek a sen.** Czas premii z posiłku stoi w miejscu, kiedy śpisz, i rusza po przebudzeniu. Bez snu biegnie od razu. Obóz można rozbić tylko po to, żeby ugotować.

## 1. Przebieg

| # | Scena | Gdzie | Czego uczy | Cel na mapie (kółko „1”) |
|---|---|---|---|---|
| 0 | Plansze 1–2 | ekran startowy | fabuła w dwóch obrazach | — |
| 1 | Na trakcie, dwie lekcje | Wilczy trakt, start | ruch, lekcje = stałe premie | polana pod lasem (wilki) |
| 2 | Wataha | polana | walka turowa, zsiadanie, **Moc**, **krwawienie**, **opatrunek w walce** | — |
| 3 | Obóz | polana | **gotowanie**, **pełny odpoczynek**, **Wypoczęty** | — |
| 4 | Napad w nocy | polana | **obrona**, **dwóch bohaterów w walce**, **odpoczynek do pełna** | — |
| 5 | Rozbity wóz | za mostkiem | wybór z ukrytą konsekwencją | kupiec przy wozie |
| 6 | Brunon | Kamienny zakręt | parowanie, okazja sztyletem | zakręt pod dębem |
| 7 | Przysięga i plansza 3 | ten sam zakręt | — | — |
| 8 | Broń po zbirach | ten sam zakręt | wybór startowy (bez zmian, `wybor-v60.js`) | — |
| 9 | Pierwsze zadanie giermka | do Brzeziny | jazda konna, zadanie w dzienniku | ksiądz Mateusz w kościele |

Prolog zaczyna się o 18:00. Wilki wychodzą o zmierzchu, obóz rozbijacie wieczorem, napad przychodzi w środku snu (po 4 godzinach), zanim wróci stamina. Po walce odpoczynek do pełna trwa do świtu.

## 2. Teksty

Imię giermka w dymkach: **Zbyszko**.

Bohaterowie nie znają Brunona, więc plansze startowe go nie pokazują (uwaga Arka 26.12).

### Plansza 1 (start)
> Stary rycerz Dobromir i jego giermek Zbyszko.
> Od trzech tygodni są w drodze.

### Plansza 2 (start)
> Dobromir jedzie do Brzeziny.
> Po co, nie mówi nawet giermkowi.

### Scena 1: na trakcie
- Zbyszko: „Panie, po co nam właściwie ta Brzezina?”
- Dobromir: „Zobaczysz, jak dojedziemy. Na razie ci wystarczy.”
- Dobromir: „Trzy tygodnie pytasz o to samo. Powiedz lepiej, co zapamiętałeś z moich nauk. Co ważniejsze w marszu?” → **wybór** (Wytrwałość +3 STA / Siła +1)
- Dobromir: „No proszę, coś jednak zostało. A w walce? Oddech czy twarda skóra?” → **wybór** (Spokój +1 regeneracji / Hart +3 HP)
- Dobromir: „Pilnuj jucznego. Wszystkie zapasy na nim. Prowadź.”

### Scena 2: wataha
- Opis: „Z lasu wychodzą trzy wilki. Za nimi czwarty, większy.”
- Dobromir: „Herszt. Najpierw jego psy.”
- Drobnym drukiem: „Szeroki zamach [3] bije wszystkich wokół. Kosztuje 1 Moc. Moc wraca tylko po pełnym odpoczynku.”
- (Zamach kładzie trzy wilki. Moc 0. Basior skacze i gryzie: krwawienie. Młody wilk zachodzi Zbyszka od tyłu: ruch Zbyszka, dwa pchnięcia go kładą.)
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
2. Zakładka **Odpoczynek**, pas: „Teraz sen: zakładka Odpoczynek, Nocleg do świtu.” W samouczku działa tylko Nocleg.
- Sen przerywa napad po 4 godzinach: stamina tylko do 40%, Mocy brak (zużyta na wilki), bez premii Wypoczęty.

### Scena 4: napad w nocy
- Baner „NAPAD!” (nie „ZASADZKA!”).
- Opis: „Środek nocy. Trzask gałęzi. Dwóch ludzi z nożami skrada się do juków.”
- Dobromir: „Zbóje. Zbyszko, miecz w dłoń!” (bohaterowie nie wiedzą, czyi to ludzie; Brunona poznają dopiero w zasadzce)
- Drobnym drukiem: „Sen przerwany: stamina nie zdążyła wrócić, Mocy brak. Pierwsza runda to Obrona [E]: mniej obrażeń, szansa na parowanie, a stamina wraca. Walczycie obaj: najpierw ruch Dobromira, potem Zbyszka.”
- Ruch Zbyszka: okienko „Pchnij mieczem” / „Zasłoń się”. Zbyszko nie chodzi po planszy (w walce by mógł, ale nie ma po co).
- Po walce: Dobromir: „To nie byli zwykli złodzieje. Ktoś ich przysłał.” Zbyszko: „Zawracamy, panie?” Dobromir: „Rycerz nie zawraca. Ale niewyspany też daleko nie zajedzie.”
- Wybór jak po obronie obozu: **„Odpoczynek do pełna.”** (do świtu: Moc, życie i stamina do pełna, Wypoczęty) albo **„Zwiń obóz.”**. Samouczek wymusza odpoczynek: „Zwiń obóz.” jest wyłączone z dopiskiem „Samouczek: najpierw pełny odpoczynek.”

### Scena 5: rozbity wóz (skrócona)
- Opis: „Wóz leży na boku. Koło wyrwane, skrzynie rozbite.”
- Kupiec Wojciech: „Zbóje, panie! Herszt z młotem i zezem.”
- Jeśli Dobromir krwawi: Kupiec: „Krwawicie, panie.” Dobromir: „Nie moja krew tu ważna.”
- Dobromir: „Zapamiętaj ten młot, Zbyszko.”
- Kupiec: „Pomożecie postawić wóz?” → wybór jak dziś (10 STA i 20 minut albo „Nie mamy czasu.”)

### Scena 6: Brunon (skrócona)
- Brunon: „Stary wilk i jego szczenię. Zostaw sakwy, rycerzu.”
- Dobromir: „Za mną, Zbyszko. Zapamiętaj jego twarz.”
- Pyszałek z bandy wybiera sobie Zbyszka: „Chodź no, chłopczyku!” (słaby, dwa pchnięcia).
- Drobnym drukiem: „Broń się jak w nocy. Po udanym parowaniu zaświeci sztylet: pchnięcie bez tury, raz na walkę.”

### Scena 7: przysięga
- Opis: „Brunon tnie pod zbroję. Dobromir pada, ale zdąży ciąć go przez bok. Brunon ucieka z tarczą mistrza. Juczny koń zrywa wodze i gna w las.”
- Brunon: „Jeszcze się spotkamy, szczeniaku.”
- Dobromir: „Klęknij jako giermek. Powstań jako rycerz.”
- Dobromir: „Weź księgę i moje rzeczy. Tarczę odbierz mu kiedyś.”
- Dobromir: „Jechałem przeprosić. Mam w tych stronach dzieci. Ich imiona są w księdze.”
- Dobromir: „Naucz się liter. W Brzezinie jest ksiądz.” → wybór „Przyrzekam.” / „Nie umiem czytać.”
- „Przyrzekam”: Dobromir: „Wiedziałem.” — „Nie umiem czytać”: Dobromir: „To się naucz.”

### Plansza 3 (po przysiędze)
> Pod starym dębem Zbyszko usypuje kopiec.
> Na Chabrze, z księgą przy piersi, rusza do Brzeziny.

### Scena 9: pierwsze zadanie
- Dziennik: **„Ostatnia wola”**: „Idź do księdza Mateusza w Brzezinie.” Kółko „1” prowadzi do wyjścia do Brzeziny, potem do kościoła.
- Drobnym drukiem przy pierwszym kroku: „Jedziesz na Chabrze: szybciej, ale koń się męczy. Zadanie widać w dzienniku i na mapie.”
- Można zwiedzać; kto długo nie zbliża się do kościoła, słyszy monit Zbyszka.

## 3. Prompty do plansz (Gemini)

Wspólny opis (doklej na początku każdego promptu):

```
Medieval illuminated manuscript miniature, early 15th century book of hours style. Gouache on parchment with gold leaf accents, flat perspective, simple stylised landscape, thin black outlines, rich red, ultramarine and green. Full-bleed picture: the painting fills the whole canvas edge to edge, no frame, no border, no margin, no parchment around it (the game adds its own parchment and ornaments). No text, no letters, no captions, no watermark. Portrait format 3:4.
Characters (keep consistent between pictures):
- Sir Dobromir: old knight in his sixties, long grey beard, patched mail hauberk under a faded dark blue surcoat with a small gold emblem, conical helmet with a nasal guard and mail coif, round dark blue and gold shield with an iron boss, sword at his hip. Rides Chaber, an old dapple-grey warhorse with saddlebags and a rolled blanket.
- Zbyszko: squire about sixteen, short brown hair, no helmet, plain undyed wool tunic, belt with a small knife, a blunt training sword. Rides a sturdy brown packhorse loaded with bundles, sacks and a cooking pot.
```

**Plansza 1, bohaterowie w drodze.** `kadr_prolog_1` (w grze od 27.12)
```
Scene: a portrait of the two travellers on a dirt road through green hills. Sir Dobromir rides in front on the grey warhorse, upright and proud, looking ahead. Zbyszko follows close behind on the loaded packhorse, looking at his master with curiosity. Behind them the road winds back far into the distance over several hills, showing a long journey. Warm golden afternoon sky.
```

**Plansza 2, cel podróży.** `kadr_prolog_2` (w grze od 27.12)
```
Scene: the two travellers stop on a hilltop at sunset after weeks on the road, dusty and tired; the packhorse lowers its head. Sir Dobromir points ahead with his gloved hand. Far below, beyond forests and a river, lies a small village of wooden houses with a wooden church tower and birch trees around it. Zbyszko looks at his master, puzzled. Warm orange and pink sky.
```

**Plansza 3, kopiec.** `kadr_prolog_3` (w grze od 27.12, na razie; poprawki 27.12: grób jak w grze, wzór `design/prolog-plansze/grob-w-grze.png`; grób w głębi pod dębem, nie przy drodze; wieś daleko w tle)
```
Scene: an old lone oak tree in a green meadow at dusk, set back from the road in the middle distance. The road runs across the foreground. Back in the meadow, under the oak and close to its trunk, a fresh grave: a low, long, flat mound of bare brown earth, about the length of a man, with a row of small grey fieldstones laid along its front edge, and a simple wooden cross of two plain planks standing upright in the middle of the mound. Nothing lies on the grave: no sword, no helmet, no shield, no flowers. Zbyszko, alone, sits on the dapple-grey warhorse Chaber on the road in the foreground, holding a closed leather-bound book against his chest, turning his head back toward the grave under the oak. The village is very far away in the background on the right, small and hazy on the horizon: a few wooden houses and a wooden church tower among birch trees. Calm, sad evening sky in soft pink and blue.
Use the attached reference picture only for the shape of the grave (low earth mound, stones along the front, wooden cross in the middle); paint it in the manuscript style above, not in pixel art.
```

Ramka jest w grze, nie na obrazie: pergamin Arka (`tlo_pergamin.jpg`) jako tło karty i jego ornament z węzłów (`ornament_wezly.gif`, 30×120 px, w skali natywnej, powtarzany w pionie) po obu stronach obrazu. Oryginały leżą w `design/prolog-plansze/`, kopie dla gry w `assets/images/prolog/`.

Pliki wrzuć do `design/prolog-plansze/` (PNG albo JPG, najlepiej ok. 960×1280 (3:4)). Gra bierze je z `assets/images/prolog/kadr_prolog_N.jpg` (900×1200), gdy numer planszy jest na liście `GOTOWE` w `samouczek-v89.js` (bez listy przeglądarka zgłaszałaby błąd przy brakującym pliku). Dopóki ich nie ma, rysuje zastępczy pergamin z ramką i tekstem planszy.

## 4. Kod (v89)

Zmiany Arka z 26.12 (po pierwszej wersji): plansze bez Brunona, „Wypoczęty” 12 godzin, nowe pytania Dobromira, swoboda ruchu z odkrywaniem miejsc i monitem zamiast zamkniętych przejść.


- `assets/js/story/przewodnik-v93.js` i `assets/css/przewodnik-v93.css`: podpowiedzi krok po kroku (tablica `LEKCJE`): ramka z poleceniem i mrugające miejsce, w prologu i po nim. Nowa mechanika = nowa lekcja w tej tablicy.
- `assets/js/story/samouczek-v89.js` i `assets/css/samouczek-v89.css`: plansze, kółko celu, odkryte miejsca i monit, Moc, nowa wataha, obóz, napad o świcie, krótsze sceny.
- Moc: pole `moc` u Dobromira i giermka, maksimum `Samouczek89.mocMax(a)` (dziś 1). Specjał (atak 3) kosztuje 1 Moc zamiast dawnych 8 punktów „mocy”. Dawny pasek mocy z przedmiotów znika z nagłówka.
- Pełny odpoczynek: `restAtCamp` (nocleg albo do pełna od 6 h) odnawia Moc obu postaci i nakłada „Wypoczęty” na 12 godzin (`do89`); premia z posiłku przesuwa się o czas snu.
- Obóz w prologu: okno Obóz działa wyjątkowo przed końcem prologu (tylko w scenie 3), bez ryzyka napadu w czasie snu.
- Napad o świcie: dwóch „Zwiadowców zbójów” na polanie. Po ruchu Dobromira gracz wybiera ruch Zbyszka w małym okienku. Jeden zwiadowca bije Zbyszka, drugi Dobromira; gdy jeden padnie, drugi idzie na Dobromira. Zbyszko nie spada poniżej 1 HP.

## 5. Rozstrzygnięte przez Arka (26.12)
1. Mikstura mocy oddaje 1 punkt Mocy. Ksiądz daje za kielich jedną (dawniej dwie), do sakwy. Przy pasie są na start tylko flaszki życia i staminy; miksturę mocy można tam włożyć dopiero na trzecie miejsce, które daje zbroja na tors od poziomu 2.
2. Pełny odpoczynek to Nocleg albo „Do pełna” od 6 godzin.
3. Giermek w dymkach: Zbyszko.
4. Wieś nazywa się **Brzezina**: jedziemy do Brzeziny, jesteśmy w Brzezinie.
5. Zbyszko w walkach prologu ma własnego słabego przeciwnika: młody wilk od tyłu, Pyszałek u Brunona.
