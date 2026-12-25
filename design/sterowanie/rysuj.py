#!/usr/bin/env python3
"""Pikselowe przyciski sterowania (projekt „Pas giermka”): płytki, puklerz, krzyżak, pas i ikony.

Kształty opisane w układzie 0–100, rysowane 10× większe i zmniejszane przez wybór najczęstszego koloru,
więc wychodzą czyste piksele bez rozmycia. 1 piksel obrazka = 2 px na ekranie.
Uruchomienie: python3 design/sterowanie/rysuj.py  (zapisuje do design/sterowanie/img/)
"""
import math, os
import numpy as np
from PIL import Image, ImageDraw

OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "img")
K = 10
OBRYS = "#1a100a"


def rgb(h):
    h = h.lstrip("#")
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


class Plotno:
    """Płótno n×m pikseli; współrzędne w skali 0–100 (szerokości)."""

    def __init__(s, n, m=None):
        s.n, s.m = n, m or n
        s.pal = [None]
        s.im = Image.new("L", (s.n * K, s.m * K), 0)
        s.d = ImageDraw.Draw(s.im)
        s.f = s.n * K / 100

    def c(s, h):
        if h is None:
            return 0
        if h not in s.pal:
            s.pal.append(h)
        return s.pal.index(h)

    def poly(s, pts, h, r=0, o=(50, 50), dx=0, dy=0):
        a = math.radians(r)
        q = []
        for x, y in pts:
            x, y = x - o[0], y - o[1]
            q.append(((x * math.cos(a) - y * math.sin(a) + o[0] + dx) * s.f, (x * math.sin(a) + y * math.cos(a) + o[1] + dy) * s.f))
        s.d.polygon(q, fill=s.c(h))

    def kolo(s, x, y, r, h, ry=None):
        ry = ry or r
        s.d.ellipse([(x - r) * s.f, (y - ry) * s.f, (x + r) * s.f, (y + ry) * s.f], fill=s.c(h))

    def linia(s, pts, w, h):
        s.d.line([(x * s.f, y * s.f) for x, y in pts], fill=s.c(h), width=int(w * s.f), joint="curve")

    def luk(s, x, y, r, a, b, w, h):
        s.d.arc([(x - r) * s.f, (y - r) * s.f, (x + r) * s.f, (y + r) * s.f], a, b, fill=s.c(h), width=int(w * s.f))

    def gotowe(s, obrys=OBRYS):
        a = np.asarray(s.im).reshape(s.m, K, s.n, K).transpose(0, 2, 1, 3).reshape(s.m, s.n, K * K)
        out = np.zeros((s.m, s.n), int)
        for y in range(s.m):
            for x in range(s.n):
                b = np.bincount(a[y, x], minlength=len(s.pal))
                if b[0] < K * K * 0.55:
                    b[0] = 0
                    out[y, x] = b.argmax()
        img = np.zeros((s.m, s.n, 4), "uint8")
        for i, h in enumerate(s.pal):
            if h:
                img[out == i] = rgb(h) + (255,)
        if obrys:
            pel = out > 0
            ob = np.zeros_like(pel)
            ob[1:] |= pel[:-1]; ob[:-1] |= pel[1:]; ob[:, 1:] |= pel[:, :-1]; ob[:, :-1] |= pel[:, 1:]
            img[ob & ~pel] = rgb(obrys) + (255,)
        return Image.fromarray(img)


# ── kolory ─────────────────────────────────────────────────────────
ST1, ST2, ST3 = "#eef3f2", "#b9c5c9", "#7d8b94"       # stal
ZL1, ZL2, ZL3 = "#ffe08a", "#d9a441", "#96642a"       # mosiądz
DR1, DR2, DR3 = "#b57a42", "#855129", "#5a3419"       # drewno, skóra
KR1, KR2, KR3 = "#fff6df", "#e6d2a4", "#b39563"       # pergamin
CZ1, CZ2, CZ3 = "#ff8a6b", "#d2402f", "#8c231d"       # czerwień
NI1, NI2, NI3 = "#9ecbf0", "#4d86c4", "#2f5688"       # błękit
ZI1, ZI2, ZI3 = "#c4e27a", "#7fae3f", "#4a7428"       # zieleń
SI1, SI2, SI3 = "#e4e2dc", "#aaa8a6", "#6d6a6c"       # siwek (Chaber)


