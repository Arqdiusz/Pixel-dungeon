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

Zasada Arka (21.12): giermek nie nosi setek zbroi i nie przebiera się wedle woli. Ma po jednej rzeczy na każde miejsce i ulepsza ją u rzemieślnika. Sprzęt po przeciwnikach można zebrać, ale nie służy do przebierania się: ma miejsce w sakwie, można go sprzedać, przechować albo rozebrać u kowala na **materiał do przeróbki** (niżej). Giermek jest biedny, więc każda przeróbka kosztuje monety i materiał. Zbroja pana jest dla niego za duża: można ją najwyżej przekuć.

| Miejsce | Ścieżka ulepszeń | Kto przerabia |
|---|---|---|
| Broń | jeden miecz, poziomy I–V (sekcja 4) | kowal |
| Ubiór (tułów, rękawy, spodnie) | tunika I–III, skórznia I–III, dalej tylko zestawy unikatowe z fabuły (niżej) | szewc/kowal (skórznia), Gniewosz (zestaw) |
| Hełm | kaptur → czapka skórzana; lepszy hełm tylko w zestawie | szewc |
| Tarcza | drewniana okrągła → okuta; potem Tarcza Rodu z juk | kowal |
| Buty | trzewiki → buty z cholewą → do wyboru: lekkie albo okute | szewc, kowal (okucie) |
| Pas (nie slot) | 3 talizmany, 1–2 pierścienie, 3 mikstury | rymarz (pas) |

Talizmany i pierścienie zostają zwykłymi przedmiotami: są małe, można je znaleźć albo dostać.

**Początek skromny, lepszy sprzęt z fabuły** (Arek, 21.12). Ubiór ma dwie zwykłe linie po trzy poziomy. Każdy poziom dokłada elementy (korpus, potem ramiona, potem dół), więc postać widocznie „rośnie”. Wszystko powyżej jest albo bardzo drogie, albo przychodzi z fabułą jako **zestaw unikatowy, który nosi się w całości albo wcale** (ubiór i hełm razem).

| Ubiór | Wygląd | Bonus (wstępnie) | Skąd |
|---|---|---|---|
| Tunika I | tunika giermka | życie +2 | start |
| Tunika II | + skórzane naramienniki i karwasze | życie +4, parowanie +1% | szewc, 15 monet + 1 skóra |
| Tunika III | + skórzane nogawice i fartuch | życie +6, stamina +2 | szewc, 30 monet + 2 skóry |
| Skórznia I | skórzana kamizela na tunice | życie +6, stamina +2 | przeróbka znalezionej albo uszycie od zera |
| Skórznia II | + naramienniki | życie +8, stamina +3 | szewc, 40 monet + 2 skóry |
| Skórznia III | + spódnica z płatów i nogawice | życie +10, stamina +4, zastaw +3% | szewc, 70 monet + 3 skóry |
| **Rynsztunek Dobromira** (napierśnik na kolczudze + hełm) | zestaw | życie +14, parowanie +3%, zastaw +5%; wymóg S 6 | z juk od prologu („dorośniesz”), Gniewosz przekuwa na miarę (`rodzina-v50.js`) |
| Kolczuga, półpłyta, płyta | zestawy | do ustalenia | płatnerz w mieście (300+ monet i stal) albo fabuła pod koniec gry |

**Cudzą zbroję trzeba przerobić.** Skórznia zdjęta ze zbója nie pasuje na giermka. Szewc (albo rymarz) przeszywa ją na miarę: 20 monet i znaleziona zbroja daje Skórznię I. Bez znalezionej uszyje ją od zera za 80 monet i 4 skóry. Przeróbka znalezionej zawsze wychodzi taniej niż nowa. To samo dotyczy rzeczy pana: tylko przekute przez kowala.

Dzięki temu pierwszy prawdziwy awans wyglądu to rzeczy po panu, a nie przypadkowy łup. Giermek idzie drogą rycerza (pasowany w prologu), skórznia to skromny etap przed nim. Wiejskim kowalem jest Gniewosz.

