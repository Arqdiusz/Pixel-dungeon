# Skrypty cięcia warstw (stan z 21.12.2026)

## Do użycia: `wytnij_bron.py`

```
pip install numpy pillow scipy opencv-python-headless
python3 design/giermek/skrypty/wytnij_bron.py design/giermek/zrodla/<nazwa>-roz.jpg <nazwa>
```

Z obrazu na różu robi `warstwy/bron-<nazwa>.png`, `palce-<nazwa>.png`, `ikona-<nazwa>.png`
oraz złożenia na golasie, tunice i skórze w `zlozenia/` (plus `podglad-<nazwa>.png`).
Sprawdzone 21.12: dla `miecz-roz.jpg` i `bulawa-roz.jpg` daje warstwy identyczne co do piksela
z zatwierdzonymi; złożenia na golasie i skórze też identyczne, na tunice różnią się tylko
niewidocznym wypełnieniem pod nową dłonią. Działa tylko dla pozy A i kadru jak w `zrodla/`.

## Archiwum: łańcuch roboczy

Kopia skryptów roboczych, tak jak powstały w wątku „Wytnij warstwy broni i nałóż na giermka”.
Nie są jeszcze narzędziem: czytają i zapisują pliki pośrednie w `/tmp/w/`, ładują się nawzajem
z `/tmp/s/` (`exec(open(...))`), a obrazy źródłowe biorą z `/mnt/user-data/uploads/`.
Przed ponownym użyciem trzeba je skopiować do `/tmp/s/` albo poprawić ścieżki.

Kolejność łańcucha:
1. `al.py` – wczytanie obrazów z Nano Banana i wyrównanie.
2. `snap.py` – zgarnięcie ukrytej siatki pikseli (7,2 px na piksel gry) do natywnego 240×320.
3. `pipe.py`, `mask.py` – baza (golas/tunika/skóra) do natywnych pikseli, maski starej metody (różnica obrazów; zastąpiona przez róż).
4. `key.py OBRAZ KLUCZ` – **wycięcie z różu #FF00FF**: komórka siatki należy do warstwy, gdy ≥50% jej pikseli nie ma zabarwienia różem; kolor = mediana czystych pikseli wnętrza komórki.
5. `erase.py`, `fix.py` – usunięcie starej dłoni z bazy; `compose3()` składa bazę z warstwą; dłoń dostaje paletę skóry i obrysu danej bazy (k-means, 4 tony + obrys), 4 górne rzędy dłoni ustępują przedramieniu bazy.
6. `split.py` – rozdzielenie na **broń** (rękojeść dorysowana pod dłonią wzdłuż osi broni) i **palce**.
7. `final2.py` – zapis `bron-*`, `palce-*`, `ikona-*` i złożeń na golasie, tunice i skórze. (`final.py` = starsza wersja bez rozdzielenia.)
