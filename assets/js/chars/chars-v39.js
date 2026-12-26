/* chars-v39.js — postacie wektorowe (SVG) w grze: portrety na osi tury, całe postacie na kartach.
 * Silnik rysowania z makiet (.scratch), zamknięty w module, żeby nie zderzał się z globalami gry. */
/* v48: silnik z edytora postaci (design/edytor-postaci): oczy mruz, kurze łapki, eq.kerch/apronCol/keys, przesunięcia części twarzy (F.tf), poza (C.pose), biust (bgap, btilt, blift, bsx, bsy, bobr, basz, bdy, bfree), uda (udo, lgap, kolX), kształty twarzy (JAWS). Bez tych ustawień rysuje jak v39. */
(() => {
  'use strict';
  const INK = '#221c16',
    STEEL = '#b9c2c6',
    STEEL_D = '#7d878c',
    WOOD = '#8a6239',
    LEATHER = '#6b4a2e',
    GOLD = '#d2b25c';
  const NS = 'vector-effect="non-scaling-stroke"';
  const o = (f) => `fill="${f}" stroke="${INK}" stroke-width="2" stroke-linejoin="round" ${NS}`;
  const ln = (col = '#000', op = 0.3, w = 1.2) =>
    `fill="none" stroke="${col}" stroke-opacity="${op}" stroke-width="${w}" stroke-linecap="round" ${NS}`;
  let uid = 0;

  // ---------- losowanie z ziarnem ----------
  function rng(seed) {
    let a = (Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b) ^ (seed >>> 13)) >>> 0;
    const next = () => {
      a = (a + 0x6d2b79f5) >>> 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
    for (let i = 0; i < 4; i++) next();
    return next;
  }
  const pick = (r, a) => a[Math.floor(r() * a.length)],
    range = (r, a, b) => a + (b - a) * r();

  // ---------- bohaterowie (stali) ----------
  // ---------- kobiety v2: zatwierdzone typy figur (z laboratorium „Sylwetki kobiet”) ----------
  const FEM_B0 = {
    ct: 100,
    hy: 172,
    wy: 0.44,
    hipHigh: true,
    lw: 13,
    arm: 13,
    fr: 9,
    hs: 0.96,
    nk: 5,
    h: 0.95,
    fem: true,
    v2: true,
    sw: 32,
    w: 18,
    belly: 0,
  };
  const FEM_TYPES = [
    ['Klepsydra', { sh: 30, ch: 29, wa: 18, hp: 32 }, 'kule'],
    ['Gruszka', { sh: 25, ch: 24, wa: 19, hp: 34 }, 'drobne'],
    ['Łyżka', { sh: 26, ch: 26, wa: 20, hp: 35, wy: 0.45, hipDrop: 4 }, 'zlaczone'],
    ['Odwrócony trójkąt', { sh: 34, ch: 31, wa: 21, hp: 24 }, 'boczne'],
    ['Prostokąt', { sh: 28, ch: 27, wa: 25, hp: 27 }, 'rozchylone'],
    ['Jabłko', { sh: 28, ch: 31, wa: 30, hp: 28, tum: 4 }, 'lezki'],
    ['Romb', { sh: 24, ch: 27, wa: 28, hp: 31, tum: 3 }, 'smukle'],
  ];
  const FEM_VAR = [
    ['szczupła', { w: 0.84, lw: 0.85, arm: 0.88, bsz: -0.2, hw: -0.6 }],
    ['normalna', { w: 1, lw: 1, arm: 1, bsz: 0, hw: 0 }],
    ['gruba', { w: 1.2, lw: 1.32, arm: 1.28, bsz: 0.3, hw: 1.6, tum: 3, nk: -2 }],
  ];
  const FEM_BUSTS = [
    'drobne',
    'rozchylone',
    'zlaczone',
    'lezki',
    'kule',
    'plaskie',
    'plytkie',
    'boczne',
    'smukle',
  ];
  function femType(t, v) {
    const [, o, bt] = t,
      m = v[1],
      b = { ...o };
    for (const k of ['ch', 'wa', 'hp']) b[k] = o[k] * m.w;
    b.sh = o.sh * (1 + (m.w - 1) * 0.6);
    b.tum = (o.tum || 0) + (m.tum || 0);
    return {
      ...FEM_B0,
      ...b,
      lw: 13 * m.lw,
      arm: 13 * m.arm,
      fr: 9 * (1 + (m.w - 1) * 0.5),
      nk: 5 + (m.nk || 0),
      bsz: Math.max(0.08, Math.min(1, 0.45 + m.bsz + (o.tum ? 0.15 : 0))),
      btpl: bt,
      _hw: m.hw,
    };
  }
  const HEROES = {
    giermek: {
      name: 'Giermek',
      cialo: true,
      note: 'Młody rycerz, twardziel: szczupły, wąska kanciasta szczęka z dołkiem w brodzie, rzymski nos, spojrzenie spod powiek z uniesioną brwią, półuśmiech, krótkie włosy, piegi i zarost wzdłuż linii żuchwy. v56.1: ustawienia autora z edytora (10.12, wspólny model ciała).',
      body: {
        sw: 35,
        w: 20,
        belly: 2.5,
        ct: 102,
        hy: 180,
        lw: 15.5,
        arm: 18,
        fr: 13.9,
        hs: 1.05,
        nk: 8,
        h: 1.06,
        nw: 1.14,
        tusza: 0.38,
        pec: 1.49,
        pecY: 0,
        klG: 1.1,
        mies: 0.81,
        ledz: 0.32,
        brzY: 0.24,
        brzOp: 0.14,
        pos: 1.76,
        obrys: 2.8,
        posY: 0.53,
        posOp: 0.51,
        lydY: 0.35,
        kost: 1.33,
      },
      face: {
        hw: 16.3,
        hh: 22,
        jaw: 0,
        jawW: 0.8,
        jawShape: 'square',
        chin: 0.4,
        eyes: 'hero',
        brow: -0.15,
        browW: 2.5,
        browArch: 1.6,
        mouth: 'halfsmile',
        nose: 'n_roman',
        ears: 1,
        extras: ['freckles', 'cleft'],
        tf: {},
      },
      look: {
        skin: '#e8bb92',
        hair: '#6b4528',
        style: 'short',
        beard: 'jawline',
        herald: '#3f7a4a',
        herald2: '#d9b55a',
      }, // v56.1: skóra i włosy nadpisywane z --pg-giermek-… w postacie-v48.js
      eq: { helm: 'none', armor: 'tunic', pants: 'worn', weapon: 'short', left: 'none' },
      pose: { barkX: -2.9, barkY: -0.4, wS: 1.15, wR: 0, iX: 8.5, iR: 37 },
      profil: { tulow: 0.83, plecy: 2.21, unies: 0, stopa: 1.2, glowaX: 0.6, pochyl: 1 },
    },
    dobromir: {
      name: 'Pan Dobromir',
      note: 'Szeroki w barkach, z lekkim brzuszkiem. Spokojne, zmrużone oczy, duży nos, siwa broda.',
      body: {
        sw: 52,
        w: 29,
        belly: 7,
        ct: 93,
        hy: 196,
        lw: 18,
        arm: 22,
        fr: 12,
        hs: 0.93,
        nk: 4,
        h: 1.05,
      },
      face: {
        hw: 18,
        hh: 21,
        jaw: 4,
        eyes: 'narrow',
        brow: 0.35,
        mouth: 'flat',
        nose: 'big',
        ears: 1.1,
        extras: ['wrinkles'],
      },
      look: {
        skin: '#dcae86',
        hair: '#cfc9ba',
        style: 'swept',
        beard: 'full',
        herald: '#2f5d8a',
        herald2: '#d2b25c',
      },
      eq: { helm: 'nasal', armor: 'plate', pants: 'chausses', weapon: 'sword', left: 'heater' },
    },
    brunon: {
      name: 'Brunon (nazwa robocza)',
      note: 'Większy i tępszy rozbójnik, nie mistrz walki: zez, zdziwione brwi, rozdziawiona gęba z jednym zębem, kartoflany nos, łatany kaftan. Bije młotem dwuręcznym.',
      body: {
        sw: 62,
        w: 36,
        belly: 22,
        ct: 94,
        hy: 200,
        lw: 22,
        arm: 28,
        fr: 14,
        hs: 0.8,
        nk: 0,
        h: 1.12,
      },
      face: {
        hw: 19,
        hh: 19,
        jaw: 5,
        eyes: 'cross',
        brow: 0.7,
        mouth: 'gape',
        nose: 'bulb',
        ears: 1.3,
        extras: ['unibrow', 'doublechin'],
      },
      look: {
        skin: '#d9a27c',
        hair: '#5a3d26',
        style: 'messy',
        beard: 'stubble',
        herald: '#6b5a2e',
        herald2: '#3b2a1e',
      },
      eq: { helm: 'none', armor: 'tunic', pants: 'worn', weapon: 'maul', left: 'none' },
    },
    mateusz: {
      name: 'Ksiądz Mateusz',
      note: 'Proboszcz z Brzeziny. Starszy, chudy w barkach, z łagodną twarzą i tonsurą. Sutanna ze stułą, w dłoni księga.',
      body: {
        sw: 36,
        w: 22,
        belly: 6,
        ct: 98,
        hy: 198,
        lw: 14,
        arm: 15,
        fr: 9.5,
        hs: 0.97,
        nk: 5,
        h: 0.98,
      },
      face: {
        hw: 16,
        hh: 22,
        jaw: 0,
        eyes: 'sleepy',
        brow: 0.45,
        mouth: 'smile',
        nose: 'n_long',
        ears: 1.05,
        extras: ['wrinkles'],
      },
      look: {
        skin: '#e3b896',
        hair: '#a39a8a',
        style: 'tonsure',
        beard: null,
        herald: '#3f5e7a',
        herald2: '#d9b55a',
      },
      eq: { helm: 'none', armor: 'cassock', pants: 'worn', weapon: 'none', left: 'book' },
    },
    kupiec: {
      name: 'Kupiec',
      note: 'Okrągły i zadowolony z siebie. Czerwona suknia z futrzanym kołnierzem, kaptur z ogonem, sakiewka przy dłoni.',
      body: {
        sw: 46,
        w: 30,
        belly: 20,
        ct: 96,
        hy: 198,
        lw: 16,
        arm: 18,
        fr: 10.5,
        hs: 0.92,
        nk: 2,
        h: 0.97,
      },
      face: {
        hw: 18,
        hh: 21,
        jaw: 3,
        eyes: 'narrow',
        brow: 0.2,
        mouth: 'smirk',
        nose: 'n_round',
        ears: 1,
        extras: [],
      },
      look: {
        skin: '#e8bb92',
        hair: '#3b2a1e',
        style: 'short',
        beard: 'moustache',
        herald: '#7d2f2b',
        herald2: '#d9b55a',
      },
      eq: { helm: 'chaperon', armor: 'robe', pants: 'worn', weapon: 'none', left: 'purse' },
    },
    rolnik: {
      name: 'Rolnik',
      note: 'Krępy chłop od pługa: ogorzały, z wąsem, w lnianej koszuli z fartuchem i w słomkowym kapeluszu. Widły w garści.',
      body: {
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
      face: {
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
      look: {
        skin: '#c99470',
        hair: '#7a5a3a',
        style: 'messy',
        beard: 'moustache',
        herald: '#4d5b3a',
        herald2: '#d9b55a',
      },
      eq: { helm: 'straw', armor: 'farmer', pants: 'worn', weapon: 'pitchfork', left: 'none' },
    },
    jagna: {
      name: 'Jagna (przykład postaci kobiecej)',
      note: 'Niższa i smukła, z warkoczem. Ten sam system wyposażenia co u mężczyzn — tu w przeszywanicy, z krótkim mieczem i okrągłą tarczą.',
      body: femType(FEM_TYPES[0], FEM_VAR[0]),
      face: {
        hw: 15.4,
        hh: 20,
        jaw: 0,
        eyes: 'round',
        brow: 0.15,
        mouth: 'smile',
        nose: 'small',
        ears: 0.9,
        extras: ['freckles'],
        fem: true,
      },
      look: {
        skin: '#efc6a0',
        hair: '#b5652e',
        style: 'braid',
        beard: null,
        herald: '#7a3f5e',
        herald2: '#d9b55a',
      },
      eq: { helm: 'none', armor: 'gambeson', pants: 'leather', weapon: 'short', left: 'round' },
    },
  };

  // ---------- sympatia i łaziebne (z laboratorium „Sympatia i łaziebne”) ----------
  const FEM_FACE = {
    hw: 15.6,
    hh: 20,
    jaw: 0,
    eyes: 'doe',
    brow: 0,
    browShape: 'arch',
    browW: 1.3,
    mouth: 'lipsSmile',
    nose: 'n_button',
    ears: 0.9,
    extras: ['blush'],
    fem: true,
  };
  const FEM_BODY = {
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
  const girl = (name, note, o) => ({
    name,
    note,
    face: { ...FEM_FACE, ...o.face, extras: (o.face && o.face.extras) || FEM_FACE.extras },
    look: {
      skin: '#efc6a0',
      hair: '#b5652e',
      style: 'braid',
      beard: null,
      herald: '#7a3f5e',
      herald2: '#d9b55a',
      ...o.look,
    },
    body: { ...FEM_BODY, ...o.body },
    eq: { helm: 'none', pants: 'leather', weapon: 'none', left: 'none', ...o.eq },
  });
  Object.assign(HEROES, {
    zosia: girl(
      'Zosia, córka młynarza',
      'Jasna, pogodna, trochę nieśmiała. Złote włosy z przedziałkiem, wianek z chabrów i maków, niebieska suknia ze sznurowanym gorsetem, polny kwiat w dłoni.',
      {
        face: { eyeCol: '#4a74b8', mouth: 'lipsSmile', extras: ['blush'] },
        look: { skin: '#f1c9a5', hair: '#e0b65a', style: 'part' },
        body: { sh: 29, ch: 28, wa: 17, hp: 31, bsz: 0.45, btpl: 'drobne', h: 0.94 },
        eq: {
          helm: 'wreath',
          armor: 'dress',
          col: '#4f6f9a',
          bodice: '#2e3b52',
          sash: '#f2ead6',
          weapon: 'flower',
        },
      },
    ),
    marysia: girl(
      'Marysia, zielarka',
      'Ruda, wesoła i pyskata, z piegami na nosku. Falowane włosy, zielona suknia z fartuchem, koszyk ziół na ramieniu.',
      {
        face: {
          eyeCol: '#5a8a3a',
          mouth: 'laugh',
          nose: 'n_snub',
          extras: ['blush', 'nosefreckles'],
        },
        look: { skin: '#f3cfb0', hair: '#b5482a', style: 'wavy' },
        body: { sh: 26, ch: 25, wa: 16, hp: 30, bsz: 0.35, btpl: 'plytkie', h: 0.92 },
        eq: {
          armor: 'dress',
          col: '#5c7a45',
          bodice: '#3d5230',
          sash: '#c9a35a',
          apron: true,
          left: 'basket',
        },
      },
    ),
    hanka: girl(
      'Hanka, córka karczmarza',
      'Ciemnowłosa, pewna siebie, z pieprzykiem nad ustami. Gruby warkocz z czerwoną wstążką, czerwona suknia i biały fartuch.',
      {
        face: { eyeCol: '#6b4a2a', mouth: 'lips', lipCol: '#b84a48', extras: ['blush', 'mole'] },
        look: { skin: '#e6b48c', hair: '#2a1d14', style: 'braid' },
        body: { sh: 28, ch: 28, wa: 18, hp: 33, bsz: 0.6, btpl: 'zlaczone', h: 0.96 },
        eq: {
          helm: 'ribbon',
          armor: 'dress',
          col: '#9a3b34',
          bodice: '#5f2220',
          sash: '#2a1d14',
          apron: true,
        },
      },
    ),
    dorota: girl(
      'Dorota, łaziebna',
      'Najstarsza z łaziebnych, krągła i roześmiana. Upięte włosy pod lnianą chustą, cebrzyk z wodą.',
      {
        face: {
          eyeCol: '#6b4a2a',
          eyes: 'happy',
          mouth: 'laugh',
          hw: 16.6,
          extras: ['blush', 'dimples'],
        },
        look: { skin: '#e8bb92', hair: '#6b4528', style: 'bun' },
        body: {
          sh: 32,
          ch: 34,
          wa: 26,
          hp: 37,
          tum: 2,
          bsz: 0.55,
          btpl: 'lezki',
          lw: 16,
          arm: 15.5,
          fr: 10,
          h: 0.93,
        },
        eq: {
          helm: 'kerchief',
          armor: 'shift',
          col: '#e2d3b0',
          rolled: true,
          apron: true,
          sash: '#8a6a42',
          left: 'bucket',
        },
      },
    ),
    agata: girl(
      'Agata, łaziebna',
      'Wysoka i smukła, spokojna, z tajemniczym uśmiechem. Długie ciemne włosy z przedziałkiem, ręcznik przewieszony przez rękę.',
      {
        face: { eyeCol: '#3b2a1e', mouth: 'lips', lipCol: '#a94a4a', extras: ['blush', 'mole'] },
        look: { skin: '#d9a57c', hair: '#1f1610', style: 'part' },
        body: {
          sh: 27,
          ch: 26,
          wa: 20,
          hp: 26,
          bsz: 0.3,
          btpl: 'rozchylone',
          h: 1.03,
          lw: 12,
          arm: 11.5,
        },
        eq: { armor: 'shift', col: '#cfd6d4', rolled: true, sash: '#4a6a8a', left: 'towel' },
      },
    ),
    kasia: girl(
      'Kasia, łaziebna',
      'Najmłodsza, drobna i psotna. Ruda grzywka i piegi, brzozowy wiecheć w dłoni.',
      {
        face: {
          eyeCol: '#5a8a3a',
          mouth: 'lipsSmile',
          nose: 'n_snub',
          extras: ['blush', 'freckles'],
        },
        look: { skin: '#f3cfb0', hair: '#c45a2a', style: 'fringe' },
        body: { sh: 25, ch: 24, wa: 16, hp: 29, bsz: 0.3, btpl: 'drobne', h: 0.86, hs: 0.99 },
        eq: {
          armor: 'shift',
          col: '#e8dcc0',
          skirt: '#8a6a42',
          rolled: true,
          sash: '#b8433a',
          weapon: 'besom',
        },
      },
    ),
    ewa: girl(
      'Ewa, łaziebna',
      'Jasna i rumiana, klepsydra o łagodnej twarzy. Złoty warkocz przez ramię, cebrzyk w ręku.',
      {
        face: { eyes: 'happy', mouth: 'lipsSmile', extras: ['blush'] },
        look: { skin: '#f1c9a5', hair: '#d9b35a', style: 'braid' },
        body: { sh: 30, ch: 30, wa: 19, hp: 33, bsz: 0.45, btpl: 'kule', h: 0.98 },
        eq: {
          armor: 'shift',
          col: '#ece4d0',
          skirt: '#5c7a45',
          rolled: true,
          sash: '#3d5230',
          left: 'bucket',
        },
      },
    ),
  });
  const GIRLS = {
    Zosia: 'zosia',
    Marysia: 'marysia',
    Hanka: 'hanka',
    Dorota: 'dorota',
    Agata: 'agata',
    Kasia: 'kasia',
    Ewa: 'ewa',
  };

  // ---------- rozbójnicy (losowi) ----------
  const SKINS = ['#f0c8a2', '#e8bb92', '#dcae86', '#d2a07a', '#c99470', '#b88160', '#9c6b4c'];
  const HAIRS = [
    '#2a221d',
    '#3b2a1e',
    '#6b4528',
    '#8e5a2c',
    '#b5652e',
    '#c9a35a',
    '#7a7468',
    '#cfc9ba',
  ];
  const NAMES = [
    'Bolko',
    'Zdzich',
    'Mszczuj',
    'Wojsław',
    'Racibor',
    'Gniewko',
    'Sobiesław',
    'Kunik',
    'Bogusz',
    'Dobiesz',
    'Siemko',
    'Przybek',
    'Żegota',
    'Radek',
    'Wszebor',
    'Mirek',
  ];
  const NAMES_F = [
    'Jadwiga',
    'Zbysława',
    'Dobrawa',
    'Bogna',
    'Radosława',
    'Gosława',
    'Milena',
    'Wszebora',
    'Jaruha',
    'Mścisława',
    'Świętosława',
    'Dobromiła',
  ];
  function bandit(seed) {
    const r = rng(seed);
    const fem = r() < 0.35,
      fat = r();
    const body = fem
      ? (() => {
          const t = pick(r, FEM_TYPES),
            v = pick(r, FEM_VAR),
            b = femType(t, v);
          b.btpl = pick(r, FEM_BUSTS);
          b.bsz = Math.round(range(r, 0.05, 1) * 100) / 100;
          b.h = range(r, 0.86, 1.04);
          b.figura = t[0];
          return b;
        })()
      : {
          sw: range(r, 40, 64),
          w: range(r, 20, 34) + fat * 6,
          belly: fat > 0.55 ? range(r, 6, 20) : range(r, 0, 5),
          ct: range(r, 88, 104),
          hy: range(r, 192, 202),
          lw: range(r, 13, 22),
          arm: range(r, 17, 29),
          fr: range(r, 10, 14),
          hs: range(r, 0.8, 1),
          nk: range(r, 0, 8),
          h: range(r, 0.88, 1.12),
        };
    const face = fem
      ? {
          hw: range(r, 15, 17) + (body._hw || 0),
          hh: range(r, 19, 21),
          jaw: range(r, 0, 1.5),
          eyes: pick(r, ['round', 'narrow', 'angry', 'sleepy', 'wide', 'patch']),
          brow: range(r, -1, 0.5),
          mouth: pick(r, ['smirk', 'grin', 'frown', 'flat', 'snarl', 'tooth', 'smile']),
          nose: pick(r, [
            'small',
            'small',
            'n_button',
            'n_snub',
            'n_long',
            'n_greek',
            'big',
            'hook',
          ]),
          ears: range(r, 0.8, 1.1),
          extras: [],
          fem: true,
        }
      : {
          hw: range(r, 15, 21),
          hh: range(r, 19, 23),
          jaw: range(r, 0, 6),
          eyes: pick(r, ['round', 'narrow', 'angry', 'sleepy', 'wide', 'patch', 'cross']),
          brow: range(r, -1, 0.6),
          mouth: pick(r, ['grin', 'snarl', 'frown', 'flat', 'smirk', 'tooth', 'gape']),
          nose: pick(r, [
            'small',
            'big',
            'hook',
            'bulb',
            'n_roman',
            'n_broken',
            'n_broad',
            'n_snub',
            'n_button',
            'n_wings',
            'n_long',
            'n_hookish',
            'n_strong',
          ]),
          ears: range(r, 0.8, 1.3),
          extras: [],
        };
    if (r() < 0.25) face.extras.push('scar');
    if (r() < 0.2) face.extras.push('freckles');
    if (r() < 0.25 && !fem) face.extras.push('wrinkles');
    if (r() < 0.15 && !fem) face.extras.push('unibrow');
    const style = fem
      ? pick(r, ['long', 'braid', 'bun', 'messy', 'long'])
      : pick(r, ['short', 'messy', 'bald', 'swept', 'messy', 'short']);
    const look = {
      skin: pick(r, SKINS),
      hair: pick(r, HAIRS),
      style,
      beard: fem ? null : pick(r, [null, 'stubble', 'stubble', 'full', 'long', 'moustache']),
      herald: pick(r, ['#8a3b2e', '#6b5a2e', '#4d5b3a', '#5a4a62', '#3e4f5e']),
      herald2: '#3b2a1e',
    };
    const eq = {
      helm: pick(r, ['none', 'none', 'cap', 'cap', 'kettle']),
      armor: pick(r, ['shirt', 'tunic', 'tunic', 'gambeson', 'gambeson', 'mail']),
      pants: pick(r, ['worn', 'worn', 'leather']),
      weapon: pick(r, ['short', 'mace', 'hammer', 'sword', 'short', 'mace']),
      left: pick(r, ['none', 'none', 'round']),
    };
    const fits = [];
    if (body.belly > 12) fits.push('Gruby', 'Brzuchaty');
    if (style === 'bald' && eq.helm === 'none') fits.push('Łysy');
    if (face.mouth === 'tooth') fits.push('Szczerbaty');
    if (face.nose === 'hook' || face.nose === 'n_broken' || face.nose === 'n_hookish')
      fits.push('Krzywonos');
    if (face.nose === 'n_snub') fits.push('Zadziora');
    if (face.nose === 'n_broad' || face.nose === 'n_strong') fits.push('Nochal');
    if (face.nose === 'bulb') fits.push('Czerwononos');
    if (look.hair === '#b5652e') fits.push('Rudy');
    if (fem ? body.wa < 16 : body.sw < 45) fits.push('Chudy');
    if (body.sw > 58) fits.push('Byk', 'Tur');
    if (face.eyes === 'patch') fits.push('Jednooki');
    if (face.extras.includes('scar')) fits.push('Szrama');
    if (face.mouth === 'grin') fits.push('Wesoły');
    if (face.eyes === 'cross' || face.mouth === 'gape') fits.push('Głupek', 'Gamoń');
    if (face.mouth === 'frown' && face.brow < -0.3) fits.push('Ponury');
    if (body.h < 0.92) fits.push('Mały', 'Kurdupel');
    if (fem && (body.figura === 'Klepsydra' || body.figura === 'Gruszka')) fits.push('Krągła');
    if (fem && body.bsz > 0.8) fits.push('Pyszna');
    if (body.h > 1.08) fits.push('Długi');
    const FEM = {
      Gruby: 'Gruba',
      Brzuchaty: 'Brzuchata',
      Łysy: 'Łysa',
      Szczerbaty: 'Szczerbata',
      Rudy: 'Ruda',
      Chudy: 'Chuda',
      Byk: 'Niedźwiedzica',
      Tur: 'Turzyca',
      Jednooki: 'Jednooka',
      Wesoły: 'Wesoła',
      Ponury: 'Ponura',
      Mały: 'Mała',
      Kurdupel: 'Kurdupelka',
      Głupek: 'Gapa',
      Gamoń: 'Gapa',
      Kulawy: 'Kulawa',
      Mrukliwy: 'Mrukliwa',
      Cichy: 'Cicha',
      Prędki: 'Prędka',
      Czerwononos: 'Czerwononosa',
      Zadziora: 'Zadziora',
      Nochal: 'Nochalka',
      Długi: 'Długa',
    };
    let nick = fits.length ? pick(r, fits) : pick(r, ['Kulawy', 'Mrukliwy', 'Cichy', 'Prędki']);
    if (fem) nick = FEM[nick] || nick;
    return {
      name: pick(r, fem ? NAMES_F : NAMES) + ' ' + nick,
      body,
      face,
      look,
      eq,
      note: 'Rozbójnik losowy — ziarno ' + seed + '.',
    };
  }

  // ---------- kończyna o kształcie ręki ----------
  function limb(S, H, t, bend, sign = 1) {
    const dx = H[0] - S[0],
      dy = H[1] - S[1],
      L = Math.hypot(dx, dy),
      nx = (-dy / L) * sign,
      ny = (dx / L) * sign;
    const at = (k, off) => [S[0] + dx * k + nx * off, S[1] + dy * k + ny * off];
    const pts = [at(0, 0), at(0.22, bend * 0.6), at(0.5, bend), at(0.75, bend * 0.55), at(1, 0)];
    const ws = [t * 1.15, t * 1.22, t * 0.82, t * 0.86, t * 0.62];
    const side = (s) =>
      pts.map((p, i) => {
        const a = pts[Math.max(0, i - 1)],
          b = pts[Math.min(pts.length - 1, i + 1)],
          ex = b[0] - a[0],
          ey = b[1] - a[1],
          l = Math.hypot(ex, ey);
        return [p[0] - (((ey / l) * ws[i]) / 2) * s, p[1] + (((ex / l) * ws[i]) / 2) * s];
      });
    const A = side(1),
      B = side(-1).reverse();
    const smooth = (P) => {
      let d = '';
      for (let i = 1; i < P.length - 1; i++) {
        const m = [(P[i][0] + P[i + 1][0]) / 2, (P[i][1] + P[i + 1][1]) / 2];
        d += `Q${P[i][0].toFixed(1)} ${P[i][1].toFixed(1)} ${m[0].toFixed(1)} ${m[1].toFixed(1)}`;
      }
      return d + `L${P[P.length - 1][0].toFixed(1)} ${P[P.length - 1][1].toFixed(1)}`;
    };
    const ux = dx / L,
      uy = dy / L,
      cap0 = [S[0] - ux * ws[0] * 0.75, S[1] - uy * ws[0] * 0.75],
      cap1 = [H[0] + ux * ws[4] * 0.6, H[1] + uy * ws[4] * 0.6];
    return (
      `M${A[0][0].toFixed(1)} ${A[0][1].toFixed(1)}` +
      smooth(A) +
      `Q${cap1[0].toFixed(1)} ${cap1[1].toFixed(1)} ${B[0][0].toFixed(1)} ${B[0][1].toFixed(1)}` +
      smooth(B) +
      `Q${cap0[0].toFixed(1)} ${cap0[1].toFixed(1)} ${A[0][0].toFixed(1)} ${A[0][1].toFixed(1)}Z`
    );
  }

  // ---------- sylwetka kobieca: obłe biodra, różne kształty biustu ----------
  function femBody(Bd, cx, ct, hy, sw, w, b, HP, BU) {
    const bh = hy - ct,
      wy = ct + bh * 0.56;
    if (Bd.angular)
      // sylwetka chuda, kanciasta (dla „szpakowatych” postaci)
      return `M${cx - sw + 4} ${ct + 2}Q${cx} ${ct - 16} ${cx + sw - 4} ${ct + 2}Q${cx + sw + 4} ${ct + bh * 0.3} ${cx + w} ${ct + bh * 0.6}Q${cx + w + 8 + b} ${hy - 8} ${cx + w + 5} ${hy}L${cx - w - 5} ${hy}Q${cx - w - 8 - b} ${hy - 8} ${cx - w} ${ct + bh * 0.6}Q${cx - sw - 4} ${ct + bh * 0.3} ${cx - sw + 4} ${ct + 2}Z`;
    const sx = sw + 3 + BU * 6,
      ww = w - 1 + b * 0.3,
      hx = w + 7 + HP * 1.25 + b * 0.6,
      side = (k) => {
        // bark → pierś → talia → obłe biodro → dół
        return [
          `C${cx + k * (sw + 1)} ${ct + bh * 0.08} ${cx + k * sx} ${ct + bh * 0.2} ${cx + k * (sx - 1)} ${ct + bh * 0.32}`,
          `C${cx + k * (sx - 2)} ${ct + bh * 0.44} ${cx + k * ww} ${wy - bh * 0.06} ${cx + k * ww} ${wy}`,
          `C${cx + k * ww} ${wy + bh * 0.14} ${cx + k * (hx + 1)} ${hy - bh * 0.2} ${cx + k * (hx + 1)} ${hy - bh * 0.08}`,
          `C${cx + k * (hx + 1)} ${hy - bh * 0.02} ${cx + k * (hx - 0.5)} ${hy} ${cx + k * (hx - 2)} ${hy}`,
        ];
      };
    const R = side(1),
      Lf = side(-1);
    const rev = (segs, k) => {
      // lewa strona w odwrotnej kolejności
      const pts = [[cx + k * (sw - 4), ct + 2]];
      return null;
    };
    // lewa strona: ręcznie odwrócone krzywe
    const k = -1;
    const left = [
      `C${cx + k * (hx - 0.5)} ${hy} ${cx + k * (hx + 1)} ${hy - bh * 0.02} ${cx + k * (hx + 1)} ${hy - bh * 0.08}`,
      `C${cx + k * (hx + 1)} ${hy - bh * 0.2} ${cx + k * ww} ${wy + bh * 0.14} ${cx + k * ww} ${wy}`,
      `C${cx + k * ww} ${wy - bh * 0.06} ${cx + k * (sx - 2)} ${ct + bh * 0.44} ${cx + k * (sx - 1)} ${ct + bh * 0.32}`,
      `C${cx + k * sx} ${ct + bh * 0.2} ${cx + k * (sw + 1)} ${ct + bh * 0.08} ${cx + k * (sw - 4)} ${ct + 2}`,
    ];
    return `M${cx - sw + 4} ${ct + 2}Q${cx} ${ct - 16} ${cx + sw - 4} ${ct + 2}${R.join('')}L${cx - hx + 2} ${hy}${left.join('')}Z`;
  }
  // kształty biustu: łuk dolny każdej piersi + cień pod spodem (na ubraniu, bez szczegółów)
  const BUSTS = [
    'round',
    'round',
    'tear',
    'tear',
    'bell',
    'athletic',
    'sideset',
    'eastwest',
    'slender',
    'asym',
  ];
  function bust(Bd, cx, ct, bh, sw, BU) {
    const shp = Bd.bshape || 'round';
    let W = sw * (0.4 + 0.2 * BU),
      Dp = bh * (0.07 + 0.15 * BU),
      y0 = ct + bh * (0.15 + 0.06 * BU),
      gap = sw * 0.04;
    if (shp === 'athletic') {
      W *= 1.12;
      Dp *= 0.6;
    }
    if (shp === 'sideset') gap = sw * 0.16;
    if (shp === 'slender') {
      W *= 0.82;
      y0 += bh * 0.04;
    }
    if (Bd.angular) {
      W *= 0.85;
      Dp *= 0.6;
    }
    const one = (x0, x1, dir, sc) => {
      // x0 = brzeg wewnętrzny, x1 = zewnętrzny; dir: -1 lewa, +1 prawa
      const w = x1 - x0,
        d = Dp * sc,
        out = shp === 'eastwest' ? 0.22 : 0,
        a = x0 + w * out * 0.5;
      let p, inner;
      switch (shp) {
        case 'tear':
          p = `M${x0} ${y0 + d * 0.15}C${x0 + w * 0.02} ${y0 + d * 1.45} ${x1 + w * 0.04} ${y0 + d * 1.3} ${x1} ${y0 - d * 0.25}`;
          inner = 0.62;
          break;
        case 'bell':
          p = `M${x0 + w * 0.12} ${y0 - d * 0.2}C${x0 - w * 0.12} ${y0 + d * 1.5} ${x1 + w * 0.12} ${y0 + d * 1.5} ${x1 - w * 0.12} ${y0 - d * 0.2}`;
          inner = 0.6;
          break;
        case 'slender':
          p = `M${x0 + w * 0.1} ${y0}C${x0 + w * 0.08} ${y0 + d * 1.5} ${x1 - w * 0.02} ${y0 + d * 1.4} ${x1} ${y0 - d * 0.1}`;
          inner = 0.6;
          break;
        case 'eastwest':
          p = `M${x0} ${y0}C${x0 + w * 0.15} ${y0 + d * 1.3} ${x1 + w * 0.18} ${y0 + d * 1.15} ${x1 + w * 0.05} ${y0 - d * 0.15}`;
          inner = 0.62;
          break;
        default:
          p = `M${x0} ${y0}C${x0} ${y0 + d * 1.35} ${x1} ${y0 + d * 1.35} ${x1} ${y0}`;
          inner = 0.66;
      }
      // cień: ten sam łuk i płytszy z powrotem
      const back = p.replace(
        /^M([\d.\-]+) ([\d.\-]+)C([\d.\-]+) ([\d.\-]+) ([\d.\-]+) ([\d.\-]+) ([\d.\-]+) ([\d.\-]+)$/,
        (m, ax, ay, b1x, b1y, b2x, b2y, ex, ey) => {
          const lerp = (y, base) => +base + (+y - +base) * inner;
          return `C${b2x} ${lerp(b2y, ey)} ${b1x} ${lerp(b1y, ay)} ${ax} ${ay}`;
        },
      );
      return `<path fill="#000" opacity="${(0.06 + 0.09 * BU).toFixed(2)}" d="${p}${back}Z"/><path ${ln('#000', 0.3, 1.3)} d="${p}"/>`;
    };
    const big = shp === 'asym' ? 1.15 : 1,
      small = shp === 'asym' ? 0.85 : 1;
    // lewa pierś (od zewnątrz do środka zapisana jako x0=wewn., x1=zewn. — dla lewej zamieniamy kolejność rysowania)
    const L = one(cx - gap, cx - gap - W * big, -1, big).replace(/d="M/g, 'd="M');
    const R = one(cx + gap, cx + gap + W * small, 1, small);
    return L + R;
  }
  // ---------- kobiety v2: obły tors, talia, biodra, piersi z tego samego materiału ----------
  function revChain(P0, segs) {
    // segs: [[c1,c2,end],...] → odwrócony łańcuch
    const pts = [P0, ...segs.map((s) => s[2])];
    const out = [];
    for (let i = segs.length - 1; i >= 0; i--) out.push([segs[i][1], segs[i][0], pts[i]]);
    return out;
  }
  const fx = (n) => (+n).toFixed(1);
  function fem2Body(Bd, cx, ct, hy) {
    // sylwetka do linii bioder (dół tuniki); najszerszy punkt bioder jest niżej, w udach (fem2Legs)
    const bh = hy - ct,
      { sh, ch, wa, hp } = Bd,
      tum = Bd.tum || 0,
      wyY = ct + bh * (Bd.wy || 0.52),
      he = fem2Hem(Bd);
    const top = `M${fx(cx - sh + 4)} ${fx(ct + 2)}Q${cx} ${fx(ct - 14)} ${fx(cx + sh - 4)} ${fx(ct + 2)}`;
    const mk = (k) =>
      Bd.angular
        ? [
            [
              [cx + k * sh, ct + bh * 0.04],
              [cx + k * ch, ct + bh * 0.12],
              [cx + k * ch, ct + bh * 0.28],
            ],
            [
              [cx + k * ch, ct + bh * 0.36],
              [cx + k * wa, wyY - bh * 0.1],
              [cx + k * wa, wyY],
            ],
            [
              [cx + k * wa, wyY + bh * 0.12],
              [cx + k * he, hy - bh * 0.1],
              [cx + k * he, hy],
            ],
          ]
        : [
            [
              [cx + k * (sh + 1.2), ct + bh * 0.03],
              [cx + k * (ch + 1.5), ct + bh * 0.14],
              [cx + k * ch, ct + bh * 0.3],
            ],
            [
              [cx + k * (ch - 0.3), ct + bh * 0.42],
              [cx + k * (wa + tum * 0.6), wyY - bh * 0.13],
              [cx + k * (wa + tum * 0.4), wyY],
            ],
            ...(Bd.hipHigh
              ? [
                  [
                    [cx + k * (wa + tum), wyY + bh * 0.12],
                    [cx + k * hp, hy - bh * 0.32],
                    [cx + k * hp, hy - bh * 0.16],
                  ],
                  [
                    [cx + k * hp, hy - bh * 0.06],
                    [cx + k * (he + 0.5), hy],
                    [cx + k * he, hy],
                  ],
                ]
              : [
                  [
                    [cx + k * (wa + tum), wyY + bh * 0.16],
                    [cx + k * he, hy - bh * 0.2],
                    [cx + k * he, hy],
                  ],
                ]),
          ];
    const R = mk(1),
      Lr = revChain([cx - sh + 4, ct + 2], mk(-1));
    const c = (q) =>
      q
        .map(
          ([a, b, e]) => `C${fx(a[0])} ${fx(a[1])} ${fx(b[0])} ${fx(b[1])} ${fx(e[0])} ${fx(e[1])}`,
        )
        .join('');
    return top + c(R) + `L${fx(cx - he)} ${fx(hy)}` + c(Lr) + 'Z';
  }
  function fem2Hem(Bd) {
    return Bd.hipHigh ? Bd.hp - 1.5 : Bd.wa + (Bd.hp - Bd.wa) * 0.82 + (Bd.tum || 0) * 0.4;
  }
  // nogawka: biodro dalej się rozszerza do najszerszego punktu w udzie, potem zwęża ku kolanu
  function fem2Leg(Bd, cx, hy, sx, lw) {
    // edytor: udo (grubość ud niezależnie od bioder), lgap (prześwit między udami), kolX (rozstaw kolan)
    const ud = Bd.udo ?? 1,
      gp = Bd.lgap || 0;
    const he = fem2Hem(Bd),
      hp = Bd.hipHigh ? he + 0.5 : Bd.hp,
      lxd = Math.max(lw * 0.62, Bd.hp * 0.42) + (Bd.kolX || 0),
      lx = cx + sx * lxd,
      mxY = Bd.hipHigh ? hy + 2 : hy + (Bd.hipDrop ?? 9);
    const ox = ud === 1 ? hp : lxd + (hp - lxd) * ud,
      ig = gp + Math.max(0, 1 - ud) * Math.max(0, lxd - lw * 0.5 - 1.5) * 0.7;
    const d = `M${fx(cx + sx * (0.5 + gp))} ${hy - 6}L${fx(cx + sx * (0.5 + gp))} ${hy + 12}C${fx(cx + sx * (1.5 + ig))} ${hy + 30} ${fx(lx - sx * lw * 0.5)} 228 ${fx(lx - (sx * lw) / 2)} 248L${fx(lx + (sx * lw) / 2)} 248C${fx(lx + sx * lw * 0.62)} 230 ${fx(cx + sx * ox)} ${fx(mxY + 22)} ${fx(cx + sx * hp)} ${fx(mxY)}C${fx(cx + sx * hp)} ${fx(mxY - 6)} ${fx(cx + sx * (he + 0.6))} ${hy - 3} ${fx(cx + sx * he)} ${hy - 6}Z`;
    return { d, lx };
  }
  // kształt jednej piersi: punkt dla kąta t (0 = na zewnątrz, 90° = dół, 180° = do środka)
  const BUST2 = {
    round: (t, r) => [r * Math.cos(t), r * Math.sin(t)],
    tear: (t, r) => {
      const s = Math.sin(t);
      return [r * Math.cos(t), r * s * (s < 0 ? 0.55 : 1.12)];
    },
    bell: (t, r) => {
      const s = Math.sin(t);
      return [r * Math.cos(t) * (s < 0 ? 0.72 : 1.06), r * s * (s < 0 ? 0.85 : 1.12)];
    },
    athletic: (t, r) => [r * 1.22 * Math.cos(t), r * 0.58 * Math.sin(t)],
    slender: (t, r) => {
      const s = Math.sin(t);
      return [r * 0.82 * Math.cos(t), r * s * (s < 0 ? 0.9 : 1.3)];
    },
    perky: (t, r) => {
      const s = Math.sin(t);
      return [r * Math.cos(t), r * s * (s < 0 ? 0.8 : 0.95)];
    },
    full: (t, r) => {
      const s = Math.sin(t);
      return [r * 1.06 * Math.cos(t), r * s * (s < 0 ? 0.7 : 1.1)];
    },
  };
  // szablony zarysu wzorowane na grafice od autora (rozmiar osobno)
  const BUST3 = {
    drobne: { shape: 'round', arc: [-10, 200], gap: 0.8 },
    rozchylone: { shape: 'round', arc: [-5, 190], gap: 4, tilt: -18 },
    zlaczone: { shape: 'round', arc: [-40, 215], gap: 0, cleave: true },
    lezki: { shape: 'tear', arc: [-60, 200], gap: 0.6, drop: 0.05 },
    kule: { shape: 'round', arc: [-165, 195], gap: 0.4 },
    plaskie: { shape: 'athletic', arc: [8, 172], gap: 1 },
    plytkie: { shape: 'perky', arc: [22, 158], gap: 1.2 },
    boczne: { shape: 'round', arc: [-75, 105], gap: 3 },
    smukle: { shape: 'slender', arc: [-55, 235], gap: 0.8, drop: 0.03 },
  };
  function bust2(Bd, cx, ct, bh, fill, mode = 'all', maskId) {
    const free = !!Bd.bfree || (Bd.blift || 0) > 0; // edytor: własne obniżenie nie jest przycinane do pasa
    const T = BUST3[Bd.btpl];
    if (T) {
      Bd = {
        ...Bd,
        bshape: T.shape,
        bgap: Bd.bgap ?? T.gap,
        btilt: Bd.btilt ?? T.tilt,
        blift: (Bd.blift || 0) + (T.drop || 0) * bh,
      };
    }
    const bsx = Bd.bsx ?? 1,
      bsy = Bd.bsy ?? 1,
      bdx = Bd.bdx || 0,
      bdy = Bd.bdy || 0,
      basz = Bd.basz || 0,
      obr = ((Bd.bobr || 0) * Math.PI) / 180;
    const z = Bd.bsz ?? 0.4,
      shp = Bd.bshape || 'round',
      f = BUST2[shp] || BUST2.round;
    if (z <= 0.02) return '';
    let r = 4.5 + 11 * z,
      gap = Bd.bgap ?? 0.6,
      y0 = ct + bh * (0.25 + 0.05 * z) + (Bd.blift || 0),
      tilt = Bd.btilt || 0;
    if (shp === 'slender') y0 += bh * 0.04;
    if (shp === 'perky') y0 -= bh * 0.03;
    if (shp === 'athletic') y0 -= bh * 0.02;
    if (Bd.v2 && !free) {
      // piersi nie mogą zachodzić na pas pod talią
      const belt = ct + bh * (Bd.wy || 0.52) + 1,
        k2 = shp === 'slender' ? 1.3 : shp === 'athletic' ? 0.6 : 1.15,
        room = () => belt - (y0 + r * k2);
      if (room() < 0) y0 = Math.max(ct + bh * 0.16 + r * 0.5, y0 + room());
      if (room() < 0) r = Math.max(3, (belt - y0) / k2);
    }
    let s = '',
      sO = '',
      sF = '',
      sL = '';
    for (const k of [-1, 1]) {
      const rr = Math.max(0.5, r * (Bd.basym ? (k < 0 ? 1.1 : 0.9) : 1) * (1 - k * basz)),
        x0 = cx + bdx + k * (gap + rr * bsx * (shp === 'athletic' ? 1.15 : 0.98)),
        yk = y0 + (k * bdy) / 2,
        rot = (k * tilt * Math.PI) / 180;
      const cu = Math.cos(rot),
        su = Math.sin(rot),
        co = Math.cos(obr),
        so = Math.sin(obr),
        ox = cx + bdx;
      const P = (t) => {
        let [u, v] = f(t, rr);
        u *= k * bsx;
        v *= bsy;
        if (!obr) return [x0 + u * cu - v * su, yk + u * su + v * cu];
        const x = x0 + u * cu - v * su - ox,
          y = yk + u * su + v * cu - y0;
        return [ox + x * co - y * so, y0 + x * so + y * co];
      };
      const arc = (a, b, n = 28) => {
        let d = '';
        for (let i = 0; i <= n; i++) {
          const t = ((a + ((b - a) * i) / n) * Math.PI) / 180,
            [x, y] = P(t);
          d += (i ? 'L' : 'M') + fx(x) + ' ' + fx(y);
        }
        return d;
      };
      const full = arc(-180, 180, 48) + 'Z';
      // krok 1: wypełnienie materiałem (bez obrysu — zlewa się z torsem)
      sO += `<path fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round" ${NS} d="${full}"/>`;
      sF += `<path fill="${fill}" d="${full}"/>`;
      // krok 2: cień pod spodem (półksiężyc)
      let sh_ = '';
      for (let i = 0; i <= 24; i++) {
        const t = ((8 + (164 * i) / 24) * Math.PI) / 180,
          [x, y] = P(t);
        sh_ += (i ? 'L' : 'M') + fx(x) + ' ' + fx(y);
      }
      for (let i = 24; i >= 0; i--) {
        const t = ((8 + (164 * i) / 24) * Math.PI) / 180,
          [x, y] = P(t);
        sh_ += 'L' + fx(x) + ' ' + fx(y - rr * 0.32 * Math.sin(t));
      }
      sF += `<path fill="#000" opacity="${(0.08 + 0.08 * z).toFixed(2)}" d="${sh_}Z"/>`;
      // krok 3: obrys dołu i boku (góra pozostaje otwarta)
      const [A1, A2] = T ? T.arc : [-28, shp === 'athletic' ? 185 : 205],
        a1 = Math.max(A1, -6),
        a2 = Math.min(A2, 190);
      sL += `<path fill="none" stroke="${INK}" stroke-width="${z < 0.3 ? 1.3 : 1.8}" stroke-opacity="${z < 0.3 ? 0.45 : 0.85}" stroke-linecap="round" ${NS} d="${arc(a1, a2)}"/>`;
      if (T && T.cleave && k > 0)
        sL += `<path ${ln(INK, 0.5, 1.3)} d="M${cx} ${fx(y0 - rr * 0.55)}Q${cx - 1} ${fx(y0 - rr * 0.1)} ${cx} ${fx(y0 + rr * 0.25)}"/>`;
    }
    if (mode === 'outline') return sO;
    if (mode === 'fill') return sF;
    if (mode === 'lines') return maskId ? `<g mask="url(#${maskId})">${sL}</g>` : sL;
    return sF + sL;
  }
  // ---------- nosy (propozycje dla Giermka) ----------
  const L6 = (op = 0.6, w = 1.5) => ln(INK, op, w);
  const NOSES = {
    n_button: (Lk) =>
      `<path ${L6()} d="M97.4 59.4q2.6 2.4 5.2 0"/><circle fill="${INK}" opacity=".45" cx="98.2" cy="59.6" r=".7"/><circle fill="${INK}" opacity=".45" cx="101.8" cy="59.6" r=".7"/>`,
    n_snub: (Lk) =>
      `<path ${L6()} d="M99.6 53.5q.6 3.5 2.4 5.3q.6 1.6-1.6 1.8q-1.4 0-2.6-.6"/><circle fill="${INK}" opacity=".4" cx="99.4" cy="59.8" r=".6"/>`,
    n_roman: (Lk) => `<path ${L6(0.65, 1.5)} d="M99.8 49.5q2.8 3 2.4 6.2l1.4 4.2q-2 2-5 .6"/>`,
    n_broken: (Lk) =>
      `<path ${L6(0.65, 1.5)} d="M99.4 49.8l1.8 4-1.4 2.6 2.4 3.8q-2 1.8-4.8.4"/><path ${L6(0.3, 1)} d="M100.2 53.2l1.6-.4"/>`,
    n_broad: (Lk) =>
      `<path ${L6()} d="M99.4 51v6.2"/><path ${L6(0.65, 1.5)} d="M96.2 58.2q-1.4 2.6 1 3q1.4-.8 3 .2q1.6-1 3-.2q2.4-.4 1-3"/>`,
    n_wings: (Lk) =>
      `<path ${L6()} d="M100.6 51.5q.6 5 1.2 8"/><path ${L6(0.6, 1.4)} d="M96.8 58.4q-1.6 2.6 1.6 2.6M103.2 58.4q1.6 2.6-1.6 2.6"/><path ${L6(0.4, 1.1)} d="M99 61.2h2"/>`,
    n_tri: (Lk) =>
      `<path fill="${Lk.skin}" stroke="${INK}" stroke-opacity=".6" stroke-width="1.4" stroke-linejoin="round" ${NS} d="M100.4 51.5l-3.4 9.3h6.2z"/>`,
    n_shadow: (Lk) =>
      `<path fill="#000" opacity=".12" d="M101 50.5q1.6 5 2.6 9.4q-1.4 1.4-3.4 1.2q1.8-4 .8-10.6z"/><path ${L6(0.5, 1.3)} d="M98 60.6q2.2 1.4 4.6.2"/>`,
    n_long: (Lk) => `<path ${L6()} d="M100.6 49l-1.4 12.6q2.2 1.6 4.6 0"/>`,
    n_hookish: (Lk) =>
      `<path ${L6(0.65, 1.5)} d="M99.8 50q3.6 4.8 3.6 9.2q-.4 2.2-2.6 1.4"/><path ${L6(0.4, 1.1)} d="M98.4 60.4q-.8-.2-1-1"/>`,
    n_round: (Lk) =>
      `<path ${o(Lk.skin)} d="M97.8 56.6q2.2-2.2 4.4 0q1.8 2.6-.4 4.2q-1.8.8-3.6 0q-2.2-1.6-.4-4.2z"/><path ${L6(0.4, 1)} d="M99.8 51.5v4"/>`,
    n_dots: (Lk) =>
      `<circle fill="${INK}" opacity=".55" cx="98.4" cy="59.6" r=".8"/><circle fill="${INK}" opacity=".55" cx="101.6" cy="59.6" r=".8"/>`,
    n_greek: (Lk) =>
      `<path ${L6()} d="M96.8 48.4q3.2.8 3.6 3.2l.6 8.2q-1.2 1.2-3.2.6"/><path ${L6(0.4, 1.1)} d="M101.8 60.6q.8.2 1.4-.6"/>`,
    n_strong: (Lk) =>
      `<path fill="#000" opacity=".1" d="M99 51q-1.6 5-2.6 8.4l1.4.6z"/><path ${L6(0.65, 1.6)} d="M101 50.6l1.6 8q1 1.6-.6 2.2q-1.4.6-2.2-.2q-1 .8-2.4.2q-1.4-.8-.2-2.2"/>`,
  };

  // ---------- głowa we własnych współrzędnych (środek 100,52) ----------
  // edytor: dodatkowe kształty twarzy (proporcje względem hw i hh; k = gładkość żuchwy, 0 = kanty)
  const JAWS = {
    round: { fw: 0.97, cw: 1.03, jw: 0.88, jy: 0.58, cy: 0.9, chw: 0.42, by: 0.96, k: 1 },
    oval: { fw: 0.93, cw: 1, jw: 0.7, jy: 0.62, cy: 0.95, chw: 0.3, by: 1.08, k: 1 },
    heart: { fw: 1.02, cw: 0.98, jw: 0.6, jy: 0.6, cy: 0.95, chw: 0.14, by: 1.1, k: 0.8 },
    triangle: { fw: 0.88, cw: 0.94, jw: 1.04, jy: 0.6, cy: 0.94, chw: 0.52, by: 1.03, k: 0.7 },
    diamond: { fw: 0.84, cw: 1.07, jw: 0.64, jy: 0.6, cy: 0.95, chw: 0.16, by: 1.1, k: 0.45 },
    rectangle: { fw: 0.99, cw: 1, jw: 0.98, jy: 0.7, cy: 0.98, chw: 0.56, by: 1.12, k: 0.35 },
    long: { fw: 0.93, cw: 0.94, jw: 0.74, jy: 0.66, cy: 1, chw: 0.34, by: 1.2, k: 0.9 },
  };
  function jawPath(F, J) {
    const { hw, hh } = F,
      jaw = F.jaw || 0,
      jW = F.jawW || 1,
      chS = (F.chin ?? 0.45) / 0.45;
    const R = [
      [0, 52 - hh, 1],
      [hw * 0.75, 51.5 - hh * 0.75, 1],
      [hw * J.fw, 52 - hh * 0.35, 1],
      [hw * J.cw, 50, 1],
      [hw * J.jw * jW + jaw * 0.35, 52 + hh * J.jy, J.k],
      [Math.max(0.5, hw * J.chw * chS + jaw * 0.15), 52 + hh * J.cy, J.k],
      [0, 52 + hh * J.by + 1, 1],
    ];
    const P = [
        ...R.map(([x, y, k]) => [100 + x, y, k]),
        ...R.slice(1, -1)
          .reverse()
          .map(([x, y, k]) => [100 - x, y, k]),
      ],
      n = P.length;
    let d = `M${fx(P[0][0])} ${fx(P[0][1])}`;
    for (let i = 0; i < n; i++) {
      const a = P[(i - 1 + n) % n],
        b = P[i],
        c = P[(i + 1) % n],
        e = P[(i + 2) % n];
      const k1 = b[2] / 6,
        k2 = c[2] / 6;
      d += `C${fx(b[0] + (c[0] - a[0]) * k1)} ${fx(b[1] + (c[1] - a[1]) * k1)} ${fx(c[0] - (e[0] - b[0]) * k2)} ${fx(c[1] - (e[1] - b[1]) * k2)} ${fx(c[0])} ${fx(c[1])}`;
    }
    return d + 'Z';
  }
  function headShape(F) {
    const { hw, hh, jaw } = F;
    if (JAWS[F.jawShape]) return jawPath(F, JAWS[F.jawShape]);
    if (F.jawShape === 'square') {
      const j = F.jawW || 1,
        cw = hw * (F.chin || 0.45) * j,
        jw = hw * j + jaw * 0.2;
      return `M${100 - hw} 50Q${100 - hw} ${52 - hh} 100 ${52 - hh}Q${100 + hw} ${52 - hh} ${100 + hw} 50Q${100 + hw} ${52 + hh * 0.3} ${100 + jw} ${52 + hh * 0.55}Q${100 + jw} ${52 + hh * 0.8} ${100 + hw * 0.82 * j} ${52 + hh * 0.86}L${100 + cw} ${52 + hh + 1}Q100 ${52 + hh + 1.6} ${100 - cw} ${52 + hh + 1}L${100 - hw * 0.82 * j} ${52 + hh * 0.86}Q${100 - jw} ${52 + hh * 0.8} ${100 - jw} ${52 + hh * 0.55}Q${100 - hw} ${52 + hh * 0.3} ${100 - hw} 50Z`;
    }
    return `M${100 - hw} 50Q${100 - hw} ${52 - hh} 100 ${52 - hh}Q${100 + hw} ${52 - hh} ${100 + hw} 50Q${100 + hw + jaw * 0.3} ${52 + hh * 0.7} ${100 + hw * 0.5 + jaw} ${52 + hh * 0.92}Q100 ${52 + hh + 2} ${100 - hw * 0.5 - jaw} ${52 + hh * 0.92}Q${100 - hw - jaw * 0.3} ${52 + hh * 0.7} ${100 - hw} 50Z`;
  }
  const LONGS = ['long', 'part', 'fringe', 'wavy'],
    ACC = ['wreath', 'kerchief', 'ribbon'];
  function hairBack(F, Lk, eq) {
    if (eq.helm === 'great') return '';
    const { hw, hh } = F;
    if (LONGS.includes(Lk.style) && !F.back) return '';
    if (Lk.style === 'wavy')
      return `<path ${o(Lk.hair)} d="M${100 - hw - 3} 42Q${100 - hw - 8} 58 ${100 - hw - 4} 68Q${100 - hw - 9} 80 ${100 - hw - 3} 92Q100 97 ${100 + hw + 3} 92Q${100 + hw + 9} 80 ${100 + hw + 4} 68Q${100 + hw + 8} 58 ${100 + hw + 3} 42Q100 ${52 - hh - 8} ${100 - hw - 3} 42Z"/>`;
    if (LONGS.includes(Lk.style))
      return `<path ${o(Lk.hair)} d="M${100 - hw - 3} 42Q${100 - hw - 5} 70 ${100 - hw - 2} 88Q100 92 ${100 + hw + 2} 88Q${100 + hw + 5} 70 ${100 + hw + 3} 42Q100 ${52 - hh - 8} ${100 - hw - 3} 42Z"/>`;
    if (Lk.style === 'braid') {
      let b = `<path ${o(Lk.hair)} d="M${100 - hw - 0.5} 46Q${100 - hw - 2} 60 ${100 - hw + 1} 66L${100 + hw - 1} 66Q${100 + hw + 2} 60 ${100 + hw + 0.5} 46Q100 ${52 - hh - 6} ${100 - hw - 0.5} 46Z"/>`;
      for (let i = 0; i < 4; i++)
        b += `<ellipse ${o(Lk.hair)} cx="${100 + hw + 1 - i * 0.6}" cy="${74 + i * 7}" rx="4.4" ry="4.6"/>`;
      return b + `<path ${o('#7a3f5e')} d="M${100 + hw - 3.5} 101h6v3h-6z"/>`;
    }
    if (Lk.style === 'bun' && (eq.helm === 'none' || eq.helm === 'ribbon' || eq.helm === 'wreath'))
      return `<circle ${o(Lk.hair)} cx="100" cy="${52 - hh - 5}" r="8"/>`;
    return '';
  }
  function TF(F, part, svg, cx, cy, side) {
    const tf = F.tf;
    if (!svg || !tf) return svg;
    let t = tf[part];
    if (side === 1 && tf[part + 'P']) t = tf[part + 'P'];
    if (!t) return svg;
    const m = side === -1 ? -1 : 1,
      dx = side
        ? side * (t.d || 0) + (side === 1 && tf[part + 'P'] ? 0 : 0) + (t.x || 0) * (side ? m : 1)
        : t.x || 0,
      dy = t.y || 0,
      r = (t.r || 0) * m,
      o = (t.o || 0) * m,
      sc = t.s ?? 1,
      sx = sc * (t.sx ?? 1),
      sy = sc * (t.sy ?? 1);
    if (!dx && !dy && !r && !o && sx === 1 && sy === 1) return svg;
    return `<g transform="rotate(${o} 100 54) translate(${dx} ${dy}) translate(${cx} ${cy}) rotate(${r}) scale(${sx} ${sy}) translate(${-cx} ${-cy})">${svg}</g>`;
  }
  function face(F, Lk, eq) {
    const { hw, hh } = F,
      eyeY = 52,
      ex = 7.5;
    let s = TF(F, 'wlosy', hairBack(F, Lk, eq), 100, 52 - F.hh, 0);
    const er = 4 * F.ears;
    s +=
      TF(
        F,
        'uszy',
        `<ellipse ${o(Lk.skin)} cx="${100 - hw - 1.5}" cy="55" rx="${er}" ry="${er * 1.5}"/>`,
        100 - hw - 1.5,
        55,
        -1,
      ) +
      TF(
        F,
        'uszy',
        `<ellipse ${o(Lk.skin)} cx="${100 + hw + 1.5}" cy="55" rx="${er}" ry="${er * 1.5}"/>`,
        100 + hw + 1.5,
        55,
        1,
      );
    if (F.extras.includes('doublechin')) {
      const dc = `M${100 - hw * 0.72} ${52 + hh - 4}Q${100 - hw * 0.8} ${52 + hh + 7} 100 ${52 + hh + 7.5}Q${100 + hw * 0.8} ${52 + hh + 7} ${100 + hw * 0.72} ${52 + hh - 4}Z`;
      s += `<path ${o(Lk.skin)} d="${dc}"/>`;
      if (Lk.beard === 'stubble')
        s += `<path fill="${Lk.hair}" fill-opacity=".33" d="${dc}"/><path fill="none" stroke="${INK}" stroke-width="2" ${NS} d="${dc}"/>`;
    }
    s += `<path ${o(Lk.skin)} d="${headShape(F)}"/>`;
    if (F.extras.includes('nosefreckles')) {
      let q = '';
      for (const [x, y] of [
        [96, 58],
        [98, 59.5],
        [102, 59.5],
        [104, 58],
        [93.5, 60],
        [106.5, 60],
      ])
        q += `<circle fill="#b5714e" opacity=".55" cx="${x}" cy="${y}" r=".7"/>`;
      s += TF(F, 'nos', q, 100, 58, 0);
    }
    if (F.extras.includes('freckles'))
      for (const sd of [-1, 1]) {
        let q = '';
        for (const [x, y] of [
          [89, 59],
          [91, 61],
          [93, 59],
          [107, 59],
          [109, 61],
          [111, 59],
        ].filter((p) => (p[0] - 100) * sd > 0))
          q += `<circle fill="#b5714e" opacity=".55" cx="${x}" cy="${y}" r=".8"/>`;
        s += TF(F, 'policzki', q, 100 + sd * (ex + 2), eyeY + 8, sd);
      }
    if (F.extras.includes('wrinkles'))
      s += `<path ${ln(INK, 0.35, 1.1)} d="M93 40q7-2 14 0M86 58q-1 3 1 6M114 58q1 3-1 6"/>`;
    if (F.extras.includes('kurze'))
      s += `<path ${ln(INK, 0.32, 1)} d="M${100 - ex - 5.2} ${eyeY + 0.6}l-2.6-.9M${100 - ex - 5} ${eyeY + 2.4}l-2.4.8M${100 + ex + 5.2} ${eyeY + 0.6}l2.6-.9M${100 + ex + 5} ${eyeY + 2.4}l2.4.8"/>`;
    // oczy
    const eye = (x, flip) => {
      switch (F.eyes) {
        case 'narrow':
          return `<path ${ln(INK, 0.9, 2)} d="M${x - 3} ${eyeY}q3 1.5 6 0"/>`;
        case 'sleepy':
          return `<ellipse fill="${INK}" cx="${x}" cy="${eyeY + 0.8}" rx="2.2" ry="2"/><path ${o(Lk.skin)} d="M${x - 3.6} ${eyeY + 0.4}q3.6-4 7.2 0z"/>`;
        case 'cross':
          return `<ellipse fill="#fff" stroke="${INK}" stroke-width="1.4" ${NS} cx="${x}" cy="${eyeY}" rx="3.6" ry="3.8"/><circle fill="${INK}" cx="${x + (flip ? -1.5 : 1.5)}" cy="${eyeY + 0.6}" r="1.6"/>`;
        case 'wide':
          return `<ellipse fill="#fff" stroke="${INK}" stroke-width="1.4" ${NS} cx="${x}" cy="${eyeY}" rx="3.4" ry="3.8"/><circle fill="${INK}" cx="${x + (flip ? -0.6 : 0.6)}" cy="${eyeY + 0.4}" r="1.6"/>`;
        case 'hero':
          return `<ellipse fill="${INK}" cx="${x}" cy="${eyeY + 0.3}" rx="2.4" ry="2.5"/><circle fill="#fff" cx="${x + 0.8}" cy="${eyeY - 0.3}" r=".75"/><path fill="${Lk.skin}" d="M${x - 3.8} ${eyeY - 0.4}Q${x} ${eyeY - 2.6} ${x + 3.8} ${eyeY - 0.8}L${x + 3.8} ${eyeY - 4}L${x - 3.8} ${eyeY - 4}Z"/><path ${ln(INK, 0.95, 1.8)} d="M${x - 3.6} ${eyeY - 0.2}Q${x} ${eyeY - 2.4} ${x + 3.6} ${eyeY - 0.6}"/>`;
        case 'doe':
          return `<ellipse fill="${INK}" cx="${x}" cy="${eyeY}" rx="2.6" ry="3.1"/><ellipse fill="${F.eyeCol || '#5a3a22'}" cx="${x}" cy="${eyeY + 0.5}" rx="1.9" ry="2.2"/><circle fill="${INK}" cx="${x}" cy="${eyeY + 0.6}" r="1.1"/><circle fill="#fff" cx="${x + 0.9}" cy="${eyeY - 1.1}" r="1"/><circle fill="#fff" cx="${x - 0.8}" cy="${eyeY + 1.3}" r=".45"/><path ${ln(INK, 1, 1.9)} d="M${x - 3.4} ${eyeY - 1}Q${x} ${eyeY - 4.4} ${x + 3.4} ${eyeY - 1}"/>`;
        case 'happy':
          return `<path ${ln(INK, 0.95, 2)} d="M${x - 3.2} ${eyeY + 1}Q${x} ${eyeY - 3} ${x + 3.2} ${eyeY + 1}"/>`;
        case 'bright':
          return `<ellipse fill="${INK}" cx="${x}" cy="${eyeY}" rx="2.5" ry="3"/><circle fill="#fff" cx="${x + 0.9}" cy="${eyeY - 1}" r="1.05"/><circle fill="#fff" cx="${x - 0.8}" cy="${eyeY + 1.2}" r=".45"/>`;
        case 'mruz': {
          const k = F.mruz ?? 0.7,
            t = eyeY - 2.4 + k * 2;
          return `<ellipse fill="${INK}" cx="${x}" cy="${eyeY + 0.4}" rx="2.8" ry="2.6"/><ellipse fill="${F.eyeCol || '#5a3a22'}" cx="${x}" cy="${eyeY + 0.7}" rx="2" ry="1.9"/><circle fill="${INK}" cx="${x}" cy="${eyeY + 0.8}" r="1"/><path fill="${Lk.skin}" d="M${x - 4.2} ${t}Q${x} ${t - 1.1} ${x + 4.2} ${t - 0.3}L${x + 4.2} ${eyeY - 5}L${x - 4.2} ${eyeY - 5}Z"/><circle fill="#fff" cx="${x + 0.9}" cy="${t + 1.1}" r=".6"/><path ${ln(INK, 1, 1.9)} d="M${x - 4} ${t + 0.2}Q${x} ${t - 1.1} ${x + 4} ${t - 0.2}"/><path ${ln(INK, 0.45, 1)} d="M${x - 3} ${eyeY + 2.9}Q${x} ${eyeY + 3.7} ${x + 3} ${eyeY + 2.7}"/>`;
        }
        default:
          return `<ellipse fill="${INK}" cx="${x}" cy="${eyeY}" rx="2.2" ry="2.6"/><circle fill="#fff" cx="${x + 0.8}" cy="${eyeY - 0.8}" r=".8"/>`;
      }
    };
    const lash = (sd) =>
      F.fem && F.eyes !== 'narrow'
        ? `<path ${ln(INK, 0.9, 1.3)} d="M${100 + sd * (ex + 3.4)} ${eyeY - 2.2}l${sd * 1.6}-1.2M${100 + sd * (ex + 2.2)} ${eyeY - 3.2}l${sd}-1.6"/>`
        : '';
    s += TF(F, 'oczy', eye(100 - ex, false) + lash(-1), 100 - ex, eyeY, -1);
    if (F.eyes === 'patch')
      s += `<ellipse fill="${INK}" cx="${100 + ex}" cy="${eyeY}" rx="4.5" ry="4"/><path ${ln(INK, 1, 1.4)} d="M${100 + ex - 4} ${eyeY - 3}L${100 - hw + 2} ${eyeY - 10}M${100 + ex + 4} ${eyeY - 2}L${100 + hw} ${eyeY - 5}"/>`;
    else s += TF(F, 'oczy', eye(100 + ex, true) + lash(1), 100 + ex, eyeY, 1);
    // brwi: brow<0 gniewne (wewnętrzne końce w dół), >0 zmartwione
    const b = F.brow * 3,
      bw = F.browW || (F.eyes === 'angry' || F.brow < -0.5 ? 2.4 : 1.8),
      by = eyeY - 6 - (F.browUp || 0);
    for (const sd of [-1, 1]) {
      const X = 100 + sd * ex;
      let q = '';
      if (F.browShape === 'arch')
        q += `<path ${ln(INK, 0.85, F.browW || 1.3)} d="M${X + sd * 4.5} ${by + 0.8}Q${X + sd} ${by - 2.4} ${X - sd * 4} ${by}"/>`;
      else
        q += `<path ${ln(INK, 0.9, bw)} d="M${X + sd * 4.5} ${by - b * 0.3}L${X - sd * 4} ${by + -b}"/>`;
      if (F.eyes === 'angry')
        q += `<path ${ln(INK, 0.9, 2.4)} d="M${X + sd * 4.5} ${by - 2}L${X - sd * 4} ${by + 2}"/>`;
      if (F.browArch && sd === 1) {
        const bl = F.browArch;
        q += `<path ${ln(INK, 0.95, bw)} d="M${100 + ex - 4} ${by + 0.5}Q${100 + ex} ${by - bl - 1.5} ${100 + ex + 4.8} ${by - bl * 0.2}"/>`;
      }
      s += TF(F, 'brwi', q, X, by, sd);
    }
    if (F.extras.includes('unibrow'))
      s += TF(
        F,
        'brwi',
        `<path ${ln(INK, 0.95, 3)} d="M${100 - ex - 5} ${by - 1}Q100 ${by - 4} ${100 + ex + 5} ${by - 1}"/>`,
        100,
        by,
        0,
      );
    if (F.extras.includes('scar'))
      s += `<path ${ln('#8d4a3a', 0.9, 1.6)} d="M${100 + ex + 3} ${eyeY - 10}L${100 + ex - 2} ${eyeY + 8}M${100 + ex + 1.5} ${eyeY - 5}l-3 -1M${100 + ex} ${eyeY}l-3 -1M${100 + ex - 1} ${eyeY + 4}l-3 -1"/>`;
    // nos
    s += TF(
      F,
      'nos',
      (NOSES[F.nose] ? NOSES[F.nose](Lk) : '') +
        ({
          straight: `<path ${ln(INK, 0.6, 1.5)} d="M100.8 50.5l-2 9.6q2.4 1.8 5 .3"/><path ${ln(INK, 0.35, 1.1)} d="M97 60.8q-.8.2-1.2-.6"/>`,
          small: `<path ${ln(INK, 0.6, 1.5)} d="M100.5 53.5l-2.2 7.2q2 1.4 4.2.2"/>`,
          big: `<ellipse ${o(Lk.skin)} cx="100" cy="60" rx="5" ry="4.2"/><path ${ln(INK, 0.45, 1)} d="M97.5 61.5h1M101.5 61.5h1"/>`,
          hook: `<path ${o(Lk.skin)} d="M98.5 50q6 4 4.5 11-1 2.6-4 2-2-.6-1-2.4"/>`,
          bulb: `<circle ${o('#d98a78')} cx="100" cy="60" r="4.6"/>`,
        }[F.nose] || ''),
      100,
      58,
      0,
    );
    // usta
    const my = 66 + (F.hh - 21) * 0.6;
    const LIP = F.lipCol || '#c0605a';
    s += TF(
      F,
      'usta',
      {
        lips: `<path fill="${LIP}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round" ${NS} d="M95.5 ${my}Q97.8 ${my - 1.7} 100 ${my - 0.6}Q102.2 ${my - 1.7} 104.5 ${my}Q100 ${my + 3.4} 95.5 ${my}Z"/><path ${ln(INK, 0.6, 1)} d="M95.8 ${my}q4.2 1 8.4 0"/>`,
        lipsSmile: `<path fill="${LIP}" stroke="${INK}" stroke-width="1.1" stroke-linejoin="round" ${NS} d="M94 ${my - 1}Q97 ${my - 1.6} 100 ${my - 0.8}Q103 ${my - 1.6} 106 ${my - 1}Q100 ${my + 4} 94 ${my - 1}Z"/><path ${ln(INK, 0.6, 1)} d="M94.4 ${my - 0.9}Q100 ${my + 1.4} 105.6 ${my - 0.9}"/>`,
        laugh: `<path fill="#fff" stroke="${INK}" stroke-width="1.2" stroke-linejoin="round" ${NS} d="M94 ${my - 1.2}Q100 ${my - 0.2} 106 ${my - 1.2}Q105 ${my + 5} 100 ${my + 5}Q95 ${my + 5} 94 ${my - 1.2}Z"/><path fill="${LIP}" d="M96 ${my + 3.2}Q100 ${my + 5.4} 104 ${my + 3.2}Q100 ${my + 4.2} 96 ${my + 3.2}Z"/>`,
        halfsmile: `<path ${ln(INK, 0.85, 1.7)} d="M94.5 ${my + 0.6}q6 2.6 11.5-1.4"/><path ${ln(INK, 0.45, 1.1)} d="M106.6 ${my - 1.8}q1 1 .4 2.3"/>`,
        chad: `<path ${o('#fff')} d="M92.5 ${my - 1.5}Q100 ${my - 0.4} 107.5 ${my - 2.2}Q106 ${my + 5.4} 99.6 ${my + 5.2}Q93.6 ${my + 4.8} 92.5 ${my - 1.5}Z"/><path ${ln(INK, 0.4, 1)} d="M94 ${my + 1.2}Q100 ${my + 2.2} 106.4 ${my + 0.6}"/>`,
        smile: `<path ${ln(INK, 0.8, 1.6)} d="M94 ${my}q6 3.2 12 0"/>`,
        flat: `<path ${ln(INK, 0.8, 1.6)} d="M95 ${my + 0.5}h10"/>`,
        frown: `<path ${ln(INK, 0.8, 1.7)} d="M94 ${my + 2}q6-3.4 12 0"/>`,
        smirk: `<path ${ln(INK, 0.8, 1.6)} d="M94.5 ${my + 0.8}q5 1 11-2"/>`,
        grin: `<path ${o('#fff')} d="M93 ${my - 1}h14q-1 6-7 6t-7-6z"/><path ${ln(INK, 0.5, 1)} d="M96.5 ${my - 1}v3.5M100 ${my - 1}v4.5M103.5 ${my - 1}v3.5"/>`,
        tooth: `<path ${o('#fff')} d="M93 ${my - 1}h14q-1 6-7 6t-7-6z"/><path fill="${INK}" d="M99 ${my - 0.6}h3v3.6h-3z"/>`,
        gape: `<ellipse ${o('#5a1f1a')} cx="100" cy="${my + 1.5}" rx="5.5" ry="4.5"/><path fill="#fff" stroke="${INK}" stroke-width=".8" ${NS} d="M97.5 ${my - 2.6}h3v3h-3z"/><ellipse fill="#c96b5e" cx="101" cy="${my + 4}" rx="2.8" ry="1.4"/>`,
        snarl: `<path ${o('#fff')} d="M93 ${my + 1}q7-4 14 0q-7 4-14 0z"/><path ${ln(INK, 0.6, 1)} d="M96 ${my - 0.4}v2.6M100 ${my - 1.3}v4.2M104 ${my - 0.4}v2.6"/>`,
      }[F.mouth] || '',
      100,
      my,
      0,
    );
    if (F.extras.includes('mole'))
      s += TF(
        F,
        'usta',
        `<circle fill="${INK}" opacity=".75" cx="106.5" cy="${my - 3.4}" r=".9"/>`,
        100,
        my,
        0,
      );
    if (F.extras.includes('dimples'))
      s += `<path ${ln(INK, 0.35, 1.1)} d="M92.6 ${my - 2.6}q-.9 1.2-.3 2.4M107.6 ${my - 3.2}q.9 1.2.3 2.4"/>`;
    if (F.extras.includes('cleft'))
      s += `<path ${ln(INK, 0.45, 1.2)} d="M100 ${52 + hh - 3.2}q-.6 1.6 0 3"/>`;
    if (F.extras.includes('cheekbones'))
      s += `<path ${ln(INK, 0.22, 1.2)} d="M${100 - hw + 2.5} ${eyeY + 5}l2.6 4.4M${100 + hw - 2.5} ${eyeY + 5}l-2.6 4.4"/>`;
    if (F.extras.includes('blush'))
      for (const sd of [-1, 1])
        s += TF(
          F,
          'policzki',
          `<ellipse fill="#d9826a" opacity=".22" cx="${100 + sd * (ex + 2)}" cy="${eyeY + 8}" rx="3.6" ry="2"/>`,
          100 + sd * (ex + 2),
          eyeY + 8,
          sd,
        );
    if (F.fem && ['smile', 'flat', 'frown', 'smirk'].includes(F.mouth))
      s += TF(
        F,
        'usta',
        `<path fill="#b8574d" stroke="${INK}" stroke-width="1.1" ${NS} d="M95.5 ${my - 0.4}q4.5-1.6 9 0q-4.5 3.4-9 0z"/>`,
        100,
        my,
        0,
      );
    if (Lk.beard === 'jawline') {
      const id = 'jl' + uid++;
      s += `<defs><clipPath id="${id}c"><path d="${headShape(F)}"/></clipPath><linearGradient id="${id}g" gradientUnits="userSpaceOnUse" x1="0" y1="${eyeY + 5}" x2="0" y2="${eyeY + 13}"><stop offset="0" stop-color="${Lk.hair}" stop-opacity="0"/><stop offset="1" stop-color="${Lk.hair}" stop-opacity=".42"/></linearGradient></defs><path clip-path="url(#${id}c)" d="${headShape(F)}" fill="none" stroke="url(#${id}g)" stroke-width="7" stroke-linejoin="round"/><path fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round" ${NS} d="${headShape(F)}"/>`;
    }
    if (Lk.beard === 'stubble' || Lk.beard === 'shadow')
      s += TF(
        F,
        'zarost',
        `<path fill="${Lk.hair}" fill-opacity="${Lk.beard === 'shadow' ? 0.16 : 0.33}" d="M${100 - hw + 2} 58q2 ${hh * 0.75} ${hw - 2} ${hh * 0.75}t${hw - 2}-${hh * 0.75}q-2 ${hh * 0.55}-${hw - 2} ${hh * 0.55}t-${hw - 2}-${hh * 0.55}z"/>`,
        100,
        52 + hh,
        0,
      );
    if (Lk.beard === 'moustache')
      s += TF(
        F,
        'usta',
        `<path ${o(Lk.hair)} d="M92 ${my - 2.5}q8-4 16 0q-2 3-8 1.5q-6 1.5-8-1.5z"/>`,
        100,
        my,
        0,
      );
    const hair = {
      short: `<path ${o(Lk.hair)} d="M${100 - hw + 1} 52 Q${100 - hw - 1} 30 100 ${52 - hh - 1} Q${100 + hw + 1} 30 ${100 + hw - 1} 52 Q${100 + hw - 3} 40 108 38 Q98 42 88 38 Q${100 - hw + 3} 42 ${100 - hw + 1} 52 Z"/>`,
      swept: `<path ${o(Lk.hair)} d="M${100 - hw + 1} 54 Q${100 - hw - 3} 30 100 ${52 - hh - 2} Q${100 + hw + 3} 30 ${100 + hw - 1} 54 Q${100 + hw - 2} 38 100 36 Q${100 - hw + 4} 36 ${100 - hw + 1} 54 Z"/>`,
      messy: `<path ${o(Lk.hair)} d="M${100 - hw} 54 Q${100 - hw - 4} 28 100 ${52 - hh - 3} Q${100 + hw + 4} 28 ${100 + hw} 54 L${100 + hw - 4} 42 L110 46 L104 38 L98 44 L92 38 L88 46 L${100 - hw + 4} 42 Z"/>`,
      long: `<path ${o(Lk.hair)} d="M${100 - hw + 0.5} 56 Q${100 - hw - 3} 30 100 ${52 - hh - 2} Q${100 + hw + 3} 30 ${100 + hw - 0.5} 56 Q${100 + hw - 2} 40 104 37 Q98 44 90 40 Q${100 - hw + 2} 44 ${100 - hw + 0.5} 56 Z"/>`,
      braid: `<path ${o(Lk.hair)} d="M${100 - hw + 0.5} 54 Q${100 - hw - 3} 30 100 ${52 - hh - 2} Q${100 + hw + 3} 30 ${100 + hw - 0.5} 54 Q${100 + hw - 3} 38 100 36.5 Q${100 - hw + 3} 38 ${100 - hw + 0.5} 54 Z"/><path ${ln(INK, 0.35, 1.2)} d="M100 ${52 - hh - 1}v6"/>`,
      bun: `<path ${o(Lk.hair)} d="M${100 - hw + 0.5} 54 Q${100 - hw - 3} 30 100 ${52 - hh - 2} Q${100 + hw + 3} 30 ${100 + hw - 0.5} 54 Q${100 + hw - 3} 38 100 36.5 Q${100 - hw + 3} 38 ${100 - hw + 0.5} 54 Z"/>`,
      tousled: `<path ${o(Lk.hair)} d="M${100 - hw + 0.5} 53 Q${100 - hw - 3} 29 100 ${52 - hh - 2} Q${100 + hw + 3} 29 ${100 + hw - 0.5} 53 Q${100 + hw - 1} 42 ${100 + hw - 4} 40 L110 43 L107 37 Q102 42 96 40 L95 44 Q90 39 86 41 Q${100 - hw + 2} 43 ${100 - hw + 0.5} 53 Z"/><path ${ln(INK, 0.3, 1.1)} d="M96 ${52 - hh + 3}q3 4 1 8M104 ${52 - hh + 2}q2 3 1 7"/>`,
      quiff: `<path ${o(Lk.hair)} d="M${100 - hw + 0.5} 52 Q${100 - hw - 2} 33 ${100 - hw + 5} ${52 - hh + 1} Q96 ${52 - hh - 7} 106 ${52 - hh - 6} Q${100 + hw + 5} ${52 - hh - 3} ${100 + hw} 42 Q${100 + hw + 0.5} 47 ${100 + hw - 0.5} 52 Q${100 + hw - 2} 41 ${100 + hw - 5} 38 Q100 39 92 38.5 Q${100 - hw + 3} 41 ${100 - hw + 0.5} 52 Z"/><path ${ln(INK, 0.3, 1.1)} d="M93 ${52 - hh + 1}q6-4 13-3M95 ${52 - hh + 5}q5-3 11-2"/>`,
      slick: `<path ${o(Lk.hair)} d="M${100 - hw + 0.5} 52 Q${100 - hw - 3} 30 100 ${52 - hh - 4} Q${100 + hw + 3} 30 ${100 + hw - 0.5} 52 Q${100 + hw - 2} 39 ${100 + hw - 6} 37 Q100 33.5 ${100 - hw + 6} 37 Q${100 - hw + 2} 39 ${100 - hw + 0.5} 52 Z"/><path ${ln(INK, 0.3, 1.1)} d="M92 36q4-5 6-${hh - 12}M100 35q2-5 2-${hh - 12}M108 36q0-5-2-${hh - 12}"/>`,
      tonsure: `<path ${o(Lk.hair)} d="M${100 - hw + 1} 54 Q${100 - hw - 2} 32 100 ${52 - hh - 1} Q${100 + hw + 2} 32 ${100 + hw - 1} 54 Q${100 + hw - 3} 42 100 40 Q${100 - hw + 3} 42 ${100 - hw + 1} 54 Z"/><path ${o(Lk.skin)} d="M89 ${52 - hh + 3}Q100 ${52 - hh - 5} 111 ${52 - hh + 3}Q100 ${52 - hh + 7} 89 ${52 - hh + 3}Z"/>`,
      part: `<path ${o(Lk.hair)} d="M${100 - hw + 0.5} 64 Q${100 - hw - 3} 30 100 ${52 - hh - 2} Q${100 + hw + 3} 30 ${100 + hw - 0.5} 64 Q${100 + hw - 1} 47 ${100 + hw - 5} 41 Q105 37 100 ${52 - hh + 5} Q95 37 ${100 - hw + 5} 41 Q${100 - hw + 1} 47 ${100 - hw + 0.5} 64 Z"/><path ${ln(INK, 0.3, 1.1)} d="M100 ${52 - hh}v5"/>`,
      wavy: `<path ${o(Lk.hair)} d="M${100 - hw} 64 Q${100 - hw - 4} 30 100 ${52 - hh - 3} Q${100 + hw + 4} 30 ${100 + hw} 64 Q${100 + hw + 1} 56 ${100 + hw - 2} 50 Q${100 + hw - 1} 44 ${100 + hw - 6} 40 Q106 36 101 ${52 - hh + 5} Q97 38 ${100 - hw + 6} 40 Q${100 - hw + 1} 44 ${100 - hw + 2} 50 Q${100 - hw - 1} 56 ${100 - hw} 64 Z"/><path ${ln(INK, 0.3, 1.1)} d="M${100 + hw - 1} 52q-2 4 0 8M${100 - hw + 1} 52q2 4 0 8"/>`,
      fringe: `<path ${o(Lk.hair)} d="M${100 - hw + 0.5} 62 Q${100 - hw - 3} 30 100 ${52 - hh - 2} Q${100 + hw + 3} 30 ${100 + hw - 0.5} 62 Q${100 + hw - 1} 47 ${100 + hw - 2.5} 44 L${100 + hw - 5} 44.5 Q100 46 ${100 - hw + 5} 44.5 L${100 - hw + 2.5} 44 Q${100 - hw + 1} 47 ${100 - hw + 0.5} 62 Z"/><path ${ln(INK, 0.3, 1.1)} d="M93 ${52 - hh + 4}l-1 9M100 ${52 - hh + 3}v10M107 ${52 - hh + 4}l1 9"/>`,
      bald: `<path ${o(Lk.hair)} d="M${100 - hw - 0.5} 58 Q${100 - hw - 0.5} 51 ${100 - hw + 1} 47 L${100 - hw + 2.5} 58Z M${100 + hw + 0.5} 58 Q${100 + hw + 0.5} 51 ${100 + hw - 1} 47 L${100 + hw - 2.5} 58Z"/><path ${ln('#fff', 0.3, 1.6)} d="M93 ${52 - hh + 5}q6-2 12 0"/>`,
    }[Lk.style];
    if (eq.helm === 'none' || ACC.includes(eq.helm)) s += TF(F, 'wlosy', hair, 100, 52 - hh, 0);
    else if (eq.helm !== 'great' && Lk.style !== 'bald')
      s += `<path ${o(Lk.hair)} d="M${100 - hw + 1} 52q-1-6 1-8l3 9zM${100 + hw - 1} 52q1-6-1-8l-3 9z"/>`;
    if (Lk.beard === 'full')
      s += TF(
        F,
        'zarost',
        `<path ${o(Lk.hair)} d="M${100 - hw + 1} 56 Q${100 - hw + 2} ${52 + hh + 9} 100 ${52 + hh + 11} Q${100 + hw - 2} ${52 + hh + 9} ${100 + hw - 1} 56 Q${100 + hw - 6} ${my + 4} 104 ${my} Q100 ${my + 2} 96 ${my} Q${100 - hw + 6} ${my + 4} ${100 - hw + 1} 56 Z"/>`,
        100,
        52 + hh,
        0,
      );
    if (Lk.beard === 'long')
      s += TF(
        F,
        'zarost',
        `<path ${o(Lk.hair)} d="M${100 - hw + 2} 58 Q${100 - hw + 2} ${52 + hh + 18} 100 ${52 + hh + 24} Q${100 + hw - 2} ${52 + hh + 18} ${100 + hw - 2} 58 Q${100 + hw - 7} ${my + 4} 104 ${my + 1} Q100 ${my + 3} 96 ${my + 1} Q${100 - hw + 7} ${my + 4} ${100 - hw + 2} 58 Z"/><path ${ln('#fff', 0.15, 1.2)} d="M94 ${my + 10}v12M100 ${my + 8}v16M106 ${my + 10}v12"/>`,
        100,
        52 + hh,
        0,
      );
    return s;
  }
  function helm(eq) {
    switch (eq.helm) {
      case 'cap':
        return `<path ${o('#6e5034')} d="M80 52 Q79 27 100 26 Q121 27 120 52 Q112 44 100 44 Q88 44 80 52 Z"/><path ${ln()} d="M100 27v16"/>`;
      case 'nasal':
        return `<path ${o(STEEL)} d="M79 52 Q80 30 100 21 Q120 30 121 52 Z"/><path ${o(STEEL_D)} d="M79 45h42v7H79z"/><path ${o(STEEL)} d="M97.5 50h5v17h-5z"/><path ${ln('#fff', 0.5, 1.6)} d="M100 24v19"/>`;
      case 'kettle':
        return `<path ${o(STEEL)} d="M84 45 Q85 25 100 25 Q115 25 116 45 Z"/><ellipse ${o(STEEL_D)} cx="100" cy="46" rx="29" ry="6"/><path ${ln('#fff', 0.5, 1.6)} d="M92 30q8-4 16 0"/>`;
      case 'wreath': {
        let w = `<path fill="none" stroke="#5d7a3a" stroke-width="2.4" d="M80 41Q100 25 120 41"/>`;
        const F = [
          ['#c9433a', 82, 39],
          ['#f2ead6', 87, 34.5],
          ['#4a74b8', 93, 31.5],
          ['#f2c94c', 100, 30.5],
          ['#4a74b8', 107, 31.5],
          ['#f2ead6', 113, 34.5],
          ['#c9433a', 118, 39],
        ];
        for (const [c, x, y] of F)
          w += `<circle fill="${c}" stroke="${INK}" stroke-width="1" ${NS} cx="${x}" cy="${y}" r="3"/><circle fill="#f2c94c" cx="${x}" cy="${y}" r=".9"/>`;
        return w;
      }
      case 'kerchief':
        return `<path ${o(eq.kerch || '#efe7d2')} d="M79 47Q78 22 100 21Q122 22 121 47Q112 39 100 39Q88 39 79 47Z"/><path ${ln('#000', 0.15, 1.2)} d="M86 38q14-8 28 0"/><path ${o(eq.kerch || '#efe7d2')} d="M118 40l9 4-3 6-7-3z"/>`;
      case 'ribbon':
        return `<path fill="none" stroke="#b8433a" stroke-width="3" d="M80 42Q100 28 120 42"/>`;
      case 'straw':
        return `<path ${o('#d9b964')} d="M86 40Q86 22 100 21Q114 22 114 40Z"/><path ${o('#e3c676')} d="M64 44Q100 30 136 44Q140 50 130 50Q100 42 70 50Q60 50 64 44Z"/><path ${o('#8a3b2e')} d="M86 36h28v4H86z"/><path ${ln('#8a6a2a', 0.5, 1)} d="M90 26l4 10M100 22v14M110 26l-4 10M72 46l6-2M128 46l-6-2"/>`;
      case 'chaperon':
        return `<path ${o('#7d2f2b')} d="M80 46Q76 22 100 20Q126 20 124 40Q132 44 130 56Q124 50 118 46Z"/><path ${o('#5f2220')} d="M78 44Q100 36 122 44L122 50Q100 44 78 50Z"/>`;
      case 'hood':
        return `<path ${o('#5f6d46')} d="M77 64 Q71 24 100 19 Q129 24 123 64 L117 62 Q118 42 100 38 Q82 42 83 62 Z"/><path ${o('#5f6d46')} d="M114 25 Q131 19 135 39 Q125 36 117 40 Z"/><path ${ln('#000', 0.2, 1.2)} d="M90 28 Q100 24 110 28"/>`;
      case 'coif':
        return `<path ${o('url(#mail)')} d="M77 76 Q70 24 100 19 Q130 24 123 76 L115 78 Q118 42 100 38 Q82 42 85 78 Z"/><path ${ln('#000', 0.25, 1.2)} d="M86 40 Q100 34 114 40"/>`;
      case 'great':
        return `<path ${o(STEEL)} d="M79 31 Q100 22 121 31 L122 76 Q100 82 78 76 Z"/><path fill="${INK}" d="M84 48h32v4.5H84z"/><path ${o(STEEL_D)} d="M98 52h4v18h-4z"/><circle fill="${INK}" cx="90" cy="62" r="1.3"/><circle fill="${INK}" cx="90" cy="67" r="1.3"/><circle fill="${INK}" cx="110" cy="62" r="1.3"/><circle fill="${INK}" cx="110" cy="67" r="1.3"/><path ${ln('#fff', 0.45, 1.6)} d="M86 34q14-6 28 0"/>`;
    }
    return '';
  }
  function weapon(k) {
    switch (k) {
      case 'short':
        return `<path ${o(STEEL)} d="M-4 -10 L-4 -58 L0 -67 L4 -58 L4 -10 Z"/><path ${ln('#fff', 0.6, 1.3)} d="M0 -14V-58"/><rect ${o(GOLD)} x="-12" y="-14" width="24" height="5" rx="1.5"/><rect ${o(LEATHER)} x="-3" y="-9" width="6" height="17"/><circle ${o(GOLD)} cx="0" cy="11" r="4"/>`;
      case 'sword':
        return `<path ${o(STEEL)} d="M-4.5 -10 L-4.5 -86 L0 -96 L4.5 -86 L4.5 -10 Z"/><path ${ln('#fff', 0.6, 1.3)} d="M0 -14V-86"/><rect ${o(GOLD)} x="-15" y="-14" width="30" height="5" rx="1.5"/><rect ${o(LEATHER)} x="-3" y="-9" width="6" height="19"/><circle ${o(GOLD)} cx="0" cy="13" r="4.5"/>`;
      case 'great':
        return `<path ${o(STEEL)} d="M-5.5 -12 L-5.5 -118 L0 -130 L5.5 -118 L5.5 -12 Z"/><path ${ln('#fff', 0.6, 1.4)} d="M0 -16V-118"/><path ${o(GOLD)} d="M-20 -17h40l-4 6h-32z"/><rect ${o(LEATHER)} x="-3.2" y="-11" width="6.4" height="38"/><circle ${o(GOLD)} cx="0" cy="31" r="5"/>`;
      case 'hammer':
        return `<rect ${o(WOOD)} x="-3" y="-74" width="6" height="88"/><rect ${o(STEEL)} x="-17" y="-90" width="34" height="18" rx="2"/><path ${ln('#fff', 0.5, 1.5)} d="M-13 -86h26"/><rect ${o(LEATHER)} x="-3.5" y="-6" width="7" height="16"/>`;
      case 'maul':
        return `<rect ${o(WOOD)} x="-3.5" y="-104" width="7" height="136"/><path ${ln('#000', 0.3, 1)} d="M0 -100V28"/><rect ${o(STEEL)} x="-23" y="-124" width="46" height="28" rx="3"/><path ${o(STEEL_D)} d="M-23 -114h46v8h-46z"/><path ${ln('#fff', 0.5, 1.6)} d="M-18 -119h36"/><rect ${o(LEATHER)} x="-4" y="-8" width="8" height="34"/><rect ${o(STEEL_D)} x="-5" y="28" width="10" height="6" rx="1.5"/>`;
      case 'dagger':
        return `<path ${o(STEEL)} d="M-3.2 -8 L-3.2 -38 L0 -46 L3.2 -38 L3.2 -8 Z"/><path ${ln('#fff', 0.6, 1.2)} d="M0 -11V-38"/><rect ${o(GOLD)} x="-8" y="-9" width="16" height="4" rx="1.5"/><rect ${o(LEATHER)} x="-2.6" y="-5" width="5.2" height="14"/><circle ${o(GOLD)} cx="0" cy="11" r="3.4"/>`;
      case 'club':
        return `<path ${o(WOOD)} d="M-3 14 L-3.4 -6 Q-10 -22 -9 -46 Q-8 -64 0 -66 Q8 -64 9 -46 Q10 -22 3.4 -6 L3 14 Z"/><path ${ln('#000', 0.25, 1.2)} d="M-3 -4Q-5 -30 -4 -58M3 -4Q5 -30 4 -58"/><path ${o(STEEL_D)} d="M-9.4 -40h18.8v5h-18.8z"/><circle fill="${STEEL}" stroke="${INK}" stroke-width="1" ${NS} cx="-4" cy="-52" r="1.7"/><circle fill="${STEEL}" stroke="${INK}" stroke-width="1" ${NS} cx="4" cy="-47" r="1.7"/><circle fill="${STEEL}" stroke="${INK}" stroke-width="1" ${NS} cx="0" cy="-59" r="1.7"/><rect ${o(LEATHER)} x="-3.6" y="-4" width="7.2" height="14"/>`;
      case 'hatchet':
        return `<rect ${o(WOOD)} x="-2.6" y="-54" width="5.2" height="68"/><path ${o(STEEL)} d="M2.6 -52 Q9 -56 20 -50 Q23 -42 20 -32 Q10 -30 2.6 -34 Z"/><path ${ln('#fff', 0.6, 1.4)} d="M19 -48Q21 -41 19 -34"/><rect ${o(STEEL_D)} x="-4.8" y="-54" width="9.6" height="7" rx="1.5"/><rect ${o(LEATHER)} x="-3.2" y="-4" width="6.4" height="16"/>`;
      case 'axe':
        return `<rect ${o(WOOD)} x="-3.2" y="-86" width="6.4" height="102"/><path ${o(STEEL)} d="M3.2 -84 Q26 -94 30 -68 Q28 -46 3.2 -52 Q10 -68 3.2 -84 Z"/><path ${ln('#fff', 0.6, 1.5)} d="M27 -80Q31 -68 27 -56"/><path ${o(STEEL_D)} d="M-3.2 -80 L-15 -72 L-3.2 -64Z"/><path ${o(STEEL_D)} d="M-2.6 -88 L0 -99 L2.6 -88Z"/><rect ${o(STEEL_D)} x="-4.6" y="-89" width="9.2" height="5" rx="1.2"/><rect ${o(LEATHER)} x="-3.8" y="-4" width="7.6" height="18"/>`;
      case 'spear':
        return `<rect ${o(WOOD)} x="-2.6" y="-120" width="5.2" height="172"/><path ${o(STEEL)} d="M0 -152 L-6.5 -128 Q0 -122 6.5 -128 Z"/><path ${ln('#fff', 0.6, 1.3)} d="M0 -146V-128"/><rect ${o(STEEL_D)} x="-3.6" y="-124" width="7.2" height="8" rx="1.2"/><path fill="#b8433a" stroke="${INK}" stroke-width="1" ${NS} d="M2.6 -116 q9 4 6 12 q-3 -5 -8.6 -6z"/><rect ${o(LEATHER)} x="-3.2" y="-6" width="6.4" height="14"/>`;
      case 'sword_d':
        return `<path ${o(STEEL)} d="M-5 -12 L-5 -92 L0 -102 L5 -92 L5 -12 Z"/><path ${ln('#fff', 0.65, 1.4)} d="M0 -16V-90"/><path ${ln('#3f6fb8', 0.7, 1.6)} d="M-2.4 -20V-84M2.4 -20V-84"/><path ${o(GOLD)} d="M-19 -17 Q0 -8 19 -17 L16.5 -10 Q0 -3 -16.5 -10Z"/><rect ${o(LEATHER)} x="-3" y="-9" width="6" height="19"/><circle ${o('#3f6fb8')} cx="0" cy="13" r="5"/><circle fill="#cfe3ff" cx="-1.4" cy="11.6" r="1.4"/>`;
      case 'mace_g': {
        let pts = [];
        for (let i = 0; i < 12; i++) {
          const a = (i * Math.PI) / 6,
            r = i % 2 ? 8 : 15;
          pts.push((r * Math.sin(a)).toFixed(1) + ' ' + (-72 - r * Math.cos(a)).toFixed(1));
        }
        return `<rect ${o(WOOD)} x="-3" y="-62" width="6" height="74"/><path ${o(GOLD)} d="M${pts.join('L')}Z"/><circle ${o('#f2ead6')} cx="0" cy="-72" r="5"/><path ${ln('#8a1f1f', 0.9, 1.8)} d="M0 -76v8M-4 -72h8"/><rect ${o(GOLD)} x="-4.5" y="-60" width="9" height="5"/><rect ${o('#5a2a2a')} x="-3.5" y="-6" width="7" height="16"/>`;
      }
      case 'flower':
        return `<path fill="none" stroke="#4f7a3a" stroke-width="2" d="M0 6Q-2 -14 1 -30"/><path fill="#5d8a3e" stroke="${INK}" stroke-width="1" ${NS} d="M0 -12q-8-2-9-7q7-1 9 5z"/><g transform="translate(1 -33)">${[0, 72, 144, 216, 288].map((a) => `<ellipse fill="#e7eef7" stroke="${INK}" stroke-width="1" ${NS} cx="0" cy="-4.5" rx="2.6" ry="4.2" transform="rotate(${a})"/>`).join('')}<circle fill="#f2c94c" stroke="${INK}" stroke-width="1" ${NS} r="2.6"/></g>`;
      case 'besom':
        return `<rect ${o(WOOD)} x="-2.5" y="-36" width="5" height="44"/><path fill="#7a8a4a" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" ${NS} d="M-3 -34L-13 -66L-4 -60L0 -72L4 -60L13 -66L3 -34Z"/><path ${ln('#4f5a2a', 0.7, 1)} d="M-1 -40l-6-20M1 -40l5-22"/><rect ${o('#b8433a')} x="-3.5" y="-38" width="7" height="4"/>`;
      case 'pitchfork':
        return `<rect ${o(WOOD)} x="-3" y="-104" width="6" height="150"/><path ${o(STEEL_D)} d="M-14 -100h28v6h-28z"/><path ${o(STEEL)} d="M-13 -100V-128l2.5-4 2.5 4V-100zM-2.5 -100V-132l2.5-4 2.5 4V-100zM8 -100V-128l2.5-4 2.5 4V-100z"/>`;
      case 'staff':
        return `<path ${o(WOOD)} d="M-3 46V-110Q-3 -122 6 -124Q12 -118 3 -112V46Z"/>`;
      case 'mace': {
        let pts = [];
        for (let i = 0; i < 12; i++) {
          const a = (i * Math.PI) / 6,
            r = i % 2 ? 8 : 15;
          pts.push((r * Math.sin(a)).toFixed(1) + ' ' + (-72 - r * Math.cos(a)).toFixed(1));
        }
        return `<rect ${o(WOOD)} x="-3" y="-62" width="6" height="74"/><path ${o(STEEL)} d="M${pts.join('L')}Z"/><circle ${o(STEEL_D)} cx="0" cy="-72" r="5"/><rect ${o(STEEL_D)} x="-4.5" y="-60" width="9" height="5"/><rect ${o(LEATHER)} x="-3.5" y="-6" width="7" height="16"/>`;
      }
    }
    return '';
  }
  function shield(k, Lk) {
    switch (k) {
      case 'buckler':
        return `<circle ${o(WOOD)} r="17"/><circle fill="none" stroke="${STEEL_D}" stroke-width="2.4" r="14.4"/><path ${ln('#000', 0.25, 1.1)} d="M-11 -9v18M0 -15v30M11 -9v18"/><circle ${o(STEEL)} r="5.6"/><circle fill="${STEEL_D}" cx="-1.5" cy="-1.5" r="1.4"/>`;
      case 'round':
        return `<circle ${o(WOOD)} r="30"/><path ${ln('#000', 0.3, 1.2)} d="M-14 -26v52M0 -30v60M14 -26v52"/><circle fill="none" stroke="${STEEL_D}" stroke-width="5" r="27.5"/><circle r="30" fill="none" stroke="${INK}" stroke-width="2" ${NS}/><circle ${o(STEEL)} r="8"/>`;
      case 'heater':
        return `<path ${o(Lk.herald)} d="M-26 -32H26V0Q26 26 0 40Q-26 26 -26 0Z"/><path fill="${Lk.herald2}" d="M-26 -32H-8L26 10V0Q26 4 25 8L-26 -24Z"/><path fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round" ${NS} d="M-26 -32H26V0Q26 26 0 40Q-26 26 -26 0Z"/>`;
      case 'book':
        return `<rect ${o('#5a2a2a')} x="-12" y="-16" width="24" height="30" rx="2"/><path fill="#e9dfc4" d="M-10 12h21v2h-21z"/><path ${o(GOLD)} d="M-2 -10h4v6h5v4h-5v10h-4V0h-5v-4h5z"/>`;
      case 'bucket':
        return `<path fill="none" stroke="${INK}" stroke-width="1.6" d="M-11 -10Q0 -26 11 -10"/><path ${o(WOOD)} d="M-12 -8L-10 16H10L12 -8Z"/><path ${o(STEEL_D)} d="M-12 -4h24v3h-24zM-11 9h22v3h-22z"/><ellipse fill="#6f9fc4" stroke="${INK}" stroke-width="1.2" ${NS} cx="0" cy="-8" rx="12" ry="2.6"/>`;
      case 'basket':
        return `<path fill="none" stroke="#8a6a3a" stroke-width="2.4" d="M-12 -6Q0 -24 12 -6"/><path fill="#5d8a3e" stroke="${INK}" stroke-width="1.2" ${NS} d="M-10 -6q2-8 6-4q2-8 6-2q4-6 6 2q4-2 3 4z"/><circle fill="#c9433a" cx="-4" cy="-10" r="1.6"/><circle fill="#f2ead6" cx="5" cy="-11" r="1.6"/><path ${o('#b08850')} d="M-13 -6H13L10 12H-10Z"/><path ${ln('#6b4a22', 0.6, 1)} d="M-12 0h24M-11 6h22M-6 -6l-1 18M0 -6v18M6 -6l1 18"/>`;
      case 'towel':
        return `<path ${o('#f2ead6')} d="M-9 -12H9V20Q0 23 -9 20Z"/><path ${ln('#b8433a', 0.8, 1.6)} d="M-9 12Q0 15 9 12M-9 16Q0 19 9 16"/><path ${ln('#000', 0.15, 1)} d="M-3 -12v30M3 -12v31"/>`;
      case 'purse':
        return `<path ${o('#7a5a2e')} d="M-10 -6Q-16 14 0 16Q16 14 10 -6Z"/><path ${o('#5a3f22')} d="M-11 -8h22v4h-22z"/><path ${ln(INK, 0.8, 1.4)} d="M0 -8q-4-8 4-10"/><circle ${o(GOLD)} cx="6" cy="20" r="4"/>`;
      case 'kite':
        return `<path ${o(Lk.herald)} d="M-22 -34Q0 -44 22 -34L18 6Q10 34 0 52Q-10 34 -18 6Z"/><path fill="none" stroke="${Lk.herald2}" stroke-width="5" d="M0 -40V48M-20 -6H20"/><path fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round" ${NS} d="M-22 -34Q0 -44 22 -34L18 6Q10 34 0 52Q-10 34 -18 6Z"/><circle ${o(STEEL)} cy="-6" r="5"/>`;
    }
    return '';
  }
  const SLEEVE = {
    leather: '#7a5636',
    dress: '#4f6f9a',
    shift: '#ece4d0',
    cassock: '#2e2b33',
    robe: '#7d2f2b',
    farmer: '#e2d8b8',
    shirt: '#d9cfae',
    tunic: '#8a6a42',
    gambeson: 'url(#quilt)',
    mail: 'url(#mail)',
    plate: 'url(#quilt)',
  };
  const PANTS = {
    linen: '#d4cba9',
    quilt: 'url(#quilt)',
    plate: '#aab4b8',
    worn: '#6b5a44',
    leather: '#463729',
    chausses: 'url(#mail)',
  };

  // ---------- buty (osobny slot) ----------
  const BOOT = {
    lapcie: { c: '#b79b5e', weave: 1 },
    shoes: { c: LEATHER },
    boots: { c: '#5a3d24', shaft: 1 },
    fur: { c: '#6b4a2e', shaft: 1, fur: '#ddd6c4' },
    riding: { c: '#7a4a2a', shaft: 1, cuff: '#b07a4c' },
    steel: { c: STEEL, steel: 1 },
    gonca: { c: '#9a3b2f', shaft: 1, cuff: GOLD },
  };
  function bootSvg(kind, x, sx, lw) {
    const B = BOOT[kind] || BOOT.shoes,
      bt = lw / 2 + 3,
      w2 = bt * 2;
    const d =
      sx < 0
        ? `M${x - bt} 242h${w2}v26H${x - bt - 9}q-4-14 9-20z`
        : `M${x - bt} 242h${w2}v6q12 6 8 20h-${w2 + 8}z`;
    let s = '';
    if (B.shaft) s += `<path ${o(B.c)} d="M${x - bt + 0.6} 224h${w2 - 1.2}V246h-${w2 - 1.2}z"/>`;
    s += `<path ${o(B.c)} d="${d}"/>`;
    if (B.weave)
      s += `<path ${ln('#5d4a1f', 0.55, 1)} d="M${x - bt + 2} 247l${w2 - 4} 5M${x - bt + 2} 253l${w2 - 4} 5M${x - bt + 2} 259l${w2 - 4} 5"/>`;
    if (B.steel)
      s += `<path ${ln('#fff', 0.55, 1.5)} d="M${x - bt + 3} 250v12"/><path ${o(STEEL_D)} d="M${x - bt} 243h${w2}v5h-${w2}z"/>`;
    if (B.cuff) s += `<path ${o(B.cuff)} d="M${x - bt - 0.4} 222h${w2 + 0.8}v6h-${w2 + 0.8}z"/>`;
    if (B.fur)
      s += [0, 1, 2, 3]
        .map(
          (i) =>
            `<circle ${o(B.fur)} cx="${(x - bt + 2 + (i * (w2 - 4)) / 3).toFixed(1)}" cy="224" r="3.1"/>`,
        )
        .join('');
    return s;
  }

  // ---------- postać z parametrów ----------
  // v56: postać z flagą cialo:true rysuje wspólny model ciała z edytora (ubranie na ciele kukły). Kadr popiersia jak w figure().
  function figureCialo(C, eq, vb) {
    const svg = Cialo.front(C, { ...eq, _guides: false });
    if (vb !== 'portrait') return svg;
    const B = C.body,
      F = C.face,
      ct = B.ct + 14,
      hs = B.hs * 1.45,
      nk = B.nk * 0.5,
      headCY = ct - nk - (F.hh + 1) * hs,
      headTop = headCY - 31 * hs,
      kk = B.h || 1,
      hT = 272 - (272 - headTop) * kk,
      pw = 110 * kk;
    return svg.replace(
      /viewBox="[^"]*"/,
      `viewBox="${(100 - pw / 2).toFixed(1)} ${(hT - 4 * kk).toFixed(1)} ${pw.toFixed(1)} ${(pw * 1.1).toFixed(1)}"`,
    );
  }
  function figure(C, eq, vb) {
    if (C && C.cialo && window.Cialo) return figureCialo(C, eq, vb); // v56: postać na wspólnym modelu ciała z edytora (cialo-v56.js)
    // Styl „pół-chibi”: większa głowa, krótsze nogi (tułów niżej), krótsza szyja — budowa z parametrów postaci.
    const CH = { head: 1.45, drop: 14, neck: 0.5 };
    const { sw, w, belly: b, lw, arm, fr } = C.body,
      ct = C.body.ct + CH.drop,
      hy = C.body.hy + CH.drop,
      hs = C.body.hs * CH.head,
      nk = C.body.nk * CH.neck,
      cx = 100,
      id = 'f' + uid++,
      Lk = C.look,
      F = C.face;
    const two = eq.weapon === 'great' || eq.weapon === 'maul',
      left = two ? 'none' : eq.left;
    const headCY = ct - nk - (F.hh + 1) * hs,
      headTop = headCY - 31 * hs;
    const kk = C.body.h || 1,
      hT = 272 - (272 - headTop) * kk,
      pw = 110 * kk;
    const view =
      vb === 'portrait'
        ? `${(100 - pw / 2).toFixed(1)} ${(hT - 4 * kk).toFixed(1)} ${pw.toFixed(1)} ${(pw * 1.1).toFixed(1)}`
        : '0 -24 200 324';
    const bh0 = hy - ct,
      HP = C.body.fem ? (C.body.hip ?? 4) : 0,
      BU = C.body.fem ? (C.body.bust ?? 0.4) : 0;
    const V2 = !!C.body.v2;
    const body = V2
      ? fem2Body(C.body, cx, ct, hy)
      : C.body.fem
        ? femBody(C.body, cx, ct, hy, sw, w, b, HP, BU)
        : `M${cx - sw + 4} ${ct + 2}Q${cx} ${ct - 20} ${cx + sw - 4} ${ct + 2}Q${cx + sw + 10} ${ct + 30} ${cx + w + b} ${hy - 34}Q${cx + w + b * 0.6} ${hy - 6} ${cx + w} ${hy}L${cx - w} ${hy}Q${cx - w - b * 0.6} ${hy - 6} ${cx - w - b} ${hy - 34}Q${cx - sw - 10} ${ct + 30} ${cx - sw + 4} ${ct + 2}Z`;
    const plate = `M${cx - sw * 0.7} ${ct + 8}Q${cx} ${ct - 6} ${cx + sw * 0.7} ${ct + 8}Q${cx + sw * 0.72} ${hy - 50} ${cx + w * 0.8 + b * 0.6} ${hy - 38}Q${cx} ${hy - 24} ${cx - w * 0.8 - b * 0.6} ${hy - 38}Q${cx - sw * 0.72} ${hy - 50} ${cx - sw * 0.7} ${ct + 8}Z`;
    const beltV2 = C.body.v2 ? ct + (hy - ct) * (C.body.wy || 0.52) + 2 : 0; // pas tuż pod wcięciem talii
    const bx = C.body.v2 ? cx - fem2Hem(C.body) - 6 : cx - sw - 12,
      bw = C.body.v2 ? 2 * fem2Hem(C.body) + 12 : 2 * sw + 24,
      beltY = C.body.v2 ? beltV2 : hy - 18;
    const k = C.body.h || 1;
    const P = C.pose || {};
    const SR = V2
        ? [cx - C.body.sh + 8 - (P.barkX || 0), ct + 13 + (P.barkY || 0)]
        : [cx - sw + 10 - (P.barkX || 0), ct + 14 + (P.barkY || 0)],
      SL = V2
        ? [cx + C.body.sh - 8 + (P.barkX || 0), ct + 13 + (P.barkY || 0)]
        : [cx + sw - 10 + (P.barkX || 0), ct + 14 + (P.barkY || 0)];
    const HT = `translate(${P.gx || 0} ${P.gy || 0}) rotate(${P.gr || 0} 100 76) translate(100 52) scale(${P.gs ?? 1}) translate(-100 -52)`;
    const rotA = (S, H, a, l) => {
      const dx = H[0] - S[0],
        dy = H[1] - S[1],
        r = (a * Math.PI) / 180,
        c = Math.cos(r),
        q = Math.sin(r),
        L = l ?? 1;
      return [S[0] + (dx * c - dy * q) * L, S[1] + (dx * q + dy * c) * L];
    };
    // Ręce o 1/3 krótsze: dłoń na 67% drogi od barku do dawnego punktu dłoni.
    const ARM = 0.67,
      toward = (S, P) => [S[0] + (P[0] - S[0]) * ARM, S[1] + (P[1] - S[1]) * ARM];
    let rH = toward(SR, [cx - sw - 12, hy + 6]),
      lH = toward(SL, [cx + sw + 10, hy]);
    if (V2) {
      const ox = Math.max(fem2Hem(C.body) + 2, C.body.ch + 3) + fr * 0.9,
        hyH = SR[1] + (hy + 6 - SR[1]) * 0.7;
      rH = [cx - ox, hyH];
      lH = [cx + ox, hyH - 3];
    }
    rH = rotA(SR, rH, P.rA || 0, P.rL);
    lH = rotA(SL, lH, -(P.lA || 0), P.lL);
    const reach = Math.hypot(rH[0] - SR[0], rH[1] - SR[1]);
    const U = V2 && !two; // sylwetka zlana: tułów + ręce + biust jako jeden obrys
    const colG = eq.col || SLEEVE[eq.armor];
    let armD = [],
      armFill = '',
      armDefs = '',
      armSoft = '',
      skirtOut = '',
      skirtFill = '';
    if (U) {
      const ends = [
        [SR, [rH[0], rH[1] - fr * 0.5], 1],
        [SL, [lH[0], lH[1] - fr * 0.5], -1],
      ];
      ends.forEach(([S, H, sg], i) => {
        const d = limb(S, H, arm, 5, sg);
        armD.push(d);
        if (!eq.rolled) {
          armFill += `<path fill="${colG}" d="${d}"/>`;
          return;
        }
        // podwinięty rękaw: jedna ręka, rękaw w kolorze koszuli do mankietu (prosto ucięty), dalej skóra
        const dx = H[0] - S[0],
          dy = H[1] - S[1],
          L = Math.hypot(dx, dy),
          ux = dx / L,
          uy = dy / L,
          nx = -uy * sg,
          ny = ux * sg,
          kk = 0.5;
        const M = [S[0] + dx * kk + nx * 5 * 0.97, S[1] + dy * kk + ny * 5 * 0.97],
          hw = arm * 0.5 + 1.6,
          big = 70;
        armDefs += `<clipPath id="${id}c${i}"><path d="M${fx(S[0] - ux * big + nx * big)} ${fx(S[1] - uy * big + ny * big)}L${fx(M[0] + ux * 1.5 + nx * big)} ${fx(M[1] + uy * 1.5 + ny * big)}L${fx(M[0] + ux * 1.5 - nx * big)} ${fx(M[1] + uy * 1.5 - ny * big)}L${fx(S[0] - ux * big - nx * big)} ${fx(S[1] - uy * big - ny * big)}Z"/></clipPath>`;
        const cuffCol = colG.startsWith('#') ? shade(colG, 0.9) : colG,
          a = [M[0] - ux * 2.6, M[1] - uy * 2.6],
          b = [M[0] + ux * 2.6, M[1] + uy * 2.6];
        armFill += `<path fill="${Lk.skin}" d="${d}"/><path fill="${colG}" clip-path="url(#${id}c${i})" d="${d}"/><path fill="${cuffCol}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round" ${NS} d="M${fx(a[0] + nx * hw)} ${fx(a[1] + ny * hw)}L${fx(b[0] + nx * hw)} ${fx(b[1] + ny * hw)}L${fx(b[0] - nx * hw)} ${fx(b[1] - ny * hw)}L${fx(a[0] - nx * hw)} ${fx(a[1] - ny * hw)}Z"/>`;
      });
      armDefs += `<clipPath id="${id}h"><rect x="0" y="${hy - 7}" width="200" height="300"/></clipPath><clipPath id="${id}b"><rect x="0" y="${ct + 22}" width="200" height="300"/></clipPath><mask id="${id}m" maskUnits="userSpaceOnUse" x="0" y="-60" width="200" height="420"><rect x="0" y="-60" width="200" height="420" fill="#fff"/>${armD.map((d) => `<path fill="#000" stroke="#000" stroke-width="2" d="${d}"/>`).join('')}</mask>`;
      // miękka linia dolnej części ręki na tułowiu (bez drugiego obrysu)
      armSoft = `<g clip-path="url(#${id})"><g clip-path="url(#${id}b)">${armD.map((d) => `<path fill="none" stroke="${INK}" stroke-opacity=".28" stroke-width="1.2" ${NS} d="${d}"/>`).join('')}</g></g>`;
    }
    let s = `<svg viewBox="${view}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${C.name}"><defs><clipPath id="${id}"><path d="${body}"/></clipPath>${armDefs}</defs><g transform="translate(100 272) scale(${k.toFixed(3)}) translate(-100 -272)">`;
    const O = eq._only;
    if (!O)
      s += `<ellipse fill="#000" opacity=".25" cx="100" cy="272" rx="${Math.max(40, sw * 0.9)}" ry="7"/>`;
    // nogi
    const lc = Math.max(10, (C.body.fem ? w + 4 + HP * 0.8 : w) * 0.48),
      ky = (hy + 246) / 2;
    if (!O || O === 'pants' || O === 'boots')
      for (const sx of [-1, 1]) {
        s += `<g transform="translate(${sx * (P.legX || 0)} 0)">`;
        const LG = V2 ? fem2Leg(C.body, cx, hy, sx, lw) : null,
          x = V2 ? LG.lx : cx + sx * lc;
        if (O === 'boots') {
        } else if (V2) s += `<path ${o(PANTS[eq.pants])} d="${LG.d}"/>`;
        else
          s += `<path ${o(PANTS[eq.pants])} d="M${x - lw / 2 - 1.5} ${hy - 6}L${x - lw / 2} 248L${x + lw / 2} 248L${x + lw / 2 + 1.5} ${hy - 6}Z"/>`;
        if (O !== 'boots' && eq.pants === 'worn' && sx < 0)
          s += `<rect ${o('#7d6a50')} x="${x - 5}" y="${ky - 5}" width="10" height="10"/>`;
        if (O !== 'boots' && eq.pants === 'leather')
          s += `<ellipse ${o('#5c4733')} cx="${x}" cy="${ky}" rx="${lw * 0.48}" ry="${lw * 0.4}"/>`;
        if (O !== 'boots' && (eq.pants === 'chausses' || eq.pants === 'plate'))
          s += `<ellipse ${o(STEEL)} cx="${x}" cy="${ky}" rx="${lw * 0.48}" ry="${lw * 0.38}"/>`;
        if (O !== 'pants') s += bootSvg(eq.boots, x, sx, lw);
        s += '</g>';
      }
    if (O === 'pants' || O === 'boots') return s + '</g></svg>';
    // szaty do kostek: zakrywają nogi
    const robeCol = { cassock: '#2e2b33', robe: '#7d2f2b' }[eq.armor];
    if ((eq.armor === 'dress' || eq.armor === 'shift') && C.body.v2) {
      // spódnica do kostek, od talii
      const B = C.body,
        wY = ct + (hy - ct) * (B.wy || 0.52),
        hp = B.hp,
        col = eq.skirt || eq.col || SLEEVE[eq.armor];
      const skD = `M${fx(cx - B.wa - 1)} ${fx(wY)}C${fx(cx - hp - 3)} ${fx(wY + 14)} ${fx(cx - hp - 6)} 214 ${fx(cx - hp - 12)} 245Q${cx} 251 ${fx(cx + hp + 12)} 245C${fx(cx + hp + 6)} 214 ${fx(cx + hp + 3)} ${fx(wY + 14)} ${fx(cx + B.wa + 1)} ${fx(wY)}Z`,
        skF = `<path ${ln('#000', 0.18, 1.3)} d="M${fx(cx - hp * 0.5)} ${fx(hy + 6)}L${fx(cx - hp * 0.7)} 244M${cx} ${fx(hy + 8)}V247M${fx(cx + hp * 0.5)} ${fx(hy + 6)}L${fx(cx + hp * 0.7)} 244"/>`;
      if (U) {
        skirtOut = skD;
        skirtFill = `<path fill="${col}" d="${skD}"/>` + skF;
      } else s += `<path ${o(col)} d="${skD}"/>` + skF;
    }
    if (robeCol) {
      s += `<path ${o(robeCol)} d="M${cx - w - 6 - b * 0.6} ${hy - 16}L${cx - w - 16 - b * 0.6} 246Q${cx} 250 ${cx + w + 16 + b * 0.6} 246L${cx + w + 6 + b * 0.6} ${hy - 16}Z"/>`;
      if (eq.armor === 'robe')
        s += `<path ${o('#d8c49a')} d="M${cx - w - 16 - b * 0.6} 238Q${cx} 242 ${cx + w + 16 + b * 0.6} 238L${cx + w + 16 + b * 0.6} 246Q${cx} 250 ${cx - w - 16 - b * 0.6} 246Z"/>`;
      if (eq.armor === 'cassock') s += `<path ${ln('#000', 0.35, 1.2)} d="M${cx} ${hy - 16}V247"/>`;
    }
    // długie włosy opadają za plecy, pod tułowiem
    if (!O && LONGS.includes(Lk.style) && eq.helm !== 'great')
      s += `<g transform="translate(${(cx - 100 * hs).toFixed(2)} ${(headCY - 52 * hs).toFixed(2)}) scale(${hs})"><g transform="${HT}">${TF(F, 'wlosy', hairBack({ ...F, back: true }, Lk, eq), 100, 52 - F.hh, 0)}</g></g>`;
    // szyja, tułów
    if (!O)
      s += `<path ${o(Lk.skin)} d="M${cx - 7 * hs * (C.body.nw || 1)} ${headCY + 16 * hs}h${14 * hs * (C.body.nw || 1)}V${ct + 4}h-${14 * hs * (C.body.nw || 1)}z"/>`;
    if (U)
      s +=
        `<g fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round" ${NS}><path d="${body}"/>${armD.map((d) => `<path d="${d}"/>`).join('')}${skirtOut ? `<path d="${skirtOut}"/>` : ''}</g>` +
        (eq.armor !== 'plate' ? bust2(C.body, cx, ct, bh0, colG, 'outline') : '') +
        skirtFill;
    s += U ? `<path fill="${colG}" d="${body}"/>` : `<path ${o(colG)} d="${body}"/>`;
    let det = '';
    const bh = hy - ct;
    if (eq.armor === 'tunic')
      det += `<rect ${o('#9c7c50')} x="${V2 ? cx - C.body.wa * 0.9 : cx - sw * 0.5}" y="${V2 ? ct + bh * 0.6 : ct + bh * 0.2}" width="${sw * 0.32}" height="${sw * 0.32}" transform="rotate(8 ${cx - sw * 0.35} ${ct + bh * 0.3})"/><rect ${o('#7a5c37')} x="${cx + w * 0.3}" y="${hy - 14}" width="${w * 0.5}" height="10"/>`;
    if (eq.armor === 'gambeson')
      det += `<path ${ln('#000', 0.25, 1.2)} d="M${bx} ${ct + bh * 0.35}h${bw}M${bx} ${ct + bh * 0.62}h${bw}"/>`;
    if (eq.armor === 'cassock')
      det += `<path ${o('#5f7a3c')} d="M${cx - 9} ${ct - 4}L${cx - 7} ${hy + 4}h6V${ct + 4}zM${cx + 9} ${ct - 4}L${cx + 7} ${hy + 4}h-6V${ct + 4}z"/><path ${o(GOLD)} d="M${cx - 6.5} ${hy - 4}h5v6h-5zM${cx + 1.5} ${hy - 4}h5v6h-5z"/>`;
    if (eq.armor === 'robe') det += `<path ${ln('#000', 0.25, 1.2)} d="M${cx} ${ct + 6}V${hy}"/>`;
    if (eq.armor === 'farmer')
      det += `<path ${ln()} d="M100 ${ct - 4}v${bh * 0.3}"/><path ${o(eq.apronCol || '#b9ab84')} d="M${cx - w - 4} ${hy - 30}h${2 * w + 8}v30h-${2 * w + 8}z"/>`;
    if (eq.armor === 'dress' && C.body.v2) {
      const wY = ct + bh * (C.body.wy || 0.52),
        pw = C.body.wa * 0.75;
      det += `<path fill="${eq.bodice || '#2e3b52'}" d="M${fx(cx - pw)} ${fx(ct + bh * 0.3)}L${fx(cx - pw * 0.8)} ${fx(wY + 2)}H${fx(cx + pw * 0.8)}L${fx(cx + pw)} ${fx(ct + bh * 0.3)}Z"/><path ${ln('#f2ead6', 0.9, 1)} d="M${fx(cx - 3)} ${fx(ct + bh * 0.34)}l6 4.5l-6 4.5l6 4.5l-6 4.5M${fx(cx + 3)} ${fx(ct + bh * 0.34)}l-6 4.5l6 4.5l-6 4.5l6 4.5"/><path fill="#f2ead6" d="M${fx(cx - C.body.sh + 5)} ${fx(ct + 1)}Q${cx} ${fx(ct + 10)} ${fx(cx + C.body.sh - 5)} ${fx(ct + 1)}Q${cx} ${fx(ct - 6)} ${fx(cx - C.body.sh + 5)} ${fx(ct + 1)}Z"/>`;
    }
    if (eq.armor === 'shift')
      det += `<path ${ln('#000', 0.2, 1.2)} d="M${cx - 4} ${ct - 2}Q${cx} ${ct + 6} ${cx + 4} ${ct - 2}"/>`;
    if (eq.armor === 'leather') {
      const L2 = '#9a7346',
        ST = `stroke="${INK}" stroke-width="1.3" stroke-linejoin="round" ${NS}`;
      det +=
        `<path fill="${L2}" ${ST} d="M${cx - sw * 0.8} ${ct + 2}L${cx - sw * 0.34} ${ct + 2}L${cx - sw * 0.12} ${ct + bh * 0.64}L${cx - sw * 0.52} ${ct + bh * 0.64}Z"/><path fill="${L2}" ${ST} d="M${cx + sw * 0.8} ${ct + 2}L${cx + sw * 0.34} ${ct + 2}L${cx + sw * 0.12} ${ct + bh * 0.64}L${cx + sw * 0.52} ${ct + bh * 0.64}Z"/><path ${ln('#2a1a0c', 0.5, 1.3)} d="M${cx} ${ct}V${hy}"/>` +
        [0, 1, 2, 3, 4]
          .map(
            (i) =>
              `<path ${ln('#2a1a0c', 0.5, 1.1)} d="M${cx - 4} ${ct + 10 + i * bh * 0.1}l8 3"/>`,
          )
          .join('') +
        [
          [-0.56, 0.08],
          [-0.56, 0.3],
          [-0.34, 0.5],
          [0.56, 0.08],
          [0.56, 0.3],
          [0.34, 0.5],
        ]
          .map(
            ([a, b]) =>
              `<circle cx="${cx + sw * a}" cy="${ct + bh * b + 4}" r="1.5" fill="${STEEL_D}"/>`,
          )
          .join('');
    }
    if (eq.armor === 'shirt') det += `<path ${ln()} d="M100 ${ct - 4}v${bh * 0.3}"/>`;
    if (C.body.fem && !V2 && eq.armor !== 'plate') det += bust(C.body, cx, ct, bh, sw, BU);
    if (eq.armor === 'robe')
      det += `<path ${o('#d8c49a')} d="M${cx - sw + 2} ${ct + 4}Q${cx} ${ct + 22} ${cx + sw - 2} ${ct + 4}Q${cx} ${ct - 12} ${cx - sw + 2} ${ct + 4}Z"/>`;
    if (eq.armor === 'plate')
      det += `<path ${o(STEEL)} d="${plate}"/><path ${ln('#fff', 0.5, 1.6)} d="M100 ${ct - 2}v${bh * 0.55}"/>`;
    if (!['shirt', 'farmer', 'cassock', 'dress', 'shift'].includes(eq.armor))
      det += `<rect ${o(eq.armor === 'mail' ? '#4a3626' : LEATHER)} x="${bx}" y="${beltY}" width="${bw}" height="9"/>`;
    s +=
      `<g clip-path="url(#${id})">${det}</g>` +
      (U && skirtOut && eq.skirt && eq.skirt !== colG
        ? `<path fill="none" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" ${NS} clip-path="url(#${id}h)" d="${body}"/>`
        : '') +
      (U ? '' : `<path fill="none" stroke="${INK}" stroke-width="2" ${NS} d="${body}"/>`);
    if (eq.apron && C.body.v2) {
      const ap = C.body.wa * 1.05;
      s += `<path ${o(eq.apronCol || '#efe7d2')} d="M${fx(cx - ap)} ${fx(beltY)}C${fx(cx - ap - 3)} 200 ${fx(cx - ap - 5)} 226 ${fx(cx - ap - 4)} 238Q${cx} 242 ${fx(cx + ap + 4)} 238C${fx(cx + ap + 5)} 226 ${fx(cx + ap + 3)} 200 ${fx(cx + ap)} ${fx(beltY)}Z"/>`;
    }
    if ((eq.armor === 'dress' || eq.armor === 'shift') && C.body.v2)
      s += `<path fill="${eq.sash || '#b8433a'}" stroke="${INK}" stroke-width="1.4" ${NS} d="M${fx(cx - C.body.wa - 1)} ${fx(beltY - 2)}Q${cx} ${fx(beltY + 1)} ${fx(cx + C.body.wa + 1)} ${fx(beltY - 2)}V${fx(beltY + 2.5)}Q${cx} ${fx(beltY + 5.5)} ${fx(cx - C.body.wa - 1)} ${fx(beltY + 2.5)}Z"/>`;
    if (eq.keys && C.body.v2) {
      const kx = +fx(cx + C.body.wa * 0.78),
        ky = +fx(beltY + 3.5),
        K = eq.keys;
      s += `<circle fill="none" stroke="${INK}" stroke-width="3.6" ${NS} cx="${kx}" cy="${ky}" r="3.4"/><circle fill="none" stroke="${K}" stroke-width="1.8" ${NS} cx="${kx}" cy="${ky}" r="3.4"/>`;
      for (const [dx, len, rot] of [
        [-2.2, 13, 14],
        [0, 16, 0],
        [2.4, 11, -16],
      ])
        s += `<g transform="rotate(${rot} ${kx} ${ky + 3})"><path ${o(K)} d="M${kx + dx - 1.1} ${ky + 2.5}h2.2v${len}h-2.2z"/><path ${o(K)} d="M${kx + dx + 1.1} ${ky + len - 2}h2.6v2.2h-2.6zM${kx + dx + 1.1} ${ky + len - 6}h1.8v2h-1.8z"/></g>`;
    }
    if (!['shirt', 'farmer', 'cassock', 'dress', 'shift'].includes(eq.armor))
      s += `<rect ${o(GOLD)} x="95.5" y="${beltY - 1.5}" width="9" height="12" rx="1.5"/>`;
    // głowa
    if (!O)
      s += `<g transform="translate(${(cx - 100 * hs).toFixed(2)} ${(headCY - 52 * hs).toFixed(2)}) scale(${hs})"><g transform="${HT}">${face(F, Lk, eq)}${TF(F, 'nakrycie', helm(eq), 100, 34, 0)}</g></g>`;
    // ręce
    if (eq.armor === 'plate')
      for (const [px, py] of [SR, SL])
        s += `<ellipse ${o(STEEL)} cx="${px + (px < cx ? -4 : 4)}" cy="${py - 4}" rx="${sw * 0.32}" ry="${sw * 0.24}"/>`;
    const wS = 1 + (sw - 50) / 120;
    if (two) {
      // Obie dłonie na rękojeści, na środkowej osi ciała; broń ukosem w górę obok głowy.
      const ang = eq.weapon === 'maul' ? -24 : -28,
        rad = (ang * Math.PI) / 180,
        dv = [-Math.sin(rad), Math.cos(rad)];
      const gx = cx - 6,
        gdx = gx - SR[0],
        g1 = [gx, SR[1] + Math.sqrt(Math.max(0, (reach * 1.05) ** 2 - gdx * gdx))],
        g2 = [g1[0] + dv[0] * fr * 1.75, g1[1] + dv[1] * fr * 1.75];
      s += `<path ${o(eq.col || SLEEVE[eq.armor])} d="${limb(SR, [g1[0] - fr * 0.3, g1[1] - fr * 0.4], arm, 16, 1)}"/>`;
      s += `<g transform="translate(${g1[0]} ${g1[1]}) rotate(${ang}) scale(${wS.toFixed(2)})">${weapon(eq.weapon)}</g>`;
      s += `<circle ${o(Lk.skin)} cx="${g1[0]}" cy="${g1[1]}" r="${fr}"/><path ${ln(INK, 0.5, 1.2)} d="M${g1[0] - fr * 0.5} ${g1[1] - fr * 0.25}h${fr}"/>`;
      s += `<path ${o(eq.col || SLEEVE[eq.armor])} d="${limb(SL, [g2[0] + fr * 0.4, g2[1] - fr * 0.2], arm, 16, -1)}"/>`;
      s += `<circle ${o(Lk.skin)} cx="${g2[0].toFixed(1)}" cy="${g2[1].toFixed(1)}" r="${fr}"/><path ${ln(INK, 0.5, 1.2)} d="M${(g2[0] - fr * 0.5).toFixed(1)} ${(g2[1] - fr * 0.25).toFixed(1)}h${fr}"/>`;
    } else if (U) {
      s += armFill + armSoft;
      if (!O && eq.weapon !== 'none')
        s += `<g transform="translate(${rH[0]} ${rH[1]}) rotate(${-8 + (P.wR || 0)}) scale(${(wS * (P.wS ?? 1)).toFixed(2)})">${weapon(eq.weapon)}</g>`;
      if (!O)
        s += `<circle ${o(Lk.skin)} cx="${rH[0]}" cy="${rH[1]}" r="${fr}"/><path ${ln(INK, 0.5, 1.2)} d="M${rH[0] - fr * 0.5} ${rH[1] - fr * 0.25}h${fr}"/>`;
      if (!O) s += `<circle ${o(Lk.skin)} cx="${lH[0]}" cy="${lH[1]}" r="${fr}"/>`;
    } else {
      const ARMD = (S, H, sign) => {
        if (!eq.rolled)
          return `<path ${o(eq.col || SLEEVE[eq.armor])} d="${limb(S, H, arm, V2 ? 5 : 10, sign)}"/>`;
        const M = [S[0] + (H[0] - S[0]) * 0.48, S[1] + (H[1] - S[1]) * 0.48];
        return `<path ${o(Lk.skin)} d="${limb(S, H, arm * 0.82, V2 ? 5 : 10, sign)}"/><path ${o(eq.col || SLEEVE[eq.armor])} d="${limb(S, M, arm * 1.08, 3, sign)}"/>`;
      };
      s += ARMD(SR, [rH[0], rH[1] - fr * 0.5], 1);
      if (!O && eq.weapon !== 'none')
        s += `<g transform="translate(${rH[0]} ${rH[1]}) rotate(${-8 + (P.wR || 0)}) scale(${(wS * (P.wS ?? 1)).toFixed(2)})">${weapon(eq.weapon)}</g>`;
      if (!O)
        s += `<circle ${o(Lk.skin)} cx="${rH[0]}" cy="${rH[1]}" r="${fr}"/><path ${ln(INK, 0.5, 1.2)} d="M${rH[0] - fr * 0.5} ${rH[1] - fr * 0.25}h${fr}"/>`;
      s +=
        ARMD(SL, [lH[0], lH[1] - fr * 0.5], -1) +
        (O ? '' : `<circle ${o(Lk.skin)} cx="${lH[0]}" cy="${lH[1]}" r="${fr}"/>`);
    }
    if (V2 && eq.armor !== 'plate' && !two)
      s +=
        bust2(C.body, cx, ct, bh, colG, 'fill') +
        bust2(C.body, cx, ct, bh, colG, 'lines', id + 'm'); // biust: wypełnienie tym samym materiałem, linie tylko poza rękami
    if (!O && left !== 'none')
      s += `<g transform="translate(${(lH[0] + 3 + (P.iX || 0)).toFixed(1)} ${(lH[1] - 4 + (P.iY || 0)).toFixed(1)}) rotate(${P.iR || 0}) scale(${P.iS ?? 1}) scale(${(1 + (sw - 50) / 100).toFixed(2)})">${shield(left, Lk)}</g>`; // tarcza trzymana w lewej dłoni
    return s + '</g></svg>';
  }

  // ---------- zwierzęta (przodem do kamery, lekko pod kątem w lewo) ----------
  function shade(hex, k) {
    const n = parseInt(hex.slice(1), 16),
      c = [n >> 16, (n >> 8) & 255, n & 255].map((v) =>
        Math.max(0, Math.min(255, Math.round(v * k))),
      );
    return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
  }
  // oko: inner=+1 gdy wewnętrzny kącik jest po prawej (oko bliższe, lewe)
  function bEye(x, y, sc, inner, B, col, near) {
    if (B.eye === 'blind' && near)
      return `<path ${ln(INK, 0.9, 2)} d="M${x - 5 * sc} ${y}q${5 * sc} ${3 * sc} ${10 * sc} 0"/><path ${ln('#8d4a3a', 0.9, 1.6)} d="M${x - 3 * sc} ${y - 9 * sc}l${6 * sc} ${18 * sc}"/>`;
    let s = `<path fill="${col}" stroke="${INK}" stroke-width="1.6" ${NS} d="M${x - 5 * sc} ${y}Q${x} ${y - 4.6 * sc} ${x + 5 * sc} ${y}Q${x} ${y + 4.2 * sc} ${x - 5 * sc} ${y}Z"/><circle fill="${INK}" cx="${x + inner * 0.7 * sc}" cy="${y + 0.3}" r="${2.2 * sc}"/><circle fill="#fff" cx="${x + inner * 0.7 * sc + 0.7}" cy="${y - 0.7}" r="${0.7 * sc}"/>`;
    const a = B.angry;
    s += `<path ${ln(INK, 0.95, a ? 2.8 : 2.2)} d="M${x - inner * 7 * sc} ${y - (a ? 8 : 7) * sc}L${x + inner * 6.5 * sc} ${y - (a ? 3 : 6) * sc}"/>`;
    if (B.scar && near)
      s += `<path ${ln('#8d4a3a', 0.9, 1.6)} d="M${x + 3} ${y - 12}L${x - 4} ${y + 10}M${x + 1.6} ${y - 6}l-3-1M${x - 0.5} ${y + 1}l-3-1"/>`;
    return s;
  }
  function bLegs(xs, top, bot, w, col, hoof) {
    return xs
      .map((x) => {
        const d = `M${x - w / 2} ${top}V${bot - 6}Q${x - w / 2 - 1} ${bot} ${x} ${bot}Q${x + w / 2 + 1} ${bot} ${x + w / 2} ${bot - 6}V${top}`;
        let s = `<path fill="${col}" d="${d}Z"/><path fill="none" stroke="${INK}" stroke-width="2" stroke-linejoin="round" ${NS} d="${d}"/>`;
        s += hoof
          ? `<path fill="${INK}" opacity=".75" d="M${x - w / 2 + 0.5} ${bot - 6}H${x + w / 2 - 0.5}Q${x + w / 2} ${bot} ${x} ${bot}Q${x - w / 2} ${bot} ${x - w / 2 + 0.5} ${bot - 6}Z"/><path ${ln('#000', 0.6, 1.2)} d="M${x} ${bot - 6}V${bot}"/>`
          : `<path ${ln(INK, 0.5, 1.2)} d="M${x - w * 0.17} ${bot - 4}V${bot}M${x + w * 0.17} ${bot - 4}V${bot}"/>`;
        return s;
      })
      .join('');
  }
  function beast(B) {
    const F = B.fur,
      D = shade(F, 0.72),
      L = B.belly,
      k = B.size;
    let s = `<svg viewBox="12 0 200 190" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${B.name}"><g transform="translate(112 181) scale(${k.toFixed(3)}) translate(-112 -181)"><ellipse fill="#000" opacity=".25" cx="118" cy="180" rx="64" ry="7"/>`;
    const shadeR = (d) => `<path fill="#000" opacity=".1" d="${d}"/>`;
    if (B.kind === 'wolf') {
      s += `<path ${o(F)} d="M146 112Q170 104 176 80Q182 62 194 66Q198 84 188 104Q176 124 150 128Z"/><path fill="${L}" d="M188 70Q196 68 194 82Q190 75 188 70Z"/>`;
      s += bLegs([146, 166], 126, 175, 13, D);
      s +=
        `<path ${o(F)} d="M76 120Q78 92 116 90Q156 88 168 112Q174 134 150 146Q118 154 92 146Q76 138 76 120Z"/>` +
        shadeR('M150 146Q174 134 168 112Q160 130 140 140Z');
      s += bLegs([86, 114], 132, 181, 16, F);
      s += `<path ${o(L)} d="M70 108Q64 134 80 148L86 140L90 151L98 141L105 149Q116 130 110 108Z"/>`;
      s += `<path ${o(D)} d="M100 58L118 24L124 66Z"/><path fill="${shade(L, 0.85)}" d="M108 52L117 32L119 58Z"/>`;
      s += B.torn
        ? `<path ${o(F)} d="M56 62L60 22L68 36L72 34L84 52Z"/>`
        : `<path ${o(F)} d="M56 62L60 22L84 52Z"/><path fill="${L}" d="M62 32L62 54L76 50Z"/>`;
      s +=
        `<path ${o(F)} d="M52 80Q50 48 88 46Q126 48 124 80L134 88L123 92L128 102L114 104Q104 118 86 118Q66 118 58 106L46 104L52 95L42 88Z"/>` +
        shadeR('M114 104Q124 92 122 70Q128 92 118 104Z');
      s +=
        `<path ${o(L)} d="M60 92Q62 78 79 78Q98 78 100 94Q100 110 80 114Q60 112 60 98Z"/>` +
        shadeR('M80 114Q100 110 100 94Q96 106 82 110Z');
      s += `<path ${ln(INK, 0.35, 1.3)} d="M86 62Q90 74 90 84"/>`;
      s += `<path fill="${INK}" d="M69 86Q78 81 87 86Q85 93 78 95Q71 93 69 86Z"/><ellipse fill="#fff" opacity=".5" cx="75" cy="85" rx="2.2" ry="1"/>`;
      s += `<path ${ln(INK, 0.85, 1.6)} d="M78 95V101M67 101Q78 108 90 101"/><path fill="#fff" stroke="${INK}" stroke-width="1" ${NS} d="M70 102l2 5 2-4zM84 103l2 4 2-5z"/>`;
      s += bEye(67, 71, 1, 1, B, '#f2c94c', true) + bEye(100, 69, 0.88, -1, B, '#f2c94c', false);
    }
    if (B.kind === 'bear') {
      s += bLegs([150, 170], 126, 175, 20, D);
      s +=
        `<path ${o(F)} d="M70 118Q68 78 116 74Q162 72 178 104Q188 136 158 150Q120 158 92 150Q70 140 70 118Z"/>` +
        shadeR('M158 150Q188 136 178 104Q174 132 146 146Z');
      s += `<path ${ln('#000', 0.18, 1.4)} d="M138 84q12 12 10 30M156 92q8 12 6 26"/>`;
      s += bLegs([88, 122], 132, 181, 23, F);
      s += `<circle ${o(D)} cx="114" cy="52" r="11"/><circle fill="${shade(L, 0.85)}" cx="114" cy="53" r="5"/><circle ${o(F)} cx="56" cy="56" r="12.5"/><circle fill="${L}" cx="56" cy="57" r="6"/>`;
      if (B.torn)
        s += `<path fill="${D}" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" ${NS} d="M44.5 50L52 55L46 60Z"/>`;
      s +=
        `<path ${o(F)} d="M46 90Q44 54 86 52Q128 54 126 92Q124 122 86 124Q48 122 46 90Z"/>` +
        shadeR('M86 124Q124 122 126 92Q118 116 92 120Z');
      s +=
        `<path ${o(L)} d="M60 98Q62 84 80 84Q99 84 101 99Q101 116 80 118Q60 116 60 102Z"/>` +
        shadeR('M80 118Q101 116 101 99Q96 112 82 114Z');
      s += `<path fill="${INK}" d="M69 92Q79 87 89 92Q87 100 79 101Q71 100 69 92Z"/><ellipse fill="#fff" opacity=".5" cx="75" cy="91" rx="2.4" ry="1"/>`;
      s += `<path ${ln(INK, 0.85, 1.6)} d="M79 101V107M69 108Q79 113 89 108"/>`;
      s += bEye(64, 77, 0.85, 1, B, '#3b2a1e', true) + bEye(98, 75, 0.78, -1, B, '#3b2a1e', false);
    }
    if (B.kind === 'boar') {
      s += `<path ${ln(INK, 0.9, 2)} d="M172 112q10-6 9 4t8 2"/>`;
      s += bLegs([150, 168], 132, 175, 11, D, true);
      s += `<path ${o(D)} d="M90 94L94 72L102 86L108 64L116 82L124 62L131 82L139 66L145 86L155 74L158 92L170 90L166 104Z"/>`;
      s +=
        `<path ${o(F)} d="M76 122Q76 92 116 88Q158 86 174 110Q182 132 156 146Q120 154 94 146Q76 138 76 122Z"/>` +
        shadeR('M156 146Q182 132 174 110Q168 132 144 142Z');
      s += `<path ${ln('#000', 0.2, 1.3)} d="M120 96q4 14 0 28M142 98q4 14 0 26"/>`;
      if (B.young)
        s += `<path ${ln('#e2c79a', 0.55, 3)} d="M104 102Q130 96 164 108M98 118Q130 112 170 122M104 134Q130 130 160 136"/>`;
      s += bLegs([90, 118], 136, 181, 12, F, true);
      s += `<path ${o(D)} d="M104 70L128 52L120 82Z"/><path ${o(F)} d="M70 72L44 54L60 84Z"/>`;
      s +=
        `<path ${o(F)} d="M52 84Q56 58 88 58Q120 60 122 86L114 110Q102 124 82 124Q62 122 56 110Z"/>` +
        shadeR('M114 110Q122 92 120 72Q126 90 118 108Z');
      s += `<path ${o(D)} d="M76 60L82 50L88 58L94 48L98 60Z"/>`;
      s += `<path ${o(F)} d="M66 92Q80 86 96 92L95 112L65 112Z"/>`;
      s += `<ellipse ${o('#c49a8c')} cx="80" cy="112" rx="13.5" ry="9"/><ellipse fill="${INK}" cx="75" cy="112" rx="2.2" ry="3.2"/><ellipse fill="${INK}" cx="85" cy="112" rx="2.2" ry="3.2"/>`;
      s += `<path ${ln(INK, 0.8, 1.6)} d="M70 123Q80 127 90 123"/>`;
      const tusk = (x, sx, sz) =>
        `<path fill="#f2ead6" stroke="${INK}" stroke-width="1.6" stroke-linejoin="round" ${NS} d="M${x} ${118}Q${x - sx * 10 * sz} ${112} ${x - sx * 8 * sz} ${118 - 16 * sz}Q${x - sx * 4 * sz} ${110} ${x + sx * 4} ${114}Z"/>`;
      s += B.young ? tusk(68, 1, 0.45) + tusk(92, -1, 0.45) : tusk(68, 1, 1) + tusk(92, -1, 1);
      s += bEye(68, 82, 0.82, 1, B, '#a34a2a', true) + bEye(99, 80, 0.75, -1, B, '#a34a2a', false);
    }
    return s + '</g></svg>';
  }
  const BEASTS = {
    wolf: {
      label: 'Wilk',
      furs: ['#8f8a80', '#6e6a64', '#a8a092', '#4a4744', '#8a6f55'],
      bellies: ['#d8d0c0', '#c9bfae'],
      names: [
        ['Szary', 0.95],
        ['Basior', 1.1, 'n'],
        ['Wadera', 0.9, 'f'],
        ['Siwy', 1],
        ['Czarny', 1],
      ],
    },
    bear: {
      label: 'Niedźwiedź',
      furs: ['#6b4a2e', '#5a3d26', '#7a5a3a', '#4a3324'],
      bellies: ['#b88a5a', '#a9804f'],
      names: [
        ['Bury', 1.12],
        ['Kudłacz', 1.15, 'n'],
        ['Niedźwiedzica', 1.05, 'f'],
        ['Stary', 1.2],
      ],
    },
    boar: {
      label: 'Dzik',
      furs: ['#4f4238', '#5c4c3e', '#3f352e', '#6a5646'],
      bellies: ['#8a7462'],
      names: [
        ['Odyniec', 1.05, 'n'],
        ['Locha', 0.95, 'f'],
        ['Warchlak', 0.72, 'n'],
        ['Kudłaty', 1],
      ],
    },
  };
  function beastRoll(kind, seed) {
    const r = rng(seed),
      K = BEASTS[kind],
      [nm, sz, kindN] = pick(r, K.names);
    let fur = pick(r, K.furs);
    if (nm === 'Czarny') fur = '#3a3836';
    if (nm === 'Siwy') fur = '#b4ad9f';
    const B = {
      kind,
      fur,
      belly: pick(r, K.bellies),
      size: sz * range(r, 0.94, 1.04),
      angry: r() < 0.6,
      scar: r() < 0.25,
      torn: r() < 0.25,
      eye: r() < 0.1 ? 'blind' : 'ok',
      young: nm === 'Warchlak',
    };
    const f = kindN === 'f';
    B.name =
      (kindN ? nm : K.label + ' ' + nm) +
      (B.eye === 'blind' ? (f ? ' Ślepa' : ' Ślepy') : '') +
      (B.scar && !B.young && r() < 0.5 ? (f ? ' Pokiereszowana' : ' Pokiereszowany') : '');
    return B;
  }
  // ======== Integracja z grą (v39) ========
  const hash = (s) => {
    let h = 2166136261;
    for (const ch of String(s)) {
      h ^= ch.charCodeAt(0);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  };
  // Typ przeciwnika (nazwa z TYPES) → rodzaj rysunku i broń.
  const TYPE39 = {
    'Leśny napastnik': { weapon: 'club' },
    Oskrzydlający: { weapon: 'short' },
    Włócznik: { weapon: 'spear' },
    'Zbójca kościelny': { weapon: 'mace' },
    'Wygłodniały wilk': { beast: 'wolf' },
    'Brunon Żelazny': { hero: 'brunon' },
  };
  const cache = new Map();
  function strip(svg) {
    return svg.replace(/ role="img" aria-label="[^"]*"/, ' aria-hidden="true"');
  }
  // Ekwipunek bohatera (S.p.eq, model v40) → klucze rysunku.
  function heroLook(noWeapon, eqOverride) {
    const q = eqOverride || (typeof S !== 'undefined' && S && S.p && S.p.eq) || {},
      G = HEROES.giermek;
    const b = (slot, def) => (q[slot] && q[slot].base ? q[slot].base : def);
    const eq = {
      helm: b('helm', 'none'),
      armor: b('armor', 'shirt'),
      pants: b('pants', 'linen'),
      boots: b('boots', 'lapcie'),
      weapon: noWeapon ? 'none' : b('weapon', 'none'),
      left: noWeapon ? 'none' : b('left', 'none'),
    };
    if (q.armor && q.armor.col) eq.col = q.armor.col;
    let C = G;
    if (q.left && q.left.look === 'dobromir') {
      const D = HEROES.dobromir.look;
      C = { ...G, look: { ...G.look, herald: D.herald, herald2: D.herald2 } };
    }
    return { C, eq };
  }
  function heroEq(noWeapon) {
    return heroLook(noWeapon).eq;
  }
  function personOf(e) {
    const t = typeof TYPES !== 'undefined' && TYPES[e.type],
      m = (t && (TYPE39[t.name] || (t.beast && { beast: t.beast }))) || { weapon: 'club' };
    if (m.beast) return { beast: { ...beastRoll(m.beast, hash(e.id)), ...(e.bestia || {}) } };
    if (m.hero) {
      const H = HEROES[m.hero];
      return { C: H, eq: { ...H.eq } };
    }
    const B = bandit(hash(e.id)),
      eq = { ...B.eq, weapon: e.bron || m.weapon, left: 'none' };
    return { C: B, eq };
  }
  // mode: 'full' (cała postać z bronią), 'bare' (cała bez broni), 'portrait' (popiersie bez broni), 'face'
  function svgFor(ent, mode) {
    const isHero = ent === 'hero';
    if (mode === 'face')
      return svgFor(ent, 'portrait').replace(/viewBox="[^"]*"/, 'viewBox="62 32 76 76"');
    let H = isHero ? heroLook(mode !== 'full') : null;
    // W prologu prowadzisz Dobromira: rysuj jego, z jego ekwipunkiem.
    if (
      isHero &&
      typeof asMaster === 'function' &&
      asMaster() &&
      typeof S !== 'undefined' &&
      S.master
    ) {
      const D = HEROES.dobromir,
        q = S.master.eq || {},
        nw = mode !== 'full';
      H = {
        C: D,
        eq: {
          ...D.eq,
          helm: q.helm ? q.helm.base : 'none',
          armor: q.armor ? q.armor.base : D.eq.armor,
          weapon: nw ? 'none' : q.weapon ? q.weapon.base : 'none',
          left: nw ? 'none' : q.left ? q.left.base : 'none',
        },
      };
    }
    const key =
      (isHero
        ? 'hero:' +
          JSON.stringify(H.eq) +
          (H.C === HEROES.dobromir ? 'D' : H.C !== HEROES.giermek ? 'd' : '')
        : 'e:' + ent.id) +
      ':' +
      mode;
    if (cache.has(key)) return cache.get(key);
    let out;
    if (isHero) out = figure(H.C, H.eq, mode === 'portrait' ? 'portrait' : undefined);
    else {
      const P = personOf(ent);
      if (P.beast) out = beast(P.beast);
      else {
        const eq = mode !== 'full' ? { ...P.eq, weapon: 'none', left: 'none' } : P.eq;
        out = figure(P.C, eq, mode === 'portrait' ? 'portrait' : undefined);
      }
    }
    out = strip(out);
    cache.set(key, out);
    return out;
  }
  // Portret mówcy w rozmowach (typ z say()).
  function speaker(type, name) {
    const nm = String(name || '');
    const k = 'sp:' + type + ':' + nm;
    if (cache.has(k)) return cache.get(k);
    let C = null,
      eq = null;
    if (type === -1) return svgFor('hero', 'face');
    // v48: postacie z imienia (NAMED, uzupełnia postacie-v48.js): kadr twarzy liczony z popiersia, więc niższe postacie się nie ucinają
    const f0 = nm.split(/[ ,]/)[0];
    if (NAMED[f0] && HEROES[NAMED[f0]]) {
      const H = HEROES[NAMED[f0]],
        svg = strip(figure(H, { ...H.eq, weapon: 'none', left: 'none' }, 'portrait')),
        m = svg.match(/viewBox="([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)"/);
      const out = m
        ? svg.replace(
            m[0],
            `viewBox="${(+m[1] + m[3] * 0.16).toFixed(1)} ${(+m[2] + m[3] * 0.04).toFixed(1)} ${(m[3] * 0.68).toFixed(1)} ${(m[3] * 0.68).toFixed(1)}"`,
          )
        : svg;
      cache.set(k, out);
      return out;
    }
    if (type === 10 || /Dobromir/.test(nm)) C = HEROES.dobromir;
    else if (type === 5 || /Brunon/.test(nm)) C = HEROES.brunon;
    else if (type === 8 || /Mateusz|Ksiądz/.test(nm)) C = HEROES.mateusz;
    else if (type === 9 || /Kupiec|Woźnica/.test(nm)) C = HEROES.kupiec;
    else if (GIRLS[nm.split(/[ ,]/)[0]]) C = HEROES[GIRLS[nm.split(/[ ,]/)[0]]];
    else if (/a\b|a,/.test(nm.split(/[ ,]/)[0] + ' ') && !/Kuba|Barnaba/.test(nm)) C = HEROES.jagna;
    else if (type === 6 || /Strażnik/.test(nm)) {
      const B = bandit(hash(nm));
      C = B;
      eq = { ...B.eq, helm: 'nasal', weapon: 'none', left: 'none' };
    } else C = HEROES.rolnik;
    eq = eq || { ...C.eq, weapon: 'none', left: 'none' };
    const out = strip(figure(C, eq, 'portrait')).replace(
      /viewBox="[^"]*"/,
      'viewBox="62 32 76 76"',
    );
    cache.set(k, out);
    return out;
  }
  // Dopasowanie kadru ikony do rysunku (getBBox w ukrytym SVG).
  let fitHost = null;
  function tight(inner, pad, sq, minS) {
    if (!fitHost) {
      fitHost = document.createElement('div');
      fitHost.setAttribute('aria-hidden', 'true');
      fitHost.style.cssText =
        'position:absolute;left:-9999px;top:0;width:10px;height:10px;overflow:hidden;visibility:hidden';
      document.body.append(fitHost);
    }
    fitHost.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200"><g>${inner}</g></svg>`;
    let bb;
    try {
      bb = fitHost.querySelector('svg>g').getBBox();
    } catch (e) {
      bb = { x: 0, y: 0, width: 100, height: 100 };
    }
    let x = bb.x - pad,
      y = bb.y - pad,
      w = bb.width + 2 * pad,
      h = bb.height + 2 * pad;
    if (sq) {
      const s = Math.max(w, h, minS || 0);
      x -= (s - w) / 2;
      y -= (s - h) / 2;
      w = h = s;
    }
    fitHost.innerHTML = '';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}" aria-hidden="true" preserveAspectRatio="xMidYMid meet">${inner}</svg>`;
  }
  const RINGS = {
    copper: ['#b87333', null],
    amber: ['#b8892f', '#d98a1f'],
    sapphire: ['#c9ccd0', '#3f6fb8'],
    gold: ['#d9b55a', '#b8402f'],
  };
  const BELTS = {
    rope: ['#b79b5e', '#8a6a3a', 2],
    leather: ['#7a4d2a', '#d9b55a', 3],
    soldier: ['#4f3420', '#c9a24a', 4],
  };
  function ringSVG(b) {
    const [band, gem] = RINGS[b] || RINGS.copper;
    return (
      `<circle cx="24" cy="29" r="11" fill="none" stroke="${band}" stroke-width="5"/><circle cx="24" cy="29" r="11" fill="none" stroke="#2a1d12" stroke-width="1.2"/><circle cx="24" cy="29" r="13.6" fill="none" stroke="#2a1d12" stroke-width="1.2"/><circle cx="24" cy="29" r="8.4" fill="none" stroke="#2a1d12" stroke-width="1.2"/>` +
      (gem
        ? `<path d="M19 15l5-6 5 6-5 4z" fill="${gem}" stroke="#2a1d12" stroke-width="1.6" stroke-linejoin="round"/>`
        : '')
    );
  }
  function beltSVG(b, wide) {
    const [c, buckle, n] = BELTS[b] || BELTS.rope;
    const W = wide ? 96 : 44,
      x0 = wide ? 2 : 2;
    let s = `<path d="M${x0} 20h${W}v9H${x0}z" fill="${c}" stroke="#2a1d12" stroke-width="2" stroke-linejoin="round"/><rect x="${x0 + W / 2 - 6}" y="17" width="12" height="15" rx="2" fill="${buckle}" stroke="#2a1d12" stroke-width="2"/><rect x="${x0 + W / 2 - 3}" y="20" width="6" height="9" fill="${c}" stroke="#2a1d12" stroke-width="1.5"/>`;
    if (wide)
      for (let i = 0; i < n; i++) {
        const x = x0 + 10 + i * ((W - 20) / Math.max(1, n - 1)) - (n === 1 ? 0 : 0);
        s += `<path d="M${x - 3} 29v6l-1.5 2.5h9L${x + 4.5} 35v-6z" fill="#a88a5f" stroke="#2a1d12" stroke-width="1.3"/>`;
      }
    return s;
  }
  const POTC = { hp: '#c0473b', sta: '#d3a23a', power: '#3f6fb8' };
  function potionSVG(k) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="4 1 40 44" aria-hidden="true"><path d="M19 6h10v4h-1v7c6 2 10 7 10 13 0 8-6 13-14 13S10 38 10 30c0-6 4-11 10-13v-7h-1z" fill="#d9e3e6" stroke="#2a1d12" stroke-width="2" stroke-linejoin="round"/><path d="M12.6 28c1-.6 3-1 5-.4 3 1 5 1 8 0 3-1 6-.8 9.8.4.4 7-4.8 13-11.4 13S12 37 12.6 28z" fill="${POTC[k] || POTC.hp}"/><path d="M15 32c1 3 3 5 6 6" stroke="#fff" stroke-opacity=".6" stroke-width="2" fill="none" stroke-linecap="round"/><rect x="18" y="3" width="12" height="5" rx="1.5" fill="#8a5a33" stroke="#2a1d12" stroke-width="2"/></svg>`;
  }
  const MISC = {
    ration:
      '<path d="M7 30c0-8 8-14 17-14s17 6 17 14c0 4-3 6-6 6H13c-3 0-6-2-6-6z" fill="#c9924a"/><path d="M16 21l3 6M24 19v7M32 21l-3 6" stroke-width="1.8"/>',
    fruit:
      '<path d="M24 16c-4-3-14-2-14 9 0 9 6 15 10 15 2 0 3-1 4-1s2 1 4 1c4 0 10-6 10-15 0-11-10-12-14-9z" fill="#b8402f"/><path d="M24 16c0-4 1-7 4-9"/><path d="M26 11c4-3 8-2 9 0-3 2-6 2-9 0z" fill="#5f8a3a"/><path d="M15 23c1-2 3-3 5-3" stroke="#fff" stroke-opacity=".7"/>',
    veggie:
      '<path d="M14 18c4-6 16-6 20 0 3 5 1 13-4 18-3 3-9 3-12 0-5-5-7-13-4-18z" fill="#d98a2f"/><path d="M24 14c-2-4-6-6-9-6 1 4 4 6 9 6zM24 14c2-4 6-6 9-6-1 4-4 6-9 6zM24 14V7" fill="#5f8a3a"/><path d="M18 24h5M20 30h6" stroke-opacity=".5"/>',
    meat: '<path d="M14 30c-6-6-3-18 8-20 9-2 16 6 14 14-2 7-10 10-16 9z" fill="#b5523e"/><path d="M18 31l-8 8" stroke-width="5"/><path d="M18 31l-8 8" stroke="#efe3c6" stroke-width="2.6"/><circle cx="8.5" cy="40.5" r="3" fill="#efe3c6"/><path d="M20 18c4-2 9 0 10 4" stroke="#e8a08e"/>',
    mushroom:
      '<path d="M20 26h8l1 12c0 2-2 3-5 3s-5-1-5-3z" fill="#efe3c6"/><path d="M8 26c0-9 7-16 16-16s16 7 16 16z" fill="#8a5a34"/><circle cx="18" cy="19" r="2" fill="#c9a77a" stroke="none"/><circle cx="29" cy="17" r="1.6" fill="#c9a77a" stroke="none"/>',
    bow: '<path d="M14 6c14 6 14 30 0 36" fill="none" stroke="#8a5f3a" stroke-width="4"/><path d="M14 6c14 6 14 30 0 36"/><path d="M14 6v36" stroke="#efe3c6" stroke-width="1.2"/><path d="M10 24h26M30 20l6 4-6 4" stroke="#4a3322"/>',
    skin: '<path d="M10 12c4 2 8 0 14 0s10 2 14 0c-2 6 0 10 0 14s-2 8 0 14c-4-2-8 0-14 0s-10-2-14 0c2-6 0-10 0-14s2-8 0-14z" fill="#a8784c"/><path d="M16 20c4 2 12 2 16 0M17 30c4-2 10-2 14 0" stroke="#7a5230"/>',
    chalice:
      '<path d="M13 8h22c0 12-4 18-11 18S13 20 13 8z" fill="#d9b55a"/><path d="M24 26v8"/><path d="M15 40c0-4 4-6 9-6s9 2 9 6z" fill="#d9b55a"/><circle cx="24" cy="15" r="2.5" fill="#b8402f"/>',
    book: '<path d="M10 8h24a4 4 0 0 1 4 4v28H14a4 4 0 0 1-4-4z" fill="#7b3a2c"/><path d="M14 40a4 4 0 0 1-4-4 4 4 0 0 1 4-4h24" fill="#efe3c6"/><path d="M18 14h14v10H18z" stroke="#d9b55a"/><path d="M25 16v6M22 19h6" stroke="#d9b55a"/>',
    sack: '<path d="M14 18c-6 5-8 12-6 18 2 5 8 7 16 7s14-2 16-7c2-6 0-13-6-18z" fill="#a8844f"/><path d="M15 18c2-3 16-3 18 0l-3 3H18z" fill="#8a6a3a"/><path d="M17 12c3 2 11 2 14 0l-3 6H20z" fill="#a8844f"/><path d="M18 19c4 1 8 1 12 0" stroke="#5a3d24"/><path d="M14 30c3 2 6 2 9 1" stroke-opacity=".35"/>',
    juki: '<path d="M6 14h36v6H6z" fill="#6b4426"/><path d="M7 20h14v18H7zM27 20h14v18H27z" fill="#9a7346"/><path d="M7 26h14M27 26h14"/><circle cx="14" cy="31" r="1.8" fill="#d9b55a"/><circle cx="34" cy="31" r="1.8" fill="#d9b55a"/>',
    coin: '<circle cx="24" cy="24" r="14" fill="#d9b55a"/><circle cx="24" cy="24" r="10" fill="none" stroke="#8a5d0c" stroke-width="1.6"/><path d="M24 17v14M20 20h7a3 3 0 0 1 0 6h-6a3 3 0 0 0 0 6h7" stroke="#8a5d0c" stroke-width="1.8"/>',
  };
  // v44: tymczasowe ikony potraw na drogę (przyciemnione surowce) do czasu projektu w artefakcie.
  MISC.roast = MISC.meat.replace('#b5523e', '#7a3a22');
  MISC.dshroom = MISC.mushroom.replace('#8a5a34', '#5e3d22').replace('#efe3c6', '#c9b48a');
  MISC.dfruit = MISC.fruit.replace('#b8402f', '#7a3a2a');
  function miscSVG(k) {
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="2 2 44 44" aria-hidden="true"><g fill="none" stroke="#2a1d12" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${MISC[k] || MISC.sack}</g></svg>`;
  }
  // Ikona przedmiotu: ten sam rysunek co na postaci. it: przedmiot v40 albo nazwa slotu (pusty slot).
  // mode: 'tile' (kwadrat, broń ukośnie) albo 'slot' (broń pionowo, dopasowana do ramki).
  function itemSVG(it, mode = 'tile') {
    if (typeof it === 'string')
      it = {
        slot: it,
        base: {
          weapon: 'sword',
          left: 'round',
          helm: 'cap',
          armor: 'tunic',
          pants: 'worn',
          boots: 'shoes',
          belt: 'rope',
          ring: 'copper',
        }[it],
      };
    if (!it) return '';
    if (it.kind === 'potion') return potionSVG(it.potion);
    if (it.kind === 'food') return miscSVG(it.food);
    if (it.kind === 'quest') return miscSVG(MISC[it.questId] ? it.questId : 'book');
    if (it.kind === 'gold') return miscSVG('coin');
    if (it.uniq && MISC['u_' + it.uniq]) return miscSVG('u_' + it.uniq); // v48: własne ikony przedmiotów unikatowych
    const key =
      'it:' + mode + ':' + it.slot + ':' + it.base + ':' + (it.look || '') + ':' + (it.col || '');
    if (cache.has(key)) return cache.get(key);
    const G = HEROES.giermek,
      base = {
        helm: 'none',
        armor: 'tunic',
        pants: 'worn',
        weapon: 'none',
        left: 'none',
        boots: 'shoes',
      };
    const fromFig = (svg, pad) => {
      const m = svg.match(/^<svg[^>]*>([\s\S]*)<\/svg>$/);
      return tight(m[1], pad, true);
    };
    let out = '';
    const s = it.slot,
      b = it.base;
    if (s === 'weapon')
      out =
        mode === 'slot'
          ? tight(weapon(b), 6, false)
          : tight(
              `<g transform="rotate(${['maul', 'great', 'spear', 'staff'].includes(b) ? 32 : 40})">${weapon(b)}</g>`,
              7,
              true,
            );
    else if (s === 'left') {
      const look =
        it.look === 'dobromir'
          ? {
              ...G.look,
              herald: HEROES.dobromir.look.herald,
              herald2: HEROES.dobromir.look.herald2,
            }
          : G.look;
      out = tight(shield(b, look), 5, true);
    } else if (s === 'helm') out = tight(helm({ ...base, helm: b }), 5, true);
    else if (s === 'armor')
      out = fromFig(
        figure(G, { ...base, armor: b, _only: 'armor', ...(it.col ? { col: it.col } : {}) }),
        6,
      );
    else if (s === 'pants') out = fromFig(figure(G, { ...base, pants: b, _only: 'pants' }), 6);
    else if (s === 'boots') out = fromFig(figure(G, { ...base, boots: b, _only: 'boots' }), 6);
    else if (s === 'belt')
      out =
        mode === 'slot'
          ? `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 12 100 30" aria-hidden="true">${beltSVG(b, true)}</svg>`
          : `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 6 48 36" aria-hidden="true">${beltSVG(b, false)}</svg>`;
    else if (s === 'ring')
      out = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="6 5 36 38" aria-hidden="true">${ringSVG(b)}</svg>`;
    cache.set(key, out);
    return out;
  }
  const flush = () => {
    for (const k of [...cache.keys()]) if (k.startsWith('hero:')) cache.delete(k);
  };
  const NAMED = {};
  window.Chars39 = {
    NAMED,
    MISC,
    svgFor,
    itemSVG,
    potionSVG,
    miscSVG,
    speaker,
    heroLook,
    flush,
    HEROES,
    BUST3,
    figure,
    weapon,
    shield,
    helm,
    bandit,
    beast,
    beastRoll,
  };

  console.log('[chars-v39] załadowany — postacie SVG.');
})();
