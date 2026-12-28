# STATUS.md — Ostatnia droga (Giermek)

Aktualny stan projektu i lista zadań. Zasady pracy i struktura repozytorium: `AGENTS.md`. Szczegóły każdej wersji (pliki, liczby, testy): `CHANGELOG.md`.

**Układ:** gra jest w pionie, ale układ poziomy nadal projektujemy i utrzymujemy (decyzja Arka 24.12). Każdy nowy lub zmieniany ekran ma działać w obu układach.

## Status (v96.0)
v96.0 (`final-v96.js`, `samouczek-v89.js`, `przewodnik-v93.js`): po wilkach zejście z traktu na polanę z namiotem i ogniskiem, dłuższa nauka gotowania i odpoczynku, lekcja „Plansza i mapa” o świcie, pasek kolejki w walce na całą szerokość, finał z Brunonem pokazany na planszy.
v95.3: prolog przejrzany ekran po ekranie na telefonie (dotyk łupu, zmęczenie i rana Dobromira, obóz pokazuje Dobromira i Moc, twarze zwiadowców i Młodego wilka, samouczek do rozmowy z księdzem).
v95.2: korekta dialogów wsi i dziennika (zgodność z nowym prologiem, „ci/cię/twój” małą literą w całej grze).
v95.1 (`story.js`, `samouczek-v89.js`, `prolog-v60.js`, `mateusz-v48.js`): prolog napisany od nowa według `design/TEKSTY.md` (ciąg przyczyn i skutków, pełne zdania, „panie” + „wy”). Do zrobienia: teksty wsi i zadań NPC, potem opisy przedmiotów i dziennik.
v95.0 (`umiejetnosci-v95.js`, `bieglosc-v95.js`, projekt `design/UMIEJETNOSCI.md`): zakładka Umiejętności (Zbieractwo, Polowanie, Gotowanie, ataki, Nauki Dobromira) i biegłość pięciu rodzin broni z ripostą na 5. poziomie.
v94.0 (`naglowek-v94.js`, `okno-gry-v76.js`): zwarty nagłówek (portret, imię, poziom, miejsce i czas, złe stany jako ikonki, cztery paski w jednym rzędzie) i stałe pole kroniki nad belką zamiast dymków na planszy; podpowiedź samouczka w tym samym polu. Okno gry w pionie 492 px zamiast 469.
v93.0 (`przewodnik-v93.js`): wszystkie samouczki prowadzą krok po kroku: ramka z jednym poleceniem, mrugający przycisk ze strzałką, „Dlaczego?” z wyjaśnieniem; 21 lekcji w prologu i po nim, wyłącznik w Opcjach.
v92.0 (`items-v40.js`, `combat.js`, `kowal-v70.js`): broń ma własne obrażenia (`it.dmg`), zwykły cios = broń + ½ Siły, broń nie dodaje Siły; zastaw w obronie 40% + 2% za punkt Siły (najwyżej 70%). Dobromir i wrogowie bez zmian.
v91.1 (`samouczek-v89.js`, `przejscia-v85.js`, `mikstury-v53.js`): zamiast szlabanów duży monit na środku okna gry (błądzenie albo boczne przejście przed rozmową z księdzem), opatrunki u Marty po 4 monety.
v91.0 (`statusy-v91.js`): stany w walce Krwawienie (−2 HP przez 3 rundy, od cięć i kłów wroga oraz Mocnego ciosu giermka) i Brak równowagi (zamiast „Oszołomiony”: −1 pole ruchu, bez parowania i uniku na rundę; wróg pomija odpowiedź). Widać je na plakietkach, planszy, kartach i w Efektach. Do zrobienia: próba balansu w grze, opatrunki do kupienia po prologu.
v90.1 (`samouczek-v89.js`, `chod-konia-v89.js`, `render-1.js`, `story.js`): trzy plansze z obrazami, w prologu konie w szeregu za giermkiem, kółko celu omija wóz kupca, zbolała mina kupca.
v90.0 (`mikstury-v53.js`): życie i staminę leczą tylko flaszki przy pasie (3/4/5 łyków), trudniejsza wygrana walka dolewa po łyku. Do zrobienia: próba balansu w grze, wywary z bonusami (do ustalenia), mistrzowskie flaszki w grodzie.
v89.1 (`drobne-v90.js`, `tools/grafiki.py`, `design/ikony-drobne/`): drobne przedmioty (materiały, jadło, mikstury, rzeczy z zadań) mają ikony z arkusza Gemini. Do zrobienia: surowa skóra zamiast zwiniętej; mosiądz i stal nie wchodzą w żadne ulepszenie, derka nie ma działania.
v89.0 (`samouczek-v89.js`, projekt `design/PROLOG-SAMOUCZEK.md`): prolog jako samouczek. Plansze fabuły (czekają na obrazy z Gemini), kółko celu, boczne przejścia zamknięte do rozmowy z księdzem, odkrywanie miejsc i monit, pasek Mocy (mikstura mocy z sakwy, przy pasie dopiero na trzecim miejscu), obóz po wilkach, napad w nocy w środku snu z banerem „NAPAD!” i wymuszonym odpoczynkiem do pełna, Zbyszko z własnym przeciwnikiem (młody wilk, Pyszałek), wieś Brzezina zamiast Brzeziny.
v88.4 (`eq-v40.js`, `karta-v65.js`, `worek-v66.js`, `karta-v65.css`): rzecz, której nie założysz, ma przygaszony kafelek z kłódką i poziomem; karta od razu pokazuje powód (poziom, walka, juki, pełna sakwa, rzeczy Dobromira), a wyszarzony przycisk po dotknięciu miga tym powodem.
v88.3 (`prolog-v60.js`, `world-1.js`): kupiec przy wozie stoi przy drodze za mostkiem; z Kamiennego zakrętu można wrócić do wozu przed zasadzką Brunona
v88.2 (`chod-konia-v89.js`, `travel-v36.js`, `render-1.js`): koń idzie płynnie po śladzie giermka, tuż za nim i w drugim planie; krok giermka bez przystanków przy trzymanym kierunku.
v88.1 (`travel-v36.js`): przy staminie 1 giermek pieszo idzie o połowę wolniej (krok 2 minuty, wolniejszy ruch i animacja); w siodle i w walce bez zmian.
v88.0 (`travel-v36.js`, `konie-v81.js`, `combat.js`, `chaber-v69.js`, `ui-v39.js`, `sterowanie-v86.js`): koń po zsiadaniu idzie za giermkiem, „Zostań” / „Zagwiżdż” (gwizd zawsze, koń dobiega z 3–4 pól), bez energii nie da się go dosiąść. Cios z siodła 8 STA + 10/16/12 energii, czyli 2 ciosy na wypoczętym koniu, więcej z poziomem konia (co 5 trafień). Karmienie od razu, bez limitu.
v87.2 (`sterowanie-v86.js`): większa martwa strefa joysticka i martwe kliny na skosach.
v87.1 (`sterowanie-v86.js`): gałka joysticka wychyla się aż na strzałki, duża martwa strefa.
v87.0 (`kursor-v87.js`): w walce joystick i strzałki przesuwają kursor, duży przycisk robi to, na co pozwala pole (cios, idź, brak opcji), a dotknięcie pola rozwija opcje po łuku. Cały ekran gry ma margines od krawędzi, Opcje stoją w nagłówku zamiast Ekwipunku (ten jest na belce). Do zrobienia: próba na prawdziwym telefonie.
v86.1 (`sterowanie-v86.js`): romb pośrodku krzyżaka działa jak joystick w czterech kierunkach (prośba testerów), skośne linie wyznaczają granice.
v86.0 (`sterowanie-v86.js`, `sterowanie-v86.css`): nowy układ sterowania w stylu SVG: belka podręczna `#pas86` (w walce poty i koń, poza walką obóz i ekwipunek, zawsze cofanie), krzyżak z rombem i czterema osobnymi przyciskami, medalion głównej akcji, okrągłe przyciski na łuku i jeden w wycięciu dużego koła (w walce ciosy z nożem i obrona, poza walką komendy dla konia). Przyciski dalej buduje `ui-v39.js`, nowy moduł je rozstawia. Dymek potów (`#pot39`) jest już nieużywany.
v85.0 (`przejscia-v85.js`, `ruch-v59.js`, `kraina-v58.js`): przejścia między krainami jako blask od krawędzi mapy z trzema bladymi strzałkami, bez drogowskazu (wybór Arka, projekt `design/przejscia/`). NPC i wrogowie trzymają się 5 pól od przejść. Koń przy wozie Wojciecha to zaprojektowany gniady.
v84.6 (`mapa-v64.js`, `karta-v65.css`): okno Mapa o stałej wysokości we wszystkich zakładkach, napisy na mapie omijają znaczniki, krzyżyk szuflady przedmiotu łapie w całości.
v84.5 (`prolog-v60.js`, `woz-v78.js`): wóz Wojciecha w prologu z dymem i znacznikiem, scenę zaczyna gracz; po pomocy wóz stoi, kupiec zostaje sprzątać (spójne z „Wóz Wojciecha”)
v84.4 (`dotyk-v84.js`): szczypanie dwoma palcami w oknie gry przybliża planszę (płynnie, po puszczeniu do ×1 albo ×2), kółko myszy też; strona nie powiększa się od szczypania ani dwukliku; tekst nie zaznacza się przy przewijaniu.
v84.3 (`wiatr-v84.js`): naprawione smugi za ptakami (płótno `#niebo84` czyszczone bez przesunięcia kamery).
v84.2: koń bojowy na mapie szczuplejszy o piksel.

