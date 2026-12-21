# Statystyki i ekwipunek giermka (projekt, 21.12.2026)

Projekt do decyzji Arka. Kod gry bez zmian. Liczby są wstępne, do dostrojenia po pierwszych testach.

Zasady Arka (21.12): mało przedmiotów, to przygoda, nie PoE2. Broń się nie zmienia, tylko przekuwa u kowala. Biegłość rośnie z używania. Łup z przeciwników to tylko materiał do przeróbki, nie ma noszenia wielu zbroi i przebierania się wedle woli; rozsądny realizm świata. Unikaty z dużymi bonusami. Walka stoi na obronie i parowaniu. Nowa cecha Koncentracja obok Siły. Pas nie jest slotem, ale nosi talizmany, pierścienie i mikstury. Mikstura z pasa nie kosztuje tury.

---

## 1. Jak jest dziś (audyt kodu, v53)

**Cechy** (`S.p.base`, `total()` w `core/core.js`): życie 32, stamina 28, Siła 4, regeneracja staminy 3, moc 0. Parowanie osobno: `parryBase` 15 + trening (+4 za punkt) + przedmioty, limit 50% (`parryChance`, `combat/combat.js`).

**Poziom**: tylko za kamienie milowe fabuły (`grantMilestone`, `story/story.js`), 1 punkt na awans: +4 życia, +1 Siły albo +4% parowania. XP nie istnieje.

**Walka** (`combat/combat.js`):
- Trafienie 65–98% zależnie od różnicy poziomów, uniku brak.
- Obrażenia liczone tylko z Siły (broń daje Siłę): zwykły cios S…S+2, ciężki 2S…2S+3, zamach S…S+3.
- Obrona to cała tura: +STA (`defenseSta40`, więcej po parowaniu), obrażenia −50%, szansa na parowanie. Parowanie = 0 obrażeń i następny zwykły cios +20%.
- Parowanie działa tylko w obronie.

**Ekwipunek** (`inventory/items-v40.js`, `eq-v40.js`): 8 slotów (broń, tarcza, hełm, zbroja, pas, spodnie, buty, pierścień). 11 broni, 4 tarcze, 6 hełmów, 6 zbroi, 6 spodni, 6 butów, 3 pasy, 4 pierścienie. Losowanie jakości (zużyty…mistrzowski), przydomki (Wilka, Dzika…), rzadkość, 4 zestawy, 6 unikatów (Maul Brunona, Miecz Dobromira, Buzdygan Proboszcza, Tarcza Rodu, Skóra Alfy, Trzewiki Gońca). Wymóg Siły: −25% bonusów za każdy brakujący punkt. To jest dokładnie „PoE2 w małym”, którego Arek nie chce.

**Mikstury** (`inventory/mikstury-v53.js`, `design/OBOZ.md`): pas decyduje o flaszkach (sznurkowy: życie i stamina, skórzany: + wywar, żołnierski: +1 łyk). Flaszka ma jakość i 1–2 łyki, sen napełnia, postój +1. Łyk bez tury, jeden na turę. Wywary siły, wytrwałości, skupienia tylko w walce, 3/4/5 tur. Sprzedaje Marta.

**Wniosek**: walka i pas są blisko tego, czego chce Arek. Do przebudowy: liczba przedmiotów i slotów, broń, cechy (brak Koncentracji, uniku i wpływu broni na obrażenia), talizmany (nie ma ich wcale).

---

## 2. Jedna rzecz na miejsce, przeróbki zamiast łupów

Zasada Arka (21.12): giermek nie nosi setek zbroi i nie przebiera się wedle woli. Ma po jednej rzeczy na każde miejsce i ulepsza ją u rzemieślnika. To, co zostaje po przeciwnikach, to **materiał do przeróbki**, nie gotowy ekwipunek. Giermek jest biedny, więc każda przeróbka kosztuje monety i materiał. Zbroja pana jest dla niego za duża: można ją najwyżej przekuć.

| Miejsce | Ścieżka ulepszeń | Kto przerabia |
|---|---|---|
| Broń | jeden miecz, poziomy I–V (sekcja 4) | kowal |
| Ubiór (tułów, rękawy, spodnie) | tunika → skórznia → kolczuga na przeszywanicy → półpłyta → płyta | kowal, garbarz (skóra) |
| Hełm | kaptur → czapka skórzana → hełm z nosalem → kapalin | kowal |
| Tarcza | drewniana okrągła → okuta → wędrowna (migdałowa) | stolarz/kowal |
| Buty | trzewiki → buty z cholewą → do wyboru: lekkie albo okute | szewc, kowal (okucie) |
| Pas (nie slot) | 3 talizmany, 1–2 pierścienie, 3 mikstury | rymarz (pas) |

