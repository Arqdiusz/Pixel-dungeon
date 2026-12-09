# Dialogi: linia rodziny z łaźni, kroki 4–6 i romans z Jagną (zaakceptowane 9.12.2026; kroki 4–6 wdrożone w v51.0, romans R1–R4 w v52.0)

Ciąg dalszy `design/DIALOGI-RODZINA.md` (kroki 1–3). Format i stan jak tam: `S.flags.rodz = {krok, jagnaOdp, zazylosc, zaufanieBogny}`. Dochodzą pola `rodz.imiona`, `rodz.wpisBogna`, `rodz.przepis` (gracz ma przepisany wpis) i `rodz.grob` (komu powiedziano).
Zasady tekstu: narracja zwraca się do gracza wielką literą („Cię”, „Tobą”), kwestie postaci mówią małą („ci”, „cię”). Głosy: Bogna sucha i twarda, Jagna żywa i ciekawska, Gniewosz oszczędny w słowach, Mateusz spokojny i z odrobiną ironii.

## Krok 4. Księga i listy
Wyzwalacz: gracz oddał kielich Mateuszowi i zna litery (`PROLOG.md`). Jeśli krok 3 pominięto, krok 4 i tak się otwiera, tylko Bogna jest chłodniejsza.

### 4a. Mateusz odczytuje imiona
Nowa odpowiedź w rozmowie z Mateuszem: „Pomóż mi przeczytać księgę Dobromira.”
- Mateusz: „Litery już znasz, ale pismo Dobromira to osobna nauka. Pisał jak kura łapą. Siadaj.”
- Narracja: Mateusz kładzie księgę na pulpicie i prowadzi palcem po kartce.
- Mateusz: „Tu są imiona, młody. Pierwsze: Bogna, z łaźni w Brzezinach.”
- Giermek: „Znam ją. Wyrzuciła mnie za drzwi.”
- Mateusz: „Bo wie, kim był jej ojciec. Dalej: Hubert, najemnik, gdzieś na południu. Brat Tomasz, w klasztorze za rzeką. I jakiś Lis, bez nazwiska. Tego nie rozumiem.”
- Giermek: „Czworo dzieci?”
- Mateusz: „Czworo, o których wiedział. Przy każdym imieniu stoi to samo słowo: winien.”
- Giermek: „Winien czego?”
- Mateusz: „Nie napisał. Pewnie dlatego tu jechał.”
- Mateusz: „Wpis przy Bognie jest dłuższy niż reszta. Przeczytaj go sam, kiedy będziesz gotów.”
- Dziennik: „Księga i listy: w księdze Dobromira są cztery imiona: Bogna, Hubert, brat Tomasz i Lis. Przy każdym stoi słowo »winien«.” `rodz.imiona = 1`, `rodz.krok = 4`.
- Hubert, brat Tomasz i Lis to osobne linie na później. Na razie tylko wpis w dzienniku.

### 4b. Wpis o Bognie (czytanie z księgi)
Pozycja „Księga Dobromira” w ekwipunku lub w dzienniku, dostępna po 4a. Tekst wyświetlany jako cytat z księgi (pismo kursywą, bez portretu):
- Księga: „Bogna. Córka Wiesławy z łaźni w Brzezinach. Urodziła się na wiosnę, kiedy już jechałem na wojnę.”
- Księga: „Gniewosz napisał mi o tym po pięciu latach. Nie odpisałem. Bałem się, że jak wrócę, nie będę wiedział, co powiedzieć.”
- Księga: „Wiesława pachniała rumiankiem i dymem. Śmiała się z moich opowieści o koniach, choć znała je na pamięć.”
- Księga: „Wiem, że to za mało. Jadę, żeby ich przeprosić. Jeśli nie zdążę, niech ktoś powie im to za mnie.”
- Narracja: Czytasz wolno, bo każde słowo wymaga wysiłku. Ostatnie zdanie czytasz dwa razy.
- Dziennik: „Księga: wpis o Bognie. Dobromir dowiedział się o córce po pięciu latach i nie odpisał. Chciał, żeby ktoś przekazał im jego przeprosiny.” `rodz.wpisBogna = 1`.

### 4c. Jagna prosi o wpis
Wyzwalacz: `rodz.wpisBogna` wynosi 1. Nowa kwestia Jagny przy pierwszej rozmowie.
- Jagna: „Słyszałam, że ksiądz nauczył cię liter. Jest w tej księdze coś o mojej matce?”

