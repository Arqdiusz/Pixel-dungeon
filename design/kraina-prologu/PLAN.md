# Kraina prologu: plan i szkic układu (E0, 22.12.2026)

Szkic: artefakt „Kraina prologu: szkic układu” (https://claude.ai/artifact/KzXE9osjP8DwHHtkD8buD7), lokalnie `szkic.html`. **Kod gry bez zmian.**

Metoda jak przy wsi (pamięć projektu, plan E0–E5): najpierw szkic układu (E0), po akceptacji mapa tekstowa 1:1 do gry (E1). Świat płaski, każda kraina to wyspa o poszarpanym brzegu w pustce, ściana ziemi pod brzegiem. Styl B: teren i drzewa pikselem 4 px w 5–6 odcieniach, cienie pod drzewami, ciepły filtr; kafel 32 px.

## 1. Decyzja Arka: dwie krainy
„Prolog zaczynał się tak, że szliśmy przez dwie krainy. Na początku pierwszej po krótkim spacerze i dialogu napotykaliśmy wilki. A przed przejściem do następnej krainy kupiec i jego wóz. W następnej krainie, tej już przed Brzezinami, napadają nas zbóje z Brunonem.”

| Kraina | Mapa w kodzie | Wymiar | Sceny |
|---|---|---|---|
| 1. Wilczy trakt | `road1` | 56×30 | 1 start, 2 lekcje, 3 wataha (polana, x ≥ 20), 4 po walce, 5 wóz kupca (za mostkiem, x ≥ 44), wyjście na wschód |
| 2. Kamienny zakręt | `road3` | 40×30 | 6 napad Brunona (x ≥ 14), 7 przysięga, 8 łup po zbirach, ucieczka Brunona ścieżką na północ, 9 kopiec pod dębem, wyjście do Brzezin |

Dlaczego `road1` i `road3`: do `road3` odwołują się dziś kopiec (`postacie-v48.js`), linia rodziny (`rodzina-v50.js`) i finał walki (`combat.js`, `world-1.js`). `road2` znika, zapis trzeba przenieść (jak `upgradeState41`).

Wariant „jedna długa plansza” (96×30, obie wyspy sklejone przesmykiem) jest w szkicu do porównania. Niezalecany: z bliska to długi pas bez obrysu wyspy, dużo pustego marszu, większa migracja.

## 2. Różnice względem `design/PROLOG.md` v2 (PR #72)
- **Kolejność**: v2 ma wóz przed wilkami. Arek: wilki, potem wóz tuż przed granicą krainy. Numeracja scen w szkicu jest już nowa (3 wataha, 4 po walce, 5 wóz).
- **Plansze**: v2 zakłada trzy drogi (`road1–3`); teraz dwie krainy.
- Kopiec bez zmian (dąb przy trakcie, `road3`), tylko na łące kilka kroków przed Brzezinami.

## 3. Pliki
- `gen.py`: generator map tekstowych (obrys wyspy z prostokątów, poszarpany brzeg, las, polana, strumień, trakt, rekwizyty). Wypisuje `mapy/*.txt` i `mapy.js`.
- `render.js`: rysowanie mapy tekstowej (rekwizyty: wóz na boku, koło, skrzynie, koń, skały, kłoda, wilcza jama, dąb, kopiec, drogowskaz).
- `stylB-teren.js`: kopia terenu i drzew stylu B ze szkicu wsi (`/mnt/project-files/swiat-wies/stylB.js`).
- `strona.html` + `zloz.py` → `szkic.html` (jedna strona do artefaktu).

Legenda znaków: ` ` pustka, `.` trawa, `=` trakt, `-` ścieżka, `~` woda, `b` mostek, `q` łąka, `f` pole, `T` las, `t` zagajnik, `o` skała, `k` kłoda, `j` wilcza jama, `W` wóz kupca, `c` skrzynia, `w` koło, `h` koń kupca, `D` stary dąb, `K` kopiec (po prologu), `s` drogowskaz.

## 4. Dalej (po akceptacji)
- E1: mapy tekstowe 1:1 do gry: nowe `makeMaps()` dla `road1`/`road3`, teren malowany jak we wsi (`village-v41.js`, `bake()`), przeszkody z tekstu, wyjścia, wyzwalacze scen na nowych pozycjach, migracja zapisu (`road2` → `road1`, kopiec `GRAVE` na nowe pole).
- Kolory przenieść do zmiennych `theme.css` (jasny i ciemny motyw).

## 5. Pytania do Arka
1. Z której strony trakt wchodzi do Brzezin? Propozycja: północnym traktem „do stolicy”; Brunon ucieka na wschód do lasu, gdzie jest jego obóz.
2. Wilki na polanie otoczonej lasem z jamą na północy, czy na otwartej łące?
3. Kopiec na łące przy trakcie tuż przed Brzezinami (łatwo wrócić), czy w głębi krainy 2?
4. Wielkość 56×30 i 40×30 (krótki samouczek), czy większe, z miejscem na zbieranie i polowanie później?
5. Czy po prologu obie krainy zostają dostępne z Brzezin, czy tylko kraina 2 z kopcem?
