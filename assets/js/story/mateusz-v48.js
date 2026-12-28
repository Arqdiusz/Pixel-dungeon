/* mateusz-v48.js — Mateusz rozpoznaje tarczę (v48.1, od v60.8 przy oddaniu kielicha; design/PROLOG.md).
 * Gdy giermek przynosi kielich (albo zadanie jest już ukończone) i ma Tarczę Rodu Dobromira na sobie, w sakwie
 * albo w jukach, Mateusz ją rozpoznaje. Wybór odpowiedzi bez skutków, dalej zwykłe oddanie kielicha.
 * Kwestia o imionach po kielichu (v48.1) od v51 jest w scenie 4a w rodzina-v50.js.
 * S.flags.tarcza48: 1 = scena z tarczą była. S.flags.imiona48: 1 = kwestia o imionach padła.
 * Stare zapisy: brak flag = scena tylko, jeśli zadanie nie było przyjęte; imiona przy następnej wizycie po kielichu. */
(() => {
  'use strict';
  const M = 'Ksiądz Mateusz', T = 8;

  function hasShield() {
    const p = S.p, hit = it => it && it.uniq === 'shield_d';
    return Object.values(p.eq || {}).some(hit) || (p.bag || []).some(hit) || (p.juki || []).some(hit);
  }
  // v60.8: tarcza wraca dopiero z obozu Brunona (Brunon uciekł z nią z traktu, prolog-v60.js), więc Mateusz
  // rozpoznaje ją przy oddaniu kielicha, nie przy pierwszej rozmowie (design/PROLOG.md, sekcja 9, „Do dopracowania”).
  function shieldScene() {
    const d = open(M), kielich = hasQuestItem('chalice');
    say(d, M, T, kielich ? 'Zaczekaj. Kielich… i ta tarcza. Skąd ją masz?' : 'Zaczekaj. Skąd masz tę tarczę?');
    say(d, M, T, 'Znam to złote pole. Kiedy byłem jeszcze zbrojnym, Dobromir wyniósł mnie na tej tarczy z bitwy.');
    choices(d, [
      { text: 'Leżała przy Brunonie. Zabrał ją mojemu panu na trakcie.', meta: 'Bez skutków.', fn: () => shieldRest('I sam ją odebrałeś. Dobromir nie wstydziłby się takiego giermka.') },
      { text: 'Teraz jest moja.', meta: 'Bez skutków.', fn: () => shieldRest('Twoja. Tylko nie zastaw jej u kupca, drugi raz nikt ci jej nie odda.') }
    ]);
  }
  function shieldRest(reply) {
    S.flags.tarcza48 = 1; save();
    const d = open(M);
    say(d, M, T, reply);
    say(d, M, T, 'Teraz rozumiem, czemu Brunon dowlókł się do obozu ledwo żywy. To Dobromir go tak urządził. Ufam ci, chłopcze.');
    progress('Dalej', () => priestDialog());
  }

  const _priest = priestDialog;
  priestDialog = function () {
    if (!S.flags) S.flags = {};
    // Scena z tarczą raz, gdy giermek ją ma (zwykle wraca z kielichem z obozu Brunona).
    if (!S.flags.tarcza48 && hasShield() && (hasQuestItem('chalice') || S.quest.stage === 'completed')) { discoverQuest(); shieldScene(); return; }
    _priest();
  };
  // v51: krótka kwestia o imionach po kielichu usunięta, zastępuje ją scena 4a w rodzina-v50.js
  // („Pomóż mi przeczytać księgę Dobromira.”). Flaga S.flags.imiona48 ze starych zapisów nadal otwiera krok 2 rodziny.
  window.Mateusz48 = { hasShield };
})();
