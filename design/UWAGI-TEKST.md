# Uwagi do tekstów (do poprawki na czacie)

Teksty spoza zaakceptowanych plików dialogów, dopisane przy wdrożeniu. Wszystkie po drugiej korekcie. Stan 9.12.2026: wszystko do v53.0 zaakceptowane, nowe wpisy dopisywać niżej jako „do oceny”.

## v50.0, Rodzina z łaźni (`rodzina-v50.js`) — zaakceptowane 9.12.2026 (v53.2)
- Odpowiedzi gracza: „Kąpiel.”, „Przyniosłem zioła.”, „Zapłać.”, „Wrócę później.”, „Do widzenia.”. U Marty po przyznaniu się Bogny: „Bogna przyznaje, że miałaś rację, i cię przeprasza.” (w pliku dialogów nie było kwestii gracza w tym miejscu).
- Wpisy w dzienniku, których nie było w pliku: zbieranie („Marta powiedziała, gdzie rosną rumianek i szarotka. Nazbierasz je sam na łąkach.”), kupno („kupiłeś zioła od Marty. Zanieś je Bognie.”), zebrane („masz po dwa pęki rumianku i szarotki. Zanieś je Bognie.”), przyznanie („Bogna przyznała się i przeprasza Martę. Przekaż jej to.”).
- Kronika: „Kąpiel w łaźni: gorąca woda i czysty ręcznik. Stamina pełna.”, „Wywar na koszt łaźni: stamina odnowiona jak po lekkim posiłku.”, „Zebrałeś pęk rumianku. Rumianek 1/2, szarotka 0/2.”.
- Marta o rumianku: „przy strumieniu” → „na łąkach, w trawie” (na łąkach nie ma strumienia; v53.2).
- Wpisy kielicha przepisane na zwrot do gracza („Obiecałeś księdzu…”, „Przy Brunonie znalazłeś…”, „Oddałeś kielich. Mateusz objaśnił Ci…”), stare zapisy podmieniane przy wczytaniu (v53.2).

## v51.0, Rodzina z łaźni, kroki 4–6 — zaakceptowane 9.12.2026 (v53.2)
- Odpowiedzi gracza: „Czytaj.” (Jagna), „Wręcz jej przepisany wpis.”, „Przeczytaj wpis na głos.”, „Gniewosz przekuje napierśnik twojego ojca. Brakuje mi monet.”, „Pochowałem go pod starym dębem przy trakcie.”, „Jeszcze nie wiem.” (przy kopcu), „Potrzebuję żelaza dla Gniewosza.”, „Gniewosz potrzebuje dwóch skór na podszewkę.”, „Upoluję sam.”, „Mam żelazo, skóry i monety.”.
- Nowe kwestie NPC: Kupiec Wojciech „Towar z miasta, uczciwa cena. Czego szukasz?” i „Żelazo mam, w sztabach z miejskiej kuźni. Cztery monety za sztukę.”; Bartosz „Dobre skóry zawsze mam. Pięć monet za sztukę, a jak upolujesz sam, to i taniej wyjdzie.”.
- Narracja przy 4d bez kartki: „Czytasz Bognie wpis na głos.”.
- Wpisy w dzienniku spoza pliku: 6a/6b przy wyborze („postanowiłeś powiedzieć Bognie, gdzie leży jej ojciec.”, „postanowiłeś powiedzieć o kopcu tylko Jagnie.”), po 6a („Bogna była na grobie ojca. Dziękuje, że jej powiedziałeś.”), po 6b („powiedziałeś Jagnie, gdzie leży jej dziadek. Obiecała, że matka się nie dowie.”). Bieżące kroki w dzienniku (lista „Poproś Mateusza…”, „Odwiedź kopiec…” itd.).
- 4a, gdy gracz nie był jeszcze u Bogny: bez kwestii „Znam ją. Wyrzuciła mnie za drzwi.” i bez „Bo wie, kim był jej ojciec.”, Mateusz od razu wymienia resztę imion.
- 4c: kłamstwo przy zażyłości 0 daje 0, a nie −3 (licznik 0–10).

## v52.0, romans z Jagną i obiad u Bogny (`romans-v52.js`) — zaakceptowane 9.12.2026 (v53.1)
- **Cztery rozmowy z Jagną** (raz dziennie, zażyłość +1, odpowiedź „Porozmawiaj z nią chwilę.”), nowe teksty:
  1. Jagna: „To twój koń stoi przy stajni?” / Giermek: „Chaber. Był Dobromira, teraz jest mój. Chyba.” / Jagna: „Chyba?” / Giermek: „Słucha mnie, kiedy ma ochotę.” / Jagna: „Jak mama. Ją też trzeba najpierw nakarmić, a dopiero potem o coś prosić.”
  2. Jagna: „Wiesz, ile wiader wody trzeba, żeby napełnić jedną balię? Dwadzieścia. Liczyłam.” / Giermek: „Codziennie?” / Jagna: „Codziennie, odkąd umiem unieść wiadro.” / Narracja: Jagna pokazuje Ci dłonie zaczerwienione od gorącej wody. / Jagna: „Tylko nie mów mamie, że się skarżyłam.”
  3. Jagna: „Opowiedz mi coś z drogi. Byle nie o bitwach, o bitwach opowiadają wszyscy.” / Giermek: „Raz spaliśmy w stodole, w której ktoś trzymał kozę. Rano zjadła Dobromirowi popręg.” / Jagna: „I co on na to?” / Giermek: „Kupił ją. Mówił, że takiego charakteru szkoda na rosół.” / Narracja: Jagna śmieje się tak głośno, że Dorota wygląda zza pralni.
  4. Jagna: „Zawsze to ja pytam. Ty o nic nie pytasz.” / Giermek: „To o co mam zapytać?” / Jagna: „Na przykład o to, czego chcę.” / Giermek: „Czego chcesz?” / Jagna: „Jeszcze nie wiem. Ale miło, że ktoś w końcu zapytał.”
