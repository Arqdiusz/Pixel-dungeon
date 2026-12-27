# UMIEJETNOSCI.md — zakładka Umiejętności w oknie postaci

Projekt do oceny (bramka B1). Kod gry bez zmian. Makieta na prawdziwym oknie gry: `design/umiejetnosci/prototyp.js` (wstrzykiwany do gry tylko przy zrzutach), zrzuty w `design/umiejetnosci/zrzuty/`.

## 1. Skąd temat

Arek (27.12): w nagłówku nad planszą nie chce plakietek „Zbieractwo N”, „Polowanie N” ani bonusu z posiłku. Wątek nagłówka (wariant A) usuwa je z `#survivalStatus`; w nagłówku zostają tylko złe i chwilowe stany jako ikonki (Krwawienie, Brak równowagi, Zatruty, Głodny). Te informacje muszą mieć nowe miejsce: zakładkę **Umiejętności** w oknie postaci.

## 2. Co dziś jest umiejętnością (stan v93)

| Co | Gdzie w kodzie | Jak rośnie | Co daje | Gdzie widać dziś |
|---|---|---|---|---|
| Zbieractwo 1–5 | `forage-v43.js` (`S.forage.xp`, progi 30/80/150/250) | zbiór +3, rozpoznany trujak +2, lekcja Marty +15 (5 monet, raz dziennie), lekcja Bartosza +10 | trujaki 15→12→9→6→3%, od 3. poziomu część rozpoznajesz, od 4. czasem +1 sztuka | plakietka w nagłówku (znika) |
| Polowanie 1–5 | `forage-v43.js` (`S.hunt`, `learned`) | trafiona zwierzyna, lekcja tropienia u Bartosza +15 | od 3. poziomu 4 strzały, szansa na dodatkowe mięso +25% za poziom, częściej skóra jelenia | plakietka (znika), okno łowów |
| Gotowanie (przepisy) | `meals-v44.js` (`S.meals.known`) | nauka u Marty i Bartosza za monety | 6 przepisów z premiami, jeden posiłek działa naraz (24 h obozowy, 12 h na drogę) | bonus w nagłówku (znika), okno Obóz |
| Ataki (techniki) | `cards-v38.js` (`Card38.hero().attacks`) | Zamach za księgę u księdza, Szarża u stajennego w zamku | ciosy w walce | Postać → Ataki |
| Lekcje mistrza | `story.js` (`S.prologue.choices`) | wybory w prologu | stałe premie do cech | Postać → Lekcje mistrza |

Poziom konia (trafienia z siodła) zostaje w zakładce Koń, bo to cecha konia, nie giermka.

## 3. Propozycja

Nowa zakładka między Postacią a Ekwipunkiem: **Postać · Umiejętności · Ekwipunek · Koń**. Zasada podziału: Postać mówi, *jaki jesteś* (cechy, paski, poziom), Umiejętności mówią, *co umiesz i jak to rozwinąć*.

Układ od góry:
1. Jedno zdanie: „Wprawa rośnie z tego, co robisz. Mistrzowie uczą szybciej.”
2. **Przetrwanie**: Zbieractwo, Polowanie, Gotowanie.
3. **Walka**: lista ataków przeniesiona z Postaci (bez zmian w treści), zablokowane z kłódką i informacją, kto uczy.
4. **Nauki Dobromira**: dawne „Lekcje mistrza” z Postaci.

Każda umiejętność z poziomami pokazuje: nazwę, pięć rombów poziomu (jak przy koniu), pasek wprawy do następnego poziomu, „Teraz:” (co daje obecny poziom) i „Poziom N:” (co da następny, przygaszone). Dotknięcie otwiera szufladę od dołu z wszystkimi pięcioma poziomami (obecny podświetlony) i listą „Skąd wprawa” z liczbami i nauczycielem.

Umiejętność, której jeszcze nie znasz (Polowanie przed Bartoszem), stoi przygaszona z kłódką i jednym zdaniem, kto uczy. Gracz od razu widzi, czego może szukać w świecie.

