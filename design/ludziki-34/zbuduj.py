"""Składa index.html: silnik ludzików z gry + kolory z theme.css + nowe.js + tło wsi z design/ludziki/index.html.
Uruchom: python3 design/ludziki-34/zbuduj.py"""
import re, json, pathlib
R = pathlib.Path(__file__).resolve().parents[2]; T = R / 'design/ludziki-34'
gra = (R / 'assets/js/ui/ludziki-v63.js').read_text('utf-8')
i = gra.index('function buduj(K) {'); j = gra.index('return { L, Z', i); k = gra.index('\n}\n', j) + 3
silnik = gra[i:j] + 'return { grid, dk, weapon, TYP, COAT, L, Z' + gra[j + len('return { L, Z'):k]
kol = {}
for n, w in re.findall(r'--lu-([\w-]+):\s*(#[0-9a-fA-F]{3,8})', (R / 'assets/css/theme.css').read_text('utf-8')): kol.setdefault(n, w)
wies = re.search(r"WIES=img\('([^']+)'\)", (R / 'design/ludziki/index.html').read_text('utf-8')).group(1)
s = (T / 'szablon.html').read_text('utf-8')
for a, b in {'/*SILNIK*/': silnik, '/*NOWE*/': (T / 'nowe.js').read_text('utf-8'), '/*KOLORY*/': json.dumps(kol), '__WIES__': wies}.items(): s = s.replace(a, b)
(T / 'index.html').write_text(s, 'utf-8'); print(len(s))
