# Kraina prologu: plan i szkic układu (E0, 22.12.2026)

Szkic: artefakt „Kraina prologu: szkic układu” (https://claude.ai/artifact/KzXE9osjP8DwHHtkD8buD7), lokalnie `szkic.html`. **Kod gry bez zmian.**

Metoda jak przy wsi (pamięć projektu, plan E0–E5): najpierw szkic układu (E0), po akceptacji mapa tekstowa 1:1 do gry (E1). Świat płaski, każda kraina to wyspa o poszarpanym brzegu w pustce, ściana ziemi pod brzegiem. Styl B: teren i drzewa pikselem 4 px w 5–6 odcieniach, cienie pod drzewami, ciepły filtr; kafel 32 px.

## 1. Decyzja Arka: dwie krainy
„Prolog zaczynał się tak, że szliśmy przez dwie krainy. Na początku pierwszej po krótkim spacerze i dialogu napotykaliśmy wilki. A przed przejściem do następnej krainy kupiec i jego wóz. W następnej krainie, tej już przed Brzezinami, napadają nas zbóje z Brunonem.”

| Kraina | Mapa w kodzie | Wymiar | Sceny |
|---|---|---|---|
| 1. Wilczy trakt | `road1` | 56×30 | 1 start, 2 lekcje, 3 wataha (polana pod wilczą jamą, x ≥ 20), basior ucieka do jamy, 4 po walce, 5 wóz kupca (za mostkiem, x ≥ 44), wyjście na wschód |
| 2. Kamienny zakręt | `road3` | 48×34 | 6 napad Brunona (x ≥ 14), 7 przysięga, 8 łup po zbirach i 9 kopiec pod starym dębem, wszystko na jednym zakręcie; ścieżka na północ do obozu Brunona; wyjście na wschód do Brzezin |

Dlaczego `road1` i `road3`: do `road3` odwołują się dziś kopiec (`postacie-v48.js`), linia rodziny (`rodzina-v50.js`) i finał walki (`combat.js`, `world-1.js`). `road2` znika, zapis trzeba przenieść (jak `upgradeState41`).

### Ustalenia Arka (22.12, 20:09)
- Dwie krainy. **Brzeziny na wschód od krainy 2**: trakt wchodzi do wsi od zachodu. Młyn przenosimy na wschód wsi, na miejsce dawnego lasu Brunona (zmiana w szkicu wsi, `swiat-wies`).
- **Brunon z bandą na północ od krainy 2**: ścieżka od rozstajów do jego obozu (osobna mapa później).
- **Wilcza jama na północy krainy 1.** Basior rani Dobromira i **ucieka** do jamy. Wraca w zadaniu kupca (dostawy stoją przez Brunona i watahę); jego trofeum to jeden z pierwszych talizmanów.
- Napad, przysięga i wybór łupu dzieją się prawie jednocześnie, więc **dąb i kopiec stoją przy zasadzce**.
- **Mapy zostają w świecie po prologu**: lasy, brzezina, łąki i oczko wodne na polowanie i zbieranie.
- **Kamień milowy na każdej mapie** (`M`) pod przyszłą szybką podróż: kraina 1 przy starcie, kraina 2 na rozstajach.
- **Pod każdą ścianą brzegu przepaść.** Wcięcie, pod którym po chwili znowu jest ląd, wygląda jak uskok, a świat jest płaski. `gen.py` (`cliffs()`) zasypuje każde wcięcie płytsze niż 4 kafle. To samo trzeba zrobić w generatorze wsi.

## 2. Różnice względem `design/PROLOG.md` v2 (PR #72)
- **Kolejność**: v2 ma wóz przed wilkami. Arek: wilki, potem wóz tuż przed granicą krainy. Numeracja scen w szkicu jest już nowa (3 wataha, 4 po walce, 5 wóz).
- **Plansze**: v2 zakłada trzy drogi (`road1–3`); teraz dwie krainy.
- **Szef watahy**: v2 każe go zabić; teraz ucieka (zadanie kupca, talizman).
- **Kopiec**: v2 ma osobną scenę dalej na trakcie; teraz dąb i kopiec są w miejscu napadu, sceny 6–9 bez przechodzenia.

## 3. Pliki
- `gen.py`: generator map tekstowych (obrys wyspy z prostokątów, poszarpany brzeg z przepaścią, las, polana, strumień, trakt, rekwizyty). Wypisuje `mapy/plansza1.txt`, `plansza2.txt`, `mapy.js` (oraz `dlugi.txt`, odrzucony wariant jednej długiej planszy).
- `render.js`: rysowanie mapy tekstowej (rekwizyty: wóz na boku, koło, skrzynie, koń, skały, kłoda, wilcza jama, dąb, kopiec, drogowskaz, kamień milowy).
- `stylB-teren.js`: kopia terenu i drzew stylu B ze szkicu wsi (`/mnt/project-files/swiat-wies/stylB.js`).
- `strona.html` + `zloz.py` → `szkic.html` (jedna strona do artefaktu).

Legenda znaków: ` ` pustka, `.` trawa, `=` trakt, `-` ścieżka, `~` woda, `b` mostek, `q` łąka, `f` pole, `T` las, `t` zagajnik, `o` skała, `k` kłoda, `j` wilcza jama, `W` wóz kupca, `c` skrzynia, `w` koło, `h` koń kupca, `D` stary dąb, `K` kopiec (po prologu), `s` drogowskaz, `M` kamień milowy.

## 4. Dalej (po akceptacji)
- E1: mapy tekstowe 1:1 do gry: nowe `makeMaps()` dla `road1`/`road3`, teren malowany jak we wsi (`village-v41.js`, `bake()`), przeszkody z tekstu, wyjścia, wyzwalacze scen na nowych pozycjach, migracja zapisu (`road2` → `road1`, kopiec `GRAVE` na nowe pole).
- Kolory przenieść do zmiennych `theme.css` (jasny i ciemny motyw).

## 5. Pytania do Arka
Brak; wszystkie z pierwszej wersji szkicu rozstrzygnięte 22.12 (sekcja 1).
