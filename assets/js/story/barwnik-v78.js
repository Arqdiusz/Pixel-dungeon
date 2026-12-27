'use strict';
/* barwnik-v78.js — „Barwnik Anny” (M10, design/MISJE-WSI.md, sekcja 5): kto wziął dzban barwnika sprzed domu tkaczki.
 * Marysia widziała Zosię z niebieskimi palcami. Gracz donosi albo milczy i przynosi Annie nowe jagody.
 * Skutki: po doniesieniu Zosia nie rozmawia z graczem, a Roch sprzedaje owies drożej (mlyn-v78.js, cenaOwsa());
 * po przemilczeniu Anna daje płótno, a owies jest przez tydzień tańszy.
 * Stan: S.flags.barwnik78 = null → 'szukaj' → 'zosia' → 'wybor' → 'jagody' → 'koniec'; S.flags.zosia78 = 'wydana' | 'przemilczana';
 *       S.misje78.zosiaDzien = dzień zakończenia (od niego liczy się tydzień taniego owsa). */
(() => {
  const M = window.Misje78, I = window.Items40;
  const JAGODY = 10, PLOTNO = 2, ZAPLATA = 5;
  const stan = () => S.flags.barwnik78;
  function zamknij() { M.dane().zosiaDzien = M.dzien(); M.etap('barwnik78', 'koniec'); }

  /* ── Anna ──────────────────────────────────────────────────────── */
  function zlecenie(n) {
    const o = M.okno(n);
    o.m('Zginął mi barwnik z jagód, cały dzban. Miałam farbować sukno na jarmark.');
    o.m('Nie oskarżam nikogo. Ale ktoś był przy moim domu, gdy mnie nie było.');
    o.wybor([
      { text: 'Dowiem się, kto to był.', fn: () => {
        M.etap('barwnik78', 'szukaj');
        const d = M.okno(n);
        d.m('Dziękuję. Popytaj dziewczęta, one widzą wszystko.');
        d.koniec();
      } },
      { text: 'Nie mam czasu.', fn: () => Materialy66.wroc(n) },
    ]);
  }
  function donos(n) {
    S.flags.zosia78 = 'wydana';
    S.p.gold += ZAPLATA;
    Zadania.przydomek('srogi');
    zamknij();
    const o = M.okno(n);
    o.ja('To Zosia. Chciała ufarbować wstążkę.');
    o.m('Zosia? Ta mała? Powiem jej ojcu.');
    o.m('Masz tu pięć monet za fatygę. Wolałabym, żeby to był ktoś obcy.');
    log('Anna płaci ' + M.monety(ZAPLATA) + '.', 'heal');
    o.koniec();
  }
  function jagody(n) {
    if (I.countFood('fruit') < JAGODY) return;
    I.takeFood('fruit', JAGODY);
    I.addMat('plotno', PLOTNO);
    S.flags.zosia78 = 'przemilczana';
    Zadania.przydomek('litosciwy');
    zamknij();
    const o = M.okno(n);
    o.m('Tyle jagód? Będzie z tego lepszy barwnik niż tamten.');
    o.m('Nie pytam, kto to był. Widzę po tobie, że wiesz. Weź to płótno na podszewkę, bo zmarzniesz w tej tunice.');
    log('Od Anny: płótno ×' + PLOTNO + '.', 'heal');
    o.koniec();
  }
  M.dodaj('c3', {
    opcje(n) {
      if (!stan()) return [{ text: 'Wyglądasz na zmartwioną.', fn: () => zlecenie(n) }];
      if (stan() !== 'wybor' && stan() !== 'jagody') return [];
      const mam = I.countFood('fruit');
      return [
        { text: 'Sprawcy nie wydam, ale mam dla ciebie jagody.', meta: 'Oddasz: owoce ' + Math.min(mam, JAGODY) + '/' + JAGODY + '. Rosną na krzakach w lesie i na łąkach.', disabled: mam < JAGODY, fn: () => jagody(n) },
        ...(stan() === 'wybor' ? [{ text: 'To Zosia wzięła barwnik.', meta: 'Zosia Ci tego nie zapomni.', fn: () => donos(n) }] : []),
      ];
    },
  });

  /* ── Marysia i Zosia ───────────────────────────────────────────── */
  M.dodaj('marysia', { opcje: (n) => (stan() !== 'szukaj' ? [] : [{ text: 'Annie zginął barwnik. Wiesz coś o tym?', fn: () => {
    M.etap('barwnik78', 'zosia');
    const o = M.okno(n);
    o.m('Widziałam wczoraj Zosię z niebieskimi palcami. Chyba coś barwiła.');
    o.m('Tylko nie mów, że to ode mnie.');
    o.koniec();
  } }]) });
  function zosia(n) {
    const o = M.okno(n);
    o.ja('Zosiu, masz niebieskie palce.');
    o.m('To… z jagód. Zbierałam.');
    o.ja('Annie zginął barwnik.');
    o.p('Zosia spuszcza głowę i szura butem po ziemi.');
    o.m('Chciałam tylko jednej wstążki. Dla Wojtka. Nie miałam czym zapłacić, a prosić było mi wstyd.');
    M.etap('barwnik78', 'wybor');
    o.wybor([
      { text: 'Anna dostanie ode mnie nowe jagody. Nie bierz już cudzego.', meta: 'Zbierz owoce ×' + JAGODY + '.', fn: () => {
        M.etap('barwnik78', 'jagody');
        const d = M.okno(n);
        d.m('Naprawdę nikomu nie powiesz? Jestem ci winna. Ojciec też będzie, choć się nie dowie za co.');
        d.koniec();
      } },
      { text: 'Muszę powiedzieć Annie.', fn: () => {
        const d = M.okno(n);
        d.m('To mów. Wszyscy zawsze wszystko muszą.');
        d.koniec();
      } },
    ]);
  }
  M.dodaj('zosia', {
    rozmowa(n) {
      if (S.flags.zosia78 !== 'wydana') return false;
      const o = M.okno(n);
      o.p('Zosia bierze wiadro i odwraca się plecami.');
      o.koniec('Odejdź');
      return true;
    },
    tekst: () => (S.flags.zosia78 === 'przemilczana' ? 'Dziękuję, że mnie nie wydałeś. Szepnęłam ojcu, żeby ci taniej liczył owies.' : Mlyn78.chodzi() ? 'Młyn chodzi! Ojciec śpiewa od rana. Fałszuje, ale śpiewa.' : 'Przyszłam po wodę. Do młyna jest daleko, na wschód traktem. Zresztą i tak stoi.'),
    opcje: (n) => (stan() === 'zosia' ? [{ text: 'Pokaż ręce.', fn: () => zosia(n) }] : []),
  });

  /* ── Dziennik i EXP ────────────────────────────────────────────── */
  Zadania.DEF.barwnik78 = {
    tytul: 'Barwnik Anny', kto: 'Anna, tkaczka', gdzie: 'Brzezina', slawa: 1, etap: (st) => (st.flags && st.flags.barwnik78) || null,
    etapy: {
      szukaj: { t: 'Zapytaj we wsi o barwnik. Marysia dużo widzi.', wpis: 'Ktoś zabrał dzban jagodowego barwnika sprzed domu tkaczki.', znak: 'village' },
      zosia: { t: 'Porozmawiaj z Zosią. Podobno ma niebieskie palce.', wpis: 'Marysia widziała Zosię z niebieskimi palcami.', znak: 'village' },
      wybor: { t: 'Zdecyduj, co powiedzieć Annie: wydaj Zosię albo przynieś dziesięć porcji owoców na nowy barwnik.', wpis: 'Barwnik wzięła Zosia. Chciała ufarbować wstążkę dla Wojtka.', znak: 'village' },
      jagody: { t: 'Zbierz dziesięć porcji owoców i zanieś je Annie.', wpis: 'Obiecałeś Zosi, że jej nie wydasz.', znak: 'village' },
      koniec: { t: (st) => (st.flags.zosia78 === 'wydana' ? 'Wydałeś Zosię. Ona i jej ojciec dobrze to pamiętają.' : 'Anna ma nowy barwnik, a Zosia spokój.'), wpis: 'Sprawa barwnika zakończona.', koniec: true },
    },
  };
  Exp67.KAMIENIE.push(['barwnik78', 30, 'barwnik Anny', (st) => st.flags.barwnik78 === 'koniec']);
  Ruch59.AKTYWNI.c3 = [/Ann[aęy]|Annie/, true];
  Ruch59.AKTYWNI.zosia = [/Zosi/, false];
})();
