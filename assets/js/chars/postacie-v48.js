/* postacie-v48.js — grafiki z kroku 2 kolejki (wybór użytkownika 9.12, design/grafiki-krok2/):
 * Bogna A, Jagna B, Stach A, Olek A, Jakub Bednarz A (portret: Chars39.HEROES + NAMED, postać na mapie: SPR),
 * grób Dobromira A (kopiec pod dębem na trakcie, mapa road3, po prologu), ikony: przepisany wpis C, napierśnik dopasowany A,
 * Trzewiki Gońca C, skóra Alfy A, kaftan z Alfy B (Chars39.MISC, przedmiot unikatowy 'alpha' dostaje kaftan).
 * Kolory tylko ze zmiennych --pg-… (theme.css, blok „ręczne”). Postacie można później podmienić ustawieniami z edytora postaci.
 * Zapis: S.flags.npc48 (NPC dodane do wsi), S.flags.grob48 (kopiec na trakcie). */
(() => {
  'use strict';
  const K = (n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const C39 = window.Chars39;
  if (!C39) return;
  const H = C39.HEROES;

  /* ── Portrety (dane dla silnika postaci, jak w projekcie) ─────────── */
  const FEMB = {
    ct: 100,
    hy: 172,
    wy: 0.44,
    hipHigh: true,
    lw: 13,
    arm: 12.5,
    fr: 8.6,
    hs: 0.97,
    nk: 5,
    h: 0.95,
    fem: true,
    v2: true,
    sw: 30,
    w: 18,
    belly: 0,
  };
  const NONE = { helm: 'none', pants: 'leather', weapon: 'none', left: 'none', boots: 'shoes' };
  const man = (name, body, face, look, eq) => ({
    name,
    body,
    face: { ears: 1, extras: [], ...face },
    look: { beard: null, herald: H.rolnik.look.herald, herald2: H.rolnik.look.herald2, ...look },
    eq: { ...NONE, pants: 'worn', boots: 'lapcie', ...eq },
  });
  function heroes() {
    H.giermek.look = {
      ...H.giermek.look,
      skin: K('--pg-giermek-skora') || H.giermek.look.skin,
      hair: K('--pg-giermek-wlosy') || H.giermek.look.hair,
    }; // v56.1: kolory Giermka ze zmiennych
    H.bogna = {
      // v56: ustawienia autora z edytora (10.12, wspólny model ciała, cialo:true): ciało, twarz, profil i strój jak w edytorze
      name: 'Bogna, gospodyni łaźni',
      cialo: true,
      body: {
        ct: 88,
        hy: 183,
        wy: 0.365,
        hipHigh: true,
        lw: 16,
        arm: 13,
        fr: 7.2,
        hs: 1.01,
        nk: 5.8,
        h: 0.92,
        fem: true,
        v2: true,
        sw: 30,
        w: 18,
        belly: 0,
        sh: 21.5,
        ch: 17.5,
        wa: 18.5,
        hp: 28.5,
        bsz: 0.78,
        btpl: 'rozchylone',
        tusza: 0.24,
        mies: 0,
        obrys: 1.9,
        klG: 0.86,
        ledz: 0.97,
        tum: 2.6,
        brzY: 0.39,
        brzOp: 0.77,
        pos: 1.74,
        posY: 0.59,
        posOp: 0.83,
        bgap: 1.1,
        btilt: -2,
        blift: 8.6,
        bdx: 1.4,
        bsy: 1.3,
        basz: 0.03,
        bsx: 1.21,
        bdy: 2,
        pec: 1.1,
        pecY: 0.22,
        lgap: 0,
        udo: 0.9,
        udoP: 0.83,
        kol: 1,
        kolX: 1,
        lyd: 0.94,
        lydY: 0.34,
        kost: 0.86,
        nw: 0.85,
      },
      face: {
        ...{
          hw: 16.4,
          hh: 20.6,
          jaw: 0.6,
          eyes: 'mruz',
          mruz: 0.75,
          eyeCol: K('--pg-rod-oczy'),
          brow: -0.1,
          browShape: 'arch',
          browW: 1.6,
          mouth: 'lips',
          lipCol: K('--pg-usta'),
          nose: 'n_greek',
          ears: 0.95,
          extras: ['kurze', 'cheekbones'],
          tf: {},
        },
        fem: true,
      },
      look: { skin: K('--pg-bogna-skora'), hair: K('--pg-bogna-wlosy'), style: 'bun', beard: null },
      eq: {
        ...NONE,
        helm: 'kerchief',
        kerch: K('--pg-len'),
        armor: 'dress',
        col: K('--pg-bogna-a-suknia'),
        bodice: K('--pg-bogna-a-gorset'),
        sash: K('--pg-bogna-a-pas'),
        apron: true,
        apronCol: K('--pg-len'),
        keys: K('--pg-zelazo'),
        pants: 'leather',
        boots: 'shoes',
      },
      pose: { barkX: -2.6, barkY: -8, legX: 0.7 },
      profil: {
        tulow: 0.91,
        plecy: 1.9,
        reka: 13,
        biust: 1.42,
        bOpad: 0.5,
        bSzczyt: -0.25,
        bGora: -0.24,
        bDol: -0.03,
        krok: 0,
        stopa: 0.73,
      },
    };
    H.jagna48 = {
      name: 'Jagna, córka Bogny',
      body: {
        ...FEMB,
        sh: 26,
        ch: 25.5,
        wa: 15,
        hp: 28.5,
        bsz: 0.55,
        btpl: 'zlaczone',
        lw: 12,
        arm: 11.5,
        fr: 8.2,
        h: 0.92,
        hs: 0.99,
      },
      face: {
        hw: 15.2,
        hh: 19.6,
        jaw: 0,
        eyes: 'mruz',
        mruz: 0.45,
        eyeCol: K('--pg-rod-oczy'),
        brow: 0,
        browShape: 'arch',
        browW: 1.3,
        mouth: 'lipsSmile',
        lipCol: K('--pg-usta2'),
        nose: 'n_greek',
        ears: 0.9,
        extras: ['blush'],
        fem: true,
      },
      look: {
        skin: K('--pg-jagna-skora'),
        hair: K('--pg-jagna-b-wlosy'),
        style: 'wavy',
        beard: null,
      },
      eq: {
        ...NONE,
        armor: 'dress',
        col: K('--pg-jagna-b-suknia'),
        bodice: K('--pg-jagna-b-gorset'),
        sash: K('--pg-jagna-b-pas'),
      },
    };
    H.stach = man(
      'Stach, rolnik',
      {
        sw: 48,
        w: 27,
        belly: 8,
        ct: 96,
        hy: 196,
        lw: 18,
        arm: 22,
        fr: 12,
        hs: 0.92,
        nk: 3,
        h: 0.99,
      },
      {
        hw: 18,
        hh: 21,
        jaw: 3,
        eyes: 'round',
        brow: -0.2,
        mouth: 'flat',
        nose: 'n_broad',
        ears: 1.15,
        extras: ['wrinkles'],
      },
      { skin: K('--pg-chlop-skora'), hair: K('--pg-stach-a-wlosy'), style: 'messy', beard: 'full' },
      { helm: 'straw', armor: 'farmer', col: K('--pg-stach-a-odzienie'), weapon: 'pitchfork' },
    );
    H.olek = man(
      'Olek',
      { sw: 30, w: 16, belly: 0, ct: 100, hy: 196, lw: 12, arm: 13, fr: 9, hs: 1, nk: 5, h: 0.86 },
      {
        hw: 15,
        hh: 20,
        jaw: 0,
        eyes: 'wide',
        brow: 0.6,
        mouth: 'frown',
        nose: 'n_snub',
        ears: 1.15,
        extras: ['freckles', 'cheekbones'],
      },
      { skin: K('--pg-olek-skora'), hair: K('--pg-olek-a-wlosy'), style: 'messy' },
      { armor: 'tunic', col: K('--pg-olek-a-odzienie') },
    );
    H.jakub = man(
      'Jakub Bednarz',
      { sw: 44, w: 25, belly: 10, ct: 96, hy: 196, lw: 17, arm: 21, fr: 12, hs: 0.93, nk: 3, h: 1 },
      {
        hw: 17.5,
        hh: 21,
        jaw: 3,
        eyes: 'round',
        brow: 0.1,
        mouth: 'smile',
        nose: 'n_broad',
        extras: [],
      },
      {
        skin: K('--pg-chlop-skora2'),
        hair: K('--pg-jakub-a-wlosy'),
        style: 'short',
        beard: 'full',
      },
      {
        armor: 'farmer',
        col: K('--pg-jakub-a-odzienie'),
        apronCol: K('--pg-skorzany'),
        weapon: 'hammer',
      },
    );
    Object.assign(C39.NAMED, {
      Bogna: 'bogna',
      Jagna: 'jagna48',
      Stach: 'stach',
      Olek: 'olek',
      Jakub: 'jakub',
    });
  }
  heroes();

  /* ── Postacie na mapie: płaskie prostokąty jak little(), środek nóg w (x, y+10) ── */
  const SPR = {
    bogna: {
      f: 1,
      wide: 1,
      skin: '--pg-bogna-skora',
      hair: '--pg-bogna-wlosy',
      dress: '--pg-bogna-a-suknia',
      bodice: '--pg-bogna-a-gorset',
      sash: '--pg-bogna-a-pas',
      apron: '--pg-len',
      kerch: '--pg-len',
      keys: 1,
      squint: 1,
    },
    jagna48: {
      f: 1,
      skin: '--pg-jagna-skora',
      hair: '--pg-jagna-b-wlosy',
      dress: '--pg-jagna-b-suknia',
      bodice: '--pg-jagna-b-gorset',
      sash: '--pg-jagna-b-pas',
      longhair: 1,
    },
    stach: {
      skin: '--pg-chlop-skora',
      hair: '--pg-stach-a-wlosy',
      cloth: '--pg-stach-a-odzienie',
      beard: 'full',
      hat: 'straw',
      tool: 'fork',
      build: 'broad',
    },
    olek: {
      skin: '--pg-olek-skora',
      hair: '--pg-olek-a-wlosy',
      cloth: '--pg-olek-a-odzienie',
      build: 'thin',
    },
    jakub: {
      skin: '--pg-chlop-skora2',
      hair: '--pg-jakub-a-wlosy',
      cloth: '--pg-jakub-a-odzienie',
      beard: 'full',
      apron: '--pg-skorzany',
      tool: 'hammer',
      build: 'broad',
    },
  };
  const colCache = new Map();
  const col = (v) => {
    if (!v.startsWith('--')) return v;
    let c = colCache.get(v);
    if (c === undefined) {
      c = K(v);
      colCache.set(v, c);
    }
    return c;
  };
  function sprite(c, x, y, m, dir = 'down', ph = 0) {
    c.save();
    c.translate(x, y);
    if (dir === 'left') c.scale(-1, 1);
    const side = dir === 'left' || dir === 'right',
      back = dir === 'up',
      sn = Math.sin(ph);
    const r = (a, b, w, h, v) => {
      c.fillStyle = col(v);
      c.fillRect(a, b, w, h);
    };
    const skin = m.skin,
      hair = m.hair;
    if (m.f) {
      const W = !!m.wide,
        dr = m.dress,
        sk = m.skirt || m.dress,
        bo = m.bodice || m.dress,
        sa = m.sash || m.dress;
      r(-3, 9, 2, 1 + Math.max(0, sn), '--pg-nogi');
      r(1, 9, 2, 1 + Math.max(0, -sn), '--pg-nogi');
      if (!side) {
        if (W) {
          r(-6, 1, 13, 4, sk);
          r(-7, 5, 15, 4, sk);
        } else {
          r(-4, 1, 9, 4, sk);
          r(-5, 5, 11, 4, sk);
        }
        if (m.apron && !back) r(-3, 1, 7, 7, m.apron);
        if (W) {
          r(-5, -5, 11, 4, dr);
          r(-3, -1, 7, 1, bo);
          r(-4, 0, 9, 1, sa);
        } else {
          r(-4, -5, 9, 4, dr);
          r(-2, -1, 5, 1, bo);
          r(-3, 0, 7, 1, sa);
        }
        if (!back) {
          if (m.bodice) r(W ? -2 : -1, -4, W ? 5 : 3, 3, bo);
          r(W ? -2 : -1, -5, W ? 5 : 3, 1, '--pg-len');
        }
        const ax = W ? 7 : 6,
          aw = 2;
        r(-ax, -5, aw, 5, dr);
        r(ax - 1, -5, aw, 5, dr);
        r(-ax, 0, aw, 2, skin);
        r(ax - 1, 0, aw, 2, skin);
        if (m.keys && !back) {
          r(W ? 4 : 3, 1, 1, 3, '--pg-zelazo');
          r(W ? 5 : 4, 3, 1, 1, '--pg-zelazo-d');
        }
        r(-4, -12, 9, 8, back ? m.kerch || hair : skin);
        if (m.longhair) {
          r(-5, -12, 2, 9, hair);
          r(4, -12, 2, 9, hair);
        }
        if (m.kerch) {
          r(-5, -13, 11, 3, m.kerch);
          r(-5, -10, 1, 4, m.kerch);
          r(5, -10, 1, 4, m.kerch);
          if (back) r(-1, -6, 3, 2, m.kerch);
          else r(-3, -10, 7, 1, hair);
        } else {
          r(-4, -13, 9, 3, hair);
          r(-5, -12, 1, 4, hair);
          r(5, -12, 1, 4, hair);
          if (back) r(-4, -12, 9, 8, hair);
        }
        if (!back) {
          if (m.squint) {
            r(-2, -8, 2, 1, '--pg-oko');
            r(1, -8, 2, 1, '--pg-oko');
          } else {
            r(-2, -8, 1, 1, '--pg-oko');
            r(2, -8, 1, 1, '--pg-oko');
          }
        }
      } else {
        if (W) {
          r(-4, 1, 9, 4, sk);
          r(-5, 5, 11, 4, sk);
        } else {
          r(-3, 1, 7, 4, sk);
          r(-4, 5, 9, 4, sk);
        }
        if (m.apron) r(W ? 4 : 3, 1, 2, 7, m.apron);
        r(-3, -5, 6, 4, dr);
        r(3, -4, W ? 2 : 1, 2, dr);
        r(-2, -1, 5, 1, bo);
        r(-3, 0, W ? 8 : 7, 1, sa);
        r(-1, -4, 2, 5, dr);
        r(-1, 1, 2, 1, skin);
        if (m.keys) r(-3, 1, 1, 3, '--pg-zelazo');
        r(-3, -12, 7, 8, skin);
        r(2, -8, m.squint ? 2 : 1, 1, '--pg-oko');
        if (m.kerch) {
          r(-4, -13, 8, 3, m.kerch);
          r(-4, -10, 3, 5, m.kerch);
          r(-5, -8, 1, 2, m.kerch);
        } else {
          r(-4, -13, 8, 3, hair);
          r(-4, -10, 3, 4, hair);
        }
        if (m.longhair) r(-4, -10, 3, 8, hair);
      }
    } else {
      const thin = m.build === 'thin',
        bel = m.build === 'belly',
        cl = m.cloth;
      if (thin) c.translate(0, 1);
      if (!side) {
        r(thin ? -3 : -4, 4, 3, 6 + sn * 2, '--pg-nogi');
        r(thin ? 1 : 2, 4, 3, 6 - sn * 2, '--pg-nogi');
        if (thin) {
          r(-4, -2, 9, 7, cl);
          r(-6, -1, 2, 5, cl);
          r(5, -1, 2, 5, cl);
          r(-6, 3, 2, 2, skin);
          r(5, 3, 2, 2, skin);
        } else {
          r(-5, -2, 11, 7, cl);
          if (bel) r(-6, 0, 13, 4, cl);
          r(-7, 0, 2, 5, cl);
          r(6, 0, 2, 5, cl);
          r(-7, 4, 2, 2, skin);
          r(6, 4, 2, 2, skin);
        }
        if (m.apron && !back) r(-3, 0, 7, 6, m.apron);
        r(-4, -9, 9, 8, back ? hair : skin);
        r(-4, -10, 9, 3, hair);
        if (!back) {
          r(-2, -5, 1, 1, '--pg-oko');
          r(2, -5, 1, 1, '--pg-oko');
          if (m.beard === 'full') r(-3, -3, 7, 2, hair);
        }
      } else {
        r(-2, 4, 3, 6 + sn * 2, '--pg-nogi');
        r(0, 4, 3, 6 - sn * 2, '--pg-nogi');
        r(-3, -2, thin ? 6 : 7, 7, cl);
        if (bel) r(3, 0, 2, 4, cl);
        if (m.apron) r(3, 0, 1, 6, m.apron);
        r(-1, 0, 2, 5, cl);
        r(-1, 4, 2, 2, skin);
        r(-3, -9, 7, 8, skin);
        r(-3, -10, 7, 3, hair);
        r(-3, -8, 2, 3, hair);
        r(2, -5, 1, 1, '--pg-oko');
        if (m.beard === 'full') r(0, -3, 4, 2, hair);
      }
      if (m.hat === 'straw') {
        r(-7, -10, 15, 2, '--pg-slomka');
        r(-4, -13, 9, 3, '--pg-slomka');
        r(-4, -11, 9, 1, '--pg-pieczec');
      }
      const tx = side ? 4 : 8;
      if (m.tool === 'fork') {
        r(tx, -12, 1, 22, '--pg-drewno');
        r(tx - 1, -15, 1, 3, '--pg-zelazo');
        r(tx + 1, -15, 1, 3, '--pg-zelazo');
        r(tx, -15, 1, 3, '--pg-zelazo');
        r(tx - 1, -12, 3, 1, '--pg-zelazo');
      }
      if (m.tool === 'hammer') {
        r(tx, -1, 1, 8, '--pg-drewno');
        r(tx - 1, -3, 3, 3, '--pg-zelazo-d');
      }
    }
    c.restore();
  }

  /* ── Grób Dobromira (wariant A): dąb na polu (x,y), kopiec z krzyżem na polu (x+2,y) ── */
  function hash(x, y, j = 0) {
    let h = (x * 374761393 + y * 668265263 + j * 2147483647) | 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return (h ^ (h >>> 16)) >>> 0;
  }
  function grave(c, X, Y) {
    const ox = X,
      oy = Y - 60; // układ z projektu: pole (0,2) projektu = pole dębu
    const r = (a, b, w, h, n) => {
      c.fillStyle = col(n);
      c.fillRect(ox + a, oy + 28 + b, w, h);
    };
    r(4, 58, 48, 5, '--pg-cien');
    r(20, 4, 15, 56, '--pg-dab-pien');
    r(20, 4, 4, 56, '--pg-dab-pien2');
    r(12, 6, 9, 3, '--pg-dab-pien');
    r(34, 8, 10, 3, '--pg-dab-pien');
    r(12, 8, 9, 1, '--pg-dab-pien2');
    r(14, 56, 27, 4, '--pg-dab-pien');
    r(11, 58, 7, 2, '--pg-dab-pien2');
    r(38, 58, 8, 2, '--pg-dab-pien2');
    const crown = [
      [10, -29, 36, 3],
      [3, -26, 50, 4],
      [-2, -22, 60, 22],
      [0, 0, 56, 6],
      [6, 6, 44, 4],
      [14, 10, 28, 2],
    ];
    for (const [a, b, w, h] of crown) r(a, b, w, h, '--pg-dab2');
    const L = crown[2];
    for (const [a, b, w, h] of crown.slice(3)) r(a, b + h - 3, w, 3, '--pg-dab1');
    r(L[0], L[1] + L[3] - 4, L[2], 4, '--pg-dab1');
    for (let i = 0; i < 16; i++) {
      const h = hash(i, 7, 65),
        x = L[0] + 3 + (h % (L[2] - 12)),
        y = crown[1][1] + ((h >>> 8) % (L[3] - 2)),
        left = x < L[0] + L[2] * 0.6;
      r(x, y, 6 + (h % 5), 4, left && y < -8 ? '--pg-dab4' : '--pg-dab3');
    }
    for (let i = 0; i < 12; i++) {
      const h = hash(i, 9, 65);
      r(L[0] + 2 + (h % (L[2] - 6)), -18 + ((h >>> 8) % 26), 3, 2, '--pg-dab1');
    }
    const gx = 66,
      gy = 34;
    r(gx, gy + 22, 30, 4, '--pg-cien');
    r(gx + 2, gy + 13, 26, 10, '--pg-ziemia');
    r(gx + 5, gy + 9, 20, 5, '--pg-ziemia2');
    r(gx + 9, gy + 7, 12, 3, '--pg-ziemia2');
    r(gx + 7, gy + 10, 6, 1, '--pg-ziemia-j');
    r(gx + 4, gy + 14, 5, 1, '--pg-ziemia-j');
    for (const [a, b] of [
      [4, 16],
      [10, 12],
      [19, 15],
      [24, 18],
      [14, 20],
      [8, 19],
    ])
      r(gx + a, gy + b, 2, 1, '--pg-trawa-j');
    r(gx + 14, gy - 8, 3, 18, '--pg-drewno');
    r(gx + 9, gy - 4, 13, 3, '--pg-drewno');
    r(gx + 16, gy - 8, 1, 18, '--pg-drewno3');
    r(gx + 9, gy - 2, 13, 1, '--pg-drewno3');
  }

  /* ── Ikony przedmiotów (styl MISC: viewBox 2 2 44 44, obrys 2) ── */
  const F = K;
  Object.assign(C39.MISC, {
    // przepisany wpis (C, wyrwana karta) — przedmiot zadania z kroku 4
    wpis48: `<path d="M14 7h24v34H14l2-3-2-3 2-3-2-3 2-3-2-3 2-3-2-3 2-3-2-3 2-3z" fill="${F('--pg-perg')}"/><rect x="19" y="11" width="7" height="8" fill="${F('--pg-pieczec')}"/><path d="M21 13v4h3" stroke="${F('--pg-perg')}" stroke-width="1.4"/><path d="M29 13h6M29 17h6M19 23h16M19 27h14M19 31h16M19 35h9" stroke="${F('--pg-atrament')}" stroke-opacity=".6" stroke-width="1.6"/>`,
    // napierśnik dopasowany (A, lamówka w barwach) — przyszły przedmiot z kroku 5
    u_napiersnik: `<path d="M12 9l7 3q5 4 10 0l7-3 4 6-2 17q-14 12-28 0L8 15z" fill="${F('--pg-stal')}"/><path d="M19 12q5 6 10 0" stroke="${F('--pg-herb2')}" stroke-width="2.6"/><path d="M24 17v18" stroke="${F('--pg-stal-j')}" stroke-width="2"/><path d="M11 33q13 9 26 0l-1 4q-12 8-24 0z" fill="${F('--pg-herb1')}"/>`,
    // Trzewiki Gońca (C, para ze złotym mankietem)
    u_gonca: `<path d="M20 5h10v17l8 4c3 1 4 4 3 7H18z" fill="${F('--pg-but-czerwien')}" opacity=".85"/><path d="M10 12h11v18l8 4c3 2 4 4 3 8H8z" fill="${F('--pg-but-czerwien')}"/><path d="M8 12h15v4H8zM18 5h14v4H18z" fill="${F('--pg-zloto')}"/><path d="M8 41h24v3H8z" fill="${F('--pg-skora-braz')}"/>`,
    // skóra Alfy (A, rozpięta, z łbem) — trofeum z zadania F
    skora48: `<path d="M17 12l-2-7 5 4h8l5-4-2 7c5 1 9 4 9 9-2 4-1 8 0 13-4 1-6 3-6 6h-4l-2-4h-6l-2 4h-4c0-3-2-5-6-6 1-5 2-9 0-13 0-5 4-8 9-9z" fill="${F('--pg-wilk')}"/><path d="M19 22q5 4 10 0v12q-5 3-10 0z" fill="${F('--pg-wilk-j')}" stroke="none"/><path d="M20 9l2 3M28 9l-2 3" stroke-width="1.4"/><path d="M24 40v5" stroke-width="2.4"/>`,
    // kaftan z Alfy (B, futrem na zewnątrz) — przedmiot unikatowy 'alpha' (pancerz)
    u_alpha: `<path d="M16 8l-5 4 1 29h24l1-29-5-4-4 5h-8z" fill="${F('--pg-wilk')}"/><path d="M20 13q4 3 8 0l-1 28h-6z" fill="${F('--pg-wilk-j')}" stroke="none"/><path d="M22 18l4 3M26 18l-4 3M22 25l4 3M26 25l-4 3M22 32l4 3M26 32l-4 3" stroke="${F('--pg-rzemien')}" stroke-width="1.4"/><path d="M13 16l2 2M13 24l2 2M33 16l2 2M33 24l2 2" stroke="${F('--pg-wilk-d')}" stroke-width="1.4"/>`,
  });

  /* ── NPC we wsi i kopiec na trakcie (migracja zapisów, idempotentna) ── */
  const NPC = [
    [
      'bogna',
      'Bogna, gospodyni łaźni',
      33,
      30,
      4,
      'Łaźnia jest moja. Kto płaci, ten się grzeje, a kto rozrabia, wylatuje za próg.',
    ],
    [
      'jagna48',
      'Jagna, córka Bogny',
      37,
      30,
      4,
      'Matka mówi, że świat kończy się za młynem. Kiedyś sprawdzę, czy ma rację.',
    ],
    [
      'stach',
      'Stach, rolnik',
      10,
      39,
      9,
      'Dzik znowu ryje mi w kapuście. Jak tak dalej pójdzie, zimą będziemy jeść liście.',
    ],
    ['olek', 'Olek', 3, 16, 9, 'Ja nic nie zrobiłem. Ja tu tylko przechodzę.'],
    [
      'jakub',
      'Jakub Bednarz',
      11,
      22,
      9,
      'Dobra beczka trzyma wodę, piwo i tajemnice. Moje trzymają wszystko.',
    ],
  ];
  function freeNear(m, x, y) {
    const taken = (X, Y) =>
      X < 1 ||
      Y < 1 ||
      X > m.w - 2 ||
      Y > m.h - 2 ||
      (window.V41 && V41.block(m, X, Y)) ||
      m.npcs.some((n) => n.x === X && n.y === Y) ||
      (m.forage43 || []).some((n) => n.x === X && n.y === Y);
    for (let d = 0; d < 5; d++)
      for (let dy = -d; dy <= d; dy++)
        for (let dx = -d; dx <= d; dx++)
          if (Math.max(Math.abs(dx), Math.abs(dy)) === d && !taken(x + dx, y + dy))
            return { x: x + dx, y: y + dy };
    return null;
  }
  const GRAVE = { x: 24, y: 10 };
  function upgrade(st) {
    if (!st || !st.maps) return;
    st.flags = st.flags || {};
    const v = st.maps.village;
    if (!st.flags.npc48 && v && v.v41 && v.npcs) {
      for (const [id, name, x, y, type, text] of NPC) {
        if (v.npcs.some((n) => n.id === id)) continue;
        const p = freeNear(v, ...(window.V41 && V41.przenies ? V41.przenies(x, y) : [x, y])); // v58: współrzędne ze starego układu wsi
        if (!p) continue;
        v.npcs.push({
          id,
          name,
          x: p.x,
          y: p.y,
          type,
          dir: 'down',
          wander: true,
          home: { ...p },
          text,
        });
      }
      st.flags.npc48 = 1;
    }
    const r3 = st.maps.road3;
    if (!st.flags.grob48 && r3 && r3.kr && st.prologue && st.prologue.done) st.flags.grob48 = 1; // v58: kopiec rysuje kraina-v58.js
    if (!st.flags.grob48 && r3 && st.prologue && st.prologue.done) {
      r3.obstacles = r3.obstacles.filter(
        (o) =>
          !(o.x >= GRAVE.x - 2 && o.x <= GRAVE.x + 3 && o.y >= GRAVE.y - 2 && o.y <= GRAVE.y + 1),
      );
      r3.obstacles.push(
        { x: GRAVE.x, y: GRAVE.y, type: 'grob48' },
        { x: GRAVE.x + 2, y: GRAVE.y, type: 'grob48b' },
      );
      st.flags.grob48 = 1;
    }
  }
  Hooks.wrap('upgradeState33', function (_up, st) {
    const r = _up(st);
    if (st && (!st.flags || !st.flags.npc48 || !st.flags.grob48)) upgrade(st);
    return r;
  });

  // Rysowanie: render-1.js pyta NPC48.draw przed little() i NPC48.obstacle przed zwykłymi przeszkodami.
  window.NPC48 = {
    SPR,
    sprite,
    grave,
    draw(c, x, y, a, ph) {
      const m = a && !a.controlled && SPR[a.id];
      if (!m || a.mounted) return false;
      sprite(c, x, y, m, a.dir || 'down', ph || 0);
      return true;
    },
    obstacle(c, o, T) {
      if (o.type === 'grob48') {
        grave(c, o.x * T, o.y * T);
        return true;
      }
      return o.type === 'grob48b';
    },
  };
})();
