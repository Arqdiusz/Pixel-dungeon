'use strict';
/* maruderzy-v73.js — „Maruderzy spod palisady” (M7, v73.0, design/MISJE-WSI.md, sekcja 6). Zleca Radosz po „Zupie dla strażnicy”.
 * Trzech ludzi Brunona siedzi na polanie na wschód od strażnicy (mapa: design/krainy/gen.py, straznica()). Po walce przy ich ognisku
 * zostaje młody Wróbel, a gracz decyduje, co z nim zrobić. Rozmowy z Radoszem otwiera radosz-v72.js (opcja, raport, powitanie).
 * Puszczony Wróbel mówi o tarczy: wpis „Tarcza Pana Dobromira” prowadzi do Brunona (tarcza leży przy nim od v60, prolog-v60.js).
 * Stan: S.flags.marud73 = null → 'walka' → 'wrobel' → 'raport' → 'koniec'; S.flags.wrobel73 = 'oddany' | 'puszczony' | 'zabity';
 *       S.flags.tarcza73 = 1, gdy Wróbel powiedział o tarczy. */
(() => {
  const I = window.Items40;
  const IMIE = 'Wróbel, młody zbój', NAGRODA = 10;
  const WROBEL = { x: 46, y: 12 }, LUP = { x: 49, y: 12 };
  const ZBOJE = [[0, 'club', 45, 12], [0, 'hatchet', 48, 13], [1, 'short', 46, 10]]; // [typ, broń, x, y]
  const mapa = () => S.maps.tower;
  const maruder = (e) => /^marud73-/.test(e.id);
  const koniec = () => { closeDialog(); render(); };
  function ustaw(etap) { S.flags.marud73 = etap; Zadania.sync(S); save(); }
  function wolne(x, y) {
    const m = mapa(), a = hero(), tak = (X, Y) => !blocked(X, Y, m) && !m.npcs.some((n) => n.x === X && n.y === Y) && !m.enemies.some((e) => e.x === X && e.y === Y) && !(S.map === 'tower' && a.x === X && a.y === Y);
    for (let d = 0; d < 6; d++) for (let j = -d; j <= d; j++) for (let i = -d; i <= d; i++) if (Math.max(Math.abs(i), Math.abs(j)) === d && tak(x + i, y + j)) return { x: x + i, y: y + j };
    return { x, y };
  }

  /* ── Walka ─────────────────────────────────────────────────────── */
  function rozstaw() {
    const m = mapa();
    m.enemies = m.enemies.filter((e) => !maruder(e));
    ZBOJE.forEach(([typ, bron, x, y], i) => {
      const p = wolne(x, y), e = enemy('marud73-' + i, typ, p.x, p.y);
      e.bron = bron;
      m.enemies.push(e);
    });
  }
  // Siedzą przy jednym ognisku: kto zaczepi jednego, walczy ze wszystkimi.
  Hooks.wrap('startCombat', function (next, ids, ...reszta) {
    const l = map().enemies;
    if (l.some((e) => ids.includes(e.id) && maruder(e))) ids = [...ids, ...l.filter(maruder).map((e) => e.id)];
    return next(ids, ...reszta);
  });
  Hooks.wrap('defeat', function (next, e) {
    const r = next(e);
    if (maruder(e) && S.flags.marud73 === 'walka' && !map().enemies.some(maruder)) poWalce();
    return r;
  });
  function poWalce() {
    const m = mapa(), p = wolne(WROBEL.x, WROBEL.y);
    m.npcs = m.npcs.filter((n) => n.id !== 'wrobel73');
    m.npcs.push({ id: 'wrobel73', name: IMIE, type: 7, x: p.x, y: p.y, dir: 'down', wander: false, stoi59: true, home: p });
    const s = wolne(LUP.x, LUP.y), kladz = (item) => m.drops.push({ ...s, item });
    kladz({ kind: 'gold', name: 'Monety', qty: 15 });
    kladz(I.matItem('mosiadz', 2));
    kladz(I.matItem('plotno', 2));
    kladz(I.make('weapon', 'hatchet', { rarity: 0 }));
    kladz(I.make('weapon', 'short', { rarity: 0 }));
    log('Maruderzy pokonani. Przy skrzyni leży ich łup, a przy ognisku ktoś się jeszcze rusza.', 'heal');
    ustaw('wrobel');
  }

  /* ── Wróbel ────────────────────────────────────────────────────── */
  function rozstrzygnij(los, glosy) {
    S.flags.wrobel73 = los;
    mapa().npcs = mapa().npcs.filter((n) => n.id !== 'wrobel73');
    ustaw('raport');
    const d = open(IMIE);
    glosy(d);
    progress('Zakończ rozmowę', koniec);
  }
  function wrobel(n) {
    const d = open(n.name), on = (o, t) => say(o, n.name, n.type, t), ja = (o, t) => say(o, 'Giermek', -1, t);
    on(d, 'Nie bij! Ja nikogo nie ruszyłem, ja tylko pilnowałem ognia!');
    on(d, 'Wróbel na mnie wołają. Poszedłem za Brunonem, bo dawał jeść. Potem uciekł do lasu, a my tu zostaliśmy.');
    choices(d, [
      { text: 'Pójdziesz ze mną do Radosza.', meta: 'Osądzą go w grodzie.', fn: () => rozstrzygnij('oddany', (o) => {
        on(o, 'Do strażnika? On mnie powiesi!');
        ja(o, 'Nie on. Sąd w grodzie zdecyduje.');
        Zadania.slawa(2, 'maruder oddany pod sąd');
      }) },
      { text: 'Idź i nie wracaj.', meta: 'Puścisz go wolno.', fn: () => rozstrzygnij('puszczony', (o) => {
        Zadania.przydomek('litosciwy');
        if (S.story.bossDefeated) {
          on(o, 'Naprawdę? To idę do domu, do matki. Jak kto spyta o Brunona, powiem, że już nikogo nie okradnie.');
          return;
        }
        on(o, 'Naprawdę? To ja też ci coś powiem. Brunon siedzi w lesie, w obozie za palisadą. Ma tam tarczę, którą zabrał rycerzowi.');
        S.world.known.forest = true;
        S.flags.tarcza73 = 1;
        Zadania.sync(S);
      }) },
      { text: 'Zabij go.', meta: 'Tego nie cofniesz.', fn: () => rozstrzygnij('zabity', (o) => {
        para(o, 'Nie zdążył nawet wstać. Ognisko trzaska dalej, jakby nic się nie stało.');
        Zadania.przydomek('srogi');
        Zadania.slawa(-1, 'zabity bezbronny chłopak');
      }) },
    ]);
  }

  /* ── Radosz (wołane z radosz-v72.js) ───────────────────────────── */
  const opcja = (n) => (S.flags.marud73 ? null : { text: 'Co to za dym za drzewami?', fn: () => zlecenie(n) });
  function zlecenie(n) {
    const d = open(n.name), m = (t) => say(d, n.name, n.type, t);
    m('Tam siedzą resztki bandy Brunona, pod starą palisadą na wschodzie. Trzech, może czterech. Łupią, kogo złapią na trakcie.');
    m('Sam ich nie ruszę, bo wieży nie zostawię. A ty masz dwie nogi i jeszcze konia.');
    choices(d, [
      { text: 'Pójdę tam.', meta: 'Walka z trzema naraz. Najedz się przedtem i odpocznij.', fn: () => {
        rozstaw();
        S.p.bag.push({ kind: 'quest', questId: 'list73', name: 'List Radosza', qty: 1, rarity: 0, desc: 'Dla księdza Mateusza. Radosz pisał go kawałkiem węgla.' });
        log('Otrzymano: List Radosza.', 'heal');
        ustaw('walka');
        const d2 = open(n.name);
        say(d2, n.name, n.type, 'Weź jeszcze ten list do księdza Mateusza. Jak padnę, niech wie, kto pilnował traktu.');
        progress('Zakończ rozmowę', koniec);
      } },
      { text: 'Jeszcze nie teraz.', fn: () => Materialy66.wroc(n) },
    ]);
  }
  const O_WROBLU = {
    oddany: ['Chłopak siedzi pod wieżą i chlipie. Dałem mu zupy, niech ma. Jutro zabierze go wóz do grodu.', 'A to nagroda za zbója, dziesięć monet. Należy ci się.'],
    puszczony: ['Puściłeś najmłodszego? Miękkie serce.', 'Ja w jego wieku kradłem kury. Tylko nikomu nie mów.'],
    zabity: ['Znalazłem tego najmłodszego.', 'Wojna to wojna. Ale to było dziecko.'],
  };
  function raport(n) {
    if (S.flags.marud73 !== 'raport') return false;
    const d = open(n.name), los = S.flags.wrobel73;
    say(d, n.name, n.type, 'Dymu już nie widać. Trakt wolny.');
    for (const t of O_WROBLU[los]) say(d, n.name, n.type, t);
    if (los === 'oddany') {
      S.p.gold += NAGRODA;
      log('Radosz płaci za schwytanego zbója: ' + NAGRODA + ' monet.', 'heal');
    }
    ustaw('koniec');
    progress('Zakończ rozmowę', koniec);
    return true;
  }
  const powitanie = () => (S.flags.wrobel73 === 'zabity' && S.flags.marud73 === 'koniec' ? 'Ogień się pali. Siadaj.' : S.flags.marud73 === 'walka' ? 'Dalej się dymi pod starą palisadą. Uważaj tam na siebie.' : !S.flags.marud73 ? 'Siadaj, giermku. Tylko popatrz na wschód. Tam za drzewami znowu się dymi.' : null);

  /* ── List dla Mateusza i rozmowa z Wróblem ─────────────────────── */
  const list = () => S.p.bag.findIndex((i) => i.questId === 'list73');
  function oddajList(n) {
    S.p.bag.splice(list(), 1);
    const d = open(n.name);
    say(d, 'Giermek', -1, 'List od Radosza, ze strażnicy.');
    say(d, n.name, n.type, '„Jak padnę, niech ksiądz pośle tu kogoś młodszego”. A niżej, że zupa mu smakowała.');
    say(d, n.name, n.type, 'Dwadzieścia lat pilnuje tego traktu i ani razu się nie poskarżył. Pomodlę się za niego.');
    log('List Radosza oddany.', 'heal');
    save();
    progress('Dobrze.', () => Materialy66.wroc(n));
  }
  Hooks.wrap('talk', function (next, n = null) {
    if (!S || !S.flags || !S.flags.marud73 || !canAct() || tutorialLock() || fighting() || asMaster() || $('dialog').open) return next(n);
    const a = hero(), obok = (x) => Math.abs(x.x - a.x) + Math.abs(x.y - a.y) <= 1;
    const kto = n ? (n.id ? n : null) : map().npcs.find(obok);
    if (!kto || !obok(kto)) return next(n);
    if (kto.id === 'wrobel73') return wrobel(kto);
    if (kto.id === 'priest' && list() >= 0) return oddajList(kto);
    return next(n);
  });

  /* ── Dziennik, EXP, znacznik nad głową ─────────────────────────── */
  const cel = { map: 'tower', x: 47, y: 12 };
  const WPIS = {
    oddany: 'Oddałeś Wróbla Radoszowi. Osądzą go w grodzie.',
    puszczony: 'Puściłeś Wróbla wolno.',
    zabity: 'Zabiłeś Wróbla, choć się nie bronił.',
  };
  Zadania.DEF.marud73 = {
    tytul: 'Maruderzy spod palisady', kto: 'Radosz, strażnik traktu', gdzie: 'Leśna strażnica', slawa: 0,
    etap: (st) => (st.flags && st.flags.marud73) || null,
    etapy: {
      walka: { t: 'Rozbij obóz maruderów pod starą palisadą, na wschód od strażnicy. List od Radosza zanieś przy okazji Mateuszowi.', wpis: 'Radosz widzi dym na wschodzie. To resztki bandy Brunona.', znak: 'tower', cel },
      wrobel: { t: 'Przy ognisku maruderów został młody zbój. Zdecyduj, co z nim zrobić.', wpis: 'Pokonałeś maruderów. Przy ognisku kuli się najmłodszy z nich.', znak: 'tower', cel },
      raport: { t: 'Wróć do Radosza i powiedz mu, że trakt jest wolny.', wpis: 'Sprawa z młodym zbójem jest rozstrzygnięta.', znak: 'tower' },
      koniec: { t: (st) => 'Trakt pod strażnicą jest wolny. ' + (WPIS[st.flags.wrobel73] || ''), wpis: 'Radosz wie już, że trakt jest wolny.', koniec: true },
    },
  };
  Zadania.DEF.tarcza73 = {
    tytul: 'Tarcza Pana Dobromira', kto: 'Wróbel, młody zbój', gdzie: 'Las', slawa: 0,
    etap: (st) => (st.flags && st.flags.tarcza73 ? (st.story && st.story.bossDefeated ? 'koniec' : 'szukaj') : null),
    etapy: {
      szukaj: { t: 'Brunon ma w obozie w lesie tarczę Twojego pana. Odbierz mu ją.', wpis: 'Wróbel zdradził, gdzie Brunon trzyma tarczę Pana Dobromira.', znak: 'forest', cel: { map: 'forest', x: 25, y: 11 } },
      koniec: { t: 'Brunon pokonany. Tarcza Rodu leżała przy nim w obozie.', wpis: 'Brunon już nikomu niczego nie zabierze.', koniec: true },
    },
  };
  Exp67.KAMIENIE.push(['marud73', 60, 'maruderzy spod palisady', (st) => st.flags.marud73 === 'koniec']);
  Ruch59.AKTYWNI.wrobel73 = [/młody zbój/, false];

  // Portret: na razie wariant Olka z kolorami pożyczonymi od innych (grafika przyjdzie później).
  const H = Chars39.HEROES;
  H.wrobel73 = { ...H.olek, look: { ...H.olek.look, hair: H.kupiec.look.hair, herald: H.rolnik.look.herald } };
  Chars39.NAMED['Wróbel'] = 'wrobel73';

  window.Maruderzy73 = { pali: () => !!S && ['walka', 'wrobel'].includes(S.flags.marud73), opcja, raport, powitanie, rozstaw, maruder };
})();
