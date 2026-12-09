# Dialogi: zadania w wiosce i okolicy A–F (szkic z 9.12.2026, do akceptacji)

Rozpisanie tabeli z `design/ZADANIA.md`. Zadanie G (kielich Brunona) jest w grze, jego scena początkowa leży w `design/PROLOG.md`.
Format jak w `design/DIALOGI-RODZINA.md`: kwestie jedna po drugiej, odpowiedzi gracza jako lista, dopiski o stanie i skutkach w nawiasach. Narracja zwraca się do gracza wielką literą („Cię”), postacie mówią małą („ci”). Każde zadanie ma wpisy w dzienniku: start, w trakcie, koniec.
Stan: `S.quest43.<id>` dla każdego zadania (`0` brak, `1` przyjęte, `2` w toku, `3` zrobione) i `S.flags.slawa` oraz liczniki przydomków (`litosc`, `chciwosc`, `srogosc`). Kolejność zadań dowolna, każde można zrobić niezależnie.
Głosy: Marta surowa, ale ciepła pod spodem; Stach rzeczowy i skąpy w słowach; Wojciech gadatliwy kupiec, liczy każdy grosz; Bogdan ponury, ale uczciwy; Anna łagodna; Bartosz lakoniczny; Olek chudy i przestraszony.

## A. Ule Marty (Marta, zielarka)
Wyzwalacz: rozmowa z Martą, nowa odpowiedź „Masz jakąś robotę?”, `quest43.ule` wynosi 0.
- Marta: „Mam. Ktoś rozbija mi ule za chatą. Trzeci raz w tym miesiącu. Dwa roje poszły w las.”
- Marta: „Marysia nic nie widziała, bo śpi jak kamień. Posiedzisz tam w nocy?”

Odpowiedź gracza:
1. „Posiedzę.” → Marta: „Weź koc. I nie zasypiaj, bo pszczoły obudzą cię po swojemu.”
   - Dziennik: „Ule Marty: ktoś rozbija ule za chatą zielarki. Marta prosi, byś posiedział tam w nocy.” `quest43.ule = 1`.
2. „Nie mam czasu.” → Marta: „To przyjdź, jak będziesz miał.” Stan bez zmian.

Noc za chatą (gracz stoi w wyznaczonym miejscu od 22:00 do 3:00, czuwanie w grze jako odliczanie tur):
- Narracja: Trawa jest mokra od rosy, a ule szemrą cicho w ciemności.
- Narracja: Po pewnym czasie z krzaków wyłania się chuda postać z workiem na plecach.
- Giermek: „Stój. Co robisz przy ulach?”
- Olek: „Nic! Ja tylko… Miodu chciałem, panie. Od trzech dni nic nie jadłem.”
- Giermek: „To ty rozbijałeś ule?”
- Olek: „Same się rozbijały! Znaczy… Ja je trochę. Bo nie umiem wyciągać plastrów bez dymu.”
- Olek: „Nie bij mnie. Ojciec mnie wygnał po żniwach, bo nie było czym nas karmić.”
- Dziennik: „Ule Marty: sprawcą jest Olek, głodny chłopak wygnany z domu. Musisz zdecydować, co z nim zrobić.” `quest43.ule = 2`.

Odpowiedź gracza:
1. **Wydać Marcie.** „Pójdziesz ze mną do Marty.”
   - Olek: „Nie! Ona mnie do lochu wsadzi!”
   - Giermek: „Nie wsadzi. Ale odpracujesz szkody.”
   - Rano: Marta: „Ty łobuzie! Dwa roje przez ciebie poszły!”
   - Marta: „Odpracujesz. Trzy tygodnie pracy przy ulach, za strawę. Później pogadamy.”
   - Skutki: sława +3, Srogość +1. Olek znika z wsi po trzech tygodniach. Dziennik: „Ule Marty: Olek odpracowuje szkody. Marta dziękuje za pomoc.”
2. **Przygarnąć do pracy.** „Chodź ze mną. Znajdę ci robotę.”
   - Olek: „Naprawdę? Dlaczego?”
   - Giermek: „Bo głodny człowiek robi głupoty. Zwłaszcza głodny chłopak.”
   - Rano: Marta: „Co to za chłopak?”
   - Giermek: „To on rozbijał ule. Jest głodny, nie zły. Weźmiesz go do roboty, a ja pokryję szkody.”
   - Marta: „Dziesięć monet i chłopak będzie przy ulach od świtu? Niech ci będzie.”
   - Koszt: dziesięć monet. Skutki: sława +3, Litościwy +1, Olek zostaje przy ulach. Dziennik: „Ule Marty: Olek dostał pracę u Marty. Zapłaciłeś za szkody.”
   - Olek pojawia się we wsi (nowy NPC, wzorzec chłopaka). Kwestia: „Ten chleb… jest pyszny. Dziękuję, że się za mną wstawiłeś.”

