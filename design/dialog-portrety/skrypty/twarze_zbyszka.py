"""Miny Zbyszka: arkusz 3x3 (Gemini, tło wycięte przez Arka) → warstwy twarzy w kadrze karty 295x394.

Użycie: python3 twarze_zbyszka.py <arkusz.png> <folder natywne giermka> <folder wyjścia>
1. Dzieli arkusz na 9 pól (linie siatki = kolumny i wiersze prawie bez przezroczystości).
2. Pole neutralne dopasowuje do głowy z warstw (cialo-lysy + wlosy + twarz): skala i przesunięcie
   z najmniejszym błędem koloru i obrysu. To samo przekształcenie dla wszystkich pól (głowa stoi w miejscu).
3. Z każdego pola bierze tylko piksele pod maską warstwy twarz.png (owal od brwi do brody)
   i zapisuje twarz-<mina>.png (295x394, ten sam kadr co reszta warstw).
"""
import sys
from pathlib import Path

import numpy as np
from PIL import Image

WYB = Image.NEAREST  # ostre piksele: próbka ze środka komórki zamiast uśredniania
MINY = ["neutralna", "usmiech", "smiech", "gniew", "zadziorny", "zaskoczenie", "bol", "smutek", "zawstydzenie"]


def pola(a):
    al = a[:, :, 3] > 0
    def podz(prof):
        idx = [i for i, v in enumerate(prof) if v > 0.97]
        gr = []
        for i in idx:
            if gr and i == gr[-1][1] + 1:
                gr[-1][1] = i
            else:
                gr.append([i, i])
        return gr
    kx, ky = podz(al.mean(0)), podz(al.mean(1))
    xs = [(0, kx[0][0]), (kx[0][1] + 1, kx[1][0]), (kx[1][1] + 1, a.shape[1])]
    ys = [(0, ky[0][0]), (ky[0][1] + 1, ky[1][0]), (ky[1][1] + 1, a.shape[0])]
    return [a[y0:y1, x0:x1] for (y0, y1) in ys for (x0, x1) in xs]


def wczytaj(p):
    return np.asarray(Image.open(p).convert("RGBA")).astype(np.float32)


def main(src, nat, out):
    nat, out = Path(nat), Path(out)
    out.mkdir(parents=True, exist_ok=True)
    cel = Image.new("RGBA", (295, 394))
    for n in ("cialo-lysy.png", "wlosy.png", "twarz.png"):
        cel.alpha_composite(Image.open(nat / n).convert("RGBA"))
    cel = np.asarray(cel).astype(np.float32)
    maska = np.asarray(Image.open(nat / "twarz.png").convert("RGBA"))[:, :, 3] > 0
    # brzeg owalu o 1 px węższy: na styku zostaje twarz z ciała, bez ciemnych okruchów obrysu z arkusza
    m = maska.copy()
    m[1:, :] &= maska[:-1, :]; m[:-1, :] &= maska[1:, :]; m[:, 1:] &= maska[:, :-1]; m[:, :-1] &= maska[:, 1:]
    maska = m
    # porównujemy głowę: od czubka do brody, bez barków
    Y0, Y1, X0, X1 = 30, 108, 112, 190
    ref = cel[Y0:Y1, X0:X1]
    cells = pola(np.asarray(Image.open(src).convert("RGBA")))
    neu = Image.fromarray(cells[0])
    best = None
    for s in np.arange(0.095, 0.17, 0.0025):
        w, h = round(neu.width * s), round(neu.height * s)
        S = np.asarray(neu.resize((w, h), Image.LANCZOS)).astype(np.float32)
        for oy in range(Y0 - h + 40, Y0 + 30):
            for ox in range(X0 - w + 40, X0 + 30):
                # S w kadrze karty od (ox, oy); wycinek pokrywający okno ref
                sy0, sx0 = Y0 - oy, X0 - ox
                if sy0 < 0 or sx0 < 0 or sy0 + (Y1 - Y0) > h or sx0 + (X1 - X0) > w:
                    continue
                P = S[sy0:sy0 + Y1 - Y0, sx0:sx0 + X1 - X0]
                ap, ar = P[:, :, 3] > 127, ref[:, :, 3] > 127
                obie = ap & ar
                if obie.sum() < 500:
                    continue
                kol = np.abs(P[:, :, :3] - ref[:, :, :3]).sum(axis=2)[obie].mean()
                obrys = (ap ^ ar).mean() * 600
                e = kol + obrys
                if best is None or e < best[0]:
                    best = (e, s, ox, oy)
    e, s, ox, oy = best
    print(f"dopasowanie: skala {s:.4f}, przesunięcie ({ox}, {oy}), błąd {e:.1f}")
    pod = Image.new("RGBA", (9 * 100, 120), (60, 46, 32, 255))
    for i, (mina, c) in enumerate(zip(MINY, cells)):
        im = Image.fromarray(c)
        S = im.resize((round(im.width * s), round(im.height * s)), WYB)
        kad = Image.new("RGBA", (295, 394))
        kad.paste(S, (ox, oy))
        k = np.asarray(kad).copy()
        k[~maska] = 0
        k[:, :, 3] = np.where(maska & (k[:, :, 3] > 0), 255, 0)
        Image.fromarray(k).save(out / f"twarz-{mina}.png")
        glowa = Image.fromarray(cel.astype(np.uint8))
        glowa.alpha_composite(Image.fromarray(k))
        pod.alpha_composite(glowa.crop((105, 30, 201, 142)).crop((0, 0, 96, 112)), (i * 100 + 2, 4))
    pod.resize((1800, 240), Image.NEAREST).save(out / "podglad.png")


if __name__ == "__main__":
    main(*sys.argv[1:4])
