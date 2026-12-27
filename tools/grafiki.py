#!/usr/bin/env python3
"""Składa grafiki do gry (assets/images/) z gotowych obrazów w design/.

Uruchom po każdej zmianie warstw, ikon albo portretów w design/, potem bump-version.py:
    python3 tools/grafiki.py        (wymaga: pillow, numpy, scipy)

- postacie/  całe postacie na karty (zwrócone w lewo; Dobromir od v89 w prawo), portrety/ miny do rozmów (144×168)
- giermek/   warstwy giermka 295×394 (design/giermek/karta/WARSTWY.md); włosy pod nakryciem
             (wlosy-<nakrycie>.png) są przycinane tutaj do otworu nakrycia
- eq/        ikony przedmiotów, tlo_drzewo.png: tło karty 270×480
"""
import pathlib
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

ROOT = pathlib.Path(__file__).resolve().parent.parent
D, OUT = ROOT / 'design', ROOT / 'assets' / 'images'
PRO, KAR = D / 'prolog-grafiki', D / 'giermek' / 'karta'
NAKRYCIA = ['kaptur', 'czepiec', 'kolpak']


def czytaj(p):
    return np.asarray(Image.open(p).convert('RGBA')).copy()


def zapisz(a, rel):
    p = OUT / rel
    p.parent.mkdir(parents=True, exist_ok=True)
    a = np.asarray(a).copy()
    a[a[..., 3] == 0] = 0
    Image.fromarray(a).save(p, optimize=True)


def wlosy_pod(nakrycie, wlosy):
    """Włosy tylko tam, gdzie nakrycie jest puste, ale ma coś nad sobą w tej samej kolumnie."""
    n = nakrycie[..., 3] > 0
    w = wlosy.copy()
    w[~(np.maximum.accumulate(n, 0) & ~n)] = 0
    return w


# Arkusz 6×6 drobnych przedmiotów (design/ikony-drobne/PROMPT.md), wiersz po wierszu; None = nieużywane.
DROBNE = [
    'plotno', 'skora', 'zelazo', 'mosiadz', 'stal', 'futro',
    'kiel', 'owcza_skora', 'czop', 'os', 'kolo', 'sakiewka',
    'owoce', 'warzywa', 'mieso', 'grzyby', 'owies', 'prowiant',
    'pieczen', 'suszone_grzyby', None, 'mikstura_hp', 'mikstura_sta', 'mikstura_moc',
    'opatrunek', 'derka', 'ziola', 'wstazka', 'zwoj', 'list',
    'wpis', 'ksiega', 'kielich', 'luk', 'proca', 'miecz_treningowy',
]


