/* Kadry (przerywniki) v6 — „Noc u Bogny”, narysowane od nowa z modeli edytora postaci.
 * Postacie to figure() z silnika gry (chars-kadry.js = chars-edytor.js + widok z tyłu eq._tyl, dłonie bez palców),
 * z ustawieniami Bogny i Giermka od Arka (10.12): te same proporcje pół-chibi, twarze, włosy i stroje co w edytorze.
 * Cienie na ścianie: Sylwetki (sylwetki.js) w proporcjach tych samych modeli, z profilem twarzy.
 * Dwie wersje: wektor i piksele (rysunek zmniejszony do PX×PX). Kolory: zmienne --kd-… (kadry.css), t = klatka świecy (0–3). */
window.Kadry = (() => {
  const PX = 144, C39 = window.Chars39;
  const css = getComputedStyle(document.documentElement), KC = {};
  const K = n => KC[n] || (KC[n] = css.getPropertyValue(n.startsWith('--') ? n : '--kd-' + n).trim() || '#f0f');
  const I = () => K('tusz');

  /* --- prymitywy SVG --- */
  const o = (f, w = 1.2) => `fill="${K(f)}" stroke="${I()}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;
  const ln = (op = .4, w = 1, c = 'tusz') => `fill="none" stroke="${K(c)}" stroke-opacity="${op}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`;
  const fl = (f, op = 1) => `fill="${K(f)}"${op < 1 ? ` fill-opacity="${op}"` : ''}`;
  const P = (d, a) => `<path ${a} d="${d}"/>`;
  const E = (cx, cy, rx, ry, a) => `<ellipse ${a} cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}"/>`;
  const RR = (x, y, w, h, r, a) => `<rect ${a} x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}"/>`;
  // palec / kończyna z konturem: dwie linie z zaokrąglonym końcem
  const kaps = (x1, y1, x2, y2, r, f) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${I()}" stroke-width="${2 * r + 2.2}" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${K(f)}" stroke-width="${2 * r}" stroke-linecap="round"/>`;
  // odbicie ścieżki w poziomie względem x = c (ścieżki tylko z par współrzędnych: M L C Q Z)
  const mx = (d, c = 100) => { let i = 0; return d.replace(/-?\d+(\.\d+)?/g, v => (i++ % 2 ? v : String(+(2 * c - v).toFixed(2)))); };
  const mig = t => [0, 2, -1, 1][t % 4];
  let defs, uid = 0, pre = 'k_';
  const blask = (cx, cy, r, t, a = .5) => {
    const id = pre + 'bl' + (uid++);
    defs.push(`<radialGradient id="${id}"><stop offset="0" stop-color="${K('blask2')}" stop-opacity="${a}"/><stop offset=".45" stop-color="${K('blask')}" stop-opacity="${a * .45}"/><stop offset="1" stop-color="${K('blask')}" stop-opacity="0"/></radialGradient>`);
    return `<circle fill="url(#${id})" cx="${cx}" cy="${cy}" r="${r + mig(t) * 2}"/>`;
  };
  const cienDol = (y0, y1, a = .5) => { const id = pre + 'cd' + (uid++); defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity="${a}"/></linearGradient>`); return `<rect fill="url(#${id})" x="-10" y="${y0}" width="220" height="${y1 - y0}"/>`; };
  const cienBok = (x0, x1, a = .5) => { const id = pre + 'cb' + (uid++); defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${K('b-cien')}" stop-opacity="0"/><stop offset="1" stop-color="${K('b-cien')}" stop-opacity="${a}"/></linearGradient>`); return `<rect fill="url(#${id})" x="${x0}" y="-10" width="${x1 - x0}" height="230"/><rect fill="${K('b-cien')}" fill-opacity="${a}" x="${x1}" y="-10" width="${220 - x1}" height="230"/>`; };
  const clip = (d) => { const id = pre + 'cl' + (uid++); defs.push(`<clipPath id="${id}"><path d="${d}"/></clipPath>`); return id; };
  const swieca = (x, y, h, t, zgaszona) => {
    const f = mig(t);
    let s = E(x, y + h, 9, 3, o('zelazo')) + RR(x - 4, y, 8, h, 2, o('wosk')) + P(`M${x + 1.5} ${y + 2}L${x + 1.5} ${y + h - 2}`, ln(.25, 2, 'wosk-c'));
    s += P(`M${x} ${y}L${x} ${y - 3}`, ln(1, 1.2));
    if (!zgaszona) s += P(`M${x} ${y - 1}C${x - 4} ${y - 5} ${x - 2} ${y - 11 - f} ${x} ${y - 14 - f}C${x + 2} ${y - 11 - f} ${x + 4} ${y - 5} ${x} ${y - 1}Z`, fl('plomien')) + P(`M${x} ${y - 2}C${x - 2} ${y - 5} ${x - 1} ${y - 8 - f} ${x} ${y - 10 - f}C${x + 1} ${y - 8 - f} ${x + 2} ${y - 5} ${x} ${y - 2}Z`, fl('plomien2'));
    return s;
  };
  const sciana = () => {
    let s = `<rect ${fl('sciana-deska2')} width="200" height="200"/>`;
    for (let x = -4, i = 0; x < 200; x += 23, i++) s += RR(x + 1, -4, 21, 210, 3, fl(i % 2 ? 'sciana-deska' : 'sciana1'));
    return s + E(40, 70, 2.5, 4, fl('sciana-deska2')) + E(156, 120, 2, 3.5, fl('sciana-deska2'));
  };

  const glowa = (F, Lk, eq, cx, cy, s, rot = 0) => {
    const tr = `translate(${cx - 100 * s} ${cy - 52 * s}) scale(${s})` + (rot ? ` rotate(${rot} 100 52)` : '');
    return { tyl: `<g transform="${tr}">${C39.hairBack({ ...F, back: true }, Lk, eq)}</g>`, przod: `<g transform="${tr}">${C39.face(F, Lk, eq)}</g>` };
  };
  const bez = svg => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>\s*$/, '');
  // sylwetka jednolitym kolorem (cień, postać pod światło) z zachowaniem kształtu
  const filtr = (kol) => { const id = pre + 'sy' + (uid++); defs.push(`<filter id="${id}" x="-20%" y="-20%" width="140%" height="140%"><feFlood flood-color="${K(kol)}"/><feComposite in2="SourceAlpha" operator="in"/></filter>`); return id; };

  /* --- modele z edytora postaci (ustawienia od Arka, 10.12); kolory jako zmienne --kd-… --- */
  const BOGNA = () => ({ name: 'Bogna',
    body: { ct: 100, hy: 186, wy: .555, hipHigh: true, lw: 15, arm: 13, fr: 8.2, hs: 1.03, nk: 8.9, h: .93, fem: true, v2: true, sw: 30, w: 18, belly: 0, sh: 26, ch: 33, wa: 25, hp: 34, bsz: 1, btpl: 'kule', tum: 7.1, udo: 1.04, lgap: 1.5, kolX: 2.2, nw: .81, tusza: .02, bgap: 4.2, btilt: -18, blift: 2.7, basz: -.01, bsx: .97, bsy: 1.17, bdy: 1.4 },
    face: { hw: 14.6, hh: 21.1, jaw: 7, eyes: 'mruz', mruz: .75, eyeCol: K('b-oczy'), brow: -.6, browShape: 'arch', browW: 2.73, mouth: 'lips', lipCol: K('usta'), nose: 'n_long', ears: .74, extras: ['kurze', 'cheekbones', 'freckles', 'blush', 'dimples', 'cleft'],
      tf: { oczy: { d: -.2, y: -.3, s: 1.04, sx: .97, sy: 1.07, r: -17, o: 4 }, brwi: { sx: .84, sy: 1.45, r: -3, o: -8, d: -.2, y: 2.2 }, nos: { x: -.6, s: .53, y: 2.6 }, usta: { s: 1.02, sx: .86, sy: 1.52, r: -7, o: -4, x: -1.2, y: .7 }, uszy: { sx: .73 }, policzki: { d: -3.8, y: -.7, s: .97 }, nakrycie: { x: -.4, sx: .85, s: .85, y: 4.5, sy: 1.06 } },
      fem: true, jawShape: 'square', chin: .21, jawW: .79, browArch: 0, browUp: -1.7 },
    look: { skin: K('b-skora'), hair: K('b-wlosy'), style: 'bun', beard: null, siwy: .11 },
    pose: { rA: 6, rL: .97, lA: 11, lL: 1.03, barkX: 2.5, barkY: .4, legX: .3, gx: -.4, gy: -.1, gr: -5, gs: .95 } });
  // Giermek według aktualnych ustawień Arka z edytora (10.12, 18:34)
  const GIERMEK = () => ({ name: 'Giermek',
    body: { sw: 35, w: 20, belly: 2.5, ct: 102, hy: 180, lw: 15.5, arm: 18, fr: 13.9, hs: 1.05, nk: 8, h: 1.06, nw: 1.14, tusza: .38, pec: 1.49, pecY: 0, klG: 1.1, mies: .81, ledz: .32, brzY: .24, brzOp: .14, pos: 1.76, obrys: 2.8, posY: .53, posOp: .51, lydY: .35, kost: 1.33 },
    face: { hw: 16.3, hh: 22, jaw: 0, jawW: .8, jawShape: 'square', chin: .4, eyes: 'hero', brow: -.15, browW: 2.5, browArch: 1.6, mouth: 'halfsmile', nose: 'n_roman', ears: 1, extras: ['freckles', 'cleft'], tf: {} },
    look: { skin: K('g-skora'), hair: K('g-wlosy'), style: 'short', beard: 'jawline' },
    pose: { barkX: -2.9, barkY: -.4 },
    profil: { tulow: .83, plecy: 2.21, unies: 0, stopa: 1.2, glowaX: .6, pochyl: 1 } });
  const zm = (C, look = {}, pose = {}, face = {}) => ({ ...C, look: { ...C.look, ...look }, pose: { ...C.pose, ...pose }, face: { ...C.face, ...face } });
  // pełniejsze biodra i pośladki dojrzałej kobiety (prośba Arka 10.12): do kadrów nago tyłem i do cieni
  const pelna = C => ({ ...C, body: { ...C.body, hp: C.body.hp + 5, udo: (C.body.udo || 1) + .1, lgap: 0 } });
  const EQ = {
    suknia: () => ({ helm: 'kerchief', kerch: K('len'), armor: 'dress', col: K('suknia'), bodice: K('gorset'), sash: K('pas'), apron: true, apronCol: K('len'), keys: K('zelazo-j'), pants: 'leather', boots: 'lapcie', weapon: 'none', left: 'none' }),
    koszula: () => ({ helm: 'none', armor: 'shift', col: K('len'), pants: 'linen', boots: 'bose', weapon: 'none', left: 'none' }),
    kukla: () => ({ helm: 'none', armor: 'kukla', pants: 'linen', boots: 'bose', weapon: 'none', left: 'none' }),
    giermek: () => ({ helm: 'none', armor: 'tunic', col: K('g-tunika'), pants: 'worn', boots: 'lapcie', weapon: 'none', left: 'none' }),
  };
  // postać z silnika gry: stopy (środek) w (x, y) kadru, skala s (wzrost Giermka ≈ 264 × s)
  const fig = (C, eq, x, y, s, a = '') => `<g ${a} transform="translate(${x} ${y}) scale(${s}) translate(-100 -272)">${bez(C39.figure(C, eq))}</g>`;
  // geometria głowy i biustu w układzie figure() (do włosów na piersiach i dłoni)
  const geo = C => { const B = C.body, F = C.face, ct = B.ct + 14, hy = B.hy + 14, hs = B.hs * 1.45, hc = ct - B.nk * .5 - (F.hh + 1) * hs; return { ct, hy, hs, hc, bh: hy - ct, k: B.h || 1 }; };
  // pukle rozpuszczonych włosów spadające z ramion na piersi (zakrywają cały biust)
  const pukle = (C, kol) => {
    const g = geo(C), cx = 100, hw = C.face.hw * g.hs, y0 = g.hc + C.face.hh * g.hs * .9, y1 = g.ct + g.bh * .52, wb = C.body.ch * .95 + 3, nk = 7 * g.hs * (C.body.nw || 1);
    const lok = k => `M${cx + k * (nk + 1)} ${y0}C${cx + k * (hw * .7)} ${y0 - 3} ${cx + k * (hw + 2)} ${y0 - 2} ${cx + k * (hw + 4)} ${y0 + 2}C${cx + k * (C.body.sh + 4)} ${g.ct + 2} ${cx + k * (wb + 5)} ${g.ct + 10} ${cx + k * (wb + 5)} ${g.ct + g.bh * .24}`
      + `C${cx + k * (wb + 5)} ${g.ct + g.bh * .36} ${cx + k * (wb + 1)} ${y1 - 2} ${cx + k * (wb - 5)} ${y1 + 6}C${cx + k * (wb - 11)} ${y1 + 12} ${cx + k * 8} ${y1 + 8} ${cx + k * 2.5} ${y1 - 1}`
      + `C${cx + k * 1} ${g.ct + g.bh * .3} ${cx + k * 2} ${g.ct + 6} ${cx + k * (nk + 1)} ${y0}Z`;
    const pas = k => `M${cx + k * (hw + 2)} ${y0 + 4}C${cx + k * (wb + 1)} ${g.ct + 10} ${cx + k * (wb)} ${g.ct + g.bh * .32} ${cx + k * (wb - 9)} ${y1 + 2}M${cx + k * (nk + 4)} ${y0 + 6}C${cx + k * 8} ${g.ct + g.bh * .2} ${cx + k * 10} ${y1 - 8} ${cx + k * 9} ${y1 + 2}`;
    return [-1, 1].map(k => `<path fill="${kol}" stroke="${I()}" stroke-width="2" stroke-linejoin="round" vector-effect="non-scaling-stroke" d="${lok(k)}"/><path fill="none" stroke="#000" stroke-opacity=".22" stroke-width="1.2" vector-effect="non-scaling-stroke" d="${pas(k)}"/>`).join('');
  };
  // koszula zsunięta i zebrana na biodrach (zakrywa biodra i krocze)
  const koszulaNaBiodrach = C => {
    const g = geo(C), B = C.body, cx = 100, wY = g.ct + g.bh * (B.wy || .52), w = B.hp + 9;
    return `<path ${o('len', 2)} vector-effect="non-scaling-stroke" d="M${cx - B.wa - 6} ${wY - 4}C${cx - w} ${wY + 4} ${cx - w - 4} ${g.hy + 6} ${cx - w + 2} ${g.hy + 24}Q${cx} ${g.hy + 32} ${cx + w - 2} ${g.hy + 24}C${cx + w + 4} ${g.hy + 6} ${cx + w} ${wY + 4} ${cx + B.wa + 6} ${wY - 4}Q${cx} ${wY + 4} ${cx - B.wa - 6} ${wY - 4}Z"/>`
      + `<path fill="none" stroke="#000" stroke-opacity=".2" stroke-width="1.3" vector-effect="non-scaling-stroke" d="M${cx - w + 8} ${wY + 8}Q${cx} ${wY + 16} ${cx + w - 8} ${wY + 8}M${cx - w + 4} ${g.hy - 4}Q${cx} ${g.hy + 4} ${cx + w - 4} ${g.hy - 4}M${cx - 14} ${wY + 18}L${cx - 18} ${g.hy + 22}M${cx + 12} ${wY + 18}L${cx + 16} ${g.hy + 22}"/>`;
  };
  // dłoń z silnika (kulka z kciukiem, bez palców) i rękaw/przedramię jako obły walec z konturem
  const dlon = (x, y, r, skin, side, mode = 'open') => `<g transform="translate(${x} ${y}) scale(${r / 10}) translate(${-x} ${-y})">${C39.hand(x, y, 10, skin, side, mode)}</g>`;
  const walec = (x1, y1, x2, y2, w, kol) => kaps(x1, y1, x2, y2, w / 2, kol);
  // Giermek z tyłu jako ciemna sylwetka na pierwszym planie (ujęcie zza jego ramienia)
  const giermekZTylu = (x, y, s) => { const f = filtr('sylweta'); return `<g filter="url(#${f})">${fig(GIERMEK(), { ...EQ.giermek(), _tyl: 1 }, x, y, s)}</g>`; };

  // dłoń Bogny: 0 = zbliża się nad stołem (cień pod nią), 1 = splecione, kciuk Giermka na jej dłoni
  const dlonBogny = (t, chwyt) => {
    const kost = (x, y) => E(x - 10, y - 6, 3.4, 2.4, fl('kostki', .75)) + E(x - 4, y - 12, 3.4, 2.4, fl('kostki', .75)) + E(x + 3, y - 14, 3, 2.2, fl('kostki', .6));
    if (!chwyt) return E(120, 150, 16, 5, fl('cien-cialo', .35)) + walec(214, 98, 152, 120, 28, 'suknia') + E(156, 118, 7, 15, o('len')) + dlon(126, 126, 19, K('b-skora'), 1) + kost(126, 126);
    return walec(214, 108, 142, 136, 28, 'suknia') + E(146, 134, 7, 15, o('len')) + dlon(110, 144, 19, K('b-skora'), 1) + kost(110, 144)
      + `<ellipse transform="rotate(-30 99 139)" cx="99" cy="139" rx="8" ry="4.4" fill="${K('g-skora')}" stroke="${I()}" stroke-width=".55"/>`;
  };
  /* --- kadry: każda funkcja zwraca treść SVG 200×200 --- */
  const S = {
    dlon(t) { // 1: dłoń Bogny na dłoni Giermka (dłonie jak w grze: kulki z kciukiem)
      let s = sciana() + `<rect ${o('drewno')} x="-5" y="96" width="210" height="110"/>` + `<rect ${fl('drewno-j')} x="-5" y="97" width="210" height="4"/>`;
      s += P('M-5 128C60 126 140 130 205 127M-5 162C70 160 130 165 205 161', ln(.3, 1));
      s += P('M22 97L22 70C22 64 26 62 28 59L28 47L35 47L35 59C37 62 41 64 41 70L41 97Z', o('butelka')) + RR(27, 42, 9, 6, 1.5, o('korek')) + P('M26 70L26 92', ln(.5, 2, 'butelka-j'));
      s += P('M74 78C82 78 82 92 74 92', `fill="none" stroke="${I()}" stroke-width="4.4"`) + P('M74 78C82 78 82 92 74 92', `fill="none" stroke="${K('glina')}" stroke-width="2.2"`) + RR(52, 72, 22, 26, 4, o('glina')) + E(63, 73, 11, 2.5, o('glina-c'));
      s += RR(126, 78, 18, 21, 3.5, o('glina')) + E(135, 79, 9, 2, o('glina-c'));
      s += swieca(170, 62, 34, t) + blask(170, 54, 84, t);
      s += walec(-14, 196, 66, 158, 34, 'g-tunika') + dlon(86, 152, 22, K('g-skora'), -1) + '<!--bogna-->';
      return s + dlonBogny(t, 0);
    },
    dlon2(t) { // 1, druga kwestia: Giermek odwraca dłoń i chwyta jej dłoń
      return S.dlon(t).replace(/<!--bogna-->[\s\S]*$/, '') + dlonBogny(t, 1);
    },
    klucz(t) { // 2: Giermek przekręca klucz
      let s = `<rect ${fl('drewno3')} width="200" height="200"/>`;
      for (let x = -6, i = 0; x < 200; x += 28, i++) s += RR(x + 1, -4, 26, 210, 3, o(i % 2 ? 'drewno2' : 'drewno', 1));
      for (const y of [36, 158]) { s += RR(-6, y, 212, 9, 2, o('zelazo')); for (let x = 12; x < 200; x += 34) s += `<circle ${o('zelazo-j', .8)} cx="${x}" cy="${y + 4.5}" r="2"/>`; }
      s += blask(-10, 104, 150, t, .45);
      s += RR(120, 80, 42, 56, 5, o('zelazo')) + [[126, 86], [156, 86], [126, 130], [156, 130]].map(([x, y]) => `<circle ${o('zelazo-j', .8)} cx="${x}" cy="${y}" r="2"/>`).join('');
      s += `<circle ${fl('czern')} cx="141" cy="102" r="4"/>` + P('M139 102L137 116L145 116L143 102Z', fl('czern'));
      s += RR(96, 103, 42, 6, 2, o('zelazo-j')) + `<circle ${o('zelazo-j')} cx="94" cy="106" r="10"/><circle ${o('drewno2')} cx="94" cy="106" r="4.5"/>`;
      s += walec(-20, 214, 60, 136, 36, 'g-tunika') + dlon(86, 110, 22, K('g-skora'), 1, 'fist');
      return s;
    },
    chusta(t) { // 3: Bogna tyłem, ubrana, zdejmuje chustę
      let s = sciana() + RR(-5, -5, 210, 14, 2, o('drewno3')) + RR(14, 112, 44, 5, 2, o('drewno2')) + swieca(34, 84, 28, t) + blask(34, 80, 100, t);
      s += fig(zm(BOGNA(), {}, { rA: 150, rL: .78, lA: 150, lL: .78 }), { ...EQ.suknia(), _tyl: 1 }, 112, 282, 1.12);
      return s;
    },
    suknia(t) { return wKoszuli(t, false); },   // 4A: suknia opadła, Bogna tyłem w koszuli
    halka(t) { return wKoszuli(t, true); },     // 4B: to samo pod światło
    koszula(t) { return przodem(t, 'koszula'); }, // 5: przodem, kok, koszula zsunięta z ramienia
    piersi(t) { return przodem(t, 'piersi'); },   // 6A: koszula zsunięta na biodra, piersi kryją włosy
    zaslona(t) { // 6B: cień na płótnie
      let s = sciana() + RR(6, 10, 188, 6, 2, o('drewno2'));
      s += RR(16, 14, 168, 196, 0, o('len-c')) + blask(124, 100, 96, t, .75);
      for (let x = 30; x < 184; x += 20) s += P(`M${x} 16C${x - 2} 80 ${x + 2} 140 ${x} 210`, ln(.18, 3, 'len-d'));
      for (let x = 24; x < 184; x += 32) s += `<circle ${o('zelazo', 1)} cx="${x}" cy="13" r="4"/>`;
      // cień Bogny z profilu edytora, twarzą w lewo (ku Giermkowi); koszula zebrana na biodrach
      const ona = profil(BOGNA_P(), { x: 124, y: 204, s: .6, lewo: 1, reka: 8 }), D = ona.m.D, yb = ona.m.yH - 8, pF = ona.pk([100 + D.Fh * 1.25, yb]), pB = ona.pk([100 - D.Bh * 1.35, yb]), bi = [(pF[0] + pB[0]) / 2 + 2, (pF[1] + pB[1]) / 2], w = 31 * ona.s;
      const zebr = `<ellipse cx="${bi[0].toFixed(1)}" cy="${bi[1].toFixed(1)}" rx="${(w * 1.42).toFixed(1)}" ry="${(w * .32).toFixed(1)}"/><ellipse cx="${(bi[0] - w * .55).toFixed(1)}" cy="${(bi[1] + 2).toFixed(1)}" rx="${(w * .7).toFixed(1)}" ry="${(w * .28).toFixed(1)}"/>`;
      const f = filtr('cien-mocny');
      s += `<g opacity=".62"><g filter="url(#${f})">${ona.g}${zebr}</g></g>`;
      s += P('M30 14L54 14C56 30 54 46 56 58L50 62L46 54L40 64L34 56L28 60C30 46 28 30 30 14Z', o('suknia')) + P('M36 16L36 56', ln(.7, 4, 'gorset'));
      return s + giermekZTylu(4, 330, 1.05);
    },
    plecy(t) { // 7: zrzuca koszulę, tyłem, w świetle świecy z lewej; dół ciała w cieniu
      let s = sciana() + RR(164, -5, 14, 210, 3, o('drewno3')) + RR(156, 132, 60, 80, 6, o('len-d')) + P('M156 150C176 146 196 148 214 146', ln(.3, 1));
      s += RR(10, 128, 34, 6, 2, o('drewno2')) + P('M14 134L12 210M40 134L42 210', ln(.9, 4, 'drewno3')) + swieca(27, 100, 28, t) + blask(27, 94, 110, t, .55);
      const C = pelna(zm(BOGNA(), { style: 'long' }, { lA: 4 }));
      s += fig(C, { ...EQ.kukla(), _tyl: 1 }, 100, 230, .9);
      // koszula wypuszczana z dłoni (po prawej)
      s += P('M134 166C142 170 146 184 144 198C142 206 146 212 148 216L122 216C126 208 128 198 128 188C128 178 128 170 134 166Z', o('len')) + P('M134 176C136 190 134 204 138 214M140 178C142 192 140 204 143 214', ln(.25, 1));
      return s + cienDol(176, 204, .62) + cienBok(150, 200, .25);
    },
    cienie(t) { return scenaCieni(t, 'pocalunek'); },  // 8: pocałunek
    prowadzi(t) { return scenaCieni(t, 'prowadzi'); }, // 9: prowadzi za rękę do łóżka
    koszula2(t) { return przodem(t, 'koszula2'); }, // 5, druga kwestia: koszula zsunięta niżej
    poslanie(t) { return scenaCieni(t, 'poslanie'); },  // 10: na posłaniu
    gasnie(t) {
      let s = `<rect ${fl('czern')} width="200" height="200"/>` + blask(100, 96, 34, 0, .12);
      s += RR(84, 104, 32, 110, 4, o('wosk-c')) + P('M86 104C86 112 90 116 90 124C90 128 94 128 94 122C94 114 96 110 98 104Z', fl('wosk')) + E(100, 104, 16, 3, o('wosk'));
      s += P('M100 103L100 94', ln(1, 1.6)) + `<circle ${fl(t % 2 ? 'zar' : 'kostki')} cx="100" cy="93.5" r="1.4"/>`;
      s += P('M100 92C96 84 104 76 100 68C96 60 104 52 100 44C96 36 104 28 100 18', `fill="none" stroke="${K('dym')}" stroke-opacity=".7" stroke-width="2" stroke-linecap="round" stroke-dasharray="10 6" stroke-dashoffset="${t * 6}"`);
      return s;
    },
    dlonie(t) { // 12: splecione dłonie na pościeli o świcie
      let s = `<rect ${fl('swit-len')} width="200" height="200"/>`;
      for (const d of ['M-5 40C40 52 90 30 140 50C170 62 190 50 205 56', 'M-5 120C30 108 70 132 110 118C150 104 180 128 205 118', 'M20 200C40 170 60 160 90 166', 'M140 0C150 30 170 40 205 36']) s += P(d, ln(.35, 2.2, 'swit-len-c'));
      s += walec(-20, 176, 74, 140, 26, 'swit-skora-c') + walec(220, 74, 128, 108, 22, 'swit-skora');
      s += dlon(90, 134, 22, K('swit-skora-c'), -1) + dlon(114, 116, 20, K('swit-skora'), 1);
      return s + `<rect fill="${K('swit-niebo')}" fill-opacity=".12" width="200" height="200"/>`;
    },
    swit(t) { // 13: Giermek śpi, Bogna w koszuli tyłem na brzegu łóżka zaplata warkocz
      let s = `<rect ${fl('swit-sciana')} width="200" height="200"/>`;
      for (let x = -4, i = 0; x < 200; x += 23, i++) s += RR(x + 1, -4, 21, 210, 3, fl(i % 2 ? 'swit-sciana2' : 'swit-sciana'));
      s += RR(22, 18, 56, 46, 3, o('swit-niebo')) + RR(22, 18, 56, 16, 3, fl('swit-niebo2')) + P('M50 18L50 64M22 41L78 41', `fill="none" stroke="${K('swit-drewno')}" stroke-width="4"`) + RR(20, 16, 60, 50, 3, `fill="none" stroke="${I()}" stroke-width="1.2"`);
      s += P('M30 66L60 176L140 176L84 66Z', `fill="${K('swit-niebo2')}" fill-opacity=".1"`);
      s += RR(-6, 128, 212, 40, 6, o('swit-len')) + RR(-6, 164, 212, 50, 3, o('swit-drewno'));
      s += E(166, 126, 34, 11, o('swit-len'));
      const G = GIERMEK(), gh = glowa({ ...G.face, eyes: 'sen', mouth: 'flat' }, { ...G.look, skin: K('swit-skora') }, { helm: 'none' }, 168, 106, .95, 90);
      s += gh.przod;
      s += P('M106 132C116 120 130 116 142 112C148 110 152 112 154 118C156 124 158 128 164 132C178 134 192 132 206 134L206 166L106 166C102 154 102 142 106 132Z', o('swit-pierzyna')) + [130, 146, 162, 178, 194].map(x => P(`M${x} 126L${x - 2} 166`, ln(.7, 3, 'swit-pas'))).join('');
      // Bogna: tyłem, w koszuli, ręce przy warkoczu; dół ciała za brzegiem łóżka
      const C = zm(BOGNA(), { style: 'braid', skin: K('swit-skora'), hair: K('swit-wlosy') }, { rA: 160, rL: .62, lA: 160, lL: .62 });
      s += fig(C, { ...EQ.koszula(), col: K('swit-len'), _tyl: 1 }, 64, 236, .82);
      const g = geo(C); let w = '';
      for (let i = 0; i < 6; i++) w += E(64 + (i % 2 ? 1 : -1), 236 - (272 - (g.hc + 30 * g.hs + i * 8)) * .82 * g.k, 4.6, 4, o('swit-wlosy', 1));
      s += w + RR(-6, 166, 120, 50, 3, o('swit-drewno'));
      return s + `<rect fill="${K('swit-niebo')}" fill-opacity=".08" width="200" height="200"/>`;
    },
  };

  /* --- cienie na ścianie z modeli (Sylwetki): proporcje pół-chibi z edytora, profile z ustawień twarzy --- */
  const SY = window.Sylwetki;
  // ludzkie proporcje (nie pół-chibi): cechy z modeli, sylwetka Bogny wysmuklona
  const mBogna = () => SY.model(C39.prepC(pelna(zm(BOGNA(), { style: 'long' }))), 0, 1), mGiermek = () => SY.model(GIERMEK(), 1, 1);
  const NOGI_ONA = [[[-3, -46], [-2, -4]], [[5, -46], [6, -4]]], NOGI_ON = [[[-3, -48], [-3, -4]], [[6, -48], [8, -4]]];
  // ustawia jego głowę tak, by usta spotkały się z jej ustami (szuka pochylenia głowy, potem x)
  const doUst = (mb, ona, mg, on) => {
    const u = SY.wGlowie(mb, ona, mb.prof.usta);
    let best = 1e9;
    for (let r = 6; r >= -30; r -= 1) { const q = SY.wGlowie(mg, { ...on, x: 0, glowaRot: r }, mg.prof.usta), e = Math.abs(q[1] - u[1]); if (e < best) { best = e; on.glowaRot = r; } }
    const q = SY.wGlowie(mg, { ...on, x: 0 }, mg.prof.usta); on.x = u[0] - q[0] - .6;
  };
  /* --- cienie z widoku profilu edytora postaci (Cialo.side): proporcje modeli, gładkie obrysy --- */
  // Bogna według ustawień Arka z edytora (edytor/postacie/bogna-arek.json, 10.12), włosy rozpuszczone
  const BOGNA_P = () => ({ name: 'Bogna',
    body: { ct: 88, hy: 183, wy: .365, hipHigh: true, lw: 16, arm: 13, fr: 7.2, hs: 1.01, nk: 5.8, h: .92, fem: true, v2: true, sw: 30, w: 18, belly: 0, sh: 21.5, ch: 17.5, wa: 18.5, hp: 28.5, bsz: .78, btpl: 'rozchylone', tusza: .24, mies: 0, obrys: 1.9, klG: .86, ledz: .97, tum: 2.6, brzY: .39, brzOp: .77, pos: 1.74, posY: .59, posOp: .83, bgap: 1.1, btilt: -2, blift: 8.6, bdx: 1.4, bsy: 1.3, basz: .03, bsx: 1.21, bdy: 2, pec: 1.1, pecY: .22, lgap: 0, udo: .9, udoP: .83, kol: 1, kolX: 1, lyd: .94, lydY: .34, kost: .86, nw: .85 },
    face: { hw: 16.4, hh: 20.6, jaw: .6, eyes: 'mruz', mruz: .75, eyeCol: K('b-oczy'), brow: -.1, browShape: 'arch', browW: 1.6, mouth: 'lips', lipCol: K('usta'), nose: 'n_greek', ears: .95, extras: ['kurze', 'cheekbones'], fem: true, tf: {} },
    look: { skin: K('b-skora'), hair: K('b-wlosy'), style: 'long', beard: null },
    pose: { barkX: -2.6, barkY: -8, legX: .7 },
    profil: { tulow: .91, plecy: 1.9, reka: 13, biust: 1.42, bOpad: .5, bSzczyt: -.25, bGora: -.24, bDol: -.03, krok: 0, stopa: .73 } });
  const GLOWA_CIEN = .85;  // głowa w cieniu nieco mniejsza niż w pół-chibi, żeby sylwetka była bardziej ludzka
  const doCienia = C => ({ ...C, body: { ...C.body, hs: C.body.hs * GLOWA_CIEN } });
  // o: {x, y (stopy), s, lewo (twarzą w lewo), krok, reka (kąt bliższej ręki, + w przód), pochyl, rot (obrót całości)}
  const profil = (C0, o) => {
    const C = { ...doCienia(C0), profil: { ...(C0.profil || {}), lewo: !!o.lewo, krok: o.krok || 0, reka: o.reka ?? (C0.profil || {}).reka ?? 0, pochyl: o.pochyl || 0 } };
    const svg = bez(window.Cialo.side(C, { armor: 'kukla' })).replace(/<ellipse fill="#000" opacity="\.25"[^>]*\/>/, '');
    const m = window.Cialo.model(C), h = C.body.h || 1, HW2 = Math.max(m.F.hw, m.F.hh * .9) * m.hs, HH = m.F.hh * m.hs;
    // zgięcie w biodrach: górna połowa obrócona wokół bioder (w przód o o.zgiecie stopni)
    const hipY = 272 + (m.yH - 4 - 272) * h, zg = (o.zgiecie || 0) * (o.lewo ? -1 : 1), id = pre + 'zg' + (uid++);
    let tresc = svg;
    if (zg) { defs.push(`<clipPath id="${id}d"><rect x="-60" y="${(hipY - 3).toFixed(1)}" width="320" height="400"/></clipPath><clipPath id="${id}g"><rect x="-60" y="-200" width="320" height="${(hipY + 204).toFixed(1)}"/></clipPath>`);
      tresc = `<g clip-path="url(#${id}d)">${svg}</g><g transform="rotate(${zg} 100 ${hipY.toFixed(1)})"><g clip-path="url(#${id}g)">${svg}</g></g><ellipse cx="100" cy="${hipY.toFixed(1)}" rx="${(Math.max(m.D.Bh, m.D.Fh) * h * 1.15).toFixed(1)}" ry="${(m.D.Bh * h * .9).toFixed(1)}"/>`; }
    // punkt z układu postaci (twarz w prawo) do kadru
    const pk = (p) => {
      const r = (o.pochyl || 0) * Math.PI / 180; let x = 100 + (p[0] - 100) * Math.cos(r) - (p[1] - 268) * Math.sin(r), y = 268 + (p[0] - 100) * Math.sin(r) + (p[1] - 268) * Math.cos(r);
      x = 100 + (x - 100) * h; y = 272 + (y - 272) * h; if (o.lewo) x = 200 - x;
      if (zg && y < hipY) { const q = zg * Math.PI / 180, dx = x - 100, dy = y - hipY; x = 100 + dx * Math.cos(q) - dy * Math.sin(q); y = hipY + dx * Math.sin(q) + dy * Math.cos(q); }
      const R = (o.rot || 0) * Math.PI / 180, X = (x - 100) * o.s, Y = (y - 272) * o.s;
      return [o.x + X * Math.cos(R) - Y * Math.sin(R), o.y + X * Math.sin(R) + Y * Math.cos(R)];
    };
    return { g: `<g transform="translate(${o.x} ${o.y}) rotate(${o.rot || 0}) scale(${o.s}) translate(-100 -272)">${tresc}</g>`, pk, m,
      bark: pk([100 - m.D.Bc * .42, m.ct + 9]), usta: pk([100 + HW2 * .98, m.headCY + HH * .42]), kark: pk([100 - HW2 * .55, m.headCY + HH * .55]),
      talia: pk([100, m.yW]), plecy: pk([100 - m.D.Bc * .9, m.ct + 26]), s: o.s * h, ramie: m.arm * .85 * o.s * h };
  };
  // ręka cienia: bark → łokieć → dłoń, zwężająca się, z dłonią
  const rekaC = (P, lok, dl) => { const w = P.ramie; return SY.konczyna([[...P.bark, w * 1.05], [...lok, w * .78], [...dl, w * .6]]) + `<circle cx="${dl[0].toFixed(1)}" cy="${dl[1].toFixed(1)}" r="${(w * .42).toFixed(1)}"/>`; };

  function scenaCieni(t, poza) {
    const d = mig(t) * .6;
    let s = `<rect ${fl('sciana-lit')} width="200" height="200"/>` + blask(100, poza === 'poslanie' ? 110 : 120, 170, t, .75);
    for (let x = -4; x < 200; x += 23) s += P(`M${x} 0L${x} 178`, ln(.25, 1));
    const f = filtr('cien-mocny'), grp = (b) => `<g opacity=".82"><g filter="url(#${f})">${b}</g></g>`;
    s += `<g transform="translate(${d} 0)">`;
    if (poza === 'pocalunek') { // stoją objęci: ona obejmuje go za kark, on trzyma ją na plecach, usta się stykają
      const sk = .62, y = 192, B0 = BOGNA_P(), G0 = GIERMEK();
      // on pochyla się w biodrach i lekko w przód, tak by jego usta zeszły do jej ust; ona staje na palcach (3 px)
      const ona0 = profil(B0, { x: 0, y: y - 6, s: sk, pochyl: 5, reka: -4 }), opt = a => ({ x: 0, y, s: sk, lewo: 1, pochyl: 5, zgiecie: a, reka: -4 });
      let pg = 0, on0 = profil(G0, opt(0));
      for (let a = 0; a <= 40; a += .5) { const t0 = profil(G0, opt(a)); if (Math.abs(t0.usta[1] - ona0.usta[1] + .6) < Math.abs(on0.usta[1] - ona0.usta[1] + .6)) { on0 = t0; pg = a; } }
      const ona = profil(B0, { x: 99 - ona0.usta[0], y: y - 6, s: sk, pochyl: 5, reka: -4 }), on = profil(G0, { ...opt(pg), x: 101.4 - on0.usta[0] });
      const kark = on.kark, plecy = ona.plecy;
      const jej = rekaC(ona, [ona.bark[0] + 13, ona.bark[1] - 9], [kark[0] + 1, kark[1] + 1]);
      const jego = rekaC(on, [on.bark[0] - 14, on.bark[1] + 12], [plecy[0] + 4, plecy[1] + 6]);
      s += grp(ona.g + on.g + jej + jego);
    } else if (poza === 'prowadzi') { // ona idzie w prawo do łóżka i ciągnie go za rękę; on o krok za nią
      const ona = profil(BOGNA_P(), { x: 140, y: 192, s: .62, krok: 22, reka: 0, pochyl: 3 }), on = profil(GIERMEK(), { x: 58, y: 192, s: .62, krok: 16, reka: 0, pochyl: 1 });
      const sp = [(ona.bark[0] + on.bark[0]) / 2 + 2, Math.max(ona.bark[1], on.bark[1]) + 22];
      const jej = rekaC(ona, [ona.bark[0] - 13, ona.bark[1] + 12], [sp[0] + 2, sp[1]]), jego = rekaC(on, [on.bark[0] + 14, on.bark[1] + 13], [sp[0] - 2, sp[1] + 1]);
      s += grp(ona.g + on.g + jej + jego);
    } else { // posłanie: pod jednym kocem; ona na wznak (twarz do góry), on na boku tuż nad nią, twarzą do niej, ręka na kocu
      const sk = .5, B0 = BOGNA_P(), G0 = GIERMEK();
      const ona = profil(B0, { x: 168, y: 130, s: sk, rot: -90, reka: 0 });
      // on leży na boku za nią, wsparty na łokciu: nogi poziomo, tułów uniesiony (zgięcie w biodrach), twarz nad jej twarzą
      const oo = { s: sk, rot: -90, lewo: 1, reka: 0, zgiecie: -34 }, on0 = profil(G0, { ...oo, x: 0, y: 0 });
      const on = profil(G0, { ...oo, x: ona.usta[0] + 9 - on0.usta[0], y: ona.usta[1] - 11 - on0.usta[1] });
      const talia = ona.talia, dl = [talia[0] + 6, 134];
      const koc = `<path d="M${(ona.bark[0] - 4).toFixed(1)} 160C${(ona.bark[0] - 2).toFixed(1)} 146 ${(ona.bark[0] + 8).toFixed(1)} 140 ${(ona.bark[0] + 22).toFixed(1)} 138C${(talia[0] - 6).toFixed(1)} 136 ${(talia[0] + 14).toFixed(1)} 130 ${(talia[0] + 30).toFixed(1)} 124C${(talia[0] + 44).toFixed(1)} 116 ${(talia[0] + 58).toFixed(1)} 118 ${(talia[0] + 66).toFixed(1)} 126C${(talia[0] + 78).toFixed(1)} 132 200 132 214 134L214 160Z"/>`;
      s += grp(ona.g + on.g + koc + rekaC(on, [on.bark[0] + 16, on.bark[1] + 6], dl));
    }
    s += '</g>';
    s += `<rect ${o('podloga')} x="-5" y="186" width="210" height="30"/>`;
    if (poza === 'poslanie') s += RR(-6, 152, 212, 30, 6, o('len')) + RR(-6, 152, 212, 8, 4, fl('len-c')) + P('M-6 166C60 162 140 168 206 164', ln(.3, 1.2)) + RR(-6, 180, 212, 30, 3, o('drewno3'));
    else s += P('M8 200C10 188 26 184 44 188C56 190 60 198 58 204Z', o('g-tunika')) + RR(62, 178, 9, 18, 3, o('drewno3')) + RR(72, 182, 9, 14, 3, o('drewno3')) + P('M124 204C126 190 146 184 168 188C184 190 194 196 196 204Z', o('suknia')) + P('M116 202C118 190 134 188 146 194C150 198 150 202 148 206Z', o('len'));
    return s + swieca(poza === 'poslanie' ? 186 : 100, poza === 'poslanie' ? 132 : 148, poza === 'poslanie' ? 22 : 40, t);
  }

  // 4A/4B: Bogna tyłem w koszuli, suknia u stóp; podSwiatlo: świeca przed nią, przez len widać zarys ciała
  function wKoszuli(t, podSwiatlo) {
    let s = sciana() + `<rect ${o('podloga')} x="-5" y="182" width="210" height="30"/>`;
    if (podSwiatlo) s += swieca(100, 52, 26, t) + blask(100, 48, 120, t, .85);
    else s += RR(150, 40, 12, 170, 3, o('drewno3')) + RR(10, 120, 34, 6, 2, o('drewno2')) + P('M14 126L12 190M40 126L42 190', ln(.9, 4, 'drewno3')) + swieca(27, 92, 28, t) + blask(27, 86, 110, t, .55);
    const C = zm(BOGNA(), { style: 'long' }), x = 100, y = 190, sc = .74;
    s += P('M52 196C56 180 76 176 100 178C124 176 144 180 148 196Z', o('suknia')) + P('M66 192Q70 184 80 181M100 180L100 196M118 182Q126 184 132 192', ln(.3, 1.2)) + P('M74 181C86 177 114 177 126 181', ln(.8, 3, 'gorset'));
    if (podSwiatlo) { const f = filtr('cien-cialo'); s += `<g filter="url(#${f})">${fig(C, { ...EQ.kukla(), _tyl: 1 }, x, y, sc)}</g>` + fig(C, { ...EQ.koszula(), _tyl: 1 }, x, y, sc, 'opacity=".5"'); }
    else s += fig(C, { ...EQ.koszula(), _tyl: 1 }, x, y, sc);
    return s;
  }

  // 5 i 6A: Bogna przodem. 5: włosy w koku, koszula zsunięta z prawego ramienia do połowy piersi (rąbek zakrywa resztę).
  // 6A: koszula zsunięta na biodra, obie piersi zakrywają rozpuszczone włosy, pod nimi widać kształt biustu.
  function przodem(t, w) {
    let s = sciana() + RR(176, -5, 30, 210, 3, o('drewno3')) + blask(10, 70, 130, t, .6);
    const x = 96, y = 330, sc = 1.32;
    const nisko = w === 'koszula2'; if (nisko) w = 'koszula';
    const B0 = BOGNA(), zaczepna = { mruz: 1.25, tf: { ...B0.face.tf, usta: { ...B0.face.tf.usta, r: -16, x: -.6, y: .2 } } };
    const C = w === 'koszula' ? zm(B0, { style: 'bun' }, nisko ? { gr: -12, gx: -1.2 } : {}, nisko ? zaczepna : {}) : zm(BOGNA(), { style: 'long' }, { rA: -8, lA: 12 }, { mruz: .6 });
    const C2 = C39.prepC(C), g = geo(C), kk = C.body.h, G = C39.bustG(C2.body, 100, g.ct, g.bh);
    const wnetrze = b => `<g transform="translate(${x} ${y}) scale(${sc}) translate(-100 -272) translate(100 272) scale(${kk}) translate(-100 -272)">${b}</g>`;
    if (w === 'koszula') {
      // prawa pierś Bogny (po lewej w kadrze): rąbek koszuli biegnie przez nią nieco poniżej środka
      const S = G.sides[0]; let lo = 1e9, hi = -1e9, xl = 1e9, xr = -1e9;
      for (let i = 0; i < 72; i++) { const [px, py] = S.P(i * 5 * Math.PI / 180); lo = Math.min(lo, py); hi = Math.max(hi, py); xl = Math.min(xl, px); xr = Math.max(xr, px); }
      const yE = lo + (hi - lo) * (nisko ? .74 : .58), cx = 100;
      const rab = `M-30 ${yE + 10}L${xl - 6} ${yE + 7}C${xl + 4} ${yE + 2} ${xr - 4} ${yE - 2} ${cx + 1} ${yE - 6}C${cx + 3} ${yE - 14} ${cx + 4} ${g.ct + 2} ${cx + 6} ${g.ct - 8}`;
      const id = pre + 'rb' + (uid++);
      defs.push(`<clipPath id="${id}"><path d="${rab}L${cx + 8} -40L240 -40L240 340L-30 340Z"/></clipPath>`);
      s += fig(C, EQ.kukla(), x, y, sc);
      s += `<g transform="translate(${x} ${y}) scale(${sc}) translate(-100 -272)"><g transform="translate(100 272) scale(${kk}) translate(-100 -272)"><g clip-path="url(#${id})"><g transform="translate(100 272) scale(${1 / kk}) translate(-100 -272)">${bez(C39.figure(C, EQ.koszula()))}</g></g></g></g>`;
      // podwinięty rąbek, krawędź dekoltu i zarys piersi nad rąbkiem
      s += wnetrze(`<path fill="none" stroke="${I()}" stroke-width="1.6" stroke-linecap="round" vector-effect="non-scaling-stroke" d="M${cx + 1} ${yE - 6}C${cx + 3} ${yE - 14} ${cx + 4} ${g.ct + 8} ${cx + 4.6} ${g.ct + 1}"/><path fill="none" stroke="${I()}" stroke-opacity=".45" stroke-width="1.2" stroke-linecap="round" vector-effect="non-scaling-stroke" d="M${cx - 2} ${yE - 4}C${cx - 3} ${yE - 9} ${cx - 5} ${yE - 13} ${cx - 8} ${yE - 15}"/>`);
      s += wnetrze(`<path fill="none" stroke="${I()}" stroke-width="6.4" stroke-linecap="round" vector-effect="non-scaling-stroke" d="M${xl - 6} ${yE + 7}C${xl + 4} ${yE + 2} ${xr - 4} ${yE - 2} ${cx + 1} ${yE - 6}"/><path fill="none" stroke="${K('len')}" stroke-width="3.6" stroke-linecap="round" vector-effect="non-scaling-stroke" d="M${xl - 6} ${yE + 7}C${xl + 4} ${yE + 2} ${xr - 4} ${yE - 2} ${cx + 1} ${yE - 6}"/>`);
    } else {
      s += fig(C, EQ.kukla(), x, y, sc);
      // włosy na piersiach, a na nich kształt biustu (wypukłość pod włosami: wypełnienie, cień i dolny łuk)
      const kol = C2.look.hair;
      // dwa węższe pasma z ramion pionowo przez środek każdej piersi; po bokach widać zarys biustu
      const y0 = g.hc + C.face.hh * g.hs * .92, hwG = C.face.hw * g.hs;
      let pasma = '', cien = '';
      G.sides.forEach(({ P: Pk }) => {
        let lo = 1e9, hi = -1e9, xl = 1e9, xr = -1e9;
        for (let i = 0; i < 72; i++) { const [px, py] = Pk(i * 5 * Math.PI / 180); lo = Math.min(lo, py); hi = Math.max(hi, py); xl = Math.min(xl, px); xr = Math.max(xr, px); }
        const xc = (xl + xr) / 2, k = Math.sign(xc - 100), h = (xr - xl) * .3, xt = 100 + k * hwG * .78, mid = (lo + hi) / 2;
        const A = (x) => 100 + (x - 100);
        pasma += `<path fill="${kol}" stroke="${I()}" stroke-width="1.4" stroke-linejoin="round" vector-effect="non-scaling-stroke" d="M${A(xt - k * 3)} ${y0 + 2}C${A(xt - k * 3)} ${lo - 4} ${xc - k * h * .9} ${lo + 2} ${xc - k * h} ${mid}C${xc - k * h * 1.02} ${hi - 4} ${xc - k * h * .6} ${hi + 4} ${xc - k * 1} ${hi + 11}C${xc + k * h * .4} ${hi + 6} ${xc + k * h * 1.05} ${hi - 2} ${xc + k * h * 1.1} ${mid + 2}C${xc + k * h * 1.1} ${lo + 4} ${A(xt + k * 10)} ${lo - 6} ${100 + k * (hwG + 2.5)} ${y0 - 12}Q${100 + k * hwG * .9} ${y0 - 4} ${A(xt - k * 3)} ${y0 + 2}Z"/>`;
        for (const f of [-.45, 0, .45]) cien += `<path fill="none" stroke="#000" stroke-opacity=".2" stroke-width="1" vector-effect="non-scaling-stroke" d="M${xt + k * (1 + f * 6)} ${y0 + 3}C${xt + k * f * 4} ${lo} ${xc + k * h * f * .9} ${lo + 4} ${xc + k * h * f * .8} ${mid}L${xc + k * h * f * .5} ${hi + 6}"/>`;
      });
      s += wnetrze(pasma + cien + koszulaNaBiodrach(C));
    }
    return s + giermekZTylu(214, 336, 1.05);
  }


  let nr = 0;
  const svg = (kadr, t = 0) => { defs = []; uid = 0; pre = 'k' + (nr++) + '_'; const b = (S[kadr] || S.gasnie)(t); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="200" height="200">${defs.length ? '<defs>' + defs.join('') + '</defs>' : ''}${b}</svg>`; };

  // paleta: kolory użyte w rysunku + ich odcienie w blasku świecy i w cieniu (schodki światła jak w pixel arcie)
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const paleta = src => {
    const baza = [...new Set((src.match(/#[0-9a-f]{6}/gi) || []).map(h => h.toLowerCase()))].map(hex), b = hex(K('blask2')), out = [];
    for (const c of baza) { out.push(c); for (const k of [.12, .24, .38]) out.push(c.map((v, i) => v + (b[i] - v) * k)); for (const k of [.86, .72, .58, .44]) out.push(c.map(v => v * k)); }
    return out;
  };
  const kwantyzuj = (g, pal) => {
    const d = g.getImageData(0, 0, PX, PX), a = d.data, memo = new Map();
    for (let i = 0; i < a.length; i += 4) {
      const key = (a[i] >> 2) << 12 | (a[i + 1] >> 2) << 6 | (a[i + 2] >> 2);
      let c = memo.get(key);
      if (!c) { let best = 1e9; for (const p of pal) { const dr = a[i] - p[0], dg = a[i + 1] - p[1], db = a[i + 2] - p[2], e = 2 * dr * dr + 4 * dg * dg + 3 * db * db; if (e < best) { best = e; c = p; } } memo.set(key, c); }
      a[i] = c[0]; a[i + 1] = c[1]; a[i + 2] = c[2]; a[i + 3] = 255;
    }
    g.putImageData(d, 0, 0);
  };
  // wersja pikselowa: rysunek zmniejszony do PX×PX; pamięć podręczna po (kadr, klatka)
  const cache = new Map();
  const piksele = (kadr, t) => {
    const key = kadr + ':' + (t % 4);
    if (cache.has(key)) return cache.get(key);
    const pr = new Promise(res => {
      const img = new Image();
      img.onload = () => { const c = document.createElement('canvas'); c.width = c.height = PX; const g = c.getContext('2d'); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(img, 0, 0, PX, PX); kwantyzuj(g, paleta(src)); res(c); };
      img.onerror = () => res(null);
      const src = svg(kadr, t % 4);
      img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src);
    });
    cache.set(key, pr); return pr;
  };
  // rysuj do kontenera: tryb 'wektor' (SVG w stronie) albo 'piksele' (canvas PX×PX)
  const rysuj = async (el, kadr, t = 0, tryb = 'piksele') => {
    if (tryb === 'wektor') { el.innerHTML = svg(kadr, t); return; }
    const src = await piksele(kadr, t); if (!src) return;
    let cv = el.querySelector('canvas'); if (!cv) { el.innerHTML = ''; cv = document.createElement('canvas'); cv.width = cv.height = PX; el.appendChild(cv); }
    const g = cv.getContext('2d'); g.clearRect(0, 0, PX, PX); g.drawImage(src, 0, 0);
  };
  return { rysuj, svg, kadry: Object.keys(S), PX };
})();
