# POPRAWKI-CIALA: budowa ciała kukły 3D

Lista spisana od nowa 17.12.2026 na prośbę Arka. Cel: kukła ma wyglądać jak człowiek, a nie jak stojąca bryła pochylona w pozie. Bez narzędzi do porównań i arkuszy co 45°. Każdą poprawkę sprawdzamy zrzutem z boku i z tyłu przed/po, a pozy, których poprawka nie dotyczy, mają zostać bez zmian.

Wzorce: karta „specyfikacja pozycji na czworaka” od Arka (rząd III: proste ręce, głowa uniesiona) i arkusze 360° (chuda/gruba, normalny/duży biust). Ręce Arek ustawia sam suwakami, więc poprawki nie zmieniają ich kątów.

## Decyzje Arka
- **D1.** Kąty póz jak na wzorcach zmieniamy tylko w kukle 3D (`resolvePoseSafe` w `kukla3d-torso.js`). `engine.js` i edytor 2D bez zmian.
- **D2.** Pięta w Kucaniu zostaje uniesiona; ocenić jeszcze raz po poprawce Kucania.
- **D3.** Pochylenie: tułów jak na czworaka, nogi jak na stojąco.
- Duże piersi między rękami na czworaka Arek chwali: tego nie ruszać (`kukla3d-bust.js`).

## Poprawki po kolei

1. ✓ **Na czworaka: grzbiet i pośladek z jednej krzywej.** Linia od karku przez łagodny dołek w krzyżu do pośladka i tyłu uda jest jedną gładką krzywą, a pośladek przechodzi w udo zamiast być doczepioną kulą. Plik: `kukla3d-torso.js` (`buildTorsoMeshes`, `dorsal`).
2. ✓ **Na czworaka od tyłu: dwie półkule pośladka.** Od tyłu pośladek ma być szeroki na biodrach i okrągły, z udami wychodzącymi spod niego, a nie odwróconym sercem zwężonym do kolan. Plik: `kukla3d-torso.js` (`ringFromFrame`, szerokość pierścieni pod kroczem). Zrobione: pośladek to dwie osobne półkule (siatki `butt`), każda nad swoim udem; ich obrys daje rowek i fałd przejścia w udo, góra wtapia się w krzyż.
3. **Na czworaka: brzuch i pachwina.** Brzuch zwisa łagodnie między klatką a udem i kończy się fałdem w pachwinie, a nie przechodzi prosto w przód uda. Plik: `kukla3d-torso.js` (`sectionAt`, przód pierścieni).
4. **Pochylenie: ta sama krzywa grzbietu co na czworaka (D3).** Grzbiet i pośladek w Pochyleniu budowane jak w poprawce 1, nogi proste. Plik: `kukla3d-torso.js` (`buildTorsoMeshes`).
5. **Kucanie: ułożenie i plecy.** Kolana szeroko na boki, pośladek nisko nad piętami, plecy jednym łagodnym łukiem. Plik: `kukla3d-torso.js` (`resolvePoseSafe`, kręgosłup w `buildSkeleton`, pośladek pod kroczem).
6. **Rowek między pośladkami w pozach zgiętych.** Rowek widoczny tylko na pośladku, nie na krzyżu, i zgodny z nową bryłą. Plik: `kukla3d-torso.js` (`inkEdges`, `cleftK`).
7. **Siedzenie i Klęczenie.** Pośladek spłaszczony na ławie lub piętach, bez wystającej kopuły. Plik: `kukla3d-torso.js` (`lawa`, `kleczy`).
8. **Grubsze postacie (Małgorzata).** Brzuch i pośladek w pozach nie rosną ponad sylwetkę stojącą; brzuch na czworaka nie sięga kolan. Plik: `kukla3d-torso.js` (`poseButtK`, `buttCorr`).
9. **Nogi.** Kolano i łydka obłe, bez kulek na kolanach od tyłu. Plik: `kukla3d-limbs.js` (`buildLegMesh`).
10. **Barki i ręce.** Ręce kukły są dłuższe niż wysokość barków na czworaka, więc dłoń wychodzi przed bark; skrócić rękę albo przesunąć bark, i wygładzić styk barku z tułowiem. Plik: `kukla3d-limbs.js` (`buildArmMesh`) i góra tułowia.
11. ✓ **Na czworaka: stopa na palcach.** Pięta w górze, podeszwa w tył, palce podwinięte płasko na podłodze, goleń lekko uniesiona. Plik: `kukla3d-torso.js` (`FOOT_HEEL_LIFT`, `POSE_3D_FIX`).
12. ✓ **Długość rąk w kukle 3D.** Domyślnie nadgarstek na wysokości krocza (bark–krocze), zamiast 14 j. niżej jak w 2D; suwak „Długość rąk (kukła 3D)” 0,85–1,15. Na czworaka ręce stoją pionowo pod barkami. Plik: `kukla3d-torso.js` (`armLen3D`), `kukla3d-limbs.js`, `suwaki.html`.