Dalej zależnie od `jagnaOdp`:
- **prawda:** Giermek: „Jest. Chcesz, żebym ci przeczytał?” → Jagna: „Tak. Tylko cicho.”
- **odmowa:** Jagna: „Wtedy nie chciałeś rozmawiać na ulicy. Może teraz?” Giermek: „Teraz mogę. Jest wpis o twojej matce.”
- **kłamstwo:** Jagna: „Mówiłeś, że ledwo go znałeś. A teraz czytasz jego księgę. Okłamałeś mnie?”
  1. „Tak. Bałem się, że cię zranię.” → Jagna: „Mogłeś mi zaufać. Czytaj.”
  2. „Znałem go dobrze. Przepraszam.” → Jagna: „No właśnie. Czytaj.”
  - Zażyłość −3 w obu odpowiedziach.

Wspólna scena czytania:
- Narracja: Czytasz Jagnie wpis powoli, żeby nie zgubić żadnego słowa.
- Jagna: „Wiesława… To była babka. Nie pamiętam jej twarzy, miałam trzy lata.”
- Jagna: „Mama do dziś pachnie rumiankiem, wiesz? Tylko nigdy tego nie powie.”
- Jagna: „Czy mogę mieć ten wpis? Chociaż kopię.”

Odpowiedź gracza:
1. „Przepiszę ci go.” → Jagna: „Dziękuję. Naprawdę.” Zażyłość +2, przedmiot „Przepisany wpis” (`rodz.przepis = 1`), godzina gry na przepisywanie.
2. „Księga zostaje u mnie, ale możesz przyjść posłuchać.” → Jagna: „Dobrze. To lepsze niż nic.” Zażyłość +1.
- Dziennik: „Księga i listy: Jagna usłyszała wpis o swojej babce. Ostatnie słowa Dobromira dotyczyły przeprosin.”

### 4d. Bogna, rozmowa o księdze (opcjonalna)
Wyzwalacz: `rodz.wpisBogna` wynosi 1, zaufanie Bogny co najmniej 2. Nowa odpowiedź: „Dobromir zostawił księgę. Jest w niej twoje imię.”
- Bogna: „Moje imię?”
- Giermek: „Przy nim stoi słowo »winien«. A obok długi wpis o twojej matce.”
- Narracja: Bogna odkłada ścierkę i opiera dłonie o stół.
- Bogna: „Czytaj.”
  - Jeśli gracz ma „Przepisany wpis”, może go wręczyć. Bogna: „To dla Jagny. Ale skoro nosisz to przy sobie, daj.” Narracja: Bogna czyta w milczeniu, a potem chowa kartkę do fartucha. Zaufanie Bogny +2.
  - Jeśli nie: gracz czyta wpis na głos. Zaufanie Bogny +1.
- Bogna: „Śmiała się z jego opowieści o koniach. Tyle po niej zostało w tej księdze?”
- Bogna: „Dobrze. Wróć jutro. Muszę to przetrawić.”
- Dziennik: „Księga i listy: Bogna wysłuchała wpisu o swojej matce. Prosiła, żebyś wrócił jutro.”

## Krok 5. Zbroja po dziadku
Wyzwalacz: gracz ma w jukach napierśnik Dobromira, `rodz.krok` wynosi co najmniej 3 (nie wymaga kroku 4). Nowa odpowiedź w rozmowie z Gniewoszem: „Napierśnik Dobromira jest na mnie za duży.”
- Gniewosz: „Jest. Dobromir miał ramiona jak drzwi od stodoły. Ale stal dobra, stary kowal znał się na rzeczy.”
- Gniewosz: „Przekuję go na ciebie. Potrzebuję trzech sztab żelaza i dwóch dobrych skór na podszewkę. Skóry weźmiesz u Bartosza w lesie.”
- Gniewosz: „Za robotę biorę dwadzieścia monet.”
- Gniewosz: „Z tyłu jest wgniecenie od młota. Zostawię je. To pamiątka po Brunonie, a on sam pewnie jej nie zapomni.”

Odpowiedź gracza:
1. „Przyniosę wszystko.” → Gniewosz: „Wiedziałem, że przyniesiesz.” Dziennik: „Zbroja po dziadku: Gniewosz przekuje napierśnik Dobromira. Potrzebuje trzech sztab żelaza, dwóch skór od Bartosza i dwudziestu monet.”
2. „Dwadzieścia monet to za dużo.” → Gniewosz: „To zapytaj Bognę. To zbroja jej ojca, a ona nie jest biedna.”

