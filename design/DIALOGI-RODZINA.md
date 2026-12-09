# Dialogi: linia rodziny z łaźni, kroki 1–3 (wersja 2 z 9.12.2026, zaakceptowana, wdrożona w v50.0, `rodzina-v50.js`)

Format jak w `design/DIALOG.md`: kwestie jedna po drugiej, odpowiedzi gracza jako lista. Wymagany stan: `S.flags.rodz = {krok, jagnaOdp, zazylosc, zaufanieBogny}` (nowe, z migracją zapisów).
Wyzwalacz kroku 1: rozmowa z Gniewoszem, gdy gracz ma w ekwipunku lub jukach Miecz Pana Dobromira (`sword_d`) i `rodz.krok` wynosi 0. Krok 2 otwiera się po kroku 1 albo po tym, jak Mateusz poda imię Bogny po kielichu.

Ciąg logiczny w skrócie: miecz → Gniewosz poznaje go i mówi o córce → Bogna wyrzuca giermka → Jagna podsłuchała i pyta o dziadka → zioła jako sposób na zbliżenie się do Bogny.

## Krok 1. Gniewosz, kuźnia
Nowa odpowiedź w jego rozmowie: „Pokaż miecz Dobromira.”
- Narracja: Gniewosz bierze miecz, obraca go w świetle i przesuwa kciukiem po karbach przy głowicy.
- Gniewosz: „To miecz Dobromira. Czterdzieści zim temu byłem tu uczniem i naprawiałem mu głowicę.”
- Gniewosz: „Siedział u nas cały dzień i gadał o koniach. Skąd go masz?”
- Giermek: „Byłem jego giermkiem. Zginął na trakcie z ręki Brunona. Pochowałem go sam.”
- Narracja: Gniewosz odkłada miecz ostrożniej, niż go brał.
- Gniewosz: „Przeżył tu jedną zimę. Na wiosnę odjechał i nie wrócił.”
- Gniewosz: „Zostawił po sobie dziewczynkę. Dziś ma własną łaźnię.”

Odpowiedź gracza:
1. „Gdzie ją znajdę?” → Gniewosz: „W łaźni. Nazywa się Bogna. Idź do niej, ale nie mów, że ode mnie. I nie zaczynaj od miecza.”
2. „Czy on o niej wiedział?” → Gniewosz: „Tego nie wiem. Ma na imię Bogna i rządzi łaźnią. Nie mów, że ode mnie. I nie zaczynaj od miecza.”

Dalej (obie ścieżki):
- Giermek: „Dlaczego nie od miecza?”
- Gniewosz: „Bo miecz przypomni jej ojca, który odjechał. A ja wolałbym nie być w to wmieszany.”
- Dziennik: „Znajomy miecz: Gniewosz odesłał Cię do Bogny, szefowej łaźni.” Sława +1. `rodz.krok = 1`.

## Krok 2. Bogna, łaźnia
Rozmowa z Bogną (stoi przed łaźnią) przy `rodz.krok` 1. Zwykłe usługi łaźni zostają dostępne.
Pierwsza kwestia:
- Bogna: „Łaźnia czynna. Gorąca woda, ręcznik, miska. Za monety.”

Odpowiedź gracza:
1. „Jestem giermkiem Dobromira.”
2. „Przyszedłem tylko po kąpiel.” → zwykła usługa, krok się nie posuwa.

Po odpowiedzi 1:
- Narracja: Bogna przestaje wycierać ręce w fartuch.
- Bogna: „Kto cię przysłał?”
- Giermek: „Nikt mnie nie przysyłał. Wiem, kim jesteś.”
- Bogna: „Tego imienia nie wymawia się w mojej łaźni.”
- Giermek: „Nie żyje. Przed śmiercią prosił mnie, żebym…”
- Bogna: „Dość. Mój ojciec umarł dla mnie czterdzieści lat temu, w dniu, w którym odjechał z Brzezin.”
- Bogna: „Dorota, wyprowadź tego pana na ulicę.”
- Dorota: „Chodź, młody. Nie warto jej teraz drażnić.”
- Narracja: Drzwi łaźni zamykają się za Tobą z trzaskiem.

