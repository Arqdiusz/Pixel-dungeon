/* gra-v48.js — postacie z gry w wersji z gry (assets/js/postacie-v48.js na main, 10.12): Bogna, Jagna (córka Bogny), Stach, Olek, Jakub Bednarz.
 * Kopia funkcji heroes() bez zmian; kolory ze zmiennych --pg-… (proj.css). Edytor dodaje je do listy postaci jako „z gry”. */
(() => {
  'use strict';
  const K = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const C39 = window.Chars39; if (!C39) return;
  const H = C39.HEROES;
  const FEMB = { ct: 100, hy: 172, wy: .44, hipHigh: true, lw: 13, arm: 12.5, fr: 8.6, hs: .97, nk: 5, h: .95, fem: true, v2: true, sw: 30, w: 18, belly: 0 };
  const NONE = { helm: 'none', pants: 'leather', weapon: 'none', left: 'none', boots: 'shoes' };
  const man = (name, body, face, look, eq) => ({ name, body, face: { ears: 1, extras: [], ...face }, look: { beard: null, herald: H.rolnik.look.herald, herald2: H.rolnik.look.herald2, ...look }, eq: { ...NONE, pants: 'worn', boots: 'lapcie', ...eq } });
  function heroes() {
    H.bogna = {
      name: 'Bogna, gospodyni łaźni',
      body: { ...FEMB, sh: 31, ch: 33, wa: 19, hp: 37, bsz: .85, btpl: 'kule', lw: 15, arm: 14, fr: 9.6, h: 1, hs: .95 },
      face: { hw: 16.4, hh: 20.6, jaw: .6, eyes: 'mruz', mruz: .75, eyeCol: K('--pg-rod-oczy'), brow: -.1, browShape: 'arch', browW: 1.6, mouth: 'lips', lipCol: K('--pg-usta'), nose: 'n_greek', ears: .95, extras: ['kurze', 'cheekbones'], fem: true },
      look: { skin: K('--pg-bogna-skora'), hair: K('--pg-bogna-wlosy'), style: 'bun', beard: null },
      eq: { ...NONE, helm: 'kerchief', kerch: K('--pg-len'), armor: 'dress', col: K('--pg-bogna-a-suknia'), bodice: K('--pg-bogna-a-gorset'), sash: K('--pg-bogna-a-pas'), apron: true, apronCol: K('--pg-len'), keys: K('--pg-zelazo') }
    };
    H.jagna48 = {
      name: 'Jagna, córka Bogny',
      body: { ...FEMB, sh: 26, ch: 25.5, wa: 15, hp: 28.5, bsz: .55, btpl: 'zlaczone', lw: 12, arm: 11.5, fr: 8.2, h: .92, hs: .99 },
      face: { hw: 15.2, hh: 19.6, jaw: 0, eyes: 'mruz', mruz: .45, eyeCol: K('--pg-rod-oczy'), brow: 0, browShape: 'arch', browW: 1.3, mouth: 'lipsSmile', lipCol: K('--pg-usta2'), nose: 'n_greek', ears: .9, extras: ['blush'], fem: true },
      look: { skin: K('--pg-jagna-skora'), hair: K('--pg-jagna-b-wlosy'), style: 'wavy', beard: null },
      eq: { ...NONE, armor: 'dress', col: K('--pg-jagna-b-suknia'), bodice: K('--pg-jagna-b-gorset'), sash: K('--pg-jagna-b-pas') }
    };
    H.stach = man('Stach, rolnik', { sw: 48, w: 27, belly: 8, ct: 96, hy: 196, lw: 18, arm: 22, fr: 12, hs: .92, nk: 3, h: .99 },
      { hw: 18, hh: 21, jaw: 3, eyes: 'round', brow: -.2, mouth: 'flat', nose: 'n_broad', ears: 1.15, extras: ['wrinkles'] },
      { skin: K('--pg-chlop-skora'), hair: K('--pg-stach-a-wlosy'), style: 'messy', beard: 'full' },
      { helm: 'straw', armor: 'farmer', col: K('--pg-stach-a-odzienie'), weapon: 'pitchfork' });
    H.olek = man('Olek', { sw: 30, w: 16, belly: 0, ct: 100, hy: 196, lw: 12, arm: 13, fr: 9, hs: 1, nk: 5, h: .86 },
      { hw: 15, hh: 20, jaw: 0, eyes: 'wide', brow: .6, mouth: 'frown', nose: 'n_snub', ears: 1.15, extras: ['freckles', 'cheekbones'] },
      { skin: K('--pg-olek-skora'), hair: K('--pg-olek-a-wlosy'), style: 'messy' },
      { armor: 'tunic', col: K('--pg-olek-a-odzienie') });
    H.jakub = man('Jakub Bednarz', { sw: 44, w: 25, belly: 10, ct: 96, hy: 196, lw: 17, arm: 21, fr: 12, hs: .93, nk: 3, h: 1 },
      { hw: 17.5, hh: 21, jaw: 3, eyes: 'round', brow: .1, mouth: 'smile', nose: 'n_broad', extras: [] },
      { skin: K('--pg-chlop-skora2'), hair: K('--pg-jakub-a-wlosy'), style: 'short', beard: 'full' },
      { armor: 'farmer', col: K('--pg-jakub-a-odzienie'), apronCol: K('--pg-skorzany'), weapon: 'hammer' });
    Object.assign(C39.NAMED=C39.NAMED||{}, { Bogna: 'bogna', Jagna: 'jagna48', Stach: 'stach', Olek: 'olek', Jakub: 'jakub' });
  }
  heroes();
})();
