# Kolejka prac dla Claude Code

Jedno zadanie na sesję. Po wykonaniu przenieś je do „Zrobione” (jedna linijka). Po każdym wdrożeniu w grze: bump wersji, `CHANGELOG.md`, `VERSION.txt`, Status i Do zrobienia w `STATUS.md`, commit, push.

Uporządkowana 24.12.2026 (stan gry: v80.0). Numery kroków fabuły (1–4) zostały, bo odwołują się do nich inne pliki. Gra jest w pionie, ale układ poziomy nadal projektujemy i utrzymujemy.

## Co brać teraz

Pierwszy nieodhaczony punkt = co brać teraz. Na start powiedz, który to punkt i jaki model jest zalecany.

- [ ] **Naprawy po audycie** (Sonnet): klawisz Z jednocześnie cofa i zmienia przybliżenie; zapas energii Chabra z obrony w siodle nigdy się nie odnawia (`horseRegenUsed`); zakładka Chaber pokazuje obrażenia i licznik wyłączonej szarży; ekran wyboru broni w poziomie nie mieści czterech kolumn.
- [ ] **Drugie zadania tych samych osób** (Opus; `design/MISJE-WSI.md`, sekcja 12.3; Anna, Radosz i Bartosz w grze od v79.0, zostali Stach, Roch, Marta i Gniewosz): najpierw dialogi do akceptacji, każde zadanie można wdrożyć osobno.
- [ ] **Portrety i grafiki zamiast tymczasowych** (Sonnet, nowy wygląd najpierw jako projekt): Radosz, Roch, Siemek, Wróbel, kupcy Gerard, Tomko i Mira, dzik, ikony potraw.
- [ ] **Prolog** (Opus; `design/PROLOG.md`, sekcja 7): okazje „unik” i „dobicie”, szybka podróż od kamieni milowych.
- [ ] **Rodzina z łaźni** (Opus): rozkopany grób i wizyty Bogny przy kopcu.

**Do oceny przez Arka** (nie są zadaniami do kodowania):
- Walka (v77.0): przybliżenie, tempo i liczby.
- Zadania z v72–v78: trudność walk i nagrody.
- Romans z Jagną (v52.0), przysługi (v54.0) i dalszy ciąg romansu (v55.0).
- Mikstury (v53.0), posiłki (v70.0), polowanie (v43): dostroić liczby.

## Sprzątanie po audycie 24.12

- [ ] Zamknąć albo scalić PR #71 i #75 (projekty oręża i wrogów).
- [ ] Usunąć stare gałęzie (za zgodą Arka).
- [ ] Odchudzić repo: surowe obrazy w `design/giermek/` i `design/prolog-grafiki/` (ok. 90 MB).
- [ ] Zastąpić tymczasowe grafiki: portret Radosza, kupcy Gerard, Tomko i Mira, dzik rysowany kodem, ikony potraw.

## Zrobione

