# Oręż: pełna lista broni i tarcz (projekt, 22.12.2026)

Kod gry bez zmian. Poprawiony 22.12 po researchu (sekcja 9) i po decyzjach Arka (sekcja 8). Liczby są wstępne, do strojenia po pierwszych walkach.

**Ten dokument zastępuje sekcję 4 `design/EQ-GIERMEK.md`** („jeden miecz przez całą grę”). Z tamtego projektu zostają: cechy Siła i Koncentracja (sekcja 3), rzemieślnicy, biegłość z walki, parowanie jako rdzeń walki, łup jako materiał, schowek u księdza, pas. Zmienia się zasada łupu: znaleziony sprzęt **można założyć od razu**, ale jako „cudzy” (sekcja 1.4).

## 0. Ustalenia Arka z 22.12

1. Giermek ma **kilka broni do wyboru**, jedno- i dwuręcznych.
2. Przeciwnicy używają **podobnych broni**.
3. Kilka **nietypowych unikatów**: oręże wymyślone i przywiezione z innych stron świata.
4. Świat: środek Europy, coś jak Polska, **XII–XIV wiek**. Oręż wolno mieszać, to nasza przygoda, nie podręcznik.
5. **Wszyscy chodzą w podobnych strojach** (gracz, NPC, wrogowie). Na grafice postaci różnią się więc głównie orężem, tarczą i nakryciem głowy.
6. **Karta postaci**: giermek stoi przed drzewem, oręż jest oparty o pień, tarcza obok (wzór: obrazy Arka z toporem oraz z mieczem i tarczą). Broń i tarcza to osobne warstwy.
7. Ubiór giermka: tułów (klatka i ręce), buty (decydują o wyglądzie spodni), rękawice, głowa (hełmy, czapki, czepce, kaptury), 3 flaszki i 3 talizmany przy pasie (na grafice tylko symbolicznie).

---

## 1. Jak działa oręż (zasady)

### 1.1. Ile broni nosi giermek (decyzja Arka 22.12)
- **W ręku jedna broń główna**. Jednoręczna może iść z tarczą, przy dwuręcznej tarczy nie ma.
- **Jedna mała broń podręczna** przy pasie: nóż, puginał, proca albo toporek do rzucania (sekcja 2.5). Jak działa w walce: sekcja 1.5.
- **Łuk myśliwski** z polowania (`POLOWANIE.md`), na razie bez ulepszeń. Może kiedyś kilka rodzajów łuku.
- Nie ma broni zapasowej. Inne bronie wożą juki Chabra albo leżą w schowku u księdza Mateusza. Zmiana broni głównej w walce kosztuje turę (jak dziś w v44).

Gracz ma realny wybór (miecz z tarczą do parowania, topór dwuręczny na opancerzonych), ale nie żongluje dziesięcioma przedmiotami. Losowanie jakości i przydomków znika: każda broń danego rodzaju jest taka sama, różni się tylko poziomem (sekcja 1.4).

### 1.2. Rodzina broni i biegłość
Biegłość (0–5, z walki: trafienie 1 pkt, parowanie 2 pkt) liczy się **na rodzinę**, nie na sztukę (zatwierdzone). Przejście z kordu na miecz nie zeruje nauki.

| Rodzina | Bronie | Biegłość 5 daje |
|---|---|---|
| Krótkie | kord oraz podręczne: nóż, puginał, toporek | ripostę po parowaniu bez kosztu STA |
| Miecze | miecz, szabla, miecz półtoraręczny | ripostę po parowaniu (darmowy zwykły cios) |
| Topory | siekiera, czekan, topór brodaty, topór dwuręczny | ciężki cios rozbija tarczę wroga na całą walkę |
| Obuchowe | pałka, buława, nadziak, kiścień, cep bojowy, maczuga | ogłuszenie po ciężkim ciosie (wróg traci turę, 25%) |
| Drzewcowe | kij, włócznia, sulica, rohatyna, gizarma | zatrzymanie szarży: pierwszy cios zawsze przed wrogiem |
| Łuk | łuk myśliwski, łuk tatarski, proca | strzał tańszy o 5 STA |

### 1.3. Cechy broni
Każda broń ma: obrażenia (na poziomie 1, czyli na miarę), parowanie, koszt STA zwykłego ciosu, zasięg, wymóg Siły (S) albo Koncentracji (K) i jedną **właściwość**. Obrażenia w walce = broń + ½ S (jak w EQ-GIERMEK). Brak wymaganej cechy: −15% obrażeń i +1 STA kosztu ciosu za każdy brakujący punkt.

Właściwości (małe, czytelne, każda rodzina ma swoją):

| Właściwość | Działa |
|---|---|
| **Szybka** | zwykły cios tańszy o 2 STA |
| **Parująca** | parowanie broni liczy się podwójnie w obronie |
| **Rąbiąca** | ciężki cios obniża zastaw tarczy wroga o 10% do końca walki |
| **Miażdżąca** | ignoruje 30% pancerza (dobra na kolczugę i Brunona) |
| **Omija tarczę** | wróg nie paruje tarczą (cep, kiścień), sama słabo paruje |
| **Zasięg 2** | cios z dwóch pól (włócznia, jak dziś w kodzie) |
| **Hak** | ciężki cios ściąga jeźdźca albo przewraca: wróg traci turę (30%) |
| **Z konia** | +20% obrażeń w walce konnej i przy szarży Chabra |
| **Przebijająca** | pchnięcie w szczeliny zbroi: ignoruje 25% pancerza (sulica, puginał) |

### 1.4. Cudzy sprzęt, dopasowanie i poziomy (dla całego oręża i ubioru)
Pomysł Arka z 22.12: sprzęt po wrogach nie leży od razu jak ulał. Można go **założyć od razu**, ale działa słabiej, dopóki rzemieślnik go nie dopasuje. Dotyczy broni, tarcz, ubioru, nakryć głowy, rękawic i butów.

**Nazwa: „cudzy”** (miecz cudzy, cudza skórznia). Proste, po polsku, mówi wszystko: to jeszcze nie twoje. Inne możliwości: „nie na miarę”, „luźny”, „niedopasowany”.