### 5a. Bogna dokłada się do ceny
Rozmowa z Bogną po odpowiedzi 2, albo przy zwykłej rozmowie, jeśli Gniewosz skierował do niej gracza. Zależy od zaufania Bogny.
- **Zaufanie co najmniej 4:**
  - Bogna: „Mój ojciec nie zostawił mi nic poza imieniem i tym, co mam w sercu. Ale zbroję mu przekują.”
  - Narracja: Bogna wyjmuje z fartucha mieszek i, odliczając monety, nie patrzy Ci w oczy.
  - Bogna: „Masz piętnaście monet. Nie mów nikomu, że to ode mnie.”
  - Zaufanie Bogny +1, piętnaście monet.
- **Zaufanie poniżej 4:**
  - Bogna: „Nie dam ani grosza. Zapracuj najpierw na moje zaufanie.”
  - Dziennik: „Zbroja po dziadku: Bogna nie chce się dokładać. Być może zmieni zdanie, gdy ją lepiej poznasz.”

### 5b. Odbiór zbroi
Gniewosz, gdy gracz ma żelazo, skóry i monety:
- Gniewosz: „Dobrze. Siadaj, popatrz. To zajmie pół dnia.”
- Narracja: Gniewosz rozgrzewa żar, a Ty patrzysz, jak stary napierśnik zmienia kształt pod młotem.
- Gniewosz: „Gotowe. Przymierz.”
- Giermek: „Leży jak ulał.”
- Gniewosz: „Bo to dobra robota. Dobromir byłby z ciebie dumny. Pewnie by tego nie powiedział.”
- Dziennik: „Zbroja po dziadku: napierśnik Dobromira został przekuty na Ciebie.” Sława +3. Przedmiot: napierśnik dopasowany (jak oryginał, ale bez kary za rozmiar).

## Krok 6. Grób
Wyzwalacz: `rodz.krok` wynosi co najmniej 3 i gracz podchodzi do kopca pod starym dębem przy trakcie (nowy obiekt na mapie, do narysowania). Scena jednorazowa.
- Narracja: Stoisz przy kopcu. Ziemia na nim zdążyła już się osiąść, a wokół rośnie świeża trawa.
- Narracja: Dobromir kazał, żeby ktoś powiedział jego rodzinie, że chciał ich przeprosić. Pytanie, komu.

Odpowiedź gracza:
1. **„Powiem Bognie.”** (`rodz.grob = bogna`)
2. **„Powiem tylko Jagnie.”** (`rodz.grob = jagna`)
3. **„Zostawię to dla siebie.”** (`rodz.grob = nikt`)

### 6a. Bogna dowiaduje się o grobie
Następnego dnia, rozmowa z Bogną:
- Giermek: „Pochowałem go pod starym dębem przy trakcie. Chcesz tam pójść?”
- Bogna: „Powiedz drogę. Pójdę sama.”
- Narracja: Wieczorem widzisz Bognę idącą traktem z pękiem rumianku w ręku.
- Bogna (potem, przy łaźni): „Czterdzieści lat myślałam, że będzie we mnie więcej złości. Stałam tam i okazało się, że w środku nie ma nic oprócz zmęczenia.”
- Bogna: „Dziękuję, że mi powiedziałeś. Wiem, że mogłeś nie.”
- Skutki: zaufanie Bogny +3, sława +2, przydomek Litościwy +1. Bogna odwiedza kopiec raz na kilka dni (zdarzenie losowe: stoi przy nim w nocy). Jeśli romans trwa, Bogna jest wobec niego łagodna.

### 6b. Tylko Jagna
Rozmowa z Jagną:
- Giermek: „Powiem ci, gdzie jest pochowany, ale na razie nikomu więcej.”
- Jagna: „Dlaczego mnie? Bo mama by nie chciała?”
- Giermek: „Bo wiem, że ty chcesz go zrozumieć.”
- Jagna: „Dobrze. Obiecuję, że mama się nie dowie.”
- Narracja: Jagna odwraca głowę i długo patrzy na rzekę.
- Skutki: zażyłość +2, zaufanie Bogny −2 (po 5 dniach Bogna domyśla się, że Jagna wie więcej, niż mówi, i przychodzi do gracza). Przydomek bez zmian, sława +1.
- Scena następnego tygodnia: Bogna do gracza: „Jagna coś przede mną ukrywa. Wiem, że to ty za tym stoisz. Nie pytam o co, ale pamiętam, że to ty.”

### 6c. Nikomu
Nie ma rozmowy, tylko wpis w dzienniku:
- Dziennik: „Grób: zdecydowałeś, że miejsce pochówku Dobromira zostanie Twoim sekretem.”
- Skutki: sława bez zmian, bez przydomka, zaufanie Bogny bez zmian. Kopiec nie jest odwiedzany.
- Jeśli gracz sprzedał choć jedną rzecz Dobromira (miecz, tarczę, hełm lub napierśnik) i jej nie odkupił, po trzech dniach od wyboru kopiec zostaje rozkopany (zdarzenie). Wtedy Mateusz: „Ktoś szukał na jego grobie rzeczy, które sprzedałeś. Nie pytam, kto je kupił. Pytam tylko, czy było warto.” Sława −2.

