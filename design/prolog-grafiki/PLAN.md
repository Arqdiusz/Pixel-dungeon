# Grafiki prologu: Dobromir, wilki i kupiec z wozem (22.12.2026)

Plan obrazów potrzebnych do nowego prologu (tutorialu) i gotowe prompty do Nano Banana / Gemini.
Arek generuje obrazy według promptów, Claude tnie, składa i ocenia. **Kod gry bez zmian.**
Powiązane: [`../PROLOG.md`](../PROLOG.md) (przebieg prologu, PR #72), [`../giermek/USTALENIA.md`](../giermek/USTALENIA.md)
(metoda Nano Banana → warstwy, mini ludzik chibi), [`../../docs/POSTACIE.md`](../../docs/POSTACIE.md) (spis postaci).

## 0. Ustalenia Arka (22.12), na których stoi ten plan

- **Dobromir w prologu nosi strój prosty**, nie zaawansowany rynsztunek. Bez Tarczy Rodu, bez herbu, bez płyty. Jego rzeczy po śmierci jadą w jukach.
- Arek ma już grafikę Dobromira (prawdopodobnie druga postać z `bohaterowie-gry.jpg` w plikach projektu, `postacie-sprite/`). **Twarz i postura stamtąd, strój prostszy** (do potwierdzenia, sekcja 6).
- **Wilki**: kilka różnych i szef watahy. Dobromir rozprawia się ze zwykłymi wilkami jednym szerokim zamachem (tutorial ciosu specjalnego), ale **szef watahy go rani**: Dobromir krwawi i jest osłabiony przed walką z Brunonem, a sam to lekceważy.
- **Kupiec z wozem**: widać go na mapie, ma własną kartę postaci. Jego wypadek to skutek napadu Brunona. Pomoc daje **zniżkę w Brzezinach**, o której gracz nie wie przy wyborze.
- Wszyscy w strojach z XII–XIV w., Europa Środkowa, „coś à la Polska”. Proste, znoszone, bez złota.

## 1. Dwie grafiki każdej postaci (jak u giermka)

| | **Mapa** | **Karta postaci** |
|---|---|---|
| Co | mini ludzik chibi ok. 12×17 px (zwierzę ok. 13×7) | duża grafika 240×320 (zwierzę 320×240) |
| Skąd | **rysowane kodem** (`design/giermek/chibi/chibi.js`, zwierzęta: `postacie-sprite/wariant-b/postacie/zwierzeta.js` w plikach projektu) | **Nano Banana**, płótno i skala jak `design/giermek/zrodla/tunika.jpg` (1728×2304, szare tło, 1 piksel gry ≈ 7,2 px) |
| Kto robi | Claude | Arek generuje, Claude tnie (`snap.py`) |

Mini ludzik nie jest pomniejszeniem karty. Map nie zmieniamy; dochodzą tylko nowe obiekty (wóz).

## 2. Lista obrazów i priorytety

**P1: potrzebne, żeby prolog w ogóle dało się złożyć.**

| # | Obraz | Typ | Uwagi |
|---|---|---|---|
| D1 | Dobromir, karta (strój podróżny) | Nano Banana | baza dla D2 i D3; twarz z grafiki Arka |
| W1 | Wilk szary, karta | Nano Banana | baza dla W2 i W3 (ta sama skala i płótno) |
| W2 | Basior, szef watahy, karta | Nano Banana (edycja W1) | większy, ciemny, blizny, naderwane ucho |
| K1 | Kupiec Wojciech, karta (w drodze) | Nano Banana | płótno jak D1 |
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
- Ilustracja wypadku wozu do okna rozmowy (opcjonalnie, jeśli rozmowy dostaną tła).
- Ikony rzeczy Dobromira w jukach (należą do tematu oręża, `OREZ.md`).

**Kolejność generowania przez Arka:** D1 → W1 → W2 → K1 → D2 → D3 → W3. Każdy następny obraz w obrębie postaci powstaje **edycją poprzedniego**, żeby twarz, skala i piksel zostały te same.

## 3. Fabuła wokół grafik (propozycja do oceny)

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

## 4. Prompty (po angielsku, do wklejenia)

Zasada wspólna: **wejście 1 = `design/giermek/zrodla/tunika.jpg`** (szablon płótna, piksela i pozy). Wynik odsyłamy jako JPEG w pełnej rozdzielczości, bez kadrowania i zmniejszania. Zapis: `design/prolog-grafiki/zrodla/<kod>.jpg` (np. `d1.jpg`).

### D1. Dobromir, karta (wejścia: 1 = tunika.jpg, 2 = grafika Dobromira od Arka)
> Create a new image using the first image as the exact template: same canvas size, same flat gray background, same pixel-art style and pixel size, same camera angle (full body, front view), same relaxed standing pose with both arms hanging at the sides. Replace the young squire with a different character: an old knight of about sixty, based on the man in the second image (same face, same grey hair and long grey beard, broad shoulders, a slight belly, a tired but stern look). He is about one head taller than the squire and much broader; scale him so the whole figure, from the top of the helmet to the boots, fits on the canvas with a small margin. Plain, worn travelling clothes, 13th-century Central European (Polish) style: a simple conical iron helmet with a nose guard, a short mail coif under it covering the neck, a faded padded gambeson in dull grey-blue reaching mid-thigh, a short mail shirt visible only at the hem and at the elbows, a plain brown leather belt, a long sword in a plain brown leather scabbard on his left hip, brown wool trousers, worn brown leather boots, and a short dark-brown wool travelling cloak on the shoulders. Hands bare and empty. No shield, no coat of arms, no heraldry, no surcoat, no gold trim, no plate armor. Hard pixel edges, no anti-aliasing, no blur, no new shadows.

### D2. Dobromir ranny (wejście: D1)
> Edit this image. Keep the character, face, clothing, pose, proportions, pixel size, canvas size, flat gray background and camera angle EXACTLY the same. Only add a fresh wound: the gambeson sleeve on his right forearm (the arm on the LEFT side of the image) is torn by a wolf bite and tied with a dirty strip of linen soaked with dark red blood; a few small drops of blood on the hand and two or three drops on the ground below it. His face is slightly paler. Nothing else changes. Hard pixel edges, no anti-aliasing, no blur, no new shadows.

### D3. Dobromir, szeroki zamach (wejście: D1)
> Edit this image. Keep the character, face, clothing, pixel size, canvas size, flat gray background and camera angle EXACTLY the same. Change only the pose into a wide horizontal sword sweep: he has drawn the long sword and swings it with his right hand at waist height from the left side of the image to the right, the blade fully extended to the side, the torso twisted, feet planted wide apart, knees bent, the cloak flaring. Add a thin pale arc of 2 to 3 pixel lines behind the blade to show the motion. The whole figure and the whole sword stay inside the canvas. Hard pixel edges, no anti-aliasing, no blur, no new shadows.

### W1. Wilk szary (wejścia: 1 = tunika.jpg tylko jako wzór stylu, 2 = `bohaterowie-gry.jpg`, wilk)
> Create a new pixel-art image in the same style and the same pixel size as the first image, on a flat gray background, landscape canvas (4:3). Draw one grey wolf seen from the side, standing, facing LEFT, based on the wolf in the second image: lean, long legs, bushy tail held low, grey fur with a lighter belly and darker back, yellow eyes, ears up. The wolf is about the size of a large dog: its back reaches the hip of the squire from the first image. Whole wolf on the canvas with a margin. Hard pixel edges, no anti-aliasing, no blur, no shadows on the ground.

### W2. Basior, szef watahy (wejście: W1)
> Edit this image. Keep the pixel size, canvas size, flat gray background, camera angle and facing direction EXACTLY the same. Turn the wolf into the pack leader: about 20 percent bigger and heavier, with a thick neck ruff, very dark grey almost black fur with silver-grey on the muzzle, a torn left ear, an old pale scar across the muzzle, bared teeth, head lowered, ready to leap. Hard pixel edges, no anti-aliasing, no blur, no shadows on the ground.

### W3. Wadera (wejście: W1)
> Edit this image. Keep the pixel size, canvas size, flat gray background, camera angle and facing direction EXACTLY the same. Turn the wolf into a smaller, slimmer she-wolf: about 10 percent smaller, pale sandy-grey fur with a cream belly, narrower muzzle, ears flat back, tail tucked low. Hard pixel edges, no anti-aliasing, no blur, no shadows on the ground.

### K1. Kupiec Wojciech, karta (wejście: tunika.jpg)
> Create a new image using this image as the exact template: same canvas size, same flat gray background, same pixel-art style and pixel size, same camera angle (full body, front view), same relaxed standing pose with both arms hanging at the sides. Replace the young squire with a different character: a travelling merchant of about fifty, short and round, well-fed, with ruddy cheeks, a short brown beard going grey and a worried look. Plain 13th-century Central European (Polish) clothes: a long red wool tunic down to the calves with a brown fur-trimmed collar, a brown wool hood lowered onto the shoulders, a wide brown leather belt with a leather purse and a small knife, brown trousers and brown leather boots, dusty from the road. Hands bare and empty. No weapon in hand, no armor, no jewelry, no gold. The figure is about the same height as the squire but much wider. Hard pixel edges, no anti-aliasing, no blur, no new shadows.

## 5. Co dalej (Claude)

1. Po każdym obrazie: zapis w `zrodla/`, sprowadzenie do siatki gry (`design/giermek/skrypty/snap.py`), podgląd w artefakcie, ocena Arka.
2. M1–M3 kodem w artefakcie „Mini ludziki chibi” (broda w `chibi.js`, Basior, wóz w dwóch stanach).
3. Po akceptacji: wpis wyglądu w `docs/POSTACIE.md` (Dobromir, Basior, Wadera, Wojciech w drodze). Wdrożenie w grze dopiero w krokach prologu (`PROLOG.md`).

## 6. Pytania do Arka

1. **Twoja grafika Dobromira**: czy to druga postać z `bohaterowie-gry.jpg` (rycerz z siwą brodą, tarczą i niebieskim herbem)? Jeśli masz inną, wgraj ją. Prompt D1 bierze z niej twarz, a strój zastępuje prostym.
2. **Kupiec = Wojciech z Brzezin?** Rekomendacja: tak (jedna postać, zniżka trafia do jego straganu).
3. **Krwawienie jako mechanika** (strata życia co turę) czy tylko obniżone życie przed Brunonem, jak dziś (maks. 35)? Rekomendacja: mechanika, bo prolog ma uczyć, a krwawienie wróci w grze.