v84.1 (`ludziki-v63.js`): nowe sylwetki kobiet na mapie, młot Brunona oburącz. Ludziki 3/4 (`design/ludziki-34/`) odłożone decyzją Arka. Leworęczne karty (8 zbójów, Dobromir) do wygenerowania od nowa w Gemini.

v84.0 (`wiatr-v84.js`, zbiór w `kraina-v58.js` i `village-v41.js`): podmuchy wiatru w trawie, kwiatach i koronach drzew (wycinki obrazu terenu przesunięte o 1–2 px), szum pojedynczego drzewa, stadka ptaków z cieniem i liście na płótnie `#niebo84` nad planszą; Opcje → Mapa → Wiatr i ptaki (`Ustawienia.zycieMapy`). Do zrobienia: ocena Arka (siła i częstość podmuchów, ptaki).
v83.1 (`lupy-v82.js`, `items-v40.js`): łup po zwierzętach leży w małym worku (`drop.zwierz`).
v83.0 (`zasadzka-v83.js`, `baner-v83.js`): wejście zasadzki (poszarpany baner z portretami napastników, drżenie, błysk, wrogowie wbiegają) przy wilkach, Brunonie, napadzie na obóz i dziku Stacha; naprawiony „Zamach” w lekcji Dobromira (blokada lekcji przepuszcza przycisk `.tutorial` z paska akcji).
v82.0 (`dobromir-v62.js`, `mikstury-v53.js`, `rycerz-v47.js`, `items-v40.js`): Koncentracja (`kon`) jako cecha rzeczy i na pasku Ekwipunku, Dobromir z Koncentracją 8, własnymi flaszkami (`S.master.pas53`) i krzyżykiem; miejsca przy pasie zależą od poziomu torsu (`Items40.miejscaPasa`: 2 flaszki + 1 talizman, 3 + 2, 3 + 3; zbroja Dobromira = 3, Kaftan z Basiora = 2; klucze `talizman`, `talizman2`, `talizman3`), pasa jako rzeczy nie ma; Krzyżyk Pana Dobromira dla Zbyszka (`S.flags.krzyzyk82`). Karta „Więcej”: X wraca do Ekwipunku, wielkość obrazu z `WIELKOSC` w `karta-v65.js`; w Postaci belka cech (`.ok-belka`) i pasek „Koń”.
v81.2 (`lupy-v82.js`, `worek-v66.js`): łup na planszy jako plecak albo skrzynia z iskrami (projekt `design/lupy/`), dotknięcie otwiera okno łupu w układzie Ekwipunku, „Podejdź” prowadzi do łupu.
v81.1 (`mapa-v64.js`): dla celu w nieznanej krainie przycisk „Pokaż drogę” (mapa bieżąca z wyjściem „Do celu”) zamiast pustej mapy lokalnej.

