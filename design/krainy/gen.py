"""Mapy tekstowe krain (1 znak = kafel 32 px): las, strażnica, młyn, łąki, trakt zamkowy. Uruchom: python3 design/krainy/gen.py
Zapisuje assets/js/world/krainy-mapy-v63.js. Po zmianie układu podbij KR.rev63 w krainy-v63.js.
Znaki: spacja pustka, . trawa, q łąka, T las, t brzozy, i sad, = droga, - ścieżka, ~ woda, b most, f pole,
o głaz, k płot poziomy, l płot pionowy, p palisada, n namiot, F ognisko, S stóg, z trzciny, e pień, c skrzynia, s drogowskaz, M kamień milowy,
# pole budynku (rysuje je plan w krainy-v63.js)."""
import math, os, random
from collections import deque

W, H = 64, 48
BLOK = set(' TtioklpnFSzecsM~#')


def szum(seed, skala):
    r = random.Random(seed)
    g = [[r.random() for _ in range(80)] for _ in range(80)]
    sm = lambda t: t * t * (3 - 2 * t)

    def f(x, y):
        a, b = x / skala, y / skala
        i, j = int(a), int(b)
        u, v = sm(a - i), sm(b - j)
        return (g[j][i] * (1 - u) + g[j][i + 1] * u) * (1 - v) + (g[j + 1][i] * (1 - u) + g[j + 1][i + 1] * u) * v
    return f


class Mapa:
    def __init__(s, seed, tlo='.'):
        s.r = random.Random(seed)
        s.seed = seed
        s.a = [[tlo] * W for _ in range(H)]

    def put(s, x, y, c):
        if 0 <= x < W and 0 <= y < H:
            s.a[y][x] = c

    def rect(s, x1, y1, x2, y2, c):
        for y in range(y1, y2 + 1):
            for x in range(x1, x2 + 1):
                s.put(x, y, c)

    def elipsa(s, cx, cy, rx, ry, c, tylko=None):
        n = szum(s.seed + cx * 7 + cy, 2.5)
        for y in range(H):
            for x in range(W):
                if ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < .75 + n(x, y) * .5 and (tylko is None or s.a[y][x] in tylko):
                    s.a[y][x] = c

    def kepy(s, c, prog, skala, seed, tylko='.'):
        n = szum(seed, skala)
        for y in range(H):
            for x in range(W):
                if s.a[y][x] in tylko and n(x, y) > prog:
                    s.a[y][x] = c

    def linia(s, pkt, c, gr=1):
        for (x1, y1), (x2, y2) in zip(pkt, pkt[1:]):
            n = max(abs(x2 - x1), abs(y2 - y1), 1)
            px, py = x1, y1
            for i in range(n + 1):
                x, y = round(x1 + (x2 - x1) * i / n), round(y1 + (y2 - y1) * i / n)
                cele = [(x, y)] + ([(x, py)] if x != px and y != py else [])  # bez skoków po skosie
                for a, b in cele:
                    for j in range(gr):
                        for k in range(gr):
                            if 0 <= a + k < W and 0 <= b + j < H:
                                s.a[b + j][a + k] = 'b' if c != '~' and s.a[b + j][a + k] in '~b' else c
                px, py = x, y

    def obrzeze(s, k, kl):
        """Leśny pas wzdłuż ścieżek: czyści pas trawy, żeby było którędy iść."""
        cel = [(x, y) for y in range(H) for x in range(W) if s.a[y][x] in kl]
        for x, y in cel:
            for dy in range(-k, k + 1):
                for dx in range(-k, k + 1):
                    if 0 <= x + dx < W and 0 <= y + dy < H and s.a[y + dy][x + dx] in 'Tt' and s.r.random() < .8:
                        s.a[y + dy][x + dx] = '.'

    def wyspa(s, wyjscia):
        n = szum(s.seed + 99, 5)
        for y in range(H):
            for x in range(W):
                d = min(x, y, W - 1 - x, H - 1 - y)
                if any(abs(x - a) <= 3 and abs(y - b) <= 3 for a, b in wyjscia):
                    continue
                if d < .6 + n(x, y) * 4.2:
                    s.a[y][x] = ' '
        # pod brzegiem przepaść: zasyp wcięcia płytsze niż 4 kafle
        for x in range(W):
            y = 0
            while y < H:
                if s.a[y][x] == ' ':
                    e = y
                    while e < H and s.a[e][x] == ' ':
                        e += 1
                    if y > 0 and e < H and e - y < 4:
                        for q in range(y, e):
                            s.a[q][x] = '.'
                    y = e
                else:
                    y += 1

    def spojnosc(s, start, zapas='T'):
        """Pola, do których nie da się dojść, zarastają."""
        ok = {start}
        q = deque([start])
        while q:
            x, y = q.popleft()
            for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                p = (x + a, y + b)
                if p not in ok and 0 <= p[0] < W and 0 <= p[1] < H and s.a[p[1]][p[0]] not in BLOK:
                    ok.add(p)
                    q.append(p)
        for y in range(H):
            for x in range(W):
                if s.a[y][x] not in BLOK and (x, y) not in ok:
                    s.a[y][x] = zapas if s.a[y][x] != 'b' else '~'
        return ok

    def rozrzuc(s, c, ile, na, odstep=3):
        pola = [(x, y) for y in range(3, H - 3) for x in range(3, W - 3) if s.a[y][x] in na and
                all(s.a[y + j][x + i] not in '=-b#' for i in (-1, 0, 1) for j in (-1, 0, 1))]
        s.r.shuffle(pola)
        dane = []
        for x, y in pola:
            if len(dane) == ile:
                break
            if all(max(abs(x - a), abs(y - b)) >= odstep for a, b in dane):
                dane.append((x, y))
                s.a[y][x] = c

    def tekst(s):
        return [''.join(r).rstrip() or ' ' for r in s.a]


