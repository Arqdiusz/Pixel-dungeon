# Grafiki prologu: Dobromir, wilki i kupiec (wersja 3, 23.12.2026)

Plan obrazów Dobromira, watahy z Basiorem i Kupca Wojciecha oraz gotowe prompty do Gemini (Nano Banana 3, 1K).
Arek generuje obrazy i wycina tło, Claude sprowadza je do siatki pikseli, odbija i składa. **Kod gry bez zmian.**

Wersja 3 dostosowuje plan do metody z wątków giermka (`design/giermek/karta/`, PR #74) i zbójów (`design/wrogowie/`, PR #75) oraz do prologu v2 w grze (v60.0, `design/PROLOG.md`).

## 0. Co ustalone (Arek, 22–23.12)

- **Prolog v2 (v60.0)**: wataha to **trzy zwykłe wilki (Szary, Wadera, Siwy) i Basior, szef watahy** (większy, rozerwane ucho, siwy pysk). Basior szarpie Dobromira **za udo**, Dobromir krwawi („nogawka cała mokra”) i Basior **ucieka do jamy**. Wóz Kupca Wojciecha leży na boku przy koniu, z wyrwanym kołem i rozbitymi skrzyniami.
- **Rzeczy Dobromira (decyzja 22.12, 20:19)**: do juków jadą miecz, hełm i napierśnik, a **tarczę z herbem zabiera uciekający Brunon**. Dobromir w prologu ma więc tarczę, hełm i zbroję na sobie. Strój ma być znoszony i skromny: stary rycerz, nie bogacz.
- **Wzór Dobromira** to rycerz z siwą brodą z arkusza stylu. Wyciąłem go jako `wzor_dobromir`, a wilka jako `wzor_wilk`.
- **Jedna postać na obraz**, na **płaskim szarym tle** z **wyraźnym ciemnym konturem** (bez różu). Arek wycina tło i oddaje PNG z przezroczystością.
- **Kierunek**: generujemy postać zwróconą w prawo, jak wszystkie wzory. Do gry trafia **odbita w lewo**, bo NPC i wrogowie patrzą na giermka. Odbija skrypt przy cięciu.
- **Karta NPC = tło + postać**, składane jak u giermka (drzewo + giermek). Tło to osobny obraz, też na szarym, wycinany przez Arka.
- NPC mogą trzymać broń albo narzędzie, wrogowie trzymają zawsze.
- Mapa: mini ludziki i wóz rysuje kod (`design/giermek/chibi/`), nie Gemini.
- Każdy prompt jest pełny, w bloku do skopiowania. Zaczyna się od „Dołącz do Gemini” (w kolejności pierwszy, drugi…) i kończy nazwą do zapisu.

## 1. Stałe nazwy (Dysk Arka = pliki w `wzory/` i `zrodla/`)

| Nazwa | Co to | Gdzie |
|---|---|---|
| `arkusz_stylu` | 6 postaci historii, kierunek stylu | `wzory/arkusz_stylu.jpg` |
| `giermek_tunika` | nowy giermek w tunice (3:4, wzór skali i pozy) | `wzory/giermek_tunika.png` |
| `wzor_dobromir` | Dobromir wycięty z arkusza stylu | `wzory/wzor_dobromir.png` (też w plikach projektu `prolog-grafiki/`) |
| `wzor_wilk` | wilk wycięty z arkusza stylu | `wzory/wzor_wilk.png` (też w plikach projektu `prolog-grafiki/`) |
| `tlo_drzewo` | tło karty giermka bez tła (wzór kadru tła) | `wzory/tlo_drzewo.png` |
| `dobromir`, `dobromir_ranny`, `dobromir_zamach` | wyniki D1–D3 | `zrodla/` |
| `wilk_szary`, `wilk_basior`, `wilk_wadera`, `wilk_siwy` | wyniki W1–W4 | `zrodla/` |
| `kupiec_wojciech` | wynik K1 | `zrodla/` |
| `tlo_trakt`, `tlo_polana`, `tlo_woz` | wyniki T1–T3 | `zrodla/` |

### 1.2. Nazwy postaci w całej grze (Arek 23.12)

Będzie wiele wsi i miast, więc nazwa pliku mówi, **kim jest postać i jak ma na imię**, bez numerów:
- **NPC z zawodem**: `<rola>_<imię>`, np. `kupiec_wojciech`, `kowal_gniewosz`, `ksiadz_mateusz`, `karczmarz_bogdan`, `zielarka_marta`. Kupiec w innym mieście to po prostu inne imię (`kupiec_zbigniew`).
- **Postacie fabularne bez zawodu**: samo imię, np. `dobromir`, `brunon`, `zbyszko`, `jagna`, `bogna`.
- **Zwierzęta i losowi wrogowie**: `<gatunek albo banda>_<przezwisko>`, np. `wilk_basior`, `zboj_kolek`.
- **Pochodne** dokładają przyrostek albo przedrostek: `dobromir_ranny`, `portrety_kupiec_wojciech` (miny), `tlo_<miejsce>`, `EQ_<rzecz>`.
- Imiona się nie powtarzają w całym świecie; spis jest w `docs/POSTACIE.md`. Gdzie postać mieszka, mówi spis, nie nazwa pliku.

## 2. Lista obrazów i kolejność

| Krok | Obraz | Format | Wejścia | Uwagi |
|---|---|---|---|---|
| **D1** | Dobromir | pion 3:4 | `wzor_dobromir`, `giermek_tunika` | poza jak giermek: miecz w dłoni opuszczony, tarcza w drugiej dłoni (Arek 23.12) |
| C1–C2 | Chaber z jukami, Dobromir konno (sekcja 3b) | poziom 4:3 | `wzor_chaber` | po K1 |
| E1–E4 | Rzeczy Dobromira jako EQ (sekcja 3a) | różne | `dobromir` | po K1 albo kiedy wygodnie |
| **W1** | Wilk szary | poziom 4:3 | `wzor_wilk` | baza dla W2–W4 |
| **W2** | Basior | poziom 4:3 | `wilk_szary` | szef watahy |
| **K1** | Kupiec Wojciech | pion 3:4 | `giermek_tunika`, `arkusz_stylu` | ten sam w prologu i w Brzezinach; w ręku sakiewka (pasuje do obu miejsc) |
| D2 | Dobromir ranny w udo | pion 3:4 | `dobromir` | karta od watahy do Brunona |
| W3 | Wadera | poziom 4:3 | `wilk_szary` | |
| W4 | Siwy | poziom 4:3 | `wilk_szary` | |
| T1 | Tło Dobromira: trakt z kamieniem milowym | pion 9:16 | `tlo_drzewo` | start prologu |
| T2 | Tło wilków: polana z wilczą jamą | pion 9:16 | `tlo_drzewo` | karty wilków |
| T3 | Tło kupca: wóz na boku | pion 9:16 | `tlo_drzewo` | karta kupca; wóz = wzór wozu na mapie |
| D3 | Dobromir, szeroki zamach | pion 3:4 | `dobromir` | okienko tutorialu |
| kod | chibi Dobromira, kupca; mini wilki i Basior; wóz na mapie (na boku i postawiony, z koniem) | | | po D1, W1, K1 |

Później (P3): ikony miecza Dobromira, tarczy z herbem, sztyletu, księgi i trofeum Basiora (talizman); Dobromir konno; ksiądz Mateusz (osobny wątek, gdy przyjdzie kolej na Brzeziny).

## 3a. Rzeczy Dobromira jako EQ (Arek 23.12)

Po śmierci Dobromira do juków jadą **miecz, hełm i zbroja**, a **tarcza** wraca później z obozu Brunona. Wszystkie cztery to przedmioty w EQ giermka, więc każda potrzebuje grafiki samej rzeczy (`EQ_<rzecz>`: ikona i karta przedmiotu), wyjętej z obrazu `dobromir`, żeby wyglądała dokładnie jak na mistrzu.
Na giermku (warstwa karty, `giermek_<rzecz>`) pojawiają się dopiero **po przekuciu u Gniewosza**, bo są na niego za duże. Te warstwy robi wątek giermka (`design/giermek/karta/`) według tamtej metody, ze wzorem `EQ_<rzecz>` stąd.

**Zbroja = to, co widać na Dobromirze:** kolczuga z kapturem kolczym i spłowiała niebieska tunika z herbem. W kodzie nazywa się dziś „Napierśnik Pana Dobromira” (`armor_d`). **Decyzja Arka 23.12: nowa nazwa „Zbroja Pana Dobromira”** (zmiana w kodzie razem z wdrożeniem prologu: `rycerz-v47.js`, teksty w `story.js` i `rodzina-v50.js` krok 5).

| Krok | Rzecz | Wejście | Zapisz jako |
|---|---|---|---|
| E1 | miecz | `dobromir` | `EQ_miecz_dobromira` |
| E2 | tarcza z herbem | `dobromir` | `EQ_tarcza_dobromira` |
| E3 | hełm z nosalem | `dobromir` | `EQ_helm_dobromira` |
| E4 | zbroja (kolczuga + tunika z herbem) | `dobromir` | `EQ_zbroja_dobromira` |
| E5 | sztylet (broń podręczna) | `EQ_miecz_dobromira` | `EQ_sztylet_dobromira` |

### E5. Sztylet Dobromira
Dołącz do Gemini: `EQ_miecz_dobromira` · Zapisz jako: `EQ_sztylet_dobromira`
```text
Using the sword from this image as the design reference, draw only one short medieval dagger that clearly belongs to the same set: the same steel, the same straight crossguard shape, the same leather-wrapped grip and the same round pommel, only much smaller. The blade is short, straight, double-edged and pointed, about twice as long as the grip. A few small scratches on the blade. No sheath, no hand, no belt. Keep the same pixel-art style, palette, pixel size and the same angle as the sword in the source image. The dagger is centred. Nothing else. Flat plain medium-grey background. The whole dagger has a clear, continuous, dark outline (near-black, one pixel thick) so the steel never blends into the grey. Hard pixel edges, no anti-aliasing, no blur, no shadow.
```

### E1. Miecz Dobromira
Dołącz do Gemini: `dobromir` · Zapisz jako: `EQ_miecz_dobromira`
```text
Remove the knight completely: his head, beard, helmet, mail, surcoat, belt, legs, boots, hands and the shield. Keep only his long sword exactly as it is: the same pixels, the same blade, crossguard, grip and round pommel, the same size and the same angle. Where his gloved hand was holding the grip, draw the rest of the leather-wrapped grip so the whole sword is complete. Flat plain medium-grey background everywhere else. The whole sword has a clear, continuous, dark outline (near-black, one pixel thick) so the steel never blends into the grey. Hard pixel edges, no anti-aliasing, no blur, no shadow.
```

### E2. Tarcza Dobromira
Dołącz do Gemini: `dobromir` · Zapisz jako: `EQ_tarcza_dobromira`
```text
Using the knight's shield from this image as the design reference, draw only that round shield as a single large game item. Show it ALMOST from the front, turned only very slightly (about 10 degrees), so it reads as a round circle: its width must be at least 90 percent of its height, not a narrow ellipse. Keep the same design: the blue-and-gold quartered pattern, the gold inner ring, the iron rim with rivets, the round iron boss in the exact centre, and the scratches. Only a thin sliver of the rim's thickness is visible on one side. Keep the same pixel-art style, palette and pixel size as in the source image. The shield is centred and fills most of the canvas height. Nothing else: no knight, no arm, no sword. Flat plain medium-grey background. A clear, continuous, dark outline (near-black, one pixel thick). Hard pixel edges, no anti-aliasing, no blur, no shadow.
```

### E3. Hełm Dobromira
Dołącz do Gemini: `dobromir` · Zapisz jako: `EQ_helm_dobromira`
```text
Using the knight's helmet from this image as the design reference, draw only that helmet as a single large game item. It is an open Norman nasal helmet: a conical iron dome with ridge strips and rivets, a riveted brow band around the bottom, and ONE straight nose guard going down from the middle front of the band. The brow band is the LOWEST edge of the whole helmet. It has NO cheek guards, NO side flaps, NO ear plates and NO neck guard: nothing hangs below the brow band except the single nose guard. Keep the same dents and rust spots as in the source image. Show it in a slight three-quarter view, turned to the RIGHT like in the source image, seen from very slightly below, so only a thin dark sliver of the inside is visible under the band. No head and no mail coif. Keep the same pixel-art style, palette and pixel size as in the source image. The helmet is centred and fills most of the canvas. Nothing else: no knight, no sword, no shield. Flat plain medium-grey background. A clear, continuous, dark outline (near-black, one pixel thick). Hard pixel edges, no anti-aliasing, no blur, no shadow.
```

### E4. Zbroja Dobromira
Dołącz do Gemini: `dobromir` · Zapisz jako: `EQ_zbroja_dobromira`
```text
Using the knight's armor from this image as the design reference, draw only that armor as a single large game item, as if it stood empty on an invisible stand, seen from the front, turned very slightly to the RIGHT. Most important: the MAIL COIF, the chainmail hood that covers the knight's head under the helmet, is RAISED and stands upright on top of the armor in the shape of an empty head-covering hood: rounded chainmail dome on top, sides covering where the cheeks and neck would be, and an oval face opening that shows only dark inside. Its lower edge spreads over the shoulders, exactly as on the knight in the source image. Below it: the mail shirt with long mail sleeves, the faded dark-blue sleeveless surcoat with the gold trim, the same gold emblem on the chest and the same sewn patches, and the brown leather belt with its buckle. Keep the same design, colors and proportions as in the source image. No head, no face, no beard, no helmet, no hands, no gauntlets, no bracers, no legs, no boots, no sword, no shield. Keep the same pixel-art style, palette and pixel size as in the source image. The armor is centred and fills most of the canvas height. Flat plain medium-grey background. A clear, continuous, dark outline (near-black, one pixel thick). Hard pixel edges, no anti-aliasing, no blur, no shadow.
```

## 3b. Chaber, koń Dobromira (Arek 23.12)

Wzór Arka: `wzory/dobromir_z_koniem.jpg` (Dobromir, osiodłany koń z jukami, Dobromir konno). Koń wycięty jako `wzor_chaber` (też w plikach projektu `prolog-grafiki/`).
Chaber ma swoją kartę (karta konia jest w grze, `ui.js`), a jego **juki** są w prologu źródłem rzeczy: po watasze Dobromir bierze opatrunek z juków Chabra (tutorial leczenia z EQ, opis w wątku prologu). Po śmierci mistrza na Chabrze jadą jego miecz, hełm i zbroja.
Skala: koń do czubka uszu ok. 0,8 wzrostu Dobromira (ok. 265 px natywnie), jak na wzorze.

| Krok | Obraz | Format | Wejścia | Zapisz jako |
|---|---|---|---|---|
| C1 | Chaber osiodłany, z jukami | poziom 4:3 | `wzor_chaber` | `chaber` |
| C2 | Dobromir na Chabrze | poziom 4:3 | `chaber`, `dobromir` | `dobromir_konno` |

### C1. Chaber
Dołącz do Gemini: `wzor_chaber` · Zapisz jako: `chaber`
```text
Redraw the horse from this image as a single, larger animal on a landscape 4:3 canvas with a flat, solid, uniform medium-grey background and nothing else on it. Keep it EXACTLY the same horse: the same dun-grey coat with a dark grey mane and tail, the same bridle and reins, the same brown leather saddle with stirrups, the same blue saddle cloth, the same rolled blanket, leather saddlebags and coiled rope behind the saddle, the same pixel-art style and shading, seen from the side, facing RIGHT, standing calmly. Remove the shadow under the horse. The horse fills about three quarters of the canvas width, the whole animal inside the canvas with a small margin. The horse and all its tack have a clear, continuous, dark outline (dark brown or near-black, one pixel thick) that separates them from the grey background; the grey coat must never blend into the background, and no part of the horse is the same color as the background. No ground, no shadow, no text. Hard pixel edges, no anti-aliasing, no blur.
```

### C2. Dobromir na Chabrze
Dołącz do Gemini: `chaber`, `dobromir` · Zapisz jako: `dobromir_konno`
```text
Edit the first image. Keep the horse, its tack, the pixel-art style, the pixel size, the canvas, the flat medium-grey background, the side view and the facing direction (to the RIGHT) EXACTLY the same. Seat the knight from the second image in the saddle: the same face, beard, helmet, mail, faded blue surcoat with the gold emblem, mail chausses and shoes, his foot in the stirrup, the reins in his left hand, the round blue-and-gold shield on his left arm, the sword in its scabbard at his hip. He is at the correct scale for this horse, as a real man on a real horse. The whole rider and horse stay inside the canvas with a small margin. Everything has a clear, continuous, dark outline (near-black, one pixel thick) that separates it from the grey background. No ground, no shadow, no text. Hard pixel edges, no anti-aliasing, no blur.
```

## 3. Prompty

### D1. Dobromir
Dołącz do Gemini: `wzor_dobromir`, `giermek_tunika` · Zapisz jako: `dobromir`
```text
Draw the old knight from the first image as a single, larger full-body character on a portrait 3:4 canvas with a flat, solid, uniform medium-grey background and nothing else on it. Keep him the same person with the same outfit: the same face with the long grey beard and moustache, the same conical iron helmet with a nose guard, the same mail coif and mail sleeves, the same dark-blue surcoat with the gold trim and the gold emblem on the chest, the same round blue-and-gold shield with the iron boss, the same long sword, the same boots. Make everything look old and well used: the surcoat faded and patched in two places, the mail slightly rusty, the shield scratched. Change his pose to match the young man in the second image: standing, body turned slightly to the right (three-quarter view), feet slightly apart. The arm on the LEFT side of the image hangs naturally at the hip and holds the long sword by the grip, the blade pointing down and slightly forward, the tip at the height of the calf. The arm on the RIGHT side of the image holds the round shield by its inner grip, the shield hanging at his side at hip height, its front with the blue-and-gold pattern facing the viewer, not covering his body. Use the second image as the reference for the pixel size, the shading, the dark outline and the scale: draw him in the same pixel-art style as that young man, about one head taller and much broader in the shoulders, the whole figure from the top of the helmet to the boots, with the whole sword and the whole shield, inside the canvas with a small margin. Every part of the knight, his shield and his sword has a clear, continuous, dark outline (dark brown or near-black, one pixel thick) that separates it from the grey background; the steel of the helmet, the mail and the blade also get this dark outline, so nothing blends into the background. No part of him is the same color as the background. No ground, no shadow, no text. Hard pixel edges, no anti-aliasing, no blur.
```

### D1b. Dobromir: nogawice kolcze zamiast butów (Arek 23.12)
Dołącz do Gemini: `dobromir` · Zapisz jako: `dobromir` (zastąp poprzedni)
```text
Edit this image. Keep the knight, his face, beard, helmet, mail coif, mail shirt, surcoat, belt, gloves, the sword, the shield, the pose, the proportions, the pixel size, the canvas and the flat medium-grey background EXACTLY the same. Change only his legs and feet: replace the brown trousers and the tall brown boots with mail chausses, leg armor of the same slightly rusty riveted mail as his shirt, covering both legs from the hem of the surcoat down to the feet, tied below the knees with thin leather straps, and on the feet simple low dark-brown leather shoes worn over the mail. The legs keep exactly the same position, length and stance. Everything keeps the clear, continuous dark outline (near-black, one pixel thick), so the mail never blends into the grey background. No ground, no shadow, no text. Hard pixel edges, no anti-aliasing, no blur.
```

### W1. Wilk szary
Dołącz do Gemini: `wzor_wilk` · Zapisz jako: `wilk_szary`
```text
Redraw the wolf from this image as a single, larger animal on a landscape 4:3 canvas with a flat, solid, uniform medium-grey background and nothing else on it. Keep it EXACTLY the same wolf: the same lean body, long legs, bushy tail held low, grey fur with a lighter belly and darker back, yellow eyes, ears up, the same pixel-art style and shading, seen from the side, facing RIGHT, standing. The wolf fills about three quarters of the canvas width, the whole animal inside the canvas with a small margin. The wolf has a clear, continuous, dark outline (dark grey-brown or near-black, one pixel thick) that separates it from the grey background; the grey fur must never blend into the background, and no part of the wolf is the same color as the background. No ground, no shadow, no text. Hard pixel edges, no anti-aliasing, no blur.
```

### W2. Basior, szef watahy
Dołącz do Gemini: `wilk_szary` · Zapisz jako: `wilk_basior`
```text
Edit this image. Keep the pixel-art style, the pixel size, the canvas, the flat medium-grey background, the side view and the facing direction (to the RIGHT) EXACTLY the same. Turn the wolf into the leader of the pack: about 20 percent bigger and heavier, a thick ruff of fur on the neck and shoulders, very dark grey almost black fur, an old grey-white muzzle, a torn left ear, an old pale scar across the muzzle, bared teeth, head lowered, ready to leap. Keep the whole wolf inside the canvas with a small margin. The wolf has a clear, continuous, dark outline (near-black, one pixel thick) that separates it from the grey background; no part of the wolf is the same color as the background. No ground, no shadow, no text. Hard pixel edges, no anti-aliasing, no blur.
```

### K1. Kupiec Wojciech
Dołącz do Gemini: `giermek_tunika`, `arkusz_stylu` · Zapisz jako: `kupiec_wojciech`
```text
Draw one new full-body character on a portrait 3:4 canvas with a flat, solid, uniform medium-grey background and nothing else on it. Use the first image (a young man in a blue tunic) as the reference for the pixel size, the shading, the dark outline, the scale, the pose and the position on the canvas: the new character stands the same way, body turned slightly to the right (three-quarter view), feet slightly apart, at the same scale. Use the second image (a row of six characters) as the reference for the overall art style. The character is Wojciech, a travelling merchant of about fifty from a small village in Central Europe in the 13th century: short and round, well-fed, with ruddy cheeks, small clever eyes and a short brown beard going grey. His expression is friendly and shrewd: a slight, polite merchant's smile, eyes a little narrowed, as if he were already counting what you could buy from him. He wears a long red wool robe down to the calves with a brown fur-trimmed collar, a brown wool hood lowered onto his shoulders, a wide brown leather belt, brown trousers and brown leather boots, a little dusty from the road. In his right hand, held at the height of his belly, he clutches a fat brown leather money pouch tied with a cord, the way a merchant holds his savings. No armor, no weapon, no jewelry, no gold. He is about as tall as the young man but much wider. Every part of him and the pouch has a clear, continuous, dark outline (dark brown or near-black, one pixel thick) that separates it from the grey background; no part of him is the same color as the background. No ground, no shadow, no text. Hard pixel edges, no anti-aliasing, no blur.
```

### D2. Dobromir ranny
Dołącz do Gemini: `dobromir` · Zapisz jako: `dobromir_ranny`
```text
Edit this image. Keep the knight, his face, helmet, mail, surcoat, shield, sword, pose, proportions, the pixel size, the canvas and the flat medium-grey background EXACTLY the same. Only add a fresh wolf bite on his left thigh (the leg on the RIGHT side of the image): the mail chausses just below the surcoat are torn open, the broken rings and the leg below soaked with dark red blood down to the knee, a dirty strip of linen tied tightly above the wound, a few drops of blood on the boot. His face is slightly paler, but his expression stays calm and stern. Everything keeps the clear dark outline. No ground, no shadow, no text. Hard pixel edges, no anti-aliasing, no blur.
```

### W3. Wadera
Dołącz do Gemini: `wilk_szary` · Zapisz jako: `wilk_wadera`
```text
Edit this image. Keep the pixel-art style, the pixel size, the canvas, the flat medium-grey background, the side view and the facing direction (to the RIGHT) EXACTLY the same. Turn the wolf into a she-wolf: about 10 percent smaller and slimmer, pale sandy-grey fur with a cream belly and cream legs, a narrower muzzle, ears laid back, tail held low, a wary stance. Keep the whole wolf inside the canvas with a small margin. The wolf has a clear, continuous, dark outline (dark brown or near-black, one pixel thick) that separates it from the grey background; no part of the wolf is the same color as the background. No ground, no shadow, no text. Hard pixel edges, no anti-aliasing, no blur.
```

### W4. Siwy
Dołącz do Gemini: `wilk_szary` · Zapisz jako: `wilk_siwy`
```text
Edit this image. Keep the pixel-art style, the pixel size, the canvas, the flat medium-grey background, the side view and the facing direction (to the RIGHT) EXACTLY the same. Turn the wolf into an old, lean wolf: the same size, but bonier, with light silver-white fur, a darker grey stripe along the back, a few bare patches on the flanks, one cloudy blind eye, a slightly hunched back, head held low. Keep the whole wolf inside the canvas with a small margin. The wolf has a clear, continuous, dark outline (dark grey or near-black, one pixel thick) that separates it from the grey background, so the pale fur never blends into it; no part of the wolf is the same color as the background. No ground, no shadow, no text. Hard pixel edges, no anti-aliasing, no blur.
```

> **Arek 23.12:** osobne tła na razie odpadają. Każda karta (giermek, NPC, wrogowie) dostaje to samo drzewo (`tlo_drzewo`). T2 i T3 pominięte, `tlo_trakt` zostaje w zapasie; D3 (szeroki zamach) odłożony jako opcjonalny. Wóz na mapie powstanie z kodu.

### T1. Tło Dobromira: trakt
Dołącz do Gemini: `tlo_drzewo` · Zapisz jako: `tlo_trakt`
```text
Edit this image. Keep the canvas size, the pixel-art style, the pixel size, the camera angle and the height and look of the ground strip at the bottom EXACTLY the same. Replace the big tree with a forest road scene: a dirt road with wheel ruts on the ground strip, a few pine and birch trunks with green crowns at the left and right edges of the image, low bushes, and a weathered grey milestone with moss on the right side of the road. Keep the middle of the image empty, because a character will stand there later. Everything above the ground that is not a tree, a bush or the milestone is a flat, solid, uniform medium-grey background. Every tree, bush and the milestone has a clear dark outline against the grey. No people, no animals, no text. Hard pixel edges, no anti-aliasing, no blur.
```

### T2. Tło wilków: polana z jamą
Dołącz do Gemini: `tlo_drzewo` · Zapisz jako: `tlo_polana`
```text
Edit this image. Keep the canvas size, the pixel-art style, the pixel size, the camera angle and the height of the ground strip at the bottom EXACTLY the same. Replace the big tree with a dark forest clearing: two thick spruce trunks at the left and right edges, ferns and dry grass on the ground strip, and in the back on the right, low on the ground, a dark wolf den under the big exposed roots of a fallen tree, with a few gnawed bones in front of it. Keep the middle and lower part of the image open, because an animal will stand there later. Cold, muted greens and browns. Everything above the ground that is not a tree, a root or a fern is a flat, solid, uniform medium-grey background. Every element has a clear dark outline against the grey. No people, no animals, no text. Hard pixel edges, no anti-aliasing, no blur.
```

### T3. Tło kupca: wóz na boku
Dołącz do Gemini: `tlo_drzewo` · Zapisz jako: `tlo_woz`
```text
Edit this image. Keep the canvas size, the pixel-art style, the pixel size, the camera angle and the height of the ground strip at the bottom EXACTLY the same. Replace the big tree with the scene of a robbed merchant wagon at the side of a dirt road: in the back on the right, a four-wheeled wooden merchant wagon lying on its side, one wheel torn off its axle and lying on the ground, the off-white canvas cover slashed, two broken wooden crates, a spilled sack of grain and a small barrel on the ground next to it. A brown draught horse stands calmly behind the wagon, still in its harness. A birch and a pine at the left edge. Keep the left and middle part of the foreground open, because a character will stand there later. Everything above the ground that is not the wagon, the horse, the cargo or a tree is a flat, solid, uniform medium-grey background. Every element has a clear dark outline against the grey. No people, no text. Hard pixel edges, no anti-aliasing, no blur.
```

### D3. Dobromir, szeroki zamach
Dołącz do Gemini: `dobromir` · Zapisz jako: `dobromir_zamach`
```text
Edit this image. Keep the knight, his face, helmet, mail, surcoat, shield, sword, the pixel size, the canvas and the flat medium-grey background EXACTLY the same. Change only the pose into a wide horizontal sword sweep: the shield on his left arm held close to the body, the long sword in his right hand swung at waist height to the side, the blade fully extended, the torso twisted, feet planted wide apart, knees bent, the surcoat flaring. Add a thin pale arc of 2 to 3 pixel lines behind the blade to show the motion. The whole figure, the shield and the whole sword stay inside the canvas with a small margin. Everything keeps the clear dark outline. No ground, no shadow, no text. Hard pixel edges, no anti-aliasing, no blur.
```

**Skala (Arek 23.12):** giermek to też wielki chłop. Dorośli NPC mają mniej więcej jego wzrost (Dobromir: 165×330 natywnie wobec 107×319 giermka, wyższy tylko o hełm). Skalę ustala skrypt przy zejściu do siatki (`natyw(..., P=…)`), nie prompt. Wilk: wysokość do czubka uszu ok. 0,42 wzrostu Dobromira (jak w arkuszu stylu), czyli ok. 139 px (wilk szary 196×139).

**Miny (okno rozmowy):** arkusz 3×2 z promptu ogólnego (`design/dialog-portrety/`) z załącznikami `<karta postaci>`, `portrety_brunon` (tylko wzór układu); wynik `portrety_<nazwa>`, cięcie `tnij.py` → `portrety/<nazwa>/`.

## 4. Co robi Claude po każdym obrazie

0. Gdy wycinam sam z szarego tła: `skrypty/czysc.py` (usuwa dziury, szarą obwódkę, cień i okruchy), potem kontrola na jaskrawym tle.
1. Zapis w `zrodla/<nazwa>.png`, zejście do natywnej siatki pikseli (`design/wrogowie/skrypty/natyw.py`), odbicie w lewo.
2. Podgląd: postać na swoim tle, obok giermka w tej samej skali. Ocena Arka.
3. Po D1, W1 i K1: chibi i mini wilki kodem (broda w `chibi.js`, Basior większy), wóz na mapie w dwóch stanach według T3.
4. Po akceptacji: opis wyglądu w `docs/POSTACIE.md`. Do gry dopiero osobnym krokiem.

## Wycinanie tła (Arek 23.12)

`skrypty/tlo.py źródło wynik.png [P]`: zgrywa do siatki, usuwa szare tło, zdejmuje do dwóch szarawych pikseli przed ciemnym konturem i samotne piksele. Sprawdzone na zbroi Dobromira. Nowsze niż `czysc.py`.
