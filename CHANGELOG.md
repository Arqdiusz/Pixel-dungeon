# CHANGELOG — Giermek / Ostatnia droga

Format: `## vXX — opis (data lub status)`
Oznaczenia: ✅ = wgrane do repo / GitHub Pages; 📦 = przygotowana paczka, nie wgrane; 🔧 = w toku

---

## v96.0 — Obóz z dala od traktu, lekcja mapy i finał z Brunonem 🔧

**Data:** 2026-12-28

- **Pasek rundy w walce** sięga do krawędzi okna gry (zostawał odstęp po dawnym przycisku Opcji). Przy czterech i więcej wrogach karty się zwężają, więc cała kolejka z Brunonem mieści się bez ucinania.
- **Zejście z traktu:** po wilkach nie otwiera się od razu okno Obóz. Kółko prowadzi na polanę na południe od drogi, tam Zbyszko stawia namiot i rozpala ogień. Napad w nocy dzieje się przy tym ognisku, rano obóz znika.
- **Nauka obozu (13 krótkich kroków):** do czego służą zakładki, składniki „masz / potrzeba”, bonus z posiłku, cztery rodzaje odpoczynku, ryzyko napadu. Okno pokazuje w prologu prawdziwe ryzyko zamiast „bezpiecznie”.
- **Lekcja „Plansza i mapa”** o świcie: lupa, oko, kompas, mapa okolicy i mapa świata.
- **Finał z Brunonem na planszy** (`final-v96.js`): Brunon podchodzi i uderza młotem, Dobromir tnie go przez bok i pada, Brunon zabiera Tarczę Rodu i ucieka do lasu, za nim zbóje i juczny koń. W czasie pożegnania mistrz leży na trakcie, a Zbyszko stoi przy nim. Dotknięcie planszy przyspiesza scenę.
- Dwa zdania zmienione, żeby pasowały do nowej kolejności: Dobromir każe zejść na polanę, przycisk „Zejdź z traktu”.
- Pliki: `final-v96.js` (nowy), `samouczek-v89.js`, `przewodnik-v93.js`, `render-1.js`, `walka-v77.js`, `kraina-v58.js` (`M.rek`), `ui-v39.js/.css`, `opcje-v47.css`, `oboz-v70.js`, `story.js`. Zapisy bez migracji: zapis z obozu sprzed zmiany działa dalej, tylko bez namiotu.

---

## v95.3 — Dopieszczony prolog ✅

**Data:** 2026-12-28

Przejście całego prologu dotykiem na ekranie telefonu, od pierwszej planszy do rozmowy z księdzem. Dialogi bez zmian.

- **Łup na planszy otwiera się dotykiem.** Okno zamykało się w tej samej chwili, bo kończący dotknięcie „click” trafiał już w nie. Teraz liczy się tylko kliknięcie zaczęte w tym samym oknie.
- **Zmęczenie ma sens:** po wilkach Dobromir ma 20% staminy, a po przerwanym śnie 40% (dotąd gra pisała „staminy jest mało” przy pełnym pasku).
- **Rana przed Brunonem widoczna:** życie nie spada po cichu ze 110 do 35 w trakcie rozmowy. Na początku walki nad Dobromirem wyskakuje czerwona liczba, a kronika mówi, co się stało.
- **Obóz pokazuje tego, kim grasz:** w prologu życie i staminę Dobromira, a dymek po posiłku prawdziwą liczbę („+7 życia” zamiast „+0”). Nowy pasek Moc pokazuje, że wraca po Noclegu.
- **Twarze:** nocni zwiadowcy, Pyszałek i Młody wilk mają obrazy w stylu reszty (dotąd rysunki zastępcze, wilk wyglądał jak kot). Napadnięty kupiec nie uśmiecha się już na początku rozmowy.
- **Samouczek do samego końca:** przy księdzu mruga duży przycisk z podpowiedzią. Kroki liczą się od pierwszego pokazanego (dotąd obóz zaczynał od „krok 4 z 7”).
- **Nic nie odciąga od pierwszego zadania:** złodziej we wsi i lekcja zbierania czekają na rozmowę z księdzem.
- Drobne: podpis plansz, monit i przycisk „Dalej” w krojach pisma gry, „Wataha wychodzi z lasu.” zamiast „Tutorial wilków.”, „Broń się jak w nocy”, „Basior” bez przecinka.
- Pliki: `samouczek-v89.js/.css`, `przewodnik-v93.js`, `oboz-v70.js`, `meals-v44.js`, `dotyk-v84.js`, `walka-v77.js` (`Walka77.napis`), `dialog-v45.js`, `world-1.js`, `combat.js`, `ui-v39.js`, `ui-v40.css`, `story.js`. Zapisy bez zmian.

---

## v95.2 — Korekta dialogów wsi i dziennika ✅

**Data:** 2026-12-28

- Przeczytane wszystkie rozmowy wsi i okolic (kowal, Stach, Radosz, maruderzy, młyn, ule, barwnik, dłużnik, wóz, jama, sznur, list, niedźwiedź, trakt, Chaber). Są naturalne i trzymają się zasad z `design/TEKSTY.md`, więc poprawione tylko miejsca, które zgrzytały: Radosz o grzybach, Stach po zatrzymaniu mięsa, „oni” w liście Radosza (chodzi o kupców), „Dzień dobry” kupca na „Szczęść Boże”, Bogdan mówi do jednej osoby, Bartosz bez „napalili się”.
- Dziennik zgodny z nowym prologiem: „Ostatnia wola” mówi o zawiezieniu księgi do księdza Mateusza, rana po Basiorze dotyczy Dobromira, a po kielichu Mateusz objaśnia nauki z księgi.
- W całej grze „ci”, „cię”, „ciebie”, „tobie”, „twój” małą literą w środku zdania (kronika, dziennik, karty, podpowiedzi, rozmowy rodziny i romansu).
- Mechanika i zapisy bez zmian. Testy 73/73.

---

## v95.1 — Prolog napisany od nowa: naturalne dialogi i logiczny ciąg zdarzeń ✅

**Data:** 2026-12-27

- **Ciąg przyczyn i skutków:** Dobromir mówi o „starym długu” w Brzezinie; nocni napastnicy to zwiadowcy bandy („Sprawdzali, co wieziemy”); kupiec mówi, że dwóch zbójów nie wróciło na noc; w zasadzce zbój woła herszta po imieniu, więc Zbyszko zna imię Brunona, a ksiądz dodaje przydomek; rana od Basiora otwiera się w walce i przez nią Dobromir ginie; Brunon bije młotem, a nie „tnie”.
- **Ostatnia wola:** Dobromir prosi o obietnicę, zanim gracz ją składa („Obiecuję, panie.” / „Panie, ja nawet liter nie znam…”), pasuje Zbyszka bez świadków („Zapracuj, żeby uwierzyli”) i każe odebrać tarczę rodu.
- **Ksiądz Mateusz:** zagląda do księgi i odkłada rozmowę o imionach do powrotu z kielichem; po scenie z tarczą „Ufam ci, chłopcze”.
- **Język:** pełne zdania zamiast skrótów, „panie” + forma „wy” do rycerza i starszych, odpowiedzi gracza w głosie postaci (w prologu lekcje jako odpowiedzi Zbyszka, koszt w dopisku). Kupiec Wojciech w Brzezinie sam się domyśla śmierci Dobromira.
- Zasady pisania i łańcuch zdarzeń: `design/TEKSTY.md`. Mimika Brunona działa też dla „Herszt z młotem” (`grafiki-v61.js`).
- Pliki: `story.js`, `samouczek-v89.js`, `prolog-v60.js`, `mateusz-v48.js`, `grafiki-v61.js`. Mechanika i zapisy bez zmian. Testy 73/73.
## v95.0 — Umiejętności i biegłość broni ✅

**Data:** 2026-12-27

- **Nowa zakładka „Umiejętności”** w oknie postaci (Postać, Umiejętności, Ekwipunek, Koń). Zbieractwo i Polowanie pokazują poziom, wprawę, co dają teraz i co da następny poziom; Gotowanie pokazuje przepisy i działający posiłek. Dotknięcie karty otwiera szufladę ze wszystkimi poziomami i tym, skąd bierze się wprawa.
- **Biegłość broni:** pięć rodzin (krótka, miecze, topory, obuchowa, drzewcowa). Celny cios daje 1 punkt, parowanie 2, najwyżej 12 z jednej walki. Poziomy przy 20, 60, 120, 200 i 300 punktach. Każdy daje +2% parowania tą bronią, od 2. poziomu Mocny cios jest tańszy o 1 STA, od 4. o 2. Poziom 5 to riposta: zwykły cios pieszo zaraz po parowaniu nic nie kosztuje.
- Ataki i dawne „Lekcje mistrza” (teraz „Nauki Dobromira”) przeszły z Postaci do Umiejętności. W prologu zakładka pokazuje tylko ataki Dobromira.
- Złoty romb przy zakładce i plakietka na karcie, gdy umiejętność wzrośnie; przy pierwszym razie krótka lekcja.
- Stare zapisy działają bez zmian, biegłość zaczyna się od zera.
- Pliki: `bieglosc-v95.js`, `umiejetnosci-v95.js`, `umiejetnosci-v95.css`, `combat.js`, `eq-v40.js`, `okno-v74.js`, `forage-v43.js`, `przewodnik-v93.js`. Projekt: `design/UMIEJETNOSCI.md`.

---

## v94.0 — Zwarty nagłówek i kronika nad belką ✅

**Data:** 2026-12-27

- **Nagłówek w jednym bloku (projekt `design/hud-kronika`, wariant A):** portret z cienkim paskiem EXP, obok imię, „Poz. N” i skrót miejsca z czasem („Wioska Brzezina · d.1 · 08:00”, w walce „Runda N”), pod spodem cztery paski w jednym rzędzie z ikoną i liczbą (Życie, Stamina, koń, Moc). Pełna nazwa paska pokazuje się po przytrzymaniu. Tytuł „Giermek” został tylko na karcie postaci.
- **Stany jako ikonki:** w nagłówku są tylko stany złe i chwilowe: Krwawienie (z liczbą rund), Brak równowagi, Zatruty, Przejedzony. Dotknięcie pokazuje pełny opis. Zbieractwo, polowanie i bonus z posiłku zniknęły z nagłówka (są w zakładce Umiejętności, v95.0).
- **Kronika nad belką:** wpisy nie leżą już na planszy. Stałe pole między oknem gry a belką pokazuje dwa ostatnie wpisy (starszy przygaszony), w walce ma czerwony brzeg; dotknięcie otwiera kronikę. Przycisk kroniki z planszy usunięty. Podpowiedź samouczka z „Rozumiem” stoi w tym samym polu.
- **Poziom:** kronika (do trzech wpisów) i podpowiedź w prawej kolumnie nad belką, paski 2×2 w lewej kolumnie.
- Okno gry w pionie urosło z 469 do 492 px (420×860).
- Pliki: `naglowek-v94.js`, `naglowek-v94.css` (nowe), `okno-gry-v76.js/.css`, `ui-v39.js/.css`, `layout-v38.js` (`fitView` liczy odstępy tylko między widocznymi częściami), `statusy-v91.js` (`zostalo` w API), `przewodnik-v93.js` (lekcja „Brak równowagi” mruga na ikonach stanów), `tools/test-gra.py` (+1 sprawdzenie, 72).
- Zapis bez zmian (zmiana tylko wyglądu).

---

## v93.0 — Samouczki krok po kroku z mrugającymi ikonami ✅

**Data:** 2026-12-27

- **Jeden przewodnik w całej grze:** ramka mówi jednym zdaniem, co zrobić, a miejsce, którego trzeba dotknąć, mruga i ma nad sobą strzałkę. Po wykonaniu kroku pojawia się następny. „Dlaczego?” rozwija wyjaśnienie zasady, „Pomiń lekcję” zamyka temat.
- **21 lekcji:** pierwsze kroki, zamach, ruch Zbyszka, krwawienie i opatrunek, zwykły cios, obóz (gotowanie i sen), obrona, parowanie i okazja, wybór broni i zbroi, ekwipunek, pierwsze zadanie i mapa, jazda konna, zmęczony koń, rozmowa, zbieranie, łup, samodzielna walka, flaszki, brak równowagi, awans, odpoczynek. Każda pojawia się wtedy, gdy jest potrzebna.
- **Opcje → Samouczki:** Włączone / Wyłączone oraz „Pokaż od nowa”.
- Dawne paski z radami w prologu i w obozie usunięte; pomoc w menu napisana od nowa. Wybór broni i zbroi w poziomie ma dwie kolumny (karty nachodziły na siebie).
- Pliki: `przewodnik-v93.js`, `przewodnik-v93.css`, `samouczek-v89.js/.css`, `wybor-v60.js`, `ustawienia.js`, `init-01.js`, `theme.css` (`--prz93-*`), `ui-v40.css`.

---

## v92.0 — Broń ma własne obrażenia, Siła dokłada połowę ✅

**Data:** 2026-12-27

- **Obrażenia broni:** każda broń ma własny zakres, a zwykły cios to obrażenia broni plus połowa Siły (w dół). Broń nie dodaje już Siły. Mocny cios to podwójny zwykły, a Zamach zwykły z górną granicą wyższą o 1.
  - Bez broni 1–2, miecz treningowy i kij podróżny 2–4, puginał 3–4, kord, krótki miecz i włócznia 3–5, pałka 3–6, siekiera 3–7, miecz rycerski 4–7, buzdygan 5–8, topór bojowy 5–9, młot bojowy 6–10, miecz dwuręczny 7–12. Unikaty: Buzdygan Proboszcza 5–9, Miecz Pana Dobromira 6–10, Maul Brunona 9–15.
  - Jakość zmienia obie liczby (Zużyty −1, Dobry +1, Mistrzowski +2), przydomek „Dzika” daje +1 (od stopnia 2: +2), poziom 2 u Gniewosza +1 do obrażeń i +1% parowania. Cudzy −20%, brak Siły −25% za punkt.
- **Siła:** co 2 punkty +1 do ciosu, wymóg ciężkiego sprzętu (jak dotąd) i nowy **zastaw**: w obronie bez parowania ciosy wroga tracą 40% i 2% za punkt Siły, najwyżej 70% (na starcie 48%, dawniej stałe 50%).
- Karta przedmiotu, lista w Ekwipunku i skrót w jukach pokazują obrażenia broni; ataki na karcie postaci liczą się z broni. Opisy Siły i Obrony mówią o zastawie.
- Dobromir w prologu bije tak jak dotąd (jego Siła plus dolna granica obrażeń broni) i ma dawne 50% w obronie. Wrogowie bez zmian.
- Stare zapisy: z każdej broni (ekwipunek, sakwa, juki, łupy na mapach) znika premia do Siły, a broń dostaje obrażenia z podstawy, jakości, przydomków i poziomu 2.
- Pliki: `items-v40.js` (dane `dmg`, `dmgBroni`, `ciosBroni`, migracja), `combat.js` (`damage`, `zastaw`), `kowal-v70.js`, `wybor-v60.js`, `samouczek-v89.js` (cios Zbyszka), `karta-v65.js`, `eq-v40.js`, `cards-v38.js`, `enemycard-v38.js`, `survival-v37.js`, `travel-v36.js`, `init-01.js`, `tools/test-gra.py` (nowe sprawdzenie).

---

## v91.1 — Monit zamiast szlabanów, opatrunki u Marty ✅

**Data:** 2026-12-27

- **Szlabany usunięte** (Arek: źle wyglądały). Wszystkie przejścia mają zwykłą poświatę i strzałki.
- **Duży monit na środku okna gry:** „Czas wrócić na trakt i iść do Brzeziny.” Pojawia się po 35 krokach bez zbliżenia się do celu i przy bocznym przejściu. Przed rozmową z księdzem boczne przejście dalej nie wypuszcza z krainy. We wsi Zbyszko przypomina sobie o księdzu Mateuszu. Monit znika po 5 sekundach i nie blokuje sterowania.
- **Opatrunki w handlu:** Marta, zielarka, sprzedaje je po 4 monety, bez limitu. Trafiają do sakwy, a gdy jest pełna, do juków (jeśli koń stoi obok).
- Pliki: `samouczek-v89.js`, `samouczek-v89.css`, `przejscia-v85.js`, `mikstury-v53.js`, `prolog-v60.js` (`Prolog60.opatrunek`), `theme.css` (bez `--px-szl-*` i `--px-szlaban*`).

---

## v91.0 — Krwawienie i brak równowagi w walce ✅

**Data:** 2026-12-27

- **Krwawienie:** −2 życia na początku każdej z 3 kolejnych rund. Nowa rana odnawia licznik, rany się nie sumują. Bohatera krwawienie nie zabija (zostaje 1 życia), wróg może się wykrwawić. Mija po walce albo po opatrunku.
  - Rani wróg ciosem specjalnym tnącym, kłutym albo kłami (Szarpnięcie, Doskok, Ciężkie cięcie, Dźgnięcie, Cięcie z doskoku, Pchnięcie rohatyną, Żołnierskie cięcie, Topór z góry), a giermek Mocnym ciosem (pieszo).
- **Brak równowagi** (zamiast „Oszołomiony”): bohater w następnej rundzie ma o 1 pole ruchu mniej i nie paruje ani nie robi uniku (obrona dalej zmniejsza obrażenia o połowę). Wróg bez równowagi, np. po szarży, pomija najbliższą odpowiedź (jak dotąd).
  - Zbija z nóg cios specjalny obuchowy albo napór: Mocny cios, Mocne pchnięcie, Miażdżący cios, Cios łapą, Zamach kijem, Kamień w skroń, Rąbnięcie, Młócka, Taranowanie, Zamach pobijakiem, Szarża dzika.
- Stan wchodzi, gdy cios specjalny trafi i zada obrażenia; parowanie i unik go zatrzymują. W prologu nowe stany nie spadają na bohatera (krwawienie Dobromira po Basiorze działa po staremu, ale widać je tak samo).
- **Gdzie widać:** plakietki pod paskami (z opisem po dotknięciu), ikonki nad postaciami na planszy (kropla krwi, przekrzywiona waga), kolor kropki w rzędzie wrogów, wiersze na karcie bohatera i wroga, sekcja Efekty w oknie Postać. Opis ciosu specjalnego wroga mówi, co nakłada.
- Pliki: `statusy-v91.js` (nowy), `ui-v39.js`, `cards-v38.js`, `enemycard-v38.js`, `prolog-v60.js` (opatrunek zatrzymuje też nowe krwawienie), `theme.css` (`--st91-*`), `ui-v39.css`.

---

## v90.1 — Plansze prologu z obrazami, konie w szeregu za giermkiem ✅

**Data:** 2026-12-27

- **Wszystkie trzy plansze** mają obrazy Arka z Gemini (`assets/images/prolog/kadr_prolog_1.jpg`–`kadr_prolog_3.jpg`, 900×1200; oryginały w `design/prolog-plansze/`). Obraz z grobem (3) jest na razie: Arek może go jeszcze wymienić.
- **Konie w prologu**: gdy Dobromir idzie pieszo, idą w szeregu: Dobromir, Zbyszko, Chaber, a za nim juczny po tym samym śladzie (`ChodKonia.drugi()`). Wcześniej juczny przeskakiwał z boku na bok przy giermku.
- **Kółko celu** w prologu nie prowadzi już do wozu kupca, tylko dalej, do zakrętu Brunona. Kupiec ma własny znacznik nad głową i gracz sam decyduje, czy podejdzie. Z Kamiennego zakrętu dalej można do niego wrócić (bez szlabanu), dopóki nie zacznie się zasadzka.
- **Kupiec Wojciech** w rozmowie przy wozie ma zbolałą minę także przy prośbie o pomoc (smutnej miny w jego portretach nie ma).
- Pliki: `samouczek-v89.js`, `chod-konia-v89.js`, `render-1.js`, `story.js`.

## v90.0 — Flaszki zamiast mikstur życia i staminy ✅

**Data:** 2026-12-26

- **Mikstury życia i staminy znikają z sakwy, juków i łupów.** Zostają stałe flaszki przy pasie. Stare mikstury ze starych zapisów zamieniają się w 4 monety za sztukę.
- **Zwykła flaszka ma 3 łyki** (+12 życia / +14 staminy), dobra 4 (+16 / +18), mistrzowska 5 (+22 / +25). Łyk działa od razu.
- **Po trudniejszej wygranej walce** (3+ wrogów albo wróg z 28+ życia) wraca po 1 łyku do obu flaszek. Sen i krótki obóz działają jak dotąd.
- Marta sprzedaje dobre flaszki od 3. poziomu postaci; mistrzowskich już nie sprzedaje.
- Kupiec Wojciech za postawienie wozu daje 5 monet, Mira zamiast mikstur daje skórę.
- Pliki: `mikstury-v53.js`, `items-v40.js`, `combat.js`, `story.js`, `trakt-v68.js`, `ui.js`, `design/OBOZ.md`, `test-gra.py`.

---

## v89.1 — Nowe ikony drobnych przedmiotów ✅

**Data:** 2026-12-26

- Materiały, jadło, mikstury, opatrunek, derka i rzeczy z zadań mają nowe ikony z jednego arkusza (`design/ikony-drobne/`). Zastępują rysunki 16×16 i proste SVG.
- Pliki: `drobne-v90.js` (nowy), `tools/grafiki.py`, `assets/images/drobne/`, `grafiki-v61.js`, `misje-v78.js`.

---

## v89.0 — Prolog jako samouczek: plansze, cel, szlabany, Moc, obóz i napad w nocy ✅

**Data:** 2026-12-26 · projekt: `design/PROLOG-SAMOUCZEK.md`