Działa: prolog z samouczkiem, walka turowa, ekwipunek z jukami i materiałami, EXP i poziomy, zadania wsi i okolicy, dziennik i sława, wieś Brzezina i krainy, mapa, obóz i gotowanie, Chaber, jasny i ciemny motyw. Testy: `python3 tools/test-gra.py`.

### Od v56 (od najnowszej)

- v81.0 (`konie-v81.js`, `ludziki-v63.js`, `prolog-v60.js`): trzy rodzaje koni (zwykły, wytrwały, bojowy; liczby w `Konie.TYPY`, rodzaj w `S.p.horse.typ`, brak pola = bojowy), tag w zakładce „Koń”; w prologu giermek na jucznym koniu, zapasy przepadają po walce z Brunonem. Do zrobienia: sposób zdobycia drugiego konia i malowane karty koni innych niż Chaber.
- **v80.0** (`mapa-v64.js`, `zadania-v49.js`): mapa świata w jednej stałej skali (położenie krain w `SWIAT`, nieznane szare), legenda i zadania pod mapą, w prologu dziennik i sława Dobromira (zadania z `prolog: true`; wpisy z `impuls: true` to zdarzenia, widoczne dopiero w „Ukończonych”).
- **v79.0** (`sznur-v79.js`, `list-v79.js`, `mis-v79.js`): drugie zadania z `design/MISJE-WSI.md` 12.3 dla Anny („Ktoś kradnie ze sznura”, przybłęda Mila), Radosza („List do zamku”, termin doba) i Bartosza („Niedźwiedź nie winien”, kłusownicy w lesie, niedźwiedź do ubicia albo zostawienia). Zostały drugie zadania Stacha, Rocha, Marty i Gniewosza. Mila ma ogólny portret dziewczyny, tymczasowy.
- **v78.0** (`misje-v78.js` i sześć plików `*-v78.js`): „Koło stoi” z owsem dla Chabra, „Ule Marty”, „Barwnik Anny”, „Dłużnik Bogdana”, „Wóz Wojciecha”, „Wilcza jama”; proca jako broń podręczna. Zadania M1–M12 z `design/MISJE-WSI.md` są komplet. Próbne walki w sprzęcie startowym: dwa wilki przy wozie na 1. poziomie 41%, na 2. 79%; Basior z dwoma młodymi na 2. poziomie 26%, na 3. 68%, na 4. 91%. Portrety Rocha i Siemka tymczasowe. Talizman z kła jest pierścieniem, bo w Ekwipunku nie ma miejsca na talizmany.
- **v77.0** (`walka-v77.js`): czytelniejsza walka bez zmian zasad: przybliżenie, ciosy w fazach (1,1 s), kolorowe liczby, szansa i obrażenia przy celu, Opcje → Walka (Tempo, Liczby).
- **v76.0** (`okno-gry-v76.js`): wyższe okno gry, dymki zamiast kroniki na planszy, pionowy pasek przycisków, nowy ekran startowy, Opcje bez wiersza „Układ” (Panel DEV tylko z `?dev=1`), kronika „Dziennik dni”.
- **v75.0** (`okno-v74.js`, projekt `design/eq-v2/`): nowe zakładki Postać, Ekwipunek i Chaber, „Porównaj”, awans z „Potwierdź”, okno juk (także po dotknięciu konia). `itemCard` z `eq-v40.js` jest już tylko zapasowa.
- **v74.0** (`dobromir-v62.js`): w prologu Postać i Ekwipunek należą do Dobromira; sloty Głowa, Tors, Rękawice, Buty (buty razem ze spodniami). Na razie jest jeden rodzaj rękawic.
- **v73.0** (`maruderzy-v73.js`): „Maruderzy spod palisady” u Radosza, wybór losu Wróbla i list do Mateusza. Próbne walki: 1. poziom 19%, 2. 84%, 3. 98%. Portret Wróbla tymczasowy.
- **v72.0** (`radosz-v72.js`, `stach-v72.js`): „Zupa dla strażnicy” (potem darmowa miska raz dziennie) i „Dzik w kapuście”. Portret Radosza tymczasowy, karta dzika rysowana kodem.
- **v71.0** (`kowal-v70.js`): „Stare graty” i „Prawdziwa robota”, poziom 2 broni i ubioru od 3. poziomu postaci. Poziom 3 i specjalizacja czekają na gród.
- **v70.0** (`oboz-v70.js`, projekt `design/oboz-v70/`): nowe okno Obóz (Odpoczynek, Gotowanie, Chaber), strawa z resztek, porcje na drogę, **głód usunięty**, miska strawy u Bogdana, matowe złoto na głównych przyciskach.
- **v69.0** (`chaber-v69.js`): karmienie Chabra z energią w czasie gry, zadanie „Koń to nie wóz”.
- **v68.0** (`trakt-v68.js`): Trakt zamkowy do bramy zamku (wnętrze zamknięte), przejezdni kupcy Gerard, Tomko i Mira. Ich portrety są tymczasowe.
- **v67.0** (`exp-v67.js`): EXP, poziomy 1–6, Koncentracja (parowanie, unik, regeneracja, odpowiedź po parowaniu).
- **v66.0–v66.1** (`materialy-v66.js`, `bandy-v66.js`, `worek-v66.js`): materiały, rozbiórka, handel i dopasowanie u rzemieślników, wędrowne bandy i zwierzęta, nowy worek z łupem.
- **v65.0** (`karta-v65.js`): karta przedmiotu „C Szuflada”, wygodniejszy Ekwipunek.
- **v64.0–v64.1** (`mapa-v64.js`, projekt `design/mapa-zadania/`): okno Mapa z zakładkami Mapa lokalna, Świat i Zadania.
- **v63.0** (`ludziki-v63.js`, `krainy-v63.js`): nowe ludziki, konie i zwierzęta na mapie (styl A), las, strażnica, młyn i łąki w stylu wsi.
- **v61.0–v61.6** (`grafiki-v61.js`, `tools/grafiki.py`): grafiki pikselowe na kartach, w rozmowach i ubiorze giermka, okno rozmowy C z dużymi portretami, zakładki „Złota kuta”, korekta prologu, zbieranie z dwóch pól.
- **v60.0–v60.8** (`prolog-v60.js`, `okazja-v60.js`, `wybor-v60.js`, `wydajnosc-v61.js`): Prolog v2 (Basior, krwawienie, wóz kupca, juki i opatrunek, okazja bronią podręczną, wybór broni po zbirach z karą „cudzy” −20%), płynny chód, przybliżenie tylko ×1 i ×2.
- **v59.0** (`ruch-v59.js`): NPC i wrogowie chodzą cały czas, przez NPC można przejść, znaczniki statusu nad głowami.
- **v58.0** (`kraina-v58.js`): krainy prologu (Wilczy trakt, Kamienny zakręt) i nowy układ Brzezin.
- **v57 (w tym v57.1)** (`oboz-v57.js`, `zlota-v57.css`): podgląd skutków odpoczynku, styl okien „Złota kuta”.
- **v56.0–v56.2** (`chars-cialo.js`, `ustawienia.js`): Bogna i Giermek na modelu ciała z edytora, jeden klucz ustawień w localStorage. Przy zmianie `design/edytor-postaci/cialo.js` lub `chars-edytor.js` skopiować je do gry (w `cialo-v56.js` `Chars39.`→`ChCialo.`, w `chars-cialo.js` ostatnia linia `window.ChCialo=`).

