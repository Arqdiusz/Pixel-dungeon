'use strict';
/* grafiki-v61.js — grafiki pikselowe w miejscu rysunków SVG: karty postaci, portrety w rozmowach,
 * ikony ekwipunku i warstwy ubioru giermka. Obrazy: assets/images/, składa je tools/grafiki.py z design/.
 *
 * Opakowuje Chars39.svgFor / speaker / itemSVG; czego nie ma w tabelach, rysuje się po staremu.
 * Nowy tryb svgFor(ent, 'karta'): postać przed drzewem (karta 270×480). Mapa i mini ludziki bez zmian.
 * Kolejność warstw giermka: ciało łyse → nogi → tors → dłonie/rękawice → nakrycie → włosy przycięte do otworu
 * (design/giermek/karta/WARSTWY.md). Buty decydują o spodniach, bo na obrazach są razem.
 * Każdy zwrot to <svg> z <image>, więc style ramek działają tak samo jak dla rysunków. */
(() => {
  const C = window.Chars39;
  const IMG = 'assets/images/';
  const obraz = (p, x, y, w, h, cls = '') => `<image href="${IMG}${p}.png" x="${x}" y="${y}" width="${w}" height="${h}"${cls ? ` class="${cls}"` : ''}/>`;
  const svg = (box, tresc, cls = '', par = 'xMidYMid meet') =>
    `<svg xmlns="http://www.w3.org/2000/svg" class="g61 ${cls}" viewBox="${box}" preserveAspectRatio="${par}" aria-hidden="true">${tresc}</svg>`;

  /* ── Postacie na kartach ──────────────────────────────────────── */
  // [szer., wys., skala, kadr twarzy [x, y, bok] albo null (jest portret)]. Banda jest narysowana mniejsza, stąd 1,4.
  const POSTAC = {
    chaber: [316, 265, 1, null],
    dobromir: [165, 330, 1, null],
    dobromir_ranny: [164, 331, 1, null],
    brunon: [138, 244, 1.4, null],
    dlugi: [104, 250, 1.4, [32, 20, 56]],
    kolek: [110, 224, 1.4, [19, 0, 56]],
    pniak: [103, 237, 1.4, [16, 0, 56]],
    szczurek: [90, 225, 1.4, [17, 0, 56]],
    zbojca_koscielny: [89, 223, 1.4, [8, 0, 56]],
    zboj_wyrostek: [104, 223, 1.4, [13, 0, 56]],
    zboj_przybleda: [149, 237, 1.4, [49, 0, 60]],
    zboj_procarz: [113, 201, 1.4, [28, 0, 58]],
    zboj_zlodziejka: [134, 223, 1.4, [26, 0, 56]],
    zboj_drwal: [150, 223, 1.4, [36, 0, 60]],
    zboj_mlocarz: [110, 231, 1.4, [9, 0, 56]],
    zboj_osilek: [156, 231, 1.4, [44, 0, 62]],
    zboj_klusownik: [175, 221, 1.4, [68, 0, 60]],
    zboj_dezerter: [127, 230, 1.4, [30, 0, 56]],
    zboj_herszt: [133, 242, 1.4, [42, 0, 62]],
    wilk_basior: [230, 147, 1, [0, 10, 78]],
    wilk_siwy: [194, 127, 1, [0, 0, 62]],
    wilk_szary: [196, 139, 1, [0, 0, 62]],
    wilk_wadera: [178, 125, 1, [0, 0, 56]],
  };
  const WILKI = ['wilk_szary', 'wilk_wadera', 'wilk_siwy'];
  // Zbój według broni w ręku: czwórka Brunona jest wzorem dla swoich rodzajów (design/wrogowie/PLAN.md).
  const ZBOJ = { club: 'kolek', hatchet: 'pniak', short: 'szczurek', spear: 'dlugi', mace: 'zbojca_koscielny' };
  const BRON = { 'Leśny napastnik': 'club', Oskrzydlający: 'short', Włócznik: 'spear', 'Zbójca kościelny': 'mace' };
  const suma = (s) => [...String(s)].reduce((n, c) => (n * 31 + c.charCodeAt(0)) >>> 0, 7);
  const mistrz = () => typeof S !== 'undefined' && S && asMaster();
  const ranny = () => !!(S.flags && S.flags.opatrzony60) || (window.Prolog60 && Prolog60.krwawi(S.master));

  function ktoTo(ent) {
    if (ent === 'hero') return mistrz() ? (ranny() ? 'dobromir_ranny' : 'dobromir') : 'giermek';
    if (ent === 'giermek' || ent === 'chaber') return ent;
    const t = ent && TYPES[ent.type];
    if (!t) return null;
    if (ent.basior) return 'wilk_basior';
    if (t.name === 'Wygłodniały wilk') return WILKI[suma(ent.id) % WILKI.length];
    if (t.name === 'Brunon Żelazny') return 'brunon';
    if (t.graf) return t.graf;
    return BRON[t.name] ? ZBOJ[ent.bron || BRON[t.name]] || null : null;
  }

  /* ── Giermek z warstw ─────────────────────────────────────────── */
  const GW = 295, GH = 394, G_X = 93, G_STOPY = 358; // lewy brzeg i podeszwy w kadrze warstw
  const TORS = { tunic: 'tunika', shirt: 'tunika', leather: 'kaftan', gambeson: 'przeszywanica', mail: 'przeszywanica', plate: 'przeszywanica' };
  const BUTY = { boots: 'buty-zboja', riding: 'buty-zboja', fur: 'buty-zboja', steel: 'buty-zboja' };
  const GLOWA = { hood: 'kaptur', cap: 'kolpak' };
  function warstwy(q) {
    const l = ['cialo-lysy'], g = q.helm && !q.helm.uniq && GLOWA[q.helm.base];
    if (q.boots) l.push(BUTY[q.boots.base] || 'portki-trzewiki');
    if (q.armor) l.push(q.armor.graf || TORS[q.armor.base] || 'przeszywanica');
    l.push(...(q.gloves ? ['rekawica-tylna', 'rekawica-przednia'] : ['dlon-tylna', 'dlon-przednia']));
    if (g) l.push('glowa-' + g, 'wlosy-' + g);
    else l.push('wlosy');
    return l;
  }
  const wstaw = (rys, x, y, w, h) => rys.replace('<svg ', `<svg x="${x}" y="${y}" width="${w}" height="${h}" `).replace('xMidYMid', 'xMidYMax');
  const giermek = (x, y) => warstwy((S && S.p && S.p.eq) || {}).map((n) => obraz('giermek/' + n, x, y, GW, GH)).join('');

  // Drzewo za bohaterem: w środku kolor, dalej sepia, przy krawędziach karty znika (design/ui-zlota-kuta/).
  let nr = 0;
  function drzewo(W, H) {
    const id = 'm61-' + ++nr;
    const maska = (n, rx, ry, od) => `<radialGradient id="${id}${n}g" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${W * 0.48} ${H * 0.56}) scale(${W * rx} ${H * ry})"><stop offset="${od}" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></radialGradient><mask id="${id}${n}" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="url(#${id}${n}g)"/></mask>`;
    return `<defs>${maska('a', 0.58, 0.54, 0.35)}${maska('b', 0.34, 0.32, 0.15)}</defs><g mask="url(#${id}a)">${obraz('tlo_drzewo', 0, 0, W, H, 'sepia61')}</g><g mask="url(#${id}b)">${obraz('tlo_drzewo', 0, 0, W, H, 'kolor61')}</g>`;
  }
  // Miecz oparty o pień lekko w skos, tarcza przed nim na korzeniach; tylko rzeczy, które mają już obrazy.
  function orezPrzyDrzewie(q) {
    const czesc = (it, x, y, w, h) => (danePliku(it) ? wstaw(C.itemSVG(it, 'slot'), x, y, w, h) : '');
    const b = czesc(q.weapon, 134, 286, 50, 168);
    return (b && `<g transform="rotate(7 159 370)">${b}</g>`) + czesc(q.left, b ? 168 : 150, 342, 80, 114);
  }

  function karta(kto) {
    const W = 270, H = 480, grunt = H - 6;
    let t = kto === 'giermek' || /^dobromir/.test(kto) ? drzewo(W, H) : obraz('tlo_drzewo', 0, 0, W, H, 'tlo61');
    if (kto === 'giermek') {
      const q = S.p.eq || {};
      if (q.weapon && q.weapon.uniq === 'sword_d' && q.left && q.left.uniq === 'shield_d') t += obraz('eq/drzewo_orez_dobromira', 0, 0, W, H);
      else t += orezPrzyDrzewie(q);
      t += giermek(22 - G_X, grunt - G_STOPY);
    } else {
      const [w0, h0, s] = POSTAC[kto], w = w0 * s, h = h0 * s;
      t += obraz('postacie/' + kto, Math.max(4, Math.round(118 - w / 2)), grunt - h, w, h);
    }
    return svg(`0 0 ${W} ${H}`, t, 'karta61', 'xMidYMax slice');
  }

  /* ── Portrety i miny ──────────────────────────────────────────── */
  const MINY = {
    dobromir: ['bol', 'gniew', 'kpina', 'neutralna', 'smiech', 'zaskoczenie'],
    brunon: ['bol', 'gniew', 'kpina', 'neutralna', 'smiech', 'zaskoczenie'],
    kupiec_wojciech: ['bol', 'gniew', 'kpina', 'neutralna', 'smiech', 'zaskoczenie'],
    zbyszko: ['bol', 'gniew', 'neutralna', 'smiech', 'smutek', 'usmiech', 'zadziorny', 'zaskoczenie', 'zawstydzenie'],
  };
  const portret = (kto, mina, box) => svg(box, obraz(`portrety/${kto}-${MINY[kto].includes(mina) ? mina : 'neutralna'}`, 0, 0, 144, 168));
  const PORTRET = { giermek: 'zbyszko', dobromir: 'dobromir', dobromir_ranny: 'dobromir', brunon: 'brunon' };

  const _svgFor = C.svgFor;
  C.svgFor = function (ent, mode) {
    const kto = ktoTo(ent);
    if (!kto) return _svgFor.call(this, ent, mode === 'karta' ? 'full' : mode);
    if (mode === 'karta') return karta(kto);
    if (mode === 'portrait' || mode === 'face') {
      if (PORTRET[kto]) return portret(PORTRET[kto], '', '16 8 116 116');
      const [w, h, , [x, y, b]] = POSTAC[kto];
      return svg(`${x} ${y} ${b} ${b}`, obraz('postacie/' + kto, 0, 0, w, h));
    }
    if (kto === 'giermek') return svg('80 30 118 332', giermek(0, 0));
    const [w, h] = POSTAC[kto];
    return svg(`0 0 ${w} ${h}`, obraz('postacie/' + kto, 0, 0, w, h));
  };

  /* Duże popiersie do okna rozmowy C (144×168); null, gdy postać nie ma jeszcze portretów. */
  const ktoMowi = (type, n) => type === -1 ? 'zbyszko' : type === 10 || /^Pan Dobromir/.test(n) ? 'dobromir' : /^Brunon/.test(n) ? 'brunon' : /^Kupiec Wojciech/.test(n) ? 'kupiec_wojciech' : null;
  C.bust = function (type, name, mina) {
    const kto = ktoMowi(type, String(name || ''));
    return kto ? portret(kto, mina, '0 0 144 168') : null;
  };

  const _speaker = C.speaker;
  C.speaker = function (type, name, mina) {
    const n = String(name || '');
    const kto = type === -1 ? 'zbyszko' : type === 10 || /^Pan Dobromir/.test(n) ? 'dobromir' : /^Brunon/.test(n) ? 'brunon' : /^Kupiec Wojciech/.test(n) ? 'kupiec_wojciech' : null;
    return kto ? portret(kto, mina, '0 4 144 144') : _speaker.call(this, type, name);
  };

  /* ── Ikony ekwipunku ──────────────────────────────────────────── */
  // [plik, szer., wys., kadr (domyślnie cały obraz)]
  const UNIKAT = {
    sword_d: ['miecz_dobromira', 147, 113],
    shield_d: ['tarcza_dobromira', 140, 164],
    sztylet_d: ['sztylet_dobromira', 96, 94],
    helm_d: ['helm_dobromira', 146, 154],
    armor_d: ['zbroja_dobromira', 178, 339],
    krzyzyk_d: ['krzyzyk_dobromira', 23, 30],
    kiel78: ['kiel', 16, 16],
    napiersnik: ['zbroja_dobromira', 178, 339],
  };
  const RZECZ = {
    'weapon:short': ['miecz', 53, 199], // miecz i tarcza Arka z design/ui-zlota-kuta/
    'weapon:sword': ['miecz', 53, 199],
    'left:kite': ['tarcza', 94, 131],
    'left:heater': ['tarcza', 94, 131],
    'armor:tunic': ['tunika', 106, 161],
    'armor:leather': ['kaftan', 105, 118],
    'armor:gambeson': ['przeszywanica', 110, 167],
    'helm:hood': ['kaptur', 98, 109],
    'helm:cap': ['kolpak', 49, 37],
    'gloves:work': ['rekawice', 55, 39],
    'boots:shoes': ['portki-trzewiki', 91, 177], // buty razem ze spodniami
    'boots:boots': ['buty-zboja', 92, 178],
  };
  const GRAF = {
    kozuszek: ['kozuszek', 106, 126],
    // v67: rękawice i nogi Dobromira wycina z jego karty tools/grafiki.py
    rekawice_d: ['rekawice_dobromira', 29, 63],
    nogawice_d: ['nogawice_dobromira', 94, 78],
  };
  const _itemSVG = C.itemSVG;
  const danePliku = (it) => it && it.kind === 'gear' && (it.uniq ? UNIKAT[it.uniq] : GRAF[it.graf] || (it.look ? null : RZECZ[it.slot + ':' + it.base]));
  C.itemSVG = function (it, mode) {
    if (it && it.kind === 'mat') return svg('-1 -1 18 18', obraz('eq/mat_' + it.mat, 0, 0, 16, 16), 'mat66');
    if (it && it.kind === 'food' && it.food === 'owies') return svg('-1 -1 18 18', obraz('eq/owies', 0, 0, 16, 16), 'mat66');
    const d = danePliku(it);
    if (!d) return _itemSVG.call(this, it, mode === 'kadr' ? 'tile' : mode);
    const [plik, w, h, kadr] = d;
    const o = obraz('eq/' + plik, 0, 0, w, h);
    // Miecz pionowo (rysunek Dobromira jest ukośny): 'slot' cały, 'kadr' tylko głowica, rękojeść, jelec i początek ostrza.
    if (it.slot === 'weapon' && (mode === 'slot' || mode === 'kadr')) {
      const skos = w > h, W = skos ? 56 : w, H = skos ? 196 : h, x = (w - W) / 2, y = (h - H) / 2, b = H / 2.35;
      return svg(mode === 'slot' ? `${x} ${y} ${W} ${H}` : `${w / 2 - b / 2} ${y} ${b} ${b}`, skos ? `<g transform="rotate(53 ${w / 2} ${h / 2})">${o}</g>` : o, mode === 'kadr' ? 'kadr61' : '');
    }
    return svg(kadr || `0 0 ${w} ${h}`, o);
  };

  /* v67: rzecz w slocie Ekwipunku jak w gablocie (wzór Arka 24.12). Broń leży po skosie: miecze głowicą w prawy górny róg,
   * reszta głowicą obucha, a drugi koniec zanika. Strój pokazuje najważniejszą część i też zanika na brzegu. */
  const OSTRZA = ['dagger', 'great']; // rysowane ostrzem do góry, w slocie odwracamy je rękojeścią do góry
  const DLUGOSC = { club: 142, dagger: 150, hatchet: 160, mace: 172, axe: 172, hammer: 160, maul: 165, mace_g: 172, great: 215, spear: 240, staff: 230 };
  // [kadr, od którego miejsca wysokości zanika, w którą stronę]
  const STROJ = { armor: (w, h) => (h > w * 1.25 ? [`0 0 ${w} ${w * 1.12}`, 0.7, 1] : null), boots: (w, h) => (h > w * 1.25 ? [`0 ${h - w * 1.12} ${w} ${w * 1.12}`, 0.3, -1] : null) };
  function gablota(it) {
    const id = 'z67-' + ++nr, d = danePliku(it), bron = it.slot === 'weapon' || it.slot === 'podreczna';
    const zanik = (x1, y1, x2, y2, od, box) => `<defs><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"><stop offset="${od}" stop-color="white"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" ${box}><rect ${box} fill="url(#${id}g)"/></mask></defs>`;
    if (!bron) {
      const k = d && !d[3] && STROJ[it.slot] && STROJ[it.slot](d[1], d[2]);
      if (!k) return C.itemSVG(it, 'slot');
      const [x, y, w, h] = k[0].split(' ').map(Number), dol = k[2] > 0;
      return svg(k[0], zanik(0, dol ? y : y + h, 0, dol ? y + h : y, dol ? k[1] : 1 - k[1], `x="${x}" y="${y}" width="${w}" height="${h}"`) + `<g mask="url(#${id})">${obraz('eq/' + d[0], 0, 0, d[1], d[2])}</g>`, 'gab67');
    }
    let t, koniec = [4, 96];
    const box = 'x="1" y="-30" width="129" height="129"'; // ostrze kończy się w ramce, głowica może wystawać
    if (d && d[1] >= d[2]) { // obraz już ukośny (Dobromir): tylko odbicie, piksele zostają ostre
      const s = it.slot === 'weapon' ? 1.4 : 1.25;
      if (d[1] > d[2] * 1.2) koniec = [2, 78]; // miecz leży bardziej płasko niż 45°
      t = `<g transform="translate(108 -8) scale(${-s} ${s})">${obraz('eq/' + d[0], 0, 0, d[1], d[2])}</g>`;
    } else if (it.slot === 'podreczna') { // nóż: znaczek 48×48, odwrócony rękojeścią do góry
      t = `<g transform="translate(54 47) scale(2.9) rotate(200) translate(-24 -25)">${C.itemSVG(it, 'slot').replace('<svg ', '<svg x="0" y="0" width="48" height="48" ')}</g>`;
    } else {
      const k = it.uniq || it.base, L = DLUGOSC[k] || 225, W = L * 0.5;
      const w = C.itemSVG(it, 'slot').replace('<svg ', `<svg x="${-W / 2}" y="0" width="${W}" height="${L}" `);
      t = `<g transform="translate(101 -1) rotate(45)">${OSTRZA.includes(k) ? `<g transform="rotate(180 0 ${L / 2})">${w}</g>` : w}</g>`;
    }
    return svg('0 0 100 100', zanik(100, 0, ...koniec, 0.5, box) + `<g mask="url(#${id})">${t}</g>`, 'gab67 bron67');
  }

  // Lalka w Ekwipunku: ubrany giermek, obok oręż z ręki (miecz stoi, tarcza przed nim). Kadr 200×274 z design/ui-zlota-kuta/.
  function lalka() {
    // v62: w prologu Dobromir (po wilkach ranny), miecz i tarczę ma już na obrazie
    if (mistrz()) {
      const kto = ktoTo('hero'), [w0, h0] = POSTAC[kto], h = 264, sz = (w0 * h) / h0;
      return svg('0 0 200 274', obraz('postacie/' + kto, 100 - sz * 0.522, 270 - h, sz, h), 'lal61'); // 0.522 = oś głowy i stóp, tarcza wystaje w lewo
    }
    const q = (S.p && S.p.eq) || {};
    const w = wstaw;
    const dluga = q.weapon && (q.weapon.hands === 2 || q.weapon.base === 'spear' || q.weapon.base === 'staff') ? 215 : 145;
    const x = q.weapon || q.left ? 36 : 47; // 47 = tułów w osi kadru; z orężem obok trochę w lewo, żeby całość była na środku
    return svg('0 0 200 274', w(svg('80 30 118 332', giermek(0, 0)), x, 4, 95, 267) +
      (q.weapon ? w(C.itemSVG(q.weapon, 'slot'), x + 90, 268 - dluga, 48, dluga) : '') +
      (q.left ? w(C.itemSVG(q.left, 'slot'), 116, 176, 70, 94) : ''), 'lal61');
  }

  /* ── Zapisy sprzed v61: nowe nazwy rzeczy ─────────────────────── */
  function nazwy(it) {
    if (!it) return;
    if (it.uniq === 'armor_d' || it.uniq === 'napiersnik') it.name = Items40.UNIQ[it.uniq].name;
    if (it.name === 'Zgrzebna kapota z kapturem') { const k = Wybor60.ZBROJE.find((z) => z.k === 'kozuszek'); it.name = k.name; it.graf = k.graf; it.desc = Wybor60.opis(k); }
  }
  Hooks.wrap('upgradeState33', function (next, st) {
    const r = next(st), p = st && st.p;
    if (p) for (const it of [...Object.values(p.eq || {}), ...(p.bag || []), ...(p.juki || []), ...Object.values(st.maps || {}).flatMap((m) => (m.drops || []).map((d) => d.item))]) nazwy(it);
    return r;
  });

  // Wczytane z góry, żeby ikony i karty nie mrugały przy pierwszym pokazaniu.
  const trzymaj = [];
  addEventListener('load', () => {
    const l = ['tlo_drzewo', ...Object.keys(POSTAC).map((k) => 'postacie/' + k), ...Object.keys(MINY).map((k) => `portrety/${k}-neutralna`), 'giermek/cialo-lysy', 'giermek/wlosy', 'giermek/dlon-przednia', 'giermek/dlon-tylna', 'giermek/portki-trzewiki', 'giermek/tunika'];
    for (const p of l) { const i = new Image(); i.src = IMG + p + '.png'; trzymaj.push(i); }
  });

  window.Grafiki61 = { ktoTo, warstwy, lalka, gablota, MINY };
})();