- Krótkie kwestie spoza plików: Jagna obrażona „Nie mam ci nic do powiedzenia.”, Jagna przez tydzień ciszy „Nie teraz. Daj mi trochę czasu.”, Bogna przez tydzień ciszy „Kąpiel możesz wziąć. Rozmawiać nie będziemy.”, Bogna po odmowie obiadu „To nie. Groch nie zając, nie ucieknie.”, Dorota po „Powiem o tym Bognie.”: „Powiedz. Ona i tak wie, co widzę.”, koniec krótkiego obiadu (romans trwa): narracja „Bogna odprowadza Cię do drzwi.” i Bogna „Dziękuję, że przyszedłeś. Drzwi znasz.”, wyjście bez słowa: „Wstajesz i wychodzisz. Bogna nie odprowadza Cię do drzwi.”, po nocy u Bogny: „Budzisz się o szóstej w izbie Bogny.”.
- Odpowiedzi gracza spoza plików: przy zaproszeniu na obiad „Chętnie.” / „Dziś nie mogę.”, „Powiem o tym Bognie.” (u Doroty), „Wyjdź bez słowa.”.
- Wpisy w dzienniku spoza plików: przy krótkim obiedzie „Obiad u Bogny: zjadłeś obiad z Bogną i Jagną.”, wybór w R4 („Bogna wie o wszystkim. Wybrałeś Jagnę.” / „Zostawiłeś Jagnę.” / „nie umiałeś wybrać. Bogna i Jagna nie chcą Cię widzieć przez tydzień.”). Kronika po R3: „Budzisz się o świcie w obozie, wypoczęty.”.
- Poprawki korektorskie tekstów z `BOGNA-WIECZERZA.md`:
  - „W tym jest najgorsze. Że to zawsze jest prawda, i zawsze za późno.” → „To jest w tym najgorsze. Że to zawsze prawda i zawsze za późno.”
  - Groźba wobec Doroty: „Nie masz nic, czego by nikt nie widział, a jeśli powiesz, pożałujesz.” (niejasny sens) → „Nic nie widziałaś. A jeśli komuś powiesz, pożałujesz.”
  - Dorota: „Nie ma potrzeby tak.” → „Nie ma potrzeby tak się unosić.”
  - Jagna: „Mama się nie wypiera. Zapytałam ją. A ty tak.” → „Mama się nie wyparła. Zapytałam ją. A ty się wypierasz.”
  - Bogna w R4 (po nocy): „Obie na raz nie wchodzi w grę.” → „Obie naraz nie wchodzą w grę.”
- Dorota przy zapłacie: „nie lubię tajemnic” → „za darmo tajemnic nie trzymam” (decyzja użytkownika, v53.1).

## v53.0, mikstury (`mikstury-v53.js`) — zaakceptowane 9.12.2026
- Marta, sklep: „Flaszki z dobrego szkła, a w środku moje wywary. Starą flaszkę zostawisz u mnie, umyję ją dla kogoś innego.” Wywary: „Wywar pije się w walce, nie przed nią. Działa krótko, więc nie marnuj go na byle wilka. W pasie zmieści się jeden.” Odpowiedź gracza: „Flaszki i wywary.”, „Wywary wzmacniające.”, „Wrócę później.”.
- Nazwy: Flaszka życia, Flaszka staminy (zwykła, dobra, mistrzowska), Wywar siły, Wywar wytrwałości, Wywar skupienia (zwykły, dobry, mistrzowski).
- Kronika: „Łyk z pasa nie kosztuje tury.”, „We flaszce: 2 łyki.”, „W tej turze już piłeś. Jeden łyk z pasa na turę.”, „Jedno wzmocnienie już działa.”, „Wzmocnienie działa tylko w walce.”, „Flaszka jest pusta. Napełnisz ją snem w obozie.”, „Dolewasz miksturę do flaszki.”, migracja: „Pas ma teraz stałe flaszki życia i staminy. Mikstury z pasa przełożyłeś do sakwy.”.

## v54.0, przysługi dla Jagny (`przyslugi-v54.js`) — wdrożone bez akceptacji (prośba użytkownika), do ewentualnej oceny
- Wszystkie teksty w `design/DIALOGI-PRZYSLUGI.md`. Kronika: „Kupujesz czerwoną wstążkę. −3 monety.”. Nowa postać tylko w dialogu: Maciek, parobek (bez postaci na mapie).

## v55.0, Jagna zostaje w Brzezinach (`romans-v52.js`) — wdrożone bez akceptacji, do ewentualnej oceny
- Wszystkie teksty w `design/DIALOGI-ROMANS-DALEJ.md`. Kronika: „Wieczór z Jagną. Stamina pełna.”.
