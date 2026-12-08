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

## Po kielichu (Mateusz, później, razem z linią rodziny)
- Mateusz: „Tu są imiona, młody. Pierwsze: Bogna, od kowala.”

## Rzeczy po rycerzu (ustalone, do wdrożenia)
Zastępuje „Weź miecz i księgę” oraz „Hełm i zbroja są zbyt duże… Zabierasz miecz i księgę”.
- farewell, krok 1, Dobromir: „Weź księgę. Miecz, hełm i zbroję też. Za wcześnie ci na nie, ale dorośniesz.”
- farewell, krok 1, Dobromir: „Tarczy nie szukaj. Dawno temu zostawiłem ją u Mateusza, w Brzezinach. Staliśmy razem w jednej bitwie.”
- farewell, krok 2, narracja: „Zawijasz miecz, hełm i zbroję w derkę i troczysz do juków. Przy jednym ze zbirów znajdujesz broń i kawałek rynsztunku. Na początek musi wystarczyć.”
- skip: dopisać, że miecz, hełm i zbroja mistrza jadą w jukach, a tarcza czeka u Mateusza.

Mechanika:
- Miecz, hełm i zbroja Dobromira to mocne przedmioty (od 5. poziomu) w jukach, zajmują miejsce. Miecz i tarcza są już w `items-v40.js` (`sword_d`, `shield_d`), hełm i zbroję trzeba dodać.
- Startowa broń i jedna część zwykłego kompletu po zbirze, zawsze, bez względu na przebieg walki. Zastępują „Wysłużony miecz Dobromira”.
- Tarczę Mateusz oddaje, gdy gracz do niej dorośnie.
