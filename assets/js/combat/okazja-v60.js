/* okazja-v60.js — broń podręczna w walce: „okazja” (v60.8, design/OREZ.md 1.5, design/PROLOG.md 2.6).
 * Po udanym parowaniu wróg, który chybił, jest odsłonięty: przycisk broni podręcznej świeci, kronika podpowiada.
 * Pchnięcie nożem albo sztyletem nie kosztuje tury, tylko STA, i działa raz na walkę. Okazja trwa do końca
 * twojej tury (gaśnie, gdy zaczyna się ruch wrogów). Poza okazją przycisk jest wyłączony (użycie za turę: później).
 * Obrażenia tymczasowo z głównej broni: nóż 50%, sztylet 60% zwykłego ataku (liczby OREZ.md są w nowej skali).
 * Okazje „Unik” i „Dobicie” przyjdą z Koncentracją i ogłuszeniem.
 * Prolog: Dobromir ma przy pasie sztylet; w napadzie Brunona pierwsze trafienie w gardę Dobromira jest
 * sparowane (lekcja), potem zwykłe losowanie. Stan: S.combat.okazja (id wroga), S.combat.okazjaUzyta. */
(() => {
  'use strict';
  const I = window.Items40;
  I.CAT.podreczna.sztylet = ['Sztylet', 'm', 0, 'Lekka', 'przy pasie', {}, 'Sztylet Dobromira z prostym jelcem. Na odsłonięty bok, nie na tarczę. Broń podręczna.', 1, 0];
  // Proca od Siemka (jama-v78.js): jej okazja jest na początku walki, zanim wróg podejdzie, a nie po parowaniu.
  I.CAT.podreczna.proca = ['Proca', 'f', 0, 'Lekka', 'przy pasie', {}, 'Rzemień i skórzana kieszonka na kamień. W pierwszej turze walki rzuca do 5 pól, bez utraty tury. Broń podręczna.', 1, 0];
  const BRON = { noz: { mn: 0.5, sta: 3, nazwa: 'nóż' }, sztylet: { mn: 0.6, sta: 4, nazwa: 'sztylet' }, proca: { mn: 0.6, sta: 3, nazwa: 'proca', otwarcie: 5 } };
  const bron = (a = hero()) => { const it = a && a.eq && a.eq.podreczna; if (!it) return null; const b = BRON[it.base] || BRON.noz; return { it, ...b, mn: b.mn + (it.ulep === 2 ? 0.2 : 0) }; };
  const dal = (e, a = hero()) => Math.max(Math.abs(e.x - a.x), Math.abs(e.y - a.y));

  // Ikona przycisku: nóż (siatka 24×24 jak reszta ikon akcji).
  const host = document.getElementById('icons');
  if (host && !document.getElementById('ic-noz')) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'symbol');
    s.id = 'ic-noz'; s.setAttribute('viewBox', '0 0 24 24');
    s.innerHTML = '<path d="M20 3.5 9.5 14l1.8 1.8L21 5.5z"/><path d="M8 12.5l4.5 4.5"/><path d="M9.6 15.6 4 21.2"/>';
    host.append(s);
  }

  // Sztylet dla Dobromira: nowa gra i stare zapisy w prologu.
  const daj = (m) => { if (m && m.eq && !m.eq.podreczna) m.eq.podreczna = I.make('podreczna', 'sztylet', { lvl: 1, str: 0, rarity: 0 }); };
  Hooks.wrap('freshState', function (next, ...args) { const r = next(...args); if (S && S.master) daj(S.master); return r; });
  Hooks.wrap('upgradeState33', function (next, st) { const r = next(st); if (st && st.master && st.master.alive) daj(st.master); return r; });

  const wPrologu = () => S.map === 'road3' && !S.prologue.done && S.story && S.story.banditsStarted;
  // Lekcja w napadzie Brunona: pierwsze trafienie w gardę Dobromira zawsze sparowane.
  Hooks.wrap('parryChance', function (next, a, ...rest) {
    const v = next(a, ...rest);
    if (fighting() && wPrologu() && S.combat && !S.combat.lekcjaParowania60 && (a || hero()) === hero() && hero().guard) return 100;
    return v;
  });
  Hooks.wrap('applyEnemyStrike', function (next, e, reaction, ...rest) {
    const a = hero(), przed = !!a.counter;
    const r = next(e, reaction, ...rest);
    if (!przed && a.counter && !reaction && S.combat) {
      if (wPrologu()) S.combat.lekcjaParowania60 = 1;
      const b = bron(a);
      if (b && !b.otwarcie && !S.combat.okazjaUzyta && !S.combat.okazja && map().enemies.includes(e)) {
        S.combat.okazja = e.id;
        log((e.name || TYPES[e.type].name) + ' chybił i odsłonił bok! Okazja: ' + b.nazwa + ' (bez tury, ' + b.sta + ' STA).', 'parry');
      }
    }
    return r;
  });
  // Okazja gaśnie, gdy kończy się tura gracza.
  Hooks.wrap('enemyPhase', function (next, ...args) {
    if (S.combat) S.combat.okazja = null;
    return next(...args);
  });
  Hooks.wrap('startCombat', function (next, ...args) {
    const r = next(...args);
    if (S.combat) {
      S.combat.okazja = null;
      S.combat.okazjaUzyta = false;
      const b = bron();
      if (b && b.otwarcie) {
        const e = map().enemies.filter((x) => S.combat.ids.includes(x.id) && dal(x) <= b.otwarcie && visible(x, hero())).sort((x, y) => dal(x) - dal(y))[0];
        if (e) { S.combat.okazja = e.id; log('Masz chwilę, zanim wróg podejdzie. Okazja: proca (bez tury, ' + b.sta + ' STA).', 'parry'); render(); }
      }
    }
    return r;
  });

  function cel() {
    const id = S.combat && S.combat.okazja, e = id && map().enemies.find((x) => x.id === id), a = hero();
    return e && dal(e, a) <= ((bron(a) || {}).otwarcie || 1) ? e : null;
  }
  // Zakres zwykłego ataku bez premii z kontry; `zakres()` = obrażenia broni podręcznej na przycisku.
  function zwykly(a) {
    const c = a.counter;
    a.counter = false;
    const z = damage(0);
    a.counter = c;
    return z;
  }
  const zakres = (a = hero()) => zwykly(a).map((v) => Math.max(1, Math.round(v * bron(a).mn)));
  function pchnij() {
    if (!canAct() || !fighting()) return;
    const a = hero(), b = bron(a), e = cel();
    if (!b) return;
    if (!e) { log(S.combat.okazjaUzyta ? 'Okazję w tej walce już wykorzystałeś.' : b.otwarcie ? 'Procą rzucisz tylko w pierwszej turze walki.' : 'Broń podręczna czeka na okazję: udane parowanie odsłania wroga.'); render(); return; }
    if (a.sta < b.sta) { log('Za mało staminy na pchnięcie: ' + b.sta + ' STA.'); render(); return; }
    begin();
    const before = snapshot();
    a.sta -= b.sta;
    a.dir = direction(e.x - a.x, e.y - a.y);
    const raw = Math.max(1, Math.round(rng(...zwykly(a)) * b.mn)), d = Math.max(1, Math.ceil(raw * (1 - (e.armor || 0))));
    e.hp -= d; e.state = 'alert';
    S.combat.okazja = null; S.combat.okazjaUzyta = true;
    log('Okazja: ' + b.nazwa + ' → ' + TYPES[e.type].name + ': ' + d + ' obrażeń; Koszt: ' + b.sta + ' STA. Tura trwa dalej.', 'hit');
    record({ kind: 'hit', from: { x: a.x, y: a.y }, targets: [{ x: e.x, y: e.y, damage: d }], enemy: false }, before);
    if (e.hp <= 0) defeat(e);
    if (!map().enemies.some((x) => x.id === target)) target = null;
    save();
    playTimeline(render);
  }
  window.AkcjeWalki = () => {
    const b = bron();
    if (!b || !fighting()) return [];
    const e = cel(), uzyta = S.combat && S.combat.okazjaUzyta;
    return [{
      icon: 'noz',
      label: (b.it.name || 'Broń podręczna') + (e ? ': okazja' : ''),
      help: b.it.name + (b.otwarcie ? '\nOkazja: rzut kamieniem w pierwszej turze, do ' + b.otwarcie + ' pól, bez utraty tury. Raz na walkę.\nKoszt: ' : '\nOkazja: po udanym parowaniu pchnięcie bez utraty tury. Raz na walkę.\nKoszt: ') + b.sta + ' STA.' + (uzyta ? '\nW tej walce już wykorzystana.' : e ? '\nTERAZ: ' + (b.otwarcie ? 'wróg w zasięgu!' : 'wróg odsłonięty!') : ''),
      sub: e ? 'okazja' : uzyta ? 'zużyta' : b.nazwa,
      cls: e ? 'primary okazja60' : '',
      disabled: !e,
      run: pchnij,
    }];
  };
  window.Okazja60 = { pchnij, cel, bron, zakres };
})();
