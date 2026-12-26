# Obóz, posiłki i ekwipunek podręczny (sakwa, juki)

Ustalenia z rozmowy (grudzień 2026). Wdrożenie dopiero po zatwierdzeniu planu.

## Wdrożone w v70.0: nowe okno Obóz (decyzje Arka z 24.12.2026)

Zastępuje starsze zapisy niżej tam, gdzie są sprzeczne. Projekt: `design/oboz-v70/`.

- Trzy zakładki: **Odpoczynek** (oś 12 godzin z ryzykiem, cztery tryby, skutki), **Gotowanie**, **Chaber** (karmienie przez `Chaber69`). Jeden główny przycisk na dole, pasek sił u góry pokazuje „teraz → po”.
- **Głodu nie ma.** Brak posiłku nic nie zabiera, a odpoczynek zawsze leczy tak samo. Gotowanie ma być przyjemne, nie obowiązkowe.
- **Strawa z resztek**: 3 dowolne składniki (gra bierze te, których jest najwięcej), 30 min, 20% życia, +1 sytości, bez bonusu, poprzedni bonus zostaje. Trujaki działają jak w zupie.
- **Miska u Bogdana**: 3 monety, działa jak strawa. Darmowa miska raz na dobę u Radosza dojdzie z zadaniem M2.
- Ostatnia potrawa (`S.meals.ost`) i ostatni tryb odpoczynku (`S.p.camp.tryb`) są zaznaczone od razu. Na drogę do 5 porcji naraz (20 min łącznie).
- Przejedzenie: komunikat tylko przy sytości 3+ albo gdy grozi po posiłku.
- Po spokojnym odpoczynku podsumowanie. Napad i obrona bez zmian.

## Decyzje z 17.12.2026: odpoczynek i okno Obóz (wdrożone, okno zmienione w v70.0)

Zatwierdził Arek, na podstawie propozycji v2. Zastępują dotychczasowe zasady ryzyka i odpoczynku tam, gdzie są sprzeczne.

### Ryzyko napadu godzinowe
- Ryzyko liczone godzina po godzinie: p = 1 − ∏(1 − r_i), r_i = baza × pora_i × zestaw. Pora liczona dla każdej godziny osobno.
- Baza na godzinę: pole 0,5%, las 0,8%, wioska, strażnica i młyn 0%.
- Pora: poranek i dzień ×1, wieczór ×1,5, noc ×2 (poranek 6–12, dzień 12–18, wieczór 18–22, noc 22–6).
- Zestaw: P1 ×1, P2 ×0,75, P3 ×0,5 (zamiast odejmowania 0,5 pp na poziom).
- Limit 10% na jeden odpoczynek.
- Napad nadal przerywa sen po 1 godzinie. Drugi napad po obronie: ryzyko pozostałych godzin ×0,5.

### Tryby odpoczynku (cztery, bez czuwania)
| Tryb | Czas | Łyki we flaszkach |
|---|---|---|
| Drzemka | 1 h | brak (zmiana: dziś każdy odpoczynek dodaje łyk) |
| Postój | 2 h | +1 |
| Nocleg | stałe 8 h | do pełna |
| Do pełna | tyle godzin, ile brakuje (`fullRestHours`) | do pełna tylko od 6 h, krócej +1 |

### Głodny (nieaktualne od v70.0)
W każdym trybie jak odpoczynek awaryjny (`_emergencyRest`): stamina do pełna, Chaber ustawiony na 50% (także w dół), życie i moc bez zmian. Okno pokazuje to przed decyzją.

### Okno Obóz
- Jedna przewijana kolumna (w poziomie dwie: stan i odpoczynek / posiłki i gotowanie), bez zakładek.
- Wybór trybu przez zaznaczenie, potem przycisk „Odpocznij" (dwa dotknięcia). Przy każdym trybie widoczne ryzyko.
- Podgląd skutków przed decyzją: godzina końca, zyski zasobów, łyki, ryzyko całego odpoczynku, bonus z posiłku i sytość po odpoczynku. Dla głodnego inny zestaw i linia „Głodny: życie się nie goi".
- Ekran końca obozowania jako podsumowanie (godziny, zyski, flaszki, bonus, sytość).
- Bez zmian: ceny przepisów 8 / 6 / 5 monet, ulepszenie obozu 12 i 24 monety, stawki godzinowe zestawu.

