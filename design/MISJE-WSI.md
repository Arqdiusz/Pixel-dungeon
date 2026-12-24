# Misje Brzezin i okolic, materiały, EXP i karmienie Chabra (projekt, 23.12.2026)

Projekt zatwierdzony przez Arka 23.12 (sekcja 10). Kod gry bez zmian. Liczby wstępne, do dostrojenia po pierwszych testach.

Prośba Arka (23.12): nowe zadania od NPC w Brzezinach i poza wsią (rolnik, młynarz, strażnik wieży z zupą i gulaszem jako wprowadzenie do gotowania), logiczne związki i skutki, materiały do ulepszania (tkanina, skóra, różne metale), EXP tak, żeby po kilku zadaniach wsi wpadły 2–3 poziomy i dało się ulepszyć broń do poziomu 2 (na poziomie 3 wybór specjalizacji), karmienie Chabra owocami z powolnym odnawianiem energii. **Bez dodatkowych mechanik.**

Zastępuje szkice A–F z `design/ZADANIA.md` i `design/DIALOGI-ZADANIA.md` (dialogi stamtąd zostają, gdzie pasują; zmiany w sekcji 9). Opiera się na `design/OREZ.md` (PR #71: poziomy 0–3, „cudzy”, rodziny broni), `design/EQ-GIERMEK.md` (rozbiórka, rzemieślnicy) i `design/PROLOG.md` (Basior w jamie, wóz Wojciecha, „Stare graty”).

Ikony nowych rzeczy (pixelart 16×16): `design/misje-wsi/ikony/`, podgląd `design/misje-wsi/ikony-podglad.png`, generator `design/misje-wsi/ikony.py`.

![Ikony](misje-wsi/ikony-podglad.png)

---

## 0. Czego używamy (tylko to, co już jest w grze)

Zadania stoją wyłącznie na tym, co gra już umie:
- **rozmowa z wyborami** (`dialog-v45.js`), dziennik zadań i sława (`zadania-v49.js`), przedmioty fabularne (`kind: 'quest'`), warunek pory dnia i dnia gry (jak w romansie i przysługach),
- **walka turowa** (zbóje, wilki, szef watahy jak Basior w prologu),
- **zbieractwo i polowanie** (`forage-v43.js`), **gotowanie w obozie** (`meals-v44.js`, `oboz-v57.js`),
- **kupno i sprzedaż**, monety, sakwa i juki (stosy po 5),
- **dopasowanie i poziomy sprzętu** z `OREZ.md` (to już zatwierdzone, tylko jeszcze nie w kodzie).

Nie ma tu: czuwania w nocy, eskorty, nowych mini-gier, reputacji frakcji. Stare szkice A (czuwanie) i C (eskorta) są przerobione na zwykłe rozmowy, walki i przedmioty (sekcja 9).

Jedyne nowe rzeczy to te, o które prosił Arek: **EXP z poziomami** (sekcja 3), **materiały** jako przedmioty (sekcja 2) i **karmienie Chabra** (sekcja 4). Każda z nich korzysta ze wzorów, które gra już ma (punkt rozwoju, stosy w sakwie, bonus ostatniego posiłku).

---

## 1. Rama fabularna: odcięta wieś

Po napadzie Brunona trakt stoi. Wóz Kupca Wojciecha leży rozbity na Wilczym trakcie, wataha Basiora schodzi na łąki, a resztki bandy Brunona siedzą przy starej palisadzie pod strażnicą i łupią każdego, kto idzie traktem. Do Brzezin nie dochodzi żelazo ani towar.

Stąd biorą się zadania i ich związki:
- **Gniewosz nie ma z czego kuć**, więc żelazo staje się cenne dla całej wsi, nie tylko dla giermka. Każda sztaba oddana młynarzowi to sztaba mniej na własny miecz (prawdziwy wybór).
- **Strażnik Radosz** siedzi sam na wieży, bo prowiant przychodził wozem Wojciecha. Jest głodny i nie może zejść z posterunku.
- **Młyn stoi**, bo pękł żelazny czop koła, a kowal nie ma żelaza. Bez młyna nie ma owsa dla koni ani mąki.
- Kto naprawi trakt (wóz, maruderzy, wataha), ten otwiera wieś na handel: u Wojciecha pojawiają się żelazo, mosiądz i płótno.

### 1.1. Kto jest kim (nowi i odświeżeni NPC)

| NPC | Gdzie | Głos | Nowe? |
|---|---|---|---|
| **Radosz, strażnik wieży** (`guard`) | strażnica, ognisko pod wieżą | stary żołnierz, sucho dowcipny, wiecznie głodny, mówi krótko | imię i rola nowe, postać jest (dziś „Strażnik traktu”) |
| **Roch, młynarz** (`miller`) | stary młyn | zrzędliwy, liczy worki, kocha córkę Zosię | rola nowa, postać jest |
| **Siemek, pasterz** (`shepherd`) | południowe łąki, zagroda owiec | młody, gadatliwy, boi się wilków, dobrze strzela z procy | imię i rola nowe, postać jest |
| **Stach, rolnik** (`stach`) | pole kapusty | rzeczowy, skąpy w słowach | jest (kwestia o dziku) |
| **Wojtek, stajenny** (`c2`) | stajnia | zna się na koniach, cierpliwy | jest |
| **Anna, tkaczka** (`c3`) | wieś | łagodna, dokładna | jest; staje się krawcową (płótno) |
| **Bartosz, łowczy** (`hunter`) | las, chata | lakoniczny | jest; staje się kuśnierzem (skóra) |
| **Gniewosz, kowal** (`gniewosz`) | kuźnia | szorstki, uczciwy | jest; kuje metal |
| **Jakub Bednarz** (`jakub`) | wieś | krępy, wiecznie w długach | jest |
| **Olek** (`olek`) | wieś, potem młyn albo ule | chudy, przestraszony | jest |
| **Wróbel, młody zbój** (nowy wróg, z paczki P1 `OREZ.md`) | stara palisada | przestraszony, nieopierzony | nowy, wygląd z bandy Brunona |

Imiona Radosz, Siemek i Wróbel są w świecie jedyne (sprawdzone w kodzie i dokumentach).

### 1.2. Mapa zależności

```mermaid
flowchart TD
  P[Prolog: wóz rozbity, Basior w jamie, banda rozbita] --> M1[M1 Stare graty<br/>Gniewosz]
  P --> M2[M2 Zupa dla strażnicy<br/>Radosz]
  P --> M3[M3 Dzik w kapuście<br/>Stach]
  M1 -->|żelazo, umiesz rozbierać| M4[M4 Koło stoi<br/>Roch]
  M2 -->|Radosz wskazuje maruderów| M7[M7 Maruderzy spod palisady<br/>Radosz]
  M3 -->|mięso na gulasz| M2
  M7 -->|żelazo dla młyna| M4
  M4 -->|owies| M5[M5 Koń to nie wóz<br/>Wojtek]
  M4 -->|praca dla Olka| M9[M9 Ule Marty<br/>Marta]
  M11[M11 Dłużnik Bogdana<br/>Bogdan, Jakub] -->|Jakub robi koło| M6[M6 Wóz Wojciecha<br/>Wojciech]
  M1 -->|oś z żelaza| M6
  M6 -->|wilki przy wozie| M8[M8 Wilcza jama<br/>Siemek, Bartosz]
  M6 -->|towar: płótno, mosiądz| M12[M12 Prawdziwa robota<br/>Gniewosz, poziom 2 broni]
  M10[M10 Barwnik Anny<br/>Anna, Zosia] -->|Anna szyje z płótna| M12
  M7 -->|puszczony Wróbel mówi o łupie| B[Obóz Brunona: Tarcza Rodu]
  M8 -->|futro, kieł, proca| M12
```

Kolejność jest dowolna. Strzałki to skutki (co jedno zadanie daje drugiemu), nie blokady, poza trzema wyraźnymi warunkami: M7 po M2 (Radosz musi zaufać), M12 od poziomu postaci 3, M8 zalecane od poziomu 3 (Bartosz ostrzega, ale nie zabrania).

---

## 2. Materiały

Pięć zwykłych materiałów i garść rzadkich. Każdy ma jedną, jasną rolę w ulepszaniu, więc gracz od razu wie, po co go zbiera.

| Ikona | Materiał | Na co (rola) | Skąd we wsi i okolicy | Cena kupna |
|---|---|---|---|---|
| Płótno | **Płótno** (tkanina) | podszewki, ubiór płócienny (tunika, przeszywanica), owijka drzewca | Anna (kupno, po M10 też przeróbka szmat), rozbiórka szmat i tunik zbójów, nagroda w M10 | 4 u Anny |
| Skóra | **Skóra** | rękojeści, obicie tarczy, ubiór skórzany, buty, pasy | polowanie (dzik, jeleń, sarna, wilk), Bartosz, rozbiórka skórzni, butów i pasów, nagroda w M3 | 5 u Bartosza (już jest) |
| Żelazo | **Żelazo** (złom i sztaby to jedno) | ostrza, groty, obuchy, okucia, hełmy; też naprawy we wsi (czop, oś) | rozbiórka broni i hełmów zbójów u Gniewosza, „Stare graty”, Wojciech po M6 | 4 u Wojciecha (już jest), 6 przed M6 |
| Mosiądz | **Mosiądz** | okucia ozdobne, jelce, klamry; poziom 3 | pasy i klamry zbójów (rzadko), skrzynia maruderów (M7), Wojciech po M6 | 12 u Wojciecha po M6 |
| Stal | **Stal** | ostrza i groty poziomu 3 | we wsi prawie nie ma: pęknięty kapalin Radosza (M2), łup w obozie Brunona; w grodzie u kowala | brak we wsi, w grodzie 25 |

**Rzadkie** (trofea, każde raz na grę): Futro Basiora i Kieł Basiora (M8), Żelazo z maula Brunona (już w planie `EQ-GIERMEK.md`). Służą do przeróbek unikatowych i talizmanów, nie do zwykłych poziomów.

Zasady (bez nowych mechanik):
- Materiał to zwykły przedmiot w stosie po 5 w sakwie albo w jukach, jak jedzenie dziś. Można go sprzedać za połowę ceny, przechować u Mateusza, przewozić w jukach.
- Liczniki, które gra już ma, przechodzą w materiały: `S.flags.rodz.zelazo` i `S.hunt.skins` (krok 5 linii rodziny) stają się przedmiotami Żelazo i Skóra (migracja przy wdrożeniu).

### 2.1. Rozbiórka (u rzemieślnika, 2 monety za sztukę albo gratis przy zamówieniu ulepszenia)

| Rozbierasz | Gdzie | Dostajesz |
|---|---|---|
| broń zbója (pałka, kord, siekiera, włócznia) | Gniewosz | 1–2 żelaza (włócznia: 1 żelazo i 1 płótno z owijki) |
| hełm, okute buty | Gniewosz | 2 żelaza |
| zbroja-szmata, tunika, kaptur | Anna | 1–2 płótna |
| skórznia, buty, pas | Bartosz | 1–2 skóry; pas zbója 30% na 1 mosiądz z klamry |
| miecz treningowy, stara tunika („Stare graty”) | Gniewosz | 2 żelaza, 1 płótno |
| pęknięty kapalin Radosza | Gniewosz | 1 stal, 1 żelazo |
| maul Brunona | Gniewosz | 2 stali i Żelazo z maula (rzadkie) |

### 2.2. Ile czego da wieś (żeby rachunek się zgadzał)

Przy wszystkich zadaniach i kilku walkach gracz zbierze mniej więcej: żelazo 10–14, skóra 6–9, płótno 5–7, mosiądz 2–3, stal 1. To starcza na **jedną broń, tarczę i ubiór na poziomie 2** oraz naprawę młyna i wozu. Nie starcza na wszystko naraz, więc oddanie żelaza młynarzowi coś kosztuje. Stal wystarcza na posmak poziomu 3, ale poziom 3 robi się dopiero w grodzie.

---

## 3. EXP i poziomy postaci

Stan: w grze od v67.0 (`exp-v67.js`), od razu z wyborem Siła albo Koncentracja; poniżej projekt. Przed v67.0 awans dawał tylko kamień milowy (`grantMilestone`, `story.js`), w grze jest jeden (kielich). EXP zastępuje kamienie milowe, a awans daje to samo co dziś: **punkt rozwoju** w karcie postaci (po wdrożeniu cech z `EQ-GIERMEK.md`: +3 życia i +2 staminy same, punkt do Siły albo Koncentracji).

### 3.1. Progi (łącznie)

| Poziom | EXP łącznie | Różnica |
|---|---|---|
| 1 | 0 | |
| 2 | 100 | 100 |
| 3 | 300 | 200 |
| 4 | 600 | 300 |
| 5 | 1000 | 400 |
| 6 | 1500 | 500 |

Prosto do zapamiętania: każdy kolejny poziom kosztuje o 100 więcej.

### 3.2. Skąd EXP

- **Zadania** (główne źródło): małe 20–30, średnie 40–60, duże 80, z bossem 100. Część wpada w połowie zadania (np. M2 po zupie i po gulaszu), żeby gracz czuł postęp.
- **Walka**: wróg daje 4 + 2 × jego poziom (wilk 6, zbój 1. poziomu 6, zbój 2. poziomu 8), szef (Basior, Brunon) 40–60. Liczy się tylko walka giermka, nie Dobromira w prologu.
- **Pierwszy raz**: pierwsza ugotowana potrawa, pierwsza upolowana zwierzyna, pierwsze ulepszenie u rzemieślnika: po 10. Uczy mechanik, nie da się tego farmić.
- Nie ma EXP za zbieranie i chodzenie (to już ma własne poziomy zbieractwa i polowania w `forage-v43.js`).

### 3.3. Rachunek dla wsi

| Etap | EXP |
|---|---|
| Prolog (walka giermka ze zbirami Brunona) | ok. 30 |
| Pierwsze 4–5 zadań (M1, M2, M3, M5, M10) z „pierwszymi razami” i walkami | ok. 300 łącznie → **poziom 3** |
| Wszystkie zadania M1–M11 i walki po drodze | ok. 730 → **poziom 4** |
| Do tego kielich (80, zamiast dzisiejszego kamienia milowego) i linia rodziny (ok. 120) | ok. 930 → **poziom 4, blisko 5** |

Tak jak chciał Arek: po kilku zadaniach wsi gracz ma 2–3 poziomy i może ulepszyć broń do poziomu 2. Poziom 5 (i poziom 3 sprzętu) czeka na gród.

### 3.4. Poziom sprzętu a poziom postaci

Żeby poziomy postaci coś znaczyły dla oręża, ulepszenie u rzemieślnika ma jeden warunek: **poziom sprzętu nie wyżej niż pozwala poziom postaci**. Rzemieślnik po prostu mówi „Jeszcze nie. Najpierw naucz się tym robić” (zwykła opcja w rozmowie, wyszarzona z podpowiedzią).

| Poziom sprzętu (`OREZ.md` 1.4) | Wymaga poziomu postaci | Kto | Koszt |
|---|---|---|---|
| 0 → 1 na miarę | 1 | każdy rzemieślnik | broń i tarcza 5 monet; ubiór 10 monet + 1 płótno albo skóra |
| 1 → 2 | **3** | Gniewosz (metal), Anna (płótno), Bartosz (skóra) | 15 monet + materiały z tabeli 3.5 |
| 2 → 3, **wybór specjalizacji** | **5** | tylko kowal grodowy albo mistrz | 50 monet + 2 stali + 1 mosiądz |

### 3.5. Materiały na poziom 2

| Rzecz | Materiały | Rzemieślnik |
|---|---|---|
| Krótkie i miecze (kord, miecz, szabla, podręczne) | 2 żelaza + 1 skóra (owijka rękojeści) | Gniewosz |
| Topory i obuchowe | 3 żelaza | Gniewosz |
| Drzewcowe (kij, włócznia, sulica, rohatyna) | 1 żelazo + 1 skóra + 1 płótno (owijka drzewca) | Gniewosz |
| Tarcza | 2 skóry (obicie) + 1 żelazo (okucie) | Gniewosz |
| Ubiór płócienny (tunika, przeszywanica) | 3 płótna + 1 skóra | Anna |
| Ubiór skórzany (skórznia) | 3 skóry + 1 płótno | Bartosz |
| Nakrycie głowy | 2 żelaza + 1 płótno (podszewka), czapka: 2 skóry | Gniewosz albo Bartosz |
| Buty | 2 skóry | Bartosz |

### 3.6. Specjalizacja na poziomie 3 (propozycja, do zatwierdzenia razem z `OREZ.md`)

Na poziomie 3 kowal grodowy pyta, w którą stronę kuć. Dwie drogi na rodzinę, obie liczbowe na tym, co broń już ma (żadnych nowych właściwości). Wybór raz, na tę sztukę.

| Rodzina | Droga A | Droga B |
|---|---|---|
| Krótkie | **Ostra**: +2 obrażeń | **Lekka**: cios −2 STA |
| Miecze | **Szlifowana**: +2 obrażeń | **Wyważona**: +4% parowania |
| Topory | **Ciężka**: +3 obrażeń, cios +1 STA | **Hakowata**: hak 45% zamiast 30% |
| Obuchowe | **Kolczasta**: ignoruje 45% pancerza zamiast 30% | **Wyważona**: cios −2 STA |
| Drzewcowe | **Długi grot**: +2 obrażeń | **Jesionowe drzewce**: +4% parowania |
| Tarcza | **Okuta**: +5% zastawu | **Lekka**: +3% parowania |

Na karcie przedmiotu droga widnieje w nazwie („Miecz wyważony, poziom 3”), grafika bez zmian (decyzja z `OREZ.md`).

---

## 4. Chaber je: powolne odnawianie energii

Dziś energia Chabra wraca tylko w obozie (35% na godzinę snu) i w obronie. Karmienie daje mu energię **w drodze**, ale powoli: jedzenie działa przez kilka godzin gry, więc nie da się nakarmić konia w walce i od razu szarżować.

Wzór jest ten sam co przy posiłkach giermka (`meals-v44.js`): **liczy się ostatni posiłek**, nowy zastępuje stary, a trzeci posiłek w dobie to przejedzenie.

| Pokarm | Skąd | Daje | Razem |
|---|---|---|---|
| **Owoce** (jabłka, gruszki; jagody nie) | zbieractwo, sad Bogdana, jabłonie | +1 energii co 30 min przez 3 h | 6 |
| **Warzywa** (marchew, kapusta, rzepa) | ogródki, pole Stacha po M3 | +1 co 30 min przez 4 h | 8 |
| **Owies** | młyn po M4 (worek = 3 porcje), Wojtek i Roch sprzedają | +1 co 20 min przez 4 h | 12 |

Zasady:
- Karmić można poza walką, gdy Chaber stoi obok albo giermek siedzi w siodle. Jedna porcja to jedno karmienie.
- Energia płynie z czasem gry (marsz, obóz, rozmowy). **W walce się zatrzymuje** i rusza po niej.
- Nowe karmienie zastępuje resztę poprzedniego (jak bonus posiłku). Trzecie karmienie w dobie: Chaber je, ale nic mu nie daje („Chaber odwraca łeb, jest syty”).
- Na karcie Chabra pasek energii ma cienką nakładkę „+6 w drodze” (to, co jeszcze spłynie), żeby było widać, że działa.
- Grzyby, mięso i jagody Chaber odrzuca (kronika: „Chaber parska i odwraca łeb.”). To uczy bez okienek.

Uczy tego zadanie M5 (Wojtek).

---

## 5. Zadania w Brzezinach (M1, M3, M5, M9–M12)

Format: zleceniodawca, miejsce, warunek, przebieg z kluczowymi kwestiami, wybory i skutki, nagroda. Pełne dialogi do dopisania przy wdrożeniu (format jak w `DIALOGI-RODZINA.md`, korekta językowa przed zapisem). Narracja zwraca się do gracza wielką literą („Cię”), postacie mówią małą.

### M1. Stare graty (Gniewosz, kuźnia)
Bez zmian względem `PROLOG.md` 4.1 (rozbiórka miecza treningowego i starej tuniki, dopasowanie cudzej broni i zbroi z 0 na 1). Dochodzą materiały i EXP.
- Gniewosz: „Kto ci to dał? Trzymasz to jak łopatę. Cudze, nie twoje.”
- Gniewosz (o braku żelaza): „Wozu z Kamiennego zakrętu nie ma od tygodnia. Kuję z tego, co ludzie przyniosą.”
- **Nagroda**: rozbiórka daje 2 żelaza i 1 płótno; dopasowanie zjada 1 żelazo, zostaje 1. EXP 30 (+10 za pierwsze ulepszenie). Odblokowuje rozbiórkę u Gniewosza.
- **Skutek**: Gniewosz od teraz mówi, czego brakuje we wsi („Roch znów był. Czop mu pękł.”), co otwiera M4.

### M3. Dzik w kapuście (Stach, pole kapusty)
Szkic B z `DIALOGI-ZADANIA.md`, tropienie i walka albo łuk (polowanie z v43). Zmiana: trzeci wybór i skóry.
- Stach: „Ty, gołowąsie. Chcesz zarobić? Dzik zrył mi pół zagonu.”
- Po ubiciu: dzik daje **2 skóry** i 4 mięsa.
- **Wybór (mięso)**:
  1. **Dla siebie**: Chciwość +1, mięso zostaje. Stach chłodny, nie sprzedaje warzyw taniej.
  2. **Dla wsi**: Litościwy +1, mięso znika, Bogdan, Anna i Marta mają po kwestii wdzięczności. Stach sprzedaje warzywa (marchew, kapusta) za pół ceny. To najtańsze jedzenie dla Chabra.
  3. **Dla strażnicy** (tylko gdy M2 jest w toku): „Radosz pod wieżą przymiera głodem.” Mięso idzie na gulasz Radosza (drugi etap M2 bez polowania). Stach: „Żołnierzowi? Niech mu będzie. Tylko niech pilnuje traktu, a nie śpi.”
- **Nagroda**: EXP 50, sława +3, 2 skóry.

### M5. Koń to nie wóz (Wojtek, stajnia)
Samouczek karmienia (sekcja 4). Krótkie, od pierwszej rozmowy z Wojtkiem po prologu.
- Wojtek: „To Chaber? Rycerski koń, a chudy jak szkapa z młyna. Czym go karmisz?”
- Giermek: „Tym, co sam znajdę.”
- Wojtek: „Jabłko zje, marchew zje. Najlepszy owies, ale Roch stoi, bo mu koło pękło.”
- Wojtek daje 3 jabłka i uczy karmienia (pierwsze karmienie przy nim, kronika tłumaczy, że energia wraca w drodze, nie od razu).
- Po M4 Wojtek: „Słyszałem, że młyn chodzi. Przynieś worek owsa, to pokażę ci, ile taki koń zniesie.” Gracz oddaje worek, Wojtek odsypuje 2 porcje owsa i od teraz sprzedaje owies (3 monety).
- **Nagroda**: EXP 20 (+10 za pierwsze karmienie). Chaber: na stałe +2 maks. energii po oddaniu owsa (Wojtek przegląda kopyta i podkowy).

### M9. Ule Marty (Marta, chata zielarki)
Szkic A bez czuwania. Gracz szuka sprawcy w dzień rozmowami i śladami.
- Marta: „Ktoś rozbija mi ule za chatą. Trzeci raz w tym miesiącu.”
- Marysia (na pytanie): „Rano w krzakach za młynem leżały plastry. Ktoś tam je wyjadał.”
- Przy młynie (rozmowa z Rochem albo Zosią): „Jakiś chudzielec śpi w mojej szopie. Myślałem, że to kot.” Olek śpi w szopie przy młynie po 20:00 (warunek pory dnia, jak w romansie).
- Olek: „Miodu chciałem, panie. Od trzech dni nic nie jadłem.”
- **Wybór**:
  1. **Wydać Marcie**: Olek odpracowuje szkody przy ulach. Srogość +1.
  2. **Zapłacić za niego** (10 monet): Olek pracuje u Marty. Litościwy +1. Marta odtąd sprzedaje flaszki o 2 monety taniej.
  3. **Do młyna** (tylko po M4): „Roch potrzebuje rąk do worków.” Olek pracuje u Rocha, Litościwy +1, bez kosztu. Roch daje za Olka worek owsa co 3 dni.
- **Nagroda**: EXP 40, sława +3, od Marty dobra flaszka życia.

### M10. Barwnik Anny (Anna, Zosia)
Szkic E bez zmian w przebiegu (Marysia widziała Zosię z niebieskimi palcami, Zosia chciała ufarbować wstążkę dla Wojtka). Wybór donieść albo przemilczeć i przynieść 10 jagód.
- **Nowy skutek**: Anna zostaje krawcową. Po zadaniu (w obu wariantach) sprzedaje płótno, rozbiera szmaty na płótno i dopasowuje ubiór płócienny.
- Przemilczenie: Anna daje 2 płótna („Na podszewkę. Zmarzniesz w tej tunice.”), Zosia przez tydzień daje owies za pół ceny (po M4).
- Doniesienie: Anna płaci 5 monet, Zosia przestaje rozmawiać, Roch sprzedaje owies drożej (2 monety więcej) do końca gry: „Moją córkę po wsi obgadujesz?”
- **Nagroda**: EXP 30, sława +1.

### M11. Dłużnik Bogdana (Bogdan, Jakub Bednarz)
Szkic D. Nowy związek: Jakub jest jedynym, kto zrobi koło do wozu Wojciecha (M6).
- Bogdan: „Jakub Bednarz wisi mi trzydzieści monet. Od trzech miesięcy się nie pokazuje.”
- **Wybór**:
  1. **Siłą**: walka z Jakubem (kij, 12 PŻ), 30 monet dla Bogdana (+5 dla Ciebie), Srogość +1. **Jakub już z Tobą nie gada**, więc koło do wozu w M6 robi Gniewosz: drożej (2 żelaza i 10 monet) i dłużej (2 dni).
  2. **Znaleźć robotę**: Jakub robi beczki dla młyna (po M4) albo koło dla Wojciecha (M6). Po trzech dniach Bogdan: „Oddał dziesięć. Resztę w ratach.” Litościwy +1. Jakub robi koło do wozu za darmo.
- **Nagroda**: EXP 30, sława +2.

### M12. Prawdziwa robota (Gniewosz) od poziomu postaci 3
Samouczek poziomu 2 sprzętu. Nie ma wyboru, to nagroda za rozwój.
- Gniewosz: „Widziałem, jak wracałeś spod palisady. Już nie trzymasz tego jak łopaty.”
- Gniewosz: „Przynieś dwie sztaby i kawał skóry, a zrobię ci z tego broń, a nie narzędzie.”
- Pierwsze ulepszenie do poziomu 2 (koszt z tabeli 3.5, poświata zmienia się z zielonej na niebieską).
- Gniewosz zapowiada gród: „Dalej nie pójdę. Na stal i na takie wykończenie trzeba grodowego kowala. Tam ci powie, czy chcesz bić mocniej, czy pewniej.” (zapowiedź specjalizacji z 3.6).
- **Nagroda**: EXP 10 (pierwsze ulepszenie na poziom 2). Anna i Bartosz od tej chwili też robią poziom 2 ubioru i butów.

---

## 6. Zadania poza wsią (M2, M4, M6, M7, M8)

### M2. Zupa dla strażnicy (Radosz, strażnica): wprowadzenie do gotowania
Radosz siedzi sam pod wieżą. Prowiant przychodził wozem Wojciecha, który leży rozbity. Nie może zejść, bo trakt pilnuje tylko on.
- Radosz: „Stój. Kto idzie?… Giermek? Z Brzezin? A masz coś do jedzenia?”
- Radosz: „Trzeci dzień gryzę suchary z robakami. Kocioł mam, ognisko mam, ręce mam. Tylko do garnka nie ma czego włożyć, a z wieży mi zejść nie wolno.”
- Radosz: „Las masz za palisadą. Grzyby, szczaw, czosnek. Przynieś, to cię nauczę zupy, jaką gotowaliśmy pod Głogowem.”

**Etap 1: Zupa grzybowa** (przepis już jest: 4 grzyby, 2 warzywa).
- Gracz zbiera w lesie przy strażnicy (zbieractwo v43). Radosz uczy przepisu, jeśli gracz go nie zna.
- Gotowanie przy **ognisku Radosza**: to zwykłe okno obozu z gotowaniem, tylko w stałym miejscu. Pierwsze gotowanie prowadzi krok po kroku (składniki, przepis, „Gotuj”), kronika tłumaczy bonus posiłku.
- Radosz je pierwszy: „Ha! Gęsta. Grzyby nie trujące? No, nie umarłem, to nie.” Pół garnka dla gracza (zwykły bonus zupy, +20% maks. STA).
- EXP 20 (+10 za pierwszą potrawę).

**Etap 2: Gulasz** (przepis już jest: 3 mięsa, 2 warzywa; dziś uczy go Bartosz).
- Radosz: „Zupa zupą, ale żołnierz musi zjeść mięso. Upolujesz coś, to zrobimy gulasz. Ten przepis znam lepiej niż Bartosz, mnie uczył kucharz kasztelana.”
- Mięso: polowanie, kupno u Bartosza albo mięso z dzika Stacha (M3, wybór 3).
- Radosz uczy gulaszu za darmo (u Bartosza kosztuje 8 monet).
- **Nagroda za etap 2**: EXP 40. Radosz daje **pęknięty kapalin** („Weź. Kowal coś z niego wyciągnie. Dobra stal, tylko głowa pod nim była głupia.”): rozbiórka u Gniewosza = 1 stal + 1 żelazo.
- **Skutek**: ognisko pod wieżą to odtąd **bezpieczny obóz** (przy Radoszu nikt nie napada). Radosz otwiera M7.

### M4. Koło stoi (Roch, młyn)
Pękł żelazny czop koła wodnego. Gniewosz zrobi nowy, ale nie ma żelaza.
- Roch: „Młyn stoi. Cała wieś będzie jeść ziarno jak kury.”
- Roch: „Gniewosz mówi, że czop wykuje, jak mu ktoś przyniesie żelaza. A skąd ja mam żelazo? Z mąki?”
- Gniewosz: „Trzy sztaby. Mniej się nie da, ta oś trzyma całe koło.”
- **Wybór (skąd żelazo)**:
  1. **Oddać swoje** (3 żelaza z sakwy): szybko, ale własne ulepszenie poczeka. Litościwy +1, Roch: „Pierwszy taki, co daje, a nie bierze.”
  2. **Zdobyć u maruderów** (M7): rozbiórka ich broni starcza na czop i trochę zostaje.
  3. **Kupić** u Wojciecha po M6 (4 monety za sztabę) albo przed M6 u Gniewosza z jego zapasu (6 monet, ostatnie 3 sztaby).
- Gniewosz kuje czop przez noc (przedmiot fabularny **Czop młyński**), gracz zanosi go do młyna, Roch z Olkiem albo sam (wolniej, następnego dnia) zakładają.
- **Nagroda**: EXP 50, sława +3, **worek owsa** (3 porcje). Roch odtąd sprzedaje owies (3 monety) i mąkę. Bogdan ma chleb (tańsza strawa w karczmie).
- **Skutki**: otwiera owies dla Chabra (M5), pracę dla Olka (M9), beczki dla Jakuba (M11). Zosia przy młynie ma nowe kwestie.

### M6. Wóz Wojciecha (Wojciech, Wilczy trakt)
Zastępuje szkic C (eskortę). Wóz z prologu leży w rowie za mostkiem na Wilczym trakcie. Wojciech we wsi liczy straty.
- Wojciech: „Giermku! Pamiętasz mój wóz? Leży tam, gdzie go zostawiliśmy. Towar w skrzyni, oś pęknięta, jedno koło w drzazgach.”
- Wojciech: „Oś zrobi Gniewosz, koło Jakub, bo to jedyny w okolicy, co umie giąć drewno. A ty to zawieziesz i pomożesz mi go postawić.”
- Potrzebne: **oś** (Gniewosz, 2 żelaza) i **koło** (Jakub; po M11 „siłą” robi je Gniewosz, patrz M11).
- Gracz jedzie z osią i kołem na Wilczy trakt (rzeczy w jukach Chabra, bo zajmują dużo miejsca; zwykłe przedmioty fabularne). Przy wozie: **dwa wilki z watahy Basiora** (zwykła walka). Wojciech: „To jego wilki. Ta bestia nie dała za wygraną.”
- Po walce naprawa w rozmowie (godzina gry), wóz znika z traktu i stoi we wsi przed kramem.
- **Rozliczenie** (wybór jak w C):
  1. **Pełna zapłata** (25 monet + trzewiki gońca): Chciwość +1, Wojciech drożej o 10%.
  2. **Same trzewiki**: Litościwy +1, Wojciech taniej o 10%. Działa razem z ukrytą zniżką z prologu (`S.flags.kupiec60`).
- **Nagroda**: EXP 60, sława +4, Trzewiki Gońca (unikat z `items-v40.js`, poziom „na miarę”).
- **Skutki**: Wojciech sprzedaje żelazo po 4 (zamiast 6 u Gniewosza), mosiądz (12) i płótno (5). Kupiec otwiera M8 („Póki Basior żyje, żaden wóz tu nie przejedzie”).

### M7. Maruderzy spod palisady (Radosz, stara palisada przy strażnicy)
Po M2. Z wieży widać dym przy starej palisadzie.
- Radosz: „Tam siedzą resztki bandy Brunona. Czterech, może pięciu. Łupią, kogo złapią na trakcie. Sam ich nie ruszę, bo wieży nie zostawię.”
- Radosz daje **List Radosza** do Mateusza (przedmiot fabularny): „Jak padnę, niech ksiądz wie, kto pilnował traktu.” (wątek boczny: Mateusz po oddaniu listu mówi o Radoszu i dodaje mu kwestię, bez skutków w liczbach).
- Walka: 3 zbójów (pałka, siekiera, kord; paczka P1 z `OREZ.md`) i **Wróbel**, młody zbój, który po walce kuli się przy ognisku i prosi o życie.
- Łup: broń zbójów (na rozbiórkę: 4–5 żelaza), szmaty (płótno), **skrzynia** (mosiądz 2, monety 15).
- **Wybór (Wróbel)**:
  1. **Oddać Radoszowi**: „Sąd w grodzie zdecyduje.” Radosz płaci 10 monet nagrody za zbója. Sława +2.
  2. **Puścić**: „Idź i nie wracaj.” Litościwy +1. Wróbel przed odejściem: „Brunon ma kryjówkę w lesie, pod wywrotem. Tam zakopał, co zabrał rycerzowi.” Na mapie świata pojawia się znacznik obozu Brunona (Tarcza Rodu, `PROLOG.md`).
  3. **Zabić**: Srogość +1, sława −1. Radosz: „Wojna to wojna. Ale to było dziecko.” Radosz już nie żartuje w rozmowach.
- **Nagroda**: EXP 60 + walka (ok. 30), materiały jak wyżej.

### M8. Wilcza jama (Siemek, Bartosz; jama na Wilczym trakcie)
Zastępuje szkic F (Skóra Alfy): alfą jest Basior z prologu.
- Siemek: „Panie, wilki mi owce rżną! Wczoraj dwie, dzisiaj jedna. Taki wielki, siwy, z rozdartym uchem.”
- Giermek (jeśli był w prologu przy watasze): „Znam go. Basior.”
- Bartosz (rada, nieobowiązkowa): „Ma jamę pod korzeniami na Wilczym trakcie. Nie idź tam zmęczony. Jest szybszy od ciebie.” Jeśli gracz ma poziom niższy niż 3: „Jeszcze nie. Wróć, jak przeżyjesz parę bójek.” (rada, nie blokada).
- Walka: Basior (szef watahy, około 40 PŻ, krwawienie jak w prologu) i dwa wilki. Basior tym razem nie ucieka.
- Łup: **Futro Basiora** i **Kieł Basiora** (rzadkie), 2 skóry z wilków.
- **Wybór (futro)**:
  1. **Bartoszowi**: „Uszyję z tego kaftan. Lekki, ciepły i trzyma cios. Wróć za trzy dni.” Kaftan z Basiora (dawna Skóra Alfy, unikat ubioru). Litościwy +1.
  2. **Wojciechowi**: 40 monet. Chciwość +1.
  3. **Siemkowi**: „Na zimę dla twoich.” Litościwy +2, sława +2. Siemek uczy procy i oddaje swoją (niżej).
- Kieł zawsze zostaje: Bartosz robi z niego **talizman** (brelok z wilczym kłem, jeden z trzech talizmanów z `EQ-GIERMEK.md`).
- **Nagroda**: EXP 100 (+40 za Basiora w walce), sława +3. Siemek daje **procę** (broń podręczna z `OREZ.md`, okazja otwarcia) w każdym wariancie; przy wyborze 3 proca jest od razu na poziomie 2.
- **Skutki**: na łąkach i Wilczym trakcie wilki pojawiają się rzadziej. Dostawy do Brzezin ruszają (kwestie Wojciecha i Gniewosza: „Wreszcie żelazo z grodu!”), co zamyka ramę „odciętej wsi”.

---

## 7. Zestawienie

| # | Zadanie | Zleca | Gdzie | Warunek | EXP | Materiały (nagroda) | Kluczowy skutek |
|---|---|---|---|---|---|---|---|
| M1 | Stare graty | Gniewosz | kuźnia | po prologu | 30 | 2 żelaza, 1 płótno (−1 żelazo na dopasowanie) | rozbiórka, wieść o czopie (M4) |
| M2 | Zupa dla strażnicy | Radosz | strażnica | po prologu | 20 + 40 | kapalin → 1 stal, 1 żelazo | gotowanie, przepis gulaszu, bezpieczny obóz, M7 |
| M3 | Dzik w kapuście | Stach | pole | po prologu | 50 | 2 skóry, mięso | tanie warzywa albo mięso dla Radosza |
| M4 | Koło stoi | Roch | młyn | po M1 | 50 | worek owsa | owies, praca dla Olka i Jakuba |
| M5 | Koń to nie wóz | Wojtek | stajnia | po prologu | 20 | 3 jabłka | karmienie Chabra, +2 maks. energii |
| M6 | Wóz Wojciecha | Wojciech | Wilczy trakt | oś i koło | 60 | trzewiki gońca | handel: żelazo, mosiądz, płótno; M8 |
| M7 | Maruderzy | Radosz | palisada | po M2 | 60 + walka | 4–5 żelaza, 2 mosiądz, płótno | żelazo dla wsi, Wróbel i obóz Brunona |
| M8 | Wilcza jama | Siemek | Wilczy trakt | zalecany poziom 3 | 100 + 40 | futro, kieł, 2 skóry, proca | kaftan, talizman, wieś otwarta |
| M9 | Ule Marty | Marta | chata, młyn | po prologu | 40 | flaszka | los Olka |
| M10 | Barwnik Anny | Anna | wieś, młyn | po prologu | 30 | 2 płótna (wariant) | Anna krawcową, ceny owsa |
| M11 | Dłużnik Bogdana | Bogdan | wieś | po prologu | 30 | — | kto robi koło do wozu |
| M12 | Prawdziwa robota | Gniewosz | kuźnia | poziom 3 | 10 | — | sprzęt na poziomie 2 |

---

## 8. Pixelart

Prosty pixelart 16×16 (paleta ciepła, ciemny kontur, jak ikony w grze), skalowany ×4 bez wygładzania. Pliki w `design/misje-wsi/ikony/` (`nazwa.png` i `nazwa@4.png`):

- materiały: `plotno`, `skora`, `zelazo`, `mosiadz`, `stal`,
- trofea: `kiel` (Kieł Basiora), `futro` (Futro Basiora),
- jedzenie Chabra: `owies`, `jablko`, `marchew`,
- przedmioty zadań: `kociol` (kocioł Radosza, M2), `czop` (czop młyński, M4), `kolo` (koło wozu, M6), `beczka` (beczka Jakuba, M11), `zwoj` (List Radosza, M7).

W grze ikony przejdą przez `tools/grafiki.py` jak reszta, a kolory tła karty i poświaty idą ze zmiennych `theme.css` (same ikony to obrazki, jak dziś). Radosz, Siemek i Wróbel nie potrzebują nowych rysunków na start: na mapie ludziki z `ludziki-v63.js`, w rozmowie portrety z generatora. Karty i miny dla nich to osobny wątek graficzny.

---

## 9. Co się zmienia w starych szkicach

| Szkic | Było | Teraz |
|---|---|---|
| A Ule Marty | czuwanie w nocy (nowa mechanika) | M9: ślady i rozmowy w dzień, Olek śpi w szopie przy młynie po 20:00; trzeci wybór „do młyna” |
| B Dzik w kapuście | dwa wybory | M3: trzeci wybór „dla strażnicy”, skóry z dzika |
| C Trzewiki Gońca | eskorta do stolicy (nowa mechanika) | M6: naprawa wozu z prologu, walka z wilkami przy wozie |
| D Dłużnik Bogdana | robota u Wojtka | M11: robota przy młynie albo koło do wozu, skutek dla M6 |
| E Barwnik Anny | bez zmian w przebiegu | M10: Anna zostaje krawcową, skutki dla ceny owsa |
| F Skóra Alfy | nowy boss wilk alfa | M8: Basior z prologu, kieł na talizman, proca od pasterza |

---

## 10. Pytania do Arka

**Decyzja Arka (23.12, 22:34): „Wszystko tak.”** Wszystkie 8 punktów przyjęte według rekomendacji: poziom sprzętu zależy od poziomu postaci (2 od 3., 3 od 5. i tylko gród), specjalizacja jako dwie drogi liczbowe, progi EXP +100, pięć materiałów bez drewna, Anna krawcową i Bartosz kuśnierzem (bez szewca i krawca), wartości karmienia Chabra, imiona Radosz, Siemek, Wróbel, wybór „Zabić” przy Wróblu zostaje.

1. **Poziom sprzętu a poziom postaci** (3.4): poziom 2 od 3. poziomu postaci, poziom 3 od 5. i tylko w grodzie. Tak?
2. **Specjalizacja na poziomie 3** (3.6): dwie drogi liczbowe na rodzinę, czy wolisz inny pomysł (np. inna nazwa i wygląd)?
3. **Progi EXP** (3.1): +100 na każdy poziom. Rachunek wsi kończy się na 4. poziomie, blisko 5. Pasuje?
4. **Materiały** (2): pięć zwykłych (płótno, skóra, żelazo, mosiądz, stal) i rzadkie trofea. Dodać drewno (drzewce, łuki) czy wystarczy?
5. **Anna krawcową, Bartosz kuśnierzem**: zamiast osobnego szewca i krawca we wsi. Dobrze?
6. **Chaber** (4): wartości (owoce 6, warzywa 8, owies 12, przez 3–4 godziny) i zasada „trzecie karmienie w dobie nic nie daje”.
7. **Imiona**: Radosz (strażnik), Siemek (pasterz), Wróbel (młody zbój). Zostają?
8. **M7 „Zabić”**: zostawić ten wybór przy bezbronnym chłopaku, czy go usunąć?

---

## 11. Wdrożenie (małe kroki, po decyzjach)

1. ✅ v66.0 (24.12). Materiały jako przedmioty (stosy, sprzedaż, schowek), migracja `rodz.zelazo` i `hunt.skins`, rozbiórka u Gniewosza, Anny i Bartosza. Ikony.
2. ✅ v67.0 (24.12). EXP: `S.p.xp`, progi, EXP z walki i „pierwszego razu”, kielich na EXP zamiast kamienia milowego (migracja: kto ma kamień milowy kielicha, dziś poziom 2, dostaje 100 EXP). Pasek EXP w karcie postaci (wątek karty).
3. ✅ v69.0 (24.12). Chaber je: pokarmy, efekt w czasie, przejedzenie, nakładka paska. M5 do pierwszego karmienia; owies, sprzedaż u Wojtka i +2 maks. energii dojdą z M4.
4. ✅ v71.0 (24.12). M1, M12 i poziom 2 sprzętu. Liczby na dzisiejszych cechach (broń +1 siły i +1% parowania), wieść o czopie młyna dojdzie z M4.
5. ✅ v72.0 i v73.0 (24.12): M2, M3 i M7. W M7 Wróbel mówi o tarczy leżącej przy Brunonie w obozie, bo tam jest od v60. Dzik leży w legowisku nad rzeką: strzał z łuku albo walka. Stach sprzedaje warzywa po 2 monety, po podziale mięsa ze wsią po 1.
6. ✅ v78.0 (24.12). M4 z owsem (druga część M5), M9, M10, M11. Olek i Jakub stoją we wsi jak dotąd; mąka nie jest przedmiotem, jej skutek to tańsza miska u Bogdana.
7. ✅ v78.0 (24.12). M6 i M8. Kieł jest pierścieniem, bo talizmany nie mają miejsca w Ekwipunku. Proca rzuca w pierwszej turze walki. Basior: 3. poziom, 29 PŻ, młode wilki słabsze (12 PŻ, 60% obrażeń).
8. ✅ v68.0 (24.12). Trakt zamkowy i przejezdni kupcy (sekcja 12.2).
9. Drugie zadania tych samych osób (sekcja 12.3).

Każdy krok: test w `tools/test-gra.py`, oba układy i oba motywy, wpis w `CHANGELOG.md`.

---

## 12. Okazje: skąd brać materiały i pieniądze (24.12, prośba Arka)

Arek: „trzeba znaleźć sposób na zdobywanie płótna, tkanin”, bandy zbójów chodzą po lasach, przejezdni kupcy proszą o pomoc w drodze do zamku, wszystko może być zagrożeniem, „żeby na czymś zarabiać, muszą być okazje”.

| Okazja | Co daje | Stan |
|---|---|---|
| Rozbiórka rzeczy po zbójach (Gniewosz, Anna, Bartosz), 2 monety za sztukę | żelazo, **płótno**, skóra, czasem mosiądz i stal | w grze, v66.0 |
| Łup z wrogów | płótno (45–60% od zbója), skóra z wilka i niedźwiedzia, żelazo, rzadko mosiądz | w grze, v66.0 |
| Wędrowne bandy i zwierzęta (12.1) | to samo co dzień lub dwa, bo zwykli wrogowie nie wracają | w grze, v66.0 |
| Sklepy z dziennym zapasem: Anna 4 płótna, Bartosz 4 skóry, Wojciech 4 żelaza, 3 płótna, 1 mosiądz | materiał za monety | w grze, v66.0 (Wojciech bez warunku M6, dopóki M6 nie ma) |
| Skup: Gniewosz metale, Anna płótno, Bartosz skóry | monety za nadmiar | w grze, v66.0 |
| Droga z kupcem do zamku (12.2) | nagroda do wyboru: płótno, metal albo monety | w grze, v68.0 |
| Drugie zadania tych samych osób (12.3) | materiały, monety, EXP | projekt |

### 12.1. Kto chodzi po krainach (w grze)

Przy wejściu do krainy, najwyżej raz na dobę, losuje się, czy ktoś się tam kręci: Las zbójców 65%, Wilczy trakt 55%, Kamienny zakręt 50%, Południowe łąki 40%. Czasem droga jest więc pusta.
Trafiają się **Zbóje z Kruczego Jaru** (10 typów, 2–5 osób, `design/wrogowie/BANDA-LESNA.md`), para zbójów Brunona, wilki, a w lesie od 2. poziomu niedźwiedź. Banda staje daleko, komunikat mówi, ilu ludzi przeszło, można ją obejść. Niepokonani odchodzą po dwóch dniach. Wieś, młyn i strażnica są bezpieczne.

### 12.2. Trakt zamkowy i przejezdni kupcy (w grze, v68.0)

**Nowa otwarta kraina: Trakt zamkowy** (dziś zamknięta „Droga do stolicy” na północ od Brzezin; na mapie świata ma już swoje miejsce). Pas drogi z południa na północ: pola, bród ze zbutwiałym mostkiem, las po obu stronach, na końcu brama zamku. Sama brama wystarcza na początek (strażnik, plac kupców). Wnętrze zamku otworzy się razem z grodem.

**Kto prosi.** Raz na 2–3 dni przy północnym wyjściu z Brzezin stoi wóz, codziennie do wieczora. Trzej kupcy na zmianę:

| Kupiec | Wiezie | Prosi, bo… | Nagroda do wyboru (jedna) |
|---|---|---|---|
| Sukiennik Gerard | bele sukna | ma całe płótno na sprzedaż i żadnej straży | 4 płótna / 2 skóry i 1 mosiądz / 18 monet |
| Żelaźnik Tomko | sztaby i gwoździe | wóz jest ciężki i jedzie powoli | 4 żelaza / 1 stal / 18 monet |
| Handlarka Mira | wosk, miód, garnki | poprzednim razem straciła na trakcie pół towaru | 2 mosiądze / 3 mikstury / 18 monet |

**Przebieg, bez nowej mechaniki.** Kupiec mówi: „Jedź przodem i patrz na drogę. Ruszę, gdy będzie czysto”. Gracz przechodzi Trakt zamkowy od wsi do bramy. Przy wejściu działa zwykłe losowanie z 12.1, z większą szansą (70%): banda, wilki albo **nic**. Wozu nie trzeba prowadzić ani pilnować na planszy.
- **Droga pusta** albo wrogowie pokonani: kupiec czeka już pod bramą, pełna nagroda do wyboru.
- **Gracz obszedł bandę**, a ona dalej stoi na trakcie: kupiec dojeżdża obrany z części towaru. Wybór jest ten sam, ale materiałów i monet jest o połowę mniej.
- **Gracz nie dojechał do wieczora**: kupiec zawraca do wsi i mówi to wprost. Bez kary, następny przyjedzie za 2–3 dni.
- Kto pomoże temu samemu kupcowi drugi raz, kupuje u niego taniej, tak jak dziś u Wojciecha po pomocy w prologu.

### 12.3. Te same osoby, zupełnie inne zadania

W grze od v79.0 (24.12): Anna, Radosz, Bartosz. List do zamku zleca Radosz dopiero po M7, a niedźwiedź po walce z kłusownikami: ubić (skóra ×3 z łupu) albo zostawić; w obu wypadkach znika z lasu.

Pojawiają się po pierwszym zadaniu danej osoby. Każde jest innego rodzaju niż pierwsze.

| Kto | Pierwsze zadanie | Drugie, inne | Nagroda |
|---|---|---|---|
| Stach, rolnik | M3: dzik w kapuście (polowanie) | **Miedza**: sąsiad przestawił kamień graniczny. Wysłuchaj obu i rozsądź. Ten, komu nie przyznasz racji, podnosi ceny | 10 monet albo worek owsa |
| Roch, młynarz | M4: koło stoi (naprawa) | **Za ciężki worek**: w mące dla kościoła jest piasek. Czy Roch oszukuje, czy jego oszukano? Rozmowy z Mateuszem i Bogdanem | mąka po cenie kosztów, Sława |
| Radosz, strażnik | M2: zupa (gotowanie) | **List do zamku**: zanieś meldunek pod bramę Traktem zamkowym, zanim minie dzień | 1 stal albo 15 monet |
| Anna, tkaczka | M10: barwnik (zbieranie) | **Ktoś kradnie ze sznura**: znika bielizna. Złodziejem jest głodna przybłęda. Wydać ją, dać jeść czy znaleźć jej pracę u Anny | 3 płótna; gdy przybłęda zostaje, Anna ma codziennie o 1 płótno więcej |
| Marta, zielarka | M9: ule (zbieranie) | **Chory, który milczy**: kowal ukrywa oparzoną rękę. Namów go i przynieś zioła | 2 mikstury |
| Gniewosz, kowal | M1 i M12: kucie | **Dług u kościelnych**: przypomnienie z buławą przyszło pod kuźnię. Zapłać, przegadaj albo pobij się | rozbiórka u Gniewosza za darmo |
| Bartosz, łowczy | M8: wilcza jama | **Niedźwiedź nie winien**: ludzie chcą skóry niedźwiedzia, a ślady przy zagryzionej owcy są ludzkie | 3 skóry albo spokój w lesie: niedźwiedź przestaje się pojawiać |

**Zysk na drogę** (szacunek): banda 3 osób daje ok. 6–10 monet, 1–2 płótna, 1 inny materiał i jedną rzecz do rozbiórki. Jeden dobry wypad starcza więc na dopasowanie jednej cudzej rzeczy.
