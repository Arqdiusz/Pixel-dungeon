/* ustawienia.js — jedno miejsce na ustawienia gracza i klucze localStorage.
 *
 * Ustawienia (motyw, układ, zoom, start w oknie) leżą razem pod kluczem 'giermekUstawienia' jako JSON:
 *   { v: 1, motyw: 'auto'|'jasny'|'ciemny', uklad: 'auto'|'pion'|'poziom', zoom: 0|1|2, wOknie: true|false,
 *     tempoWalki: 'spokojne'|'zwykle'|'szybkie', liczbyWalki: 'proste'|'szczegolowe', zycieMapy: true|false, samouczki: true|false }
 * Zapis gry (stan S, historia) ma osobny klucz KLUCZ_ZAPISU, format bez zmian.
 *
 * Migracja: dawne osobne klucze (giermekMotyw, giermekUklad, giermek-zoom, giermek-windowed) są czytane przy każdym
 * odczycie; jeśli któryś istnieje, jego wartość przechodzi do wspólnego zapisu, a stary klucz jest usuwany.
 * Dzięki temu zapisy sprzed zmiany nie giną, a stare narzędzia, które ustawiają dawny klucz, nadal działają.
 *
 * Ładowany jako pierwszy: w <head> game.html (motyw przed pierwszym rysowaniem) i przed viewport.js w index.html.
 * Bez localStorage (tryb prywatny, blokada) ustawienia działają do końca sesji strony.
 */
(() => {
  'use strict';
  const KLUCZ = 'giermekUstawienia';
  const KLUCZ_ZAPISU = 'giermek-brunon-v29';
  const DOMYSLNE = { motyw: 'auto', uklad: 'auto', zoom: 1, wOknie: false, tempoWalki: 'zwykle', liczbyWalki: 'proste', zycieMapy: true, samouczki: true };
  // Dozwolone wartości; zła wartość w zapisie = domyślna.
  const WAZNE = {
    motyw: v => ['auto', 'jasny', 'ciemny'].includes(v),
    uklad: v => ['auto', 'pion', 'poziom'].includes(v),
    zoom: v => Number.isInteger(v) && v >= 0 && v <= 2,
    wOknie: v => typeof v === 'boolean',
    tempoWalki: v => ['spokojne', 'zwykle', 'szybkie'].includes(v), // v77: walka-v77.js
    liczbyWalki: v => ['proste', 'szczegolowe'].includes(v),
    samouczki: v => typeof v === 'boolean', // v93: przewodnik-v93.js
    zycieMapy: v => typeof v === 'boolean', // v84: wiatr i ptaki (wiatr-v84.js)
  };
  // Dawne klucze: nazwa → [pole, zamiana tekstu z localStorage na wartość pola].
  const STARE = {
    giermekMotyw: ['motyw', s => s],
    giermekUklad: ['uklad', s => s],
    'giermek-zoom': ['zoom', s => (s === '' ? NaN : +s)],
    'giermek-windowed': ['wOknie', s => s === '1'],
  };

  let pamiec = {}; // kopia na wypadek zablokowanego localStorage
  const czytajSurowe = () => {
    try {
      const d = JSON.parse(localStorage.getItem(KLUCZ));
      return d && typeof d === 'object' ? d : {};
    } catch (e) {
      return { ...pamiec };
    }
  };
  const zapiszSurowe = d => {
    pamiec = { ...d };
    try { localStorage.setItem(KLUCZ, JSON.stringify({ v: 1, ...d })); return true; } catch (e) { return false; }
  };

  // Przenosi dawne klucze do wspólnego zapisu (tylko gdy któryś istnieje).
  const migruj = d => {
    let zmiana = false;
    for (const [stary, [pole, zamien]] of Object.entries(STARE)) {
      let s = null;
      try { s = localStorage.getItem(stary); } catch (e) { return d; }
      if (s === null) continue;
      const v = zamien(s);
      if (WAZNE[pole](v)) d[pole] = v;
      try { localStorage.removeItem(stary); } catch (e) { /* zostaje, wróci przy następnym odczycie */ }
      zmiana = true;
    }
    if (zmiana) zapiszSurowe(d);
    return d;
  };

  const wszystkie = () => {
    const d = migruj(czytajSurowe()), out = {};
    for (const k of Object.keys(DOMYSLNE)) out[k] = WAZNE[k](d[k]) ? d[k] : DOMYSLNE[k];
    return out;
  };
  const get = pole => wszystkie()[pole];
  const set = (pole, v) => {
    if (!(pole in DOMYSLNE) || !WAZNE[pole](v)) return false;
    const d = migruj(czytajSurowe());
    d[pole] = v;
    delete d.v;
    return zapiszSurowe(d);
  };
  // Zdarzenie storage z innego dokumentu (ramka ↔ gra) dotyczy ustawień? Uwzględnia dawne klucze.
  const dotyczy = (e, pole) => e.key === null || e.key === KLUCZ || (pole ? STARE[e.key]?.[0] === pole : e.key in STARE);

  window.Ustawienia = { KLUCZ, KLUCZ_ZAPISU, DOMYSLNE, get, set, wszystkie, dotyczy };
})();
