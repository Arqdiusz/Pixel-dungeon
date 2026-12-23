#!/usr/bin/env python3
"""Ustawia nowy znacznik ?v=RRRRMMDDGGMM na wszystkich plikach JS/CSS w game.html i index.html.

Uruchom przed każdym wdrożeniem (commit + push), żeby przeglądarki graczy
pobrały świeże pliki zamiast trzymać stare w pamięci podręcznej.
Wpisuje też numer i opis z VERSION.txt (pierwsza linia „vXX.Y — opis”) na ekran
startowy i do tytułu karty, więc VERSION.txt uzupełnij PRZED uruchomieniem:
    python3 tools/bump-version.py
"""
import pathlib, re, time

page = pathlib.Path(__file__).resolve().parent.parent / 'game.html'
stamp = time.strftime('%Y%m%d%H%M')
text, n = re.subn(r'((?:src|href)="assets/(?:js|css)/[^"?]+)(\?v=[^"]*)?"',
                  lambda m: m.group(1) + '?v=' + stamp + '"', page.read_text(encoding='utf-8'))

# Numer i opis wersji z VERSION.txt („v60.2 — opis”) na ekran startowy (meta „wersja”) i do tytułu kart.
import html
root = page.parent
first = (root / 'VERSION.txt').read_text(encoding='utf-8').strip().splitlines()[0]
num, _, opis = first.partition(' — ')
num = num.strip()
meta = '<meta name="wersja" content="' + html.escape(num, True) + '" data-opis="' + html.escape(opis.strip(), True) + '">'
if '<meta name="wersja"' in text:
    text = re.sub(r'<meta name="wersja"[^>]*>', lambda m: meta, text)
else:
    text = text.replace('<meta charset="utf-8">', '<meta charset="utf-8">' + meta, 1)
title_re = r'<title>Ostatnia droga — [^<]*</title>'
text = re.sub(title_re, lambda m: '<title>Ostatnia droga — ' + num + '</title>', text)
page.write_text(text, encoding='utf-8')
idx = root / 'index.html'
it = idx.read_text(encoding='utf-8')
it = re.sub(r'((?:src|href)="assets/(?:js|css)/[^"?]+)(\?v=[^"]*)?"', lambda m: m.group(1) + '?v=' + stamp + '"', it)
idx.write_text(re.sub(title_re, lambda m: '<title>Ostatnia droga — ' + num + '</title>', it), encoding='utf-8')
print(f'game.html: {n} plików oznaczonych ?v={stamp}, wersja {num}')