| Poziom | Poświata w EQ | Statystyki | Kto robi | Koszt (wstępnie) |
|---|---|---|---|---|
| 0 **cudzy** (zatwierdzone, −20%) | szara | −20% wszystkich bonusów (w dół), co najmniej −1 do głównej cechy | — (prosto z łupu) | — |
| 1 **na miarę** | zielona | pełne, jak w tabelach | każdy rzemieślnik: kowal (broń, tarcza, hełm), szewc albo krawiec (ubiór, buty, rękawice) | broń 5 monet, ubiór 10 monet + 1 skóra |
| 2 | niebieska | broń +1 obr. i +1% parowania; ubiór i reszta wg EQ-GIERMEK | Gniewosz i wiejscy rzemieślnicy | 15 monet + 2 złomu (albo skóry) |
| 3 | żółta | broń +2 obr., +2% parowania, cios −1 STA | tylko kowal grodowy albo mistrz płatnerz (nie u prostego kowala, zatwierdzone) | 50 monet + 2 stali |
| unikat | fioletowa | stałe, bez poziomów | dopasowanie u grodowego albo mistrza, jeśli zdobyty po wrogu | 30 monet + materiał rzadki |

- **Dlaczego 20%, nie 10%.** Liczby są małe, więc 10% znika po zaokrągleniu (miecz 3–6 dalej bije 3–5 albo 3–6). Przy 20% widać różnicę (miecz 2–5, parowanie 5% → 4%), a dopasowanie daje odczuwalne +25%. Więcej niż 20% zniechęcałoby do zakładania łupu w ogóle.
- Kupione u rzemieślnika i startowe (nóż, kij) są od razu **na miarę**.
- Poziom widać tylko po **poświacie tła ikony w EQ** i w nazwie („Topór brodaty, poziom 2”). **Grafika broni się nie zmienia** (zatwierdzone). Kolory poświaty przez zmienne `--rar0…--rar4` z `theme.css` (mają już jasną i ciemną wartość; trzeba je przestawić na szary, zielony, niebieski, żółty, fioletowy).
- Dawne „przekuwanie I–IV” z pierwszej wersji tego dokumentu i drabinka I–V z EQ-GIERMEK znikają: jest jedna skala 0–3 dla wszystkiego.

Wybór lekki/ciężki robi się **wyborem broni**, a poziomy tylko ją wzmacniają.

### 1.5. Broń podręczna w walce turowej: „okazja” (zatwierdzone 22.12)
Pytanie Arka: jak użyć małej broni jako dodatkowej akcji i z jakiej racji. Zasada okazji zatwierdzona; mechanika walki będzie jeszcze dopracowywana.

Podręczne dzielą się na **dystansowe** (proca, toporek: okazja otwarcia) i **w zwarciu** (nóż, puginał: odsłona, unik, dobicie).

**Zasada okazji.** Podręczna nie kosztuje tury tylko w chwili, którą główna broń i tak by zmarnowała. Takie chwile są trzy:

| Okazja | Kiedy | Czym | Uzasadnienie w świecie |
|---|---|---|---|
| **Otwarcie** | pierwsza tura walki, gdy wróg jest 2 pola dalej lub więcej | proca, toporek | wróg dopiero nadbiega, główna broń go nie sięga, a ręka zdąży rzucić |
| **Odsłona** | zaraz po udanym parowaniu | nóż, puginał | wróg po chybionym ciosie jest za blisko i odkryty: krótkie pchnięcie spod tarczy albo zza głowni |
| **Unik** | wróg chybił, bo giermek zrobił unik (unik z Koncentracji, EQ-GIERMEK sekcja 3) | nóż, puginał | wróg przeleciał obok i jest odwrócony bokiem: kontratak ze **zdwojoną siłą** (pomysł Arka) |
| **Dobicie** | wróg ogłuszony albo przewrócony (hak, obuch) | puginał, nóż | leżącego dźga się krótkim ostrzem w szczelinę, nie mieczem (stąd mizerykordia) |

- **Raz na walkę.**
- Kosztuje **STA** (nóż 3, puginał 4, proca i toporek 5), więc zmęczony giermek z okazji nie skorzysta.
- **Poza okazją** podręczną można użyć jak zwykłej akcji, za całą turę (np. proca w uciekającego).
- Toporek po rzucie leży na polu walki, wraca do pasa po walce. Proca strzela kamieniami (bez zapasu, jak łuk bez strzał).
- **Monit**: gdy pojawia się okazja, gra przypomina o niej (podświetlony przycisk podręcznej broni i krótki napis w kronice walki, np. „Wróg chybił! Okazja: nóż”). Po wykorzystaniu przycisk gaśnie do końca walki.

Inne możliwości, gorsze: (B) zawsze za turę, wtedy nikt jej nie użyje; (C) darmowa co turę za STA, wtedy zamienia się w drugi atak i psuje balans.

---

## 2. Bronie zwykłe

Liczby: obrażenia na poziomie 1 (na miarę) (start S 4 dodaje 2), parowanie broni, koszt STA zwykłego ciosu (dziś 6). Długość podana do grafiki (sekcja 6).

### 2.1. Jednoręczne (można z tarczą)

