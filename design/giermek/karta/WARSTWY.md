# Model warstw giermka (karta postaci i EQ)

Projekt z 22.12.2026 na prośbę Arka: z jednej bazy robimy elementy nakładane warstwami, a każda rzecz od razu
daje też grafikę do EQ (ikona i karta przedmiotu). Kod gry bez zmian. Plan obrazów i prompty: [`PLAN.md`](PLAN.md).

## 0. Nowy wzór giermka (23.12)

Arek zmienił giermka na doroślejszego (twarz dorosła, krótkie brązowe włosy, lekki zarost). Wzór:
`zrodla/giermek_tunika.png` (1728×2304, tło przezroczyste, siatka ok. 5,8 px, czyli ok. 298×397 natywnie,
postać ok. 320 px wysokości). Poza jest inna niż u starego giermka, więc **wszystkie szablony i warstwy
powstają od nowa** z tego obrazu, w tej kolejności:

1. `giermek_bazowy` (nowy) = goły w gaciach, z `giermek_tunika` (prompt B0 w `PLAN.md`).
2. `giermek_lysy` z nowego `giermek_bazowy` (S1), `giermek_dlonie` (S2).
3. Rzeczy na nowym `giermek_bazowy` (przeszywanica, portki z trzewikami, kaftan…) i do każdej `EQ_<rzecz>`.
4. Sama tunika z wzoru to startowa „stara szmata”: tors wycinany z `giermek_tunika` (różnica z nowym golasem),
   portki pod nią z osobnego obrazu (tunika zakrywa ich górę).

**Stan 23.12, 05:45:** nowy `giermek_bazowy` jest i pasuje do tuniki co do piksela. Wspólna siatka dla wszystkich obrazów nowego wzoru: okres 5,84 px, faza (y 0,51, x 4,19) → natywnie 295×394 (`skrypty/natyw.py`, `natyw(plik, 5.84, (0.51, 4.19))`). Warstwy: `warstwy/baza-golas.png`, `warstwy/baza-tunika.png`, a od 05:50 też `warstwy/cialo-lysy.png` (baza z łysą głową do y<100), `warstwy/wlosy.png`, `warstwy/twarz.png` (elipsa: środek 153×81, promienie 17,5×18), podgląd `podglad/glowa-warstwy.png`; od 05:55 `warstwy/dlon-przednia.png` i `warstwy/dlon-tylna.png` (podział na x=147, górne rzędy obrysu nadgarstka zdjęte); od 06:00 `warstwy/przeszywanica.png` i karta `podglad/karta-tunika-przeszywanica.png`.

Karta: giermek wchodzi 1:1 (ok. 320 px), drzewo skalowane do tej samej wielkości piksela, karta natywnie 270×480; giermek przy x=22, stopy 6 px nad dolną krawędzią (Arek 23.12: niżej, żeby stopa nie wchodziła na kamień).

## 1. Warstwy od spodu

| # | Warstwa | Skąd | Uwagi |
|---|---|---|---|
| 1 | **Ciało łyse** | `giermek_lysy` (prompt S1) | skóra, gacie, uszy, twarz; bez włosów |
| 2 | **Buty ze spodniami** (slot „buty”) | `giermek_<buty>` na `giermek_bazowy` | buty decydują o spodniach; spodnie zawsze od pasa |
| 2b | **Dłoń tylna** albo tylna rękawica | `giermek_dlonie` (prompt S2), część po prawej stronie obrazu | **nad torsem** w nowym wzorze (23.12: przy warstwie „przód” mankiet jest otwarty, więc dłoń tylna musi go zakryć; w starym wzorze była pod torsem) |
| 3 | **Tors** (slot „tors”) | `giermek_<tors>` na `giermek_bazowy` | klatka, ręce do nadgarstka, pas razem z torsem |
| 4 | **Dłoń przednia** albo przednia rękawica (slot „rękawice”) | `giermek_dlonie` (lewa strona obrazu) albo `giermek_<rekawice>` | nad torsem, więc rękaw nigdy nie ucina dłoni |
| 5 | **Włosy** | `giermek_bazowy` minus `giermek_lysy` (wycina Claude) | tylko gdy nakrycie ich nie chowa (goła głowa, kołpak, czapka) |
| 6 | **Nakrycie głowy** (slot „głowa”) | `giermek_<nakrycie>` na `giermek_lysy` | kaptur, czepiec, kołpak, hełm |
| 7 | **Twarz** | owal twarzy z `giermek_bazowy` (wycina Claude) | wkładana na nakrycie, więc twarz zawsze ta sama |
| 8 | **Przód nakrycia** (opcjonalnie) | część nakrycia leżąca na owalu twarzy | np. nosal hełmu, brzeg kaptura kolczego; reszta nakrycia pod twarzą |

