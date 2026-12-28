'use strict';
/* mis-v79.js — „Niedźwiedź nie winien” (drugie zadanie Bartosza, design/MISJE-WSI.md, sekcja 12.3). Zleca Bartosz po „Wilczej jamie”.
 * Siemkowi znowu ginie owca, a wieś chce skóry niedźwiedzia. Przy śladach Siemek pokazuje odciski butów: owce kradną dwaj kłusownicy
 * z Kruczego Jaru, obozujący w lesie. Po walce gracz wraca do Bartosza i decyduje: ubić niedźwiedzia dla skór (walka przy gawrze,
 * łup: skóra ×3) albo zostawić go w spokoju. W obu wypadkach niedźwiedź przestaje się pojawiać w lesie (bandy-v66.js).
 * Stan: S.flags.mis79 = null → 'owca' → 'oboz' → 'raport' → ('gawra' →) 'koniec'; S.flags.misLos79 = 'skory' | 'spokoj'. */
(() => {
  const M = window.Misje78;
  const OBOZ = { map: 'forest', x: 28, y: 30 }, GAWRA = { map: 'forest', x: 52, y: 12 };
  const KLUSOWNIK = Bandy66.JAR.find((t) => t.name === 'Kłusownik').typ, PRZYBLEDA = Bandy66.JAR.find((t) => t.name === 'Przybłęda').typ;
  const stan = () => S.flags.mis79;
  const zlodziej = (e) => /^mis79-z/.test(e.id), mis = (e) => e.id === 'mis79-mis';

  /* ── Walki ─────────────────────────────────────────────────────── */
  M.grupa(/^mis79-z/);
  function rozstaw() {
    const m = S.maps.forest;
    m.enemies = m.enemies.filter((e) => !zlodziej(e));
    M.postawWroga('forest', 'mis79-z0', KLUSOWNIK, OBOZ.x, OBOZ.y);
    M.postawWroga('forest', 'mis79-z1', PRZYBLEDA, OBOZ.x + 2, OBOZ.y + 1);
  }
  function gawra() {
    S.maps.forest.enemies = S.maps.forest.enemies.filter((e) => !mis(e));
    M.postawWroga('forest', 'mis79-mis', Bandy66.NIEDZWIEDZ, GAWRA.x, GAWRA.y);
  }
  Hooks.wrap('defeat', function (next, e) {
    const r = next(e);
    if (e && zlodziej(e) && stan() === 'oboz' && !S.maps.forest.enemies.some(zlodziej)) {
      M.daj('skora79', 'Owcza skóra z piętnem', 'Świeża owcza skóra z wypalonym znakiem Siemka. Dowód dla Bartosza, że owce kradli ludzie.');
      log('Przy ognisku kłusowników schnie owcza skóra z piętnem Siemka.', 'heal');
      M.etap('mis79', 'raport');
    }
    if (e && mis(e) && stan() === 'gawra') {
      log('Niedźwiedź pada. Bartosz wychodzi zza drzew z nożem do skórowania.', 'heal');
      M.etap('mis79', 'koniec');
    }
    return r;
  });

  /* ── Bartosz ───────────────────────────────────────────────────── */
  function zlecenie(n) {
    const o = M.okno(n);
    o.m('Siemkowi znowu zginęła owca. Ludzie mówią, że to niedźwiedź, i już ostrzą widły.');
    o.m('Tylko że niedźwiedź nie wynosi owcy w całości. Zjada na miejscu i zostawia bałagan. Coś mi tu nie pasuje.');
    o.m('Idź do Siemka i obejrzyj, gdzie leżała. Ja nie mogę, mnie by nie słuchali.');
    o.wybor([
      { text: 'Obejrzę ślady.', fn: () => {
        M.etap('mis79', 'owca');
        const d = M.okno(n);
        d.m('Patrz w błoto, nie w trawę. Trawa kłamie, błoto nigdy.');
        d.koniec();
      } },
      { text: 'Nie teraz.', fn: () => Materialy66.wroc(n) },
    ]);
  }
  function raport(n) {
    const o = M.okno(n);
    M.zabierz('skora79');
    o.ja('Owce kradło dwóch kłusowników z Kruczego Jaru. Mieli obóz w lesie. To jest skóra z piętnem Siemka.');
    o.m('Wiedziałem. Pokażę ją we wsi, to przestaną gadać o niedźwiedziu.');
    o.m('Tylko że ludzie już ostrzą sobie zęby na jego skórę, a i mnie by się przydała. Gawrę ma na północnym wschodzie, za strumieniem.');
    o.m('Możemy go ubić razem. Albo zostawić. On nikogo nie zaczepia, jak go nikt nie goni. Wtedy odprowadzę go dalej w puszczę i tu się więcej nie pokaże.');
    o.wybor([
      { text: 'Ubijmy go. Skóry się przydadzą.', meta: 'Walka z niedźwiedziem. Łup: skóra ×3.', fn: () => {
        S.flags.misLos79 = 'skory';
        gawra();
        Zadania.przydomek('chciwy');
        M.etap('mis79', 'gawra');
        const d = M.okno(n);
        d.m('Dobrze. Idź przodem, ja zajdę go od strumienia. I nie daj mu wstać na tylne łapy.');
        d.koniec();
      } },
      { text: 'Zostawmy go w spokoju.', meta: 'Niedźwiedź odejdzie z lasu.', fn: () => {
        S.flags.misLos79 = 'spokoj';
        Zadania.przydomek('litosciwy');
        Zadania.slawa(1, 'niedźwiedź zostawiony w spokoju');
        M.etap('mis79', 'koniec');
        const d = M.okno(n);
        d.m('Mądrze. Las bez niedźwiedzia to jak wieś bez kowala. Niby można, ale coś nie tak.');
        d.koniec();
      } },
    ]);
  }
  M.dodaj('hunter', {
    rozmowa: (n) => (stan() === 'raport' ? (raport(n), true) : false),
    opcje: (n) => (!stan() && S.flags.jama78 === 'koniec' ? [{ text: 'Jakieś wieści z lasu?', fn: () => zlecenie(n) }] : []),
    tekst: () => ({ owca: 'Byłeś już u Siemka? Ślady nie poczekają, aż spadnie deszcz.', oboz: 'Kłusownicy, mówisz? Uważaj na rohatynę. Trzymają nią na dystans, jak dzika.', gawra: 'Gawra jest na północnym wschodzie, za strumieniem. Spotkamy się na miejscu.', koniec: S.flags.misLos79 === 'spokoj' ? 'Niedźwiedź poszedł za rzekę. Las jest teraz cichszy.' : 'Trzy skóry z jednego zwierza. Szkoda tylko, że las cichszy.' }[stan()] || null),
  });

  /* ── Siemek ────────────────────────────────────────────────────── */
  function slady(n) {
    const o = M.okno(n);
    o.m('Tam, pod olchą. Krew jeszcze w trawie.');
    o.p('W błocie przy strumieniu widać odciski butów z podkutymi obcasami. Dwóch ludzi. Owcę wlekli w stronę lasu, a za nimi biegł pies.');
    o.ja('Niedźwiedź nie nosi butów.');
    o.m('Ludzie? To gorzej niż niedźwiedź. Niedźwiedź przynajmniej nie wraca po drugą.');
    rozstaw();
    M.etap('mis79', 'oboz');
    o.koniec();
  }
  M.dodaj('shepherd', {
    opcje: (n) => (stan() === 'owca' ? [{ text: 'Pokaż, gdzie leżała owca.', fn: () => slady(n) }] : []),
    tekst: () => ({ oboz: 'Idź za tymi śladami, ja popilnuję reszty stada.', raport: 'Znalazłeś ich? Niech Bartosz pokaże ludziom, kto to był.' }[stan()] || null),
  });

  /* ── Las po zadaniu ────────────────────────────────────────────── */
  const K = Bandy66.KRAINY.forest, PRZED = K.grupy;
  const bezMisia = PRZED.filter((g) => !(Array.isArray(g[2]) && g[2].includes(Bandy66.NIEDZWIEDZ)));
  M.pilnuj(() => {
    K.grupy = stan() === 'koniec' ? bezMisia : PRZED;
    return false;
  });

  /* ── Dziennik i EXP ────────────────────────────────────────────── */
  Zadania.DEF.mis79 = {
    tytul: 'Niedźwiedź nie winien', kto: 'Bartosz, łowczy', gdzie: 'Las', slawa: 2, etap: (st) => (st.flags && st.flags.mis79) || null,
    etapy: {
      owca: { t: 'Obejrzyj z Siemkiem miejsce, gdzie zginęła owca.', wpis: 'Siemkowi znowu zginęła owca. Wieś obwinia niedźwiedzia, a Bartosz w to nie wierzy.', znak: 'meadow' },
      oboz: { t: 'Idź po śladach do obozu złodziei w lesie.', wpis: 'Ślady przy owcy zostawili ludzie w podkutych butach.', znak: 'forest', cel: OBOZ },
      raport: { t: 'Pokaż Bartoszowi owczą skórę z piętnem.', wpis: 'Owce kradli dwaj kłusownicy z Kruczego Jaru.', znak: 'forest' },
      gawra: { t: 'Ubij niedźwiedzia w gawrze na północnym wschodzie lasu.', wpis: 'Bartosz zgodził się zapolować z tobą na niedźwiedzia.', znak: 'forest', cel: GAWRA },
      koniec: { t: (st) => (st.flags.misLos79 === 'spokoj' ? 'Niedźwiedź odszedł z lasu żywy.' : 'Niedźwiedź nie żyje. Jego skóry są twoje.'), wpis: 'Wieś wie już, kto kradł owce.', koniec: true },
    },
  };
  Exp67.KAMIENIE.push(['mis79', 60, 'niedźwiedź nie winien', (st) => st.flags.mis79 === 'koniec']);

  window.Mis79 = { OBOZ, GAWRA, rozstaw, gawra };
})();