| # | Broń | Rodzina | Obr. | Parow. | STA | Wymóg | Właściwość | Rola | Długość | Pochodzenie | Kto używa |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | **Kord** | krótkie | 2–5 | +3% | 4 | K 4 | szybka | lekka, tania, broń sług | 70 cm | jednosieczny, prosty albo lekko wygięty, rękojeść z okładzinami jak u noża; w Polsce od XIII w., szczyt w XIV w. Broń uboższych: chłopów, mieszczan, rzemieślników, piechoty i **sług rycerskich**, nie rycerzy | gracz (wybór po prologu), Oskrzydlający, mieszczanie, słudzy |
| 2 | **Miecz** (rycerski) | miecze | 3–6 | +5% | 6 | S 4, K 4 | parująca | do wszystkiego | 95 cm | zachodni, typ rycerski XII–XIII w. | gracz, rycerze, Krzyżacy, straż |
| 3 | **Szabla** | miecze | 3–6 | +4% | 5 | K 6 | z konia | szermierz konny | 90 cm | ze wschodu: Ruś, Węgry, Tatarzy | gracz (od kupca ze wschodu), Tatarzy |
| 4 | **Siekiera** | topory | 3–6 | 0% | 6 | S 4 | rąbiąca | chłopska moc | 70 cm | wszędzie | gracz, Leśny napastnik, drwale |
| 5 | **Czekan** | topory | 3–5 | +2% | 5 | K 5 | rąbiąca + hak | lekki topór z obuchem | 75 cm | polsko-ruski, wojownicy konni | gracz, rozbójnicy konni |
| 6 | **Topór brodaty** | topory | 4–7 | +1% | 7 | S 6 | rąbiąca + hak | cięższy, ściąga tarczę | 85 cm | słowiańsko-skandynawski | gracz, zbóje leśni |
| 7 | **Pałka** (okuta) | obuchowe | 2–5 | 0% | 6 | — | miażdżąca | start zbójów | 70 cm | wszędzie | Leśny napastnik, chłopi |
| 8 | **Buława** (kolczasta) | obuchowe | 4–6 | +1% | 7 | S 6 | miażdżąca | na pancerz | 70 cm | żelazna głowica z kolcami (w XII–XIII w. najczęściej prostokątnymi) albo gwiaździsta, znaleziska m.in. z Kłodnicy; buzdygan to nazwa ludowa (późniejsza, węgierska) | gracz, Zbójca kościelny, straż grodowa |
| 9 | **Nadziak** (młot z dziobem) | obuchowe | 4–7 | 0% | 7 | S 7 | miażdżąca + hak | przebija hełmy | 75 cm | późny, XIV w. (świadomy skrót) | gracz, rycerze-rabusie |
| 10 | **Kiścień** (bijak na rzemieniu) | obuchowe | 3–6 | −2% | 6 | K 5 | omija tarczę | przeciw tarczownikom | 60 cm + rzemień | ruski, niszowy: w Polsce kilkanaście znalezisk, głównie wschodnie pogranicze (wyjątek: Gietrzwałd na Warmii) | gracz, Tatarzy, kupieccy strażnicy |
| 11 | **Włócznia** | drzewcowe | 3–6 | +2% | 7 | S 5 | zasięg 2 | trzyma wroga z dala | 220 cm | wszędzie, podstawowa broń wojów | gracz, Włócznik, straż |
| 12 | **Sulica** | drzewcowe | 3–5 | +1% | 6 | K 5 | przebijająca | szybkie pchnięcia z bliska | 150 cm | lekka włócznia bałtyjska (XII–XVI w.: Prusy, Litwa, Ruś, Polska), krótkie drzewce, długi wąski grot. Raczej do walki niż do rzutu | gracz, Jaćwingowie, myśliwi |

### 2.2. Dwuręczne (bez tarczy)

| # | Broń | Rodzina | Obr. | Parow. | STA | Wymóg | Właściwość | Rola | Długość | Pochodzenie | Kto używa |
|---|---|---|---|---|---|---|---|---|---|---|---|
| 13 | **Kij** (okuty, podróżny) | drzewcowe | 2–4 | +6% | 4 | K 4 | parująca | najlepsze parowanie na start | 180 cm | pielgrzymi i wędrowcy | gracz, pielgrzymi, mnisi |
| 14 | **Miecz półtoraręczny** | miecze | 5–9 | +5% | 8 | S 6, K 6 | parująca | najlepszy pośrodku | 120 cm | XIV w., „miecz długi” | gracz, rycerze, komtur |
| 15 | **Topór dwuręczny** | topory | 7–11 | −2% | 10 | S 8 | rąbiąca | rozbija tarcze i obronę | 140 cm | duński, Waregowie, Pomorze | gracz, zbóje-siłacze |
| 16 | **Rohatyna** | drzewcowe | 5–8 | +2% | 9 | S 7 | zasięg 2 | na dzika i na szarżę | 200 cm | polska, z poprzeczką pod grotem | gracz (od łowczego Bartosza), myśliwi |
| 17 | **Gizarma** | drzewcowe | 5–8 | +1% | 9 | S 6, K 5 | zasięg 2 + hak | ściąga jeźdźców | 220 cm | piechota miejska XIII–XIV w. | straż miejska, gracz |
| 18 | **Cep bojowy** | obuchowe | 6–10 | −3% | 9 | S 7 | omija tarczę + miażdżąca | chłopska moc | 170 cm | okuty cep; w Polsce słabo poświadczony (ikonografia, analogie z Czech i Litwy), u nas świadomie jako broń chłopów | chłopi w buncie, gracz |
| 19 | **Maczuga** (dwuręczna, okuta) | obuchowe | 7–12 | −2% | 10 | S 9 | miażdżąca | siłacz, wolna | 110 cm | wszędzie | zbóje-osiłki, gracz |

Kusza jest **tylko u wrogów** (zatwierdzone; kusznicy miejscy, rycerze-rabusie). Gracz ma łuk bez strzał (`POLOWANIE.md`), a kusza potrzebuje bełtów.

### 2.3. Łuk (z `POLOWANIE.md`)

| Broń | Obr. | Koszt | Skąd | Uwagi |
|---|---|---|---|---|
| **Łuk myśliwski** (prosty, cisowy) | zależy od STA: pełna 100%, niska 40% | strzał ok. 30–35% paska STA | łowczy Bartosz, zadanie „Nauka łowiectwa” | bez strzał, premia za pierwszy strzał z ukrycia, biegłość „łuk” wspólna z poziomem polowania |

Łuk na karcie postaci **wisi na sęku pnia**, nie opiera się o drzewo (osobna warstwa, sekcja 6), więc nie walczy o miejsce z bronią główną. Na razie bez ulepszeń (decyzja Arka).

### 2.4. Broń podręczna (przy pasie)

| Broń | Rodzina | Obr. | STA | Wymóg | Okazja (1.5) | Właściwość | Skąd | Kto używa |
|---|---|---|---|---|---|---|---|---|
| **Nóż** | krótkie | 1–3 | 3 | — | odsłona, dobicie | — | **start** (biedny giermek) | wszyscy |
| **Puginał** | krótkie | 2–4 | 4 | K 5 | odsłona, dobicie (+50%) | przebijająca | kowal grodowy, rycerze-rabusie | gracz, rycerze, Krzyżacy |
| **Proca** | łuk | 2–4 (+½ K zamiast ½ S) | 5 | K 4 | otwarcie | — | pastuch, łowczy Bartosz | gracz, pastuchy, chłopi |
| **Toporek** (do rzucania) | krótkie | 3–5 | 5 | S 5 | otwarcie | rąbiąca | kowal, łup | gracz, zbóje leśni |

