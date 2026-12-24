/* przyslugi-v54.js — przysługi dla Jagny (v54.0, design/ZADANIA.md „Romans z Jagną”, dialogi w design/DIALOGI-PRZYSLUGI.md).
 * Każda raz, zażyłość +1: wstążka od Kupca Wojciecha (3 monety) wręczona Jagnie, pomoc przy praniu (godzina, −6 staminy),
 * obrona Jagny przed zaczepką parobka przed łaźnią (zdarzenie losowe, raz dziennie 30% szansy, gdy jesteś blisko Jagny).
 * Dostępne od kroku 2 linii rodziny, dopóki Jagna się nie gniewa. Stan w S.flags.rodz: wstazka (0/1 kupiona/2 dana), pranie, zaczepka, zaczepkaDzien. */
(() => {
  'use strict';
  const CENA = 3, SZANSA = 30, STA_PRANIE = 6, STA_PCHNIECIE = 4;
  const N = { jagna: 'Jagna, córka Bogny', kupiec: 'Kupiec Wojciech', maciek: 'Maciek, parobek' };
  const T = { jagna: 4, kupiec: 9, maciek: 9 };
  const G = 'Giermek';
  const s = (d, k, t) => say(d, N[k], T[k], t);
  const g = (d, t) => say(d, G, -1, t);
  const dzien = () => Math.floor(S.minutes / 1440);
  const fin = () => progress('Zakończ', () => { closeDialog(); save(); render(); });
  function Z(st = S) {
    const r = Romans52.Z(st);
    for (const [k, v] of Object.entries({ wstazka: 0, pranie: 0, zaczepka: 0, zaczepkaDzien: -1 })) if (r[k] === undefined) r[k] = v;
    return r;
  }
  const zaz = (r, n) => { r.zazylosc = Math.max(0, Math.min(10, r.zazylosc + n)); };
  const mozna = r => r.krok >= 2 && !r.jagnaGniew;
  const maWstazke = () => S.p.bag.some(i => i.questId === 'wstazka54');

  /* ── Ikona wstążki ─────────────────────────────────────────────── */
  if (window.Chars39 && Chars39.MISC && !Chars39.MISC.wstazka54) {
    const c = Kolor('--pg-wstazka'), c2 = Kolor('--pg-wstazka-c');
    Chars39.MISC.wstazka54 = `<path d="M24 22L10 12q-4 0-4 6t4 8z" fill="${c}"/><path d="M24 22l14-10q4 0 4 6t-4 8z" fill="${c}"/><path d="M22 23l-8 18 5-2 3 4 3-17zM26 23l8 18-5-2-3 4-3-17z" fill="${c2}"/><rect x="21" y="19" width="6" height="7" rx="1.5" fill="${c2}"/>`;
  }

  /* ── Opcje w rozmowie z Jagną (romans-v52.js) ──────────────────── */
  function opcje() {
    const r = Z(), o = [];
    if (!mozna(r)) return o;
    if (r.wstazka === 1 && maWstazke()) o.push({ text: 'Mam coś dla ciebie.', meta: 'Wręcz jej czerwoną wstążkę.', fn: wstazka });
    if (!r.pranie) o.push({ text: 'Pomóc ci przy praniu?', meta: 'Godzina, −' + STA_PRANIE + ' staminy.', disabled: S.p.sta < STA_PRANIE, fn: pranie });
    return o;
  }
  function wstazka() {
    const r = Z(); if (r.wstazka !== 1) return;
    r.wstazka = 2; zaz(r, 1); S.p.bag = S.p.bag.filter(i => i.questId !== 'wstazka54'); save();
    const d = open(N.jagna);
    para(d, 'Podajesz Jagnie czerwoną wstążkę. Jagna obraca ją w palcach.');
    s(d, 'jagna', 'Z miasta? Nikt mi jeszcze nie dał niczego z miasta.');
    s(d, 'jagna', 'Mama powie, że to próżność. Niech mówi.');
    para(d, 'Jagna od razu wplata wstążkę we włosy.');
    fin();
  }
  function pranie() {
    const r = Z(); if (r.pranie || S.p.sta < STA_PRANIE) return;
    r.pranie = 1; zaz(r, 1); S.p.sta -= STA_PRANIE; addTime(60); save();
    const d = open(N.jagna);
    s(d, 'jagna', 'Ty? Rycerze nie piorą.');
    g(d, 'Nie jestem rycerzem. Jeszcze.');
    s(d, 'jagna', 'No to łap za drugi koniec prześcieradła.');
    para(d, 'Wykręcacie mokre płótno, aż woda przestaje kapać, i rozwieszacie je na sznurach przy łaźni.');
    s(d, 'jagna', 'We dwoje idzie szybciej. Tylko nikomu nie mów, bo jutro przyjdzie pół wsi ze swoimi koszulami.');
    fin();
  }

  /* ── Kupiec Wojciech: wstążka ──────────────────────────────────── */
  // v60: zniżka u kupca za pomoc przy wozie w prologu (prolog-v60.js)
  const cenaW = () => (window.Prolog60 ? Prolog60.cena(CENA) : CENA);
  function kupiec(who, n) {
    const d = open(N.kupiec), CENA = cenaW();
    s(d, 'kupiec', 'Towar z miasta, uczciwa cena. Czego szukasz?');
    choices(d, [
      { text: 'Masz jakąś wstążkę?', meta: 'Koszt: ' + CENA + ' monety.', disabled: S.p.gold < CENA, fn: kupWstazke },
      { text: 'Coś innego.', fn: () => { closeDialog(); _talk(n || who); } },
      { text: 'Do widzenia.', fn: closeDialog }
    ]);
  }
  function kupWstazke() {
    const r = Z(), CENA = cenaW(); if (r.wstazka || S.p.gold < CENA) return;
    S.p.gold -= CENA; r.wstazka = 1;
    S.p.bag.push({ kind: 'quest', questId: 'wstazka54', name: 'Czerwona wstążka', rarity: 1, quest: true, desc: 'Wstążka z miasta, od Kupca Wojciecha. Dla Jagny.' });
    log('Kupujesz czerwoną wstążkę. −' + CENA + ' monety.', 'heal'); save();
    const d = open(N.kupiec);
    s(d, 'kupiec', 'Czerwona, z miasta, jak dla królewny. Dla kogo, nie pytam.');
    fin();
  }

  /* ── Zaczepka przed łaźnią (zdarzenie losowe) ──────────────────── */
  function zaczepka() {
    const r = Z(); if (r.zaczepka) return;
    r.zaczepka = 1; save();
    const d = open('Przed łaźnią', 'scene');
    para(d, 'Przy sznurach z praniem jakiś parobek z karczmy zastępuje Jagnie drogę. Cuchnie piwem.');
    s(d, 'maciek', 'Chodź, łaziebna, umyjesz mi plecy. Zapłacę.');
    s(d, 'jagna', 'Zejdź mi z drogi, Maciek.');
    para(d, 'Parobek łapie ją za nadgarstek.');
    const koniec = (fn, ...linie) => () => {
      const r2 = Z(); fn(r2); save();
      const d2 = open('Przed łaźnią', 'scene');
      for (const [k, t] of linie) k ? s(d2, k, t) : para(d2, t);
      fin();
    };
    choices(d, [
      { text: 'Puść ją.', fn: koniec(r2 => zaz(r2, 1),
        [null, 'Parobek mierzy Cię wzrokiem, zerka na miecz u Twojego boku i puszcza Jagnę.'],
        ['maciek', 'Przecież żartowałem. Już nie można pożartować?'],
        ['jagna', 'Idź żartować do świń.'],
        ['jagna', 'Dziękuję. Maciek jest niegroźny, tylko ma ciężkie łapy.']) },
      { text: 'Odepchnij go.', meta: '−' + STA_PCHNIECIE + ' staminy.', fn: koniec(r2 => { zaz(r2, 1); S.p.sta = Math.max(0, S.p.sta - STA_PCHNIECIE); },
        [null, 'Odpychasz parobka. Zatacza się i ląduje w balii z mydlinami.'],
        ['jagna', 'Teraz to on potrzebuje kąpieli.'],
        [null, 'Maciek gramoli się z balii i odchodzi w stronę karczmy, ociekając wodą.']) },
      { text: 'Odejdź.', fn: koniec(() => {},
        [null, 'Odwracasz się. Za plecami słyszysz trzask policzka i przekleństwo parobka.'],
        ['jagna', 'Dzięki za pomoc, rycerzu.']) }
    ]);
  }
  const blisko = id => { const m = map(), a = hero(), x = m && m.npcs && m.npcs.find(q => q.id === id); return !!x && Math.max(Math.abs(x.x - a.x), Math.abs(x.y - a.y)) <= 3; };
  Hooks.wrap('render', function (_render, ...__a) {
    const out = _render.apply(this, __a);
    try {
      if (S && S.map === 'village' && map().v41 && S.flags && S.flags.rodz && !$('dialog').open && !fighting() && !busy) {
        const r = Z(), dd = dzien();
        if (mozna(r) && !r.zaczepka && r.zaczepkaDzien < dd && blisko('jagna48')) {
          r.zaczepkaDzien = dd;
          if (Math.random() * 100 < SZANSA) zaczepka(); else save();
        }
      }
    } catch (e) { console.warn('[przyslugi54]', e); }
    return out;
  });

  /* ── Rozmowy ───────────────────────────────────────────────────── */
  const _talk = talk;
  talk = function (n = null) {
    if (!S || !canAct() || tutorialLock() || fighting() || (n && !n.id) || !map().v41) return _talk(n);
    const a = hero(), who = n && n.id ? n : map().npcs.find(x => Math.abs(x.x - a.x) + Math.abs(x.y - a.y) <= 1);
    if (!who || Math.abs(who.x - a.x) + Math.abs(who.y - a.y) > 1) return _talk(n);
    const r = Z();
    // Kupiec: wstążka, dopóki jej nie kupiono (żelazo dla Gniewosza ma pierwszeństwo, rodzina-v50.js).
    if (who.id === 'merchant' && mozna(r) && !r.wstazka && !(r.zbroja === 1 && r.zelazo + Items40.countMat('zelazo') < 3)) return kupiec(who, n);
    return _talk(n);
  };

  /* ── Migracja ──────────────────────────────────────────────────── */
  Hooks.wrap('upgradeState33', function (_up, st) { const out = _up(st); if (st && st.p && st.flags && st.flags.rodz) Z(st); return out; });

  window.Przyslugi54 = { Z, opcje, wstazka, pranie, kupiec, kupWstazke, zaczepka };
})();
