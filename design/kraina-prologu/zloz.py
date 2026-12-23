#!/usr/bin/env python3
"""Składa szkic.html (jedna strona do artefaktu) z strona.html, stylB-teren.js, render.js i mapy.js."""
import os
H = os.path.dirname(os.path.abspath(__file__))
rd = lambda n: open(os.path.join(H, n), encoding='utf-8').read()
kod = rd('render.js') + '\n' + rd('stylB-teren.js') + '\n' + rd('mapy.js')
open(os.path.join(H, 'szkic.html'), 'w', encoding='utf-8').write(rd('strona.html').replace('/*KOD*/', kod))
print('szkic.html')