### Starsze (v32–v55)

- **Fabuła:** rzeczy po rycerzu (v47), dziennik zadań i sława (v49, `Zadania.DEF`), Mateusz i tarcza (v48.1), rodzina z łaźni kroki 1–6 (v50–v51), romans z Jagną i obiad u Bogny (v52), przysługi (v54), Jagna zostaje w Brzezinach (v55). Testy: `.scratch/*/test.js`.
- **Mechaniki:** zbieractwo, polowanie, Marta i Bartosz (v43, `design/POLOWANIE.md`), posiłki, sytość, sakwa 8 i juki 16 miejsc (v44, v46, `design/OBOZ.md`), pas z flaszkami (v53), bez głodu (v70).
- **Wygląd i UI:** ekwipunek i łup (v40), nowa wieś z generatorem budynków (v41), okno rozmowy (v45, `design/DIALOG.md`), zmienne kolorów i ciemny motyw „Gorzkie kakao” (v46, `design/UKLAD.md`), układ automatyczny pion/poziom i Opcje (v46.4–v46.10), postacie z kroku grafik (v48). `index.html` ładuje pliki ramki z `?v=`; `bump-version.py` je stempluje.

### Znane błędy i braki

- Klawisz Z jednocześnie cofa (`init-02.js`) i zmienia przybliżenie (`layout-v38.js`).
- Szarża jest wyłączona, ale zakładka Chaber nadal pokazuje jej obrażenia i licznik trafionych szarż.
- Ekran wyboru broni w poziomie nie mieści czterech kolumn.
- Szum strzechy wychodzi pojedynczymi pikselami poza dach.
- Zapis sprzed v41 traci odkrytą mapę wsi.
- Zbieractwo: ikony punktów są małe przy oddalonym widoku, łuk nie działa w walce.
- Podsumowanie po obronie obozu (`finishCamp`) ma stary, tekstowy wygląd.

