# Skrawki zamiast gotowych materiałów (projekt, 26.12.2026)

Prośba Arka (26.12): sztaby żelaza, bele płótna i wyprawione skóry to gotowe towary, nikt nie nosi ich przy sobie w lesie. Z walki zbieramy rzeczy po przeciwnikach i drobne elementy. Całą rzecz można nosić i oddać rzemieślnikowi (kosztem miejsca w sakwie) albo rozebrać od razu na skrawki, które leżą w dużych stosach.

Tylko projekt. Kod gry zmieni się dopiero po zgodzie Arka.

Opiera się na tym, co już jest w grze (v88.3): `Items40.MAT` w `items-v40.js`, rozbiórka i handel w `materialy-v66.js`, przepisy poziomu 2 w `kowal-v70.js`, łup wrogów w `items-v40.js` (`LOOT`) i `bandy-v66.js` (`lup`). Zasada z `EQ-GIERMEK.md` zostaje: łup z przeciwników służy do przeróbki, nie do przebierania się.

---

## 1. W skrócie

1. Gracz nigdy nie podnosi gotowego materiału. Z wrogów spadają **skrawki** albo całe rzeczy.
2. Całą rzecz można **rozebrać od razu w polu** (nożem, bez kowadła) albo **zanieść rzemieślnikowi**. W polu wychodzi mniej, za to rzecz nie zajmuje miejsca.
3. Skrawki leżą w stosach **po 50**, jeden stos na jedno miejsce w sakwie albo jukach.
4. Przepisy u rzemieślników liczą się w skrawkach. Gdy skrawków brakuje, rzemieślnik **dokłada ze swojego** za monety. Gotowa sztaba czy bela nigdy nie trafia do sakwy.
5. Jedna dawna sztuka materiału = **10 skrawków**. Tak przeliczamy wszystkie liczby w grze, więc balans z `MISJE-WSI.md` zostaje.

---

## 2. Pięć skrawków

| Skrawek | Co to jest | Zastępuje | Skąd |
|---|---|---|---|
| **Strzępy płótna** | pocięte koszule, kaptury, podszewki, owijki | Płótno | ubiór zbójów, owijki kijów i włóczni |
| **Ścinki skóry** | paski, cholewy, obicia, pochwy | Skóra | skórznie, buty, rękawice, rękojeści, obicia tarcz |
| **Złom** | nity, ogniwa, blaszki, połamane głownie | Żelazo | broń, hełmy, kolczugi, okucia tarcz |
| **Okucia mosiężne** | klamry, sprzączki, guzy | Mosiądz | pasy i ozdoby lepszych zbójów (rzadko) |
| **Odłamki stali** | ułamane dobre ostrza, pęknięte hełmy | Stal | kapaliny, hełmy garnczkowe, płyta, łup szefów |

Poza tym jedna rzecz z polowań:

- **Skóra surowa** (zdjęta ze zwierzęcia, stos po 5). Jest duża, nie da się jej pociąć na ścinki w lesie. Bartosz wyprawia ją na **10 ścinków** za 2 monety albo kupuje za 4 monety (tak jak dziś). Z wilka 60%, z dzika 3 sztuki.

Trofea (Futro i Kieł Basiora, maul Brunona) zostają bez zmian, osobno, raz na grę.

---

## 3. Rozbiórka: w polu albo u rzemieślnika

| | W polu | U rzemieślnika |
|---|---|---|
| Gdzie | wszędzie poza walką, przycisk **Rozbierz** w karcie rzeczy i w oknie łupu | Gniewosz (metal), Anna (płótno), Bartosz (skóra) |
| Koszt | 10 minut na rzecz | 2 monety za rzecz, za darmo przy zamówieniu ulepszenia (jak dziś) |
| Płótno i skóra | **80%** (nóż tnie dobrze) | 100% |
| Metal | **50%** (bez kowadła połowa idzie w błoto) | 100% |
| Nie da się | rzeczy założonej, unikatu, rzeczy z zadania | to samo |

Tak jest realistycznie i daje wybór: nosisz cały hełm, tracisz miejsce, ale Gniewosz wyciągnie z niego pełne 20 złomu. Rozbijesz go kamieniem w lesie, masz 10 złomu i wolne miejsce.

### 3.1. Ile daje każda rzecz

