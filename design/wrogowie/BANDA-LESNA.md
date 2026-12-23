# Zbóje z Kruczego Jaru: leśna banda (24.12.2026)

Prośba Arka (24.12): nowa banda, która losowo pojawia się w lasach, 8–10 zaprojektowanych zbójów, z których gra wybiera od 2 do 5. Grafiki zrobi Nano Banana.
W grze od v66.0 (`assets/js/world/bandy-v66.js`, stała `JAR`): typy, liczby, łup i losowanie. **Rysunki są na razie pożyczone** od bandy Brunona (pole `graf` i `ludzik`), do podmiany po tych grafikach.
Nazwa bandy jest robocza. W grze widać tylko nazwy typów.

## 1. Dziesiątka

Cena = ile ktoś „waży” przy składaniu bandy.

| # | Zbój | Broń | Poz. | Życie | Cios | Rola w walce | Cena | Plik |
|---|---|---|---|---|---|---|---|---|
| 1 | Wyrostek | nóż | 1 | 9 | 1–3 | słaby, łatwo go zdjąć pierwszego | 1 | `zboj_wyrostek` |
| 2 | Przybłęda | sękaty kij | 1 | 11 | 1–3 | trochę wytrzymalsza, bije lekko | 1 | `zboj_przybleda` |
| 3 | Procarz | proca | 1 | 8 | 1–2 | trafia z 3 pól w linii prostej, trzeba do niego podejść | 1 | `zboj_procarz` |
| 4 | Złodziejka | kord | 2 | 13 | 2–4 | dużo staminy, bije co turę, nosi monety | 2 | `zboj_zlodziejka` |
| 5 | Drwal | siekiera | 2 | 17 | 2–5 | mocny cios, szybko się męczy | 2 | `zboj_drwal` |
| 6 | Młocarz | cep | 2 | 15 | 1–5 | nierówny: raz głaszcze, raz miażdży | 2 | `zboj_mlocarz` |
| 7 | Osiłek | pałka i pokrywa od beczki | 2 | 22 | 2–5 | twardy, pancerz 10% | 3 | `zboj_osilek` |
| 8 | Kłusownik | rohatyna | 3 | 16 | 2–5 | sięga na 2 pola, ma skóry | 3 | `zboj_klusownik` |
| 9 | Dezerter | miecz i tarcza | 3 | 22 | 3–5 | wyszkolony, pancerz 15%, najlepszy zwykły łup | 4 | `zboj_dezerter` |
| 10 | Herszt | topór dwuręczny | 4 | 30 | 3–6 | dowodzi, tylko w bandzie co najmniej 4 osób | 5 | `zboj_herszt` |

## 2. Żeby jeden giermek dał radę

- Suma cen nie przekracza budżetu poziomu postaci: poziom 1 = 3 (2–3 osoby), 2 = 5 (2–5 osób), 3 = 6, 4 = 7, 5 = 8. Im więcej ludzi, tym słabsi. Herszt mieści się dopiero od 5. poziomu.
- Banda staje co najmniej 12 pól od wejścia i 7 od wyjść, z dala od innych wrogów. Komunikat mówi, ilu ich jest, więc można ją obejść.
- Próbne walki w kodzie gry (80 na przypadek, prosty gracz: startowy sprzęt, pieszo, otwarte pole, bez mikstur i cofania tury):

| Przeciwnik | Wygrane na poz. 1 | Wygrane na poz. 2 |
|---|---|---|
| banda 2 osób | 100% | 98% |
| banda 3 osób | 99% | 90% |
| banda 4 osób | nie występuje | 76% |
| banda 5 osób | nie występuje | 71% |
| niedźwiedź | nie występuje | 96% |
| dwa wilki | nie występuje (jeden wilk) | 48% |

Od 3. poziomu wynik takiego gracza spada (banda 5 osób: 43% na 3., 23% na 5. poziomie), bo postać nie dostaje jeszcze statystyk za poziom. Dziś najwyższy poziom to 2, więc to nie przeszkadza; budżet trzeba przeliczyć razem z EXP.

## 3. Prompty do Nano Banana

Dwa obrazy po 5 postaci, każdy w **nowej rozmowie**, format **21:9**. Zasady jak przy bandzie Brunona: szare tło, ciemny obrys, broń w ręku, generowane w prawo (w grze odbite w lewo). Do gry wchodzą po Twojej akceptacji. Po wycięciu tła PNG tnie `podziel.py`, a w grze zmienia się tylko `graf`.

### Obraz 1: Wyrostek, Przybłęda, Procarz, Złodziejka, Drwal

Dołącz do Gemini (w tej kolejności): `arkusz_stylu`, `giermek_tunika`

