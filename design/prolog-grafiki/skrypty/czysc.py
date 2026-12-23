"""Wycina obiekt z obrazu na płaskim szarym tle i usuwa szare resztki.
Użycie: python3 czysc.py źródło.jpg x0 y0 x1 y1 wynik.png [cień]   (cień: większa liczba usuwa też cień pod postacią)."""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage

TOL = 30        # odległość od koloru tła (suma |dr|+|dg|+|db|)
CIEN = 60       # szerzej dla bezbarwnego cienia pod postacią
MARGINES = 20


def wytnij(a, bg, cien=CIEN):
    rgb = a[..., :3].astype(int)
    d = np.abs(rgb - bg).sum(2)
    sat = rgb.max(2) - rgb.min(2)
    tlo = (d < TOL) | ((sat < 12) & (d < cien) & (rgb.mean(2) < bg.mean() + 10))
    lab, n = ndimage.label(tlo)
    brzeg = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
    zewn = np.isin(lab, list(brzeg))
    pola = ndimage.sum(tlo, lab, range(1, n + 1))
    dziury = np.isin(lab, np.where(pola >= 400)[0] + 1)  # tło zamknięte między nogami, rękami
    op = ~(zewn | dziury)
    # jednopikselowa obwódka zmieszana z tłem
    op &= ~(ndimage.binary_dilation(~op) & (d < CIEN) & (sat < 20))
    lab, n = ndimage.label(op, structure=np.ones((3, 3)))
    pola = ndimage.sum(op, lab, range(1, n + 1))
    return op & (lab == np.argmax(pola) + 1)    # tylko główny obiekt, bez okruchów


def main(src, x0, y0, x1, y1, out, cien=CIEN):
    a = np.asarray(Image.open(src).convert("RGB"))
    bg = np.median(np.concatenate([a[0], a[-1], a[:, 0], a[:, -1]]), axis=0)
    kadr = a[int(y0):int(y1), int(x0):int(x1)]
    op = wytnij(kadr, bg, int(cien))
    ys, xs = np.where(op)
    r = np.dstack([kadr, np.where(op, 255, 0)]).astype(np.uint8)
    r[~op] = 0
    r = r[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    r = np.pad(r, ((MARGINES, MARGINES), (MARGINES, MARGINES), (0, 0)))
    Image.fromarray(r).save(out)


if __name__ == "__main__":
    main(*sys.argv[1:8])
