'use strict';
/* mlyn-v78.js — „Koło stoi” (M4, design/MISJE-WSI.md, sekcja 6) i owies dla Chabra u Wojtka (dalszy ciąg M5).
 * W młynie pękł żelazny czop. Gniewosz wykuje nowy z trzech sztab: gracz daje swoje albo kupuje ostatnie u kowala. Czop jest gotowy rano.
 * Póki młyn stoi, koło na mapie się nie kręci (krainy-v63.js pyta Mlyn78.chodzi()). Po naprawie Roch sprzedaje owies, a miska
 * strawy u Bogdana jest o monetę tańsza (meals-v44.js). Ceny owsa u Rocha zależą też od „Barwnika Anny” (barwnik-v78.js).
 * Stan: S.flags.mlyn78 = null → 'zelazo' → 'kucie' → 'czop' → 'koniec'; S.misje78.czopOd = minuta, od której czop jest gotowy,
 *       S.misje78.mlynDzien = dzień naprawy; S.flags.owies78 = null → 'przynies' → 'koniec'. */
(() => {
  const M = window.Misje78, I = window.Items40;
  const SZTABY = 3, CENA_SZTAB = 18, OWIES = 3, CENA_OWSA = 3, NA_DZIEN = 4, ENERGIA = 2;
  const stan = () => S.flags.mlyn78;
  const chodzi = () => !!S && !!S.flags && stan() === 'koniec';

  /* ── Roch ──────────────────────────────────────────────────────── */
  function zlecenie(n) {
    const o = M.okno(n);
    o.m('Młyn stoi. Pękł czop, na którym trzyma się koło. Cała wieś będzie jeść ziarno jak kury.');
    o.m('Gniewosz mówi, że wykuje nowy, jak mu ktoś przyniesie żelaza. A skąd ja mam żelazo? Z mąki?');
    o.wybor([
      { text: 'Zajmę się tym.', meta: 'Gniewosz potrzebuje żelaza ×' + SZTABY + '.', fn: () => {
        M.etap('mlyn78', 'zelazo');
        const d = M.okno(n);
        d.m('Ty? No dobrze. Jak koło ruszy, worek owsa jest twój. Koń ci podziękuje.');
        d.koniec();
      } },
      { text: 'Teraz nie mogę.', fn: M.koniec },
    ]);
  }
  function naprawa(n) {
    M.zabierz('czop78');
    addTime(120);
    M.dane().mlynDzien = M.dzien();
    M.etap('mlyn78', 'koniec');
    M.jedzenie('owies', OWIES);
    const o = M.okno(n);
    o.p('Wbijacie czop we dwóch, Roch luzuje zastawkę. Koło drga, skrzypi i rusza.');
    if (S.flags.zelazo78 === 'swoje') o.m('Oddałeś własne żelazo? Pierwszy taki, co daje, a nie bierze.');
    else o.m('Słyszysz? Tak ma skrzypieć młyn. Już zapomniałem, jak to brzmi.');
    o.m('Masz worek owsa, jak obiecałem. Wystarczy na trzy karmienia. Więcej ci sprzedam, tanio.');
    log('Młyn znowu miele. Owies ×' + OWIES + ' od Rocha.', 'heal');
    o.koniec();
  }
  const POWTORKA = {
    zelazo: 'Bez trzech sztab Gniewosz nawet młota nie podniesie. Mierzył już tę oś.',
    kucie: 'Gniewosz kuje? To dobrze. Rano koło powinno ruszyć.',
    czop: 'Gdzie masz ten czop? Bez niego koła nie ruszę.',
  };
  function cenaOwsa() {
    if (S.flags.zosia78 === 'wydana') return CENA_OWSA + 2;
    const d = M.dane(), od = Math.max(d.mlynDzien || 0, d.zosiaDzien || 0);
    return S.flags.zosia78 === 'przemilczana' && M.dzien() < od + 7 ? CENA_OWSA - 1 : CENA_OWSA;
  }
  M.dodaj('miller', {
    rozmowa(n) {
      if (!stan()) return zlecenie(n), true;
      if (stan() === 'czop' && M.ma('czop78')) return naprawa(n), true;
      return false;
    },
    tekst: () => (chodzi() ? (S.flags.zosia78 === 'wydana' ? 'Moją córkę po wsi obgadujesz? Kupuj i idź.' : 'Koło chodzi, mąka się sypie. Czego chcieć więcej?') : POWTORKA[stan()]),
    opcje: (n) => (chodzi() ? [{ text: 'Sprzedaj mi owies dla konia.', meta: M.monety(cenaOwsa()) + ' za porcję.', fn: () => M.kram(n, 'owies', cenaOwsa(), NA_DZIEN, 'Suchy, bez plew. Koń wyliże ci rękę.') }] : []),
  });

  /* ── Gniewosz ──────────────────────────────────────────────────── */
  function kuj(n, skad) {
    if (skad === 'swoje' ? !I.takeMat('zelazo', SZTABY) : S.p.gold < CENA_SZTAB) return;
    if (skad === 'kupione') S.p.gold -= CENA_SZTAB;
    else Zadania.przydomek('litosciwy');
    S.flags.zelazo78 = skad;
    M.dane().czopOd = (M.dzien() + 1) * 1440 + 360;
    M.etap('mlyn78', 'kucie');
    log(skad === 'swoje' ? 'Oddajesz Gniewoszowi żelazo ×' + SZTABY + '.' : 'Kupujesz u Gniewosza trzy sztaby na czop. −' + M.monety(CENA_SZTAB) + '.', 'info');
    const o = M.okno(n);
    o.m(skad === 'swoje' ? 'Mogłeś z tego mieć lepszą broń. Zapamiętam to.' : 'Trzymałem je na podkowy. No nic, konie poczekają.');
    o.m('Czop musi stygnąć powoli. Przyjdź rano.');
    o.koniec();
  }
  function czop(n) {
    const o = M.okno(n);
    o.m('Pękł czop koła, żelazny, gruby jak moja ręka. Trzy sztaby na niego trzeba. Mniej się nie da, ta oś trzyma całe koło.');
    o.m('Mam jeszcze trzy ostatnie. Za darmo ich nie oddam, bo sam żyję z żelaza.');
    const mam = I.countMat('zelazo');
    o.wybor([
      { text: 'Weź moje żelazo.', meta: 'Oddasz: żelazo ' + Math.min(mam, SZTABY) + '/' + SZTABY + '. Dadzą je też rzeczy po zbójach.', disabled: mam < SZTABY, fn: () => kuj(n, 'swoje') },
      { text: 'Kupię twoje sztaby.', meta: 'Koszt: ' + M.monety(CENA_SZTAB) + '. Masz ' + S.p.gold + '.', disabled: S.p.gold < CENA_SZTAB, fn: () => kuj(n, 'kupione') },
      { text: 'Wrócę później.', fn: () => Materialy66.wroc(n) },
    ]);
  }
  M.dodaj('gniewosz', {
    opcje(n) {
      if (!stan()) return S.flags.graty70 ? [{ text: 'Co słychać we wsi?', fn: () => {
        const o = M.okno(n);
        o.m('Roch znów był. Czop mu pękł i młyn stoi. Ja mogę kuć, tylko żelaza brak.');
        o.m('Jak chcesz pomóc, idź do niego. Młyn jest na wschód od wsi.');
        o.wroc();
      } }] : [];
      if (stan() === 'zelazo') return [{ text: 'Roch potrzebuje czopa do młyna.', fn: () => czop(n) }];
      if (stan() === 'kucie') {
        const juz = S.minutes >= M.dane().czopOd;
        return [{ text: 'Czop do młyna gotowy?', meta: juz ? '' : 'Będzie rano.', disabled: !juz, fn: () => {
          M.daj('czop78', 'Czop młyński', 'Gruby kawał żelaza prosto z kuźni Gniewosza. Na nim trzyma się koło młyna. Zanieś go Rochowi.');
          M.etap('mlyn78', 'czop');
          const o = M.okno(n);
          o.m('Gotowy. Ciężki, więc nie upuść sobie na nogę. I powiedz Rochowi, żeby go smarował, a nie tylko chwalił.');
          o.koniec();
        } }];
      }
      return [];
    },
  });

  /* ── Wojtek: owies dla Chabra ──────────────────────────────────── */
  function owies(n) {
    const o = M.okno(n), h = S.p.horse;
    if (!S.flags.owies78) {
      o.m('Słyszałem, że młyn chodzi. Przynieś worek owsa, to pokażę ci, ile taki koń zniesie.');
      M.etap('owies78', 'przynies');
    } else o.m('I co z tym owsem? Chaber już mi zagląda do żłobu.');
    const mam = I.countFood('owies');
    o.wybor([
      { text: 'Proszę, cały worek.', meta: 'Oddasz: owies ' + Math.min(mam, OWIES) + '/' + OWIES + '. Dwie porcje wrócą do Ciebie.', disabled: mam < OWIES, fn: () => {
        I.takeFood('owies', 1); // Wojtek zużywa jedną porcję, dwie odsypuje z powrotem
        h.maxPower += ENERGIA;
        h.power = Math.min(h.maxPower, h.power + ENERGIA);
        addTime(60);
        log('Wojtek oporządził Chabra: +' + ENERGIA + ' do największej energii, na stałe.', 'heal');
        M.etap('owies78', 'koniec');
        const d = M.okno(n);
        d.p('Wojtek podnosi Chabrowi kopyto za kopytem, poprawia podkowy i daje mu garść owsa z ręki.');
        d.m('Podkowa była luźna, dlatego się męczył. Teraz pójdzie dalej, zobaczysz.');
        d.m('Resztę owsa masz na drogę. A jak zabraknie, to i ode mnie kupisz.');
        d.koniec();
      } },
      { text: 'Przyniosę później.', fn: M.koniec },
    ]);
  }
  M.dodaj('c2', {
    tekst: () => (S.flags.owies78 === 'koniec' ? 'Chaber lśni jak nowy grosz. Tylko go nie zajeźdź.' : null),
    opcje: (n) => (!chodzi() || S.flags.kon69 !== 'koniec' ? [] : S.flags.owies78 !== 'koniec' ? [{ text: 'Roch miele już owies.', fn: () => owies(n) }]
      : [{ text: 'Sprzedaj mi owies.', meta: M.monety(CENA_OWSA) + ' za porcję.', fn: () => M.kram(n, 'owies', CENA_OWSA, 2, 'Ze stajennego worka. Bierz, na jutro dosypią.') }]),
  });

  /* ── Dziennik i EXP ────────────────────────────────────────────── */
  const flaga = (f) => (st) => (st.flags && st.flags[f]) || null;
  Zadania.DEF.mlyn78 = {
    tytul: 'Koło stoi', kto: 'Roch, młynarz', gdzie: 'Stary młyn', slawa: 3, etap: flaga('mlyn78'),
    etapy: {
      zelazo: { t: 'Porozmawiaj z Gniewoszem o czopie do młyna. Potrzebuje trzech sztab żelaza: swoich albo kupionych.', wpis: 'W młynie pękł żelazny czop i koło stanęło. Wieś nie ma mąki.', znak: 'village' },
      kucie: { t: 'Gniewosz kuje czop do młyna. Będzie gotowy rano.', wpis: 'Gniewosz ma żelazo i kuje nowy czop.', znak: 'village' },
      czop: { t: 'Zanieś czop Rochowi do młyna.', wpis: 'Czop młyński jest gotowy.', znak: 'mill' },
      koniec: { t: 'Młyn znowu miele. Roch sprzedaje owies dla Chabra.', wpis: 'Koło młyńskie ruszyło. Wieś ma mąkę, a Chaber owies.', koniec: true },
    },
  };
  Zadania.DEF.owies78 = {
    tytul: 'Owies dla Chabra', kto: 'Wojtek, stajenny', gdzie: 'Brzezina', slawa: 0, etap: flaga('owies78'),
    etapy: {
      przynies: { t: 'Przynieś Wojtkowi trzy porcje owsa. Kupisz go w młynie.', wpis: 'Wojtek chce oporządzić Chabra, ale potrzebuje worka owsa.', znak: 'village' },
      koniec: { t: 'Chaber ma nowe siły: +2 do największej energii.', wpis: 'Wojtek poprawił Chabrowi podkowy.', koniec: true },
    },
  };
  Exp67.KAMIENIE.push(['mlyn78', 50, 'młyn znowu miele', (st) => st.flags.mlyn78 === 'koniec']);
  Ruch59.AKTYWNI.miller = [/Roch/, false];

  window.Mlyn78 = { chodzi, cenaOwsa };
})();
