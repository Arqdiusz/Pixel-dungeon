# Układ pion + poziom i tryb ciemny

Ustalenia z czatu 8–9.12.2026. Cel: jedna gra, dwa układy ekranu (pion i poziom) i dwa motywy (jasny pergamin, ciemny brąz). Decyzję podejmujemy teraz, na początku gry, żeby nie przepisywać potem każdego nowego panelu.

## Zasada nr 1: każdy nowy lub zmieniany ekran musi działać w obu układach i w obu motywach
- Nowy panel sprawdzaj na zrzutach: pion 412×860, poziom 840×420, każdy w jasnym i ciemnym motywie. To 4 zrzuty na panel.
- Kolory tylko ze zmiennych CSS (patrz niżej). Nie wpisuj nowych `#rrggbb` w CSS komponentów.
- Rozmiary w `vh`/`vw`/`%`/`clamp()` lub z zmiennych układu, nie na sztywno w px, jeśli panel ma się dopasować do obu orientacji.

## Część A: układ pion + poziom

### Stan (v46.4: układ automatyczny wdrożony; punkty 1–3 i 5 z „Kierunku” zrobione, panele nadal heurystyką)

### Stan wcześniejszy (v46.1, test)
- `poziom.html` ładuje `game.html?poziom=1`, to dodaje `html.poziom`. `assets/css/poziom.css` i `assets/js/poziom.js` zmieniają układ tylko pod tą klasą. Ramka 840×420.
- Poziom: lewa kolumna (bohater, paski, krzyżak) · okno gry (kwadrat) · prawa kolumna (akcje). Duże panele na cały ekran w dwóch kolumnach (`.pzCols`). Okno rozmowy jako pas na dole.
- Pion: bez zmian (ramka 420×840).

### Kierunek
Jedna gra, układ wybierany automatycznie z orientacji ekranu, bez osobnych adresów:
1. Zamiast `?poziom=1` używać klasy ustawianej z `matchMedia('(orientation: landscape)')` (i zmieniającej się przy obrocie). `poziom.html` zostaje tylko jako skrót do testów (wymusza poziom).
2. Ramka (`index.html`, `viewport.js`) liczy skalę dla aktualnej orientacji: pion 420×840, poziom 840×420. Przy obrocie telefonu stan gry zostaje (to ta sama strona, zmienia się tylko klasa).
3. Użytkownik może wymusić układ w Opcjach: Auto / Pion / Poziom.
4. Duże panele w poziomie: `poziom.js` dzieli treść na dwie kolumny heurystyką (karty vs sekcje). Docelowo każdy panel powinien sam deklarować, co idzie w lewą, a co w prawą kolumnę (np. `data-kol="l"` / `"p"`), żeby nie zgadywać.
5. Tryb pełnoekranowy: w poziomie `requestFullscreen` + blokada orientacji poziomej, w pionie blokada pionowej.

### Do dopracowania w poziomie (z testu v46.1)
Zrobione: nagłówek okna gry (v46.7); Opcje, okno rozmowy, Mapa lokalna, Świat i zadania (v46.8); karty w walce, ramka (840–960)×420 z proporcji ekranu (v46.9). Sklepy i usługi NPC to okna rozmowy, więc mają już zwarte odpowiedzi. `data-kol` działa w `poziom.js`, używa go panel Opcje; Obóz, Ekwipunek, Postać i Chaber dzielą się dobrze heurystyką, przejście na `data-kol` dopiero przy ich zmianie.
Mapa (zakładki lokalna i świat), Opcje, sklepy i usługi NPC, walka (oś tury i karta wroga), okno rozmowy (pas), proporcje różnych telefonów (pasy po bokach), ikony w rogu okna gry.

## Część B: tryb ciemny w brązach

### Założenia
- Dwa motywy: **jasny** (dzisiejszy pergamin) i **ciemny** (brązy). Wybór w Opcjach: Auto (z `prefers-color-scheme`) / Jasny / Ciemny. Zapis w `localStorage`.
- Klasa `html.ciemny` na elemencie głównym. Zmienia tylko wartości zmiennych, nie układ.
- Marka T&J (granat) nie dotyczy gry, tu liczą się brązy skórzane.