Talizmany i pierścienie zostają zwykłymi przedmiotami: są małe, można je znaleźć albo dostać.

**Barwy.** Na starcie giermek nie ma barw pana: tunika i tarcza są gołe, w szarym płótnie i drewnie. Barwy Dobromira (płaszcz albo tunika z herbem na ubiorze i malowanie tarczy) dostaje dopiero po nadaniu przez pana. Na grafice to jedna nakładka, nie nowe zestawy.

**Ciężar ubioru** waży na Koncentracji: tunika i skórznia bez kary, kolczuga −2% uniku i −1 regeneracji, półpłyta −4% i −1, płyta bez uniku i −2. Kolczuga i dalej wymagają Siły (5/7/9).

**Buty** (osobny slot, bo dają bonusy Koncentracji i ruchu, a ubiór daje głównie życie):
- Trzewiki (start): bez bonusu.
- Buty z cholewą: K +1, stamina +3.
- Lekkie (szewc): unik +3%, regeneracja STA +1.
- Okute (kowal): życie +4, zastaw +5%, unik −1%, wymóg S 6.
- Trzewiki Gońca (unikat, nagroda od Kupca): unik +4%, regeneracja STA +2, K +1, marsz mniej męczy.

### Łup i materiały
Z przeciwników spadają: monety, mikstury, materiały, rzadko talizman albo pierścień. Nie spada broń ani zbroja do założenia.

| Materiał | Skąd | Na co |
|---|---|---|
| Złom żelaza | broń zbójców, okucia | miecz II–III, okucie tarczy i butów, hełm |
| Skóry | wilki, dziki, zbóje w skórzniach | skórznia, buty, pas |
| Kółka kolczugi | zbrojni, włócznicy | kolczuga, kolczy czepiec |
| Stal | kupno w mieście, rzadko u zbrojnych | miecz IV–V, półpłyta, płyta, kapalin |
| Rzadkie | bossy i fabuła: żelazo z maula Brunona, skóra wilka alfy, zbroja pana | przeróbka unikatowa |

Materiały leżą w jukach w stosach. Nadmiar złomu i skór sprzedaje się kowalowi i garbarzowi za drobne monety.

### Koszty (giermek jest biedny)
Dla skali: przepis kosztuje dziś 5–8 monet, dobra flaszka 15, ulepszenie obozu 12 i 24.

| Ulepszenie | Monety | Materiał |
|---|---|---|
| Poziom II | 10 | 2 złomu albo 2 skóry |
| Poziom III | 25 | 4 złomu albo 3 skóry + 2 kółka |
| Poziom IV | 60 | 2 stali + 4 kółka albo złomu |
| Poziom V | 120 | 4 stali + 1 rzadki |

Zamiast części monet rzemieślnik może przyjąć przysługę (zadanie), co pasuje do biednego giermka. Zbroja pana przekuta u kowala grodowego zastępuje 4 stali przy półpłycie albo płycie.

Razem w grze około 25 wyglądów zamiast ponad 40 przedmiotów z losowanymi wariantami. Losowanie jakości i przydomków znika.

---

## 3. Dwie cechy: Siła i Koncentracja

Gracz rozwija tylko dwie cechy. Życie i stamina rosną same z poziomem (+3 życia, +2 staminy na awans).

**Siła (S)**: tępa moc.
- Obrażenia: broń + ½ S.
- Zastaw: gdy w obronie nie sparujesz, obrażenia spadają o 40% + 2% za punkt S (limit 70%). Dziś stałe 50%.
- Wymóg dla ciężkiej broni, ciężkiego ubioru i dużych tarcz (brak Siły: −25% bonusów za punkt, jak dziś, i +1 STA kosztu ciosu).

**Koncentracja (K)**: zręczność i głowa.
- Parowanie: 10% + 3% za punkt K + broń + tarcza + 2% za poziom biegłości (limit 60%).
- Jakość parowania: odpowiedź po parowaniu +20% i +2% za punkt K.
- Unik (zawsze, także bez obrony): 1% za punkt K, minus kara ubioru, limit 15%.
- Regeneracja staminy na turę: 1 + ½ K (dziś stałe 3).