- **Koń w prologu**: Chaber znów idzie za bohaterami, gdy Dobromir prowadzi pieszo (za giermkiem, płynnym chodem z v88.2) i przechodzi z nimi do następnej krainy; wcześniej stał tam, gdzie Dobromir zsiadł.
- **Nowy Dobromir** (obraz Arka): patrzy w prawo, miecz w prawej, tarcza w lewej; karta i Ekwipunek (`postacie/dobromir.png`, źródło `design/prolog-grafiki/zrodla/dobromir_prawo.png`). Ranny na razie ten sam obraz; ikony rękawic i nogawic dalej ze starej figury.
- **Plansze fabuły**: karta na pergaminie Arka z ornamentem z węzłów po bokach obrazu (`assets/images/prolog/`). Dwie na start (bohaterowie trzy tygodnie w drodze, cel: Brzezina), trzecia po przysiędze (kopiec, droga do Brzeziny), z „Pomiń”. Dopóki nie ma obrazów z Gemini (`kadr_prolog_N.png`), pergamin z ramką i tekstem.
- **Wieś nazywa się Brzezina** (dawniej Brzeziny), z odmianą: do Brzeziny, w Brzezinie. Stare zapisy dostają nową nazwę wsi i podpisy przejść.
- **Kółko celu**: numer zadania i strzałka na krawędzi okna gry w stronę celu; gdy cel jest w oknie, kółko stoi nad nim. Prolog: polana, wóz kupca (przy drodze za mostkiem), zakręt Brunona; po prologu ksiądz Mateusz.
- **Szlabany**: do rozmowy z księdzem w Brzezinie przejścia, które nie prowadzą do celu, zamyka biało-czerwony szlaban (nowy rysunek w `przejscia-v85.js`). Po krainie chodzi się swobodnie; ciekawe miejsca odkrywa się po drodze („Odkryto: Jama wilków”, znacznik na mapie). Kto przez 35 kroków nie zbliża się do celu, słyszy monit od tego, kim idzie: Dobromira w prologu, potem Zbyszka.
- **Moc**: nowy pasek. Umiejętność specjalna kosztuje 1 Moc, maksimum 1. Moc wraca po pełnym odpoczynku (Nocleg albo „Do pełna” od 6 godzin), który daje też premię „Wypoczęty” (+25% maks. staminy przez 12 godzin). Dawna „moc” z liczbami zniknęła.
- **Mikstura mocy**: ksiądz daje za kielich jedną (dawniej dwie), do sakwy; oddaje 1 Moc, picie z sakwy kosztuje turę. Przy pasie zmieści się dopiero na trzecim miejscu (zbroja na tors od poziomu 2, gdy nie ma tam wywaru); stamtąd łyk w walce bez tury.
- **Posiłek a sen**: czas premii z posiłku stoi w czasie snu.
- **Wilki**: po zamachu Basior od razu skacze i gryzie (bez uniku), zostaje dwie rundy; opatrunek z sakwy w walce (+5 HP, +8 STA, za turę). Młody wilk zachodzi Zbyszka od tyłu; gracz wybiera ruch Zbyszka (pchnięcie albo zasłona), dwa pchnięcia go kładą.
- **Obóz po wilkach**: Zbyszko gotuje z juków (rosół), potem nocleg.
- **Napad w nocy**: po 4 godzinach snu (stamina tylko do 40%, Mocy brak) dwóch zwiadowców zbójów, z banerem „NAPAD!”. Bohaterowie nie wiedzą jeszcze, czyi to ludzie; Brunona poznają w zasadzce. Pierwsza runda tylko Obrona. Po walce wybór jak po obronie obozu: „Odpoczynek do pełna.” (w samouczku wymuszony: do świtu, Moc, życie i stamina do pełna, Wypoczęty) albo „Zwiń obóz.” (w samouczku wyłączone).
- **Brunon**: Zbyszko dostaje własnego przeciwnika, Pyszałka, na dwa pchnięcia.
- **Krótsze rozmowy**: Zbyszko pyta o cel, Dobromir zbywa go i kpiąco sprawdza, co zapamiętał z nauk; wilki, wóz, Brunon i przysięga skrócone; prolog zaczyna się o 18:00. W każdej dłuższej rozmowie przycisk „Pomiń”.
- Kod: `story/samouczek-v89.js`, `css/samouczek-v89.css`, zmiany w `story.js`, `prolog-v60.js`, `dialog-v45.js`, `meals-v44.js`, `mikstury-v53.js`, `oboz-v70.js`, `world-1.js`, `przejscia-v85.js`, `mapa-v64.js`, nazwa wsi w wielu plikach; zmienne `--moc89`, `--cel89-…`, `--pl89-…`, `--pas89-…`, `--px-szl-…` w `theme.css`. Test: sprawdzenie samouczka w `tools/test-gra.py` (68/68).
## v88.4 — Widać, czego nie założysz i dlaczego ✅

**Data:** 2026-12-26

- **Kafelek rzeczy, której jeszcze nie założysz, jest przygaszony i przekreślony ukośnymi paskami**, a w rogu ma czerwoną kłódkę z potrzebnym poziomem (np. 🔒7). Tak samo w sakwie, jukach i worku z łupem. W walce zbroja i strój dostają samą kłódkę, bo zmienisz tylko broń.
- **Pod sakwą krótka legenda**: „kłódka z liczbą: założysz od tego poziomu” (tylko gdy jest taka rzecz).
- **Na karcie przedmiotu powód widać od razu** w czerwonej ramce z kłódką: za niski poziom (z tym, ile masz), walka, brak Chabra przy jukach, pełna sakwa. W prologu, przy rzeczach Dobromira, karta mówi, że ekwipunek giermka zmienisz, gdy go poprowadzisz.
- **Przycisk „Od poziomu 7” albo „Załóż” z kłódką da się dotknąć**: zamiast nic nie robić, miga ramką z powodem. Na liście „Zamień na…” poziom ma kłódkę.

## v88.3 — Do kupca przy wozie da się podejść i wrócić ✅

**Data:** 2026-12-25

- **Kupiec Wojciech stoi przy drodze, tuż za mostkiem** (pole 48,16), a nie za wozem przy wyjściu z krainy. Wcześniej jedyne wolne pole obok niego leżało tuż przy przejściu na Kamienny zakręt. Stare zapisy z kupcem w starym miejscu przenoszą się same.
- **Z Kamiennego zakrętu można zawrócić na Wilczy trakt, dopóki nie zacznie się zasadzka Brunona.** Kto minął kupca bez rozmowy, po wejściu dostaje w kronice przypomnienie, że może zawrócić.
- Pliki: `prolog-v60.js`, `world-1.js` (`useExit`), `zadania-v49.js` (cel wpisu „Rozbity wóz”).
- Testy: `tools/test-gra.py`, skrypt sprawdzający wyjście, powrót i rozmowę z drogi.
## v88.2 — Koń płynnie idzie za giermkiem ✅

**Data:** 2026-12-26

- Koń idzie dokładnie po śladzie giermka, tuż za nim i w drugim planie: w marszu około pola z tyłu, na postoju pół pola. Sam rusza, zwalnia i staje, nie przeskakuje już o pole ani nie ścina zakrętów (`chod-konia-v89.js`, `window.ChodKonia`).
- Krok giermka trwa teraz tyle, co odstęp między krokami przy trzymanym kierunku (170 ms, zmęczony 335 ms), więc marsz, jazda i kamera nie przystają na każdym polu.
- Po gwizdnięciu koń dobiega jednym ciągłym ruchem.
- Test: płynność i odległość konia w `tools/test-gra.py`.

---

## v88.1 — Zmęczony giermek idzie wolniej ✅

**Data:** 2026-12-25

- Gdy stamina spadnie do 1, giermek pieszo idzie o połowę wolniej: krok trwa 2 minuty zamiast 1, trzymany kierunek przesuwa go co drugi takt, a animacja kroku jest dwa razy dłuższa. Przy pierwszym takim kroku kronika podpowiada, by odpocząć albo wsiąść na konia. W siodle i w walce bez zmian.
- Kod: `zmeczony()`, `ZMECZONY_STA`, `S.p.zmeczony88` w `travel-v36.js`; sprawdzenie w teście konia w `tools/test-gra.py`.

---

## v88.0 — Koń idzie za giermkiem, dwa ciosy z siodła ✅

**Data:** 2026-12-25

Zasady konia uzgodnione z Arkiem w wątku „Zbalansuj energię konia i walkę konno”.

- Cios z siodła kosztuje 8 STA giermka i porcję energii konia: zwykły 10, wytrwały 16, bojowy 12 (`Konie.TYPY[].koszt`, `Konie.STA_SIODLO`). Wypoczęty koń na 1. poziomie starcza na 2 ciosy. Tura, obrona i parowanie w siodle nie ruszają już energii (bez dawnego +1 za turę i zapasów „+3 z obrony”).
- Poziom konia: co 5 trafionych ciosów z siodła +1 poziom i +5 maks. energii (`Konie.trafienie`, `h.wprawa88`), najwyżej 5. poziom (wytrwały 3.). Chaber: 2 ciosy na 1.–2. poziomie, 3 na 3.–4., 4 na 5.
- Przy 0 energii giermek w walce zsiada sam, a koń zostaje obok (nie ucieka). Bez energii koń nie poniesie dalej i nie da się go dosiąść.
- Karmienie od razu: owoce +4, warzywa +6, owies +12, bez limitu na dobę (`chaber-v69.js`). Teksty u Wojtka, w Obozie i w zakładce Koń poprawione.
- Po zsiadaniu koń idzie za giermkiem, także do innej krainy (`followHorse32` znów działa, z animacją kroku). „Zostań” każe mu czekać (`h.zostan`). Gwizd działa zawsze poza walką, od razu i za darmo: koń pojawia się 3–4 pola dalej i dobiega (`Kon88.zagwizdz`). Zsiadanie i wsiadanie nie zabierają minuty.
- Przyciski: w wycięciu Wsiądź / Zsiądź (Wsiądź wyszarzone, gdy koń jest daleko albo bez sił), na łuku Zostań / Zagwiżdż (nowa ikona `stay`) i Nakarm.
- Test `tools/test-gra.py`: nowe sprawdzenie konia (2 ciosy, chodzenie za giermkiem, Zostań, gwizd, brak wsiadania bez energii), karmienie od razu; 67 sprawdzeń.

---

## v87.2 — Joystick z większą martwą strefą i klinami ✅

**Data:** 2026-12-25

- Martwa strefa pośrodku sięga 23% szerokości krzyżaka (było 16%), czyli zachodzi już na brzegi strzałek.
- Na skosach są martwe kliny (24° każdy), widoczne między strzałkami: palec na granicy dwóch kierunków niczego nie rusza.
- Palec postawiony wprost na strzałce działa jak dotąd na całej jej powierzchni.
- Kod: `MARTWA`, `KLIN`, `joy.start` w `sterowanie-v86.js`.

---

## v87.1 — Joystick z większym wychyleniem ✅

**Data:** 2026-12-25

- Gałka idzie za palcem aż na środek strzałki (wcześniej drgała o kilka pikseli).
- Martwa strefa pośrodku jest dwa razy większa (16% szerokości krzyżaka), więc lekkie drgnięcie palca nie rusza bohatera ani kursora.
- Kod: `MARTWA`, `WYCHYL` i `zaPalcem()` w `sterowanie-v86.js`.

---

## v87.0 — Kursor w walce i opcje pola po dotknięciu ✅

**Data:** 2026-12-25

- **Kursor:** w walce joystick, strzałki i klawisze przesuwają kwadrat po planszy, a nie bohatera. Przytrzymane przesuwają go dalej, pole po polu.
- **Duży przycisk zależy od pola pod kursorem:** wróg w zasięgu = cios, jasne pole = idź, reszta = brak opcji z powodem („za daleko”, „zajęte”, „ruch zużyty”). Klawiatura: Enter albo spacja. Mocny cios i zamach są aktywne tylko wtedy, gdy mają w co trafić.
- **Dotyk (i mysz):** stuknięcie w pole rozwija nad nim po łuku opcje: na wrogu ciosy z obrażeniami i kosztem, na wolnym polu „idź”, na bohaterze obrona i koń. Przy krawędzi łuk się obraca. Drugie stuknięcie w to samo wolne pole też znaczy „idź”.
- Przed krokiem widać drogę, liczbę ruchów i ostrzeżenie „wróg uderzy”, gdy odejście odsłania bohatera.
- Na początku tury i po ruchu kursor sam staje na wrogu w zasięgu. Zasady walki bez zmian, lekcja „Zamach” też.
- **Oddech od krawędzi:** cały ekran gry (nagłówek, plansza, przyciski) ma margines po 5% szerokości z lewej i prawej oraz więcej miejsca u góry i u dołu; w poziomie po 3,5%.
- **Ekwipunek tylko na belce:** w prawym górnym rogu nagłówka zamiast niego są Opcje gry, które zniknęły z planszy. W walce na belce jest mała „sakwa”, żeby dało się zmienić sprzęt.
- Kod: `kursor-v87.js` (`Kursor87`), `Ruch39` w `ui-v39.js`, przycisk w `sterowanie-v86.js`, kolory `--wk-kur-*`. Test w `test-gra.py` (66).

---

## v86.1 — Joystick w środku krzyżaka ✅

**Data:** 2026-12-25

- **Joystick:** romb pośrodku krzyżaka to gałka. Palec przesunięty z niej w bok prowadzi bohatera w jednym z czterech kierunków, bez podnoszenia palca można skręcić. Przesuwać można też palec ze strzałki na strzałkę.
- **W walce** jedno wychylenie to jeden krok, następny dopiero po powrocie gałki na środek.
- **Granice kierunków:** cienkie skośne linie między strzałkami.
- Kod: `sterowanie-v86.js` (sekcja „Joystick”), `#pad .galka86`, `.skos86`, `.on86`.

---

## v86.0 — Nowy układ sterowania: belka podręczna, krzyżak i duży przycisk głównej akcji ✅

**Data:** 2026-12-25

- **Układ:** wybrany przez Arka wariant A, w stylu SVG „Złota kuta” (pikselowe przyciski z projektu odpadły: UI zostaje w SVG).
- **Belka podręczna nad przyciskami:** w walce poty (stuknięcie rozwija flaszki) i wsiadanie na konia, poza walką obóz i duży „ekwipunek”. Po prawej zawsze „cofnij”. Grafika „pot na pocie” jest tymczasowa.
- **Na dole w walce same akcje bojowe:** duże koło to cios, po lewej na łuku okrągłe mocny, zamach i broń podręczna (nóż), a w wycięciu na dole po prawej obrona.
- **Zapis przy ciosach:** obrażenia/koszt staminy, np. „12–15/20”.
- **Na dole poza walką komendy dla konia:** stęp / galop, gwizd, nakarm (otwiera karmienie w Obozie), a w wycięciu wsiądź / zsiądź.
- **Duży przycisk głównej akcji:** w walce cios, poza walką rozmowa, kup, zbierz albo poluj, a gdy nikogo i niczego nie ma obok, „czekaj” (tymczasowo).
- **Krzyżak:** cztery osobne, większe przyciski ze strzałkami, pośrodku romb.
- Sakwa i Opcje zostają na swoich miejscach.
- Kod: `sterowanie-v86.js`, `sterowanie-v86.css`, `Mikstury53.ikona`, ikona `ic-karm`; stary styl `.act43` usunięty z `forage-v43.js`.

---

## v85.0 — Wyraźne przejścia między krainami ✅

**Data:** 2026-12-25

- **Mapa:** wyjście do innej krainy to droga, która jaśnieje aż do krawędzi mapy, z trzema bladymi strzałkami. Bez drogowskazu, nazwę krainy pokazuje dotknięcie pola. Zamknięte przejście ma szarą poświatę i szlaban. Projekt z czterema wariantami, Arek wybrał B „Blask od krawędzi”: `design/przejscia/index.html`.
- **Koń przy wozie Wojciecha:** zamiast kilku prostokątów zaprojektowany gniady koń, ten sam co na trakcie (`Ludziki.kon`).
- **Postacie przy przejściach:** NPC i wrogowie spacerują co najmniej 5 pól od przejść, a kto stoi bliżej, może tylko odejść. Przechodzień z Brzezin zawraca przed końcem drogi.
- Kod: `przejscia-v85.js` (`Przejscia85.rysuj`, `blisko`), `ruch-v59.js` (`OD_PRZEJSCIA`), `kraina-v58.js` (`h`), `village-v41.js` (`V41.strefa`, trasa przechodnia), kolory `--px-…` w `theme.css`.

---

## v84.6 — Okno Mapa w jednym rozmiarze, napisy się nie nakładają, krzyżyk szuflady działa ✅

**Data:** 2026-12-25

- **Ekwipunek:** krzyżyk na szufladzie przedmiotu łapie na całej powierzchni (wcześniej nagłówek karty zasłaniał większą jego część) i jest większy (44 px).
- **Mapa:** okno ma tę samą wysokość w zakładkach „Mapa lokalna”, „Świat” i „Zadania”; dłuższa treść przewija się w środku, zakładki zostają na górze.
- **Mapa:** napisy („Do celu”, nazwy budynków i krain) omijają znaczniki i siebie nawzajem. W poziomie zakładki stoją nad oknem na całą szerokość zamiast ściskać się w wąskiej kolumnie.

---

## v84.5 — Wóz kupca: gracz sam zagaduje, dym nad wrakiem ✅

**Data:** 2026-12-24

- **Wóz Wojciecha w prologu:** scena nie wyskakuje już tuż za mostkiem. Nad przewróconym wozem unosi się dym i kurz (gęsty do rozmowy, potem smużki), za mostkiem jedna linijka w kronice zwraca uwagę na wóz, a kupiec ma zielony znacznik nad głową. Rozmowę zaczyna gracz; można też przejechać obok.
- **Pomoc = tylko postawienie wozu:** po pomocy wóz stoi na kołach (skrzynie dalej leżą w błocie), a Wojciech zostaje przy nim i sprząta. Do Brzezin dociera po prologu, a w zadaniu „Wóz Wojciecha” opowiada, że po dziesięciu krokach pękła mu oś i wóz znów leży. Nowa wersja jego słów dla gracza, który przejechał obok bez rozmowy.
- **Dziennik:** wpis „Rozbity wóz” pojawia się dopiero za mostkiem, kończy się zdaniem, że kupiec został przy wozie.
- Pliki: `prolog-v60.js` (rozmowa otwiera scenę, znacznik, linijka za mostkiem), `woz-v78.js` (trzy wersje wraku na mapie, dym i kurz), `story.js` (teksty sceny), `world-1.js` (bez samoczynnego startu), `zadania-v49.js`, `theme.css` (`--kr-dym1..3`, `--kr-kurz`).
- Testy: `tools/test-gra.py` 57/57, zero błędów w konsoli; scena sprawdzona zrzutami.

## v84.4 — Przybliżanie palcami, strona się nie powiększa, tekst się nie zaznacza ✅

**Data:** 2026-12-24

- **Szczypanie w oknie gry:** dwa palce przybliżają i oddalają planszę. Poza walką obraz płynnie idzie za palcami, a po puszczeniu dochodzi do bliższego poziomu (×1 albo ×2, ten sam co na przycisku). W walce gest tylko przełącza poziom. Wcześniej pierwszy palec przesuwał mapę, a drugi przejmował przeciąganie, więc obraz skakał, a przybliżenia nie było. Puszczenie palców po szczypaniu nie jest już stuknięciem w pole.
- **Strona się nie powiększa:** szczypanie poza planszą i dwuklik powiększały całą ramkę gry, co szarpało i zostawiało grę w połowie ekranu. Blokada w `meta viewport`, `touch-action` w CSS i `gesturestart` (Safari na iPhonie) w obu dokumentach.
- **Tekst się nie zaznacza** przy przewijaniu okien i przytrzymaniu palca (cała gra `user-select: none`, pola do wpisywania bez zmian).
- Kółko myszy na planszy też przybliża i oddala.
- Nowy plik: `assets/js/ui/dotyk-v84.js`; `Zoom38` ma teraz `set`, `pola`, `ciagle`, `szczypanie` i zdarzenie `zoom38` (`layout-v38.js`); `walka-v77.js` nie opóźnia skali w czasie szczypania.

## v84.3 — Ptaki bez smug na planszy ✅

**Data:** 2026-12-24

- **Naprawa:** płótno z ptakami, liśćmi i smugami wiatru (`#niebo84`) nie czyściło się, bo czyszczenie liczyło się z przesunięciem kamery. Przelatujące ptaki zostawiały na planszy czarne pasy. Teraz czyszczenie idzie bez przesunięcia (`wiatr-v84.js`).
- Sprawdzone: po 5 s lotu na płótnie zostaje tylko kilkaset pikseli samych ptaków.

## v84.2 — Szczuplejszy koń bojowy ✅

**Data:** 2026-12-24

- **Koń bojowy na mapie:** brzuch cieńszy o jeden piksel, nogi dłuższe o piksel, więc wzrost jest ten sam. Dalej ma najgrubsze nogi, napierśny pas i granatowy czaprak.
- Plik: `assets/js/ui/ludziki-v63.js` (`TYP.bojowy`).

## v84.1 — Kobiety w nowych sukniach, młot Brunona ✅

**Data:** 2026-12-24

- **Kobiety na mapie:** jasna koszula, gorset i szeroka spódnica, która faluje w marszu. Każda ma własną fryzurę (luźne włosy, warkocz, kok, chusta albo wianek), a Marta, Marysia, Dorota, Ewa i Agata niosą kosz, cebrzyk albo ręcznik.
- **Brunon:** młot trzyma oburącz skosem przed sobą, jak na karcie. Wcześniej stał pionowo obok niego i zasłaniał miejsce przy głowie.
- Pliki: `assets/js/ui/ludziki-v63.js` (`kobieta()`, `mlot()`). Projekt ujęcia 3/4 zostaje w `design/ludziki-34/`, do gry nie wchodzi.

## v84.0 — Wiatr w trawie i drzewach, ptaki nad mapą ✅

**Data:** 2026-12-24

- **Podmuchy wiatru:** co 7–16 sekund przez okno gry przechodzi fala wiatru (ok. 5 s, częściej z zachodu). Kępki trawy i kwiaty uginają się o 1–2 piksele, korony drzew i czubki sosen kołyszą się, a z falą lecą dwie, trzy smugi i kilka liści.
- **Szum drzew:** między podmuchami co kilka sekund jedno widoczne drzewo poszumi samo przez sekundę.
- **Ptaki:** co 15–35 sekund nad planszą przelatuje stadko 1–4 ptaków z cieniem na ziemi, machają skrzydłami. Nocą ptaków nie ma.
- Działa we wsi i we wszystkich krainach (prolog, las, strażnica, młyn, łąki, trakt). Nie działa w walce, w rozmowie i przy systemowym „ogranicz ruch”.
- **Opcje → Mapa → Wiatr i ptaki:** Tak / Nie (domyślnie Tak), na słabsze telefony.
- **Wydajność:** obraz terenu dalej malowany raz. Przy malowaniu wieś i krainy zapisują, gdzie stoi każda kępka, kwiat i drzewo; podmuch przerysowuje tylko małe wycinki tego obrazu przesunięte o 1–2 px (najwyżej 90 kępek i 16 koron na klatkę). Pomiar na procesorze spowolnionym 6×: średnia klatka we wsi 3,2 → 3,3 ms, w lesie 0,7 → 1,1 ms. Ptaki, liście i smugi rysuje osobne płótno nad planszą, tylko gdy coś leci.
- Pliki: `assets/js/world/wiatr-v84.js` (nowy), zbiór w `kraina-v58.js` i `village-v41.js`, kolory `--wi-…` w `theme.css`, ustawienie `zycieMapy` w `ustawienia.js`.
- Testy: `tools/test-gra.py` 56/56, zero błędów w konsoli.