## Romans z Jagną (opcja)
Wyzwalacz: zażyłość co najmniej 6 i krok 4 zrobiony. Nigdy nie wymuszony. Sceny w kolejnych dniach, bez dosłowności, z przyciemnieniem.

### R1. Spacer nad rzeką
Nowa odpowiedź w rozmowie z Jagną:
- Jagna: „Wieczorem nad rzeką jest spokojnie. Chcesz się przejść?”

Odpowiedź gracza:
1. „Chętnie.” → scena.
2. „Dziś nie mogę.” → Jagna: „Jak chcesz. Zapytam innym razem.” Wraca za dzień.

Scena (wieczór, nad rzeką, bez walki):
- Narracja: Rzeka jest niska, a woda niesie zapach dymu z łaźni.
- Jagna: „Wiesz, że nigdy nie byłam dalej niż w Brzezinach?”
- Giermek: „A chciałabyś?”
- Jagna: „Chciałabym zobaczyć morze. Ktoś mi mówił, że woda tam nie ma końca.”
- Jagna: „A ty? Dokąd jedziesz, kiedy nie ma już rycerza?”
- Giermek: „Nie wiem. Przed chwilą wiedziałem tylko, dokąd jechał on.”
- Jagna: „To chyba dobry początek.”
- Narracja: Idziecie dalej, aż zapada zmierzch.

### R2. Rozmowa o wyjeździe
Następna rozmowa z Jagną, dzień po R1:
- Jagna: „Mama mówi, że beze mnie łaźnia by się rozsypała. A ja myślę, że rozsypałaby się nie łaźnia, tylko mama.”
- Jagna: „Czy ty… nie, nic.”
- Giermek: „Mów.”
- Jagna: „Czy zabrałbyś mnie na drogę? Nie teraz. Kiedyś.”

Odpowiedź gracza:
1. „Kiedyś tak.” → Jagna: „Obiecasz?” Zażyłość +1, `rodz.obietnica = 1`.
2. „Nie wiem, czy to dla ciebie bezpieczne.” → Jagna: „Nie pytam o bezpieczeństwo.” Zażyłość +0, rozmowa się kończy.
3. „Zostań z matką. Ona cię potrzebuje.” → Jagna: „Wiem. Dlatego nie wyjechałam.” Zażyłość −1, scena się zamyka.

### R3. Noc
Wyzwalacz: R2 z odpowiedzią 1, kolejny wieczór. Nowa odpowiedź w rozmowie z Jagną: „Przejdziemy się dalej niż do rzeki?”
- Jagna: „Wiem, gdzie nikt nas nie zobaczy.”
- Narracja: Prowadzi Cię na skraj wsi, gdzie trakt znika w ciemności.
- Narracja: Wiatr niesie zapach rumianku i dymu. Reszta tej nocy należy do was.
- Przyciemnienie ekranu, godzina 6:00 następnego dnia, gracz budzi się w obozie z pełną STA.
- Dziennik: „Romans z Jagną: spędziliście razem noc.” `rodz.romans = 1`.

### R4. Bogna widzi, co się dzieje
Wyzwalacz: dzień po R3, rozmowa z Bogną:
- Bogna: „Nie rób takiej miny. Wiem, gdzie była moja córka.”
- Bogna: „Jagna jest dorosła, ale jest też moja. Skrzywdzisz ją, a zostanie po tobie tylko ten wgnieciony napierśnik.”
- Jeśli zaufanie Bogny co najmniej 5: Bogna: „Ale nie jesteś taki jak on. Ojciec odjechał, ty jeszcze tu stoisz.”
- Jeśli poniżej 5: Bogna: „Masz tydzień, żeby mnie przekonać, że nie jesteś kolejnym, który odjedzie.”
- Dziennik: „Romans z Jagną: Bogna wie. Zależy od Ciebie, czy ją przekonasz.”

Decyzja, czy Jagna zostaje, czy rusza z graczem, zapada później (poza zakresem tego szkicu).

## Do ustalenia przy wdrożeniu
- Nowy przedmiot „Przepisany wpis” (pergamin) i napierśnik dopasowany, ikony do narysowania.
- Obiekt „kopiec Dobromira” na mapie przy trakcie, scena rozkopanego grobu (zdarzenie).
- Licznik zaufania Bogny widoczny tylko w pliku zapisu, nie w interfejsie.