**Barwy.** Na starcie giermek nie ma barw: tunika i tarcza są gołe, w szarym płótnie i drewnie. Barwy dostaje później (pytanie 11). Na grafice to jedna nakładka (płaszcz albo tunika z herbem i malowanie tarczy), nie nowe zestawy.

**Ciężar ubioru** waży na Koncentracji: tunika i skórznia bez kary, rynsztunek (kolczuga) −2% uniku i −1 regeneracji, półpłyta −4% i −1, płyta bez uniku i −2. Kolczuga i dalej wymagają Siły (6/8/10).

**Buty** (osobny slot, bo dają bonusy Koncentracji i ruchu, a ubiór daje głównie życie):
- Trzewiki (start): bez bonusu.
- Buty z cholewą: K +1, stamina +3.
- Lekkie (szewc): unik +3%, regeneracja STA +1.
- Okute (kowal): życie +4, zastaw +5%, unik −1%, wymóg S 6.
- Trzewiki Gońca (unikat, nagroda od Kupca): unik +4%, regeneracja STA +2, K +1, marsz mniej męczy.

### Łup: zbierz, sprzedaj, przechowaj, rozbierz

> **22.12.2026: zmiana.** Znaleziony sprzęt (broń, tarcza, ubiór, hełm, buty) można założyć od razu jako „cudzy” (−20% bonusów), a dopasowanie u rzemieślnika to poziom 1. Szczegóły: [`design/OREZ.md`](OREZ.md), sekcja 1.4.
Z przeciwników spadają monety, mikstury, materiały i ich sprzęt (broń, kolczuga, hełm), rzadko talizman albo pierścień. Sprzętu się nie zakłada, bo giermek ma jedną ścieżkę na każde miejsce. Można go:
- **zabrać**, jeśli jest miejsce: zbroja i broń zajmują po całym miejscu, a sakwa ma 8 miejsc, juki 16 (tylko przy Chabrze). Reszta zostaje na ziemi.
- **sprzedać** kupcowi albo kowalowi, tanio (np. ⅓ wartości), bo to używany sprzęt zbójów.
- **oddać na przechowanie** księdzu Mateuszowi (schowek w plebanii, 12 miejsc, za darmo, tylko w Brzezinach; w większych osadach może być drugi).
- **rozebrać u kowala** na materiały, za drobną opłatę (2 monety za sztukę) albo za darmo, jeśli od razu zamawiasz przekucie.

| Rozbiórka | Daje |
|---|---|
| Pałka, siekiera, miecz, włócznia | złom żelaza 1–3 |
| Kolczuga, kolczy czepiec | kółka kolczugi 3–5 |
| Hełm, okute buty, płyty | złom 2 albo stal 1 |
| Skórznia (albo przeróbka, patrz wyżej), buty, pasy | skóry 1–2 |
| Sprzęt bossa (maul Brunona) | materiał rzadki |

| Materiał | Skąd poza rozbiórką | Na co |
|---|---|---|
| Złom żelaza | kupno u kowala | miecz II–III, okucie tarczy i butów, hełm |
| Skóry | polowanie | skórznia, buty, pas |
| Kółka kolczugi | tylko rozbiórka | kolczuga, kolczy czepiec |
| Stal | kupno w mieście | miecz IV–V, półpłyta, płyta, kapalin |
| Rzadkie | bossy i fabuła: żelazo z maula Brunona, skóra wilka alfy, zbroja pana | przeróbka unikatowa |

Materiały leżą w stosach (po 5), więc rozebrany sprzęt zajmuje mniej miejsca niż cały. To jest nagroda za wożenie łupu do kowala.

### Koszty (giermek jest biedny)
Dla skali: przepis kosztuje dziś 5–8 monet, dobra flaszka 15, ulepszenie obozu 12 i 24.

