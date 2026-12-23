/* wybor-v60.js — broń i zbroja po zbirach: wybór startowy (v60.8, design/PROLOG.md 2.8 i 2.10).
 * Po śmierci Dobromira (i w wariancie „Pomiń samouczek”) gracz wybiera jedną z czterech broni zbirów
 * (pałka, kord, siekiera, włócznia) i jedną z trzech zbroi-szmat. Wszystko „cudze”: −20% do statystyk,
 * dopóki rzemieślnik nie dopasuje (it.cudzy, factor() w items-v40.js). Miecz treningowy i stara tunika
 * stają się przedmiotami fabularnymi (do zadania „Stare graty” u kowala), nóż zostaje przy pasie.
 * Ekran otwiera się po zakończeniu sceny pożegnania albo pominięcia (S.flags.wybor60: 'czeka' → 1).
 * Zastępuje losowy łup z rycerz-v47.js (zbirLoot). Ikony z Chars39.itemSVG, zbroje z grafiki-v61.js, bronie jeszcze rysowane. */
(() => {
  'use strict';
  const I = window.Items40;
  const BRONIE = [
    { k: 'palka', slot: 'weapon', base: 'club', name: 'Pałka', bier: 'pałkę', stats: { str: 3 }, str: 0, opis: 'Okuty kawał drewna. Prosta, miażdży, nie wymaga wprawy.' },
    { k: 'kord', slot: 'weapon', base: 'short', name: 'Kord', bier: 'kord', stats: { str: 2, parry: 2 }, str: 0, opis: 'Jednosieczny, broń sług rycerskich. Lekki i dobrze paruje.' },
    { k: 'siekiera', slot: 'weapon', base: 'hatchet', name: 'Siekiera', bier: 'siekierę', stats: { str: 4, regen: -1 }, str: 4, opis: 'Drwalska. Ciężko bije, ale szybko męczy.' },
    { k: 'wlocznia', slot: 'weapon', base: 'spear', name: 'Włócznia', bier: 'włócznię', stats: { str: 2, parry: 2, regen: -1 }, str: 4, opis: 'Długie drzewce: pieszo sięgasz wroga dwa pola dalej.' },
  ];
  const ZBROJE = [
    { k: 'przeszywanica', slot: 'armor', base: 'gambeson', name: 'Przeszywanica z dziurami', bier: 'przeszywanicę z dziurami', stats: { hp: 4 }, str: 0, opis: 'Pikowana, pocięta w kilku miejscach. Więcej życia.' },
    { k: 'kubrak', slot: 'armor', base: 'leather', name: 'Skórzany kubrak', bier: 'skórzany kubrak', stats: { sta: 3, hp: 1 }, str: 0, opis: 'Twarda skóra na grzbiet. Więcej staminy.' },
    { k: 'kozuszek', slot: 'armor', base: 'tunic', graf: 'kozuszek', name: 'Wyliniały kożuszek', bier: 'wyliniały kożuszek', stats: { hp: 2, regen: 1 }, str: 0, opis: 'Baranica bez rękawów, gruba i ciepła. Lepiej odpoczywasz.' },
  ];
  const opis = (o) => o.opis + ' Po zbirze z bandy Brunona.';
  const zrob = (o) => {
    const it = I.make(o.slot, o.base, { name: o.name, lvl: 1, str: o.str, rarity: 0, desc: opis(o) });
    if (o.graf) it.graf = o.graf; // własny wygląd (grafiki-v61.js)
    it.stats = { ...o.stats };
    it.cudzy = 1;
    return it;
  };
  const fab = (id, name, desc) => ({ kind: 'quest', questId: id, name, rarity: 0, desc });

  // Wywołuje rycerz-v47.js (equipNew) po pożegnaniu i po pominięciu samouczka.
  function przygotuj() {
    const p = S.p;
    if (S.flags.wybor60) return;
    S.flags.wybor60 = 'czeka';
    // Stary oręż giermka: do juków jako przedmioty fabularne (zadanie „Stare graty”, PROLOG.md 4.1).
    if (!p.bag.some((i) => i.questId === 'tren60'))
      p.bag.push(fab('tren60', 'Miecz treningowy', 'Tępy miecz do ćwiczeń, z którym zaczynał każdy giermek Dobromira. Kowal mógłby z niego coś zrobić.'));
    if (!p.bag.some((i) => i.questId === 'tunika60'))
      p.bag.push(fab('tunika60', 'Stara tunika', 'Wełniana tunika giermka z łatą na piersi. Za mała i za cienka, ale szkoda wyrzucać.'));
    p.eq.weapon = null;
    p.eq.armor = null;
  }
  const czeka = () => S && S.flags && S.flags.wybor60 === 'czeka';
  Hooks.wrap('finishScene', function (next, ...args) {
    const r = next(...args);
    if (czeka() && !S.scene) setTimeout(ekran, 0);
    return r;
  });
  // Zapis przerwany na ekranie wyboru: pokaż go znowu po wczytaniu.
  Hooks.wrap('render', function (next, ...args) {
    const r = next(...args);
    if (czeka() && !S.scene && !$('dialog').open && !busy && typeof titleActive !== 'undefined' && !titleActive) setTimeout(ekran, 0);
    return r;
  });

  const esc = (t) => String(t).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const DOP = { str: 'siły', hp: 'życia', sta: 'staminy', regen: 'regeneracji', parry: 'parowania' };
  const sgn = (v) => (v > 0 ? '+' : '') + v;
  const chips = (o) =>
    I.STAT_ORDER.filter((k) => o.stats[k])
      .map((k) => `<span class="ch40">${sgn(o.stats[k] > 0 ? Math.max(1, Math.floor(o.stats[k] * 0.8)) : o.stats[k])}${k === 'parry' ? '%' : ''} ${DOP[k]}</span>`)
      .join('') + (o.str ? `<span class="ch40">wymaga Siły ${o.str}</span>` : '') + (o.base === 'spear' ? '<span class="ch40">zasięg 2</span>' : '');
  let wyb = { weapon: null, armor: null };
  function ekran() {
    if (!czeka() || S.scene || $('dialog').open) return;
    const d = open('Broń i zbroja po zbirach');
    if (!d) return;
    $('closeDialog').hidden = true;
    const C = window.Chars39;
    const karta = (o) =>
      `<button class="wyb60" data-slot="${o.slot}" data-k="${o.k}" aria-pressed="${wyb[o.slot] === o.k}"><span class="wyb60ic">${C ? C.itemSVG({ kind: 'gear', slot: o.slot, base: o.base, graf: o.graf, rarity: 0, stats: o.stats }, 'tile') : ''}</span><b>${esc(o.name)}</b><small>${esc(o.opis)}</small><span class="chips40">${chips(o)}</span></button>`;
    d.insertAdjacentHTML(
      'beforeend',
      `<p class="desc40">Zbóje uciekli za Brunonem i zostawili na trakcie, co im wypadło z rąk. Weź jedną broń i jedną zbroję. Twój stary miecz treningowy i tunika pojadą w jukach.</p>
<section class="sec40"><header><h3>Broń</h3><span>wybierz jedną</span></header><div class="wyb60grid">${BRONIE.map(karta).join('')}</div></section>
<section class="sec40"><header><h3>Zbroja</h3><span>wybierz jedną</span></header><div class="wyb60grid">${ZBROJE.map(karta).join('')}</div></section>
<p class="hint40">Cudzy sprzęt działa słabiej (−20%), dopóki rzemieślnik nie dopasuje go do ciebie. Liczby obok już to uwzględniają. Nóż zostaje przy pasie.</p>`,
    );
    for (const b of d.querySelectorAll('.wyb60'))
      b.onclick = () => {
        wyb[b.dataset.slot] = b.dataset.k;
        for (const x of d.querySelectorAll(`.wyb60[data-slot="${b.dataset.slot}"]`)) x.setAttribute('aria-pressed', String(x === b));
        gotowe();
      };
    const pb = $('progressButton');
    pb.hidden = false;
    pb.onclick = biore;
    gotowe();
  }
  function gotowe() {
    const pb = $('progressButton'), ok = wyb.weapon && wyb.armor;
    pb.disabled = !ok;
    pb.textContent = ok ? 'Biorę' : 'Wybierz broń i zbroję';
  }
  function biore() {
    const w = BRONIE.find((o) => o.k === wyb.weapon), z = ZBROJE.find((o) => o.k === wyb.armor);
    if (!w || !z || !czeka()) return;
    S.p.eq.weapon = zrob(w);
    S.p.eq.armor = zrob(z);
    S.flags.wybor60 = 1;
    S.flags.start60 = { bron: w.k, zbroja: z.k };
    $('progressButton').disabled = false;
    log('Bierzesz po zbirach: ' + w.bier + ' i ' + z.bier + '. Oba są cudze, więc działają słabiej, dopóki rzemieślnik ich nie dopasuje.', 'heal');
    log('Samouczek: w Ekwipunku widzisz, co masz na sobie, co w sakwie, a co w jukach Chabra. Stary miecz i tunika są wśród przedmiotów fabularnych.', 'scene');
    wyb = { weapon: null, armor: null };
    closeDialog();
    save();
    render();
    panel('gear');
  }
  // Dla testów i narzędzi: wybór bez ekranu.
  function wybierz(bron = 'palka', zbroja = 'przeszywanica') {
    if (!czeka()) return false;
    wyb = { weapon: bron, armor: zbroja };
    biore();
    return true;
  }
  window.Wybor60 = { przygotuj, ekran, wybierz, opis, BRONIE, ZBROJE };
})();