## v83.1 — Po zwierzętach zostaje mały worek ✅

**Data:** 2026-12-24

- **Łup na planszy:** po wilkach, niedźwiedziach i innych zwierzętach leży mały płócienny worek zamiast plecaka. Plecak zostaje po ludziach, a skrzynia kryje łup rzadki i fabularny.

---

## v83.0 — Zasadzki z animacją, naprawiony zamach w lekcji Dobromira ✅

**Data:** 2026-12-24

- **Lekcja Dobromira (wilki):** przycisk „Zamach” na pasku akcji znowu działa. Zamiast ciosu otwierała się instrukcja, bo blokada lekcji przepuszczała tylko stary, ukryty przycisk. Teraz „Zamach” świeci w czasie lekcji, a inne akcje nadal przypominają instrukcję.
- **Wejście zasadzki:** od lewej wpada poszarpany baner „ZASADZKA!” z podartymi brzegami i smugami pędu. Są na nim ścięte portrety napastników: największy w środku, dwa mniejsze po bokach, reszta przygaszona w tle. Układ i tło losują się za każdym razem. Gdy baner uderza, plansza drży i błyska (przy zwierzętach na czerwono). Potem wylatuje w prawo, a wrogowie wbiegają na swoje pola jeden po drugim. Rozmowa otwiera się dopiero po wejściu, a do tego czasu nie da się wykonać akcji.
- Gdzie: wilki w prologu („Wilki i ich herszt”), napad Brunona („Brunon Żelazny odcina trakt”), napad na obóz („NAPAD NA OBÓZ!”, także druga fala) i dzik Stacha („DZIK!”). Tempo idzie za ustawieniem Opcje → Walka → Tempo; gdy system ma włączone ograniczenie ruchu, baner tylko się pojawia i znika.
- Dzik nie ma jeszcze grafiki, więc na banerze jest rysunek z karty.
- Nowe pliki: `assets/js/combat/zasadzka-v83.js`, `assets/js/combat/baner-v83.js`, `assets/css/zasadzka-v83.css`; kolory `--zs-*` w `theme.css`. Test „Prolog: zasadzka wilków z animacją, Zamach w lekcji działa” (57 sprawdzeń).

## v82.0 — Koncentracja, talizmany i krzyżyk Dobromira ✅

**Data:** 2026-12-24

- **Koncentracja** wraca na pasek cech w Ekwipunku (między Siłą a Parowaniem) i na karty rzeczy. Dobromir też ją ma: 8. Jego życie, stamina, siła, regeneracja i parowanie zostają takie jak dotąd, bo baza jest o tyle niższa. Dochodzi mu 6% uniku, a odpowiedź po parowaniu rośnie z 20% do 36%.
- **Miejsca przy pasie zależą od poziomu zbroi na tors**, tak samo u Dobromira i u Zbyszka. Poziom 1 (albo brak zbroi): dwie flaszki i jeden talizman. Poziom 2: trzecia flaszka, na wzmocnienie, i drugi talizman. Poziom 3: trzeci talizman. Zamknięte miejsca mają kłódkę i podpowiedź. Zbroja Pana Dobromira ma poziom 3, Kaftan z Basiora poziom 2. Gdy zmienisz zbroję na słabszą, wywar i nadmiarowe talizmany nie przepadają, tylko czekają nieczynne. Pas nie jest już rzeczą do noszenia: znika z Ekwipunku, łupów i rozbiórki.
- **Flaszki Dobromira:** w prologu Dobromir pije z własnych (2 łyki życia i 2 staminy), a flaszki giermka zostają nietknięte.
- **Bez pierścienia** (na razie): miejsce i łupy z pierścieniami znikają, stare pierścienie zamieniają się w monety. Kieł Basiora Bartosz oprawia teraz jako talizman, z tymi samymi premiami. Notatka o powrocie pierścienia i o naszyjniku jest w `items-v40.js`.
- **Pierwszy talizman:** Krzyżyk Pana Dobromira (Koncentracja +1, życie +3, bez wymaganego poziomu). Zbyszko zawiesza go sobie po śmierci mistrza.
- **Postać w Ekwipunku** stoi na środku między slotami, w pionie i w poziomie, i jest trochę większa.
- **Karta „Więcej”:** X zamyka kartę i wraca do Ekwipunku, zamiast zamykać całe okno. Rzecz jest dużo większa: zbroja i broń wypełniają kartę i zanikają pod opisem, tarcza, hełm, rękawice i buty są średnie, a drobiazgi i jedzenie małe.
- **Zbroja** pokazuje w cechach poziom oraz liczbę flaszek i talizmanów przy pasie, także w porównaniu z założoną.
- **Tabliczka „Poziom”** w zakładkach Postać i Koń jest dużo mniejsza.
- **Zakładka Postać:** pasek „Koń” zamiast „Chaber”, a pod paskami belka z liczbami jak w Ekwipunku (Siła, Koncentracja, Parowanie, Unik, Regeneracja). W zakładce Koń rysunek konia jest mniejszy.
- **Stare zapisy:** Dobromir dostaje krzyżyk przy wczytaniu, a po prologu krzyżyk trafia raz do Zbyszka. Stare pasy zamieniają się w monety (3–12 za sztukę).
- Ikonę krzyżyka rysuje `tools/grafiki.py`.

## v81.2 — Łup w plecakach i skrzyniach ✅

**Data:** 2026-12-24

- **Łup na planszy:** zamiast dużych worków leżą małe plecaki, a rzadki i fabularny łup jest w okutej skrzyni. Oba mają poświatę i iskry. Kolor światła mówi, co jest w środku: niebieski rzadkie, fioletowy epickie, pomarańczowy legendarne, złoty fabularne. Skrzynia, do której zajrzysz, zostaje otwarta.
- **Dotknięcie łupu:** otwiera okno z zawartością zamiast napisu „Na szlaku”. Gdy łup leży dalej, „Podejdź” prowadzi bohatera na miejsce, a każde dotknięcie ekranu albo klawisz przerywa marsz.
- **Okno łupu jak Ekwipunek:** rzeczy w kratkach, pod nimi ta sama karta przedmiotu, przyciski „Weź”, „Załóż” i „Więcej”. Tak samo wygląda „Zrób miejsce”.

---

## v81.1 — Droga do celu w nieznanej krainie ✅

**Data:** 2026-12-24

- **Mapa:** gdy cel zadania leży w krainie, której jeszcze nie znasz, zamiast „Pokaż na mapie lokalnej” jest „Pokaż drogę”. Otwiera mapę miejsca, w którym jesteś, z wyjściem „Do celu” i jego nazwą. Czarnej, pustej mapy już nie ma.

---

## v81.0 — Trzy rodzaje koni, juczny koń w prologu ✅

**Data:** 2026-12-24

- **Trzy rodzaje koni:** zwykły, wytrwały i bojowy. Każdy ma własną sylwetkę na mapie, kolor czapraka i tag w tym samym kolorze. Chaber jest koniem bojowym i zachowuje swoje liczby, także w starych zapisach.
- **Liczby rodzajów** (`konie-v81.js`): energia 24/40/30, cios z siodła +75/+60/+100%, szarża 18–26/14–22/24–32 na 1. poziomie (szarża nadal czeka na naukę w zamku), pola na 1 energię 20/30/20, juki 16/20/16, osłona w siodle 10/10/20%. Drugiego konia nie da się jeszcze zdobyć.
- **Zakładka „Koń”** (dawniej „Chaber”): tag rodzaju, cios z siodła, osłona i pola na 1 energię.
- **Prolog:** giermek jedzie na jucznym koniu (rodzaj zwykły, z tobołami). Gdy Dobromir zsiada, koń stoi obok giermka.
- **Zapasy:** jadło, opatrunki, derkę i materiały wiezie juczny. Po walce z Brunonem płoszy się i ucieka z nimi, a rzeczy po rycerzu zostają przy Chabrze. To samo przy pominiętym samouczku.
- **Dialog:** w otwarciu prologu Dobromir mówi, że Chaber to stary koń bojowy.

---

## v80.1 — Porządki po audycie ✅

**Data:** 2026-12-24

- **Dziennik po prologu:** nowy wpis „Ostatnia wola” (od Dobromira): idź do księdza Mateusza w Brzezinach. Zamyka go pierwsza rozmowa z księdzem. Stare zapisy po tej rozmowie go nie dostają.
- **Walka:** na planszy najwyżej jeden krótki dymek kroniki w jednej linii, więc nie zasłania wrogów. Podpowiedź samouczka znika na początku walki, po zmianie krainy i po opatrunku.
- **Prolog:** koniec prologu nie zdradza już, że Brunon wróci w sprawie kielicha.
- **Pomoc w grze:** opisy Ekwipunku (sakwa 8, juki 16, sloty, pas), mapy, walki, jazdy i parowania zgodne z obecną grą.
- **Porządki w kodzie:** usunięte stare okna (postać, ekwipunek i sakwa z v32, Chaber), zdublowane funkcje i ok. 100 nieużywanych reguł CSS (ok. 1950 linii), pliki `_legacy/`, `Giermek-v32.html`, `TESTS.json`, `TESTY-v35/36.json`, `V35/V36-ZMIANY.md`. Wygląd i zasady bez zmian (zrzuty porównane piksel po pikselu).
- **Dokumenty:** `STATUS.md` skrócony z 44 do 10 KB i ułożony od najnowszej wersji, `design/KOLEJKA.md` aktualna (v80.0) z sekcją „Sprzątanie po audycie 24.12”, poprawiony nagłówek CHANGELOG.
- **Testy:** test karmienia Chabra (8d) już nie zależy od przypadku: 53/53 w każdym uruchomieniu.

---

## v80.0 — Mapa świata w jednej skali, zdarzenia i zadania Dobromira ✅

**Data:** 2026-12-24

- **Mapa świata:** jedna przewijana mapa w stałej skali. Widać to, co bohater już widział; reszta jest szara. Nazwy mają tylko krainy, w których bohater był; cel zadania ma nazwę także w szarym. W prologu nie jest już pusta.
- **Mapa lokalna:** legenda i lista zadań leżą pod mapą i nie zasłaniają terenu.
- **Prolog:** dziennik i sława należą do Dobromira („Sędziwy rycerz”). Zadanie: „Droga do Brzezin”. Po śmierci Dobromira jego wpisy znikają z dziennika.
- **Zdarzenia:** „Wilki przy trakcie”, „Rana po Basiorze” i „Rozbity wóz” nie stoją na liście zadań. Po zakończeniu trafiają do „Ukończonych”, do osobnej grupy „Zdarzenia”.

---

## v79.0 — Trzy drugie zadania: Anna, Radosz i Bartosz ✅

**Data:** 2026-12-24

- **Ktoś kradnie ze sznura (Anna, po „Barwniku”):** nocą (21:00–5:00) przy sznurze za domem Anny stoi Mila, głodna przybłęda z Kruczego Jaru. Wydaj ją, nakarm i puść albo załatw jej pracę u Anny. Zawsze płótno ×3, a gdy Mila zostaje, Anna ma na sprzedaż jedno płótno dziennie więcej.
- **List do zamku (Radosz, po „Maruderach”):** meldunek dla strażnika bramy na Trakcie zamkowym, w ciągu doby. Na czas: stal albo 15 monet, po czasie tylko 5 monet.
- **Niedźwiedź nie winien (Bartosz, po „Wilczej jamie”):** owce Siemka kradną dwaj kłusownicy z lasu, nie niedźwiedź. Po walce z nimi: ubić niedźwiedzia dla skór albo zostawić go w spokoju. W obu wypadkach niedźwiedź przestaje chodzić po lesie.

---

## v78.0 — Sześć zadań wsi: młyn, ule, barwnik, dłużnik, wóz i Wilcza jama ✅

**Data:** 2026-12-24

- **Koło stoi (Roch, młyn):** pękł żelazny czop. Oddaj trzy sztaby albo kup je u Gniewosza, rano czop jest gotowy. Dopiero po naprawie koło na mapie się kręci. Roch sprzedaje owies, a miska strawy u Bogdana jest o monetę tańsza.
- **Owies dla Chabra (Wojtek):** za worek owsa Chaber dostaje na stałe +2 do największej energii.
- **Ule Marty:** ślady prowadzą do szopy przy młynie, gdzie po 20:00 śpi Olek. Trzy wyjścia: odpracuje szkody, zapłacisz za niego (tańsze flaszki) albo pójdzie do młyna (co trzy dni worek owsa).
- **Barwnik Anny:** wydaj Zosię albo przemilcz i przynieś jagody. Od tego zależą ceny owsa u Rocha.
- **Dłużnik Bogdana:** odbierz dług od Jakuba siłą albo znajdź mu robotę. Pobity Jakub nie zrobi koła do wozu.
- **Wóz Wojciecha:** nowa oś i koło, dwa wilki przy wozie na Wilczym trakcie, wybór zapłaty wpływa na ceny u kupca. Naprawiony wóz znika z traktu i stoi na placu w Brzezinach, a Wojciech ma więcej towaru. W nagrodę Trzewiki Gońca.
- **Wilcza jama (Siemek, pasterz):** Basior z prologu wraca i nie ucieka. Futro dla Bartosza (kaftan), Wojciecha (40 monet) albo Siemka (lepsza proca). Z kła Bartosz robi pierścień. Potem na traktach jest mniej wilków, a Wojciech ma stal.
- **Proca:** nowa broń podręczna, rzuca kamieniem w pierwszej turze walki, do 5 pól, bez utraty tury.

---

## v77.0 — Walka: krótsze ciosy, większe postacie, czytelne liczby ✅

**Data:** 2026-12-24

- **Przybliżenie w walce:** plansza sama przybliża się do 8 pól szerokości (przy bliskim zoomie do 6), a po walce płynnie wraca do zoomu gracza. Postacie są mniej więcej dwa razy większe.
- **Cios ma rytm:** zamach, wypad do celu, krótkie zatrzymanie, biały błysk i odrzut celu, powrót. Pudło wzbija kurz, parowanie sypie iskrami i odbija napastnika, przy uniku cel odskakuje. Pokonany wróg blednie i osuwa się, zamiast znikać. Na pasku życia wroga ubytek przez chwilę świeci jasno.
- **Tempo:** cios trwa 1,1 s zamiast 1,9 s. Liczby żyją własnym czasem, więc następny cios nie musi na nie czekać. Dotknięcie planszy w czasie animacji przyspiesza resztę tury trzykrotnie.
- **Liczby:** wyskakują z odbiciem i rosną z siłą ciosu. Złote: Ty trafiasz, czerwone: Ciebie trafiają. Nazwa ciosu znika po uderzeniu, a gdy napastnik stoi nad celem, liczba wyskakuje obok.
- **Przed ciosem:** przy wybranym celu w zasięgu plakietka z szansą i obrażeniami, np. „90% · 6–8”, z dopiskiem „dobije” albo „może dobić”.
- **Opcje → Walka:** Tempo (Spokojne, Zwykłe, Szybkie) i Liczby (Proste, Szczegółowe). Szczegółowe: pod liczbą szansa i rzut, zakres ciosu i mnożniki (kontra, obrona, pancerz, specjalny, reakcja, siodło), przy pasku wroga życie liczbami.
- Zasady i balans bez zmian. Pliki: `assets/js/combat/walka-v77.js`, w `combat.js` dane o rzucie w klatkach walki, `ustawienia.js` (`tempoWalki`, `liczbyWalki`), `theme.css` (`--wk-…`); stare napisy w `combatfx-v38.js` i błyski w `render-1.js` wyłączone flagą `WALKA77`.

## v76.0 — Okno gry, ekran startowy, Opcje i nowa kronika ✅

**Data:** 2026-12-24

- **Okno gry:** kamera zatrzymuje się na skraju mapy, więc przy krawędzi nie ma już czarnej pustki. Okno gry zajmuje całą wolną wysokość ekranu (do 1,4 szerokości).
- **Kronika na planszy znika.** Nowe wpisy pokazują się jako krótkie dymki u góry okna gry i same gasną. W czasie animacji walki czekają, aż cios doleci. Wpisy samouczka to podpowiedź na dole okna z przyciskiem „Rozumiem”.
- **Przyciski na planszy:** Opcje w prawym górnym rogu, a Kronika, pola widzenia, przybliżenie i Mapa w pionowym pasku po prawej.
- **Nagłówek:** „Zbyszko” z tytułem ze sławy (w prologu „Dobromir · Rycerz”), „Poz. N” zamiast „LVL” i cienki pasek EXP. Stany pod paskami jako plakietki.
- **Pas sterowania:** każdy przycisk ma podpis. W walce przyciski układają się w 4 lub 5 kolumn, więc okno gry nie podskakuje. Licznik cofnięć w rogu przycisku.
- **Ekran startowy:** tytuł nad krajobrazem, „Kontynuuj” mówi, kogo, gdzie i w który dzień wczyta, przycisk „Opcje” (motyw, start na pełnym ekranie albo w oknie). Zniknęły napisy techniczne, kółka 1–5 i przełącznik „W oknie”.
- **Opcje:** „Panel DEV” tylko z adresem `?dev=1`, „Ekran startowy” to teraz „Wyjdź do menu”, nowy wiersz „Start gry”, bez wiersza „Układ” (gra jest w pionie).
- **Kronika „Dziennik dni”:** wpisy pogrupowane po dniach (najnowszy na górze), z godziną i ikoną rodzaju, filtry Opowieść, Walka, Łup, Nauka; walka zwinięta do jednej linii z „Szczegółami”. Wpisy mają od tej wersji dzień i godzinę, starsze trafiają do „Wcześniej”.
- Pliki: `assets/js/ui/okno-gry-v76.js`, `assets/css/okno-gry-v76.css`, zmiany w `core.js` (log), `layout-v38.js`, `ui-v39.js`, `opcje-v47.js`, `fullscreen-v38.js`, `theme.css` (`--t76-…`).

## v75.0 — Nowy Ekwipunek, Postać i Chaber ✅

**Data:** 2026-12-24

- **Ekwipunek:** karta rzeczy pokazuje obraz, cechy ze strzałkami i wymagania (niespełnione na czerwono). Nowy przycisk „Porównaj” stawia nową rzecz nad założoną. Filtry sakwy to ikony, a puste miejsca nie rzucają się w oczy.
- **Ramki slotów** według wzoru Arka: cienka ramka i chorągiewka w kolorze rzadkości, puste miejsca z plusem. Romby i kropki z v74.0 usunięte, broń zostaje po skosie.
- **Postać:** duża postać, pod nią tabliczka poziomu z cienkimi paskami życia, staminy, Chabra i EXP. Przy awansie najpierw widać, co da cecha, a wybór zatwierdza „Potwierdź”. Tabela „Skąd się biorą cechy” jest zwinięta na dole.
- **Chaber:** koń na całą szerokość okna, karmienie jednym dotknięciem, zasady jazdy pod przyciskiem.
- **Juki:** nowe okno z jukami i sakwą. Otwiera je przycisk w zakładce Chaber albo dotknięcie konia na planszy, gdy stoi blisko. Jadło i materiały można przełożyć do juk jednym przyciskiem.

## v74.0 — Karta Dobromira w prologu, sloty Rękawice i Buty ✅

**Data:** 2026-12-24

Do śmierci Dobromira Ekwipunek pokazuje jego sylwetkę (po wilkach ranną) i rzeczy: miecz, Tarczę Rodu, sztylet, hełm, zbroję, rękawice z karwaszami i nogawice kolcze z trzewikami, a także juki i księgę. Rzeczy mają te same premie co później u giermka, ale baza Dobromira jest o tyle niższa, więc razem ma dokładnie tyle co wcześniej. Sakwa giermka stoi niżej jako „Niesie Zbyszko”; pas z flaszkami w prologu jest nieczynny. Prowiant zjedzony w prologu leczy Dobromira, nie giermka. Po śmierci mistrza wraca Zbyszko ze swoimi rzeczami. W starszych zapisach z prologu Dobromir dostaje te rzeczy przy wczytaniu.

Sloty ubioru zgodnie z ustaleniami karty giermka: Głowa, Tors, Rękawice, Buty. Slotu Nogi już nie ma, bo buty są razem ze spodniami. Zbyszko zaczyna w „Znoszonych portkach i trzewikach”, a rękawice bez palców wypadają ze zbójów, dają staminę i parowanie i widać je na postaci. Spodnie ze starych zapisów przechodzą w buty z tymi samymi cechami, a założone dodają swoje cechy do noszonych butów. Zestawy, rozbiórka i poziom 2 u rzemieślników są dostosowane.

Sloty jak gabloty (wzór Arka): broń leży duża po skosie, głowicą w prawym górnym rogu, a ostrze albo drzewce zanika. Tors pokazuje górę stroju, Buty dół nogawek i też zanikają na brzegu. Za rzeczą jest ciepłe światło, ramka ma złote romby na rogach, a numer rzadkości stoi z lewej.

Karta przedmiotu C działa też dla rzeczy Dobromira, tylko do oglądania.

Postać, Ekwipunek i Chaber w poziomie: okno na środku (724 zamiast całej szerokości), krótsze i niższe wiersze ataków. Przyciski na szerokość napisu. W pionie niższe kafle cech i ataków.

---

## v73.0 — Maruderzy spod palisady ✅
- Nowe zadanie u Radosza po „Zupie dla strażnicy”: trzej ludzie Brunona siedzą przy ognisku pod starą palisadą, na wschód od strażnicy. Kto zaczepi jednego, walczy ze wszystkimi. 60 EXP oraz siekiera, miecz, mosiądz ×2, płótno ×2 i 15 monet.
- Przy ognisku zostaje młody Wróbel. Możesz oddać go pod sąd (sława +2, 10 monet), puścić (zdradzi, kto ma tarczę Pana Dobromira) albo zabić (sława −1, Radosz przestaje żartować).
- List Radosza do księdza Mateusza.
- Mapa strażnicy: na wschodniej polanie stoi resztka palisady z namiotem. Stare zapisy przebudują się same.
- Poprawka: zbój z siekierą ma siekierę także na mapie, a nie tylko na karcie.