## B. Dzik w kapuście (Stach, rolnik)
Nowy NPC: Stach, rolnik, stoi przy zagonie kapusty (pole za wsią, miejsce do ustalenia przy wdrożeniu). Wyzwalacz: pierwsza rozmowa.
- Stach: „Ty, gołowąsie. Chcesz zarobić?”
- Stach: „Dzik zrył mi kapustę. Pół zagonu. Jeśli go nie ubijesz, zimą będziemy gryźć korę.”

Odpowiedź gracza:
1. „Zajmę się nim.” → Stach: „Przychodzi nocą od rzeki. Ślady są przy płocie.”
   - Dziennik: „Dzik w kapuście: Stach prosi, byś ubił dzika, który niszczy jego zagon. Ślady prowadzą od rzeki.” `quest43.dzik = 1`.
2. „Nie umiem polować.” → Stach: „To naucz się. Bartosz w lesie pomoże.” Stan bez zmian, wskazówka prowadzi do Bartosza (v43).

Polowanie (system v43): ślady od płotu do rzeki, dzik w zaroślach, walka lub strzał z łuku. Po ubiciu dzika: `quest43.dzik = 2`.
- Dziennik: „Dzik w kapuście: dzik nie żyje. Wróć do Stacha.”

Rozmowa po powrocie do Stacha:
- Stach: „Ubiłeś?”
- Giermek: „Leży przy rzece.”
- Stach: „Mięso jest twoje. Ale pół wsi czeka na coś do garnka.”

Odpowiedź gracza:
1. **Dla siebie.** „Mięso zatrzymam.”
   - Stach: „Twoje prawo. Dziękuję, nic więcej.”
   - Skutki: sława +3, Chciwość +1, dzik w ekwipunku. Dziennik: „Dzik w kapuście: zatrzymałeś mięso. Stach jest wdzięczny, choć chłodno.”
2. **Z wioską.** „Podzielę z wioską.”
   - Stach: „Ho! Ludzie będą o tobie gadali przez tydzień.”
   - Skutki: sława +3, Litościwy +1, dzik znika z ekwipunku, Bogdan, Anna i Marta dostają po porcji (dodatkowa kwestia u każdego: „Słyszałem, że podzieliłeś się z wioską. Dziękuję.”). Dziennik: „Dzik w kapuście: podzieliłeś mięso z wioską. Ludzie mówią o Tobie dobrze.”

## C. Trzewiki Gońca (Kupiec Wojciech)
Wyzwalacz: rozmowa z Wojciechem, nowa odpowiedź „Masz jakieś zlecenie?”, `quest43.trzewiki` wynosi 0. Wymaga co najmniej poziomu 2.
- Wojciech: „Ach, giermku! Akurat o tobie myślałem.”
- Wojciech: „Wiozę towar do stolicy: sukno, garnki i trochę soli. Droga niebezpieczna, bo na trakcie szaleją zbóje.”
- Wojciech: „Poprowadzisz mnie? Zapłacę dwadzieścia pięć monet. Dołożę do tego trzewiki gońca, bo w tych butach daleko nie zajdziesz.”

Odpowiedź gracza:
1. „Poprowadzę.” → Wojciech: „Doskonale! Wyruszamy zaraz po południu. Idź przodem, ja pójdę za tobą.”
   - Dziennik: „Trzewiki Gońca: eskortujesz kupca Wojciecha do stolicy. Zapłata: 25 monet i trzewiki gońca.” `quest43.trzewiki = 1`.
2. „Najpierw muszę się przygotować.” → Wojciech: „Jak chcesz. Ale nie za długo, bo towar sam się nie sprzeda.” Stan bez zmian.

Eskorta: Wojciech idzie za graczem po trakcie do wyjścia na stolicę (wyjście w prawym górnym rogu wsi, `capital`). W połowie drogi, w stałym punkcie: zasadzka trzech zbójców (poziom 1–2). Wojciech chowa się za wozem i podaje kwestie:
- Wojciech: „Giermku! To oni! Nie daj się!”
- Po walce Wojciech: „Żyję! Dzięki, giermku. Zabrali mi pół towaru, ale głowę mam.”
- Dziennik: „Trzewiki Gońca: zbóje napadli, ale pokonałeś ich. Wojciech chce rozliczyć się przy wsi.” `quest43.trzewiki = 2`. Jeśli Wojciech zginie (zbóje atakują go w pierwszej kolejności, jeśli gracz stoi za daleko), zadanie przepada.

Rozliczenie (rozmowa we wsi po powrocie):
- Wojciech: „Zbóje wzięli mi pół towaru. Nie stać mnie na pełną zapłatę. Mogę dać trzewiki i połowę monet.”

