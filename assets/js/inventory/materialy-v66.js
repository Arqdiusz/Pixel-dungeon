'use strict';
/* materialy-v66.js — rzemieślnicy i materiały (v66.0, design/MISJE-WSI.md, sekcja 2).
 * Same materiały (stosy, łup, liczenie) są w items-v40.js: Items40.MAT, addMat, takeMat, countMat.
 * Tutaj: rozbiórka sprzętu na materiały, handel materiałami i dopasowanie cudzego sprzętu (it.cudzy).
 * Gniewosz robi metal, Anna płótno, Bartosz skórę, Kupiec Wojciech tylko sprzedaje.
 * Opcje dopisują się do zwykłej rozmowy przed ostatnią odpowiedzią (pożegnaniem).
 * Zapas sprzedawców odnawia się co dzień: S.mat66 = { dzien, kupione: { 'c3:plotno': 2 } }. */
(() => {
  const I = window.Items40;
  const OPLATA = 2; // za rozebranie jednej rzeczy

  const RZEM = {
    gniewosz: { glos: 'Kładź na kowadło. Zobaczymy, co z tego będzie.', nic: 'Nie masz nic z metalu, co warto by rozebrać.', skup: { zelazo: 2, mosiadz: 6, stal: 12 } },
    c3: { glos: 'Pokaż, co przyniosłeś. Z każdej szmaty da się coś wypruć.', nic: 'Nie widzę u ciebie nic z płótna ani wełny.', sprzedaje: { plotno: [4, 4] }, skup: { plotno: 2 } },
    hunter: { glos: 'Skóra to skóra. Dawaj.', nic: 'Nie masz nic ze skóry.', sprzedaje: { skora: [5, 4] } }, // skup skór: hunterDialog w forage-v43.js
    merchant: { glos: 'Towar z miasta, uczciwa cena.', sprzedaje: { zelazo: [4, 4], plotno: [5, 3], mosiadz: [12, 1] } },
  };
  // Co wychodzi z rozbiórki i kto to robi: 'slot:podstawa' → [rzemieślnik, { materiał: ile }]
  const Z = (kto, m) => [kto, m];
  const ROZBIORKA = {
    'weapon:staff': Z('gniewosz', { plotno: 1 }), 'weapon:dagger': Z('gniewosz', { zelazo: 1 }), 'weapon:club': Z('gniewosz', { zelazo: 1 }),
    'weapon:hatchet': Z('gniewosz', { zelazo: 2 }), 'weapon:short': Z('gniewosz', { zelazo: 2 }), 'weapon:sword': Z('gniewosz', { zelazo: 2, skora: 1 }),
    'weapon:spear': Z('gniewosz', { zelazo: 1, plotno: 1 }), 'weapon:mace': Z('gniewosz', { zelazo: 3 }), 'weapon:axe': Z('gniewosz', { zelazo: 3 }),
    'weapon:hammer': Z('gniewosz', { zelazo: 3 }), 'weapon:great': Z('gniewosz', { zelazo: 3, skora: 1 }),
    'left:buckler': Z('gniewosz', { zelazo: 1 }), 'left:round': Z('gniewosz', { zelazo: 1, skora: 1 }), 'left:kite': Z('gniewosz', { zelazo: 1, skora: 1 }), 'left:heater': Z('gniewosz', { zelazo: 2, skora: 1 }),
    'helm:coif': Z('gniewosz', { zelazo: 2 }), 'helm:nasal': Z('gniewosz', { zelazo: 2 }), 'helm:kettle': Z('gniewosz', { zelazo: 1, stal: 1 }), 'helm:great': Z('gniewosz', { zelazo: 1, stal: 1 }),
    'armor:mail': Z('gniewosz', { zelazo: 3 }), 'armor:plate': Z('gniewosz', { zelazo: 2, stal: 1 }),
    'pants:chausses': Z('gniewosz', { zelazo: 2 }), 'pants:plate': Z('gniewosz', { zelazo: 2 }), 'boots:steel': Z('gniewosz', { zelazo: 2 }),
    'helm:hood': Z('c3', { plotno: 1 }), 'helm:cap': Z('c3', { plotno: 1 }), 'armor:shirt': Z('c3', { plotno: 2 }), 'armor:tunic': Z('c3', { plotno: 2 }), 'armor:gambeson': Z('c3', { plotno: 3 }),
    'pants:linen': Z('c3', { plotno: 1 }), 'pants:worn': Z('c3', { plotno: 1 }), 'pants:quilt': Z('c3', { plotno: 2 }), 'boots:lapcie': Z('c3', { plotno: 1 }), 'belt:rope': Z('c3', { plotno: 1 }),
    'armor:leather': Z('hunter', { skora: 2 }), 'pants:leather': Z('hunter', { skora: 1 }), 'boots:shoes': Z('hunter', { skora: 1 }), 'boots:boots': Z('hunter', { skora: 1 }),
    'boots:riding': Z('hunter', { skora: 2 }), 'boots:fur': Z('hunter', { skora: 2 }), 'belt:leather': Z('hunter', { skora: 1 }), 'belt:soldier': Z('hunter', { skora: 1, mosiadz: 1 }),
  };
  const przepis = (it) => (it && it.kind === 'gear' && !it.uniq && ROZBIORKA[it.slot + ':' + it.base]) || null;
  const nazwa = (k) => I.MAT[k][0].toLowerCase();
  const spis = (m) => Object.entries(m).map(([k, n]) => nazwa(k) + ' ×' + n).join(', ');
  const monety = (n) => n + (n === 1 ? ' moneta' : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? ' monety' : ' monet');
  const wSakwach = () => [...S.p.bag, ...I.jukiList()];

  // Powrót do początku rozmowy: talk() działa tylko przy zamkniętym oknie.
  const wroc = (n) => { closeDialog(); talk(n); };

  /* ── Rozbiórka ─────────────────────────────────────────────────── */
  const doRozbiorki = (kto) => wSakwach().filter((it) => (przepis(it) || [])[0] === kto);
  function rozbierz(lista) {
    const suma = {};
    if (S.p.gold < lista.length * OPLATA) return null;
    for (const it of lista) {
      const p = przepis(it), l = S.p.bag.includes(it) ? S.p.bag : I.jukiList(), i = l.indexOf(it);
      if (!p || i < 0) continue;
      l.splice(i, 1);
      S.p.gold -= OPLATA;
      for (const [k, n] of Object.entries(p[1])) suma[k] = (suma[k] || 0) + n;
    }
    for (const [k, n] of Object.entries(suma)) I.addMat(k, n);
    log('Rozebrane rzeczy: ' + lista.length + '. Odzyskane materiały: ' + spis(suma) + '.', 'heal');
    save();
    return suma;
  }
  function oknoRozbiorki(n) {
    const R = RZEM[n.id], lista = doRozbiorki(n.id), d = open(n.name);
    if (!d) return;
    say(d, n.name, n.type, lista.length ? R.glos : R.nic);
    const o = [];
    if (lista.length > 1) {
      const razem = {};
      for (const it of lista) for (const [k, m] of Object.entries(przepis(it)[1])) razem[k] = (razem[k] || 0) + m;
      o.push({ text: 'Rozbierz wszystko (' + lista.length + ').', meta: 'Dostaniesz: ' + spis(razem) + '. Koszt: ' + monety(lista.length * OPLATA) + '.', disabled: S.p.gold < lista.length * OPLATA, fn: () => { rozbierz(lista); oknoRozbiorki(n); } });
    }
    for (const it of lista)
      o.push({ text: it.name + (S.p.bag.includes(it) ? '' : ' (juki)'), meta: 'Dostaniesz: ' + spis(przepis(it)[1]) + '. Koszt: ' + monety(OPLATA) + '.', disabled: S.p.gold < OPLATA, fn: () => { rozbierz([it]); oknoRozbiorki(n); } });
    o.push({ text: 'Wróć.', fn: () => wroc(n) });
    choices(d, o);
  }

  /* ── Handel ────────────────────────────────────────────────────── */
  function zapas() {
    const dzien = Math.floor(S.minutes / 1440);
    if (!S.mat66 || S.mat66.dzien !== dzien) S.mat66 = { dzien, kupione: {} };
    return S.mat66.kupione;
  }
  const zostalo = (id, k) => RZEM[id].sprzedaje[k][1] - (zapas()[id + ':' + k] || 0);
  const cena = (id, k) => (id === 'merchant' && window.Prolog60 ? Prolog60.cena(RZEM[id].sprzedaje[k][0]) : Trakt68.cena(id, RZEM[id].sprzedaje[k][0]));
  function kup(id, k) {
    const c = cena(id, k);
    if (S.p.gold < c || zostalo(id, k) <= 0) return false;
    S.p.gold -= c;
    zapas()[id + ':' + k] = (zapas()[id + ':' + k] || 0) + 1;
    I.addMat(k, 1);
    log('Kupujesz: ' + nazwa(k) + ' za ' + monety(c) + '.', 'heal');
    save();
    return true;
  }
  function sprzedaj(id, k) {
    const c = (RZEM[id].skup || {})[k];
    if (!c || !I.takeMat(k, 1)) return false;
    S.p.gold += c;
    log('Sprzedajesz: ' + nazwa(k) + ' za ' + monety(c) + '.', 'heal');
    save();
    return true;
  }
  function oknoHandlu(n) {
    const R = RZEM[n.id], d = open(n.name);
    if (!d) return;
    say(d, n.name, n.type, R.sprzedaje ? 'Dziś mam tyle. Jutro będzie więcej.' : 'Materiał zawsze wezmę. Dużo nie zapłacę.');
    const o = [];
    for (const k of Object.keys(R.sprzedaje || {})) {
      const c = cena(n.id, k), z = zostalo(n.id, k);
      o.push({ text: 'Kup: ' + nazwa(k) + '.', meta: z > 0 ? 'Cena: ' + monety(c) + '. Zostało dziś: ' + z + '. Masz: ' + I.countMat(k) + '.' : 'Na dziś wszystko sprzedane.', disabled: z <= 0 || S.p.gold < c, fn: () => { kup(n.id, k); oknoHandlu(n); } });
    }
    for (const [k, c] of Object.entries(R.skup || {}))
      if (I.countMat(k)) o.push({ text: 'Sprzedaj: ' + nazwa(k) + '.', meta: 'Dostaniesz ' + monety(c) + ' za sztukę. Masz: ' + I.countMat(k) + '.', fn: () => { sprzedaj(n.id, k); oknoHandlu(n); } });
    o.push({ text: 'Wróć.', fn: () => wroc(n) });
    choices(d, o);
  }

  /* ── Dopasowanie cudzego sprzętu (poziom 0 → 1) ────────────────── */
  const cudze = (kto) => [...Object.values(S.p.eq), ...wSakwach()].filter((it) => it && it.cudzy && (przepis(it) || [])[0] === kto);
  const kosztDop = (it) => (Kowal70.zaZelazo(it) ? { monety: 0, mat: 'zelazo' } : it.slot === 'weapon' || it.slot === 'left' ? { monety: 5 } : { monety: 10, mat: przepis(it)[0] === 'c3' ? 'plotno' : przepis(it)[0] === 'hunter' ? 'skora' : 'zelazo' });
  function dopasuj(it) {
    const k = kosztDop(it);
    if (!it.cudzy || S.p.gold < k.monety || (k.mat && !I.countMat(k.mat))) return false;
    S.p.gold -= k.monety;
    if (k.mat) I.takeMat(k.mat, 1);
    delete it.cudzy;
    it.rarity = Math.max(1, it.rarity || 0); // na miarę = zielona poświata
    Kowal70.dopasowane(it);
    clamp(S.p);
    if (window.Chars39 && Chars39.flush) Chars39.flush();
    addTime(60);
    Exp67.raz('dopasowanie');
    log(it.name + ': dopasowane do ciebie. Działa teraz w pełni.', 'heal');
    save();
    return true;
  }
  const opcjeDopasowania = (n) => cudze(n.id).map((it) => {
    const k = kosztDop(it), brak = S.p.gold < k.monety || (k.mat && !I.countMat(k.mat));
    return { text: 'Dopasuj do mnie: ' + it.name + '.', meta: 'Koszt: ' + (k.monety ? monety(k.monety) + (k.mat ? ' i ' : '') : '') + (k.mat ? nazwa(k.mat) + ' ×1 (masz ' + I.countMat(k.mat) + ')' : '') + '. Znika kara −20%.', disabled: !!brak, fn: () => {
      dopasuj(it);
      const d = open(n.name);
      say(d, n.name, n.type, 'Gotowe. Teraz to jest twoje, a nie po kimś.');
      progress('Dziękuję', () => wroc(n));
      render();
    } };
  });

  /* ── Rozmowy ───────────────────────────────────────────────────── */
  function opcje(n) {
    const R = RZEM[n.id], o = Kowal70.opcje(n);
    if (R.nic) {
      o.push(...opcjeDopasowania(n));
      const ile = doRozbiorki(n.id).length;
      if (ile) o.push({ text: 'Rozbierz rzeczy na materiały (' + ile + ').', fn: () => oknoRozbiorki(n) });
    }
    if (R.sprzedaje || Object.keys(R.skup || {}).some((k) => I.countMat(k))) o.push({ text: 'Pokaż materiały na handel.', fn: () => oknoHandlu(n) });
    return o;
  }
  // Rozmówcę poznajemy po tytule okna: starsze pliki same wybierają NPC stojącego obok.
  const rozmowca = () => map().npcs.find((n) => RZEM[n.id] && n.name === $('dialogTitle').textContent);
  Hooks.wrap('talk', function (next, ...args) {
    if (!S || !S.prologue || !S.prologue.done || fighting()) return next(...args);
    let zrobione = false;
    const off = [
      Hooks.wrap('choices', function (dalej, d, opts) {
        const n = !zrobione && rozmowca();
        if (!n) return dalej(d, opts);
        zrobione = true;
        return dalej(d, [...opts.slice(0, -1), ...opcje(n), ...opts.slice(-1)]);
      }),
      Hooks.wrap('progress', function (dalej, t, fn) {
        const n = !zrobione && rozmowca(), o = n ? opcje(n) : [];
        if (!o.length) return dalej(t, fn);
        zrobione = true;
        return choices($('dialogBody'), [...o, { text: 'Do widzenia.', fn }]);
      }),
    ];
    try { return next(...args); } finally { off.forEach((f) => f()); }
  });

  /* ── Migracja: licznik skór z polowań → materiał ───────────────── */
  Hooks.wrap('upgradeState33', function (next, st) {
    const r = next(st);
    if (st && st.p && st.hunt && st.hunt.skins > 0) {
      st.p.juki = st.p.juki || [];
      for (let n = st.hunt.skins; n > 0; n -= I.STACK) st.p.juki.push(I.matItem('skora', Math.min(I.STACK, n)));
      st.hunt.skins = 0;
    }
    return r;
  });

  window.Materialy66 = { RZEM, ROZBIORKA, przepis, doRozbiorki, rozbierz, kup, sprzedaj, cudze, dopasuj, opcje, wroc };
})();
