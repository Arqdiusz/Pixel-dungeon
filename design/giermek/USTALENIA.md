# Giermek: grafiki i ustalenia (stan 21.12.2026)

Zabezpieczenie tego, co Arek zatwierdził w rozmowach 21.12. Arek = właściciel gry, decyduje o wyglądzie.
**Zatwierdzone** jest wszystko poza miejscami oznaczonymi „propozycja” albo „do ustalenia”. Agent bez
kontekstu: zacznij od sekcji 0 i 8. Cechy, sloty, kowale, łup i mikstury są w
[`design/EQ-GIERMEK.md`](../EQ-GIERMEK.md) (PR #67), tutaj ich nie powtarzam. Kod gry bez zmian.

## 0. Dwie różne grafiki giermka: mapa i karta postaci

| | **A. Mini ludzik na mapie** | **B. Duża postać na karcie** |
|---|---|---|
| Gdzie | okno gry: chód po mapie (pieszo, konno) | karta postaci i okno EQ |
| Wielkość | ok. 12×17 px | 240×320 px |
| Skąd | **rysowany kodem** (`chibi/chibi.js`), piksel po pikselu | **obrazy z Nano Banana**, cięte na warstwy (baza, ubiór, broń, palce) z różu #FF00FF |
| Widoki | przód, tył, bok (bok w ¾), 4 klatki chodu | jedna poza z przodu (poza A, później B) |
| Co go zmienia | parametry EQ | warstwy wybrane w EQ |

Jak to się łączy:
- Oba czytają **te same parametry EQ i karty postaci**: ubiór, hełm, tarcza, broń oraz kolory skóry, włosów i ubioru. Zmiana w EQ zmienia obie grafiki naraz.
- **Mini ludzik NIE jest pomniejszeniem grafiki z Nano Banana.** To osobny, prosty rysunek, który tylko oddaje to samo wyposażenie (hełm, tarcza i broń jako plamy koloru).
- Duża grafika nie trafia na mapę. **Mapy nie zmieniamy.**
- Animowane postacie z arkuszy Nano Banana w skali ok. 25×42 px (np. ksiądz z 20.12) to **osobny temat**. Ten dokument go nie dotyczy.

## 1. Pliki w tym folderze

| Folder | Co jest |
|---|---|
| `zrodla/` | Oryginały z Nano Banana (JPEG 1728×2304, 1 piksel gry ≈ 7,2 px): `golas.jpg` (baza poprawiona przez Arka), `tunika.jpg`, `skora.jpg` (pierwsza wersja, patrz niżej), `tunika-miecz.jpg`, `tunika-bulawa.jpg`, `miecz-roz.jpg`, `bulawa-roz.jpg` (dłoń z bronią na różu). |
| `warstwy/` | Natywne 240×320: `baza-golas/tunika/skora.png`, `bron-miecz/bulawa.png` (sama broń z dorysowaną rękojeścią, RGBA), `palce-miecz/bulawa.png` (palce na rękojeści, RGBA), `ikona-miecz/bulawa.png` (wycięta broń = ikona slotu w EQ). |
| `zlozenia/` | Wynik nałożenia: 3 bazy × 2 bronie + `podglad-9.png` (wszystkie razem, 2×). |
| `skrypty/` | `wytnij_bron.py` = gotowe narzędzie (róż → warstwy i złożenia, sekcja 8); reszta to archiwum łańcucha roboczego. Opis w `skrypty/README.md`. |
| `chibi-wzory/` | 3 przykłady Arka mini ludzika chibi do chodu po mapie (oryginały). |
| `karta/` | Karta postaci przed drzewem (22.12): `PLAN.md` = lista obrazów giermka, priorytety i prompty; `zrodla/` = wzory Arka z drzewem. |
| `chibi/` | Generator mini ludzików: `chibi.js` (silnik, `rysujChibi(ctx, opcje, kierunek, tryb, klatka, x, y, skala)`), `chibi-v1-profil.js` (poprzednia wersja boku), `szablon.html` + `zloz.py` (skleja `index.html` z wzorami). Podgląd: artefakt „Mini ludziki chibi” (4qjir5czANVXQKMSeDMciw). |

Kolejność warstw przy składaniu: **ciało/ubiór → broń → palce**.

## 2. Metoda (Nano Banana → warstwy)

1. **Baza naga** (golas w bokserkach). Każdy kolejny obraz powstaje z niej edycją, więc poza zostaje co do piksela.
2. **Ubiór** = cały zestaw na bazie (tunika, skóra). Jeden obraz na zestaw.
3. **Broń**: najpierw giermek z bronią na tunice (ocena wyglądu), potem ten sam obraz z dłonią i bronią na jednolitym różu **#FF00FF**.
4. **Wycinanie** (`skrypty/wytnij_bron.py`): usunięcie jednego koloru na siatce pikseli gry, bez ręcznych poprawek. Dłoń dostaje paletę skóry danej bazy, potem rozdział na broń i palce (`split.py`).

Wycinanie z różnicy obrazów (bez różu) dawało poszarpane krawędzie tam, gdzie broń ma kolor tła lub tuniki. Od 21.12 każda nowa broń idzie przez róż.

## 3. Prompty, które zadziałały (dosłownie)

**Golas** (wejście: giermek w tunice z mieczem; Arek potem sam poprawił: bokserki, bez koszuli):
> Edit this image. Keep the character EXACTLY the same: same face, same brown hair, same pose, same body proportions, same pixel-art style, same pixel size, same canvas size, same flat gray background, same camera angle (full body, front view). Change ONLY the clothing: remove the blue tunic, the belt, the sword and the scabbard. Dress him in a plain, simple white-beige linen undershirt and plain brown linen trousers, with the same brown boots. Empty hands hanging naturally at his sides. No weapon, no armor, no helmet, no shield, no accessories. Do not change the pose, do not crop, do not add shadows or any background elements. Hard pixel edges, no anti-aliasing, no blur.

**Tunika** (wejście: goła baza):
> Edit this image. Keep the character, face, hair, pose, proportions, pixel size, canvas size, flat gray background and camera angle EXACTLY the same. Only add clothing: a simple medieval squire's tunic in muted blue, knee length, with long light-blue-gray linen sleeves visible at the forearms, a plain brown leather belt with a small metal buckle, dark brown trousers, and brown leather ankle boots. Hands empty and bare. No sword, no scabbard, no dagger, no helmet, no shield, no other accessories. Hard pixel edges, no anti-aliasing, no blur, no new shadows.

**Skóra** (wejście: goła baza; to z niej jest `skora.jpg`):
> Edit this image. Keep the character, face, hair, pose, proportions, pixel size, canvas size, flat gray background and camera angle EXACTLY the same. Only add clothing: a brown leather jerkin with a thin belt, leather bracers on the forearms, dark brown trousers, and sturdy brown leather boots. Keep the hands empty and bare. No helmet, no weapon, no shield. Hard pixel edges, no anti-aliasing, no blur, no new shadows.

Arek uznał, że ta wersja wygląda jak łotrzyk. **Skóra poprawiona** (jeszcze niewygenerowana; prawdopodobnie zastąpiona przez linie ubioru z sekcji 5):
> Edit this image. Keep the character, face, hair, pose, proportions, pixel size, canvas size, flat gray background and camera angle EXACTLY the same. Only add clothing: a brown leather jerkin with a laced front worn OVER a plain dark-blue linen tunic with long sleeves visible at the arms (the sleeves are dark-blue linen, not bare skin), a plain brown leather belt with a small metal buckle, dark brown trousers, and sturdy brown leather boots. No bracers, no gloves. Hands bare and empty. No weapon, no helmet, no shield. Hard pixel edges, no anti-aliasing, no blur, no new shadows.

**Miecz** (wejście: tunika). Generator dał ostrze w dół i do przodu, w stronę patrzenia postaci, i tę wersję Arek przyjął:
> Edit this image. Keep the character, clothing, face, hair, pose, proportions, pixel size, canvas size, flat gray background and camera angle EXACTLY the same. Only add one object: a short steel sword held low in the character's hand on the LEFT side of the image (the hand closest to the viewer). The fist firmly wraps around the middle of the brown leather grip, with a small round pommel visible above the fist and the small crossguard just below the fist. The arm hangs naturally at the hip. The blade points diagonally down and slightly outward, about 25 degrees away from the leg, and is short, with the tip ending around the middle of the calf. The sword must not cover the trousers or boots more than necessary. Do not change anything else. Hard pixel edges, no anti-aliasing, no blur, no new shadows.

**Buława** (wejście: tunika):
> Edit this image. Keep the character, clothing, face, hair, pose, proportions, pixel size, canvas size, flat gray background and camera angle EXACTLY the same. Only add one object: a medieval flanged iron mace held in the character's hand on the LEFT side of the image (the hand closest to the viewer). The fist wraps firmly around a short brown wooden handle with a small round pommel at the bottom end, held in exactly the same way and at the same hand position as a sword would be: the arm hangs naturally at the hip, and the mace points forward and down in the direction the character is facing (toward the right side of the image), with the heavy metal head with short flanges at the end, about 60 percent of the length of a short sword. The mace must not cover the face. Do not change anything else. Hard pixel edges, no anti-aliasing, no blur, no new shadows.

**Róż** (wejście: giermek z daną bronią):
> Keep the right hand and the weapon exactly as they are, same pixels, same position, same size. Replace everything else (body, head, clothes, legs, background) with one solid flat color #FF00FF. No shadows, no gradients, no anti-aliasing at the edges.

**Topór** (propozycja, jeszcze nie próbowana; wejście: `miecz-roz.jpg`):
> Edit this image. Remove the hand and the sword. Draw a medieval one-handed iron axe with a short wooden handle and a single broad curved blade, in the exact same position, angle, grip location and overall length as the sword had; the handle runs continuously where the hand was. Same pixel-art style and pixel size. Fill everything else with flat solid magenta #FF00FF. Hard pixel edges, no anti-aliasing, no shadows.

## 4. Pozy i warstwy broni

- **Poza A (zatwierdzona): broń jednoręczna.** Broń w prawej dłoni giermka (po lewej stronie obrazu, ręka bliżej widza), ręka opuszczona przy biodrze, pięść na środku rękojeści, głowica nad pięścią, jelec pod nią. Ostrze w dół i do przodu, w kierunku patrzenia postaci (w prawo na obrazie). Odrzucone: ostrze w dół na zewnątrz (dziwne), ostrze w górę (niepraktyczne). Tarcza w lewej dłoni jako osobna nakładka.
- **Poza B (propozycja, czeka na zgodę Arka): broń dwuręczna** trzymana oburącz po skosie przed ciałem.
- Łuk później, jako tryb polowania.
- **Palce i broń to osobne warstwy.** Nowa broń = obraz giermka (ta sama poza), na którym wszystko poza dłonią i bronią jest zalane różem #FF00FF; z niego skrypt robi warstwę broni, palców i ikonę.

## 5. Ubiór: dwie linie po trzy poziomy (DO USTALENIA, niezatwierdzone)

Arek zapowiedział (21.12, 12:40), że sam opisze projekt tunik. Wszystko w tej sekcji to propozycja Claude, nie decyzja. Zasada od Arka: każdy poziom coś dokłada (korpus, ramiona, dół).

| Poziom | Linia tuniki (tkanina) | Linia skórzana |
|---|---|---|
| I | tunika giermka (obecna niebieska, spodnie i buty brązowe) | skórzana kamizela ze szwami i ćwiekami na białej koszuli |
| II | + miękkie skórzane naramienniki i karwasze | + warstwowe naramienniki i karwasze |
| III | + skórzane nogawice (spodnie wzmocnione skórą) i krótka skórzana spódniczka na biodrach | + spódnica z nabijanych płatów i wzmocnione nogawice (pełny wzór) |

**Wzór linii skórzanej** (zdjęcie od Arka, leży w plikach projektu, nie w repo, bo to obce zdjęcie): ciężka brązowa skóra z nabijanymi płatami na korpusie, warstwowe naramienniki, sznurowane karwasze, spódnica z prostokątnych nabijanych płatów do kolan, pod spodem biała koszula z długimi rękawami.

**Kolejność generowania:** najpierw poziom III (z referencją), potem II i I przez usuwanie elementów („usuń dół”, „usuń naramienniki i karwasze”), żeby krój i kolory były wspólne. Prompty na skórę I i II jeszcze nie istnieją.

**Skóra III** (wejście: goła baza + zdjęcie zbroi jako referencja):
> Edit the first image (the squire). Keep the character, face, hair, pose, proportions, pixel size, canvas size, flat gray background and camera angle EXACTLY the same. Only add clothing, using the second image as a style reference but simplified for pixel art: a plain white linen shirt with long sleeves visible at the arms, a brown leather cuirass made of layered studded leather panels with a few metal studs, simple layered leather shoulder pieces (pauldrons) on both shoulders, a leather belt with a small metal buckle, a short skirt of hanging studded leather straps to mid-thigh, dark brown trousers, leather forearm bracers laced with straps, and sturdy brown leather boots. Hands bare and empty. No weapon, no helmet, no shield. Keep shapes simple and readable at small size, not too much detail. Hard pixel edges, no anti-aliasing, no blur, no new shadows.

**Tunika II** (wejście: obraz tuniki):
> Edit this image. Keep the character, face, hair, pose, proportions, pixel size, canvas size, flat gray background and camera angle EXACTLY the same, and keep the blue tunic, belt, trousers and boots exactly as they are. Only add: simple brown leather shoulder pads (pauldrons) over both shoulders and brown leather laced bracers on both forearms. Hands bare and empty. No weapon, no helmet, no shield. Hard pixel edges, no anti-aliasing, no blur, no new shadows.

**Tunika III** (wejście: obraz z tuniką II):
> Edit this image. Keep everything EXACTLY the same (character, face, hair, pose, proportions, pixel size, canvas, background, tunic, shoulder pads, bracers, belt, boots). Only change the lower body: replace the plain trousers with brown leather-reinforced trousers with a visible knee patch, and add a short brown leather skirt of hanging straps around the hips just below the belt. No weapon, no helmet, no shield. Hard pixel edges, no anti-aliasing, no blur, no new shadows.

## 6. Lista grafik

- **Na start:** tunika ✓ (projekt tunik do ustalenia z Arkiem), skóra (do ponownej generacji, patrz sekcja 5), miecz ✓, buława ✓, topór, tarcze, hełmy (kaptur, czapka), buty, pas (jeden stały wygląd z talizmanami i flaszkami).
- **Później:** Rynsztunek Dobromira (pierwszy unikatowy zestaw fabularny: napierśnik na kolczudze + hełm, przekuty przez Gniewosza), dalsze zestawy fabularne.

## 7. Decyzje Arka (21.12)

- Ubiór to **cały zestaw** (tułów, rękawy, spodnie). **Buty osobno**, z własnymi bonusami. Hełm, broń i tarcza to osobne warstwy.
- Fabuła: giermek zostaje **pasowany na rycerza przez Dobromira w prologu**. Na start tunika, najwyżej kupiona skórznia. Pierwszy unikat to **Rynsztunek Dobromira** (hełm + napierśnik z juk, przekuty przez Gniewosza). Zbroja pana jest dla giermka za duża, można ją tylko przekuć. Wyżej tylko bardzo drogo albo zestawy unikatowe z fabuły, noszone w całości albo wcale. Kierunek: rycerz, nie łotrzyk. Bez barw pana na starcie.
- Łup z przeciwników można zabrać (limit miejsc), **sprzedać, oddać na przechowanie u księdza albo rozebrać u kowala** na materiały do przekucia. Znalezionej zbroi nie zakłada się od razu: trzeba ją **przeszyć na miarę** (taniej) albo **uszyć od zera** (za duże pieniądze).
- Broń się nie zmienia, tylko jest przekuwana u kowali.
- **Pas na grafice ma jeden stały, ogólny wygląd**: talizmany, pierścienie i mikstury nie zmieniają rysunku postaci ani karty. Konkretne ikony i opisy są tylko w karcie EQ.
- Chód po mapie: **mini pixelowy ludzik chibi (~12×17 px) generowany kodem** z parametrów EQ (generator w `chibi/`, wzory w `chibi-wzory/`); przy chodzie w bok widok ¾. Duża grafika tylko na karcie postaci.
- **Mapy nie zmieniamy.**
- **Żadnego 3D** (kukła 3D porzucona, próba Three.js → piksele wypadła słabo).

## 8. Dla agenta: co robić dalej

**Nie rób:** żadnego 3D (Three.js, kukła 3D), żadnych zmian map, żadnych zmian w kodzie gry
(`assets/js/*`) bez wyraźnej prośby Arka, żadnego noszenia łupu jak w hack'n'slashu. Nowy wygląd
najpierw jako projekt do oceny w artefakcie (zasada z `AGENTS.md`), do gry dopiero po akceptacji.

**Jak dodać nową broń (procedura):**
1. Daj Arkowi prompt broni wzorowany na mieczu/buławie z sekcji 3 (wejście: `zrodla/tunika.jpg`). Arek generuje w Nano Banana i ocenia wygląd.
2. Zaakceptowany obraz Arek przepuszcza przez prompt „Róż” (sekcja 3) i przysyła wynik.
3. Zapisz go jako `zrodla/<nazwa>-roz.jpg` i uruchom `python3 design/giermek/skrypty/wytnij_bron.py design/giermek/zrodla/<nazwa>-roz.jpg <nazwa>`.
4. Obejrzyj `zlozenia/podglad-<nazwa>.png` w powiększeniu. Dłoń musi leżeć tam, gdzie ręka bazy; jeśli generator ją przesunął, poproś o nowy obraz zamiast łatać ręcznie.
5. Pokaż Arkowi podgląd (artefakt), po akceptacji commit nowych plików w tym folderze.

Nowy ubiór działa inaczej: to cała nowa baza (obraz z Nano Banana z gołej bazy), którą trzeba
sprowadzić do 240×320 (siatka 7,2 px, jak `snap.py` w archiwum skryptów); na razie nie ma na to
gotowego narzędzia.

**Kolejka (21.12, w tej kolejności):**
1. Czekać na opis tunik od Arka, potem ustalić linie ubioru (sekcja 5) i wygenerować bazy.
2. Topór (prompt w sekcji 3), potem tarcze jako nakładka w lewej dłoni.
3. Hełmy (kaptur, czapka), buty (osobny slot), pas ze stałym wyglądem.
4. Decyzja Arka o pozie B (dwuręczna).
5. Mini ludziki chibi: dopasować `chibi/chibi.js` do tych samych parametrów EQ (wątek generatora chibi).
6. Odpowiedzi Arka na pytania z `design/EQ-GIERMEK.md` (sekcja 8 tamtego pliku), potem wdrożenie w grze małymi krokami.
7. Rynsztunek Dobromira i dalsze zestawy fabularne.
