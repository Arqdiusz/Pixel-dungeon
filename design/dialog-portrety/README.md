# Portrety do rozmów z mimiką i okno dialogu (23.12.2026)

Projekt bez zmian w kodzie gry. Artefakt: [Rozmowy: portrety z mimiką i okno dialogu](https://claude.ai/artifact/KcRaXKBCqRT4Hs8VN2cMJV) (lokalnie `index.html`).

- **Arkusz min**: jeden obraz Gemini 3:2, 1K, siatka 3×2: neutralna, gniew, kpina, ból, śmiech, zaskoczenie. Szare tło (#9A9A9A), ciemny obrys, zwrot ¾ w lewo, bez broni i dłoni.
- **Brunon**: `zrodla/portrety_brunon.jpg` (od Arka, udany), pocięty na `brunon/brunon-<mina>.png` (96×112, popiersie do rozmowy) i `brunon-<mina>-duze.png` (144×168, wariant C).
- **Cięcie**: `python3 skrypty/tnij.py <arkusz> <folder> <imię>` (linie siatki szuka sam, tło wycina od brzegów do obrysu, zapisuje `podglad.png`).
- **Prompty**: prompt Brunona i prompt ogólny dla NPC (jedyna zmiana: akapit CHARACTER) oraz gotowe akapity dla 8 postaci są w `index.html`, sekcje 1 i 2.
- **Okno rozmowy**: trzy makiety (A Kuta tablica, B Naprzeciw, C Popiersie nad ramą). **Wybrane C (Arek 23.12)** ze Zbyszkiem po lewej i rozmówcą po prawej; jaśniej ten, kto mówi.
- **Zbyszko**: popiersie 96×112 składane z warstw karty (`giermek-karta/natywne`: ciało, tors, włosy, twarz; kadr x 105–201, y 30–142), więc strój zmienia się sam (`img/zb-<strój>.png`). Miny: arkusz `portrety_zbyszko` 3×3 (9 min: neutralna, uśmiech, śmiech, gniew, zadziorny uśmieszek, zaskoczenie, ból, smutek, zawstydzenie), z każdego pola tylko owal twarzy w miejsce warstwy `twarz`. Prompt w wątku 23.12.
- Propozycja wdrożenia: `say(d, 'Brunon', '…', {mina: 'gniew'})`, bez miny = neutralna; postacie bez arkusza zostają przy `speaker()`.