def miecz(p, r=45, dx=0, dy=0, t=1.24):
    P = lambda pts, h: p.poly([(50 + (x - 50) * t * 1.12, 50 + (y - 50) * t) for x, y in pts], h, r=r, dx=dx, dy=dy)
    P([(42, 12), (50, 1), (50, 66), (42, 66)], ST1)
    P([(50, 1), (58, 12), (58, 66), (50, 66)], ST3)
    P([(48, 14), (53, 14), (53, 62), (48, 62)], ST2)
    P([(28, 65), (72, 65), (72, 74), (28, 74)], ZL2)
    P([(28, 65), (50, 65), (50, 70), (28, 70)], ZL1)
    P([(45, 74), (55, 74), (55, 90), (45, 90)], DR2)
    P([(42, 88), (58, 88), (58, 99), (42, 99)], ZL2)


def cios(p):
    miecz(p)


def mocny(p):  # miecz wbity z góry, rozprysk
    for a in (-78, -48, 48, 78):
        x, y = 50 + 44 * math.sin(math.radians(a)), 88 - 40 * math.cos(math.radians(a))
        p.linia([(50 + 22 * math.sin(math.radians(a)), 88 - 20 * math.cos(math.radians(a))), (x, y)], 8, ZL1)
    p.poly([(14, 90), (86, 90), (78, 98), (22, 98)], DR2)
    p.poly([(42, 34), (50, 34), (50, 94), (42, 82)], ST1)
    p.poly([(50, 34), (58, 34), (58, 82), (50, 94)], ST3)
    p.poly([(26, 26), (74, 26), (74, 35), (26, 35)], ZL2)
    p.poly([(26, 26), (50, 26), (50, 30), (26, 30)], ZL1)
    p.poly([(45, 8), (55, 8), (55, 26), (45, 26)], DR2)
    p.poly([(43, 1), (57, 1), (57, 9), (43, 9)], ZL2)


def zamach(p):  # łuk cięcia
    p.d.pieslice([2 * p.f, 4 * p.f, 98 * p.f, 100 * p.f], 175, 335, fill=p.c(ZL1))
    p.d.pieslice([8 * p.f, 18 * p.f, 104 * p.f, 122 * p.f], 160, 350, fill=p.c(None))
    p.luk(52, 54, 44, 200, 318, 5, KR1)
    miecz(p, 62, 4, 14, 1.05)


def obrona(p):
    kszt = [(12, 12), (50, 4), (88, 12), (88, 50), (74, 78), (50, 97), (26, 78), (12, 50)]
    p.poly(kszt, ST2)
    w = lambda t: [(50 + (x - 50) * t, 49 + (y - 49) * t) for x, y in kszt]
    p.poly(w(.78), NI2)
    p.poly([(50, 14), (79, 20), (79, 49), (69, 71), (50, 86)], NI3)
    p.poly([(44, 16), (56, 16), (56, 82), (50, 86), (44, 82)], ZL2)
    p.poly([(21, 36), (79, 36), (79, 47), (21, 47)], ZL2)
    p.poly([(44, 16), (49, 16), (49, 82), (44, 80)], ZL1)


def noz(p):
    P = lambda pts, h: p.poly([(50 + (x - 50) * 1.3, 50 + (y - 50) * 1.24) for x, y in pts], h, r=45)
    P([(41, 28), (50, 8), (50, 60), (41, 60)], ST1)
    P([(50, 8), (59, 28), (59, 60), (50, 60)], ST3)
    P([(30, 59), (70, 59), (70, 68), (30, 68)], ZL2)
    P([(44, 68), (56, 68), (56, 94), (44, 94)], DR2)


