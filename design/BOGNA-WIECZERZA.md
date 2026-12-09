# Obiad u Bogny: wspomnienia, słabość i tajemnica (zaakceptowane 9.12.2026, opcja, wdrożone w v52.0; poprawki korektorskie w `UWAGI-TEKST.md`)

Opcjonalna scena dla dorosłych bohaterów, bez dosłowności (przyciemnienie ekranu jak w romansie z Jagną). Gracz nie musi z niej skorzystać, a odmowa jest pełnoprawną drogą z nagrodą. Giermek jest pełnoletni (w dzienniku i opisach nie podajemy wieku, ale żadna scena nie może go przedstawiać jako dziecko).
Stan: `rodz.bognaNoc` (0 brak, 1 noc, 2 odmowa), `rodz.tajemnica` (1, gdy Dorota lub ktoś inny wie), `rodz.dorota` (0 nie wie, 1 wie, 2 uciszona, 3 sprawa wyszła). Zaufanie Bogny jest jak w `DIALOGI-RODZINA-2.md`.

## Wyzwalacz
Dzień po rozmowie 4d (Bogna czytała wpis o matce) lub po kroku 6a. Warunek: `rodz.wpisBogna` wynosi 1, zaufanie Bogny co najmniej 3. Scena jest dostępna, gdy gracz **nie ma** za sobą sceny R3 z Jagną (`rodz.romans` wynosi 0). Jeśli romans z Jagną już trwa, Bogna nie proponuje obiadu w ten sposób: obiad odbywa się bez części 2 i 3 (kończy się na wyjściu Jagny, a Bogna żegna gracza przy drzwiach).
Rozmowa z Bogną, nowa kwestia:
- Bogna: „Zostań dziś na obiedzie. Jagna ugotowała za dużo, a ja nie lubię marnować.”

## Część 1. Obiad we troje
Izba nad łaźnią, wieczór. Portrety: Bogna, Jagna.
- Narracja: Stół w izbie jest za duży dla trzech osób. Z garnka unosi się para pachnąca grochem i wędzonką.
- Jagna: „Uwaga, mama przyprawiała. Soli nie żałowała.”
- Bogna: „Nie żałowałam, bo nie żałuję niczego.”
- Jagna: „To widać po grochówce.”
- Narracja: Bogna parska śmiechem, pierwszym, jaki od niej słyszysz.
- Jagna: „Mamo, opowiedz o babce. Giermek przeczytał wpis i wiem tyle, co on. A ty znałaś ją najlepiej.”
- Bogna: „Matka mówiła, że on nie umiał przeprosić słowami. Raz przyniósł jej wianek z rumianku i zostawił na progu. Nie zapukał.”
- Bogna: „Wzięła ten wianek i powiesiła w łaźni. Wisiał, aż zbutwiał.”
- Jagna: „I tego jej nie wybaczyłaś? Że nie zapukał?”
- Bogna: „Wybaczyłam. Nie wybaczyłam, że nie wrócił.”
- Narracja: Jagna odkłada łyżkę, wstaje i zbiera miski.
- Jagna: „Idę do pralni, zanim się rozpłaczę. Zostańcie.”

## Część 2. Rozmowa we dwoje
- Narracja: Bogna wyjmuje z półki małą butelkę i dwa kubki.
- Bogna (jeśli zioła zdobyte drogą 3): „To nalewka od Marty. Przysłała ją w zeszłym tygodniu z karteczką: »Nie rozcieńczać«. Mnie to rozśmieszyło.”
- Bogna (w pozostałych wypadkach): „To nalewka z szarotki. Moja własna, żadnej wody.”
- Bogna: „Wiesz, co jest najgorsze? Że mi go brakuje. Człowieka, którego nie znałam.”

Odpowiedź gracza:
1. „Tęsknił za wami, choć nie umiał tego powiedzieć.”
   - Bogna: „To ma mnie pocieszyć?”
   - Giermek: „Nie. To prawda.”
   - Bogna: „W tym jest najgorsze. Że to zawsze jest prawda, i zawsze za późno.”
2. „Nie musisz nic mówić.”
   - Bogna: „Nie muszę. Ale mogę. Jesteś jedyną osobą, przy której mogę.”

Wspólna dalsza część:
- Narracja: Bogna dolewa nalewki, a jej ręka lekko drży.
- Bogna: „Przepraszam. Nie płaczę przy obcych.”
- Giermek: „Nie jestem obcy.”
- Bogna: „Nie. Nie jesteś.”
- Narracja: Bogna kładzie dłoń na Twojej. Jest ciepła i szorstka od wody.

Odpowiedź gracza:
1. **„Zostanę.”** → noc (część 3).
2. **„Wolałbym pójść. Jutro oboje będziemy tego żałować.”** → odmowa.
3. **Wyjść bez słowa.** → rozmowa kończy się chłodno, zaufanie Bogny −1, `rodz.bognaNoc` pozostaje 0, scenę można powtórzyć za trzy dni.

