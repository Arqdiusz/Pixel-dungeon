# Wątek: Brunon i las (szkic z 9.12.2026, do akceptacji)

**Cel.** Odzyskać kielich z obozu Brunona i rozstrzygnąć, co zrobić z zabójcą Dobromira, czyli jak wyegzekwować dług, który ma wobec mistrza i wobec kościoła.

**Stan w grze (v47.0).** Zadanie G już działa: mapa „Las — obóz Brunona”, dwaj zbójcy kościelni (po 14 życia) i Brunon (22–34 życia, zależnie od ran z prologu). Po jego pokonaniu wypadają kielich i Maul Brunona, a Mateusz daje nagrodę. W obozie nie ma jednak żadnej rozmowy ani wyboru. Ten wątek dodaje scenę przed walką, okrzyki w walce, scenę po walce z wyborem i skutki we wsi. Walka i nagroda od Mateusza zostają.

**Wyzwalacz.** Pierwsze wejście na mapę obozu, dopóki kielich leży w obozie (`S.quest.chaliceDropped` nie jest ustawione). Nie wymaga przyjęcia zadania od Mateusza.

**Uczestnicy.** Brunon Żelazny, dwaj zbójcy kościelni (bez imion), Giermek. Reakcje: Mateusz, Gniewosz, Bartosz, Janek, Bogna.

**Głos Brunona.** Mówi wolno i rzeczowo, z dumą człowieka, którego jeszcze nikt nie pokonał. Zezuje, ma własną, prostą logikę i nie przeprasza z serca. Jedna kwestia w scenie po walce jest wyjątkiem.

**Motyw.** W księdze Dobromira przy każdym imieniu stoi słowo „winien”. Ten wątek zadaje to samo pytanie z drugiej strony: co zrobić z kimś, kto jest winien nam. Każde zakończenie to inny sposób odebrania długu: krwią, wygnaniem, złotem albo pracą.

## Wybory gracza i skutki

| Wybór | Kiedy | Skutki |
|---|---|---|
| Wyzwanie na pojedynek | wejście do obozu | `brunon.pojedynek = 1`, sława +1, zbójcy stoją z boku do połowy życia Brunona |
| Wyrok | po walce | `brunon.losy = zabity`, srogość +1 |
| Wygnanie | po walce | `brunon.losy = wolny`, litość +1 |
| Okup | po walce | `brunon.losy = okup`, chciwość +1, sława −1, skrytka z łupem |
| Pokuta | po walce | `brunon.losy = pokuta`, litość +2, sława +1, Brunon odrabia winy w Brzezinach |
| Powiedzieć Brunonowi o grobie | tylko po pokucie | `brunon.kopiec = 1` |

Sława +5 za zwrot kielicha (zadanie G) zostaje bez zmian. Pozostałe wartości są propozycją, ostatecznie dostroi je sesja o sławie (`SLAWA.md`). Kielich i maul trafiają do gracza w każdym zakończeniu.

## Zakończenia
- **Wyrok.** Brunon ginie. Las cichnie, wieś odetchnie. Zabójca mistrza płaci życiem, a Giermek nie czuje tego, czego się spodziewał.
- **Wygnanie.** Brunon odchodzi z lasu bez młota i bez ludzi. Żyje na wolności i może wrócić w rozdziale drugim.
- **Okup.** Brunon wykupuje życie skrytką i odchodzi. Gracz jest bogatszy, ale kupiecki, a nie rycerski.
- **Pokuta.** Brunon sam idzie do księdza i rąbie drewno przy kościele. Wieś patrzy na niego krzywo. Po jakimś czasie może zapytać o grób mistrza.

## Zależności od innych wątków
- **Kielich i tarcza (milestone 2).** Brunon poznaje konia Dobromira, a jeśli gracz ma tarczę (w ekwipunku lub jukach), także tarczę. Nowe kwestie Mateusza po zwrocie kielicha zastępują dziś jedną, która zakłada, że Brunon nie żyje.
- **Krok 4a (księga).** Jeśli `rodz.imiona = 1`, w scenie po walce pada rozmowa o słowie „winien”.
- **Krok 5 (zbroja).** Gniewosz mówi o wgnieceniu po młocie Brunona. Dochodzi jedna reakcja zależna od `brunon.losy`.
- **Krok 6 (grób).** Scena „Brunon pyta o grób” i krzyż na kopcu. Szczegóły w sekcji 6. Rozkopanie grobu w kroku 6c nie jest nigdy sprawką Brunona-pokutnika. Przy `wolny` i `okup` może nią być (do decyzji przy kroku 6).
- **Sława i przydomki (sesja 12).** Wartości litości, chciwości i srogości z tabeli powyżej.
- **Rozdział drugi (sesja 13).** Brunon `wolny` lub `okup` może wrócić jako najemnik w mieście pod zamkiem.