Pas z 3 fiolkami i 3 talizmanami nie jest osobną warstwą: każdy tors ma swój pas (sznurek, rzemień).

Każda warstwa to PNG 240×320 z przezroczystością, w kadrze bazy (ten sam punkt 0,0). Złożenie = nałożenie
po kolei, bez przesuwania. Na kartę idzie całość 1:1 (ok. 83×260), drzewo pod spodem (`PLAN.md`, sekcja 2).

## 2. Umowa dla każdego obrazu (żeby warstwy do siebie pasowały)

Wszystkie obrazy powstają z jednej bazy i mają tę samą pozę co do piksela. Dodatkowo:

- **Tors**: rękawy kończą się na nadgarstku, tuż nad dłonią (dłoń leży wyżej w warstwach i przykryje
  brzeg rękawa); dół sięga co najmniej bioder i zakrywa górę spodni; kołnierz nie zasłania brody.
  Dłoni, głowy i nóg poniżej rąbka nie zmieniamy.
- **Buty ze spodniami**: spodnie od pasa w górę zakrywają gacie w całości (tors i tak przykryje górę).
- **Nakrycie głowy**: generowane na łysym, żeby dopasowało się do kształtu czaszki i nic nie wystawało.
  Owal twarzy zostaje odsłonięty. Może sięgać na barki (pelerynka kaptura), bo leży nad torsem.
- **Rękawice**: zastępują dłonie, sięgają kawałek na rękaw (mankiet).
- **Wszystko**: wyraźny, ciągły ciemny kontur na styku z szarym tłem (decyzja Arka z 11:25).

**Kołnierz i szyja (pytanie Arka, 23.12).** Osobnej „przedniej” wersji torsu nie robimy, bo warstwa torsu
już nią jest: wycinamy z obrazu na giermku tylko piksele, które tam widać. Tylna część kołnierza, schowana
za szyją, w ogóle do warstwy nie trafia, a przednia leży na szyi tak, jak narysował ją generator. Dlatego
sama rzecz (`EQ_`) nie nadaje się na warstwę: ma dorysowane wnętrze kołnierza. Wyjątek, który dostanie
osobną warstwę „przód”: rzecz, która musi leżeć **nad** głową, twarzą albo nakryciem, np. kołnierz kolczy
zakrywający brodę albo wysoki kołnierz na pelerynce kaptura. Takie rzeczy dodamy, gdy się pojawią.

**Rozcięcia i prześwity (Arek, 23.12).** Ciemne wnętrze rzeczy widoczne w rozcięciu poły (tył przeszywanicy między połami) usuwamy z warstwy, żeby przez rozcięcie było widać warstwę spod spodu (gacie, portki).

## 3. Jedna rzecz = dwa obrazy

1. **Na giermku** (`giermek_<rzecz>`): rzecz założona na bazę. Z niego Arek wycina element (PNG z
   przezroczystością, pełny kadr), a Claude robi z niego warstwę: zgarnia siatkę, dopasowuje do bazy,
   zostawia tylko to, co należy do rzeczy (bez skóry i włosów bazy).
2. **Sama rzecz** (`EQ_<rzecz>`): ten sam obraz, z którego Gemini usuwa chłopca, a rzecz zostaje
   w tym samym miejscu, z dorysowanym środkiem (wnętrze kołnierza, rękawów, kaptura). To jest **ikona w EQ
   i grafika na karcie przedmiotu**. Do warstwy się nie nadaje, bo wnętrze kołnierza przykryłoby szyję.

## 4. Szablony z bazy (raz, na start)