### Część 3. Noc
- Bogna: „Zamknij drzwi na klucz.”
- Narracja: Świeca dogasa, a na dole cicho szumi woda w rurach łaźni. Reszta nocy zostaje między wami.
- Przyciemnienie ekranu. Gracz budzi się o 6:00 w izbie Bogny (STA pełna, bonus nastroju jak po dobrym śnie).
- Bogna: „Wyjdziesz tylnymi drzwiami. I to się nie zdarzyło. Rozumiesz?”
- Giermek: „Jak sobie życzysz.”
- Bogna: „Dziękuję. I… dziękuję.”
- Skutki: `rodz.bognaNoc = 1`, `rodz.dorota = 0`, zaufanie Bogny +2, zażyłość Jagny bez zmian. Dziennik: „Obiad u Bogny: zostałeś u niej do rana. To ma pozostać tajemnicą.”

### Odmowa
- Bogna: „Masz rację. Dziękuję, że jesteś rozsądniejszy ode mnie.”
- Narracja: Bogna cofa rękę i wstaje, żeby zapalić drugą świecę.
- Bogna: „Zostaniesz jeszcze na jedną kolejkę? Bez wspomnień, tylko nalewka.”
- Skutki: `rodz.bognaNoc = 2`, zaufanie Bogny +3, sława +1, Litościwy +1. Dziennik: „Obiad u Bogny: odmówiłeś. Bogna zaufała Ci jeszcze bardziej.”

## Splot zdarzeń: tajemnica wychodzi na jaw
Dotyczy tylko `rodz.bognaNoc` równego 1. Jagna nie wie o niczym, ale ktoś może wiedzieć.

### Dorota widziała
Po pięciu dniach od nocy, rozmowa z Dorotą (łaziebna):
- Dorota: „Widziałam, kto wychodził tylnymi drzwiami o świcie.”
- Narracja: Dorota nie patrzy Ci w oczy, tylko poprawia ręcznik na stosie.

Odpowiedź gracza (`rodz.dorota`):
1. **Zapłacić.** „Ile?” → Dorota: „Dziesięć monet za milczenie. Bogna to dobra kobieta, ale za darmo tajemnic nie trzymam.” Koszt dziesięć monet, `rodz.dorota = 2`.
2. **Zaprzeczyć.** „Nie wiem, o czym mówisz.” → Dorota: „Jak chcesz.” Ryzyko: po tygodniu wychodzi na jaw (patrz niżej).
3. **Zagrozić.** „Nie masz nic, czego by nikt nie widział, a jeśli powiesz, pożałujesz.” → Dorota: „Nie ma potrzeby tak.” `rodz.dorota = 2`, Srogość +1, zaufanie Bogny −1 (Dorota powie jej o groźbie).
4. **Powiedzieć Bognie.** Rozmowa z Bogną: „Dorota wie.” → Bogna: „Dorota jest po mojej stronie. Porozmawiam z nią.” `rodz.dorota = 2`, zaufanie Bogny +1.

### Jagna się dowiaduje
Wyzwalacz: `rodz.dorota` wynosi 0 lub 1 po tygodniu od rozmowy z Dorotą. Jagna czeka przed łaźnią.
- Jagna: „Dorota mi powiedziała. Z moją matką?”
- Narracja: Jagna ma sztywne ramiona i nie podnosi głosu, a to gorsze niż krzyk.

Odpowiedź gracza:
1. „Tak. To się stało raz i nikogo nie chciałem skrzywdzić.” → Jagna: „Nikogo. Tylko mnie i ją.” Zażyłość −6, zaufanie Bogny −2.
2. „To nieprawda.” → Jagna: „Mama się nie wypiera. Zapytałam ją. A ty tak.” Zażyłość −8, zaufanie Bogny bez zmian.
3. „Przepraszam.” → Jagna: „To wszystko?” Zażyłość −6.
- Skutki wspólne: romans z Jagną zamknięty (`rodz.romans` zablokowany), Jagna przestaje rozmawiać z graczem poza zwykłymi usługami. Dziennik: „Jagna dowiedziała się o Bognie. Romans zakończony.” Bogna odzywa się do gracza oszczędnie, przez tydzień nie otwiera rozmów fabularnych.

## Co zmienia ta scena w innych liniach
- Romans z Jagną: po nocy z Bogną (`rodz.bognaNoc` wynosi 1) scena R3 wciąż jest możliwa, ale od tej chwili ryzyko ujawnienia dotyczy obu kobiet (`rodz.tajemnica` rośnie). W R4 Bogna mówi wtedy inaczej:
  - Bogna: „Nie spodziewałam się tego. Zostaw ją albo zostaw mnie. Obie na raz nie wchodzi w grę.”
  - Odpowiedź: „Zostawiam ciebie.” (zaufanie Bogny −2, tajemnica wygasa) / „Zostawiam Jagnę.” (zażyłość −4, romans zamknięty) / „Nie mogę wybrać.” (obie rozmowy zamknięte na tydzień).
- Krok 6 (grób): jeśli noc była, Bogna po powiedzeniu o grobie dodaje: „Ty i ja mamy swoje tajemnice. Ten kopiec będzie jedną z nich.” (jednorazowa, tylko kwestia).
- Krok 5: bez zmian.

## Do ustalenia przy wdrożeniu
- Czy noc ma wpływ na statystyki (proponuję: tylko STA pełna po śnie).
- Wpisy dziennika są oględne („tajemnica”, „do rana”), bez dosłowności.
- Wszystkie teksty po drugiej korekcie (CLAUDE.md).
