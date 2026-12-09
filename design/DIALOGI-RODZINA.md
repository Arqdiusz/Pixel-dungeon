# Dialogi: linia rodziny z łaźni, kroki 1–3 (szkic z 9.12.2026, do akceptacji)

Format jak w `design/DIALOG.md`: kwestie jedna po drugiej, odpowiedzi gracza jako lista. Wymagany stan: `S.flags.rodz = {krok, jagnaOdp, zazylosc, zaufanieBogny}` (nowe, z migracją zapisów).
Wyzwalacz kroku 1: rozmowa z Gniewoszem, gdy gracz ma w ekwipunku lub jukach Miecz Pana Dobromira (`sword_d`) i `rodz.krok` wynosi 0. Krok 2 otwiera się po kroku 1 albo po tym, jak Mateusz poda imię Bogny po kielichu.

## Krok 1. Gniewosz, kuźnia
Nowa odpowiedź w jego rozmowie: „Pokaż miecz Dobromira.”
- Narracja: Gniewosz bierze miecz, obraca go w świetle i przesuwa kciukiem po karbach przy głowicy.
- Gniewosz: „Znam te karby. Czterdzieści zim temu byłem u starego kowala uczniem i sam go klepałem.”
- Gniewosz: „Dobromir siedział u nas cały dzień, bo pękła mu głowica. Gadał o koniach i o pogodzie.”
- Giermek: „Nie żyje. Zabił go Brunon na trakcie. Pochowałem go sam.”
- Narracja: Gniewosz odkłada miecz ostrożniej, niż go brał.
- Gniewosz: „Przeżył tu jedną zimę. Odjechał na wiosnę i nie wrócił.”
- Gniewosz: „Zostawił po sobie dziewczynkę. Dziś ma własną łaźnię.”
Odpowiedź gracza:
1. „Gdzie ją znajdę?” → Gniewosz: „W łaźni. Bogna. Idź, ale nie mów, że ode mnie. I nie zaczynaj od miecza.”
2. „Wiedział o niej?” → Gniewosz: „Tego ci nie powiem. Bo nie wiem. Idź do łaźni, Bogna. Nie mów, że ode mnie.”
Dalej (obie ścieżki):
- Giermek: „Dlaczego nie od miecza?”
- Gniewosz: „Bo nienawidzi go prawie tak samo jak jego.”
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
- Bogna: „Tego imienia nie wymawia się w mojej łaźni.”
- Giermek: „Nie żyje. Przed śmiercią kazał mi…”
- Bogna: „Dość. Mój ojciec umarł dla mnie czterdzieści lat temu, razem z wozem, który odjechał z Brzezin.”
- Bogna: „Dorota, odprowadź pana do drzwi.”
- Dorota: „Chodź, młody. Nie warto jej teraz drażnić.”
- Narracja: Drzwi łaźni zamykają się za Tobą z trzaskiem.

### Jagna przed łaźnią (zaraz po)
- Jagna: „Hej, ty! Stój!”
- Jagna: „Słyszałam wszystko, ściany w łaźni są cienkie. Znałeś go? Jaki był?”
Odpowiedź gracza (zapamiętana w `rodz.jagnaOdp`):
1. **Prawda.** „Szorstki, uparty, dobry dla koni. I jechał tu, żeby przeprosić.”
   - Jagna: „Przeprosić? Naprawdę?”
   - Narracja: Jagna odwraca wzrok i szybko mruga.
   - Jagna: „Mama nie może się dowiedzieć, że ci uwierzyłam.”
   - Zażyłość +2, `jagnaOdp = prawda`.
2. **Kłamstwo.** „Ledwo go znałem. Służyłem kilka tygodni.”
   - Jagna: „Szkoda. Myślałam, że będziesz miał więcej do opowiedzenia.”
   - Zażyłość +0, `jagnaOdp = klamstwo`. Jeśli prawda wyjdzie na jaw (krok 4 lub 6), zażyłość −3.
3. **Odmowa.** „To nie jest rozmowa na ulicę.”
   - Jagna: „Wrócisz. Do łaźni zawsze się wraca.”
   - Zażyłość +0, `jagnaOdp = odmowa`.
Wspólny koniec:
- Jagna: „Jak chcesz coś zdziałać u mamy, zacznij od ziół. Pokłóciła się z Martą o rumianek i szarotkę. Zostało jej na tydzień.”
- Dziennik: „Wyrzucony za drzwi: Bogna nie chce słuchać o ojcu. Jagna radzi zacząć od ziół.” `rodz.krok = 2`.

## Krok 3. Zioła dla łaźni (start)
Rozmowa z Bogną przy `rodz.krok` 2:
- Bogna: „Znowu ty. Wszyscy, którzy wracają, czegoś chcą.”
Odpowiedź gracza:
1. „Słyszałem, że brakuje Ci ziół.”
   - Bogna: „Jagna się wygadała. Dobrze, skoro się wpraszasz: rumianek i szarotka, po dwa pęki.”
   - Bogna: „Marta mi nie sprzeda. Nie pytaj dlaczego.”
   - Dziennik: „Zioła dla łaźni: przynieś Bognie dwa pęki rumianku i dwa szarotki. Marta jej nie sprzeda.”
2. „Nie, tylko sprawdzam, czy się uspokoiłaś.” → Bogna: „Nie.” Krok się nie posuwa, rozmowę można powtórzyć.
Szczegóły dalszych kroków (zbieranie, godzenie Marty z Bogną, nagroda) w osobnym szkicu po akceptacji tego.

## Do ustalenia przy wdrożeniu
- Dorota i Jagna to nowe wyzwalacze rozmów obok zwykłych kwestii łaziebnych.
- Jagna musi pojawiać się przed łaźnią (nowy NPC), a Bogna w jej wnętrzu lub przed wejściem.
- Wszystkie nowe teksty po drugiej korekcie (CLAUDE.md).
