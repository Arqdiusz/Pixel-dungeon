/* walka-v77.js — walka czytelniejsza i milsza dla oka (v77.0)
 *
 * Bez zmian w zasadach i balansie. Zmienia tylko to, jak walka wygląda na planszy:
 * - Kamera: w walce plansza sama przybliża się (płynnie), po walce wraca do zoomu gracza.
 * - Cios ma cztery fazy: zamach (atakujący cofa się), wypad (doskakuje do celu),
 *   uderzenie (krótkie zatrzymanie, biały błysk celu, odrzut i drżenie), powrót.
 *   Pudło: kurz i napis z boku. Parowanie: iskry i odbicie atakującego. Unik: cel odskakuje.
 *   Pokonany przeciwnik nie znika od razu, tylko blednie i osuwa się.
 * - Liczby obrażeń wyskakują z odbiciem, rosną z siłą ciosu (część paska życia celu)
 *   i żyją własnym czasem, więc następny cios nie musi na nie czekać.
 *   Kolor mówi, kto oberwał: złoty = Ty zadajesz, czerwony = Ty dostajesz.
 * - Na pasku życia wroga ubytek przez chwilę świeci jasno i dopiero potem znika.
 * - Przed ciosem: przy wybranym celu w zasięgu mała plakietka „szansa · obrażenia” (np. 90% · 6–8),
 *   z dopiskiem „dobije”, gdy cios na pewno kończy walkę z tym przeciwnikiem.
 * - Opcje → Walka: tempo (spokojne / zwykłe / szybkie) i liczby (proste / szczegółowe).
 *   Szczegółowe: pod liczbą rzut i szansa, mnożniki (obrona, pancerz, kontra, szarża konia),
 *   przy pasku wroga życie liczbami.
 * - Dotknięcie okna gry w czasie animacji przyspiesza resztę tury trzykrotnie.
 * - prefers-reduced-motion: bez wypadów, drżenia i odbić; zostają napisy i błysk.
 *
 * Zastępuje: playTimeline (combat.js), napisy klatek w combatfx-v38.js i błyski w render-1.js
 * (oba sprawdzają window.WALKA77). Dane o rzucie (info) dopisuje combat.js do celów klatki.
 * Kolory: zmienne --wk-… w theme.css. Ładowany przed wydajnosc-v61.js.
 */
