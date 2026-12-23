"""Zgranie do siatki pikseli + wycięcie tła + czyszczenie resztek, już na pikselach gry.
Użycie: python3 tlo.py źródło wynik.png [P]
Działa na obrazie z płaskim szarym tłem i na PNG z tłem już wyciętym."""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage
from natyw import natyw

KRZYZ = np.array([[0, 1, 0], [1, 0, 1], [0, 1, 0]])


def wytnij(n):
    n = n.copy()
    rgb = n[..., :3].astype(int)
    op = n[..., 3] > 0
    jasn, sat = rgb.mean(2), rgb.max(2) - rgb.min(2)
    brzeg_obr = np.r_[rgb[0], rgb[-1], rgb[:, 0], rgb[:, -1]]
    if op[0].all() and op[-1].all():          # tło jeszcze niewycięte
        bg = np.median(brzeg_obr, 0)
        d = np.abs(rgb - bg).sum(2)
        lab, _ = ndimage.label(d < 30)
        zewn = np.isin(lab, list(set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}))
        lab, k = ndimage.label(d < 18)        # tło zamknięte w środku: tylko duże, gładkie plamy
        pola = ndimage.sum(d < 18, lab, range(1, k + 1))
        op = ~(zewn | np.isin(lab, np.where(pola >= 25)[0] + 1))
    # jeszcze po jednym pikselu od brzegu: szarawe resztki przed ciemnym konturem (kontur zostaje)
    for _ in range(2):
        przy_tle = ndimage.binary_dilation(~op, iterations=1, border_value=1) & op
        op &= ~(przy_tle & (sat < 22) & (jasn > 75))
    # samotne piksele i „wąsy”
    for _ in range(3):
        sasiedzi = ndimage.convolve(op.astype(int), KRZYZ, mode="constant")
        op &= ~((sasiedzi <= 1) & (jasn > 60))
    lab, k = ndimage.label(op, structure=np.ones((3, 3)))
    pola = ndimage.sum(op, lab, range(1, k + 1))
    op = np.isin(lab, np.where(pola >= 30)[0] + 1)
    n[..., 3] = np.where(op, 255, 0)
    n[~op] = 0
    a = Image.fromarray(n)
    return a.crop(a.getbbox())


if __name__ == "__main__":
    P = float(sys.argv[3]) if len(sys.argv) > 3 else None
    a = wytnij(natyw(sys.argv[1], P=P)[0])
    a.save(sys.argv[2])
    print(a.size)