## v72.0 — Zupa dla strażnicy i dzik w kapuście ✅
- Nowe zadanie „Zupa dla strażnicy”: strażnik traktu ma imię Radosz i od trzech dni je suchary. Gotujesz z nim przy jego ognisku zupę grzybową, a potem gulasz. Obu przepisów uczy za darmo. 20 i 40 EXP oraz pęknięty kapalin do rozebrania u Gniewosza (żelazo ×1, stal ×1).
- Po zadaniu Radosz raz dziennie daje darmową miskę strawy. Obóz pod wieżą jest bezpieczny.
- W lesie przy strażnicy rosną teraz grzyby i warzywa.
- Nowe zadanie „Dzik w kapuście” u Stacha: idziesz po śladach racic do legowiska nad rzeką i strzelasz do dzika z łuku albo walczysz z nim wręcz. 50 EXP, sława +3 i skóry ×2.
- Mięso z dzika możesz zatrzymać, oddać wsi albo zanieść Radoszowi na gulasz. Stach sprzedaje odtąd warzywa po 2 monety, a jeśli oddasz mięso wsi, po 1.
- Nowy przeciwnik: dzik.

## v71.0 — Zadania Gniewosza i poziom 2 sprzętu ✅
- Nowe zadanie „Stare graty”: Gniewosz rozbiera miecz treningowy i starą tunikę na żelazo i płótno, a potem dopasowuje broń za jedno żelazo zamiast monet. 30 EXP.
- Nowe zadanie „Prawdziwa robota” od 3. poziomu postaci: pierwsza rzecz na poziomie 2. 10 EXP.
- Poziom 2: 15 monet i materiał zależny od rzeczy. Broń zyskuje +1 siły i +1% parowania, reszta +2 do najwyższej premii (siła i regeneracja +1). Gniewosz robi metal, a po jego zadaniu Anna płótno i Bartosz skórę.
- Rzecz dopasowana ma zieloną poświatę, a na poziomie 2 niebieską. Poziom widać na karcie przedmiotu.
- Poprawka: „Wróć.” i „Dziękuję” u rzemieślników wracają do rozmowy. Od v66.0 te przyciski nic nie robiły.

## v70.0 — Nowy obóz i matowe złoto ✅
- Okno Obóz od nowa, trzy zakładki: Odpoczynek, Gotowanie, Chaber. Stan sił stoi u góry i od razu pokazuje, co się zmieni.
- Odpoczynek: oś najbliższych 12 godzin z ryzykiem napadu, cztery tryby (drzemka, postój, nocleg, do pełna), podgląd skutków, a po przebudzeniu podsumowanie. Gra pamięta ostatni tryb.
- Gotowanie: potrawy jak dania z karty, składniki „masz / potrzeba”, bonus teraz i po zjedzeniu, spiżarnia, kilka porcji na drogę naraz, ostatnia potrawa od razu zaznaczona. O przejedzeniu gra mówi tylko wtedy, gdy grozi.
- Strawa z resztek: trzy dowolne składniki, 20% życia, bez bonusu (poprzedni zostaje).
- Głodu już nie ma: bez jedzenia nic się nie traci, a sen leczy zawsze tak samo.
- Bogdan w karczmie sprzedaje miskę strawy za 3 monety.
- Chabra można nakarmić w obozie.
- Główne przyciski w całej grze (okna, rozmowy, ekran startowy, walka) są w matowym złocie zamiast błyszczącego złota i czerwieni.

## v69.0 — Chaber je: karmienie w drodze ✅
- Chabra można karmić z karty jedzenia („Nakarm Chabra”), gdy stoi obok albo giermek siedzi w siodle, poza walką. Owoce dają 6 energii w 3 godziny, warzywa 8 w 4 godziny, owies 12 w 4 godziny.
- Energia wraca z czasem gry: w marszu, w obozie i w rozmowach. W walce się zatrzymuje. Nowe karmienie zastępuje resztę poprzedniego, trzeciego w tej samej dobie Chaber nie chce. Mięsa i grzybów nie zje.
- Karta Chabra pokazuje, ile energii jeszcze dojdzie i jak długo. Podgląd odpoczynku w obozie liczy ją razem ze snem.
- Nowe zadanie Wojtka, stajennego: „Koń to nie wóz”. Trzy jabłka na start, 20 EXP za zadanie i 10 EXP za pierwsze karmienie.
- Owies jest gotowy jako przedmiot, ale do zdobycia będzie dopiero, gdy ruszy młyn (zadanie „Koło stoi”).

## v68.0 — Trakt zamkowy i przejezdni kupcy ✅
- Nowa otwarta kraina na północ od Brzezin: Trakt zamkowy z rzeką, dwoma mostami, polami i placem pod bramą zamku. Główna droga jest krótsza, boczną ścieżką można obejść bandę. Zamek na razie jest zamknięty.
- Co 2–3 dni przy północnym wyjściu z Brzezin staje wóz: sukiennik Gerard, żelaźnik Tomko albo handlarka Mira. Kupiec prosi, żeby pojechać przodem do bramy przed 18:00.
- Na drodze bywa banda albo wilki (70% z wozem, 45% bez niego), a czasem nikogo nie ma.
- Zapłata do wyboru: materiały, mikstury (u Miry) albo 18 monet. Jeśli banda została na trakcie, wóz dojeżdża obrany i nagroda jest mniejsza. Kto nie zdąży przed wieczorem, nie traci nic, a kupiec zawraca.
- Pierwsza pomoc każdemu kupcowi daje 20 EXP i stałą zniżkę 20% na jego towar.
- Zadanie „Wóz do zamku” w dzienniku i na mapie. Stare zapisy dostają nową krainę same.
- Poprawka: ksiądz, kupiec Wojciech i strażnicy mają na mapie swój wygląd, a nie wygląd wroga o tym samym numerze.

## v67.0 — EXP, poziomy postaci i Koncentracja ✅
- EXP za wygrane walki (4 + 2 × poziom wroga; niedźwiedź 15, Herszt 25, Brunon 50), za zadania (kielich 80, sprawy rodziny z łaźni razem 120) i po 10 za pierwszą potrawę, pierwszą zwierzynę i pierwszą rzecz dopasowaną u rzemieślnika.
- Progi poziomów: 100, 300, 600, 1000, 1500 EXP łącznie. Awans daje +3 życia, +2 staminy i punkt do Siły albo Koncentracji (dawne punkty w życie i parowanie znikają).
- Koncentracja (start 4): każdy punkt to +3% parowania, +1% uniku i +2% siły odpowiedzi po parowaniu, a dwa punkty to +1 regeneracji staminy. Parowanie na starcie 22% zamiast 15%, limit 60%.
- Unik działa zawsze, także bez obrony, najwyżej 15%. Kolczuga zabiera 2%, w płycie uniku nie ma.
- Pasek EXP na karcie postaci; gdy czeka punkt rozwoju, poziom w nagłówku robi się złoty, a wybór stoi zaraz pod atakami.
- Stare zapisy: zdobyty poziom zostaje (z życiem i staminą za niego), trening parowania przechodzi na Koncentrację, wcześniej ukończone sprawy rodziny dają EXP od razu.
- Banda z Kruczego Jaru rośnie do poziomu postaci także na 4. i 5. poziomie; Herszt może się pojawić od 4.

## v66.1 — Nowy worek z łupem ✅

**Data:** 2026-12-24

- Worek wysuwa się od dołu, a plansza zostaje widoczna (projekt `design/worek/`, wybór Arka: układ „Lista”).
- Przy każdej rzeczy od razu widać, co daje w porównaniu z założoną. „Załóż” i „Weź” działają jednym dotknięciem, lepsze rzeczy są na górze. Dotknięcie rzeczy otwiera pełną kartę, tę samą co w Ekwipunku.
- Worek z góry mówi, czy łup się zmieści i dokąd trafi. Gdy brakuje miejsca, „Zrób miejsce” pozwala zostawić coś z sakwy bez zamykania worka.
- Rzeczy zostawione wcześniej leżą osobno i „Zabierz wszystko” ich nie rusza.
- Poprawka: mikstury z łupu trafiają od razu do sakwy albo juk (wcześniej przechodziły przez starą listę pasa).

## v66.0 — Materiały, rozbiórka u rzemieślników i bandy w lasach ✅

**Data:** 2026-12-24

- Pięć materiałów: płótno, skóra, żelazo, mosiądz, stal. Leżą w sakwie i jukach w stosach po 5, mają własne ikony i grupę „Materiały” w filtrze sakwy. Wypadają z wrogów.
- Rozbiórka po 2 monety za rzecz: Gniewosz (metal), Anna (płótno), Bartosz (skóra). Można rozebrać jedną rzecz albo wszystko naraz. Założonych i unikatowych rzeczy nikt nie rozbierze.
- Handel materiałami: Anna, Bartosz i Kupiec Wojciech mają zapas na dany dzień. Gniewosz, Anna i Bartosz skupują.
- „Dopasuj do mnie”: rzemieślnik usuwa karę −20% z cudzej rzeczy (broń i tarcza 5 monet, strój 10 monet i 1 materiał).
- Skóry z polowania i żelazo od Wojciecha są teraz materiałami (stare skóry przechodzą do juk). Zadanie rodziny z łaźni liczy oba.
- Zbóje z Kruczego Jaru: 10 nowych typów, banda od 2 do 5 osób, siłą dobrana do samotnego giermka. Pojawiają się losowo w lesie i na traktach, tak jak wilki i niedźwiedź. Komunikat uprzedza, ilu ich jest. Wszyscy mają własne karty, portrety i ludziki na mapie (`design/wrogowie/BANDA-LESNA.md`).
- Poprawka: wilki i niedźwiedź na pasku kolejki walki nie mają już ludzkich twarzy.

## v65.0 — Nowa karta przedmiotu i wygodniejszy Ekwipunek ✅

**Data:** 2026-12-24

- Karta przedmiotu „C Szuflada” (projekt `design/eq-karty/`, wybór Arka): mała karta wysuwa się od dołu Ekwipunku, a giermek, sloty i pasek cech zostają widoczne. Slot, w który trafi rzecz, mruga, a pasek cech pokazuje zmianę (np. Siła 6 → 7). Dotknięcie innej rzeczy od razu podmienia kartę.
- „Więcej” otwiera pełną kartę pod zakładkami: duży obraz (broń po skosie), nazwa, rodzaj i rzadkość, wymagania i waga, cechy z różnicą do założonej rzeczy, „Po założeniu”, opis i zestaw. Przy założonej rzeczy jest „Lepsze w sakwie i jukach”: przy każdej cesze widać rzecz, która ją podniesie. Ten sam układ ma broń, strój, jadło, mikstury i przedmioty fabularne.
- Ekwipunek: pasek cech pod zakładkami, zielona strzałka na slocie, gdy w sakwie albo jukach leży coś lepszego, lista „Zamień na…” z „Załóż” jednym dotknięciem, filtr sakwy i juk (Wszystko, Oręż i strój, Mikstury, Jadło), większe sloty i ikony.
- Przedmiot fabularny: przycisk „Pokaż zadanie” otwiera zakładkę Zadania na mapie z rozwiniętym zadaniem, a przycisk „Wróć do ekwipunku” prowadzi z powrotem.
- Okna z zakładkami (Postać, Ekwipunek, Chaber, Mapa) bez dużego tytułu: zakładki stoją na górze obok krzyżyka i zostają widoczne przy przewijaniu.
- Pliki: `assets/js/inventory/karta-v65.js`, `assets/css/karta-v65.css` (ładowane po `eq-v40.js` i `mapa-v64.js`). Logika przedmiotów bez zmian.

---

## v64.1 — Mapa: trzy zakładki i przejścia między nimi
- Okno Mapa ma trzy zakładki: Mapa lokalna, Świat, Zadania.
- Zadania: lista wszystkich zadań (zwinięte, Sława, ukończone), przy zadaniu „Pokaż na mapie świata” i „Pokaż na mapie lokalnej”.
- Świat: zwijana lista zadań zostaje; przy zadaniu „Pokaż na mapie lokalnej” działa dla każdej znanej krainy.
- Mapa lokalna: panel „Zadania w tej krainie” włączony od razu; podgląd innej krainy z przyciskiem „Wróć tam, gdzie jesteś”.

---

## v64.0 — Nowa mapa i zadania na mapie ✅

**Data:** 2026-12-23

- Okno Mapa od nowa (projekt `design/mapa-zadania/`, wybór Arka: wariant B w pionie, C w poziomie). Plik `assets/js/ui/mapa-v64.js`, style `assets/css/mapa-v64.css`, kolory `--mp-…` w `theme.css`.
- Mapa lokalna pokazuje prawdziwy teren krainy pomniejszony 4 razy, z mgłą nad nieodkrytym terenem (dawne odkrycia `S.world.explored`), podpisami budynków i znacznikami jak nad NPC: zielony = coś nowego, żółty = zadanie w toku, szary = usługi. Wyjście prowadzące do celu zadania w innej krainie ma żółty znak „Do celu”. Delikatna legenda w rogu mapy ukrywa i pokazuje grupy.
- Świat: krainy jako wyspy z ich terenu połączone drogami. Odwiedzone są w kolorze, znane tylko z rozmów w sepii, a stolica ma zarys „Zamknięte”. Cele zadań mają numerowane znaczniki, a wybrane zadanie pokazuje trasę.
- Zadania na mapie świata: w pionie zwijany panel na mapie, w poziomie kolumna obok. Wszystkie wiersze są zwinięte i rozwija się tylko dotknięty albo ten, do którego przeszło się ze znacznika. Dziennik zadań otwiera to samo okno.
- Cel zadania jako punkt: NPC pasujący do treści etapu na mapie z `znak`, Brunon dla kielicha albo nowe opcjonalne pole etapu `cel: { map, x, y }`.

## v63.0 — Nowe ludziki, zwierzęta i krainy ✅

**Data:** 2026-12-23

- Bohater, NPC, wrogowie, konie i zwierzęta na mapie narysowane od nowa: smukłe pikselowe ludziki z chodem w czterech klatkach. Pod bohaterem miękka poświata zamiast kwadratu.
- Znacznik nad głową NPC, który coś dla gracza ma: zielony to coś nowego, żółty to zadanie w toku, szary to usługi.
- Las, Leśna strażnica, Stary młyn, Południowe łąki i zasadzka w obozie w wyglądzie wsi: rzeka, jezioro, pola, sad, palisada i namioty, płonące ogniska, obracające się koło młyńskie, zwierzęta w tle. Rozmiar map i przejścia bez zmian, stare zapisy przechodzą same.
- Gra łowiecka: nowe tło i zasłony, zwierzęta te same co na mapie, a część z nich przebiega przez polanę.

---

## v61.6 — Zbieranie z dwóch pól ✅

**Data:** 2026-12-23

Znacznik z listkiem pojawia się nad każdą rośliną, którą można dziś zebrać lub kupić, już z odległości dwóch pól: w lesie, na łąkach i we wsi. Z tej samej odległości działa przycisk „zbierz” i dotknięcie rośliny; łowiska działają tak samo. Podskakuje znacznik tej rośliny, którą weźmie przycisk. Obrane krzaki nie mają znacznika. Przez ścianę ani płot sięgnąć się nie da. Projekt nowych ludzików, zwierząt i znaczników NPC: `design/ludziki/` (jeszcze nie w grze).

---

## v61.5 — Okno rozmowy C z dużymi portretami ✅

**Data:** 2026-12-23

Okno rozmowy ma duże popiersia nad ramą: giermek po lewej, rozmówca po prawej, mówiący jaśniej, drugi przygaszony. Miny działają dla giermka, Dobromira, Brunona i kupca Wojciecha; reszta postaci ma na razie stary mały rysunek w tym samym miejscu, aż dojdą ich portrety.

---

## v61.4 — Świeża wersja po wdrożeniu ✅

**Data:** 2026-12-23

`viewport.js` otwierał ramkę gry pod stałym adresem `game.html`, więc przeglądarka mogła pokazywać starą wersję z pamięci. Teraz adres ma znacznik czasu, a `bump-version.py` stempluje też pliki w `index.html`.

## v61.3 — Prolog: poprawki fabularne po audycie ✅

**Data:** 2026-12-23

Sztylet Pana Dobromira jedzie w jukach z resztą spuścizny (broń podręczna od 5. poziomu; starsze zapisy dostają go przy wczytaniu) i ma własną grafikę. Po „Powstań jako rycerz” Dobromir dotyka klingą ramienia giermka. Mateusz reaguje na wieść o śmierci Dobromira. Kupiec nie wie o śmierci pana „skądś”, tylko widzi giermka samego na jego koniu. Nowe oba pytania przed lekcjami. Podpowiedź przed napadem nie zdradza finału. Poprawka do v61.2: w przysiędze jest znów „zbroję” (od v61.0 rzecz nazywa się Zbroja Pana Dobromira).

## v61.2 — Korekta językowa prologu ✅

**Data:** 2026-12-23

Poprawki z audytu tekstów (design/perplexity-prolog/TRIAZ-AUDYTU-PERPLEXITY.md, sekcja 1), bez zmian fabuły: „samouczek” zamiast „tutorial”; „tobą”, „ci” małą literą; „Osłaniaj giermka”; „napierśnik” w przysiędze; zwykły zapis zamiast zagnieżdżonych cudzysłowów przy wozie; jasne zdanie Dobromira o kupcu (F6); „sparujesz” zamiast „trafi w sparowaną klingę”; kielich z kościoła, nie „Brunona”; wpis o wyborze sprzętu w bierniku; kronika finału bez wielkich liter.

## v61.1 — Karta postaci i ekwipunek według wzoru „Złota kuta” ✅

**Data:** 2026-12-23

Zakładki Postać i Ekwipunek odtwarzają zatwierdzony projekt `design/ui-zlota-kuta/` (A1 Klasyczna).
- **Ekwipunek:** sloty w kolumnach po bokach wygaszonego giermka, obok jego oręż; podpis nad slotem, poświata i chorągiewka z poziomem rzeczy, pusty slot z plusem, broń przycięta do rękojeści. Pas jako rząd slotów (flaszki, pas, pierścień); dotknięcie flaszki otwiera kartę z „Wypij łyk”. Sakwa i juki po 6 w rzędzie.
- **Postać:** karta przed drzewem (kolor w środku, sepia, zanik przy krawędziach), obok imię, tytuł i cechy, pod spodem paski i ataki. Dotknięcie tytułu pokazuje sławę, dotknięcie nazwy broni jej kartę.
- Miecz i tarcza z PNG Arka jako ikony i oręż przy drzewie (krótki miecz, kord, miecz rycerski; tarcza wędrowna i herbowa).
- Pierwszy tytuł sławy to „Giermek” (był „Gołowąs”). W slocie Rękawice ze wzoru są Nogi, bo rękawic jeszcze nie ma w grze; Koncentracji, Pancerza i talizmanów też nie.

---

## v61.0 — Grafiki w grze: karty postaci, portrety z minami, ubiór giermka ✅

**Data:** 2026-12-23

