# Giermek: grafiki i ustalenia (stan 21.12.2026)

Zabezpieczenie tego, co Arek zatwierdził w rozmowach 21.12. Cechy, sloty, kowale, łup i mikstury są w
[`design/EQ-GIERMEK.md`](../EQ-GIERMEK.md) (PR #67), tutaj ich nie powtarzam. Kod gry bez zmian.

## 1. Pliki w tym folderze

| Folder | Co jest |
|---|---|
| `zrodla/` | Oryginały z Nano Banana (JPEG 1728×2304, 1 piksel gry ≈ 7,2 px): `golas.jpg` (baza poprawiona przez Arka), `tunika.jpg`, `skora.jpg` (pierwsza wersja, patrz niżej), `tunika-miecz.jpg`, `tunika-bulawa.jpg`, `miecz-roz.jpg`, `bulawa-roz.jpg` (dłoń z bronią na różu). |
| `warstwy/` | Natywne 240×320: `baza-golas/tunika/skora.png`, `bron-miecz/bulawa.png` (sama broń z dorysowaną rękojeścią, RGBA), `palce-miecz/bulawa.png` (palce na rękojeści, RGBA), `ikona-miecz/bulawa.png` (wycięta broń = ikona slotu w EQ). |
| `zlozenia/` | Wynik nałożenia: 3 bazy × 2 bronie + `podglad-9.png` (wszystkie razem, 2×). |
| `skrypty/` | Skrypty cięcia i składania (Python, numpy/PIL/scipy/cv2), opis w `skrypty/README.md`. |
| `chibi-wzory/` | 3 przykłady Arka mini ludzika chibi do chodu po mapie. |

Kolejność warstw przy składaniu: **ciało/ubiór → broń → palce**.

## 2. Metoda (Nano Banana → warstwy)

1. **Baza naga** (golas w bokserkach). Każdy kolejny obraz powstaje z niej edycją, więc poza zostaje co do piksela.
2. **Ubiór** = cały zestaw na bazie (tunika, skóra). Jeden obraz na zestaw.
3. **Broń**: najpierw giermek z bronią na tunice (ocena wyglądu), potem ten sam obraz z dłonią i bronią na jednolitym różu **#FF00FF**.
4. **Wycinanie** (`skrypty/key.py`): usunięcie jednego koloru na siatce pikseli gry, bez ręcznych poprawek. Dłoń dostaje paletę skóry danej bazy, potem rozdział na broń i palce (`split.py`).

Wycinanie z różnicy obrazów (bez różu) dawało poszarpane krawędzie tam, gdzie broń ma kolor tła lub tuniki. Od 21.12 każda nowa broń idzie przez róż.

## 3. Prompty, które zadziałały (dosłownie)

**Golas** (wejście: giermek w tunice z mieczem; Arek potem sam poprawił: bokserki, bez koszuli):
> Edit this image. Keep the character EXACTLY the same: same face, same brown hair, same pose, same body proportions, same pixel-art style, same pixel size, same canvas size, same flat gray background, same camera angle (full body, front view). Change ONLY the clothing: remove the blue tunic, the belt, the sword and the scabbard. Dress him in a plain, simple white-beige linen undershirt and plain brown linen trousers, with the same brown boots. Empty hands hanging naturally at his sides. No weapon, no armor, no helmet, no shield, no accessories. Do not change the pose, do not crop, do not add shadows or any background elements. Hard pixel edges, no anti-aliasing, no blur.

**Tunika** (wejście: goła baza):
> Edit this image. Keep the character, face, hair, pose, proportions, pixel size, canvas size, flat gray background and camera angle EXACTLY the same. Only add clothing: a simple medieval squire's tunic in muted blue, knee length, with long light-blue-gray linen sleeves visible at the forearms, a plain brown leather belt with a small metal buckle, dark brown trousers, and brown leather ankle boots. Hands empty and bare. No sword, no scabbard, no dagger, no helmet, no shield, no other accessories. Hard pixel edges, no anti-aliasing, no blur, no new shadows.

**Skóra** (wejście: goła baza; to z niej jest `skora.jpg`):
> Edit this image. Keep the character, face, hair, pose, proportions, pixel size, canvas size, flat gray background and camera angle EXACTLY the same. Only add clothing: a brown leather jerkin with a thin belt, leather bracers on the forearms, dark brown trousers, and sturdy brown leather boots. Keep the hands empty and bare. No helmet, no weapon, no shield. Hard pixel edges, no anti-aliasing, no blur, no new shadows.

Arek uznał, że ta wersja wygląda jak łotrzyk. **Skóra poprawiona** (jeszcze niewygenerowana):
> Edit this image. Keep the character, face, hair, pose, proportions, pixel size, canvas size, flat gray background and camera angle EXACTLY the same. Only add clothing: a brown leather jerkin with a laced front worn OVER a plain dark-blue linen tunic with long sleeves visible at the arms (the sleeves are dark-blue linen, not bare skin), a plain brown leather belt with a small metal buckle, dark brown trousers, and sturdy brown leather boots. No bracers, no gloves. Hands bare and empty. No weapon, no helmet, no shield. Hard pixel edges, no anti-aliasing, no blur, no new shadows.

**Miecz** (wejście: tunika). Generator dał ostrze w dół i do przodu, w stronę patrzenia postaci, i tę wersję Arek przyjął:
> Edit this image. Keep the character, clothing, face, hair, pose, proportions, pixel size, canvas size, flat gray background and camera angle EXACTLY the same. Only add one object: a short steel sword held low in the character's hand on the LEFT side of the image (the hand closest to the viewer). The fist firmly wraps around the middle of the brown leather grip, with a small round pommel visible above the fist and the small crossguard just below the fist. The arm hangs naturally at the hip. The blade points diagonally down and slightly outward, about 25 degrees away from the leg, and is short, with the tip ending around the middle of the calf. The sword must not cover the trousers or boots more than necessary. Do not change anything else. Hard pixel edges, no anti-aliasing, no blur, no new shadows.

**Buława** (wejście: tunika):
> Edit this image. Keep the character, clothing, face, hair, pose, proportions, pixel size, canvas size, flat gray background and camera angle EXACTLY the same. Only add one object: a medieval flanged iron mace held in the character's hand on the LEFT side of the image (the hand closest to the viewer). The fist wraps firmly around a short brown wooden handle with a small round pommel at the bottom end, held in exactly the same way and at the same hand position as a sword would be: the arm hangs naturally at the hip, and the mace points forward and down in the direction the character is facing (toward the right side of the image), with the heavy metal head with short flanges at the end, about 60 percent of the length of a short sword. The mace must not cover the face. Do not change anything else. Hard pixel edges, no anti-aliasing, no blur, no new shadows.

**Róż** (wejście: giermek z daną bronią):
> Keep the right hand and the weapon exactly as they are, same pixels, same position, same size. Replace everything else (body, head, clothes, legs, background) with one solid flat color #FF00FF. No shadows, no gradients, no anti-aliasing at the edges.

**Topór** (propozycja, jeszcze nie próbowana; wejście: `miecz-roz.jpg`):
> Edit this image. Remove the hand and the sword. Draw a medieval one-handed iron axe with a short wooden handle and a single broad curved blade, in the exact same position, angle, grip location and overall length as the sword had; the handle runs continuously where the hand was. Same pixel-art style and pixel size. Fill everything else with flat solid magenta #FF00FF. Hard pixel edges, no anti-aliasing, no shadows.

## 4. Pozy z bronią

- **Poza A (zatwierdzona): broń jednoręczna.** Broń w prawej dłoni giermka (po lewej stronie obrazu, ręka bliżej widza), ręka opuszczona przy biodrze, pięść na środku rękojeści, głowica nad pięścią, jelec pod nią. Ostrze w dół i do przodu, w kierunku patrzenia postaci (w prawo na obrazie). Odrzucone: ostrze w dół na zewnątrz (dziwne), ostrze w górę (niepraktyczne). Tarcza w lewej dłoni jako osobna nakładka.
- **Poza B (propozycja, czeka na zgodę Arka): broń dwuręczna** trzymana oburącz po skosie przed ciałem.
- Łuk później, jako tryb polowania.

## 5. Lista grafik

- **Na start:** tunika ✓, skóra (do ponownej generacji promptem „poprawiona”), miecz ✓, buława ✓, topór, tarcze, hełmy (kaptur, czapka), buty, pas (jeden stały wygląd z talizmanami i flaszkami).
- **Później:** Rynsztunek Dobromira (pierwszy unikatowy zestaw fabularny: napierśnik na kolczudze + hełm, przekuty przez Gniewosza), dalsze zestawy fabularne.

## 6. Decyzje Arka (21.12)

- Ubiór to **cały zestaw** (tułów, rękawy, spodnie). **Buty osobno**, z własnymi bonusami. Hełm, broń i tarcza to osobne warstwy.
- Na start tunika, najwyżej kupiona skórznia. Wyżej tylko bardzo drogo albo zestawy unikatowe z fabuły, noszone w całości albo wcale. Kierunek: rycerz, nie łotrzyk. Bez barw pana na starcie.
- Łup z przeciwników można zabrać (limit miejsc), **sprzedać, oddać na przechowanie u księdza albo rozebrać u kowala** na materiały do przekucia. Nie zakłada się go.
- Broń się nie zmienia, tylko jest przekuwana u kowali.
- **Pas na grafice ma jeden stały, ogólny wygląd**: talizmany, pierścienie i mikstury nie zmieniają rysunku postaci ani karty. Konkretne ikony i opisy są tylko w karcie EQ.
- Chód po mapie: **mini pixelowy ludzik chibi (~14×18 px) generowany kodem** z parametrów EQ (wzory w `chibi-wzory/`). Duża grafika tylko na karcie postaci.
- **Mapy nie zmieniamy.**
- **Żadnego 3D** (kukła 3D porzucona, próba Three.js → piksele wypadła słabo).