def kon(p, dx=0, dy=0, t=1.0):
    q = lambda pts: [(50 + (x - 50) * t + dx, 50 + (y - 50) * t + dy) for x, y in pts]
    p.poly(q([(44, 16), (62, 14), (84, 34), (92, 62), (92, 98), (48, 98), (56, 70)]), SI2)            # szyja
    p.poly(q([(38, 20), (58, 22), (60, 48), (30, 70), (16, 76), (6, 68), (8, 56), (24, 36)]), SI1)     # łeb
    p.poly(q([(60, 40), (58, 58), (30, 72), (16, 76), (10, 72), (30, 60)]), SI2)
    p.poly(q([(46, 2), (56, 14), (52, 26), (42, 22)]), SI1)                                             # ucho
    p.poly(q([(56, 8), (76, 18), (94, 44), (100, 98), (84, 98), (80, 60), (64, 32), (54, 24)]), SI3)    # grzywa
    p.poly(q([(34, 34), (43, 34), (43, 43), (34, 43)]), OBRYS)
    p.poly(q([(12, 60), (18, 60), (18, 66), (12, 66)]), SI3)
    p.poly(q([(28, 44), (34, 42), (44, 66), (38, 69)]), DR2)                                            # ogłowie


def strz(p, gora, kol):
    a, b = kol
    pts = [(24, 50), (50, 20), (76, 50), (60, 50), (60, 82), (40, 82), (40, 50)] if gora else [(24, 52), (50, 82), (76, 52), (60, 52), (60, 20), (40, 20), (40, 52)]
    t = lambda q: [(74 + (x - 50) * .56, 70 + (y - 50) * .7) for x, y in q]
    s = lambda q: [(74 + (x - 50) * .86, 70 + (y - 50) * .98) for x, y in q]
    p.poly(s(pts), OBRYS)
    p.poly(t(pts), a)


def wsiadz(p): kon(p, -4, -2, .92); strz(p, True, (ZI1, ZI2))
def zsiadz(p): kon(p, -4, -2, .92); strz(p, False, (ZL1, ZL2))


def gwizd(p):  # Chaber nadstawia ucha, od lewej idą fale gwizdu
    kon(p, 20, 12, .72)
    p.kolo(8, 26, 8, ZL2)
    p.luk(8, 26, 26, 305, 415, 8, ZL1)
    p.luk(8, 26, 44, 312, 395, 8, ZL1)


def szarza(p):
    kon(p, 8, -8, .82)
    p.poly([(0, 92), (14, 82), (18, 88), (4, 97)], ST1)
    p.poly([(12, 78), (92, 66), (94, 76), (16, 92)], DR1)
    p.poly([(16, 86), (94, 72), (94, 76), (16, 92)], DR3)
    p.poly([(50, 66), (60, 62), (66, 84), (56, 88)], CZ2)


def podkowa(p, dx=0, t=1.0):
    f = lambda x, y: (50 + (x - 50) * t + dx, 50 + (y - 50) * t)
    x, y = f(50, 44)
    p.luk(x, y, 40 * t, 150, 390, 19 * t, ST2)
    p.luk(x, y, 40 * t, 180, 290, 8 * t, ST1)
    for sx in (18, 82):
        a, b = f(sx - 10, 62); c, d = f(sx + 12 if sx < 50 else sx + 8, 94)
        p.poly([(a, b), (c, b), (c - (0 if sx < 50 else 6), d), (a + (6 if sx < 50 else 0), d)], ST2 if sx < 50 else ST3)
    for a in (190, 230, 270, 310, 350):
        X, Y = f(50 + 31 * math.cos(math.radians(a)), 44 + 31 * math.sin(math.radians(a)))
        p.kolo(X, Y, 4 * t, OBRYS)