Gotowe obrazy z `design/` (PR #73–#75, #86) zastępują rysunki SVG. Mapa i mini ludziki bez zmian.
- **Karty postaci** (`grafiki-v61.js`, tryb `svgFor(ent, 'karta')`): postać przed drzewem. Dobromir (po ugryzieniu Basiora z opatrzonym udem), wilki (trzy maści) i Basior, Brunon, zbóje według broni: Kołek (pałka), Pniak (siekiera), Szczurek (kord), Długi (włócznia), Zbójca kościelny. Chaber w swojej zakładce.
- **Portrety**: Dobromir, Brunon, Kupiec Wojciech i giermek (zawsze niebieska tunika) w rozmowach, nagłówku i kolejce walki. `say()` ma piąty argument: minę (np. `'gniew'`), ustawioną w scenach prologu.
- **Ubiór giermka z warstw**: ciało łyse, nogi, tors, dłonie, nakrycie, włosy przycięte do otworu. Widać go na karcie i jako sylwetkę w Ekwipunku. Buty decydują o spodniach.
- **Ikony**: miecz, tarcza, hełm i zbroja Dobromira, tunika, kubrak, przeszywanica, kożuszek, kaptur, kołpak, wełniane portki, trzewiki, buty z cholewą.
- **Nazwy pod grafiki**: „Napierśnik Pana Dobromira” to teraz „Zbroja Pana Dobromira” (po przekuciu „Zbroja dopasowana”), także w dialogach i starych zapisach. „Zgrzebna kapota z kapturem” to „Wyliniały kożuszek”, „Czapka skórzana” to „Kołpak filcowy”. Statystyki bez zmian.
- `tools/grafiki.py` składa `assets/images/` z `design/`. Test w `tools/test-gra.py`: warstwy, migracja nazwy, komplet obrazów.
- **Czeka na grafiki**: broń i tarcze (poza rzeczami Dobromira), kolczuga, płyta i skóra Alfy na giermku (tymczasowo najbliższy strój), hełmy na giermku (głowa zostaje odkryta), pozostali NPC. Czepiec i rękawice mają grafiki, ale nie ma ich jeszcze jako przedmiotów.

## v60.8 — Prolog: tarcza u Mateusza, okazja w napadzie Brunona, wybór broni po zbirach ✅

**Data:** 2026-12-23

Kroki 2, 5 i część 1 i 6 z `design/PROLOG.md` (sekcja 7).
- **Mateusz i tarcza** (`mateusz-v48.js`): tarcza wraca dopiero z obozu Brunona, więc ksiądz rozpoznaje ją przy oddaniu kielicha („Stój. Kielich… i ta tarcza. Skąd ją masz?”), wybór bez skutków, potem zwykłe oddanie. Pierwsza rozmowa zapowiada: Brunon wrócił do obozu „z cudzą tarczą”.
- **Napad Brunona** (`world-1.js`): czterech zbirów z różną bronią: pałka, kord, siekiera, włócznia (te same do wyboru po prologu). Wygląd broni z `e.bron` (`personOf()` w `chars-v39.js` i `chars-cialo.js`).
- **Broń podręczna i okazja** (`okazja-v60.js`, `design/OREZ.md` 1.5): po udanym parowaniu wróg jest odsłonięty, przycisk noża lub sztyletu świeci, kronika podpowiada. Pchnięcie bez utraty tury, za STA (nóż 3, sztylet 4), raz na walkę, gaśnie z końcem tury. Obrażenia tymczasowo 50% (nóż) i 60% (sztylet) zwykłego ataku. Dobromir ma sztylet; w napadzie pierwsze trafienie w jego gardę jest zawsze sparowane (lekcja). Przycisk także w siodle. Ten sam mechanizm działa dla noża giermka po prologu.
- **Wybór broni i zbroi po zbirach** (`wybor-v60.js`): zamiast losowego łupu z `rycerz-v47.js` ekran z czterema broniami i trzema zbrojami-szmatami (przeszywanica z dziurami, skórzany kubrak, zgrzebna kapota z kapturem), także po „Pomiń samouczek”. Wszystko **cudze**: −20% do statystyk (`it.cudzy`, `factor()` w `items-v40.js`), w karcie przedmiotu „cudzy: −20%, dopasuje rzemieślnik”. Miecz treningowy i stara tunika jadą jako przedmioty fabularne, nóż zostaje. Po wyborze otwiera się Ekwipunek z podpowiedzią. Ikony broni na razie z `Chars39.itemSVG` (kord rysowany jak krótki miecz), na grafiki z PR #73–#75 jest miejsce.
- `tools/test-gra.py` wybiera sprzęt po pominięciu samouczka (`Wybor60.wybierz()`): 30/30. Zrzuty pion/poziom, jasny/ciemny, zero błędów w konsoli.

## v60.7 — Samouczek w prologu: karta Dobromira, juki Chabra i opatrunek ✅

**Data:** 2026-12-23

Scena 2.4a z `design/PROLOG.md` (pomysł i decyzje Arka z 23.12: Chaber to koń Dobromira, opatrunek tylko zatrzymuje krwawienie, karta Dobromira do oglądania i brania z juk).
- Po rozmowie po watasze giermek prosi: „Panie, chociaż płótnem to owiń. W jukach są opatrunki.” Dobromir się zgadza. Samouczek w kronice prowadzi dalej: portret pulsuje (otwórz kartę Dobromira), potem „podejdź do Chabra i otwórz juki”. Drogi nie blokuje: kto pojedzie dalej, krwawi jak w v60.0.
- Karta postaci pokazuje sekcję **Efekty** (krwawienie z opisem), a w prologu także **Rzeczy Dobromira** (tylko do oglądania) i przycisk do juk Chabra.
- Juki w prologu: Dobromir sięga do nich, gdy stoi przy Chabrze albo na nim siedzi (`horseNear()` w `items-v40.js` liczy odległość mistrza od konia). Wcześniej juki były w prologu zamknięte.
- Nowy przedmiot **Opatrunek**: „Opatrz ranę” zdejmuje krwawienie i daje +5 HP, poza walką za darmo, w walce za turę. Juki na start: 2 opatrunki, prowiant na dwa dni (4 porcje pieczonego mięsa), derka. Stare zapisy w prologu dostają to samo (`S.flags.juki60`).
- W napadzie Brunona rana opatrzonego Dobromira otwiera się znowu (`spawnBandits`), więc walczy osłabiony.
- Nowe czynności przy zwykłych przedmiotach w karcie przedmiotu: `window.PrzedmiotAkcje(it, ctx)` w `eq-v40.js` (jak `QuestAkcje` dla fabularnych), własny opis `it.desc` i nagłówek `it.kicker`.
- Kolory ikon opatrunku i derki: `--pg-plotno`, `--pg-plotno-cien`, `--pg-derka`, `--pg-derka-pas` (jasny i ciemny motyw). Test `tools/test-gra.py`: 30/30, zrzuty pion/poziom, jasny/ciemny, zero błędów w konsoli.

## v60.6 — Kronika bez zaznaczania, łagodne przewijanie okien, jedna oprawa przycisków ✅

**Data:** 2026-12-23

Prośby Arka (zrzuty z telefonu).
- Przytrzymanie strzałki na telefonie potrafiło zaznaczyć tekst kroniki i zablokować grę. Cały HUD ma teraz `user-select:none` i wyłączone menu długiego dotknięcia (`zlota-v57.css`).
- Przewinięte okno (np. Ekwipunek): treść znika łagodnie pod nagłówkiem (ok. 60 px przejścia) zamiast ostrego cięcia. Maska CSS na `#dialogBody` z płynnym wejściem (`--zkf`), włączana klasą `zkPrzew` przy przewinięciu (`zlota-v57.js`); suwak przewijania zostaje w pełni widoczny. Bez zmian w rozmowie i w szerokich oknach poziomu.
- Krzyżyk zamykania wszędzie ten sam: ośmiokąt ze złotą linią z okien także na kartach (`.c39 .x39`, karty wroga i postaci).
- Strzałki ruchu i przyciski akcji pod oknem gry w oprawie krzyżyka: ścięte rogi i cienka złota linia (`clip-path`), wciśnięcie przyciemnia tło. Jasny i ciemny motyw, pion i poziom sprawdzone zrzutami. Test `tools/test-gra.py`: 30/30.

## v60.5 — Przybliżenie tylko ×1 i ×2 ✅

**Data:** 2026-12-22

- Decyzja Arka: zostają dwa poziomy przybliżenia. Nowy ×1 (domyślny) = dawne ×2 (18 pól w szerokości okna gry), nowy ×2 = dawne ×3 (12 pól). Dawny najdalszy widok (26 pól) usunięty.
- Zapis ustawienia: numery 0 i 1 bez zmian, więc dawne ×3 i ×2 zostają tym samym widokiem; zapisany dawny ×1 przechodzi na nowy ×1 (`layout-v38.js`). Licznik na ikonie z `Zoom38` (`ui-v39.js`), klawisz [Z] przełącza ×1 ↔ ×2.

## v60.4 — Galop nie staje przy mijanych NPC ✅

**Data:** 2026-12-22

- Pomiar jazdy konno po wsi (stęp i galop, przytrzymana strzałka, procesor spowolniony 6×): wydajność jak pieszo po v60.1–v60.2 (klatka ~18 ms, bez klatek >100 ms), bo poprawki z `wydajnosc-v61.js` obejmują też ruch konno.
- Znaleziony błąd: w galopie każde przejście obok NPC (`important()` w `travel-v36.js`) zrzucało do stępa i przerywało trzymaną strzałkę. Od v59 NPC chodzą po wsi i da się przez nich przejechać, więc galop stawał co chwilę. Teraz NPC galopu nie przerywają; nadal zatrzymują go łup na ziemi i wyjście z mapy.
- Wynik: galop przez wieś 6 pól na 0,5 s bez zatrzymań (wcześniej stawał po 1–3 polach). Test `tools/test-gra.py`: 30/30.

## v60.3 — Numer wersji na ekranie startowym aktualizuje się sam ✅

**Data:** 2026-12-22

- Ekran startowy pokazywał na sztywno „Wersja 40”. Teraz `tools/bump-version.py` czyta pierwszą linię `VERSION.txt` („vXX.Y — opis”) i wpisuje ją do `<meta name="wersja">` w `game.html` oraz do tytułu karty (`game.html`, `index.html`). `eq-v40.js` pokazuje „Wersja XX.Y” i „Nowość w wersji XX.Y: opis”. Napis „Etap 2 · Brunon i kielich” usunięty (nieaktualny po Prologu v2).
- Przy wdrożeniu: najpierw `VERSION.txt`, potem `python3 tools/bump-version.py`.

## v60.2 — Kamera bez przeliczania układu, wieś rysowana tylko w oknie gry ✅

**Data:** 2026-12-22

Dalsza optymalizacja po v60.1 (prośba Arka).
- Kamera (`ui-v39.js`, `layout-v38.js`): w każdej klatce czytała położenie 3–5 elementów strony (`getBoundingClientRect`), co wymuszało przeliczenie układu; połowa czasu rysowania planszy szła na kamerę. Teraz skala z `camScale38()`, wysokość okna gry z pamięci (`VH()` + obramowanie liczone raz), oś tury czytana tylko w walce. Położenie kamery bez zmian (sprawdzone).
- Wieś (`village-v41.js`): zwierzęta, przechodnie, pranie, dym z kominów, poświata okien i błyski wody rysowane tylko w oknie gry (+2 kafle zapasu), dotąd na całej mapie 48×48. Ruch zwierząt liczony jak dawniej.
- Wynik (procesor spowolniony 6×, marsz po wsi): czas rysowania planszy −40% (3,1 s → 1,85 s na 12 s marszu), czas kroku −45%. Test `tools/test-gra.py`: 30/30.

## v60.1 — Płynny chód i mniejsze zużycie procesora ✅

**Data:** 2026-12-22

Zgłoszenie Arka: gra się zacina, a przy trzymanej strzałce bohater potrafi stanąć. Pomiar (Playwright, wieś, przytrzymana strzałka, procesor spowolniony 6×, jak słabszy telefon): jeden krok wywoływał 4–5 przerysowań paneli, 2 zapisy do localStorage (stan i 5 kopii do cofania), po 2 rysowania planszy na każde przerysowanie i wymuszone przeliczanie układu strony przy każdym odczycie rozmiaru okna gry. Krok kosztował ok. 300 ms przy rytmie 155 ms. Do tego spacer NPC (v59) rysował planszę w każdej klatce, także gdy bohater stoi.
- Nowy plik `assets/js/core/wydajnosc-v61.js` (ładowany ostatni):
  - jeden krok = jedno przerysowanie paneli i jedno rysowanie planszy (wywołania w trakcie `move()` zbierane i wykonywane raz na końcu, rysowania wewnątrz `render()` łączone w jedno);
  - zapis w marszu odkładany o 0,7 s (każdy kolejny krok przesuwa termin), każdy inny zapis od razu dopisuje odłożony, przy zamknięciu, przeładowaniu i schowaniu karty zapis leci natychmiast;
  - `VW()`/`VH()` z pamięci (`ResizeObserver`), bez wymuszania układu strony;
  - sam spacer NPC rysowany ok. 30 razy na sekundę (chód bohatera nadal w każdej klatce).
- Klawisze (`init-02.js`): puszczenie innej strzałki niż ta, w którą idziesz, już nie zatrzymuje marszu (wcześniej np. strzałka w dół wciśnięta przed puszczeniem prawej zatrzymywała chód). Po puszczeniu bieżącej idziesz w poprzednio wciśniętą. Klawisz wciąż trzymany po scenie, oknie albo zdarzeniu rusza dalej sam. Utrata fokusu okna zatrzymuje marsz.
- `render-1.js`: `matchMedia` w pętli postaci sprawdzane tylko przy trafieniu.
- Wynik (to samo spowolnienie 6×): średnia klatka 129 ms → 20 ms, klatek powyżej 100 ms 36 → 0, kroków wolniejszych niż 250 ms 31 z 33 → 1 z 42; bezczynnie (sam spacer NPC) rysowań planszy 252 → 100 na 5 s. Test `tools/test-gra.py`: 30/30.

## v60.0 — Prolog v2, kraina 1: Basior, krwawienie, wóz kupca, nóż i tarcza u Brunona ✅

**Data:** 2026-12-22

Pierwszy krok wdrożenia Prologu v2 (`design/PROLOG.md`, sceny 3–5). Nowy plik `assets/js/story/prolog-v60.js`.
- **Wataha**: obok trzech wilków stoi Basior, szef watahy (nowy typ wroga, większy i siwy wilk). Stoi dwa pola dalej, więc szeroki zamach Dobromira go nie sięga. Jego pierwszy cios zawsze trafia i nakłada na Dobromira **krwawienie**. Rundę później Basior ucieka do wilczej jamy (nie ginie; wróci w zadaniu kupca). Stan: `S.prologue.basior` (`walka` → `jama`).
- **Krwawienie**: efekt w `a.effects` (`krwawi60`). W walce −2 HP na rundę, poza walką −1 HP co 6 kroków (nie niżej niż 40). Przed napadem Brunona rana „znów się otwiera” zamiast dawnego bełtu (Dobromir nadal ma najwyżej 35 HP).
- **Po walce**: Basior znika w jamie, „Herszt bez psów to już tylko pies.” Giermek widzi krew, Dobromir odmawia flaszki i tłumaczy pas: z pasa pije się w walce bez utraty tury.
- **Wóz za mostkiem**: woźnica to Kupiec Wojciech z Brzezin (na mapie przy wozie). Wóz rozbiła banda Brunona (młot, zez, czterech ludzi). Pomoc kosztuje 10 STA giermka i 20 minut, daje miksturę staminy i **ukrytą** flagę `S.flags.kupiec60`. Przy wyborze gracz nie wie o nagrodzie.
- **Brzeziny**: przy pierwszej rozmowie kupiec poznaje giermka. Kto pomógł, ten ma u niego stałą zniżkę 20% (żelazo dla Gniewosza, wstążka dla Jagny); kto nie pomógł, słyszy „A, to ty. Pamiętam.”
- **Nowy zestaw startowy** (decyzja Arka 22.12: kij wypada): miecz treningowy, łatana tunika, portki, trzewiki, pas z dwiema flaszkami i **nóż jako broń podręczna**. Nowe miejsce „Podręczna” w ekwipunku (pod pierścieniem), ikona noża (`--pg-noz-…` w `theme.css`). Stare zapisy dostają nóż (`S.flags.noz60`). Okazja w walce dojdzie w następnym kroku.
- **Tarcza Dobromira u Brunona** (decyzja Arka 22.12): Dobromir rani Brunona, ale ten ucieka z tarczą mistrza. Do juków jadą miecz, hełm i napierśnik; Tarcza Rodu leży przy Brunonie w jego obozie, obok kielicha. Nowe kwestie w pożegnaniu („Tarczę ten pies zabrał… Odbierz mu ją kiedyś.”) i w starcie z pominiętym samouczkiem. Scena Mateusza z tarczą pojawi się więc dopiero, gdy giermek ją odbije (do dopracowania).
- Rysunek wroga: typ z polem `beast` i wygląd z wroga (`e.bestia`) w `personOf` (`chars-v39.js`, `chars-cialo.js`).
- Test: `tools/test-gra.py` 30/30, scena prologu `.scratch/p60/test.js`, zero błędów w konsoli.

## v59.0 — spokojny ruch postaci, przenikanie przez NPC, kropki statusu ✅

**Data:** 2026-12-22

- Nowy `assets/js/world/ruch-v59.js`: NPC i wrogowie chodzą cały czas, także gdy stoisz (wraca ruch na zegarze, który v38 zastąpił ruchem „krok za krok”). Każda postać ma własny rytm: wybiera losowe pole koło domu, idzie do niego spacerem (krok co 1,3–2 s, wolna animacja kroku), staje na kilka sekund i czasem się rozgląda. Gdy stoisz obok NPC, NPC czeka na rozmowę.
- Kupiec, kowal, zielarka, łowczy, ksiądz, Bogna i Jagna kręcą się przy swoich domach (2 pola od domu), przechodnie chodzą szerzej (4 pola). Wrogowie patrolują losowe ścieżki koło swojego miejsca (Brunon 2 pola, reszta 4), trochę żwawiej, i po każdym kroku sprawdzają, czy Cię widzą.
- Świat stoi w walce, w rozmowie, w oknach i scenach. Krok gracza już nie przesuwa NPC i wrogów.
- Przez NPC można przejść na wylot (pieszo i konno). Blokują tylko przeszkody i wrogowie. Rozmowa działa też, gdy stoisz na polu NPC; przy kilku osobach obok najpierw ta na Twoim polu, potem ta, na którą patrzysz.
- Kropki nad głowami NPC z usługami i zadaniami: zielona (pulsuje) = coś nowego (jeszcze nie rozmawiałeś albo zadanie przy tej osobie ruszyło od ostatniej rozmowy), żółta = zwykłe usługi albo przypomnienie bieżącego kroku zadania. Pamięć rozmów w zapisie: `S.npc59`. Kolory `--npc-kropka-…` w `theme.css`.

## v58.0 — krainy prologu i nowa wieś Brzeziny w grze ✅

**Data:** 2026-12-22

- Nowy `assets/js/world/kraina-v58.js`: dwie krainy prologu ze szkicu `design/kraina-prologu/` jako mapy tekstowe w stylu B (teren pikselem 4 px, ściana ziemi nad przepaścią, ciepły filtr). **Wilczy trakt** (`road1`, 56×30): polana z jamą wilków na północy, strumień z mostkiem, wóz kupca przed granicą. **Kamienny zakręt** (`road3`, 48×34): zakręt z głazami, stary dąb i kopiec przy zasadzce, ścieżka na północ do obozu Brunona (Las zbójców), na wschodzie Brzeziny. Na każdej kamień milowy (pod późniejszą szybką podróż).
- Stara środkowa droga `road2` znika. Kolejność prologu: wilki → kupiec z wozem → przejście do krainy 2 → zbóje Brunona. Wilki i zbóje stają na wolnych polach obok bohatera.
- Wieś Brzeziny w nowym układzie ze szkicu E0 (wyspa w pustce) i stylu B: domy w rzucie ¾ z kreską, cienie, ciepły filtr. Wejście z traktu od zachodu, młyn na wschodzie, łąki na południu, stolica na północy.
- Mapa świata: Wilczy trakt, Kamienny zakręt, Brzeziny w jednym rzędzie; las na północ od Kamiennego zakrętu, młyn na wschód od wsi.
- Migracja zapisów (`upgradeState58`, `m.v41rev=58`): drogi przebudowane, bohater i koń przeniesieni na nowe pola, postacie, sady i ogródki wsi przesunięte razem z budynkami (`V41.przenies`), nowe wyjścia wsi, młyna i lasu. Kolory krain jako `--kr-…` w `theme.css` (grafika świata ta sama w obu motywach).
- Sceny prologu na nowych mapach (wóz po wilkach, ucieczka Basiora, przysięga przy dębie) i grafiki postaci: osobno.

## v57.1 — styl UI „Złota kuta” ✅

**Data:** 2026-12-22

- Nowa warstwa `assets/css/zlota-v57.css` (ładowana ostatnia) i `assets/js/ui/zlota-v57.js`: okna i karta walki w ramce SVG (ścięte rogi, podwójna złota linia, romby, ozdoba u góry), ośmiokątny krzyżyk zamykania.
- Przyciski prostokątne; wybrany przycisk złoty zamiast czerwonego. Zakładki jako złote podkreślenie z rombem. Nagłówki krojem Cinzel.
- Sloty i kafle ekwipunku: jedyną ramką jest delikatna kolorowa poświata poziomu. Paski na karcie postaci z ostrymi końcami. Klikalne napisy z kropkowym podkreśleniem.
- Dymek podpowiedzi czytelny w jasnym motywie. Kolory `--zk-…` w `theme.css` (jasny i ciemny). Przyciski na planszy (HUD) bez zmian.
- Projekt i podgląd: `design/ui-zlota-kuta/`, `design/KARTA-POSTACI.md`.

## v56.2 — jeden moduł ustawień i zapisu (localStorage) ✅

**Data:** 2026-12-11

- Nowy `assets/js/core/ustawienia.js` (`Ustawienia.get/set/wszystkie`): motyw, układ, zoom i start „w oknie” razem pod kluczem `giermekUstawienia` (JSON z wersją), wartości sprawdzane, zła wartość = domyślna.
- Migracja: dawne klucze `giermekMotyw`, `giermekUklad`, `giermek-zoom`, `giermek-windowed` są przy odczycie przenoszone do nowego klucza i usuwane, ustawienia graczy zostają.
- Zapis gry bez zmian (`giermek-brunon-v29`, teraz `Ustawienia.KLUCZ_ZAPISU`). Test `tools/test-ustawienia.js`, tabela kluczy w `CODE-MAP.md`.

## v56.1 — Giermek z nowymi ustawieniami z edytora ✅

**Data:** 2026-12-10

- Giermek (`Chars39.HEROES.giermek`) według aktualnego JSON-a Arka z edytora postaci: szczuplejszy (barki 35, talia 20, mały brzuch), wyższa klatka i dłuższe ręce, mięśnie 0,81, wysunięta klatka z boku, pełniejsze pośladki, mocniejsze kostki, grubszy obrys; szersza twarz bez cofniętej żuchwy, brwi niżej uniesione, bez przesunięć oczu; nowa poza (barki, broń trzymana niżej i bardziej pochylona) i profil (tułów, plecy, stopa, głowa).
- Skóra cieplejsza (`--pg-giermek-skora`), włosy bez zmian (`--pg-giermek-wlosy`), kolory ze zmiennych w `theme.css`, podstawiane w `postacie-v48.js`.
- Rysunek w grze identyczny z edytorem (porównanie SVG). Bogna bez zmian, sprite na mapie bez zmian.

## v56.0 — Bogna i Giermek na nowym modelu ciała ✅

**Data:** 2026-12-10

- Bogna (ustawienia Arka z edytora, `edytor/postacie/bogna-arek.json`) i Giermek (ustawienia autora z edytora) rysowane w grze wspólnym modelem ciała z edytora postaci: portret w nagłówku, karta postaci, okno rozmowy.
- Nowe pliki: `assets/js/chars-cialo.js` (silnik edytora pod nazwą `ChCialo`) i `assets/js/cialo-v56.js` (model ciała `Cialo`, kopia `design/edytor-postaci/cialo.js`). `Chars39.figure()` przełącza się na `Cialo.front` dla postaci z `cialo:true`.
- Pozostałe postacie bez zmian (stary silnik), sprite'y na mapie bez zmian, widok z profilu nieużywany w grze. Kolory Bogny ze zmiennych `--pg-…`.

## v55.0 — Jagna zostaje w Brzezinach ✅

**Data:** 2026-12-10

- Decyzja użytkownika: Jagna nie rusza z graczem. Dialogi w `design/DIALOGI-ROMANS-DALEJ.md` (wdrożone bez osobnej akceptacji).
- R5: dwa dni po R4 Jagna zwalnia gracza z obietnicy i zostaje w Brzezinach (trzy warianty zależne od grobu Dobromira, trzy odpowiedzi, pamiątka: wstążka na rękojeści miecza albo chusteczka z rumiankiem).
- Po R5: nowa kwestia Jagny i opcja „Spędźmy razem wieczór.” raz na trzy dni (do wieczora, pełna stamina, trzy narracje na zmianę).
- Bogna po tygodniu od R4 z niskim zaufaniem: jednorazowa kwestia, przy zaufaniu ≥ 5 zaufanie +1.
- Zapisy: pola `r4Niskie`, `r4DzienB`, `r4Tydzien`, `wieczorDzien`, `wieczory` w `S.flags.rodz`. Test: `.scratch/r55/test.js`.

## v54.0 — Przysługi dla Jagny ✅

**Data:** 2026-12-09

- Nowy plik `przyslugi-v54.js`, dialogi w `design/DIALOGI-PRZYSLUGI.md` (wdrożone bez osobnej akceptacji, na prośbę użytkownika).
- Trzy jednorazowe źródła zażyłości (+1): czerwona wstążka od Kupca Wojciecha (3 monety) wręczona Jagnie, pomoc przy praniu (godzina, −6 staminy), obrona Jagny przed zaczepką parobka Maćka przed łaźnią (zdarzenie losowe, raz dziennie 30%, gdy jesteś blisko Jagny; „Puść ją.”, „Odepchnij go.” za 4 staminy albo „Odejdź.” bez skutku).
- Dostępne od kroku 2 linii rodziny, dopóki Jagna się nie gniewa. Maksymalna zażyłość ze wszystkich źródeł przekracza teraz próg romansu z zapasem.
- Ikona wstążki (`Chars39.MISC.wstazka54`, kolory `--pg-wstazka`, `--pg-wstazka-c`). Zapisy: pola `wstazka`, `pranie`, `zaczepka`, `zaczepkaDzien` w `S.flags.rodz`. Test: `.scratch/p54/test.js`.

## v53.2 — poprawki tekstów, wszystkie uwagi zaakceptowane ✅

**Data:** 2026-12-09

- Marta o rumianku: „Rumianek rośnie na łąkach, w trawie, szarotka wyżej, na skałkach.” (wcześniej „przy strumieniu”, którego na łąkach nie ma).
- Wpisy kielicha w dzienniku w zwrocie do gracza, jak reszta dziennika („Obiecałeś księdzu…”, „Przy Brunonie znalazłeś…”, „Oddałeś kielich. Mateusz objaśnił Ci…”). Stare zapisy: podmiana tekstów w historii przy wczytaniu (`zadania-v49.js`).
- `design/UWAGI-TEKST.md`: wszystkie uwagi do v53.0 zaakceptowane.

## v53.1 — teksty romansu zaakceptowane ✅

**Data:** 2026-12-09

- Teksty v52.0 z `design/UWAGI-TEKST.md` zaakceptowane (rozmowy z Jagną, krótkie kwestie, poprawki korektorskie).
- Dorota przy zapłacie: „Dziesięć monet za milczenie. Bogna to dobra kobieta, ale za darmo tajemnic nie trzymam.” (`romans-v52.js`, `BOGNA-WIECZERZA.md`).

## v53.0 — Mikstury: pas z flaszkami ✅

**Data:** 2026-12-09

- Nowy plik `mikstury-v53.js` (ustalenia z 9.12.2026, `design/OBOZ.md`).
- Pas: sznurkowy = stała flaszka życia i staminy, skórzany = + slot wzmocnienia, żołnierski = jak skórzany i +1 łyk w każdej flaszce. Bez pasa w walce pije się tylko z sakwy, za turę.
- Jakość flaszki: zwykła 1 łyk (+12 życia / +14 staminy), dobra 2 łyki (+16 / +18), mistrzowska 2 łyki (+22 / +25).
- Łyki: sen (od 6 godzin) napełnia flaszki, krótki obóz (2 godziny) dodaje 1 łyk. Łyk z pasa bez tury, najwyżej jeden na turę.
- Wzmocnienie: Wywar siły (+2/+3/+4), Wywar wytrwałości (+6/+9/+12 maks. staminy) albo Wywar skupienia (+8/+12/+16 pkt proc. Parowania), 3/4/5 tur, tylko w walce, jedno naraz, w pasie mieści się jeden wywar. Koniec walki zdejmuje działanie.
- Mikstury z łupów: tylko do sakwy, picie za turę. Poza walką „Do pasa” dolewa łyk do flaszki tego samego rodzaju. Mikstura mocy tylko z sakwy.
- Marta: „Flaszki i wywary.” (flaszki dobre 15 i mistrzowskie 35 monet, wywary 20/40/70 monet). Nowy wywar zastępuje poprzedni.
- Ekwipunek: sekcja Pas z flaszkami (łyki, działanie, picie), w walce dymek pasa z flaszkami. Kolory wywarów: `--mik-sila`, `--mik-wytrw`, `--mik-skup` w `theme.css`.
- Zapisy: `S.p.pas53`. Stare zapisy: mikstury z pasa wracają do sakwy (bez miejsca: na ziemię), gracz dostaje zwykłe flaszki. Test: `.scratch/m53/test.js`.
- Nie ma jeszcze: lepszych flaszek w łupach.

## v52.0 — Romans z Jagną i obiad u Bogny ✅

**Data:** 2026-12-09

- Nowy plik `romans-v52.js` (teksty: `design/DIALOGI-RODZINA-2.md`, R1–R4, i `design/BOGNA-WIECZERZA.md`).
- Zażyłość Jagny: nowe źródło, rozmowa z Jagną raz dziennie (+1, cztery rozmowy, nowe teksty w `design/UWAGI-TEKST.md`). Przysługi (wstążka, pranie, zaczepka) odłożone.
- Romans: R1 spacer nad rzeką (zażyłość co najmniej 6 po scenie 4c, „Dziś nie mogę” = wraca jutro), R2 rozmowa o wyjeździe (odmowa: wraca po 3 dniach), R3 noc po obietnicy (przyciemnienie ekranu, 6:00 następnego dnia, pełne zasoby), R4 Bogna wie (wariant od zaufania 5).
- Obiad u Bogny: dzień po 4d albo po 6a, zaufanie co najmniej 3. Noc (zaufanie +2, tajemnica), odmowa (zaufanie +3, sława +1, Litościwy +1) albo wyjście bez słowa (zaufanie −1, wraca po 3 dniach). Przy trwającym romansie obiad kończy się na wyjściu Jagny.
- Tajemnica: po 5 dniach Dorota zaczepia przy łaźni (zapłata 10 monet, zaprzeczenie, groźba ze Srogim +1, powiedzenie Bognie). Bez uciszenia Jagna dowiaduje się po tygodniu: romans zamknięty, Bogna milczy tydzień. Po nocy z Bogną R4 wymaga wyboru między nimi, a przy grobie (6a) Bogna dodaje kwestię o tajemnicach.
- Przyciemnienie: zmienna `--zaslona` w `theme.css` (jasna i ciemna).
- Zapisy: nowe pola w `S.flags.rodz` (migracja w `upgradeState33`), `bognaWpisDzien` zapisywany przy 4d. Test: `.scratch/r52/test.js`.

## v51.0 — Rodzina z łaźni, kroki 4–6 ✅

**Data:** 2026-12-09

- `rodzina-v50.js` rozszerzony o kroki 4–6 z `design/DIALOGI-RODZINA-2.md` (zaakceptowane).
- 4a: po kielichu Mateusz ma odpowiedź „Pomóż mi przeczytać księgę Dobromira.” (cztery imiona, słowo „winien”). Krótka kwestia o imionach z v48.1 usunięta. 4b: w karcie Księgi w Ekwipunku przycisk „Czytaj wpis o Bognie”. 4c: Jagna prosi o wpis (prawda, odmowa albo wyjawione kłamstwo z zażyłością −3), przepisany wpis jako przedmiot. 4d: Bogna słucha wpisu przy zaufaniu co najmniej 2 (wręczenie kartki +2, czytanie +1).
- 5: Zbroja po dziadku. Gniewosz przekuwa napierśnik Dobromira za 3 sztaby żelaza (kupiec Wojciech, 4 monety za sztukę), 2 skóry (Bartosz po 5 monet albo własne z polowań) i 20 monet. Bogna dokłada 15 monet przy zaufaniu co najmniej 4. Wynik: „Napierśnik dopasowany” (Życie +12, Parowanie +2, bez kary do regeneracji, Siła 6). Sława +3.
- 6: Grób. Nowe wyjście „Trakt” na zachodnim skraju wsi prowadzi na trakt z kopcem (mapa prologu, teraz „Trakt pod Brzezinami”). Przy kopcu wybór: Bogna (następnego dnia rozmowa, potem jej podziękowanie: zaufanie +3, sława +2, Litościwy +1), tylko Jagna (zażyłość +2, sława +1, po 5 dniach Bogna się domyśla: zaufanie −2) albo nikt (wpis w dzienniku).
- Dziennik: bieżące kroki rodziny jako lista wątków 4–6, wpisy z plików dialogów. `zadania-v49.js`: tekst kroku może być funkcją, `Zadania.dopisz()`.
- Nie ma jeszcze: rozkopanego grobu (wymaga handlu), wizyt Bogny przy kopcu (zdarzenie losowe).
- Zapisy: nowe pola w `S.flags.rodz`, `S.flags.droga51`.

## v50.0 — Rodzina z łaźni, kroki 1–3 ✅

**Data:** 2026-12-09

- Nowy plik `rodzina-v50.js`, teksty z `design/DIALOGI-RODZINA.md` (zaakceptowane).
- Krok 1, Znajomy miecz: Gniewosz ma nową odpowiedź „Pokaż miecz Dobromira.”, gdy miecz jest na bohaterze, w sakwie albo w jukach. Odsyła do Bogny. Sława +1.
- Krok 2, Wyrzucony za drzwi: Bogna wyrzuca giermka (Dorota wyprowadza), Jagna wybiega za nim. Trzy odpowiedzi: prawda (zażyłość +2), kłamstwo, odmowa. Krok otwiera się też po tym, jak Mateusz poda imię Bogny po kielichu.
- Krok 3, Zioła dla łaźni: po dwa pęki rumianku i szarotki. U Marty trzy drogi: kupno (12 monet), zbieranie (2 punkty rumianku i 2 szarotki przy skałach na łąkach) i pogodzenie (Bogna przyznaje się do rozcieńczonych nalewek, Marta daje zioła za darmo). Po oddaniu zaufanie Bogny +1/+2/+3, sława +3, wywar odnawia połowę staminy.
- Bogna ma usługę łaźni „Kąpiel” (3 monety, godzina, pełna stamina). Liczby tymczasowe.
- Zioła w sakwie jako przedmiot fabularny „Zioła dla łaźni” (ikona worka, tymczasowo). Punkty ziół na łące rysowane jak dzikie warzywa (bez nowej grafiki).
- Dziennik: zadanie „Rodzina z łaźni” z historią kroków, znacznik „!” we wsi albo na łąkach.
- Zapisy: `S.flags.rodz` tworzony przy wczytaniu, stare zapisy zaczynają od kroku 0. `forage-v43.js`: rodzaje `rumianek` i `szarotka`, eksport `randomTile`, `near`.

## v49.0 — dziennik zadań i sława ✅

**Data:** 2026-12-09

- Nowy plik `zadania-v49.js` (+ `zadania-v49.css`), krok 3 kolejki. Rejestr zadań (`Zadania.DEF`: tytuł, zleceniodawca, miejsce, etapy, sława), stan w `S.zadania`, historia kroków z dniem gry. Na razie jedno zadanie: „Kielich i księga”, działa jak dotąd (stan nadal w `S.quest`, dziennik go odczytuje).
- Sława `S.slawa`: progi 0 Gołowąs, 10 Zbrojny, 25 Rycerz z Brzezin. Za kielich +5 (w oknie nagrody i w kronice). Licznik przydomka i utrata sławy za sprzedaż rzeczy Dobromira przygotowane, jeszcze nieużywane.
- Dziennik w zakładce „Świat i zadania”: sława z paskiem do następnego tytułu, zadania aktywne i ukończone, po kliknięciu historia kroków. Sława także w Karcie postaci. Znaczniki „!” i opisy regionów liczone ze wszystkich zadań.
- Zapisy: `S.flags.zadania49`. W starym zapisie historia kielicha jest odtwarzana (bez dni), a kielich oddany wcześniej daje od razu +5 sławy.

## v48.1 — Mateusz rozpoznaje tarczę ✅

**Data:** 2026-12-09

- Nowy plik `mateusz-v48.js` (scena z `design/PROLOG.md`). Przy pierwszej rozmowie z księdzem, jeśli Tarcza Rodu Dobromira jest na bohaterze, w sakwie albo w jukach, Mateusz ją rozpoznaje. Dwie odpowiedzi bez skutków („Byłem jego giermkiem.”, „A jeśli ukradłem?”), potem historia napadu, Brunon i zwykłe zadanie z kielichem.
- Gdy gracz odłoży decyzję, przy następnej rozmowie Mateusz tylko pyta o kielich, bez powtarzania sceny. Bez tarczy rozmowa jest jak dotąd.
- Po oddaniu kielicha Mateusz dodaje: „Tu są imiona, młody. Pierwsze: Bogna, z łaźni.” W zapisach z kielichem oddanym wcześniej ta kwestia pada przy następnej wizycie u księdza.
- Zapisy: flagi `S.flags.tarcza48` i `S.flags.imiona48`. Zadanie przyjęte w starym zapisie = sceny z tarczą już nie ma.

## v48.0 — grafiki z kroku 2: Bogna, Jagna, Stach, Olek, Jakub, grób, ikony ✅

**Data:** 2026-12-09

- Wybór użytkownika z artefaktu „Grafiki do oceny: Brzeziny”: Bogna A, Jagna B, Stach A, Olek A, Jakub Bednarz A, grób A, przepisany wpis C, napierśnik dopasowany A, Trzewiki Gońca C, skóra Alfy A, kaftan z Alfy B.
- Silnik postaci (`chars-v39.js`) przejęty z edytora postaci: oczy `mruz`, kurze łapki, `eq.kerch`, `eq.apronCol`, `eq.keys`, przesunięcia części twarzy (`F.tf`), poza (`C.pose`), więcej ustawień biustu, uda niezależne od bioder, nowe kształty twarzy. Obecne postacie wyglądają tak samo (różnice tylko w wygładzaniu krawędzi).
- Nowy plik `postacie-v48.js`: portrety (Chars39.HEROES, rozpoznawanie po imieniu w rozmowie, kadr twarzy liczony z popiersia), postacie na mapie z płaskich prostokątów i 5 nowych NPC we wsi: Bogna i Jagna przy łaźni, Stach przy polach, Olek przy ulach Marty, Jakub Bednarz koło karczmy. Na razie po jednej kwestii, pełne rozmowy w kroku 4.
- Grób Dobromira: kopiec z krzyżem pod starym dębem na trakcie prologu (mapa „Napad Brunona”), po zakończeniu prologu. Droga z powrotem na trakt jeszcze nie istnieje (krok 4).
- Ikony: Trzewiki Gońca (para ze złotym mankietem), Skóra Alfy jako pancerz dostaje ikonę kaftana futrem na zewnątrz; przygotowane ikony przepisanego wpisu, napierśnika dopasowanego i skóry Alfy (trofeum) dla przyszłych zadań.
- Kolory nowych grafik jako zmienne `--pg-…` w `theme.css` (blok „ręczne”, ta sama wartość w obu motywach).
- Zapisy: migracja w `upgradeState33` (`S.flags.npc48`, `S.flags.grob48`).

## v47.0 — rzeczy po rycerzu ✅

**Data:** 2026-12-09

- Pożegnanie Dobromira (`story.js`): „Weź księgę. Miecz, tarczę, hełm i zbroję też. Za wcześnie ci na nie, ale dorośniesz.” Narracja: rzeczy mistrza zawinięte w derkę jadą w jukach, a przy zbirze giermek znajduje broń i kawałek rynsztunku. Start w Brzezinach (pominięty tutorial): dopisek, że rzeczy mistrza jadą w jukach.
- `rycerz-v47.js`: miecz, tarcza, hełm i napierśnik Pana Dobromira w jukach (od 5. poziomu). Nowe unikaty: Hełm Pana Dobromira (Życie +8, Parowanie +3; poziom 5, Siła 6), Napierśnik Pana Dobromira (Życie +12, Parowanie +2, Regeneracja −1; poziom 5, Siła 7). Liczby na razie wybrane przez Claude, do dostrojenia.
- Zamiast „Wysłużonego miecza Dobromira” losowa broń po zbirze (pałka albo puginał, różnej jakości) i jedna losowa część rynsztunku (czapka skórzana, kaptur albo puklerz), zakładana od razu, jeśli miejsce jest wolne.
- Stare zapisy z prologiem za sobą: przy wczytaniu rzeczy mistrza dochodzą do juków (gdy brak miejsca, do sakwy albo na ziemię obok). Broń zostaje bez zmian.
- Odkup sprzedanych rzeczy mistrza: odłożony, bo w grze nie ma jeszcze sprzedaży przedmiotów.

## v46.10 — zmiana układu działa na telefonie ✅

**Data:** 2026-12-09

- Naprawa (błąd od v46.4): ramka gry była pozycjonowana `absolute`, więc gdy była szersza od ekranu (Poziom wybrany na telefonie trzymanym pionowo, a nawet zwykły pion 420 na telefonie 412), przeglądarka telefonu poszerzała stronę i oddalała widok. Kolejne obroty i wybory w Opcjach liczyły ramkę ze złych wymiarów i układ się rozjeżdżał. Teraz ramka ma `position: fixed` i strona zawsze ma szerokość ekranu (`viewport.css`).
- `index.html` ładuje `viewport.css` i `viewport.js` z numerem wersji, żeby telefon nie trzymał starych kopii.

## v46.9 — poziom: karty w walce bez przewijania, ramka bez pasów po bokach ✅

**Data:** 2026-12-09

- Poziom, karta wroga i karta bohatera w walce: szersza (do 800), postać i liczby po lewej, ataki po prawej. Wcześniej sekcja „Ataki” była pod przewinięciem (`poziom.css`).
- Poziom, proporcje telefonów: ramka ma wysokość 420, a szerokość z proporcji ekranu (840–960), więc telefony 19,5:9, 20:9 i 21:9 nie mają pasów po bokach. Dodatkowe miejsce trafia do bocznych kolumn (`viewport.js`). Tablet 16:10 zostaje przy 840 z wąskimi pasami u góry i u dołu.
- `tools/test-uklad.js`: sprawdza szerokość ramki dla 844×390, 915×412, 960×412 i 1024×600.

## v46.8 — Opcje od razu, sakwa w nagłówku, czytelniejsze ekrany poziome ✅

**Data:** 2026-12-09

- Nagłówek: w miejscu ≡ jest sakwa, która otwiera Ekwipunek (zakładki Postać, Ekwipunek, Chaber). Menu Postać/Ekwipunek/Chaber/Opcje usunięte: Postać otwiera portret, Chaber to zakładka w Ekwipunku.
- Okno gry: ikona Opcji (≡) w prawym górnym rogu, w pionie i w poziomie. Oś tury w walce kończy się przed nią.
- Opcje od nowa (`opcje-v47.js`, `opcje-v47.css`): sekcja „Gra” (Zapisz, Wczytaj, Nowa gra, Ekran startowy, Pomoc, Panel DEV) i „Ekran” (Motyw, Układ, Pełny ekran Włącz/Wyłącz). W poziomie obok siebie, bez przewijania. „Zapisano” pokazuje się na przycisku.
- Poziom, okno rozmowy: ten sam układ, odpowiedzi zwarte (opis w tej samej linii), mieści się 5 odpowiedzi.
- Poziom, Mapa lokalna: mapa po lewej na całą wysokość, legenda i opis po prawej. Stuknięcie trafia w to, co widać (wcześniej mapa w szerokim pudełku przesuwała trafienia).
- Poziom, Świat i zadania: siatka regionów po lewej, lista zadań po prawej (wcześniej była pod siatką, poza ekranem), podpis pod siatką widoczny.
- `poziom.js`: panel może sam wskazać kolumnę (`data-kol="l"` / `"p"`); pierwszy korzysta z tego panel Opcje.

## v46.7 — w poziomie widać miejsce, dzień i godzinę ✅

**Data:** 2026-12-09

- Poziom: linia pod imieniem („Wioska Brzeziny · Dzień 1 · 08:00 · Poranek”) była ucinana do samej nazwy miejsca, bo obok portretu i przycisku menu zostawało jej ok. 90 px. Teraz schodzi pod portret na całą szerokość lewej kolumny: miejsce (pogrubione), pod nim dzień, godzina i pora dnia, w walce jeszcze „walka konna/piesza, runda N” (`ui-v39.js`, `poziom.css`).
- Pion bez zmian.

## v46.6 — kolumna wyśrodkowana na wysokich telefonach ✅

**Data:** 2026-12-09

- Pion: ramka ma szerokość 420, a wysokość wynika z proporcji ekranu (740–980 zamiast stałych 840), więc wysoki telefon nie ma bocznych ani górnych pasów (`viewport.js`).
- Wolne miejsce dzieli się po równo nad i pod kolumną (nagłówek, panel stanu, okno gry, sterowanie): `align-content:center` w `game.css`. Okno gry nadal jest kwadratem.
- Sprawdzone zrzutami dla 9:16, 9:19,5 i 9:21. Poziom bez zmian.

---

## v46.5 — strzałki ruchu bez podpowiedzi, cieńsza strzałka krok/galop ✅

**Data:** 2026-12-09

- Strzałki ruchu (krzyżak) nie pokazują już karty z wyjaśnieniem po przytrzymaniu (`icons-v38.js`: brak `data-help` na przyciskach `#pad`).
- Ikona krok/galop (`ride1`, `ride2`): strzałka cieńsza (kreska 1,7 zamiast 2,4), obwódka wokół niej 3,8 zamiast 5,5 i w kolorze tła przycisku (`--knock`, domyślnie `--parch2`) zamiast ciemnej zieleni wpisanej na sztywno. Dobrze wygląda w obu motywach.

---

## v46.4 — układ automatyczny pion/poziom ✅

**Data:** 2026-12-09

- Jedna gra, dwa układy: `index.html` wybiera pion (ramka 420×840) albo poziom (840×420) z orientacji ekranu i przeskalowuje ramkę przy obrocie; stan gry zostaje (zmienia się tylko klasa `html.poziom` w ramce, bez przeładowania).
- Opcje: wiersz „Układ” Auto / Pion / Poziom (`assets/js/uklad-v46.js`, zapis `giermekUklad`). Wymuszenie działa też adresem `index.html?uklad=pion|poziom`.
- Pełny ekran z blokadą orientacji (Pion → pionowa, Poziom → pozioma, Auto → bez blokady; tylko tam, gdzie przeglądarka pozwala).
- `poziom.js` reaguje na żywo: przy obrocie z otwartym panelem kolumny są składane lub zdejmowane w pierwotnej kolejności.
- `viewport.js` przepisany (liczy skalę dla bieżącego układu); `poziom.html` jest teraz tylko przekierowaniem do `index.html?uklad=poziom`.
- Test: `tools/test-uklad.js` (obrót, panel przy obrocie, wymuszenia, zapis, przekierowanie).

---

## v46.3 — ciemny motyw (Gorzkie kakao) ✅

**Data:** 2026-12-09

- Nowy ciemny motyw w palecie Gorzkie kakao (wybranej na projekcie): klasa `html.ciemny` nadpisuje zmienne z `assets/css/theme.css` (323 wartości, wygenerowane z palety przez `design/ciemny-motyw/gen-ciemny.js`, ręczne poprawki w bloku „ręczne” na końcu pliku).
- Przełącznik **Motyw: Auto / Jasny / Ciemny** w panelu Opcje (`assets/js/motyw-v46.js`, `assets/css/motyw-v46.css`). Auto idzie za ustawieniem systemu i reaguje na jego zmianę na żywo. Zapis w `localStorage` (`giermekMotyw`). Mały skrypt w `<head>` `game.html` ustawia klasę przed pierwszym rysowaniem, więc nie ma błysku jasnego motywu.
- `Kolor('--nazwa')` czyta zmienną z aktualnego motywu dla canvasu i HTML budowanego w JS. Na nim działają: mapa lokalna (zmienne `--mapa-…`), kolory rzadkości przedmiotów (`--rar0…4`), legenda mapy, pasek energii Chabera.
- Role: użycia `var(--ink)` itp. w roli innej niż naturalna (np. tło plakietki) przełączone na warianty `-bg`, `-ln`, `-sh`, `-fg` (25 miejsc, 9 nowych zmiennych), żeby w ciemnym motywie tło nie stawało się jasne.
- Wyłączone elementy w ciemnym motywie mają mniejszą przezroczystość (tekst czytelny). Kontrast tekstu we wszystkich 15 ekranach, pion i poziom: 0 tekstów poniżej 4,5:1 (`tools/kontrast.js`).
- Naprawa błędu (też w jasnym motywie): kafel juków w Ekwipunku używał `var(--r)`, które jest też rozmiarem okrągłych przycisków (43 px), więc dostawał wewnętrzny cień w kolorze tekstu. Teraz ma własny `--r`, jak pozostałe sloty (brązowy pasek u dołu zamiast zalewki).
- Jasny motyw poza tym bez zmian: obliczone style 17 836 elementów identyczne z v46.2 (`tools/porownaj-style.js`), poza kaflem juków i nowym wierszem w Opcjach. Test przełącznika: `tools/test-motyw.js`.
- Nie ruszone: grafika świata, postacie, portrety, minimapy starego typu i inne rysunki w JS (wyglądają dobrze na ciemnym tle), `viewport.css` (ramka strony).

---

## v46.2 — porządek w zmiennych kolorów (bez zmian wyglądu) ✅

**Data:** 2026-12-09

- Wszystkie kolory z `game.css`, `ui-v39.css`, `ui-v40.css` i `dialog-v45.css` (ok. 550 użyć, 292 różne kolory) zamienione na zmienne `var(--…)`. Wartości jasnego motywu bez zmian.
- Nowy plik `assets/css/theme.css` (ładowany pierwszy, w `:root`): 16 dawnych zmiennych (`--parch`, `--ink`…, przeniesione z `body.v39` i `body.v40`), `--hp`, `--sta`, `--horse`, 6 nowych nazw (`--onwax`, `--waxdk`, `--edge`, `--edge2`, `--hi`, `--amber`) i kolory bez nazwy `--k-…`. Ten sam kolor w innej roli ma przyrostek: `-fg` tekst, `-bg` tło, `-ln` linia, `-sh` cień, `-def` zmienna własna (np. rzadkość `--rc`).
- Pominięte celowo: maski (`mask`), identyfikator `#face39`, `viewport.css` (osobna ramka), kolory w JS.
- Sprawdzenie: obliczone style 18 948 elementów i stanów (15 ekranów, pion i poziom, ze `::before`/`::after`) identyczne ze starym CSS (`tools/porownaj-style.js`), zrzuty ekranu bez różnic poza szumem rastrowym na zaokrągleniach (1–2 poziomy jasności).
- Dalej: ciemny motyw w grze (paleta Gorzkie kakao) tylko nadpisze wartości tych zmiennych.

---

## v46.1 — test układu poziomego ✅

**Data:** 2026-12-08

- Nowa strona testowa `poziom.html` (gra z `?poziom=1`): telefon obrócony poziomo, ekran 840×420. Lewa kolumna: bohater, paski, krzyżak. Środek: okno gry jak dotąd. Prawa kolumna: przyciski akcji.
- Duże panele (Postać, Ekwipunek, Chaber, Obóz) otwierają się na cały ekran w dwóch kolumnach przewijanych osobno. Okno rozmowy jest pasem na dole przez całą szerokość.
- Pliki: `assets/css/poziom.css`, `assets/js/poziom.js`. Zwykła gra (`index.html`) bez zmian.

---

## v46.0 — Posiłki 2: przepisy, sytość, limity ✅

**Data:** 2026-12-08

- Przepisy (projekt `design/OBOZ.md`): pieczone mięso 2 mięsa, suszone grzyby 4 grzyby, kompot 5 owoców (te trzy znane od początku); gulasz 3 mięsa i 2 warzywa (Bartosz, 8 monet), rosół 2 mięsa i 3 warzywa (Bartosz), zupa grzybowa 4 grzyby i 2 warzywa (Marta). Suszone owoce znikają.
- Bonus z ostatniego posiłku trwa 24 godziny gry (z obozu) albo 12 (na drogę). Sen go nie kasuje.
- Sytość: +1 za posiłek, −1 co 12 godzin. Sytość 3: −2 odnawiania STA w turze walki; 4: −3 i −25% maks. STA; 5+: STA w walce nie odnawia się wcale (także z obrony i parowania) i −50% maks. STA. Linijka statusu np. „Gulasz +2 Siły (9 h) · Sytość 3: przejedzenie”.
- Surowe owoce i warzywa: przekąska +10% życia, najwyżej do połowy życia, bez bonusu i sytości.
- Dzikie owoce, warzywa i grzyby odrastają po 3 dniach. Sady i ogródki we wsi codziennie.
- Naprawione: głodny nie leczy życia przy „Odpocznij do pełna” i po obronie obozu.
- Stary zapis: porcja suszonych owoców → 2 owoce, liczba dzisiejszych posiłków → sytość, znane przepisy zostają.

---

## v45.0 — Okno dialogowe ✅

**Data:** 2026-12-08

- Nowe okno rozmowy (`dialog-v45.js`, `dialog-v45.css`, wzorzec `design/DIALOG.md`, wariant A z listą): stały kadr na dole kolumny gry, portret mówiącego po lewej, kwestie jedna po drugiej z „Dalej” i „Wstecz”, odpowiedzi listą pod ostatnią kwestią. Działa we wszystkich scenach i rozmowach z NPC bez zmian w ich kodzie.
- Pożegnanie Dobromira: wybór odpowiedzi („Tak, oczywiście.” albo „Ale nie umiem czytać.”), Dobromir reaguje inaczej, w obu przypadkach odsyła do kościoła. Bez skutków w grze.
- Klawisze: Enter i strzałka w prawo = Dalej, strzałka w lewo = Wstecz.

---

## v44.1 — Nowe dialogi prologu ✅

**Data:** 2026-12-08

- Prolog (`story.js`, projekt `design/PROLOG.md`): Dobromir jechał odnaleźć i przeprosić swoje dzieci, zapisane w księdze. Nowe kwestie we wstępie (dokąd jedziemy), po walce z wilkami (stare długi w księdze), przy pożegnaniu (wyznanie i prośba, by powiedzieć dzieciom, gdzie leży) i kopiec pod starym dębem.
- Wariant z pominiętym tutorialem: nowy opis startu w Brzezinach.
- Tylko teksty: mechanika, bonusy i mapa bez zmian.

---

## v44.0 — Posiłki, obóz, sakwa i juki ✅

**Data:** 2026-12-08

- Posiłki (`meals-v44.js`, projekt `design/OBOZ.md`): każdy odnawia życie (w obozie 50%, na drogę 25%). Bonus tylko z ostatniego posiłku, trwa do snu (odpoczynek od 6 godzin). Trzeci posiłek dnia: przejedzenie (co drugą turę walki 1 STA mniej). Owoc na surowo to przekąska (10% życia, bez bonusu).
- Przepisy w obozie: gulasz (+2 Siły), rosół myśliwski (co drugą turę walki +1 STA, marsz nie męczy), zupa grzybowa (+20% maks. STA), kompot (ochrona przed zatruciem). Na drogę: pieczone mięso (+1 Siły), suszone grzyby (+10% maks. STA), suszone owoce (marsz nie męczy). Rosół uczy łowczy Bartosz, zupę, kompot i suszone grzyby zielarka Marta.
- Głód dopiero po dobie bez posiłku. Odpoczynek nie zjada porcji; głodny odpoczywa bez leczenia życia.
- Sakwa 8 miejsc, juki 16 miejsc, jedzenie i mikstury w stosach po 5. Juki mieszczą wszystko, także broń. Dostęp do juk poza walką przy Chabrze albo z siodła; w walce tylko z siodła, za turę.
- Walka: łyk z pasa nie kosztuje tury, mikstura z sakwy kosztuje turę, zmiana broni kosztuje turę. Reszty stroju nie zmienisz w walce.
- Stary zapis: porcje prowiantu zamienione na pieczone mięso, surowce i nadmiar sakwy przeniesione do juk.
- Ikony potraw tymczasowe (przyciemnione surowce), do projektu w artefakcie.

---

## v43.2 — Zdeptane zbiory ✅

**Data:** 2026-12-08

- Wejście (pieszo lub konno) na niezebrany krzak z owocami, dzikie warzywa albo grzyby psuje zbiory do następnego dnia. Kronika z humorem, np. „Chrup. To były grzyby. Były.” Zbieranie z sąsiedniego pola działa jak dotąd.

---

## v43.1 — Skupiska krzaków ✅

**Data:** 2026-12-08

- Krzaki są przejezdne. W lesie 9 skupisk, na łąkach 4, po 4–9 krzaków. W każdym skupisku tylko jeden krzak ma owoce do zebrania.
- Bohater w krzaku jest częściowo przesłonięty (krzak półprzezroczysty). Pod przyszły atak z ukrycia: dane skupisk w `m.bush43` (pole `c` = numer skupiska).
- Dzikie warzywa i grzyby też są przejezdne. Blokują tylko łowiska oraz jabłoń i ogródki we wsi.
- Stare zapisy v43: krzaki z owocami zastąpione skupiskami.

---

## v43.0 — Zbieractwo, trujaki, łowczy i polowanie ✅

**Data:** 2026-12-08

- Nowy plik `assets/js/forage-v43.js`. Projekt: `design/POLOWANIE.md`.
- Zbieranie w lesie i na łąkach: krzaki jagód, dzikie warzywa, grzyby. Punkt obok bohatera ma ikonę nad sobą, a przycisk „Rozmowa" zmienia się w podświetlone „Zbierz" (także klawisz F i stuknięcie w punkt). Punkty odrastają następnego dnia.
- We wsi: jabłonie karczmarza, ogródek tkaczki i grządki zielarki tylko za opłatą (wybór ilości). Kradzieży nie ma, jest żart.
- Grzyby jako nowy surowiec w jukach i sakwie, przepisy w obozie: zupa grzybowa, grzyby z warzywami.
- Trujaki: zależą od poziomu zbieractwa (15% → 3%), od 3. poziomu część rozpoznajesz przy zbieraniu. Zatruta porcja wychodzi przy jedzeniu. Zatrucie (ok. doba): −1 HP co 100 kroków, −5 HP przy zmianie pory dnia (nie poniżej 1 HP), w walce STA o 1–2 mniej na rundę.
- Zielarka Marta: odtrutka (6 monet), przejrzenie grzybów (2 monety), lekcja zbieractwa (5 monet, raz dziennie).
- Łowczy Bartosz z chatą w południowo-wschodniej części lasu. Uczy polować i daje łuk myśliwski, potem lekcje tropienia i skup skór.
- Łowiska: losowo w lesie (2) i na łąkach (1), odnawiają się co dzień, oznaczone zaroślami z tropami i porożem. Polowanie to mini-gra z prototypu: 3 strzały (4 od 3. poziomu), zając, jeleń, dzik z szarżą, lis od 4. poziomu, fałszywe alarmy. Zajmuje godzinę, daje mięso, skóry i XP.

---

## v42.0 — Uproszczone menu i przyciski w rogu okna gry ✅

**Data:** 2026-12-07

- Zoom, pola widzenia i mapa przeniesione do prawego dolnego rogu okna gry, w jednym rzędzie od lewej do prawej. Przycisk mapy zniknął z nagłówka.
- Kronika wisi nad tymi przyciskami, na lekko przezroczystym ciemnym tle, tekst od lewej do prawej. Mała ikona pełnej kroniki jest z prawej strony modułu.
- Menu (≡) ma cztery pozycje: Postać, Ekwipunek, Chaber, Opcje. Obóz, mapa i kronika mają własne przyciski, a pełny ekran i pomoc są w Opcjach.
- Opcje (dawniej „Zapis i opcje" / „Menu gry"): Zapisz, Wczytaj, Pełny ekran, Pomoc, Ekran startowy, Nowa gra. Usunięte powtórzenia (Wróć, Mapy, Zadania, Obóz, Koń, Kronika).

---

## v41.0 — Nowe Brzeziny: mała wioska z generatorem budynków ✅

**Data:** 2026-12-07

- Wioska Brzeziny przebudowana na mapę 48×48: jedna ulica, studnia z lipą, kościół z cmentarzem, parterowa karczma, kuźnia, dom wójta, łaźnia z białym dachem, namiotami z balijami i praniem, stajnia z wybiegiem, obora, kurnik, chlew, ogrody, pole i sad. Rynku, piekarni i plebanii już nie ma.
- Budynki powstają z generatora (moduł `village-v41.js`): przęsła ścian z regularnymi oknami i drzwiami, stopa 2 rzędy (kościół i obora 3), okap dachu nad pasem do przejścia.
- Zasada przejść: stopa budynku jest zablokowana i nieco ciemniejsza, pas pod okapem jest przejezdny tylko dla gracza (NPC tam nie chodzą), a postać gracza za dachem pokazuje jasny zarys.
- Konie i zwierzęta w tle rysowane jak w grze (ten sam koń), nie zajmują pól. W stajni z półdrzwi wyglądają konie.
- NPC: do Brzezin dołączyli Hanka i karczmarz Bogdan (karczma), Zosia (przy studni), Marysia (przy zielarce), kowal Gniewosz i cztery łaziebne przy łaźni. Stare zapisy przebudowują wieś przy wczytaniu, bohater i koń są przenoszeni na wolne pole, wejścia z młyna, lasu i łąk prowadzą na nowe wyjścia.
- Start po pominięciu tutorialu: zachodni skraj wsi.

---

## v40.3 — Sympatia i łaziebne ✅

**Data:** 2026-12-04

- Do gry weszły postacie z laboratorium „Sympatia i łaziebne": Zosia (córka młynarza), Marysia (zielarka), Hanka (córka karczmarza) oraz łaziebne Dorota, Agata, Kasia i Ewa. Dostały rysy twarzy z tamtego projektu (oczy sarnie lub roześmiane, łukowate brwi, pełne usta, rumieńce, pieprzyk, piegi na nosku) i stroje: sukienki, fartuchy, wianek, wstążka, chusta, cebrzyk, koszyk, ręcznik, wiecheć.
- Rozpoznawane po imieniu w portretach rozmówców. Na razie nie występują w fabule ani na mapach.

---

## v40.2 — nowy model kobiet w grze ✅

**Data:** 2026-12-04

- Kobiety (losowe rozbójniczki i Jagna) używają zatwierdzonego modelu z laboratorium „Sylwetki kobiet": 7 typów figur (klepsydra, gruszka, łyżka, odwrócony trójkąt, prostokąt, jabłko, romb) w trzech wagach, 9 szablonów piersi w losowych rozmiarach, wyższa talia i dłuższe nogi. Stary model kobiecy został wycofany z losowania.
- Przydomki rozbójniczek liczone z nowych parametrów (Krągła, Pyszna, Chuda).
- Mężczyźni i zwierzęta bez zmian: zgodne z laboratorium „Osiłki pół-chibi".

---

## v40.1 — stożek patrzenia, karta po przytrzymaniu, obrona odnawia staminę ✅

**Data:** 2026-12-04

- Stożek patrzenia bohatera: przy włączonym oku niebieskie pola pokazują, co widzisz, a strzałka kierunek patrzenia (ta sama zasada co u wrogów: zasięg, nic za plecami, teren zasłania).
- Postaci na mapie i na osi tury: stuknięcie tylko zaznacza cel, karta otwiera się po przytrzymaniu (0,45 s, z pierścieniem postępu) albo prawym przyciskiem myszy. Koniec z podwójnym kliknięciem; stuknięcie w siebie w walce nic nie robi.
- Naprawione: obrona nie dawała staminy (omijała naliczanie regeneracji po turze). Teraz po obronie +1,5× regeneracji (co najmniej 4 STA), po udanym parowaniu 2× (co najmniej 5). Karty i podpowiedzi pokazują aktualną wartość.

---

## v40 — jeden wygląd całej gry i nowy ekwipunek ✅

**Data:** 2026-12-04

### Wygląd (kierunek A „Skóra i pergamin” wszędzie)
- Wszystkie okna jako pergaminowy arkusz z krzyżykiem w rogu (jak karty): postać, ekwipunek, Chaber, obóz, mapy i zadania, kronika, pomoc, menu, rozmowy, nagrody.
- Rozmowy: portrety SVG mówców (Dobromir, Brunon, ksiądz Mateusz, kupiec, mieszkańcy), dymek z wypowiedzią, wybory jako karty z numerem w wosku.
- Mapa lokalna narysowana na pergaminie, z legendą (Ty, rozmówcy, wrogowie, wyjścia, worki, las).
- Ekran startowy: pergaminowy panel, czerwony przycisk „Nowa gra”, nowa notka o wersji.
- Karty (wróg, bohater, przedmiot, worek) są teraz w górnej warstwie: otwierają się także nad oknami.
- W prologu portret i karta pokazują Dobromira (wcześniej zawsze giermka); postać rysuje się w tym, co ma na sobie.

### Ekwipunek
- Zakładki: Postać · Ekwipunek · Chaber (klawisz I nadal otwiera ekwipunek).
- Ekwipunek: ramki jak w PoE na przygaszonej sylwetce — głowa, tułów, pas, nogi, buty, broń, tarcza, pierścień, juki. Pod spodem cechy, aktywne zestawy, Sakwa (10 miejsc), Pas, Juki przy siodle, Przedmioty fabularne.
- Arsenał: 11 broni, 4 tarcze, 6 hełmów, 6 zbroi, 6 spodni, 6 par butów, 3 pasy, 4 pierścienie. Ikony to te same rysunki, które widać na postaci.
- Losowe przedmioty: jakość (Zużyty −1, Dobry +1, Mistrzowski +2), przydomki (Wilka, Niedźwiedzia, Dzika, Lisa, Rysia), rzadkość Zwykły–Epicki.
- 6 unikatów (Legendarne): Maul Brunona (wypada z Brunona), Buzdygan Proboszcza (nagroda od księdza Mateusza); Miecz i Tarcza Dobromira, Skóra Alfy i Trzewiki Gońca czekają na swoje zadania.
- Wymagania: poziom blokuje przedmiot (widzisz, co daje), Siła: −25% premii za każdy brakujący punkt (liczy się Siła bez ekwipunku).
- Zestawy: Strój wędrowca, Zbójnicki ekwipunek, Straż Dobromira, Rycerz zakonny — premie za 2 i 4 części.
- Broń dwuręczna zdejmuje tarczę; włócznia pieszo sięga na 2 pola zwykłym i mocnym ciosem.
- Karta przedmiotu: wymagania, cechy (z ucięciem za brak Siły), porównanie z tym, co masz na sobie, zestaw, opis, akcje (Załóż / Zdejmij / Zabierz / Wyrzuć z potwierdzeniem / Wypij / Do pasa / Zjedz).
- Pas: w walce pijesz tylko z pasa (Poty pokazują pas). Pierwsze mikstury trafiają do pasa, reszta do sakwy.
- Juki: prowiant (porcje, mięso, owoce, warzywa) przy siodle, 6 miejsc, dostępne gdy Chaber jest do 3 pól. W sakwie najwyżej 2 sztuki jedzenia. Obóz: zjedz porcję, przyrządź prowiant z juków; odpoczynek dobiera porcje także z sakwy.
- Łup: po walce zostaje worek na mapie. Monety zbierasz od razu („+N monet”), resztę z karty worka albo „Zabierz wszystko”. Łup zależy od rodzaju wroga; wilki zostawiają mięso.
- Pomoc: nowy temat „Ekwipunek i łup”.

### Zapis
- Stare zapisy działają: przedmioty przechodzą na nowy arsenał, torba zamienia się w monety, dostajesz pas sznurkowy i trzewiki, mikstury trafiają do pasa.
- Przedmioty startowe zachowują swój balans (Wysłużony miecz Dobromira: +2 Siły, +2% parowania).

### Do zrobienia
- Zadania dla Miecza i Tarczy Dobromira, wilk alfa, eskorta kupca.
- Mapy 48×48, odsyłanie konia z walki.

---

## v39 — interfejs „Skóra i pergamin” ✅

**Data:** 2026-12-04

### Dodane
- Nowy wygląd HUD-u (kierunek A z makiet): nagłówek z portretem SVG, imieniem, poziomem, miejscem i czasem; przyciski Mapa i Menu (menu jako karta z wszystkimi oknami).
- Paski Życie / Stamina / Chaber pod nagłówkiem; kronika (2 linie) pod mapą; zoom i pola widzenia na rogu mapy.
- Siatka akcji zależna od trybu: eksploracja (rozmowa, wsiądź/zsiądź, tryb jazdy, obóz, cofnij, czekaj), walka konna (cios, szarża, obrona, zsiądź, poty, cofnij), walka piesza (cios, mocny cios, zamach, obrona, poty, cofnij, wsiądź).
- „Czekaj” — pomijasz ruch, świat idzie dalej (1 minuta).
- Cofnij z licznikiem „N/5” na ikonie.
- Poty: dymek z miksturami z sakwy, wypicie jednym stuknięciem.
- Oś tury w walce: portrety SVG, tarcza poziomu, kolor stanu, podświetlenie aktywnej postaci.
- Ruch stuknięciem w walce: podświetlone pola zasięgu, pierwsze stuknięcie pokazuje ścieżkę i koszt, drugie wykonuje ruch.
- Karty na środku ekranu zamykane krzyżykiem: wróg i bohater po jednym stuknięciu (cała postać SVG z bronią), opis akcji po przytrzymaniu ikony.
- Znaczniki wrogów na mapie: tarcza z poziomem po lewej od pasków, stan jako mały piksel w prawym dolnym rogu, chwilowy wykrzyknik po zauważeniu.
- Kamera zawsze trzyma bohatera na środku okna.
- `chars-v39.js` (silnik postaci SVG), `ui-v39.js`, `ui-v39.css`.

### Poprawki po pierwszym teście
- Portret w nagłówku: sama twarz.
- Koń: jedna ikona, trzy stany — zsiądź / wsiądź (Chaber do 3 pól) / gwizd (przybiega, kosztuje go 2–6 energii zależnie od odległości).
- Tryb jazdy (stęp/galop) przełącza się poprawnie.
- Portret i stuknięcie w bohatera: poza walką okno postaci z zakładkami, w walce karta bojowa.
- Ikona kroniki przy kronice pod mapą (otwiera całą historię).
- Pełny ekran bez błędu w Safari/WebView; ikona karty przeglądarki.

- Strzałki jak kursory na klawiaturze (dół w jednej linii z bokami).
- Kronika z powrotem na mapie, na przezroczystym tle, z ikoną po lewej; sterowanie wyżej, nagłówek z marginesem od góry.
- Zoom z licznikiem ×1/×2/×3 (×3 = najbliżej).

### Do zrobienia w kolejnym kroku
- Okno ekwipunku w nowym układzie (sloty przy postaci, pas, juki, przedmioty fabularne) razem z arsenałem.
- Worek z łupem jako karta, mapy 48×48.

---

## v38 — pixel-art HUD, pasek akcji zależny od trybu, dedupe kroniki 🔧

**Data:** 2026-11-15 (w toku)

### Dodane
- **Płaski pixel-art styl przycisków HUD** (`game.css`): zero okręgów, zero gradientów —
  wszystkie `.round` (d-pad, toolRow, attackRow, menuStack) dostały ostre narożniki
  (`border-radius: 0`), jednolite ciemnozielone tło i dwupikselowy bevel (jasna linia
  góra/lewo, ciemna dół/prawo) zamiast `radial-gradient`
- **Pasek akcji zależny od trybu** (`ui-v38.js`): zamiast pokazywać wszystkie przyciski
  naraz i tylko je wyłączać, moduł chowa (`hidden`) te nierelewantne w danym kontekście:
  - `#attackRow` (atak/zamach/specjalny) — widoczny wyłącznie w walce
  - narzędzia eksploracyjne (pola widzenia, wycentruj, rozmowa) — chowane w walce
  - GALOP — tylko w siodle i poza walką
  - GWIZD — tylko pieszo i poza walką
  - przyciski uniwersalne (koń, obrona/obóz, cofnij, sakwa) zostają zawsze widoczne
- **Deduplikacja kroniki**: identyczne, kolejne wpisy w logu (ten sam tekst, rodzaj
  i miejsce) nie tworzą nowej linii — zamiast tego rośnie licznik na istniejącym wpisie,
  wyświetlany jako „ xN" (np. „Marsz: −1 STA (zmęczenie podróżą). x4"). Działa zarówno
  w panelu Kroniki, jak i w pasku „Ostatnie zdarzenia” na ekranie gry