| Ulepszenie | Monety | Materiał |
|---|---|---|
| Poziom II | 10 | 2 złomu |
| Poziom III | 25 | 4 złomu albo 4 kółka + 2 skóry |
| Poziom IV | 60 | 2 stali + 4 kółka albo złomu |
| Poziom V | 120 | 4 stali + 1 rzadki |

Zamiast części monet rzemieślnik może przyjąć przysługę (zadanie), co pasuje do biednego giermka. Ubioru te koszty nie dotyczą: skórznia ma stałą cenę, a zestawy przychodzą z fabuły.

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
| Ubiór | tunika | rynsztunek Dobromira | skórznia |
| Zwykły cios | 5–7 | 14–19 (gałąź ciężka) | 9–12 (gałąź lekka) |
| Parowanie | 24% | 39% | 60% (limit) |
| Zastaw | 48% | 64% | 52% |
| Unik | 4% | 3% | 11% |
| Regeneracja STA | 3 | 2 | 6 |

Siłacz bije mocno i przyjmuje ciosy na tarczę, ale się męczy. Szermierz rzadziej obrywa i częściej kontruje, ale słabiej bije. Wrogów trzeba będzie przeliczyć pod te liczby (osobny krok).

---

## 4. Broń: przekuwanie, kowale, biegłość

> **22.12.2026: nieaktualne.** Arek zdecydował, że giermek ma kilka broni do wyboru. Nowy projekt broni: [`design/OREZ.md`](OREZ.md). Z tej sekcji zostają kowale i ich pułapy, koszty przekuć i biegłość (teraz na rodzinę broni).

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
- Szewc: skórznia, czapka, buty. Rymarz: pas.

**Przeróbki unikatowe** zamiast unikatowych łupów: żelazo z maula Brunona dodaje przy przekuciu miecza +1 Siły, skóra wilka alfy staje się płaszczem z wilczej skóry na ubiór (Skóra Alfy).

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

**Unikaty** z dużymi bonusami (przegląd): Tarcza Rodu Dobromira (razem z barwami rodu: parowanie +10%, życie +8), Skóra Alfy (płaszcz z wilczej skóry na dowolny ubiór: życie +6, stamina +4, regeneracja +1), Trzewiki Gońca (nagroda), Krzyżyk z grobu, Kieł alfy, Sygnet rodu. Miecz Dobromira: do decyzji (pytanie 3).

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
| Ubiór | tunika I, II, III; skórznia I, II, III (6 obrazów) | skóra gotowa (do sprawdzenia, który to poziom), tunika w pracy |
| Zestaw (później) | Rynsztunek Dobromira (ubiór + hełm razem) | po fabule |
| Płaszcz | Skóra Alfy (nakładka) | 0/1 |
| Barwy pana | nakładka na ubiór (płaszcz albo tunika z herbem) | 0/1 |
| Hełm | kaptur, czapka skórzana | 0/2 |
| Broń (prawa dłoń, opuszczona) | najpierw miecz I–III; IV i V (obie gałęzie) później | 0/3, potem 0/4 |
| Tarcza | drewniana okrągła, okuta; Tarcza Rodu później | 0/2, potem 0/1 |
| Buty | trzewiki, z cholewą; lekkie, okute, Trzewiki Gońca później | 0/2, potem 0/3 |
| Pas | pas sznurkowy, skórzany; pęk talizmanów (1 grafika); 2–3 flaszki na pasie | 0/4 |

Ikony do okna Ekwipunku (małe, płaskie): 7 mieczy, 3 tarcze, 2 hełmy, 6 ubiorów i zestaw, płaszcz, 5 par butów, 8 talizmanów, 5 pierścieni, 2 pasy, flaszki życia i staminy w 3 jakościach (kolor korka albo kreski), 4 wywary, 6 materiałów (złom, skóra, kółka, stal, żelazo Brunona, skóra alfy). Razem około 60 ikon, część jest już w grze (`icons-v38.js`, `Chars39.potionSVG`).

