# Polowanie, łuk i zbieranie owoców — projekt (ustalone 2026-12-08)

Cel: polowanie ma się opłacać, ale nie może być obowiązkiem. Ma być wymagające, ale nie męczące: zdarzają się pudła, a prawie zawsze kończy się sukcesem.

Co już jest w kodzie: surowce `S.survival.raw` (fruit, veggie, meat), punkty zbierania `S.survival.gatherNodes` (survival-v37.js), przepisy obozu (Pieczone mięso, Sycący posiłek…, eq-v40.js), mięso z Wygłodniałego wilka (items-v40.js). Polowanie i owoce podłączamy do tego, nie robimy nowego systemu jedzenia.

## 1. Łuk (quest „Nauka łowiectwa")
- Myśliwy (nowy NPC przy lesie) uczy polować. Pierwsze polowanie = samouczek mini-gry. Nagroda: łuk + dostęp do łowisk.
- **Bez strzał.** Ogranicznikiem jest stamina.
- W walce: strzał z dystansu kosztuje dużo STA (ok. 30–35% paska). Obrażenia zależą od aktualnej STA: pełna = 100%, niska ≈ 40%. Seria strzałów szybko traci sens, więc łuk nie jest OP.
- Premia za pierwszy strzał do wroga, który gracza jeszcze nie zauważył.
- W eksploracji łuk służy tylko do polowania (później ewentualnie turniej strzelecki).

## 2. Mini-gra polowania (w stylu Duck Hunt)
- **Łowisko**: miejsce w lesie z tropami. Wejście otwiera scenę z 3–5 kryjówkami (krzak, drzewo, kamień).
- **Runda**: 3 strzały, najwyżej ok. 30 s. Zwierzę wychyla się na chwilę, gracz celuje i strzela (tap/klik).
- **Zwierzęta**:
  - zając — szybki, mały cel, mało mięsa,
  - jeleń — wolniejszy, dużo mięsa i skóra,
  - dzik — po pudle szarżuje, trzeba zrobić unik; dużo mięsa.
- **Fałszywe alarmy**: wiewiórka, sójka. Trafienie zabiera strzał i daje zabawny tekst.
- **Gwarancja sukcesu**: jeśli przed ostatnim strzałem nic nie trafiono, zwierzę wychyla się dłużej. Najgorszy wynik to zając, nigdy pusta runda.
- **Bez przymusu**: łowisko odnawia się po czasie (np. po zmianie pory dnia). Mięso daje lepsze jedzenie z obozu, ale prowiant zawsze można kupić.

## 3. Umiejętność polowania
XP za trafienia, poziomy 1–5. Celność zostaje po stronie gracza (to on celuje). Poziom daje:
- dłuższe wychylanie się zwierząt,
- więcej mięsa, większą szansę na skórę lub trofeum,
- od 3. poziomu czwarty strzał,
- na wyższych poziomach rzadkie zwierzęta (lis, złoty jeleń).

## 4. Zbieranie owoców
- **Las**: krzaki i drzewa (jagody, maliny, jabłka). 1–3 sztuki, punkt pustoszeje i odrasta (`gatherNodes`).
- **Miasto/wieś**: przy sadzie lub straganie pytanie „Te jabłka są sadownika. Zerwać? 2 monety/szt.", wybór ilości, komunikat „Kupiono 3 jabłka za 6 monet".
- **Bez kradzieży**: próba bez płacenia lub bez pieniędzy → żart, np. „Twoje sumienie mówi: nie. Twoja sakiewka też."

## 5. Kolejność prac
1. Owoce w lesie: punkty zbierania, odrastanie.
2. Owoce w osadach: opłata, wybór ilości, komunikaty i żarty.
3. Skóra jako nowy surowiec (do sprzedaży; później crafting).
4. NPC Myśliwy i quest → łuk.
5. Mini-gra v1: scena, kryjówki, zając i jeleń, 3 strzały, gwarancja sukcesu.
6. Mini-gra v2: dzik z szarżą, fałszywe alarmy, poziomy umiejętności.
7. Łuk w walce: obrażenia zależne od STA, premia z ukrycia, balans.
8. Grafiki wg STYL.md (najpierw projekt w artefakcie): zwierzęta, krzaki, scena łowiska, łuk.
9. Później: turniej strzelecki.

Osobny temat (inny czat): dopracowanie obozu i gotowania.
