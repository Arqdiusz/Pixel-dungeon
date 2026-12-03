#!/usr/bin/env python3
"""Ustawia nowy znacznik ?v=RRRRMMDDGGMM na wszystkich plikach JS/CSS w game.html.

Uruchom przed każdym wdrożeniem (commit + push), żeby przeglądarki graczy
pobrały świeże pliki zamiast trzymać stare w pamięci podręcznej:
    python3 tools/bump-version.py
"""
import pathlib, re, time

page = pathlib.Path(__file__).resolve().parent.parent / 'game.html'
stamp = time.strftime('%Y%m%d%H%M')
text, n = re.subn(r'((?:src|href)="assets/(?:js|css)/[^"?]+)(\?v=[^"]*)?"',
                  lambda m: m.group(1) + '?v=' + stamp + '"', page.read_text(encoding='utf-8'))
page.write_text(text, encoding='utf-8')
print(f'game.html: {n} plików oznaczonych ?v={stamp}')