def step(p): podkowa(p)


def galop(p):
    podkowa(p, 14, .8)
    for y, x in ((26, 14), (46, 4), (66, 12)):
        p.linia([(x, y), (x + 20, y)], 8, ZL1)


def oboz(p):
    p.poly([(8, 82), (84, 96), (90, 88), (14, 74)], DR2)
    p.poly([(92, 82), (16, 96), (10, 88), (86, 74)], DR1)
    p.poly([(50, 2), (68, 26), (80, 50), (72, 76), (50, 84), (28, 76), (20, 52), (34, 38), (36, 22)], CZ2)
    p.poly([(50, 22), (62, 42), (70, 56), (64, 76), (50, 82), (36, 76), (30, 58), (42, 44)], "#f2932f")
    p.poly([(51, 46), (60, 62), (58, 76), (50, 80), (42, 76), (41, 62)], ZL1)


def sakwa(p):
    p.poly([(34, 26), (66, 26), (88, 56), (90, 82), (76, 96), (24, 96), (10, 82), (12, 56)], DR2)
    p.poly([(34, 26), (48, 26), (30, 60), (28, 92), (22, 94), (10, 82), (12, 56)], DR1)
    p.poly([(30, 6), (42, 12), (50, 4), (58, 12), (70, 6), (66, 24), (34, 24)], DR1)
    p.poly([(28, 22), (72, 22), (72, 32), (28, 32)], ZL2)
    p.poly([(28, 22), (50, 22), (50, 27), (28, 27)], ZL1)
    p.kolo(54, 66, 13, ZL2); p.kolo(51, 63, 7, ZL1)


def cofnij(p):
    p.luk(54, 54, 38, 230, 480, 17, KR2)
    p.luk(54, 54, 38, 230, 330, 8, KR1)
    p.poly([(2, 34), (42, 6), (44, 56)], KR1)


def czekaj(p):
    p.poly([(14, 2), (86, 2), (86, 14), (14, 14)], DR1); p.poly([(14, 86), (86, 86), (86, 98), (14, 98)], DR1)
    p.poly([(14, 9), (86, 9), (86, 14), (14, 14)], DR3); p.poly([(14, 93), (86, 93), (86, 98), (14, 98)], DR3)
    p.poly([(24, 14), (76, 14), (76, 26), (56, 50), (76, 74), (76, 86), (24, 86), (24, 74), (44, 50), (24, 26)], "#cfe4ea")
    p.poly([(30, 26), (70, 26), (53, 46), (47, 46)], ZL2)
    p.poly([(48, 46), (52, 46), (52, 72), (48, 72)], ZL2)
    p.poly([(30, 86), (30, 80), (50, 66), (70, 80), (70, 86)], ZL2)
    p.poly([(30, 86), (30, 80), (50, 66), (50, 72), (38, 82), (38, 86)], ZL1)


def rozmowa(p):
    p.poly([(12, 8), (88, 8), (98, 18), (98, 60), (88, 70), (52, 70), (28, 96), (30, 70), (12, 70), (2, 60), (2, 18)], KR1)
    p.poly([(88, 8), (98, 18), (98, 60), (88, 70), (52, 70), (28, 96), (30, 88), (48, 62), (84, 62), (90, 56)], KR3)
    for x in (24, 45, 66):
        p.poly([(x, 34), (x + 11, 34), (x + 11, 46), (x, 46)], DR3)


def kup(p):
    for x, y in ((66, 74), (66, 60), (66, 46)):
        p.kolo(x, y + 6, 30, ZL3, 16); p.kolo(x, y, 30, ZL2, 16)
    p.kolo(66, 46, 20, ZL1, 9)
    p.kolo(30, 44, 28, ZL3); p.kolo(29, 42, 26, ZL2); p.kolo(27, 40, 17, ZL1)
    p.poly([(23, 28), (31, 28), (31, 52), (23, 52)], ZL3)


