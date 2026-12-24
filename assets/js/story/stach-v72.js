'use strict';
/* stach-v72.js — „Dzik w kapuście” (M3, v72.0, design/MISJE-WSI.md, sekcja 5): Stach, pole kapusty w Brzezinach.
 * Ślady prowadzą od płotu do legowiska nad rzeką (wpis w m.hunt43 z polem dzik72). Dzika można ustrzelić w mini-grze
 * polowania (forage-v43.js) albo pokonać w walce. Potem gracz decyduje o mięsie: dla siebie, dla wsi albo dla Radosza (radosz-v72.js).
 * Stach sprzedaje odtąd warzywa, a po podziale mięsa ze wsią za pół ceny.
 * Stan: S.flags.dzik72 = null → 'trop' → 'ubity' → 'koniec'; S.flags.mieso72 = 'ja' | 'wies' | 'radosz';
 *       S.stach72 = { dzien, sprzedane, dzieki: { id: 1 } }. */
(() => {
  const I = window.Items40, F = window.Forage43;
  const ID = 'stach', BRZEG = [[37, 37], [37, 36], [37, 35], [37, 39]], SKORY = 2, MIESO = 4, CENA = 2, NA_DZIEN = 4;
  // Typ wroga dopisany po bandach (bandy-v66.js). Kolejność TYPES jest w zapisach, więc nowe typy tylko za tym.
  const DZIK = TYPES.push({
    name: 'Dzik', level: 2, hp: 20, sta: 26, cost: 7, d: [3, 5], range: 1, color: '#4f4238', beast: 'boar', special: 'Szarża', opis: 'Schyla łeb i pędzi prosto przed siebie.',
    lup: { gold: [0, 0], gear: 0, pool: [], potion: 0 },
  }) - 1;
  const stan = () => (S.stach72 = S.stach72 || { dzien: -1, sprzedane: 0, dzieki: {} });
  const dzien = () => Math.floor(S.minutes / 1440);
  const koniec = () => { closeDialog(); render(); };

  /* ── Ślady i legowisko ─────────────────────────────────────────── */
  // Najkrótsza droga od Stacha do legowiska: na jej polach widać odciśnięte racice.
  function droga(m, z, cel) {
    const q = [{ ...z, p: null }], byl = new Set([z.x + ',' + z.y]);
    for (const c of q) {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = c.x + dx, y = c.y + dy, k = x + ',' + y;
        if (x === cel.x && y === cel.y) {
          const out = [];
          for (let o = c; o.p; o = o.p) out.unshift([o.x, o.y]);
          return out;
        }
        if (byl.has(k) || blocked(x, y, m)) continue;
        byl.add(k);
        q.push({ x, y, p: c });
      }
    }
    return [];
  }
  function poloz() {
    const m = S.maps.village, n = m.npcs.find((x) => x.id === ID), zajete = [...m.npcs, hero()];
    const wolne = BRZEG.find(([x, y]) => !blocked(x, y, m) && !zajete.some((o) => o.x === x && o.y === y));
    const p = wolne ? { x: wolne[0], y: wolne[1] } : F.near(m, ...BRZEG[0], 5);
    m.hunt43 = (m.hunt43 || []).filter((g) => !g.dzik72);
    m.hunt43.push({ ...p, day: dzien(), dzik72: true, slady: droga(m, n.home || n, p) });
  }
  function legowisko(g) {
    const d = open('Legowisko dzika'), umie = F.hs().learned;
    para(d, 'Połamane trzciny, zryta ziemia i zapach, od którego Chaber kręci nosem. W środku coś chrapie.');
    choices(d, [
      { text: 'Strzel z łuku.', meta: umie ? 'Polowanie, ok. 1 godziny. Spudłujesz, to uskakuj.' : 'Nie umiesz jeszcze polować. Nauczy Cię Bartosz w lesie.', disabled: !umie, fn: () => { closeDialog(); F.Hunt.start(g); } },
      { text: 'Wejdź w trzciny z bronią.', meta: 'Walka z dzikiem.', fn: () => {
        closeDialog();
        const m = map(), e = enemy('dzik72', DZIK, g.x, g.y, true);
        m.hunt43 = m.hunt43.filter((x) => x !== g);
        m.enemies.push(e);
        startCombat([e.id], 'Dzik wypada z trzcin.', true);
      } },
      { text: 'Nie teraz.', fn: koniec },
    ]);
  }
  function ubity() {
    if (S.flags.dzik72 !== 'trop') return;
    S.flags.dzik72 = 'ubity';
    log('Dzik nie żyje. Wróć do Stacha.', 'heal');
    Zadania.sync(S);
    save();
  }
  Hooks.wrap('defeat', function (next, e) {
    const r = next(e);
    if (e.id === 'dzik72') ubity();
    return r;
  });
  Hooks.wrap('fog32', function (next, c) {
    const g = S.map === 'village' && S.flags.dzik72 === 'trop' && (map().hunt43 || []).find((x) => x.dzik72);
    if (g) {
      c.fillStyle = Kolor('--slad-dzika');
      const zajete = [hero(), ...map().npcs];
      for (const [i, [x, y]] of g.slady.entries()) {
        if (!known32(x, y) || zajete.some((o) => o.x === x && (o.y === y || o.y === y + 1))) continue;
        const [px, py] = g.slady[i - 1] || [x - 1, y], poziomo = py === y;
        for (const [a, b] of [[7, 11], [21, 18]]) { // dwa odciski racic, każdy z dwóch kresek
          const X = x * 32 + (poziomo ? a : b), Y = y * 32 + (poziomo ? b : a);
          c.fillRect(X, Y, poziomo ? 5 : 2, poziomo ? 2 : 5);
          c.fillRect(X + (poziomo ? 0 : 3), Y + (poziomo ? 3 : 0), poziomo ? 5 : 2, poziomo ? 2 : 5);
        }
      }
    }
    return next(c);
  });

  /* ── Rozmowy ze Stachem ────────────────────────────────────────── */
  function przyjmij(n) {
    S.flags.dzik72 = 'trop';
    poloz();
    Zadania.sync(S);
    save();
    const d = open(n.name);
    say(d, n.name, n.type, 'Przychodzi nocą od rzeki. Ślady są przy płocie, idź za nimi.');
    progress('Zakończ rozmowę', koniec);
  }
  function pierwsza(n) {
    const d = open(n.name);
    say(d, n.name, n.type, 'Ty, gołowąsie. Chcesz zarobić? Dzik zrył mi pół zagonu.');
    say(d, n.name, n.type, 'Jeśli go nie ubijesz, zimą będziemy gryźć korę.');
    const biore = { text: 'Zajmę się nim.', fn: () => przyjmij(n) };
    choices(d, [biore, { text: 'Nie umiem polować.', fn: () => {
      const d2 = open(n.name);
      say(d2, n.name, n.type, 'To się naucz. Bartosz w lesie pomoże. Albo idź na niego z tym, co masz w ręku, tylko potem nie płacz.');
      choices(d2, [biore, { text: 'Wrócę później.', fn: koniec }]);
    } }, { text: 'Teraz nie mogę.', fn: koniec }]);
  }
  const wezMieso = () => {
    const n = MIESO - I.addFood('meat', MIESO);
    if (n) { map().drops.push({ x: hero().x, y: hero().y, item: I.foodItem('meat', n) }); log('Część mięsa się nie mieści i leży u Twoich stóp.', 'miss'); }
  };
  const PODZIAL = {
    ja: { glos: 'Twoje prawo. Dziękuję, nic więcej.', robi: () => { wezMieso(); Zadania.przydomek('chciwy'); } },
    wies: { glos: 'Ho! Ludzie będą o tobie gadali przez tydzień. A warzywa masz u mnie za pół ceny.', robi: () => Zadania.przydomek('litosciwy') },
    radosz: { glos: 'Żołnierzowi? Niech mu będzie. Tylko niech pilnuje traktu, a nie śpi.', robi: wezMieso },
  };
  function podziel(n, k) {
    S.flags.mieso72 = k;
    S.flags.dzik72 = 'koniec';
    PODZIAL[k].robi();
    I.addMat('skora', SKORY);
    log('Stach oddaje Ci skóry z dzika: ' + SKORY + '.', 'heal');
    Zadania.sync(S);
    save();
    const d = open(n.name);
    say(d, n.name, n.type, PODZIAL[k].glos);
    progress('Zakończ rozmowę', koniec);
  }
  function poWalce(n) {
    const d = open(n.name);
    say(d, n.name, n.type, 'Ubiłeś?');
    say(d, 'Giermek', -1, 'Leży przy rzece.');
    say(d, n.name, n.type, 'Zdejmę z niego dwie dobre skóry, są twoje. Mięso też. Ale pół wsi czeka na coś do garnka.');
    choices(d, [
      { text: 'Mięso zatrzymam.', meta: 'Dostaniesz: mięso ×' + MIESO + '.', fn: () => podziel(n, 'ja') },
      { text: 'Podzielę się ze wsią.', meta: 'Oddasz całe mięso.', fn: () => podziel(n, 'wies') },
      ...(['zupa', 'gulasz'].includes(S.flags.zupa72) ? [{ text: 'Radosz pod wieżą przymiera głodem.', meta: 'Weźmiesz mięso ×' + MIESO + ' na gulasz dla strażnicy.', fn: () => podziel(n, 'radosz') }] : []),
    ]);
  }
  const cena = () => (S.flags.mieso72 === 'wies' ? CENA / 2 : CENA);
  const monety = (n) => n + (n === 1 ? ' moneta' : ' monety');
  function kram(n, glos) {
    const z = stan(), c = cena();
    if (z.dzien !== dzien()) Object.assign(z, { dzien: dzien(), sprzedane: 0 });
    const zostalo = NA_DZIEN - z.sprzedane, d = open(n.name);
    say(d, n.name, n.type, glos || (S.flags.mieso72 === 'wies' ? 'Kapusta rośnie, dzik nie ryje, ludzie syci. Bierz, co chcesz, za pół ceny.' : 'Kapusta odbija. Chcesz kupić, to kupuj.'));
    choices(d, [
      { text: 'Kup warzywa.', meta: zostalo ? 'Koszt: ' + monety(c) + ' za sztukę. Na dziś zostało: ' + zostalo + '.' : 'Na dziś wszystko sprzedane.', disabled: !zostalo || S.p.gold < c, fn: () => {
        if (!I.addFood('veggie', 1)) return kram(n, 'A gdzie ty to schowasz? Sakwa ci pęka.');
        S.p.gold -= c;
        z.sprzedane++;
        log('Kupione u Stacha: warzywa ×1. −' + monety(c) + '.', 'heal');
        save();
        render();
        kram(n, 'Prosto z ziemi.');
      } },
      { text: 'Do widzenia.', fn: koniec },
    ]);
  }
  const ROZMOWA = {
    trop: (n) => {
      const d = open(n.name);
      say(d, n.name, n.type, 'Ślady są przy płocie. Idź za nimi do rzeki, tam się wyleguje.');
      progress('Zakończ rozmowę', koniec);
    },
    ubity: poWalce,
    koniec: (n) => kram(n),
  };

  // Po podziale mięsa ze wsią każde z trojga dziękuje raz, potem zwykła rozmowa.
  const DZIEKI = {
    bogdan: 'Stach mówił, że podzieliłeś się dzikiem. Garnek pełny, ludzie siedzą cicho i jedzą. Dziękuję.',
    c3: 'Dostałam swój kawałek dzika. Dawno u nas tak nie pachniało. Dziękuję.',
    c0: 'Słyszałam, że dzik poszedł do ludzi, a nie do twojej sakwy. Dobrze zrobiłeś.',
  };
  function podziekuj(n) {
    stan().dzieki[n.id] = 1;
    save();
    const d = open(n.name);
    say(d, n.name, n.type, DZIEKI[n.id]);
    progress('Na zdrowie.', () => Materialy66.wroc(n));
  }
  Hooks.wrap('talk', function (next, n = null) {
    if (!S || !S.prologue || !S.prologue.done || S.map !== 'village' || !canAct() || tutorialLock() || fighting() || asMaster() || $('dialog').open) return next(n);
    const a = hero(), obok = (x) => Math.abs(x.x - a.x) + Math.abs(x.y - a.y) <= 1;
    const kto = n ? (n.id ? n : null) : map().npcs.find(obok);
    if (!kto || !obok(kto)) return next(n);
    if (kto.id === ID) { log('Rozmowa: ' + kto.name); return (ROZMOWA[S.flags.dzik72] || pierwsza)(kto); }
    if (S.flags.mieso72 === 'wies' && DZIEKI[kto.id] && !stan().dzieki[kto.id]) return podziekuj(kto);
    return next(n);
  });

  /* ── Dziennik, EXP, znacznik nad głową ─────────────────────────── */
  const WPIS = {
    ja: 'Zatrzymałeś mięso z dzika. Stach jest wdzięczny, choć chłodno.',
    wies: 'Podzieliłeś mięso z dzika ze wsią. Ludzie mówią o Tobie dobrze.',
    radosz: 'Wziąłeś mięso z dzika na gulasz dla Radosza.',
  };
  Zadania.DEF.dzik72 = {
    tytul: 'Dzik w kapuście', kto: 'Stach, rolnik', gdzie: 'Brzeziny', slawa: 3,
    etap: (st) => (st.flags && st.flags.dzik72) || null,
    etapy: {
      trop: { t: 'Idź po śladach racic od pola Stacha do rzeki i ubij dzika. Łukiem albo bronią, którą masz.', wpis: 'Stach prosi, byś ubił dzika, który niszczy jego zagon. Ślady prowadzą do rzeki.', znak: 'village' },
      ubity: { t: 'Dzik nie żyje. Wróć do Stacha.', wpis: 'Dzik leży przy rzece.', znak: 'village' },
      koniec: { t: (st) => WPIS[st.flags.mieso72] || '', wpis: 'Dzik nie ryje już w kapuście. Stach sprzedaje warzywa.', koniec: true },
    },
  };
  Exp67.KAMIENIE.push(['dzik72', 50, 'dzik w kapuście', (st) => st.flags.dzik72 === 'koniec']);
  Ruch59.AKTYWNI[ID] = [/Stach/, true];

  window.Stach72 = { DZIK, legowisko, ubity, cena };
})();