Odpowiedź gracza:
1. **Dopłata.** „Chcę pełnej zapłaty, jak ustaliliśmy.”
   - Wojciech: „Kontrakt to kontrakt. Ale nie zapomnę ci tego, giermku.”
   - Skutki: sława +4, Chciwość +1, 25 monet i trzewiki gońca. Wojciech sprzedaje o 10% drożej.
2. **Odmowa.** „Zostaw monety, wystarczą trzewiki.”
   - Wojciech: „Naprawdę? Giermku, jesteś lepszym człowiekiem, niż myślałem.”
   - Skutki: sława +4, Litościwy +1, trzewiki gońca bez monet. Wojciech sprzedaje o 10% taniej.
- Dziennik: „Trzewiki Gońca: eskorta zakończona. Dostałeś trzewiki gońca.” `quest43.trzewiki = 3`.

## D. Dłużnik Bogdana (Bogdan, karczmarz)
Wyzwalacz: rozmowa z Bogdanem, nowa odpowiedź „Ponuro tu dzisiaj. Co się dzieje?”.
- Bogdan: „Jakub Bednarz wisi mi trzydzieści monet. Piwo, nocleg, cały kufel na kreskę. Od trzech miesięcy się nie pokazuje.”
- Bogdan: „Pójdziesz do niego? Zapytaj po dobroci. Jak nie po dobroci, to po swojemu.”

Odpowiedź gracza:
1. „Pójdę.” → Bogdan: „Mieszka za rzeką, przy młynie. Tylko bez burdy, bo mi później karczmę wypalą.”
   - Dziennik: „Dłużnik Bogdana: Jakub Bednarz winien jest karczmarzowi trzydzieści monet. Mieszka za rzeką, przy młynie.” `quest43.dluznik = 1`.
2. „To nie moja sprawa.” → Bogdan: „No tak. Sprawy nigdy nie są niczyje.” Stan bez zmian.

Jakub Bednarz (nowy NPC, chata przy młynie):
- Jakub: „Bogdan cię przysłał? Nie mam. Zimą nikt nie kupuje beczek.”
- Jakub: „Obiecuję, że oddam. Tylko nie dziś.”

Odpowiedź gracza:
1. **Siłą.** „Oddasz dziś albo wyniosę z chaty, co się da.”
   - Jakub: „Tfu! Zobaczymy, kto kogo!”
   - Walka z Jakubem (kij, 12 PŻ, poziom 1). Po walce Jakub wyrzuca na stół trzydzieści monet, które gracz odnosi Bogdanowi. Bogdan dopłaca pięć monet za fatygę.
   - Skutki: sława +2, Srogość +1. Dziennik: „Dłużnik Bogdana: odebrałeś pieniądze siłą. Jakub Cię nie lubi.” Jakub od teraz nie rozmawia z graczem.
2. **Znaleźć robotę.** „A gdybyś dostał robotę, to byś oddał?”
   - Jakub: „Gdybym miał pracę, oddałbym wszystko co do grosza!”
   - Giermek: „Wojtek, stajenny, potrzebuje beczek na paszę. Idź do niego.”
   - Jakub: „Dobrze. Spróbuję.”
   - Po trzech dniach: Bogdan: „Jakub był tu wczoraj i oddał dziesięć monet. Mówi, że resztę da w ratach, bo Wojtek płaci za beczki. To twoja robota?”
   - Giermek: „Moja.”
   - Bogdan: „No to jedno piwo na koszt karczmy.”
   - Skutki: sława +2, Litościwy +1. Dziennik: „Dłużnik Bogdana: Jakub dostał pracę u Wojtka i spłaca dług w ratach.”

## E. Barwnik Anny (Anna, tkaczka)
Wyzwalacz: rozmowa z Anną, nowa odpowiedź „Wyglądasz na zmartwioną.”.
- Anna: „Zginął mi barwnik z jagód. Cały dzban. Miałam farbować sukno na jarmark.”
- Anna: „Nie oskarżam nikogo. Ale ktoś był przy moim domu, gdy mnie nie było.”

Odpowiedź gracza:
1. „Znajdę go.” → Anna: „Dziękuję. Dzban stał przy pralni.”
   - Dziennik: „Barwnik Anny: ktoś ukradł dzban jagodowego barwnika sprzed domu tkaczki.” `quest43.barwnik = 1`.
2. „Nie mam czasu.” → Anna: „Rozumiem.” Stan bez zmian.

