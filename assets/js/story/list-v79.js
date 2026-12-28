'use strict';
/* list-v79.js — „List do zamku” (drugie zadanie Radosza, design/MISJE-WSI.md, sekcja 12.3). Zleca Radosz po „Maruderach spod palisady”.
 * Meldunek o maruderach i Basiorze trzeba oddać strażnikowi bramy na Trakcie zamkowym w ciągu doby. Strażnik daje odpowiedź dla Radosza.
 * Na czas: Radosz daje do wyboru stal albo 15 monet. Po czasie: tylko 5 monet, bo zamek wie już wszystko od kupców.
 * Stan: S.flags.list79 = null → 'niesie' → 'wraca' → 'koniec'; S.flags.naCzas79 = true | false;
 *       S.misje78.listDo = minuta, do której meldunek jest na czas. */
(() => {
  const M = window.Misje78, I = window.Items40;
  const DOBA = 1440, MONETY = 15, PO_CZASIE = 5;
  const stan = () => S.flags.list79;
  const naCzas = () => S.minutes <= (M.dane().listDo || 0);

  /* ── Radosz ────────────────────────────────────────────────────── */
  function zlecenie(n) {
    const o = M.okno(n);
    o.m('Muszę posłać meldunek do zamku. O maruderach, o Basiorze, o tym, że Brunona już nie ma. Niech wiedzą, że trakt znowu żyje.');
    o.m('Tylko że wieży nie zostawię. Zaniesiesz? Strażnik przy bramie wie, komu to dać.');
    o.m('Musi tam być przed jutrzejszym wieczorem, bo jutro rano rusza stąd wóz kupca. Kupcy wszystko wygadają po drodze, a w zamku lubią, jak mój meldunek przychodzi pierwszy.');
    o.wybor([
      { text: 'Zaniosę.', meta: 'Trakt zamkowy prowadzi z Brzeziny na północ. Na oddanie masz dobę.', fn: () => {
        M.dane().listDo = S.minutes + DOBA;
        M.daj('list79', 'Meldunek Radosza', 'Zwinięty pergamin z woskiem strażnicy. Dla strażnika bramy na Trakcie zamkowym. Trzeba go oddać w ciągu doby.');
        M.etap('list79', 'niesie');
        const d = M.okno(n);
        d.m('Nie zgub i nie czytaj. Zresztą i tak byś nie przeczytał, moje pismo rozumie tylko kasztelan.');
        d.koniec();
      } },
      { text: 'Jeszcze nie teraz.', fn: () => Materialy66.wroc(n) },
    ]);
  }
  function powrot(n) {
    const o = M.okno(n), tak = S.flags.naCzas79;
    M.zabierz('odp79');
    o.p('Radosz łamie pieczęć i czyta, poruszając ustami.');
    if (!tak) {
      o.m('Spóźniłeś się. Piszą, że o maruderach wiedzą od kupców od wczoraj.');
      o.m('Masz pięć monet na piwo. Następnym razem jedź prędzej.');
      S.p.gold += PO_CZASIE;
      log('Radosz płaci ' + M.monety(PO_CZASIE) + '.', 'heal');
      M.etap('list79', 'koniec');
      return o.koniec();
    }
    o.m('Pierwsi! Kasztelan dziękuje i przysyła mi zmianę na wiosnę. Na wiosnę, słyszysz? Zobaczę wreszcie wieś.');
    o.m('Należy ci się. Mam stal z grodu, odłożoną na nowy grot. Albo bierz monety, jak wolisz.');
    const daj = (co) => () => {
      if (co === 'stal') { I.addMat('stal', 1); log('Od Radosza: stal ×1.', 'heal'); }
      else { S.p.gold += MONETY; log('Radosz płaci ' + M.monety(MONETY) + '.', 'heal'); }
      M.etap('list79', 'koniec');
      const d = M.okno(n);
      d.m('Dobry z ciebie posłaniec. Jakbyś kiedyś przestał być giermkiem, wiesz, gdzie szukać roboty.');
      d.koniec();
    };
    o.wybor([
      { text: 'Wezmę stal.', meta: 'Stal ×1. Gniewosz zrobi z niej lepszą broń.', fn: daj('stal') },
      { text: 'Wolę monety.', meta: MONETY + ' monet.', fn: daj('monety') },
    ]);
  }
  M.dodaj('guard', {
    rozmowa: (n) => (stan() === 'wraca' ? (powrot(n), true) : false),
    opcje: (n) => (!stan() && S.flags.marud73 === 'koniec' ? [{ text: 'Potrzebujesz czegoś jeszcze?', fn: () => zlecenie(n) }] : []),
    tekst: () => (stan() === 'niesie' ? 'Meldunek masz? To czemu tu stoisz? Zamek jest na północ od Brzeziny.' : null),
  });

  /* ── Strażnik bramy ────────────────────────────────────────────── */
  function brama(n) {
    const tak = naCzas(), o = M.okno(n);
    M.zabierz('list79');
    S.flags.naCzas79 = tak;
    o.ja('Meldunek od Radosza z Leśnej strażnicy.');
    o.p('Strażnik ogląda pieczęć pod światło, a potem woła kogoś zza bramy.');
    if (tak) o.m('Od Radosza? Pierwsza wieść z tamtej strony od miesiąca. Czekaj, setnik coś odpisze.');
    else o.m('Od Radosza? Kupcy byli tu wczoraj i wszystko opowiedzieli. No, dam setnikowi, niech ma na piśmie.');
    o.p('Po chwili strażnik wraca z małym zwojem.');
    o.m('Odpowiedź dla Radosza. Do rąk własnych.');
    M.daj('odp79', 'Odpowiedź z zamku', 'Zwój z pieczęcią setnika. Dla Radosza z Leśnej strażnicy.');
    M.etap('list79', 'wraca');
    o.koniec();
  }
  M.dodaj('brama68', {
    opcje: (n) => (stan() === 'niesie' && M.ma('list79') ? [{ text: 'Mam meldunek z Leśnej strażnicy.', meta: naCzas() ? 'Na czas.' : 'Spóźniony.', fn: () => brama(n) }] : []),
  });

  /* ── Dziennik i EXP ────────────────────────────────────────────── */
  const zostalo = (st) => {
    const m = ((st.misje78 && st.misje78.listDo) || 0) - st.minutes;
    return m <= 0 ? 'Doba już minęła, ale meldunek wciąż trzeba oddać.' : 'Zostało ok. ' + Math.ceil(m / 60) + ' godz.';
  };
  Zadania.DEF.list79 = {
    tytul: 'List do zamku', kto: 'Radosz, strażnik traktu', gdzie: 'Trakt zamkowy', slawa: 2, etap: (st) => (st.flags && st.flags.list79) || null,
    etapy: {
      niesie: { t: (st) => 'Zanieś meldunek Radosza strażnikowi bramy na Trakcie zamkowym. ' + zostalo(st), wpis: 'Radosz posyła do zamku meldunek o maruderach i Basiorze.', znak: 'capital', cel: { map: 'capital', x: 36, y: 10 } },
      wraca: { t: 'Zanieś Radoszowi odpowiedź z zamku.', wpis: 'Strażnik bramy dał odpowiedź dla Radosza.', znak: 'tower' },
      koniec: { t: (st) => (st.flags.naCzas79 ? 'Radosz dostanie zmianę na wiosnę.' : 'Meldunek dotarł za późno, ale dotarł.'), wpis: 'Leśna strażnica znowu pisze do zamku.', koniec: true },
    },
  };
  Exp67.KAMIENIE.push(['list79', 40, 'list do zamku', (st) => st.flags.list79 === 'koniec']);
})();