## Do narysowania
- Brunon ranny (bandaż na boku) jako wariant portretu w obozie. Nowy wygląd obozu jest częścią przepisania lasu w stylu wsi (CLAUDE.md, Świat).
- Brunon-pokutnik: ten sam typ postaci bez młota, w prostej koszuli, na mapie wsi przy kościele z pniakiem i stosem polan.
- Skrytka pod zwalonym świerkiem (świeżo rozkopana ziemia) i ikona skrzynki.
- Krzyż z nieociosanej kłody jako wariant kopca z sesji 2.

## Status
Etap **D**: dialogi napisane i po korekcie, czekają na akceptację użytkownika (A).

---

## Dialogi
Zasady jak w pozostałych plikach: narracja zwraca się do gracza wielką literą („Cię”, „Ty”), kwestie postaci mówią małą („cię”, „ty”).

### 1. Obóz: wejście
Scena jednorazowa przy pierwszym wejściu na mapę obozu.
- Narracja: Ścieżka kończy się na polanie. Nad kotłem unosi się dym, dwaj zbójcy dzielą się bochnem, a pod świerkiem siedzi olbrzym z obandażowanym bokiem. Maul leży przy nim w zasięgu ręki.
- Zbójca: „Szefie, ktoś jedzie.”
- Brunon: „Widzę. Mam oczy. Dwa, tylko trochę osobno.”
- Narracja: Brunon mruży jedno oko, żeby Cię w ogóle złapać w ostrość.
- Brunon: „Ten koń. Znam tego konia. To dzieciak od tamtego starego.”

Jeśli gracz ma tarczę Dobromira w ekwipunku lub jukach:
- Brunon: „I ta tarcza. Złote pole. Chciałem po nią wrócić, ale ten twój stary tak mnie urządził, że do lasu ledwo doszedłem.”

Dalej:
- Brunon: „Po co przyjechałeś, dzieciaku? Po pomstę czy po kielich?”

Odpowiedź gracza:
1. **„Po kielich z kościoła w Brzezinach.”**
   - Brunon: „Kielich. Srebrny, ciężki i nikt go nie chce kupić. Ale jest mój.”
   - Brunon: „Chłopaki, dzieciak chce nasz kielich. Wytłumaczcie mu.”
   - Narracja: Zbójcy wstają, a Brunon sięga po maul. Walka z całą trójką.
2. **„Za mojego mistrza.”**
   - Brunon: „Mistrz. Ten ze złotą tarczą. Mocno bił. Dostałem raz i do dziś mi dzwoni w głowie.”
   - Narracja: Brunon wstaje powoli, ale kiedy już stoi, nad polaną robi się mniej nieba. Walka z całą trójką.
3. **„Stań ze mną sam na sam. Bez swoich ludzi.”** (`brunon.pojedynek = 1`, sława +1)
   - Brunon: „Sam na sam. W moim obozie. Przy moich ludziach.”
   - Zbójca: „Szefie, ranny jesteś.”
   - Brunon: „Ranny, ale nie na tyle, żeby przy chłopakach przyznać, że się boję dzieciaka. Siedzieć! To moja robota.”
   - Narracja: Zbójcy cofają się pod drzewa. Brunon bierze maul i przechyla głowę, żeby spojrzeć na Ciebie obydwoma oczami. Nie wygląda na to, żeby mu to pomagało.
   - Walka tylko z Brunonem, do chwili opisanej w sekcji 2.

### 2. Walka: okrzyki
Krótkie wpisy w kronice walki, bez przerywania tury.
- Brunon, życie poniżej 75%: „Ała. Znowu. Nie lubię, jak mnie biją.”
- Brunon, życie poniżej połowy, bez pojedynku: „Bijesz jak tamten stary. Skąd to znasz?”
- Brunon, życie poniżej połowy, po wyzwaniu na pojedynek:
  - Narracja: BRUNON ŁAMIE SŁOWO.
  - Brunon: „Uczciwe zasady były na pół. Do mnie, chłopaki!”
  - Narracja: Zbójcy wychodzą spod drzew i ruszają w Twoją stronę.
