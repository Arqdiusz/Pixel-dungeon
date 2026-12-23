# Wrogowie: grafiki zbójów i Brunona na start gry (22.12.2026)

Plan grafik przeciwników z prologu i pierwszych lasów, gotowe prompty i sposób cięcia. **Kod gry bez zmian.**
Podstawa: `design/OREZ.md` (PR #71, sekcje 1.4, 4, 6.5), `design/PROLOG.md` (PR #72), `docs/POSTACIE.md` (rozdz. 4–5),
`design/giermek/USTALENIA.md` (metoda Nano Banana → warstwy; dla wrogów zamiast różu szare tło, decyzja Arka 22.12).

Podział pracy: Arek generuje obrazy w Nano Banana/Gemini według promptów z tego pliku i wgrywa wyniki, Claude tnie, składa i ocenia.
Grafiki giermka, Dobromira, kupca i **wilków prologu (z Basiorem)** prowadzą osobne wątki (`design/prolog-grafiki/PLAN.md`, PR #73); tutaj są zbóje i Brunon.

---

## 0. Ustalenia Arka (22.12), na których stoi ten plan

**Referencje stylu (Arek, 22.12, 11:20)**, ważniejsze niż wszystko inne w tym pliku:
- **Arkusz stylu** `wzory/styl.jpg`: sześć postaci z historii w jednym rzędzie (giermek, Dobromir, dziewczyna, osiłek z młotem = Brunon, wilk, dzik). To jest kierunek stylu dla wszystkich postaci i wrogów: ta sama wielkość piksela, cieniowanie, ciemny obrys, proporcje, kolory.
- **Giermek bazowy** (w gaciach), z którego robimy wszystkie wersje giermka; **drzewo** jako tło karty giermka i giermek przed drzewem z orężem. To dotyczy wątku grafik giermka, tutaj tylko jako wzór skali.
- **NPC** mają własne karty z własnym tłem i mogą trzymać narzędzia albo broń. **Wrogowie obowiązkowo trzymają broń w rękach.**
- Arek generuje w Nano Banana 3 w jakości **1K** (np. pion 9:16 to 756×1344 px).

1. Wrogowie mają grafiki **z bronią w ręku** (obowiązkowo), w **paczkach po 20–30 postaci** jednego rodzaju zbója z jednym orężem. Gra losuje z paczki jedną postać.
2. Broń na wrogu ma tylko **przypominać** grafikę EQ. W łupie pokazuje się już nasza grafika EQ.
3. Wszyscy chodzą w **podobnych strojach** (XII–XIV w., coś jak Polska). Typ wroga rozpoznaje się po **broni, tarczy i nakryciu głowy**.
4. Zbóje to leśni rabusie i złodzieje, **nie barbarzyńcy**.
5. Po walce ze zbirami w prologu giermek **wybiera broń i zbroję po zbirach**, jak startowego stworka w grach z Pokemonami. To mają być **najniższe rangi** w hierarchii: szmaty, nic porządnego.
6. Kobiety ok. 20% w paczkach P1–P9, osobna banda kobieca P12.

---

## 1. Zestawy startowe: „czwórka Brunona”

Gracz wybiera po prologu **jeden zestaw: broń i tułów jednego zbója**. Każdy zestaw nosi w prologu jeden pomocnik Brunona,
więc gracz wybiera to, co przed chwilą widział na wrogu. Ci sami czterej są potem pierwszym, wzorcowym modelem swoich paczek (P1, P3, P4),
więc w lesie spotyka się „takich samych” zbójów i z ich łupu wypada to samo.

| # | Zbój (przezwisko robocze) | Broń (`OREZ.md`) | Tułów, ranga 0 | Głowa (tylko wygląd) | Charakter zestawu | Paczka |
|---|---|---|---|---|---|---|
| Z1 | **Kołek** | Pałka okuta (obuchowe, 2–5, bez wymogu) | **Kożuszek**: baranica bez rękawów na brudnej koszuli | goła, rozczochrana | najprostszy i wytrzymały: trochę życia, zero zręczności | P1a |
| Z2 | **Pniak** | Siekiera (topory, 3–6, S 4) | **Fartuch drwala**: ciężki skórzany fartuch na piersi i brzuchu, rękawy podwinięte | łysy | siła: najmocniej bije i trochę chroni, męczy (STA) | P1b |
| Z3 | **Szczurek** | Kord (krótkie, 2–5, K 4, szybka) | **Kaftan**: skórzany, sznurowany z przodu, na łatanej lnianej koszuli (= `EQ_kaftan` giermka) | filcowa czapka | zręczność: lekki, tani w STA, trochę uniku | P3 |
| Z4 | **Długi** | Włócznia (drzewcowe, 3–6, S 5, zasięg 2) | **Przeszywanica wytarta**: postrzępiona, przewiązana sznurem (= `EQ_przeszywanica` giermka) | lniany czepiec | obrona: zastaw i dystans, wolniejszy | P4 |

Liczby broni są z `OREZ.md`. Tułowia rangi 0 dają niewiele (wstępnie: kożuszek +życie, fartuch +mały pancerz i −STA, kaftan +unik, przeszywanica +zastaw);
dokładne wartości przy wdrożeniu, razem z `PROLOG.md` krok 3. Wszystko z czwórki jest **cudze** (poziom 0, −20%, szara poświata), dopasowanie u Gniewosza.

**Ranga a poziom.** Żeby nie mieszać pojęć: *ranga* to miejsce przedmiotu w hierarchii (szmaty → tunika i skórznia → przeszywanica porządna → kolczuga → półpłyta → płyta),
*poziom* 0–3 to dopasowanie u rzemieślnika (`OREZ.md` 1.4). Czwórka Brunona to **ranga 0, poziom 0**: najgorsze, co może być.
Łatana tunika giermka z prologu też jest rangą 0.

**Skutek dla prologu** (do wątku prologu, `PROLOG.md` pytanie 2): z Brunonem idzie tych czterech zamiast dwóch Zbójców kościelnych.
Bełt z zasadzki może puścić kusznik, który ucieka i nie walczy (P7 później, teraz bez grafiki).
Zbójcy kościelni z buławami zostają w obozie Brunona w lesie (paczka P2).

**Skutek dla grafik giermka** (do wątku grafik giermka): po akceptacji czwórki trzeba wygenerować giermka w czterech tułowiach rangi 0
i cztery bronie na karcie (pałka, siekiera, kord, włócznia). Wzorem wyglądu są postacie Z1–Z4 z tej paczki.

---

## 2. Kolejność paczek na start gry

| Krok | Co | Ile obrazów | Gdzie w grze | Uwagi |
|---|---|---|---|---|
| **G1** | **Banda Brunona na jednej karcie**: czwórka Z1–Z4, Zbójca kościelny, Brunon | 1 obraz (6 postaci w rzędzie) | prolog, obóz w lesie | najpierw: ustala wygląd całej bandy i skalę |
| G2 | **Brunon Żelazny** | 1 obraz | prolog, obóz w lesie | edycja grafiki Arka (`wzory/brunon.png`) |
| — | Wilki prologu i Basior | — | prolog, road2 | w PR #73 (`design/prolog-grafiki/`), nie tutaj |
| G4 | **P1a Pałkarze** (jak Kołek) | 2 arkusze × 6 = 12 | las, napad na obóz | wzór: Kołek z G1 |
| G5 | **P1b Siekiernicy** (jak Pniak) | 2 arkusze × 6 = 12 | las, napad na obóz | wzór: Pniak z G1 |
| G6 | **P2 Zbójcy kościelni** (buława, kaptur mnisi albo tonsura) | 4 arkusze = 24, wybieramy 20 | obóz Brunona | jak w `OREZ.md` |
| G7 | P3 Oskrzydlający (kord + puklerz, jak Szczurek) | 4 arkusze | pierwsze lasy | |
| G8 | P4 Włócznicy (włócznia + tarcza okrągła, jak Długi) | 4 arkusze | pierwsze lasy | |

Paczki P5–P12 bez zmian względem `OREZ.md` 6.5, po G8. Postacie nazwane (Brunon, komtur, Tatar) zawsze pojedynczo.

P1 z `OREZ.md` (24 sztuki, pałka i siekiera) dzielę na **P1a i P1b po 12**, bo każdy arkusz ma mieć **jedną broń i jeden tułów**:
generator lepiej trzyma jedną rzecz powtórzoną sześć razy niż mieszankę. Na start gry 12 + 12 wystarczy; gdy będzie mało, dogenerujemy.

---

## 3. Wspólne zasady obrazów

1. **Tło: płaskie, jednolite szare, jak w arkuszu stylu (ok. #9A9A9A)**, bez ziemi, cieni i napisów. Decyzja Arka 22.12: **róż odpada**, bo po wycięciu na krawędziach zostają różowe przebicia, widoczne przy nakładaniu; szara obwódka znika na każdym tle.
   Warunek: **wyraźnie ciemny obrys** wokół całej postaci, ubrania i broni (zwłaszcza metalowe ostrza i groty, które na szarym tle mogą się zlewać). Żadna część stroju ani broni nie może mieć dokładnie koloru tła.
2. **Styl z arkusza stylu** (`wzory/styl.jpg`, zawsze pierwszy załącznik). **Poza jak giermek w pozie A** (`design/giermek/zrodla/tunika-miecz.jpg`, drugi załącznik): ¾ w prawo, broń w ręce po lewej stronie obrazu, ręka opuszczona przy biodrze, broń w dół i do przodu.
   Włócznia: pionowo, tylec na ziemi przy stopie, grot u góry. **Kierunek (Arek 23.12, propozycja Claude):** wrogowie i NPC patrzą w gotowej grze **w lewo**, w stronę giermka. Generujemy dalej w prawo (jak wszystkie referencje), a obraz odbija kod gry albo skrypt cięcia. Skutek: broń jest wtedy w lewej ręce. Podgląd: plik projektu `wrogowie/banda_brunona_w_lewo.jpg`.
3. **Skala**: wszyscy w jednym obrazie w tej samej skali, stopy na jednej linii, tak jak w arkuszu stylu. Wrogowie mają **ok. połowę szczegółu karty giermka**: postać ok. 150 px natywnie (giermek ok. 280 px). Na karcie wroga i w oknie walki to wystarcza.
   Gdyby Arek chciał wrogów w tej samej szczegółowości co giermek, trzeba by robić 2 postacie na obraz (3 razy więcej obrazów).
4. **Format jak arkusz stylu: postacie w jednym rzędzie**, stopy na jednej linii. Paczka 6 postaci = poziomo 21:9; rząd 4 postaci = poziomo 16:9; pojedyncza postać = pionowo 3:4. W jakości 1K postać w rzędzie ma ok. 400–450 px wysokości, czyli ok. 3 px obrazu na piksel gry; to wystarcza do zejścia do 150 px natywnie.
5. **Strój**: XIII w., biedota, stonowane kolory (brąz, szarość, zgaszona zieleń, niebielony len, spłowiały błękit). Bez metalowych zbroi, hełmów i peleryn, chyba że paczka mówi inaczej.
6. **Jedno stałe zdanie o broni** w każdym arkuszu paczki (sekcja 4), żeby broń była ta sama.
7. **Kobiety**: w każdym arkuszu P1–P9 jedna z sześciu jest kobietą (w tym samym stroju i z tą samą bronią). Czwórka Brunona i Brunon: sami mężczyźni.
8. Każdy arkusz w **nowej rozmowie** z generatorem (inaczej powtarza twarze), z tymi samymi załącznikami.

---

## 4. Prompty

Wszystkie po angielsku. Każdy prompt zaczyna się linią **„Dołącz do Gemini: …”** ze stałymi nazwami plików referencyjnych, w tej kolejności, w jakiej prompt o nich mówi (pierwszy, drugi, trzeci załącznik). Arek trzyma te pliki na swoim Dysku Google pod tymi nazwami i dodaje je z Dysku w aplikacji Gemini.

**Spis stałych nazw referencji** (nazwa na Dysku = nazwa pliku w plikach projektu, folder `wrogowie/`):

| Nazwa | Co to | Źródło w repo |
|---|---|---|
| `arkusz_stylu` | 6 postaci z historii w jednym rzędzie, kierunek stylu | `design/wrogowie/wzory/styl.jpg` |
| `wzor_giermek_miecz` | stary giermek w tunice z mieczem, poza A (paczki G4–G8; po G1 zamienię na wycięte postacie z G1) | `design/giermek/zrodla/tunika-miecz.jpg` |
| `wzor_brunon` | Brunon wycięty z arkusza stylu | `design/wrogowie/wzory/brunon.png` |
| `giermek_tunika` | nowy wzór giermka (23.12, doroślejszy) | `design/giermek/karta/zrodla/giermek_tunika.png` |
| `EQ_przeszywanica`, `EQ_kaftan` | rzeczy giermka bez postaci (ikony EQ) | `design/giermek/karta/zrodla/` |
| `zboj_kolek`, `zboj_pniak`, `zboj_szczurek`, `zboj_dlugi` | wycięci zbóje z G1 (powstaną po G1) | `design/wrogowie/czworka/` |

Nowa referencja dostaje nazwę małymi literami, bez polskich znaków, słowa łączone podkreślnikiem, i trafia do tego spisu.

### G1. Banda Brunona na jednej karcie (format 21:9)

Prośba Arka (23.12): wszyscy zbóje naraz, na jednej karcie. Jeden rząd sześciu: czwórka (Z1–Z4), Zbójca kościelny i Brunon. Dzięki temu wszyscy mają tę samą skalę i styl, a Brunon wychodzi większy od reszty w tym samym obrazie.
Tułowia Szczurka i Długiego są **dokładnie** tymi rzeczami, które giermek już ma na karcie (wątek giermka, `design/giermek/karta/`), więc gracz po walce wybiera to samo, co widział na zbóju.

Dołącz do Gemini (w tej kolejności): `arkusz_stylu`, `giermek_tunika`, `EQ_przeszywanica`, `EQ_kaftan`

```
Pixel-art lineup of six members of one robber gang on a flat, solid, uniform medium-grey background (the same grey as in the first attached image) with nothing else on it. Six full-body men standing in one row, evenly spaced, not overlapping, all at the same scale, feet on the same horizontal line, like the row of characters in the first attached image. Use the first attached image (a row of six characters: a squire, a knight, a girl, a brute with a hammer, a wolf and a boar) and the second attached image (a young man in a blue tunic) as the reference for the art style: the same pixel size, proportions, face style, shading, colors and dark outline, as if these six robbers belonged to the same picture. Every man holds his weapon in his hands; nobody is empty-handed. Unless said otherwise, each stands like the young man in the second image, body turned slightly to the right (three-quarter view), feet slightly apart, with the weapon held in the hand on the LEFT side of the image, the arm hanging naturally at the hip, the weapon pointing down and forward. Setting: Central Europe, 13th century, poor forest robbers. They look rough, unwashed and poor, with patched, worn clothes in muted colors (brown, dull green, undyed linen), dark trousers and worn leather boots. No metal armor, no helmets, no shields, no capes, no cloaks.
From left to right:
1. A broad, bearded man in his forties, bare head with messy dark hair, wearing a worn, sleeveless sheepskin vest with dirty woolly fleece on the outside, over a brown wool shirt with long sleeves, tied with a leather strap. Weapon: a heavy wooden club about as long as his arm, thicker at the striking end, bound with two iron bands.
2. A tall, strong bald man in his thirties with a thick moustache, linen shirt sleeves rolled up to the elbows, wearing a heavy brown leather woodcutter's apron that covers the chest and belly, tied at the neck and waist. Weapon: a one-handed woodcutter's axe about as long as his arm, with a wooden handle and a plain iron head.
3. A thin, wiry young man with a sly face and a small brown felt cap, wearing exactly the clothing shown in the fourth attached image: a brown leather jerkin laced at the front, over a patched off-white linen shirt with long sleeves, with a leather belt. Weapon: a kord, a short single-edged chopping sword about as long as his arm, with a straight or very slightly curved blade, a small crossguard and a knife-like grip made of two wooden plates riveted to the tang.
4. A lanky man in his fifties with grey stubble and a plain linen coif tied under the chin, wearing exactly the clothing shown in the third attached image: a worn, frayed, off-white quilted padded coat with vertical stitching and small tears, tied with a rope belt. Weapon: a simple spear about one third taller than him, held upright in his hand, the butt resting on the ground next to his foot, a plain iron leaf-shaped spearhead at the top.
5. A gaunt, mean-looking man in his thirties in a long, dirty, dark brown monk-like wool robe with a rope belt and the hood pulled up over his head, a church robber. Weapon: a one-handed mace about as long as his arm: a wooden handle with an iron head covered in short square spikes.
6. The gang leader, Brunon: a huge, heavy, bald brute, a head taller and much wider than the others, a broad flat face with a squint and a crooked nose, wearing a sleeveless dark leather vest reinforced with iron plates over the chest, a wide leather belt, brown trousers and boots, bare muscular arms with leather wrist straps. He holds with both hands a huge two-handed maul with a long dark wooden haft and a massive head of black, rough-forged iron, resting on his shoulder, exactly like the brute with the hammer in the first attached image.
Every character, every piece of clothing and every weapon has a clear, continuous, dark outline (dark brown or near-black, one pixel thick) that separates it from the grey background; metal blades, spikes and spearheads also get this dark outline, so they never blend into the background. No part of a character or weapon is the same color as the background. No text, no labels, no ground, no shadows on the background. Hard pixel edges, no anti-aliasing, no blur.
```

### G2. Brunon Żelazny osobno, większy (format 3:4, tylko jeśli Brunon z G1 nie wystarczy)

Dołącz do Gemini: `wzor_brunon`

```
Edit this image. Keep the character EXACTLY the same: same bald head, same face with the squint and the crooked nose, same body, same clothes (dark leather and iron vest, wide belt, brown trousers, boots), same pixel-art style, same pixel size, same pose with the hammer resting on his shoulder. Only change: make the hammer a huge two-handed maul with a long dark wooden haft and a massive head of black, rough-forged iron (the only one like it in the world, it must look heavy and dangerous). Show his full body, nothing cut off at the edges. Keep the flat, uniform medium-grey background. Make sure the whole character and the maul have a clear, continuous, dark outline that separates them from the grey background. No shadows, no ground, no text. Hard pixel edges, no anti-aliasing, no blur.
```

### G4–G8. Arkusze paczek (format 21:9)

Każda paczka ma **swój pełny prompt do skopiowania** (prośba Arka: nic nie zamieniać ręcznie). Każdy kolejny arkusz tej samej paczki = **ten sam prompt w nowej rozmowie** z Gemini, z tymi samymi załącznikami.

#### G4. P1a Pałkarze (2 arkusze po 6)

Dołącz do Gemini: `arkusz_stylu`, `wzor_giermek_miecz`, `zboj_kolek`

```
Pixel-art character sheet on a flat, solid, uniform medium-grey background (the same grey as in the first attached image) with nothing else on it. Six full-body characters standing in one row, evenly spaced, not overlapping, all at the same scale, feet on the same horizontal line. Use the first attached image (a row of six characters) as the reference for the art style: the same pixel size, proportions, shading, colors and dark outline. Use the second attached image (a squire holding a sword) as the reference for the pose. Use the third attached image as the model for the clothes and the weapon: all six are members of the same gang and look like him, but they are different people. Every character has the same pose as the squire: standing, body turned slightly to the right (three-quarter view), feet slightly apart, the weapon held in the hand on the LEFT side of the image, the arm hanging naturally at the hip. Setting: Central Europe, 13th century, poor forest robbers. Clothes for all six: a sleeveless sheepskin vest with the woolly fleece visible at the edges, over a dirty linen shirt with long sleeves, dark trousers, worn leather boots. Weapon for all six: a short, heavy wooden club bound with two iron bands, the thick end pointing down and forward. Head: half of them bare-headed with messy hair, half with a brown wool hood pulled up. Vary only: age (18 to 60), body build (thin, stocky, fat, tall, short), face, hair, beard, skin tone, and the color and wear of the clothes. One of the six is a woman with the same clothes and weapon. No metal armor, no helmets, no capes. Every character, every piece of clothing and every weapon has a clear, continuous, dark outline (dark brown or near-black, one pixel thick) that separates it from the grey background; metal blades and spearheads also get this dark outline, so they never blend into the background. No part of a character or weapon is the same color as the background. No text, no labels, no ground, no shadows on the background. Hard pixel edges, no anti-aliasing, no blur.
```

#### G5. P1b Siekiernicy (2 arkusze po 6)

Dołącz do Gemini: `arkusz_stylu`, `wzor_giermek_miecz`, `zboj_pniak`

```
Pixel-art character sheet on a flat, solid, uniform medium-grey background (the same grey as in the first attached image) with nothing else on it. Six full-body characters standing in one row, evenly spaced, not overlapping, all at the same scale, feet on the same horizontal line. Use the first attached image (a row of six characters) as the reference for the art style: the same pixel size, proportions, shading, colors and dark outline. Use the second attached image (a squire holding a sword) as the reference for the pose. Use the third attached image as the model for the clothes and the weapon: all six are members of the same gang and look like him, but they are different people. Every character has the same pose as the squire: standing, body turned slightly to the right (three-quarter view), feet slightly apart, the weapon held in the hand on the LEFT side of the image, the arm hanging naturally at the hip. Setting: Central Europe, 13th century, poor forest robbers. Clothes for all six: a heavy brown leather woodcutter's apron covering the chest and belly over a linen shirt with sleeves rolled up, dark trousers, worn leather boots. Weapon for all six: a one-handed woodcutter's axe with a short wooden handle and a plain iron head, the head pointing down and forward. Head: half of them bare-headed, half with a brown wool hood pulled up. Vary only: age (18 to 60), body build (thin, stocky, fat, tall, short), face, hair, beard, skin tone, and the color and wear of the clothes. One of the six is a woman with the same clothes and weapon. No metal armor, no helmets, no capes. Every character, every piece of clothing and every weapon has a clear, continuous, dark outline (dark brown or near-black, one pixel thick) that separates it from the grey background; metal blades and spearheads also get this dark outline, so they never blend into the background. No part of a character or weapon is the same color as the background. No text, no labels, no ground, no shadows on the background. Hard pixel edges, no anti-aliasing, no blur.
```

#### G6. P2 Zbójcy kościelni (4 arkusze po 6)

Dołącz do Gemini: `arkusz_stylu`, `wzor_giermek_miecz`

```
Pixel-art character sheet on a flat, solid, uniform medium-grey background (the same grey as in the first attached image) with nothing else on it. Six full-body characters standing in one row, evenly spaced, not overlapping, all at the same scale, feet on the same horizontal line. Use the first attached image (a row of six characters) as the reference for the art style: the same pixel size, proportions, shading, colors and dark outline. Use the second attached image (a squire holding a sword) as the reference for the pose. All six are members of the same gang: they share the same clothes and weapon, but they are different people. Every character has the same pose as the squire: standing, body turned slightly to the right (three-quarter view), feet slightly apart, the weapon held in the hand on the LEFT side of the image, the arm hanging naturally at the hip. Setting: Central Europe, 13th century, poor forest robbers. Clothes for all six: a long, dirty, dark brown or grey monk-like wool robe with a rope belt, worn sandals or boots. Weapon for all six: a one-handed mace about as long as the arm: a wooden handle with an iron head covered in short square spikes, the head pointing down and forward. Head: half with a monk's hood pulled up, half bare-headed with a monk's tonsure. Vary only: age (18 to 60), body build (thin, stocky, fat, tall, short), face, hair, beard, skin tone, and the color and wear of the clothes. One of the six is a woman with the same clothes and weapon. No metal armor, no helmets, no capes. Every character, every piece of clothing and every weapon has a clear, continuous, dark outline (dark brown or near-black, one pixel thick) that separates it from the grey background; metal blades and spearheads also get this dark outline, so they never blend into the background. No part of a character or weapon is the same color as the background. No text, no labels, no ground, no shadows on the background. Hard pixel edges, no anti-aliasing, no blur.
```

#### G7. P3 Oskrzydlający (4 arkusze po 6)

Dołącz do Gemini: `arkusz_stylu`, `wzor_giermek_miecz`, `zboj_szczurek`

```
Pixel-art character sheet on a flat, solid, uniform medium-grey background (the same grey as in the first attached image) with nothing else on it. Six full-body characters standing in one row, evenly spaced, not overlapping, all at the same scale, feet on the same horizontal line. Use the first attached image (a row of six characters) as the reference for the art style: the same pixel size, proportions, shading, colors and dark outline. Use the second attached image (a squire holding a sword) as the reference for the pose. Use the third attached image as the model for the clothes and the weapon: all six are members of the same gang and look like him, but they are different people. Every character has the same pose as the squire: standing, body turned slightly to the right (three-quarter view), feet slightly apart, the weapon held in the hand on the LEFT side of the image, the arm hanging naturally at the hip. Setting: Central Europe, 13th century, poor forest robbers. Clothes for all six: a short dark wool jacket with a hood lying down on the shoulders, dark trousers, worn leather boots; a small round iron buckler held in the other hand. Weapon for all six: a kord, a short single-edged chopping sword about as long as the arm, with a straight or very slightly curved blade, a small crossguard and a knife-like grip made of two wooden plates riveted to the tang, the blade pointing down and forward. Head: a small brown or grey felt cap. Vary only: age (18 to 60), body build (thin, stocky, fat, tall, short), face, hair, beard, skin tone, and the color and wear of the clothes. One of the six is a woman with the same clothes and weapon. No metal armor, no helmets, no capes. Every character, every piece of clothing and every weapon has a clear, continuous, dark outline (dark brown or near-black, one pixel thick) that separates it from the grey background; metal blades and spearheads also get this dark outline, so they never blend into the background. No part of a character or weapon is the same color as the background. No text, no labels, no ground, no shadows on the background. Hard pixel edges, no anti-aliasing, no blur.
```

#### G8. P4 Włócznicy (4 arkusze po 6)

Dołącz do Gemini: `arkusz_stylu`, `wzor_giermek_miecz`, `zboj_dlugi`

```
Pixel-art character sheet on a flat, solid, uniform medium-grey background (the same grey as in the first attached image) with nothing else on it. Six full-body characters standing in one row, evenly spaced, not overlapping, all at the same scale, feet on the same horizontal line. Use the first attached image (a row of six characters) as the reference for the art style: the same pixel size, proportions, shading, colors and dark outline. Use the second attached image (a squire holding a sword) as the reference for the pose. Use the third attached image as the model for the clothes and the weapon: all six are members of the same gang and look like him, but they are different people. Every character has the same pose as the squire: standing, body turned slightly to the right (three-quarter view), feet slightly apart, the weapon held in the hand on the LEFT side of the image, the arm hanging naturally at the hip. Setting: Central Europe, 13th century, poor forest robbers. Clothes for all six: a thin, worn, patched quilted padded jacket in faded colors, dark trousers, worn leather boots; a round wooden shield with an iron boss held on the other forearm. Weapon for all six: a simple spear about one third taller than the character, held upright, the butt resting on the ground next to the foot, a plain iron leaf-shaped spearhead at the top. Head: half with a plain linen coif tied under the chin, half bare-headed. Vary only: age (18 to 60), body build (thin, stocky, fat, tall, short), face, hair, beard, skin tone, and the color and wear of the clothes. One of the six is a woman with the same clothes and weapon. No metal armor, no helmets, no capes. Every character, every piece of clothing and every weapon has a clear, continuous, dark outline (dark brown or near-black, one pixel thick) that separates it from the grey background; metal blades and spearheads also get this dark outline, so they never blend into the background. No part of a character or weapon is the same color as the background. No text, no labels, no ground, no shadows on the background. Hard pixel edges, no anti-aliasing, no blur.
```

---

## 5. Co wgrać i jak tniemy

**Arek wgrywa:**
- **Oryginalny plik** z generatora (pobrany, nie zrzut ekranu), w pełnej wielkości. Nazwa dowolna, w wiadomości napisz, który to krok (np. „G1”).
- Jeśli coś się nie udało (zła broń, ktoś odwrócony, postacie się stykają), wygeneruj ponownie przed wgraniem albo wgraj z dopiskiem, którą postać odrzucić.

**Claude tnie** (skrypt `design/wrogowie/skrypty/` powstanie na pierwszym prawdziwym obrazie, wzorowany na `design/giermek/skrypty/wytnij_bron.py`):
1. Szare tło → przezroczystość: **wypełnianie od brzegów obrazu** pikselami bliskimi szarości tła (z tolerancją), które **zatrzymuje się na ciemnym obrysie**. Dzięki temu szare elementy wewnątrz postaci (żelazo, szara wełna) zostają, a szare przebicia na krawędzi znikają w każdym tle. Szare dziury zamknięte w postaci (np. między ręką a tułowiem) wycinamy osobno, jeśli są duże i mają kolor tła.
2. Podział na postacie po spójnych plamach (broń i włócznia należą do najbliższej postaci).
3. Wykrycie siatki pikseli w arkuszu i zejście do natywnej rozdzielczości (jeden piksel gry = jeden piksel PNG).
4. Każda postać do komórki **160×200 px natywnie**, stopy na linii y = 192, wyśrodkowana po tułowiu (nie po broni). Brunon może wystawać ponad przeciętnego zbója, ale mieści się w tej samej komórce.
   Na karcie wroga postać stoi na wspólnym tle (np. leśny trakt), osobnym obrazie, tak jak NPC mają swoje tła. Tło karty wroga to osobny krok po akceptacji czwórki.
5. Wyniki: `design/wrogowie/<paczka>/<nr>.png` (np. `p1a/01.png`), arkusz podglądu `<paczka>/podglad.png` w powiększeniu ×2 i oryginały w `design/wrogowie/zrodla/`.
6. Ocena: podgląd w artefakcie, Arek odrzuca nieudane, dogenerowujemy braki.

Do gry wchodzi to dopiero po akceptacji paczki (zasada z `AGENTS.md`); wtedy osobno: losowanie z paczki zamiast `bandit(seed)` i naprawa ziarna (`POSTACIE.md` rozdz. 12, pkt 1).

---

## 6. Otwarte (nie blokuje G1)

- Liczby tułowi rangi 0 i ich nazwy (kożuszek, fartuch drwala, kaftan, przeszywanica wytarta) do potwierdzenia przy wdrożeniu prologu.
- Przezwiska Kołek, Pniak, Szczurek, Długi są robocze; nigdzie w grze jeszcze ich nie ma.