| Kod | Plik wyniku | Wejście | Co robi |
|---|---|---|---|
| S1 | `giermek_lysy` | `giermek_bazowy` | ta sama postać bez włosów: podstawa nakryć głowy i warstwa ciała |
| S2 | `giermek_dlonie` | `giermek_bazowy` | same dłonie od nadgarstka na szarym tle; lewa dłoń leży na udzie, więc tylko generator czysto ją oddzieli |
| — | włosy, twarz | wycina Claude z S1 i bazy | włosy = różnica bazy i łysego; twarz = owal od brwi do brody, bez uszu |

Prompty S1 i S2 są w `PLAN.md`, sekcja 5.

## 5. Opis rzeczy w danych (do wdrożenia później)

Każda rzecz dostaje wpis, np.:
```
{ slot: 'glowa', id: 'kaptur_welniany', warstwa: 'glowa-kaptur.png', przod: null,
  ikona: 'rzecz-kaptur.png', wlosy: false }
```
`wlosy` mówi, czy przy tym nakryciu rysować warstwę włosów; `przod` to opcjonalna warstwa 8. Poziom 0–3
nie zmienia pliku, tylko poświatę w EQ.

## 6. Stary wzór (22.12, archiwum)

Wszystko niżej zrobione na pierwszym, dziecięcym giermku; pliki przeniesione do `stary-wzor/` (ścieżki `warstwy/`, `eq/`, `podglad/` znaczą tam `stary-wzor/warstwy/` itd.). Metoda się sprawdziła, warstwy trzeba zrobić od nowa na nowym wzorze.

- Portki z trzewikami (22.12, 14:03): `warstwy/buty-portki_trzewiki.png` i `eq/EQ_portki_trzewiki.png`. Obraz EQ od razu
  pasuje do bazy co do piksela, więc przy butach **obraz EQ = warstwa** (wnętrze pasa i tak przykrywa tors).
- Pierwszy pełny zestaw na karcie: `podglad/karta-zestaw1.png` (ciało, portki, dłoń tylna, przeszywanica, dłoń przednia, włosy, twarz).

- Dłonie (22.12, 13:50): `warstwy/dlon-przednia.png` i `warstwy/dlon-tylna.png` (z `warstwy/dlonie.png`), zgodne z bazą (dx=dy=0), druga wersja od Arka (13:56), górny rząd ciemnego obrysu nadgarstka usunięty, żeby na gołej ręce nie było szwu (`podglad/dlonie-v2.png`).
- Ciało łyse, włosy i twarz (22.12, 13:45): `warstwy/cialo-lysy.png` (baza, głowa z `giermek_lysy`), `warstwy/wlosy.png`, `warstwy/twarz.png` (owal: środek 124,5×67,5, promienie 17×16,5, bez włosów). Łysy pasuje do bazy co do piksela. Złożenie ciało + włosy + twarz daje bazę (`podglad/glowa-warstwy.png`). Skrypt `skrypty/wyrownaj.py` zgarnia siatkę i ustawia obraz w kadrze bazy.

- Baza `giermek_bazowy` = `../zrodla/golas.jpg` (240×320 natywnie).
- Przeszywanica: warstwa `warstwy/przeszywanica.png` zgodna z modelem (rękawy do nadgarstka, dłonie z bazy).
- Stara tunika: `../warstwy/baza-tunika.png`, do rozdzielenia na tors oraz portki z trzewikami (portki
  będą z promptu 12, bo w tunice ich góra jest zakryta).


## 7. Warstwa z ikony EQ (próba Arka, 23.12)

Przeszywanica: `EQ_przeszywanica` (Gemini usuwa postać z `giermek_przeszywanica`) → `EQ_przeszywanica_przod` (Gemini usuwa wnętrze/tył w rozcięciach, kołnierzu i mankietach, Arek wycina tło). Gemini zachował położenie: po zgarnięciu do siatki warstwa trafia w ciało z przesunięciem 0,0 (zgodność obrysu 96%). Wynik jest czystszy niż moje wycięcie z obrazu noszonego, więc to jest obecna warstwa `warstwy/przeszywanica.png`. Wzór na kolejne torsy: giermek_<rzecz> → EQ_<rzecz> → EQ_<rzecz>_przod.

**Decyzja 23.12, 06:17 (Arek):** zostajemy przy wycinaniu z obrazu noszonego (`giermek_<rzecz>`), a Arek poprawia w razie potrzeby. Obecna `warstwy/przeszywanica.png` to moje wycięcie poprawione przez Arka (porównanie: `podglad/porownanie-przeszywanica.png`, lewa = wybrana). Sposób `_przod` zostaje jako zapasowy.

