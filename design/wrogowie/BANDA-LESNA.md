# Zbóje z Kruczego Jaru: leśna banda (24.12.2026)

Prośba Arka (24.12): nowa banda, która losowo pojawia się w lasach, 8–10 zaprojektowanych zbójów, z których gra wybiera od 2 do 5. Grafiki zrobi Nano Banana.
W grze od v66.0 (`assets/js/world/bandy-v66.js`, stała `JAR`): typy, liczby, łup i losowanie. Każdy ma własną kartę i portret (`graf`) oraz ludzika na mapę (`ludzik`).
Nazwa bandy jest robocza. W grze widać tylko nazwy typów.

## 1. Dziesiątka

Cena = ile ktoś „waży” przy składaniu bandy.

| # | Zbój | Broń | Poz. | Życie | Cios | Rola w walce | Cena | Plik |
|---|---|---|---|---|---|---|---|---|
| 1 | Wyrostek | nóż | 1 | 9 | 1–3 | słaby, łatwo go zdjąć pierwszego | 1 | `zboj_wyrostek` |
| 2 | Przybłęda | sękaty kij | 1 | 11 | 1–3 | trochę wytrzymalszy od Wyrostka, bije lekko | 1 | `zboj_przybleda` |
| 3 | Procarz | proca | 1 | 8 | 1–2 | trafia z 3 pól w linii prostej, trzeba do niego podejść | 1 | `zboj_procarz` |
| 4 | Złodziejka | kord | 2 | 13 | 2–4 | dużo staminy, bije co turę, nosi monety | 2 | `zboj_zlodziejka` |
| 5 | Drwal | siekiera | 2 | 17 | 2–5 | mocny cios, szybko się męczy | 2 | `zboj_drwal` |
| 6 | Młocarz | cep | 2 | 15 | 1–5 | nierówny: raz głaszcze, raz miażdży | 2 | `zboj_mlocarz` |
| 7 | Osiłek | pałka i pokrywa od beczki | 2 | 22 | 2–5 | twardy, pancerz 10% | 3 | `zboj_osilek` |
| 8 | Kłusownik | rohatyna | 3 | 16 | 2–5 | sięga na 2 pola, ma skóry | 3 | `zboj_klusownik` |
| 9 | Dezerter | miecz i tarcza | 3 | 22 | 3–5 | wyszkolony, pancerz 15%, najlepszy zwykły łup | 4 | `zboj_dezerter` |
| 10 | Herszt | topór dwuręczny | 4 | 30 | 3–6 | dowodzi, tylko w bandzie co najmniej 4 osób | 5 | `zboj_herszt` |

## 2. Żeby jeden giermek dał radę

- Suma cen nie przekracza budżetu poziomu postaci: poziom 1 = 3 (2–3 osoby), 2 = 5 (2–5 osób), 3 = 6, 4 = 8, 5 = 9. Im więcej ludzi, tym słabsi. Herszt mieści się dopiero od 4. poziomu.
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

Powyższa tabela jest sprzed EXP. Od v67.0 poziom daje punkt rozwoju, próby powtórzono z punktami wydanymi na przemian w Siłę i Koncentrację (po 80 walk, losowy skład bandy):

| Poziom | wygrane z bandą | w tym z 5 osobami |
|---|---|---|
| 2 (budżet 5) | 91% | 94% |
| 3 (budżet 6) | 100% | 89% |
| 4 (budżet 8) | 94% | 83% |
| 5 (budżet 9) | 98% | 83% |

Na 5. poziomie sama Siła daje 99%, sama Koncentracja 78%. Próbny gracz broni się tylko wtedy, gdy brakuje mu staminy, więc Koncentracja wypada w próbach słabiej niż w rękach kogoś, kto się zasłania.

Trzy wilki naraz to dla pieszego nadal zwykle przegrana (1–13% wygranych do 4. poziomu, 43% na 5.).

## 3. Prompty do Nano Banana

Dwa obrazy po 5 postaci, każdy w **nowej rozmowie**, format **16:9** (jak udany obraz bandy Brunona). Zasady jak przy bandzie Brunona: szare tło, ciemny obrys, broń w ręku, od razu zwróceni w lewo i praworęczni (bez odbijania, bo odbicie robi leworęcznych). Do gry wchodzą po Twojej akceptacji. Po wycięciu tła PNG tnie `podziel.py`, a w grze zmienia się tylko `graf`.