Podręczna też ma poziomy 0–3, ale tylko dwa obrazy na start (nóż, proca).

### 2.5. Dobór i role (skrót)
- **Szermierz (K)**: kord, miecz, szabla, czekan, kij, sulica. Mało STA, dużo parowania.
- **Siłacz (S)**: topór brodaty, buława, nadziak, topór dwuręczny, maczuga, cep, rohatyna. Wolne, kosztowne, rozbijają obronę i pancerz.
- **Pośrodku**: miecz, miecz półtoraręczny, włócznia, gizarma.

Układ jest celowo „kamień–papier–nożyce”: tarczownika łamie kiścień, cep albo topór; opancerzonego buława, nadziak albo maczuga; szarżę i dzika włócznia albo rohatyna; szybkiego zbója parujący miecz albo kij.

---

## 3. Tarcze

| Tarcza | Ręka | Parow. | Zastaw | Wymóg | Właściwość | Pochodzenie | Kto używa |
|---|---|---|---|---|---|---|---|
| **Puklerz** (mały, pięściowy) | lewa | +4% | +2% | K 5 | po parowaniu odpowiedź +10% | z miast, szermierze | gracz, mieszczanie, rycerze-rabusie |
| **Tarcza okrągła** (drewno, umbo) | lewa | +6% | +8% | — | — (tania, start po prologu) | słowiańska, wszędzie | gracz, zbóje, chłopi |
| **Tarcza migdałowa** (długa) | lewa | +7% | +12% | S 6 | osłania nogi: włócznia wroga −20% | XII w., Normanowie, rycerze | straż, starsi rycerze, gracz |
| **Tarcza trójkątna** (herbowa) | lewa | +8% | +10% | S 5 | z konia: także w walce konnej | XIII–XIV w. | rycerze, Krzyżacy, gracz |
| **Pawęż** (wielka, stojąca) | — | — | +25% | S 8 | kusznik chowa się za nią; gracz jej nie nosi | XIV w., kusznicy | tylko wrogowie |

Tarcze mają te same poziomy 0–3 co broń (sekcja 1.4): poziom 2 i 3 to obicie skórą i okucie żelazem, +2% parowania i +3% zastawu na poziom. Grafika się nie zmienia, tylko poświata w EQ.

Unikatowe tarcze w sekcji 5.

---

## 4. Kto czego używa (wrogowie i NPC)

Wszyscy chodzą w podobnych strojach, więc **typ wroga pokazuje broń, tarcza i nakrycie głowy**. Dzisiejsze typy (`TYPES` w `init-01.js`, `TYPE39`) i propozycja nowych:

**Wszyscy nowi wrogowie wchodzą** (decyzja Arka 22.12), odkrywani razem z fabułą. Grafiki: paczki z sekcji 6.5.

| Wróg | Broń | Tarcza | Głowa | Uwagi |
|---|---|---|---|---|
| Leśny napastnik (0) | pałka albo siekiera | — | goła głowa, kaptur | jak dziś, siekiera jako druga odmiana |
| Oskrzydlający (1) | kord | puklerz | czapka | dziś „krótki miecz”, zmiana nazwy na kord |
| Włócznik (2) | włócznia | tarcza okrągła | czepiec | jak dziś |
| Zbójca kościelny (4) | buława (buzdygan) | — | kaptur | jak dziś, nazwa „buzdygan” może zostać |
| Brunon Żelazny (5) | **Maul Brunona** | — | — | unikat |
| *nowy* Zbój-osiłek | topór dwuręczny albo maczuga | — | czepiec | ciężki, wolny, łup: złom |
| *nowy* Kusznik (straż kupiecka, rabusie) | kusza + kord | pawęż | kapalin | strzela z daleka, zbliżony walczy kordem |
| *nowy* Strażnik grodu/traktu (6) | włócznia albo gizarma | tarcza migdałowa | hełm z nosalem | dziś tylko w rozmowie; wróg, jeśli gracz narozrabia |
| *nowy* Rycerz-rabuś | miecz półtoraręczny albo nadziak | tarcza trójkątna | hełm | mini-boss, rycerz, który zszedł na złą drogę |
| *nowy* Tatar (zwiadowca) | szabla albo włócznia + łuk refleksyjny | okrągła drewniana obciągnięta skórą | futrzana czapka albo hełm stożkowy | rzadki, z kresów; z niego Szabla Kipczaka |
| *nowy* Brat zakonny (Krzyżak) | miecz, puginał | tarcza trójkątna z krzyżem | hełm stożkowy, garnczkowy albo „psi pysk” (od poł. XIV w.) | później w fabule; z komtura Miecz komtura |
| *nowy* Chłop w buncie | cep bojowy, kij albo widły (jak kij) | — | goła głowa | może być też sprzymierzeńcem |
| Wilk, dzik, niedźwiedź | — | — | — | bez zmian |

NPC we wsi noszą narzędzia jako broń w scenach: Gniewosz (młot kowalski = wygląd maczugi), Bartosz (rohatyna, łuk), drwal (siekiera), Mateusz (Buzdygan Proboszcza, schowany). Nie trzeba do nich nowych grafik, poza rohatyną.

---

## 5. Unikaty

Zawsze jeden egzemplarz, bez poziomów (fioletowa poświata), duże bonusy i wyraźny wygląd. Zdobyty po wrogu jest najpierw cudzy (sekcja 1.4). Trzy pierwsze są już w grze (`UNIQ` w `items-v40.js`, `rycerz-v47.js`). **Wszystkie wchodzą do gry** (decyzja Arka 22.12), miejsce w fabule dostaną przy jej rozwijaniu.

