'use strict';
/* dobromir-v62.js — rzeczy Pana Dobromira w prologu (v62.0, prośba Arka 23.12.2026).
 * Do śmierci mistrza gracz prowadzi Dobromira, więc Ekwipunek pokazuje jego rzeczy (S.master.eq, okno w eq-v40.js,
 * sylwetka w grafiki-v61.js). Miecz, tarcza, hełm, zbroja i sztylet to te same unikaty, które potem dostaje giermek
 * (rycerz-v47.js) albo zabiera Brunon. Do tego rękawice i nogawice z trzewikami, które zostają z mistrzem w grobie.
 * v82: Koncentracja 8, własne flaszki (S.master.pas53) i krzyżyk (talizman), który po śmierci mistrza nosi giermek.
 * Rzeczy mają premie, a baza Dobromira jest o tyle niższa: razem wychodzi dokładnie tyle, ile było (CEL), walka bez zmian.
 * Ekwipunek giermka (S.p.eq) leży nietknięty i wraca sam, gdy hero() znów jest giermkiem.
 * Zapis w trakcie prologu: przebranie przy wczytaniu, raz na WERSJĘ (st.master.rzeczy62). */
(() => {
  const I = window.Items40;
  const CEL = { hp: 110, sta: 90, str: 18, kon: 8 }, CEL_REGEN = 8, CEL_PAROWANIE = 35;
  const WERSJA = 2; // 2 = Koncentracja i krzyżyk; zapis z wersji 1 przebiera się jeszcze raz
  const UNIKATY = { weapon: 'sword_d', left: 'shield_d', podreczna: 'sztylet_d', helm: 'helm_d', armor: 'armor_d', talizman: 'krzyzyk_d' };
  // Opisy na czas prologu: te z UNIQ mówią o mistrzu w czasie przeszłym i zdradzają jego śmierć.
  const OPISY = {
    sword_d: 'Długi miecz: prosty jelec, okrągła głowica, rękojeść owinięta skórą. Dobromir nosi go od lat.',
    helm_d: 'Otwarty hełm z nosalem, pogięty i nadgryziony rdzą. Dobromir nie rozstaje się z nim w drodze.',
    armor_d: 'Kolczuga z kapturem i spłowiała błękitna tunika z herbem, łatana w kilku miejscach.',
    shield_d: 'Błękitna tarcza ze złotym polem i herbem rodu Dobromira.',
    sztylet_d: 'Sztylet z prostym jelcem, zawsze przy pasie. Na odsłonięty bok, nie na tarczę.',
    krzyzyk_d: 'Drewniany krzyżyk na rzemieniu, wygładzony od palców. Dobromir dotyka go przed każdą walką.',
  };
  const wlasne = (slot, base, name, desc, stats, graf) => Object.assign(I.make(slot, base, { name, desc, lvl: 1, str: 0, rarity: 1 }), { stats, graf });

  function ubierz(st) {
    const m = st && st.master;
    if (!m || !m.alive || m.rzeczy62 >= WERSJA || (st.prologue && st.prologue.done)) return;
    m.eq = {};
    for (const [slot, id] of Object.entries(UNIKATY)) m.eq[slot] = I.makeUnique(id);
    m.eq.gloves = wlasne('gloves', 'work', 'Rękawice z karwaszami', 'Miękka skóra na dłoniach, na przedramionach zardzewiała blacha.', { parry: 2 }, 'rekawice_d');
    m.eq.boots = wlasne('boots', 'steel', 'Nogawice kolcze z trzewikami', 'Gęsty splot, pod kolanami ściągnięty rzemieniem. Trzewiki schodzone na wielu traktach.', { hp: 5, sta: 2, regen: -1 }, 'nogawice_d');
    const suma = (k) => Object.values(m.eq).reduce((n, it) => n + ((it.stats && it.stats[k]) || 0), 0);
    for (const [k, v] of Object.entries(CEL)) m.base[k] = v - suma(k);
    // Koncentracja dokłada swoje (core.js, combat.js), więc baza regeneracji i parowania jest o tyle niższa.
    m.base.regen = CEL_REGEN - suma('regen') - Math.floor(CEL.kon / 2);
    m.parryBase = CEL_PAROWANIE - suma('parry') - 3 * CEL.kon;
    m.rzeczy62 = WERSJA;
  }
  Hooks.wrap('freshState', function (next, ...args) { const r = next(...args); ubierz(S); return r; });
  Hooks.wrap('upgradeState33', function (next, st) { const r = next(st); ubierz(st); return r; });

  window.Dobromir62 = { opis: (it) => OPISY[it.uniq] || '', KSIEGA: 'Stara księga Dobromira: ryciny szerokiego zamachu i zapiski, o których mistrz nie chce mówić.' };
})();