(() => {
  'use strict';
  window.WALKA77 = true;

  const K = n => Kolor(n);
  const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const TEMPO = { spokojne: 1.45, zwykle: 1, szybkie: 0.6 };
  const tempo = () => TEMPO[Ustawienia.get('tempoWalki')] || 1;
  const szczegoly = () => Ustawienia.get('liczbyWalki') === 'szczegolowe';
  const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const easeOut = t => 1 - (1 - t) * (1 - t);
  const easeIn = t => t * t;

  // Fazy ciosu (część czasu klatki).
  const ZAMACH = 0.2, UDERZENIE = 0.32, STOP = 0.4, POWROT = 0.62;
  // Czas klatek przy zwykłym tempie (ms). Dawniej: cios 1900, odpoczynek 1100, krok 360.
  const CZAS = { hit: 1100, rest: 800, move: 260 };

  let speedup = 1; // dotknięcie w czasie animacji → ×3 do końca tury
  const pops = []; // napisy żyjące własnym czasem: liczby, pudła, iskry
  const sparks = []; // iskry i kurz
  const ghosts = []; // jasny ubytek na paskach życia wrogów
  const fallen = []; // pokonani: blednięcie i osunięcie
  let loop = null;

  /* ── Kamera: przybliżenie w walce ─────────────────────────────── */
  // Ile pól mieści się w szerokości okna w walce, zależnie od zoomu gracza (18 → 8, 12 → 6).
  const POLA_WALKI = [6, 8];
  let skala = null, cel = null, od = null, start = 0;
  const ZOOM_MS = 420;
  if (window.camScale38) {
    const oldScale = window.camScale38;
    window.camScale38 = function () {
      const zwykla = oldScale();
      const walka = replay?.combat ?? (fighting() || S?.scene?.kind === 'farewell'); // v96: pożegnanie z Dobromirem z bliska
      const z = window.Zoom38 ? Zoom38.get() : 1;
      const docel = walka ? VW() / ((POLA_WALKI[z] || 8) * T) : zwykla;
      // Szczypanie (dotyk-v84): skala idzie za palcami bez opóźnienia, płynne dojście dopiero po puszczeniu.
      if (skala === null || reduced() || (window.Zoom38?.szczypanie?.() && !walka)) { skala = cel = docel; od = null; return docel; }
      if (Math.abs(docel - (cel ?? docel)) > 1e-6) { od = skala; cel = docel; start = performance.now(); kick(); }
      const t = clamp01((performance.now() - start) / ZOOM_MS);
      skala = cel === null ? docel : od === null ? cel : od + (cel - od) * (1 - (1 - t) ** 3);
      if (t >= 1) { od = null; skala = cel; }
      return skala;
    };
  }

  /* ── Ruch postaci w ciosie (wypad, odrzut, unik) ──────────────── */
  function kierunek(f) {
    const t = f.targets?.find(t => t.x !== f.from.x || t.y !== f.from.y);
    if (!t) return [0, 0];
    const dx = t.x - f.from.x, dy = t.y - f.from.y, d = Math.hypot(dx, dy) || 1;
    return [dx / d, dy / d];
  }
  const jest = (a, p) => p && a && a.x === p.x && a.y === p.y;

  function przesuniecie(a) {
    if (!fx || fx.frame.kind !== 'hit' || reduced()) return null;
    const f = fx.frame, p = fx.progress, [dx, dy] = kierunek(f);
    if (jest(a, f.from)) {
      const odbite = f.targets.some(t => t.parry);
      let s;
      if (p < ZAMACH) s = -0.09 * easeOut(p / ZAMACH);
      else if (p < UDERZENIE) s = -0.09 + 0.43 * easeIn((p - ZAMACH) / (UDERZENIE - ZAMACH));
      else if (p < STOP) s = odbite ? 0.34 - 0.5 * easeOut((p - UDERZENIE) / (STOP - UDERZENIE)) : 0.34;
      else if (p < POWROT) s = (odbite ? -0.16 : 0.34) * (1 - easeOut((p - STOP) / (POWROT - STOP)));
      else s = 0;
      if (f.area) s *= 0.5;
      return [dx * s, dy * s];
    }
    const t = f.targets.find(t => jest(a, t));
    if (!t || t.scripted) return null;
    if (t.unik) {
      const q = clamp01((p - (ZAMACH + 0.05)) / 0.35), s = Math.sin(q * Math.PI) * 0.3;
      return [-dy * s, dx * s];
    }
    if (t.miss || t.parry || p < UDERZENIE) return null;
    const q = (p - UDERZENIE) / (POWROT - UDERZENIE);
    if (q > 1) return null;
    const odrzut = 0.13 * Math.sin(Math.min(1, q * 2.2) * Math.PI) * (q < 0.45 ? 1 : 0.4);
    const drzenie = Math.sin(q * 46) * 0.045 * (1 - q);
    return [dx * odrzut + -dy * drzenie, dy * odrzut + dx * drzenie];
  }

  let bezRuchu = false; // kamera nie podąża za wypadem
  const oldEV = entityVisual;
  entityVisual = function (a, id) {
    const v = oldEV(a, id);
    if (bezRuchu) return v;
    const o = przesuniecie(a);
    return o ? { ...v, x: v.x + o[0], y: v.y + o[1] } : v;
  };
  const oldCamera = camera;
  camera = function () {
    bezRuchu = true;
    try { return oldCamera.apply(this, arguments); } finally { bezRuchu = false; }
  };

  /* ── Biały błysk celu w chwili uderzenia ─────────────────────── */
  const bufor = document.createElement('canvas'), bc = bufor.getContext('2d');
  const oldPostac = Ludziki.postac;
  Ludziki.postac = function (c, x, y, a, faza) {
    oldPostac(c, x, y, a, faza);
    if (!fx || fx.frame.kind !== 'hit') return;
    const f = fx.frame, p = fx.progress;
    if (p < UDERZENIE || p > STOP + 0.08) return;
    const t = f.targets.find(t => jest(a, t) || (t.kill && jest(a, t)));
    if (!t || t.miss || t.unik) return;
    const alfa = 0.85 * (1 - clamp01((p - UDERZENIE) / (STOP + 0.08 - UDERZENIE)));
    blysk(c, x, y, a, faza, alfa, t.parry ? K('--wk-parowanie') : K('--wk-blysk'));
  };
  function blysk(c, x, y, a, faza, alfa, kolor) {
    const m = c.getTransform(), W = Math.ceil(56 * m.a), H = Math.ceil(64 * m.d);
    if (bufor.width < W || bufor.height < H) { bufor.width = Math.max(W, bufor.width); bufor.height = Math.max(H, bufor.height); }
    const ox = W / 2, oy = H * 0.86;
    bc.setTransform(1, 0, 0, 1, 0, 0);
    bc.clearRect(0, 0, bufor.width, bufor.height);
    bc.globalCompositeOperation = 'source-over';
    bc.imageSmoothingEnabled = false;
    bc.setTransform(m.a, 0, 0, m.d, ox - m.a * x, oy - m.d * y);
    oldPostac(bc, x, y, a, faza);
    bc.setTransform(1, 0, 0, 1, 0, 0);
    bc.globalCompositeOperation = 'source-atop';
    bc.fillStyle = kolor;
    bc.fillRect(0, 0, W, H);
    bc.globalCompositeOperation = 'source-over';
    c.save();
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.globalAlpha = alfa;
    c.drawImage(bufor, 0, 0, W, H, Math.round(m.a * x + m.e - ox), Math.round(m.d * y + m.f - oy), W, H);
    c.restore();
  }

  /* ── Napisy: liczby, pudła, parowania ─────────────────────────── */
  function opis(t, f) {
    const i = t.info;
    if (!i) return [];
    const proc = v => Math.round(v * 100) + '%';
    const l1 = 'traf. ' + i.chance + '% · rzut ' + i.roll;
    if (t.parry) return [l1, 'parowanie ' + i.parryChance + '%'];
    if (t.unik) return [l1, 'unik ' + i.unikChance + '%'];
    if (t.miss) return [l1 + ' > ' + i.chance];
    const mn = [];
    if (i.boost) mn.push('kontra +' + i.boost + '%');
    if (i.special) mn.push('specjalny ×1,5');
    if (i.reaction) mn.push('reakcja ×½');
    if (i.mounted) mn.push('w siodle −' + Konie.cechy().oslona + '%');
    if (i.armor) mn.push('pancerz −' + proc(i.armor));
    if (i.guard) mn.push('obrona ×½');
    const zakres = i.range ? i.range[0] + '–' + i.range[1] : '';
    return [l1, (zakres ? 'cios ' + zakres + (i.raw != null ? ' (' + i.raw + ')' : '') : '') + (mn.length ? ' · ' + mn.join(' · ') : '')];
  }

  function dodajNapisy(f) {
    const now = performance.now(), dl = 1500 * Math.max(0.75, tempo()) / speedup;
    for (const t of f.targets || []) {
      const stos = pops.filter(p => p.tx === t.x && p.ty === t.y && now - p.born < 500).length;
      // Atakujący nad albo pod celem: napis obok celu, żeby nie wchodził na atakującego.
      const pion = !!f.from && t.x === f.from.x && t.y !== f.from.y;
      const zajete = dx => (f.after?.enemies || []).some(e => e.hp > 0 && e.x === t.x + dx && e.y === t.y);
      const bokiem = !pion ? 0 : zajete(1) && !zajete(-1) ? -1 : 1;
      const base = { tx: t.x, ty: t.y, born: now, life: dl, stos, side: 0, bokiem };
      if (f.kind !== 'hit') {
        if (!f.value) continue; // „+0 STA” nic nie mówi
        pops.push({ ...base, text: '+' + f.value + ' ' + (f.kind === 'rest' ? 'STA' : { hp: 'HP', sta: 'STA', power: 'MOC' }[f.resource] || ''), size: 15, color: K('--wk-leczenie'), small: true });
        continue;
      }
      if (t.scripted) { pops.push({ ...base, text: 'CIOS BRUNONA', size: 14, color: K('--wk-otrzymane'), small: true, life: dl * 1.3 }); continue; }
      const sub = szczegoly() ? opis(t, f) : [];
      if (t.parry) {
        pops.push({ ...base, text: 'PAROWANIE', size: 15, color: K('--wk-parowanie'), small: true, sub });
        iskry(t, f, 9, K('--wk-iskra'), 1.4);
      } else if (t.unik) {
        pops.push({ ...base, text: 'UNIK', size: 15, color: K('--wk-unik'), small: true, sub });
      } else if (t.miss) {
        pops.push({ ...base, text: 'pudło', size: 14, color: K('--wk-pudlo'), small: true, side: 1, sub });
        iskry(t, f, 6, K('--wk-kurz'), 0.6, true);
      } else if (t.instant) {
        pops.push({ ...base, text: 'ZASKOCZENIE', size: 15, color: K('--wk-zadane'), small: true, sub });
      } else {
        const czesc = t.max ? t.damage / t.max : 0.2;
        pops.push({
          ...base,
          text: '−' + t.damage,
          size: Math.round(19 + Math.min(11, czesc * 34)),
          color: f.enemy ? K('--wk-otrzymane') : K('--wk-zadane'),
          tag: t.kill && !f.enemy ? 'pokonany' : null,
          sub,
        });
        iskry(t, f, 5, f.enemy ? K('--wk-otrzymane') : K('--wk-iskra'), 1);
      }
    }
  }

  function iskry(t, f, n, kolor, sila, kurz = false) {
    const now = performance.now(), [dx, dy] = kierunek(f);
    for (let i = 0; i < n; i++) {
      const k = Math.atan2(dy, dx) + (Math.random() - 0.5) * (kurz ? 3 : 2.2);
      const v = (kurz ? 10 : 26) * sila * (0.5 + Math.random());
      sparks.push({ tx: t.x, ty: t.y, born: now, life: (kurz ? 520 : 380) / speedup, vx: Math.cos(k) * v, vy: Math.sin(k) * v - (kurz ? 6 : 0), kolor, kurz });
    }
  }

  // Jasny ubytek na pasku życia wroga i pokonani, którzy blakną.
  function zapamietajUbytki(f) {
    if (f.kind !== 'hit' || f.enemy) return;
    const now = performance.now();
    for (const t of f.targets) {
      if (t.miss || !t.damage) continue;
      const e = f.before.enemies.find(e => e.x === t.x && e.y === t.y);
      if (!e) continue;
      ghosts.push({ id: e.id, from: Math.max(0, e.hp), to: Math.max(0, e.hp - t.damage), max: e.max, born: now });
      if (t.kill || !f.after.enemies.some(x => x.id === e.id)) fallen.push({ e: { ...e }, born: now, dx: kierunek(f)[0], dy: kierunek(f)[1] });
    }
  }

  function screen(wx, wy) {
    return [(wx - Math.round(cam.x)) * cam.scale, (wy - Math.round(cam.y)) * cam.scale];
  }

  function napis(c, s, x, y, size, kolor, waga = 800) {
    c.font = waga + ' ' + size + 'px system-ui, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'alphabetic'; c.lineJoin = 'round';
    c.lineWidth = Math.max(3, size / 4.5); c.strokeStyle = K('--wk-obrys');
    c.strokeText(s, x, y);
    c.fillStyle = kolor; c.fillText(s, x, y);
  }

  function rysujNapisy(c, now) {
    const tile = T * cam.scale;
    for (let i = pops.length - 1; i >= 0; i--) {
      const p = pops[i], q = (now - p.born) / p.life;
      if (q >= 1) { pops.splice(i, 1); continue; }
      const [x0, y0] = screen(p.tx * T + 16, p.ty * T);
      const ruch = reduced() ? 0 : 1;
      // Odbicie: 0.45 → 1.3 → 1.0 w pierwszych ~22% życia.
      const sc = ruch ? (q < 0.1 ? 0.45 + 0.85 * easeOut(q / 0.1) : q < 0.22 ? 1.3 - 0.3 * easeOut((q - 0.1) / 0.12) : 1) : 1;
      const wznos = ruch ? easeOut(Math.min(1, q / 0.7)) * (p.side ? 8 : 20) : 0;
      const bok = p.side ? easeOut(Math.min(1, q / 0.5)) * tile * 0.35 : 0;
      const x = x0 + bok + p.bokiem * tile * 0.85, y = (p.bokiem ? y0 + tile * 0.5 - wznos * 0.5 : y0 - 4 - wznos) - p.stos * 16;
      c.globalAlpha = q > 0.75 ? (1 - q) / 0.25 : 1;
      c.save();
      c.translate(x, y); c.scale(sc, sc);
      napis(c, p.text, 0, 0, p.size, p.color, p.small ? 800 : 900);
      if (p.tag) napis(c, p.tag, 0, 12, 10, K('--wk-tekst'), 700);
      c.restore();
      if (p.sub?.length && q > 0.12) {
        let yy = y + (p.tag ? 24 : 13);
        for (const s of p.sub) { if (s) { napis(c, s, x, yy, 10, K('--wk-szczegol'), 600); yy += 12; } }
      }
    }
    c.globalAlpha = 1;
    const s = Math.max(2, Math.round(cam.scale * 1.6));
    for (let i = sparks.length - 1; i >= 0; i--) {
      const p = sparks[i], q = (now - p.born) / p.life;
      if (q >= 1) { sparks.splice(i, 1); continue; }
      const [x0, y0] = screen(p.tx * T + 16, p.ty * T + 14);
      const tt = q * p.life / 1000;
      const x = x0 + p.vx * tt * cam.scale * 2.2, y = y0 + (p.vy * tt + (p.kurz ? -4 : 40) * tt * tt) * cam.scale * 2.2;
      c.globalAlpha = 1 - q;
      c.fillStyle = p.kolor;
      c.fillRect(Math.round(x), Math.round(y), p.kurz ? s + 1 : s, p.kurz ? s + 1 : s);
    }
    c.globalAlpha = 1;
  }

  // Ubytek na pasku: biała część od starego do nowego życia, gaśnie po 0,35 s.
  function rysujUbytki(c, now, enemies) {
    for (let i = ghosts.length - 1; i >= 0; i--) {
      const g = ghosts[i], q = (now - g.born - 350 / speedup) / (450 / speedup);
      if (q >= 1) { ghosts.splice(i, 1); continue; }
      const e = enemies.find(e => e.id === g.id) || fallen.find(f => f.e.id === g.id)?.e;
      if (!e) continue;
      const v = entityVisual(e, e.id), [bx, by] = screen(v.x * T + 3, v.y * T - 5);
      const w = 26 * cam.scale, h = 2 * cam.scale;
      const doTeraz = q <= 0 ? g.from : g.from - (g.from - g.to) * easeIn(q);
      const x1 = bx + (w * g.to) / g.max, x2 = bx + (w * doTeraz) / g.max;
      c.fillStyle = K('--wk-duch');
      c.globalAlpha = q <= 0 ? 1 : 1 - q * 0.5;
      c.fillRect(Math.round(x1), Math.round(by), Math.max(1, Math.round(x2 - x1)), Math.ceil(h));
      c.globalAlpha = 1;
    }
  }

  // Pokonani: biały błysk, potem blednięcie i osunięcie (rysowane w układzie świata).
  function rysujPoleglych(c, now, dpr) {
    if (!fallen.length) return;
    c.save();
    c.setTransform(dpr * cam.scale, 0, 0, dpr * cam.scale, -Math.round(cam.x) * dpr * cam.scale, -Math.round(cam.y) * dpr * cam.scale);
    c.imageSmoothingEnabled = false;
    for (let i = fallen.length - 1; i >= 0; i--) {
      const f = fallen[i], q = (now - f.born) / (900 / speedup);
      if (q >= 1) { fallen.splice(i, 1); continue; }
      const ruch = reduced() ? 0 : 1;
      const x = f.e.x * T + 16 + f.dx * 5 * easeOut(q) * ruch, y = f.e.y * T + 27 + 3 * easeIn(q) * ruch;
      c.globalAlpha = 1 - easeIn(q);
      oldPostac(c, x, y, f.e, 0);
      if (q < 0.25) blysk(c, x, y, f.e, 0, (1 - q / 0.25) * 0.8, K('--wk-blysk'));
    }
    c.restore();
  }

  // Nazwa ciosu nad atakującym: od zamachu do chwili po uderzeniu.
  function rysujNazwe(c, f, p) {
    if (!f.label || !f.from || p > 0.44) return;
    const tile = T * cam.scale, [x, y] = screen(f.from.x * T + 16, f.from.y * T);
    const pod = f.kind === 'hit' && f.targets.some(t => t.y < f.from.y);
    c.globalAlpha = Math.min(1, p / 0.07) * (p > UDERZENIE ? (0.44 - p) / (0.44 - UDERZENIE) : 1);
    c.font = '700 12px system-ui, sans-serif';
    const w = Math.round(c.measureText(f.label).width + 14), bx = Math.round(x - w / 2), by = Math.round(pod ? y + tile + 2 : y - 30 - (szczegoly() ? 6 : 0));
    c.fillStyle = K('--wk-tlo'); c.fillRect(bx, by, w, 18);
    c.fillStyle = f.enemy ? K('--wk-pasek-wrog') : f.kind === 'rest' ? K('--wk-pasek-spokoj') : K('--wk-pasek-bohater');
    c.fillRect(bx, by, w, 2);
    c.fillStyle = K('--wk-tekst'); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(f.label, x, by + 10);
    c.textBaseline = 'alphabetic'; c.globalAlpha = 1;
  }

  // Ślad ciosu: łuk przy celu w chwili uderzenia.
  function rysujSlad(c, f, p) {
    if (f.kind !== 'hit' || p < UDERZENIE - 0.04 || p > POWROT) return;
    const q = clamp01((p - (UDERZENIE - 0.04)) / (POWROT - UDERZENIE + 0.04)), [dx, dy] = kierunek(f);
    const k = Math.atan2(dy, dx);
    for (const t of f.targets) {
      if (t.scripted || t.unik) continue;
      const [x, y] = screen(t.x * T + 16, t.y * T + 14), r = 11 * cam.scale;
      c.globalAlpha = (1 - q) * (t.miss ? 0.45 : 0.95);
      c.strokeStyle = t.parry ? K('--wk-parowanie') : t.miss ? K('--wk-pudlo') : f.enemy ? K('--wk-otrzymane') : K('--wk-blysk');
      c.lineWidth = Math.max(2, 2.2 * cam.scale) * (1 - q * 0.6);
      c.lineCap = 'round';
      c.beginPath();
      const a0 = k + Math.PI / 2 + 0.5, zasieg = 2.1 * easeOut(Math.min(1, q * 3));
      c.arc(x - dx * r * 0.6, y - dy * r * 0.6, r, a0 - zasieg, a0);
      c.stroke();
      if (f.area && t === f.targets[0]) {
        const [ax, ay] = screen(f.from.x * T + 16, f.from.y * T + 16);
        c.beginPath(); c.arc(ax, ay, (12 + q * 34) * cam.scale, 0, Math.PI * 2); c.stroke();
      }
    }
    c.globalAlpha = 1; c.lineCap = 'butt';
  }

  /* ── Przed ciosem: szansa i obrażenia przy wybranym celu ──────── */
  function rysujPodpowiedz(c, enemies) {
    if (busy || replay || !fighting() || !target || $('dialog').open) return;
    const e = enemies.find(e => e.id === target), a = hero();
    if (!e || !line(a, e, 1)) return;
    let r;
    try { r = damage(0); } catch (err) { return; }
    const zbr = v => Math.ceil(v * (1 - (e.armor || 0)) * (e.guard ? 0.5 : 1));
    const lo = zbr(r[0]), hi = zbr(r[1]), sz = chance(a, e);
    let s = sz + '% · ' + (lo === hi ? lo : lo + '–' + hi);
    if (lo >= e.hp) s += ' · dobije';
    else if (hi >= e.hp) s += ' · może dobić';
    const v = entityVisual(e, e.id), [x, y] = screen(v.x * T + 16, v.y * T - 5);
    c.font = '700 11px system-ui, sans-serif';
    const w = Math.round(c.measureText(s).width + 12), bx = Math.round(x - w / 2), by = Math.round(Kursor87.podpowiedzPod() ? y + 37 * cam.scale + 6 : y - 20 - (szczegoly() ? 10 : 0));
    c.fillStyle = K('--wk-tlo'); c.fillRect(bx, by, w, 16);
    c.fillStyle = K('--wk-celownik'); c.fillRect(bx, by + 14, w, 2);
    c.fillStyle = K('--wk-tekst'); c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(s, x, by + 8);
    c.textBaseline = 'alphabetic';
  }

  // Szczegółowe liczby: życie wroga liczbami przy pasku.
  function rysujZycie(c, enemies) {
    if (!szczegoly() || !(replay?.combat ?? fighting())) return;
    c.font = '700 10px system-ui, sans-serif';
    for (const e of enemies) {
      const v = entityVisual(e, e.id), [x, y] = screen(v.x * T + 31, v.y * T - 4);
      c.textAlign = 'left'; c.textBaseline = 'middle'; c.lineJoin = 'round';
      c.lineWidth = 3; c.strokeStyle = K('--wk-obrys');
      const s = Math.max(0, e.hp) + '/' + e.max;
      c.strokeText(s, x + 3, y); c.fillStyle = K('--wk-tekst'); c.fillText(s, x + 3, y);
    }
    c.textBaseline = 'alphabetic';
  }

  const oldDraw = draw;
  draw = function () {
    oldDraw();
    if (!S || titleActive) return;
    const cv = $('world'), c = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2), now = performance.now();
    rysujPoleglych(c, now, dpr);
    c.save();
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const enemies = (replay?.enemies || map().enemies).filter(e => e.hp > 0 && seenNow32(e));
    if (fx && fx.frame.kind !== 'move') { rysujSlad(c, fx.frame, fx.progress); rysujNazwe(c, fx.frame, fx.progress); }
    rysujUbytki(c, now, enemies);
    rysujZycie(c, enemies);
    rysujPodpowiedz(c, enemies);
    rysujNapisy(c, now);
    c.restore();
    if (!fx && (pops.length || sparks.length || ghosts.length || fallen.length)) kick();
  };

  // Dorysowanie po animacji (napisy, ubytki, zoom) bez blokowania gracza.
  function kick() {
    if (loop) return;
    loop = requestAnimationFrame(() => {
      loop = null;
      if (fx) return; // klatki walki rysuje playTimeline
      draw();
    });
  }

  // Napis nad polem spoza osi czasu (np. rana Dobromira przed walką z Brunonem).
  window.Walka77 = {
    napis(x, y, text, tag = null, kolor = '--wk-otrzymane') {
      // Pół pola niżej niż przy ciosach: napis stoi na postaci, a nie na sąsiedzie nad nią.
      pops.push({ tx: x, ty: y + 0.8, tag, born: performance.now(), life: 2400 * Math.max(0.75, tempo()), stos: 0, side: 0, bokiem: 0, text, size: 24, color: K(kolor) });
      kick();
    },
  };

  /* ── Oś czasu walki ───────────────────────────────────────────── */
  playTimeline = function (done) {
    if (!timeline.length) { done(); return; }
    busy = true;
    stopHold();
    hideTip();
    speedup = 1;
    const q = timeline.splice(0), hasCombat = q.some(f => f.kind === 'hit');
    let i = 0;
    function finish() {
      replay = null;
      fx = null;
      speedup = 1;
      if (hasCombat && (S.scene || S.outcome) && !window.Final96?.czeka()) {
        render();
        $('busyLabel').textContent = 'Za chwilę rozmowa…';
        setTimeout(() => { busy = false; render(); done(); }, 1400);
      } else {
        busy = false;
        render();
        done();
      }
    }
    function next() {
      if (i >= q.length) { finish(); return; }
      const f = q[i++];
      const dur = (CZAS[f.kind] || CZAS.rest) * (f.kind === 'move' ? Math.min(1, tempo()) : tempo());
      let start = performance.now(), sw = false, last = start, el = 0;
      const switchAt = f.kind === 'hit' ? UDERZENIE : 0.3;
      replay = f.kind === 'move' ? f.after : f.before;
      fx = { frame: f, progress: 0 };
      render();
      function tick(now) {
        el += (now - last) * speedup; last = now;
        const p = Math.min(1, el / dur);
        fx.progress = p;
        if (p >= switchAt && !sw && f.kind !== 'move') {
          sw = true;
          zapamietajUbytki(f);
          dodajNapisy(f);
          replay = f.after;
          render();
        }
        draw();
        if (p < 1) requestAnimationFrame(tick);
        else { fx = null; next(); }
      }
      requestAnimationFrame(tick);
    }
    next();
  };

  // Dotknięcie okna gry w czasie animacji: reszta tury ×3.
  $('view').addEventListener('pointerdown', () => { if (busy && replay) speedup = 3; }, true);

  /* ── Opcje → Walka ────────────────────────────────────────────── */
  function wiersz(nazwa, pole, opcje) {
    const r = document.createElement('div');
    r.className = 'motyw46 walka77';
    r.setAttribute('role', 'group'); r.setAttribute('aria-label', nazwa);
    const s = document.createElement('span'); s.textContent = nazwa; r.append(s);
    for (const [v, t] of opcje) {
      const b = document.createElement('button');
      b.type = 'button'; b.textContent = t;
      b.setAttribute('aria-pressed', String(Ustawienia.get(pole) === v));
      b.onclick = () => {
        Ustawienia.set(pole, v);
        for (const x of r.querySelectorAll('button')) x.setAttribute('aria-pressed', String(x === b));
        draw();
      };
      r.append(b);
    }
    return r;
  }
  Hooks.wrap('panel', function (next, type) {
    next(type);
    if (type !== 'menu' || busy) return;
    const body = $('dialogBody');
    if (body.querySelector('.walka77')) return;
    const sec = document.createElement('section');
    sec.className = 'sec40 opt47sec walka77sec';
    sec.dataset.kol = 'p';
    const h = document.createElement('h3'); h.textContent = 'Walka'; sec.append(h);
    sec.append(
      wiersz('Tempo', 'tempoWalki', [['spokojne', 'Spokojne'], ['zwykle', 'Zwykłe'], ['szybkie', 'Szybkie']]),
      wiersz('Liczby', 'liczbyWalki', [['proste', 'Proste'], ['szczegolowe', 'Szczegółowe']]),
    );
    body.append(sec);
  });

  console.log('[walka-v77] załadowany: fazy ciosu, liczby z odbiciem, przybliżenie w walce, tempo i liczby w Opcjach.');
})();
