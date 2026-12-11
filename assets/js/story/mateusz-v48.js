/* mateusz-v48.js — Mateusz rozpoznaje tarczę (v48.1, design/PROLOG.md, „Mateusz rozpoznaje tarczę” i „Po kielichu”).
 * Pierwsza rozmowa z księdzem (zadanie jeszcze nie przyjęte, kielicha brak): jeśli gracz ma Tarczę Rodu Dobromira
 * na sobie, w sakwie albo w jukach, Mateusz ją rozpoznaje. Wybór odpowiedzi bez skutków, dalej zwykłe zadanie z kielichem.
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
  function questChoices(d) {
    choices(d, [
      { text: 'Odnajdę Brunona i odzyskam kielich.', meta: 'Koszt: brak opłaty. Cel: pokonaj Brunona, podnieś kielich i wróć.', fn: acceptQuest },
      { text: 'Najpierw się przygotuję.', meta: 'Koszt: brak.', fn: closeDialog }
    ]);
  }
  function shieldScene() {
    const d = open(M);
    say(d, M, T, 'Stój. Skąd masz tę tarczę?');
    say(d, M, T, 'Znam to złote pole. Właściciel tej tarczy wyniósł mnie kiedyś z bitwy na plecach.');
    say(d, M, T, 'Takiej tarczy nikt nie oddaje po dobroci. Jesteś jego giermkiem albo go okradłeś.');
    choices(d, [
      { text: 'Byłem jego giermkiem.', meta: 'Bez skutków.', fn: () => shieldRest('Byłeś… Więc on nie żyje.') },
      { text: 'A jeśli ukradłem?', meta: 'Bez skutków.', fn: () => shieldRest('Złodziej nie przyniósłby jej do kościoła. Mów, co się stało.') }
    ]);
  }
  function shieldRest(reply) {
    S.flags.tarcza48 = 1; save();
    const d = open(M);
    say(d, M, T, reply);
    say(d, 'Giermek', -1, 'Napadli nas na trakcie. Ich herszt zezował i walczył młotem.');
    say(d, M, T, 'Brunon. To on ograbił mój kościół. Mówią, że dowlókł się do lasu ledwo żywy. Teraz wiem, kto go tak urządził.');
    say(d, M, T, 'Odzyskaj kielich, a nauczę cię liter. Wtedy sam przeczytasz, co ci zostawił.');
    questChoices(d);
  }

  const _priest = priestDialog;
  priestDialog = function () {
    if (!S.flags) S.flags = {};
    const stage = S.quest.stage;
    if (stage === 'notStarted' && !hasQuestItem('chalice')) {
      if (!S.flags.tarcza48 && hasShield()) { discoverQuest(); shieldScene(); return; }
      if (S.flags.tarcza48) { // powrót po scenie z tarczą, bez powtarzania historii napadu
        discoverQuest();
        const d = open(M);
        say(d, M, T, 'Brunon trzyma kielich w obozie na wschód stąd. Pójdziesz po niego?');
        questChoices(d);
        return;
      }
    }
    _priest();
  };
  // v51: krótka kwestia o imionach po kielichu usunięta, zastępuje ją scena 4a w rodzina-v50.js
  // („Pomóż mi przeczytać księgę Dobromira.”). Flaga S.flags.imiona48 ze starych zapisów nadal otwiera krok 2 rodziny.
  window.Mateusz48 = { hasShield };
})();