def las():
    m = Mapa(11)
    m.kepy('T', .35, 4.2, 5)
    for e in [(52, 14, 7, 4), (29, 27, 6, 4), (8, 25, 4, 5), (9, 39, 5, 4), (55, 25, 4, 4), (30, 42, 6, 3)]:
        m.elipsa(*e, 'q')
    m.elipsa(21, 11, 13, 7, '.')
    m.elipsa(48, 35, 8, 6, '.')
    m.linia([(42, 0), (40, 8), (37, 16), (38, 24), (35, 32), (37, 40), (36, 47)], '~', 2)
    m.linia([(16, 0), (16, 47)], '=', 2)
    m.linia([(18, 11), (24, 11)], '=', 2)
    m.linia([(18, 37), (36, 37), (43, 38), (49, 37)], '-')
    m.linia([(18, 22), (30, 21), (44, 19), (52, 15)], '-')
    m.linia([(52, 15), (55, 25), (52, 32)], '-')
    m.linia([(15, 26), (8, 25), (9, 39), (15, 38)], '-')
    m.linia([(29, 22), (29, 41)], '-')
    m.obrzeze(1, '-=')
    for y in range(4, 18):  # palisada za obozem
        if y not in (10, 11):
            m.put(32, y, 'p')
    for x in range(26, 32):
        m.put(x, 4, 'p')
    for x, y, c in [(28, 7, 'n'), (22, 6, 'n'), (28, 15, 'n'), (24, 8, 'F'), (30, 11, 'c'), (30, 12, 'c'), (27, 14, 'c'), (13, 8, 'e'), (12, 14, 'e'), (20, 15, 's')]:
        m.put(x, y, c)
    m.rect(45, 32, 52, 38, '.')
    m.linia([(43, 38), (49, 37)], '-')
    m.rect(47, 33, 49, 34, '#')
    m.put(45, 33, 'e'); m.put(51, 33, 'c')
    m.rozrzuc('o', 12, 'q.', 4)
    m.rozrzuc('e', 6, '.', 5)
    m.put(19, 42, 'M')
    for x, y in [(11, 11), (18, 13), (25, 11), (48, 36)]:
        m.put(x, y, m.a[y][x] if m.a[y][x] in '.=-q' else '.')
    m.wyspa([(16, 0), (16, 47)])
    m.spojnosc((16, 40))
    return m


