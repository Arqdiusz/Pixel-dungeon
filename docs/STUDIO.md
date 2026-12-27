# STUDIO.md — jak pracuje zespół gry

Mini studio „Ostatnia droga”: sześciu agentów (`.claude/agents/`) i jeden prowadzący. Ten plik mówi, kto co robi, w jakiej kolejności i kiedy praca jest skończona. Zasady gry i repo są w `AGENTS.md`; tu jest tylko proces.

## 1. Role

| Rola | Agent | Odpowiada za | Model |
|---|---|---|---|
| Producent i dyrektor kreatywny | **Arek** | wizja, decyzje, akceptacja projektów i scalanie PR, obrazy z Gemini | — |
| Prowadzący (lead) | sesja wątku | rozbija zadanie, zleca role, pilnuje bramek, raportuje Arkowi | sesji |
| Projektant gry | `projektant-gry` | specyfikacja: przebieg, liczby, kryteria akceptacji, pytania | sesji |
| Scenarzysta i redaktor | `scenarzysta` | dialogi, narracja, korekta każdego tekstu | sesji |
| Grafik i UI | `grafik` | projekty wyglądu do oceny, prompty Gemini, cięcie, zgodność ze `STYL.md` | Sonnet |
| Programista rozgrywki | `programista` | wdrożenie w kodzie, migracja zapisu, wersja | sesji |
| Recenzent kodu | `recenzent` | przegląd różnicy przed QA (tylko czyta) | Sonnet |
| Tester QA | `tester` | testy, macierz widoków, zapis, raport błędów | Sonnet |

Prowadzący sam też pisze kod i teksty przy małych zadaniach. Agentów woła wtedy, gdy zadanie tego wymaga (rozmiar w punkcie 2), a nie zawsze.

## 2. Rozmiar zadania decyduje o składzie

Zespół kosztuje: każdy agent zaczyna od zera i sam czyta pliki. Dlatego skład dobieramy do rozmiaru.

| Rozmiar | Przykład | Kto pracuje | Bramki |
|---|---|---|---|
| **S** (drobne) | literówka, kolor, przesunięcie przycisku, jedna liczba | prowadzący sam | `test-gra.py`, zero błędów w konsoli |
| **M** (zwykłe) | naprawa błędu w systemie, mały ekran, jedno zadanie wsi na gotowej mechanice | prowadzący + `recenzent` + `tester` | B3, B4, B5 |
| **L** (duże) | nowa mechanika, nowy system, nowa kraina, nowy wygląd | pełna ścieżka z punktu 3 | B1–B5 |

W razie wątpliwości bierzemy mniejszy rozmiar i mówimy o tym Arkowi.

## 3. Ścieżka zadania L

1. **Specyfikacja** — `projektant-gry` (teksty: `scenarzysta`, wygląd: `grafik`). Wynik w `design/…`.
2. **B1: akceptacja Arka.** Bez niej nie ma kodu. Nowy wygląd zawsze najpierw jako projekt do oceny (artefakt albo `design/<temat>/`).
3. **Wdrożenie** — `programista` (albo prowadzący).
4. **B2: korekta tekstów** — `scenarzysta` czyta każdą nową kwestię w kontekście gry.
5. **B3: recenzja kodu** — `recenzent`. Uwagi „blokuje” muszą być naprawione.
6. **B4: QA** — `tester`. Błąd krytyczny albo poważny wraca do wdrożenia.
7. **B5: PR do Arka** — opis po polsku, zrzuty, lista rzeczy do oceny na telefonie. Scala tylko Arek.

## 4. Definicja ukończenia (DoD)

Zadanie jest gotowe, gdy wszystko poniżej jest prawdą:
- Spełnia każde kryterium akceptacji ze specyfikacji (tester to sprawdził).
- `python3 tools/test-gra.py` przechodzi, w konsoli nie ma błędów.
- Zmienione ekrany działają w pionie i w poziomie, w jasnym i ciemnym motywie (zrzuty w PR).
- Stary zapis wczytuje się bez błędu; nowe pola mają migrację.
- Kolory tylko ze zmiennych `theme.css`; UI w SVG, piksele tylko na mapie i postaciach.
- Każdy nowy tekst przeszedł korektę.
- `CHANGELOG.md`, `VERSION.txt`, `bump-version.py`, `STATUS.md` (Status i Do zrobienia) uzupełnione; nowy plik dopisany w `AGENTS.md`.
- Wygląd zgodny z zaakceptowanym projektem; odstępstwa wypisane w PR.

## 5. Waga błędów

| Waga | Znaczenie | Co robimy |
|---|---|---|
| Krytyczny | crash, utrata zapisu, nie da się grać dalej | zatrzymuje PR, naprawa od razu |
| Poważny | funkcja nie działa | zatrzymuje PR |
| Średni | działa źle albo myli gracza | naprawa w tym PR albo wpis w `STATUS.md` za zgodą Arka |
| Drobny | kosmetyka | wpis w `STATUS.md` |

## 6. Oszczędność (prośba Arka)

- Nie wołamy agenta do pracy, którą prowadzący zrobi w kilku krokach.
- Agenci dostają w zleceniu ścieżki plików i kryteria, żeby nie przeszukiwali całego repo.
- Po nieudanym teście powtarzamy tylko to, co padło.
- Recenzent i tester pracują na Sonnecie; projektant, scenarzysta i programista na modelu sesji.
- Nie przerabiamy obrazów postaci kodem; postacie generuje Arek w Gemini według promptów grafika.

## 7. Raport dla Arka

Na koniec zadania jedna krótka wiadomość po polsku: co jest zrobione (z linkiem do PR albo projektu), co Arek ma ocenić na telefonie, co czeka na jego decyzję. Bez opisu, jak przebiegała praca.
