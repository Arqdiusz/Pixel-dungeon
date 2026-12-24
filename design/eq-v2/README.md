# Makieta: Ekwipunek, Postać i Chaber (24.12.2026)

Pomysły ze zrzutów Arka, tylko do oceny. Zatwierdzone przez Arka i wdrożone w v74.0 (`okno-v74.js`, `karta-v65.js`), z dwiema zmianami: „Juki” to przycisk zamiast podglądu, ramki slotów według jego wzoru.
Podstawa: main v67.0 połączony z PR 95 (nowe sloty). `makieta.js` i `makieta.css` to nakładka rysująca wygląd, bez logiki.

Jak odtworzyć: w kopii gry dołączyć oba pliki na końcu `game.html`, otworzyć panel i wywołać
`Makieta.eq()`, `Makieta.szuflada(rzecz, porównaj?)` `Makieta.postac('str' | 'kon')`, `Makieta.chaber()` albo `Makieta.juki(numer wybranej rzeczy)`. `galeria.html` to strona artefaktu ze zrzutami.
