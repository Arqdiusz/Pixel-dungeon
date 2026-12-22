#!/usr/bin/env python3
"""Kraina prologu, szkic E0: generator map tekstowych (kafel 32 px = 1 znak).

Uruchom: python3 design/kraina-prologu/gen.py
Zapisuje mapy/plansza1.txt, plansza2.txt, mapy/dlugi.txt i mapy.js (dla strony szkicu).

Znaki (legenda także w PLAN.md):
  ' ' pustka   '.' trawa    '=' trakt     '-' ścieżka   '~' woda    'b' mostek
  'q' łąka     'T' las      't' zagajnik  'i' drzewo    'o' skała   'k' kłoda
  'D' stary dąb 'K' kopiec (po prologu)  'W' wóz kupca  'c' skrzynia 'w' koło
  'h' koń kupca 'j' wilcza jama          's' drogowskaz
"""
import json
import os

HERE = os.path.dirname(os.path.abspath(__file__))


def hs(x, y, s=0):
    h = (x * 374761393 + y * 668265263 + s * 2147483647) & 0xffffffff
    h = ((h ^ (h >> 13)) * 1274126177) & 0xffffffff
    return (h ^ (h >> 16)) & 0xffffffff


class Mapa:
    def __init__(self, w, h, seed):
        self.W, self.H, self.seed = w, h, seed
        self.g = [[' '] * w for _ in range(h)]
        self.exits = []

    def fill(self, x1, y1, x2, y2, ch, only=None):
        for y in range(max(0, y1), min(self.H - 1, y2) + 1):
            for x in range(max(0, x1), min(self.W - 1, x2) + 1):
                if only is None or self.g[y][x] in only:
                    self.g[y][x] = ch

    def ellipse(self, cx, cy, rx, ry, ch, only=None):
        for y in range(self.H):
            for x in range(self.W):
                d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
                if d <= 1 + ((hs(x, y, self.seed + 3) % 100) - 50) / 250:
                    if only is None or self.g[y][x] in only:
                        self.g[y][x] = ch

    def land(self, x, y):
        return 0 <= x < self.W and 0 <= y < self.H and self.g[y][x] != ' '

    def near_exit(self, x, y, d=3):
        return any(abs(a - x) <= d and abs(b - y) <= d for a, b in self.exits)

    def jag(self):
        """Poszarpany brzeg: zjada i dokleja pojedyncze kafle na krawędzi wyspy."""
        add, dele = [], []
        for y in range(self.H):
            for x in range(self.W):
                if self.near_exit(x, y):
                    continue
                n = sum(not self.land(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
                if self.g[y][x] != ' ' and n and hs(x, y, self.seed + 5) % 100 < 28:
                    dele.append((x, y))
                if self.g[y][x] == ' ' and n < 4 and hs(x, y, self.seed + 6) % 100 < 22 \
                        and 0 < x < self.W - 1 and 0 < y < self.H - 1:
                    add.append((x, y))
        for x, y in dele:
            self.g[y][x] = ' '
        for x, y in add:
            self.g[y][x] = '.'
        # brzeg mapy zawsze pusty poza wyjściami
        for y in range(self.H):
            for x in (0, self.W - 1):
                if not self.near_exit(x, y, 2):
                    self.g[y][x] = ' '

    def road(self, x1, y1, x2, y2, ch='='):
        for y in range(min(y1, y2), max(y1, y2) + 1):
            for x in range(min(x1, x2), max(x1, x2) + 1):
                self.g[y][x] = 'b' if self.g[y][x] in '~b' and ch == '=' else ch

    def river(self, xs):
        """xs: lista (y_od, x) — od tego wiersza strumień płynie w kolumnach x, x+1."""
        for y in range(self.H):
            cx = [x for (y0, x) in xs if y >= y0][-1]
            for x in (cx, cx + 1):
                if self.g[y][x] != ' ':
                    self.g[y][x] = '~'

    def put(self, pts, ch):
        for x, y in pts:
            self.g[y][x] = ch

    def text(self):
        return '\n'.join(''.join(r) for r in self.g)


# ---------- Kraina 1: Wilczy trakt (road1) — start, lekcje, wataha, wóz kupca ----------
def plansza1():
    m = Mapa(56, 30, 11)
    m.exits = [(0, 18), (0, 19), (55, 14), (55, 15)]
    for r in [(2, 3, 53, 26), (0, 16, 2, 21), (53, 12, 55, 17), (8, 0, 20, 3), (34, 26, 44, 29)]:
        m.fill(*r, '.')
    for r in [(2, 3, 5, 6), (44, 3, 53, 5), (2, 23, 6, 26), (48, 23, 53, 26), (24, 3, 28, 4)]:
        m.fill(*r, ' ')
    m.jag()
    m.fill(2, 0, 14, 8, 'T', '.')            # las nad miejscem startu
    m.fill(3, 10, 9, 14, 'q', '.')           # łąka przy starcie (spacer i lekcje)
    m.fill(4, 22, 9, 24, 'q', '.')
    m.fill(12, 0, 38, 25, 'T', '.')          # pas lasu z polaną w środku
    m.ellipse(26, 14, 8.5, 6.5, '.', 'T')    # wilcza polana
    m.ellipse(28, 17, 3.5, 2, 'q', '.')
    m.fill(24, 4, 27, 7, '.', 'T')           # przesieka do wilczej jamy
    m.put([(25, 5)], 'j')
    m.fill(39, 4, 52, 9, 'q', '.')           # łąka za lasem
    m.fill(39, 19, 43, 24, 't', '.')         # zagajnik nad strumieniem
    m.river([(0, 45), (12, 46), (20, 47)])   # strumień spada z wyspy na południu
    m.road(0, 18, 17, 19)
    m.road(16, 14, 17, 19)
    m.road(16, 14, 55, 15)
    # wóz kupca w rowie po południowej stronie traktu, tuż przed wyjściem
    m.put([(49, 16), (50, 16), (51, 16), (49, 17), (50, 17), (51, 17)], 'W')
    m.put([(48, 18), (52, 16), (53, 18)], 'c')
    m.put([(52, 18)], 'w')
    m.put([(54, 17)], 'h')
    m.put([(29, 8), (30, 8)], 'k')
    m.put([(7, 16), (22, 9), (32, 10), (21, 19), (41, 11), (36, 21)], 'o')
    return m


# ---------- Kraina 2: Kamienny zakręt (road3) — napad Brunona, dąb i kopiec ----------
def plansza2():
    m = Mapa(40, 30, 37)
    m.exits = [(0, 14), (0, 15), (39, 18), (39, 19), (16, 0)]
    for r in [(2, 3, 37, 26), (0, 12, 2, 17), (37, 16, 39, 21), (10, 0, 22, 3), (18, 26, 30, 29)]:
        m.fill(*r, '.')
    for r in [(2, 3, 6, 6), (28, 3, 37, 5), (2, 23, 7, 26), (33, 24, 37, 26)]:
        m.fill(*r, ' ')
    m.jag()
    m.fill(2, 0, 37, 8, 'T', '.')            # las Brunona na północy
    m.fill(28, 6, 37, 13, 'T', '.')
    m.fill(3, 19, 10, 24, 't', '.')          # brzezina
    m.ellipse(29, 22, 4.5, 2.6, 'q', '.')    # łąka wokół dębu
    # kamienny zakręt: wychodnia skał wewnątrz pętli traktu
    m.put([(15, 13), (16, 13), (18, 13), (15, 14), (16, 14), (17, 14), (19, 14), (20, 14),
           (15, 15), (16, 15), (17, 15), (18, 15), (21, 15), (16, 16), (17, 16), (19, 16),
           (20, 16), (16, 17), (18, 17), (17, 18), (21, 17)], 'o')
    m.put([(11, 9), (10, 10), (27, 9)], 'o')  # skały przy wejściu w wąwóz
    m.road(16, 0, 16, 9, '-')                # ścieżka ucieczki Brunona do lasu
    m.road(0, 14, 13, 15)
    m.road(12, 10, 13, 15)
    m.road(12, 10, 25, 11)
    m.road(24, 10, 25, 19)
    m.road(24, 18, 39, 19)
    m.fill(12, 23, 17, 25, 'f', '.')         # pierwsze pola Brzezin
    m.fill(19, 25, 25, 27, 'f', '.')
    m.put([(29, 22)], 'D')
    m.put([(31, 22)], 'K')
    m.put([(36, 17)], 's')
    return m


def dlugi(ms):
    """Wariant: jedna długa plansza = dwie wyspy sklejone przesmykami."""
    H = max(m.H for m in ms)
    rows = [''] * H
    for m in ms:
        for y in range(H):
            rows[y] += ''.join(m.g[y]) if y < m.H else ' ' * m.W
    g = [list(r) for r in rows]
    x0 = 0
    for a, b in zip(ms, ms[1:]):
        x0 += a.W
        ty = [y for (x, y) in a.exits if x == a.W - 1][0]
        for y in range(ty - 4, ty + 6):
            for x in range(x0 - 4, x0 + 4):
                if g[y][x] == ' ':
                    g[y][x] = 'T' if abs(y - ty - .5) > 2 else '.'
    return '\n'.join(''.join(r) for r in g)


if __name__ == '__main__':
    ms = [plansza1(), plansza2()]
    os.makedirs(os.path.join(HERE, 'mapy'), exist_ok=True)
    out = {}
    for i, m in enumerate(ms, 1):
        t = m.text()
        out['plansza%d' % i] = t
        open(os.path.join(HERE, 'mapy', 'plansza%d.txt' % i), 'w', encoding='utf-8').write(t + '\n')
    out['dlugi'] = dlugi(ms)
    open(os.path.join(HERE, 'mapy', 'dlugi.txt'), 'w', encoding='utf-8').write(out['dlugi'] + '\n')
    open(os.path.join(HERE, 'mapy.js'), 'w', encoding='utf-8').write(
        '// wygenerowane przez gen.py — nie edytuj ręcznie\nwindow.MAPY=' + json.dumps(out, ensure_ascii=False) + ';\n')
    for k, v in out.items():
        print(k)
        print(v)