## Do zrobienia

Bieżąca kolejność prac: `design/KOLEJKA.md`. Pomysły bez terminu: `design/POMYSLY.md`.

**Teksty (`design/TEKSTY.md`):** prolog gotowy (v95.1), wieś i dziennik po korekcie (v95.2). Następnie opisy przedmiotów, kronika i podpowiedzi; teksty rodziny, romansu i przysług tylko korekta.

**Do oceny przez Arka (na telefonie)**
- Umiejętności i biegłość broni (v95.0): czy zakładka jest czytelna i czy poziomy broni rosną w dobrym tempie (progi i limit na walkę w `bieglosc-v95.js`).
- Nagłówek i kronika nad belką (v94.0): czytelność pasków z samą liczbą, czy dwa wpisy kroniki wystarczą, ikonki stanów.
- Prolog (v95.3): czy zmęczenie po wilkach i czerwona liczba rany przed Brunonem są zrozumiałe. Znane drobiazgi: w poziomie pasek statystyk Ekwipunku nachodzi na treść przy przewijaniu, w ciemnym motywie włócznia w wyborze broni jest słabo widoczna, ksiądz Mateusz nie ma jeszcze portretu z Gemini.
- Samouczki (v93.0): czy polecenia są jasne, czy mruganie wystarczy i czy ramka nie przeszkadza.
- Obrażenia broni (v92.0): czy walki na starcie nie są za długie (pałka i kord po prologu są cudze, −20%), czy ciężka broń wyraźnie bije mocniej. Do przeliczenia potem: wrogowie pod nowe liczby, Dobromir na tym samym wzorze.
- Stany w walce (v91.0): czy liczby krwawienia i braku równowagi pasują, czy ikonki nad postaciami są czytelne.
- Sterowanie (v86.0): wielkość przycisków i wygoda kciuków, w pionie i w poziomie. Do ustalenia: co robi duży przycisk, gdy nic nie ma obok (teraz „czekaj”), docelowa grafika potów, co jeszcze na belkę.
- Walka (v77.0): domyślne przybliżenie 8 pól, tempo Zwykłe, liczby Proste.
- Zadania z v72–v78: trudność walk i nagrody.
- Romans z Jagną (v52.0), przysługi (v54.0) i dalszy ciąg (v55.0): dwa ostatnie wdrożone bez akceptacji tekstów.
- Mikstury (v53.0), posiłki (v46, v70), polowanie i zbieractwo (v43): dostroić liczby.
- Okno rozmowy: długie listy odpowiedzi w sklepach NPC.