def zbierz(p):
    p.poly([(46, 98), (46, 46), (54, 46), (54, 98)], ZI3)
    p.poly([(48, 54), (20, 50), (2, 24), (4, 10), (30, 14), (48, 34)], ZI2)
    p.poly([(48, 34), (30, 14), (4, 10), (44, 50)], ZI1)
    p.poly([(52, 70), (56, 46), (76, 30), (98, 28), (94, 50), (76, 68)], ZI2)
    p.poly([(56, 46), (76, 30), (98, 28), (58, 64)], ZI1)


def flaszka(p, a, b, c):
    p.poly([(38, 2), (62, 2), (62, 14), (38, 14)], DR1)
    p.poly([(36, 13), (64, 13), (64, 21), (36, 21)], "#dfeef0")
    p.poly([(40, 20), (60, 20), (60, 40), (84, 62), (84, 82), (70, 97), (30, 97), (16, 82), (16, 62), (40, 40)], "#cfe0e4")
    p.poly([(23, 60), (77, 60), (77, 80), (67, 91), (33, 91), (23, 80)], b)
    p.poly([(60, 60), (77, 60), (77, 80), (67, 91), (50, 91), (64, 80)], c)
    p.poly([(28, 64), (40, 64), (36, 78), (28, 76)], a)


def zycie(p): flaszka(p, CZ1, CZ2, CZ3)
def stamina(p): flaszka(p, "#fff0a8", "#eab93a", "#b27a1f")
def moc(p): flaszka(p, "#c3caff", "#7078d8", "#434a9c")


def klodka(p):
    p.luk(50, 36, 26, 180, 360, 12, ST3)
    p.poly([(24, 34), (36, 34), (36, 52), (24, 52)], ST3); p.poly([(64, 34), (76, 34), (76, 52), (64, 52)], ST3)
    p.poly([(14, 48), (86, 48), (86, 94), (14, 94)], ZL3); p.poly([(14, 48), (86, 48), (86, 58), (14, 58)], ZL2)
    p.poly([(45, 64), (55, 64), (55, 82), (45, 82)], OBRYS)


def kronika(p):
    p.poly([(16, 6), (84, 6), (84, 94), (16, 94)], DR2); p.poly([(28, 6), (84, 6), (84, 84), (28, 84)], KR2)
    p.poly([(16, 6), (28, 6), (28, 94), (16, 94)], CZ2)
    for y in (24, 42, 60):
        p.poly([(38, y), (74, y), (74, y + 7), (38, y + 7)], DR3)


def lupa(p):
    p.linia([(62, 62), (92, 92)], 16, DR1)
    p.kolo(40, 40, 36, ZL2); p.kolo(40, 40, 25, "#cfe4ea")
    p.poly([(36, 26), (44, 26), (44, 54), (36, 54)], DR3); p.poly([(26, 36), (54, 36), (54, 44), (26, 44)], DR3)


def oko(p):
    p.poly([(2, 50), (24, 26), (50, 18), (76, 26), (98, 50), (76, 74), (50, 82), (24, 74)], KR1)
    p.kolo(50, 50, 25, NI2); p.kolo(50, 50, 13, OBRYS)
    p.poly([(40, 36), (50, 36), (50, 46), (40, 46)], KR1)


def mapa(p):
    p.kolo(50, 50, 47, ZL2); p.kolo(50, 50, 36, KR1)
    p.poly([(50, 14), (62, 50), (38, 50)], CZ2); p.poly([(50, 86), (62, 50), (38, 50)], ST3)
    p.kolo(50, 50, 6, OBRYS)


def menu(p):
    for y in (12, 42, 72):
        p.poly([(8, y), (92, y), (92, y + 16), (8, y + 16)], KR2); p.poly([(8, y), (92, y), (92, y + 7), (8, y + 7)], KR1)