### Stan kolorów (v46.2: uporządkowane)
Wszystkie kolory CSS są zmiennymi w `assets/css/theme.css` (`:root`, ładowany pierwszy; wartości = jasny motyw). Nazwa bez przyrostka = rola naturalna (`--ink` tekst, `--parch` tło, `--frame` linia…). Ten sam kolor w innej roli ma przyrostek: `-fg` tekst, `-bg` tło, `-ln` linia/ramka, `-sh` cień/pierścień, `-def` zmienna własna (rzadkość `--rc`, `--gc-edge`). `--k-…` = kolor bez nazwy (ok. 270), nazwa zawiera wartość jasnego motywu. Ciemny motyw = blok `html.ciemny{…}` nadpisujący te zmienne (specyficzność wyższa niż `:root`), nie reguły. Nie zmieniono: maski, `viewport.css` (ramka `index.html`/`poziom.html`), kolory w JS.
Sprawdzenie zmian w arkuszach: `tools/porownaj-style.js` (obliczone style wszystkich elementów, stary vs nowy CSS).

### Projekt palet (9.12, wybrane: Gorzkie kakao)
Artefakt „Ciemny motyw — trzy palety” (link w CLAUDE.md, Status). Zrzuty z gry: 6 ekranów (gra, Ekwipunek, Postać, Obóz, rozmowa, walka), pion i poziom, jasny + 3 palety. Ciemne wersje zrobił prototyp `design/ciemny-motyw/dark-proto.js` (przemapowanie kolorów policzonych przez przeglądarkę, nie trafia do gry), parametry palet w `palettes.js`, zrzuty `shots.js` (serwer na porcie 8765, `OUT=.scratch/ciemny/out node design/ciemny-motyw/shots.js`).

| Zmienna | Jasny | Gorzkie kakao | Ciemny orzech | Węgiel z miedzią |
|---|---|---|---|---|
| `--parch` (tło okna, pergamin) | `#eadcb9` | `#37251e` | `#3d3225` | `#2c2826` |
| `--parch2` (tło karty i pola) | `#f4ead2` | `#422d24` | `#493c2c` | `#36312e` |
| `--leather` (skóra wokół) | `#2a1c12` | `#18110e` | `#1c1712` | `#141312` |
| `--leather2` (skóra jaśniejsza) | `#3a2617` | `#1b1310` | `#1f1a14` | `#171514` |
| `--frame` (ramka okna) | `#4a3220` | `#493529` | `#504431` | `#413a35` |
| `--line` (linie i podziały) | `#b49a72` | `#684b3b` | `#6f5e44` | `#5b514a` |
| `--ink` (tekst główny) | `#2b1d12` | `#eddec7` | `#ede3cc` | `#e4ddd5` |
| `--mut` (tekst drugorzędny) | `#5f4a33` | `#d9bb8e` | `#d7c395` | `#c5b7a8` |
| `--onbg` (tekst na skórze) | `#efe3c6` | `#ead8bb` | `#e8dbbd` | `#dcd4c9` |
| `--onbgmut` (tekst na skórze, drugorzędny) | `#c9b48f` | `#dcbf94` | `#d9c597` | `#c6b9aa` |
| `--wax` (wosk, przycisk główny) | `#8e2b20` | `#922f24` | `#933329` | `#8f3227` |
| `--wax2` (wosk jasny) | `#b4473a` | `#ba4d40` | `#bb5346` | `#b75043` |
| `--gold` (złoto) | `#b5851f` | `#ba8a24` | `#bb8d2a` | `#b66128` |
| `--good` (dobrze, tekst) | `#2f6b2a` | `#88ce82` | `#93d28d` | `#88ce82` |
| `--bad` (źle, tekst) | `#9a2c22` | `#e07a71` | `#e2867d` | `#e07a71` |
| `--blue` (niebieski, tekst) | `#24518a` | `#75a2db` | `#82aade` | `#75a2db` |
| nazwa w rozmowie (imię mówiącego) | `#8a2e1e` | `#e08171` | `#e38c7d` | `#e08171` |