### Zmiany istniejących mechanik
- `log()`: patchowany, by scalać identyczne kolejne wpisy zamiast je duplikować
- `richLog()`: patchowany, by dopisywać licznik powtórzeń
- `render()`: patchowany, by chować/pokazywać przyciski toolRow i attackRow wg trybu

### Bez zmian
- Format zapisu v29 (nowe pole `count` na wpisach `S.messages` jest opcjonalne
  i w pełni kompatybilne wstecz)
- Logika walki, podróży i survivalu z v36/v37 — moduł v38 tylko nadpisuje `render`,
  `log` i `richLog`, niczego nie usuwa

### Ograniczenia / znane braki
- Ikony wciąż wektorowe (SVG z `path`/`circle`) — prawdziwy pixel-art (rect po rect,
  siatka 32×32) przetestowany w osobnym artefakcie UI, czeka na wdrożenie
- Sakwa jako pojedynczy przycisk zamiast osobnych mikstur w toolbelcie — do zrobienia
- Joystick analogowy jako opcja sterowania — do zrobienia
- Czcionki Redaction / Redaction 50 — ustalone w teście UI, nie wdrożone do gry

### Dodane (c.d.) — ruch w pełni turowy (`turnbased-v38.js`)
- **Świat rusza się wyłącznie wraz z graczem.** Wcześniej `loop()` wywoływał
  `worldTick()` co 850 ms na żywym zegarze (`requestAnimationFrame`), więc patrole
  i wędrujący NPC-e poruszali się także wtedy, gdy gracz stał w miejscu — łamało to
  turowy klimat gry
