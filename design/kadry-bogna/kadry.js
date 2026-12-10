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
  const CIALO_TYL = 'M80 58C72 60 70 70 74 80C78 92 82 98 84 104C77 114 67 122 67 135C67 149 75 159 81 170C83 178 85 186 87 194L98 194C98 182 99 164 100 149C101 164 102 182 102 194L113 194C115 186 117 178 119 170C125 159 133 149 133 135C133 122 123 114 116 104C118 98 122 92 126 80C130 70 128 60 120 58C108 54 92 54 80 58Z';
  const WLOSY_TYL = 'M84 30C80 44 84 56 80 70C77 82 82 90 84 98C90 102 95 99 100 103C105 99 110 102 116 98C118 90 123 82 120 70C116 56 120 44 116 30Z';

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
    plecy(t) { // 4A: suknia opadła do stóp, Bogna tyłem w cieniu świecy
      let s = sciana() + `<rect ${o('podloga')} x="-5" y="182" width="210" height="30"/>`;
      s += RR(160, 30, 12, 176, 3, o('drewno3')) + RR(150, 120, 60, 70, 6, o('len-d')) + P('M150 140L210 136', ln(.3, 1));
      s += RR(14, 134, 34, 6, 2, o('drewno2')) + P('M18 140L16 184M44 140L46 184', ln(.9, 4, 'drewno3')) + swieca(31, 106, 28, t) + blask(31, 100, 104, t, .55);
      const reka = 'M79 60C65 63 58 80 59 96C60 106 61 116 63 125L72 125C71 115 69 105 69 96C69 84 74 72 82 66Z';
      s += P(reka, o('b-skora')) + `<circle ${o('b-skora')} cx="67" cy="128" r="5"/>` + P(mx(reka), o('b-skora2')) + `<circle ${o('b-skora2')} cx="133" cy="128" r="5"/>`;
      s += P(CIALO_TYL, o('b-skora'));
      const c = clip(CIALO_TYL);
      s += `<g clip-path="url(#${c})"><path ${fl('b-cien', .38)} d="M112 40C122 90 134 130 120 200L220 200L220 40Z"/>${cienDol(108, 196, .55)}</g>`;
      s += P('M100 68Q101 88 100 108', ln(.22, 1)) + P('M84 80Q90 87 96 83', ln(.22, 1)) + P(mx('M84 80Q90 87 96 83'), ln(.22, 1));
      s += E(94, 113, 1.4, 1, ln(.35, 1)) + E(106, 113, 1.4, 1, ln(.35, 1));
      s += P('M100 119Q100.6 133 100 147', ln(.45, 1)) + P('M76 145Q88 153 99 148', ln(.35, 1)) + P(mx('M76 145Q88 153 99 148'), ln(.35, 1));
      s += P('M57 200C60 186 78 181 100 183C122 181 140 186 143 200Z', o('suknia')) + P('M70 198Q74 190 84 187M100 186L100 200M118 188Q126 190 130 198', ln(.3, 1.2)) + P('M78 186C88 182 112 182 122 186', ln(.8, 3, 'gorset'));
      s += glowaTyl(100, 33, 16, 19) + P(WLOSY_TYL, o('b-wlosy'));
      s += P('M92 40C90 60 90 80 92 96M100 40L100 98M108 40C110 60 110 80 108 96', ln(.3, 1)) + P('M90 22C86 32 86 44 88 54', ln(.8, 1, 'siwe'));
      return s;
    },
    zaslona(t) { // 4B: cień na płótnie
      let s = sciana() + RR(6, 10, 188, 6, 2, o('drewno2'));
      s += RR(16, 14, 168, 196, 0, o('len-c')) + blask(112, 104, 92, t, .75);
      for (let x = 30; x < 184; x += 20) s += P(`M${x} 16C${x - 2} 80 ${x + 2} 140 ${x} 210`, ln(.18, 3, 'len-d'));
      for (let x = 24; x < 184; x += 32) s += `<circle ${o('zelazo', 1)} cx="${x}" cy="13" r="4"/>`;
      const cien = 'M96 30C86 30 80 38 80 46C80 50 78 52 76 55L80 57C80 60 82 62 86 62L88 64L88 70C80 74 73 82 71 92C69 100 72 106 80 108C84 112 86 118 86 124C84 132 82 140 82 150C82 166 86 182 88 210L106 210C108 184 110 168 112 154C119 146 121 136 117 128C112 120 108 114 108 104C108 92 110 80 108 70C108 64 106 60 106 56C110 50 112 40 106 34C104 31 100 30 96 30Z';
      s += `<g fill="${K('cien-sciana')}" fill-opacity=".55">` + P(cien, '') + P('M104 34C114 40 117 60 112 82L106 80C108 62 106 48 100 40Z', '') + `</g><path d="M96 68L90 40L80 16" fill="none" stroke="${K('cien-sciana')}" stroke-opacity=".55" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/>`;
      s += P('M30 14L54 14C56 30 54 46 56 58L50 62L46 54L40 64L34 56L28 60C30 46 28 30 30 14Z', o('suknia')) + P('M36 16L36 56', ln(.7, 4, 'gorset')) + P('M60 14L72 14L71 40L61 38Z', o('len'));
      return s + sylwetkaGiermka('l');
    },
    halka(t) { // 4C: koszula pod światło, sama sylwetka
      let s = sciana() + `<rect ${o('podloga')} x="-5" y="182" width="210" height="30"/>`;
      s += swieca(100, 66, 30, t) + blask(100, 62, 110, t, .8);
      s += P(CIALO_TYL, `fill="${K('cien-cialo')}"`);
      s += P('M72 60Q100 53 128 60C138 64 142 80 136 92L131 90C134 110 140 140 145 178Q100 184 55 178C60 140 66 110 69 90L64 92C58 80 62 64 72 60Z', `fill="${K('len')}" fill-opacity=".5" stroke="${I()}" stroke-width="1.2" stroke-linejoin="round"`);
      s += P('M100 149Q100 160 100 176', ln(.3, 1)) + P('M80 150Q90 156 99 152', ln(.25, 1)) + P(mx('M80 150Q90 156 99 152'), ln(.25, 1));
      s += glowaTyl(100, 33, 16, 19) + P(WLOSY_TYL, o('b-wlosy')) + P('M92 40C90 60 90 80 92 96M108 40C110 60 110 80 108 96', ln(.3, 1));
      return s;
    },
    koszula(t) { return przodem(t, 'koszula'); },
    plaszcz(t) { return przodem(t, 'plaszcz'); },
    cienie(t) {
      const d = mig(t) * .8;
      let s = `<rect ${fl('sciana1')} width="200" height="200"/>` + blask(100, 140, 150, t, .6);
      for (let x = -4; x < 200; x += 23) s += P(`M${x} 0L${x} 178`, ln(.25, 1));
      const on = 'M62 58C62 44 72 40 82 40C92 40 98 48 98 56L102 62L98 64C98 70 96 76 90 78L92 86C108 90 116 100 118 120L118 210L18 210L18 120C22 100 40 90 64 86L66 78C62 72 62 66 62 58Z';
      const ona = 'M138 56C138 44 130 40 120 40C110 40 104 48 104 56L100 62L104 64C104 70 106 76 112 78L110 86C100 92 94 104 94 116C94 124 98 128 104 130C100 140 98 150 98 162L98 210L184 210L184 120C180 100 160 90 138 86L136 78C140 72 142 66 138 56Z';
      s += `<g fill="${K('cien-sciana')}" fill-opacity=".6"><g transform="translate(${-d} 0)">${P(on, '')}</g><g transform="translate(${d} 0)">${P(ona, '')}${P('M136 50C148 60 151 90 146 112L138 110C140 90 138 70 130 58Z', '')}</g></g>`;
      s += `<rect ${o('podloga')} x="-5" y="176" width="210" height="30"/>`;
      s += P('M8 196C10 184 26 180 44 184C56 186 60 194 58 200Z', o('g-tunika')) + P('M14 188Q30 182 50 190', ln(.4, 3, 'g-tunika-c')) + RR(6, 182, 40, 4, 2, o('pas')) + RR(62, 172, 9, 18, 3, o('drewno3')) + RR(72, 176, 9, 14, 3, o('drewno3'));
      s += P('M124 200C126 186 146 180 168 184C184 186 194 192 196 200Z', o('suknia')) + P('M134 192Q150 186 176 190', ln(.6, 3, 'gorset')) + P('M118 186C122 180 134 180 140 186Z', o('len'));
      return s + swieca(100, 142, 40, t);
    },
    gasnie(t) {
      let s = `<rect ${fl('czern')} width="200" height="200"/>` + blask(100, 96, 34, 0, .12);
      s += RR(84, 104, 32, 110, 4, o('wosk-c')) + P('M86 104C86 112 90 116 90 124C90 128 94 128 94 122C94 114 96 110 98 104Z', fl('wosk')) + E(100, 104, 16, 3, o('wosk'));
      s += P('M100 103L100 94', ln(1, 1.6)) + `<circle ${fl(t % 2 ? 'zar' : 'kostki')} cx="100" cy="93.5" r="1.4"/>`;
      s += P('M100 92C96 84 104 76 100 68C96 60 104 52 100 44C96 36 104 28 100 18', `fill="none" stroke="${K('dym')}" stroke-opacity=".7" stroke-width="2" stroke-linecap="round" stroke-dasharray="10 6" stroke-dashoffset="${t * 6}"`);
      return s;
    },
    swit(t) {
      let s = `<rect ${fl('swit-sciana')} width="200" height="200"/>`;
      for (let x = -4, i = 0; x < 200; x += 23, i++) s += RR(x + 1, -4, 21, 210, 3, fl(i % 2 ? 'swit-sciana2' : 'swit-sciana'));
      s += RR(22, 18, 56, 46, 3, o('swit-niebo')) + RR(22, 18, 56, 16, 3, fl('swit-niebo2')) + P('M50 18L50 64M22 41L78 41', `fill="none" stroke="${K('swit-drewno')}" stroke-width="4"`) + RR(20, 16, 60, 50, 3, `fill="none" stroke="${I()}" stroke-width="1.2"`);
      s += P('M30 66L60 176L140 176L84 66Z', `fill="${K('swit-niebo2')}" fill-opacity=".1"`);
      s += RR(-6, 120, 212, 40, 6, o('swit-len')) + RR(-6, 156, 212, 50, 3, o('swit-drewno'));
      s += E(162, 116, 34, 12, o('swit-len'));
      const G = C39.HEROES.giermek, gh = glowa({ ...G.face, eyes: 'sen', mouth: 'flat' }, { ...G.look, skin: K('swit-skora') }, { helm: 'none' }, 160, 106, .78, -78);
      s += gh.przod;
      s += P('M112 120C130 112 170 112 206 116L206 158L112 158C106 146 106 130 112 120Z', o('swit-pierzyna')) + [124, 140, 156, 172, 188].map(x => P(`M${x} 118L${x - 2} 158`, ln(.7, 3, 'swit-pas'))).join('');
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

  // Bogna przodem (5A koszula / 5B płaszcz): głowa z silnika gry, ciało z biustem i talią
  function przodem(t, w) {
    let s = sciana() + RR(176, -5, 30, 210, 3, o('drewno3')) + blask(10, 70, 130, t, .6);
    const g = glowa(bognaF({ mruz: w === 'plaszcz' ? .5 : .62, mouth: 'lipsSmile' }), bognaL(), { helm: 'none' }, 100, 50, 1.5);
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
    } else {
      s += `<g clip-path="url(#${c})"><path ${o('plaszcz')} d="M30 150C46 132 72 130 100 136C128 130 154 132 170 150L170 220L30 220Z"/>`;
      s += `<path ${fl('plaszcz-c', .6)} d="M30 182L170 182L170 220L30 220Z"/><path ${ln(.3, 1)} d="M100 140L100 206"/></g>`;
      s += P('M40 150C56 132 78 128 100 134C122 128 144 132 160 150C146 140 124 136 100 142C76 136 54 140 40 150Z', o('plaszcz-j'));
      s += P('M99 122Q100 130 99 137', ln(.45, 1.1)) + P('M70 126Q82 120 96 130', ln(.18, 1)) + P(mx('M70 126Q82 120 96 130'), ln(.18, 1));
      const ramie = 'M56 104C46 110 42 126 44 142L58 142C58 128 60 118 64 112Z';
      s += P(ramie, o('b-skora')) + P(mx(ramie), o('b-skora2'));
      const rek = 'M40 140C38 156 42 170 52 176C70 172 92 166 108 160L104 148C88 152 70 156 58 158C58 152 58 146 60 140Z';
      s += P(rek, o('plaszcz-j')) + P(mx(rek), o('plaszcz'));
      s += E(110, 154, 6.5, 6, o('b-skora')) + E(90, 156, 6.5, 6, o('b-skora2'));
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