| # | Unikat | Typ | Ręce | Wymóg | Moc (wstępnie) | Skąd i fabuła |
|---|---|---|---|---|---|---|
| U1 | **Miecz Pana Dobromira** | miecz | 1 | S 6, K 6 | obr. 6–9, parowanie +8%, po parowaniu +3 STA | Część rzeczy po panu (Rynsztunek Dobromira: miecz, tarcza, hełm, napierśnik) jadących w jukach od prologu. Giermek bierze go do ręki, gdy dorośnie (wymóg), a Gniewosz go poznaje (`rodzina-v50.js`). Błękitny klejnot w głowicy. |
| U2 | **Maul Brunona** | młot dwuręczny | 2 | S 10 | obr. 10–15, miażdżąca, ogłuszenie 25% po każdym ciężkim ciosie, ciosy −4 STA dla gracza | Po pokonaniu Brunona. Czarne żelazo. Można też oddać Gniewoszowi jako rzadki materiał (EQ-GIERMEK). |
| U3 | **Buzdygan Proboszcza** | buława | 1 | S 5 | obr. 4–7, miażdżąca, +2 życia za każde trafienie, podwójnie na „bezbożnych” (zbójcy kościelni) | Nagroda od księdza Mateusza za kielich. Złoty, z krzyżem. |
| U4 | **Szabla Kipczaka** | szabla | 1 | K 7 | obr. 4–7, z konia, krwawienie (−2 życia na turę, 3 tury) | Ze wschodu. Tatarski zwiadowca na kresach albo kupiec z Rusi za zadanie. Kipczacy (Połowcy) służyli w ordzie. |
| U5 | **Topór Warega** | topór dwuręczny | 2 | S 8 | obr. 9–13, rąbiąca: każdy ciężki cios zdejmuje tarczę na całą walkę | Z Pomorza i Bałtyku. Kurhan nad jeziorem albo stary przewoźnik, który był najemnikiem. Runy na ostrzu. |
| U6 | **Miecz komtura** | miecz | 1 | S 6, K 5 | obr. 6–9, pchnięcie ignoruje 50% pancerza, parowanie +5% | Z północy, od Zakonu. To nie osobny wzór, tylko zwykły miecz rycerski konkretnego komtura: bogato zdobiony, z głownią zwężającą się ku sztychowi (do pchnięć, moda od poł. XIV w.), czarny krzyż na głowicy. Komtur zabłąkanej komturii albo pojedynek o honor. |
| U7 | **Miecz pielgrzyma z Damaszku** | miecz | 1 | K 6 | obr. 5–8, parowanie +10%, nigdy się nie tępi (+1 obr. w długiej walce od 5. tury) | Z Ziemi Świętej. Stary krzyżowiec umiera w gospodzie albo przy grobie świętego. Wzorzysta stal. |
| U8 | **Sulica Jaćwinga** | sulica | 1 | K 6 | obr. 4–7, przebijająca: pierwszy cios w walce ignoruje cały pancerz, unik +3% | Z pogańskich puszcz. Jaćwingowie składali wojownikom do grobów broń, więc to sulica z rozkopanego jaćwieskiego kurhanu, bez boga i bez magii. Pióra i rzemyki na drzewcu. |
| U9 | **Topór Peruna** | czekan (toporek z obuchem) | 1 | S 5, K 5 | obr. 5–8, rąbiąca, 20% „gromu”: ogłusza wroga na turę | Wymyślony, ale na prawdziwym micie: topór i młot to atrybuty Peruna (u Prusów i Litwinów Perkuna), jego drzewem był dąb. Toporek z dębowym toporzyskiem, zakopany pod starym dębem w dawnym gaju. Ksiądz Mateusz będzie krzywo patrzył. |
| U10 | **Kosa Mory** | kosa bojowa (sztorc) | 2 | S 6, K 6 | obr. 7–11, zasięg 2, zamach trafia wszystkich wokoło, zabójstwo +5 życia | **Jawnie wymyślona baśń.** Kosa nie jest atrybutem żadnego słowiańskiego bóstwa; w folklorze to narzędzie i znak śmierci, a mora (zmora) to nocny upiór, nie bogini. Upiorna kosa z pola, na którym pochowano zarazę. Kosa bojowa to też anachronizm (później niż XIV w.). |
| U11 | **Łuk tatarski** (refleksyjny) | łuk | — | K 6 | strzał tańszy o 10 STA, obrażenia przy niskiej STA nie spadają poniżej 60% | Od tego samego Tatara co szabla albo od Bartosza za trofeum z polowania. |

Tarcze unikatowe:

| # | Tarcza | Moc | Skąd |
|---|---|---|---|
| UT1 | **Tarcza Rodu Dobromira** (trójkątna, błękit i złote pole) | parowanie +10%, zastaw +12%, życie +8 | z juk, razem z barwami rodu (pytanie 11 w EQ-GIERMEK) |
| UT2 | **Tarcza stepowa** (okrągła, drewniana, obciągnięta surową skórą, malowana) | parowanie +8%, bez wymogu, nie męczy (−1 STA kosztu ciosu) | ze wschodu, razem z Szablą Kipczaka albo osobno. Nazwa „kałkan” odpada: to tarcza z XVII w., a Mongołowie w 1241 r. mieli okrągłe albo trójkątne tarcze drewniane obciągnięte skórą |

Unikatów jest jedenaście broni i dwie tarcze. Pojawiają się z rozwojem fabuły, część w zadaniach pobocznych, więc nie każdy gracz zdobędzie wszystkie.

---

## 6. Wymagania dla grafik

### 6.1. Karta postaci: drzewo i oparty oręż
Wzór: dwa obrazy Arka z 22.12 (giermek w tunice przed drzewem; topór dwuręczny oparty o pień; miecz i tarcza oparte o pień). Rzeczy wspólne dla **każdej** grafiki broni:

1. **Jedna scena, jedno płótno.** Ta sama wielkość obrazu, to samo drzewo i ten sam giermek co we wzorze. Broń jest generowana na tej scenie, a potem ta sama scena z wszystkim poza bronią zamalowanym na jednolity róż **#FF00FF** (metoda z `design/giermek/`, `wytnij_bron.py`).
2. **Stały punkt oparcia.** Dolny koniec broni stoi na ziemi w jednej strefie po prawej stronie pnia (tam, gdzie we wzorze stoją topór i miecz). Górny koniec dotyka kory. Kąt odchylenia od pionu ok. 10–15°, zawsze w tę samą stronę.
3. **Skala z prawdziwej długości.** Giermek (ok. 170 cm) zajmuje na wzorze ok. 70% wysokości obrazu. Broń ma długość z tabel w sekcji 2 w tej samej skali (np. miecz 95 cm ≈ 56% wzrostu giermka, włócznia 220 cm wyższa od niego).
4. **Wszystkie bronie główne opierają się o pień** (decyzja Arka), w trzech grupach długości (w grupie ta sama poza):
   - **Krótkie (do 75 cm)**: kord, siekiera, czekan, pałka, buława, nadziak, kiścień: oparte nisko, dolny koniec przy korzeniu.
   - **Średnie (85–140 cm)**: miecz, szabla, topór brodaty, miecz półtoraręczny, topór dwuręczny, maczuga: oparte jak we wzorze.
   - **Długie (150 cm i więcej)**: sulica, kij, cep, rohatyna, włócznia, gizarma: oparte bardziej pionowo, **grot w koronie drzewa**. Liście nad grotem to osobna warstwa „korona” nad bronią, więc długa broń może ginąć w liściach bez przycinania.
   - **Podręczna** (nóż, puginał, toporek) jest **wbita w pień** na wysokości pasa giermka, w stałym miejscu. Proca wisi na sęku obok łuku.