Start: S 4, K 4 (te same obrażenia 5–7 i regeneracja 3 co dziś, parowanie 24% zamiast 15%). Awans: 1 punkt do S albo K.

**Balans, przykłady** (broń poziom IV, tarcza okrągła, biegłość 4):

| | Poziom 1 | Poziom 10, siłacz | Poziom 10, szermierz |
|---|---|---|---|
| S / K | 4 / 4 | 12 / 5 | 6 / 11 |
| Ubiór | tunika | kolczuga | skóra |
| Zwykły cios | 5–7 | 14–19 (gałąź ciężka) | 9–12 (gałąź lekka) |
| Parowanie | 24% | 39% | 60% (limit) |
| Zastaw | 48% | 64% | 52% |
| Unik | 4% | 3% | 11% |
| Regeneracja STA | 3 | 2 | 6 |

Siłacz bije mocno i przyjmuje ciosy na tarczę, ale się męczy. Szermierz rzadziej obrywa i częściej kontruje, ale słabiej bije. Wrogów trzeba będzie przeliczyć pod te liczby (osobny krok).

---

## 4. Broń: przekuwanie, kowale, biegłość

Giermek ma jeden miecz przez całą grę. Kowal go przekuwa: rośnie poziom, zmienia się wygląd. Koszty jak w tabeli w sekcji 2.

| Poziom | Wygląd | Obrażenia | Parowanie | Kowal |
|---|---|---|---|---|
| I | Miecz treningowy (tępy) | 3–5 | +2% | start |
| II | Krótki miecz (naostrzony, nowa rękojeść) | 4–6 | +2% | wiejski |
| III | Miecz rycerski | 5–8 | +3% | wiejski |
| IV | gałąź (niżej) | | | grodowy |
| V | gałąź, pełna forma | | | mistrz płatnerz |

Od poziomu IV gracz wybiera gałąź, raz na grę:
- **Ciężka** (Siła): miecz półtoraręczny. IV 8–13, V 10–16, parowanie +1%, wymóg S 8/10.
- **Lekka** (Koncentracja): miecz z koszem i długim jelcem. IV 6–9, V 7–11, parowanie +6/+8%, bez wymogu Siły.

**Rzemieślnicy** (lepszy = wyższy pułap i lepsza robota), dotyczy też ubioru, hełmu i tarczy:
- Kowal wiejski (Brzeziny): do III.
- Kowal grodowy (miasto): do IV. Przekuje zbroję pana.
- Mistrz płatnerz (rzadki, za zadanie): V; przy każdym przekuciu +1 do głównej cechy na zawsze („mistrzowskie”).
- Garbarz i szewc: skórznia, buty, Skóra Alfy. Rymarz: pas.

**Przeróbki unikatowe** zamiast unikatowych łupów: żelazo z maula Brunona dodaje przy przekuciu miecza +1 Siły, skóra wilka alfy zmienia skórznię w Skórę Alfy.

**Biegłość** (0–5) rośnie z walki: trafienie 1 pkt, parowanie 2 pkt. Progi 20/60/120/200/300. Każdy poziom: +2% parowania i co drugi −1 STA kosztu ciężkiego ciosu. Poziom 5 odblokowuje ripostę (po parowaniu darmowy zwykły cios). Biegłość zostaje po przekuciu.


---

## 5. Pas: talizmany i pierścienie

**Talizmany**: 3 miejsca, zmiana poza walką. Na grafice postaci jeden wspólny pęk przy pasie, szczegóły w oknie Ekwipunku. Efekty małe i sytuacyjne.

| Talizman | Skąd | Efekt |
|---|---|---|
| Talizman od matki (lniany woreczek z ziołami) | start | raz na walkę, gdy życie spadnie poniżej 25%: +8 życia |
| Ucho zająca | start | unik +3%, ucieczka z walki łatwiejsza |
| Brelok z wilczym kłem | start | +2 obrażeń przeciw zwierzętom |
| Kamień z dziurką | znaleziony w lesie | ryzyko napadu w obozie ×0,8 |
| Podkowa Chabra | po awansie Chabra | szarża +2 obrażeń, Chaber +5 energii |
| Różaniec od księdza Mateusza | zadanie | odporność na zatrucie, +1 łyk w obozie po Postoju |
| Krzyżyk z grobu Dobromira | fabuła (unikat) | parowanie +5%, po parowaniu +2 STA |
| Kieł wilka alfy | rzadki wróg (unikat) | pierwszy cios w walce +30% |

