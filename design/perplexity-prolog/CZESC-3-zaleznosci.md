# Prolog „Ostatniej drogi” do audytu: CZĘŚĆ 3 z 3 (drzewo zależności, uwagi, start audytu)

> Wklej po części 2. Po tej części wykonaj zadania A i B z części 1 i zwróć wynik w formacie z części 1.

## 1. Drzewo decyzji i zależności (flagi i skutki)

Kolejność w pełnym prologu: B (lekcje) → C (wataha) → D (po walce) → E (opatrunek, opcjonalnie) → F (wóz, wybór) → G (napad) → H (przysięga, wybór) → I (wybór sprzętu) → kopiec → Brzeziny. Wariant „Pomiń”: J → I → Brzeziny.

### 1.1. Wszystkie wybory gracza w prologu

| Gdzie | Opcje | Koszt (widoczny) | Skutek natychmiastowy | Skutek dalszy |
|---|---|---|---|---|
| B4 lekcja 1 | Wytrwałość / Gotowość do dźwigania | brak | +3 maks. STA albo +1 Siły | stały bonus na karcie |
| B6 lekcja 2 | Spokojny oddech / Hart ciała | brak | +1 regeneracji STA albo +3 maks. HP | stały bonus |
| E (nie ma okna, to czynność) | opatrunek z juk Chabra: wykonać lub pominąć | 1 opatrunek, kilka kroków do konia | krwawienie ustaje, +5 HP | flaga `opatrzony60`; w napadzie rana otwiera się znowu; bez opatrunku Dobromir krwawi powoli aż do napadu |
| F8 wóz | Postawmy wóz / Nie mamy czasu | 10 STA giermka, 20 min / brak (zniżka ukryta) | mikstura staminy / brak | flaga `kupiec60` = 1 lub 0 → rozmowa K i zniżka 20% |
| H7 przysięga | „Tak, oczywiście.” / „Ale nie umiem czytać.” | brak | tylko inna kwestia H8–H13 | brak (obie kończą tak samo) |
| I wybór sprzętu | broń (4) i zbroja (3) | brak | wybrane rzeczy założone, cudze (−20%) | `S.flags.start60` zapisuje wybór; kowal ma je kiedyś dopasować |
| L (Mateusz) | przyjąć zadanie / odłożyć; oddać kielich / wrócić później; kwestia o tarczy (2 opcje) | brak | zadanie, nagroda | tarcza: bez skutków; kielich: awans, specjalny zamach |

### 1.2. Flagi stanu i kto je czyta

| Flaga | Ustawiana | Czytana przez |
|---|---|---|
| `prologue.basior` = `walka` → `jama` | scena wilków | D (wariant z Basiorem), zadanie kupca (przyszłe) |
| efekt „Krwawienie” (`krwawi60`) | gryzienie Basiora (wymuszone trafienie) | D (wariant), F (kwestie F3–F5), G (G1, G3), kronika |
| `prologue.opatrunek` (`karta` → `juki` → `zrobione`) | po scenie D | podpowiedzi E1–E2; E6 |
| `flags.opatrzony60` | po użyciu opatrunku na Dobromirze | przy napadzie: rana otwiera się znowu |
| `prologue.traveller` | wejście na x ≥ 44 po wilkach | F, rozmowa kupca na trakcie |
| `flags.kupiec60` (1 pomoc, 0 odmowa) | F8 | K1–K6, zniżka 20% w Brzezinach |
| `flags.kupiecPoznal60` | pierwsza rozmowa z kupcem we wsi | zniżka działa dopiero po niej |
| `story.bossWounds` (0–12) | rany Brunona w napadzie | zdrowie Brunona w obozie: `max(22, 34 − rany)` |
| `scene.answer` (`yes`/`read`) | H7 | tylko wybór H8–H10 vs H11–H13 |
| `flags.wybor60` (`czeka` → 1), `flags.start60` | po H / po J | ekran I, przedmioty fabularne `tren60`, `tunika60` |
| `flags.tarcza48` | po rozmowie Mateusza o tarczy | raz |
| `quest.stage` (`notStarted`, `accepted`, `return`, `completed`) | rozmowa z Mateuszem | L1–L16 |
| `flags.rycerz47` | po H | czy juki dostały rzeczy mistrza |

### 1.3. Warunki wejścia scen