**Lista kontrolna przy każdym wycięciu torsu (przed oddaniem Arkowi):**
1. Rozcięcia pół, kołnierz, mankiety, dziury: ciemne wnętrze lub tył rzeczy usunięte, przez otwór widać warstwę spod spodu.
2. Szare tło pod pachami i między ramieniem a tułowiem usunięte.
3. Skóra ciała przy dole, przy szyi i na nadgarstkach nie weszła do warstwy.
4. Złożenie na ciele z obiema dłońmi na wierzchu obejrzane w powiększeniu ×4, zwłaszcza mankiety i dół.

**Portki z trzewikami (23.12, 06:35):** `giermek_portki_trzewiki` trafia w bazę 0,0. Warstwa `warstwy/portki-trzewiki.png` = różnica z gołą bazą od pasa w dół, bez szarego tła i skóry, z obrysem nogawek; tam, gdzie w kroczu prześwitywał obrys nóg bazy, piksele w kolorze obrysu portek. Pod dłońmi warstwa ma dziury (zasłania je dłoń). Z przeszywanicy usunięte 20 pikseli skóry przy dolnym brzegu. Podgląd `podglad/karta-portki.png`.

**Decyzja 23.12, 07:40 (Arek): torsy robimy metodą `_przod`.** `giermek_<rzecz>` (tylko źródło) → `EQ_<rzecz>` (ikona) → `EQ_<rzecz>_przod` (warstwa; Arek wycina tło, ja zgarniam do siatki i sprawdzam). Gemini bywa nadgorliwy: w kaftanie usunął też koszulę widoczną między połami pod pasem, choć to przód. Takie miejsca uzupełniam pikselami z `EQ_<rzecz>` (obie wersje trafiają w siebie 0,0). Kaftan: `warstwy/kaftan.png`, `eq/kaftan.png`, podgląd `podglad/karta-kaftan.png`.

**Zmiana wyglądu postaci:** twarz, włosy, zarost = osobne warstwy, ubiór zostaje; kolor skóry = przemalowanie paletą; zmiana sylwetki lub pozy = wszystkie warstwy ubioru od nowa. Obecna sylwetka ma być ostateczna.

**Kożuszek (23.12, 07:55):** z `EQ_kozuszek_przod` Gemini zostawił tylny brzeg kołnierza na szyi; usunięty tam, gdzie na `giermek_kozuszek` widać skórę szyi (tylko y<120). Warstwa `warstwy/kozuszek.png`, ikona `eq/kozuszek.png`, podgląd trzech torsów `podglad/karta-trzy-torsy.png`.

**Buty zbója (23.12, 08:00):** warstwa = `EQ_buty_zboja` (trafia 0,0) bez wnętrza pasa (usunięte tam, gdzie na obrazie noszonym widać skórę brzucha). `warstwy/buty-zboja.png`, `eq/buty-zboja.png`, podgląd `podglad/karta-zboj-kozuszek.png`.

**Kaptur (23.12, 08:10):** z `giermek_kaptur` (wersja bez włosów spod kaptura; druga próba Gemini dorysowała grzywkę). Warstwa = różnica z łysym ciałem, bez skóry i obrysu ciała, wnętrze kaptura wokół twarzy zostaje (to przód). Kolejność: ... tors, dłonie, nakrycie głowy, twarz; włosy wyłączone. `warstwy/glowa-kaptur.png`, podgląd `podglad/karta-kaptur-kaftan.png`. Ikona czeka na `EQ_kaptur`.

**Włosy pod nakryciem (Arek, 23.12, 08:05):** bohater nie łysieje pod kapturem. Nakrycie generujemy na łysym (bez włosów w warstwie), a warstwę `wlosy.png` kładziemy NA twarzy, przyciętą do otworu nakrycia (piksele włosów tylko tam, gdzie nakrycie jest przezroczyste wewnątrz swojego obrysu). Gra liczy to przy wczytaniu, więc nie ma dodatkowych plików, a zmiana fryzury działa ze wszystkimi nakryciami. Kolejność: ciało → buty → tors → dłonie → nakrycie → twarz → włosy (przycięte). Podgląd `podglad/kaptur-wlosy.png`.

