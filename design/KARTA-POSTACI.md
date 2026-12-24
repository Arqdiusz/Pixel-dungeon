# Karta postaci: format obrazów i układ okien (22.12.2026)

Projekt bez zmian w kodzie gry. Prototyp: artefakt [Karta postaci: format i prototyp](https://claude.ai/artifact/D3wzwzq6hDj2vEVLvnegL7)
(ekrany: Format i kadr, Karta giermka, Rozmowa, Walka; przełączniki pion/poziom i jasny/ciemny). Zrzuty w `karta-postaci/zrzuty/`.

## 0. Rekomendacja (do zatwierdzenia)

**Każda karta postaci to obraz pionowy 9:16.** Giermek, NPC, wrogowie i zwierzęta mają ten sam kadr i tę samą skalę.

| Co | Wartość |
|---|---|
| Format w Nano Banana | **9:16 pion, jakość 1K** (756×1344 albo 768×1376; 1512×2688 też dobre) |
| Siatka w grze | **216×384 pikseli gry** (1 px gry = ok. 3,5 px obrazu 1K, 7 px obrazu 1512×2688) |
| Linia gruntu | podeszwy, kopyta i łapy na **y = 370** (14 px nad dolną krawędzią) |
| Miara | **giermek: 264 px** od czubka głowy do podeszwy (y 106–370) |
| Zapas u góry | **y 0–24** to samo tło; gra może je uciąć (układ poziomy, karta wroga) |
| Oś postaci | giermek x ≈ 80 (oręż stoi obok przy pniu); NPC, wrogowie i zwierzęta **x = 108** (środek) |
| Zwrot | ¾ w lewo od widza, postać praworęczna: broń w jej prawej ręce (po lewej stronie obrazu), tarcza na lewym ramieniu. Gotowego obrazu nie odbijamy, bo robi się leworęczny |

Formaty 1:1, 4:3 i 16:9 nie są formatami kart. 16:9 i 21:9 zostają tylko dla arkuszy z kilkoma postaciami
w rzędzie (szkic, porównanie skali), a karty i tak z nich wycinamy do 9:16.

## 1. Dlaczego 9:16

- Stojąca postać ma proporcje ok. 1:3. W 9:16 mieści się cała, z oparciem broni albo bronią w ręku, i zostaje tło.
  W 1:1 albo 4:3 połowa obrazu byłaby pustym tłem albo postać wyszłaby mała.
- Dwa zatwierdzone obrazy giermka przed drzewem (PR #74) i plan prologu (PR #73) są już w 9:16; nic nie trzeba przerabiać.
- Na telefonie w pionie karta zajmuje środek okna i zostaje miejsce na sloty po bokach (sprawdzone w prototypie).
  W poziomie karta stoi w lewej kolumnie na pełnej wysokości okna, bez górnych 24 px (też sprawdzone).
- Jeden obraz daje trzy kadry (sekcja 4), więc rozmowa i walka nie potrzebują osobnych portretów.

## 2. Skala (piksele gry na siatce 216×384)

Wysokość = od czubka głowy (albo hełmu) do podeszwy, przy stopach na y = 370. Liczby z arkusza stylu w skali giermka.

| Kto | Wzrost | Ile miejsca nad głową | Uwagi |
|---|---|---|---|
| Giermek (miara) | 264 | do y 106 | chłopak, szczupły |
| Dziewczyna (Jagna) | 255–265 | | jak giermek |
| Dorosły mężczyzna (kowal, ksiądz, zbój) | 280–300 | | |
| Dobromir w hełmie | 334 | do y 36 | wyższy z hełmem |
| Brunon z młotem na ramieniu | 313 (z młotem) | | szeroki, 197 px |
| Dziecko | 190–220 | | |
| Wilk | 140 wysokości (z głową), 197 długości | | prawie cała szerokość karty |
| Dzik | 107 wysokości, 150 długości | | |

Szerokość postaci z bronią najwyżej **200 px**. Zwierzęta dłuższe w skali giermka (koń, niedźwiedź, tur) nie mieszczą się:
dla nich wyjątek, skala ¾, zapisana w opisie karty (sekcja 4), żeby gra wiedziała, że to nie ta sama miara.

## 3. Jak generować (wymagania dla wątków grafik)

**Postać i tło osobno.** Postać na płaskim szarym tle (jak `giermek_bazowy`, ok. #9A9A9A) z wyraźnym ciemnym obrysem
postaci i broni (decyzja Arka z 22.12, róż odpada). Tło osobno: edycja `drzewo_puste` (ta sama linia gruntu, ten sam
horyzont, to samo światło z lewej u góry), bez ludzi i zwierząt. Gra składa kartę z dwóch warstw. Daje to:
jedno tło dla wielu wrogów (las, gościniec, karczma), efekty w walce (błysk przy trafieniu, zanikanie), odbicie
lustrzane, ikonki i popiersia bez tła.

Giermek zostaje przy metodzie z PR #74: warstwy na siatce 240×320 z `giermek_bazowy`, wklejane 1:1 do karty 216×384
(stopy na y = 370, oś x ≈ 80).

Skrypt cięcia sprowadza każdy obraz postaci do siatki gry, mierzy wysokość i skaluje do wzrostu z sekcji 2, stawia
stopy na y = 370, oś na x = 108 i zapisuje opis karty. Dzięki temu prompt nie musi trafić co do piksela; ważne,
żeby postać była cała, stała prosto i miała podobną gęstość pikseli jak arkusz stylu.

Gęstość pikseli: postać musi mieć w obrazie ok. **3 px obrazu na piksel gry albo więcej**. Przy 1K oznacza to
**jedną postać na obraz 9:16**. Rząd 4 postaci w 16:9 daje w 1K tylko ok. 1,6 px na piksel gry, za mało; rząd ma sens
w 2K albo jako szkic do oceny wyglądu.

Zdanie do doklejenia na końcu promptu na postać (po angielsku, jak reszta promptów):

> Portrait 9:16 image. One character, full body, standing upright, the whole figure visible from the top of the head (and weapon) to the soles, feet near the bottom edge. Turned three-quarters to the viewer's left. Right-handed: any weapon is in the character's own right hand, on the LEFT side of the image; any shield is on the left arm, on the RIGHT side of the image. Flat plain gray background (#9A9A9A), no ground, no shadow, no other objects. A clear, continuous dark outline around the character and the weapon. The same pixel-art style and pixel size as the style sheet, light from the upper left, hard pixel edges, no anti-aliasing.

Zdanie do promptu na tło:

> Edit this image (drzewo_puste). Replace the tree with [MIEJSCE]. Keep the 9:16 canvas, the same ground band at the bottom, the same horizon height, the same pixel size and the same light from the upper left. No people, no animals.

## 4. Trzy kadry z jednego obrazu

| Kadr | Wycinek (px gry) | Gdzie |
|---|---|---|
| Cała karta | 216×384; w poziomie i w karcie wroga 216×354 (bez y 0–24) | karta giermka z EQ, karta NPC, karta wroga |
| Popiersie | 96×112 wokół głowy | okno rozmowy (w miejsce obecnego portretu 96 px) |
| Twarz | 36×36 wokół głowy | ikonki zagrożeń w walce (`#threatTabs`), dziennik zadań |

Opis karty (jeden na postać, zapisuje go skrypt cięcia): `{ "glowa": [x, y], "os": x, "wzrost": px, "skala": 1 }`.
Kadry popiersia i twarzy liczy z niego gra, bez osobnych obrazów. W prototypie środek głowy giermka to (81, 131).

Mini ludzik na mapie zostaje osobno, z kodu (generator chibi).

## 5. Układ okien (sprawdzone w prototypie)

### Karta giermka: zakładki Postać i Ekwipunek (poprawka po uwagach Arka, 22.12 13:00)
- **Postać** ma ten sam układ co karta wroga w walce, żeby szczegóły się nie rozjeżdżały: tarcza z poziomem, imię,
  paski (Życie, Stamina, Chaber), karta giermka przed drzewem (bez górnych 24 px) obok pięciu pól (Siła, Koncentracja,
  Parowanie, Regeneracja staminy, Pancerz), pod spodem Ataki. Jest rozwinięta: Cechy (baza, ekwipunek, chwilowe, razem),
  Biegłość w rodzinach broni (0–5), Sława, Pas i talizmany. Treść przewija się z **własnym, zawsze widocznym paskiem
  po prawej** (ramka `--frame` na tle `--parch2`, można go przeciągać i klikać), bo na telefonie systemowy pasek jest niewidoczny.
  W poziomie: karta, pola, a w trzeciej kolumnie przewijane paski, ataki i reszta.
- **Ekwipunek** pokazuje **wygaszonego, ubranego giermka** (warstwa `baza-tunika`, odcień szarości, przezroczystość ok. 40%,
  w ciemnym motywie rozjaśniony) bez drzewa. Sloty leżą na częściach ciała: **Głowa** na głowie, **Tors** na piersi,
  **Tarcza** przy lewym ramieniu, **Podręczna** przy biodrze, **Broń** przy prawej dłoni, **Rękawice** przy lewej dłoni,
  **Buty** na stopach. Pusty slot jest przerywany i półprzezroczysty (widać ciało pod nim), pełny ma ikonę rzeczy.
  Pod postacią **Pas** (3 fiolki, 3 talizmany) i **Sakwa**. W poziomie postać po lewej, Pas i Sakwa po prawej.
- **Poziom rzeczy** to tylko kolor ramki slotu i mały kwadrat z numerem, bez poświaty: 0 cudzy szara (`--rar0`),
  1 zielona (`--rar1`), 2 niebieska (`--rar2`), 3 żółta (`--rar4`), unikat fioletowa (`--rar3`). Grafika się nie zmienia.
- Dotknięcie slotu otwiera arkusz u dołu okna: duża ikona, nazwa z poziomem, opis, przy broni zmiana oręża.
  Przy broni dwuręcznej slot tarczy jest wyszarzony („zajęta”), a tarcza znika z karty.
- Ikony to wycinki rzeczy bez tła (w prototypie: miecz z `ikona-miecz.png`, tarcza i topór wycięte z obrazów przy drzewie,
  tunika i buty z `baza-tunika`). Ostateczne ikony powstaną z warstw rzeczy.

### Karta NPC w rozmowie (na razie bez zmian w grze, Arek przerobi rozmowy później)
- Okno rozmowy zostaje jak dziś (pas na dole), portret 96 px zastępuje **popiersie 96×112** z karty NPC
  (w poziomie skala 1,15). Napis „karta” w rogu: dotknięcie otwiera pełną kartę NPC (obraz 9:16 + miejsce na relację,
  zadania, usługi).
- W poziomie odpowiedzi w dwóch kolumnach, żeby pas nie urósł.

### Karta wroga w walce
- Układ jak dzisiejsza karta v38: tarcza z poziomem, imię, paski, obraz po lewej, cztery pola po prawej, ataki pod spodem
  (w poziomie ataki w trzeciej kolumnie). Obraz = karta bez górnych 24 px, skala 0,88 w pionie i 0,8 w poziomie.
- Ikonki w `#threatTabs` = kadr twarzy 36×36.

## 6. Co z tego wynika dla otwartych planów grafik

- **PR #74 (giermek przed drzewem):** zgodny. Dopisać liczby z sekcji 0 (linia gruntu 370, wzrost 264, oś 80).
- **PR #73 (prolog: Dobromir, wilki, kupiec):** format 9:16 zgodny. Zmienić „postać wstawiona w tło” na postać osobno
  na szarym + tło osobno (sekcja 3), dopisać skalę: Dobromir ok. 334 z hełmem, wilki 140 wysokości, Basior większy (propozycja
  ok. 160), kupiec 280–300. Wóz kupca to tło albo osobna warstwa, nie część postaci.
- **PR #75 (wrogowie):** zmienić „połowę szczegółu” (150 px, komórki 160×200) na pełną skalę giermka i karty 9:16.
  Przy kartach wroga obok karty giermka różna wielkość piksela byłaby od razu widoczna. G1 (czwórka w 16:9) zostaje
  jako szkic do oceny wyglądu, a karty powstają pojedynczo w 9:16 (albo rząd w 2K).

## 7. Wnioski z testu

- Sprawdzone ekrany: Karta giermka, Rozmowa, Karta NPC, Walka (Brunon, wilk, dzik), każdy w pionie 420×860
  i w poziomie 900×420, w jasnym i ciemnym motywie. Bez błędów w konsoli.
- Siatka 216×384 przy skali 0,8–1,4 wygląda ostro z `image-rendering: pixelated`.
- W poziomie nie mieści się pełne 384 px z nagłówkiem, stąd reguła zapasu y 0–24. Dobromir w hełmie (czubek y 36)
  nadal się mieści.
- Wilk ma 197 px długości, czyli prawie całą kartę; większe zwierzęta potrzebują wyjątku ze skalą ¾.
- Popiersie 96×112 ma tę samą wielkość co dzisiejszy portret w rozmowie, więc okno rozmowy nie musi się zmieniać.

## 8. Pytania do Arka

1. Czy zatwierdzasz 9:16 i liczby z sekcji 0 jako stały format wszystkich kart?
2. Wrogowie w pełnej skali giermka (więcej obrazów, każdy osobno) zamiast połowy szczegółu z PR #75?
3. Postać i tło osobno (tło wspólne dla wielu wrogów) czy jeden obraz z tłem na każdą postać?
4. Giermek przy osi x ≈ 80 (oręż obok), reszta na środku. Pasuje?
