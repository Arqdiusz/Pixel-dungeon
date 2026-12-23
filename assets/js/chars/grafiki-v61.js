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
    return BRON[t.name] ? ZBOJ[ent.bron || BRON[t.name]] || null : null;
  }

  /* ── Giermek z warstw ─────────────────────────────────────────── */
  const GW = 295, GH = 394, G_X = 93, G_STOPY = 358; // lewy brzeg i podeszwy w kadrze warstw
  const TORS = { tunic: 'tunika', shirt: 'tunika', leather: 'kaftan', gambeson: 'przeszywanica', mail: 'przeszywanica', plate: 'przeszywanica' };
  const BUTY = { boots: 'buty-zboja', riding: 'buty-zboja', fur: 'buty-zboja', steel: 'buty-zboja' };
  const GLOWA = { hood: 'kaptur', cap: 'kolpak' };
  function warstwy(q) {
    const l = ['cialo-lysy'], g = q.helm && !q.helm.uniq && GLOWA[q.helm.base];
    if (q.boots || q.pants) l.push((q.boots && BUTY[q.boots.base]) || 'portki-trzewiki');
    if (q.armor) l.push(q.armor.graf || TORS[q.armor.base] || 'przeszywanica');
    l.push('dlon-tylna', 'dlon-przednia');
    if (g) l.push('glowa-' + g, 'wlosy-' + g);
    else l.push('wlosy');
    return l;
  }
  const giermek = (x, y) => warstwy((S && S.p && S.p.eq) || {}).map((n) => obraz('giermek/' + n, x, y, GW, GH)).join('');

  function karta(kto) {
    const W = 270, H = 480, grunt = H - 6;
    let t = obraz('tlo_drzewo', 0, 0, W, H, 'tlo61');
    if (kto === 'giermek') {
      const q = S.p.eq || {};
      if (q.weapon && q.weapon.uniq === 'sword_d' && q.left && q.left.uniq === 'shield_d') t += obraz('eq/drzewo_orez_dobromira', 0, 0, W, H);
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
    napiersnik: ['zbroja_dobromira', 178, 339],
  };
  const RZECZ = {
    'armor:tunic': ['tunika', 106, 161],
    'armor:leather': ['kaftan', 105, 118],
    'armor:gambeson': ['przeszywanica', 110, 167],
    'helm:hood': ['kaptur', 98, 109],
    'helm:cap': ['kolpak', 49, 37],
    'pants:worn': ['portki-trzewiki', 91, 177, '0 0 91 132'],
    'boots:shoes': ['portki-trzewiki', 91, 177, '0 126 91 51'],
    'boots:boots': ['buty-zboja', 92, 178, '0 104 92 74'],
  };
  const GRAF = { kozuszek: ['kozuszek', 106, 126] };
  const _itemSVG = C.itemSVG;
  C.itemSVG = function (it, mode) {
    const d = it && it.kind === 'gear' && (it.uniq ? UNIKAT[it.uniq] : GRAF[it.graf] || RZECZ[it.slot + ':' + it.base]);
    if (!d) return _itemSVG.call(this, it, mode);
    const [plik, w, h, kadr] = d;
    const o = obraz('eq/' + plik, 0, 0, w, h);
    // Miecz jest narysowany ukośnie; w wysokiej ramce broni stoi pionowo.
    if (it.slot === 'weapon' && mode === 'slot') return svg(`${w / 2 - 28} ${h / 2 - 98} 56 196`, `<g transform="rotate(53 ${w / 2} ${h / 2})">${o}</g>`);
    return svg(kadr || `0 0 ${w} ${h}`, o);
  };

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

  window.Grafiki61 = { ktoTo, warstwy, MINY };
})();