IKONY = [cios, mocny, zamach, obrona, noz, wsiadz, zsiadz, gwizd, szarza, step, galop, oboz, sakwa, cofnij, czekaj,
         rozmowa, kup, zbierz, zycie, stamina, moc, klodka, kronika, lupa, oko, mapa, menu]
DUZE = [cios, rozmowa, kup, zbierz, czekaj, wsiadz, gwizd]


def ikona(f, n):
    p = Plotno(n - 2)
    f(p)
    im = Image.new("RGBA", (n, n))
    # obrys wymaga marginesu 1 px, więc powtarzamy go na większym obrazku
    a = p.gotowe(None)
    im.paste(a, (1, 1))
    x = np.asarray(im).copy()
    pel = x[..., 3] > 0
    ob = np.zeros_like(pel)
    ob[1:] |= pel[:-1]; ob[:-1] |= pel[1:]; ob[:, 1:] |= pel[:, :-1]; ob[:, :-1] |= pel[:, 1:]
    x[ob & ~pel] = rgb(OBRYS) + (255,)
    return Image.fromarray(x)


# ── tła przycisków ─────────────────────────────────────────────────
# rola: (jasny, środek, ciemny) pola; motyw zmienia tylko pola i oprawę, nie ikony
ROLE = {
    "ciemny": {"skora": ("#57402b", "#453021", "#352317"), "atak": ("#8a3a2c", "#6f2a20", "#541d17"), "obrona": ("#3c5a7a", "#2d4560", "#213448"),
               "kon": ("#3a6a63", "#2b514c", "#1f3c39"), "szary": ("#3b332c", "#2f2822", "#251f1a"), "oprawa": ("#e0b565", "#a87a38", "#6b4a20"), "ziemia": "#120b07"},
    "jasny": {"skora": ("#f3e4bf", "#e2cd9c", "#c9ae78"), "atak": ("#d9836a", "#c4624c", "#a24836"), "obrona": ("#a9c4dc", "#86a8c6", "#6688a8"),
              "kon": ("#a5cdbf", "#83b3a4", "#639384"), "szary": ("#cfc2a4", "#bfb192", "#a89a7c"), "oprawa": ("#c08f45", "#8a5f2a", "#5a3a18"), "ziemia": "#1a100a"},
}


