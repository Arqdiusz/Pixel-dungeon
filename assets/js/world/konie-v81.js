'use strict';
/* konie-v81.js — trzy rodzaje koni (projekt: design/konie/, zgoda Arka 24.12.2026).
 * Jedyne miejsce z liczbami rodzajów. Rodzaj siedzi w S.p.horse.typ, a brak pola = 'bojowy' (Chaber, także stare zapisy).
 * energia: maks. na 1. poziomie nowego konia; cios: premia do ciosu z siodła w %; szarza: obrażenia bez 2 × poziom;
 * pola: ile pól jazdy na 1 energię; juki: miejsca; oslona: o ile % słabsze ciosy wrogów w siodle.
 * Kolory: tag --kon-<typ> i czaprak --lu-czaprak-<typ> w theme.css. Rysunek: Ludziki.konTyp w ludziki-v63.js. */
(() => {
  const TYPY = {
    zwykly: { nazwa: 'Zwykły', energia: 24, cios: 75, szarza: [16, 24], pola: 20, juki: 16, oslona: 10 },
    wytrwaly: { nazwa: 'Wytrwały', energia: 40, cios: 60, szarza: [12, 20], pola: 30, juki: 20, oslona: 10 },
    bojowy: { nazwa: 'Bojowy', energia: 30, cios: 100, szarza: [22, 30], pola: 20, juki: 16, oslona: 20 },
  };
  const kon = () => (typeof S !== 'undefined' && S && S.p && S.p.horse) || null;
  const typ = (h = kon()) => (h && TYPY[h.typ] ? h.typ : 'bojowy');
  const cechy = (h = kon()) => TYPY[typ(h)];
  window.Konie = {
    TYPY, typ, cechy,
    szarza: (h = kon()) => cechy(h).szarza.map((n) => n + 2 * h.level),
    wyglad: (h = kon()) => (typ(h) === 'bojowy' ? 'chaber' : typ(h)),
    tag: (h = kon()) => `<span class="konTag" style="--kt:var(--kon-${typ(h)})">${cechy(h).nazwa}</span>`,
  };
})();