**Walka** (pomysły na później): podsumowanie tury, osobne animacje dla broni (pchnięcie włócznią, zamach buławą), szarża konia z dłuższym rozbiegiem.

**Fabuła i zadania**
- Drugie zadania tych samych osób (`design/MISJE-WSI.md`, sekcja 12.3).
- Rodzina z łaźni: rozkopany grób i wizyty Bogny przy kopcu.
- Dobromir ranny w nowym ujęciu (patrzy w prawo) z Gemini; potem podmienić w `tools/grafiki.py`.
- Kupiec Wojciech: portret ze smutną miną (do rozmowy przy wozie).
- Prolog: obraz planszy 3 (grób) jest tymczasowy, Arek może go wymienić; prompty w `design/PROLOG-SAMOUCZEK.md`, sekcja 3; śledzenie do trzech zadań kółkami; okazje „unik” i „dobicie”, szybka podróż od kamieni milowych (`design/PROLOG.md`, sekcja 7).
- Ustalenia i kolejność fabuły: `design/ZARYS.md`.

**Grafiki**
- Tymczasowe: portrety Radosza, Rocha, Siemka, Wróbla i kupców (Gerard, Tomko, Mira), dzik rysowany kodem, ikony potraw.
- Brakuje: broni i tarcz (poza rzeczami Dobromira), ciężkich zbroi i hełmów na giermku, portretów i min reszty NPC (`design/dialog-portrety/`), mini chibi i wozu na mapie, przedmiotu czepiec (grafika jest).
- Format kart postaci (`design/KARTA-POSTACI.md`, sekcja 8, [artefakt](https://claude.ai/artifact/D3wzwzq6hDj2vEVLvnegL7)) czeka na decyzję Arka.

**UI**
- Ikony potraw jako projekt w artefakcie.
- Pełna karta przedmiotu: ciasny nagłówek zestawu.
- Mapa: pole `cel: { map, x, y }` w etapach nowych zadań, gdy cel nie jest NPC.

**Mechaniki**
- „Odeślij konia z walki”.
- Mikstury: lepsze flaszki w łupach.
- Ekwipunek i cechy (`design/EQ-GIERMEK.md`, sekcja 8): otwarte decyzje Arka (dalsze talizmany, dziś są krzyżyk i Kieł Basiora; pierścień odłożony, może wróci razem z naszyjnikiem jako wzmocnienia mechanik, notatka przy `CAT.ring` w `items-v40.js`).
- Poziom 3 sprzętu i specjalizacja (w grodzie), nauka szarży w zamku.
- Polowanie, dalej: atak z ukrycia, łuk w walce (`design/POLOWANIE.md`), turniej strzelecki, wybór atak ręczny albo dystansowy.
- Profesje NPC i podstawowe wytwarzanie bohatera. Liczba poziomów całej gry (dziś poziomy 1–6).

**Świat**
- Średnie miasto pod zamkiem (projekt w artefakcie z generatora miejskiego, potem wdrożenie), zamek jako osobna plansza.
- Trzy poziomy osad (mała, średnia, duża) i obozy między nimi.
- Handel i usługi NPC: odkup rzeczy Dobromira (`Rycerz47`) i utrata sławy za ich sprzedaż.

**Sprzątanie** (po audycie 24.12): lista w `design/KOLEJKA.md`.

**Narzędzia poza grą**
- Zespół agentów studia (`.claude/agents/`, proces `docs/STUDIO.md`) działa od 27.12, zasada w `AGENTS.md`.
- Edytor Postaci v2 (`design/edytor-v2/`, start: `HANDOFF.md`, [podgląd](https://arqdiusz.github.io/Pixel-dungeon/design/edytor-v2/)): etap B zaakceptowany; jest kukła 3D i model ciała 2D (`MODEL-CIALA.md`, etapy M1–M4a i P1–P3 zrobione). Dalej M4b, P4 (poprawki i ocena Arka), piersi w pozach (P.15–P.20).
- Edytor postaci v1 (`design/edytor-postaci/`, [artefakt](https://claude.ai/artifact/3poPEQxhBwhRRWfP2tHeuC)): wspólny model ciała, ruchoma kukła, profil. Przy wdrażaniu łatek do `chars-v39.js` kolory z JSON zamienić na zmienne `--pg-…`.
