# Prolog: nowe kwestie (8.12.2026)

Cel podróży: Dobromir czuł, że to jego ostatnia droga, i chciał odnaleźć swoje dzieci i je przeprosić. Zapisał je w księdze. Giermek nie zna liter. Gracz niczego nie musi.
Zmieniamy tylko teksty i dodajemy kwestie, mechanika i bonusy bez zmian (`story.js`, `resumeScene`).

## intro, krok 0 (przed pytaniem o prowadzenie)
- Giermek: „Panie, trzeci tydzień w drodze. Dokąd my właściwie jedziemy?”
- Dobromir: „Przed siebie. Na razie ci wystarczy.”

## wolfVictory (po kwestii o księdze)
- Narracja: Dobromir otwiera księgę, wodzi palcem po jednej stronie i szybko ją zamyka.
- Giermek: „Co tam jest, panie?”
- Dobromir: „Stare długi.”

## farewell, krok 1 (po „Klęknij… Strzeż słabszych”)
- Dobromir: „Pytałeś, dokąd jedziemy. Nie na służbę, młody. Jechałem przeprosić.”
- Dobromir: „Mam w tych stronach dzieci. Nie wszystkie nawet widziałem. Zapisałem je w księdze.”
- Dobromir: „Nic im nie musisz. Ale gdybyś kiedy chciał… powiedz któremuś, gdzie leżę.”
- Giermek: „Przyrzekam strzec słabszych. Ale ja nie znam liter.”
- Dobromir: „W Brzezinach jest kościół. Znajdź kogoś, kto je zna.”

## farewell, wybór (wdrożone w v45)
Zamiast kwestii „Przyrzekam strzec słabszych. Ale ja nie znam liter.” gracz wybiera odpowiedź (iluzja wyboru, bez skutków):
- „Tak, oczywiście.” → Giermek: „Tak, oczywiście, panie. Przyrzekam.” Dobromir: „Wiedziałem, że mogę na ciebie liczyć. Tylko najpierw naucz się liter, bo imion nie przeczytasz.” „W Brzezinach jest kościół. Ksiądz cię nauczy.”
- „Ale nie umiem czytać.” → Giermek: „Przyrzekam strzec słabszych. Ale ja nie umiem czytać.” Dobromir: „Wiem, młody. To się naucz.” „W Brzezinach jest kościół. Znajdź kogoś, kto zna litery.”

## farewell, krok 2
- Narracja (dopisać): Pod starym dębem przy trakcie usypujesz kopiec. Tylko ty wiesz, gdzie leży.

## skip (pominięty tutorial)
- „Mistrz zginął z ręki Brunona Żelaznego. Przed śmiercią wyznał, że jechał odnaleźć swoje dzieci. Ich imiona są w księdze, której nie umiesz przeczytać. Pochowałeś go pod starym dębem. Docierasz do Brzezin. Przydziel dwie lekcje.”

## Po kielichu (wdrożone w v48.1, kwestia przy oddaniu kielicha; dalszy ciąg z linią rodziny)
- Mateusz: „Tu są imiona, młody. Pierwsze: Bogna, z łaźni.”

## Rzeczy po rycerzu (wdrożone w v47.0)
Wdrożenie: `assets/js/rycerz-v47.js`. Hełm Pana Dobromira: Życie +8, Parowanie +3 (poziom 5, Siła 6). Napierśnik Pana Dobromira: Życie +12, Parowanie +2, Regeneracja −1 (poziom 5, Siła 7). Po zbirze: pałka albo puginał i czapka, kaptur albo puklerz, losowej jakości. Liczby tymczasowe. Odkup sprzedanych rzeczy dojdzie razem z handlem.

Zastępuje „Weź miecz i księgę” oraz „Hełm i zbroja są zbyt duże… Zabierasz miecz i księgę”.
- farewell, krok 1, Dobromir: „Weź księgę. Miecz, tarczę, hełm i zbroję też. Za wcześnie ci na nie, ale dorośniesz.”
- farewell, krok 2, narracja: „Zawijasz rzeczy mistrza w derkę i troczysz do juków. Przy jednym ze zbirów znajdujesz broń i kawałek rynsztunku. Na początek musi wystarczyć.”
- skip: dopisać, że miecz, tarcza, hełm i zbroja mistrza jadą w jukach.

Mechanika:
- Miecz, tarcza, hełm i zbroja Dobromira to mocne przedmioty (od 5. poziomu) w jukach, zajmują miejsce. Miecz i tarcza są w `items-v40.js` (`sword_d`, `shield_d`), hełm i zbroję trzeba dodać.
- Startowa broń i jedna część zwykłego kompletu po zbirze, zawsze, bez względu na przebieg walki. Zastępują „Wysłużony miecz Dobromira”.

## Ciąg zdarzeń
1. Dawno temu: Dobromir i Mateusz walczyli ramię w ramię, Dobromir wyniósł go z bitwy.
2. Przed prologiem: banda Brunona ograbia kościół w Brzezinach (kielich).
3. Uciekając z łupem, banda trafia na Dobromira i giermka. Dobromir ginie, ale ciężko rani Brunona, który ucieka bez rzeczy rycerza do lasu za wsią.
4. Giermek chowa mistrza i z jego rzeczami jedzie do Brzezin.
5. Mateusz rozpoznaje tarczę.

## Mateusz rozpoznaje tarczę (wdrożone w v48.1, `mateusz-v48.js`)
- Mateusz: „Stój. Skąd masz tę tarczę?”
- Mateusz: „Znam to złote pole. Właściciel tej tarczy wyniósł mnie kiedyś z bitwy na plecach.”
- Mateusz: „Takiej tarczy nikt nie oddaje po dobroci. Jesteś jego giermkiem albo go okradłeś.”
Wybór (bez skutków):
- „Byłem jego giermkiem.” → Mateusz: „Byłeś… Więc on nie żyje.”
- „A jeśli ukradłem?” → Mateusz: „Złodziej nie przyniósłby jej do kościoła. Mów, co się stało.”
Dalej wspólnie:
- Giermek: „Napadli nas na trakcie. Ich herszt zezował i walczył młotem.”
- Mateusz: „Brunon. To on ograbił mój kościół. Mówią, że dowlókł się do lasu ledwo żywy. Teraz wiem, kto go tak urządził.”
- Mateusz: „Odzyskaj kielich, a nauczę cię liter. Wtedy sam przeczytasz, co ci zostawił.”
