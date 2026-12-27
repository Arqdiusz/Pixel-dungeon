'use strict';
/* sznur-v79.js — „Ktoś kradnie ze sznura” (drugie zadanie Anny, design/MISJE-WSI.md, sekcja 12.3).
 * Po „Barwniku Anny” z jej sznura znika bielizna. Złodziejką jest Mila, głodna przybłęda, która przychodzi nocą (21:00–5:00).
 * Gracz decyduje: wydać ją Annie, nakarmić i puścić albo namówić Annę, żeby dała jej pracę.
 * Nagroda zawsze: płótno ×3. Gdy Mila zostaje u Anny, Anna ma na sprzedaż jedno płótno dziennie więcej (materialy-v66.js).
 * Stan: S.flags.sznur79 = null → 'noc' → 'raport' → 'koniec'; S.flags.mila79 = 'wydana' | 'nakarmiona' | 'praca'. */
(() => {
  const M = window.Misje78, I = window.Items40;
  const MILA = { id: 'mila79', name: 'Mila', type: 4 };
  const PLOTNO = 3, JEDZENIE = ['ration', 'roast', 'meat', 'fruit', 'veggie', 'mushroom'];
  const stan = () => S.flags.sznur79;
  const noc = () => { const h = (S.minutes % 1440) / 60; return h >= 21 || h < 5; };
  const anna = () => S.maps.village.npcs.find((n) => n.id === 'c3');

  /* ── Gdzie jest Mila ───────────────────────────────────────────── */
  // Nocą przy sznurze za domem Anny, a gdy u niej pracuje, w dzień obok niej. Poza tym jej nie ma.
  function miejsce() {
    const a = anna();
    if (!a) return null;
    if (stan() === 'noc' && noc()) return [a.x - 2, a.y + 2];
    if (S.flags.mila79 === 'praca' && !noc()) return [a.x + 2, a.y];
    return null;
  }
  M.pilnuj(() => {
    if (!stan()) return false;
    const p = miejsce(), klucz = p ? p.join(',') : '', d = M.dane(), jest = S.maps.village.npcs.some((n) => n.id === MILA.id);
    if (d.mila === klucz && jest === !!p) return false;
    d.mila = klucz;
    M.usunNpc('village', MILA.id);
    if (p) M.postawNpc('village', MILA, p[0], p[1]);
    return true;
  });

  /* ── Anna ──────────────────────────────────────────────────────── */
  function zlecenie(n) {
    const o = M.okno(n);
    o.m('Ktoś mi kradnie ze sznura. Przedwczoraj chustę, wczoraj dwie koszule. Zawsze w nocy.');
    o.m('Psa nie mam, a sama po ciemku nie wyjdę. Popilnujesz?');
    o.wybor([
      { text: 'Popilnuję w nocy.', fn: () => {
        M.etap('sznur79', 'noc');
        const d = M.okno(n);
        d.m('Sznur jest za domem. Przychodzi, jak już wszyscy śpią. Tylko nie strasz go za bardzo, może to dziecko.');
        d.koniec();
      } },
      { text: 'Nie mam czasu.', fn: () => Materialy66.wroc(n) },
    ]);
  }
  const RAPORT = {
    wydana: { ja: 'To Mila, przybłęda. Przyprowadziłem ją. Oddaje wszystko, co wzięła.', anna: ['Dziewczyna? Myślałam, że to jakiś łotr z traktu.', 'Niech idzie do księdza, on zdecyduje, co z nią. A ty weź płótno, zasłużyłeś.'] },
    nakarmiona: { ja: 'Złodziejka była głodna. Nakarmiłem ją i oddała wszystko. Już nie wróci.', anna: ['Cała bielizna, nawet chusta. Dziwny z ciebie giermek.', 'Weź to płótno. I dobrze, że nikt nikogo nie bił.'] },
    praca: { ja: 'Kradła Mila, przybłęda. Umie prząść. Dasz jej pracę, to nie będzie musiała kraść.', anna: ['Przędzie? Pokaż ręce, dziecko. No, rzeczywiście, palce ma do kądzieli.', 'Niech zostanie. We dwie zrobimy więcej płótna. A ty weź to, za fatygę.'] },
  };
  function raport(n) {
    const los = S.flags.mila79, o = M.okno(n);
    o.ja(RAPORT[los].ja);
    for (const t of RAPORT[los].anna) o.m(t);
    I.addMat('plotno', PLOTNO);
    log('Od Anny: płótno ×' + PLOTNO + '.', 'heal');
    if (los === 'praca') Zadania.slawa(1, 'praca dla przybłędy');
    M.etap('sznur79', 'koniec');
    o.koniec();
  }
  M.dodaj('c3', {
    rozmowa: (n) => (stan() === 'raport' ? (raport(n), true) : false),
    opcje: (n) => (!stan() && S.flags.barwnik78 === 'koniec' ? [{ text: 'Coś cię trapi?', fn: () => zlecenie(n) }] : []),
  });

  /* ── Mila ──────────────────────────────────────────────────────── */
  const jedzenie = () => JEDZENIE.find((k) => I.countFood(k) > 0);
  function rozstrzygnij(n, los, kwestie) {
    S.flags.mila79 = los;
    if (los === 'nakarmiona') {
      const k = jedzenie();
      I.takeFood(k, 1);
      log('Dajesz Mili: ' + I.FOOD[k][0].toLowerCase() + '.', 'info');
    }
    Zadania.przydomek(los === 'wydana' ? 'srogi' : 'litosciwy');
    M.etap('sznur79', 'raport');
    const o = M.okno(n);
    for (const [kto, t] of kwestie) o[kto](t);
    if (los !== 'praca') o.p(los === 'wydana' ? 'Mila idzie przed Tobą z tobołkiem bielizny w rękach.' : 'Mila zostawia tobołek przy sznurze i znika w ciemności.');
    o.koniec();
  }
  function przySznurze(n) {
    const o = M.okno(n), k = jedzenie();
    o.p('Przy sznurze stoi chuda dziewczyna w za dużej kapocie. W rękach ma koszulę Anny.');
    o.m('Nie krzycz! Ja… zimno mi było. I sprzedać chciałam, za chleb.');
    o.m('Jestem Mila. Przyszłam z Kruczego Jaru, jak spalili nam chałupę. Umiem prząść, ale kto obcej da robotę?');
    o.wybor([
      { text: 'Pójdziesz ze mną do Anny.', meta: 'Oddasz ją Annie.', fn: () => rozstrzygnij(n, 'wydana', [['m', 'Dobrze. I tak nie mam dokąd iść.']]) },
      { text: 'Masz, zjedz. I oddaj, co wzięłaś.', meta: k ? 'Oddasz: ' + I.FOOD[k][0].toLowerCase() + ' ×1.' : 'Nie masz nic do jedzenia.', disabled: !k, fn: () => rozstrzygnij(n, 'nakarmiona', [['m', 'Dziękuję. Wszystko oddam, co do nitki. Pójdę do zamku, tam podobno szukają ludzi do kuchni.']]) },
      { text: 'Pogadam z Anną, żeby dała ci pracę.', meta: 'Mila zostanie we wsi.', fn: () => rozstrzygnij(n, 'praca', [['m', 'Naprawdę? Ona mnie przecież przegoni.'], ['ja', 'Nie przegoni. Przyjdź rano i nie bierz już nic ze sznura.']]) },
      { text: 'Jeszcze się zastanowię.', fn: M.koniec },
    ]);
  }
  M.dodaj(MILA.id, {
    rozmowa: (n) => (stan() === 'noc' ? (przySznurze(n), true) : false),
    tekst: () => (S.flags.mila79 === 'praca' ? 'Anna mówi, że przędę równiej niż ona. Pierwszy raz od jesieni jem codziennie.' : null),
  });

  /* ── Skutki ────────────────────────────────────────────────────── */
  const R = Materialy66.RZEM.c3, PELNY = R.sprzedaje.plotno[1];
  M.pilnuj(() => {
    R.sprzedaje.plotno[1] = PELNY + (stan() === 'koniec' && S.flags.mila79 === 'praca' ? 1 : 0);
    return false;
  });
  M.dodaj('c3', { tekst: () => (stan() !== 'koniec' ? null : S.flags.mila79 === 'praca' ? 'Mila przędzie, ja tkam. Płótna mam teraz więcej, niż wieś kupi.' : 'Bielizna wisi na sznurze i nikt jej nie rusza. Spokojnie śpię.') });

  /* ── Dziennik i EXP ────────────────────────────────────────────── */
  const WPIS = { wydana: 'Mila oddana pod sąd księdza.', nakarmiona: 'Mila najadła się i poszła szukać pracy w zamku.', praca: 'Mila przędzie u Anny, a Anna ma więcej płótna.' };
  Zadania.DEF.sznur79 = {
    tytul: 'Ktoś kradnie ze sznura', kto: 'Anna, tkaczka', gdzie: 'Brzezina', slawa: 2, etap: (st) => (st.flags && st.flags.sznur79) || null,
    etapy: {
      noc: { t: 'Popilnuj nocą sznura z bielizną za domem Anny. Złodziej przychodzi między 21:00 a 5:00.', wpis: 'Ktoś nocą kradnie bieliznę ze sznura Anny.', znak: 'village' },
      raport: { t: 'Wróć do Anny i powiedz jej, kto kradł.', wpis: 'Kradła Mila, głodna przybłęda z Kruczego Jaru.', znak: 'village' },
      koniec: { t: (st) => WPIS[st.flags.mila79] || '', wpis: 'Nikt już nie kradnie ze sznura Anny.', koniec: true },
    },
  };
  Exp67.KAMIENIE.push(['sznur79', 40, 'sznur Anny', (st) => st.flags.sznur79 === 'koniec']);

  window.Sznur79 = { miejsce, MILA };
})();
