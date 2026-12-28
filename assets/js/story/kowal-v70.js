'use strict';
/* kowal-v70.js — poziom 2 sprzętu i zadania Gniewosza: „Stare graty” (M1) i „Prawdziwa robota” (M12)
 * (v71.0, design/MISJE-WSI.md, sekcje 3.4, 3.5 i 5). Dopasowanie (0 → 1), rozbiórka i handel są w materialy-v66.js.
 * Poziom 2: 15 monet i materiał, od 3. poziomu postaci. Gniewosz robi metal, a po „Prawdziwej robocie” Anna płótno i Bartosz skórę.
 * Ulepszona rzecz ma it.ulep = 2 i co najmniej niebieską poświatę (rarity 2); premie są dopisane do it.stats.
 * Stan: S.flags.graty70 = null → 'zlom' (rozebrane, zostało dopasowanie) → 'koniec'; S.flags.robota70 = null → 'materialy' → 'koniec'. */
(() => {
  const I = window.Items40, M = window.Materialy66;
  const MONETY = 15, OD_POZIOMU = 3, MINUTY = 120;

  /* ── Poziom 2: kto i z czego ───────────────────────────────────── */
  const Z = (kto, m) => ({ kto, m });
  const G = 'gniewosz', ANNA = 'c3', BARTOSZ = 'hunter';
  const OSTRZE = Z(G, { zelazo: 2, skora: 1 }), OBUCH = Z(G, { zelazo: 3 }), DRZEWCE = Z(G, { zelazo: 1, skora: 1, plotno: 1 });
  const TARCZA = Z(G, { skora: 2, zelazo: 1 }), HELM = Z(G, { zelazo: 2, plotno: 1 }), PLYTA = Z(G, { zelazo: 3, skora: 1 }), OKUTE = Z(G, { zelazo: 2, skora: 1 });
  const SZATA = Z(ANNA, { plotno: 3, skora: 1 }), PORTKI = Z(ANNA, { plotno: 2 }), SKORZNIA = Z(BARTOSZ, { skora: 3, plotno: 1 }), SKORA = Z(BARTOSZ, { skora: 2 });
  const KOSZT = {
    weapon: { dagger: OSTRZE, short: OSTRZE, sword: OSTRZE, great: OSTRZE, club: OBUCH, hatchet: OBUCH, mace: OBUCH, axe: OBUCH, hammer: OBUCH, staff: DRZEWCE, spear: DRZEWCE },
    left: { buckler: TARCZA, round: TARCZA, kite: TARCZA, heater: TARCZA },
    helm: { hood: PORTKI, cap: SKORA, coif: HELM, nasal: HELM, kettle: HELM, great: HELM },
    armor: { shirt: SZATA, tunic: SZATA, gambeson: SZATA, leather: SKORZNIA, mail: PLYTA, plate: PLYTA },
    gloves: { work: SKORA },
    boots: { shoes: SKORA, boots: SKORA, riding: SKORA, fur: SKORA, steel: OKUTE },
  };
  const koszt = (it) => (it && it.kind === 'gear' && !it.uniq && !it.ulep && !it.cudzy && (KOSZT[it.slot] || {})[it.base]) || null;
  // Broń: +1 do obrażeń (it.dmg, v92) i +1% parowania. Reszta: najwyższa premia rośnie o 2 (siła i regeneracja o 1).
  function premia(it) {
    if (it.slot === 'weapon') return { dmg: 1, parry: 1 };
    const k = Object.keys(it.stats || {}).filter((x) => it.stats[x] > 0).sort((a, b) => it.stats[b] - it.stats[a])[0] || 'hp';
    return { [k]: k === 'str' || k === 'regen' ? 1 : 2 };
  }
  const DOP = { dmg: ' do obrażeń', str: ' siły', hp: ' życia', sta: ' staminy', regen: ' regeneracji', parry: '% parowania' };
  const zysk = (it) => Object.entries(premia(it)).map(([k, v]) => '+' + v + DOP[k]).join(' i ');
  const nazwa = (k) => I.MAT[k][0].toLowerCase();
  const spis = (m) => Object.entries(m).map(([k, n]) => nazwa(k) + ' ' + Math.min(n, I.countMat(k)) + '/' + n).join(', ');
  const rzeczy = (kto) => [...Object.values(S.p.eq), ...S.p.bag, ...I.jukiList()].filter((it) => (koszt(it) || {}).kto === kto);
  const poziomOk = () => (S.p.level || 1) >= OD_POZIOMU;
  const stac = (it) => S.p.gold >= MONETY && Object.entries(koszt(it).m).every(([k, n]) => I.countMat(k) >= n);

  function ulepsz(it) {
    const k = koszt(it);
    if (!k || !poziomOk() || !stac(it)) return false;
    S.p.gold -= MONETY;
    for (const [m, n] of Object.entries(k.m)) I.takeMat(m, n);
    const zmiana = zysk(it);
    for (const [c, v] of Object.entries(premia(it))) {
      if (c === 'dmg') it.dmg = (it.dmg || I.dmgBroni(it, null)).map((x) => x + v);
      else it.stats[c] = (it.stats[c] || 0) + v;
    }
    it.ulep = 2;
    it.rarity = Math.max(2, it.rarity || 0);
    clamp(S.p);
    if (window.Chars39 && Chars39.flush) Chars39.flush();
    addTime(MINUTY);
    log(it.name + ': poziom 2, ' + zmiana + '.', 'heal');
    if (S.flags.robota70 === 'materialy' && k.kto === G) S.flags.robota70 = 'koniec';
    save();
    return true;
  }

  /* ── Rozmowy ───────────────────────────────────────────────────── */
  const GOTOWE = {
    [G]: 'Gotowe. Weź do ręki i sam poczuj.',
    [ANNA]: 'Szew przy szwie, nic nie ma prawa puścić.',
    [BARTOSZ]: 'Twardsza niż była. Deszcz jej nie ruszy.',
  };
  function oknoUlepszen(n) {
    const lista = rzeczy(n.id), d = open(n.name);
    if (!d) return;
    say(d, n.name, n.type, lista.length ? 'Co bierzemy na warsztat?' : 'Wszystko już zrobione. Lepiej tu nikt nie potrafi.');
    choices(d, [...lista.map((it) => ({
      text: it.name + (Object.values(S.p.eq).includes(it) ? ' (założone)' : S.p.bag.includes(it) ? '' : ' (juki)'),
      meta: 'Zyskasz: ' + zysk(it) + '. Monety ' + Math.min(MONETY, S.p.gold) + '/' + MONETY + ', ' + spis(koszt(it).m) + '.',
      disabled: !stac(it),
      fn: () => {
        const pierwsza = S.flags.robota70 === 'materialy';
        if (!ulepsz(it)) return;
        const d2 = open(n.name);
        say(d2, n.name, n.type, GOTOWE[n.id]);
        if (pierwsza && n.id === G) {
          say(d2, n.name, n.type, 'Dalej nie pójdę. Na stal i na takie wykończenie trzeba grodowego kowala. Tam ci powie, czy chcesz bić mocniej, czy pewniej.');
          say(d2, n.name, n.type, 'A ubiór i buty zanieś Annie i Bartoszowi. Powiem im, że wiesz, czego chcesz.');
        }
        progress('Dziękuję', () => M.wroc(n));
        render();
      },
    })), { text: 'Wróć.', fn: () => M.wroc(n) }]);
  }
  function robota(n) {
    const d = open(n.name), bron = S.p.eq.weapon, k = koszt(bron);
    say(d, n.name, n.type, 'Widzę, jak to teraz nosisz. Już nie trzymasz tego jak łopaty.');
    say(d, n.name, n.type, 'Przynieś mi materiał i piętnaście monet, a zrobię ci z tego broń, a nie narzędzie.');
    if (k) para(d, bron.name + ' na poziom 2: ' + Object.entries(k.m).map(([m, x]) => nazwa(m) + ' ×' + x).join(', ') + ' i ' + MONETY + ' monet.', 'fine');
    S.flags.robota70 = 'materialy';
    Zadania.sync(S);
    save();
    choices(d, [{ text: 'Zobaczmy, co da się zrobić.', fn: () => oknoUlepszen(n) }, { text: 'Wrócę z materiałem.', fn: () => { closeDialog(); render(); } }]);
  }

  // „Stare graty”: miecz treningowy i stara tunika leżą w sakwie albo w jukach jako przedmioty fabularne (wybor-v60.js).
  const GRATY = ['tren60', 'tunika60'];
  const maGraty = () => !S.flags.graty70 && [...S.p.bag, ...I.jukiList()].some((i) => i.questId === GRATY[0]);
  const cudzaBron = () => M.cudze(G).length > 0;
  function graty(n) {
    const d = open(n.name);
    if (cudzaBron()) say(d, n.name, n.type, 'Pokaż. A to, co masz w ręku, kto ci dał? Trzymasz to jak łopatę. Cudze, nie twoje.');
    say(d, n.name, n.type, 'Wozu z Kamiennego zakrętu nie ma od tygodnia. Kuję z tego, co ludzie przyniosą.');
    say(d, n.name, n.type, 'Miecz do ćwiczeń i stara tunika. Będzie z tego trochę żelaza i kawałek płótna. Na pewno? Pierwszy miecz się pamięta.');
    choices(d, [
      { text: 'Rozbierz jedno i drugie.', meta: 'Dostaniesz: żelazo ×2, płótno ×1. Bez opłaty.', fn: () => {
        S.p.bag = S.p.bag.filter((i) => !GRATY.includes(i.questId));
        if (S.p.juki) S.p.juki = S.p.juki.filter((i) => !GRATY.includes(i.questId));
        I.addMat('zelazo', 2);
        I.addMat('plotno', 1);
        S.flags.graty70 = cudzaBron() ? 'zlom' : 'koniec';
        log('Gniewosz rozbiera stare graty: żelazo ×2, płótno ×1.', 'heal');
        Zadania.sync(S);
        save();
        const d2 = open(n.name);
        say(d2, n.name, n.type, 'Proszę, twoje. Tak samo rozbiorę ci każde żelastwo po zbójach.');
        if (S.flags.graty70 === 'zlom') say(d2, n.name, n.type, 'Teraz ta broń. Dopasuję ją do twojej ręki za jedno żelazo, monet nie wezmę. Ubiór dopasuje ci Anna, a skórę Bartosz.');
        progress(S.flags.graty70 === 'zlom' ? 'Dobrze' : 'Dziękuję', () => M.wroc(n));
      } },
      { text: 'Jeszcze się zastanowię.', fn: () => { closeDialog(); render(); } },
    ]);
  }

  // Dopisywane do rozmów z rzemieślnikami (wywołuje opcje() z materialy-v66.js).
  function opcje(n) {
    const o = [];
    if (n.id === G && maGraty()) o.push({ text: 'Mam stary miecz i tunikę. Będzie coś z tego?', fn: () => graty(n) });
    if (n.id !== G && S.flags.robota70 !== 'koniec') return o;
    if (!rzeczy(n.id).length) return o;
    if (n.id === G && !S.flags.robota70 && poziomOk()) o.push({ text: 'Da się z mojej broni zrobić coś lepszego?', fn: () => robota(n) });
    else o.push({ text: 'Ulepsz moje rzeczy do poziomu 2.', meta: poziomOk() ? '' : 'Jeszcze nie. Najpierw naucz się tym robić (od ' + OD_POZIOMU + '. poziomu postaci).', disabled: !poziomOk(), fn: () => oknoUlepszen(n) });
    return o;
  }
  // Pierwsze dopasowanie broni po oddaniu gratów kosztuje żelazo zamiast monet (pyta kosztDop() z materialy-v66.js).
  const zaZelazo = (it) => S.flags.graty70 === 'zlom' && (M.przepis(it) || [])[0] === G;
  const dopasowane = (it) => { if (zaZelazo(it)) S.flags.graty70 = 'koniec'; };

  /* ── Dziennik i EXP ────────────────────────────────────────────── */
  const flaga = (f) => (st) => (st.flags && st.flags[f]) || null;
  Zadania.DEF.graty70 = {
    tytul: 'Stare graty', kto: 'Gniewosz, kowal', gdzie: 'Brzezina', slawa: 0, etap: flaga('graty70'),
    etapy: {
      zlom: { t: 'Poproś Gniewosza, żeby dopasował broń do twojej ręki. Bierze za to jedno żelazo.', wpis: 'Gniewosz rozebrał miecz treningowy i starą tunikę. Masz z nich żelazo i płótno.', znak: 'village' },
      koniec: { t: 'Stare graty poszły na dobry użytek.', wpis: 'Gniewosz rozbiera broń po zbójach na żelazo i dopasowuje ją do twojej ręki.', koniec: true },
    },
  };
  Zadania.DEF.robota70 = {
    tytul: 'Prawdziwa robota', kto: 'Gniewosz, kowal', gdzie: 'Brzezina', slawa: 0, etap: flaga('robota70'),
    etapy: {
      materialy: { t: 'Zanieś Gniewoszowi materiał i 15 monet, a zrobi jedną twoją rzecz na poziom 2.', wpis: 'Gniewosz uznał, że umiesz już nosić broń. Może ją przekuć na poziom 2.', znak: 'village' },
      koniec: { t: 'Masz pierwszą rzecz na poziomie 2. Anna i Bartosz też ulepszą twój ubiór.', wpis: 'Gniewosz przekuł pierwszą rzecz na poziom 2. Dalej potrzebny jest grodowy kowal.', koniec: true },
    },
  };
  Exp67.KAMIENIE.push(
    ['graty70', 30, 'stare graty u Gniewosza', (st) => st.flags.graty70 === 'koniec'],
    ['robota70', 10, 'pierwsza rzecz na poziomie 2', (st) => st.flags.robota70 === 'koniec'],
  );

  window.Kowal70 = { KOSZT, koszt, premia, rzeczy, stac, ulepsz, opcje, zaZelazo, dopasowane };
})();
