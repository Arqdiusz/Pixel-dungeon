"""Tnie arkusz min (Gemini) na popiersia do rozmowy.

Arkusz 3x2 (6 min, szare tło, ciemne linie siatki; np. Brunon) albo 3x3 (9 min, tło już wycięte
do przezroczystości, szare linie siatki; np. Zbyszko). Liczbę wierszy i rodzaj tła rozpoznaje sam.

Użycie: python3 tnij.py <arkusz> <folder_wyjścia> <imię> [pomniejszenie]

pomniejszenie < 1 zmniejsza postać w kadrze (np. 0.82 dla Zbyszka, żeby głowa nie była większa niż u Brunona):
czubek głowy zostaje ok. 14 px od góry, a brakujący dół popiersia dopełnia ostatni wiersz pola (i tak chowa się pod ramą).
Wynik: <imię>-<mina>.png w 96x112 (popiersie z karty) i <imię>-<mina>-duze.png w 144x168 (wariant C okna),
oraz podglad.png. Tło: wypełnianie od górnej i bocznych krawędzi pola, zatrzymane na obrysie.
"""
import sys
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image

MINY6 = ["neutralna", "gniew", "kpina", "bol", "smiech", "zaskoczenie"]
MINY9 = ["neutralna", "usmiech", "smiech", "gniew", "zadziorny", "zaskoczenie", "bol", "smutek", "zawstydzenie"]
TOL = 40  # odległość od koloru tła (suma |dr|+|dg|+|db|)


def linie(prof, n):
    """Środki ciemnych linii siatki w profilu jasności (kolumny albo wiersze)."""
    ciemne = [i for i, v in enumerate(prof) if v < 90]
    grupy, start = [], None
    for i in ciemne:
        if start is None or i != prev + 1:
            if start is not None:
                grupy.append((start, prev))
            start = i
        prev = i
    if start is not None:
        grupy.append((start, prev))
    # tylko wąskie linie w pobliżu oczekiwanych podziałów
    out = []
    for k in range(1, n):
        cel = len(prof) * k / n
        g = min(grupy, key=lambda g: abs((g[0] + g[1]) / 2 - cel))
        out.append(g)
    return out


def pola(a, przezr, wiersze):
    h, w = a.shape[:2]
    # linie siatki: ciemne (szare tło) albo nieprzezroczyste przez całą długość (tło wycięte)
    prof = (lambda o: np.where((przezr > 0).mean(axis=o) > 0.97, 0, 255)) if przezr is not None else (lambda o: np.where((a.mean(axis=2) < 80).mean(axis=o) > 0.97, 0, 255))  # tylko linia na całej długości, nie ciemny strój
    kx = linie(prof(0), 3)
    ky = linie(prof(1), wiersze)
    xs = [(0, kx[0][0]), (kx[0][1] + 1, kx[1][0]), (kx[1][1] + 1, w)]
    gr = [0] + [v for g in ky for v in (g[0], g[1] + 1)] + [h]
    ys = [(gr[i], gr[i + 1]) for i in range(0, len(gr), 2)]
    return [(x0, y0, x1, y1) for (y0, y1) in ys for (x0, x1) in xs]


def bez_tla(c):
    h, w = c.shape[:2]
    tlo = np.median(np.concatenate([c[2, :], c[:, 2], c[:, w - 3]]), axis=0)
    blisko = np.abs(c.astype(int) - tlo).sum(axis=2) < TOL
    maska = np.zeros((h, w), bool)
    q = deque([(0, x) for x in range(w)] + [(y, 0) for y in range(h)] + [(y, w - 1) for y in range(h)])
    while q:
        y, x = q.popleft()
        if 0 <= y < h and 0 <= x < w and not maska[y, x] and blisko[y, x]:
            maska[y, x] = True
            q.extend(((y + 1, x), (y - 1, x), (y, x + 1), (y, x - 1)))
    rgba = np.dstack([c, np.where(maska, 0, 255).astype(np.uint8)])
    return rgba, ~maska


def main(src, out, imie, pomn=1.0):
    pomn = float(pomn)
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    src_im = Image.open(src)
    rgba_all = np.asarray(src_im.convert("RGBA"))
    a = rgba_all[:, :, :3]
    przezr = rgba_all[:, :, 3] if (rgba_all[:, :, 3] == 0).mean() > 0.2 else None
    wiersze = 3 if abs(a.shape[0] - a.shape[1]) < 50 else 2
    miny = MINY9 if wiersze == 3 else MINY6
    male, duze = [], []
    for mina, (x0, y0, x1, y1) in zip(miny, pola(a, przezr, wiersze)):
        if przezr is not None:
            rgba = rgba_all[y0:y1, x0:x1].copy()
            cialo = rgba[:, :, 3] > 0
        else:
            rgba, cialo = bez_tla(a[y0:y1, x0:x1])
        h, w = cialo.shape
        wiersze = np.where(cialo.any(axis=1))[0]
        gora = wiersze[0]
        glowa = cialo[gora:gora + h // 4]
        cx = int(np.mean(np.where(glowa)[1]))
        if pomn >= 1:
            cw = int(h * 96 / 112)
            cx0 = min(max(cx - cw // 2, 0), w - cw)
            img = Image.fromarray(rgba[:, cx0:cx0 + cw])
        else:
            wh = int(h / pomn)
            ww = int(wh * 96 / 112)
            y0 = gora - int(wh * 14 / 112)  # czubek głowy 14 px od góry kadru
            dol = max(0, y0 + wh - h)
            pad = np.pad(rgba, ((0, dol), (0, 0), (0, 0)), mode="edge")  # dół: powtórzony ostatni wiersz
            pad = np.pad(pad, ((max(0, -y0), 0), (ww, ww), (0, 0)))  # góra i boki: przezroczyste
            y0 = max(0, y0)
            x0 = cx + ww - ww // 2
            img = Image.fromarray(pad[y0:y0 + wh, x0:x0 + ww])
        for rozm, lista, nazwa in (((96, 112), male, f"{imie}-{mina}.png"), ((144, 168), duze, f"{imie}-{mina}-duze.png")):
            m = img.resize(rozm, Image.LANCZOS)
            al = np.asarray(m)[:, :, 3]
            m.putalpha(Image.fromarray(np.where(al > 127, 255, 0).astype(np.uint8)))
            m.save(out / nazwa)
            lista.append(m)
    pod = Image.new("RGBA", (len(male) * 200, 240), (60, 46, 32, 255))
    for i, m in enumerate(male):
        pod.alpha_composite(m.resize((192, 224), Image.NEAREST), (i * 200 + 4, 8))
    pod.save(out / "podglad.png")


if __name__ == "__main__":
    main(*sys.argv[1:5])