### Jagna przed łaźnią (zaraz po)
- Narracja: Z bocznych drzwi wybiega Jagna.
- Jagna: „Hej, ty! Zaczekaj!”
- Jagna: „Słyszałam wszystko, ściany w łaźni są cienkie. Znałeś go? Jaki był?”

Odpowiedź gracza (zapamiętana w `rodz.jagnaOdp`):
1. **Prawda.** „Szorstki, uparty, dobry dla koni. A tu jechał, żeby przeprosić.”
   - Jagna: „Przeprosić? Kogo?”
   - Giermek: „Waszą rodzinę.”
   - Narracja: Jagna odwraca wzrok i szybko mruga.
   - Jagna: „Mama nie może się dowiedzieć, że ci uwierzyłam.”
   - Zażyłość +2, `jagnaOdp = prawda`.
2. **Kłamstwo.** „Ledwo go znałem. Służyłem u niego kilka tygodni.”
   - Jagna: „Szkoda. Liczyłam, że powiesz mi więcej.”
   - Zażyłość +0, `jagnaOdp = klamstwo`. Jeśli prawda wyjdzie na jaw (krok 4 lub 6), zażyłość −3.
3. **Odmowa.** „To nie jest rozmowa na ulicę.”
   - Jagna: „Wrócisz. Do łaźni zawsze się wraca.”
   - Zażyłość +0, `jagnaOdp = odmowa`.

Wspólny koniec:
- Jagna: „Mama pokłóciła się z Martą o zioła i brakuje jej rumianku i szarotki.”
- Jagna: „Jeśli chcesz coś u niej zdziałać, przynieś jej te zioła. Przynajmniej cię wysłucha.”
- Dziennik: „Wyrzucony za drzwi: Bogna nie chce słuchać o ojcu. Jagna radzi zacząć od ziół.” `rodz.krok = 2`.

## Krok 3. Zioła dla łaźni (start)
Rozmowa z Bogną przy `rodz.krok` 2:
- Bogna: „Znowu ty. Kto wraca, ten czegoś chce.”

Odpowiedź gracza:
1. „Podobno brakuje ci ziół.”
   - Bogna: „Jagna się wygadała. Dobrze, skoro się wpraszasz: po dwa pęki rumianku i szarotki.”
   - Bogna: „Marta mi ich nie sprzeda. Nie pytaj dlaczego.”
   - Dziennik: „Zioła dla łaźni: przynieś Bognie po dwa pęki rumianku i szarotki. Marta jej nie sprzeda.”
2. „Nic, tylko zajrzałem.” → Bogna: „To zajrzałeś. Drzwi znasz.” Krok się nie posuwa, rozmowę można powtórzyć.

## Krok 3, ciąg dalszy. Marta, trzy drogi do ziół (szkic z 9.12.2026)
Wymagany stan: `rodz.krok` 2 i rozmowa z Bogną z kroku 3 za sobą (`rodz.ziola = 1`). Nowa odpowiedź w rozmowie z Martą (zagroda zielarki): „Bogna potrzebuje rumianku i szarotki.”
- Marta: „Bogna. Ta, która rozcieńczała moje nalewki i sprzedawała je jako moje?”
- Marta: „Dla jej łaźni nie sprzedam ani pęczka. Powiedziałam to dwa lata temu i nie zmieniłam zdania.”

Odpowiedź gracza:
1. **Kupno.** „A dla mnie?”
   - Marta: „Dla ciebie tak. Płacisz za siebie, nie za nią. Rumianek i szarotka, po dwa pęki: 12 monet.”
   - Zakup za 12 monet (bez pieniędzy: rozmowa się kończy, można wrócić). `rodz.droga = kupno`.
2. **Zbieranie.** „Nazbieram sam.”
   - Marta: „Rumianek rośnie na łąkach, w trawie, szarotka wyżej, na skałkach. Tylko nie depcz mi grządek.”
   - Dwa pęki rumianku z łąk i dwa pęki szarotki ze skałek (punkty zbioru z `forage-v43.js`). `rodz.droga = zbieranie`.
