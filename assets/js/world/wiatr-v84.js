'use strict';
/* wiatr-v84.js — żywa mapa: podmuchy wiatru w trawie, kwiatach i koronach drzew, przelatujące ptaki (v84.0).
 *
 * Trawa, kwiaty i drzewa są namalowane raz do dużego obrazu (wieś: village-v41.js, krainy: kraina-v58.js).
 * W trakcie malowania obraz zapisuje do zbioru, gdzie stoi każda kępka, kwiat i korona (Wiatr84.zbior).
 * Przy podmuchu ground() przerysowuje z tego samego obrazu tylko małe wycinki przesunięte o 1–2 px:
 * czubek kępki, główkę kwiatu, górę korony. To kilkadziesiąt drobnych drawImage na klatkę, bez nowych płócien.
 *
 * Koszt: między podmuchami nic się nie dzieje. W czasie podmuchu (ok. 5 s co 7–16 s) krainy odświeżają się
 * ok. 11 razy na sekundę (wieś i tak odświeża się 15 razy). Ptaki, liście i smugi wiatru rysuje osobne, lekkie
 * płótno nad planszą (#niebo84), tylko gdy coś leci, do 30 klatek na sekundę.
 * Wyłączone: w walce, w rozmowie, przy ustawieniu systemu „ogranicz ruch”, w Opcjach (Mapa → Wiatr i ptaki: Nie), ptaki także nocą.
 * Na klatkę najwyżej 90 kępek i 16 koron (MAX_KEPEK, MAX_DRZEW).
 * Kolory: zmienne --wi-… w theme.css. */