```
Pixel-art lineup of five members of one robber gang on a flat, solid, uniform medium-grey background (the same grey as in the first attached image) with nothing else on it. Five full-body people standing in one row, evenly spaced, not overlapping, all at the same scale, feet on the same horizontal line, like the row of characters in the first attached image. Use the first attached image (a row of six characters) and the second attached image (a young man in a blue tunic) as the reference for the art style: the same pixel size, proportions, face style, shading, colors and dark outline, as if these five robbers belonged to the same picture. Everyone holds a weapon in their hands; nobody is empty-handed. Unless said otherwise, each stands like the young man in the second image, body turned slightly to the right (three-quarter view), feet slightly apart, with the weapon held in the hand on the LEFT side of the image, the arm hanging naturally at the hip, the weapon pointing down and forward. Setting: Central Europe, 13th century, poor forest robbers who live in a ravine. They look rough, unwashed and poor, with patched, worn clothes in muted colors (brown, dull green, faded blue, undyed linen). Every one of them has one small black crow feather as a gang sign, tucked into the hat, hair or belt. No metal armor, no helmets, no capes, no cloaks.
From left to right:
1. A skinny, frightened young man of about nineteen with freckles and messy straw-blond hair, wearing a grey-brown wool tunic far too big for him, sleeves rolled up, tied with a rope, bare shins and simple bast shoes. Weapon: a short, plain kitchen knife with a wooden handle.
2. A weather-beaten homeless woman in her fifties with a lined face and grey hair under a dirty linen headscarf, wearing a long patched dull-green wool dress over trousers, a worn sheepskin vest and a small bundle tied at the hip. Weapon: a knotty wooden staff as tall as her, held upright, the lower end resting on the ground next to her foot.
3. A small, wiry man in his twenties with a narrow face, squinting one eye, a faded blue wool hood pushed back on his shoulders, a short brown tunic and a leather pouch full of round stones hanging from his belt. Weapon: a leather sling, its two cords held in the hand on the LEFT side of the image and hanging down, with a stone clearly visible in the pouch at the bottom.
4. A lean, sharp-eyed woman in her late twenties with dark hair in a thick braid, wearing a dark brown hood lying on her shoulders, a fitted dark-green wool tunic to the knees, trousers and soft leather boots, two small purses hanging from her belt. Weapon: a kord, a short single-edged chopping sword about as long as her arm, with a small crossguard and a knife-like grip made of two riveted wooden plates.
5. A stocky, red-bearded woodcutter in his forties with a sunburnt face and a brown felt cap, wearing an undyed linen shirt with rolled-up sleeves, a sleeveless brown wool vest, dark trousers and worn leather boots, thick forearms. Weapon: a one-handed woodcutter's axe about as long as his arm, with a wooden handle and a plain iron head.
Every character, every piece of clothing and every weapon has a clear, continuous, dark outline (dark brown or near-black, one pixel thick) that separates it from the grey background; metal blades and the thin sling cords also get this dark outline, so they never blend into the background. No part of a character or weapon is the same color as the background. No text, no labels, no ground, no shadows on the background. Hard pixel edges, no anti-aliasing, no blur.
```

### Obraz 2: Młocarz, Osiłek, Kłusownik, Dezerter, Herszt

Dołącz do Gemini (w tej kolejności): `arkusz_stylu`, `giermek_tunika`

```
Pixel-art lineup of five members of one robber gang on a flat, solid, uniform medium-grey background (the same grey as in the first attached image) with nothing else on it. Five full-body men standing in one row, evenly spaced, not overlapping, all at the same scale, feet on the same horizontal line, like the row of characters in the first attached image. Use the first attached image (a row of six characters) and the second attached image (a young man in a blue tunic) as the reference for the art style: the same pixel size, proportions, face style, shading, colors and dark outline, as if these five robbers belonged to the same picture. Everyone holds a weapon in his hands; nobody is empty-handed. Unless said otherwise, each stands like the young man in the second image, body turned slightly to the right (three-quarter view), feet slightly apart, with the weapon held in the hand on the LEFT side of the image, the arm hanging naturally at the hip, the weapon pointing down and forward. Setting: Central Europe, 13th century, poor forest robbers who live in a ravine. They look rough, unwashed and poor, with patched, worn clothes in muted colors (brown, dull green, faded blue, undyed linen). Every one of them has one small black crow feather as a gang sign, tucked into the hat, hair or belt. No helmets, no capes, no cloaks, no plate armor, no chainmail.
From left to right:
1. A tall, bony runaway peasant in his thirties with a long face, big ears and short brown hair, wearing a straw-colored linen tunic with darned holes, a rope belt, grey trousers and bast shoes. Weapon: a wooden grain flail held with both hands across the body: a long wooden handle joined by a short leather strap to a shorter, thicker wooden beater that hangs down.
2. A huge, fat, good-natured looking brute in his thirties with a round shaved head, a thick neck and a broken nose, wearing a stretched brown leather jerkin over a dirty shirt and wide trousers. Weapon: a heavy wooden club about as long as his arm in the hand on the LEFT side of the image; on the other forearm he carries a round wooden barrel lid used as a makeshift shield, made of planks with two cross battens.
3. A silent, weathered poacher in his forties with a short dark beard, a fur cap and a fur collar over a dull-green wool tunic, leather leggings, fur-trimmed boots, and a rabbit pelt hanging from his belt. Weapon: a boar spear about one third taller than him, held upright in his hand, the butt resting on the ground next to his foot, with a broad iron leaf-shaped spearhead and a short crossbar below it.
4. A hard-faced army deserter in his thirties with a scar across the cheek and cropped dark hair, standing straight like a trained soldier, wearing a worn, faded blue-grey quilted padded jacket from which a coat of arms has been torn off, a wide leather soldier's belt with a brass buckle, and good leather boots. Weapon: a plain straight one-handed sword with a simple crossguard in the hand on the LEFT side of the image; on the other arm a battered plain wooden kite-shaped shield with the paint scraped off.
5. The gang leader: a tall, broad-shouldered man of about fifty with long grey-black hair, a braided beard and a leather patch over one eye, wearing a dark brown leather coat to the knees with a wide belt, a necklace of several black crow feathers and heavy riding boots, calm and menacing. He is half a head taller than the others. Weapon: a big two-handed axe with a long wooden haft and a wide iron blade, held with both hands across the body, the blade on the LEFT side of the image.
Every character, every piece of clothing and every weapon has a clear, continuous, dark outline (dark brown or near-black, one pixel thick) that separates it from the grey background; metal blades and spearheads also get this dark outline, so they never blend into the background. No part of a character or weapon is the same color as the background. No text, no labels, no ground, no shadows on the background. Hard pixel edges, no anti-aliasing, no blur.
```
