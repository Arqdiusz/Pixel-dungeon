# Układ pion + poziom i tryb ciemny

Ustalenia z czatu 8–9.12.2026. Cel: jedna gra, dwa układy ekranu (pion i poziom) i dwa motywy (jasny pergamin, ciemny brąz). Decyzję podejmujemy teraz, na początku gry, żeby nie przepisywać potem każdego nowego panelu.

## Zasada nr 1: każdy nowy lub zmieniany ekran musi działać w obu układach i w obu motywach
- Nowy panel sprawdzaj na zrzutach: pion 412×860, poziom 840×420, każdy w jasnym i ciemnym motywie. To 4 zrzuty na panel.
- Kolory tylko ze zmiennych CSS (patrz niżej). Nie wpisuj nowych `#rrggbb` w CSS komponentów.
- Rozmiary w `vh`/`vw`/`%`/`clamp()` lub z zmiennych układu, nie na sztywno w px, jeśli panel ma się dopasować do obu orientacji.

## Część A: układ pion + poziom

### Stan (v46.1, test)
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
Mapa (zakładki lokalna i świat), Opcje, sklepy i usługi NPC, walka (oś tury i karta wroga), okno rozmowy (pas), proporcje różnych telefonów (pasy po bokach), ikony w rogu okna gry.

## Część B: tryb ciemny w brązach

### Założenia
- Dwa motywy: **jasny** (dzisiejszy pergamin) i **ciemny** (brązy). Wybór w Opcjach: Auto (z `prefers-color-scheme`) / Jasny / Ciemny. Zapis w `localStorage`.
- Klasa `html.ciemny` na elemencie głównym. Zmienia tylko wartości zmiennych, nie układ.
- Marka T&J (granat) nie dotyczy gry, tu liczą się brązy skórzane.

### Stan kolorów (do uporządkowania)
Są zmienne w `:root`: `--parch`, `--parch2`, `--p`, `--onbg`, `--onbgmut`, `--ink`, `--mut`, `--line`, `--frame`, `--leather`, `--leather2`, `--gold`, `--wax`, `--wax2`, `--hp`, `--sta`, `--horse`, `--good`, `--bad`, `--blue`, `--rc` (rzadkość) i `--gc-edge`. Oprócz nich w CSS jest ok. 190 kolorów wpisanych na sztywno (game.css 68, ui-v40.css 68, ui-v39.css 48, dialog-v45.css 5, viewport.css 3), głównie odcienie pergaminu i brązu.

### Plan
1. **Projekt najpierw w artefakcie** (zasada: nowy wygląd do oceny przed wdrożeniem). 2–3 palety ciemnego brązu (np. gorzki kakao, ciemny orzech, węgiel z miedzią), pokazane na tych samych ekranach: gra, Ekwipunek, Postać, Obóz, okno rozmowy, walka. Wybór użytkownika, dopiero potem kod.
2. **Zmienne**: ujednolicić. Dopisać zmienne dla wszystkiego, co dziś jest wpisane na sztywno (tło panelu, tło karty, kafelek ekwipunku, obramowanie, tekst główny i drugorzędny, tło pól, przyciski, zakładki, paski, cienie). Najpierw bez zmiany wyglądu jasnego motywu (te same wartości).
3. **Ciemny motyw**: blok `html.ciemny{...}` z nowymi wartościami zmiennych. Panele ciemne (brąz zamiast pergaminu), tekst jasny (`--onbg`), akcenty bez zmian lub rozjaśnione dla czytelności. Rzadkość (`--rc`) i kolory pasków sprawdzić pod kątem kontrastu.
4. **Elementy rysowane w JS/SVG** (ikony, `Chars39`, kafelki ekwipunku, tła kart): sprawdzić, czy nie mają jasnego tła wpisanego w kodzie (`fill`, `style`). Ikony potraw i przedmiotów muszą dobrze wyglądać na ciemnym tle (obrys lub jaśniejsze tło kafla).
5. **Okno gry** (mapa, postacie): bez zmian, to płaszczyzna z gry. Ewentualnie tylko ramka i HUD.
6. **Kontrast**: tekst na tle co najmniej 4,5:1 (ciemny tekst na jasnym i jasny na ciemnym). Sprawdzić zrzutami.
7. **Przełącznik**: w Opcjach, zapis w `localStorage`, zastosowanie przed pierwszym rysowaniem (mały skrypt w `<head>`, żeby nie było błysku jasnego motywu).

## Kolejność prac (patrz KOLEJKA.md)
1. Projekt ciemnego motywu w artefakcie (Opus).
2. Porządek w zmiennych kolorów, bez zmian wyglądu (Sonnet).
3. Ciemny motyw w grze + przełącznik w Opcjach (Sonnet lub Opus po wybranej palecie).
4. Układ automatyczny pion/poziom z orientacji + przełącznik w Opcjach (Opus).
5. Dopracowanie ekranów poziomych (Mapa, Opcje, sklepy NPC, walka, okno rozmowy) (Opus).
