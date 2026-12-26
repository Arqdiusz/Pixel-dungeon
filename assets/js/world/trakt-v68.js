'use strict';
/* trakt-v68.js — Trakt zamkowy i przejezdni kupcy (v68.0, design/MISJE-WSI.md, sekcja 12.2).
 * Kraina „capital” (mapa: design/krainy/gen.py, trakt(); malarz: kraina-v58.js, brama): droga z Brzeziny do bramy zamku.
 * Raz na 2–3 dni przy północnym wyjściu z Brzeziny staje wóz jednego z trzech kupców i czeka do 15:00.
 * Gracz jedzie przodem, wóz nie jest prowadzony po planszy: gdy gracz dotrze pod bramę przed 18:00, kupiec już tam jest.
 * Losowanie wrogów robi bandy-v66.js (KRAINY.capital). Jeśli banda dalej stoi na trakcie, nagroda jest o połowę mniejsza.
 * Stan: S.trakt68 = { stan, kto, dzien, nast, los, obrany, pomoc: { id: ile razy } }
 *   stan: null (nikogo nie ma), 'czeka' (we wsi), 'jedzie' (przyjęte), 'brama' (nagroda czeka), 'handel' (po nagrodzie), 'zawrocil'. */
(() => {
  const I = window.Items40;
  const OD = 6, OFERTA_DO = 15, KRES = 18, SZANSA = 45, SZANSA_WOZ = 70, EXP = 20, ZNIZKA = 0.8;
  // Miejsca: kupiec, lewy górny kafel wozu (zajmuje 3 pola), koń w zaprzęgu.
  const MIEJSCE = { village: { kupiec: [10, 3], woz: [11, 2] }, capital: { kupiec: [32, 12], woz: [28, 11] } };
  const PLAC = 6; // z tylu pól od kupca liczy się, że gracz dojechał

  const mat = (k, n) => [I.MAT[k][0].toLowerCase() + ' ×' + n, () => I.addMat(k, n)];
  const monety = (n) => [n + ' monet', () => { S.p.gold += n; }];
  const razem = (a, b) => [a[0] + ' i ' + b[0], () => { a[1](); b[1](); }];
  const mikstury = (n) => [n === 3 ? '3 mikstury' : n + ' mikstury', () => {
    for (let i = 0; i < n; i++) { const k = i % 2 ? 'sta' : 'hp'; if (!I.addPotion(k, 1)) map().drops.push({ x: hero().x, y: hero().y, item: potion(k, 1) }); }
  }];
  const KUPCY = {
    gerard68: {
      imie: 'Gerard, sukiennik', type: 9, dopelniacz: 'Gerarda',
      prosba: ['Dzień dobry. Wiozę sukno do zamku, cały wóz.', 'Straży nie mam ani jednej. Na trakcie za wsią widziano ludzi z nożami, a ja mam tylko łokieć do mierzenia.'],
      brama: 'Sukno całe i suche. Dawno tak spokojnie nie jechałem.', obrany: 'Wyszli zza drzew, kiedy byłeś już daleko. Pół wozu wzięli.',
      pelna: () => [mat('plotno', 4), razem(mat('skora', 2), mat('mosiadz', 1)), monety(18)],
      polowa: () => [mat('plotno', 2), razem(mat('skora', 1), mat('mosiadz', 1)), monety(9)],
      towar: { plotno: [4, 4], skora: [5, 2] },
    },
    tomko68: {
      imie: 'Tomko, żelaźnik', type: 9, dopelniacz: 'Tomka',
      prosba: ['Stój no, chłopcze. Sztaby wiozę do zamku i trzy beczki gwoździ.', 'Wóz ciężki, koń stary. Jak mnie kto napadnie, to nawet nie ucieknę.'],
      brama: 'Wszystkie sztaby na miejscu. Liczyłem dwa razy.', obrany: 'Dopadli mnie przy moście. Co udźwignęli, to wzięli. Udźwignęli sporo.',
      pelna: () => [mat('zelazo', 4), mat('stal', 1), monety(18)],
      polowa: () => [mat('zelazo', 2), mat('mosiadz', 1), monety(9)],
      towar: { zelazo: [4, 5], stal: [22, 1] },
    },
    mira68: {
      imie: 'Mira, handlarka', type: 4, dopelniacz: 'Miry',
      prosba: ['Jedziesz może w stronę zamku? Mam wosk, miód i garnki.', 'Ostatnim razem straciłam na tym trakcie pół towaru. Drugi raz sama nie pojadę.'],
      brama: 'Ani jeden garnek nie pękł. A już się żegnałam z miodem.', obrany: 'Znowu to samo miejsce i znowu pół wozu. Miód też wzięli.',
      pelna: () => [mat('mosiadz', 2), mikstury(3), monety(18)],
      polowa: () => [mat('mosiadz', 1), mikstury(2), monety(9)],
      towar: { mosiadz: [12, 2], plotno: [5, 2] },
    },
  };
  const ID = Object.keys(KUPCY);
  for (const id of ID) Materialy66.RZEM[id] = { sprzedaje: KUPCY[id].towar };

  const dzien = (st = S) => Math.floor(st.minutes / 1440);
  const godz = (st = S) => (st.minutes % 1440) / 60;
  function Z(st = S) {
    if (!st.trakt68) {
      // kto już trochę przeżył w Brzezinie, spotyka pierwszego kupca od razu; nowa gra: następnego dnia
      const stary = (st.p.level || 1) > 1 || (st.quest && st.quest.stage === 'completed');
      st.trakt68 = { stan: null, kto: null, dzien: -1, nast: dzien(st) + (stary ? 0 : 1), los: 0, obrany: 0, nr: 0, pomoc: {} };
    }
    return st.trakt68;
  }

  /* ── Kto gdzie stoi ────────────────────────────────────────────── */
  const gdzieWoz = (z) => (['czeka', 'jedzie'].includes(z.stan) ? 'village' : ['brama', 'handel'].includes(z.stan) ? 'capital' : null);
  function ustaw(st = S) {
    const z = Z(st), tu = gdzieWoz(z);
    for (const id of ['village', 'capital']) {
      const m = st.maps[id];
      if (!m) continue;
      const jest = m.npcs.some((n) => n.id === z.kto);
      if (m.npcs.some((n) => KUPCY[n.id] && (id !== tu || n.id !== z.kto))) m.npcs = m.npcs.filter((n) => !KUPCY[n.id] || (id === tu && n.id === z.kto));
      if (id === tu && !jest) {
        const [x, y] = MIEJSCE[id].kupiec, K = KUPCY[z.kto];
        m.npcs.push({ id: z.kto, name: K.imie, type: K.type, x, y, dir: 'down', wander: false, stoi59: true, home: { x, y } });
      }
    }
  }
  function odjazd(z, stan = null) {
    z.stan = stan;
    z.nast = dzien() + 2 + Math.floor(Math.random() * 2);
    ustaw();
  }
  // Zegar: przyjazd, odjazd i termin. Zwraca true, gdy coś się zmieniło.
  function zegar() {
    if (!S || !S.prologue || !S.prologue.done || !S.maps.capital || fighting()) return false;
    const z = Z(), d = dzien(), h = godz();
    if (z.stan === 'jedzie' && (d > z.dzien || h >= KRES)) {
      log('Zapadł wieczór. ' + KUPCY[z.kto].imie.split(',')[0] + ' nie ruszy po ciemku i zawraca wóz.', 'miss');
      odjazd(z, 'zawrocil');
      return true;
    }
    if (z.stan === 'czeka' && (d > z.dzien || h >= KRES)) { odjazd(z); return true; }
    if (z.stan === 'handel' && d > z.dzien) { odjazd(z); return true; }
    if ((!z.stan || z.stan === 'zawrocil') && d >= z.nast && h >= OD && h < OFERTA_DO) {
      const a = hero(), [wx, wy] = MIEJSCE.village.woz;
      if (S.map === 'village' && Math.abs(a.x - wx) + Math.abs(a.y - wy) < 6) return false; // nie na oczach gracza
      Object.assign(z, { stan: 'czeka', kto: ID[z.nr % ID.length], dzien: d, los: 0, obrany: 0, nr: z.nr + 1 });
      if (S.npc59) delete S.npc59[z.kto];
      ustaw();
      if (S.map === 'village') log('Przy północnym wyjściu z Brzeziny stoi wóz kupca.', 'scene');
      return true;
    }
    return false;
  }
  const banda = () => S.maps.capital.enemies.filter((e) => !(e.hp <= 0));
  function dojazd() {
    const z = Z(), a = hero(), [x, y] = MIEJSCE.capital.kupiec;
    if (z.stan !== 'jedzie' || S.map !== 'capital' || fighting() || Math.abs(a.x - x) + Math.abs(a.y - y) > PLAC) return false;
    z.obrany = banda().length ? 1 : 0;
    z.stan = 'brama';
    if (S.npc59) delete S.npc59[z.kto];
    ustaw();
    log(z.obrany ? 'Wóz wjeżdża na plac, ale plandeka jest rozcięta i połowy towaru nie ma.' : 'Wóz wjeżdża na plac pod bramą. Droga była czysta.', z.obrany ? 'miss' : 'heal');
    return true;
  }
  Hooks.wrap('render', function (next, ...args) {
    try { if (S && S.maps && !busy && !$('dialog').open && (zegar() || dojazd())) save(); } catch (e) { console.warn('[trakt68]', e); }
    return next(...args);
  });

  /* ── Zagrożenie na trakcie ─────────────────────────────────────── */
  const zJaru = Bandy66.KRAINY.road1.grupy;
  Bandy66.KRAINY.capital = { get szansa() { return S && Z().stan === 'jedzie' ? SZANSA_WOZ : SZANSA; }, grupy: zJaru };
  // Przejazd z wozem zawsze losuje od nowa, nawet gdy gracz był tu już dzisiaj.
  Hooks.wrap('useExit', function (next, e, ...rest) {
    const z = S && S.maps.capital && e && e.to === 'capital' ? Z() : null;
    if (z && z.stan === 'jedzie' && !z.los) {
      z.los = 1;
      if (S.bandy66 && !banda().length) delete S.bandy66.capital;
    }
    return next(e, ...rest);
  });

  /* ── Rozmowy ───────────────────────────────────────────────────── */
  const koniec = (t = 'Zakończ') => progress(t, () => { closeDialog(); save(); render(); });
  function przyjmij(n) {
    const z = Z(), K = KUPCY[n.id], d = open(n.name);
    z.stan = 'jedzie';
    if (S.zadania) delete S.zadania.trakt68; // każdy przejazd to nowy wpis w dzienniku
    save();
    say(d, n.name, n.type, 'Jedź przodem i patrz na drogę. Ruszę, gdy będzie czysto.');
    say(d, n.name, n.type, 'Spotkamy się na placu pod bramą. Byle przed wieczorem, po ciemku nie pojadę.');
    para(d, 'Przejedź Trakt zamkowy do bramy przed 18:00. Kto zostanie na drodze, zatrzyma wóz ' + K.dopelniacz + '.', 'fine');
    koniec('W drogę');
  }
  function prosba(n) {
    const z = Z(), K = KUPCY[n.id], d = open(n.name);
    if (z.pomoc[n.id]) say(d, n.name, n.type, 'To znowu ty. Dobrze się składa, znowu jadę do zamku i znowu ' + (n.type === 4 ? 'sama' : 'sam') + '.');
    else for (const t of K.prosba) say(d, n.name, n.type, t);
    say(d, n.name, n.type, 'Pojedziesz przodem? Zapłacę monetami albo towarem, sam wybierzesz.');
    const pozno = godz() >= OFERTA_DO;
    choices(d, [
      { text: 'Pojadę przodem.', meta: pozno ? 'Za późno na dziś. Kupcy ruszają przed 15:00.' : 'Trakt zamkowy do bramy, przed 18:00.', disabled: pozno, fn: () => przyjmij(n) },
      { text: 'Nie teraz.', fn: closeDialog },
    ]);
  }
  function nagroda(n) {
    const z = Z(), K = KUPCY[n.id], d = open(n.name);
    say(d, n.name, n.type, z.obrany ? K.obrany : K.brama);
    say(d, n.name, n.type, z.obrany ? 'Umowa to umowa, ale dam tyle, ile mi zostało.' : 'Umowa to umowa. Co wybierasz?');
    choices(d, (z.obrany ? K.polowa() : K.pelna()).map(([t, daj]) => ({
      text: t[0].toUpperCase() + t.slice(1) + '.',
      fn: () => {
        if (z.stan !== 'brama') return;
        const pierwszy = !z.pomoc[n.id];
        daj();
        z.stan = 'handel';
        z.pomoc[n.id] = (z.pomoc[n.id] || 0) + 1;
        log('Zapłata od ' + K.dopelniacz + ': ' + t + '.', 'heal');
        if (pierwszy) Exp67.daj(EXP, 'droga z kupcem do zamku');
        save();
        const d2 = open(n.name);
        say(d2, n.name, n.type, 'Bierz, należy ci się.');
        say(d2, n.name, n.type, pierwszy ? 'Stoję tu do jutra. A jak znów będę w Brzezinie, dla ciebie policzę taniej.' : 'Stoję tu do jutra. Dla ciebie taniej, jak zawsze.');
        koniec();
      },
    })));
  }
  function rozmowa(n) {
    const z = Z();
    if (z.stan === 'brama') return nagroda(n);
    if (z.stan === 'czeka') return prosba(n);
    const d = open(n.name);
    say(d, n.name, n.type, z.stan === 'jedzie' ? 'Koń zaprzężony. Ruszę za tobą, gdy droga będzie czysta.' : 'Towar rozłożony. Patrz śmiało.');
    progress('Do widzenia', closeDialog); // „Pokaż materiały na handel” dopisuje materialy-v66.js
  }
  Hooks.wrap('talk', function (next, n = null) {
    if (!S || !canAct() || tutorialLock() || fighting()) return next(n);
    const a = hero(), obok = (x) => Math.abs(x.x - a.x) + Math.abs(x.y - a.y) <= 1;
    const who = n && n.id ? n : map().npcs.find(obok);
    return who && KUPCY[who.id] && obok(who) ? rozmowa(who) : next(n);
  });
  // Komu raz pomogłeś, ten sprzedaje taniej (materialy-v66.js pyta o cenę).
  const cena = (id, n) => (KUPCY[id] && Z().pomoc[id] ? Math.max(1, Math.round(n * ZNIZKA)) : n);

  /* ── Dziennik i znaczniki ──────────────────────────────────────── */
  const cel = (id) => ({ map: id, x: MIEJSCE[id].kupiec[0], y: MIEJSCE[id].kupiec[1] });
  Zadania.DEF.trakt68 = {
    tytul: 'Wóz do zamku', kto: 'Przejezdny kupiec', gdzie: 'Trakt zamkowy', slawa: 0,
    etap: (st) => (st.trakt68 ? { jedzie: 'jedzie', brama: 'brama', handel: 'koniec', zawrocil: 'zawrocil' }[st.trakt68.stan] || null : null),
    etapy: {
      jedzie: { t: (st) => 'Przejedź przed wieczorem do bramy zamku. Wóz ' + KUPCY[st.trakt68.kto].dopelniacz + ' ruszy, gdy droga będzie czysta.', wpis: 'Obiecałeś kupcowi, że pojedziesz przodem do bramy zamku.', znak: 'capital', cel: cel('capital') },
      brama: { t: (st) => 'Odbierz zapłatę na placu pod bramą. Szukaj ' + KUPCY[st.trakt68.kto].dopelniacz + '.', wpis: 'Wóz dojechał na plac pod bramą.', znak: 'capital', cel: cel('capital') },
      koniec: { t: 'Wóz dojechał, zapłata odebrana.', wpis: 'Kupiec zapłacił za bezpieczną drogę.', koniec: true },
      zawrocil: { t: 'Zapadł wieczór i kupiec zawrócił. Za kilka dni przyjedzie następny.', wpis: 'Nie zdążyłeś przed wieczorem. Kupiec zawrócił.', koniec: true },
    },
  };
  Object.assign(Ruch59.AKTYWNI, { gerard68: [/Gerard/, true], tomko68: [/Tomk/, true], mira68: [/Mir[ay]/, true] });

  /* ── Wygląd ────────────────────────────────────────────────────── */
  // Wóz z plandeką i koniem; kolory krain (--kr-*), rysowany raz do obrazu.
  let obraz = null, motyw = null;
  function wozImg() {
    const { kepa, C } = KR.kraina('capital').mal;
    if (obraz && motyw === C) return obraz;
    motyw = C;
    const c = (obraz = document.createElement('canvas')), g = ((c.width = 104), (c.height = 76), c.getContext('2d'));
    const R = (x, y, w, h, k) => { g.fillStyle = k; g.fillRect(x, y, w, h); };
    R(6, 68, 92, 6, 'rgba(40,30,24,.28)');
    for (let i = 0; i < 74; i += 2) { const h = 30 + Math.round(6 * Math.sin((i / 74) * Math.PI)); R(14 + i, 46 - h, 2, h, C.plotno[i % 18 < 2 ? 1 : i < 20 ? 4 : i < 54 ? 3 : 2]); }
    R(14, 14, 4, 32, C.plotno[1]); R(84, 16, 4, 30, C.plotno[1]);
    R(8, 44, 86, 14, C.deska[2]); R(8, 44, 86, 3, C.deska[4]); R(8, 51, 86, 2, C.deska[1]); R(8, 56, 86, 2, C.deska[0]);
    R(0, 52, 10, 3, C.deska[1]);
    for (const x of [26, 76]) {
      for (let a = 0; a < 24; a++) { const t = (a / 24) * Math.PI * 2; R(Math.round(x + Math.cos(t) * 11) - 2, Math.round(59 + Math.sin(t) * 11) - 2, 4, 4, C.deska[a < 12 ? 0 : 1]); }
      for (let a = -9; a <= 9; a++) { R(x + a, 58, 1, 2, C.deska[3]); R(x - 1, 59 + a, 2, 1, C.deska[3]); }
      R(x - 3, 56, 6, 6, C.deska[0]);
    }
    kepa(g, 92, 40, 6, 5, C.deska, 12);
    return c;
  }
  function rysujWoz(c) {
    const z = S && S.trakt68, tu = z && gdzieWoz(z);
    if (!tu || tu !== S.map) return;
    const [x, y] = MIEJSCE[tu].woz;
    Ludziki.cien(c, x * T - 12, (y + 1) * T - 4, 16);
    Ludziki.kon(c, x * T - 12, (y + 1) * T - 4, 'gniady', 'left', null, null, true);
    c.drawImage(wozImg(), x * T - 4, (y + 1) * T - 74);
  }
  Hooks.wrap('blocked', function (next, x, y, m = map()) {
    if (next(x, y, m)) return true;
    const z = S && S.trakt68, tu = z && z.stan && gdzieWoz(z);
    if (!tu || m !== S.maps[tu]) return false;
    const [wx, wy] = MIEJSCE[tu].woz;
    return y === wy && x >= wx && x < wx + 3;
  });
  const _ambient = V41.ambient, _zycie = KR.zycie;
  V41.ambient = function (c, ...r) { _ambient.call(this, c, ...r); rysujWoz(c); };
  KR.zycie = function (c, ...r) { _zycie.call(this, c, ...r); rysujWoz(c); };

  // Portrety: na razie rysowane z gotowych postaci, kolory z nich pożyczone (grafiki przyjdą później).
  const H = Chars39.HEROES, wariant = (p, twarz, look) => ({ ...p, face: { ...p.face, ...twarz }, look: { ...p.look, ...look } });
  H.gerard68 = wariant(H.kupiec, { eyes: 'round', mouth: 'flat', extras: ['wrinkles'] }, { hair: H.mateusz.look.hair, beard: 'full', herald: H.dobromir.look.herald });
  H.tomko68 = wariant(H.rolnik, { mouth: 'smirk' }, { hair: H.kupiec.look.hair, beard: 'full' });
  H.mira68 = wariant(H.bogna, {}, { hair: H.kupiec.look.hair });
  Object.assign(Chars39.NAMED, { Gerard: 'gerard68', Tomko: 'tomko68', Mira: 'mira68' });

  /* ── Stare zapisy i strażnik bramy ─────────────────────────────── */
  const STRAZNIK = { id: 'brama68', name: 'Strażnik bramy', type: 6, x: 36, y: 9, dir: 'down', wander: false, stoi59: true, home: { x: 36, y: 9 },
    text: 'Bramy nie otwieramy, taki rozkaz. Kupcy handlują tutaj, na placu.' };
  function mapy(ms) {
    const v = ms.village, m = ms.capital;
    if (!v || !m) return;
    for (const e of v.exits || []) if (e.to === 'capital') { Object.assign(e, { tx: 16, ty: m.h - 3, label: 'Trakt zamkowy' }); delete e.locked; }
    m.name = 'Trakt zamkowy';
    m.exits = [{ x: 16, y: m.h - 2, to: 'village', tx: 9, ty: 2, label: 'Brzezina' }];
    if (!m.npcs.some((n) => n.id === STRAZNIK.id)) m.npcs.push(clone(STRAZNIK));
  }
  Hooks.wrap('makeMaps', function (next, ...args) { const ms = next(...args); mapy(ms); return ms; });
  Hooks.wrap('upgradeState33', function (next, st) {
    const r = next(st);
    if (st && st.maps && st.maps.capital && st.flags && !st.flags.trakt68) { mapy(st.maps); st.flags.trakt68 = 1; }
    return r;
  });

  window.Trakt68 = { wozImg, KUPCY, MIEJSCE, Z, zegar, dojazd, ustaw, cena, rozmowa, gdzieWoz };
})();
