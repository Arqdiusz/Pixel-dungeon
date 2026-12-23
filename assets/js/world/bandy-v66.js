'use strict';
/* bandy-v66.js — wędrowne bandy (Zbóje z Kruczego Jaru), wilki i niedźwiedź w krainach
 * (v66.0, design/MISJE-WSI.md, sekcja 12.1 i design/wrogowie/BANDA-LESNA.md).
 * Przy wejściu do krainy, najwyżej raz na dobę gry na krainę, losuje się, czy ktoś się po niej kręci.
 * Kto nie został pokonany, odchodzi po dwóch dniach. Grupa staje daleko od bohatera i wyjść, więc można ją ominąć.
 * Stan: S.bandy66 = { kraina: { dzien, ids } }. Wieś, młyn i strażnica są bezpieczne. */
(() => {
  /* Nowe typy wrogów. Kolejność jest zapisana w stanie gry (enemy.type), więc nowe dopisuj tylko na końcu.
   * graf: karta i portret (tabela POSTAC w grafiki-v61.js), ludzik: postać na mapie (L w ludziki-v63.js),
   * wzór: design/wrogowie/BANDA-LESNA.md, opis: podpowiedź ciosu, lup: jak LOOT w items-v40.js. */
  const nowy = (t) => TYPES.push({ range: 1, color: '#7a5a3a', ...t }) - 1;
  const NIEDZWIEDZ = nowy({
    name: 'Niedźwiedź', level: 3, hp: 34, sta: 30, cost: 9, d: [4, 7], color: '#6e4526', beast: 'bear', special: 'Cios łapą', opis: 'Staje na tylnych łapach i spada całym ciężarem.',
    lup: { gold: [0, 0], gear: 0, pool: [], potion: 0, food: ['meat', 100, 4], mat: [['skora', 100, 3]] },
  });
  const lup = (gold, gear, pool, mat, food = ['roast', 20]) => ({ gold, gear, pool, potion: 20, food, mat });
  /* Zbóje z Kruczego Jaru: dziesięć typów. cena = ile typ „waży” przy składaniu bandy. */
  const JAR = [
    { cena: 1, name: 'Wyrostek', level: 1, hp: 9, sta: 20, cost: 5, d: [1, 3], graf: 'zboj_wyrostek', ludzik: 'jar_wyrostek', special: 'Dźgnięcie', opis: 'Zamyka oczy i dźga nożem przed siebie.',
      lup: lup([1, 3], 30, ['weapon:dagger', 'helm:hood', 'pants:worn', 'boots:lapcie'], [['plotno', 50, 1]]) },
    { cena: 1, name: 'Przybłęda', level: 1, hp: 11, sta: 18, cost: 6, d: [1, 3], graf: 'zboj_przybleda', ludzik: 'jar_przybleda', special: 'Zamach kijem', opis: 'Kręci kijem nad głową, żeby dodać mu pędu.',
      lup: lup([1, 3], 30, ['weapon:staff', 'helm:cap', 'armor:shirt', 'boots:lapcie'], [['plotno', 60, 1]]) },
    { cena: 1, name: 'Procarz', level: 1, hp: 8, sta: 22, cost: 6, d: [1, 2], range: 3, graf: 'zboj_procarz', ludzik: 'jar_procarz', special: 'Kamień w skroń', opis: 'Mierzy dłużej i celuje w głowę.',
      lup: lup([1, 4], 25, ['weapon:dagger', 'helm:cap', 'belt:leather', 'boots:shoes'], [['skora', 45, 1]]) },
    { cena: 2, name: 'Złodziejka', level: 2, hp: 13, sta: 26, cost: 5, d: [2, 4], graf: 'zboj_zlodziejka', ludzik: 'jar_zlodziejka', special: 'Cięcie z doskoku', opis: 'Wpada, tnie i już jej nie ma.',
      lup: lup([4, 9], 40, ['weapon:short', 'helm:hood', 'armor:tunic', 'boots:shoes'], [['plotno', 50, 1], ['mosiadz', 12, 1]], ['ration', 20]) },
    { cena: 2, name: 'Drwal', level: 2, hp: 17, sta: 24, cost: 7, d: [2, 5], graf: 'zboj_drwal', ludzik: 'jar_drwal', special: 'Rąbnięcie', opis: 'Bierze zamach jak na suchy pień.',
      lup: lup([2, 5], 45, ['weapon:hatchet', 'armor:shirt', 'pants:linen', 'boots:boots'], [['zelazo', 35, 1], ['plotno', 30, 1]]) },
    { cena: 2, name: 'Młocarz', level: 2, hp: 15, sta: 24, cost: 7, d: [1, 5], graf: 'zboj_mlocarz', ludzik: 'jar_mlocarz', special: 'Młócka', opis: 'Bije cepem raz za razem, jak w snop.',
      lup: lup([2, 4], 35, ['weapon:club', 'armor:tunic', 'pants:worn', 'helm:cap'], [['plotno', 60, 2]]) },
    { cena: 3, name: 'Osiłek', level: 2, hp: 22, sta: 24, cost: 8, d: [2, 5], pancerz: 0.1, graf: 'zboj_osilek', ludzik: 'jar_osilek', special: 'Taranowanie', opis: 'Zasłania się pokrywą od beczki i napiera całym ciałem.',
      lup: lup([3, 6], 45, ['weapon:club', 'left:round', 'armor:leather', 'belt:leather'], [['zelazo', 30, 1], ['skora', 30, 1]]) },
    { cena: 3, name: 'Kłusownik', level: 3, hp: 16, sta: 26, cost: 7, d: [2, 5], range: 2, graf: 'zboj_klusownik', ludzik: 'jar_klusownik', special: 'Pchnięcie rohatyną', opis: 'Trzyma na dystans, jak dzika.',
      lup: lup([3, 6], 45, ['weapon:spear', 'boots:fur', 'pants:leather', 'armor:leather'], [['skora', 70, 1]], ['meat', 45]) },
    { cena: 4, name: 'Dezerter', level: 3, hp: 22, sta: 28, cost: 7, d: [3, 5], pancerz: 0.15, graf: 'zboj_dezerter', ludzik: 'jar_dezerter', special: 'Żołnierskie cięcie', opis: 'Tnie krótko i pewnie. Ktoś go tego uczył.',
      lup: lup([5, 9], 55, ['weapon:sword', 'left:kite', 'armor:gambeson', 'belt:soldier', 'helm:nasal'], [['zelazo', 50, 1], ['mosiadz', 25, 1]], ['ration', 40]) },
    { cena: 5, name: 'Herszt', level: 4, hp: 30, sta: 30, cost: 8, d: [3, 6], pancerz: 0.1, graf: 'zboj_herszt', ludzik: 'jar_herszt', special: 'Topór z góry', opis: 'Oburącz, z rozmachem, aż świszczy.',
      lup: lup([9, 16], 80, ['weapon:axe', 'armor:leather', 'boots:riding', 'belt:soldier'], [['zelazo', 60, 2], ['mosiadz', 40, 1]], ['roast', 50]) },
  ].map((t) => ({ ...t, typ: nowy(t) }));
  const HERSZT = JAR[JAR.length - 1];

  /* Skład bandy z Kruczego Jaru: 2–5 osób. Bohater jest sam, więc im więcej ludzi, tym słabsi:
   * suma cen nie przekracza budżetu dla jego poziomu. Herszt chodzi tylko z co najmniej trzema ludźmi. */
  // Dobrane próbnymi walkami: prosty gracz w startowym sprzęcie, bez mikstur i pieszo, wygrywa na 1. i 2. poziomie
  // większość walk. Podnieść razem ze wzrostem statystyk z EXP (MISJE-WSI.md, sekcja 3).
  const BUDZET = [0, 3, 5, 6, 7, 8];
  function bandaZJaru(poziom = S.p.level || 1) {
    const budzet = BUDZET[Math.min(BUDZET.length - 1, Math.max(1, poziom))], typy = [];
    const ile = 2 + Math.floor(Math.random() * (Math.min(5, budzet) - 1));
    let zostalo = budzet;
    if (ile >= 4 && zostalo - HERSZT.cena >= ile - 1 && Math.random() < 0.6) { typy.push(HERSZT); zostalo -= HERSZT.cena; }
    while (typy.length < ile) {
      const miejsca = ile - typy.length - 1; // po jednym punkcie na każdego następnego
      const l = JAR.filter((t) => t !== HERSZT && t.cena <= zostalo - miejsca && typy.filter((x) => x === t).length < 2);
      const t = l[Math.floor(Math.random() * l.length)];
      typy.push(t);
      zostalo -= t.cena;
    }
    return typy.map((t) => t.typ);
  }

  const N = 0, O = 1, WILK = 3;
  const LICZBA = { 2: 'dwóch', 3: 'trzech', 4: 'czterech', 5: 'pięciu' };
  const slady = (typy) => 'W błocie widać świeże ślady ' + LICZBA[typy.length] + ' ludzi. Można ich obejść albo poszukać.';
  const WYCIE = (typy) => 'Z daleka słychać wycie ' + (typy.length > 1 ? 'wilków.' : 'samotnego wilka.');
  // [waga, od poziomu postaci, typy wrogów albo funkcja losująca skład, wiadomość]
  const ZBOJE = [[7, 1, () => bandaZJaru(), slady], [2, 1, [N, O], slady]];
  const WILKI = [[3, 1, [WILK], WYCIE], [2, 2, [WILK, WILK], WYCIE]];
  const MIS = [[2, 2, [NIEDZWIEDZ], () => 'Na korze widać głębokie ślady pazurów. To niedźwiedź. Lepiej patrz, dokąd idziesz.']];
  const KRAINY = {
    forest: { szansa: 65, grupy: [...ZBOJE, ...WILKI, ...MIS] },
    road1: { szansa: 55, grupy: [...ZBOJE, ...WILKI] },
    road3: { szansa: 50, grupy: ZBOJE },
    meadow: { szansa: 40, grupy: WILKI },
  };
  const ODSTEP = 12, OD_WYJSCIA = 7, ZOSTAJA = 2;
  const dzien = () => Math.floor(S.minutes / 1440);

  // Pola, do których da się dojść od bohatera, z odległością w krokach.
  function osiagalne(m) {
    const a = hero(), out = [], byl = new Set([a.x + ',' + a.y]), q = [[a.x, a.y, 0]];
    for (let i = 0; i < q.length; i++) {
      const [x, y, n] = q[i];
      out.push({ x, y, n });
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const k = x + dx + ',' + (y + dy);
        if (byl.has(k) || x + dx < 1 || y + dy < 1 || x + dx > m.w - 2 || y + dy > m.h - 2) continue;
        byl.add(k);
        if (!blocked(x + dx, y + dy, m)) q.push([x + dx, y + dy, n + 1]);
      }
    }
    return out;
  }
  const dal = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
  function wylosuj(grupy) {
    const l = grupy.filter((g) => g[1] <= (S.p.level || 1));
    let r = Math.random() * l.reduce((n, g) => n + g[0], 0);
    return l.find((g) => (r -= g[0]) <= 0) || l[0];
  }
  function postaw(m, typy) {
    const wolne = osiagalne(m).filter((p) => !occupied(p.x, p.y) && !(m.exits || []).some((e) => dal(e, p) < OD_WYJSCIA) && !m.npcs.some((n) => dal(n, p) < 5));
    const srodki = wolne.filter((p) => dal(p, hero()) >= ODSTEP && !m.enemies.some((e) => dal(e, p) < 7));
    if (!srodki.length) return null;
    const s = srodki[Math.floor(Math.random() * srodki.length)];
    const pola = wolne.filter((p) => dal(p, hero()) >= ODSTEP - 3).sort((a, b) => dal(a, s) - dal(b, s)).slice(0, typy.length);
    if (pola.length < typy.length) return null;
    return typy.map((typ, i) => {
      const e = enemy('banda66-' + S.map + '-' + S.minutes + '-' + i, typ, pola[i].x, pola[i].y);
      e.banda66 = true;
      e.armor = TYPES[typ].pancerz || 0;
      m.enemies.push(e);
      return e.id;
    });
  }
  function wejscie() {
    const K = KRAINY[S.map], m = map();
    if (!K || !S.prologue || !S.prologue.done || fighting()) return;
    const st = (S.bandy66 = S.bandy66 || {}), b = st[S.map];
    const zywi = m.enemies.filter((e) => e.banda66);
    if (zywi.length) {
      if (dzien() - b.dzien < ZOSTAJA) return;
      m.enemies = m.enemies.filter((e) => !e.banda66);
    } else if (b && b.dzien === dzien()) return;
    st[S.map] = { dzien: dzien() };
    if (Math.random() * 100 >= K.szansa) return;
    const g = wylosuj(K.grupy), typy = typeof g[2] === 'function' ? g[2]() : g[2];
    if (postaw(m, typy)) log(g[3](typy), 'miss');
  }
  Hooks.wrap('useExit', function (next, ...args) {
    const skad = S.map, r = next(...args);
    if (S.map !== skad) {
      wejscie();
      render();
      save();
    }
    return r;
  });

  window.Bandy66 = { KRAINY, NIEDZWIEDZ, JAR, BUDZET, bandaZJaru, wejscie, postaw };
})();
