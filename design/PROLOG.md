# Prolog v2: prolog jako samouczek (projekt, 22.12.2026)

Projekt nowego prologu po uwagach Arka z 22.12 (10:40). Opiera się na `design/OREZ.md` (PR #71). **Kod gry bez zmian.** Dzisiejszy prolog (v56.2) opisują dodatek A (przebieg i kod) i dodatek B (obecne kwestie), żeby przy wdrażaniu było wiadomo, co się zmienia.

Zasady Arka dla v2:
1. **Prolog to samouczek.** Każdą mechanikę, której gracz potrzebuje na start, prolog pokazuje i tłumaczy. Reszta jest schowana za zadaniami i odblokowuje się później.
2. Nóż to **broń podręczna**.
3. Po walce ze zbirami gracz **wybiera broń i zbroję** po nich, jak startowego stworka w grach z Nintendo. To najniższy szczebel sprzętu: **szmaty**, w dodatku **cudze** (−20%).
4. **Projekt gry zaczynamy od nowa**, łącznie z nowymi planszami krain. Oręż Dobromira jest na start zbyt zaawansowany: w prologu nosi prostszy strój, a do juków trafia mniej.
5. **Pasowanie zostaje tylko w tekście** („Klęknij jako giermek. Powstań jako rycerz.”). Tak jest dziś i to jest w porządku.
6. Miecz treningowy i stara szmata giermka zostają w jukach jako **przedmioty fabularne**. U kowala jest zadanie: rozebrać je na materiały, a potem kowal proponuje dopasowanie broni i zbroi.
7. Wilki są różne, wśród nich **szef watahy (Basior)**. Dobromir rozprawia się ze zwykłymi jednym zamachem, ale Basior go rani i **ucieka do wilczej jamy** (wraca w zadaniu kupca). Dobromir krwawi i jest osłabiony przed Brunonem, a stary rycerz to bagatelizuje.
8. **Kupiec z wozem** ma wygląd na mapie i własną kartę. Jego wypadek to robota bandy Brunona. Pomoc daje zniżkę w Brzezinach, ale gracz nic o niej nie wie, kiedy wybiera.

---

## 1. Prolog v2 w skrócie

Kolejność według Arka (22.12): prolog idzie przez **dwie krainy** (układ: `design/kraina-prologu/PLAN.md`). **Kraina 1 „Wilczy trakt”** (`road1`, 56×30): start z kamieniem milowym, krótki spacer i rozmowa, wataha na polanie pod wilczą jamą (północ), za mostkiem wóz kupca, wyjście na wschód. **Kraina 2 „Kamienny zakręt”** (`road3`, 48×34): napad Brunona, przysięga z pasowaniem, wybór łupu i kopiec pod starym dębem, wszystko na jednym zakręcie przy zasadzce, bez przechodzenia. Z rozstajów ścieżka na północ do obozu Brunona, trakt na wschód do Brzezin. `road2` znika. Obie mapy zostają w świecie po prologu (polowanie, zbieranie).

| # | Scena | Mapa | Kto | Czego uczy (mechanika) | Decyzja / walka |
|---|---|---|---|---|---|
| 1 | Na trakcie | kraina 1 „Wilczy trakt” (`road1`) | Dobromir na Chabrze, giermek pieszo | ruch, kamera, kronika | — |
| 2 | Mistrz i uczeń | kraina 1 | Dobromir, giermek | lekcje (stałe bonusy), karta postaci | 2 lekcje po 2 do wyboru |
| 3 | Wataha | kraina 1, polana pod wilczą jamą | Dobromir, 3 wilki + **Basior, szef watahy** (ucieka) | walka turowa, zsiadanie, **szeroki zamach**, **krwawienie** | walka; zamach wymuszony |
| 4 | Po walce | kraina 1 | Dobromir, giermek | **pas z flaszkami** (łyk bez tury), księga | — |
| 4a | Opatrunek z juk Chabra (nowe, 23.12) | kraina 1, polana | Dobromir, giermek, Chaber | **karta postaci**, **juki przy koniu**, użycie przedmiotu, **efekty** (krwawienie) | gracz sam zatrzymuje krwawienie |
| 5 | Rozbity wóz (przed przejściem do krainy 2) | kraina 1, za mostkiem | **Kupiec Wojciech**, Dobromir, giermek | wybór z konsekwencją, czas i stamina | pomóc albo jechać dalej (ukryta zniżka) |
| 6 | Napad Brunona | kraina 2 „Kamienny zakręt” (`road3`) | Dobromir (krwawi), Brunon, **4 zbirów** | **parowanie**, **broń podręczna i okazja** | walka, najwyżej 3 rundy, finał ustalony |
| 7 | Ostatnia przysięga (pasowanie) | kraina 2, ten sam zakręt | Dobromir, giermek | — (pasowanie w tekście) | wybór odpowiedzi bez skutków |
| 8 | Broń i zbroja po zbirach | kraina 2, ten sam zakręt | giermek | **wybór startowy**, **cudzy sprzęt**, ekwipunek, **juki** | 1 z 4 broni i 1 z 3 zbroi |
| 9 | Kopiec pod starym dębem przy zasadzce, droga do Brzezin | kraina 2, ten sam zakręt → wieś na wschodzie | giermek na Chabrze | jazda konna | — |

Wariant „Pomiń samouczek” prowadzi od razu do Brzezin: dwie lekcje i ekran wyboru ze sceny 8 (sekcja 2.10).

---

## 2. Sceny po kolei

### 2.1. Na trakcie
- Gracz prowadzi Dobromira na Chabrze, giermek idzie za nim krok w krok (tak jak dziś: `hero()` = Dobromir do jego śmierci).
- Krótkie podpowiedzi w kronice: ruch, przybliżanie, mapa. Bez okienek.

### 2.2. Mistrz i uczeń (lekcje)
- Jak dziś: „Dokąd my właściwie jedziemy?” „Przed siebie.” i dwie lekcje.
- Lekcje uczą, że wybory zmieniają kartę postaci. Po pierwszej lekcji podpowiedź: „Bonus widać w karcie postaci.”
- Później, razem z cechami Siła i Koncentracja (`EQ-GIERMEK.md`, sekcja 3), jedna lekcja da Koncentrację (pytanie 8).

### 2.3. Wataha (tutorial szerokiego zamachu i krwawienia)
Dziś (`spawnWolves()` w `world/world-1.js`, scena `wolfAmbush` w `story/story.js`): trzy wilki, Dobromir musi zsiąść i użyć ataku 3. Szeroki zamach Dobromira bije 28–40 we wszystkich wokół (`damage()` w `combat/combat.js`), a wilk ma 21 HP, więc jeden zamach kończy walkę. **Tutorial jest i zostaje**, v2 go rozbudowuje.

- Miejsce: polana pod wilczą jamą na północy krainy 1 (w szkicu x ≥ 20, `design/kraina-prologu/`).
- Wataha: **trzy zwykłe wilki**, każdy inny (Szary, Wadera, Siwy: futro i rozmiar z `beastRoll()` w `chars-v39.js`), i **Basior, szef watahy**: większy, z rozerwanym uchem i siwym pyskiem. Stoi z tyłu, dwa pola dalej, poza zasięgiem zamachu.
- Krok 0: „Z lasu dobiega warczenie. Chaber staje dęba. Trzy wilki wychodzą na trakt. Za nimi, w cieniu, czwarty, większy od pozostałych.” Dobromir: „Za mną, młody. Ten duży to herszt. Najpierw jego psy.”
- Krok 1 (jak dziś): Dobromir zsiada i pokazuje szeroki zamach. **Jeden zamach kładzie trzy wilki.**
- Krok 2: Basior skacze, zanim Dobromir wróci do gardy. **Trafienie wymuszone** (szarpnięcie), mała strata HP, nakłada efekt **krwawienie** (np. −2 HP na turę, do opatrzenia w obozie). Kronika: „Basior szarpie Dobromira za udo. Krwawienie: −2 HP na turę.”
- Krok 3: zwykła walka z Basiorem przez jedną, dwie tury (pierwsza walka turowa „na serio”: cios, obrona, koszt STA). Po pierwszym trafieniu Dobromira albo po 2 turach **Basior ucieka do jamy** (skrypt, jak finał z Brunonem). Kronika: „Basior skowyczy i znika w jamie pod korzeniami.”
- Dobromir: „Niech leci. Herszt bez psów to już tylko pies.” Giermek: „Wróci, panie?” Dobromir: „Wróci. Takie zawsze wracają.”
- Basior wraca po prologu w **zadaniu kupca** (dostawy stoją przez Brunona i watahę); jego trofeum to jeden z pierwszych talizmanów.
- Nowe w kodzie: efekt krwawienia w `a.effects` (tury już się odliczają w `enemyPhase()`), typ wroga „Szef watahy”, wymuszone trafienie, skryptowa ucieczka do jamy (Basior zostaje na mapie w jamie, do zadania kupca).

### 2.4. Po walce (pas z flaszkami)
- Giermek: „Jednym zamachem… Jak pan to zrobił?” Dobromir: „Stopa, biodro, ostrze. Mam to w księdze.” (jak dziś)
- Giermek: „Panie, krwawi pan. Nogawka cała mokra.”
- Dobromir: „Pies mnie liznął. Gorzej mnie w życiu gryzło.”
- Giermek sięga do pasa: „Niech pan łyknie choć z flaszki.”
- Dobromir: „Schowaj. Tobie się bardziej przyda. Pamiętaj: z pasa pije się w biegu, nawet w walce. Z sakwy nie zdążysz.”
- Podpowiedź (drobny druk): „Flaszki z pasa pijesz w walce bez utraty tury. Pas ma miejsca na flaszki, reszta czeka w sakwie.”
- Dobromir zaciska rzemień nad raną, otwiera księgę, wodzi palcem po stronie i ją zamyka: „Stare długi.” (jak dziś)
- Krwawienie trwa przez scenę z wozem aż do sceny 6. **Zastępuje dzisiejszy bełt z zasadzki** jako powód, dla którego Dobromir wchodzi w walkę z Brunonem osłabiony (pytanie 4).

### 2.4a. Opatrunek z juk Chabra (samouczek: karta postaci, juki, efekty)
Pomysł Arka z 23.12: gdy gramy Dobromirem, jego karta postaci ma być dostępna i ma mieć swój samouczek. Leczenie po walce z wilkami gracz bierze sam, najlepiej prosto z juk Chabra.

**Chaber to koń Dobromira**: siwy wierzchowiec z siodłem, derką w barwach, jukami, zwiniętym kocem i liną (wzór: grafika Arka z 23.12, opis w `design/prolog-grafiki/PLAN.md`, sekcja 3b, PR #73). W prologu Dobromir na nim jedzie, giermek idzie pieszo. Juki wiszą przy siodle; po śmierci mistrza koń z jukami przechodzi na giermka (jak dziś, `S.p.horse`, `S.p.juki`).

Przebieg (po rozmowie 2.4, zanim gracz ruszy dalej):
1. Giermek: „Panie, chociaż płótnem to owiń. W jukach są opatrunki.” Dobromir: „Uparty jesteś. Dobrze, przynieś.”
2. Podpowiedź w kronice i podświetlona ikona karty postaci w nagłówku: „Otwórz kartę Dobromira.” Karta pokazuje Dobromira: życie, staminę, ekwipunek i **efekty**, w tym „Krwawienie: −2 HP na rundę, poza walką powoli”. Jedno zdanie objaśnienia: „Efekty widać w karcie. Część mija sama, część trzeba opatrzyć.”
3. Podpowiedź: „Podejdź do Chabra i otwórz juki.” Juki otwierają się tylko, gdy Chaber stoi obok albo gdy siedzi się w siodle (zasada z v44). Dobromir zsiadł do walki, więc trzeba podejść do konia: to uczy, że juki są przy koniu, a nie przy postaci.
4. W jukach: **Opatrunek ×2** (nowy przedmiot: zatrzymuje krwawienie, +5 HP; poza walką za darmo, w walce za turę), prowiant, derka. Gracz klika „Użyj” na opatrunku.
5. Kronika: „Dobromir zaciska płótno nad raną. Krwawienie ustało.” Dobromir: „Starczy. Na resztę przyjdzie czas w Brzezinach.”
6. Drugi opatrunek zostaje w jukach i przechodzi na giermka razem z koniem.

Skutek dla fabuły: opatrunek zatrzymuje krwawienie, ale życie Dobromira zostaje niskie (rana jest, tylko nie krwawi). W napadzie Brunona rana **znów się otwiera** (już tak jest w v60), więc Dobromir i tak walczy osłabiony.

Jeśli gracz pominie opatrunek i pojedzie dalej, krwawienie trwa (jak dziś: poza walką powoli, nie niżej niż 40 HP), a przy wozie kupiec mówi „Krwawicie, panie” (już jest). Samouczek nie blokuje drogi.

W kodzie dziś: karta postaci pokazuje w prologu Dobromira (`characterPanel40` w `eq-v40.js` czyta `hero()`), ale zakładka Ekwipunek pokazuje rzeczy giermka, a juki w prologu są zamknięte („Juki są przy koniu giermka.”, `jukiAccess()` w `items-v40.js`). Do zmiany: w prologu ekwipunek i juki należą do Dobromira, sięga się do nich przy Chabrze, efekty widać w karcie.

### 2.5. Rozbity wóz (Kupiec Wojciech)
To ten sam kupiec, który potem handluje w Brzezinach (`merchant`, „Kupiec Wojciech”, `docs/POSTACIE.md`).

- Wóz stoi przy wyjściu z krainy 1, już po watasze, więc Dobromir krwawi.
- Narracja: „Na poboczu leży wóz na boku. Koło wyrwane z osi, płótno pocięte, skrzynie rozbite. Przy koniu klęczy gruby kupiec w czerwonym.”
- Kupiec: „Zbóje, panie rycerzu! Pół godziny temu. Herszt z młotem i zezem, z nim czterech. Brali tylko to, co się świeci, resztę rozbili.”
- Kupiec patrzy na nogawkę Dobromira: „Krwawicie, panie.” Dobromir: „Nie moja krew tu ważna. Dokąd pojechali?” Kupiec: „Traktem, na Brzeziny.”
- Dobromir (do giermka): „Uciekali z łupem, skoro nie zostali dobić. Zapamiętaj ten młot, młody.”
- Kupiec: „Pomożecie postawić wóz? Sam go nie podniosę.”
- Wybór (bez opisu nagrody):
  - „Postawmy wóz.” Koszt widoczny: 10 STA giermka i 20 minut (wóz podnosi giermek, bo Dobromir krwawi). Kupiec: „Niech wam Bóg wynagrodzi. Jadę do Brzezin, tam mnie znajdziecie.” Do sakwy giermka mikstura staminy. Ukryta flaga `S.flags.kupiecPomoc = 1`.
  - „Nie mamy czasu.” Dobromir: „Do Brzezin niedaleko. Przyślemy kogoś.” Kupiec spluwa w błoto.
- **Konsekwencja w Brzezinach**: przy pierwszej rozmowie kupiec poznaje giermka. Pomógł: „To ty! Postawiłeś mi wóz. Dla ciebie zawsze taniej.” i stała zniżka (propozycja 20%, pytanie 6). Nie pomógł: „A, to ty. Pamiętam.” i ceny zwykłe. O zniżce gracz dowiaduje się dopiero tutaj.
- Później kupiec daje **zadanie**: dostawy do Brzezin stoją przez bandę Brunona i watahę Basiora. Basior czeka w wilczej jamie w krainie 1 (`design/kraina-prologu/PLAN.md`).
- Scena zapowiada Brunona: jego młot, zez i czterech ludzi gracz spotka zaraz za granicą krain, w scenie 6.

### 2.6. Napad Brunona (parowanie, broń podręczna, okazja)
- Brunon i **czterech zbirów**, każdy z inną bronią: pałka, kord, siekiera, włócznia. To te same bronie, które gracz wybiera w scenie 8, więc wybór ma pokrycie w tym, co widział. Wszyscy w szmatach (zbroje do wyboru w scenie 8).
- Brunon: „Stary wilk i jego szczenię. I to krwawiący. Zostaw sakwy, rycerzu.” Dobromir: „Za mnie, młody. Zapamiętaj jego twarz.”
- Dobromir ma przy pasie **sztylet** (broń podręczna). Walka uczy dwóch rzeczy:
  1. **Parowanie**: przy pierwszym ciosie zbira podpowiedź o obronie.
  2. **Okazja** (`OREZ.md`, sekcja 1.5): po pierwszym udanym parowaniu przycisk sztyletu świeci, kronika: „Zbir chybił i odsłonił bok! Okazja: sztylet.” Pchnięcie nie kosztuje tury, tylko STA, raz na walkę.
- Finał jak dziś: po 3 odpowiedziach wrogów albo po upadku Dobromira podstępny cios Brunona (`prologueFatal()` w `combat.js`). Rany Brunona przechodzą do jego obozu w lesie.

### 2.7. Ostatnia przysięga
- Jak dziś (`farewell`, kroki 0, 1, 3), z pasowaniem tylko w tekście. Zmienia się zdanie o rzeczach (sekcja 3.2): zamiast „Miecz, tarczę, hełm i zbroję też” Dobromir mówi o tym, co naprawdę trafia do juków.
- Wybór odpowiedzi „Tak, oczywiście.” / „Ale nie umiem czytać.” bez skutków, jak dziś.

### 2.8. Broń i zbroja po zbirach (wybór startowy)
- Narracja: „Mistrz umiera. Zbóje uciekli za Brunonem i zostawili na trakcie, co im wypadło z rąk.”
- **Ekran wyboru**, osobny i większy niż zwykły dialog: cztery bronie obok siebie, każda z grafiką, nazwą, jednym zdaniem i trzema liczbami (obrażenia, parowanie, koszt ciosu). Pod spodem trzy zbroje-szmaty. Gracz zaznacza jedną broń i jedną zbroję, potem „Biorę”.
  - Bronie (poziom 0, cudze): **pałka** (prosta, miażdży), **kord** (szybki), **siekiera** (rąbie tarcze), **włócznia** (zasięg 2).
  - Zbroje-szmaty (poziom 0, cudze), propozycja: **przeszywanica z dziurami** (więcej życia), **skórzany kubrak** (więcej staminy), **zgrzebna kapota z kapturem** (lepsza regeneracja). Nazwy i liczby do oceny (pytanie 2).
- Na ekranie wyboru krótko o **cudzym sprzęcie**: „Cudzy sprzęt działa słabiej (−20%), dopóki rzemieślnik nie dopasuje go do ciebie.” Ikony mają szarą poświatę.
- Po wyborze otwiera się **ekwipunek** z podpowiedzią: co jest na sobie, co w sakwie, co w jukach Chabra.
- Giermek zdejmuje swoją starą tunikę i odkłada miecz treningowy. **Oba jadą w jukach jako przedmioty fabularne** (nie da się ich sprzedać ani wyrzucić). Nóż zostaje przy pasie jako broń podręczna giermka.
- Niewybrana broń i zbroje zostają na trakcie (pytanie 3).

### 2.9. Kopiec i droga do Brzezin
- Dąb rośnie przy samej zasadzce, więc kopiec powstaje tam, gdzie Dobromir padł: „Pod starym dębem przy trakcie usypujesz kopiec. Tylko ty wiesz, gdzie leży.” (jak dziś)
- Giermek dosiada Chabra i jedzie do Brzezin. Podpowiedź o jeździe konnej (koń szybszy, walka konna inna).

### 2.10. Wariant „Pomiń samouczek”
- Narracja jak dziś, poprawiona o nowy sprzęt, potem dwie lekcje i **ten sam ekran wyboru** broni i zbroi co w 2.8. Flaga kupca = 0 (nie pomógł, bo go nie spotkał).
- Koniec: „Masz konia, nóż, cudzy oręż i nieodczytaną księgę. Misje poznasz w rozmowach.”

---

## 3. Sprzęt w prologu v2

### 3.1. Kto co ma

| Moment | Giermek na sobie | Pas i sakwa | Juki Chabra | Dobromir |
|---|---|---|---|---|
| Start | miecz treningowy (tępy), stara tunika, portki, trzewiki, **nóż przy pasie** (podręczna) | pas: flaszka życia i staminy; sakwa: po jednej zapasowej | prowiant | strój prosty (3.2), miecz, tarcza, **sztylet** (podręczna) |
| Po watasze | bez zmian | — | — | **krwawi** |
| Po wozie (pomoc) | bez zmian | + mikstura staminy | — | — |
| Po wyborze (scena 8) | **wybrana broń (cudza)**, **wybrana zbroja-szmata (cudza)**, portki, trzewiki, nóż | + księga | prowiant, **miecz treningowy**, **stara tunika** (fabularne), rzeczy pana (3.2) | nie żyje |

Wszystko od razu ma jedną skalę poziomów z `OREZ.md` (sekcja 1.4): nóż, portki i trzewiki giermka są na miarę (poziom 1), łup po zbirach jest cudzy (poziom 0).

### 3.2. Dobromir: prostszy strój i co jedzie w jukach

**Zmienione decyzją Arka 22.12 (sekcja 9):** do juków jadą miecz, hełm i napierśnik; tarczę zabiera uciekający Brunon. Poniżej pierwotna propozycja.

Dziś Dobromir nosi „Hełm weterana” i „Starą zbroję” (kolczugę), nie ma tarczy, a do juków trafiają cztery mocne unikaty (miecz, Tarcza Rodu, hełm z przyłbicą, napierśnik). Arek: to za dużo na start.

Propozycja:
- **Wygląd w prologu**: stara, łatana kolczuga pod spłowiałą tuniką w barwach rodu (błękit i złoto), prosty hełm z nosalem, miecz, trójkątna tarcza z herbem, sztylet przy pasie. Stary rycerz, nie bogacz. Ten sam strój na karcie, na mapie i w rozmowie.
- **Do juków trafiają tylko dwie rzeczy, obie fabularne**: **miecz Dobromira** i **tarcza z herbem**. Fabuła ich potrzebuje: miecz poznaje Gniewosz (linia rodziny, `rodzina-v50.js`), tarczę ksiądz Mateusz (`mateusz-v48.js`). Na start są dla giermka za ciężkie (wysoki wymóg Siły), więc to nagroda na później, nie przewaga od razu.
- **Kolczuga i hełm zostają z Dobromirem w grobie** („Rycerza chowa się w jego zbroi”). Kolczuga jest i tak rozcięta ciosem Brunona.
- Zdanie Dobromira w przysiędze: „Weź księgę. Miecz i tarczę też. Za ciężkie dla ciebie, ale dorośniesz.”
- Kolizja: dzisiejszy krok 5 linii rodziny (Gniewosz przekuwa napierśnik Dobromira na giermka) traci przedmiot. Propozycja: Gniewosz przekuwa **pierwszą prawdziwą zbroję giermka** z materiałów (pytanie 5).

---

## 4. Mechaniki: gdzie gracz je poznaje

| Mechanika | Gdzie | Jak |
|---|---|---|
| Ruch, kamera, kronika | scena 1 | podpowiedzi w kronice |
| Lekcje i karta postaci | scena 2 | wybór i podpowiedź |
| Wybór z konsekwencją | scena 5 | ukryta zniżka u kupca |
| Walka turowa, zsiadanie | scena 3 | wilki |
| Szeroki zamach | scena 3 | wymuszony (jak dziś) |
| Krwawienie (efekty w czasie) | sceny 3–6 | Basior |
| Pas z flaszkami, łyk bez tury | scena 4 | Dobromir odmawia flaszki i tłumaczy |
| Karta postaci, efekty | scena 4a | karta Dobromira z krwawieniem |
| Juki przy koniu, użycie przedmiotu | scena 4a | opatrunek z juk Chabra |
| Parowanie | scena 6 | podpowiedź przy pierwszym ciosie |
| Broń podręczna i okazja | scena 6 | sztylet Dobromira po parowaniu |
| Wybór startowy, cudzy sprzęt | scena 8 | ekran wyboru |
| Ekwipunek, sakwa, juki | scena 8 | ekwipunek otwiera się sam |
| Jazda konna | scena 9 | podpowiedź |
| **Za zadaniami (po prologu)** | | |
| Rozbieranie na materiały | zadanie u Gniewosza (4.1) | miecz treningowy i stara tunika |
| Dopasowanie (poziom 0 → 1) | to samo zadanie | Gniewosz proponuje po rozbiórce |
| Poziomy 2–3 | Gniewosz, potem gród | później |
| Okazja giermka nożem | pierwsza walka we wsi albo w lesie | monit jak u Dobromira |
| Specjalny cios giermka | ksiądz i księga (już jest: „Pokaż księgę księdzu”, `attack()` w `combat.js`) | bez zmian |
| Biegłość w rodzinie broni | pierwsza wygrana walka giermka | podpowiedź przy pierwszym punkcie |
| Łuk i polowanie | łowczy Bartosz (już jest) | bez zmian |
| Obóz i odpoczynek | pierwszy nocleg (model v2, `oboz-model`) | osobno |
| Handel i zniżka | Kupiec Wojciech w Brzezinach | konsekwencja sceny 5 |

### 4.1. Zadanie u Gniewosza: „Stare graty” (szkic)
1. Gniewosz widzi cudzą broń giermka: „Kto ci to dał? Trzymasz to jak łopatę. Cudze, nie twoje.”
2. „Masz coś na złom? Za samą robotę nie wezmę, ale materiał przyjmę.” Giermek oddaje miecz treningowy i starą tunikę z juków.
3. **Rozbieranie**: miecz treningowy daje złom żelaza, tunika płótno na podszewkę. Ekran rozbierania pokazuje, co z czego wychodzi.
4. Gniewosz: „Z tego dopasuję ci broń i kubrak, żeby leżały jak trzeba.” **Dopasowanie**: cudzy oręż i zbroja przechodzą z poziomu 0 na 1 (szara poświata → zielona) za materiał z rozbiórki i kilka monet.
5. Sentyment: Gniewosz pyta, czy na pewno oddać miecz treningowy („Pierwszy miecz się pamięta”). Bez skutków w liczbach (pytanie 7).

Uwaga: dziś pierwsza rozmowa z Gniewoszem przy mieczu Dobromira otwiera linię rodziny (`rodzina-v50.js`, `gniewosz`, `krok1`). Oba wątki muszą się zmieścić w jednej rozmowie: najpierw graty, potem miecz pana, albo odwrotnie (do ustalenia przy wdrożeniu).

---

## 6. Grafiki, których prolog potrzebuje

Dla osobnych wątków graficznych. Wszystko według `design/STYL.md` i wymagań z `OREZ.md`, sekcja 6 (róż `#FF00FF`, jedna grafika broni = ikona EQ = miniatura na karcie wroga, chibi na mapę).

**Wątek: giermek**
- G1. Giermek na karcie (przed drzewem): stara tunika i miecz treningowy (start), nóż wbity w pień.
- G2. Bronie do wyboru jako warstwy i ikony: pałka, kord, siekiera, włócznia. Nóż i miecz treningowy jako ikony.
- G3. Trzy zbroje-szmaty na giermku (warstwy tułowia) i jako ikony.
- G4. Chibi na mapę: start (tunika, miecz treningowy) i po wyborze (każda broń, każda zbroja).

**Wątek: Dobromir, wilki i kupiec**
- D1. Dobromir: karta, portret do rozmów, chibi na mapie konno i pieszo. Wzór: grafika Arka z 23.12 (kolczuga, granatowa tunika ze złotym znakiem, hełm z nosalem i kolczym czepcem, siwa broda, okrągła tarcza w granat i złoto z umbem, miecz). Prompty: `design/prolog-grafiki/PLAN.md` (PR #73).
- D1a. Chaber z jukami i Dobromir konno (PLAN.md grafik, sekcja 3b).
- D1b. Ikona opatrunku (płótno) do juków.
- D2. Dobromir ranny: krew na nogawce (warstwa albo wariant), leżący w scenie śmierci (kadr do przysięgi, opcjonalnie).
- D3. Ikony: miecz Dobromira, tarcza z herbem, sztylet, księga.
- W1. Wilki: trzy różne (Szary, Wadera, Siwy) i Basior, szef watahy (większy, siwy pysk, rozerwane ucho). Mapa i karta wroga. Trofeum Basiora jako ikona talizmanu.
- K1. Kupiec Wojciech: karta, portret, chibi na mapie (to samo w prologu i w Brzezinach).
- K2. Wóz kupca: przewrócony na bok, z wyrwanym kołem i rozbitymi skrzyniami, oraz postawiony (koń pociągowy przy wozie). Na mapie zajmuje pola.

**Wątek: zbóje**
- Z1. Brunon Żelazny: karta i mapa (młot, zez). Jeśli dzisiejszy wygląd zostaje, tylko sprawdzić z nowym stylem.
- Z2. Czterech zbirów Brunona: z pałką, z kordem, z siekierą, z włócznią; w szmatach, które gracz potem wybiera. To część paczki P1 i pokrewnych z `OREZ.md` (sekcja 6.5).

**Plansze**: dwie krainy prologu Wilczy trakt i Kamienny zakręt: układ w `design/kraina-prologu/`, mapy do gry robi osobny wątek (sekcja 8).

---

## 7. Plan wdrożenia małymi krokami

Każdy krok to osobna wersja (bump, CHANGELOG, testy, zero błędów w konsoli, pion i poziom, jasny i ciemny motyw). Grafiki idą równolegle w swoich wątkach; do czasu ich przyjęcia kod rysuje zastępstwa.

| Krok | Co | Pliki (dziś) | Zależy od |
|---|---|---|---|
| 0 | Odpowiedzi Arka na pytania z sekcji 9 | — | — |
| 1 | Częściowo v60.8: „cudzy” (−20%, `it.cudzy`) dla łupu po zbirach i zbroje-szmaty; dalej: poziomy 0–3 i poświata dla całego sprzętu. Poziomy 0–3 i „cudzy” (−20%, szara poświata) dla całego sprzętu; nowe bronie startowe (nóż, kord, pałka, siekiera, włócznia) i zbroje-szmaty; przedmioty fabularne (nie do sprzedania) | `items-v40.js`, `eq-v40.js`, `theme.css` (`--rar0…4`) | 0 |
| 2 | ✅ v60.8 (`okazja-v60.js`; użycie za turę, „unik” i „dobicie” później). Broń podręczna: miejsce w EQ, przycisk w walce, **okazja** (odsłona po parowaniu, monit, raz na walkę) | `combat.js`, `turnbased-v38.js`, `eq-v40.js` | 1 |
| 3 | Efekt krwawienia, Basior i jego ucieczka; przepisana scena wilków (2.3–2.4) na nowej mapie krainy 1 (zrobione w v60.0) | `world-1.js`, `story.js`, `init-01.js` (`TYPES`), `combat.js` | — |
| 3a | ✅ v60.7. Samouczek 2.4a: karta Dobromira z efektami, jego ekwipunek i juki przy Chabrze w prologu, przedmiot Opatrunek | `eq-v40.js`, `items-v40.js` (`jukiAccess`, `horseNear`), `prolog-v60.js` | 3 |
| 4 | Kupiec Wojciech na trakcie, wóz, ukryta flaga i zniżka w Brzezinach (2.5) | `story.js`, `world-1.js`, `rodzina-v50.js` (ceny kupca) | grafiki K1–K2 (zastępstwa na start) |
| 5 | ✅ v60.8. Napad Brunona: czterech zbirów z bronią do wyboru, sztylet Dobromira, podpowiedzi parowania i okazji, krwawienie zamiast bełtu (2.6) | `world-1.js`, `story.js`, `combat.js` | 2, 3 |
| 6 | Częściowo v60.8 (`wybor-v60.js`: ekran wyboru, miecz treningowy i tunika jako fabularne, wariant „Pomiń”; strój Dobromira i grafiki broni czekają). Nowy start giermka i strój Dobromira (3.1–3.2); ekran wyboru broni i zbroi; miecz treningowy i tunika do juków; do juków tylko miecz i tarcza pana; wariant „Pomiń samouczek” (2.7–2.10). Zastępuje `rycerz-v47.js` | `ui.js` (`freshState`), `story.js`, nowy plik zamiast `rycerz-v47.js` | 1, 5 |
| 7 | Zadanie „Stare graty” u Gniewosza: rozbieranie i dopasowanie (4.1) | `rodzina-v50.js` albo nowy plik | 1, 6 |
| 8 | Teksty (korekta), przeniesienie starych zapisów (jak `upgradeState41`), test prologu w `tools/test-gra.py` (sprzęt po wyborze, flaga kupca, krwawienie) | wszystkie powyżej | 1–7 |

---

## 8. Plansze krain prologu

Układ dwóch krain jest w `design/kraina-prologu/` (PLAN.md, szkic, generator map tekstowych). Mapy do gry (`road1`, `road3`, migracja `road2`) robi osobny wątek. Prolog v2 korzysta z jego pozycji: wataha przy wilczej jamie (x ≥ 20), wóz za mostkiem (x ≥ 44), napad na zakręcie (x ≥ 14), dąb i kopiec przy zasadzce.

---

## 9. Pytania do Arka i rozstrzygnięcia

**Stan wdrożenia (v60.0)**: kraina 1 w grze (sceny 3–5: wataha z Basiorem, krwawienie, pas z flaszkami, wóz Kupca Wojciecha z ukrytą zniżką). Krwawienie zastąpiło bełt. Nowy zestaw startowy z nożem i tarcza u Brunona (niżej).

Rozstrzygnięte przez Claude (22.12, wg rekomendacji; Arek może zmienić):
- Zbroje-szmaty: przeszywanica z dziurami (życie), skórzany kubrak (stamina), zgrzebna kapota z kapturem (regeneracja).
- Niewybrane rzeczy po zbirach znikają (wybór ma być wyborem).
- Krwawienie zamiast bełtu: tak (wdrożone w v60.0).
- Zniżka u kupca: 20% na wszystko u Wojciecha, na stałe (wdrożone w v60.0).
- „Stare graty”: rozbiórka miecza treningowego obowiązkowa, żeby odblokować dopasowanie; Gniewosz pyta o sentyment, bez skutków w liczbach.
- Lekcje: Koncentracja dopiero razem z cechami S/K.

Decyzje Arka (22.12, 20:19), wdrożone w v60.0:
1. **Kij wypada.** Zestaw startowy: miecz treningowy, łatana tunika, portki, trzewiki, pas z dwiema flaszkami i nóż jako broń podręczna (nowe miejsce „Podręczna” w ekwipunku).
2. **Do juków wszystko po Dobromirze poza tarczą**: miecz, hełm i napierśnik. Dobromir ciężko rani Brunona, ale ten **ucieka z tarczą mistrza**. Tarcza Rodu leży przy Brunonie w jego obozie, obok kielicha. Propozycja z 3.2 (kolczuga i hełm w grobie) odpada; krok 5 linii rodziny (napierśnik u Gniewosza) zostaje.

Decyzje Arka z 23.12 (samouczek 2.4a), wszystkie trzy rekomendacje przyjęte („3× tak”):
3. **Opatrunek zatrzymuje krwawienie, ale życie zostaje niskie, a rana otwiera się znów przy Brunonie.** **Tak.** Inaczej leczenie po wilkach zniosłoby osłabienie przed napadem.
4. **Czy w karcie Dobromira można zmieniać jego ekwipunek?** **Nie.** Karta pokazuje jego rzeczy i efekty, a z juk można tylko brać przedmioty (opatrunek, prowiant). Przebieranie zostaje dla giermka.
5. **Co jeszcze wiozą juki Chabra na start?** **2 opatrunki, prowiant na dwa dni, derka.** Księga jest przy Dobromirze, a po jego śmierci w sakwie giermka (jak dziś).

Uwaga: grafika Arka z 23.12 ma okrągłą tarczę, a w kodzie i w `OREZ.md` Tarcza Rodu jest trójkątna (herbowa). Wątek grafik prologu (PR #73) przyjął okrągłą; przy wdrażaniu poprawić kod i `OREZ.md`.

Zrobione w v60.8: Mateusz rozpoznaje tarczę przy oddaniu kielicha (`mateusz-v48.js`), nie przy pierwszej rozmowie.

---

## Dodatek A. Prolog dziś (v56.2): przebieg i kod

W prologu gracz prowadzi Dobromira (`hero()` i `asMaster()` w `core/init-01.js`, linie 191–192). Sceny wywołuje `move()` w `world/world-1.js` (warunki na mapę i pozycję x), treść jest w `resumeScene()` w `story/story.js`.

| # | Scena | Mapa | Wywołanie | Co się dzieje |
|---|---|---|---|---|
| 0 | Ekran tytułowy | — | `core/core.js` (ok. linii 253) | „Prolog z Dobromirem” (`start(false)`) albo „Pomiń tutorial” (`start(true)`) |
| 1 | Start | road1 | `start()` w `story.js`, stan w `freshState()` (`ui/ui.js`) | Dobromir na Chabrze, giermek pieszo |
| 2 | `intro` | road1 | 3–5 kroków (`S.prologue.introAt`) | 2 lekcje po 2 (`choiceBonus()`): +3 STA / +1 Siły; +1 regeneracji / +3 HP |
| 3 | `traveller` | road1, x ≥ 13 | `move()` | Woźnica (bez imienia): pomoc za 10 STA Dobromira i 10 min = mikstura STA (`resolveTraveller()`) |
| 4 | `wolfAmbush` | road2, x ≥ 8 | `spawnWolves()` | 3 wilki (typ 3, 21 HP); zsiadanie (`dismountFree()`), wymuszony szeroki zamach (`S.tutorial.forceSpecial`, atak 3: 28–40 we wszystkich wokół) |
| 5 | `wolfVictory` | road2 | `enemyPhase()` w `combat.js` | „Stopa, biodro, ostrze”, księga, „Stare długi” |
| 6 | `banditIntro` | road3, x ≥ 7 | `spawnBandits()` | bełt: Dobromir maks. 35 HP; 2× „Zbójca kościelny” (buława) i Brunon (80 HP, pancerz 45%); najwyżej 3 rundy, potem `prologueFatal()`; rany Brunona → `S.story.bossWounds` |
| 7 | `farewell` 0, 1, 3 | road3 | `prologueFatal()` | pasowanie, dzieci w księdze, wybór odpowiedzi bez skutków; `S.prologue.knighted` (nieużywana) |
| 8 | `farewell` 2 | road3 | `applyFarewell()` + `rycerz-v47.js` | księga; losowo pałka albo puginał i czapka/kaptur/puklerz po zbirze; miecz, Tarcza Rodu, hełm i napierśnik pana do juków (od 5. poziomu); miecz treningowy znika |
| 9 | Droga do Brzezin | road3 → village | wyjście | kopiec na road3 (`postacie-v48.js`), od v51 droga z wioski (`rodzina-v50.js`) |

Sprzęt dziś: giermek startuje z „Mieczem treningowym” (krótki miecz), łataną tuniką, portkami, trzewikami i pasem sznurkowym (2 flaszki), w sakwie po jednej zapasowej. Dobromir: Miecz Pana Dobromira, Hełm weterana, Stara zbroja, bez tarczy.

Od prologu zależą: Tarcza Rodu → Mateusz ją rozpoznaje (`mateusz-v48.js`); miecz pana → Gniewosz otwiera linię rodziny (`rodzina-v50.js`, `krok1`); napierśnik → Gniewosz go przekuwa (`krok5`); księga → nauka liter u Mateusza i specjalny cios giermka; rany Brunona → jego zdrowie w lesie; kopiec → scena przy grobie (`krok6`).

---

## Dodatek B. Obecne kwestie prologu (archiwum, 8.12.2026, wdrożone v44.1–v48.1)

Cel podróży: Dobromir czuł, że to jego ostatnia droga, i chciał odnaleźć swoje dzieci i je przeprosić. Zapisał je w księdze. Giermek nie zna liter. Gracz niczego nie musi.

- **intro, krok 0**: Giermek: „Panie, trzeci tydzień w drodze. Dokąd my właściwie jedziemy?” Dobromir: „Przed siebie. Na razie ci wystarczy.”
- **wolfVictory**: narracja: Dobromir otwiera księgę, wodzi palcem po jednej stronie i szybko ją zamyka. Giermek: „Co tam jest, panie?” Dobromir: „Stare długi.”
- **farewell, krok 1**: „Klęknij jako giermek. Powstań jako rycerz. Strzeż słabszych. Weź księgę. Miecz, tarczę, hełm i zbroję też. Za wcześnie ci na nie, ale dorośniesz.” „Pytałeś, dokąd jedziemy. Nie na służbę, młody. Jechałem przeprosić.” „Mam w tych stronach dzieci. Nie wszystkie nawet widziałem. Zapisałem je w księdze.” „Nic im nie musisz. Ale gdybyś kiedy chciał… powiedz któremuś, gdzie leżę.”
- **farewell, wybór** (v45, bez skutków):
  - „Tak, oczywiście.” → Giermek: „Tak, oczywiście, panie. Przyrzekam.” Dobromir: „Wiedziałem, że mogę na ciebie liczyć. Tylko najpierw naucz się liter, bo imion nie przeczytasz.” „W Brzezinach jest kościół. Ksiądz cię nauczy.”
  - „Ale nie umiem czytać.” → Giermek: „Przyrzekam strzec słabszych. Ale ja nie umiem czytać.” Dobromir: „Wiem, młody. To się naucz.” „W Brzezinach jest kościół. Znajdź kogoś, kto zna litery.”
- **farewell, krok 2**: „Mistrz umiera. Zawijasz rzeczy mistrza w derkę i troczysz do juków. Przy jednym ze zbirów znajdujesz broń i kawałek rynsztunku. Na początek musi wystarczyć. Dosiadasz Chabra.” „Pod starym dębem przy trakcie usypujesz kopiec. Tylko ty wiesz, gdzie leży.”
- **skip**: „Mistrz zginął z ręki Brunona Żelaznego. Przed śmiercią wyznał, że jechał odnaleźć swoje dzieci. Ich imiona są w księdze, której nie umiesz przeczytać. Pochowałeś go pod starym dębem. Jego miecz, tarcza, hełm i zbroja jadą w jukach. Docierasz do Brzezin. Przydziel dwie lekcje.” Koniec: „Masz konia, miecz i nieodczytaną księgę. Misje poznasz w rozmowach.”
- **Po kielichu** (v48.1): Mateusz: „Tu są imiona, młody. Pierwsze: Bogna, z łaźni.”
- **Mateusz rozpoznaje tarczę** (v48.1, `mateusz-v48.js`): „Stój. Skąd masz tę tarczę?” „Znam to złote pole. Właściciel tej tarczy wyniósł mnie kiedyś z bitwy na plecach.” „Takiej tarczy nikt nie oddaje po dobroci. Jesteś jego giermkiem albo go okradłeś.” Wybór: „Byłem jego giermkiem.” → „Byłeś… Więc on nie żyje.” / „A jeśli ukradłem?” → „Złodziej nie przyniósłby jej do kościoła. Mów, co się stało.” Dalej: Giermek: „Napadli nas na trakcie. Ich herszt zezował i walczył młotem.” Mateusz: „Brunon. To on ograbił mój kościół. Mówią, że dowlókł się do lasu ledwo żywy. Teraz wiem, kto go tak urządził.” „Odzyskaj kielich, a nauczę cię liter. Wtedy sam przeczytasz, co ci zostawił.”
- **Ciąg zdarzeń**: dawno temu Dobromir wyniósł Mateusza z bitwy; banda Brunona ograbia kościół w Brzezinach (kielich); uciekając, trafia na Dobromira i giermka; Dobromir ginie, ale ciężko rani Brunona, który ucieka do lasu; giermek chowa mistrza i jedzie do Brzezin; Mateusz rozpoznaje tarczę.
