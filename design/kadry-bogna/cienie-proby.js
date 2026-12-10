/* Próby kadru 8 (pocałunek w cieniu). Sylwetka = całe ciało w realnych proporcjach (głowa 1/7 wzrostu, nogi prawie połowa),
 * z części: głowa, szyja, tułów, ręce i nogi zwężające się ku dłoniom i stopom. Części rysowane pełnym kolorem w grupie,
 * przezroczystość ma grupa: zlewają się w jeden kształt bez szwów, jak prawdziwy cień.
 * Układ lokalny: stopy w (0,0), postać patrzy w lewo (−x). Mężczyzna = lustro (patrzy w prawo). */
window.CienieProby = (() => {
  const css = getComputedStyle(document.documentElement);
  const K = n => css.getPropertyValue('--kd-' + n).trim();
  const f1 = v => +v.toFixed(1);
  // kończyna zwężana: punkty [x,y,szerokość]; obrys z zaokrąglonymi stawami
  const konczyna = (pts) => {
    const L = [], Rr = [];
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1, nx = -dy / n, ny = dx / n, w = p[2] / 2;
      L.push([p[0] + nx * w, p[1] + ny * w]); Rr.push([p[0] - nx * w, p[1] - ny * w]);
    });
    const P = [...L, ...Rr.reverse()];
    let d = `M${f1(P[0][0])} ${f1(P[0][1])}`;
    for (let i = 1; i < P.length; i++) d += `L${f1(P[i][0])} ${f1(P[i][1])}`;
    const k = pts.map(p => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(p[2] / 2)}"/>`).join('');
    return `<path d="${d}Z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/>` + k;
  };
  const ONA = {
    glowa: 'M8 -176C-2 -178 -10 -172 -11 -164C-12 -161 -14 -159 -15 -157C-13 -156 -13 -155 -13 -154C-14 -153 -13 -151 -12 -150C-12 -148 -10 -146 -6 -146C-4 -145 -2 -144 0 -140L9 -141C14 -146 16 -156 15 -164C14 -172 12 -176 8 -176Z',
    gs: .75, gy: -152, szyja: [[2, -156], [3, -146], 8],
    tulow: 'M-4 -149C-8 -146 -10 -143 -10 -140C-15 -137 -18 -131 -17 -127C-15 -122 -11 -121 -8 -121C-8 -117 -8 -114 -7 -111C-10 -106 -12 -100 -12 -94C-12 -90 -9 -86 -5 -84L7 -84C12 -86 18 -92 19 -100C20 -106 15 -110 10 -113C9 -118 10 -122 12 -128C14 -136 14 -144 9 -149C4 -151 0 -151 -4 -149Z',
    wlosy: 'M7 -179C17 -174 21 -152 18 -127C16 -122 12 -122 11 -127C13 -143 12 -158 4 -166Z',
    bark: [2, -143], biodra: [[-3, -90], [5, -90]], noga: [13, 8, 4.6], reka: [7, 5, 3.8], dlon: 3.4,
  };
  const ON = {
    glowa: 'M10 -180C0 -182 -9 -176 -10 -167C-11 -164 -13 -161 -15 -158C-13 -157 -13 -156 -13 -155C-14 -154 -13 -152 -12 -151C-12 -148 -11 -146 -8 -145C-5 -143 -2 -142 -1 -139L10 -140C16 -146 19 -156 18 -166C17 -174 15 -179 10 -180Z',
    gs: .78, gy: -156, szyja: [[3, -160], [4, -149], 12],
    tulow: 'M-6 -152C-13 -147 -16 -138 -16 -128C-16 -116 -13 -106 -13 -98C-13 -94 -12 -90 -9 -86L9 -86C13 -92 14 -100 13 -110C12 -122 17 -140 13 -150C8 -155 -1 -156 -6 -152Z',
    bark: [2, -146], biodra: [[-4, -92], [5, -92]], noga: [15, 9.5, 5.5], reka: [9.5, 7, 4.8], dlon: 4.2,
  };
  // o: {x, y, s, lustro, wyd, nogi:[[kolano, kostka, stopaPieta]x2], rece:[[łokieć, dłoń]x2], tulowRot, glowaRot}
  function postac(B, o) {
    const sx = o.s * (o.lustro ? -1 : 1);
    let nogi = '';
    o.nogi.forEach(([kol, kos, pieta], i) => {
      const bio = B.biodra[i], [wb, wk, wa] = B.noga;
      nogi += konczyna([[bio[0], bio[1], wb], [(bio[0] + kol[0]) / 2, (bio[1] + kol[1]) / 2, wb * .86], [kol[0], kol[1], wk], [kol[0] + (kos[0] - kol[0]) * .35 + 1.2, kol[1] + (kos[1] - kol[1]) * .35, wk * 1.05], [kos[0], kos[1], wa]]);
      nogi += pieta ? konczyna([[kos[0], kos[1], wa], [kos[0] - 3, kos[1] + 4, wa * .8]]) : konczyna([[kos[0], kos[1], wa], [kos[0] - 8, kos[1] + 2.5, wa * .7]]);
    });
    const glowa = `<g transform="translate(0 ${B.gy}) scale(${B.gs}) translate(0 140)"><path d="${B.glowa}"/>${B.wlosy ? `<path d="${B.wlosy}"/>` : ''}</g>`;
    const szyjaGlowa = `<g transform="rotate(${o.glowaRot || 0} ${B.szyja[1][0]} ${B.szyja[1][1]})">${konczyna([[...B.szyja[0], B.szyja[2]], [...B.szyja[1], B.szyja[2] * 1.15]])}${glowa}</g>`;
    const rece = o.rece.map(([lk, dl]) => konczyna([[...B.bark, B.reka[0]], [lk[0], lk[1], B.reka[1]], [dl[0], dl[1], B.reka[2]]]) + `<ellipse cx="${f1(dl[0])}" cy="${f1(dl[1])}" rx="${B.dlon}" ry="${B.dlon * 1.25}"/>`).join('');
    const gora = `<g transform="rotate(${o.tulowRot || 0} 0 -86)"><path d="${B.tulow}"/>${szyjaGlowa}${rece}</g>`;
    return `<g transform="translate(${f1(o.x)} ${o.y}) scale(${sx} ${o.s * (o.wyd || 1)})" fill="currentColor">${nogi}${gora}</g>`;
  }
  const lok = (o, X, Y) => [(X - o.x) / (o.s * (o.lustro ? -1 : 1)), (Y - o.y) / (o.s * (o.wyd || 1))];
  const NOGI_ONA = [[[-3, -46], [-2, -4]], [[5, -46], [6, -4]]], NOGI_ON = [[[-3, -48], [-3, -4]], [[6, -48], [8, -4]]];

  const PROBY = [
    { k: 'A', t: 'Na stojąco', o: 'Całe postacie od stóp do głów. Ona obejmuje go za szyję, on trzyma ją w talii i na plecach.',
      ona: { x: 122, y: 190, s: .95, nogi: NOGI_ONA, rece: [[[-14, -152], [-32, -166]], [[-4, -124], [-18, -138]]], glowaRot: -6 },
      on: { y: 190, s: .97, lustro: 1, nogi: NOGI_ON, glowaRot: -8 },
      reOn: (on, ona) => [[lok(on, ona.x - 4, ona.y - 118 * ona.s), lok(on, ona.x + 10 * ona.s, ona.y - 112 * ona.s)], [lok(on, ona.x - 14, ona.y - 104 * ona.s), lok(on, ona.x - 2, ona.y - 96 * ona.s)]] },
    { k: 'B', t: 'Na palcach', o: 'Ona wspina się na palce, jedna noga zgięta w kolanie do tyłu. Obie ręce wokół jego szyi.',
      ona: { x: 122, y: 186, s: .95, nogi: [[[-3, -46], [-1, -6], 1], [[6, -46], [22, -66], 1]], rece: [[[-14, -154], [-32, -170]], [[-12, -150], [-30, -160]]], glowaRot: -10 },
      on: { y: 190, s: .97, lustro: 1, nogi: NOGI_ON, glowaRot: -10 },
      reOn: (on, ona) => [[lok(on, ona.x - 6, ona.y - 120 * ona.s), lok(on, ona.x + 11 * ona.s, ona.y - 114 * ona.s)], [lok(on, ona.x - 16, ona.y - 108 * ona.s), lok(on, ona.x + 4, ona.y - 104 * ona.s)]] },
    { k: 'C', t: 'Zbliżenie', o: 'Kadr od ud w górę, postacie duże. Najlepiej widać profile twarzy, jej biust i wcięcie w talii.',
      ona: { x: 132, y: 318, s: 1.6, nogi: NOGI_ONA, rece: [[[-14, -152], [-32, -166]], [[-4, -124], [-18, -138]]], glowaRot: -6 },
      on: { y: 318, s: 1.64, lustro: 1, nogi: NOGI_ON, glowaRot: -8 },
      reOn: (on, ona) => [[lok(on, ona.x - 6, ona.y - 118 * ona.s), lok(on, ona.x + 10 * ona.s, ona.y - 112 * ona.s)], [lok(on, ona.x - 20, ona.y - 104 * ona.s), lok(on, ona.x - 4, ona.y - 98 * ona.s)]] },
    { k: 'D', t: 'Czoło w czoło', o: 'Chwila przed pocałunkiem: czoła się stykają, jej dłoń na jego policzku, ciała jeszcze lekko osobno.',
      ona: { x: 126, y: 190, s: .95, nogi: NOGI_ONA, rece: [[[-12, -140], [-24, -160]], [[2, -118], [-4, -98]]], glowaRot: -14, przerwa: 8 },
      on: { y: 190, s: .97, lustro: 1, nogi: NOGI_ON, glowaRot: -14 },
      reOn: (on, ona) => [[lok(on, ona.x - 12, ona.y - 118 * ona.s), lok(on, ona.x - 2, ona.y - 110 * ona.s)], [[-2, -116], [-2, -96]]] },
    { k: 'E', t: 'Odchylona', o: 'Ona odchyla się w jego ramieniu, włosy opadają, jej dłoń na jego barku. On pochyla się nad nią.',
      ona: { x: 124, y: 190, s: .95, nogi: [[[-5, -46], [-2, -4]], [[3, -46], [8, -4]]], rece: [[[-14, -140], [-30, -152]], [[8, -116], [12, -98]]], tulowRot: 12, glowaRot: 8 },
      on: { y: 190, s: .97, lustro: 1, nogi: NOGI_ON, tulowRot: -7, glowaRot: -10 },
      reOn: (on, ona) => [[lok(on, ona.x - 2, ona.y - 116 * ona.s), lok(on, ona.x + 16 * ona.s, ona.y - 118 * ona.s)], [lok(on, ona.x - 18, ona.y - 112 * ona.s), lok(on, ona.x - 10, ona.y - 92 * ona.s)]] },
    { k: 'F', t: 'Długie cienie', o: 'Świeca nisko przy podłodze: cienie wyciągnięte do góry, teatralnie. Poza jak w próbie A.',
      ona: { x: 122, y: 194, s: .8, wyd: 1.22, nogi: NOGI_ONA, rece: [[[-14, -152], [-32, -166]], [[-12, -150], [-30, -160]]], glowaRot: -6 },
      on: { y: 194, s: .82, wyd: 1.22, lustro: 1, nogi: NOGI_ON, glowaRot: -8 },
      reOn: (on, ona) => [[lok(on, ona.x - 4, ona.y - 118 * ona.s * 1.22), lok(on, ona.x + 9 * ona.s, ona.y - 112 * ona.s * 1.22)], [lok(on, ona.x - 12, ona.y - 104 * ona.s * 1.22), lok(on, ona.x - 2, ona.y - 98 * ona.s * 1.22)]] },
  ];

  function svg(k, t = 0) {
    const p = PROBY.find(q => q.k === k) || PROBY[0], ona = { ...p.ona }, on = { ...p.on };
    // nos przy nosie (albo z przerwą): czubek nosa po przeskalowaniu głowy ~11.3 j. przed szyją
    on.x = ona.x - 11.3 * ona.s - (ona.przerwa || 2) - 11.7 * on.s;
    on.rece = p.reOn(on, ona);
    const f = [0, 1.5, -1, .8][t % 4], cien = K('cien-sciana');
    let s = `<rect fill="${K('sciana1')}" width="200" height="200"/>`;
    s += `<defs><radialGradient id="cpg${k}"><stop offset="0" stop-color="${K('blask2')}" stop-opacity=".6"/><stop offset=".45" stop-color="${K('blask')}" stop-opacity=".27"/><stop offset="1" stop-color="${K('blask')}" stop-opacity="0"/></radialGradient></defs><circle fill="url(#cpg${k})" cx="100" cy="${k === 'F' ? 200 : 150}" r="${160 + f * 3}"/>`;
    for (let x = -4; x < 200; x += 23) s += `<path d="M${x} 0L${x} 200" stroke="#000" stroke-opacity=".2" stroke-width="1"/>`;
    s += `<g transform="translate(${f} 0)" style="color:${cien}"><g opacity=".62">${postac(ON, on)}</g><g opacity=".5">${postac(ONA, ona)}</g></g>`;
    if (k !== 'C') s += `<rect fill="${K('podloga')}" x="-5" y="190" width="210" height="20"/><path d="M-5 190L205 190" stroke="${K('tusz')}" stroke-width="1.2"/>`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200">${s}</svg>`;
  }
  return { svg, PROBY };
})();