- [x] v80.0: mapa świata w jednej skali, dziennik i sława Dobromira w prologu.
- [x] v79.0: drugie zadania Anny, Radosza i Bartosza.
- [x] v78.0: sześć zadań wsi („Koło stoi”, „Ule Marty”, „Barwnik Anny”, „Dłużnik Bogdana”, „Wóz Wojciecha”, „Wilcza jama”) i proca.
- [x] v77.0: czytelniejsza walka (przybliżenie, rytm ciosu, liczby, tempo).
- [x] v76.0: okno gry, ekran startowy, Opcje i kronika „Dziennik dni”.
- [x] v75.0: nowe zakładki Ekwipunek, Postać i Chaber, okno juk.
- [x] v74.0: karta Dobromira w prologu, sloty Rękawice i Buty.
- [x] v73.0: „Maruderzy spod palisady”.
- [x] v72.0: „Zupa dla strażnicy” i „Dzik w kapuście”.
- [x] v71.0: zadania Gniewosza i poziom 2 sprzętu.
- [x] v70.0: nowy obóz, usunięty głód, matowe złoto.
- [x] v69.0: karmienie Chabra i zadanie „Koń to nie wóz”.
- [x] v68.0: Trakt zamkowy i przejezdni kupcy.
- [x] v67.0: EXP, poziomy postaci i Koncentracja.
- [x] v66.0–v66.1: materiały, rozbiórka, bandy w lasach, nowy worek z łupem.
- [x] v65.0: nowa karta przedmiotu.
- [x] v64.0–v64.1: nowa mapa i zadania na mapie.
- [x] v63.0: nowe ludziki, zwierzęta i krainy.
- [x] v61.0–v61.6: grafiki na kartach i portretach, „Złota kuta”, okno rozmowy C, korekta prologu, zbieranie z dwóch pól.
- [x] v60.0–v60.8: Prolog v2 jako samouczek, płynny chód, dwa poziomy przybliżenia.
- [x] v59.0: spokojny ruch postaci i znaczniki statusu nad NPC.
- [x] v58.0: krainy prologu i nowa wieś Brzeziny.
- [x] v57 (w tym v57.1): podgląd skutków odpoczynku i styl „Złota kuta”.
- [x] v56.0–v56.2: Bogna i Giermek na nowym modelu ciała, jeden moduł ustawień.
- [x] Dalszy ciąg romansu po R4: Jagna zostaje w Brzezinach (decyzja użytkownika), R5, wieczory z Jagną, Bogna po tygodniu. v55.0 (`romans-v52.js`, `design/DIALOGI-ROMANS-DALEJ.md`).
- [x] Przysługi dla Jagny: wstążka, pranie, zaczepka przed łaźnią. v54.0 (`przyslugi-v54.js`, `design/DIALOGI-PRZYSLUGI.md`).
- [x] Mikstury: pas z flaszkami życia i staminy, jakość, łyki odnawiane snem, wzmocnienie tylko w walce i jedno naraz, sklep u Marty. v53.0 (`mikstury-v53.js`). Lepsze flaszki w łupach: później.
- [x] Romans z Jagną (R1–R4) i obiad u Bogny z wątkiem Doroty. v52.0 (`romans-v52.js`). Zażyłość: rozmowy z Jagną raz dziennie (+1, 4 razy). Przysługi odłożone.
- [x] 4. Rodzina z łaźni, etap 2: kroki 4–6 (księga, zbroja po dziadku, grób z wyjściem „Trakt”). v51.0. Krótka kwestia o imionach z v48.1 zastąpiona sceną 4a. Brak: rozkopany grób (po handlu), wizyty Bogny przy kopcu.
- [x] 4. Rodzina z łaźni, etap 1: kroki 1–3 (Gniewosz, Bogna, Jagna, zioła z trzema drogami u Marty). v50.0 (`rodzina-v50.js`).
- [x] 3. Dziennik zadań i sława. v49.0 (`zadania-v49.js`). Nowe zadanie = wpis w `Zadania.DEF`, sława przez `Zadania.slawa(n, powód)`.
- [x] Scena Mateusza z tarczą i kwestia o imionach po kielichu. v48.1 (`mateusz-v48.js`).
- [x] 2. Grafiki: projekt w artefakcie, wybór użytkownika, wdrożone w v48.0 (`postacie-v48.js`).
- [x] Prolog: rzeczy po rycerzu. v47.0 (`rycerz-v47.js`). Statystyki hełmu i napierśnika wybrał Claude (użytkownik: „na razie losowo”), do dostrojenia. Odkup czeka na handel u Kupca.
- [x] UI: ekrany poziome. v46.7 nagłówek okna gry, v46.8 sakwa i Opcje w rogu okna gry, nowe Opcje, zwarta rozmowa, Mapa i Świat w dwóch kolumnach, v46.9 karty w walce i ramka z proporcji ekranu, v46.10 naprawa zmiany układu na telefonie. Zaakceptowane.
- [x] UI: pusty pas pod sterowaniem na wysokich telefonach. v46.6, zaakceptowane.
- [x] UI: układ automatyczny pion/poziom, przełącznik w Opcjach. v46.4, zaakceptowane.
- [x] UI: ciemny motyw w grze (Gorzkie kakao). v46.3, zaakceptowany, drobne poprawki osobno.
- [x] UI: porządek w zmiennych kolorów (`theme.css`). v46.2.
- [x] UI: projekt ciemnego motywu, wybrane Gorzkie kakao ([artefakt](https://claude.ai/artifact/SgkHjmRecrdYS4ixnAGryf), tabela w UKLAD.md).
- [x] Posiłki 2: przepisy, sytość, limity. v46 (`design/OBOZ.md`). Zostało dostrojenie liczb po teście.
- [x] Okno dialogowe. v45 (`design/DIALOG.md`).
- [x] 1. Prolog: nowe dialogi. v44.1 (`design/PROLOG.md`).

## Odłożone

Pomysły bez terminu (ikony pixel-art, joystick, przebudowa walki, ocena polszczyzny Basalem i inne) są w `design/POMYSLY.md`.
