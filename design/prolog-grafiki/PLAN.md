# Grafiki prologu: Dobromir, wilki i kupiec z wozem (22.12.2026, wersja 2)

Plan obrazów potrzebnych do nowego prologu (tutorialu) i gotowe prompty do Nano Banana / Gemini.
Arek generuje obrazy według promptów, Claude tnie, składa i ocenia. **Kod gry bez zmian.**
Powiązane: [`../PROLOG.md`](../PROLOG.md) (przebieg prologu, PR #72), [`../giermek/USTALENIA.md`](../giermek/USTALENIA.md)
(metoda Nano Banana → warstwy, mini ludzik chibi), [`../../docs/POSTACIE.md`](../../docs/POSTACIE.md) (spis postaci).

Wersja 2: dopasowana do wzorów stylu, które Arek przysłał 22.12 o 12:20 (sekcja 1).

## 0. Ustalenia Arka (22.12), na których stoi ten plan

- **Dobromir w prologu nosi strój prosty**, nie zaawansowany rynsztunek. Bez Tarczy Rodu, bez herbu, bez płyty. Jego rzeczy po śmierci jadą w jukach.
- **Wilki**: kilka różnych i szef watahy. Dobromir rozprawia się ze zwykłymi wilkami jednym szerokim zamachem (tutorial ciosu specjalnego), ale **szef watahy go rani**: Dobromir krwawi i jest osłabiony przed walką z Brunonem, a sam to lekceważy.
- **Kupiec z wozem**: widać go na mapie, ma własną kartę postaci. Jego wypadek to skutek napadu Brunona. Pomoc daje **zniżkę w Brzezinach**, o której gracz nie wie przy wyborze.
- **Karty NPC mają własne tło** (jak giermek pod drzewem). **NPC mogą trzymać broń i narzędzia w rękach, wrogowie trzymają obowiązkowo.**
- Wszyscy w strojach z XII–XIV w., Europa Środkowa, „coś à la Polska”. Proste, znoszone, bez złota.
- Arek generuje w Nano Banana 3 w jakości **1K** (karta pionowa 9:16 = 756×1344). To wystarcza: karta w grze ma ok. 240 px szerokości, a skrypt i tak sprowadza obraz do siatki pikseli gry.

## 1. Wzory stylu (folder `wzory/`)

| Plik | Co to jest | Do czego służy w promptach |
|---|---|---|
| `arkusz_stylu.jpg` | Arkusz 6 postaci historii: giermek, rycerz z siwą brodą (tarcza, niebieski herb), dziewczyna, osiłek z młotem, wilk, dzik | **Kierunek stylu dla wszystkich.** Wilk stąd = wzór wilków. Twarz rycerza = twarz Dobromira (do potwierdzenia, sekcja 6) |
| `tlo_drzewo.jpg` | Tło karty giermka: dąb na szarym tle, ścieżka i trawa u dołu | **Szablon kadru karty**: format 9:16, linia gruntu, szare niebo, wielkość piksela. Każde nowe tło powstaje jako edycja tego pliku |
| `tlo_drzewo_orez.jpg` | To samo tło z mieczem i tarczą opartymi o pień | przykład oręża w scenie |
| `giermek_na_drzewie.jpg` | Giermek w tunice na tle dębu | **Szablon skali i ustawienia postaci na karcie** (wzrost, miejsce stóp, rozmiar w kadrze) |
| `../giermek/zrodla/golas.jpg` | Giermek bazowy w gaciach (szablon do ubierania, łysienia itp.) | tylko dla giermka, w tym planie nieużywany |

**Zasada spójności:** karta = tło + postać. Najpierw tło (edycja `tlo_drzewo.jpg`, żeby kadr i grunt były te same), potem postać wstawiona w to tło, ustawiona i przeskalowana jak giermek w `giermek_na_drzewie.jpg`. Kolejne obrazy tej samej postaci (ranny, cios) to edycje gotowej karty. Tło zapisujemy też osobno, bo przyda się do wersji postaci i do scen rozmowy.

**Bez różu (decyzja Arka, 22.12 12:25).** Do wycinania nie używamy tła #FF00FF, bo róż prześwituje na krawędziach. Gdy postać albo broń trzeba wyciąć, idzie na **płaskim szarym tle jak `giermek_bazowy`**, a postać i broń mają **wyraźnie ciemniejszy kontur**. Dlatego każda postać w promptach dostaje ciemny kontur, także na kartach z tłem.

### 1.1. Stałe nazwy plików na Dysku Arka

Arek trzyma wzory i gotowe obrazy na swoim Dysku Google pod **stałymi nazwami** i dołącza je w Gemini z Dysku. Każdy prompt zaczyna się od linii **„Dołącz do Gemini:”** z listą nazw **w tej kolejności**, w jakiej prompt mówi o obrazach (pierwszy, drugi, trzeci). Te same nazwy mają pliki w repo (`wzory/`, `zrodla/`).

| Nazwa | Co to jest | Skąd |
|---|---|---|
| `arkusz_stylu` | arkusz 6 postaci historii | wzór Arka |
| `giermek_bazowy` | giermek w gaciach | wzór Arka (`../giermek/zrodla/golas.jpg`) |
| `tlo_drzewo` | tło karty giermka (dąb) | wzór Arka |
| `tlo_drzewo_orez` | dąb z mieczem i tarczą | wzór Arka |
| `giermek_na_drzewie` | giermek w tunice na tle dębu | wzór Arka |
| `tlo_dobromir` | T1, leśny trakt z krzyżem | wynik promptu T1 |
| `dobromir_karta` | D1 | wynik promptu D1 |
| `dobromir_ranny` | D2 | wynik promptu D2 |
| `dobromir_zamach` | D3 | wynik promptu D3 |
| `tlo_wilki` | T2, polana | wynik promptu T2 |
| `wilk_szary` | W1 | wynik promptu W1 |
| `wilk_basior` | W2 | wynik promptu W2 |
| `wilk_wadera` | W3 | wynik promptu W3 |
| `tlo_kupiec` | T3, pobocze z wozem | wynik promptu T3 |
| `kupiec_karta` | K1 | wynik promptu K1 |

Gotowy obraz Arek zapisuje na Dysku pod nazwą z tabeli i wgrywa go tutaj; Claude zapisuje go w `zrodla/<nazwa>.jpg`.

## 2. Dwie grafiki każdej postaci

| | **Mapa** | **Karta postaci** |
|---|---|---|
| Co | mini ludzik chibi ok. 12×17 px (zwierzę ok. 13×7) | duża grafika 9:16 z tłem |
| Skąd | **rysowane kodem** (`design/giermek/chibi/chibi.js`, zwierzęta: `postacie-sprite/wariant-b/postacie/zwierzeta.js` w plikach projektu) | **Nano Banana 3, 1K**, wzory z sekcji 1 |
| Kto robi | Claude | Arek generuje, Claude tnie i sprowadza do siatki |

Mini ludzik nie jest pomniejszeniem karty. Map nie zmieniamy; dochodzą tylko nowe obiekty (wóz).

## 3. Lista obrazów i priorytety

**P1: potrzebne, żeby prolog w ogóle dało się złożyć.**

| # | Obraz | Typ | Uwagi |
|---|---|---|---|
| T1 | Tło Dobromira: leśny trakt z przydrożnym krzyżem | Nano Banana (edycja `tlo_drzewo.jpg`) | prolog dzieje się na trakcie przez las |
| D1 | Dobromir na tle T1, z mieczem w ręku | Nano Banana (edycja T1) | twarz z arkusza stylu, strój prosty |
| T2 | Tło wilków: ciemna polana, paprocie, mgła przy ziemi | Nano Banana (edycja `tlo_drzewo.jpg`) | „Wilcza polana” |
| W1 | Wilk szary na tle T2 | Nano Banana (edycja T2) | wzór: wilk z arkusza stylu |
| W2 | Basior, szef watahy, na tle T2 | Nano Banana (edycja W1) | większy, ciemny, blizny, naderwane ucho |
| T3 | Tło kupca: pobocze traktu z jego wozem w rowie | Nano Banana (edycja `tlo_drzewo.jpg`) | wóz z tła = wzór dla wozu na mapie |
| K1 | Kupiec Wojciech na tle T3, z batem w ręku | Nano Banana (edycja T3) | |
| M1 | Dobromir, mini chibi | kod | `{ubior:'gambeson', helm:'szyszak', bron:'miecz', tarcza:'brak'}` + **siwa broda** (nowa opcja `broda` w `chibi.js`) |
| M2 | Wilk i Basior, mini | kod | wilk 13×7 z `ZW_MALE`; Basior 15×8, ciemniejszy, jaśniejsza blizna na pysku |
| M3 | Wóz kupca na mapie, 2 stany | kod | ok. 2×1 kafla (64×32 px): **rozbity** (koło w rowie, skrzynie na ziemi, rozdarta płachta, bez konia) i **cały** (na rynku w Brzezinach) |

**P2: tutorial i ślad fabuły.**

| # | Obraz | Typ | Uwagi |
|---|---|---|---|
| D2 | Dobromir ranny (krwawi) | Nano Banana (edycja D1) | karta na czas od wilków do Brunona |
| D3 | Dobromir, szeroki zamach | Nano Banana (edycja D1) | obrazek w okienku tutorialu ciosu specjalnego |
| W3 | Wadera (wilczyca) | Nano Banana (edycja W1) | drobniejsza, jaśniejsza, płowoszara |
| M4 | Kupiec, mini chibi | kod | nowy `ubior: 'szata'` (długa suknia do łydek) i kaptur |
| M5 | Ikona krwawienia | kod | mała kropla przy pasku życia (status w walce) |

**P3: później.**
- Dobromir konno (mini, na Chabrze), gdy chibi dostanie jeźdźca.
- Ikony rzeczy Dobromira w jukach (należą do tematu oręża, `OREZ.md`).

**Kolejność generowania przez Arka:** T1 → D1 → T2 → W1 → W2 → T3 → K1 → D2 → D3 → W3.

## 4. Fabuła wokół grafik (propozycja do oceny)

**Wilki** (scena `wolfAmbush`, 3 wilki jak dziś): Szary i Wadera padają od szerokiego zamachu. Basior uskakuje, w następnej turze gryzie Dobromira w przedramię (krwawienie: co turę traci trochę życia, do końca prologu). Dobromir go dobija.

**Po walce** (kwestie do oceny, po korekcie):
- Giermek: „Panie, krew panu leci!”
- Dobromir: „Basior zawsze gryzie ostatni. Zawiąż mocno i nie gadaj.”
- Narracja: Zawiązujesz rękaw szmatą. Krew szybko przesiąka, ale Dobromir dosiada Chabra, jakby nic się nie stało.
- Dobromir: „Do Brzezin dzień drogi. Wilk mnie nie zatrzyma.”
- Przy zasadzce, Brunon: „Krwawisz, stary. Wilki cię napoczęły, a ja skończę.”

**Kupiec** (scena `traveller`): to **Kupiec Wojciech z Brzezin** (rekomendacja: jedna postać zamiast nowej, jego stragan i tak już jest w grze).
Wraca z jarmarku. Banda Brunona, uciekając z kielichem, zatrzymała wóz: przecięli uprząż, zabrali konia, przewrócili skrzynie, koło wpadło do rowu.
Kupiec opowiada o „wielkim jak niedźwiedź, z młotem” (zapowiedź Brunona). Pomoc: Chaber wyciąga wóz (koszt staminy, czas).
W Brzezinach Wojciech pamięta pomoc: ceny niższe (np. −15%) i kwestia „Tobie taniej, chłopcze. Pamiętam rów pod lasem.”. Przy wyborze gracz o tym nie wie.

## 5. Prompty (po angielsku, do wklejenia)

Ustawienia: Nano Banana 3, jakość 1K, format pionowy 9:16. Każdy prompt jest kompletny, w osobnym bloku do skopiowania w całości (wymóg Arka): bez podmieniania słów i bez „jak poprzedni, tylko…”. Wynik odsyłamy bez kadrowania i zmniejszania.
Wynik zapisz na Dysku pod nazwą z sekcji 1.1 (w repo: `zrodla/<nazwa>.jpg`).

### T1. Tło Dobromira
**Dołącz do Gemini:** `tlo_drzewo` · **Zapisz jako:** `tlo_dobromir`

```text
Edit this image. Keep the canvas size, the pixel-art style, the pixel size, the flat gray sky, the camera angle and the height of the ground line EXACTLY the same. Replace the big tree with a forest road scene: a dirt road with wheel ruts running from the bottom of the image into the distance, a few dark pine and birch trunks on both sides at the edges of the image, low bushes, a small weathered wooden roadside cross on the right side, grass and small stones along the road. Keep the middle of the image open and calm, because a character will stand there later. No people, no animals. Muted, slightly cool colors of late autumn. Hard pixel edges, no anti-aliasing, no blur.
```

### D1. Dobromir
**Dołącz do Gemini:** `tlo_dobromir`, `giermek_na_drzewie`, `arkusz_stylu` · **Zapisz jako:** `dobromir_karta`

```text
Edit the first image. Keep the background EXACTLY as it is. Place one character standing on the road in the middle, in the same pixel-art style, pixel size, camera angle (full body, front view, slightly turned) and position as the squire in the second image, with his feet on the same ground line. The character is the old grey-bearded knight from the third image (second figure from the left): same face, same grey hair and long grey beard, broad shoulders, a slight belly, a tired but stern look; he is about one head taller than the squire in the second image and much broader. Change his clothes to plain, worn travelling gear, 13th-century Central European (Polish) style: a simple conical iron helmet with a nose guard, a mail coif under it covering the neck, a faded padded gambeson in dull grey-blue reaching mid-thigh, a short mail shirt visible only at the hem and at the elbows, a plain brown leather belt with an empty scabbard, brown wool trousers, worn brown leather boots, and a short dark-brown wool travelling cloak. In his right hand he holds a plain long sword low, the blade pointing down and slightly forward. No shield, no coat of arms, no heraldry, no surcoat, no gold trim, no plate armor. The character and the sword or tool have a clear, darker 1-pixel outline, like the figures in the style sheet. Hard pixel edges, no anti-aliasing, no blur.
```

### D2. Dobromir ranny
**Dołącz do Gemini:** `dobromir_karta` · **Zapisz jako:** `dobromir_ranny`

```text
Edit this image. Keep the background, the character, face, clothing, sword, pose, proportions, pixel size and camera angle EXACTLY the same. Only add a fresh wound: the gambeson sleeve on his left forearm is torn by a wolf bite and tied with a dirty strip of linen soaked with dark red blood; a few small drops of blood on the hand and two or three drops on the ground below it. His face is slightly paler. Nothing else changes. Hard pixel edges, no anti-aliasing, no blur.
```

### D3. Dobromir, szeroki zamach
**Dołącz do Gemini:** `dobromir_karta` · **Zapisz jako:** `dobromir_zamach`

```text
Edit this image. Keep the background, the character, face, clothing, sword, pixel size and camera angle EXACTLY the same. Change only the pose into a wide horizontal sword sweep: he swings the long sword with his right hand at waist height across the image, the blade fully extended to the side, the torso twisted, feet planted wide apart, knees bent, the cloak flaring. Add a thin pale arc of 2 to 3 pixel lines behind the blade to show the motion. The whole figure and the whole sword stay inside the image. Hard pixel edges, no anti-aliasing, no blur.
```

### T2. Tło wilków
**Dołącz do Gemini:** `tlo_drzewo` · **Zapisz jako:** `tlo_wilki`

```text
Edit this image. Keep the canvas size, the pixel-art style, the pixel size, the camera angle and the height of the ground line EXACTLY the same. Replace the big tree with a small dark forest clearing at dusk: dense dark pine and spruce trunks at the edges and in the back, ferns and dry grass on the ground, a fallen log on the left, a thin layer of pale mist low above the ground. The sky between the trees is dull gray. Keep the middle and lower part open, because an animal will stand there later. No people, no animals. Cold, muted greens and grays. Hard pixel edges, no anti-aliasing, no blur.
```

### W1. Wilk szary
**Dołącz do Gemini:** `tlo_wilki`, `arkusz_stylu` · **Zapisz jako:** `wilk_szary`

```text
Edit the first image. Keep the background EXACTLY as it is. Place one grey wolf standing on the ground in the lower middle of the image, seen from the side, facing LEFT, in the same pixel-art style and pixel size as the second image. Use the wolf from the second image as the model: lean, long legs, bushy tail held low, grey fur with a lighter belly and darker back, yellow eyes, ears up, a tense, watchful stance. The wolf is large: it fills about two thirds of the image width. The wolf has a clear, darker 1-pixel outline, like the animals in the style sheet. Hard pixel edges, no anti-aliasing, no blur.
```

### W2. Basior, szef watahy
**Dołącz do Gemini:** `wilk_szary` · **Zapisz jako:** `wilk_basior`

```text
Edit this image. Keep the background, pixel size, camera angle and facing direction EXACTLY the same. Turn the wolf into the pack leader: about 20 percent bigger and heavier, with a thick neck ruff, very dark grey almost black fur with silver-grey on the muzzle, a torn left ear, an old pale scar across the muzzle, bared teeth, head lowered, ready to leap. Hard pixel edges, no anti-aliasing, no blur.
```

### W3. Wadera
**Dołącz do Gemini:** `wilk_szary` · **Zapisz jako:** `wilk_wadera`

```text
Edit this image. Keep the background, pixel size, camera angle and facing direction EXACTLY the same. Turn the wolf into a smaller, slimmer she-wolf: about 10 percent smaller, pale sandy-grey fur with a cream belly, narrower muzzle, ears flat back, tail tucked low. Hard pixel edges, no anti-aliasing, no blur.
```

### T3. Tło kupca
**Dołącz do Gemini:** `tlo_drzewo` · **Zapisz jako:** `tlo_kupiec`

```text
Edit this image. Keep the canvas size, the pixel-art style, the pixel size, the flat gray sky, the camera angle and the height of the ground line EXACTLY the same. Replace the big tree with the edge of a forest road: in the back right, a small four-wheeled wooden merchant wagon with a torn off-white canvas cover, tilted to one side with its rear wheel sunk in a muddy ditch, the wooden shaft lying on the ground, no horse, a cut leather harness hanging loose; two broken wooden crates, a spilled sack of grain and a small barrel lying on the grass next to it. Birch and pine trunks at the edges. Keep the left and middle part of the foreground open, because a character will stand there later. No people, no animals. Hard pixel edges, no anti-aliasing, no blur.
```

### K1. Kupiec Wojciech
**Dołącz do Gemini:** `tlo_kupiec`, `giermek_na_drzewie` · **Zapisz jako:** `kupiec_karta`

```text
Edit the first image. Keep the background EXACTLY as it is. Place one character standing on the road in the left-middle part of the image, in the same pixel-art style, pixel size, camera angle (full body, front view, slightly turned) and position as the squire in the second image, with his feet on the same ground line. The character is a travelling merchant of about fifty: short and round, well-fed, ruddy cheeks, a short brown beard going grey, a worried and tired look. Plain 13th-century Central European (Polish) clothes: a long red wool tunic down to the calves with a brown fur-trimmed collar, a brown wool hood lowered onto the shoulders, a wide brown leather belt with a leather purse, brown trousers and brown leather boots, all dusty and muddy at the hem. In his right hand he holds a short coachman's whip, hanging down. No armor, no weapon, no jewelry, no gold. He is about as tall as the squire but much wider. The character and the sword or tool have a clear, darker 1-pixel outline, like the figures in the style sheet. Hard pixel edges, no anti-aliasing, no blur.
```

## 6. Co dalej (Claude)

1. Po każdym obrazie: zapis w `zrodla/`, sprowadzenie do siatki gry (`design/giermek/skrypty/snap.py`), podgląd w artefakcie, ocena Arka.
2. M1–M3 kodem w artefakcie „Mini ludziki chibi” (broda w `chibi.js`, Basior, wóz w dwóch stanach; wóz według wozu z T3).
3. Po akceptacji: wpis wyglądu w `docs/POSTACIE.md` (Dobromir, Basior, Wadera, Wojciech w drodze). Wdrożenie w grze dopiero w krokach prologu (`PROLOG.md`).

## 7. Pytania do Arka

1. **Twarz Dobromira**: czy rycerz z siwą brodą z arkusza stylu (druga postać od lewej) to Dobromir? Prompt D1 bierze z niego twarz i posturę, a strój zastępuje prostym (bez tarczy i herbu).
2. **Kupiec = Wojciech z Brzezin?** Rekomendacja: tak (jedna postać, zniżka trafia do jego straganu).
3. **Krwawienie jako mechanika** (strata życia co turę) czy tylko obniżone życie przed Brunonem, jak dziś (maks. 35)? Rekomendacja: mechanika, bo prolog ma uczyć, a krwawienie wróci w grze.
