# UMIEJETNOSCI.md — zakładka Umiejętności w oknie postaci

Wdrożone w v95.0. Zrzuty z gry: `design/umiejetnosci/zrzuty/`.

## 1. Skąd temat

Arek (27.12): w nagłówku nad planszą nie chce plakietek „Zbieractwo N”, „Polowanie N” ani bonusu z posiłku. Wątek nagłówka (wariant A) usuwa je z `#survivalStatus`; w nagłówku zostają tylko złe i chwilowe stany jako ikonki (Krwawienie, Brak równowagi, Zatruty, Głodny). Te informacje muszą mieć nowe miejsce: zakładkę **Umiejętności** w oknie postaci.

## 2. Co było umiejętnością przed zmianą (stan v93)

| Co | Gdzie w kodzie | Jak rośnie | Co daje | Gdzie widać dziś |
|---|---|---|---|---|
| Zbieractwo 1–5 | `forage-v43.js` (`S.forage.xp`, progi 30/80/150/250) | zbiór +3, rozpoznany trujak +2, lekcja Marty +15 (5 monet, raz dziennie), lekcja Bartosza +10 | trujaki 15→12→9→6→3%, od 3. poziomu część rozpoznajesz, od 4. czasem +1 sztuka | plakietka w nagłówku (znika) |
| Polowanie 1–5 | `forage-v43.js` (`S.hunt`, `learned`) | trafiona zwierzyna, lekcja tropienia u Bartosza +15 | od 3. poziomu 4 strzały, szansa na dodatkowe mięso +25% za poziom, częściej skóra jelenia | plakietka (znika), okno łowów |
| Gotowanie (przepisy) | `meals-v44.js` (`S.meals.known`) | nauka u Marty i Bartosza za monety | 6 przepisów z premiami, jeden posiłek działa naraz (24 h obozowy, 12 h na drogę) | bonus w nagłówku (znika), okno Obóz |
| Ataki (techniki) | `cards-v38.js` (`Card38.hero().attacks`) | Zamach za księgę u księdza, Szarża u stajennego w zamku | ciosy w walce | Postać → Ataki |
| Lekcje mistrza | `story.js` (`S.prologue.choices`) | wybory w prologu | stałe premie do cech | Postać → Lekcje mistrza |

Poziom konia (trafienia z siodła) zostaje w zakładce Koń, bo to cecha konia, nie giermka.

## 3. Zakładka

Nowa zakładka między Postacią a Ekwipunkiem: **Postać · Umiejętności · Ekwipunek · Koń**. Zasada podziału: Postać mówi, *jaki jesteś* (cechy, paski, poziom), Umiejętności mówią, *co umiesz i jak to rozwinąć*.

Układ od góry:
1. **Przetrwanie**: Zbieractwo, Polowanie, Gotowanie.
2. **Walka**: ataki przeniesione z Postaci, zablokowane z kłódką i informacją, kto uczy.
3. **Biegłość broni**: broń w ręku jako karta, pozostałe rodziny jako krótkie wiersze (sekcja 5).
4. **Nauki Dobromira**: dawne „Lekcje mistrza” z Postaci.

Każda umiejętność z poziomami pokazuje: nazwę, pięć rombów poziomu (jak przy koniu), pasek wprawy do następnego poziomu, „Teraz:” (co daje obecny poziom) i „Poziom N:” (co da następny, przygaszone). Dotknięcie otwiera szufladę od dołu z wszystkimi pięcioma poziomami (obecny podświetlony) i listą „Skąd wprawa” z liczbami i nauczycielem.

Umiejętność, której jeszcze nie znasz (Polowanie przed Bartoszem), stoi przygaszona z kłódką i jednym zdaniem, kto uczy. Gracz od razu widzi, czego może szukać w świecie.

Gotowanie nie ma poziomów: pokazuje „Przepisy 4/6”, co działa teraz („Gulasz, +2 Siły, jeszcze 14 h”, tu ląduje bonus z nagłówka) i listę przepisów (znane z ptaszkiem, nieznane z kłódką; nauczyciel i cena są w szufladzie).