def drobne(bok=96):
    """Tnie arkusz na magencie: każda plama trafia do komórki, w której leży jej środek."""
    a = czytaj(D / 'ikony-drobne/arkusz.jpg')
    r, g, b = (a[..., k].astype(int) for k in range(3))
    tlo = (r > 140) & (b > 140) & (np.minimum(r, b) - g > 90)
    pelne = ndimage.binary_erosion(~tlo)
    lab, k = ndimage.label(pelne, np.ones((3, 3)))
    ids = range(1, k + 1)
    wys, szer = a.shape[0] / 6, a.shape[1] / 6
    komorki = {}
    for i, ile, (y, x) in zip(ids, ndimage.sum(pelne, lab, ids), ndimage.center_of_mass(pelne, lab, ids)):
        if ile > 60:
            komorki.setdefault(int(y // wys) * 6 + int(x // szer), []).append(i)
    for nr, nazwa in enumerate(DROBNE):
        if not nazwa:
            continue
        maska = np.isin(lab, komorki[nr])
        ys, xs = np.where(maska)
        c = a[ys.min():ys.max() + 1, xs.min():xs.max() + 1].copy()
        m = maska[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
        # Magenta prześwitująca przez szkło i przy obrysie → chłodna szarość o tej samej jasności.
        cr, cg, cb = (c[..., j].astype(int) for j in range(3))
        fiolet = (np.minimum(cr, cb) - cg > 35)
        for j, dod in enumerate((25, 40, 55)):
            c[..., j][fiolet] = np.clip(cg[fiolet] + dod, 0, 255)
        c[..., 3] = m * 255
        h, w = m.shape
        s = (bok - 4) / max(w, h)
        maly = Image.fromarray(c).convert('RGBa').resize((max(1, round(w * s)), max(1, round(h * s))), Image.BOX).convert('RGBA')
        maly = np.asarray(maly).copy()
        maly[..., 3] = np.where(maly[..., 3] > 127, 255, 0)
        pole = Image.new('RGBA', (bok, bok))
        obr = Image.fromarray(maly)
        pole.paste(obr, ((bok - obr.width) // 2, (bok - obr.height) // 2))
        zapisz(pole, f'drobne/{nazwa}.png')


def tunika():
    """Tors z obrazu w tunice: to, czym różni się od gołej bazy, od szyi do rąbka."""
    t, g = czytaj(KAR / 'warstwy/baza-tunika.png'), czytaj(KAR / 'warstwy/baza-golas.png')
    rozne = (t[..., 3] > 0) & ((np.abs(t[..., :3].astype(int) - g[..., :3]).sum(2) > 24) | (g[..., 3] == 0))
    r, gr, b = (t[..., k].astype(int) for k in range(3))
    rozne &= ~((r > 150) & (r - b > 45))  # skóra przesunięta o odcień
    rozne[:88] = rozne[262:] = False
    lab, k = ndimage.label(rozne, np.ones((3, 3)))
    rozne = lab == 1 + np.argmax(ndimage.sum(rozne, lab, range(1, k + 1)))
    maska = ndimage.binary_fill_holes(rozne)
    maska[248:] &= (r <= b)[248:]  # nogawki pod rąbkiem i w rozcięciu
    t[~maska] = 0
    return t


def tunika_ikona(t):
    """Ta sama tunika bez śladów po dłoniach: ubytki w spódnicy z najbliższych pikseli materiału."""
    t = t.copy()
    r, b = t[..., 0].astype(int), t[..., 2].astype(int)
    for y in range(208, 250):
        k = (y - 187) / 58
        x0, x1 = round(117 - 11 * k), round(178 + 7 * k)
        t[y, :x0] = 0 if y >= 213 else t[y, :x0]
        t[y, x1 + 1:] = 0 if y >= 207 else t[y, x1 + 1:]
        rzad = t[y, x0:x1 + 1]
        zle = (rzad[:, 3] == 0) | (r[y, x0:x1 + 1] > b[y, x0:x1 + 1])
        zle[(np.arange(x0, x1 + 1) > 122) & (np.arange(x0, x1 + 1) < 175)] = False
        ok = np.where(~zle)[0]
        for i in np.where(zle)[0]:
            rzad[i] = rzad[ok[np.argmin(np.abs(ok - i))]]
        rzad[0] = rzad[-1] = (22, 26, 44, 255)
    return t


# Rękawica z karwaszem i nogawice z trzewikami Dobromira: obrysy na jego karcie (osobnych obrazów nie ma).
DOBROMIR = {
    'rekawice': [[(128, 145), (132, 145), (136, 141), (148, 141), (152, 145), (153, 150), (152, 156), (151, 161), (149, 170), (147, 178),
                  (147, 181), (148, 184), (149, 195), (146, 198), (143, 201), (140, 203), (133, 203), (132, 199), (129, 195), (126, 191),
                  (125, 188), (127, 183), (129, 180), (128, 172)]],
    'nogawice': [[(58, 263), (61, 260), (80, 259), (81, 261), (81, 280), (80, 286), (79, 300), (80, 303), (80, 318), (68, 320), (58, 324),
                  (40, 324), (38, 321), (38, 317), (50, 311), (60, 300), (60, 284), (58, 270)],
                 [(100, 257), (110, 258), (116, 257), (121, 255), (124, 252), (124, 260), (127, 260), (131, 269), (131, 272), (127, 271),
                  (126, 289), (125, 303), (128, 305), (128, 318), (131, 320), (130, 327), (127, 329), (109, 329), (105, 325), (106, 305),
                  (107, 290), (104, 282), (101, 272), (100, 262)]],
}


def wytnij(a, obrysy):
    """Część obrazu w podanych obrysach; tam, gdzie cięcie idzie przez środek postaci, dochodzi ciemny kontur."""
    m = Image.new('1', (a.shape[1], a.shape[0]))
    for o in obrysy:
        ImageDraw.Draw(m).polygon(o, fill=1, outline=1)
    pelne = a[..., 3] > 0
    m = np.asarray(m) & pelne
    brzeg = m & ndimage.binary_dilation(pelne & ~m)
    a = a.copy()
    a[brzeg] = (33, 16, 18, 255)
    a[~m] = 0
    ys, xs = np.where(m)
    return a[ys.min():ys.max() + 1, xs.min():xs.max() + 1]

# Drobiazgi Dobromira rysowane piksel po pikselu: litera = kolor, kropka = pusto.
FARBY = dict(o='#1c120b', d='#4a2d18', b='#71451f', m='#94602c', j='#bd8443', r='#5a3a22', R='#7d5432',
             z='#7a5418', g='#c0913a', G='#efcf78', k='#3a2414', s='#54351d', S='#6f4828')


def pikselami(mapa):
    w = [x for x in mapa.split('\n') if x]
    a = np.zeros((len(w), len(w[0]), 4), np.uint8)
    for y, rzad in enumerate(w):
        for x, k in enumerate(rzad):
            if k != '.':
                a[y, x] = [int(FARBY[k][i:i + 2], 16) for i in (1, 3, 5)] + [255]
    return a


def krzyzyk_dobromira():
    """Krzyżyk 23×30: drewno z miedzianym okuciem na środku, na rzemieniu."""
    r = [['.'] * 23 for _ in range(30)]

    def pole(x0, y0, x1, y1, k):
        for y in range(y0, y1 + 1):
            for x in range(x0, x1 + 1):
                r[y][x] = k
    for i in range(8):  # rzemień
        for x in (3 + i, 19 - i):
            r[i][x - 1] = r[i][x + 1] = 'o'
    for i in range(8):
        r[i][3 + i], r[i][19 - i] = 'R', 'r'
    pole(8, 7, 14, 29, 'o')
    pole(2, 12, 20, 18, 'o')
    for x0, y0, x1, y1 in ((9, 8, 13, 28), (3, 13, 19, 17)):  # belki: światło z lewej i z góry
        pole(x0, y0, x1, y1, 'm')
        pole(x0, y1, x1, y1, 'b')
        pole(x1, y0, x1, y1, 'b')
        pole(x0, y0, x1, y0, 'j')
        pole(x0, y0, x0, y1, 'j')
    pole(9, 14, 13, 16, 'm')
    for x, y in ((11, 10), (11, 11), (12, 20), (12, 21), (11, 23), (11, 24), (11, 25), (5, 15), (6, 15), (16, 16), (17, 16)):  # słoje
        r[y][x] = 'b'
    r[28][9] = r[28][13] = r[17][3] = r[17][19] = r[13][19] = 'd'
    pole(9, 13, 13, 17, 'z')  # okucie
    pole(9, 13, 12, 16, 'g')
    pole(9, 13, 11, 13, 'G')
    pole(9, 13, 9, 15, 'G')
    r[15][11] = 'o'
    pole(10, 7, 12, 8, 'g')  # uszko
    r[7][10] = 'G'
    return pikselami('\n'.join(''.join(x) for x in r))


def main():
    for n in ['chaber', 'kupiec_wojciech', 'wilk_basior', 'wilk_siwy', 'wilk_szary', 'wilk_wadera']:
        zapisz(czytaj(PRO / f'natyw/{n}_lewo.png'), f'postacie/{n}.png')
    # v89: nowy Dobromir Arka patrzy w prawo (miecz w prawej, tarcza w lewej). Rannego w tym ujęciu jeszcze nie ma,
    # więc karta rannego bierze ten sam obraz; rękawice i nogawice w EQ dalej wycina DOBROMIR ze starego obrazu.
    for n in ['dobromir', 'dobromir_ranny']:
        zapisz(czytaj(PRO / 'natyw/dobromir_prawo.png'), f'postacie/{n}.png')
    for p in sorted((D / 'wrogowie/banda').glob('*.png')):
        if p.stem != 'podglad':
            zapisz(czytaj(p), f'postacie/{p.name}')
    for p in sorted((D / 'wrogowie/banda-lesna').glob('zboj_*.png')):
        zapisz(czytaj(p), f'postacie/{p.name}')
    for folder in [PRO / 'portrety/dobromir', PRO / 'portrety/kupiec_wojciech', D / 'dialog-portrety/brunon', D / 'dialog-portrety/zbyszko']:
        for p in sorted(folder.glob('*-duze.png')):
            zapisz(czytaj(p), f'portrety/{p.name.replace("-duze", "")}')

    w = KAR / 'warstwy'
    wlosy = czytaj(w / 'wlosy.png')
    for n in ['cialo-lysy', 'wlosy', 'portki-trzewiki', 'buty-zboja', 'przeszywanica', 'kaftan', 'kozuszek',
              'dlon-przednia', 'dlon-tylna', 'rekawica-przednia', 'rekawica-tylna'] + ['glowa-' + n for n in NAKRYCIA]:
        zapisz(czytaj(w / f'{n}.png'), f'giermek/{n}.png')
    for n in NAKRYCIA:
        zapisz(wlosy_pod(czytaj(w / f'glowa-{n}.png'), wlosy), f'giermek/wlosy-{n}.png')
    t = tunika()
    zapisz(t, 'giermek/tunika.png')

    for n in ['miecz', 'sztylet', 'tarcza', 'helm', 'zbroja']:
        zapisz(czytaj(PRO / f'eq/EQ_{n}_dobromira.png'), f'eq/{n}_dobromira.png')
    for n, obrysy in DOBROMIR.items():
        zapisz(wytnij(czytaj(PRO / 'natyw/dobromir_lewo.png'), obrysy), f'eq/{n}_dobromira.png')
    zapisz(czytaj(PRO / 'eq/drzewo_orez_dobromira.png'), 'eq/drzewo_orez_dobromira.png')
    for n in ['miecz', 'tarcza']:  # z PNG Arka do karty Ekwipunek
        zapisz(czytaj(D / f'ui-zlota-kuta/grafiki/{n}.png'), f'eq/{n}.png')
    for p in sorted((KAR / 'eq').glob('*.png')):
        zapisz(czytaj(p), f'eq/{p.name}')
    drobne()
    zapisz(krzyzyk_dobromira(), 'eq/krzyzyk_dobromira.png')
    t = tunika_ikona(t)
    ys, xs = np.where(t[..., 3] > 0)
    zapisz(t[ys.min():ys.max() + 1, xs.min():xs.max() + 1], 'eq/tunika.png')

    a = np.asarray(Image.open(PRO / 'wzory/tlo_drzewo.png').convert('RGBA').resize((270, 480), Image.BOX)).copy()
    a[..., 3] = np.where(a[..., 3] > 127, 255, 0)
    zapisz(a, 'tlo_drzewo.png')


if __name__ == '__main__':
    main()
    print(sum(1 for _ in OUT.rglob('*.png')), 'plików,', round(sum(p.stat().st_size for p in OUT.rglob('*.png')) / 1e6, 2), 'MB')
