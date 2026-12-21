#!/usr/bin/env python3
"""Wycina nową broń z obrazu Nano Banana na różu i nakłada ją na bazy giermka.

Użycie (z katalogu repo):
    python3 design/giermek/skrypty/wytnij_bron.py design/giermek/zrodla/topor-roz.jpg topor

Wejście: obraz 1728×2304 (giermek w pozie A, wszystko poza dłonią i bronią
zalane #FF00FF), nazwa broni (małe litery, bez polskich znaków).
Wyjście:
    warstwy/bron-<nazwa>.png    sama broń z dorysowaną rękojeścią pod dłonią (RGBA 240×320)
    warstwy/palce-<nazwa>.png   palce na rękojeści (RGBA 240×320)
    warstwy/ikona-<nazwa>.png   broń przycięta do ramki = ikona slotu w EQ
    zlozenia/<baza>-<nazwa>.png złożenie na golasie, tunice i skórze
    zlozenia/podglad-<nazwa>.png  3 złożenia obok siebie, powiększone 3×
Wymaga: pip install numpy pillow scipy opencv-python-headless

To jest jedno-plikowa wersja łańcucha key.py → fix.py → split.py → final2.py
(tamte to kopie robocze z /tmp). Siatka i pudełko dłoni są dobrane pod pozę A
z obrazów w zrodla/; inna poza albo inny kadr wymaga zmiany stałych niżej.
"""
import os
import sys

import cv2
import numpy as np
from PIL import Image
from scipy import ndimage as nd

KAT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # design/giermek
P, O = 7.2, -1.0          # piksel gry w obrazie źródłowym i przesunięcie siatki
W, H = 240, 320           # natywny rozmiar postaci
BAZY = {'golas': 'baza-golas', 'tunika': 'baza-tunika', 'skora': 'baza-skora'}
yy, xx = np.mgrid[:H, :W]
BOX = (yy >= 150) & (yy <= 215) & (xx >= 55) & (xx <= 110)   # okolica prawej dłoni


def wytnij_z_rozu(sciezka):
    """Komórka siatki należy do warstwy, gdy ≥50% pikseli nie ma zabarwienia różem."""
    A = np.asarray(Image.open(sciezka).convert('RGB')).astype(int)
    dm = np.abs(A - np.array([255, 0, 255])).max(2)
    tint = np.minimum(A[..., 0], A[..., 2]) - A[..., 1]
    pure = (dm > 110) & (tint < 45)
    img = np.zeros((H, W, 3), np.uint8)
    m = np.zeros((H, W), bool)
    for j in range(H):
        y0, y1 = int(round(O + j * P)), int(round(O + (j + 1) * P))
        if y0 < 0 or y1 > A.shape[0]:
            continue
        for i in range(W):
            x0, x1 = int(round(O + i * P)), int(round(O + (i + 1) * P))
            if x0 < 0 or x1 > A.shape[1]:
                continue
            pu = pure[y0:y1, x0:x1].reshape(-1)
            if pu.mean() >= 0.5:
                m[j, i] = True
                ci = A[y0 + 1:y1 - 1, x0 + 1:x1 - 1].reshape(-1, 3)
                pi = pure[y0 + 1:y1 - 1, x0 + 1:x1 - 1].reshape(-1)
                src = ci[pi] if pi.sum() >= 3 else A[y0:y1, x0:x1].reshape(-1, 3)[pu]
                img[j, i] = np.median(src, 0)
    m = nd.binary_fill_holes(m)
    lab, n = nd.label(m, np.ones((3, 3)))
    if n == 0:
        sys.exit('Nie znaleziono broni: czy tło to czysty #FF00FF?')
    m = lab == (1 + np.argmax(nd.sum(m, lab, range(1, n + 1))))
    return img, m


def klasy(img):
    h = cv2.cvtColor(img, cv2.COLOR_RGB2HSV).astype(int)
    hue = (h[..., 0] <= 22) | (h[..., 0] >= 165)
    skora = hue & (h[..., 1] > 70) & (h[..., 2] > 150)
    linia = hue & (h[..., 1] > 80) & (h[..., 2] <= 150) & (h[..., 2] > 25)
    return skora, linia


def kmeans(c, k):
    c = np.float32(c)
    k = min(k, len(c))
    _, lab, cen = cv2.kmeans(c, k, None, (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 50, 0.5),
                             5, cv2.KMEANS_PP_CENTERS)
    return lab.ravel(), cen


def maska_dloni(img, L):
    s, l = klasy(img)
    jasne = s & L & BOX
    lab, n = nd.label(jasne)
    if n == 0:
        sys.exit('Nie znaleziono dłoni w okolicy prawej ręki: inna poza?')
    jasne = nd.binary_fill_holes(lab == (1 + np.argmax(nd.sum(jasne, lab, range(1, n + 1)))))
    obrys = nd.binary_dilation(jasne, np.ones((3, 3))) & ~jasne & l & L
    return jasne, obrys


def dlon_bazy(base):
    h = cv2.cvtColor(base, cv2.COLOR_RGB2HSV).astype(int)
    box = (yy >= 168) & (yy <= 215) & (xx >= 55) & (xx <= 105)
    sk = ((h[..., 0] <= 20) | (h[..., 0] >= 170)) & (h[..., 1] > 60) & box
    lab, n = nd.label(sk)
    sk = nd.binary_fill_holes(lab == (1 + np.argmax(nd.sum(sk, lab, range(1, n + 1)))))
    return nd.binary_dilation(sk, np.ones((3, 3))) & box


