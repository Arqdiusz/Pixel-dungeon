#!/usr/bin/env python3
# Skleja szablon.html + chibi.js + wzory Arka (PNG jako data:) w index.html
import base64, json, os
d = os.path.dirname(os.path.abspath(__file__))
s = open(os.path.join(d, 'szablon.html'), encoding='utf-8').read()
js = open(os.path.join(d, 'chibi.js'), encoding='utf-8').read()
wz = ['data:image/png;base64,' + base64.b64encode(open(os.path.join(d, 'wzor%d.png' % i), 'rb').read()).decode() for i in (1, 2, 3)]
s = s.replace('/*CHIBI*/', js).replace('/*WZORY*/', json.dumps(wz))
open(os.path.join(d, 'index.html'), 'w', encoding='utf-8').write(s)
print('index.html', len(s))
