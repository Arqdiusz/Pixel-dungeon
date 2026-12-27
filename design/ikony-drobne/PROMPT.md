# Ikony drobnych przedmiotów: jeden prompt do Gemini (26.12)

Dołącz do Gemini (wzór stylu): assets/images/eq/kozuszek.png i assets/images/eq/kaftan.png z repo.
Ustawienia: obraz kwadratowy 1:1, pełne 1K (1024×1024 albo większy). Mniejszy odrzucić.
Zapisz jako: ikony_drobne.png

```
Pixel art inventory icon sheet for a medieval Polish village RPG. Match the style of the attached images exactly: detailed hand-crafted pixel art, crisp pixels with no blur, a clean dark brown 1-pixel outline around every object, soft light from the top left, muted earthy colors, slight three-quarter top-down view.

Layout: a square image divided into exactly 6 equal columns and 6 equal rows (36 cells). One object per cell, centered, filling about 70% of its cell, with clear empty space around it. No object may touch or cross into a neighbouring cell. Background: flat solid pure magenta (#FF00FF) everywhere, with no gradient, no ground shadow, no grid lines, no frames, no text, no numbers and no labels. All objects drawn at the same pixel size and in the same style, like one set.

Row 1, left to right: a folded bolt of undyed linen cloth; a rolled brown tanned leather hide tied with a cord; a dark iron ingot bar; a small brass ingot with a golden sheen; a bright polished steel ingot with a cold bluish highlight; a large grey wolf pelt with thick fur.
Row 2: a large curved wolf fang on a leather thong; a folded white sheepskin with a red brand mark burned on it; a thick tapered wooden mill plug with an iron band; a wooden cart axle (a long wooden beam with iron caps on both ends); a wooden cart wheel with spokes and an iron rim; a small leather coin pouch tied with a string.
Row 3: two red apples with a green leaf; a bunch of orange carrots with a small green cabbage; a raw red chunk of meat with a white bone; three brown forest mushrooms (porcini); a small open sack of oats with grains spilling out; a travel ration: bread and cheese wrapped in a cloth.
Row 4: a roasted meat leg, golden brown; dried mushrooms threaded on a string; dried apple slices threaded on a string; a round glass potion flask with a cork, filled with red liquid; the very same flask filled with golden yellow liquid; the very same flask filled with blue liquid.
Row 5: a rolled linen bandage; a folded thick brown woollen horse blanket with a light stripe; a bundle of dried herbs tied with twine; a red ribbon tied in a bow; a rolled parchment letter tied with a string; a folded letter sealed with a red wax seal.
Row 6: a single parchment sheet with handwritten lines; a thick leather-bound book with brass corners; a silver chalice; a simple wooden hunting bow with its string; a shepherd's sling (a small leather pouch with two long cords); a blunt wooden training sword.
```

Siatka (numer = kolejność cięcia, wiersz po wierszu):
1 płótno, 2 skóra, 3 żelazo, 4 mosiądz, 5 stal, 6 futro Basiora
7 kieł Basiora, 8 owcza skóra z piętnem, 9 czop młyński, 10 oś do wozu, 11 koło do wozu, 12 sakiewka Jakuba
13 owoce, 14 warzywa, 15 mięso, 16 grzyby, 17 owies, 18 porcja prowiantu
19 pieczone mięso, 20 suszone grzyby, 21 suszone owoce, 22 mikstura życia, 23 mikstura staminy, 24 mikstura mocy
25 opatrunek, 26 derka, 27 zioła dla łaźni, 28 czerwona wstążka, 29 list/meldunek Radosza, 30 odpowiedź z zamku
31 przepisany wpis, 32 księga szerokiego zamachu, 33 srebrny kielich, 34 łuk myśliwski, 35 proca, 36 miecz treningowy

Po otrzymaniu: wycięcie magenty, podział 6×6, przycięcie do obrysu, podpięcie w grafiki-v61.js (mat, food, potion, quest, opatrunek, rzecz).