Do tego rzemieślnicy jako NPC: kowal wiejski (Gniewosz, już jest), kowal grodowy, mistrz płatnerz, krawiec, szewc, rymarz. Na start gry wystarczy: baza, tunika I–III, skórznia I–III, kaptur, czapka, 2 pary butów, 2 tarcze, miecz I–III i pas. Reszta dopiero, gdy dojdzie fabuła.

---

## 8. Pytania do Arka (decyzje)

1. **Ubiór**: dwie linie po trzy poziomy (tunika I–III, skórznia I–III, poziomy dokładają ramiona i dół), znaleziona skórznia do przeróbki u szewca albo nowa za duże pieniądze, a jako pierwszy zestaw fabularny Rynsztunek Dobromira? Rekomendacja: tak. Buty osobno.
2. **Gałąź broni** od poziomu IV (ciężka albo lekka) czy jedna linia bez wyboru? Rekomendacja: gałąź, bo wiąże broń z Siłą albo Koncentracją.
3. **Miecz Dobromira**: zostaje jedyną fabularną wymianą broni (giermek dostaje miecz pana), czy jego klejnot zostaje wtopiony przy przekuciu? Rekomendacja: klejnot, broń giermka zostaje ta sama.
4. **Koszty przeróbek** (sekcja 2): monety i materiał, z możliwością zapłaty przysługą? Rekomendacja: tak.
5. **Tylko dwie cechy** (S i K), życie i stamina rosną same? Rekomendacja: tak.
6. **Mikstury w procentach maksimum** zamiast stałych liczb? Rekomendacja: tak.
7. **Jeden łyk z pasa na turę** zostaje? Rekomendacja: tak.
8. **Uzupełnianie**: opcja B? Rekomendacja: B, C później.
9. **Trzecie miejsce na miksturę**: z pasem skórzanym, za zadanie czy od poziomu? Rekomendacja: pas skórzany od rymarza albo z zadania.
10. **Drugi pierścień**: za zadanie (np. eskorta Kupca)?
11. **Barwy**: Tarcza Rodu jedzie w jukach od prologu. Barwy rodu giermek przyjmuje razem z tarczą i rynsztunkiem, gdy do nich dorośnie (Siła, przekucie u Gniewosza), czy dopiero, gdy uzna go rodzina Dobromira? Rekomendacja: z rynsztunkiem, po zgodzie rodziny (Gniewosz).
12. **Talizmany startowe**: matka, ucho zająca, brelok z wilczym kłem. Pasuje?
13. **Schowek u księdza**: 12 miejsc, za darmo, tylko w Brzezinach? Rekomendacja: tak, w miastach później drugi (np. u karczmarza, płatny).
14. **Rozbiórka u kowala**: 2 monety za sztukę albo gratis przy zamówieniu przekucia? Rekomendacja: tak.

Uwaga (Arek, 21.12): prolog bez zmian, rzeczy Dobromira nadal jadą w jukach (`rycerz-v47.js`) i są nagrodą na później. Posiłki z obozu (bonus 24 h, leczenie po odpoczynku) zostają osobnym systemem i będą projektowane na nowo, prosto, z nieskomplikowanym gotowaniem. Flaszki z pasa ich nie zastępują.

## 9. Wdrożenie (po decyzjach, małe kroki)

1. Cechy S i K, unik, zastaw, regeneracja z K (migracja zapisu: Siła zostaje, trening parowania przechodzi na K).
2. Jedna rzecz na miejsce i ścieżki ulepszeń, wyłączenie losowania, schowek u księdza, sprzedaż i rozbiórka u kowala (migracja: założone rzeczy przechodzą na najbliższy poziom ścieżki, reszta zostaje w sakwie i jukach jako łup).
3. Kowal wiejski: przekuwanie miecza i ubioru, koszty, biegłość.
4. Pas: talizmany, pierścienie.
5. Mikstury: 3 sztuki, procenty, trzecie miejsce.
6. Przeliczenie wrogów pod nowe liczby, test walki.
7. Grafiki warstw, gdy będą gotowe.
