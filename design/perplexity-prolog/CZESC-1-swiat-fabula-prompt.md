# Prolog „Ostatniej drogi” do audytu: CZĘŚĆ 1 z 3 (polecenie, świat, fabuła, konsekwencje)

> Wklej tę część jako pierwszą. Części 2 i 3 wklejaj kolejno w osobnych wiadomościach. Zacznij pracę dopiero po części 3.

## 0. POLECENIE DLA CIEBIE (Perplexity)

Jesteś redaktorem i korektorem polskiego tekstu oraz projektantem narracji gier fabularnych. Dostajesz w trzech częściach cały tekst prologu małej przeglądarkowej gry RPG po polsku. Nie masz dostępu do kodu ani do internetu, który mógłby tu pomóc: pracuj wyłącznie na tym, co wkleiłem. Niczego nie zmyślaj. Jeśli czegoś nie da się ocenić z podanych materiałów, napisz „brak danych”.

**Poczekaj, aż wkleję części 1, 2 i 3. Do tego czasu odpowiadaj tylko „Czekam na część N”.** Po części 3 wykonaj zadania A i B.

### Zadanie A. Spójność fabuły, wyborów i zależności
1. Przejdź scenę po scenie i sprawdź logikę fabularną: kto co wie, skąd wie, czy czas, miejsce i stan postaci (rany, wyposażenie, kto jedzie konno) się zgadzają.
2. Sprawdź każdy wybór gracza: czy opcje są naprawdę różne, czy mają czytelny koszt i skutek, czy skutek jest zgodny z tym, co mówią późniejsze kwestie (patrz tabele zależności w części 3).
3. Znajdź dziury, sprzeczności i miejsca, w których kwestia zakłada coś, co w danej gałęzi mogło się nie wydarzyć (np. gracz pominął opatrunek, nie pomógł kupcowi, wybrał wariant „Pomiń samouczek”).
4. Oceń, czy konsekwencje w przód (część 1, sekcja 4) są wystarczająco zasiane w prologu i czy któraś obietnica fabularna zostaje bez pokrycia.
5. Zaproponuj konkretne poprawki. Jeśli poprawka zmienia fabułę, a nie tylko brzmienie, zaznacz to wyraźnie, bo decyzję podejmuje autor.

### Zadanie B. Audyt językowy
Sprawdź wszystkie kwestie i teksty narracji (identyfikatory w nawiasach kwadratowych, np. [C1]) pod kątem:
- składni, ortografii, interpunkcji (przecinki, wielokropki, cudzysłowy, dywizy i półpauzy), odmiany, rodzajów i końcówek (rodzaj gramatyczny mówiących: giermek, Dobromir, kupiec; zwroty „panie”, „młody”),
- odniesienia zaimków (do kogo odnosi się „go”, „ten pies”, „on”),
- stylu i rejestru: świat jest średniowieczny, ale tekst ma być prosty i naturalny, bez przesadnej archaizacji i bez słów nowoczesnych („okej”, „stres”, „spoko”); oceń spójność rejestru każdej postaci (zob. część 1, sekcja 2),
- powtórzeń, drętwych zwrotów, kalk, niezręczności, niejednolitego nazewnictwa (np. „Pan Dobromir” kontra „Dobromir”, „zbóje”, „zbójcy”, „zbiry”, „zbirzy”).
Uwaga o odmianie: zakończenie „-y” w „zbóje” i „zbójcy” to różne rzeczowniki, które w grze występują obok siebie; sprawdź, czy użycia są konsekwentne.

### Format wyniku
1. **Tabela audytu językowego**: `Lokalizacja (ID kwestii) | Problem (krótko, z kategorią) | Cytat oryginalny | Proponowana poprawka`. Sortuj według ID. Nie poprawiaj tego, co jest poprawne; nie zmieniaj stylu na siłę. Jeśli coś jest świadomym archaizmem lub charakterystycznym rysem mowy postaci, oznacz „uwaga stylu” zamiast „błąd”.
2. **Tabela spójności fabularnej i wyborów**: `Lokalizacja (scena, ID, gałąź) | Problem (dziura / sprzeczność / brak pokrycia / nielogiczny skutek) | Dlaczego to problem | Proponowana poprawka | Czy zmienia fabułę? (tak/nie)`.
3. **Pięć najważniejszych spraw** na końcu, w kolejności ważności.
4. Pod tabelami **lista pytań do autora** (tylko takich, bez których nie da się wydać werdyktu).
Pisz po polsku, zwięźle. Wynik ma być do wklejenia z powrotem do mojego asystenta, więc trzymaj się ścisłych tabel w Markdownie i nie dodawaj wstępów.

---

## 1. Świat i ton

