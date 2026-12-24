/* nowe.js — próba: ludziki w ujęciu 3/4 i nowe sylwetki kobiet (silnik: assets/js/ui/ludziki-v63.js).
 * D = wynik buduj() z gry, K = kolor po nazwie bez --lu-. Każda funkcja zwraca siatkę jak person().
 * skos(c, f, tyl, duzy): 3/4 w prawo, tyl = widok zza pleców, duzy = wersja o 2 piksele wyższa.
 * kobieta(c, dir, f): dir = down | up | side | skos | skostyl. */
function nowe(D, K) {
  const { grid, dk, weapon, CX, BASE } = D;
  const SK = K('skora'), SK2 = K('skora-ciemna'), OL = K('obrys'), ST = K('stal'), STD = K('stal2'), LEN = K('jagna-trim');

  /* Broń w dłoni. Wszyscy są praworęczni. Siatka zawsze idzie w prawo (lewa strona to odbicie siatki), więc o ręce decyduje kierunek:
   *   w prawo do widza i w lewo od widza: prawa ręka jest z tyłu siatki (kolumna x0-1), tarcza z przodu;
   *   w lewo do widza i w prawo od widza: prawa ręka jest z przodu siatki (kolumna x1+1), tarcza z tyłu.
   * przod = prawa ręka jest z przodu siatki. Broń idzie z dłoni skosem 45° w górę i do przodu, jak na kartach postaci.
   * 'dwie' = drzewce oburącz: jedna dłoń przy biodrze, druga przy piersi, głowica z przodu; 'pion' = kij oparty o ziemię.
   * x0…x1 = tułów, by = jego górny rząd, bh = wysokość, tyl = widok zza pleców (tułów zasłania broń trzymaną przed sobą). */
  const NOSI = { miecz: 'jedna', kord: 'jedna', noz: 'jedna', palka: 'jedna', buzdygan: 'jedna', siekiera: 'jedna', proca: 'jedna', mlot: 'dwie', topor: 'dwie', cep: 'dwie', wlocznia: 'dwie', kij: 'pion' };
  const DR = K('drewno'), JD = K('sznur'), KL = K('klinga'), KJ = K('klinga-jasna'), ZL = K('zloto'), PA = K('palka'), JC = dk(K('sznur'), .62);
  function bron(r, k, { x0, x1, by, bh, bob, tyl, rekaw, przod }) {
    const n = NOSI[k];
    if (n === 'pion') {
      const X = przod ? x1 + 2 : x0 - 2, a = przod ? x1 + 1 : x0 - 1;
      r(X, by - 3, 1, BASE - 1 + bob - by + 3, DR); r(a, by, 1, 3, rekaw); r(X, by + 2, 1, 1, SK);
      return;
    }
    // początek (dłoń) i punkty na skosie; za plecami widać tylko to, co wystaje poza tułów
    const dwie = n === 'dwie', hx = dwie ? x0 : przod ? x1 + 1 : x0, hy = dwie ? by + bh - 1 : przod ? by + 2 : by + bh - 1;
    const p = (i, kol, dx = 0, dy = 0, w = 1, h = 1) => { for (let a = 0; a < w; a++) for (let b = 0; b < h; b++) { const x = hx + i + dx + a, y = hy - i + dy + b; if (!(tyl && x <= x1 && x >= x0 - 1 && y >= by - 3)) r(x, y, 1, 1, kol) } };
    const m = x1 - x0; // tyle kroków skosu przechodzi przez tułów
    if (!dwie && przod) { r(x1 + 1, by, 1, 2, rekaw) }
    if (k === 'miecz') { for (let i = 2; i < 6; i++) { p(i, ST, 0, 1); p(i, i === 5 ? KJ : KL) } p(1, ZL, -1, -1); p(1, ZL); p(1, ZL, 1, 1) }
    if (k === 'kord') { for (let i = 2; i < 5; i++) { p(i, ST, 0, 1); p(i, i === 4 ? KJ : KL) } p(1, STD); p(1, STD, 1, 1) }
    if (k === 'noz') { p(1, DR); p(2, KL); p(3, KJ) }
    if (k === 'palka') { p(1, JC); p(2, JC); for (let i = 3; i < 6; i++) { p(i, JC, 0, 1); p(i, JD) } p(5, JD, 0, 1); p(3, ST, 0, 1); p(5, ST) }
    if (k === 'buzdygan') { for (let i = 1; i < 4; i++) { p(i, JC, 0, 1); p(i, JD) } p(4, STD, 0, -1, 2, 2); p(4, ST, 0, -2); p(4, ST, 2, 0); p(4, KL, 0, -1) }
    if (k === 'siekiera') { for (let i = 1; i < 5; i++) { p(i, JC, 0, 1); p(i, JD) } p(4, ST, 1, 0); p(4, KJ, 1, 1); p(4, KJ, 2, 0); p(4, KJ, 2, -1) }
    if (k === 'proca') { p(1, JD); p(2, JD); p(3, JD); p(4, DR, 0, -1, 2, 2); p(4, ST, 1, -1) }
    if (dwie) {
      const N = m + (k === 'wlocznia' ? 6 : k === 'cep' ? 4 : 3);
      for (let i = k === 'wlocznia' ? -2 : -1; i <= N; i++) { if (i < N) p(i, JC, 1, 0); p(i, JD) } // jaśniejszy grzbiet, ciemny spód: drzewce nie rozpada się na kropki
      if (k === 'wlocznia') { p(N, STD); p(N + 1, KL); p(N + 2, KJ); p(N + 1, ST, 0, 1) }
      if (k === 'mlot') { p(N, STD, -1, -2, 4, 3); p(N, ST, -1, -2, 4, 1); p(N, dk(STD, .8), 2, -1, 1, 2) }
      if (k === 'topor') { p(N, ST, 1, 0, 1, 2); p(N, KJ, 2, -1, 1, 4); p(N, KJ, 1, 2) }
      if (k === 'cep') { p(N, STD, 1, 0); p(N, PA, 2, 1, 1, 4) }
      r(x0 - 1, by, 1, bh - 1, rekaw); r(x1 + 1, by, 1, 1, rekaw);
      if (!tyl) { r(x0, by + bh - 1, 1, 1, SK); r(x1 + 1, by + bh - 2 - m, 1, 1, SK); r(x1 + 1, by + bh - 1 - m, 1, 1, rekaw) } else r(x1 + 1, by + 1, 1, 1, SK);
      return;
    }
    if (!przod && !tyl) { r(x0 - 1, by, 1, bh - 1, rekaw); r(x0, by + bh - 1, 1, 1, SK) } else if (!przod) { r(x0 - 1, by, 1, bh - 1, rekaw) } else r(hx, hy, 1, 1, SK);
  }

  function skos(c, f, tyl, duzy, o = {}) {
    if (c.dress) return kobieta(c, tyl ? 'skostyl' : 'skos', f);
    const g = o.g || grid(), r = g.r, cx = o.cx ?? CX, base = o.base ?? BASE, jazda = o.jazda, d = duzy ? 1 : 0, krok = f % 2, bob = krok && !jazda ? -1 : 0, B = c.big ? 1 : 0;
    const lh = jazda ? 0 : 4, bh = 4 + d + B, hh = 3 + d, ly = base - lh, by = ly - bh + bob, hy = by - hh;
    const x0 = cx - 1 - B, bw = 3 + d + B * 2, x1 = x0 + bw - 1; // tułów x0…x1, bliższa ręka z lewej, dalsza z prawej
    const sl = c.bare ? SK : c.sleeve || (c.helm ? STD : dk(c.top, .82)), l2 = dk(c.legs, .68), nw = 1 + B;
    // nogi: dalsza stoi o piksel wyżej, stopy wskazują kierunek marszu
    // ws = przesunięcie dolnej połowy nogi: w kroku jedna wysuwa się w przód i w dół, druga zostaje z tyłu
    const noga = (x, dol, ws, kol) => {
      const y1 = BASE - 1 - dol, p = Math.max(ly + bob + 1, y1 - 2);
      r(x, ly + bob, nw, p - ly - bob, kol); r(x + ws, p, nw, y1 - p, kol); r(x + ws, y1, nw + (ws < 0 ? 0 : 1), 1, OL);
    };
    const [dalD, dalW] = [[1, 0], [1, 1], [1, 0], [2, -1]][f], [bliD, bliW] = [[0, 0], [0, -1], [0, 0], [0, 1]][f];
    if (jazda) { /* nogi rysuje kon34 */ } else if (tyl) { noga(x0, dalD, dalW, l2); noga(x1 - nw + 1, bliD, bliW, c.legs) } else { noga(x1 - nw + 1, dalD, dalW, l2); noga(x0, bliD, bliW, c.legs) }
    // tułów: jasna strona od przodu, ciemna krawędź z tyłu
    const nosi = !jazda && !o.bezBroni && NOSI[c.w], przod = !!o.lewo !== !!tyl; // przod: prawa ręka po stronie marszu
    const wPrzodzie = nosi && (nosi === 'dwie' || przod), wTyle = nosi && (nosi === 'dwie' || !przod);
    if (!wPrzodzie) { r(x1 + 1, by + 1, 1, bh - 2, dk(sl, .72)); r(x1 + 1, by + bh - 2 + (f === 1 ? -1 : 0), 1, 1, tyl ? dk(SK, .8) : SK2) }
    r(x0, by, bw, bh, c.top); r(x0, by + 1, 1, bh - 1, dk(c.top, .8));
    if (!jazda && (c.robe || c.long)) { const n = c.long ? 1 : 3; r(x0, by + bh, bw, n, c.top); r(x0, by + bh, 1, n, dk(c.top, .8)); if (c.robe) r(x0 - (f === 1 ? 1 : 0), by + bh + 1, bw + 1, 2, dk(c.top, .88)) }
    const os = x1 - 1; // oś przodu przesunięta w stronę marszu
    if (!tyl) {
      if (c.trim) { r(x0, by + bh - 1, bw, 1, c.trim); r(os, by + 1, 1, 1, c.trim) }
      if (c.vest) { r(x0, by, 1, bh - 1, c.vest); r(x1, by, 1, bh - 1, c.vest) }
      if (c.apron) { r(os - 1, by, 1, 1, K('len')); r(x1, by, 1, 1, K('len')); if (!jazda) r(x0 + 1, by + bh, bw - 1, 2, c.top) }
      if (c.big) { r(x0, by + (c.blacha ? 0 : 1), bw, 1, c.blacha || ST) }
    } else if (c.trim) r(x0, by + bh - 1, bw, 1, c.trim);
    if (c.rope) r(x0, by + bh - 1, bw, 1, K('sznur')); else if (!c.robe && !c.trim) r(x0, by + bh - 1, bw, 1, c.belt || dk(c.top, .55));
    if (c.collar) r(x0, by, bw, 1, c.collar);
    // bliższa ręka zachodzi na bok
    const mach = f === 1 ? -1 : f === 3 ? 1 : 0, rx = x0 - 1;
    if (!wTyle) { r(rx, by, 1, bh - 1, sl); if (B) r(rx, by, 2, bh - 1, sl); r(rx + (mach > 0 ? 1 : 0), by + bh - 1, 1 + B, 1, SK) }
    // głowa: włosy z tyłu, twarz przesunięta w stronę marszu
    const hx = cx - 2 + (B ? 1 : 0), hw = 4 + d, wl = c.bald ? SK : c.hair;
    r(hx, hy, hw, hh, tyl ? wl : SK); r(hx, hy, hw, 1, wl);
    if (duzy) { g[hy][hx] = null }
    if (!tyl) {
      r(hx, hy, 1 + d, hh - 1, wl); if (duzy) g[hy][hx] = null;
      const ey = hy + 1 + d; r(hx + hw - 3, ey, 1, 1, OL); r(hx + hw - 1, ey, 1, 1, OL);
      if (c.bald) r(hx + 1 + d, hy, 1, 1, K('skora-jasna'));
      if (c.beard) { r(hx + 1, hy + hh - 1, hw - 1, 1, c.beard); if (c.helm) r(hx + hw - 2, hy + hh, 1, 1, c.beard) } else r(hx + 1, hy + hh - 1, 1, 1, SK2);
    } else { r(hx + hw - 1, hy + 1 + d, 1, hh - 1 - d, SK); if (c.bald) r(hx + 1, hy, 1, 1, K('skora-jasna')) }
    if (c.helm) { r(hx, hy, hw, 1, STD); r(hx + d, hy - 1, hw - d, 1, ST); r(hx + 1 + d, hy - 2, 2, 1, ST); r(hx + hw - 2, hy - 1, 1, 1, K('blask')); r(hx, hy + 1, 1, hh - 1, STD); if (tyl) r(hx, hy + 1, hw - 1, hh - 1, STD) }
    if (c.opaska) { r(hx, hy, hw, 1, c.opaska); r(hx, hy - 1, hw, 1, c.hair) }
    if (c.cap) { r(hx, hy - 1, hw - 1 + d, 1, c.cap); r(hx, hy, hw + (tyl ? 0 : 1), 1, dk(c.cap, .85)); if (tyl) r(hx, hy + 1, hw - 1, 1, c.cap) }
    if (c.hood) { r(hx, hy - 1, hw, 1, c.hood); r(hx, hy, hw, 1, c.hood); r(hx - 1 + d, hy, 2, hh, c.hood); if (tyl) r(hx, hy, hw, hh, c.hood) }
    // tarcza na lewym ramieniu, czyli zawsze po przeciwnej stronie niż broń
    if (c.shield || (c.tarcza && nosi !== 'dwie')) {
      const kol = c.shield ? K('granat') : c.tarcza, w = 3 + d, x = przod ? rx - 1 : x1 + (jazda ? 0 : 1), y = by + (przod ? 1 : 2);
      r(x, y, w, w, kol);
      if (c.shield) { r(x + 1, y - 1, w - 2, w + 2, kol); r(x, y, 1, w, dk(kol, .75)); if (!tyl && d) { r(x + 1, y, w - 2, w, ZL); r(x, y + 1, w, w - 2, ZL); r(x + 1, y + 1, w - 2, w - 2, ST) } else if (!tyl) r(x + 1, y, 1, 3, ZL), r(x + 1, y + 1, 1, 1, ST) }
      else { r(x, y, w, 1, STD); r(x + 1, y + w, w - 2, 1, kol); if (!tyl) r(x + 1, y + 1, w - 2, 1, STD) }
      if (tyl && !przod) r(x, y, 1, w, null), r(x, by + 1, 1, bh - 2, dk(sl, .72));
    }
    if (nosi) bron(r, c.w, { x0, x1, by, bh, bob, tyl, rekaw: sl, przod });
    if (c.pouch && !tyl) r(x0 + 1, by + bh - 1, 1, 2, K('sakiewka'));
    return g;
  }

  /* Kobieta: jasna koszula, ciemny gorset, wcięta talia, dzwon spódnicy do ziemi, własna fryzura.
   * c.fryz: luzne | warkocz | kok | chusta | wianek; c.fart = fartuch; c.kragla = szersza; c.niesie = kosz | cebrzyk | recznik */
  function kobieta(c, dir, f) {
    const g = grid(), r = g.r, cx = CX, krok = f % 2, bob = krok ? -1 : 0, tyl = dir === 'up' || dir === 'skostyl', bok = dir === 'side', sk = dir === 'skos' || dir === 'skostyl';
    const by = BASE - 8 + bob, hy = by - 3, kosz = c.koszula || LEN, gors = c.gorset || dk(c.top, .62), sp = c.top, sp2 = dk(sp, .78), G = c.kragla ? 1 : 0;
    const buja = f === 1 ? 1 : f === 3 ? -1 : 0, h = c.hair, h2 = dk(h, .8);
    // spódnica: 4 rzędy, dół faluje przy kroku
    const sz = bok ? [3, 3, 4, 5] : [3 + G * 2, 5, 5 + G * 2, 7], lewo = bok ? [1, 1, 2, 2] : sz.map(n => n >> 1);
    r(cx - 1 + (buja > 0 ? 1 : 0), BASE - 1, 1, 1, OL); r(cx + 1 - (buja < 0 ? 1 : 0) , BASE - 1, 1, 1, OL);
    for (let i = 0; i < 4; i++) {
      const y = by + 3 + i - (i === 3 ? bob : 0), x = cx - lewo[i] + (i > 1 ? (i === 3 ? buja : 0) : 0);
      if (i === 3 && bob) r(cx - lewo[2], y - 1, sz[2], 1, sp);
      r(x, y, sz[i], 1, sp); r(x, y, 1, 1, sp2); if (sk && sz[i] > 3) r(x + 1, y, 1, 1, sp2);
      if (i === 3) for (let k = 0; k < sz[i]; k += 2) r(x + k, y, 1, 1, sp2);
    }
    if (c.fart && !tyl) { const x = bok ? cx + 1 : sk ? cx : cx - 1; r(x, by + 3, bok ? 1 : sk ? 2 : 3, 3, c.fart) }
    if (tyl && c.fart) { r(cx - 1, by + 2, 3, 1, c.fart); r(cx, by + 3, 1, 2, c.fart) }
    // góra: ramiona, gorset, talia
    if (bok) {
      r(cx - 1, by, 2, 3, gors); r(cx - 1, by, 2, 1, kosz); r(cx, by + 1, 1, 1, kosz); r(cx + 1, by + 2, 1, 1, SK);
      if (G) r(cx - 2, by + 1, 1, 2, gors);
    } else {
      r(cx - 1 - G, by, 3 + G * 2, 3, gors); r(cx - 2 - G, by, 5 + G * 2, 1, kosz); r(cx - 2 - G, by + 1, 1, 1, kosz); if (!sk) r(cx + 2 + G, by + 1, 1, 1, kosz); else r(cx + 2 + G, by + 1, 1, 1, dk(kosz, .8));
      if (!tyl) { r(sk ? cx + 1 : cx, by, 1, 1, SK); r(sk ? cx : cx, by + 2, sk ? 2 : 1, 1, SK) }
    }
    // głowa
    const hx = sk ? cx - 2 : cx - 1, hw = sk ? 4 : 3, wl = c.fryz === 'chusta' ? c.chusta : h, wl2 = dk(wl, .82);
    r(hx, hy, hw, 3, tyl ? wl : SK); r(hx, hy, hw, 1, wl);
    if (tyl) { if (sk) r(hx + 3, hy + 1, 1, 2, SK) } else if (bok) { r(hx, hy, 1, 3, wl); r(hx + 2, hy + 1, 1, 1, OL) } else if (sk) { r(hx, hy, 1, 3, wl); r(hx + 1, hy + 1, 1, 1, OL); r(hx + 3, hy + 1, 1, 1, OL) } else { r(hx, hy + 1, 1, 1, OL); r(hx + 2, hy + 1, 1, 1, OL) }
    const L = hx - 1, P = hx + hw;
    if (c.fryz === 'chusta') {
      r(hx, hy - 1, hw, 1, wl); r(L, hy, 1, 3, wl); if (!bok && !sk) r(P, hy, 1, 3, wl);
      if (tyl) { r(hx + 1, hy + 3, 1, 1, wl); r(L, hy, hw + (sk ? 1 : 2), 1, wl); r(hx, hy + 2, hw - (sk ? 1 : 0), 1, wl2) } else r(bok ? hx + 1 : sk ? hx + 2 : hx + 1, by, 1, 1, wl2);
    } else {
      r(hx, hy - 1, hw - (bok ? 1 : 0), 1, wl);
      if (c.fryz === 'luzne') {
        if (tyl) { r(hx, hy + 3, 3, 2, h); r(L, hy + 1, 1, 3, h); if (!sk) r(P, hy + 1, 1, 3, h); r(hx + 1, hy + 2, 1, 3, h2) }
        else { r(L, hy, 1, 5, h); r(L, hy + 4, 1, 1, h2); if (bok) r(hx, hy + 3, 1, 2, h); else if (!sk) { r(P, hy, 1, 5, h); r(P, hy + 4, 1, 1, h2) } }
      }
      if (c.fryz === 'warkocz') {
        const wst = c.wstazka || kosz, x = tyl ? hx + 1 : bok ? L : sk ? hx : P;
        if (!tyl) r(L, hy + 1, 1, bok || sk ? 1 : 2, h);
        for (let i = 0; i < 4; i++) r(x + (bok && krok && i > 1 ? -1 : 0), hy + 2 + i, 1, 1, i % 2 ? h2 : h);
        r(x + (bok && krok ? -1 : 0), hy + 6, 1, 1, wst);
      }
      if (c.fryz === 'kok') { if (bok) r(hx - 1, hy - 1, 2, 2, h2); else r(hx + (sk ? 0 : 1) - (sk ? 1 : 0), hy - 2, sk ? 2 : 1, sk ? 2 : 1, h2), r(hx, hy + 1, 1, 0, h) }
      if (c.fryz === 'wianek') { // luźne włosy i kwiaty
        if (tyl) r(hx, hy + 3, 3, 1, h); else { r(L, hy + 1, 1, 3, h); if (!bok && !sk) r(P, hy + 1, 1, 3, h) }
        for (let i = 0; i < hw; i++) r(hx + i, hy - 1, 1, 1, i % 2 ? K('sojka-k') : c.kwiat); r(L, hy, 1, 1, c.kwiat); if (!bok) r(P, hy, 1, 1, c.kwiat);
      }
    }
    const nx = bok ? cx + 2 : cx + 3 + G, ny = by + 2;
    if (c.niesie === 'kosz' && dir !== 'up') { r(nx, ny, 1, 1, K('drewno')); r(nx - 1, ny + 1, 3, 2, K('juki')); r(nx - 1, ny + 1, 3, 1, K('marysia-top')) }
    if (c.niesie === 'cebrzyk' && dir !== 'up') { r(nx - 1, ny + 1, 3, 3, K('drewno')); r(nx - 1, ny + 1, 3, 1, K('sojka-b')); r(nx - 1, ny + 3, 3, 1, STD) }
    if (c.niesie === 'recznik') r(bok ? cx - 1 : cx - 2, by, 1, 3, LEN);
    return g;
  }
  /* Koń w 3/4: w prawo do widza albo (tyl) w prawo od widza. Przednie kopyta niżej niż tylne, bo są bliżej.
   * o.jezdziec, o.siodlo === false, o.stoi, o.duzy (jeździec w wersji B), o.masc, o.tobol jak w konTyp. */
  const PRZOD = ['..........a..a.', '..........ahha.', '.........hahaa.', '.........hoaco.', '........hhaaca.', '........hhaaca.', '.tcccccchhaaca.', 'ttaaaaaahhaaca.', 'taaaaaaahhbnnn.', 'taaaaaaaahbnon.', 'taaaaaaaaaabbc.', 't.aaaaaaaaaaac.', '..bbbbbaaaaaab.'];
  const TYLEM = ['...........a.a.', '..........hhaa.', '.........hhhaaa', '.........hhhaan', '........hhhhaa.', '........hhhaa..', '..cccccchhaaa..', '.aacttcaaaaaa..', '.aaattaaaaaaa..', '.aaattaaaaaab..', '.aaattaaaaabb..', '.aabttaaabbb...'];
  const KROK = [[1, 0, -1, 1], [0, 0, 0, 2], [-1, 1, 1, 0], [0, 2, 0, 0]]; // [para 1: przesunięcie, uniesienie, para 2: to samo]
  function kon34(typ, f, tyl, o = {}) {
    const T = D.TYP[typ], p = D.COAT[o.masc || T.masc], g = grid(), r = g.r, L = T.L, bob = f % 2 && !o.stoi ? -1 : 0, x0 = CX - 7, mapa = tyl ? TYLEM : PRZOD, y0 = BASE - L - mapa.length + bob, q = o.stoi ? [0, 0, 0, 0] : KROK[f];
    const dol = BASE - L + bob;
    const noga = (ax, wyzej, para, bliska, w = 2) => {
      const dx = q[para * 2], lift = q[para * 2 + 1], y1 = BASE - 1 - wyzej - lift, kol = bliska ? p.a : p.b, pol = Math.max(dol, y1 - 2);
      r(x0 + ax, dol - 1, w, pol - dol + 1, kol);
      const wd = T.gruba ? 2 : 1, xx = x0 + ax + dx + (T.gruba ? 0 : dx < 0 ? 0 : w - 1);
      r(xx, pol, wd, y1 - pol, T.czarneNogi ? p.h : kol); if (bliska && !T.czarneNogi) r(xx, y1 - 1, wd, 1, p.c); r(xx, y1, wd, 1, p.k);
    };
    if (tyl) { noga(8, 2, 0, 0); noga(11, 2, 1, 0, 1) } else { noga(5, 2, 1, 0, 1); noga(2, 1, 0, 1); noga(11, 1, 0, 0) }
    g.m(x0, y0, mapa, p);
    if (tyl) { noga(5, 1, 1, 0); noga(1, 0, 0, 1); r(x0 + 4 - (f === 1 ? 1 : 0), dol, 1, 2, p.t) } else noga(8, 0, 1, 1);
    if (T.gruba) { // koń bojowy: szersza pierś i zad, dłuższa grzywa
      if (tyl) { r(x0, y0 + 8, 1, 3, p.a); r(x0 + 7, y0 + 5, 1, 2, p.h) } else { r(x0 + 14, y0 + 10, 1, 2, p.c); r(x0 + 7, y0 + 5, 2, 4, p.h) }
    }
    if (o.siodlo === false) return g;
    const RZ = K('rzemien'), SI = K('siodlo'), sx = x0 + 3, sy = y0 + 6;
    if (tyl) { r(sx + 3, sy + 1, 4, 4, T.cz); r(sx + 3, sy + 4, 4, 1, T.lam); r(sx, sy, 6, 1, RZ); r(sx + 1, sy - 1, 1, 1, SI); r(x0 + 12, y0 + 2, 1, 2, RZ) }
    else { r(sx, sy + 1, 4, 5, T.cz); r(sx, sy + 5, 4, 1, T.lam); r(sx, sy, 5, 1, RZ); r(sx, sy - 1, 1, 1, SI); r(sx + 4, sy - 1, 1, 1, SI); r(x0 + 10, y0 + 5, 1, 3, RZ); r(x0 + 11, y0 + 7, 1, 1, RZ); r(x0 + 13, y0 + 7, 1, 1, RZ); if (T.pas) { r(x0 + 7, y0 + 11, 7, 1, RZ); r(x0 + 11, y0 + 11, 1, 1, T.lam) } }
    if (T.juki) { const jx = x0 + (tyl ? 0 : 1); r(jx, sy + 1, tyl ? 3 : 2, 4, K('juki')); r(jx, sy + 1, tyl ? 3 : 2, 1, K('juki-jasne')); r(jx, sy - 1, 3, 1, K('derka')) }
    if (o.tobol) { r(x0 + 1, sy - 1, 4, 6, K('juki')); r(x0 + 1, sy - 1, 4, 1, K('juki-jasne')); r(x0 + 1, sy - 3, 4, 2, K('derka')); r(x0 + 2, sy - 3, 1, 8, K('derka-rzemien')) }
    const c = o.jezdziec;
    if (c) {
      skos(c, 0, tyl, o.duzy, { g, cx: sx + (tyl ? 3 : 2), base: sy + (tyl ? 1 : 0), jazda: 1, bezBroni: 1, lewo: o.lewo });
      const nx = sx + (tyl ? 4 : 2); r(nx, sy + (tyl ? 1 : 0), 2, 2, c.legs); r(nx + (tyl ? 0 : 1), sy + 2, 1, 4, c.legs); r(nx + (tyl ? 0 : 1), sy + 6, 2, 1, OL);
      if (!tyl) r(sx + 5, sy - 1, 2, 1, SI);
    } else if (!tyl) r(sx + 2, sy + 6, 1, 1, ST);
    return g;
  }
  return { skos, kobieta, kon34 };
}
/* Wygląd kobiet według docs/POSTACIE.md; k(nazwa) = kolor --lu- */
const KOBIETY = k => ({
  jagna: { fryz: 'luzne', opis: 'długie jasne włosy' },
  bogna: { fryz: 'chusta', chusta: k('bogna-hair'), fart: k('len'), kragla: 1, opis: 'biała chusta, fartuch' },
  marta: { fryz: 'chusta', chusta: k('kura-y'), fart: k('len'), niesie: 'kosz', opis: 'żółta chusta, kosz ziół' },
  marysia: { fryz: 'warkocz', wstazka: k('kupiec-top'), niesie: 'kosz', opis: 'rudy warkocz, kosz' },
  hanka: { fryz: 'warkocz', wstazka: k('kura-y'), fart: k('bogna-hair'), opis: 'ciemny warkocz, fartuch' },
  zosia: { fryz: 'wianek', kwiat: k('kupiec-top'), opis: 'wianek na złotych włosach' },
  anna: { fryz: 'kok', opis: 'wysoki kok' },
  dorota: { fryz: 'chusta', chusta: k('hanka-top'), fart: k('len'), kragla: 1, niesie: 'cebrzyk', opis: 'czerwona chusta, cebrzyk' },
  agata: { fryz: 'kok', niesie: 'recznik', opis: 'ciemny kok, ręcznik' },
  kasia: { fryz: 'luzne', opis: 'rude rozpuszczone włosy' },
  ewa: { fryz: 'warkocz', niesie: 'cebrzyk', opis: 'złoty warkocz, cebrzyk' },
  mira: { fryz: 'chusta', chusta: k('mieszczanin-top'), opis: 'chusta w kolorze wozu' },
});
