# Skrawki i kucie z jakością (projekt, wersja 2, 26.12.2026)

Prośba Arka (26.12): z walki zbieramy elementy i skrawki, nie gotowe sztaby, bele czy wyprawione skóry. Rzeczy po przeciwnikach rozbieramy, żeby nie tracić miejsca. Rzemieślnicy nie robią sztab, tylko kują z naszych skrawków gotowe przedmioty. Więcej skrawków daje lepszą jakość i dłuższe kucie.

Tylko projekt. Kod gry zmieni się po zgodzie Arka, po domknięciu prologu.

Opiera się na grze w v88.3: materiały `Items40.MAT` (`items-v40.js`), rozbiórka i handel (`materialy-v66.js`), poziom 2 u Gniewosza (`kowal-v70.js`), łup wrogów (`LOOT` w `items-v40.js`, `lup` w `bandy-v66.js`) oraz skala 0–3 i poświaty z `design/OREZ.md`.

---

## 1. W skrócie

1. Jeden zasób na rzemiosło: **skrawki metalu** (kowal), **skrawki skóry** (Bartosz), **skrawki płótna** (Anna). Do tego **skóra zwierzęca** z polowań: osobna rzecz na sprzedaż albo do przerobienia na dużo skrawków skóry.
2. Żadnych sztab, bel ani wyprawionych skór w sakwie. Mosiądz i stal na razie znikają (może wrócą później, np. jako sztabki do czegoś specjalnego).
3. Rozbiórka jest **bez opłaty**. W polu daje część skrawków. Po nauce u rzemieślnika rozbierasz w jego warsztacie za 100%, u każdego rzemieślnika.
4. Rzemieślnik **kuje w tle**: oddajesz skrawki, wybierasz jakość, wracasz po gotową rzecz.
5. Cztery jakości: **słaba, zwykła, dobra, znakomita**. Progi 5, 10, 20, 40 skrawków, mnożone przez rodzaj rzeczy.
6. Skrawki leżą w stosach **po 50**.

---

## 2. Skrawki

| Skrawek | Co to jest | Kto z nich robi | Skąd |
|---|---|---|---|
| **Skrawki metalu** | nity, ogniwa, blaszki, połamane głownie | Gniewosz, potem kowal grodowy | broń, hełmy, kolczugi, okucia tarcz |
| **Skrawki skóry** | paski, cholewy, obicia, ścinki | Bartosz | skórznie, buty, rękawice, przerobiona skóra zwierzęca |
| **Skrawki płótna** | pocięte koszule, kaptury, podszewki | Anna | ubiór zbójów, owijki |

**Skóra zwierzęca** (cała, zdjęta ze zwierzęcia, stos po 5). Wilk i sarna dają 1, dzik i jeleń 2. Można ją:
- **sprzedać** za 4 monety u Bartosza (jak dziś) albo za 3 u przejezdnych kupców, więc polowanie jest sposobem na złoto,
- **przerobić u Bartosza na 10 skrawków skóry** (bez opłaty, w warsztacie, po nauce rozbierania). To dużo: jedna skóra starcza na buty albo rękawice i czapkę, a buty po zbóju dają tylko 3.
- W polu jej się nie tnie: trzeba ją wyprawić w warsztacie.

Trofea (Futro i Kieł Basiora, maul Brunona) zostają osobno, raz na grę.

Zapis gracza: dawne żelazo, mosiądz i stal przechodzą w skrawki metalu (1 sztuka = 5 skrawków), skóra w skórę zwierzęcą (1 do 1), płótno w skrawki płótna.

---

## 3. Rozbiórka

| | W polu | W warsztacie |
|---|---|---|
| Kiedy | od początku, poza walką | po nauce u rzemieślnika |
| Gdzie | przycisk **Rozbierz** w karcie rzeczy i w oknie łupu | u każdego rzemieślnika (kowal, Anna, Bartosz) |
| Koszt | 10 minut na rzecz | nic |
| Wynik | skóra i płótno **80%**, metal **50%** | **100%** |

**Nauka rozbierania**: Gniewosz uczy w zadaniu „Stare graty” (M1), które już dziś pokazuje rozbiórkę. Bez nauki da się rozbierać tylko w polu.

