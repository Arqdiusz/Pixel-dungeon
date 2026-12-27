/* bieglosc-v95.js — biegłość broni: im dłużej walczysz jednym rodzajem broni, tym lepiej nim władasz.
 * Projekt: design/UMIEJETNOSCI.md, sekcja 5 (liczby z design/EQ-GIERMEK.md, sekcja 4). Tylko giermek, Dobromir jej nie ma.
 * Punkty: cios, który trafił +1, parowanie +2, najwyżej LIMIT z jednej walki. Liczy się broń, którą giermek trzyma.
 * Poziom 1–5: +2% parowania za każdy, na 2. i 4. Mocny cios tańszy o 1 STA, na 5. riposta (zwykły cios pieszo po parowaniu za 0 STA).
 * Stan: S.p.bieg95 = { rodzina: punkty } (brak pola = zera), S.combat.bieg95 = punkty z tej walki.
 * Wołają go: attack, applyEnemyStrike, parryChance, attackCost (combat.js). Pokazuje umiejetnosci-v95.js. */
(() => {
  'use strict';
  const PROGI = [0, 20, 60, 120, 200, 300]; // indeks = poziom
  const MAX = PROGI.length - 1, LIMIT = 12, PAROWANIE = 2;
  const RODZINY = [
    { id: 'krotka', nazwa: 'Broń krótka', bronie: 'puginał, kord, krótki miecz', base: ['dagger', 'short'] },
    { id: 'miecze', nazwa: 'Miecze', bronie: 'miecz rycerski i dwuręczny', base: ['sword', 'great', 'sword_d'] },
    { id: 'topory', nazwa: 'Topory', bronie: 'siekiera, topór bojowy', base: ['hatchet', 'axe'] },
    { id: 'obuchy', nazwa: 'Broń obuchowa', bronie: 'pałka, buzdygan, młot', base: ['club', 'mace', 'hammer', 'maul', 'mace_g'] },
    { id: 'drzewce', nazwa: 'Broń drzewcowa', bronie: 'kij, włócznia', base: ['staff', 'spear'] }
  ];
  const rodzina = (it) => (it && RODZINY.find((r) => r.base.includes(it.base))) || null;
  const pkt = (id) => (S.p.bieg95 && S.p.bieg95[id]) || 0;
  const poziomZa = (p) => { let l = 0; while (l < MAX && p >= PROGI[l + 1]) l++; return l; };
  const poziom = (id) => poziomZa(pkt(id));
  const wReku = (a = hero()) => (a && a === S.p && a.eq ? rodzina(a.eq.weapon) : null);
  const poziomBroni = (a) => { const r = wReku(a); return r ? poziom(r.id) : 0; };

  const parowanie = (a = hero()) => PAROWANIE * poziomBroni(a);
  const taniej = (a = hero()) => Math.floor(poziomBroni(a) / 2);
  const riposta = (a = hero()) => !!(a.counter && !a.mounted && poziomBroni(a) >= MAX);

  function punkty(ile) {
    const r = !asMaster() && fighting() && wReku(S.p);
    if (!r) return;
    const n = Math.min(ile, LIMIT - (S.combat.bieg95 || 0));
    if (n <= 0) return;
    const przed = poziom(r.id);
    S.combat.bieg95 = (S.combat.bieg95 || 0) + n;
    (S.p.bieg95 = S.p.bieg95 || {})[r.id] = pkt(r.id) + n;
    const po = poziom(r.id);
    if (po > przed) {
      log(r.nazwa + ': biegłość na poziomie ' + po + '. ' + opis(po), 'heal');
      window.Umiej95?.awans(r.id);
    }
  }
  const NOWOSC = ['', 'Parowanie +2%.', 'Parowanie +4%, Mocny cios tańszy o 1 STA.', 'Parowanie +6%, Mocny cios tańszy o 1 STA.', 'Parowanie +8%, Mocny cios tańszy o 2 STA.', 'Parowanie +10%, Mocny cios tańszy o 2 STA. Riposta: zwykły cios pieszo zaraz po parowaniu nic nie kosztuje.'];
  const opis = (l) => NOWOSC[l];

  window.Bieglosc95 = { PROGI, MAX, LIMIT, RODZINY, rodzina, pkt, poziom, poziomZa, wReku, parowanie, taniej, riposta, punkty, opis };
})();
