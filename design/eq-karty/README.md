# Karta przedmiotu i ekwipunek: trzy propozycje (23.12.2026)

Prośba Arka: karta info o przedmiocie jest nieczytelna (kilka propozycji w stylu Złota kuta), ekwipunek ma być łatwy:
porównywanie, zamiana, przejścia między ekranami (np. przedmiot fabularny → zadanie). Bez nowych mechanik.
Kod gry bez zmian, dopóki Arek nie wybierze.

## Pliki
- `proto.js`, `proto.css` — prototyp wpięty w prawdziwą grę (doklejany na końcu `game.html`, nie ładuje go gra).
  Parametry adresu: `?demo` (wieś, poziom 3, rzeczy do porównania), `?karta=A|B|C`, `?poziom`, `?ciemny`.
- `strona.html` — strona z przełącznikami (propozycja, pion/poziom, motyw) i grą w ramce.
- `zbuduj.sh` — składa wszystko w jeden katalog: `sh design/eq-karty/zbuduj.sh /tmp/eq-art`, potem
  dowolny serwer plików w tym katalogu (np. `python3 -m http.server -d /tmp/eq-art`) i `index.html`.

## Propozycje karty
- **A Arkusz** (najbliżej zrzutu Arka): wstążka miejsca (Założone / W sakwie / W jukach) na górnej ramie, wymagany
  poziom w tarczce przy nazwie, tagi rodzaju i rzadkości, wielka liczba głównej cechy (broń Siła, tarcza Parowanie,
  hełm/zbroja/spodnie Życie, buty Stamina), reszta cech z różnicą do założonego, wymagania ✓/✗, opis, zestaw
  zwinięty z rombami części, stopka waga/ręce. „Porównaj” dokłada kartę założonej rzeczy (poziom: obok, pion: nad).
- **B Obok siebie**: „Na sobie” i nowa rzecz u góry, każda cecha jednym wierszem z dwoma paskami
  (stary w lewo, nowy w prawo, zielony/czerwony), „Po założeniu” tylko z sumami, które się zmienią; opis zwinięty.
- **C Szuflada**: mała karta od dołu Ekwipunku (w poziomie w prawej kolumnie pod paskiem cech), slot docelowy mruga,
  pasek cech pokazuje zmianę, dotknięcie innej rzeczy podmienia treść, „Więcej” rozwija szczegóły.

## Udogodnienia (we wszystkich)
Pasek cech pod zakładkami; zielona strzałka na slocie, gdy w sakwie/jukach jest coś lepszego; lista „Zamień na…”
w karcie założonej rzeczy i pustego slotu (najlepsze pierwsze, „Załóż” w wierszu); filtr sakwy i juk
(Wszystko, Oręż i strój, Mikstury, Jadło); zwój na kafelku przedmiotu fabularnego, „Pokaż zadanie” otwiera dziennik
na tym zadaniu z przyciskiem „Wróć do ekwipunku”; wymagania ✓/✗; akcje przyklejone u dołu karty;
klawisze w poziomie (E załóż/użyj/zdejmij, C porównaj, Esc zamknij).

## Przy wdrożeniu
Karta trafia do `itemCard()` i `slotCard()` w `assets/js/inventory/eq-v40.js`, udogodnienia do `gearPanel()`,
style do `zlota-v57.css`. Mapa przedmiot fabularny → zadanie (`ZADANIE` w proto.js) lepiej jako pole `zadanie`
w samym przedmiocie albo w `Zadania.DEF`. Ocena „lepsze” (`SCORE`) jest kopią z eq-v40.js.

## Wybór Arka (23.12, 22:21): C, wersja 2
- Zakładki (Postać, Ekwipunek, Chaber) zawsze na górze, także po przewinięciu i przy otwartej karcie.
- Większe sloty, rzecz wypełnia ramkę i lekko wystaje; większe ikony w sakwie i jukach.
- „Więcej” = pełna karta przedmiotu pod zakładkami (wzór: karta miecza z gry na PC): duży obraz (broń po skosie),
  nazwa z liniami rodzaju i rzadkości, wymagania i waga z prawej, sekcje Cechy (różnica do założonego),
  Po założeniu, Opis, Zestaw. Dla założonej rzeczy „Lepsze w sakwie i jukach” (przy każdej cesze rzecz, która ją
  podniesie). Ten sam układ dla każdego rodzaju: jabłko, mikstura, przedmiot fabularny, unikat.
- Zrzuty: `galeria.html` (artefakt), skrypt zrzutów w `.scratch/eq/pelna.js` (poza repo).