- Obaj zbójcy padli, Brunon stoi: „Zostałem sam. Nie lubię być sam.”

### 3. Na kolanach
Wyzwalacz: życie Brunona spada do zera. Zamiast natychmiastowego łupu rozpoczyna się scena.
- Narracja: Maul wypada Brunonowi z rąk i grzęźnie w trawie. Brunon osuwa się na kolana, trzymając się za bok.
- Brunon: „Dość. Dość! Bierz młot, bierz kielich, bierz wszystko!”
- Narracja: Jeśli któryś zbójca jeszcze stoi, rzuca nóż i znika między drzewami.

Jeśli `brunon.pojedynek = 1`:
- Giermek: „Złamałeś słowo.”
- Brunon: „A ty w nie uwierzyłeś, dzieciaku. Za to też się płaci.”

Dalej:
- Giermek: „Dlaczego ograbiliście kościół?”
- Brunon: „Zima była, a w kościele stało srebro. Srebro nie pleśnieje.”
- Giermek: „A mój mistrz?”
- Brunon: „Zabiłem. Pierwszy mnie rąbnął, to się odwdzięczyłem. Nie po rycersku, wiem. Honor to rzecz dla tych, co mają co jeść.”
- Narracja: Brunon wpatruje się w trawę. Zez jakby mu zelżał.
- Brunon: „Jeden raz w życiu coś mnie wzięło. Ten twój stary. I wiesz, co mnie najbardziej gryzie? Jak padał, nie patrzył na mnie ze złością. Patrzył, jakby coś mi wisiał i nie zdążył oddać.”

Jeśli `rodz.imiona = 1`:
- Giermek: „W jego księdze przy każdym imieniu stoi słowo »winien«.”
- Brunon: „Czyli on wszystkim coś wisiał. Nawet tym, co go zabili.”

Wybór:
- Narracja: Klęczy przed Tobą człowiek, który zabił Twojego mistrza. Maul leży poza jego zasięgiem. Decyzja należy do Ciebie.

Odpowiedź gracza:
1. **„Zabiłeś mojego mistrza. Za to płacisz.”** → Wyrok
2. **„Zbieraj się z lasu. Jeśli jeszcze raz cię zobaczę, nie będzie rozmowy.”** → Wygnanie
3. **„Masz skrytkę. Powiedz, gdzie, a odejdziesz żywy.”** → Okup
4. **„Pójdziesz do księdza w Brzezinach. Odpracujesz kościelne srebro i to, co zrobiłeś.”** → Pokuta

### 3a. Wyrok
- Brunon: „Tak myślałem. Tylko szybko, dzieciaku.”
- Narracja: Kończysz to szybko. W obozie robi się cicho, tylko ogień trzaska pod kotłem.
- Narracja: Podnosisz kielich z jego torby. Nie czujesz tego, czego się spodziewałeś. Brunon był tylko człowiekiem z młotem i zezem.
- Skutki: `brunon.losy = zabity`, srogość +1. Kielich i maul wypadają jak dotąd.

### 3b. Wygnanie
- Brunon: „Z lasu? To mój las.”
- Giermek: „Już nie.”
- Brunon: „…Kocioł zabieram. Kocioł jest mój.”
- Narracja: Brunon podnosi się, zabiera kocioł i kuśtyka na wschód między drzewa, bez młota i bez ludzi.
- Skutki: `brunon.losy = wolny`, litość +1. Obóz pozostaje pusty.

### 3c. Okup
- Brunon: „Skąd… Dobra. Pod zwalonym świerkiem, trzy kroki od strumienia. Odkładałem na starość.”
- Narracja: Pod świerkiem znajdujesz płytko zakopaną skrzynkę. Monety, kilka błyskotek i pas, który wygląda na dobry.
- Brunon: „Starość. Szkoda.”
- Narracja: Dotrzymujesz słowa. Brunon wstaje i odchodzi, oglądając się, jakby czekał na cios w plecy.
- Brunon: „Interesy robisz jak kupiec, nie jak rycerz.”
- Skutki: `brunon.losy = okup`, chciwość +1, sława −1. Skrytka: ok. 50 monet i jedna rzecz Niezwykła (liczby tymczasowe).

