'use strict';
/* konie-v81.js — trzy rodzaje koni (projekt: design/konie/, zgoda Arka 24.12.2026).
 * Jedyne miejsce z liczbami rodzajów. Rodzaj siedzi w S.p.horse.typ, a brak pola = 'bojowy' (Chaber, także stare zapisy).
 * energia: maks. na 1. poziomie nowego konia; cios: premia do ciosu z siodła w %; szarza: obrażenia bez 2 × poziom;
 * pola: ile pól jazdy na 1 energię; juki: miejsca; oslona: o ile % słabsze ciosy wrogów w siodle.
 * v88: koszt = energia za cios z siodła (wypoczęty koń na 1. poziomie daje 2 ciosy), poziomMax = najwyższy poziom konia.
 * Cios z siodła kosztuje też STA_SIODLO staminy giermka. Co TRAFIEN trafionych ciosów z siodła koń awansuje (+5 maks. energii).
 * Kolory: tag --kon-<typ> i czaprak --lu-czaprak-<typ> w theme.css. Rysunek: Ludziki.konTyp w ludziki-v63.js. */
(() => {
  const TYPY = {
    zwykly: { nazwa: 'Zwykły', energia: 24, cios: 75, szarza: [16, 24], pola: 20, juki: 16, oslona: 10, koszt: 10, poziomMax: 5 },
    wytrwaly: { nazwa: 'Wytrwały', energia: 40, cios: 60, szarza: [12, 20], pola: 30, juki: 20, oslona: 10, koszt: 16, poziomMax: 3 },
    bojowy: { nazwa: 'Bojowy', energia: 30, cios: 100, szarza: [22, 30], pola: 20, juki: 16, oslona: 20, koszt: 12, poziomMax: 5 },
  };
  const STA_SIODLO = 8, TRAFIEN = 5;
  const kon = () => (typeof S !== 'undefined' && S && S.p && S.p.horse) || null;
  const typ = (h = kon()) => (h && TYPY[h.typ] ? h.typ : 'bojowy');
  const cechy = (h = kon()) => TYPY[typ(h)];
  window.Konie = {
    TYPY, typ, cechy, STA_SIODLO, TRAFIEN,
    koszt: (h = kon()) => cechy(h).koszt,
    // Trafiony cios z siodła: wprawa konia rośnie, co TRAFIEN trafień poziom wyżej (do poziomMax).
    trafienie(h = kon()) {
      if (!h || h.level >= cechy(h).poziomMax) return;
      h.wprawa88 = (h.wprawa88 || 0) + 1;
      if (h.wprawa88 < TRAFIEN) return;
      h.wprawa88 = 0;
      h.level++;
      h.maxPower += 5;
      h.power = Math.min(h.maxPower, h.power + 5);
      log((h.name || 'Koń') + ' zdobywa wprawę: poziom ' + h.level + ', +5 maks. energii.', 'heal');
    },
    szarza: (h = kon()) => cechy(h).szarza.map((n) => n + 2 * h.level),
    wyglad: (h = kon()) => (typ(h) === 'bojowy' ? 'chaber' : typ(h)),
    tag: (h = kon()) => `<span class="konTag" style="--kt:var(--kon-${typ(h)})">${cechy(h).nazwa}</span>`,
  };
})();