## Wdrożone w v46.0: posiłki 2 (ustalenia z 8.12.2026)

Zastępuje starsze zasady niżej tam, gdzie są sprzeczne. Cel: prosto, czytelnie, posiłki rzadkie i cenne, bez ciągłego zbierania.

### Przepisy
| Potrawa | Rodzaj | Składniki | Skąd przepis |
|---|---|---|---|
| Pieczone mięso (+1 Siły) | na drogę | 2 mięsa | od początku |
| Suszone grzyby (+10% maks. STA) | na drogę | 4 grzyby | od początku |
| Kompot (ochrona przed zatruciem) | w obozie | 5 owoców | od początku |
| Gulasz (+2 Siły) | w obozie | 3 mięsa, 2 warzywa | Bartosz |
| Rosół myśliwski (jak dotąd) | w obozie | 2 mięsa, 3 warzywa | Bartosz |
| Zupa grzybowa (+20% maks. STA) | w obozie | 4 grzyby, 2 warzywa | Marta |

- Suszone owoce znikają.
- Leczenie bez zmian: w obozie 50% życia, na drogę 25%.
- Surowe owoce i warzywa: przekąska +10% życia, leczy najwyżej do 50% maks. życia, bez bonusu i bez sytości.

### Czas bonusu
- Z obozu 24 godziny gry, na drogę 12 godzin.
- Działa tylko bonus z ostatniego posiłku. Sen go nie kasuje.

### Sytość i przejedzenie
- Każdy posiłek: +1 sytości. Co 12 godzin gry schodzi 1.
- Jeść można dalej i każdy posiłek daje bonus.
- Sytość 1–2: bez kary.
- Sytość 3: −2 STA w turze walki.
- Sytość 4: −3 STA w turze walki i −25% maks. STA.
- Sytość 5 i więcej: STA w walce nie odnawia się wcale (także z obrony i parowania) i −50% maks. STA.
- Linijka statusu, np. „Gulasz +2 Siły (9 h) · Sytość 3: przejedzenie”.

### Odnawianie zbiorów
- Dzikie owoce, warzywa i grzyby: po 3 dniach. Sady i ogródki we wsi: codziennie, jak dotąd.
- Zdeptane: jak dotąd, do następnego dnia.

### Błąd do naprawy
- „Odpocznij do pełna” (`restAtCamp('full')` → `forceFullRecovery`) omija `recoverHours`, więc głodny leczy życie wbrew zasadzie głodu. Sprawdź też odpoczynek po obronie obozu.

### Potwierdzone z użytkownikiem (8.12.2026)
- Cena nauki gulaszu u Bartosza: 8 monet.
- Stare zapisy: porcja suszonych owoców zamienia się w 2 owoce; znane już przepisy zostają (także gulasz). Sytość ze starego zapisu: 3 przy przejedzeniu, inaczej liczba dzisiejszych posiłków (najwyżej 2). Trwający bonus dostaje 12 godzin.
- Kary −2 i −3 STA tylko zmniejszają odnawianie w turze walki, nie schodzą poniżej zera.
- Naprawione: głodny nie leczy życia także przy „Odpocznij do pełna”, po obronie obozu (bezpieczne 2 godziny i pełny sen) i po drugim napadzie.

## Ustalone

### Posiłki
- Każdy posiłek odnawia życie.
- Bonus działa tylko z ostatniego posiłku (nowy posiłek zastępuje poprzedni bonus).
- 1–2 posiłki dziennie bez kary. Kolejne dają **przejedzenie**: gorsze odnawianie STA.
- Zupy i gulasz są tylko do zjedzenia w obozie, nie da się ich przechowywać.

### Sakwa i juki
- Prowiant i składniki trzyma się w sakwie i jukach. Limitem są sloty.
- Stosy po 5 sztuk. Broń zajmuje cały slot.
- Juki mają 2× więcej slotów niż sakwa i mieszczą też broń.
- Dostęp do juk: poza walką oraz z siodła.
- W walce pieszo dostępna jest tylko sakwa. Konno wyjęcie czegoś z juk kosztuje 1 turę.

