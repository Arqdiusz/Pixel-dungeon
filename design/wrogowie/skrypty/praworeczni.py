#!/usr/bin/env python3
"""Przekłada broń do prawej ręki, a postać dalej patrzy w lewo.

Cała postać jest odbijana, potem wracają nieodbite: głowa i (gdy trzeba) buty.
Uruchom z katalogu projektu: python3 design/wrogowie/skrypty/praworeczni.py <folder wyjściowy>
"""
import sys
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw

W = Path('design/wrogowie')
DOBROMIR = [(59, 0), (114, 0), (113, 50), (119, 61), (114, 69), (104, 76), (94, 83), (76, 86), (63, 80), (59, 60)]
# nazwa: (obrys głowy, x szyi, y góry butów albo None, x podziału butów)
POSTACIE = {
    'banda/kolek': ([(26, 0), (69, 0), (69, 38), (58, 46), (55, 51), (45, 53), (36, 49), (28, 40)], 47, 190, 52),
    'banda/pniak': ([(26, 0), (62, 0), (61, 30), (57, 38), (55, 41), (44, 44), (36, 44), (28, 40)], 43, 207, 48),
    'banda/szczurek': ([(26, 0), (64, 0), (64, 30), (58, 38), (55, 46), (42, 48), (35, 44), (26, 30)], 45, 193, 48),
    'banda/zbojca_koscielny': ([(11, 0), (57, 0), (57, 38), (54, 48), (38, 53), (28, 52), (15, 47), (11, 30)], 37, 204, 40),
    'banda-lesna/zboj_drwal': ([(28, 0), (83, 0), (83, 45), (74, 54), (62, 56), (50, 50), (45, 40), (28, 39)], 62, None, 0),
    'banda-lesna/zboj_wyrostek': ([(23, 0), (61, 0), (59, 30), (52, 34), (46, 42), (40, 47), (32, 45), (24, 32)], 40, 187, 48),
    'banda-lesna/zboj_zlodziejka': ([(33, 0), (77, 0), (75, 28), (70, 36), (66, 44), (62, 52), (52, 50), (48, 40), (34, 28)], 55, None, 0),
    '../prolog-grafiki/natyw/dobromir_lewo': (DOBROMIR, 82, 303, 94),
    '../prolog-grafiki/natyw/dobromir_ranny_lewo': (DOBROMIR, 82, 303, 94),
    'banda-lesna/zboj_procarz': None,  # patrzył w prawo, wystarcza zwykłe odbicie
}


def wklej(cel, zrodlo, maska, dx):
    y, x = np.nonzero(maska & (zrodlo[..., 3] > 0))
    ok = (x + dx >= 0) & (x + dx < cel.shape[1])
    cel[y[ok], x[ok] + dx] = zrodlo[y[ok], x[ok]]


def srodek(rzad):
    x = np.nonzero(rzad)[0]
    return (x.min() + x.max()) / 2


def przeloz(a, opis):
    b = a[:, ::-1].copy()
    if opis is None:
        return b
    h, w = a.shape[:2]
    obrys, szyja, buty, podzial = opis
    m = Image.new('1', (w, h))
    ImageDraw.Draw(m).polygon(obrys, fill=1)
    glowa = np.array(m)
    dziura = glowa[:, ::-1] & (b[..., 3] > 0)
    b[dziura] = 0
    wklej(b, a, glowa, w - 1 - 2 * szyja)
    # odsłonięty kołnierz: kolor najbliższego piksela stroju w tym samym rzędzie albo niżej
    for y, x in zip(*np.nonzero(dziura & (b[..., 3] == 0))):
        if y < max(p[1] for p in obrys) - 9:
            continue
        for r in range(1, 9):
            if y + r < h and b[y + r, x, 3]:
                b[y, x] = b[y + r, x]
                break
    # skóra karku bez obrysu: przyciemnij brzeg na styku głowy i stroju
    dol = max(p[1] for p in obrys)
    pusto = np.pad(b[..., 3] == 0, 1, constant_values=True)
    brzeg = pusto[1:-1, :-2] | pusto[1:-1, 2:]
    brzeg[:dol - 12] = brzeg[dol + 4:] = False
    brzeg &= (b[..., 3] > 0) & (b[..., 0] > 120)
    b[brzeg, :3] = b[brzeg, :3] // 4
    if buty:
        stare = b.copy()
        b[buty:] = 0
        xs = np.arange(w)[None, :]
        for lewy in (True, False):
            z = np.zeros((h, w), bool)
            z[buty:] = (xs < podzial) if lewy else (xs >= podzial)
            g = xs[0] < w - podzial if lewy else xs[0] >= w - podzial
            dx = srodek((stare[buty, :, 3] > 0) & g) - srodek((a[buty, :, 3] > 0) & z[buty])
            wklej(b, a, z, round(dx))
    return b


if __name__ == '__main__':
    out = Path(sys.argv[1])
    out.mkdir(parents=True, exist_ok=True)
    for n, opis in POSTACIE.items():
        a = np.array(Image.open(W / f'{n}.png').convert('RGBA'))
        Image.fromarray(przeloz(a, opis)).save(out / f'{Path(n).name}.png')
