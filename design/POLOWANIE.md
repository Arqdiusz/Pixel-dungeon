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

## 4. Zbieranie: owoce, warzywa, grzyby
Trzy kategorie surowców: `fruit`, `veggie` i nowa `mushroom` (dopisać do `S.survival.raw`, juków i przepisów obozu, np. zupa grzybowa, smażone grzyby).
- **Las**: przejezdne skupiska krzaków (kryjówki pod przyszły atak z zaskoczenia), w każdym skupisku jeden krzak z owocami; dzikie warzywa i zioła (szczaw, czosnek niedźwiedzi), grzyby pod drzewami. 1–3 sztuki, punkt pustoszeje i odrasta następnego dnia. Wejście na niezebrany punkt psuje zbiory do jutra (zbiera się z sąsiedniego pola).
- **Osady**: sady, ogródki i stragany tylko za opłatą. Pytanie „Te jabłka są sadownika. Zerwać? 2 monety/szt.", wybór ilości, komunikat „Kupiono 3 jabłka za 6 monet".
- **Bez kradzieży**: próba bez płacenia lub bez pieniędzy → żart, np. „Twoje sumienie mówi: nie. Twoja sakiewka też."

### Trujaki i zatrucie
- Ok. 15% zebranych grzybów to trujaki (na 1. poziomie zbieractwa). Gracz o tym nie wie, wychodzi to dopiero po zjedzeniu.
- Zatrucie ma być odczuwalne, nie kosmetyczne: −1 HP co 100 kroków i −5 HP przy zmianie pory dnia (nie poniżej 1 HP), a w walce regeneracja STA o 1–2 pkt mniej na rundę. Mija samo po ok. 1 dniu. Wdrożone w v43.0 (`assets/js/forage-v43.js`). Kronika z humorem, np. „Ten kapelusz był podejrzanie czerwony."
- Leczenie: Odtrutka u zielarki (od razu). Usługa zielarki „przejrzyj grzyby" za drobną opłatę usuwa trujaki z juków.

### Umiejętność zbieractwa
- Poziomy 1–5. XP za zebrane surowce i za wizyty u fachowców: rozmowa lub lekcja u zielarki i myśliwego (raz na dzień, lekcja płatna).
- Szansa na trujaka: 15% → 12% → 9% → 6% → 3%.
- Od 3. poziomu część trujaków bohater rozpoznaje przy zbieraniu: „Ten wygląda na muchomora. Zostawiam."
- Wyższy poziom: czasem +1 sztuka z punktu.

## 5. Kolejność prac
1. Zbieranie w lesie: owoce, warzywa, grzyby, odrastanie punktów.
2. Zbieranie w osadach: opłata, wybór ilości, komunikaty i żarty.
2a. Trujaki, zatrucie (HP i regeneracja STA), Odtrutka i umiejętność zbieractwa.
3. Skóra jako nowy surowiec (do sprzedaży; później crafting).
4. NPC Myśliwy i quest → łuk.
5. Mini-gra v1: scena, kryjówki, zając i jeleń, 3 strzały, gwarancja sukcesu.
6. Mini-gra v2: dzik z szarżą, fałszywe alarmy, poziomy umiejętności.
7. Łuk w walce: obrażenia zależne od STA, premia z ukrycia, balans.
8. Grafiki wg STYL.md (najpierw projekt w artefakcie): zwierzęta, krzaki, scena łowiska, łuk.
9. Później: turniej strzelecki.

Osobny temat (inny czat): dopracowanie obozu i gotowania.
