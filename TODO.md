# Plan

## v37 — survival (w toku)
- [x] Regeneracja staminy w walce: 100/150/200% statystyki regen
- [x] Marsz pieszo: −1 STA co 20 pól
- [x] Głód przy zmianie pory dnia
- [x] Prowiant i surowce
- [x] Przetwarzanie darmowe
- [x] Koszt obozu w jedzeniu
- [ ] UI obozu: menu receptur, przycisk „Zjedz", podgląd prowiantu
- [ ] Punkty zbierania na mapach (owoce, warzywa)
- [ ] Polowanie: mechnika zdobywania mięsa

## v38 — UI pixel-art (w toku)
- [x] Płaskie kwadratowe przyciski HUD (bez okręgów, bez gradientów) — `.round`, `#pad`, `#padCenter`
- [x] Pasek akcji zależny od trybu: atak tylko w walce; oko/wycentruj/rozmowa chowane w walce; galop/gwizd tylko gdy relewantne
- [x] Dedupe kroniki: identyczne kolejne wpisy → jeden wpis z licznikiem „xN"
- [x] Ruch w pełni turowy: świat (patrole, wędrujący NPC) rusza się wyłącznie wraz z ruchem gracza, nie na żywym zegarze
- [x] Lista przeciwników w walce: ikony sylwetek zamiast tekstu (jak sprite na mapie), lista = wszyscy zaangażowani w starcie (`S.combat.ids`), karta aktywnego celu pokazuje zwykły i specjalny atak wroga z kosztem STA
- [x] Pionowy układ 9:16 z oknem gry na środku; w oknie tylko mapa, kronika i karta wroga
- [x] Karta przeciwnika C2: paski, stan, Ty→On / On→Ty / zasięg / pancerz, tabela ataków z opisami w dymkach
- [x] Podgląd wroga przed walką (tryb OBSERWACJA po dotknięciu)
- [ ] Prawdziwe ikony pixel-artowe (rect po rect, 32×32) — na razie ikony z init-01.js bez zmian, test w osobnym artefakcie
- [ ] Sakwa (bag) jako pojedynczy przycisk zamiast osobnych mikstur w toolbelcie
- [ ] Joystick analogowy jako opcja sterowania (obok D-pada), wybór w ustawieniach
- [ ] Przeniesienie tych ustaleń z obszaru testowego do finalnego wyglądu (czcionki Redaction/Redaction 50)

## v39
- Ceny, sprzedaż przedmiotów
- NPC: wędrowiec (rzadkie przedmioty, mikstury), farmer (owoce/warzywa/mięso)
- Zbrojmistrz, aptekarz

## v40 (dawniej v39)
- Eskorta kupca
- Dodatkowe krainy pośrednie
- Rozbudowa miast

## System walki — przebudowa (ustalone, na później)
Ma być coś nowego, ale nie skomplikowanego.
- Unikalne efekty ataków specjalnych zamiast wspólnego „1,5× obrażeń" (np. Doskok sięga 2 pola)
- Zmęczenie wpływa na celność (dziś zmienia tylko obrażenia: odpoczynek + obrona 50%)
- Parowanie u przeciwników (dziś paruje tylko gracz)
- Ataki mocą u bossów (Brunon dziś nie używa mocy; pasek Mocy na karcie już czeka)

## Przyszłe (bez numeru wersji)
- Galop: trzecia kratka i kolejne poziomy szkolenia Chabra
- Szarża: nauka u stajennego w zamku (quest do wymyślenia)
- Kuchnia rozszerzona: ciasta, zupy owocowe, terminarz ważności
- Psucie się produktów