**Próba 1 (24.12) odrzucona przez Arka** („dziwnie wygląda”). Wyszli przestraszeni wieśniacy: opisy miały „frightened”, „homeless woman”, „good-natured”, gołe nogi i broń opuszczoną przy biodrze. Wersja 2 poniżej: groźne miny, postawa do bójki, ciemne stroje i czarna chusta albo kaptur jako znak bandy, Przybłęda jako mężczyzna, trzeci załącznik `banda_brunona` jako wzór nastroju.

**Obraz 1 (24.12, wersja 2): udany.** Źródło `banda-lesna/zrodlo-1.jpg`, wycięte postacie `banda-lesna/zboj_*.png`, cięcie: `skrypty/wytnij_szare.py` z `--zostaw=157,385;173,395;187,399;133,609;146,527;243,72;240,78`. Podłączone w v66.0.
**Obraz 2 (24.12): udany za pierwszym razem.** Źródło `banda-lesna/zrodlo-2.jpg`, cięcie z `--zostaw=130,411;187,441;191,449;193,454;217,448;185,176;198,183;171,639`. Podłączony w v66.0. Prompty zostają jako wzór do następnych band.

### Obraz 1: Wyrostek, Przybłęda, Procarz, Złodziejka, Drwal

Dołącz do Gemini (w tej kolejności): `arkusz_stylu`, `giermek_tunika`, `banda_brunona`

```
Pixel-art lineup of five members of one dangerous robber gang on a flat, solid, uniform medium-grey background (the same grey as in the first attached image) with nothing else on it. Five full-body people standing in one row, evenly spaced, not overlapping, all at the same scale, feet on the same horizontal line. Use the first attached image (a row of six characters) and the second attached image (a young man in a blue tunic) as the reference for the art style: the same pixel size, proportions, face style, shading, colors and dark outline. Use the third attached image (a row of six robbers) as the reference for the mood, the head size and the body proportions: these five are a rival gang from the same forest and must look just as mean and heavy as those six, but they are different people.
Mood: these are bandits who have just stepped out of the bushes to rob a traveller. All five look hostile and dangerous: lowered brows, hard stare, clenched jaw or a nasty smirk, shoulders slightly hunched forward, knees slightly bent, feet planted wide, fingers gripping the weapon tightly. Nobody looks sad, scared, friendly, noble, pretty or heroic. They must not look like peasants, beggars or villagers.
Pose: body and face turned slightly to the LEFT of the image (three-quarter view), right-handed. The weapon is held in the hand on the LEFT side of the image, raised to waist height, ready to strike, unless said otherwise. Everyone holds a weapon; nobody is empty-handed.
Shared look of the gang: dark, dirty clothes in layers (black-brown, dark grey, dark moss green), torn hems, mud on the boots, dirty faces, and every one of them wears a ragged black wool scarf or hood, the sign of the gang. Everyone wears long dark trousers and worn, dark leather boots; no bare legs, no skirts. Setting: Central Europe, 13th century. No metal armor, no helmets, no capes, no long cloaks.
From left to right:
1. A skinny, vicious youth of about nineteen with a shaved head, a split lip and a cruel grin with a missing tooth, the black scarf around his neck, a dark grey patched jacket with a rope belt. Weapon: a long knife held low, the blade pointing forward.
2. A tall, gaunt tramp in his fifties with sunken eyes, long greasy grey hair and a wild grey beard, the ragged black hood pulled over his head, a filthy dark brown coat to the knees tied with a rope. Weapon: a thick, knotty wooden staff held diagonally across the body with both hands, ready to swing.
3. A small, wiry man in his twenties with a sly face, the black scarf pulled up over his nose and mouth so that only his narrowed eyes show, a dark moss-green hooded jacket and a leather bag full of round stones on his belt. Weapon: a leather sling with a stone in its pouch, one hand holding the cords, the other hand pulling the loaded pouch tight in front of him.
4. A lean, scarred woman in her thirties with short, roughly cut black hair, a burn mark on her cheek and a cold smirk, the black hood lying on her shoulders, a dark leather jerkin over a grey shirt, stolen purses hanging from her belt. Weapon: a kord, a short single-edged chopping sword no longer than her forearm and hand together, with a small crossguard and a knife-like grip made of two riveted wooden plates.
5. A stocky, thick-necked man in his forties with a bushy red beard, a broken nose and a scar through one eyebrow, the black scarf tied around his head, a dirty dark brown sleeveless sheepskin over a grey shirt with rolled-up sleeves, thick forearms. Weapon: a one-handed axe with a chipped iron head, held up against his shoulder.
Every character, every piece of clothing and every weapon has a clear, continuous, dark outline (dark brown or near-black, one pixel thick) that separates it from the grey background; metal blades and the thin sling cords also get this dark outline, so they never blend into the background. No part of a character or weapon is the same color as the background. No text, no labels, no ground, no shadows on the background. Hard pixel edges, no anti-aliasing, no blur.
```