def plytka(w, h, motyw, rola, nit=True, sciete=3):
    M = ROLE[motyw]
    a, b, c = map(rgb, M[rola]); o1, o2, o3 = map(rgb, M["oprawa"]); z = rgb(M["ziemia"])
    if rola == "szary":
        o1, o2, o3 = o2, o3, o3
    im = np.zeros((h, w, 4), "uint8")
    H = h - 2  # dwa dolne rzędy to grubość przycisku
    def wn(x, y, i, H=H):
        x0, y0, x1, y1 = i, i, w - 1 - i, H - 1 - i
        if not (x0 <= x <= x1 and y0 <= y <= y1): return False
        s = max(0, sciete - i // 2)
        dx, dy = min(x - x0, x1 - x), min(y - y0, y1 - y)
        return dx + dy >= s
    for y in range(h):
        for x in range(w):
            if wn(x, y - 2, 0) or wn(x, y - 1, 0): im[y, x] = z + (255,)
            if wn(x, y, 0): im[y, x] = z + (255,)
            if wn(x, y, 1): im[y, x] = (o1 if (y < H / 2 and (y <= 2 or x <= w / 2)) else o2 if y < H - 3 else o3) + (255,)
            if wn(x, y, 2): im[y, x] = z + (255,)
            if wn(x, y, 3):
                k = a if y <= 3 or x <= 3 else c if y >= H - 5 or x >= w - 4 else b
                if k == b and (x * 7 + y * 13 + (x * y) % 5) % 23 == 0: k = c  # drobne przetarcia
                im[y, x] = k + (255,)
    if nit:
        for x, y in ((5, 5), (w - 6, 5)):
            im[y, x] = o1 + (255,); im[y + 1, x] = o3 + (255,)
    return Image.fromarray(im)


def puklerz(n, motyw, rola):
    M = ROLE[motyw]
    a, b, c = map(rgb, M[rola]); o1, o2, o3 = map(rgb, M["oprawa"]); z = rgb(M["ziemia"])
    im = np.zeros((n + 2, n, 4), "uint8")
    r = (n - 1) / 2
    for y in range(n + 2):
        for x in range(n):
            for dy in (2, 1):
                if math.hypot(x - r, y - dy - r) <= r + .2: im[y, x] = z + (255,)
            d = math.hypot(x - r, y - r)
            if y < n and d <= r + .2:
                sw = (x - r + (y - r) * 1.4) / (r * 1.7)  # światło z lewej góry
                if d > r - 1: k = z
                elif d > r - 5: k = o1 if sw < -.35 else o2 if sw < .45 else o3
                elif d > r - 6: k = z
                else:
                    e = d / (r - 6)
                    k = a if sw < -.42 and e > .55 else c if sw > .5 and e > .6 else b
                    if (x + int(r)) % 9 == 0 and k != a: k = c  # klepki
                im[y, x] = k + (255,)
    for i in range(8):
        t = math.radians(22.5 + 45 * i)
        X, Y = int(round(r + (r - 3) * math.cos(t))), int(round(r + (r - 3) * math.sin(t)))
        im[Y, X] = o1 + (255,) if i in (4, 5, 6) else rgb(ZL1) + (255,)
        im[min(n - 1, Y + 1), X] = z + (255,)
    return Image.fromarray(im)


def krzyzak(k, motyw):
    """Jeden krzyżak 3k×3k; pola są osobnymi strefami dotyku."""
    M = ROLE[motyw]
    n = 3 * k
    a, b, c = map(rgb, M["skora"]); o1, o2, o3 = map(rgb, M["oprawa"]); z = rgb(M["ziemia"])
    im = np.zeros((n + 2, n, 4), "uint8")
    def w(x, y, i):
        def pas(x, y): return k + i <= x <= 2 * k - 1 - i and i <= y <= n - 1 - i and min(x - k - i, 2 * k - 1 - i - x) + min(y - i, n - 1 - i - y) >= max(0, 3 - i // 2)
        return pas(x, y) or pas(y, x)
    for y in range(n + 2):
        for x in range(n):
            if w(x, y - 1, 0) or w(x, y - 2, 0) or w(x, y, 0): im[y, x] = z + (255,)
            if w(x, y, 1): im[y, x] = (o1 if x + y < n - 6 else o2 if x + y < n * 1.35 else o3) + (255,)
            if w(x, y, 2): im[y, x] = z + (255,)
            if w(x, y, 3):
                q = a if not w(x, y - 1, 3) or not w(x - 1, y, 3) else c if not w(x, y + 1, 3) or not w(x + 1, y, 3) or not w(x, y + 2, 3) else b
                if q == b and (x * 7 + y * 13 + (x * y) % 5) % 23 == 0: q = c
                im[y, x] = q + (255,)
    # piasta: mosiężny guz
    r0 = n / 2 - .5
    for y in range(n):
        for x in range(n):
            d = math.hypot(x - r0, y - r0)
            if d <= 7.2: im[y, x] = z + (255,)
            if d <= 6.2: im[y, x] = (o1 if x + y < n - 4 else o2 if x + y < n + 3 else o3) + (255,)
            if d <= 3: im[y, x] = (o2 if x + y < n else o3) + (255,)
    # groty strzałek
    g, gc = rgb(KR1 if motyw == "ciemny" else "#3a2413"), rgb(OBRYS if motyw == "ciemny" else "#fff3d0")
    W = 6
    for i in range(W + 1):
        for j in range(-i, i + 1):
            for (X, Y) in ((int(r0 + .5) + j, 7 + i), (int(r0 + .5) + j, n - 8 - i), (7 + i, int(r0 + .5) + j), (n - 8 - i, int(r0 + .5) + j)):
                im[Y, X] = g + (255,)
    del gc
    return Image.fromarray(im)


def pas(w, h, motyw):
    """Skórzany pas ze szwem i klamrą po prawej."""
    a, b, c = map(rgb, ("#7a4a28", "#623819", "#482711") if motyw == "ciemny" else ("#a56a3a", "#8a532b", "#693c1c"))
    z = rgb(ROLE[motyw]["ziemia"]); s = rgb("#d8b27a")
    im = np.zeros((h, w, 4), "uint8")
    for y in range(h):
        for x in range(w):
            k = z if y in (0, h - 1) or x in (0, w - 1) else a if y == 1 else c if y >= h - 3 else b
            if k == b and (x * 11 + y * 5 + (x * y) % 7) % 29 == 0: k = c
            if y in (3, h - 5) and 2 < x < w - 3 and x % 5 < 3: k = s if y == 3 else tuple(int(v * .8) for v in s)
            im[y, x] = k + (255,)
    for X, Y in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1)): im[Y, X] = 0
    return Image.fromarray(im)