def straznica():
    m = Mapa(23)
    m.kepy('T', .52, 5, 8)
    for e in [(44, 12, 8, 5), (46, 34, 9, 5), (9, 30, 5, 5), (32, 24, 5, 4)]:
        m.elipsa(*e, 'q')
    m.elipsa(18, 10, 13, 8, '.')
    m.elipsa(52, 22, 5, 4, '~')
    m.linia([(16, 12), (16, 47)], '=', 2)
    m.linia([(18, 25), (32, 24), (44, 13)], '-')
    m.linia([(32, 24), (46, 33)], '-')
    m.linia([(15, 31), (9, 30)], '-')
    m.obrzeze(1, '-=')
    for x in range(8, 28):  # stara palisada z wyrwami
        if x not in (15, 16, 17, 18, 22):
            m.put(x, 15, 'p')
        if x not in (11, 12):
            m.put(x, 3, 'p')
    for y in range(3, 16):
        if y not in (9, 10):
            m.put(8, y, 'p')
        if y not in (6,):
            m.put(28, y, 'p')
    m.rect(9, 4, 27, 14, '.')
    m.rect(16, 12, 17, 14, '=')
    m.rect(17, 5, 21, 8, '#')
    for x, y, c in [(12, 9, 'F'), (10, 6, 'n'), (25, 12, 'c'), (25, 13, 'c'), (24, 6, 'S'), (13, 12, 'e'), (20, 17, 's'), (19, 42, 'M')]:
        m.put(x, y, c)
    m.rozrzuc('o', 26, 'q.', 3)
    m.rozrzuc('z', 5, 'q', 3)
    m.put(17, 11, '=')
    # obóz maruderów: resztka palisady na polanie na wschodzie (maruderzy-v73.js)
    m.rect(43, 9, 50, 14, '.')
    for x in range(45, 52):
        m.put(x, 8, 'p')
    for y in range(8, 13):
        m.put(51, y, 'p')
    for x, y, c in [(47, 11, 'F'), (49, 9, 'n'), (50, 11, 'c'), (45, 10, 'e')]:
        m.put(x, y, c)
    m.wyspa([(16, 47)])
    m.spojnosc((16, 40))
    return m


def mlyn():
    m = Mapa(37)
    m.kepy('T', .72, 5, 3)
    m.kepy('q', .6, 5, 4)
    m.linia([(9, 0), (6, 6), (6, 16), (9, 26), (8, 36), (11, 47)], '~', 2)
    m.rect(6, 5, 7, 12, '~')
    for r in [(23, 5, 33, 9), (37, 5, 48, 9), (22, 17, 33, 24), (37, 17, 49, 24)]:
        m.rect(*r, 'f')
    m.rect(8, 11, 21, 14, '.')
    m.rect(8, 5, 20, 11, '.')
    m.linia([(0, 12), (55, 12)], '=', 2)
    m.linia([(35, 14), (35, 40), (20, 40)], '-')
    m.linia([(18, 14), (18, 34), (35, 34)], '-')
    m.rect(38, 28, 52, 38, '.')
    for y in range(29, 39, 3):
        for x in range(39, 53, 3):
            m.put(x, y, 'i')
    for x in range(22, 34):  # płot przy polu
        if x not in (27, 28):
            m.put(x, 15, 'k')
    m.obrzeze(1, '-=')
    m.rect(8, 6, 12, 10, '#')
    m.rect(16, 7, 19, 8, '#')
    for x, y, c in [(14, 9, 'c'), (13, 10, 'c'), (21, 9, 'S'), (36, 16, 'S'), (51, 18, 'S'), (51, 6, 'S'), (3, 15, 's'), (12, 32, 'z'), (11, 24, 'z'), (4, 9, 'z'), (3, 10, 'M')]:
        m.put(x, y, c)
    m.rozrzuc('o', 9, 'q.', 5)
    m.rozrzuc('S', 4, 'q', 5)
    m.put(14, 12, '=')
    m.wyspa([(0, 12)])
    m.spojnosc((3, 12))
    return m