**Kaptur, wersja 2 (23.12, 14:00):** warstwa z `EQ_kaptur_przod` (Gemini usuwa postać z `giermek_kaptur_1`, zostawia ciemne wnętrze wokół twarzy). Trafia 0,0. Moje wycięcie z różnicy Arek odrzucił. Nakrycia głowy też robimy metodą `_przod`.

**Nakrycie głowy bez osobnej twarzy (Arek, 23.12, 14:03):** nakrycie kładziemy wprost na łysą głowę z `cialo-lysy.png` (twarz jest już w ciele), bez warstwy `twarz.png` na wierzchu, bo jej owal zostawiał szarpane piksele przy żuchwie i uchu. Kolejność z nakryciem: ciało łyse → buty → tors → dłonie → nakrycie → włosy przycięte do otworu. `twarz.png` zostaje tylko na wypadek nakrycia, które musi leżeć pod twarzą (na razie żadne). Podgląd `podglad/kaptur-na-glowie.png`.

**Kaptur, szyja (Arek, 23.12, 14:04):** Arek woli widoczną szyję. Z warstwy `EQ_kaptur_przod` zdjęte ciemne wnętrze tam, gdzie na `giermek_kaptur_1` widać skórę szyi i żuchwy (y 60–140), poszarpane brzegi wygładzone.

**Kaptur, wersja Arka (23.12, 14:10):** `warstwy/glowa-kaptur.png` poprawiona ręcznie przez Arka (szyja widoczna, czyste brzegi). Ostateczna.

**Czepiec (23.12, 15:30, sposób Arka):** jeden obraz z dwiema wersjami obok siebie: ikona z wnętrzem (lewa) i „przód” z pustym otworem (prawa). Prawą przesunąłem na głowę łysego (dx −36, dy +1, dopasowanie do obrysu głowy). Działa bez obrazu na giermku, bo Gemini trzymał rozmiar głowy. `warstwy/glowa-czepiec.png`, `eq/czepiec.png`, `podglad/karta-czepiec.png`.

**Kołpak, jeden obraz (Arek, 23.12, 15:40):** `kolpak_komplet` = łysy giermek w kołpaku + po prawej kołpak jako rzecz (ikona) + kołpak „przód” (paper doll). Postać trafia 0,0; „przód” dopasowany do kołpaka na głowie (dx −110, zgodność 95%) = warstwa `warstwy/glowa-kolpak.png`, ikona `eq/kolpak.png`. Włosy widoczne pod kołpakiem poniżej jego dolnej krawędzi. **To jest obecny sposób na każdą rzecz:** jeden prompt z łysego giermka, ja tnę na trzy części.

**Rękawice (23.12, 15:50):** z `rekawice_komplet` (giermek trafia 0,0). Rękawice zastępują dłonie: `warstwy/rekawica-przednia.png` i `rekawica-tylna.png` (podział x=147, obie nad torsem). Ikona = para po prawej, `eq/rekawice.png`. Portki uzupełnione pod dłońmi z `EQ_portki_trzewiki`, bo rękawica jest węższa od gołej dłoni. Pełny zbój: `podglad/karta-zboj-pelny.png`.

**Rękawice: dwie wersje (Arek, 23.12, 15:47):** warstwa = cała dłoń z rękawicą i palcami (`rekawica-przednia/tylna.png`, zastępują dłonie). Ikona = sama rękawica bez palców; moje automatyczne usunięcie palców z pary z `rekawice_komplet` zostawia dziury, więc ikonę robi Gemini (`EQ_rekawice_bez_palcow`).

**Rękawice v2 (23.12, 15:55):** jeden obraz `rekawice_komplet` z bazowego giermka: giermek w rękawicach, obok kopia obu dłoni w rękawicach (z palcami), niżej rękawice jako ikona (bez palców, całe). Zgodność z bazą 0,0 (błąd 8,3). Warstwy = kopie dłoni dopasowane do dłoni na giermku (przednia dy +3 dx −119, tylna dy 0 dx −72). Ikona `eq/rekawice.png` 55×39. Dopisek w prompcie, który zadziałał: kopia ma być jak kopiuj-wklej pikseli, bez obracania, prostowania i przestawiania.