Poszukiwania:
- Marysia, uczennica zielarki: „Widziałam wczoraj Zosię z niebieskimi palcami. Chyba coś barwiła.” (Marysia mówi to tylko na pytanie o barwnik.)
- Zosia, córka młynarza (rozmowa):
  - Giermek: „Zosiu, masz niebieskie palce.”
  - Zosia: „To… z jagód. Zbierałam.”
  - Giermek: „Anna zgubiła barwnik. Wiesz coś o tym?”
  - Narracja: Zosia spuszcza głowę i szura butem w ziemi.
  - Zosia: „Chciałam tylko jednej wstążki. Dla Wojtka stajennego. Nie miałam czym zapłacić, a Anna by nie sprzedała.”
  - Dziennik: „Barwnik Anny: sprawczynią okazała się Zosia, córka młynarza. Wzięła barwnik, by ufarbować wstążkę.” `quest43.barwnik = 2`.

Odpowiedź gracza:
1. **Donieść.** Giermek (u Anny): „To Zosia. Wzięła, bo chciała ufarbować wstążkę.”
   - Anna: „Zosia? Ta mała? Powiem jej matce.”
   - Skutki: sława +1, Srogość +1. Zosia przestaje rozmawiać z graczem. Anna oddaje pięć monet w podzięce.
2. **Przemilczeć.** Giermek: „Nie znalazłem sprawcy. Ale przyniosę ci nowe jagody.”
   - Giermek (do Zosi): „Anna dostanie jagody ode mnie. Tylko nie bierz już cudzego.”
   - Zbierz dziesięć jagód (zbieractwo v43) i oddaj Annie.
   - Anna: „Dziękuję. Nowy barwnik będzie lepszy od starego.”
   - Skutki: sława +1, Litościwy +1. Zosia mówi przy młynie: „Dziękuję, że mnie nie wydałeś. Jestem ci winna.” (przez tydzień daje rabat na mąkę).
- Dziennik: „Barwnik Anny: sprawa zakończona.” `quest43.barwnik = 3`.

## F. Skóra Alfy (Bartosz, łowczy)
Wyzwalacz: poziom 3 lub wyższy, rozmowa z Bartoszem w chacie w lesie. Wymaga ukończonej lekcji polowania z v43.
- Bartosz: „Jest coś, co mnie gryzie.”
- Bartosz: „Wilk. Większy od innych. Alfa. Zagryzł dwie owce Stacha i pokaleczył mi psa.”
- Bartosz: „Chodzi za wsią, wokół starego jaru. Sam bym poszedł, ale już nie ten wiek.”

Odpowiedź gracza:
1. „Zabiję go.” → Bartosz: „Uważaj. Alfa nie atakuje sam. Są z nim młodsze.”
   - Dziennik: „Skóra Alfy: wilk alfa grasuje w lesie za wsią. Bartosz prosi, byś go zabił.” `quest43.alfa = 1`.
2. „Jeszcze nie jestem gotowy.” → Bartosz: „Poczekam.” Stan bez zmian.

Walka: wilk alfa (boss, poziom 4, około 40 PŻ) w jarze z dwoma młodymi. Po zabiciu przedmiot „Skóra Alfy”.
- Dziennik: „Skóra Alfy: alfa nie żyje. Zanieś skórę Bartoszowi.” `quest43.alfa = 2`.

Rozmowa u Bartosza:
- Bartosz: „Zrobione?”
- Giermek: „Leży w jarze. Mam skórę.”
- Narracja: Bartosz bierze skórę, długo ją ogląda i przesuwa po niej szorstką dłonią.
- Bartosz: „Piękna. Taka trafia się raz na dziesięć lat.”

Odpowiedź gracza:
1. **Oddać.** „Weź ją. Zrób coś użytecznego.”
   - Bartosz: „Uszyję ci kaftan. Lekki, ciepły i trzyma cios. Wróć za trzy dni.”
   - Skutki: sława +3, Litościwy +1, po trzech dniach kaftan z Alfy (lekka kamizela, wartości do ustalenia przy wdrożeniu).
2. **Sprzedać.** „Mam dla niej lepszego klienta.”
   - Bartosz: „Rób, jak uważasz. Wojciech da ci za nią czterdzieści monet. Nie moja sprawa.”
   - Skutki: sława +3, Chciwość +1, sprzedaż kupcowi Wojciechowi za czterdzieści monet.
- Dziennik: „Skóra Alfy: alfa nie żyje, a las jest bezpieczniejszy.” `quest43.alfa = 3`.

## Do ustalenia przy wdrożeniu
- Nowi NPC: Stach (rolnik, zagon kapusty), Olek (chłopak, po zadaniu A przy ulach), Jakub Bednarz (chata przy młynie). Wyglądy według wzorców z `design/STYL.md`.
- Mechaniki nowe: czuwanie w nocy w jednym miejscu (A), eskorta NPC idącego za graczem (C), wilk alfa jako boss (F).
- Mechaniki gotowe: polowanie i zbieractwo z v43 (B, E).
- Wszystkie teksty po drugiej korekcie (CLAUDE.md).