Nowy poziom: przy zakładce mały złoty romb, a na karcie umiejętności plakietka „Nowy poziom”, dopóki gracz nie zajrzy. Wpis w kronice zostaje jak dziś.

### Wygląd i układ

Wybrany wariant **A, karty rozwinięte**: umiejętności jest mało, więc wszystko widać bez dotykania. Szuflada tylko po pełną tabelę poziomów. (Wariant B, sama lista z szufladą, odpadł; został z niego wygląd wierszy dla broni, której nie masz w ręku.)

W poziomie: Przetrwanie i Nauki w lewej kolumnie, Walka i Biegłość broni w prawej.

### Prolog

Do śmierci Dobromira okno postaci jest jego. Zakładka pokazuje wtedy tylko jego ataki; reszta pojawia się po prologu, bo zbierać, polować i władać bronią uczy się Zbyszko.

## 4. Decyzje

- 27.12 Arek: zakładka w oknie postaci, umiejętności znikają z nagłówka. Przypomniał o biegłości broni i oddał szczegóły zespołowi („Działajcie tak, aby było dobrze”).
- Zespół: wariant A, Ataki przeniesione z Postaci, biegłość od razu w tym samym kroku.

## 5. Biegłość broni

Liczby z `design/EQ-GIERMEK.md` (sekcja 4), podział na rodziny z ustaleń Arka z 22.12.

| Rodzina | Broń w grze |
|---|---|
| Broń krótka | puginał, kord, krótki miecz, miecz treningowy |
| Miecze | miecz rycerski, dwuręczny, Miecz Pana Dobromira |
| Topory | siekiera, topór bojowy |
| Broń obuchowa | pałka, buzdygan, młot, Maul Brunona, Buzdygan Proboszcza |
| Broń drzewcowa | kij, włócznia |

Szósta rodzina, łuk, dojdzie z łukiem w walce.

- **Punkty:** cios, który trafił (każdy atak najwyżej raz), +1; udane parowanie +2. Rośnie rodzina broni trzymanej w ręku.
- **Limit 12 z jednej walki** (dodane przez zespół): bez niego opłacałoby się bez końca parować słabego wilka.
- **Progi:** 20, 60, 120, 200, 300 punktów. Przy pełnych 12 punktach to 2, 5, 10, 17 i 25 walk.
- **Premie, tylko dla broni w ręku:** +2% parowania za poziom (wspólny limit 60% zostaje), Mocny cios tańszy o 1 STA od 2. poziomu i o 2 od 4.
- **Riposta (poziom 5):** zwykły cios zaraz po parowaniu kosztuje 0 STA, pieszo. Kończy turę jak każdy cios.
- Dobromir i wrogowie biegłości nie mają.

## 6. Kod

- `assets/js/combat/bieglosc-v95.js`: rodziny, progi, premie. Stan `S.p.bieg95` (brak pola = zera, stare zapisy bez migracji), `S.combat.bieg95`.
- `assets/js/inventory/umiejetnosci-v95.js`, `assets/css/umiejetnosci-v95.css`: zakładka i szuflada. Stan `S.um95.nowe` (co wzrosło od ostatniego zajrzenia).
- `eq-v40.js`: zakładki i `panel('skills')`. `przewodnik-v93.js`: lekcja „Umiejętności” przy pierwszym wzroście.

## 7. Kryteria akceptacji

1. Zakładka otwiera się z każdej zakładki okna postaci i wraca do nich.
2. Poziomy, wprawa i progi zgadzają się z kodem; teksty „Teraz/Poziom N” zgadzają się z liczbami.
3. Polowanie przed nauką u Bartosza jest zablokowane z informacją, kto uczy.
4. Bonus z posiłku i czas widać w karcie Gotowanie; bez posiłku jest zdanie zachęty.
5. Po awansie umiejętności romb przy zakładce i plakietka znikają po obejrzeniu.
6. Postać nie ma już Ataków ani Lekcji mistrza; nic nie zginęło.
7. Trafienie i parowanie dają punkty tylko broni w ręku, najwyżej 12 na walkę; premie działają od progu i znikają po zmianie rodziny broni.
8. Pion i poziom, jasny i ciemny motyw; stary zapis wczytuje się bez błędu.