### Obraz 2: Młocarz, Osiłek, Kłusownik, Dezerter, Herszt

Dołącz do Gemini (w tej kolejności): `arkusz_stylu`, `giermek_tunika`, `banda_brunona`

```
Pixel-art lineup of five members of one dangerous robber gang on a flat, solid, uniform medium-grey background (the same grey as in the first attached image) with nothing else on it. Five full-body men standing in one row, evenly spaced, not overlapping, all at the same scale, feet on the same horizontal line. Use the first attached image (a row of six characters) and the second attached image (a young man in a blue tunic) as the reference for the art style: the same pixel size, proportions, face style, shading, colors and dark outline. Use the third attached image (a row of six robbers) as the reference for the mood, the head size and the body proportions: these five are a rival gang from the same forest and must look just as mean and heavy as those six, but they are different people.
Mood: these are bandits who have just stepped out of the bushes to rob a traveller. All five look hostile and dangerous: lowered brows, hard stare, clenched jaw or a nasty smirk, shoulders slightly hunched forward, knees slightly bent, feet planted wide, fingers gripping the weapon tightly. Nobody looks sad, scared, friendly, noble, pretty or heroic. They must not look like peasants, beggars or villagers.
Pose: body and face turned slightly to the LEFT of the image (three-quarter view), right-handed. The weapon is held in the hand on the LEFT side of the image, raised to waist height, ready to strike, unless said otherwise. Everyone holds a weapon; nobody is empty-handed.
Shared look of the gang: dark, dirty clothes in layers (black-brown, dark grey, dark moss green), torn hems, mud on the boots, dirty faces, and every one of them wears a ragged black wool scarf or hood, the sign of the gang. Everyone wears long dark trousers and worn, dark leather boots; no bare legs, no skirts. Setting: Central Europe, 13th century. No helmets, no capes, no long cloaks, no plate armor, no chainmail.
From left to right:
1. A tall, bony man in his thirties with a long pockmarked face, wild eyes and a crazy grin, the black scarf around his neck, a torn dark grey shirt and a dark brown vest with a rope belt. Weapon: a wooden grain flail held with both hands at chest height: a long wooden handle joined by a short leather strap to a shorter, thicker wooden beater.
2. A huge, fat brute in his thirties with a shaved head, a thick neck, small angry eyes and a flattened nose, the black scarf around his neck, a stained dark leather jerkin stretched over his belly, big bare forearms. Weapon: a heavy wooden club in the hand on the LEFT side of the image; on the other forearm, held in front of him, a round wooden barrel lid used as a shield, made of planks with two cross battens and full of cut marks.
3. A weathered poacher in his forties with a short dark beard and a cold, watchful stare, the ragged black hood pulled up, a wolf fur over his shoulders, a dark moss-green jacket and leather bracers. Weapon: a boar spear about one third taller than him, held diagonally across the body with both hands, with a broad iron leaf-shaped spearhead at the top and a short crossbar below it.
4. A hard-faced army deserter in his thirties with cropped dark hair, a long scar across the cheek and a contemptuous look, the black scarf around his neck, a dirty dark blue-grey quilted padded jacket with a patch of torn threads where a coat of arms used to be, and a wide leather belt with a brass buckle. Weapon: a plain straight one-handed sword with a simple crossguard in the hand on the LEFT side of the image; on the other arm, held in front of him, a battered wooden kite-shaped shield with the paint scraped off.
5. The gang leader: a tall, broad-shouldered man of about fifty, half a head taller than the others, with long grey-black hair, a braided beard, a leather patch over one eye and a grim stare, the black hood lying on his shoulders, a heavy dark leather coat to the knees, a wide belt and three black crow feathers on his chest. Weapon: a big two-handed axe with a long wooden haft and a wide iron blade, resting on his shoulder and held with both hands.
Every character, every piece of clothing and every weapon has a clear, continuous, dark outline (dark brown or near-black, one pixel thick) that separates it from the grey background; metal blades and spearheads also get this dark outline, so they never blend into the background. No part of a character or weapon is the same color as the background. No text, no labels, no ground, no shadows on the background. Hard pixel edges, no anti-aliasing, no blur.
```
