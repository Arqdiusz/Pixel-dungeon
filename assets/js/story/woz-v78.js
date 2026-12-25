'use strict';
/* woz-v78.js — „Wóz Wojciecha” (M6, design/MISJE-WSI.md, sekcja 6): naprawa wozu z prologu na Wilczym trakcie.
 * Oś kuje Gniewosz (2 żelaza), koło robi Jakub (za darmo, gdy ma od gracza robotę, inaczej 10 monet), a po bójce z nim Gniewosz
 * (2 żelaza, 10 monet, dwa dni). Przy wozie czekają dwa wilki Basiora. Po naprawie wóz znika z traktu (mapa road1 maluje się
 * od nowa bez wraku) i stoi w Brzezinach przy kramie, a Wojciech ma większy zapas materiałów.
 * Zapłata: pełna → ceny u Wojciecha wyższe o 10%, same trzewiki → niższe o 10% (Prolog60.cena pyta Woz78.ceny()).
 * Stan: S.flags.woz78 = null → 'czesci' → 'woz' → 'naprawa' → 'koniec'; S.flags.zaplata78 = 'pelna' | 'trzewiki'; S.misje78.koloOd. */
(() => {
  const M = window.Misje78, I = window.Items40;
  const OS_ZELAZO = 2, KOLO_CENA = 10, KOLO_ZELAZO = 2, KOLO_DNI = 2, ZAPLATA = 25;
  const WILKI = [[49, 20], [52, 20]], CEL = { map: 'road1', x: 50, y: 19 };
  const stan = () => S.flags.woz78;
  const wilk = (e) => /^woz78-/.test(e.id);
  const trzebaKola = () => stan() === 'czesci' && !M.ma('kolo78') && !M.dane().koloOd;

  /* ── Części ────────────────────────────────────────────────────── */
  function komplet() {
    if (stan() !== 'czesci' || !M.ma('os78') || !M.ma('kolo78')) return;
    WILKI.forEach(([x, y], i) => M.postawWroga('road1', 'woz78-' + i, 3, x, y));
    log('Masz oś i koło. Wóz Wojciecha czeka na Wilczym trakcie, za mostkiem.', 'scene');
    M.etap('woz78', 'woz');
  }
  M.grupa(/^woz78-/);
  function maszKolo() {
    M.daj('kolo78', 'Koło do wozu', 'Nowe koło do wozu Kupca Wojciecha. Ledwo mieści się w jukach.', true);
    delete M.dane().koloOd;
    komplet();
  }
  function opcjeJakuba(n) {
    if (!trzebaKola()) return [];
    const darmo = S.flags.jakub78 === 'robota';
    return [{ text: 'Potrzebuję koła do wozu Wojciecha.', meta: darmo ? 'Za darmo, po znajomości.' : 'Koszt: ' + M.monety(KOLO_CENA) + '.', disabled: !darmo && S.p.gold < KOLO_CENA, fn: () => {
      if (!darmo) S.p.gold -= KOLO_CENA;
      const o = M.okno(n);
      o.m(darmo ? 'Dla ciebie za darmo. Gdyby nie ty, dalej liczyłbym muchy na suficie.' : 'Mam jedno na ukończeniu. Dziesięć monet i jest twoje.');
      maszKolo();
      o.koniec();
    } }];
  }
  M.dodaj('gniewosz', {
    opcje(n) {
      if (stan() !== 'czesci') return [];
      const zel = I.countMat('zelazo'), o = [], od = M.dane().koloOd;
      if (!M.ma('os78')) o.push({ text: 'Wykuj oś do wozu Wojciecha.', meta: 'Żelazo ' + Math.min(zel, OS_ZELAZO) + '/' + OS_ZELAZO + ', ok. 2 godzin.', disabled: zel < OS_ZELAZO, fn: () => {
        I.takeMat('zelazo', OS_ZELAZO);
        addTime(120);
        M.daj('os78', 'Oś do wozu', 'Okuta oś do wozu Kupca Wojciecha, robota Gniewosza. Ta już nie pęknie.', true);
        const d = M.okno(n);
        d.m('Grubsza niż tamta. Prędzej pęknie wóz niż ona.');
        if (!M.ma('kolo78')) d.m(S.flags.jakub78 === 'sila' ? 'Koło zrobiłby Jakub, ale z tobą nie gada. Trudno, okuję ci stare, tylko to potrwa.' : 'Koło zrobi ci Jakub Bednarz. Drewna nikt tu lepiej nie gnie.');
        komplet();
        d.koniec();
      } });
      if (S.flags.jakub78 === 'sila' && trzebaKola()) o.push({ text: 'Zrób też koło, Jakub ze mną nie gada.', meta: 'Żelazo ' + Math.min(zel, KOLO_ZELAZO) + '/' + KOLO_ZELAZO + ' i ' + M.monety(KOLO_CENA) + ', dwa dni.', disabled: zel < KOLO_ZELAZO || S.p.gold < KOLO_CENA, fn: () => {
        I.takeMat('zelazo', KOLO_ZELAZO);
        S.p.gold -= KOLO_CENA;
        M.dane().koloOd = S.minutes + KOLO_DNI * 1440;
        save();
        const d = M.okno(n);
        d.m('Trzeba było z nim po dobroci. Ja jestem od żelaza, nie od drewna. Przyjdź za dwa dni.');
        d.koniec();
      } });
      if (od) o.push({ text: 'Koło gotowe?', meta: S.minutes >= od ? '' : 'Jeszcze nie. Dwa dni od zamówienia.', disabled: S.minutes < od, fn: () => {
        const d = M.okno(n);
        d.m('Krzywe nie jest, reszty nie obiecuję. Bierz.');
        maszKolo();
        d.koniec();
      } });
      return o;
    },
  });

  /* ── Wilki przy wozie ──────────────────────────────────────────── */
  Hooks.wrap('defeat', function (next, e) {
    const r = next(e);
    if (wilk(e) && stan() === 'woz' && !S.maps.road1.enemies.some(wilk)) {
      M.usunNpc('road1', 'wojciech60');
      M.postawNpc('road1', { id: 'wojciech60', name: 'Kupiec Wojciech', type: 9 }, CEL.x, CEL.y);
      log('Wilki pokonane. Zza mostka wychodzi Wojciech z workiem narzędzi.', 'scene');
      M.etap('woz78', 'naprawa');
    }
    return r;
  });

  /* ── Wojciech ──────────────────────────────────────────────────── */
  function zlecenie(n) {
    const o = M.okno(n);
    if (S.flags.kupiec60 === 1) {
      o.m('Pamiętasz mój wóz? Postawiliście go na koła. Pozbierałem skrzynie, załatałem płótno, ruszyłem i po dziesięciu krokach pękła oś. Wóz znowu na boku.');
      o.m('Leży tam do dziś, za mostkiem. Do Brzezin doszedłem pieszo i handluję tym, co uniosłem na plecach.');
    } else if (S.flags.kupiec60 === undefined) {
      o.m('Mój wóz leży na Wilczym trakcie, za mostkiem. Zbóje przewrócili go i obrali do czysta. Oś pęknięta, jedno koło w drzazgach.');
      o.m('Handluję tu tym, co uniosłem na plecach. Reszta moknie w rowie.');
    } else {
      o.m('Pamiętasz mój wóz? Leży tam, gdzie go zostawiliście. Oś pęknięta, jedno koło w drzazgach.');
      o.m('Handluję tu tym, co uniosłem na plecach. Reszta moknie w rowie.');
    }
    o.m('Oś zrobi Gniewosz, koło Jakub, bo jako jedyny w okolicy umie giąć drewno. Pomożesz? Zapłacę dwadzieścia pięć monet i dołożę buty, jakich nie widziałeś.');
    o.wybor([
      { text: 'Pomogę.', meta: 'Oś od Gniewosza, koło od Jakuba, potem Wilczy trakt.', fn: () => {
        M.etap('woz78', 'czesci');
        const d = M.okno(n);
        d.m('Wiedziałem! Zbierz części, a ja pójdę zaraz za tobą. Znaczy, jak już będzie bezpiecznie.');
        d.koniec();
      } },
      { text: 'Nie teraz.', fn: () => Materialy66.wroc(n) },
    ]);
  }
  const CZEKA = {
    czesci: 'Oś od Gniewosza, koło od Jakuba. Ja w tym czasie policzę straty jeszcze raz.',
    woz: 'Jedź przodem, za mostek na Wilczym trakcie. Pójdę zaraz za tobą, tylko kram zamknę.',
    naprawa: 'Wróciłem po młotek. Czekaj na mnie przy wozie, zaraz tam będę.',
  };
  M.dodaj('merchant', {
    tekst: () => (S.flags.jama78 === 'koniec' ? 'Trakt czysty, wozy jadą. Mam nawet stal z grodu!' : stan() === 'koniec' ? 'Póki Basior żyje, żaden inny wóz tu nie przejedzie. Ja też drugi raz nie próbuję.' : CZEKA[stan()] || 'Towar z miasta, uczciwa cena. Czego szukasz?'),
    opcje: (n) => (!stan() ? [{ text: 'Co z twoim wozem?', fn: () => zlecenie(n) }] : stan() === 'koniec' && !S.flags.jama78 ? [{ text: 'Co z tym Basiorem?', fn: () => {
      const o = M.okno(n);
      o.m('Siwy, wielki, z rozdartym uchem. Siemek z łąk mówi, że co noc bierze mu owce.');
      o.m('Pogadaj z nim. Kto ubije tę bestię, ten otworzy trakt dla całej wsi.');
      o.wroc();
    } }] : []),
  });
  function zaplata(n, jaka) {
    S.flags.zaplata78 = jaka;
    if (jaka === 'pelna') S.p.gold += ZAPLATA;
    Zadania.przydomek(jaka === 'pelna' ? 'chciwy' : 'litosciwy');
    S.p.bag.push(I.makeUnique('gonca'));
    log('Zapłata Wojciecha: Trzewiki Gońca' + (jaka === 'pelna' ? ' i ' + M.monety(ZAPLATA) : '') + '.', 'heal');
    M.etap('woz78', 'koniec');
    const o = M.okno(n);
    o.m(jaka === 'pelna' ? 'Umowa to umowa. Ale po tylu stratach u mnie teraz wszystko o grosz droższe, także dla ciebie.' : 'Naprawdę? Giermku, jesteś lepszym człowiekiem, niż myślałem. U mnie zawsze kupisz taniej.');
    o.m('Buty bierz. Nosił je goniec, który nigdy się nie spóźnił. No, raz. Dlatego są na sprzedaż.');
    o.koniec('Wracaj do Brzezin');
    M.usunNpc('road1', 'wojciech60');
  }
  function naprawa(n) {
    const o = M.okno(n);
    o.m('To jego wilki, Basiora. Ta bestia nie dała za wygraną. Dobrze, że ty też nie.');
    o.p('Podważacie wóz drągiem, wbijacie nową oś i zakładacie koło. Schodzi na tym dobra godzina.');
    if (M.ma('os78') || M.ma('kolo78')) { M.zabierz('os78'); M.zabierz('kolo78'); addTime(60); save(); }
    o.m('Stoi! Teraz zapłata. Nie ukrywam, że połowę towaru zjadła wilgoć, a drugą wilki.');
    o.wybor([
      { text: 'Biorę, ile było umówione.', meta: ZAPLATA + ' monet i Trzewiki Gońca. Wojciech będzie sprzedawał drożej.', fn: () => zaplata(n, 'pelna') },
      { text: 'Zostaw monety, wystarczą buty.', meta: 'Trzewiki Gońca. Wojciech będzie sprzedawał taniej.', fn: () => zaplata(n, 'trzewiki') },
    ]);
  }
  M.dodaj('wojciech60', { rozmowa: (n) => (stan() === 'naprawa' ? (naprawa(n), true) : false) });

  /* ── Ceny i zapas ──────────────────────────────────────────────── */
  const ceny = () => (S && S.flags && { pelna: 1.1, trzewiki: 0.9 }[S.flags.zaplata78]) || 1;
  M.pilnuj(() => {
    const po = stan() === 'koniec';
    Materialy66.RZEM.merchant.sprzedaje = { zelazo: [4, po ? 8 : 4], plotno: [5, po ? 6 : 3], mosiadz: [12, po ? 2 : 1], ...(S.flags.jama78 === 'koniec' ? { stal: [22, 1] } : {}) };
    return false;
  });

  /* ── Wóz na mapie ──────────────────────────────────────────────── */
  // Wilczy trakt ma trzy wersje mapy tekstowej: wrak na boku (W, koła w, skrzynie c, koń h), wóz postawiony w prologu
  // (bez W i w: rysujemy stojący wóz, skrzynie zostają w błocie) i pusto po naprawie.
  // v84: w prologu po pomocy wóz stoi; po prologu pęka oś i wóz znowu leży, aż do końca zadania.
  const Z_WOZEM = KR.PLAN.road1.tekst;
  const wytnij = (re) => Z_WOZEM.split('\n').map((r, y) => (y >= 16 && y <= 18 ? r.slice(0, 48) + r.slice(48).replace(re, '.') : r)).join('\n');
  const TEKST = { lezy: Z_WOZEM, stoi: wytnij(/[Ww]/g), brak: wytnij(/[Wwch]/g) };
  const STOI = { x: 49, y: 17 }, ZRODLO = { x: 50 * 32 + 8, y: 16 * 32 + 14 };
  const wrak = (st) => (st.flags && st.flags.woz78 === 'koniec' ? 'brak' : st.prologue && !st.prologue.done && st.flags && st.flags.kupiec60 === 1 ? 'stoi' : 'lezy');
  const widziane = new WeakMap();
  function ustawWrak(st) {
    const m = st && st.maps && st.maps.road1;
    if (!m || !m.obstacles || !m.kr) return;
    const w = wrak(st);
    if (widziane.get(m) === w) return;
    KR.PLAN.road1.tekst = TEKST[w];
    m.obstacles = KR.kraina('road1').obs.map((o) => ({ ...o }));
    widziane.set(m, w);
  }
  Hooks.wrap('upgradeState33', function (next, st) {
    const r = next(st);
    ustawWrak(st);
    return r;
  });
  Hooks.wrap('blocked', function (next, x, y, m = map()) {
    return next(x, y, m) || (!!S && m === S.maps.road1 && wrak(S) === 'stoi' && y === STOI.y && x >= STOI.x && x < STOI.x + 3);
  });

  // v84: dym z tlącego się płótna i kurz nad wrakiem, dopóki trwa prolog. Przed rozmową gęsto, potem już tylko smużki.
  const dymTu = () => S && S.map === 'road1' && S.prologue && !S.prologue.done && wrak(S) !== 'brak';
  const wOknie = (x, y) => x > cam.x - 80 && x < cam.x + VW() / cam.scale + 80 && y > cam.y - 120 && y < cam.y + VH() / cam.scale + 60;
  function dym(c, t) {
    const mocno = !S.prologue.traveller, kol = [Kolor('--kr-dym1'), Kolor('--kr-dym2'), Kolor('--kr-dym3')], kurz = Kolor('--kr-kurz');
    const n = mocno ? 14 : 6, px = (v) => Math.round(v / 2) * 2;
    c.save();
    for (let i = 0; i < n; i++) {
      const okres = 4 + (i % 3) * 0.7, f = (t / okres + i / n) % 1, x0 = ZRODLO.x + ((i * 23) % 44) - 22;
      const x = x0 + f * f * 30 + Math.sin(t * 1.4 + i * 1.7) * 3, y = ZRODLO.y - f * (mocno ? 78 : 54), s = px(4 + f * (mocno ? 10 : 6));
      c.globalAlpha = (f < 0.15 ? f / 0.15 : 1 - (f - 0.15) / 0.85) * (mocno ? 0.6 : 0.38);
      c.fillStyle = kol[f < 0.35 ? 0 : f < 0.7 ? 1 : 2];
      c.fillRect(px(x - s / 2), px(y - s / 2), s, s);
      c.fillRect(px(x - s / 2 + s * 0.35), px(y - s / 2 - s * 0.35), px(s * 0.7), px(s * 0.7));
    }
    if (mocno) for (let i = 0; i < 7; i++) { // kurz osiada przy ziemi, rozchodzi się na boki
      const f = (t / 3.1 + i / 7) % 1, x = ZRODLO.x - 30 + ((i * 37) % 70) + (i % 2 ? 1 : -1) * f * 16, y = 18 * 32 + 20 - f * 12, s = px(3 + f * 5);
      c.globalAlpha = (1 - f) * 0.45;
      c.fillStyle = kurz;
      c.fillRect(px(x), px(y), s, px(s * 0.6));
    }
    c.restore();
  }
  const _zycie = KR.zycie;
  KR.zycie = function (c, ...r) {
    _zycie.call(this, c, ...r);
    if (!S || S.map !== 'road1') return;
    if (wrak(S) === 'stoi') c.drawImage(Trakt68.wozImg(), STOI.x * 32 - 4, (STOI.y + 1) * 32 - 74);
    if (dymTu() && wOknie(ZRODLO.x, ZRODLO.y)) dym(c, performance.now() / 1000);
  };
  let ostatnio = 0;
  const _loop = loop;
  loop = function (now) {
    if (now - ostatnio > 110 && S && !titleActive && active() && !busy && !$('dialog').open && !motions.size && !document.hidden && dymTu() && wOknie(ZRODLO.x, ZRODLO.y)) {
      ostatnio = now;
      draw();
    }
    _loop(now);
  };
  const MIEJSCE = { x: 23, y: 24 };
  Hooks.wrap('blocked', function (next, x, y, m = map()) {
    return next(x, y, m) || (!!S && !!S.flags && stan() === 'koniec' && m === S.maps.village && y === MIEJSCE.y && x >= MIEJSCE.x && x < MIEJSCE.x + 3);
  });
  const _ambient = V41.ambient;
  V41.ambient = function (c, ...r) {
    _ambient.call(this, c, ...r);
    if (S && S.map === 'village' && S.flags && stan() === 'koniec') c.drawImage(Trakt68.wozImg(), MIEJSCE.x * 32 - 4, (MIEJSCE.y + 1) * 32 - 74);
  };

  /* ── Dziennik i EXP ────────────────────────────────────────────── */
  const czesci = (st) => {
    const ma = (id) => [...st.p.bag, ...(st.p.juki || [])].some((i) => i.questId === id);
    return 'Zdobądź części do wozu. Oś: ' + (ma('os78') ? 'masz' : 'Gniewosz, dwa żelaza') + '. Koło: ' + (ma('kolo78') ? 'masz' : (st.flags.jakub78 === 'sila' ? 'Gniewosz, dwa żelaza i dziesięć monet' : 'Jakub Bednarz')) + '.';
  };
  Zadania.DEF.woz78 = {
    tytul: 'Wóz Wojciecha', kto: 'Kupiec Wojciech', gdzie: 'Wilczy trakt', slawa: 4, etap: (st) => (st.flags && st.flags.woz78) || null,
    etapy: {
      czesci: { t: czesci, wpis: 'Wóz z Wilczego traktu wciąż leży za mostkiem. Kupiec Wojciech prosi o pomoc w naprawie.', znak: 'village' },
      woz: { t: 'Jedź na Wilczy trakt, za mostek. Przy wozie kręcą się wilki.', wpis: 'Masz oś i koło.', znak: 'road1', cel: CEL },
      naprawa: { t: 'Pomóż Wojciechowi naprawić wóz na Wilczym trakcie.', wpis: 'Wilki przy wozie pokonane.', znak: 'road1', cel: CEL },
      koniec: { t: (st) => 'Wóz stoi w Brzezinach. ' + (st.flags.zaplata78 === 'pelna' ? 'Wojciech zapłacił w całości, ale sprzedaje drożej.' : 'Wojciech sprzedaje Ci taniej.'), wpis: 'Wóz Wojciecha znowu jeździ.', koniec: true },
    },
  };
  Exp67.KAMIENIE.push(['woz78', 60, 'wóz Wojciecha', (st) => st.flags.woz78 === 'koniec']);

  window.Woz78 = { trzebaKola, maszKolo, opcjeJakuba, ceny, MIEJSCE, ustawWrak, wrak };
})();