(() => {
  const T = 32;
  const cisza = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)');
  const wylaczone = () => !!(cisza && cisza.matches) || (window.Ustawienia && Ustawienia.get('zycieMapy') === false);

  /* ── Zbiór: co gdzie stoi (wypełniany w trakcie malowania) ─────────────── */
  // Na każdy kafel lista elementów: [rodzaj, ...]. Rodzaje: 0 kępka/kwiat, 1 korona drzewa, 2 sosna.
  function zbior(MW, MH) {
    const kafle = new Array(MW * MH), zaj = new Uint8Array(MW * MH);
    const dodaj = (tx, ty, e) => {
      if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return;
      const i = ty * MW + tx;
      (kafle[i] || (kafle[i] = [])).push(e);
    };
    return {
      MW, MH, kafle, zaj,
      // pole przykryte drzewem, kamieniem albo budynkiem: kępki pod spodem się nie ruszają (wycinek złapałby rysunek z wierzchu)
      zajete(tx, ty, nad = 2) { for (let j = 0; j <= nad; j++) if (tx >= 0 && tx < MW && ty - j >= 0 && ty - j < MH) zaj[(ty - j) * MW + tx] = 1; },
      // x, y, w, h: wycinek, który się kołysze (czubek źdźbła albo główka kwiatu); calosc: kwiat przesuwa się w całości
      kepka(tx, ty, x, y, w, h, calosc) { if (calosc || (x + y * 3) % 5 < 3) dodaj(tx, ty, [0, x, y, w, h, calosc ? 1 : 0]); }, // co druga–trzecia kępka wystarczy
      // korona liściasta: środek (x, cy), promienie r, ry; y = podstawa pnia (kafel)
      drzewo(x, y, cy, r, ry) { dodaj(Math.floor(x / T), Math.floor((y - 1) / T), [1, x, cy, r, ry, y]); },
      sosna(x, y, k) { dodaj(Math.floor(x / T), Math.floor((y - 1) / T), [2, x, y, k]); },
    };
  }

  /* ── Stan: podmuch i pojedyncze drzewo, które szeleści ──────────────────── */
  const SZER = 150; // szerokość fali podmuchu (px świata)
  let podmuch = null, // { t0, kier, v, x0, x1 }
    nastPodmuch = performance.now() + 4000 + Math.random() * 5000,
    szelest = null, // { el, t0 }
    nastSzelest = performance.now() + 2500,
    ostatniRys = 0, // kiedy ostatnio ground() rysowało (ms)
    zbiorTeraz = null;

  const teraz = () => performance.now();
  const okno = () => {
    const s = cam.scale || 1;
    return { x: cam.x, y: cam.y, w: VW() / s, h: VH() / s };
  };
  function naZewnatrz() {
    const m = S && map();
    return !!(m && (m.v41 || m.kr));
  }
  function spokoj() {
    return S && !titleActive && active() && !busy && !$('dialog').open && !fighting() && !document.hidden && !wylaczone() && naZewnatrz();
  }
  const MAX_KEPEK = 90, MAX_DRZEW = 16; // górna granica rysowań na klatkę (słabe telefony)
  // samotne drzewo: krótki szum, wygasa po 1,1 s
  const szum = (t) => Math.sin(((t - szelest.t0) / 1100) * Math.PI) * 1.8 * Math.sin(t * 0.017);
  const fala = (u) => (u <= -1 || u >= 1 ? 0 : (1 - u * u) * (1 - u * u));

  function srodekPodmuchu(t) {
    const p = podmuch;
    return p.kier > 0 ? p.x0 + (t - p.t0) * p.v : p.x1 - (t - p.t0) * p.v;
  }
  // przesunięcie (px) elementu w punkcie x, y przy amplitudzie amp
  function wychyl(x, y, amp, t, wolniej) {
    let d = 0;
    if (podmuch) {
      const a = fala((x - srodekPodmuchu(t)) / SZER);
      if (a > 0.02) d += podmuch.kier * amp * a * (0.75 + 0.25 * Math.sin(t * (wolniej ? 0.006 : 0.011) + x * 0.13 + y * 0.07));
    }
    return d;
  }

  function startPodmuch(t) {
    const o = okno(), kier = Math.random() < 0.7 ? 1 : -1; // częściej z zachodu
    podmuch = { t0: t, kier, v: (0.13 + Math.random() * 0.05), x0: o.x - SZER, x1: o.x + o.w + SZER };
    Niebo.podmuch(podmuch);
  }

  function tik(t) {
    if (podmuch) {
      const sx = srodekPodmuchu(t);
      if (podmuch.kier > 0 ? sx > podmuch.x1 : sx < podmuch.x0) {
        podmuch = null;
        nastPodmuch = t + 7000 + Math.random() * 9000;
      }
    } else if (t > nastPodmuch && spokoj()) startPodmuch(t);
    if (szelest && t - szelest.t0 > 1100) {
      szelest = null;
      nastSzelest = t + 2500 + Math.random() * 4500;
    }
  }

  /* ── Rysowanie na planszy (zaraz po tle, pod postaciami) ────────────────── */
  // Wycinek obrazu przesunięty o d: górna połowa o d, dolna o pół d (zgina się jak źdźbło).
  function kepka(c, img, e, d) {
    const [, x, y, w, h, calosc] = e;
    // zasłaniamy stare miejsce kolumną tła tuż z lewej (trawa ma piksele 4 px, więc kolor ten sam)
    c.drawImage(img, x - 1, y, 1, h, x, y, w, h);
    if (calosc) {
      c.drawImage(img, x, y, w, h, x + d, y, w, h);
      return;
    }
    c.drawImage(img, x, y, w, h, x + d, y, w, h);
  }
  function korona(c, img, e, d) {
    const d2 = Math.trunc(d / 2);
    if (e[0] === 1) {
      const [, x, cy, r, ry] = e, X = x - r - 4, W = 2 * r + 8;
      c.drawImage(img, X, cy - ry - 4, W, ry + 4, X + d, cy - ry - 4, W, ry + 4);
      if (d2) c.drawImage(img, X, cy, W, ry >> 1, X + d2, cy, W, ry >> 1);
    } else {
      const [, x, y, k] = e, X = Math.round(x - 12 * k - 4), W = Math.round(24 * k + 8), top = Math.round(y - 42 * k - 2), h1 = Math.round(16 * k);
      c.drawImage(img, X, top, W, h1, X + d, top, W, h1);
      if (d2) c.drawImage(img, X, top + h1, W, Math.round(10 * k), X + d2, top + h1, W, Math.round(10 * k));
    }
  }

  function ground(c, img, Z, xmin, ymin, xmax, ymax) {
    zbiorTeraz = Z;
    const t = teraz();
    ostatniRys = t;
    if (wylaczone() || fighting()) return;
    tik(t);
    if (!podmuch && !szelest) return;
    const x0 = Math.max(0, xmin), x1 = Math.min(Z.MW - 1, xmax), y0 = Math.max(0, ymin), y1 = Math.min(Z.MH - 1, ymax + 3);
    // tylko kolumny w zasięgu fali
    let cx0 = x0, cx1 = x1;
    if (podmuch && !szelest) {
      const s = srodekPodmuchu(t);
      cx0 = Math.max(x0, Math.floor((s - SZER) / T) - 2);
      cx1 = Math.min(x1, Math.ceil((s + SZER) / T) + 2);
    }
    c.save();
    c.imageSmoothingEnabled = false;
    const drzewa = [];
    let kepek = 0;
    for (let ty = y0; ty <= y1; ty++)
      for (let tx = cx0; tx <= cx1; tx++) {
        const L = Z.kafle[ty * Z.MW + tx];
        if (!L) continue;
        for (const e of L) {
          if (e[0] === 0) {
            if (!podmuch || kepek >= MAX_KEPEK || Z.zaj[ty * Z.MW + tx]) continue;
            const d = Math.round(wychyl(e[1], e[2], 2.2, t));
            if (d) { kepka(c, img, e, d); kepek++; }
          } else {
            const d = Math.round((podmuch ? wychyl(e[1], e[2], 3.2, t, true) : 0) + (szelest && szelest.el === e ? szum(t) : 0));
            if (d) drzewa.push([e, d]);
          }
        }
      }
    // gęsty las: najwyżej MAX_DRZEW koron na klatkę, najbliższe środka fali (tam wychylenie największe)
    if (drzewa.length > MAX_DRZEW) {
      drzewa.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1]));
      drzewa.length = MAX_DRZEW;
    }
    // korony od tyłu do przodu, żeby przednie zostały na wierzchu
    const pod = (e) => (e[0] === 1 ? e[5] : e[2]);
    drzewa.sort((a, b) => pod(a[0]) - pod(b[0]));
    for (const [e, d] of drzewa) korona(c, img, e, d);
    c.restore();
  }

  // Raz na kilka sekund jedno widoczne drzewo poszumi samo.
  function wybierzSzelest(t) {
    const Z = zbiorTeraz;
    if (!Z) return;
    const o = okno(), tx0 = Math.max(0, Math.floor(o.x / T)), tx1 = Math.min(Z.MW - 1, Math.floor((o.x + o.w) / T)),
      ty0 = Math.max(0, Math.floor(o.y / T) + 1), ty1 = Math.min(Z.MH - 1, Math.floor((o.y + o.h) / T) + 1),
      lista = [];
    for (let ty = ty0; ty <= ty1; ty++)
      for (let tx = tx0; tx <= tx1; tx++) {
        const L = Z.kafle[ty * Z.MW + tx];
        if (L) for (const e of L) if (e[0]) lista.push(e);
      }
    if (lista.length) szelest = { el: lista[Math.floor(Math.random() * lista.length)], t0: t };
    else nastSzelest = t + 4000;
  }

  /* ── Pętla: odświeżanie planszy tylko w czasie podmuchu albo szelestu ──── */
  const _loop = loop;
  loop = function (now) {
    const t = teraz();
    if (spokoj() && !motions.size) {
      if (!szelest && t > nastSzelest) wybierzSzelest(t);
      if ((podmuch || szelest || t > nastPodmuch) && t - ostatniRys > 88) draw();
    }
    _loop(now);
  };

  /* ── Niebo: ptaki, liście i smugi na osobnym płótnie nad planszą ───────── */
  const Niebo = (() => {
    let cv = null, g = null, raf = 0, ostatnia = 0, ptaki = [], liscie = [], smugi = [], nastPtaki = teraz() + 6000 + Math.random() * 8000, kol = null;
    const kolory = () =>
      (kol = {
        ptak: Kolor('--wi-ptak'), cien: Kolor('--wi-ptak-cien'), smuga: Kolor('--wi-smuga'),
        lisc: [Kolor('--wi-lisc1'), Kolor('--wi-lisc2'), Kolor('--wi-lisc3')],
      });
    function plotno() {
      if (cv) return cv;
      const w = $('world');
      if (!w || !w.parentNode) return null;
      cv = document.createElement('canvas');
      cv.id = 'niebo84';
      cv.setAttribute('aria-hidden', 'true');
      w.after(cv);
      g = cv.getContext('2d');
      return cv;
    }
    // ptak 5×3 „piksele” (po 2 px świata): skrzydła w górze, poziomo, w dole
    const KLATKI = [
      [[0, 0], [4, 0], [1, 1], [3, 1], [2, 2]],
      [[0, 1], [1, 1], [2, 1], [3, 1], [4, 1], [2, 2]],
      [[2, 1], [1, 2], [3, 2], [0, 2], [4, 2], [2, 2]],
    ];
    const KOLEJ = [0, 1, 2, 1];
    function noc() {
      return typeof timePhase === 'function' && timePhase() === 'Noc';
    }
    function stado(t) {
      const o = okno(), kier = Math.random() < 0.5 ? 1 : -1, n = 1 + Math.floor(Math.random() * 4),
        y = o.y + o.h * (0.12 + Math.random() * 0.5), v = 0.05 + Math.random() * 0.03, wys = 26 + Math.random() * 22,
        x = kier > 0 ? o.x - 30 : o.x + o.w + 30;
      for (let i = 0; i < n; i++)
        ptaki.push({ x: x - kier * (i * 14 + Math.random() * 10), y: y + (i % 2 ? 7 : -5) * Math.min(i, 2) + Math.random() * 4, kier, v: v * (0.95 + Math.random() * 0.1), wys, f: Math.random() * 4, t0: t, dryf: Math.random() * 6 });
    }
    function zaczal(p) {
      if (!plotno()) return;
      kolory();
      const o = okno(), n = 2 + Math.floor(Math.random() * 3);
      for (let i = 0; i < n; i++) {
        const opoz = Math.random() * 1500;
        liscie.push({ y: o.y + o.h * (0.15 + Math.random() * 0.7), opoz, f: Math.random() * 6, c: kol.lisc[i % 3], p });
      }
      for (let i = 0; i < 4; i++) smugi.push({ y: o.y + o.h * (0.1 + Math.random() * 0.8), dx: (Math.random() - 0.5) * SZER, l: 10 + Math.random() * 12, p });
      budz();
    }
    function budz() {
      if (!raf) raf = requestAnimationFrame(klatka);
    }
    function klatka(now) {
      raf = 0;
      const t = teraz();
      if (t > nastPtaki) {
        nastPtaki = t + 14000 + Math.random() * 22000;
        if (spokoj() && !noc()) {
          kolory();
          plotno() && stado(t);
        }
      }
      if (!cv) return;
      const o = okno();
      ptaki = ptaki.filter((b) => (b.kier > 0 ? b.x < o.x + o.w + 60 : b.x > o.x - 60) && t - b.t0 < 30000);
      liscie = liscie.filter((l) => l.p === podmuch);
      smugi = smugi.filter((m) => m.p === podmuch);
      const cos = ptaki.length || liscie.length || smugi.length;
      if (!cos || !spokojNieba()) {
        if (cv.width) { cv.width = 0; cv.height = 0; }
        if (!cos) return;
        ptaki = spokojNieba() ? ptaki : [];
        liscie = [];
        smugi = [];
        return;
      }
      if (now - ostatnia < 32) return budz();
      const dt = Math.min(100, now - (ostatnia || now));
      ostatnia = now;
      rysuj(t, dt);
      budz();
    }
    function spokojNieba() {
      return S && !titleActive && !$('world').hidden && !$('dialog').open && !fighting() && !document.hidden && !wylaczone() && naZewnatrz();
    }
    function rysuj(t, dt) {
      const dpr = Math.min(devicePixelRatio || 1, 2), W = Math.round(VW() * dpr), H = Math.round(VH() * dpr);
      if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
      else { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H); } // v84.1: czyścimy bez przesunięcia kamery, inaczej ptaki zostawiały smugi
      const s = cam.scale || 1;
      g.setTransform(dpr * s, 0, 0, dpr * s, -Math.round(cam.x) * dpr * s, -Math.round(cam.y) * dpr * s);
      // smugi wiatru i liście lecą z falą podmuchu
      if (podmuch) {
        const sx = srodekPodmuchu(t);
        g.fillStyle = kol.smuga;
        for (const m of smugi) {
          const x = sx + m.dx, a = fala(m.dx / SZER);
          if (a > 0.2) g.fillRect(Math.round(x), Math.round(m.y), Math.round(m.l * a), 1);
        }
        for (const l of liscie) {
          const u = t - podmuch.t0 - l.opoz;
          if (u < 0) continue;
          const x = sx - podmuch.kier * 30 + Math.sin(u * 0.004 + l.f) * 8, y = l.y + Math.sin(u * 0.006 + l.f) * 10 + u * 0.006;
          g.fillStyle = l.c;
          g.fillRect(Math.round(x), Math.round(y), 2, Math.floor(u / 120 + l.f) % 3 ? 2 : 1);
        }
      }
      for (const b of ptaki) {
        b.x += b.kier * b.v * dt;
        const y = b.y + Math.sin((t - b.t0) * 0.0015 + b.dryf) * 4,
          kl = KLATKI[KOLEJ[Math.floor((t - b.t0) / 110 + b.f) % 4]], X = Math.round(b.x) - 5, Y = Math.round(y);
        g.fillStyle = kol.cien;
        g.fillRect(X + 2, Y + Math.round(b.wys), 6, 2);
        g.fillStyle = kol.ptak;
        for (const [px, py] of kl) g.fillRect(X + px * 2, Y + py * 2, 2, 2);
      }
    }
    // ptaki zaczynają lecieć same, bez podmuchu: zegar co sekundę sprawdza, czy pora
    setInterval(() => { if (teraz() > nastPtaki) budz(); }, 1000);
    const wypusc = () => { kolory(); if (plotno()) { stado(teraz()); budz(); } };
    return { podmuch: zaczal, ptaki: wypusc };
  })();

  /* ── Opcje → Mapa: Wiatr i ptaki ────────────────────────────────────────── */
  Hooks.wrap('panel', function (next, type) {
    next(type);
    if (type !== 'menu' || busy) return;
    const body = $('dialogBody');
    if (!body || body.querySelector('.wiatr84')) return;
    const sec = document.createElement('section');
    sec.className = 'sec40 opt47sec wiatr84sec';
    sec.dataset.kol = 'p';
    const h = document.createElement('h3');
    h.textContent = 'Mapa';
    const r = document.createElement('div');
    r.className = 'motyw46 wiatr84';
    r.setAttribute('role', 'group');
    r.setAttribute('aria-label', 'Wiatr i ptaki');
    const s = document.createElement('span');
    s.textContent = 'Wiatr i ptaki';
    r.append(s);
    for (const [v, t] of [[true, 'Tak'], [false, 'Nie']]) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = t;
      b.setAttribute('aria-pressed', String(Ustawienia.get('zycieMapy') === v));
      b.onclick = () => {
        Ustawienia.set('zycieMapy', v);
        for (const x of r.querySelectorAll('button')) x.setAttribute('aria-pressed', String(x === b));
        if (!v) { podmuch = null; szelest = null; }
        draw();
      };
      r.append(b);
    }
    sec.append(h, r);
    body.append(sec);
  });

  window.Wiatr84 = {
    zbior,
    ground,
    // do testów: wymuś podmuch albo stado ptaków
    podmuch: (wSrodku) => { startPodmuch(teraz()); if (wSrodku) podmuch.t0 -= (podmuch.x1 - podmuch.x0) / 2 / podmuch.v; },
    ptaki: () => Niebo.ptaki(),
    get stan() { return { podmuch: !!podmuch, szelest: !!szelest }; },
  };
})();