- B: po 3–5 krokach na pierwszej mapie. C: gdy bohater dojdzie do x ≥ 20 na Wilczym trakcie. F: x ≥ 44, po wygranej z wilkami. G: x ≥ 14 na Kamiennym zakręcie. H: po upadku Dobromira albo po 3 odpowiedziach wrogów w walce G. I: tuż po H (okno wyboru wraca po wczytaniu zapisu, jeśli przerwano). Przejście z Krainy 1 do 2 jest zablokowane do końca walki z wilkami („Ukończ lekcję wilków.”) i do końca G („Brunon odcina drogę. Osłaniaj ucznia.”).
- Gracz może odmówić wszystkiego opcjonalnego: lekcji nie, ale opatrunku, pomocy kupcowi i oglądania karty tak.

## 2. Co autor już wie o słabych punktach (Claude wskazał z lektury; potwierdź lub obal, nie ograniczaj się do tej listy)

Dotyczy to wyłącznie podpowiedzi i nie zastępuje własnego audytu.

1. **[F6]** „Uciekali z łupem, skoro nie zostali, żeby go dobić.” Do kogo odnosi się „go”: do kupca? Czy zdanie jest zrozumiałe?
2. **[B3]/[B4]** Dobromir pyta „Co zrobisz, kiedy przyjdzie ci prowadzić?”, a opcje to „Wytrwałość w marszu” / „Gotowość do dźwigania”. Czy opcje odpowiadają na pytanie? To samo dla [B5]/[B6].
3. **[D6]** „…możesz go znów dosiąść” mówi Dobromir do giermka, ale w prologu gracz steruje Dobromirem, a giermek idzie pieszo. Czy nie jest to niejasne?
4. **[H3]** vs **[H18]/[I]**: mistrz mówi „Miecz, hełm i zbroję”, w kronice jest „napierśnik”; scena H1 mówi o „uszkodzonym napierśniku”. Spójność nazewnictwa elementów zbroi?
5. **[H14]** „Na trakcie zostało, co zbójom wypadło z rąk” vs **[I1]** „Zbóje uciekli… i zostawili na trakcie, co im wypadło z rąk.” Dwie niemal identyczne frazy; powtórzenie czy celowa zapowiedź? Czy to zgadza się z walką, w której zbiry „uciekają” dopiero po śmierci mistrza (H1: ucieka cała banda)?
6. **[K2]** W Brzezinach kupiec zna los pana giermka („Słyszałem, co spotkało twojego pana”). Skąd wie? Kupiec jechał przed giermkiem do Brzezin.
7. **[G3]** Drobny druk w oknie napadu zdradza fabularny finał („ustalony tragiczny finał… Brunon zakończy napad podstępem”). Czy to dobry sposób, by powiedzieć graczowi o skryptowej walce? Spoiler dla fabuły?
8. **[F9]/[F10]** Zagnieżdżone cudzysłowy: narracja w cudzysłowie, a w nim kwestie w „…”. Typografia: polski cudzysłów „…” + zagnieżdżony »…« lub inny zapis.
9. **[L2]** Mateusz mówi „z cudzą tarczą”, a gracz może nie wiedzieć, że Dobromir miał tarczę (w scenach G i H tarcza pojawia się dopiero w narracji H1 i kwestii H3). Czy tarcza jest wystarczająco zasiana wcześniej?
10. **[L8]** „Tylko nie zastaw jej u kupca”: w grze nie ma jeszcze zastawiania. Nawiązanie bez pokrycia?
11. **[L5]–[L9]** vs **[L1]**: giermek w L1 już mówi, że Dobromira zabił Brunon, a w L9 Mateusz „odkrywa”, że ranił go Dobromir. Czy kolejność odkrywania faktów jest logiczna?
12. **Nazewnictwo**: „Pan Dobromir” (podpis kwestii) vs „Dobromir” (narracja i kronika) vs „mistrz” (narracja do gracza). „Zbóje”, „zbójcy”, „zbiry”, „zbirowie”. „Giermek”, „uczeń” („Osłaniaj ucznia” [G11]). Ujednolicić czy zostawić?
13. **Zniżka kupca (ukryty skutek)**: sprawdź, czy tekst gracza w F8 nie zdradza nagrody (zasada autora: nagroda ma być ukryta) i czy K3 brzmi jak naturalna wdzięczność.
14. **Wariant „Pomiń”**: czy J2 i J4 dają wystarczająco dużo kontekstu, by gracz rozumiał H3–H6 i późniejsze odwołania (Chaber, księga, Brunon, dzieci)?
15. **Krwawienie a [F3]**: kupiec widzi krew Dobromira w dwóch zależnych gałęziach (z raną / bez), ale gałąź „Dobromir opatrzony” nie ma osobnej kwestii; czy to spójne?

## 3. Start

Wykonaj teraz zadania A i B z części 1 na podstawie części 1, 2 i 3. Zwróć wynik wyłącznie w formacie opisanym w części 1 („Format wyniku”).
