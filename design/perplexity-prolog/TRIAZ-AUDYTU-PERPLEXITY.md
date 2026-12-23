# Triaż audytu Perplexity (23.12): co wdrażać

Źródło: odpowiedź Perplexity do paczki z tego folderu. ID jak w CZESC-2-dialogi.md. Ocena Claude'a po sprawdzeniu w kodzie v60.8.

## 1. Trafne, tylko język (bez zmiany fabuły), do wdrożenia
- **A3, L11**: „Tobą”, „Ci” wielką literą → „tobą”, „ci”.
- **A1/A2**: „tutorial” → „samouczek” (reszta gry mówi „samouczek”).
- **F6**: „skoro nie zostali, żeby go dobić” jest niejasne (kogo?). Propozycja Perplexity: „Nie dobili cię, więc im się spieszyło.” (do wyboru wersji przez Arka).
- **F9, F10**: zagnieżdżone cudzysłowy → kwestie kupca i Dobromira jako osobne zdania bez zagnieżdżenia.
- **G4 vs G6**: „trafi w sparowaną klingę” vs „chybił” → „zbir, którego cios sparujesz, odsłania bok”.
- **G11**: „Osłaniaj ucznia” → „Osłaniaj giermka”.
- **G12**: wielkie litery i język protokołu w kronice → „Brunon uderza podstępnie. Walka dobiega końca.”
- **H3**: „zbroję” → „napierśnik” (spójnie z H1 i H18).
- **I3**: rodzaj w „Cudza, po zbirze…” (kord i kubrak są męskie): warianty rodzajowe.
- **I5**: szablon kroniki w mianowniku („Bierzesz po zbirach: <broń>…”) → biernik.
- **L13/L15**: „kielich Brunona” → „kielich z kościoła” (kielich należy do kościoła).
- **D6**: „możesz go znów dosiąść” → niejasne, kto dosiada.
- **D13**: „przynieś”, a w mechanice to Dobromir idzie do juk.
- **E7/B6/I3**: ujednolicić „życie” albo „HP”.
- **Nazewnictwo**: „zbóje” (banda), „zbir” (etykieta w walce), „zbójca” (Brunon); „Pan Dobromir” tylko w podpisie.

## 2. Trafne, ale zmieniają treść lub fabułę (decyzja Arka)
- **B3–B6 / lekcje**: pytania nie pasują do opcji (np. „Co zrobisz, kiedy przyjdzie ci prowadzić?” vs „Wytrwałość w marszu”). Można przepisać pytania pod opcje.
- **G3**: drobny druk zdradza „tragiczny finał”. Perplexity: „Tej walki nie wygrasz. Staraj się osłonić giermka i zranić Brunona.” To zmienia, ile gracz wie.
- **H3–H8, H11**: pasowanie nie ma wykonania; prośba H6 nie dostaje odpowiedzi, a obie opcje H7 kończą tak samo (to świadome „bez skutków”, ale warto dać odpowiedziom różny sens).
- **H3/H18**: sztylet Dobromira znika bez wyjaśnienia (trafna uwaga).
- **K2**: kupiec wie o śmierci pana, choć wyjechał wcześniej. Propozycja: „Jedziesz sam, na koniu mistrza?”
- **I1–I3 vs przebieg G**: sprzęt „po zbirze” zakłada, że zbiry uciekły i zgubili broń; gdy gracz ich pokona, tekst jest niejasny.
- **L1–L2**: Mateusz nie reaguje na wieść o śmierci Dobromira, który go uratował (trafna luka).
- **Rany Brunona** (H1, `bossWounds`): kto zadaje stałe rany, i że przy zerze Brunon w obozie ma pełne 34 HP mimo „ciężko ranny”.
- **J1–J4 (Pomiń)**: skrót nie wspomina „przeprosić”, zbójów i sprzętu po zbirach; J2 mówi „odnaleźć”, a H4 „przeprosić”.
- **H14 / juki**: derka jest już w jukach (E8), więc „zawijasz w derkę” pasuje, ale tabela z części 1 mówiła o 2 opatrunkach, a po opatrunku zostaje 1 (to błąd mojej części 1, nie gry).

## 3. Nietrafne lub oparte na niedopowiedzeniu
- **K5 w wariancie „Pomiń”**: w kodzie rozmowa K w ogóle nie odpala się w tym wariancie (wymaga `prologue.traveller`), więc „A, to ty. Pamiętam.” tam nie padnie. Uwaga nietrafna.
- **Próg krwawienia 40 HP vs maks. 35 w napadzie**: to dwie osobne rzeczy (krwawienie poza walką nie schodzi poniżej 40, w walce odlicza do 1 HP; limit 35 dotyczy tylko napadu). Nie błąd.
- **`max(22, 34 − rany)`**: faktycznie `max` jest zbędny przy rany ≤ 12, ale to kod, nie tekst; bez znaczenia dla dialogów.
- **F8 „dźwigasz ty”**: koszt jest ten sam; to tylko dopisek, nie błąd.
- **I2 wymagania Siły 4**: nie wiadomo z audytu, ale giermek startuje z siłą 4, więc lekcja „+1 siły” nie decyduje o dostępie.

## 4. Pomysł Arka: wersja jako opowiadanie
`PROLOG-JAKO-OPOWIADANIE.md`: dialogi i teksty okien z gry bez zmian, w narracji z moim tłem, ze znacznikami `{ID}` do zdjęcia przed sprawdzarką.