5. **Głowica, ostrze, grot na górze czy na dole.** Miecze, szable, noże: rękojeść u góry, sztych w ziemi (jak we wzorze). Topory, buławy, młoty, maczugi: głowa na ziemi, trzon o pień (jak topór we wzorze). Drzewcowe: grot u góry.
6. **Tarcza** stoi na prawo od broni, oparta o pień albo o broń, i **zasłania dolną część broni** (jak we wzorze). Kolejność warstw: tło i pień → podręczna → broń → tarcza → korona → giermek. Przy broni dwuręcznej tarczy nie ma (decyzja Arka). Puklerz jest mały, więc wisi na rękojeści broni albo leży na korzeniu.
7. **Łuk** wisi na sęku pnia nad bronią, osobna warstwa, zawsze w tym samym miejscu.
8. **Broń bez rąk.** Na karcie nie ma palców ani dłoni na broni, więc nie trzeba warstw palców (inaczej niż w pozie „broń w dłoni” z 21.12).
9. **Styl**: ten sam rozmiar piksela co postać i drzewo, twarde krawędzie, bez rozmycia, ten sam kierunek światła (z lewej góry), ciemny obrys jak u pnia. Materiały: ciemne żelazo, brązowe drewno, rzemień. Bez złota poza unikatami.
10. **Unikaty muszą być rozpoznawalne w miniaturze**: jeden wyraźny znak (klejnot Dobromira, czarne żelazo maula, złoty krzyż buzdyganu, czarny krzyż komtura, runy Warega, wzorzysta stal, pióra na sulicy, znak pioruna na dębowym toporzysku, blada kosa).

### 6.2. Jedna grafika, trzy zastosowania
Ten sam wycięty obraz broni (warstwa z różu) służy jako:
- warstwa na karcie postaci,
- **ikona w oknie EQ** (zmniejszona, ten sam obraz, bez obrotu),
- ikona w **łupie**: broń zdjęta z wroga pokazuje się już jako nasza grafika EQ (szara, cudza), nawet jeśli wróg na swojej grafice ma ją narysowaną trochę inaczej (sekcja 6.5).

### 6.3. Mini ludzik na mapie (chibi)
Mapa się nie zmienia. W mini ludziku (ok. 12×17 px) broń to **plama**, a skoro stroje są podobne, rodziny muszą się różnić sylwetką:

| Rodzina | Sylwetka w chibi |
|---|---|
| Krótkie | 2–3 px przy dłoni |
| Miecze | prosta kreska 5–6 px, jasna |
| Topory | kreska + plama z jednej strony na końcu |
| Obuchowe | kreska + kulka na końcu (cep i kiścień: kulka odsunięta) |
| Drzewcowe | kreska wyższa niż postać, grot jasny |
| Tarcze | plama koloru na lewym boku (okrągła, długa, trójkątna) |

Do generatora `chibi.js` wystarczy parametr rodziny i długości, nie po jednym rysunku na broń.

### 6.4. Ile obrazów
| Grupa | Sztuk | Na start gry |
|---|---|---|
| Bronie główne | 19 | 6: kij (start), pałka, kord, siekiera, włócznia (wybór po prologu), miecz (Gniewosz) |
| Podręczne | 4 | 2: nóż (start), proca |
| Tarcze zwykłe | 4 + pawęż (tylko u wrogów) | 1: okrągła |
| Łuki | 2 | 1: myśliwski |
| Unikaty broni | 11 | 3: Miecz Dobromira, Maul Brunona, Buzdygan Proboszcza |
| Unikaty tarcz | 2 | 1: Tarcza Rodu |
| **Razem (karta i EQ)** | **42** | **14** |

Kusza i pawęż są tylko w paczkach wrogów (6.5), bez osobnej grafiki EQ.

### 6.5. Wrogowie: paczki grafik z bronią w ręku
Decyzja Arka 22.12: wrogów nie da się losować z części, bo każdą trzeba narysować. Zamiast tego **paczki po 20–30 gotowych postaci jednego rodzaju**, każda z bronią w ręku. Gra losuje z paczki jedną postać, jak dziś losuje wygląd zboja z ziarna (`bandit(seed)`). Broń wroga ma tylko **przypominać** grafikę EQ: w łupie pokazuje się już nasza grafika EQ tej broni.

**Jak robimy paczkę:**
1. Arkusz z generatora: 6 postaci (3×2) na jednolitym różu #FF00FF, ta sama poza, skala i styl co giermek na karcie. Paczka 24 = 4 arkusze.
2. Wycięcie z różu (jak `wytnij_bron.py`), każda postać do osobnej komórki tej samej wielkości, stopy na jednej linii.
3. Odrzut tego, co się nie udało (zła broń, zła poza), dogenerowanie.
4. Na mapie wróg nadal jest mini ludzikiem chibi z kodu (broń jako plama rodziny, 6.3), paczka dotyczy karty wroga i okna walki.

**Plan paczek** (kolejność = priorytet; pierwsze cztery to wrogowie, którzy już są w grze):