| Rzecz | U rzemieślnika | W polu |
|---|---|---|
| nóż, pałka | złom 10 | złom 5 |
| siekierka, kord | złom 20 | złom 10 |
| miecz | złom 20, ścinki 10 | złom 10, ścinki 8 |
| buława, topór, młot | złom 30 | złom 15 |
| miecz dwuręczny | złom 30, ścinki 10 | złom 15, ścinki 8 |
| kij | strzępy 10 | strzępy 8 |
| włócznia | złom 10, strzępy 10 | złom 5, strzępy 8 |
| puklerz | złom 10 | złom 5 |
| tarcza okrągła, migdałowa | złom 10, ścinki 10 | złom 5, ścinki 8 |
| tarcza herbowa | złom 20, ścinki 10 | złom 10, ścinki 8 |
| czepiec kolczy, hełm z nosalem | złom 20 | złom 10 |
| kapalin, hełm garnczkowy | złom 10, odłamki 10 | złom 5, odłamki 5 |
| kolczuga | złom 30 | złom 15 |
| płyta | złom 20, odłamki 10 | złom 10, odłamki 5 |
| okute buty | złom 20 | złom 10 |
| kaptur, czapka, łapcie | strzępy 10 | strzępy 8 |
| koszula, tunika | strzępy 20 | strzępy 16 |
| przeszywanica | strzępy 30 | strzępy 24 |
| rękawice, trzewiki, buty | ścinki 10 | ścinki 8 |
| skórznia, buty jeździeckie, buty futrzane | ścinki 20 | ścinki 16 |

To jest dzisiejsza tabela `ROZBIORKA` razy 10, a kolumna „w polu” to 80% albo 50% od niej.

### 3.2. Skrawki prosto z wrogów

Dziś zbój ma szansę na jedną sztukę materiału (np. płótno 45%). Po zmianie, przy tej samej szansie, spada garść skrawków:

| Dziś | Po zmianie |
|---|---|
| płótno ×1 | strzępy 3–6 |
| skóra ×1 (zbój) | ścinki 3–6 |
| skóra ×1 (wilk, dzik) | skóra surowa ×1 |
| żelazo ×1 | złom 3–6 |
| mosiądz ×1 | okucia 2–4 |
| stal ×1 (Brunon) | odłamki 10 |

Garść jest mniejsza niż dawna sztuka (średnio 4,5 zamiast 10), bo obok niej i tak często leży cała rzecz do rozbiórki.

---

## 4. Przepisy u rzemieślników

Wszystko razy 10, bez innych zmian. Monety jak dziś (poziom 2: 15 monet, od 3. poziomu postaci).

| Ulepszenie do poziomu 2 | Skrawki |
|---|---|
| nóż, kord, miecz, dwuręczny | złom 20, ścinki 10 |
| pałka, siekiera, buława, topór, młot | złom 30 |
| kij, włócznia | złom 10, ścinki 10, strzępy 10 |
| tarcza | ścinki 20, złom 10 |
| hełm | złom 20, strzępy 10 |
| kolczuga, płyta | złom 30, ścinki 10 |
| okute buty | złom 20, ścinki 10 |
| koszula, tunika, przeszywanica (Anna) | strzępy 30, ścinki 10 |
| kaptur (Anna) | strzępy 20 |
| skórznia (Bartosz) | ścinki 30, strzępy 10 |
| czapka, rękawice, buty (Bartosz) | ścinki 20 |
| **Poziom 3** (gród) | 50 monet, odłamki 20, okucia 10 |
| Dopasowanie ubioru (0 → 1) | 10 monet i 10 skrawków danego rodzaju |

Zadania wsi tak samo: czop do młyna złom 30 (albo 18 monet u Gniewosza, jak dziś), oś do wozu złom 20, koło złom 20, zbroja Gniewosza w linii rodziny złom 30 i ścinki 20. Nagrody z zadań, które dziś dają materiał, dają 10 skrawków za każdą sztukę (Anna po barwniku strzępy, Radosz odłamki stali, maruderzy okucia i strzępy).

### 4.1. „Dołóż ze swojego” zamiast sklepu z materiałami

Dziś Anna, Bartosz i Wojciech sprzedają gotowe sztuki. Po zmianie gotowy towar zostaje w warsztacie: przy ulepszeniu, gdy brakuje skrawków, pojawia się opcja **„Dołóż ze swojego”**. Rzemieślnik bierze monety za brakującą część. Zapas na dzień jest ten sam co dziś, tylko razy 10.

| Kto | Dokłada | Cena | Na dzień |
|---|---|---|---|
| Gniewosz | złom | 1 moneta za 2 | 40 |
| Gniewosz, po przyjeździe Wojciecha | okucia | 1 moneta za 1 | 10 |
| Anna | strzępy | 1 moneta za 2 | 40 |
| Bartosz | ścinki | 1 moneta za 2 | 40 |
| kowal grodowy | odłamki stali | 3 monety za 1 | 20 |

Kupiec Wojciech przestaje sprzedawać materiał na sztuki. Jego towar trafia do Gniewosza (stąd okucia po jego przyjeździe). Ceny dalej zależą od traktu (`Trakt68.cena`).

**Skup** jak dziś, w przeliczeniu: rzemieślnik daje 1 monetę za 5 skrawków (złom, strzępy, ścinki), za okucia 3 monety za 5, za odłamki 6 monet za 5.