### 3d. Pokuta
- Brunon: „Do księdza? Wieś mnie tam ukamienuje.”
- Giermek: „Nie od razu. Ksiądz zdecyduje.”
- Brunon: „A młot?”
- Giermek: „Zostaje u mnie.”
- Narracja: Brunon wstaje powoli, jak ktoś, kto nie wierzy, że to się dzieje naprawdę.
- Brunon: „Nikt mi jeszcze nie kazał nic odrobić. Zwykle mówili, że mam zdychać.”
- Skutki: `brunon.losy = pokuta`, litość +2, sława +1. Brunon idzie do Brzezin sam. Następnego dnia stoi przy kościele jako NPC.

### 4. Mateusz: kielich i skutki
Pierwsza kwestia po podaniu kielicha: dla `zabity` bez zmian („To nasz kielich. Brunon już nie będzie się nim chwalił. Oddaj go, a objaśnię księgę.”). Dla pozostałych zakończeń:
- Mateusz: „To nasz kielich. Oddaj go, a objaśnię księgę.”

Po oddaniu kielicha, przed obecną kwestią „Dobromir zostawił Ci więcej niż ostrze…”:

**zabity**
- Mateusz: „Zabiłeś go?”
- Giermek: „Tak.”
- Mateusz: „Nie pytam, czy musiałeś. Pytam tylko, czy ci lżej.”
- Giermek: „Jeszcze nie wiem.”
- Mateusz: „To uczciwa odpowiedź.”

**wolny**
- Mateusz: „A Brunon?”
- Giermek: „Żyje. Odszedł z lasu.”
- Mateusz: „Puściłeś go. Pomodlę się, żebyś nie żałował. Za siebie i za niego.”

**okup**
- Mateusz: „A Brunon?”
- Giermek: „Żyje. Daleko stąd.”
- Mateusz: „Twój mieszek jest cięższy, niż był. Nie pytam, skąd. Powiem tylko, że grzechy spłaca się pracą, a nie złotem z cudzej skrytki.”

**pokuta**
- Mateusz: „Przyślesz mi Brunona? Tego Brunona?”
- Giermek: „Przyjdzie sam. Boi się mnie bardziej niż wsi.”
- Mateusz: „Wsi też powinien. Rok i dzień rąbania drewna i noszenia wody, potem się zobaczy.”
- Mateusz: „Powiedz mi jeszcze, dlaczego go nie zabiłeś.”
- Giermek: „Mistrz jechał spłacać długi, a nie je zbierać.”
- Mateusz: „Myślałem, że nie zdąży cię tego nauczyć. Widzę, że zdążył.”

Wpis w dzienniku zadania „Kielich i księga”:
- zabity: „Brunon Żelazny zginął w swoim obozie.”
- wolny: „Brunon Żelazny odszedł z lasu żywy. Nie wiadomo dokąd.”
- okup: „Brunon Żelazny wykupił życie skrytką i odszedł. Nie wiadomo dokąd.”
- pokuta: „Brunon Żelazny odrabia winy przy kościele w Brzezinach.”

### 5. Reakcje wsi (jedna kwestia, przy zwykłej rozmowie)
| `brunon.losy` | Gniewosz (po kwestii o wgnieceniu, krok 5) | Bartosz (w chacie) | Janek (wędrowiec, zastępuje obecną kwestię o obozie) |
|---|---|---|---|
| zabity | „Pamiątka po Brunonie? Już tylko pamiątka.” | „Cicho w lesie. Wreszcie.” | „Brunon nie żyje, mówią. Dobra wiadomość dla każdego, kto jeździ wschodnią ścieżką.” |
| wolny | „Brunon żyje, a ślad po nim został na stali. Nie lubię, jak to się nie kończy.” | „Widziałem ślady wielkich butów na wschód. Kuśtykał.” | „Brunon odszedł z lasu. Dokąd? Nikt nie wie.” |
| okup | „Brunon żyje, bo ktoś mu na to pozwolił. Niech zgadnę kto. Nie moja sprawa.” | „Pod świerkiem ktoś rozkopał ziemię. Ja tam nie kopałem.” | „Mówią, że Brunon odszedł z pustymi rękami.” |
| pokuta | „Brunon rąbie drewno u księdza? Niech tylko nie rąbie moich drzwi.” | „Podobno ten olbrzym nosi wodę dla kościoła. Las nie będzie za nim tęsknił.” | „Zbójca w Brzezinach? Dziwne czasy.” |

