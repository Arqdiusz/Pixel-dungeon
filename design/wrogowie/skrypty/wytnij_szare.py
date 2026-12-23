"""Wycina zbójów z szarego tła obrazu 1K (siatka 2 px), dzieli na postacie i odbija w lewo.
Uruchom z katalogu repo:
    python3 design/wrogowie/skrypty/wytnij_szare.py ŹRÓDŁO.jpg KATALOG nazwa1 nazwa2 ... (od lewej na obrazie) [--zostaw=y,x;y,x]
Skrypt wypisuje wycięte prześwity. Gdy trafi w ostrze (ma kolor tła), podaj jego środek w --zostaw.
"""
import sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd

zrodlo, katalog, nazwy = sys.argv[1], sys.argv[2], [x for x in sys.argv[3:] if not x.startswith('--')]
zostaw = [tuple(map(int, p.split(','))) for x in sys.argv if x.startswith('--zostaw=') for p in x[9:].split(';')]
a = np.asarray(Image.open(zrodlo).convert('RGB')).astype(float)
# faza siatki 2 px: krawędzie wypadają na granicach pikseli
g = a.mean(2)
faza = [max((0, 1), key=lambda f: np.abs(np.diff(g, axis=ax)).sum(axis=1 - ax)[(f - 1) % 2::2].mean()) for ax in (0, 1)]
b = a[faza[0]:, faza[1]:]
H, W = b.shape[0] // 2, b.shape[1] // 2
n = b[:H * 2, :W * 2].reshape(H, 2, W, 2, 3).mean((1, 3))

# lokalny kolor tła (jest lekko nierówne): mediana każdego wiersza z brzegów
tlo = np.median(np.concatenate([n[:, :12], n[:, -12:]], 1), 1)[:, None]
roz = np.abs(n - tlo).max(2)
czyste = roz <= 13
lab, ile = nd.label(czyste)
brzeg = set(np.unique(np.r_[lab[0], lab[-1], lab[:, 0], lab[:, -1]])) - {0}
zewn = np.isin(lab, list(brzeg))
for i in range(1, ile + 1):  # prześwity: między ręką a ciałem, w pętli procy
    m = lab == i
    if i not in brzeg and m.sum() >= 6 and np.median(roz[m]) <= 12 and np.ptp(n[m].mean(1)) < 25:
        if tuple(int(v) for v in nd.center_of_mass(m)) in zostaw:
            continue
        print('prześwit', [int(v) for v in nd.center_of_mass(m)], int(m.sum()), round(float(np.median(roz[m])), 1))
        zewn |= m
postac = ~zewn
# obwódka po JPEG: jasne, szarawe piksele przy samym tle, które nie są obrysem
for _ in range(2):
    przy = postac & nd.binary_dilation(~postac)
    szare = (n.max(2) - n.min(2) < 22) & (roz < 34)
    postac &= ~(przy & szare)

# obrys zmieszany z tłem świeciłby na ciemnym motywie: szarawy brzeg bierze kolor najciemniejszego sąsiada
przy = postac & nd.binary_dilation(~postac)
jas = n.sum(2)
for y, x in zip(*np.nonzero(przy & (n.max(2) - n.min(2) < 30) & (jas > 150) & (jas < 400))):
    ok = [(jas[v, u], v, u) for v in range(y - 1, y + 2) for u in range(x - 1, x + 2) if 0 <= v < H and 0 <= u < W and postac[v, u]]
    j, v, u = min(ok)
    if j < jas[y, x] * .8:
        n[y, x] = n[v, u]
lab, ile = nd.label(postac, np.ones((3, 3)))
pole = nd.sum(postac, lab, range(1, ile + 1))
glowne = sorted(np.argsort(pole)[::-1][:len(nazwy)] + 1, key=lambda k: nd.center_of_mass(lab == k)[1])
print('siatka', (H, W), 'faza', faza, 'plamy', sorted(pole.astype(int))[::-1][:len(nazwy) + 4])
srodki = [nd.center_of_mass(lab == k)[1] for k in glowne]
figury = []
for i, (nazwa, k) in enumerate(zip(nazwy, glowne)):
    m = lab == k
    for j in range(1, ile + 1):  # okruchy (np. kamień w procy) do najbliższej postaci
        if j not in glowne and pole[j - 1] >= 4 and nd.binary_dilation(m, iterations=4)[lab == j].any():
            m |= lab == j
    ys, xs = np.nonzero(m)
    w = np.dstack([n, m * 255.0])[ys.min():ys.max() + 1, xs.min():xs.max() + 1].round().astype(np.uint8)
    w[w[..., 3] == 0] = 0
    im = Image.fromarray(w[:, ::-1].copy())
    im.save(f'{katalog}/{nazwa}.png')
    figury.append(im)
    print(nazwa, im.size)
ark = Image.new('RGBA', (sum(f.width + 12 for f in figury), max(f.height for f in figury) + 12))
for kolor, nazwa in [((233, 220, 190, 255), 'jasne'), ((38, 24, 18, 255), 'ciemne')]:
    t = Image.new('RGBA', ark.size, kolor); x = 6
    for f in figury:
        t.alpha_composite(f, (x, t.height - 6 - f.height)); x += f.width + 12
    t.resize((t.width * 2, t.height * 2), Image.NEAREST).save(f'/tmp/pod-{nazwa}.png')
