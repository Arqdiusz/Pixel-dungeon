# Portrety do rozmów z mimiką i okno dialogu (23.12.2026)

Projekt bez zmian w kodzie gry. Artefakt: [Rozmowy: portrety z mimiką i okno dialogu](https://claude.ai/artifact/KcRaXKBCqRT4Hs8VN2cMJV) (lokalnie `index.html`).

- **Arkusz min**: jeden obraz Gemini 3:2, 1K, siatka 3×2: neutralna, gniew, kpina, ból, śmiech, zaskoczenie. Szare tło (#9A9A9A), ciemny obrys, zwrot ¾ w lewo, bez broni i dłoni.
- **Brunon**: `zrodla/portrety_brunon.jpg` (od Arka, udany), pocięty na `brunon/brunon-<mina>.png` (96×112, popiersie do rozmowy) i `brunon-<mina>-duze.png` (144×168, wariant C).
- **Cięcie**: `python3 skrypty/tnij.py <arkusz> <folder> <imię>` (3×2 albo 3×3, linie siatki szuka sam; szare tło wycina od brzegów do obrysu, przezroczyste zostawia; zapisuje `podglad.png`).
- **Prompty**: prompt Brunona i prompt ogólny dla NPC (jedyna zmiana: akapit CHARACTER) oraz gotowe akapity dla 8 postaci są w `index.html`, sekcje 1 i 2.
- **Okno rozmowy**: trzy makiety (A Kuta tablica, B Naprzeciw, C Popiersie nad ramą). **Wybrane C (Arek 23.12)** ze Zbyszkiem po lewej i rozmówcą po prawej; jaśniej ten, kto mówi.
- **Zbyszko** (decyzja Arka 23.12: zawsze w bazowej niebieskiej tunice, bez składania z warstw): `zrodla/portrety_zbyszko.png` (3×3, tło wycięte przez Arka), pocięty `tnij.py … zbyszko 0.82` (głowa zmniejszona do skali Brunona, uwaga Arka) na `zbyszko/zbyszko-<mina>.png`: neutralna, usmiech, smiech, gniew, zadziorny, zaskoczenie, bol, smutek, zawstydzenie.