---

## 5. Miejsce w sakwie

- Stos skrawków: **50**. Jedzenie i flaszki zostają po 5.
- Skrawki trafiają najpierw do juk, gdy koń stoi obok, potem do sakwy (jak dziś materiały).
- Pięć rodzajów skrawków to najwyżej 5 miejsc w jukach (16 albo 20 miejsc, zależnie od konia). Cały łup z bandy zmieści się w jednym, dwóch stosach.
- Całe rzeczy po zbójach dalej zajmują po jednym miejscu. To jest koszt noszenia ich do rzemieślnika.

---

## 6. Rachunek

**Jedna banda (3 zbójów)**: średnio 1–2 całe rzeczy i garść skrawków.

| Co robisz | Dostajesz | Miejsca |
|---|---|---|
| rozbierasz w polu | ok. 20–25 skrawków | 1–2 stosy, które i tak masz |
| niesiesz do rzemieślnika | ok. 30–40 skrawków, −2 do 4 monety | +1 do 2 miejsc do powrotu do wsi |

Jedno ulepszenie do poziomu 2 kosztuje 30–40 skrawków, czyli mniej więcej **jedną bandę noszoną do kowala albo półtorej rozbieranej w polu**. Tak było w `MISJE-WSI.md` (12: „jeden dobry wypad starcza na dopasowanie jednej cudzej rzeczy”), teraz tylko z wyborem.

**Cała wieś** (wszystkie zadania i walki, jak w `MISJE-WSI.md` 2.2): złom 100–140, ścinki 60–90, strzępy 50–70, okucia 20–30, odłamki 10, jeśli wszystko nosisz do rzemieślników. Przy rozbiórce w polu złomu wychodzi ok. 70–90. Starcza na broń, tarczę i ubiór na poziomie 2 oraz młyn i wóz, ale nie na wszystko naraz. Oddanie złomu na czop dalej coś kosztuje.

---

## 7. Co zmieni się w kodzie (po zgodzie)

Jeden krok, jedna wersja:

1. `items-v40.js`: pięć skrawków i skóra surowa w `MAT`, stos 50 dla skrawków, łup wrogów według tabeli 3.2, migracja zapisu: każda dawna sztuka razy 10 (skóra z polowań na skórę surową).
2. `materialy-v66.js`: tabela rozbiórki razy 10, przycisk **Rozbierz** w polu (karta rzeczy, okno łupu), „Dołóż ze swojego” zamiast sprzedaży sztuk, wyprawa skóry u Bartosza.
3. `kowal-v70.js`, `mlyn-v78.js`, `woz-v78.js`, `rodzina-v50.js`, `przyslugi-v54.js` i nagrody zadań (`barwnik`, `jama`, `stach`, `list`, `maruderzy`, `sznur`, `trakt`, `prolog`): liczby razy 10 i nowe nazwy w tekstach.
4. Ikony: pięć skrawków i skóra surowa. Ikony sztab, beli i zwoju skóry z PR 140 zostają przy opcji „Dołóż ze swojego” jako towar rzemieślnika. PR 140 powinien wejść wcześniej.

Prolog nic nie traci: „Stare graty” u Gniewosza dalej uczą rozbiórki, tylko wychodzi złom 20 i strzępy 10.

---

## 8. Pytania do Arka

1. **W polu 80% płótna i skóry, 50% metalu.** Tak, czy jedna liczba dla wszystkiego (np. 2/3)? Rekomendacja: tak jak w tabeli, bo hełmu nie rozbierzesz w lesie tak dobrze jak koszuli.
2. **Gotowych materiałów w sakwie nie ma wcale**, rzemieślnik dokłada za monety. Czy wolisz, żeby kupiec sprzedawał sztaby jako rzecz do niesienia (zajmuje miejsce, liczy się jak 10 skrawków)? Rekomendacja: bez sztab, mniej rzeczy w sakwie.
3. **Stos 50** dla skrawków. Pasuje?
4. **Skóra surowa** z polowań jako osobna rzecz, wyprawiana u Bartosza. Czy wystarczy, że zwierzę od razu daje ścinki? Rekomendacja: skóra surowa, bo prosiłeś o ikonę surowej skóry i tak jest bardziej życiowo.
5. **Nazwy**: Strzępy płótna, Ścinki skóry, Złom, Okucia mosiężne, Odłamki stali. Zmienić któreś?
6. **Kiedy**: po domknięciu prologu? Rekomendacja: tak, prolog najpierw, to jest jeden krok na później.

---

## 9. Uwagi Arka (26.12, do wprowadzenia po zebraniu wszystkich)

1. Ścinki skóry i skóra surowa to jedno: jeden rodzaj skóry, duży skrót. Zwierzę daje od razu ścinki, bez wyprawiania u Bartosza.