def rozdziel(img, L):
    """Broń bez dłoni (rękojeść przedłużona wzdłuż osi) + maska palców."""
    jasne, obrys = maska_dloni(img, L)
    Hm = nd.binary_fill_holes(jasne | obrys) & L
    Wm = L & ~Hm
    pts = np.argwhere(Wm).astype(float)
    c = pts.mean(0)
    u = np.linalg.svd(pts - c)[2][0]
    v = np.array([-u[1], u[0]])

    def ts(p):
        d = np.asarray(p, float) - c
        return d @ u, d @ v

    th, _ = ts(np.argwhere(Hm))
    t0, t1 = th.min(), th.max()
    tw, sw = ts(np.argwhere(Wm))
    boki = [(tw > t0 - 4) & (tw < t0), (tw > t1) & (tw < t1 + 4)]
    zakresy = [(sw[b].min(), sw[b].max()) if b.sum() else (0, 99) for b in boki]
    smin, smax = min(zakresy, key=lambda r: r[1] - r[0])
    out, Wn = img.copy(), Wm.copy()
    for (y, x) in np.argwhere(Hm):
        _, s = ts((y, x))
        if s < smin - 0.3 or s > smax + 0.3:
            continue
        for kk in np.arange(0.5, 40, 0.5):
            hit = None
            for sg in (-1, 1):
                q = np.round(np.array([y, x]) + sg * kk * u).astype(int)
                if 0 <= q[0] < H and 0 <= q[1] < W and Wm[q[0], q[1]]:
                    hit = q
                    break
            if hit is not None:
                out[y, x] = img[hit[0], hit[1]]
                Wn[y, x] = True
                break
    lab, n = nd.label(Wn, np.ones((3, 3)))
    Wn = lab == (1 + np.argmax(nd.sum(Wn, lab, range(1, n + 1))))
    return out, Wn, Hm


def przemaluj_dlon(lay, L, base, bmask):
    """Skóra i obrys dłoni dostają paletę ręki danej bazy (4 tony + obrys)."""
    out = lay.copy()
    jasne, obrys = maska_dloni(lay, L)
    s2, l2 = klasy(base)
    for a, b, k in ((jasne, s2 & bmask, 4), (obrys, l2 & bmask, 2)):
        if b.sum() < 5 or a.sum() == 0:
            continue
        la, ca = kmeans(lay[a], k)
        lb, cb = kmeans(base[b], k)
        oa, ob = np.argsort(ca @ [30, 59, 11]), np.argsort(cb @ [30, 59, 11])
        bc, tgt = base[b], {}
        for ia, ib in zip(oa, ob):
            cc = bc[lb == ib].astype(float)
            tgt[ia] = cc[np.argmin(((cc - cb[ib]) ** 2).sum(1))]
        out[a] = np.array([tgt[i] for i in la])
    return out


def zloz(nazwa_bazy, base, lay, L):
    """Baza bez starej dłoni + broń + palce w kolorach bazy, bez szwu na nadgarstku."""
    orig = base
    base = base.copy()
    hb = dlon_bazy(orig)
    if nazwa_bazy != 'golas':
        top = np.nonzero(L[:, 80:100].any(1))[0].min() + 4
        er = hb & ~L & (yy >= top)
        zrodlo = base.copy()
        for y, x in zip(*np.nonzero(er)):
            for dx in range(1, 30):
                hit = [q for q in (x - dx, x + dx) if 0 <= q < W and not er[y, q] and not hb[y, q]]
                if hit:
                    base[y, x] = zrodlo[y, hit[0]]
                    break
    s2, l2 = klasy(orig)
    bm = (s2 | l2) & BOX & ((xx < 100) if nazwa_bazy == 'golas' else hb)
    lay = przemaluj_dlon(lay, L, orig, nd.binary_dilation(bm, np.ones((3, 3))))
    top = np.nonzero((L & BOX & (xx >= 78) & (xx <= 102)).any(1))[0].min()
    sb, lb = klasy(orig)
    pas = (yy >= top) & (yy <= top + 3) & (xx >= 75) & (xx <= 105)
    L2 = L & ~(pas & (sb | lb))
    return np.where(L2[..., None], lay, base)


def main():
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    sciezka, nazwa = sys.argv[1], sys.argv[2]
    img, L = wytnij_z_rozu(sciezka)
    bron, Wn, Hm = rozdziel(img, L)
    wd, zd = os.path.join(KAT, 'warstwy'), os.path.join(KAT, 'zlozenia')
    rgba = lambda c, m: Image.fromarray(np.dstack([c, (m * 255).astype(np.uint8)]), 'RGBA')
    rgba(bron, Wn).save(os.path.join(wd, 'bron-%s.png' % nazwa))
    rgba(img, Hm).save(os.path.join(wd, 'palce-%s.png' % nazwa))
    ic = rgba(bron, Wn)
    x0, y0, x1, y1 = ic.getbbox()
    ic.crop((x0 - 1, y0 - 1, x1 + 1, y1 + 1)).save(os.path.join(wd, 'ikona-%s.png' % nazwa))
    lay = np.where(Hm[..., None], img, bron)   # broń pod spodem, palce na wierzchu
    Lc = Wn | Hm
    rzad = []
    for b, plik in BAZY.items():
        base = np.asarray(Image.open(os.path.join(wd, plik + '.png')).convert('RGB'))
        r = zloz(b, base, lay, Lc)
        Image.fromarray(r).save(os.path.join(zd, '%s-%s.png' % (b, nazwa)))
        rzad.append(r[20:320, 40:200])
    pod = np.concatenate(rzad, 1)
    Image.fromarray(pod).resize((pod.shape[1] * 3, pod.shape[0] * 3), Image.NEAREST).save(
        os.path.join(zd, 'podglad-%s.png' % nazwa))
    print('Gotowe: komórek broni %d, palców %d. Sprawdź zlozenia/podglad-%s.png' % (Wn.sum(), Hm.sum(), nazwa))


if __name__ == '__main__':
    main()