def gniazdo(w, h, motyw):
    """Ciemne gniazdo w pasie (na flaszkę, nóż, cofnij)."""
    im = np.zeros((h, w, 4), "uint8")
    o1, o2, o3 = map(rgb, ROLE[motyw]["oprawa"])
    for y in range(h):
        for x in range(w):
            if min(x, w - 1 - x) + min(y, h - 1 - y) < 2: continue
            e = x in (0, w - 1) or y in (0, h - 1) or min(x, w - 1 - x) + min(y, h - 1 - y) == 2
            im[y, x] = ((o3 if y < h / 2 else o2) if e else rgb("#20130b") if y < 4 else rgb("#2e1c10")) + (255,)
    return Image.fromarray(im)


def main():
    os.makedirs(OUT, exist_ok=True)
    zap = lambda im, n: im.save(os.path.join(OUT, n + ".png"))
    for f in IKONY: zap(ikona(f, 20), "i-" + f.__name__)
    for f in DUZE: zap(ikona(f, 34), "d-" + f.__name__)
    for f in (kronika, lupa, oko, mapa, menu, cofnij, noz, mocny, zamach, obrona, wsiadz, step, oboz, czekaj, sakwa, zycie): zap(ikona(f, 16), "s-" + f.__name__)
    zap(ikona(klodka, 11), "s-klodka")
    for m in ROLE:
        for r in ("skora", "atak", "obrona", "kon", "szary"):
            zap(plytka(30, 35, m, r), f"p-{r}-{m}")
            zap(puklerz(60, m, r), f"t-{r}-{m}") if r in ("skora", "atak", "kon") else None
            zap(plytka(29, 29, m, r, False), f"k-{r}-{m}")
            zap(plytka(60, 29, m, r, False), f"w-{r}-{m}")
        zap(plytka(21, 21, m, "skora", False, 2), f"m-{m}")
        g = Image.new("RGBA", (17, 9))
        for i in range(8):
            for j in range(-i, i + 1): g.putpixel((8 + j, i), rgb(KR1 if m == "ciemny" else "#3a2413") + (255,))
        zap(g, f"grot-{m}")
        zap(krzyzak(24, m), f"krzyzak-{m}")
        zap(pas(202, 26, m), f"pas-{m}")
        zap(pas(116, 26, m), f"pas-krotki-{m}")
        for w in (22, 42, 52): zap(gniazdo(w, 20, m), f"gniazdo{w}-{m}")


if __name__ == "__main__":
    main()