Uwagi z zrzutów, do uwzględnienia przy wdrożeniu:
- Wyłączone opcje (przezroczystość) na ciemnym tle prawie znikają: w ciemnym motywie jaśniejszy kolor zamiast samej `opacity`.
- Manekin w Ekwipunku: osobna zmienna, trochę jaśniejsza od tła panelu.
- Tymczasowe przyciemnione ikony potraw są ledwo widoczne na ciemnym kaflu: jaśniejsze tło kafla albo obrys.
- Wosk, złoto i paski zostają. W Węglu złoto → miedź (także pasek staminy).
- Kontrast: tekst 10–11:1, drugorzędny 7–8:1, imię w rozmowie i dobrze/źle ≥ 4,7:1.

**Wybrana paleta: Gorzkie kakao** (decyzja użytkownika 9.12, wdrożona w v46.3: blok `html.ciemny` w `theme.css`, generator `design/ciemny-motyw/gen-ciemny.js`, ręczne poprawki w bloku „ręczne” tamże, przełącznik w Opcjach, `Kolor('--nazwa')` dla JS). Cały ciemny motyw robimy w tej palecie: wartości z kolumny „Gorzkie kakao” w tabeli wyżej, parametry w `design/ciemny-motyw/palettes.js` (`kakao`). Przy wdrożeniu:
- `--leather2` w kakao (`#1b1310`) prawie nie różni się od `--leather` (`#18110e`); dać mu wyraźnie jaśniejszy odcień (ok. `#24180f`).
- Panel słabiej odcina się od skóry wokół niż w innych paletach; ramka `--frame` (`#493529`) ma to nadrabiać, sprawdzić na zrzutach.
- Kolory, których tabela nie obejmuje (ok. 190 wpisanych na sztywno), przelicza ta sama funkcja co w `dark-proto.js` z parametrami `kakao`, potem ręczna poprawka tam, gdzie zrzut wygląda źle.

### Plan
1. **Projekt najpierw w artefakcie** (zasada: nowy wygląd do oceny przed wdrożeniem). 2–3 palety ciemnego brązu (np. gorzki kakao, ciemny orzech, węgiel z miedzią), pokazane na tych samych ekranach: gra, Ekwipunek, Postać, Obóz, okno rozmowy, walka. Wybór użytkownika, dopiero potem kod.
2. **Zmienne** (zrobione w v46.2, patrz wyżej): ujednolicić. Dopisać zmienne dla wszystkiego, co dziś jest wpisane na sztywno (tło panelu, tło karty, kafelek ekwipunku, obramowanie, tekst główny i drugorzędny, tło pól, przyciski, zakładki, paski, cienie). Najpierw bez zmiany wyglądu jasnego motywu (te same wartości).
3. **Ciemny motyw**: blok `html.ciemny{...}` z nowymi wartościami zmiennych. Panele ciemne (brąz zamiast pergaminu), tekst jasny (`--onbg`), akcenty bez zmian lub rozjaśnione dla czytelności. Rzadkość (`--rc`) i kolory pasków sprawdzić pod kątem kontrastu.
4. **Elementy rysowane w JS/SVG** (ikony, `Chars39`, kafelki ekwipunku, tła kart): sprawdzić, czy nie mają jasnego tła wpisanego w kodzie (`fill`, `style`). Ikony potraw i przedmiotów muszą dobrze wyglądać na ciemnym tle (obrys lub jaśniejsze tło kafla).
5. **Okno gry** (mapa, postacie): bez zmian, to płaszczyzna z gry. Ewentualnie tylko ramka i HUD.
6. **Kontrast**: tekst na tle co najmniej 4,5:1 (ciemny tekst na jasnym i jasny na ciemnym). Sprawdzić zrzutami.
7. **Przełącznik** (zrobiony w v46.3): w Opcjach, zapis w `localStorage`, zastosowanie przed pierwszym rysowaniem (mały skrypt w `<head>`, żeby nie było błysku jasnego motywu).

## Kolejność prac (patrz KOLEJKA.md)
1. Projekt ciemnego motywu w artefakcie (Opus).
2. Porządek w zmiennych kolorów, bez zmian wyglądu (Sonnet).
3. Ciemny motyw w grze + przełącznik w Opcjach (Sonnet lub Opus po wybranej palecie).
4. Układ automatyczny pion/poziom z orientacji + przełącznik w Opcjach (Opus).
5. Dopracowanie ekranów poziomych (Mapa, Opcje, sklepy NPC, walka, okno rozmowy) (Opus).
