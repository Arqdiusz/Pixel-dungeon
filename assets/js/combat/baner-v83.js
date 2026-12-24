'use strict';
/* baner-v83.js — poszarpany baner zasadzki: wpada od lewej, uderza, wylatuje w prawo.
 * Płótno nad planszą: podarte pasy z nierównymi krawędziami, smugi pędu, ścięte portrety napastników
 * (większe i mniejsze, część przygaszona) i duży napis. Układ losuje się przy każdym wejściu.
 *
 * Baner83.pokaz(el, { napis, podpis, sklad, tlum, tempo, cicho }) → { dl, usun }
 *   sklad: klucze z POSTAC, prawdziwi napastnicy (najważniejszy pierwszy); tlum: klucze na przygaszone tło.
 * Baner83.klatka(p) rysuje jedną chwilę (0–1), używają jej testy i podgląd.
 * Kolory: --zs-* w theme.css. Nie zależy od stanu gry, więc działa też w podglądzie w artefakcie. */
(() => {
  const IMG = window.BANER_IMG || 'assets/images/';
  // Plik i kadr głowy [x, y, bok]; postacie patrzą w lewo, baner odbija je w stronę pędu (w prawo).
  const POSTAC = {
    brunon: ['postacie/brunon', 40, 2, 62],
    dlugi: ['postacie/dlugi', 32, 20, 56],
    kolek: ['postacie/kolek', 19, 0, 56],
    pniak: ['postacie/pniak', 16, 0, 56],
    szczurek: ['postacie/szczurek', 17, 0, 56],
    zbojca_koscielny: ['postacie/zbojca_koscielny', 8, 0, 56],
    zboj_wyrostek: ['postacie/zboj_wyrostek', 13, 0, 56],
    zboj_przybleda: ['postacie/zboj_przybleda', 49, 0, 60],
    zboj_procarz: ['postacie/zboj_procarz', 28, 0, 58],
    zboj_zlodziejka: ['postacie/zboj_zlodziejka', 26, 0, 56],
    zboj_drwal: ['postacie/zboj_drwal', 36, 0, 60],
    zboj_mlocarz: ['postacie/zboj_mlocarz', 9, 0, 56],
    zboj_osilek: ['postacie/zboj_osilek', 44, 0, 62],
    zboj_klusownik: ['postacie/zboj_klusownik', 68, 0, 60],
    zboj_dezerter: ['postacie/zboj_dezerter', 30, 0, 56],
    zboj_herszt: ['postacie/zboj_herszt', 42, 0, 62],
    wilk_basior: ['postacie/wilk_basior', 0, 10, 78],
    wilk_siwy: ['postacie/wilk_siwy', 0, 0, 66],
    wilk_szary: ['postacie/wilk_szary', 0, 0, 66],
    wilk_wadera: ['postacie/wilk_wadera', 0, 0, 62],
  };
  const DL = 2100; // cały przelot w ms przy zwykłym tempie
  const WJAZD = 0.16, WYLOT = 0.8; // części przelotu: koniec wjazdu, początek wylotu
  const obrazy = {};
  function obraz(k) {
    if (!POSTAC[k]) return null;
    if (!obrazy[k]) { obrazy[k] = new Image(); obrazy[k].src = /^data:/.test(POSTAC[k][0]) ? POSTAC[k][0] : IMG + POSTAC[k][0] + '.png'; }
    return obrazy[k];
  }

  const kolor = (n) => getComputedStyle(document.documentElement).getPropertyValue('--zs-' + n).trim();
  const los = (a, b) => a + Math.random() * (b - a);
  const ogr = (p) => Math.max(0, Math.min(1, p));
  const hamuj = (p) => 1 - Math.pow(1 - ogr(p), 4);
  const odbij = (p) => { p = ogr(p) - 1; return 1 + 2.2 * p * p * p + 1.2 * p * p; }; // lekko przestrzela i wraca
  const tasuj = (l) => l.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((v) => v[1]);

  /* Podarty pas: schodkowe krawędzie z „pikseli” o boku q, na bokach długie strzępy. */
  function pas(w, h, q, zab, strzep) {
    const gora = [], dol = [], lewo = [], prawo = [], krok = (n) => Math.round(n / q) * q;
    const brzeg = (l, n, amp) => { let y = 0; for (let i = 0; i < n; i++) { if (Math.random() < 0.38) y = los(-amp, amp); l.push(krok(y + (Math.random() < 0.06 ? los(-amp, amp) : 0))); } };
    brzeg(gora, Math.ceil(w / q), zab);
    brzeg(dol, Math.ceil(w / q), zab);
    const boki = (l) => { let x = 0; for (let y = 0; y < h; y += q) { if (Math.random() < 0.45) x = Math.pow(Math.random(), 1.8) * strzep; l.push(krok(x)); } };
    boki(lewo);
    boki(prawo);
    const p = new Path2D();
    p.moveTo(0, gora[0]);
    gora.forEach((y, i) => { p.lineTo(i * q, y); p.lineTo((i + 1) * q, y); });
    prawo.forEach((x, i) => { p.lineTo(w + x, i * q); p.lineTo(w + x, (i + 1) * q); });
    for (let i = dol.length - 1; i >= 0; i--) { p.lineTo((i + 1) * q, h + dol[i]); p.lineTo(i * q, h + dol[i]); }
    for (let i = lewo.length - 1; i >= 0; i--) { p.lineTo(-lewo[i], (i + 1) * q); p.lineTo(-lewo[i], i * q); }
    p.closePath();
    return p;
  }

  /* Ścięty kawałek pod portret: skośne boki z zębami. */
  function skrawek(w, h, skos, q) {
    const p = new Path2D(), n = Math.ceil(h / q), krok = (v) => Math.round(v / q) * q, l = [], r = [];
    for (let i = 0; i < n; i++) {
      const s = skos * (1 - (2 * i) / n) / 2;
      l.push(krok(-w / 2 + s + (Math.random() < 0.45 ? los(-q * 2.6, q * 2.6) : 0)));
      r.push(krok(w / 2 + s + (Math.random() < 0.45 ? los(-q * 2.6, q * 2.6) : 0)));
    }
    p.moveTo(l[0], 0);
    r.forEach((x, i) => { p.lineTo(x, i * q); p.lineTo(x, (i + 1) * q); });
    for (let x = r[n - 1], y = n * q; x > l[n - 1]; x -= q) { if (Math.random() < 0.5) y = krok(h - los(0, h * 0.09)); p.lineTo(x, y); p.lineTo(x - q, y); } // urwany dół
    for (let i = n - 1; i >= 0; i--) { p.lineTo(l[i], (i + 1) * q); p.lineTo(l[i], i * q); }
    p.closePath();
    return p;
  }

  /* Napis z rysami: osobne płótno, dolna część przesunięta jak po cięciu. */
  function napisz(tekst, maxW, maxH, dpr, K) {
    const c = document.createElement('canvas'), x = c.getContext('2d'), font = (s) => `700 ${s}px Cinzel, "Cormorant Garamond", Georgia, serif`;
    let s = maxH;
    x.font = font(s);
    s = Math.min(maxH, (s * maxW) / x.measureText(tekst).width);
    x.font = font(s);
    const w = Math.ceil(x.measureText(tekst).width) + 24, h = Math.ceil(s * 1.5), g = [document.createElement('canvas'), 0];
    for (const k of [c, g[0]]) { k.width = w * dpr; k.height = h * dpr; }
    const y = g[0].getContext('2d');
    y.scale(dpr, dpr);
    y.font = font(s);
    y.textBaseline = 'alphabetic';
    y.lineJoin = 'miter';
    y.miterLimit = 3;
    y.lineWidth = Math.max(5, s * 0.17);
    y.strokeStyle = K.tlo;
    y.strokeText(tekst, 12, s * 1.1);
    y.fillStyle = K.napis;
    y.fillText(tekst, 12, s * 1.1);
    y.globalCompositeOperation = 'source-atop'; // rysy na literach
    y.fillStyle = K.akcent;
    for (let i = 0; i < 16; i++) y.fillRect(los(0, w), los(s * 0.4, s * 1.1), los(s * 0.15, s * 0.8), los(1, 2.4));
    const ciecie = Math.round(h * 0.56 * dpr), przes = Math.round(4 * dpr);
    x.drawImage(g[0], 0, 0, c.width, ciecie, 0, 0, c.width, ciecie);
    x.drawImage(g[0], 0, ciecie, c.width, c.height - ciecie, przes, ciecie + Math.round(dpr), c.width, c.height - ciecie);
    return { c, w, h, s };
  }

  /* Układ jednego przelotu: wszystko, co losowe, powstaje tutaj, klatki tylko rysują. */
  function uklad(W, H, dpr, o) {
    const K = {};
    for (const n of ['tlo', 'pas', 'akcent', 'akcent2', 'napis', 'podpis', 'smuga', 'skrawek1', 'skrawek2', 'skrawek3', 'przygas']) K[n] = kolor(n);
    const q = Math.max(2, Math.round(W / 130)), bh = Math.round(Math.min(W * 0.47, H * 0.5)), w = W * 0.84,
      sklad = o.sklad.filter((k) => POSTAC[k]), glowny = sklad[0], reszta = tasuj(sklad.slice(1)),
      tlum = tasuj((o.tlum || []).filter((k) => !sklad.includes(k)));
    // Główny napastnik w środku, dwóch wyraźnych po bokach, na skrajach i w szparach przygaszeni.
    const nast = () => reszta.shift() || tlum.shift() || sklad[Math.floor(Math.random() * sklad.length)];
    const boki = [nast(), nast()], tyl = [nast(), nast(), nast(), nast()], lewy = Math.random() < 0.5;
    const m = (k, x, bok, gora, szer, gas, wa) => ({ k, x: W * (x + los(-0.012, 0.012)), bok: bh * bok, gora: bh * gora, szer: W * szer, gas, wa });
    const portrety = [
      m(tyl[0], 0.15, 0.5, 0.08, 0.22, 1, 0),
      m(tyl[1], 0.86, 0.5, 0.04, 0.22, 1, 0),
      m(tyl[2], 0.36, 0.42, -0.06, 0.2, 1, 0),
      m(tyl[3], 0.66, 0.42, -0.04, 0.2, 1, 0),
      m(boki[0], lewy ? 0.24 : 0.27, lewy ? 0.6 : 0.5, lewy ? -0.02 : 0.1, 0.24, 0, 1),
      m(boki[1], lewy ? 0.75 : 0.77, lewy ? 0.5 : 0.6, lewy ? 0.1 : -0.02, 0.24, 0, 1),
      m(glowny, 0.51, 0.74, -0.17, 0.33, 0, 2),
    ].map((r, i) => {
      const h = bh * 0.93 - r.gora;
      return { ...r, h, ksztalt: skrawek(r.szer, h, W * 0.09, q), tlo: r.gas ? K.pas : [K.skrawek1, K.skrawek2, K.skrawek3][i % 3], start: 0.05 + [2, 4, 0, 3, 5, 7, 8][i] * 0.014 };
    });
    return {
      W, H, K, q, bh, w, portrety, x0: (W - w) / 2, y0: Math.round(H * 0.47 - bh / 2),
      tyl: pas(w * 1.02, bh * 1.02, q, q * 4, W * 0.08), srodek: pas(w, bh * 0.9, q, q * 2.6, W * 0.07), drugi: pas(w * 0.7, bh * 0.2, q, q * 2, W * 0.16),
      napis: napisz(o.napis, W * 0.86, bh * 0.36, dpr, K), podpis: o.podpis,
      smugi: Array.from({ length: 34 }, () => ({ y: los(-0.12, 1.1), dl: los(0.08, 0.42), v: los(1.4, 3.6), f: Math.random(), g: Math.random() < 0.3 ? 2 : 1, jasna: Math.random() < 0.4 })),
      strzepy: Array.from({ length: 26 }, () => ({ x: los(0, 1), y: Math.random() < 0.5 ? los(-0.16, 0) : los(0.92, 1.12), v: los(0.15, 0.7), w: Math.ceil(los(1, 4)), h: Math.ceil(los(0.1, 2)), k: Math.random() < 0.6 })),
    };
  }

  /* Przygaszona i odbita kopia postaci (raz na postać i stopień przygaszenia). */
  const kopie = {};
  function kopia(k, gas, przygas) {
    const im = obraz(k), klucz = k + gas + przygas;
    if (!im || !im.complete || !im.naturalWidth) return null;
    if (!kopie[klucz]) {
      const c = (kopie[klucz] = document.createElement('canvas')), x = c.getContext('2d');
      c.width = im.naturalWidth;
      c.height = im.naturalHeight;
      x.translate(c.width, 0);
      x.scale(-1, 1);
      x.drawImage(im, 0, 0);
      if (gas) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = przygas; x.fillRect(0, 0, c.width, c.height); }
    }
    return kopie[klucz];
  }

  function rysuj(c, u, p, dpr, cicho) {
    const { W, H, K, q, bh } = u;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.clearRect(0, 0, W, H);
    c.imageSmoothingEnabled = false;
    // Każda warstwa ma własne opóźnienie, więc baner rozciąga się przy wjeździe i wylocie.
    const jedzie = (op, dr = 0) => {
      if (cicho) return 0;
      const we = (odbij((p - op) / WJAZD) - 1) * W * 1.35, wy = Math.pow(ogr((p - WYLOT - op * 0.5) / (1 - WYLOT - 0.04)), 2.2) * W * 1.5;
      return we + wy + (p - 0.5) * W * dr;
    };
    c.globalAlpha = cicho ? Math.min(1, p * 8, (1 - p) * 8) : 1;
    c.save();
    c.translate(0, u.y0);

    c.save(); // tylny, czerwony pas
    c.translate(u.x0 + jedzie(0, 0.1), -bh * 0.05);
    c.fillStyle = K.akcent;
    c.fill(u.tyl);
    c.restore();
    c.save(); // wąski, jaśniejszy strzęp pod spodem
    c.translate(W * 0.2 + jedzie(0.02, 0.2), bh * 0.87);
    c.fillStyle = K.akcent2;
    c.fill(u.drugi);
    c.restore();

    c.save(); // ciemny środek ze smugami pędu
    c.translate(u.x0 + jedzie(0.012, 0.04), 0);
    c.fillStyle = K.pas;
    c.fill(u.srodek);
    c.clip(u.srodek);
    for (const s of u.smugi) {
      const x = ((s.f + (cicho ? 0 : p * s.v)) % 1.5) * W * 1.1 - W * 0.4;
      c.fillStyle = s.jasna ? K.akcent2 : K.akcent;
      c.fillRect(x, Math.round((s.y * bh) / q) * q, s.dl * W, s.g * q * 0.5);
    }
    c.restore();

    for (const r of u.portrety) {
      const t = r.gas ? 0.02 : 0.1 + r.wa * 0.02;
      c.save();
      c.translate(r.x + jedzie(r.start, t), r.gora);
      c.save();
      c.translate(-q * 1.5, q); // ciemny cień odcina skrawek od sąsiada
      c.fillStyle = K.tlo;
      c.fill(r.ksztalt);
      c.restore();
      c.fillStyle = r.tlo;
      c.fill(r.ksztalt);
      c.clip(r.ksztalt);
      if (!r.gas) {
        c.fillStyle = K.smuga;
        for (const s of u.smugi) c.fillRect(((s.f * 1.3 + (cicho ? 0 : p * s.v)) % 1.3) * r.szer * 1.6 - r.szer * 1.2, Math.round((s.y * r.h) / q) * q, s.dl * r.szer, q * 0.5);
      }
      const im = kopia(r.k, r.gas, K.przygas);
      if (im) {
        const [, fx, fy, fb] = POSTAC[r.k], sk = r.bok / fb;
        c.drawImage(im, -(im.width - fx - fb / 2) * sk, -fy * sk + r.h * 0.05, im.width * sk, im.height * sk);
      }
      c.restore();
    }

    for (const s of u.strzepy) { // oderwane kawałki
      c.fillStyle = s.k ? K.akcent : K.pas;
      c.fillRect(Math.round((s.x * W + jedzie(0.03, s.v)) / q) * q, Math.round((s.y * bh) / q) * q, s.w * q, s.h * q);
    }

    const t = cicho ? 1 : ogr((p - 0.15) / 0.07); // napis uderza z bliska
    if (t > 0) {
      const n = u.napis, sk = 1 + (1 - hamuj(t)) * 0.9, dr = cicho || p > 0.3 ? 0 : Math.sin(p * 400) * (0.3 - p) * 40;
      c.save();
      c.globalAlpha *= t;
      c.translate(W / 2 + jedzie(-0.2, 0.03) + dr, bh * 0.76);
      c.scale(sk, sk);
      c.drawImage(n.c, -n.w / 2, -n.h / 2, n.w, n.h);
      if (u.podpis) {
        const s = Math.max(9, Math.min(17, W * 0.04));
        c.font = `700 ${s}px "Alegreya Sans", system-ui, sans-serif`;
        c.textAlign = 'center';
        c.textBaseline = 'middle';
        const sz = c.measureText(u.podpis).width + s * 1.6, y = n.h * 0.5 + s * 0.1;
        c.fillStyle = K.tlo;
        c.fillRect(-sz / 2, y - s * 0.75, sz, s * 1.5);
        c.fillRect(-sz / 2 - q * 3, y - s * 0.3, sz + q * 7, s * 0.7);
        c.fillStyle = K.podpis;
        c.fillText(u.podpis, 0, y);
      }
      c.restore();
    }
    c.restore();
  }

  function pokaz(el, o) {
    const W = el.clientWidth, H = el.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2), dl = DL * (o.cicho ? 0.7 : 1) * (o.tempo || 1);
    const cv = document.createElement('canvas');
    cv.className = 'zs83';
    cv.setAttribute('role', 'img');
    cv.setAttribute('aria-label', o.napis + (o.podpis ? ' ' + o.podpis : ''));
    cv.width = W * dpr;
    cv.height = H * dpr;
    el.append(cv);
    const c = cv.getContext('2d'), u = uklad(W, H, dpr, o), t0 = performance.now();
    let raf = 0, stoi = false;
    const usun = () => { cancelAnimationFrame(raf); cv.remove(); if (Baner83.klatka === klatka) Baner83.klatka = null; };
    const klatka = (p) => { stoi = true; rysuj(c, u, p, dpr, o.cicho); };
    const krok = (t) => {
      if (stoi) return;
      const p = (t - t0) / dl;
      if (p >= 1) return usun();
      rysuj(c, u, Math.max(0, p), dpr, o.cicho);
      raf = requestAnimationFrame(krok);
    };
    raf = requestAnimationFrame(krok);
    Baner83.klatka = klatka;
    return { dl, usun };
  }

  /* Postać bez grafiki (np. dzik rysowany kodem): kwadratowy portret SVG jako obraz. */
  function dodaj(k, svg) {
    if (POSTAC[k]) return;
    const s = svg.replace(/^<svg /, '<svg width="120" height="120" ').replace(/^(?!.*xmlns=)<svg /, '<svg xmlns="http://www.w3.org/2000/svg" ');
    POSTAC[k] = ['data:image/svg+xml,' + encodeURIComponent(s), 26, 32, 70];
    obraz(k);
  }

  const Baner83 = (window.Baner83 = { pokaz, dodaj, POSTAC, WJAZD, WYLOT, klatka: null });
  addEventListener('load', () => Object.keys(POSTAC).forEach(obraz));
})();
