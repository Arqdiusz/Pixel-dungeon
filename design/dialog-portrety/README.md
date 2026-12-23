# Portrety do rozmów z mimiką i okno dialogu (23.12.2026)

Projekt bez zmian w kodzie gry. Artefakt: [Rozmowy: portrety z mimiką i okno dialogu](https://claude.ai/artifact/KcRaXKBCqRT4Hs8VN2cMJV) (lokalnie `index.html`).

- **Arkusz min**: jeden obraz Gemini 3:2, 1K, siatka 3×2: neutralna, gniew, kpina, ból, śmiech, zaskoczenie. Szare tło (#9A9A9A), ciemny obrys, zwrot ¾ w lewo, bez broni i dłoni.
- **Brunon**: `zrodla/portrety_brunon.jpg` (od Arka, udany), pocięty na `brunon/brunon-<mina>.png` (96×112, popiersie do rozmowy) i `brunon-<mina>-duze.png` (144×168, wariant C).
- **Cięcie**: `python3 skrypty/tnij.py <arkusz> <folder> <imię>` (linie siatki szuka sam, tło wycina od brzegów do obrysu, zapisuje `podglad.png`).
- **Prompty**: prompt Brunona i prompt ogólny dla NPC (jedyna zmiana: akapit CHARACTER) oraz gotowe akapity dla 8 postaci są w `index.html`, sekcje 1 i 2.
- **Okno rozmowy**: trzy makiety (A Kuta tablica, B Naprzeciw, C Popiersie nad ramą). **Wybrane C (Arek 23.12)** ze Zbyszkiem po lewej i rozmówcą po prawej; jaśniej ten, kto mówi.
- **Zbyszko**: popiersie 96×112 składane z warstw karty (`giermek-karta/natywne`: ciało, tors, włosy lub nakrycie, twarz; kadr x 105–201, y 30–142), więc strój zmienia się sam. Miny: `zrodla/portrety_zbyszko.png` (3×3, tło wycięte przez Arka), skrypt `skrypty/twarze_zbyszka.py` dopasowuje pole neutralne do głowy z warstw (skala 0,1275, przesunięcie 105, 30) i z każdego pola bierze tylko owal twarzy (maska `twarz.png` o 1 px węższa) → `zbyszko/twarz-<mina>.png` w kadrze karty 295×394. Miny: neutralna, usmiech, smiech, gniew, zadziorny, zaskoczenie, bol, smutek, zawstydzenie. Działa w każdym stroju, także w kapturze. Gotowe popiersia w makiecie: `img/zb-<strój>-<mina>.png`.