- Gra: przeglądarkowe RPG turowe w pikselowym stylu, po polsku, w klimacie słowiańsko-średniowiecznego pogranicza, bez magii. Tytuł roboczy: „Ostatnia droga”. Bohater: **giermek** (bezimienny, w kwestiach podpisany „Giermek”).
- Ton: poważny, surowy, lekko melancholijny, z suchym humorem w kwestiach postaci. Kwestie są krótkie, mówione, bez patosu. Walka jest turowa i taktyczna. Gracz podejmuje drobne wybory, które potem „dają się we znaki”.
- Prolog trwa około pół godziny gry i jest **samouczkiem**: uczy ruchu, lekcji (stałych bonusów), walki turowej, szerokiego zamachu, krwawienia, pasa z flaszkami, karty postaci, juk przy koniu, parowania i „okazji” (broń podręczna), wyboru ekwipunku i jazdy konnej.
- Dwie ścieżki startu: „Prolog z Dobromirem” (pełny) i „Pomiń tutorial — start w Brzezinach”.
- Mapy: **Kraina 1 „Wilczy trakt”** (spacer, rozmowa, wataha pod wilczą jamą, za mostkiem wóz kupca), **Kraina 2 „Kamienny zakręt”** (napad Brunona, przysięga, wybór sprzętu, kopiec pod dębem). Dalej wieś **Brzeziny** (kościół, łaźnia, kuźnia), las z obozem Brunona.

## 2. Postacie (tylko to, co potrzebne do prologu)

- **Giermek** (gracz, `type −1`, w kwestiach „Giermek”): młody, ubogi, nie umie czytać. Zwraca się do mistrza „panie”. Mówi krótko, z szacunkiem, bez zadufania.
- **Pan Dobromir** (`type 10`): stary rycerz, mistrz giermka, siwa broda, szeroki w barkach, lekki brzuszek, zmrużone oczy, wielki nos. Mówi do giermka **„młody”**. Rzeczowy, oszczędny w słowach, nieco ironiczny („Pies mnie liznął. Gorzej mnie w życiu gryzło.”), bagatelizuje własne rany. Czuje, że to jego ostatnia droga: jedzie przeprosić swoje dzieci, których imiona zapisał w księdze. Giermek nie wie, że jedzie „przeprosić”, dopóki mistrz nie powie tego przy śmierci. Dobromir jest ojcem Bogny (łaziebna w Brzezinach) i dziadkiem Jagny, ale prolog tego nie mówi, a gra odkrywa to później.
- **Chaber**: siwy koń Dobromira, siodło, juki (opatrunki, prowiant, derka). Po śmierci mistrza przechodzi na giermka.
- **Basior, szef watahy** (wilk): większy od innych, siwy pysk, blizna, rozerwane ucho. Rani Dobromira i ucieka do jamy; wróci w późniejszym zadaniu kupca.
- **Kupiec Wojciech** (`type 9`): gruby, w czerwonym z futrem, praktyczny, nie zapomina dobra ani krzywdy. W prologu stoi przy rozbitym wozie. Później handluje w Brzezinach.
- **Brunon Żelazny** (`type 5`): wielki, tępy zbójca, zezuje, walczy dwuręcznym młotem. Przywódca bandy, ograbił kościół w Brzezinach z kielicha. Mówi krótko i szyderczo.
- **Czterech zbirów Brunona** (bez imion): pałka, kord, siekiera, włócznia.
- **Ksiądz Mateusz** (`type 8`): stary, chudy, tonsura, dawny zbrojny; Dobromir kiedyś wyniósł go z bitwy na tarczy. Mówi spokojnie, z godnością, bez wyniosłości.
- **Rodzina z łaźni** (dopiero po prologu): Bogna, Jagna, Gniewosz (kowal). Gniewosz znał Dobromira jako młodego rycerza.

## 3. Prolog scena po scenie (zarys)

