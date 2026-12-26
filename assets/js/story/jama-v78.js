'use strict';
/* jama-v78.js — „Wilcza jama” (M8, design/MISJE-WSI.md, sekcja 6): Basior z prologu wraca i nie ucieka.
 * Zleca Siemek, pasterz z Południowych łąk (dawniej „Pasterz”), radzi Bartosz. Walka przy jamie na Wilczym trakcie: Basior i dwa wilki.
 * Pierwsze trafienie Basiora nakłada krwawienie na trzy tury (jak w prologu, Prolog60.zran).
 * Futro: Bartosz szyje kaftan (po trzech dniach), Wojciech płaci 40 monet albo dostaje je Siemek. Kieł Bartosz oprawia w talizman (do v81 był to pierścień).
 * Siemek daje procę (broń podręczna, okazja-v60.js), a za futro lepszą. Po zadaniu wilków jest mniej, a Wojciech ma stal (woz-v78.js).
 * Stan: S.flags.jama78 = null → 'jama' → 'futro' → 'raport' → 'koniec'; S.flags.futro78 = 'bartosz' | 'kupiec' | 'siemek';
 *       S.misje78.kaftanOd = minuta, od której kaftan jest gotowy (0 = odebrany). */
(() => {
  const M = window.Misje78, I = window.Items40;
  const ZA_FUTRO = 40, DNI = 3, POZIOM = 3, KRWAWI = 3;
  const MLODE = { damageScale: 0.6, hp: 12, max: 12 }; // dwa młode wilki, żeby na 3. poziomie walka była trudna, ale do wygrania
  const JAMA = { map: 'road1', x: 25, y: 7 };
  const BASIOR = TYPES.push({
    name: 'Basior, szef watahy', level: 3, hp: 29, sta: 30, cost: 7, d: [3, 5], range: 1, color: '#8f8a80', beast: 'wolf', graf: 'wilk_basior', special: 'Szarpnięcie', opis: 'Łapie zębami i szarpie całym ciężarem.', exp: 40,
    lup: { gold: [0, 0], gear: 0, pool: [], potion: 0 },
  }) - 1;
  const stan = () => S.flags.jama78;
  const wataha = (e) => /^jama78-/.test(e.id);
  const znany = () => window.Prolog60 && Prolog60.basior();

  /* ── Walka ─────────────────────────────────────────────────────── */
  M.grupa(/^jama78-/);
  function rozstaw() {
    const m = S.maps.road1;
    m.enemies = m.enemies.filter((e) => !wataha(e));
    M.postawWroga('road1', 'jama78-basior', BASIOR, JAMA.x, JAMA.y, { bestia: Prolog60.WYGLAD });
    M.postawWroga('road1', 'jama78-1', 3, JAMA.x - 1, JAMA.y + 2, MLODE);
    M.postawWroga('road1', 'jama78-2', 3, JAMA.x + 1, JAMA.y + 2, MLODE);
  }
  Hooks.wrap('applyEnemyStrike', function (next, e, ...reszta) {
    const a = hero(), hp = a.hp, r = next(e, ...reszta);
    if (e && e.type === BASIOR && !e.ugryzl && a.hp > 0 && a.hp < hp) {
      e.ugryzl = 1;
      Prolog60.zran(a, KRWAWI);
      log('Basior szarpie Cię za ramię. Krwawisz przez ' + KRWAWI + ' tury.', 'enemy');
    }
    return r;
  });
  Hooks.wrap('defeat', function (next, e) {
    const r = next(e);
    if (wataha(e) && stan() === 'jama' && !S.maps.road1.enemies.some(wataha)) {
      const a = hero();
      a.effects = (a.effects || []).filter((x) => !x.krwawi60);
      I.addMat('skora', 2);
      log('Przy jamie robi się cicho. Zdejmujesz skóry z wilków: ×2.', 'heal');
      M.daj('futro78', 'Futro Basiora', 'Siwe, gęste, z rozdartym uchem. Przyda się Bartoszowi, Wojciechowi albo Siemkowi.');
      M.daj('kiel78', 'Kieł Basiora', 'Długi na palec. Bartosz umie takie oprawiać.');
      M.etap('jama78', 'futro');
    }
    return r;
  });

  /* ── Siemek ────────────────────────────────────────────────────── */
  function zlecenie(n) {
    const o = M.okno(n);
    o.m('Panie, wilki mi owce rżną! Wczoraj dwie, dzisiaj jedna. Taki wielki, siwy, z rozdartym uchem.');
    if (znany()) o.ja('Znam go. Basior.');
    o.m('Jamę ma pod korzeniami, na Wilczym trakcie. Ja tam nie pójdę, mam tylko procę i kij.');
    o.wybor([
      { text: 'Pójdę po niego.', meta: 'Basior i dwa wilki naraz. Lepiej mieć ' + POZIOM + '. poziom i pełne życie.', fn: () => {
        rozstaw();
        M.etap('jama78', 'jama');
        const d = M.okno(n);
        d.m('Naprawdę? To niech cię Bóg prowadzi. I zajdź do Bartosza, on zna wilki lepiej niż ja owce.');
        d.koniec();
      } },
      { text: 'Jeszcze nie jestem gotowy.', fn: M.koniec },
    ]);
  }
  function proca(lepsza) {
    const it = I.make('podreczna', 'proca', { rarity: lepsza ? 2 : 1 });
    if (lepsza) it.ulep = 2;
    S.p.bag.push(it);
    log('Od Siemka: proca' + (lepsza ? ' na poziomie 2' : '') + '. Załóż ją w Ekwipunku jako broń podręczną.', 'heal');
  }
  function podziekowanie(n) {
    const o = M.okno(n);
    o.m('Od dwóch nocy cisza. Policzyłem owce trzy razy i za każdym razem były wszystkie!');
    o.m('Weź moją procę. Kamień trafia w wilka, zanim ten dobiegnie. Mnie już niepotrzebna.');
    proca(false);
    M.etap('jama78', 'koniec');
    o.koniec();
  }
  function futroSiemek(n) {
    oddajFutro('siemek');
    Zadania.przydomek('litosciwy', 2);
    Zadania.slawa(2, 'futro Basiora dla pasterza');
    proca(true);
    M.etap('jama78', 'koniec');
    const o = M.okno(n);
    o.ja('To futro na zimę, dla twoich.');
    o.m('Dla nas? Za takie futro kupiłbyś konia! Dzieci będą pod nim spały we czwórkę.');
    o.m('Weź procę po moim ojcu, jest lepsza od mojej. I patrz: kamień w skórę, dwa obroty i puszczasz.');
    o.koniec();
  }
  function oddajFutro(komu) { M.zabierz('futro78'); S.flags.futro78 = komu; }
  M.dodaj('shepherd', {
    rozmowa(n) {
      if (!stan()) return zlecenie(n), true;
      if (stan() === 'raport') return podziekowanie(n), true;
      return false;
    },
    tekst: () => ({ jama: 'Znowu wył w nocy. Jama jest na Wilczym trakcie, pod korzeniami.', futro: 'Ubiłeś go? Naprawdę? Pokaż to futro!', koniec: 'Owce chude, ale żywe. Lepiej tak niż na odwrót.' }[stan()]),
    opcje: (n) => (stan() === 'futro' && M.ma('futro78') ? [{ text: 'Weź futro na zimę, dla twoich.', meta: 'Oddasz Futro Basiora. Siemek da Ci lepszą procę.', fn: () => futroSiemek(n) }] : []),
  });

  /* ── Bartosz i Wojciech ────────────────────────────────────────── */
  function rada(n) {
    const o = M.okno(n);
    if ((S.p.level || 1) < POZIOM) o.m('Jeszcze nie. Wróć, jak przeżyjesz parę bójek. No, ale to twoja skóra.');
    o.m('Nie idź tam zmęczony, jest szybszy od ciebie. Najpierw ubij młode, wtedy nie obejdą cię z boku.');
    o.m('A jak złapie zębami, nie szarp się. Zaciśnij ranę i trzymaj gardę.');
    o.wroc();
  }
  function futroBartosz(n) {
    oddajFutro('bartosz');
    Zadania.przydomek('litosciwy');
    M.dane().kaftanOd = S.minutes + DNI * 1440;
    M.etap('jama78', 'raport');
    const o = M.okno(n);
    o.p('Bartosz bierze futro i długo przesuwa po nim szorstką dłonią.');
    o.m('Taki trafia się raz na dziesięć lat. Uszyję z tego kaftan. Lekki, ciepły i trzyma cios. Wróć za trzy dni.');
    o.koniec();
  }
  function kaftan(n) {
    M.dane().kaftanOd = 0;
    S.p.bag.push(I.makeUnique('alpha'));
    log('Od Bartosza: Kaftan z Basiora.', 'heal');
    save();
    const o = M.okno(n);
    o.m('Gotowy. Przymierz. Wilki poczują go z daleka i dwa razy się zastanowią.');
    o.wroc('Dziękuję.');
  }
  function kiel(n) {
    M.zabierz('kiel78');
    S.p.bag.push(I.makeUnique('kiel78'));
    addTime(60);
    log('Od Bartosza: Kieł Basiora na rzemieniu.', 'heal');
    save();
    const o = M.okno(n);
    o.p('Bartosz przycina kieł, wierci w nim otwór i przewleka rzemień.');
    o.m('Masz. Nie za pieniądze. Za tego, co mi psa pokaleczył.');
    o.wroc('Dziękuję.');
  }
  M.dodaj('hunter', {
    opcje(n) {
      const o = [], od = M.dane().kaftanOd;
      if (stan() === 'jama') o.push({ text: 'Idę na Basiora. Poradzisz coś?', fn: () => rada(n) });
      if (stan() === 'futro' && M.ma('futro78')) o.push({ text: 'Zrobisz coś z futra Basiora?', meta: 'Oddasz futro. Za trzy dni będzie kaftan.', fn: () => futroBartosz(n) });
      if (od) o.push({ text: 'Kaftan gotowy?', meta: S.minutes >= od ? '' : 'Jeszcze nie. Trzy dni od oddania futra.', disabled: S.minutes < od, fn: () => kaftan(n) });
      if (M.ma('kiel78')) o.push({ text: 'Oprawisz mi ten kieł?', meta: 'Talizman z kła Basiora, za darmo.', fn: () => kiel(n) });
      return o;
    },
  });
  M.dodaj('merchant', {
    opcje: (n) => (stan() === 'futro' && M.ma('futro78') ? [{ text: 'Kupisz futro Basiora?', meta: 'Dostaniesz ' + ZA_FUTRO + ' monet.', fn: () => {
      oddajFutro('kupiec');
      S.p.gold += ZA_FUTRO;
      Zadania.przydomek('chciwy');
      log('Wojciech płaci za futro ' + ZA_FUTRO + ' monet.', 'heal');
      M.etap('jama78', 'raport');
      const o = M.okno(n);
      o.m('To on? Ten sam, który zjadł mi pół zapasów? Czterdzieści monet i jeszcze dziękuję!');
      o.m('Powieszę je w kramie. Niech każdy widzi, że trakt jest wolny.');
      o.koniec();
    } }] : []),
  });
  M.dodaj('gniewosz', { tekst: () => (stan() === 'koniec' ? 'Wreszcie żelazo z grodu! Wozy jadą, młot nie stygnie.' : null) });

  /* ── Świat po Basiorze, imię pasterza ──────────────────────────── */
  const K = Bandy66.KRAINY, PRZED = { szansa: K.meadow.szansa, grupy: K.road1.grupy };
  const bezWilkow = PRZED.grupy.filter((g) => !(Array.isArray(g[2]) && g[2].every((t) => t === 3)));
  M.pilnuj(() => {
    const po = !!stan() && stan() !== 'jama';
    K.meadow.szansa = po ? 10 : PRZED.szansa;
    K.road1.grupy = po ? bezWilkow : PRZED.grupy;
    return false;
  });
  Hooks.wrap('upgradeState33', function (next, st) {
    const r = next(st), n = st && st.maps && st.maps.meadow && st.maps.meadow.npcs.find((x) => x.id === 'shepherd');
    if (n && n.name === 'Pasterz') n.name = 'Siemek, pasterz';
    return r;
  });

  /* ── Dziennik i EXP ────────────────────────────────────────────── */
  const KOMU = { bartosz: 'Z futra Basiora Bartosz szyje kaftan, odbierzesz go po trzech dniach.', kupiec: 'Futro Basiora wisi w kramie Wojciecha.', siemek: 'Futro Basiora grzeje rodzinę Siemka.' };
  Zadania.DEF.jama78 = {
    tytul: 'Wilcza jama', kto: 'Siemek, pasterz', gdzie: 'Wilczy trakt', slawa: 3, etap: (st) => (st.flags && st.flags.jama78) || null,
    etapy: {
      jama: { t: 'Znajdź jamę Basiora pod korzeniami na Wilczym trakcie i pokonaj watahę. Bartosz w lesie może coś poradzić.', wpis: 'Basior co noc porywa owce Siemka.', znak: 'road1', cel: JAMA },
      futro: { t: 'Zdecyduj, komu oddać Futro Basiora: Bartosz uszyje kaftan, Wojciech zapłaci, a Siemkowi przyda się na zimę.', wpis: 'Basior nie żyje.', znak: 'meadow' },
      raport: { t: 'Powiedz Siemkowi, że owce są bezpieczne.', wpis: 'Futro Basiora ma nowego właściciela.', znak: 'meadow' },
      koniec: { t: (st) => 'Trakt jest wolny od Basiora. ' + (KOMU[st.flags.futro78] || ''), wpis: 'Do Brzeziny znowu jadą wozy. Wieś nie jest już odcięta.', koniec: true },
    },
  };
  Exp67.KAMIENIE.push(['jama78', 100, 'wilcza jama', (st) => st.flags.jama78 === 'koniec']);
  Ruch59.AKTYWNI.shepherd = [/Siem[ek]/, false];

  // Portrety Rocha i Siemka: na razie z gotowych postaci, kolory pożyczone (grafiki przyjdą później).
  const H = Chars39.HEROES, wariant = (p, twarz, look) => ({ ...p, face: { ...p.face, ...twarz }, look: { ...p.look, ...look } });
  H.siemek78 = wariant(H.stach, { mouth: 'flat' }, { hair: H.mateusz.look.hair, beard: 'full' });
  H.roch78 = wariant(H.kupiec, { mouth: 'smirk' }, { hair: H.mateusz.look.hair, herald: H.rolnik.look.herald });
  Object.assign(Chars39.NAMED, { Siemek: 'siemek78', 'Młynarz': 'roch78' });

  window.Jama78 = { BASIOR, rozstaw };
})();