Trzy talizmany startowe: dwa od Arka (matka, ucho zająca), trzeci („brylok” był roboczą nazwą bez pomysłu) to brelok z wilczym kłem.

**Pierścienie**: 1 miejsce, drugie po zadaniu (np. od Kupca za eskortę). Proste bonusy do cech:
- Miedziany: regeneracja +1.
- Z bursztynem: stamina +4.
- Sygnet z szafirem: K +1, życie +3.
- Złoty sygnet: S +1, życie +3.
- Sygnet rodu Dobromira (unikat): S +1, K +1, parowanie +3%.

**Unikaty** z dużymi bonusami (przegląd): Tarcza Rodu Dobromira (dar pana razem z barwami: parowanie +10%, życie +8), Skóra Alfy (przeróbka skórzni, lekka z bonusami kolczugi), Trzewiki Gońca (nagroda), Krzyżyk z grobu, Kieł alfy, Sygnet rodu. Miecz Dobromira: do decyzji (pytanie 3).

---

## 6. Mikstury przy pasie

### Zasady
- 3 miejsca na mikstury: **życie**, **stamina**, trzecie (wywar) odblokowane później, rodzaj wybiera gracz.
- W każdym miejscu najwyżej **3 sztuki** jednego rodzaju i jednej jakości.
- Jakość: zwykła, dobra, mistrzowska.
- Łyk z pasa **bez straty tury**. Proponuję zostawić limit jednego łyku na turę, inaczej 3 flaszki życia naraz robią z giermka nieśmiertelnego.
- Mikstury z sakwy: jak dziś, za turę.

### Siła mikstur (procent maks., więc rosną razem z postacią)
| | Zwykła | Dobra | Mistrzowska |
|---|---|---|---|
| Życie | +25% | +35% | +50% |
| Stamina | +30% | +45% | +60% |
| Wywar (tury) | 3 | 4 | 5 |

Wywary: **Siły** (S +2/+3/+4), **Skupienia** (K +2/+3/+4), **Wytrwałości** (maks. STA +20/30/40% i od razu dolane), **Żelaznej skóry** (obrażenia −15/20/25%). Jeden wywar naraz, tylko w walce (jak dziś).

### Uzupełnianie: opcje
- **A. Wszystko kupowane.** Proste, ale gracz oszczędza flaszki i nie używa przewagi, którą miały dawać.
- **B. Życie i stamina z obozu, wywary kupowane (rekomendacja).** Flaszki życia i staminy odnawiają się przy odpoczynku zgodnie z zatwierdzonym modelem obozu: Drzemka nic, Postój +1 sztuka, Nocleg do pełna, „Do pełna” do pełna od 6 h. Jakość tych flaszek to stałe ulepszenie kupione raz u zielarza (dobra 15, mistrzowska 35 monet, ceny Marty). Wywary są jednorazowe: kupowane u zielarzy i aptekarzy (20/40/70), rzadko w łupach, nie odnawiają się. Mikstura życia lub staminy z łupów może dolać sztukę (jak „Do pasa” dziś).
- **C. Warzenie w obozie z ziół.** Wywary warzone przy ognisku ze zbieranych ziół (jak gotowanie). Ciekawe, ale to nowy system. Proponuję dopiero po B.

B pasuje do obozu (odpoczynek już dziś napełnia flaszki, model v2 zatwierdzony 17.12) i do Arka: przewaga w każdej walce, ale tylko do następnego noclegu.

### Pojemność na start
Pas sznurkowy: życie i stamina po 2 sztuki. Pas skórzany: po 3 sztuki i trzecie miejsce. Pas żołnierski znika (pas nie jest już przedmiotem do zbierania, tylko ulepszeniem u rymarza albo nagrodą).

---

## 7. Co trzeba narysować

Sprite giermka 25×42 px, 4 kierunki × 4 klatki chodu, warstwy na bazie nagiej (zrobiona), także konno.