1. **Start (Kraina 1).** Dobromir jedzie na Chabrze, giermek idzie pieszo. Gracz steruje Dobromirem. Kronika uczy ruchu i kamery.
2. **Mistrz i uczeń.** Po kilku krokach: „dokąd jedziemy?” — „przed siebie”. Dobromir proponuje dwie **lekcje** (po dwie opcje do wyboru): wytrwałość (+3 maks. staminy) albo dźwiganie (+1 siły); potem spokojny oddech (+1 regeneracji staminy) albo hart ciała (+3 maks. HP). To stałe bonusy dla giermka.
3. **Wataha.** Pod wilczą jamą trzy wilki i Basior. Dobromir zsiada i uczy giermka **szerokiego zamachu** (gwarantowane trafienie, jeden zamach kładzie trzy wilki). Basior gryzie Dobromira (wymuszone trafienie): **krwawienie** (−2 HP na rundę w walce, poza walką powoli, nie poniżej 40 HP). Po następnej rundzie Basior ucieka do jamy.
4. **Po walce.** Giermek pyta o zamach, Dobromir odpowiada „Stopa, biodro, ostrze. Mam to w księdze”. Giermek widzi krew; Dobromir odmawia flaszki i uczy, że z pasa pije się bez straty tury. Dobromir otwiera **księgę** („Stare długi”).
5. **Opatrunek (samouczek 4a).** Giermek namawia na opatrunek z juk Chabra. Gracz otwiera kartę Dobromira, podchodzi do konia, bierze z juk opatrunek i opatruje ranę (krwawienie ustaje, +5 HP). Można to pominąć.
6. **Rozbity wóz.** Za mostkiem kupiec Wojciech: bandyci rozbili mu wóz. **Wybór**: pomóc (−10 STA giermka, 20 minut, nagroda: mikstura staminy i **ukryta zniżka 20% w Brzezinach**) albo jechać dalej.
7. **Napad Brunona (Kraina 2).** Brunon i czterech zbirów. Dobromir ranny (rana znów się otwiera, maks. 35 HP). Walka uczy **parowania** i **okazji** (po sparowaniu cios sztyletem Dobromira bez tury). Walka kończy się skryptem: po trzech odpowiedziach wrogów albo upadku Dobromira Brunon trafia go podstępnie. Dobromir w ostatnim zrywie rani Brunona, ten wyrywa mu **tarczę** i ucieka z bandą do lasu. Rany Brunona zależą od tego, jak giermek go zranił.
8. **Ostatnia przysięga.** Dobromir umierający: pasowanie w tekście, przepraszał, dzieci, księga. **Wybór** odpowiedzi bez skutków mechanicznych („Tak, oczywiście.” / „Ale nie umiem czytać.”).
9. **Wybór sprzętu po zbirach.** Ekran: jedna broń z czterech (pałka, kord, siekiera, włócznia) i jedna zbroja z trzech (przeszywanica, kubrak, kapota). Wszystko „cudze”: −20% do statystyk, dopóki kowal nie dopasuje. Stary miecz treningowy i stara tunika giermka jadą w jukach jako przedmioty fabularne.
10. **Kopiec i droga.** Giermek usypuje kopiec pod starym dębem, dosiada Chabra i jedzie do Brzezin.
11. **Wariant „Pomiń tutorial”.** Narracja streszcza prolog, giermek zaczyna w Brzezinach, rozdziela dwie lekcje i wybiera sprzęt jak w pkt 9. Nie spotkał kupca (brak zniżki), nie było Basiora.

## 4. Konsekwencje prologu w przód (co z prologu wpływa na dalszą grę)

| Zdarzenie w prologu | Skutek w dalszej grze |
|---|---|
| Rana od Basiora (krwawienie) | Dobromir walczy z Brunonem osłabiony (maks. 35 HP). Jeśli gracz opatrzył ranę, rana „otwiera się znów” w napadzie (opatrunek tylko zatrzymuje krwawienie). |
| Basior ucieka do jamy | Wraca później w zadaniu kupca (dostawy stoją przez bandę Brunona i watahę). Jego trofeum to jeden z pierwszych talizmanów. Zadanie nie jest jeszcze w grze. |
| Pomoc kupcowi (flaga `kupiec60` = 1) | W Brzezinach przy pierwszej rozmowie kupiec poznaje giermka i daje stałą zniżkę 20% u siebie. Brak pomocy: „A, to ty. Pamiętam.” i zwykłe ceny. Wariant „Pomiń” = brak pomocy. |
| Wybór lekcji | Stałe bonusy na kartę giermka. Gracz widzi to w kronice i w karcie. |
| Ostatnia przysięga (dwie odpowiedzi) | Bez skutków mechanicznych; zmienia tylko ton rozmowy. |
| Księga (giermek nie umie czytać) | Mateusz uczy liter po oddaniu kielicha; potem odczytuje imiona dzieci (otwiera linię „Rodzina z łaźni”: Bogna, Jagna, Gniewosz). Księga daje też specjalny cios giermka. |
| Rany zadane Brunonowi w napadzie (`bossWounds`, maks. 12) | W obozie Brunon ma `max(22, 34 − rany)` życia. |
| Brunon ucieka z Tarczą Rodu | Tarcza leży w jego obozie obok kielicha. Gdy gracz ją przyniesie, Mateusz ją rozpoznaje (scena przy oddaniu kielicha). |
| Do juk jadą: miecz, hełm i napierśnik Dobromira (unikaty, od 5. poziomu) | Miecz otwiera rozmowę kowala Gniewosza o rodzinie (krok 1 linii rodzinnej). Napierśnik Gniewosz potem przekuwa na giermka (krok 5). |
| Stary miecz treningowy i stara tunika (przedmioty fabularne w sakwie/jukach) | Zadanie „Stare graty” u kowala: rozbiórka na materiały i dopasowanie cudzego sprzętu (poziom 0 → 1). Zadanie jeszcze nie jest w grze. |
| Cudzy sprzęt po zbirach (−20%) | Działa słabiej, dopóki kowal go nie dopasuje. |
| Kopiec pod dębem | Miejsce pod grobem Dobromira; wątek wraca w linii rodziny (krok 6), gdy gracz zaprowadzi rodzinę lub opowie o pochówku. |
| Brunon: „Jeszcze się spotkamy, szczeniaku.” | Walka w jego obozie po prologu; kielich zadania Mateusza. |
| Sztylet Dobromira i nóż giermka (broń podręczna) | Okazja po parowaniu; nóż giermka zostaje przy pasie na całą grę. |
| Juki (2 opatrunki, prowiant, derka), pas z flaszkami | Przechodzą na giermka razem z Chabrem. |
