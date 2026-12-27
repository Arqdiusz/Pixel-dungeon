'use strict';
/* drobne-v90.js — ikony drobnych przedmiotów (materiały, jadło, mikstury, rzeczy z zadań) z arkusza
 * design/ikony-drobne/; tnie go tools/grafiki.py do assets/images/drobne/. Ładowany po skryptach,
 * które same opakowują itemSVG (prolog-v60, misje-v78), więc jego tabele mają pierwszeństwo. */
(() => {
  const C = window.Chars39;
  const ikona = (n) =>
    `<svg xmlns="http://www.w3.org/2000/svg" class="g61" viewBox="0 0 96 96" aria-hidden="true"><image href="assets/images/drobne/${n}.png" width="96" height="96"/></svg>`;

  const MAT = ['plotno', 'skora', 'zelazo', 'mosiadz', 'stal'];
  const JADLO = { fruit: 'owoce', veggie: 'warzywa', meat: 'mieso', mushroom: 'grzyby', owies: 'owies', ration: 'prowiant', roast: 'pieczen', dshroom: 'suszone_grzyby' };
  const MIKSTURY = { hp: 'mikstura_hp', sta: 'mikstura_sta', power: 'mikstura_moc' };
  const FABULA = {
    futro78: 'futro', kiel78: 'kiel', skora79: 'owcza_skora', czop78: 'czop', os78: 'os', kolo78: 'kolo', dlug78: 'sakiewka',
    ziola50: 'ziola', wstazka54: 'wstazka', list73: 'zwoj', list79: 'zwoj', odp79: 'list', wpis48: 'wpis',
    book: 'ksiega', chalice: 'kielich', bow: 'luk', proca: 'proca', tren60: 'miecz_treningowy',
  };

  function plik(it) {
    if (!it) return null;
    if (it.kind === 'mat') return MAT.includes(it.mat) ? it.mat : null;
    if (it.kind === 'food') return JADLO[it.food];
    if (it.kind === 'potion') return MIKSTURY[it.potion];
    if (it.kind === 'quest') return FABULA[it.questId];
    if (it.kind === 'opatrunek') return 'opatrunek';
    if (it.kind === 'rzecz') return it.name === 'Derka' ? 'derka' : null;
    if (it.uniq) return it.uniq === 'kiel78' || it.uniq === 'proca' ? FABULA[it.uniq] : null;
    return it.slot === 'podreczna' && it.base === 'proca' ? 'proca' : null;
  }

  const _itemSVG = C.itemSVG;
  C.itemSVG = function (it, mode) {
    const n = plik(it);
    return n ? ikona(n) : _itemSVG.call(this, it, mode);
  };
  // Obóz, pas i okna wołają te dwie funkcje z samym rodzajem, bez przedmiotu.
  const _miscSVG = C.miscSVG;
  C.miscSVG = function (k) {
    const n = JADLO[k] || FABULA[k] || (k === 'opatrunek60' ? 'opatrunek' : k === 'derka60' ? 'derka' : null);
    return n ? ikona(n) : _miscSVG.call(this, k);
  };
  const _potionSVG = C.potionSVG;
  C.potionSVG = function (k) {
    return MIKSTURY[k] ? ikona(MIKSTURY[k]) : _potionSVG.call(this, k);
  };
})();
