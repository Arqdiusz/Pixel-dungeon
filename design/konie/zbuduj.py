#!/usr/bin/env python3
"""Składa design/konie/index.html: silnik ludzików z gry (buduj() z ludziki-v63.js) + konie z konie.js + szablon.html."""
import json, pathlib, re
tu = pathlib.Path(__file__).resolve().parent; repo = tu.parent.parent
src = (repo / 'assets/js/ui/ludziki-v63.js').read_text(encoding='utf-8')
silnik = src[src.index('function buduj(K) {'):src.index('// ---------- pamięć klatek')]
silnik = silnik.replace('return { L, Z,', (tu / 'konie.js').read_text(encoding='utf-8') + '\nreturn { L, Z, konTyp, konTypFB,')
kol = {}
for k, v in re.findall(r'--lu-([a-z0-9-]+):(#[0-9a-f]+)', (repo / 'assets/css/theme.css').read_text(encoding='utf-8')):
    kol.setdefault(k, v)
html = (tu / 'szablon.html').read_text(encoding='utf-8')
(tu / 'index.html').write_text(html.replace('/*KOLORY*/', json.dumps(kol)).replace('/*SILNIK*/', silnik), encoding='utf-8')