### Broń
- Zmiana broni w walce kosztuje 1 turę, poza walką jest darmowa.

### Poty (mikstury)
- Działają od razu, przez 1–3 tury zależnie od jakości.
- Nie są posiłkiem (nie liczą się do limitu i nie zastępują bonusu).

## Wdrożone w v44.0

- Głód po dobie bez posiłku (−1 HP co porę dnia). Odpoczynek nie zjada porcji; głodny odpoczywa bez leczenia życia. Stare porcje prowiantu zamienione na pieczone mięso.
- Sakwa 8 miejsc, juki 16. Stosy po 5 (jedzenie, mikstury).
- Pas: łyk w walce nie kosztuje tury. Mikstura z sakwy w walce: tura. Z juk: tylko konno, tura.
- Regeneracja z posiłków (mniejsze liczby): rosół daje co drugą turę walki +1 STA i marsz bez zmęczenia, suszone owoce marsz bez zmęczenia, przejedzenie co drugą turę walki −1 STA.
- Sen = odpoczynek od 6 godzin. Liczba posiłków liczona na dzień gry.
- Znane od początku: gulasz, pieczone mięso, suszone owoce. Marta: zupa grzybowa (5), kompot (4), suszone grzyby (4). Bartosz: rosół (6).
- Gotowanie: obozowe 30 min, na drogę 20 min. Mięso 1 → pieczone mięso 1, 2 grzyby → suszone grzyby, 2 owoce → suszone owoce.
- Kompot: trujaki nie trują, trwające zatrucie nie zadaje obrażeń (do snu albo kolejnego posiłku).

## Mikstury (ustalone 9.12.2026, wdrożone w v53.0, `mikstury-v53.js`)

- Pas sznurkowy: dwie stałe flaszki, życie i stamina. Skórzany: + slot wzmocnienia. Żołnierski: jak skórzany, +1 łyk w każdej flaszce. Bez pasa: w walce tylko sakwa, za turę.
- v90 (26.12): mikstur życia i staminy nie ma w sakwie ani jukach, są tylko flaszki.
- Jakość flaszki: zwykła 3 łyki (+12 życia / +14 staminy), dobra 4 łyki (+16 / +18), mistrzowska 5 łyków (+22 / +25). Łyk działa od razu.
- Łyki wracają: sen (od 6 h) do pełna, krótki obóz (2 h) +1, wygrana trudniejsza walka (3+ wrogów albo wróg z 28+ życia) +1 życia i +1 staminy. Łyk z pasa bez tury, najwyżej jeden na turę.
- Wzmocnienie: Siła +2/+3/+4, maks. stamina +6/+9/+12 (od razu dodana), Parowanie +8/+12/+16 pkt proc.; 3/4/5 tur; 1 łyk na sen (+1 w pasie żołnierskim). **Tylko w trakcie walki i tylko jedno naraz** (decyzja użytkownika). W pasie jeden wywar, nowy zastępuje stary.
- Marta sprzedaje flaszki dobre (15) od 3. poziomu postaci oraz wywary (20/40/70). Mistrzowskie flaszki dopiero w grodzie (później).
- Liczby wstępne, do dostrojenia po teście.

## Propozycje (przyjęte w v44.0)

- Przepisy tylko ze składników, które da się już zdobyć w grze.
- **W obozie** (odnawia 50% życia):
  - gulasz: mięso + warzywo → +2 siły,
  - rosół myśliwski: mięso + 2 warzywa → lepsze odnawianie STA,
  - zupa grzybowa: 2 grzyby + warzywo → +20% maks. STA,
  - kompot: 2 owoce → odporność na zatrucie.
- **Na drogę** (odnawia 25% życia):
  - pieczone mięso → +1 siły,
  - suszone grzyby → +10% maks. STA,
  - suszone owoce → lekkie odnawianie STA.
- Bonus trwa do snu.
- Surowy owoc to przekąska bez bonusu.
- Jedzenie się nie psuje.
- Część przepisów do nauczenia u zielarki (Marta) i łowczego (Bartosz).
- Później: ryby (wędka) i kasza (zakup we wsi).

## Na później (osobna sesja)
- Łuk na wyposażeniu: wybór ataku ręcznego lub dystansowego, bez tury na zmianę broni.