- Zegarowe wywołanie `worldTick()` usunięte z `loop()`; zamiast tego `move()` wywołuje
  `worldTick()` dokładnie raz, zaraz po każdym udanym kroku gracza (pozycja bohatera
  lub `S.steps` faktycznie się zmienia) — także przy przytrzymanym kierunku (auto-krok
  co 155 ms), więc świat idzie krok w krok z graczem
- Odbicie się od ściany / zablokowany ruch **nie** zalicza tury światu — potwierdzone
  testem: 10 prób ruchu w przeszkodę, z czego 1 się powiodła → `worldTick` wzrósł
  tylko o 1
- Bezczynność: zweryfikowano, że 3 sekundy stania w miejscu nie zmieniają stanu świata
  (wcześniej po ~850 ms i tak następowałby tick)

### Dodane (c.d.) — pionowy układ 9:16 (`layout-v38.js`, `game.html`, `game.css`)
- **Gra w pionie z oknem na środku.** HUD to teraz wyśrodkowana kolumna 9:16 (na telefonie cały ekran,
  na komputerze pas na środku): menu u góry, panel stanu, **okno gry**, sterowanie na dole
- W oknie gry zostały tylko mapa, kronika (2 ostatnie wpisy) i karta przeciwnika — reszta UI wyszła
  w pasy nad i pod oknem
