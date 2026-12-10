/* Kadry (przerywniki) v2 — „Noc u Bogny”.
 * Jeden rysunek, dwie wersje: wektor (obłe kształty z konturem jak postacie SVG w grze)
 * i piksele (ten sam rysunek zmniejszony do PX×PX i powiększony bez wygładzania).
 * Głowy przodem z silnika postaci gry (chars-kadry.js = chars-v39.js + eksport face/hairBack).
 * Kolory: zmienne --kd-… i --pg-… (theme.css, kadry.css). t = klatka migotania świecy (0–3).
 * Pierwsza wersja (prostokąty 128×128) zostaje w kadry-v1.js. */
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
  const sylwetkaGiermka = (strona) => { // ujęcie zza ramienia, na pierwszym planie w cieniu
    const d = 'M146 206C146 184 156 172 170 168C164 160 162 152 162 142C162 126 174 116 187 116C200 116 212 126 212 142L212 206Z';
    return P(strona === 'l' ? mx(d) : d, `fill="${K('sylweta')}" stroke="${K('g-wlosy-d')}" stroke-width="1.2"`);
  };

  /* --- postacie --- */
  const bognaF = (o2) => ({ hw: 16.4, hh: 20.6, jaw: .6, eyes: 'mruz', mruz: .62, eyeCol: K('--pg-rod-oczy'), brow: .15, browShape: 'arch', browW: 1.6, mouth: 'lips', lipCol: K('--pg-usta'), nose: 'n_greek', ears: .95, extras: ['kurze', 'cheekbones'], fem: true, ...o2 });
  const bognaL = () => ({ skin: K('b-skora'), hair: K('b-wlosy'), style: 'wavy', beard: null });
  const glowa = (F, Lk, eq, cx, cy, s, rot = 0) => {
    const tr = `translate(${cx - 100 * s} ${cy - 52 * s}) scale(${s})` + (rot ? ` rotate(${rot} 100 52)` : '');
    return { tyl: `<g transform="${tr}">${C39.hairBack({ ...F, back: true }, Lk, eq)}</g>`, przod: `<g transform="${tr}">${C39.face(F, Lk, eq)}</g>` };
  };
  const glowaTyl = (cx, cy, rx, ry, wlosy = 'b-wlosy') => // tył głowy: uszy i włosy
    E(cx - rx + 1, cy + 4, 3.2, 5, o('b-skora')) + E(cx + rx - 1, cy + 4, 3.2, 5, o('b-skora2')) + E(cx, cy, rx, ry, o(wlosy));
  // pół sylwetki (lewa strona) jako odcinki C; prawa = lustro odwrócone
  const sym = (p0, seg, c = 100) => {
    const f = v => +(2 * c - v).toFixed(2), pts = [p0, ...seg.map(q => q[2])];
    let d = `M${p0[0]} ${p0[1]}` + seg.map(([a, b, e]) => `C${a[0]} ${a[1]} ${b[0]} ${b[1]} ${e[0]} ${e[1]}`).join('');
    for (let i = seg.length - 1; i >= 0; i--) { const [a, b] = seg[i], e = pts[i]; d += `C${f(b[0])} ${b[1]} ${f(a[0])} ${a[1]} ${f(e[0])} ${e[1]}`; }
    return d + 'Z';
  };
  const CIALO_TYL = sym([100, 54], [
    [[92, 54], [84, 56], [78, 60]], [[72, 62], [69, 68], [70, 76]], [[71, 82], [74, 86], [76, 92]],
    [[78, 99], [82, 105], [84, 111]], [[80, 119], [69, 127], [68, 139]], [[67, 151], [73, 160], [78, 170]],
    [[81, 180], [83, 192], [85, 214]], [[89, 214], [94, 214], [97, 214]], [[98, 196], [99, 176], [100, 162]]]);
  const RAMIE_TYL = 'M79 60C66 60 59 70 58 84C57 98 57 110 59 122C60 134 61 144 63 152L72 152C72 142 72 132 72 122C72 112 73 100 75 92C77 84 78 70 79 60Z';
  const WLOSY_TYL = 'M84 30C80 44 84 56 80 70C77 82 82 92 84 100C90 104 95 101 100 105C105 101 110 104 116 100C118 92 123 82 120 70C116 56 120 44 116 30C114 19 86 19 84 30Z';
  // profil kobiety zwróconej w lewo (zasłona) i większy (cienie na ścianie)
  const PROFIL_ONA = 'M120 30C108 30 101 38 100 46C100 49 97 52 96 54C98 55 99 56 99 57C98 59 98 60 100 61C99 63 100 65 102 66C104 68 107 68 108 70C107 74 104 76 102 78C96 82 90 90 90 100C90 110 95 115 102 116C100 124 100 132 102 138C99 148 97 160 98 176C98 190 100 200 100 214L124 214C124 200 126 188 126 176C132 168 134 156 128 148C122 140 120 130 122 120C124 108 124 96 122 88C121 82 122 78 124 74C130 68 132 56 130 46C128 36 124 30 120 30Z';
  const PROFIL_ONA_DUZY = 'M133 38C119 36 107 44 106 54C105 57 102 60 100 62C102 64 104 64 104 65C103 67 103 69 105 70C104 72 105 75 108 77C111 80 115 80 117 82C115 88 111 90 106 94C98 100 92 110 92 122C92 132 97 138 104 140C102 150 102 160 104 172L104 214L189 214L189 130C187 108 171 96 151 92C145 90 143 86 143 80C151 74 153 64 151 54C149 44 143 39 133 38Z';

  /* --- kadry: każda funkcja zwraca treść SVG 200×200 --- */
  const S = {
    dlon(t) {
      let s = sciana() + `<rect ${o('drewno')} x="-5" y="96" width="210" height="110"/>` + `<rect ${fl('drewno-j')} x="-5" y="97" width="210" height="4"/>`;
      s += P('M-5 128C60 126 140 130 205 127M-5 162C70 160 130 165 205 161', ln(.3, 1));
      s += P('M22 97L22 70C22 64 26 62 28 59L28 47L35 47L35 59C37 62 41 64 41 70L41 97Z', o('butelka')) + RR(27, 42, 9, 6, 1.5, o('korek')) + P('M26 70L26 92', ln(.5, 2, 'butelka-j'));
      s += P('M74 78C82 78 82 92 74 92', `fill="none" stroke="${I()}" stroke-width="4.4"`) + P('M74 78C82 78 82 92 74 92', `fill="none" stroke="${K('glina')}" stroke-width="2.2"`) + RR(52, 72, 22, 26, 4, o('glina')) + E(63, 73, 11, 2.5, o('glina-c'));
      s += RR(126, 78, 18, 21, 3.5, o('glina')) + E(135, 79, 9, 2, o('glina-c'));
      s += swieca(170, 62, 34, t) + blask(170, 54, 84, t);
      s += P('M-6 160C20 150 40 146 60 150L66 186C44 186 20 194 -6 204Z', o('g-tunika')) + P('M56 152L62 186', ln(.35, 1.2));
      [[106, 149, 132, 147, 3.8], [108, 156, 136, 156, 3.8], [107, 163, 134, 165, 3.6], [103, 170, 125, 174, 3.2]].forEach(a => s += kaps(...a, 'g-skora'));
      s += kaps(78, 148, 94, 137, 4.2, 'g-skora');
      s += P('M58 148C70 142 92 142 108 146C114 150 115 164 109 171C94 177 74 179 62 176C55 168 54 156 58 148Z', o('g-skora')) + P('M64 170C80 174 96 173 108 168', ln(.3, 1.2)) + P('M100 150L106 152M102 158L108 158M100 165L106 164', ln(.3, 1));
      s += P('M206 104C190 108 172 116 156 124L164 142C180 136 196 130 206 128Z', o('suknia')) + P('M153 121L161 143L169 140L161 118Z', o('len'));
      [[123, 135, 99, 146, 3.3], [124, 141, 101, 153, 3.3], [127, 146, 105, 159, 3.1], [132, 151, 113, 165, 2.8]].forEach(a => s += kaps(...a, 'b-skora'));
      s += kaps(150, 146, 141, 160, 3.5, 'b-skora');
      s += P('M157 125C146 121 129 127 121 137C117 145 124 152 134 152C147 150 158 144 162 138Z', o('b-skora'));
      [[124, 136], [125, 142], [128, 147], [133, 151]].forEach(([x, y]) => s += E(x, y, 2.2, 1.6, fl('kostki', .7)));
      return s;
    },
    klucz(t) {
      let s = `<rect ${fl('drewno3')} width="200" height="200"/>`;
      for (let x = -6, i = 0; x < 200; x += 28, i++) s += RR(x + 1, -4, 26, 210, 3, o(i % 2 ? 'drewno2' : 'drewno', 1));
      for (const y of [36, 158]) { s += RR(-6, y, 212, 9, 2, o('zelazo')); for (let x = 12; x < 200; x += 34) s += `<circle ${o('zelazo-j', .8)} cx="${x}" cy="${y + 4.5}" r="2"/>`; }
      s += blask(-10, 104, 150, t, .45);
      s += RR(120, 80, 42, 56, 5, o('zelazo')) + [[126, 86], [156, 86], [126, 130], [156, 130]].map(([x, y]) => `<circle ${o('zelazo-j', .8)} cx="${x}" cy="${y}" r="2"/>`).join('');
      s += `<circle ${fl('czern')} cx="141" cy="102" r="4"/>` + P('M139 102L137 116L145 116L143 102Z', fl('czern'));
      s += RR(96, 103, 42, 6, 2, o('zelazo-j')) + `<circle ${o('zelazo-j')} cx="90" cy="106" r="10"/><circle ${o('drewno2')} cx="90" cy="106" r="4.5"/>`;
      s += P('M-12 198C18 172 42 148 62 132L84 152C64 170 40 192 20 212Z', o('g-tunika')) + P('M60 134L82 154', ln(.4, 3, 'g-tunika-c'));
      s += kaps(86, 96, 100, 99, 4, 'g-skora') + kaps(88, 104, 102, 108, 4, 'g-skora');
      s += P('M68 114C82 104 98 110 101 122C104 136 96 150 82 153C69 153 60 143 60 130C60 123 63 117 68 114Z', o('g-skora'));
      s += kaps(74, 116, 92, 103, 4.4, 'g-skora') + P('M84 140C90 138 94 134 96 128', ln(.35, 1.2));
      return s;
    },
    chusta(t) {
      let s = sciana() + RR(-5, -5, 210, 14, 2, o('drewno3')) + RR(14, 112, 44, 5, 2, o('drewno2')) + swieca(34, 84, 28, t) + blask(34, 80, 100, t);
      const torso = 'M60 80C70 74 130 74 140 80C146 92 141 104 135 112C129 124 125 134 127 144L73 144C75 134 71 124 65 112C59 104 54 92 60 80Z';
      s += P('M71 140C58 158 46 180 39 206L161 206C154 180 142 158 129 140Z', o('suknia')) + P('M78 150L66 204M100 152L100 206M122 150L134 204', ln(.3, 1.2));
      s += P(torso, o('suknia'));
      const c = clip(torso); s += `<g clip-path="url(#${c})"><rect ${fl('suknia-c', .55)} x="122" y="70" width="40" height="80"/></g>`;
      s += P('M80 92C90 88 110 88 120 92L117 142L83 142Z', fl('gorset')) + P('M96 96L104 101L96 106L104 111L96 116L104 121L96 126L104 131L96 136M104 96L96 101L104 106L96 111L104 116L96 121L104 126L96 131L104 136', ln(.9, 1, 'len'));
      s += P('M70 137Q100 143 130 137L131 146Q100 152 69 146Z', o('pas'));
      s += P('M74 78Q100 86 126 78Q100 71 74 78Z', o('len'));
      s += P('M92 58L92 80L108 80L108 58Z', o('b-skora'));
      s += glowaTyl(100, 46, 20, 23) + `<circle ${o('b-wlosy-d')} cx="100" cy="58" r="9"/>`;
      s += P('M80 30C84 18 116 18 120 30C114 40 108 46 100 52C92 46 86 40 80 30Z', o('len')) + P('M86 30Q100 24 114 30', ln(.3, 1));
      const ram = 'M64 84C52 76 44 58 46 42L58 40C60 54 66 66 74 76Z', prz = 'M46 44C50 32 58 26 68 24C74 23 80 24 84 26L82 34C76 33 70 33 64 35C58 38 54 44 52 48C50 48 46 47 46 44Z';
      s += P(ram, o('suknia')) + P(prz, o('suknia')) + E(86, 29, 6, 5.5, o('b-skora'));
      s += P(mx(ram), o('suknia-c')) + P(mx(prz), o('suknia-c')) + E(114, 29, 6, 5.5, o('b-skora2'));
      return s;
    },
    suknia(t) { return wKoszuli(t, false); },   // 4A: suknia opadła, Bogna tyłem w koszuli
    halka(t) { return wKoszuli(t, true); },     // 4B: to samo pod światło
    koszula(t) { return przodem(t, 'koszula'); }, // 5: przodem, koszula zsunięta z ramienia
    piersi(t) { return przodem(t, 'piersi'); },   // 6A: koszula zsunięta do pasa, ręka zasłania
    zaslona(t) { // 6B: cień na płótnie, zsuwa koszulę do pasa
      let s = sciana() + RR(6, 10, 188, 6, 2, o('drewno2'));
      s += RR(16, 14, 168, 196, 0, o('len-c')) + blask(124, 100, 96, t, .75);
      for (let x = 30; x < 184; x += 20) s += P(`M${x} 16C${x - 2} 80 ${x + 2} 140 ${x} 210`, ln(.18, 3, 'len-d'));
      for (let x = 24; x < 184; x += 32) s += `<circle ${o('zelazo', 1)} cx="${x}" cy="13" r="4"/>`;
      s += `<g fill="${K('cien-sciana')}" fill-opacity=".55">${P(PROFIL_ONA, '')}${P('M126 40C137 50 139 72 133 98C131 94 127 92 125 94C128 76 128 58 120 46Z', '')}`;
      s += P('M118 82C112 92 110 104 108 116C106 124 104 132 100 138C98 142 100 146 104 145C110 138 114 128 116 118C118 108 122 96 124 88Z', '');
      s += P('M96 138C94 146 96 156 102 160C112 164 124 162 130 156C134 150 132 142 126 138C116 142 104 142 96 138Z', '') + '</g>';
      s += P('M30 14L54 14C56 30 54 46 56 58L50 62L46 54L40 64L34 56L28 60C30 46 28 30 30 14Z', o('suknia')) + P('M36 16L36 56', ln(.7, 4, 'gorset'));
      return s + sylwetkaGiermka('l');
    },
    plecy(t) { // 7: zrzuca koszulę, tyłem, w świetle świecy z lewej
      let s = sciana() + RR(164, -5, 14, 210, 3, o('drewno3')) + RR(156, 132, 60, 80, 6, o('len-d')) + P('M156 150C176 146 196 148 214 146', ln(.3, 1));
      s += RR(10, 128, 34, 6, 2, o('drewno2')) + P('M14 134L12 210M40 134L42 210', ln(.9, 4, 'drewno3')) + swieca(27, 100, 28, t) + blask(27, 94, 110, t, .55);
      s += P(RAMIE_TYL, o('b-skora')) + P(mx(RAMIE_TYL), o('b-skora2'));
      s += P(CIALO_TYL, o('b-skora'));
      const c = clip(CIALO_TYL);
      s += `<g clip-path="url(#${c})">${cienBok(98, 128, .5)}${cienDol(138, 214, .55)}</g>`;
      s += P('M100 70C100 84 101 96 100 112', ln(.18, 1)) + P('M80 80C84 88 90 90 95 86', ln(.2, 1)) + P(mx('M80 80C84 88 90 90 95 86'), ln(.2, 1));
      s += P('M93 120C94 122 96 122 96 120', ln(.35, 1)) + P(mx('M93 120C94 122 96 122 96 120'), ln(.35, 1));
      s += P('M100 128C100.5 140 100.5 150 100 160', ln(.45, 1)) + P('M78 158C84 166 92 168 99 162', ln(.35, 1)) + P(mx('M78 158C84 166 92 168 99 162'), ln(.35, 1));
      // koszula wypuszczana z prawej dłoni
      s += P('M132 146C140 150 146 164 144 180C142 192 146 202 150 212L122 212C126 200 128 188 128 176C128 164 128 154 132 146Z', o('len')) + P('M134 158C136 176 134 194 138 210M140 160C142 178 140 196 144 210', ln(.25, 1));
      s += E(67, 154, 5, 7.5, o('b-skora')) + E(133, 153, 5.5, 7.5, o('b-skora2'));
      s += glowaTyl(100, 34, 16, 19) + P(WLOSY_TYL, o('b-wlosy')) + P('M92 42C90 62 89 82 92 98M100 42C100 62 101 82 100 102M108 42C110 62 111 82 108 98', ln(.25, 1)) + P('M90 22C86 32 86 44 88 54', ln(.8, 1, 'siwe'));
      return s;
    },
    cienie(t) { return scenaCieni(t, 'pocalunek'); },  // 8: pocałunek
    prowadzi(t) { return scenaCieni(t, 'prowadzi'); }, // 9: prowadzi za rękę do łóżka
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
      s += P('M-10 150C20 140 50 132 72 126L80 150C58 158 30 168 -10 180Z', o('swit-skora-c')) + P('M210 70C180 80 150 92 128 102L136 124C158 116 184 104 210 96Z', o('swit-skora'));
      s += P('M70 118C82 108 104 108 114 118C122 128 118 144 106 150C92 156 76 152 70 142C66 134 66 124 70 118Z', o('swit-skora-c'));
      s += P('M132 98C120 96 104 104 98 118C94 130 100 142 112 144C124 146 136 138 140 126C142 116 140 104 132 98Z', o('swit-skora')) + P('M104 126C112 128 122 126 130 118', ln(.3, 1.2));
      s += E(124, 112, 2.5, 1.8, fl('kostki', .5));
      return s + `<rect fill="${K('swit-niebo')}" fill-opacity=".12" width="200" height="200"/>`;
    },
    swit(t) {
      let s = `<rect ${fl('swit-sciana')} width="200" height="200"/>`;
      for (let x = -4, i = 0; x < 200; x += 23, i++) s += RR(x + 1, -4, 21, 210, 3, fl(i % 2 ? 'swit-sciana2' : 'swit-sciana'));
      s += RR(22, 18, 56, 46, 3, o('swit-niebo')) + RR(22, 18, 56, 16, 3, fl('swit-niebo2')) + P('M50 18L50 64M22 41L78 41', `fill="none" stroke="${K('swit-drewno')}" stroke-width="4"`) + RR(20, 16, 60, 50, 3, `fill="none" stroke="${I()}" stroke-width="1.2"`);
      s += P('M30 66L60 176L140 176L84 66Z', `fill="${K('swit-niebo2')}" fill-opacity=".1"`);
      s += RR(-6, 120, 212, 40, 6, o('swit-len')) + RR(-6, 156, 212, 50, 3, o('swit-drewno'));
      s += E(170, 118, 32, 11, o('swit-len'));
      const G = C39.HEROES.giermek, gh = glowa({ ...G.face, eyes: 'sen', mouth: 'flat' }, { ...G.look, skin: K('swit-skora') }, { helm: 'none' }, 170, 102, .9, 90);
      s += gh.przod;
      s += P('M100 122C112 112 128 108 140 104C146 102 150 104 152 110C154 116 156 120 162 124C176 126 192 124 206 126L206 158L100 158C96 146 96 132 100 122Z', o('swit-pierzyna')) + [124, 140, 156, 172, 188].map(x => P(`M${x} 118L${x - 2} 158`, ln(.7, 3, 'swit-pas'))).join('');
      const c = 70, tors = 'M52 84C60 78 80 78 88 84C94 94 88 104 84 112C80 120 80 126 82 132C92 138 101 146 101 158L39 158C39 146 48 138 58 132C60 126 60 120 56 112C52 104 46 94 52 84Z';
      const ram = 'M54 88C44 84 38 74 40 62L48 60C48 70 52 78 60 82Z', prz = 'M40 64C44 56 52 58 58 64C61 67 63 69 65 70L62 76C56 74 50 70 46 68C42 67 40 66 40 64Z';
      s += P(ram, o('swit-len')) + P(mx(ram, c), o('swit-len-c'));
      s += P(tors, o('swit-len')) + P('M84 92C90 110 84 130 96 156', ln(.25, 3, 'swit-len-c'));
      s += P('M64 64L64 82L76 82L76 64Z', o('swit-skora'));
      s += glowaTyl(c, 60, 14, 16, 'swit-wlosy');
      for (let i = 0; i < 9; i++) s += E(c + (i % 2 ? 1 : -1), 76 + i * 5.4, 4.2, 3.6, o('swit-wlosy', 1));
      s += P(prz, o('swit-len')) + E(65, 73, 4.5, 4, o('swit-skora')) + P(mx(prz, c), o('swit-len-c')) + E(75, 73, 4.5, 4, o('swit-skora-c'));
      return s + `<rect fill="${K('swit-niebo')}" fill-opacity=".08" width="200" height="200"/>`;
    },
  };

  // cienie na ścianie: on (z lewej, profil w prawo) i ona (z prawej, profil w lewo); dwa odcienie, żeby nachodzące kształty były czytelne
  const ON_STOI = 'M76 24C88 22 98 30 99 40C100 43 102 46 104 49C102 51 101 51 101 52C102 54 102 56 100 57C101 59 100 62 98 63C96 66 92 67 90 68C91 74 92 78 96 80C104 84 108 92 108 104C108 120 104 134 104 150C104 170 104 190 104 214L46 214C48 190 50 170 52 150C52 126 48 100 56 84C60 78 62 72 62 66C56 58 56 44 60 36C64 28 70 24 76 24Z';
  const ONA_STOI = 'M128 30C118 30 110 36 108 44C107 47 106 49 104 52C106 53 107 54 107 55C106 56 106 58 107 59C106 60 106 62 108 63C109 65 111 66 113 66C113 70 112 74 110 78C104 82 98 90 97 100C97 108 101 112 107 113C106 120 107 128 109 134C106 142 104 152 104 162C104 176 106 192 106 214L136 214C136 196 138 182 140 170C148 162 150 148 144 140C138 134 134 126 134 116C134 104 136 94 136 86C134 80 134 76 136 72C142 66 144 54 142 44C140 34 134 30 128 30Z';
  const ONA_WLOSY = 'M134 34C146 42 151 62 147 92C145 100 141 104 138 104C140 88 140 70 132 52Z';
  const ONA_UNIES = 'M118 18C108 18 100 24 99 32C98 35 96 37 94 40C96 41 97 42 97 43C96 45 96 47 98 48C98 50 99 52 102 53C102 57 100 62 98 66C92 70 88 78 88 88C88 96 92 100 98 101C98 108 100 114 102 118C96 120 86 120 76 122C70 124 66 128 66 134C64 144 64 156 66 168C68 172 72 172 72 168C72 156 74 142 78 134C88 136 104 136 118 134C128 132 133 124 131 114C129 104 126 94 126 84C126 76 128 70 130 64C134 56 134 40 130 30C127 22 123 18 118 18Z';
  const ONA_LEZY = 'M28 128C28 118 34 112 42 112C44 108 46 106 48 106C50 104 52 104 53 102C54 104 55 105 56 106C58 108 60 110 62 112C66 103 72 99 79 101C85 103 87 109 89 114C97 115 105 113 113 110C121 104 132 94 142 92C148 92 151 98 151 104C153 114 157 124 163 132L168 138L40 140C34 140 28 136 28 128Z';
  const ON_LEZY = 'M24 98C24 88 30 82 38 82C46 82 52 88 52 96C58 94 64 90 72 90C80 90 86 94 92 96C104 98 118 96 132 92C146 88 160 92 172 100L178 112L40 116C30 114 24 108 24 98Z';
  const ON_POCHYL = 'M58 74C62 64 72 60 80 62C86 64 90 70 90 76C94 78 98 80 102 80C116 78 132 70 146 74C160 78 168 92 168 110L168 140L112 140C108 128 100 116 90 108C84 104 76 102 70 100C64 98 62 94 62 90C58 88 56 82 58 74Z';
  // posłanie: leżą na boku, twarzami w lewo; on za nią, jedna całość pod kocem (cały kształt w kadrze)
  const POSLANIE_PODUSZKA = 'M14 142C14 130 24 124 38 124C52 124 64 130 66 142Z';
  const POSLANIE_ON = 'M36 106C38 96 48 90 58 92C66 94 70 100 70 106C72 108 74 108 76 106C84 98 98 96 110 100C124 104 140 108 154 116C168 122 180 132 186 144L186 148L40 148C34 140 34 120 36 106Z';
  const POSLANIE_ONA = 'M28 126C26 116 32 108 42 107C50 106 56 110 58 117C60 119 62 120 64 120C72 122 82 128 92 132C100 120 112 110 124 112C134 114 140 124 144 134C152 138 164 138 174 142C180 144 184 146 184 148L34 148C28 144 28 134 28 126Z';
  function scenaCieni(t, poza) {
    const d = mig(t) * .6, sc = (dd, op, tr = '') => `<path fill="${K('cien-sciana')}" fill-opacity="${op}" transform="translate(${tr || '0 0'})" d="${dd}"/>`;
    const ramie = (pts, w, op) => `<path d="${pts}" fill="none" stroke="${K('cien-sciana')}" stroke-opacity="${op}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    let s = `<rect ${fl('sciana1')} width="200" height="200"/>` + blask(100, 150, 160, t, .6);
    for (let x = -4; x < 200; x += 23) s += P(`M${x} 0L${x} 178`, ln(.22, 1));
    s += `<g transform="translate(${d} 0)">`;
    if (poza === 'pocalunek') {
      s += sc(ON_STOI, .62, '-10 0') + `<g transform="translate(6 0)">${sc(ONA_STOI, .5)}${sc(ONA_WLOSY, .5)}</g>` + ramie('M126 86C114 72 98 64 70 64', 7, .5) + ramie('M82 92C100 108 122 118 146 122', 8, .62);
    } else if (poza === 'prowadzi') { // ona idzie w prawo i ciągnie go za rękę; on za nią
      s += sc(ON_STOI, .62, '-46 0') + `<g transform="translate(232 0) scale(-1 1)">${sc(ONA_STOI, .5)}${sc(ONA_WLOSY, .5)}</g>` + ramie('M98 92C86 108 72 116 56 118', 7, .5) + ramie('M40 92C46 104 50 112 54 118', 8, .62) + `<circle fill="${K('cien-sciana')}" fill-opacity=".6" cx="55" cy="118" r="5"/>`;
    } else { // na posłaniu: leżą obok siebie, on za nią z ręką na jej talii
      s += `<path fill="${K('cien-sciana')}" fill-opacity=".4" d="M0 140L200 140L200 150L0 150Z"/>`;
      s += `<g transform="translate(-30 -44) scale(1.3)">${sc(POSLANIE_PODUSZKA, .5)}${sc(POSLANIE_ON, .5)}${sc(POSLANIE_ONA, .62)}${ramie('M68 110C82 110 98 114 112 122', 5, .5)}</g>`;
    }
    s += '</g>';
    s += `<rect ${o('podloga')} x="-5" y="176" width="210" height="30"/>`;
    if (poza === 'poslanie') s += RR(-6, 150, 212, 30, 6, o('len-d')) + P('M-6 158C60 154 140 160 206 156', ln(.3, 1.2)) + RR(-6, 176, 212, 30, 3, o('drewno3'));
    else s += P('M8 196C10 184 26 180 44 184C56 186 60 194 58 200Z', o('g-tunika')) + RR(6, 182, 40, 4, 2, o('pas')) + RR(62, 172, 9, 18, 3, o('drewno3')) + RR(72, 176, 9, 14, 3, o('drewno3')) + P('M124 200C126 186 146 180 168 184C184 186 194 192 196 200Z', o('suknia')) + P('M116 198C118 186 134 184 146 190C150 194 150 198 148 202Z', o('len'));
    return s + swieca(poza === 'poslanie' ? 186 : 100, poza === 'poslanie' ? 128 : 142, poza === 'poslanie' ? 22 : 40, t);
  }

  // Bogna tyłem w koszuli, suknia u stóp; podSwiatlo: świeca przed nią, len prześwieca
  const KOSZULA_TYL = sym([100, 56], [[[92, 55], [84, 56], [78, 60]], [[71, 62], [67, 70], [68, 80]], [[69, 92], [74, 100], [76, 110]], [[74, 122], [66, 132], [66, 146]], [[66, 170], [68, 190], [68, 214]], [[80, 216], [92, 217], [100, 217]]]);
  function wKoszuli(t, podSwiatlo) {
    let s = sciana() + `<rect ${o('podloga')} x="-5" y="182" width="210" height="30"/>`;
    if (podSwiatlo) s += swieca(100, 52, 26, t) + blask(100, 48, 120, t, .85);
    else s += RR(150, 40, 12, 170, 3, o('drewno3')) + RR(10, 120, 34, 6, 2, o('drewno2')) + P('M14 126L12 190M40 126L42 190', ln(.9, 4, 'drewno3')) + swieca(27, 92, 28, t) + blask(27, 86, 110, t, .55);
    s += '<g transform="translate(20 6) scale(.8)">';
    const nogi = kaps(89, 212, 91, 236, 5, podSwiatlo ? 'cien-cialo' : 'b-skora-c') + kaps(111, 212, 109, 236, 5, podSwiatlo ? 'cien-cialo' : 'b-skora-c');
    s += nogi + P('M56 246C60 230 78 226 100 228C122 226 140 230 144 246Z', o('suknia')) + P('M70 242Q74 234 84 231M100 230L100 246M118 232Q126 234 130 242', ln(.3, 1.2)) + P('M78 231C88 227 112 227 122 231', ln(.8, 3, 'gorset'));
    if (podSwiatlo) {
      s += P(RAMIE_TYL, `fill="${K('cien-cialo')}"`) + P(mx(RAMIE_TYL), `fill="${K('cien-cialo')}"`) + P(CIALO_TYL, `fill="${K('cien-cialo')}"`);
      s += P(KOSZULA_TYL, `fill="${K('len')}" fill-opacity=".45" stroke="${I()}" stroke-width="1.2" stroke-linejoin="round"`);
    } else {
      s += P(RAMIE_TYL, o('b-skora')) + P(mx(RAMIE_TYL), o('b-skora2'));
      s += P(KOSZULA_TYL, o('len'));
      const c = clip(KOSZULA_TYL);
      s += `<g clip-path="url(#${c})">${cienBok(96, 140, .35)}</g>` + P('M74 104C78 112 78 118 74 124M126 104C122 112 122 118 126 124', ln(.25, 1)) + P('M80 150C80 170 78 190 80 212M100 150L100 214M120 150C120 170 122 190 120 212', ln(.2, 1));
    }
    const rek = 'M79 60C68 60 61 70 60 84L72 88C72 78 74 70 79 64Z';
    s += P(rek, podSwiatlo ? `fill="${K('len')}" fill-opacity=".45" stroke="${I()}" stroke-width="1.2"` : o('len')) + P(mx(rek), podSwiatlo ? `fill="${K('len')}" fill-opacity=".45" stroke="${I()}" stroke-width="1.2"` : o('len-c'));
    s += E(67, 151, 5.5, 6, podSwiatlo ? fl('cien-cialo') : o('b-skora')) + E(133, 151, 5.5, 6, podSwiatlo ? fl('cien-cialo') : o('b-skora2'));
    s += glowaTyl(100, 34, 16, 19) + P(WLOSY_TYL, o('b-wlosy')) + P('M92 42C90 62 89 82 92 98M108 42C110 62 111 82 108 98', ln(.25, 1));
    return s + '</g>';
  }

  // Bogna przodem (5A koszula / 5B płaszcz): głowa z silnika gry, ciało z biustem i talią
  function przodem(t, w) {
    let s = sciana() + RR(176, -5, 30, 210, 3, o('drewno3')) + blask(10, 70, 130, t, .6);
    const g = glowa(bognaF({ mruz: w === 'piersi' ? .5 : .62, mouth: 'lipsSmile' }), bognaL(), { helm: 'none' }, 100, 50, 1.5);
    s += g.tyl;
    const T = 'M100 94C84 94 62 96 54 104C48 110 50 122 56 128C60 150 70 168 72 184C70 192 66 198 64 206L136 206C134 198 130 192 128 184C130 168 140 150 144 128C150 122 152 110 146 104C138 96 116 94 100 94Z';
    s += P('M91 72L91 100L109 100L109 72Z', o('b-skora'));
    s += P(T, o('b-skora'));
    const c = clip(T), lB = 'M57 132C55 152 70 166 86 163C93 161 97 157 99 154', pB = mx(lB);
    if (w === 'koszula') {
      s += `<g clip-path="url(#${c})"><path ${o('len')} d="M30 146L66 133C80 128 91 140 99 158C105 140 111 118 117 100L134 93L220 93L220 220L30 220Z"/>`;
      s += `<path ${fl('len-c', .7)} d="M60 162C74 172 92 170 100 160C110 170 128 172 142 162L150 220L50 220Z"/></g>`;
      s += P(lB, ln(.5, 1.3)) + P(pB, ln(.5, 1.3)) + P('M99 132Q100 145 99 156', ln(.45, 1.1)) + P('M60 106Q76 112 92 106', ln(.3, 1)) + P('M60 128Q72 122 84 128', ln(.2, 1));
      s += P('M66 186Q100 192 134 186', ln(.6, 2.4, 'len-d'));
      s += P('M146 104C156 112 158 136 156 160C156 176 156 192 158 206L136 206C138 180 142 150 144 128Z', o('len')) + P('M150 120C152 150 150 180 152 204', ln(.25, 1));
      const reka = 'M56 104C44 110 39 130 40 150C40 160 42 168 47 172C59 166 74 156 86 150L89 139C77 144 63 151 55 155C55 140 58 122 63 112Z';
      s += P(reka, o('b-skora')) + E(91, 143, 8, 7, o('b-skora')) + P('M86 141L95 139M86 145L96 144M87 149L95 148', ln(.35, 1)) + E(93, 139, 2, 1.4, fl('kostki', .6));
    } else { // piersi: koszula zsunięta do pasa; jedną pierś kryje kosmyk włosów, drugą dłoń z rąbkiem koszuli
      const lP = 'M58 124C50 140 54 160 70 166C82 170 94 164 99 152', pP = mx(lP);
      s += P(lP, ln(.6, 1.3)) + P(pP, ln(.6, 1.3)) + P('M99 128C100 138 100 146 99 152', ln(.45, 1.1)) + P('M62 120C70 116 80 118 88 124', ln(.25, 1)) + P(mx('M62 120C70 116 80 118 88 124'), ln(.25, 1)) + P('M60 106Q76 112 92 106', ln(.22, 1)) + P(mx('M60 106Q76 112 92 106'), ln(.22, 1));
      s += P('M56 182C70 174 130 174 144 182C148 192 150 200 152 210L48 210C50 200 52 192 56 182Z', o('len')) + P('M62 186Q100 180 138 186M70 194L66 210M100 186L100 210M128 194L134 210', ln(.3, 1.1));
      // lewa ręka (po lewej kadru) w dół, dłoń trzyma koszulę na biodrze
      s += P('M56 104C46 110 42 128 42 148C42 160 44 170 48 178L58 176C55 164 55 150 56 136C57 124 60 112 63 108Z', o('b-skora')) + E(54, 182, 7, 8, o('b-skora'));
      // kosmyk przez lewe ramię na lewą pierś
      s += P('M76 78C66 92 62 110 64 128C66 142 70 154 78 166C82 170 88 168 88 162C84 150 82 138 82 124C82 108 86 94 92 84Z', o('b-wlosy')) + P('M74 96C72 116 74 140 82 160', ln(.3, 1)) + P('M84 92C82 112 82 132 86 150', ln(.25, 1));
      // prawa ręka: łokieć w dół, dłoń z rąbkiem koszuli na prawej piersi
      s += P('M144 104C154 110 158 128 156 146C155 156 152 164 146 170L136 164C140 156 142 146 142 136C142 126 140 116 136 110Z', o('b-skora2'));
      s += P('M106 140C112 132 124 130 134 134C142 138 146 148 142 156C136 162 124 164 114 160C106 156 102 148 106 140Z', o('len')) + P('M110 146C118 142 128 142 138 146', ln(.3, 1));
      s += E(136, 156, 9, 8, o('b-skora2')) + E(134, 152, 2, 1.4, fl('kostki', .5));
    }
    s += g.przod;
    return s + sylwetkaGiermka();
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
