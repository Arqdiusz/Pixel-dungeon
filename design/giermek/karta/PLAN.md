# Karta postaci: grafiki giermka (plan i prompty, 22.12.2026)

Plan obrazów giermka do **karty postaci** (giermek przed drzewem, oręż oparty o pień). Kod gry bez zmian.
Arek generuje obrazy w Nano Banana (Gemini) według promptów z tego pliku, Claude tnie je na warstwy i składa.
Zatwierdzone są ustalenia z sekcji 1. Wszystko oznaczone **propozycja** czeka na zdanie Arka.

Powiązane: [`../USTALENIA.md`](../USTALENIA.md) (stara poza z bronią w dłoni i metoda różu, tu zastąpiona szarym tłem),
`design/OREZ.md` sekcja 6.1 (oręż na pniu, PR #71), `design/PROLOG.md` (PR #72),
`design/EQ-GIERMEK.md` (cechy, rzemieślnicy).

## 1. Ustalenia (Arek, 22.12)

- **Jeden kadr na wszystko.** Wzorem są dwa obrazy Arka z 22.12 w `zrodla/`: `giermek_na_drzewie_miecz_tarcza.png` i
  `giermek_na_drzewie_topor.png` (PNG 1512×2688, pion 9:16). Giermek i drzewo są w nich identyczne co do piksela, różni się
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

## 2. Referencje (Arek, 22.12, 11:20) i jak to składamy

Pliki w `zrodla/`:
| Plik | Co to | Do czego |
|---|---|---|
| `arkusz_stylu.jpg` | arkusz 6 postaci (giermek, rycerz-mistrz, dziewczyna, osiłek z młotem, wilk, dzik) | **kierunek stylu całej gry**; drugi obraz w promptach na nowe postacie |
| `giermek_bazowy.jpg` (kopia `../zrodla/golas.jpg`) | goły giermek w krótkich gaciach, 1728×2304, siatka 7,2 px → 240×320 | **baza do ubierania** (także łysy i inne szablony); **to wgrywasz do Gemini przy każdej rzeczy** |
| `drzewo_puste.jpg` | drzewo bez niczego (1K, 756×1344) | tło karty |
| `drzewo_miecz_tarcza.jpg` | to samo drzewo z mieczem i tarczą | wzór oparcia oręża (`OREZ.md` 6.1) |
| `giermek_na_drzewie_miecz_tarcza.png`, `giermek_na_drzewie_topor.png` | giermek w tunice na tle drzewa | wzór wyglądu całej karty |

**Stałe nazwy na Dysku Arka.** Arek trzyma referencje na Google Drive pod tymi samymi nazwami co pliki
w `zrodla/` (bez rozszerzenia) i dodaje je w Gemini z Dysku. Każdy prompt zaczyna się linijką
„Dołącz do Gemini: …” z tymi nazwami, w kolejności (pierwszy = obraz do edycji). Nowe pliki wyników
dostają nazwy według tego samego wzoru (`giermek_<rzecz>`, np. `giermek_przeszywanica`).

| Nazwa | Plik w `zrodla/` |
|---|---|
| `arkusz_stylu` | `arkusz_stylu.jpg` |
| `giermek_bazowy` | `giermek_bazowy.jpg` |
| `drzewo_puste` | `drzewo_puste.jpg` |
| `drzewo_miecz_tarcza` | `drzewo_miecz_tarcza.jpg` |
| `giermek_na_drzewie_miecz_tarcza` | `giermek_na_drzewie_miecz_tarcza.png` |
| `giermek_na_drzewie_topor` | `giermek_na_drzewie_topor.png` |

Zmiany wobec pierwszej wersji planu: golasa i pustego drzewa nie generujemy, bo Arek ma oba.
**Róż odpada (decyzja Arka, 22.12, 11:25):** przy wycinaniu z różu na krawędziach zostają różowe przebicia,
widoczne po nałożeniu, a szarość na krawędziach znika. Zostaje **płaskie szare tło jak w `giermek_bazowy`**,
a warunkiem jest **wyraźny ciemny kontur** postaci, ubioru i broni.

**Składanie karty (sprawdzone, `podglad/karta-proba.png`):** giermek wchodzi na kartę 1:1 w swoich
pikselach (ok. 83×260), a drzewo jest zmniejszone do tej samej wielkości piksela. Karta ma wtedy natywnie
216×384 (pion 9:16), giermek stoi po lewej przed pniem jak we wzorze. Baza i obecna tunika (`../warstwy/`)
już tak siedzą.

**Warstwy karty od tyłu:** tło (drzewo) → broń podręczna → broń → tarcza → korona drzewa → **giermek**.
**Giermek od spodu:** ciało łyse → buty ze spodniami → tors → dłonie albo rękawice → włosy → nakrycie głowy → twarz (szczegóły w [`WARSTWY.md`](WARSTWY.md)).

**Metoda dla rzeczy:** Arek wgrywa `giermek_bazowy` (szare tło) i dokłada jedną rzecz na obraz. Claude wycina
warstwę z różnicy z bazą (poza ta sama co do piksela), a granicę z tłem wyznacza ciemny kontur: wszystko
wewnątrz zamkniętego konturu należy do warstwy, nawet gdy ma kolor tła. Wcześniej szarą broń na szarym tle
trzeba było łatać ręcznie, więc rzeczy szare i metalowe (kolczuga, hełm, ostrza, szara wełna) mają w prompcie
osobne zdanie o ciemnym, nieprzerwanym konturze. Całość zgarniana do siatki 240×320. Ikona rzeczy w EQ =
ta sama warstwa przycięta do zawartości.

**Jakość w Nano Banana:** Arek generuje w 1K. Wtedy piksel gry ma ok. 3,6 px obrazu i da się go zgarnąć,
ale krawędzie są mniej pewne. Jeśli przy ubiorze jest do wyboru 2K, lepiej 2K (tak powstały baza, tunika
i bronie). Tło i oręż przy drzewie w 1K wystarczą.

**Zasady przy każdym obrazie:** „edytuj ten obraz” na wskazanym pliku, wynik w tych samych proporcjach (3:4
pion), bez kadrowania. Jeśli postać się przesunie, zmieni pozę albo tło przestanie być płaskie i szare, wygeneruj
jeszcze raz zamiast poprawiać.

## 3. NPC i wrogowie (zasada Arka, 22.12)

- Każdy NPC ma **własną kartę z własnym tłem** (jak giermek z drzewem).
- NPC mogą trzymać narzędzia i broń w rękach; **wrogowie trzymają broń w rękach zawsze**.
- Styl wszystkich postaci = `arkusz_stylu.jpg`; ten obraz idzie jako referencja stylu do promptów na nowe postacie.
  Grafiki NPC i wrogów robią osobne wątki, ten plik dotyczy giermka.

## 4. Lista obrazów giermka i priorytety

### Gotowe
| Rzecz | Slot | Skąd |
|---|---|---|
| Baza (golas) | ciało | `giermek_bazowy.jpg` |
| Tło karty | — | `drzewo_puste.jpg` |
| Stara tunika („stara szmata”, potem przedmiot fabularny) | tors | `../warstwy/baza-tunika.png`, Claude oddzieli tors od spodni i butów |
| Znoszone portki i trzewiki | buty | z tej samej tuniki |
| Gołe ręce, goła głowa | rękawice, głowa | brak warstwy |

### Priorytet 1: szmaty po zbirach (poziom 0, wybór po walce)
**Propozycja** zestawu do wyboru. Trzy zbroje do wyboru odpowiadają trzem stylom gry, nakrycie głowy
dochodzi razem ze zbroją, buty i rękawice to dodatkowy łup.

| # | Rzecz | Slot | Przy kim (paczka z `OREZ.md` 6.5) | Pomysł na rolę |
|---|---|---|---|---|
| 4 | Przetarta przeszywanica | tors | zbój-osiłek, włócznik | obrona (Siła) |
| 5 | Łatany skórzany kaftan na koszuli | tors | leśny napastnik | unik, parowanie (Koncentracja) |
| 6 | Wyliniały kożuszek bez rękawów na koszuli | tors | leśny napastnik | wytrzymałość (więcej staminy) |
| 7 | Wełniany kaptur z kołnierzem | głowa | leśny napastnik, zbójca kościelny | do kaftana |
| 8 | Pikowany czepiec | głowa | włócznik, zbój-osiłek | do przeszywanicy |
| 9 | Filcowy kołpak | głowa | leśny napastnik | do kożuszka |
| 10 | Wysokie łatane buty zbója z wełnianymi portkami | buty | każdy zbój | lepsze od trzewików |
| 11 | Skórzane rękawice bez palców | rękawice | każdy zbój | pierwsze rękawice |

### Priorytet 2: dalsze rodzaje (po prologu, kolejność do ustalenia)
- Tors: czysta przeszywanica (od krawca), skórznia, kolczuga z tuniką na wierzch,
  **Rynsztunek Dobromira** (napierśnik na kolczudze, unikat z juk; razem z hełmem).
- Głowa: kapalin, hełm stożkowy z nosalem, kaptur kolczy, **hełm Dobromira**.
- Buty: buty jeździeckie do kolan, buty z nogawicami kolczymi.
- Rękawice: rycerskie z mankietem, kolcze.

Razem: 8 obrazów szmat po zbirach (priorytet 1), ok. 11 dalszych. Prompty do
priorytetu 2 dopiszę, gdy przyjdzie na nie kolej.

## 5. Prompty (po angielsku, do wklejenia)

Model warstw, kolejność i umowa dla obrazów: [`WARSTWY.md`](WARSTWY.md). Każda rzecz to dwa obrazy:
na giermku (`giermek_<rzecz>`) i sama rzecz (`EQ_<rzecz>`, ikona i karta przedmiotu).

### B0: nowy goły giermek (23.12)
**Dołącz do Gemini: `giermek_tunika`**. Zapisz jako `giermek_bazowy` (zastąp starego na Dysku).
> Edit this image. Keep the man's head, face, hair, stubble, pose, the position of his arms, hands, legs and feet, his body proportions, the pixel size, the canvas size and the flat plain gray background EXACTLY the same, pixel for pixel. Only remove all of his clothes: no tunic, no sleeves, no belt, no trousers, no boots. Show a slim, fit young male body with a bare chest, bare arms, bare legs and bare feet, wearing only short plain off-white linen underpants at the hips. Skin tone the same as his face and hands. The body stays inside the outline the clothes had. A clear dark outline around the whole body, like his current outline. No accessories, no shadow. Hard pixel edges, no anti-aliasing, no blur.

### S1: łysy giermek
**Dołącz do Gemini: `giermek_bazowy`**. Zapisz jako `giermek_lysy`.
> Edit this image. Keep the boy, his face, eyebrows, ears, body, pose, the position of his arms, hands, legs and feet, his proportions, the pixel size, the canvas size and the flat plain gray background EXACTLY the same, pixel for pixel. Only remove all of his hair: make him completely bald, with a smooth natural bald head in the same skin tone as his face, the skull a little smaller than the outline his hair had (no hair volume). The eyebrows stay. A clear dark outline around the head like the rest of his body. Hard pixel edges, no anti-aliasing, no blur, no shadow on the background.

### S2: same dłonie
**Dołącz do Gemini: `giermek_bazowy`**. Zapisz jako `giermek_dlonie`.
> Keep only the boy's two hands, from the wrists down to the fingertips, exactly as they are: same pixels, same position, same size. Replace everything else (the head, the body, the arms above the wrists, the legs and the underwear) with the same flat plain gray as the background. Where his left hand touches his thigh, keep the whole hand with its own dark outline. No shadows, no gradients, no anti-aliasing, no blur.

### R: sama rzecz (ikona i karta przedmiotu), dla każdej rzeczy
**Dołącz do Gemini: `giermek_<rzecz>`** (oryginał z Gemini, nie wycięty). Zapisz jako `EQ_<rzecz>`.
W miejsce `[NAZWA]` wpisz krótką nazwę rzeczy po angielsku (np. `padded gambeson`, `wool hood`).
> Remove the boy completely: his head, hair, skin, hands, legs and underwear. Keep only the [NAZWA] exactly as it is: same pixels, same position, same size and the same shape. Where the boy's body was visible through its openings (the collar, the ends of the sleeves, the hem, the face opening), draw the inside of the [NAZWA] in darker shades of its own colors. Flat plain gray background everywhere else. A clear dark outline, hard pixel edges, no anti-aliasing, no blur, no shadow.


### Prompty 4–12: rzeczy na giermku
Na początku każdego: **Dołącz do Gemini: `giermek_bazowy`**, a dla nakryć głowy (7–9) **`giermek_lysy`**. Jedna rzecz na obraz, wynik zapisz jako `giermek_<rzecz>` (nazwa w tabeli). Wklej szablon i wstaw opis z tabeli w miejsce `[RZECZ]`.

> Edit this image. Keep the boy, his face, hair, body, pose, the position of his arms, hands, legs and feet, his proportions, the pixel size, the canvas size and the flat plain gray background EXACTLY the same, pixel for pixel. Only add one item of clothing: [RZECZ]. Every part of the body that this item does not cover stays exactly as it is now. The item has a clear, continuous dark outline, darker than the item itself, everywhere it touches the gray background, like the boy's own outline, so it never blends into the background. No weapon, no shield, no other clothing or accessories. The same pixel-art style and pixel size as the boy, light from the upper left. Hard pixel edges, no anti-aliasing, no blur, no shadow on the background.

| # i nazwa wyniku | `[RZECZ]` |
|---|---|
| 4 przeszywanica, `giermek_przeszywanica` | a worn, dirty padded quilted jacket (gambeson) of faded off-white linen with vertical quilting lines, reaching to mid-thigh, with long padded sleeves ending at the wrists, a few torn holes with stuffing showing, a frayed hem, some dark stains, tied at the waist with a plain rope |
| 5 kaftan, `giermek_kaftan` | a scuffed, patched sleeveless brown leather jerkin laced at the front with a leather thong, reaching to the hips, worn over a coarse undyed gray linen shirt with long sleeves ending at the wrists, with two mismatched patches and a cracked old leather belt |
| 6 kożuszek, `giermek_kozuszek` | a ragged sleeveless sheepskin vest with the matted, dirty off-white fleece on the outside, reaching to the hips, worn over a coarse brown wool shirt with long sleeves ending at the wrists and frayed cuffs, tied with a plain leather strap |
| 7 kaptur, `giermek_kaptur` | a coarse dark-brown wool hood pulled up over the hair, with a short cape over the shoulders and frayed edges; the whole face stays visible |
| 8 czepiec, `giermek_czepiec` | a dirty cream quilted linen arming cap covering the hair and ears, tied under the chin with two strings; the whole face stays visible |
| 9 kołpak, `giermek_kolpak` | a shabby round gray felt cap with a turned-up brim, sitting on top of the head with some hair showing below it; the whole face stays visible |
| 10 buty, `giermek_buty_zboja` | worn, patched brown leather boots reaching just below the knee, tied with leather straps, and loose faded dark-gray wool trousers tucked into them, with a patch on one knee; the trousers reach up to the waist and cover the underpants |
| 11 rękawice, `giermek_rekawice_bez_palcow` | a pair of worn brown leather work gloves with the fingertips cut off and short cuffs at the wrists, scuffed and darkened; the fingers keep exactly the same position |
| 12 portki i trzewiki (start), `giermek_portki_trzewiki` | plain dark brown linen trousers reaching up to the waist and covering the underpants, tucked into worn brown leather ankle boots with a turned-down cuff |

### Wynik 4: przeszywanica (22.12, 12:55) ✓
Arek wyciął ją sam (PNG z przezroczystością, 1512×2688). Siatka 8,4 px, poza i postać zgodne z bazą co do piksela
(przesunięcie o 28 px gry w poziomie). Warstwa: `warstwy/przeszywanica.png` (240×320), karta: `podglad/karta-przeszywanica.png`.
Wniosek: portki z obecnej tuniki kończą się tam, gdzie zaczynała się tunika, więc spod krótszej przeszywanicy
wystaje udo. Startowe portki i trzewiki trzeba wygenerować na golasie (prompt 12), jak każde buty.
Skrypty: `skrypty/siatka.py` (siatka → natywne piksele), `skrypty/wytnij_tors.py` (tors = obraz minus skóra bazy, dziury w środku zamknięte).

## 6. Kolejność pracy

1. Arek: szablony S1 i S2, potem prompty 4–12 i do każdej rzeczy prompt R. Claude sprawdza zgodność pozy co do piksela i ciągłość konturu,
   wycina rzecz i dokłada do podglądu karty (wszystkie zestawienia tors × głowa × buty × rękawice w artefakcie).
2. Arek ocenia; poprawki tylko przez ponowne generowanie.
3. Dopiero po akceptacji wyglądu: warstwy do gry (osobny krok, ze zmianą kodu karty).