Gotowanie nie ma poziomów: pokazuje „Przepisy 4/6”, co działa teraz („Gulasz, +2 Siły, jeszcze 14 h”, tu ląduje bonus z nagłówka) i listę przepisów (znane z ptaszkiem, nieznane z kłódką, nauczycielem i ceną).

Nowy poziom: przy zakładce mały złoty romb, a na karcie umiejętności plakietka „Nowy poziom”, dopóki gracz nie zajrzy. Wpis w kronice zostaje jak dziś.

### Dwa warianty wyglądu

- **A. Karty rozwinięte** (polecany): wszystko widać bez dotykania, bo umiejętności jest mało (przygoda, nie PoE2). Szuflada tylko po pełną tabelę poziomów. Zrzuty `A-pion*.png`, `A-poziom*.png`.
- **B. Lista i szuflada**: jeden wiersz na umiejętność (romby, wprawa liczbą), szczegóły dopiero po dotknięciu. Krótsza zakładka, ale trzeba stukać, żeby zobaczyć, co daje poziom. Zrzuty `B-pion*.png`, `B-poziom.png`.

W poziomie: Przetrwanie w lewej kolumnie, Walka i Nauki w prawej.

### Prolog

Do śmierci Dobromira okno postaci jest jego. Zakładka pokazuje wtedy tylko Walkę (jego ataki); Przetrwanie i Nauki pojawiają się po prologu, bo zbierać i polować uczy się Zbyszko.

### Na później (nie w tym kroku)

Biegłość broni z `design/EQ-GIERMEK.md` (0–5 z walki) i Jazda konna (Szarża u stajennego) dojdą jako kolejne karty w sekcji Walka, w tym samym wzorze. Nie dodajemy nowych umiejętności bez osobnej decyzji.

## 4. Wdrożenie po akceptacji (szkic)

- Nowy plik `assets/js/inventory/umiejetnosci-v94.js` + `assets/css/umiejetnosci-v94.css`; zakładka w `TABS` w `eq-v40.js`, `panel('skills')`.
- Dane bez nowych zapisów: czytane z `S.forage`, `S.hunt`, `S.meals`, `Card38.hero()`, `S.prologue.choices`. Jedno nowe pole `S.um94 = { widziane: { zbier: 2, poluj: 1 } }` do plakietki „Nowy poziom” (brak pola = wszystko widziane, więc bez migracji).
- Z Postaci znikają sekcje Ataki i Lekcje mistrza (`okno-v74.js`, `eq-v40.js`).
- `forage-v43.js` przestaje dopisywać „Zbieractwo/Polowanie” do `#survivalStatus` (jeśli wątek nagłówka nie zrobi tego wcześniej).
- Kolory tylko `--zk-*`, ikony SVG, cztery zakładki mieszczą się w 420 px (14/16 px, sprawdzone na makiecie).
- Rozmiar: L (nowy ekran). Po B1: wdrożenie, korekta tekstów, recenzja, QA, PR.

## 5. Kryteria akceptacji

1. Zakładka Umiejętności otwiera się z każdej zakładki okna postaci i wraca do nich.
2. Poziomy, wprawa i progi zgadzają się z `forage-v43.js`; teksty „Teraz/Poziom N” zgadzają się z liczbami w kodzie.
3. Polowanie przed nauką u Bartosza jest zablokowane z informacją, kto uczy.
4. Bonus z posiłku i czas widać w karcie Gotowanie; bez posiłku jest zdanie zachęty.
5. Po awansie umiejętności romb przy zakładce i „Nowy poziom” znikają po obejrzeniu.
6. Postać nie ma już Ataków ani Lekcji mistrza; nic nie zginęło.
7. Pion i poziom, jasny i ciemny motyw; stary zapis wczytuje się bez błędu.

## 6. Pytania do Arka

1. Wariant A czy B?
2. Czy Ataki przenosimy z Postaci do Umiejętności (polecane), czy zostają w Postaci?