Wybór gracza: całą rzecz nosisz do warsztatu (zajmuje jedno miejsce, ale daje pełne skrawki) albo rozbierasz od razu w lesie (mniej skrawków, za to stos zamiast miejsca).

### 3.1. Ile daje rzecz (w warsztacie, w polu w nawiasie)

| Metal | Skrawki | Skóra i płótno | Skrawki |
|---|---|---|---|
| nóż, pałka okuta, puklerz | 3 (1) | rękawice, kaptur, czapka, łapcie | 2 (2) |
| siekierka, kord | 5 (2) | trzewiki, buty | 3 (2) |
| miecz, włócznia, hełm z nosalem, czepiec kolczy | 6 (3) | koszula, tunika | 5 (4) |
| buława, topór, młot, tarcza | 8 (4) | buty jeździeckie, futrzane | 5 (4) |
| miecz dwuręczny, kapalin | 10 (5) | skórznia, przeszywanica | 8 (6) |
| kolczuga | 12 (6) | skóra zwierzęca (tylko w warsztacie) | 10 (nie) |
| płyta | 15 (7) | | |

Ze zbójów, obok całych rzeczy, spada czasem garść: 1–3 skrawki.

---

## 4. Kucie z jakością

Oddajesz rzemieślnikowi skrawki i mówisz, co ma zrobić. Rzecz jest gotowa po czasie gry. W tym czasie chodzisz dalej ze starą. Gotowa czeka w warsztacie, a stara po odbiorze trafia do sakwy (można ją rozebrać).

### 4.1. Jakość

| Jakość | Skrawki (podstawa) | Czas (podstawa) | Co daje | Poświata |
|---|---|---|---|---|
| **Słaba** | 5 | 2 h | liczby jak poziom 1, ale −10% | zielona |
| **Zwykła** | 10 | 5 h | poziom 1 (na miarę) | zielona |
| **Dobra** | 20 | 12 h | poziom 2: broń +1 siły i +1% parowania, reszta +2 do głównej cechy | niebieska |
| **Znakomita** | 40 | 30 h | poziom 3: broń +2 siły i +3% parowania, reszta +4 | żółta |

Skrawków na każdym progu jest dwa razy więcej, a czasu ok. 2,5 razy więcej, więc czas rośnie szybciej niż ilość (tak jak chciałeś). Znakomita broń to ponad doba w grze.

### 4.2. Rodzaj rzeczy (mnoży skrawki i czas)

| Mnożnik | Broń | Ubiór | Słaba / zwykła / dobra / znakomita |
|---|---|---|---|
| ×0,5 | nóż, puginał | rękawice, kaptur, czapka | 3 / 5 / 10 / 20 |
| ×0,75 | kord, siekierka, pałka | buty, łapcie | 4 / 8 / 15 / 30 |
| ×1 | miecz, buława, topór, włócznia, kij, tarcza | hełm, koszula, tunika | 5 / 10 / 20 / 40 |
| ×1,5 | młot, miecz dwuręczny, topór dwuręczny | skórznia, przeszywanica | 8 / 15 / 30 / 60 |
| ×2 | | kolczuga, płyta | 10 / 20 / 40 / 80 |

Broń, hełmy, tarcze, kolczuga i płyta: skrawki metalu u kowala. Skórznia, buty, rękawice, czapka: skrawki skóry u Bartosza. Koszula, tunika, przeszywanica, kaptur, łapcie: skrawki płótna u Anny.

### 4.3. Poziom rzemieślnika

| Rzemieślnik | Najwyższa jakość | Czas |
|---|---|---|
| Gniewosz, Anna, Bartosz (wieś) | **dobra** | ×1 |
| kowal grodowy (i grodowi kuśnierz, krawiec) | **znakomita** | ×0,75 |
| mistrz (później, dalej w świecie) | **znakomita** | ×0,5 |

Dzisiejsze warunki zostają: dobra od 3. poziomu postaci, znakomita od 5. Rzemieślnik bierze też drobną zapłatę za robotę (dziś 15 monet za poziom 2): słaba 2, zwykła 5, dobra 15, znakomita 50 monet.

Kucie zastępuje dzisiejsze „dopasowanie” i „ulepszenie do poziomu 2”. Cudzą rzecz z łupu dalej da się nosić od razu z karą −20%.