| # | Paczka | Broń w prawej ręce | Lewa ręka | Nakrycia głowy | Sztuk |
|---|---|---|---|---|---|
| P1 | Leśni napastnicy | pałka okuta (połowa), siekiera (połowa) | pusta | goła głowa, kaptur | 24 |
| P2 | Zbójcy kościelni | buława kolczasta | pusta | kaptur mnisi, goła głowa z tonsurą | 20 |
| P3 | Oskrzydlający | kord | puklerz | czapka filcowa | 20 |
| P4 | Włócznicy | włócznia | tarcza okrągła | czepiec, goła głowa | 20 |
| P5 | Zbóje-osiłki | topór dwuręczny (połowa), maczuga (połowa), oburącz | — | czepiec, goła głowa | 20 |
| P6 | Chłopi w buncie | cep bojowy, kij, widły | pusta | słomkowy kapelusz, goła głowa | 24 |
| P7 | Kusznicy | kusza | kord u pasa, pawęż na plecach | kapalin | 20 |
| P8 | Strażnicy traktu i grodu | włócznia albo gizarma | tarcza migdałowa | hełm z nosalem | 20 |
| P9 | Tatarzy | szabla albo włócznia, łuk przy siodle | okrągła tarcza obciągnięta skórą | futrzana czapka, hełm stożkowy | 20 |
| P10 | Bracia zakonni | miecz | tarcza trójkątna z czarnym krzyżem | hełm stożkowy, garnczkowy | 15 |
| P11 | Rycerze-rabusie | miecz półtoraręczny albo nadziak | tarcza trójkątna z zatartym herbem | hełm z przyłbicą „psi pysk” | 10 |

| P12 | Banda kobieca („Wilczyce”, nazwa robocza) | kord, sulica, proca, łuk (mieszane) | puklerz albo pusta | chusta, kaptur, warkocze | 20 |

Razem ok. 233 postacie. Postacie nazwane (Brunon, komtur, Tatar z Szablą Kipczaka) robimy pojedynczo, nie w paczkach. **Kobiety: ok. 20% w paczkach P1–P9** (decyzja Arka; w arkuszu 6 postaci to 1, w co piątym arkuszu 2), w P10–P11 bez kobiet. **P12** to osobna banda złożona tylko z kobiet (pomysł Arka), do wplecenia w fabułę.

**Wzór promptu** (po angielsku, jak poprzednie; w nawiasach kwadratowych dane z tabeli):