| Warstwa | Sztuki | Stan |
|---|---|---|
| Ubiór | tunika giermka, skórznia, kolczuga, półpłyta, płyta, Skóra Alfy | skóra gotowa, tunika w pracy |
| Barwy pana | nakładka na ubiór (płaszcz albo tunika z herbem) | 0/1 |
| Hełm | kaptur, czapka skórzana, hełm z nosalem, kapalin | 0/4 |
| Broń (prawa dłoń, opuszczona) | miecz I, II, III, IV i V ciężki, IV i V lekki | 0/7 |
| Tarcza | drewniana okrągła, okuta, wędrowna, Tarcza Rodu (w barwach) | 0/4 |
| Buty | trzewiki, z cholewą, lekkie, okute, Trzewiki Gońca | 0/5 (trzewiki może są w bazie) |
| Pas | pas sznurkowy, skórzany; pęk talizmanów (1 grafika); 2–3 flaszki na pasie | 0/4 |

Ikony do okna Ekwipunku (małe, płaskie): 7 mieczy, 4 tarcze, 4 hełmy, 6 ubiorów, 5 par butów, 8 talizmanów, 5 pierścieni, 2 pasy, flaszki życia i staminy w 3 jakościach (kolor korka albo kreski), 4 wywary, 6 materiałów (złom, skóra, kółka, stal, żelazo Brunona, skóra alfy). Razem około 65 ikon, część jest już w grze (`icons-v38.js`, `Chars39.potionSVG`).

Do tego rzemieślnicy jako NPC: kowal wiejski, kowal grodowy, mistrz płatnerz, garbarz lub szewc, rymarz. Mniej wariantów niż przy swobodnej zmianie ekwipunku: każdy element to jedna ścieżka, a nie kilka równoległych przedmiotów.

---

## 8. Pytania do Arka (decyzje)

1. **Ścieżka ubioru**: tunika → skórznia → kolczuga na przeszywanicy → półpłyta → płyta (skóra już narysowana) czy tunika → przeszywanica → kolczuga → półpłyta → płyta? Rekomendacja: pierwsza, bo wykorzystuje gotową skórę. Buty osobno.
2. **Gałąź broni** od poziomu IV (ciężka albo lekka) czy jedna linia bez wyboru? Rekomendacja: gałąź, bo wiąże broń z Siłą albo Koncentracją.
3. **Miecz Dobromira**: zostaje jedyną fabularną wymianą broni (giermek dostaje miecz pana), czy jego klejnot zostaje wtopiony przy przekuciu? Rekomendacja: klejnot, broń giermka zostaje ta sama.
4. **Koszty przeróbek** (sekcja 2): monety i materiał, z możliwością zapłaty przysługą? Rekomendacja: tak.
5. **Tylko dwie cechy** (S i K), życie i stamina rosną same? Rekomendacja: tak.
6. **Mikstury w procentach maksimum** zamiast stałych liczb? Rekomendacja: tak.
7. **Jeden łyk z pasa na turę** zostaje? Rekomendacja: tak.
8. **Uzupełnianie**: opcja B? Rekomendacja: B, C później.
9. **Trzecie miejsce na miksturę**: z pasem skórzanym, za zadanie czy od poziomu? Rekomendacja: pas skórzany od rymarza albo z zadania.
10. **Drugi pierścień**: za zadanie (np. eskorta Kupca)?
11. **Barwy pana**: dostaje je po nadaniu przez Dobromira (kiedy w fabule?), razem z Tarczą Rodu? Rekomendacja: jedna scena nadania w połowie gry.
12. **Talizmany startowe**: matka, ucho zająca, brelok z wilczym kłem. Pasuje?

Uwaga (Arek, 21.12): posiłki z obozu (bonus 24 h, leczenie po odpoczynku) zostają osobnym systemem i będą projektowane na nowo, prosto, z nieskomplikowanym gotowaniem. Flaszki z pasa ich nie zastępują.

## 9. Wdrożenie (po decyzjach, małe kroki)

1. Cechy S i K, unik, zastaw, regeneracja z K (migracja zapisu: Siła zostaje, trening parowania przechodzi na K).
2. Jedna rzecz na miejsce i ścieżki ulepszeń, łup jako materiały, wyłączenie losowania (migracja: założone rzeczy przechodzą na najbliższy poziom ścieżki, reszta z sakwy i juk zamienia się w materiały).
3. Kowal wiejski: przekuwanie miecza i ubioru, koszty, biegłość.
4. Pas: talizmany, pierścienie.
5. Mikstury: 3 sztuki, procenty, trzecie miejsce.
6. Przeliczenie wrogów pod nowe liczby, test walki.
7. Grafiki warstw, gdy będą gotowe.