---

## 5. Rachunek

Banda 3 zbójów daje średnio 1–2 rzeczy z metalu i kilka luźnych skrawków, czyli ok. **10 skrawków metalu** w warsztacie albo ok. 5 przy rozbiórce w polu.

| Cel | Skrawki | Ile band (warsztat / pole) |
|---|---|---|
| zwykły miecz | 10 | 1 / 2 |
| dobry miecz | 20 | 2 / 4 |
| znakomity miecz (gród) | 40 | 4 / 8 |
| dobra kolczuga | 40 | 4 / 8 |

Zadania wsi, które dziś biorą żelazo, biorą skrawki metalu: czop do młyna 15, oś do wozu 10, koło 10, zbroja w linii rodziny 15 i skrawki skóry 10. Nagrody z zadań dają 5 skrawków za każdą dawną sztukę.

Wieś (wszystkie zadania i walki) daje ok. 120–150 skrawków metalu w warsztacie. Starcza na dobrą broń, dobry hełm oraz młyn i wóz, ale nie na wszystko naraz.

---

## 6. Na później (nie wdrażamy teraz)

**Gniazdo w jelcu.** Każda broń dostaje w modelu jedno puste pole `gniazdo` (kamień, talizman albo relikt), bez żadnej logiki. Kamień kiedyś doda efekt (ogień, mróz, kradzież życia) i nie zmieni jakości ostrza. Do rozstrzygnięcia: wymienny czy wtopiony na stałe.

**Losowość wyniku** (jeśli starczy czasu): przy samym progu 15% szansy na wadę (jakość o stopień niżej), każde 2 skrawki ponad próg zmniejszają tę szansę o 5 punktów. Ponad progiem dobrej, zamiast wady, 10% szansy na „udaną sztukę” (+1 do głównej cechy).

---

## 7. Co zmieni się w kodzie (po zgodzie)

1. `items-v40.js`: trzy skrawki zamiast pięciu materiałów, stos 50, łup według 3.1, migracja zapisu, pole `gniazdo` w modelu broni.
2. `materialy-v66.js`: rozbiórka bez opłaty, w polu (karta rzeczy, okno łupu) i w każdym warsztacie po nauce. Koniec handlu sztukami.
3. `kowal-v70.js`: kucie z jakością w tle (zamówienie, czas gry, odbiór) u Gniewosza, Anny i Bartosza.
4. Zadania (`mlyn`, `woz`, `rodzina`, `przyslugi`, `barwnik`, `jama`, `stach`, `list`, `maruderzy`, `sznur`, `trakt`, `prolog`): nowe liczby i nazwy w tekstach.
5. Ikony: trzy stosy skrawków i skóra zwierzęca (prompt Gemini w `design/SKRAWKI-PROMPT.md`). Przycisk „Rozbierz” i stan „w kuciu” rysujemy w SVG, jak resztę interfejsu. Jakość pokazuje poświata, więc nie potrzebuje grafik.

---

## 8. Uwagi Arka

1. (26.12) Skrawki skóry i skóra surowa to jedno, duży skrót. Zastąpione uwagą 3.
2. (26.12) Rozbiórka bez opłaty, nauka rozbierania u rzemieślnika, 100% w warsztacie u każdego rzemieślnika. Bez sztab: rzemieślnicy przerabiają skrawki na gotowe rzeczy. Jeden zasób (skrawki metalu), kucie w tle, progi 5/10/20/40, czas rośnie szybciej niż ilość, mnożnik rodzaju broni, poziom rzemieślnika. To samo dla skóry. Na później gniazdo w jelcu i losowość. Wprowadzone.
3. (27.12) Skóra po zwierzętach jednak osobnym zasobem: przerabiana na wyjątkowo dużo skrawków skóry albo sprzedawana dla złota. Wprowadzone.

## 9. Otwarte (Arek odpowie później)

- Czy rzemieślnik może sprzedać brakujące skrawki za monety, czy zawsze trzeba je przynieść?
- Mosiądz i stal: znikają całkiem, czy zostają jako rzadki dodatek do znakomitej jakości?
- Czy płótno zostaje trzecim zasobem?