- Mapa rysuje się w rozmiarze okna (`VW()`/`VH()`), dotyk przeliczany na współrzędne okna
- Kamera ustawia bohatera w największym wolnym miejscu: pod kartą wroga, a gdy tam ciasno — na lewo od niej
- Okna dialogowe nie są szersze niż kolumna

### Naprawione (c.d.) — stara wersja w przeglądarce, napis GALOP
- **Znacznik wersji na plikach** (`game.html`: `assets/…?v=RRRRMMDDGGMM`) — przeglądarka pobiera świeże
  pliki po każdym wdrożeniu zamiast trzymać stare style i skrypty w pamięci podręcznej.
  Przed każdym wdrożeniem: `python3 tools/bump-version.py`
- Przycisk galopu pokazywał napis „GALOP” zamiast ikony, dopóki nie przełączyło się trybu
  (travel-v36 nadpisuje treść przy każdym `render()`); ikona jest teraz przywracana za każdym razem

### Zmienione (c.d.) — start na pełnym ekranie (`fullscreen-v38.js`)
- „Kontynuuj” i „Nowa gra” od razu włączają pełny ekran
- Pod przyciskami mała informacja „Gra otworzy się na pełnym ekranie” z przełącznikiem **W oknie** /
  **Pełny ekran**; wybór zapamiętany w przeglądarce. Przeglądarki bez pełnego ekranu (np. Safari na iPhonie)
  nie pokazują tej informacji
- Duży przycisk „Pełny ekran” na ekranie startowym usunięty (w grze przycisk w nagłówku działa jak dotąd)

### Zmienione (c.d.) — sterowanie pod oknem gry
- **Sterowanie tuż pod mapą**: kwadratowe okno gry ma bok dopasowany do miejsca (`fitView38` w layout-v38.js),
  sterowanie zaraz pod nim, wolne miejsce zostaje na samym dole ekranu
- Układ sterowania: kierunki po lewej; **wszystko inne w obszarze na prawo od strzałek**, rozłożone równomiernie —
  w walce przyciski ataku u góry i rząd narzędzi pod nimi, w eksploracji narzędzia w dwóch wyśrodkowanych rzędach
  (stałe odstępy). Pas sterowania niższy, więc mapa większa
- **Kierunki jako strzałki „›” jak przy koniu**; liczba strzałek pokazuje tempo: 1 = marsz / zwykła jazda,
  2 = galop
- Ikony narzędzi i kierunków ok. **2× większe** (kierunki 52 px z ikoną 36 px, narzędzia 42 px z ikoną 32 px)
- **Cofnij**: duża ikona strzałki w kółko, licznik („2/5”) w jej środku
- Niskie ekrany (do 740 px wysokości): sterowanie nieco mniejsze, żeby mapa nie znikała

### Zmienione (c.d.) — nowy zestaw ikon wektorowych (`icons-v38.js`)
- Ikony zostają wektorowe (świat gry nadal w pixel arcie). Zestaw wybrany przez autora z trzech koncepcji
  na ikonę: Karta postaci — legitymacja, Plecak/ekwipunek — skrzynia, Strój i oręż — napierśnik,
  Chaber — głowa konia, Mapy — kompas, Obóz — ognisko, Zwykły atak — miecz po skosie,
  Mocny cios — prosty młot, Atak specjalny — młot w ziemię za wybuchem (ogólna ikona,
  docelowo zależna od broni), Obrona — tarcza herbowa, Menu — trzy kreski, Kronika — zwój,
  Pełny ekran — narożniki, Pomoc — znak zapytania, Pola widzenia — oko, Cofnij — strzałka w kółko,
  Rozmowa — dymek z kropkami, Zoom — lupa z plusem
- **Jazda / galop**: pełna głowa konia (jak „Chaber”) przygaszona do 50%, w prawym dolnym rogu strzałka „›”
  (zwykła jazda) albo dwie „»” (galop); ikona zmienia się z trybem (zamiast napisu GALOP / GALOP ON)
- **Atak specjalny**: młot kowalski (wysoki obuch) wbity w ziemię na długim trzonku; wybuch (4 kolce)
  zasłania dolną połowę obucha, zewnętrzne kolce rozchodzą się na boki
- **Przyciski ataku bez liczb** — sama ikona; obrażenia i koszt w dymku po przytrzymaniu (cios z siodła
  dostał je w dymku). Ataki niedostępne (szarża do nauki, atak tylko pieszo) są przygaszone
- Przycisk ZOOM: lupa + kropki poziomu zamiast napisu
- Przycisk „Wycentruj” usunięty (kamera zawsze śledzi bohatera)
- Ikony na mniejszych przyciskach ataku nie są już zgniatane przez tekst obrażeń

### Zmienione (c.d.) — kwadratowe okno gry, wspólny wzór karty bohatera i przeciwnika (`cards-v38.js`)
- **Okno gry zawsze 1:1** (`#viewBox` + container query); wolne miejsce zostaje pod oknem, nad sterowaniem
- **Jeden wzór karty dla bohatera i przeciwnika**: imię + odznaka LVL + znaczniki, paski (Życie / Stamina /
  Moc, u bohatera też energia Chabra) z portretem, wiersz stanu, 4 kafelki, tabela ataków
  (kropka, nazwa z opisem w dymku, zasięg, koszt, obrażenia). Większa i czytelniejsza: szerokość do 380 px,
  imię 24 px, paski 22 px, tabela 13,5 px
- **Karta bohatera**: stoi na górze okna postaci (szczegółowa tabela statystyk zostaje pod nią) i otwiera się
  po podwójnym kliknięciu bohatera na mapie. Kafelki: Siła, Parowanie, Regeneracja STA, Celność / Ty → cel.
  Ataki: Zwykły atak / Cios z siodła, Mocny cios / Szarża (w siodle — zablokowana, nauka), Zamach
  (zablokowany do pokazania księgi; tylko pieszo), Obrona — z kosztami i obrażeniami z gry
- Karta otwierana na środku ekranu to teraz `#cardModal` (poza oknem gry)

### Zmienione (c.d.) — karta na żądanie, rząd wrogów, czytelniejsza walka, panel DEV
- **Karta przeciwnika nie wisi już na ekranie.** Rząd ikonek wrogów ze starcia u góry okna gry (do 5–6).
  Jedno kliknięcie ikonki lub wroga na mapie = zaznaczenie celu; **podwójne = karta na środku ekranu**
  (przyciemnione tło; zamyka × / tap obok / Esc). Poza walką podwójne kliknięcie widocznego wroga
  otwiera kartę w trybie OBSERWACJA
- **Kropka statusu przy postaciach w walce** (mapa i ikonki): zielona = gotowy do ataku,
  niebieska = obrona, pomarańczowa = zmęczony, fioletowa = oszołomiony, złota (bohater) = kontra +20%
- **Przebieg walki** (`combatfx-v38.js`): nazwa ciosu nad atakującym (Zwykły atak / nazwa ataku
  specjalnego / Reakcja / Szarża / Obrona / Odpoczynek), większe liczby obrażeń rysowane w pikselach
  ekranu (czytelne przy każdym zoomie). Dłuższe klatki: uderzenie 1150→1900 ms, odpoczynek/obrona
  650→1100 ms, krok 300→360 ms. Gdy atakujący stoi nad/pod celem, liczba ląduje obok celu
- Mini-paski bohatera usunięte z mapy (zasłaniały wroga stojącego nad nim) — są w panelu stanu
- Napis „Rozstrzyganie akcji…” ma stałe miejsce w panelu stanu — mapa nie podskakuje w trakcie animacji
- **Panel DEV** (`dev-v38.js`; Menu gry → Panel DEV albo klawisz `): generowanie 1/3/5 wrogów
  dowolnego typu, poziom Słabszy (−2) / Równy / Silniejszy (+2) względem bohatera (statystyki ±20%
  na poziom), tryb „od razu walka” lub „uśpiony, plecami” 5–6 pól dalej; leczenie bohatera i konia,
  przerwanie walki, usunięcie wszystkich wrogów

### Zmienione (c.d.) — zoom i kamera
- **Zoom do wyboru przez gracza** (przycisk ZOOM w pasku narzędzi, klawisz [Z]): bliski / średni / daleki
  = 12 / 18 / 26 pól w szerokości okna; domyślny średni (o połowę dalej niż dawny zoom walki).
  Wybór zapamiętany w przeglądarce
- **Brak przybliżenia na czas walki** — ten sam zoom w eksploracji i w walce
- **Kamera nie reaguje na kartę przeciwnika**: karta jest nakładką nad grą; jej zwijanie / rozwijanie
  nie przesuwa widoku. Bohater zawsze na środku obszaru nad kroniką
- **Poziom wroga jako odznaka LVLn** w kolorze trudności (porównanie z poziomem gracza, boss +1):
  zielony = łatwy (2+ niżej), żółty = wyrównany, czerwony = groźny (2+ wyżej); opis w dymku

### Dodane (c.d.) — karta przeciwnika C2 i podgląd przed walką (`enemycard-v38.js`, zastępuje `threatcard-v38.js`)
- Lista wrogów ze starcia w pionie po lewej od karty (ikona sylwetki + mini pasek życia + znacznik BOSS)
- Karta: paski Życie / Stamina / Moc (u wrogów 0/0, wyszarzone), portret, **wiersz stanu**
  (gotowy / zmęczony / broni się / oszołomiony), kafelki **Ty → On, On → Ty, Zasięg, Pancerz**,
  tabela ataków z kolorową kropką: **zwykły, specjalny (z licznikiem tur), reakcja**
- **Opisy w dymkach**: wszystko, co ma opis, jest podkreślone kropkowaną linią; dotknięcie pokazuje dymek
  (fabularny opis ataku specjalnego + jego faktyczna mechanika)
- Kartę da się zwinąć do nagłówka i pasków (▾/▸); na wąskim ekranie startuje zwinięta
- **Podgląd przed walką**: dotknięcie widocznego wroga poza walką otwiera kartę w trybie OBSERWACJA —
  czy Cię widzi, czy stoisz za jego plecami (zaskoczenie), jak daleko sięga jego wzrok i jak daleko jesteś

### Dodane (c.d.) — lista przeciwników w walce (`threatcard-v38.js`)
- Zaczęto pracę nad modelem rycerza jako kierunek kreatywny na żywo z autorem gry;
  pierwszy etap — audyt obecnego ekranu walki (zrzuty ekranu via Playwright). Ustalono:
  portret gracza podczas walki jest zbędny (ma kartę postaci), priorytet to czytelność
  starcia z wieloma przeciwnikami
- **Ikony sylwetek zamiast tekstu** na liście przeciwników (`#threatTabs`): każdy wpis to
  teraz 30×30 canvas rysujący tego samego `little()` co sprite na mapie świata, zamiast
  samego tekstu „Nazwa + HP”
- Lista pokazuje **wszystkich wrogów zaangażowanych w bieżące starcie** (`S.combat.ids`)
  — czyli każdego, kto już wymienił z graczem ciosy lub został wykryty w trakcie walki —
  nie tylko aktualnie wybrany cel
- **Karta aktywnego celu rozszerzona o pełny rozkład ataków wroga**: zwykły atak
  (obrażenia, zasięg, koszt STA) oraz atak specjalny (nazwa z `TYPES[].special`,
  wyzwalany co 3. turę, 1.5× obrażeń za 2× koszt STA) — wcześniej widać było tylko jeden,
  ogólny wiersz z obrażeniami
- Przetestowano Playwright-em z wymuszoną walką przeciw 3 wrogom jednocześnie —
  zaznaczenie przełącza się poprawnie, karta aktualizuje dane dla wybranego celu

---

## v37 — regeneracja staminy, zmęczenie, głód i prowiant 🔧

**Data:** 2026-11-12 (w toku)

### Dodane
- **Regeneracja staminy w walce** (`survival-v37.js`):
  - 100% statystyki `regen` po zwykłej turze
  - 150% po wybranej obronie
  - 200% po obronie z udanym parowaniem
  - Premia za parowanie najwyżej raz na turę; wynik zaokrąglony po obliczeniu całości
  - Zastępuje poprzedni stały zysk +6 STA z `defend()` — nie sumuje się z nim
- **Zmęczenie marszem**: −1 STA co 20 przebytych pól pieszo (≈ −3 STA/h), min. 1 STA
- **Głód**: rozliczany przy każdej zmianie pory dnia (Poranek → Dzień → Wieczór → Noc)
  - Stan: `full` lub `hungry` (widoczny w HUD i karcie postaci)
  - Bez jedzenia: −1 HP, HP nie spada poniżej 25% maksimum; gracz nie ginie z głodu
- **Prowiant** — surowce i gotowe porcje:
  - Surowce: `fruit` (owoce), `veggie` (warzywa), `meat` (mięso)
  - Przetworzone porcje: `food` — jednostka do jedzenia przy obozie
- **Przetwarzanie** (darmowe, zużywa tylko składniki):
  | Przepis | Składniki | Porcje |
  |---|---|---|
  | Suszone owoce | 2 × owoce | 1 |
  | Gotowane warzywa | 2 × warzywa | 1 |
  | Pieczone mięso | 1 × mięso | 2 |
  | Mieszana zupa | 1 owoc + 1 warzywo | 2 |
  | Sycący posiłek | 1 mięso + 1 warzywo | 3 |
- **Zbieranie z punktów na mapie**: funkcja `survivalGather()` — odnawia się raz dziennie
- **Koszt obozu**: 1 porcja prowiantu na każde 6h odpoczynku
  - Posiłek obozowy zaspokaja głód (nie nalicza osobnej kary)
  - Bez prowiantu: awaryjny odpoczynek — stamina do max, koń do 50% energii, HP bez zmian

### Zmiany istniejących mechanik
- `defend()`: usuwa stały +6 STA; regeneracja rozliczana po turze w `enemyPhase()`
- Regeneracja energii konia z obrony/parowania (v36) zachowana bez zmian

### Bez zmian
- Format zapisu v29
- Galop: 2 pola / 1 minuta; 3. kratka i kolejne poziomy szkolenia — przyszłe
- Szarża zablokowana
- Koń zostaje w miejscu po zsiadaniu; H przywołuje go poza walką
- Walka konna: 2 ruchy + akcja, +100% cios, 4 energii, strącenie
- Prolog i misja z kielichem bez zmian strukturalnych

### Ograniczenia / znane braki
- UI obozu (menu receptur, przycisk „Zjedz") — do dodania w kolejnym kroku
- Punkty zbierania na mapach — do wstawienia w danych map
- Handlarze jedzenia (farmer, wędrowiec) — v38

---

## v36 — nowy model podróży i walki konnej 📦

**Status:** Przygotowana paczka; nie wgrane samodzielnie do repo.

### Dodane
- Pełne minuty i całkowite punkty energii (bez sekund i wartości dziesiętnych)
- Galop: 2 pola za 1 minutę, podwójne zużycie energii konia
- Przywoływanie konia gwizdaniem (klawisz H / przycisk GWIZD), koszt 1 minuta
- Koń zostaje w miejscu po zsiadaniu; nie chodzi za graczem
- Strącenie z siodła: zwykły 8%, włócznik 30%, olbrzym 20%, wilk 5%
- Ograniczenie regeneracji bojowej konia: max 3 energii między odpoczynkami z obrony/parowania
- Zakończenie tury w siodle: −1 energia konia

### Zmiany istniejących mechanik
- Poprzedni model sekund i ułamkowych kosztów zastąpiony całkowitym
- 30 pkt energii startowej = 10h spokojnej jazdy lub 5h ciągłego galopu

### Wyłączone / usunięte
- Szarża: przycisk i skrót nieaktywne; nie pobiera zasobów
- Chaber nie chodzi za graczem

---

## v35 — krok konny i galop (wersja przejściowa) 📦

**Uwaga:** Wprowadzono sekundowy przelicznik podróży, zastąpiony całkowicie w v36.

### Dodane
- Jeden krok konny zamiast dwóch z v32
- Wstępny galop z sekundowym kosztem (wycofany w v36)

---

## v34 — podział CSS/JS 📦

### Dodane
- Wydzielenie kodu na osobne pliki: `combat.js`, `world-1.js`, `world-2.js`, `story.js`, `equipment.js`, `ui.js`, `render-1.js`, `render-2.js`, itd.
- `init-01.js`, `init-02.js`, `init-03.js` — uporządkowana kolejność inicjalizacji
- `CODE-MAP.md` — mapa plików i mechanik

---

## v33 — mapy 64×48 i przejścia 📦

### Dodane
- Mapy rozszerzone do 64×48
- Eksploracja 0,725; walka 1,45
- Przejścia trzy pola
- Migracja odkryć

---

## v32 — podstawa / baza projektu ✅

**Status:** Oryginalny plik załączony do sesji; wgrana wersja bazowa.

### Zawartość
- Piesza walka z systemem staminy
- Ruch konny (dwa kroki), bez galopu
- Prolog z Dobromiirem
- Misja z kielichem (etap 2)
- Format zapisu v29
- Ekwipunek, miksturki, mapy wczesnogry

---

*Plik prowadzony od v37. Historia v30–v33 odtworzona z ustaleń projektowych — daty przybliżone.*