3. **Pogodzenie.** „Co się właściwie między wami stało?”
   - Marta: „Nalewka z szarotki to tydzień mojej pracy. Bogna dolała do niej wody i sprzedała jako moją.”
   - Marta: „Ludzie narzekali, że nie działa. Przez nią straciłam dobre imię.”
   - Marta: „Jeśli to przyzna, zioła dostanie ode mnie za darmo.”
   - Dziennik: „Zioła dla łaźni: Marta odda zioła za darmo, jeśli Bogna przyzna się do rozcieńczonych nalewek.” `rodz.droga = pogodzenie`.

### Droga 3: rozmowa z Bogną
Nowa odpowiedź w rozmowie z Bogną: „Marta mówi, że rozcieńczałaś jej nalewki.”
- Bogna: „Mówi.”
- Narracja: Bogna długo wyciera ten sam dzban.
- Bogna: „Miałam wtedy pełną łaźnię chorych i za mało nalewki. Dolałam wody, żeby starczyło dla wszystkich.”
- Giermek: „Ale sprzedałaś ją jako Marty.”
- Bogna: „Tak. I nikomu się do tego nie przyznałam.”
- Giermek: „Jeśli się przyznasz, Marta odda ci zioła za darmo.”
- Bogna: „Mam dumę, ale nie głupią. Powiedz jej, że miała rację i że ją przepraszam.”

Z powrotem u Marty:
- Marta: „Tak powiedziała? Sama Bogna?”
- Marta: „No proszę. Masz tu zioła. I przekaż jej, że w czwartek wpadnę do łaźni.”
- Dziennik: „Zioła dla łaźni: Marta i Bogna wreszcie się dogadały. Zanieś zioła Bognie.”

### Oddanie ziół (wszystkie drogi)
Rozmowa z Bogną z ziołami w sakwie lub jukach:
- Bogna: „Rumianek i szarotka. Dobre, świeże.”
- Droga 1 lub 2: Bogna: „Nie spodziewałam się tego po tobie. Siadaj, dostaniesz wywar na koszt łaźni.”
- Droga 3: Bogna: „Zrobiłeś to, czego sama nie umiałam przez dwa lata. Siadaj, dostaniesz wywar na koszt łaźni.”
- Bogna: „No dobrze. Co masz mi do powiedzenia o moim ojcu?”
- Giermek: „Jechał tu, żeby was przeprosić. Nie zdążył.”
- Narracja: Bogna patrzy w okno, dopóki para z dzbana nie przestaje unosić się nad stołem.
- Bogna: „Przeprosić… Pomyślę o tym. Wróć, gdy będziesz miał coś więcej niż słowa.”
- Skutki: zaufanie Bogny +1 (kupno), +2 (zbieranie) albo +3 (pogodzenie). Sława +3. Wywar: odnowienie STA jak lekki posiłek. Dziennik: „Zioła dla łaźni: Bogna zgodziła się Cię wysłuchać. Wróć z czymś więcej niż słowami.” `rodz.krok = 3`.
- Krok 4 (księga i listy) czeka na kielich i naukę liter u Mateusza.

## Co poprawiono w tej wersji
- Logika: Gniewosz najpierw pyta o miecz i słyszy o śmierci, dopiero potem mówi o córce. W obu odpowiedziach pada „nie zaczynaj od miecza”, więc pytanie „Dlaczego nie od miecza?” wynika z rozmowy, a odpowiedź to wyjaśnia. Bogna pyta, kto przysłał giermka, zanim usłyszy imię ojca. Jagna zaczyna od tego, że podsłuchała, i dopiero potem pyta. Zioła wracają raz w ustach Jagny i raz w ustach Bogny.
- Składnia: usunięte zdanie „Bo nienawidzi go prawie tak samo jak jego”; zamiast „dwa pęki… dwa szarotki” jest „po dwa pęki rumianku i szarotki”; „przynieś jej te zioła” zamiast „przynieś jej je”.
- Kontrola: wszystkie kwestie sprawdzone przez LanguageTool (pl-PL), bez uwag. Zaimki „ci”, „cię” w kwestiach małą literą (mowa, nie list).

## Do ustalenia przy wdrożeniu
- Dorota i Jagna to nowe wyzwalacze rozmów obok zwykłych kwestii łaziebnych.
- Jagna musi pojawiać się przed łaźnią (nowy NPC), a Bogna w jej wnętrzu lub przed wejściem.
- Wszystkie nowe teksty po drugiej korekcie (CLAUDE.md).
