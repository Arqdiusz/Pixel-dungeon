# Karta postaci: grafiki giermka (plan i prompty, 22.12.2026)

Plan obrazów giermka do **karty postaci** (giermek przed drzewem, oręż oparty o pień). Kod gry bez zmian.
Arek generuje obrazy w Nano Banana (Gemini) według promptów z tego pliku, Claude tnie je na warstwy i składa.
Zatwierdzone są ustalenia z sekcji 1. Wszystko oznaczone **propozycja** czeka na zdanie Arka.

Powiązane: [`../USTALENIA.md`](../USTALENIA.md) (metoda różu, stara poza z bronią w dłoni),
`design/OREZ.md` sekcja 6.1 (oręż na pniu, PR #71), `design/PROLOG.md` (PR #72),
`design/EQ-GIERMEK.md` (cechy, rzemieślnicy).

## 1. Ustalenia (Arek, 22.12)

- **Jeden kadr na wszystko.** Wzorem są dwa obrazy Arka z 22.12 w `zrodla/`: `wzor-miecz-tarcza.png` i
  `wzor-topor.png` (PNG 1512×2688, pion 9:16). Giermek i drzewo są w nich identyczne co do piksela, różni się
  tylko oręż. Każdy nowy obraz powstaje z nich (albo z obrazów z nich zrobionych), w tym samym rozmiarze, bez kadrowania.
- Giermek stoi przed drzewem z **pustymi rękami**. Oręż jest oparty o pień jako osobna warstwa, tarcza obok,
  przy broni dwuręcznej bez tarczy, podręczna wbita w pień (szczegóły broni: `OREZ.md` 6.1, nie ten plik).
- **Sloty ubioru na grafice:** tors (klatka i ręce), buty (decydują też o spodniach), rękawice, głowa
  (hełm, czapka, czepiec, kaptur). Pas z 3 fiolkami i 3 talizmanami jest tylko symboliczny: jeden stały wygląd.
- **Poziomy 0 „cudzy”, 1, 2, 3 nie zmieniają grafiki**, tylko poświatę w EQ. Nowy obraz potrzebny jest więc
  tylko dla nowego **rodzaju** rzeczy, nigdy dla poziomu.
- Wszyscy noszą się podobnie: Europa Środkowa à la Polska, XII–XIV w.
- Prolog (Arek, 22.12): start w starej tunice („stara szmata”) z mieczem treningowym; po walce ze zbirami
  gracz **wybiera broń i zbroję po zbirach** (jak startowe stworki w grach na Nintendo). Rzeczy po zbirach to
  najniższy szczebel: szmaty. Stara tunika i miecz treningowy zostają w jukach jako przedmioty fabularne
  (zadanie u kowala: rozebranie na materiały, potem kowal proponuje dopasowanie).

Uwaga: rzeczy zbójeckie wyglądają jak szmaty także po dopasowaniu do poziomu 3, bo poziom nie zmienia grafiki.
Ładniejszy wygląd daje dopiero inny rodzaj (np. czysta przeszywanica od krawca, kolczuga).

## 2. Jak to składamy

**Warstwy karty od tyłu:** tło (drzewo) → broń podręczna → broń → tarcza → korona drzewa → **giermek**.
**Giermek od spodu:** ciało (golas) → buty ze spodniami → tors → rękawice → głowa.

Metoda (ta sama co przy broni w dłoni, tylko giermek na różu zamiast tła):
1. Z wzoru robimy **giermka na różu #FF00FF** (cała reszta obrazu zalana różem).
2. Z niego **golasa na różu** (ta sama poza, tylko bielizna).
3. Każdą rzecz Arek dokłada edycją **golasa na różu**: jedna rzecz na obraz, reszta ciała bez zmian.
   Claude wycina warstwę z różnicy z golasem (poza jest zgodna co do piksela, więc cięcie jest czyste).
4. Tło drzewa bez giermka i bez oręża robimy raz („scena pusta”); koronę Claude wycina z niej sam (maska).
5. Ikona rzeczy w EQ = ta sama wycięta warstwa, przycięta do zawartości.

Siatka pikseli wzoru: wstępnie ok. 5,75 px na piksel gry, czyli ok. 263×467 natywnie (do potwierdzenia na
pierwszym wyniku). Stare warstwy 240×320 z `../warstwy/` są z innego kadru i tu się nie przydadzą.

**Zasady dla Arka przy każdym obrazie:** zawsze nowy czat albo „edytuj ten obraz” na wskazanym pliku;
wynik ma mieć ten sam rozmiar (1512×2688). Jeśli Nano Banana zmieni rozmiar, przytnie kadr, przesunie postać
albo tło przestanie być czystym różem, wygeneruj jeszcze raz zamiast poprawiać. Przysyłaj PNG, nie JPG, jeśli się da.

## 3. Lista obrazów i priorytety

Nazwy plików dla wyników (Claude zapisze je w `zrodla/`).

### Priorytet 1: fundament (bez tego nic nie złożymy)
| # | Obraz | Wejście (wgrać do Nano Banana) | Wynik |
|---|---|---|---|
| 1 | Giermek w tunice na różu | `wzor-miecz-tarcza.png` | `giermek-tunika-roz.png` |
| 2 | Golas na różu | wynik 1 | `golas-roz.png` |
| 3 | Scena pusta (drzewo bez giermka i oręża) | `wzor-topor.png` | `scena-pusta.png` |

### Priorytet 2: start prologu (bez nowych obrazów)
| Rzecz | Slot | Skąd |
|---|---|---|
| Stara tunika („stara szmata”, przedmiot fabularny) | tors | wycina Claude z obrazu 1 (różnica z golasem, do linii pasa i rąbka) |
| Znoszone portki i trzewiki | buty | wycina Claude z obrazu 1 (spodnie + buty) |
| Gołe ręce | rękawice | brak warstwy |
| Goła głowa | głowa | brak warstwy |

Jeśli tunika ma wyglądać biedniej (łaty, postrzępiony rąbek), to jedna edycja obrazu 1 (prompt 1b), zanim powstanie golas.

### Priorytet 3: szmaty po zbirach (poziom 0, wybór po walce)
**Propozycja** zestawu do wyboru. Trzy zbroje do wyboru odpowiadają trzem stylom gry, nakrycie głowy
dochodzi razem ze zbroją, buty i rękawice to dodatkowy łup.

| # | Rzecz | Slot | Przy kim (paczka z `OREZ.md` 6.5) | Pomysł na rolę |
|---|---|---|---|---|
| 4 | Przetarta przeszywanica | tors | zbój-osiłek, włócznik | obrona (Siła) |
| 5 | Łatany skórzany kaftan na koszuli | tors | leśny napastnik | unik, parowanie (Koncentracja) |
| 6 | Wyliniały kożuszek bez rękawów na koszuli | tors | leśny napastnik | wytrzymałość, chłód w obozie |
| 7 | Wełniany kaptur z kołnierzem | głowa | leśny napastnik, zbójca kościelny | do kaftana |
| 8 | Pikowany czepiec | głowa | włócznik, zbój-osiłek | do przeszywanicy |
| 9 | Filcowy kołpak | głowa | leśny napastnik | do kożuszka |
| 10 | Wysokie łatane buty zbója z wełnianymi portkami | buty | każdy zbój | lepsze od trzewików |
| 11 | Skórzane rękawice bez palców | rękawice | każdy zbój | pierwsze rękawice |

### Priorytet 4: dalsze rodzaje (po prologu, kolejność do ustalenia)
- Tors: czysta przeszywanica (od krawca), skórznia, kolczuga z tuniką na wierzch,
  **Rynsztunek Dobromira** (napierśnik na kolczudze, unikat z juk; razem z hełmem).
- Głowa: kapalin, hełm stożkowy z nosalem, kaptur kolczy, **hełm Dobromira**.
- Buty: buty jeździeckie do kolan, buty z nogawicami kolczymi.
- Rękawice: rycerskie z mankietem, kolcze.

Razem: 3 obrazy fundamentu, 8 obrazów szmat po zbirach (priorytet 3), ok. 11 dalszych. Prompty do
priorytetu 4 dopiszę, gdy przyjdzie na nie kolej.

## 4. Prompty (po angielsku, do wklejenia)

### Prompt 1: giermek na różu
Wgraj: `wzor-miecz-tarcza.png`.
> Keep the boy (the squire) exactly as he is: same pixels, same position, same size and the same pose, every part of him including his hair, face, hands, belt, trousers and boots. Replace everything else (the tree, the leaves, the gray sky, the ground, the grass, the sword and the shield) with one solid flat color #FF00FF. Do not change the canvas size and do not crop. No shadow under his feet, no gradients, no glow, no anti-aliasing at the edges.

### Prompt 1b (opcjonalnie): biedniejsza stara tunika
Wgraj: wynik promptu 1.
> Edit this image. Keep the boy, his face, hair, pose, hands, proportions, pixel size, canvas size and the solid magenta #FF00FF background EXACTLY the same, pixel for pixel. Only make his blue tunic look old and poor: two or three small patches of a different faded cloth, a frayed, slightly uneven hem and a small tear on one sleeve. Do not change the shape or outline of the tunic, the colors of the trousers and boots, or anything else. Hard pixel edges, no anti-aliasing, no blur.

### Prompt 2: golas na różu
Wgraj: wynik promptu 1 (albo 1b).
> Edit this image. Keep the boy's head, face, hair, pose, the position of his arms, hands, legs and feet, his body proportions, the pixel size, the canvas size and the solid magenta #FF00FF background EXACTLY the same. Only remove his clothes: no tunic, no sleeves, no belt, no trousers, no boots. Show a slim young male body with a bare chest, bare arms, bare legs and bare feet, wearing only short plain off-white linen underpants. Skin tone the same as his face and hands. The body must stay inside the outline the clothes had. No accessories, no shadow. Hard pixel edges, no anti-aliasing, no blur.

### Prompt 3: scena pusta
Wgraj: `wzor-topor.png`.
> Edit this image. Remove the boy (the squire) and the axe completely. Where they were, continue the scene so it matches the surrounding pixels: the tree trunk with its bark and roots, the gray background and the ground with small grass tufts. Do not change anything else: the same tree, leaves, branches and ground, the same pixel size, canvas size and framing. Nothing new in the scene: no person, no weapon, no shield, no objects. Hard pixel edges, no anti-aliasing, no blur.

### Prompty 4–11: rzeczy na golasie
Wgraj za każdym razem: `golas-roz.png` (wynik promptu 2). Jedna rzecz na obraz. Wklej szablon i wstaw opis z tabeli w miejsce `[RZECZ]`.

> Edit this image. Keep the boy, his face, hair, body, pose, the position of his arms, hands, legs and feet, his proportions, the pixel size, the canvas size and the solid magenta #FF00FF background EXACTLY the same, pixel for pixel. Only add one item of clothing: [RZECZ]. Every part of the body that this item does not cover stays exactly as it is now. No weapon, no shield, no other clothing or accessories. The same pixel-art style and pixel size as the boy, light from the upper left, a dark outline like his. Hard pixel edges, no anti-aliasing, no blur, no shadow on the background.

| # | `[RZECZ]` |
|---|---|
| 4 przeszywanica | a worn, dirty padded quilted jacket (gambeson) of faded off-white linen with vertical quilting lines, reaching to mid-thigh, with long padded sleeves ending at the wrists, a few torn holes with stuffing showing, a frayed hem, some dark stains, tied at the waist with a plain rope |
| 5 kaftan | a scuffed, patched sleeveless brown leather jerkin laced at the front with a leather thong, reaching to the hips, worn over a coarse undyed gray linen shirt with long sleeves ending at the wrists, with two mismatched patches and a cracked old leather belt |
| 6 kożuszek | a ragged sleeveless sheepskin vest with the matted, dirty off-white fleece on the outside, reaching to the hips, worn over a coarse brown wool shirt with long sleeves ending at the wrists and frayed cuffs, tied with a plain leather strap |
| 7 kaptur | a coarse dark-brown wool hood pulled up over the hair, with a short cape over the shoulders and frayed edges; the whole face stays visible |
| 8 czepiec | a dirty cream quilted linen arming cap covering the hair and ears, tied under the chin with two strings; the whole face stays visible |
| 9 kołpak | a shabby round gray felt cap with a turned-up brim, sitting on top of the head with some hair showing below it; the whole face stays visible |
| 10 buty | worn, patched brown leather boots reaching just below the knee, tied with leather straps, and loose faded dark-gray wool trousers tucked into them, with a patch on one knee; the trousers reach up to the waist and cover the underpants |
| 11 rękawice | a pair of worn brown leather work gloves with the fingertips cut off and short cuffs at the wrists, scuffed and darkened; the fingers keep exactly the same position |

## 5. Kolejność pracy

1. Arek: prompty 1, 2 i 3 (1 i 3 można równolegle). Claude sprawdza zgodność pozy co do piksela i siatkę,
   wycina starą tunikę i portki z trzewikami (priorytet 2) i składa pierwszą kartę w artefakcie.
2. Arek ocenia; potem prompty 4–11 w dowolnej kolejności. Claude wycina każdą rzecz i dokłada do podglądu
   (wszystkie zestawienia tors × głowa × buty × rękawice w jednym artefakcie).
3. Dopiero po akceptacji wyglądu: warstwy do gry (osobny krok, ze zmianą kodu karty).