def laki():
    m = Mapa(53, 'q')
    m.kepy('.', .55, 4, 6, 'q')
    m.kepy('t', .74, 4, 31, 'q.')
    m.kepy('T', .8, 4, 21, 'q.')
    m.elipsa(41, 14, 8, 5, '~')
    m.linia([(41, 17), (44, 26), (41, 36), (43, 47)], '~', 2)
    m.linia([(16, 0), (16, 11)], '=', 2)
    m.linia([(16, 12), (18, 20), (28, 27), (46, 28), (54, 32)], '-')
    m.linia([(18, 20), (14, 34), (24, 40)], '-')
    m.obrzeze(1, '-=')
    m.rect(4, 15, 12, 22, 'q')
    for x in range(4, 13):  # zagroda dla owiec
        m.put(x, 15, 'k')
        m.put(x, 22, 'k')
    for y in range(15, 23):
        m.put(4, y, 'l' if 15 < y < 22 else 'k')
        if y not in (18, 19):
            m.put(12, y, 'l' if 15 < y < 22 else 'k')
    m.elipsa(53, 34, 7, 6, '.')
    for x, y in [(50, 31), (52, 30), (56, 31), (57, 34), (49, 36), (53, 37), (56, 38), (51, 34)]:
        m.put(x, y, 'o')
    for x, y in [(33, 11), (34, 17), (48, 11), (47, 18), (42, 20), (46, 25)]:
        if m.a[y][x] not in '~':
            m.put(x, y, 'z')
    for x, y in [(23, 9), (27, 12), (22, 31), (29, 35), (9, 28), (33, 33)]:
        m.put(x, y, 'S')
    m.put(19, 5, 'M'); m.put(14, 9, 's')
    m.rozrzuc('o', 8, 'q.', 6)
    m.rect(11, 12, 13, 14, 'q')
    m.wyspa([(16, 0)])
    m.spojnosc((16, 5), 't')
    return m


def trakt():
    """Trakt zamkowy: ze wsi na południu do bramy zamku na północy. Główna droga i boczna ścieżka, którą można ominąć bandę."""
    m = Mapa(71)
    m.kepy('T', .62, 5, 9)
    m.kepy('q', .6, 5, 14)
    n = szum(77, 4)
    for y in range(9, 23):  # las po obu stronach drogi
        for x in range(3, 61):
            if n(x, y) > (.3 if not 26 <= x <= 44 else .62):
                m.put(x, y, 'T')
    for e in [(9, 16, 5, 4), (52, 14, 5, 4), (52, 38, 7, 5), (9, 31, 5, 3)]:
        m.elipsa(*e, 'q')
    m.linia([(0, 27), (10, 25), (20, 26), (34, 25), (48, 27), (63, 25)], '~', 3)
    m.rect(28, 8, 41, 14, '.')  # plac przed bramą
    m.rect(5, 35, 13, 41, 'f')
    m.rect(22, 38, 33, 43, 'f')
    m.linia([(16, 47), (16, 34), (27, 34), (27, 18), (33, 18), (33, 8)], '=', 2)
    m.linia([(29, 35), (45, 34), (45, 22), (42, 13), (35, 12)], '-')
    m.obrzeze(1, '-=')
    for x in range(22, 34):
        if x not in (27, 28):
            m.put(x, 37, 'k')
    for x, y, c in [(38, 9, 'c'), (39, 9, 'c'), (39, 10, 'c'), (30, 10, 'c'), (40, 12, 'F'), (31, 16, 's'), (19, 42, 'M'), (14, 38, 'S'), (35, 41, 'S'), (20, 36, 'S'),
                    (25, 29, 'z'), (30, 29, 'z'), (43, 30, 'z'), (30, 24, 'z'), (36, 20, 'e'), (24, 16, 'e')]:
        m.put(x, y, c)
    m.rozrzuc('o', 12, 'q.', 5)
    m.rozrzuc('e', 5, '.', 6)
    m.rect(18, 0, 50, 7, 'T')
    m.wyspa([(16, 47)])
    m.rect(22, 3, 45, 7, '.')
    m.rect(22, 4, 45, 7, '#')
    for x in (21, 46):
        for y in range(3, 9):
            m.put(x, y, 'T')
    m.spojnosc((16, 40))
    return m


if __name__ == '__main__':
    tu = os.path.dirname(os.path.abspath(__file__))
    wy = ["'use strict';", '/* Wygenerowane przez design/krainy/gen.py — nie poprawiaj ręcznie. Znaki opisane w gen.py. */', 'window.KRAINY_MAPY = {']
    for id_, f in [('forest', las), ('tower', straznica), ('mill', mlyn), ('meadow', laki), ('capital', trakt)]:
        t = f().tekst()
        wy.append(f'  {id_}: [')
        wy += [f'    {r!r},'.replace('"', "'") for r in t]
        wy.append("  ].join('\\n'),")
        open(os.path.join(tu, id_ + '.txt'), 'w').write('\n'.join(t) + '\n')
        chod = sum(c not in BLOK for r in t for c in r)
        print(id_, 'pola do chodzenia:', chod)
    wy.append('};')
    open(os.path.join(tu, '../../assets/js/world/krainy-mapy-v63.js'), 'w').write('\n'.join(wy) + '\n')
