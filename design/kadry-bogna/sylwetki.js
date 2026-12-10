/* Sylwetki do kadrów cieni (przerywniki „Noc u Bogny”).
 * Głowy z profilem liczonym z ustawień postaci (nos, usta, broda, szczęka, włosy, zarost z edytora postaci),
 * ciało z części: tułów z profilu (biust, brzuch, biodra z body), szyja, ręce i nogi zwężane ku dłoniom i stopom.
 * Części rysowane pełnym kolorem w grupie, przezroczystość ma grupa: zlewają się w jeden cień bez szwów.
 * Układ lokalny: stopy w (0,0), wzrost 186, postać patrzy w lewo (−x). lustro = patrzy w prawo. */
window.Sylwetki = (() => {
  const f1 = v => +(+v).toFixed(1), rad = a => a * Math.PI / 180;
  // kończyna zwężana: punkty [x,y,szerokość]; obrys z zaokrąglonymi stawami
  const konczyna = pts => {
    const L = [], R = [];
    pts.forEach((p, i) => {
      const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1, nx = -dy / n, ny = dx / n, w = p[2] / 2;
      L.push([p[0] + nx * w, p[1] + ny * w]); R.push([p[0] - nx * w, p[1] - ny * w]);
    });
    const P = [...L, ...R.reverse()];
    return `<path d="M${P.map(q => f1(q[0]) + ' ' + f1(q[1])).join('L')}Z"/>` + pts.map(p => `<circle cx="${f1(p[0])}" cy="${f1(p[1])}" r="${f1(p[2] / 2)}"/>`).join('');
  };
  const C = (...q) => 'C' + q.map(p => f1(p[0]) + ' ' + f1(p[1])).join(' ');

  /* --- profil głowy z ustawień twarzy (F, look). Wysokość 30: czubek y=−30, broda y=0, ucho x≈0, twarz w lewo.
   * Trzy równe piętra twarzy (czoło, nos, usta z brodą), nos, usta, broda i szczęka z ustawień postaci. --- */
  const NOS = { n_long: { d: 1.2, h: 0, z: .4 }, n_roman: { d: 1.15, h: .9, z: 0 }, n_greek: { d: 1, h: 0, z: 0 }, n_button: { d: .7, h: -.4, z: -.6 }, n_broad: { d: .95, h: .2, z: .2 } };
  const HG = 1; // skala głowy w ciele (30 jednostek przy wzroście 186, jak w grze nieco większa)
  function profil(F, Lk, m) {
    const tf = F.tf || {}, nos = NOS[F.nose] || { d: 1, h: .3, z: 0 }, ns = (tf.nos && tf.nos.s) || 1;
    const us = Math.min(1.6, ((tf.usta && tf.usta.s) || 1) * ((tf.usta && tf.usta.sy) || 1)), ch = F.chin ?? .45, bd = Lk.beard ? .5 : 0;
    const fx = -11.4, br = m ? 1.2 : .5, np = 1.3 + 1.9 * Math.max(.6, ns) * nos.d + (m ? .5 : 0), lip = (m ? .5 : .75) * us;
    const T = [fx - np, -9.8 + nos.z * .5], chx = fx - .1 - Math.max(0, ch - .1) * 2.2 - bd, sq = F.jawShape === 'square';
    const d = `M0 -29.4` + C([-6, -29.4], [fx + 1.4, -27.2], [fx + .4, -23.4])                               // czubek, czoło
      + C([fx - .1, -21], [fx - br, -19], [fx - br, -17.6]) + C([fx - br * .8, -16.6], [fx + .3, -16.2], [fx + .3, -15.6]) // łuk brwiowy, nasada nosa
      + C([fx - .2 - nos.h * .6, -14.4], [T[0] + .9 - nos.h * .3, T[1] - 2.2], T)                                     // grzbiet (garb rzymskiego), czubek
      + C([T[0] - .2, T[1] + .9], [T[0] + 1, T[1] + 1.5], [fx + .3, -8.8])                                 // podstawa nosa
      + C([fx - lip * .3, -8.4], [fx - lip, -7.4], [fx - lip, -6.6]) + C([fx - lip * .8, -6], [fx + .2, -5.8], [fx + .3, -5.6]) // warga górna, kącik
      + C([fx - lip * .7, -5.2], [fx - lip * .8, -4.2], [fx - lip * .2, -3.8]) + C([fx + .5, -3.5], [fx + .7, -3], [fx + .5, -2.6]) // warga dolna, bruzda
      + C([chx, -2.2], [chx - .3, -.9], [chx + .6, -.2]) + C([chx + 1.4, .4], [fx + 3.4, .5 + bd * .4], [fx + 5, .1 + bd * .3]) // broda
      + C([-3, -1.2], [-.4, sq ? -3 : -2.4], [sq ? 2.4 : 1.8, sq ? -5.4 : -4.6])                                // spód żuchwy, kąt
      + C([4, -5.8], [6, -6], [7.6, -6.2]) + C([9.6, -8], [10.8, -12], [10.8, -16.4])                      // kark, potylica
      + C([10.8, -23.4], [6.4, -29.4], [0, -29.4]) + 'Z';
    let w = '';
    if (Lk.style === 'short' || Lk.style === 'swept' || Lk.style === 'messy') // krótkie: czapa nad czołem, karkiem do ucha
      w = `M${fx + .6} -23.6` + C([fx + .2, -28.6], [-5, -32], [1, -32]) + C([9, -32], [13.4, -25], [13, -17]) + C([12.8, -12], [11, -8], [8.6, -5.6])
        + C([9.6, -10], [10, -14], [9.6, -18]) + C([8.6, -24], [3, -26.6], [-3, -26.4]) + C([-6, -26.2], [-8.6, -25.2], [fx + .6, -23.6]) + 'Z';
    else if (Lk.style !== 'bald') // rozpuszczone (noc): z czubka po potylicy, falą do łopatek
      w = `M${fx + .8} -23` + C([fx + .2, -29], [-5, -32], [1, -32]) + C([10, -32], [14.6, -24], [13.6, -15]) + C([13, -7], [15, 1], [14.4, 9]) + C([14, 17], [16, 24], [13, 32])
        + C([10, 35], [6.4, 33], [6, 29]) + C([8, 23], [6.6, 17], [7.8, 10]) + C([8.6, 3], [9.4, -2], [9.8, -6]) + C([11, -13], [10, -22], [5, -25.6]) + C([0, -27.6], [-6, -26.4], [fx + .8, -23]) + 'Z';
    return { d, w, usta: [fx - lip * .9, -5.6] };
  }

  /* --- tułów z profilu (bok): z body edytora; biust, brzuch, pośladki. Kobieta: v2 (ch, wa, hp, tum, bsz). --- */
  function tulow(B) {
    if (B.fem) {
      const bz = Math.min(1.2, B.bsz ?? .5), b = 3 + bz * 4.5, tum = (B.tum || 0) * .45, hp = (B.hp || 34) / 34, wa = (B.wa || 25) / 25;
      const p = -9.5 * wa;                                                     // płaszczyzna brzucha
      return `M-4 -150` + C([-8, -148], [-10, -144], [-10.5, -139]) + C([-11 - b * .5, -136.5], [-10 - b, -131], [-10 - b, -126])
        + C([-10 - b, -120], [-8 - b * .6, -116.5], [p - 1, -116]) + C([p - tum * .5, -112], [p - tum, -106], [p - tum * .9, -100])
        + C([p - tum * .6, -94], [-8, -89], [-4, -87]) + `L${f1(5 * hp)} -87` + C([11 * hp, -88], [15.5 * hp, -93], [15 * hp, -101])
        + C([14.6 * hp, -108], [9.5, -113], [9, -119]) + C([9, -128], [12, -139], [10.5, -147]) + C([9.4, -152], [4, -155.6], [-1, -154]) + C([-2.6, -153], [-3.6, -151.6], [-4, -150]) + 'Z';
    }
    const k = (B.sw || 31) / 31, bel = B.belly || 0;
    return `M-5 -152` + C([-11 * k, -149], [-14.5 * k, -142], [-14.5 * k, -133]) + C([-14.5 * k, -125], [-12.5 - bel, -117], [-12 - bel, -109])
      + C([-11.6 - bel, -101], [-11, -94], [-8, -88]) + 'L8 -88' + C([12, -91], [13.6, -97], [12.6, -104]) + C([11.4, -112], [10, -120], [11.2, -129])
      + C([13 * k, -138], [13 * k, -148], [9, -153]) + C([4, -156], [-1, -155.4], [-5, -152]) + 'Z';
  }

  /* --- postać z modelu: C = {body, face, look} (jak w edytorze) --- */
  const model = (Cm, m) => {
    const B = Cm.body, sk = B.fem ? .86 : 1;
    return { C: Cm, m, prof: profil(Cm.face, Cm.look, m), tul: tulow(B), s0: B.h || 1,
      szyja: [[1.5, -157.5], [2.5, -150], (m ? 10.5 : 8.6) * (B.nw || 1)], bark: [2, -147.5],
      biodra: [[-2, -92], [5, -92]], noga: [(B.fem ? 14 * (B.udo || 1) : 13), m ? 8.4 : 7.4, m ? 5.4 : 4.6],
      reka: [(B.arm || 15) * .62 * sk + 1.5, (B.arm || 15) * .46 * sk + 1.2, (B.fr || 9) * .4 + .8], dlon: m ? 3.8 : 3.2 };
  };
  // transformacje: ciało (pozycja, skala, lustro), tułów obrócony wokół bioder, głowa wokół szczytu szyi
  const glowaTr = (M) => { const [nx, ny] = M.szyja[0]; return { nx, ny }; };
  // punkt (x,y) z układu głowy do świata
  function wGlowie(M, o, p) {
    const s = o.s * M.s0, lx = o.lustro ? -1 : 1, [nx, ny] = M.szyja[0];
    let x = p[0] * HG + nx - 1, y = p[1] * HG + ny + 1.5;
    const rot = (x0, y0, a, cx, cy) => { const c = Math.cos(rad(a)), sn = Math.sin(rad(a)); return [cx + (x0 - cx) * c - (y0 - cy) * sn, cy + (x0 - cx) * sn + (y0 - cy) * c]; };
    [x, y] = rot(x, y, o.glowaRot || 0, nx, ny); [x, y] = rot(x, y, o.tulowRot || 0, 0, -88);
    return [o.x + x * s * lx, o.y + y * s];
  }
  const lok = (M, o, X, Y) => [(X - o.x) / (o.s * M.s0 * (o.lustro ? -1 : 1)), (Y - o.y) / (o.s * M.s0)];
  // o: {x, y, s, lustro, nogi:[[kolano, kostka, pieta?]x2], rece:[[łokieć, dłoń]x2], tulowRot, glowaRot, bezNog}
  function postac(M, o) {
    const s = o.s * M.s0, sx = s * (o.lustro ? -1 : 1);
    let nogi = '';
    if (!o.bezNog) o.nogi.forEach(([kol, kos, pieta], i) => {
      const bio = M.biodra[i], [wb, wk, wa] = M.noga;
      nogi += konczyna([[bio[0], bio[1], wb], [(bio[0] + kol[0]) / 2, (bio[1] + kol[1]) / 2, wb * .84], [kol[0], kol[1], wk], [kol[0] + (kos[0] - kol[0]) * .35 + 1.2, kol[1] + (kos[1] - kol[1]) * .35, wk * 1.05], [kos[0], kos[1], wa]]);
      nogi += pieta ? konczyna([[kos[0], kos[1], wa], [kos[0] - 3, kos[1] + 4, wa * .8]]) : konczyna([[kos[0], kos[1], wa], [kos[0] - 8, kos[1] + 2.5, wa * .7]]);
    });
    const g = glowaTr(M, o);
    const glowa = `<g transform="rotate(${o.glowaRot || 0} ${g.nx} ${g.ny}) translate(${g.nx - 1} ${g.ny + 1.5}) scale(${HG})"><path d="${M.prof.d}"/>${M.prof.w ? `<path d="${M.prof.w}"/>` : ''}</g>`;
    const rece = (o.rece || []).map(([lk, dl]) => konczyna([[...M.bark, M.reka[0]], [lk[0], lk[1], M.reka[1]], [dl[0], dl[1], M.reka[2]]]) + `<ellipse cx="${f1(dl[0])}" cy="${f1(dl[1])}" rx="${M.dlon}" ry="${f1(M.dlon * 1.25)}"/>`).join('');
    const gora = `<g transform="rotate(${o.tulowRot || 0} 0 -88)"><path d="${M.tul}"/>${konczyna([[...M.szyja[0], M.szyja[2]], [...M.szyja[1], M.szyja[2] * 1.2]])}${glowa}${rece}</g>`;
    return `<g transform="translate(${f1(o.x)} ${f1(o.y)}) scale(${f1(sx * 1000) / 1000} ${f1(s * 1000) / 1000})">${nogi}${gora}</g>`;
  }
  return { model, postac, profil, wGlowie, lok, konczyna, HG };
})();
