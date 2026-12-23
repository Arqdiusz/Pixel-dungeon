"""Tnie arkusz min 3x2 (Gemini, szare tło, ciemne linie siatki) na popiersia do rozmowy.

Użycie: python3 tnij.py <arkusz.jpg> <folder_wyjścia> <imię>
Wynik: <imię>-<mina>.png w 96x112 (popiersie z karty) i <imię>-<mina>-duze.png w 144x168 (wariant C okna),
oraz podglad.png. Tło: wypełnianie od górnej i bocznych krawędzi pola, zatrzymane na obrysie.
"""
import sys
from collections import deque
from pathlib import Path

import numpy as np
from PIL import Image

MINY = ["neutralna", "gniew", "kpina", "bol", "smiech", "zaskoczenie"]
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


def pola(a):
    h, w = a.shape[:2]
    jas = a.mean(axis=2)
    kx = linie(jas.mean(axis=0), 3)
    ky = linie(jas.mean(axis=1), 2)
    xs = [(0, kx[0][0]), (kx[0][1] + 1, kx[1][0]), (kx[1][1] + 1, w)]
    ys = [(0, ky[0][0]), (ky[0][1] + 1, h)]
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


def main(src, out, imie):
    out = Path(out)
    out.mkdir(parents=True, exist_ok=True)
    a = np.asarray(Image.open(src).convert("RGB"))
    male, duze = [], []
    for mina, (x0, y0, x1, y1) in zip(MINY, pola(a)):
        rgba, cialo = bez_tla(a[y0:y1, x0:x1])
        h, w = cialo.shape
        wiersze = np.where(cialo.any(axis=1))[0]
        gora = wiersze[0]
        glowa = cialo[gora:gora + h // 4]
        cx = int(np.mean(np.where(glowa)[1]))
        cw = int(h * 96 / 112)
        cx0 = min(max(cx - cw // 2, 0), w - cw)
        img = Image.fromarray(rgba[:, cx0:cx0 + cw])
        for rozm, lista, nazwa in (((96, 112), male, f"{imie}-{mina}.png"), ((144, 168), duze, f"{imie}-{mina}-duze.png")):
            m = img.resize(rozm, Image.LANCZOS)
            al = np.asarray(m)[:, :, 3]
            m.putalpha(Image.fromarray(np.where(al > 127, 255, 0).astype(np.uint8)))
            m.save(out / nazwa)
            lista.append(m)
    pod = Image.new("RGBA", (6 * 200, 240), (60, 46, 32, 255))
    for i, m in enumerate(male):
        pod.alpha_composite(m.resize((192, 224), Image.NEAREST), (i * 200 + 4, 8))
    pod.save(out / "podglad.png")


if __name__ == "__main__":
    main(*sys.argv[1:4])
