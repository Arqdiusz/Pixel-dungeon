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
  const GIERMEK = () => ({ name: 'Giermek',
    body: { sw: 37.9, w: 26.7, belly: 7, hy: 180.6, lw: 18.8, arm: 12.3, fr: 10.4, hs: 1.105, nk: 9, h: 1.1, nw: 1.03, tusza: -.07, ct: 96.9 },
    face: { hw: 15.3, hh: 21.5, jaw: 4.4, jawW: .82, jawShape: 'square', chin: .38, eyes: 'hero', brow: -.41, browW: 2.5, browArch: 1.9, mouth: 'halfsmile', nose: 'n_roman', ears: 1, extras: ['cleft', 'freckles'], tf: { oczy: { d: -.8, sy: 1.23, r: -12, o: 5 } }, browUp: -1.7 },
    look: { skin: K('g-skora'), hair: K('g-wlosy'), style: 'short', beard: 'jawline' },
    pose: { rA: -4, rL: 1.08, lA: 4, barkX: 1.8, barkY: -9.2, gx: -2.8, gr: 6, gs: .86 } });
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
      const mb = mBogna(), ona = { x: 120, y: 252, s: 1.24, nogi: NOGI_ONA, glowaRot: -4, rece: [] };
      ona.rece = [[[mb.kt * 9, mb.Y(-118)], [mb.kt * -2, mb.Y(-95)]], [[mb.kt * 11, mb.Y(-116)], [mb.kt * 1, mb.Y(-93)]]];
      const sc = ona.s * mb.s0, zebr = `<g transform="translate(${ona.x} ${ona.y}) scale(${sc})"><path d="M-12 -90C-13 -96 -6 -98 2 -97.6C10 -98 16 -96 16 -90C16 -84 10 -82 2 -82.6C-6 -82 -13 -84 -12 -90Z"/></g>`;
      s += `<g fill="${K('cien-mocny')}" opacity=".62">${SY.postac(mb, ona)}${zebr}</g>`;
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
  function scenaCieni(t, poza) {
    const d = mig(t) * .6, cien = K('cien-mocny');
    let s = `<rect ${fl('sciana-lit')} width="200" height="200"/>` + blask(100, poza === 'poslanie' ? 110 : 120, 170, t, .75);
    for (let x = -4; x < 200; x += 23) s += P(`M${x} 0L${x} 178`, ln(.25, 1));
    const mb = mBogna(), mg = mGiermek(), grp = (op, b) => `<g fill="${cien}" opacity="${op}">${b}</g>`;
    s += `<g transform="translate(${d} 0)">`;
    if (poza === 'pocalunek') { // stoją objęci: ona na palcach obejmuje go za kark, on trzyma ją na plecach i w talii
      const ona = { x: 124, y: 182, s: .86, nogi: [[[-4, -46], [-1, -6], 1], [[5, -46], [7, -6], 1]], glowaRot: 20, tulowRot: -3 }, on = { y: 188, s: .86, lustro: 1, nogi: NOGI_ON, tulowRot: -4 };
      doUst(mb, ona, mg, on);
      const kark = SY.wGlowie(mg, on, [10, -6]), plecy = [ona.x - 5, ona.y + mb.Y(-116) * ona.s * mb.s0], talia = [ona.x - 2, ona.y + mb.Y(-100) * ona.s * mb.s0];
      ona.rece = [[SY.lok(mb, ona, kark[0] + 17, kark[1] + 15), SY.lok(mb, ona, kark[0] + 9, kark[1] + 10)], [SY.lok(mb, ona, ona.x - 12, ona.y + mb.Y(-112) * ona.s), SY.lok(mb, ona, on.x + 10, on.y + mg.Y(-120) * on.s)]];
      on.rece = [[SY.lok(mg, on, on.x + 22, on.y + mg.Y(-112) * on.s), SY.lok(mg, on, plecy[0], plecy[1])], [SY.lok(mg, on, on.x + 12, on.y + mg.Y(-98) * on.s), SY.lok(mg, on, talia[0], talia[1])]];
      s += grp(.8, SY.postac(mg, on) + SY.postac(mb, ona));
    } else if (poza === 'prowadzi') { // idzie w prawo do łóżka i ciągnie go za rękę; on o krok za nią
      const ona = { x: 134, y: 188, s: .86, lustro: 1, nogi: [[[-8, -46], [-14, -4]], [[10, -44], [20, -8], 1]], glowaRot: -4, tulowRot: -3 };
      const on = { x: 66, y: 188, s: .86, lustro: 1, nogi: [[[-6, -48], [-9, -4]], [[9, -46], [16, -8], 1]], glowaRot: -2, tulowRot: -2 };
      const reka = [101, 116];
      ona.rece = [[SY.lok(mb, ona, ona.x - 16, ona.y + mb.Y(-118) * ona.s), SY.lok(mb, ona, ...reka)], [SY.lok(mb, ona, ona.x + 4, ona.y + mb.Y(-114) * ona.s), SY.lok(mb, ona, ona.x + 8, ona.y + mb.Y(-92) * ona.s)]];
      on.rece = [[SY.lok(mg, on, on.x + 22, on.y + mg.Y(-120) * on.s), SY.lok(mg, on, reka[0] - 6, reka[1] + 2)], [SY.lok(mg, on, on.x - 6, on.y + mg.Y(-116) * on.s), SY.lok(mg, on, on.x - 10, on.y + mg.Y(-92) * on.s)]];
      s += grp(.8, SY.postac(mg, on)) + grp(.8, SY.postac(mb, ona));
    } else { // posłanie: pod jednym kocem, głowy na poduszce. Ona na wznak, twarz do góry, czubek głowy w lewo;
      // on na boku, wsparty, pochylony nad nią twarzą do jej twarzy, ręka na kocu na jej talii. Jeden wspólny cień.
      const sb = 1.05 * mb.s0, sg = 1.08 * mg.s0;
      const R = (p, r, lu, sc, O) => { const a = r * Math.PI / 180, x = p[0] * (lu ? -sc : sc), y = p[1] * sc; return [O[0] + x * Math.cos(a) - y * Math.sin(a), O[1] + x * Math.sin(a) + y * Math.cos(a)]; };
      const gl = (M, O, r, lu, sc) => `<g transform="translate(${O[0].toFixed(1)} ${O[1].toFixed(1)}) rotate(${r}) scale(${lu ? -sc : sc} ${sc})"><path d="${M.prof.d}"/>${M.prof.w ? `<path d="${M.prof.w}"/>` : ''}</g>`;
      const Ob = [50, 141], ub = R(mb.prof.usta, -90, 1, sb, Ob);              // ona: broda w (50,141), usta nad twarzą
      const rg = -38, cel = [ub[0] + 5, ub[1] - 8], u0 = R(mg.prof.usta, rg, 0, sg, [0, 0]), Og = [cel[0] - u0[0], cel[1] - u0[1]];
      const nd = [Math.sin(-rg * Math.PI / 180), Math.cos(rg * Math.PI / 180)];  // kierunek jego szyi (w dół i w prawo)
      const N = [Og[0] + nd[0] * 7 * sg, Og[1] + nd[1] * 7 * sg], Bk = [N[0] + 12, N[1] + 9];
      let c = `<path fill="${cien}" opacity=".5" d="M2 154C0 145 6 139 18 139L74 139C84 139 88 146 86 154Z"/>`;     // poduszka
      c += gl(mb, Ob, -90, 1, sb) + SY.konczyna([[Ob[0] - 2, Ob[1] + 2, 8.4], [Ob[0] + 10, Ob[1] + 3, 9.6]]);           // ona: głowa i szyja
      c += SY.konczyna([[Ob[0] + 8, Ob[1] + 4, 9], [Ob[0] + 20, Ob[1] + 4, 13]]);                                       // jej bark pod kocem
      c += gl(mg, Og, rg, 0, sg) + SY.konczyna([[Og[0] - 1, Og[1] - 1, 10], [N[0], N[1], 11]]);                       // on: głowa i szyja
      c += SY.konczyna([[N[0], N[1], 12], [Bk[0], Bk[1], 20], [Bk[0] + 22, Bk[1] + 8, 24], [Bk[0] + 46, Bk[1] + 10, 24]]); // bark i bok
      c += SY.konczyna([[Bk[0] - 2, Bk[1] + 2, 9], [Bk[0] + 6, Bk[1] + 14, 7.6], [Bk[0] + 22, Bk[1] + 20, 6.4]]) + `<ellipse cx="${Bk[0] + 26}" cy="${Bk[1] + 20.5}" rx="4.4" ry="3.2"/>`; // ręka na jej talii
      c += `<path d="M62 156C62 148 66 144 74 143C86 142 98 142 106 140C118 136 130 130 140 120C148 110 156 106 164 108C172 110 176 120 180 128C188 132 198 134 210 134L210 158L62 158Z"/>`; // koc: jej ciało, jego biodro
      s += `<g transform="translate(4 -5)">${grp(.84, c)}</g>`;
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