### 6. Brunon w Brzezinach (tylko po pokucie)
Brunon stoi przy kościele z siekierą, pniakiem i stosem polan. Kwestie przy zwykłej rozmowie, po jednej na raz:
- Brunon: „Rąbię. Ksiądz liczy polana. Jak mu się pomyli, rąbię jeszcze raz.”
- Brunon: „Wieś patrzy na mnie, jakby chciała, żebym zapadł się pod ziemię. Dobrze, że mam gruby kark.”
- Jeśli gracz ma maul: Brunon: „Tego młota mi nie pokazuj. Wolę siekierę.”

#### 6a. Brunon pyta o grób
Wyzwalacz: `brunon.losy = pokuta`, `rodz.krok` wynosi co najmniej 6 i minęło co najmniej 5 dni od pokuty. Scena jednorazowa.
- Narracja: Brunon przerywa rąbanie, kiedy do niego podchodzisz.
- Brunon: „Chłopcze. Mogę o coś spytać? Nie wyciągam łapy po nic, naprawdę.”
- Giermek: „Pytaj.”
- Brunon: „Gdzie on leży? Ten stary. Nie po to, żeby coś. Po prostu chcę wiedzieć, gdzie to jest.”

Odpowiedź gracza:
1. **„Pod starym dębem przy trakcie.”** (`brunon.kopiec = 1`)
   - Brunon: „Dziękuję.”
   - Narracja: Człowiek, który przez całe życie nikomu nie dziękował, wymawia to słowo ostrożnie, jakby sprawdzał, czy się nie rozleci.
2. **„To nie twoja sprawa.”**
   - Brunon: „Racja. Nie moja.”
   - Narracja: Brunon wraca do rąbania. Uderza ciszej niż wcześniej.

#### 6b. Krzyż na kopcu
Wyzwalacz: `brunon.kopiec = 1`, trzy dni po scenie 6a. Gracz zastaje na kopcu krzyż.
- Narracja: Na kopcu stoi nowy krzyż z nieociosanej kłody. Ciosany siekierą i bez wprawy, ale wbity w ziemię mocno.
- Dziennik: „Na kopcu Dobromira stoi nowy krzyż.”

Jeśli `rodz.grob = bogna`, następnego dnia Bogna:
- Bogna: „Ktoś postawił mu krzyż. Krzywy, ale stoi. Domyślam się, czyja to ręka. Powiedziałeś mu.”
- Giermek: „Pytał.”
- Bogna: „Zabójcy mojego ojca. Rozumiem, że miałeś swoje powody. Nie podoba mi się to.”
- Bogna: „Ale krzyż zostaje. Niech przynajmniej tyle zrobi.”
- Skutki: zaufanie Bogny −1.

Przy `rodz.grob = jagna` lub `nikt` tylko narracja i wpis w dzienniku.

---

## Do decyzji (użytkownik)
1. **Złamanie słowa w pojedynku.** Brunon dotrzymuje słowa czy łamie je w połowie życia, jak w prologu, gdzie zabił Dobromira podstępem? Rekomendacja: łamie. Jest spójny z prologiem, a wyzwanie daje tylko połowiczną przewagę.
2. **Zakończenie Okup.** Zostawić czy wyciąć? Rekomendacja: zostawić. Daje przydomkowi Chciwy pierwszy wyraźny wybór w grze.
3. **Pokutnik w Brzezinach.** Zostaje na stałe, jako stały NPC bez dalszych zadań, czy po „roku i dniu” znika lub zostaje dzwonnikiem? Rekomendacja: zostaje na stałe, to najtańsze w kodzie.
4. **Ziarno wątku Lisa.** Czy Brunon ma wspomnieć o rudym zleceniodawcy kościelnego rabunku? Rekomendacja: nie teraz. Dopiszemy w sesji 11, kiedy ustalimy Lisa.

## Do ustalenia przy wdrożeniu (sesja 10, Claude Code)
- Po pokonaniu `brunonCamp` zamiast natychmiastowego łupu rozpoczyna się scena „Na kolanach” (jak `prologueBoss` z życiem 1). Kielich, maul i reszta łupu wypadają dopiero po wyborze.
- W pojedynku zbójcy kościelni stoją bezczynnie do połowy życia Brunona.
- Migracja: zapis z `S.quest.chaliceDropped = true` dostaje `brunon.losy = zabity`.
- `priestDialog` i okno nagrody: nowe kwestie Mateusza według `brunon.losy`.
- Brunon-pokutnik jako NPC wsi przy kościele, grafika z istniejącego typu `brunon`.
- Liczby (skrytka, sława, litość) tymczasowe.