> Pixel-art character sheet on a flat, solid magenta background (#FF00FF) with nothing else on it. Six full-body characters in a 3×2 grid, evenly spaced, not overlapping, all at the same scale. Every character has the same pose: standing, front view turned slightly (three-quarter), feet slightly apart, the weapon held in the right hand and lowered at the side[, a shield on the left forearm]. Same pixel size, proportions and art style as the attached reference image (the squire standing in front of a tree). Setting: Central Europe, 13th–14th century, poor outlaws and commoners. All six wear similar plain clothes: a knee-length tunic in muted colors (brown, grey, dull green, faded blue, undyed linen), dark trousers, worn leather boots, a simple belt. Vary only: age (20 to 60), body build (thin, stocky, fat), face, hair, beard, skin tone and the color of the tunic[; one of the six is a woman]. Weapon for all six: [WEAPON, described in one sentence: e.g. "a short wooden club bound with iron bands"]. Headgear, mixed: [HEADGEAR]. No text, no labels, no ground, no shadows on the background. Hard pixel edges, no anti-aliasing, no blur.

Do każdej broni jedno stałe zdanie opisu, żeby wszystkie arkusze paczki miały tę samą broń (np. kord: „a short single-edged chopping sword with a plain wooden grip riveted to the tang”, buława: „a short iron mace with a head of square spikes”).

---

## 7. Porównanie z dzisiejszymi 11 broniami (`items-v40.js`)

| Dziś (`CAT.weapon`) | Co dalej |
|---|---|
| `staff` Kij podróżny (jednoręczny) | **zostaje jako Kij**, ale **dwuręczny** i najlepiej parujący na start |
| `dagger` Puginał | **zostaje jako broń podręczna**, wymóg K zamiast S |
| `club` Pałka | **zostaje**, właściwość miażdżąca |
| `hatchet` Siekiera | **zostaje**, właściwość rąbiąca |
| `short` Krótki miecz | **zmiana nazwy na Kord** (pasuje do epoki i do typu Oskrzydlającego) |
| `sword` Miecz rycerski | **zostaje jako Miecz** |
| `spear` Włócznia (zasięg 2) | **zostaje** bez zmian zasady |
| `mace` Buzdygan | **zmiana nazwy na Buławę** (buzdygan jako nazwa ludowa i w unikacie proboszcza) |
| `axe` Topór bojowy (jednoręczny) | **zmiana na Topór brodaty** (+ hak) |
| `hammer` Młot bojowy | **zmiana na Nadziak** (młot z dziobem, przebija hełmy) |
| `great` Miecz dwuręczny | **zmiana na Miecz półtoraręczny** (prawdziwe miecze dwuręczne to XV–XVI w.) |
| — | **nowe**: nóż i proca (podręczne), szabla, czekan, kiścień, sulica, topór dwuręczny, rohatyna, gizarma, cep bojowy, maczuga, łuk; tarcza migdałowa, trójkątna (zamiast „herbowej” i „wędrownej”), pawęż; 8 nowych unikatów i Tarcza stepowa |

Znika z broni: losowa jakość (zużyty/dobry/mistrzowski), przydomki (Wilka, Dzika…), stopnie rzadkości 0–3 (kolory rzadkości stają się kolorami poziomu 0–3), poziom jako blokada. Zostaje wymóg cechy (teraz S albo K). Zapis gracza trzeba przenieść (migracja jak `upgradeState41`): każda stara broń zamienia się na odpowiednik z kolumny „Co dalej” na poziomie 1, na miarę (mistrzowska na 2).

---

## 8. Decyzje Arka (22.12) i co zostało otwarte

| # | Pytanie | Decyzja |
|---|---|---|
| 1 | Ile broni naraz | jedna w ręku (z tarczą, jeśli jednoręczna) + mała podręczna + łuk myśliwski bez ulepszeń (1.1, 1.5) |
| 2 | Poziomy a wygląd | grafika ta sama, poziom = poświata w EQ: szara cudzy, zielona 1, niebieska 2, żółta 3, fioletowa unikat; nowa zasada „cudzy” dla całego oręża i ubioru (1.4) |
| 3 | Biegłość | na rodzinę: krótkie, miecze, topory, obuchowe, drzewcowe, łuk |
| 4 | Anachronizmy | zostają, mieszamy |
| 5 | Tarcza przy dwuręcznej | nie ma jej na karcie |
| 6 | Bronie na karcie | wszystkie główne oparte o pień, podręczna wbita w pień |
| 7 | Kusza | tylko wrogowie |
| 8 | Broń startowa | nóż i kij; po prologu jedna broń po zbójach do wyboru (pałka, kord, siekiera, włócznia); miecz kupny u Gniewosza |
| 9 | Nowi wrogowie | wchodzą wszyscy, odkrywani z fabułą; grafiki w paczkach (6.5) |
| 10 | Unikaty | wchodzą wszystkie (U4–U11, Tarcza stepowa) |

**Druga runda decyzji (22.12)**: zasada okazji zatwierdzona, z monitem i nową okazją „unik” (kontratak ×2); „cudzy” i −20% zatwierdzone; poziom 3 nie u prostego kowala; paczki wrogów ruszają, ok. 20% kobiet, plus banda kobieca P12. Mechanika walki będzie jeszcze dopracowywana.

**Następny krok**: paczka P1 (Leśni napastnicy, pałka i siekiera): gotowe prompty arkuszy, potem wycięcie i ocena. Równolegle grafiki EQ na start (sekcja 6.4).

---

## 9. Research (Perplexity, 22.12)

Arek zadał pytania niżej, odpowiedzi są w plikach projektu (`bron_sredniowieczna_odpowiedzi.md`, nie w repo). Co z nich wynikło dla projektu:

- **Kord** to broń uboższych warstw i **sług rycerskich**, nie rycerzy (w Polsce od XIII w., szczyt w XIV w.). Pasuje do giermka: jest w wyborze broni po prologu (decyzja 8: start to nóż i kij).
- **Miecze** XII–XIV w. to typy X–XIV wg Oakeshotta (przykłady: Przydatki, Reczyce, Michrów). Od poł. XIV w. głownie zwężają się ku sztychowi, pod pchnięcia. Miecz półtoraręczny zostaje jako schyłek epoki.
- **Buławy** z XII–XIII w. to głównie głowice z prostokątnymi kolcami i gwiaździste, stąd „buława kolczasta” zamiast „żeberkowej”.
- **Sulica** to lekka włócznia bałtyjska z długim wąskim grotem, raczej do walki niż do rzutu. Zamiast właściwości „rzucana” dostała „przebijającą”.
- **Kiścień** niszowy (kilkanaście znalezisk, głównie wschód), **cep bojowy** słabo poświadczony. Zostają, z dopiskiem.
- **Miecz komtura** nie jest odrębnym wzorem: to zdobiony miecz rycerski konkretnej osoby. Tarcza Zakonu: trójkątna (heater) z krzyżem albo herbem.
- **Kałkan** to tarcza z XVII w. Mongołowie w 1241 r.: okrągłe lub trójkątne tarcze drewniane obciągnięte skórą, dwa łuki refleksyjne, szabla, włócznia, sztylety, czasem topór lub maczuga. Unikat przemianowany na Tarczę stepową.
- **Kamień gromowy (piorunek)** to amulet ochronny (przed piorunem, chorobami), nie broń. Unikat U9 zamieniony na **Topór Peruna** (topór to prawdziwy atrybut Peruna i Perkuna, dąb jego drzewem, co pasuje do drzewa na karcie postaci). Piorunek przechodzi do talizmanów przy pasie: propozycja „chroni przed burzą w obozie, odporność na ogłuszenie” (do EQ-GIERMEK, sekcja 5).
- **Jaćwingowie**: brak źródeł o bóstwie broni, ale składali broń do grobów. Sulica Jaćwinga zostaje jako znalezisko z kurhanu, bez boga i magii.
- **Kosa** nie jest atrybutem słowiańskich bóstw. Kosa Mory zostaje jako jawnie wymyślona baśń.
- Ciekawostka na później: wróżba Świętowita z koniem przeprowadzanym między włóczniami (Arkona) może być sceną fabularną.

Pytania (dla porządku):

1. „Jakie bronie białe znajdowano w Polsce w wykopaliskach z XII–XIV wieku? Podaj typy mieczy (typologia Oakeshotta), toporów (typologia Kotowicza), grotów włóczni i buław, z przykładowymi znaleziskami i muzeami.”
2. „Od kiedy w Polsce i Czechach pojawia się kord (tasak) i jak wyglądał w XIV wieku? Kto go nosił: chłopi, mieszczanie, rycerze?”
3. „Czym różniła się sulica od włóczni i oszczepu w Polsce i na Litwie w XIII–XV wieku? Długość, grot, użycie (rzut, walka konna).”
4. „Jak wyglądały i z czego były zrobione tarcze tatarskie (kałkan) i łuki refleksyjne Mongołów w XIII wieku? Jakie bronie przynieśli Tatarzy do Polski w 1241 roku?”
5. „Czy w Polsce w XIII–XIV wieku używano kiścienia (bijaka) i cepa bojowego? Jakie są znaleziska i źródła?”
6. „Jakie bronie nosili rycerze zakonu krzyżackiego w XIV wieku (miecze, tarcze, hełmy)? Jak wyglądał miecz i tarcza komtura?”
7. „Jakie wierzenia ludowe w Polsce dotyczą kamienia gromowego (piorunka) i strzałek piorunowych? Czy przypisywano im moc ochronną lub bojową?”
8. „Jakie słowiańskie i bałtyckie (pruskie, jaćwieskie) bóstwa i legendy wiążą się z bronią: włócznią, toporem, kosą? Imiona, opowieści, przedmioty w świętych gajach.”

---

Literatura do sprawdzenia (projekt opiera się na wiedzy ogólnej i odpowiedziach Perplexity, nie na lekturze tych prac): Głosek, Nadolski 1970 (miecze), Lewandowski 1986, P. Kotowicz (typologia toporów), opracowania z „Acta Archaeologica Lodziensia” i „Fasciculi Archaeologiae Historicae” (uzbrojenie średniowieczne w Polsce, miecze, puginały), Z. Żygulski jr „Broń w dawnej Polsce”, A. Nadolski „Polska broń. Broń biała”. Konkretne twierdzenia warto przypisać do stron w tych pracach przed użyciem w tekstach gry.
