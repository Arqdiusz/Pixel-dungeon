/* zadania-v49.js — dziennik wielu zadań i sława (v49.0, krok 3 kolejki, design/ZARYS.md i design/ZADANIA.md).
 *
 * Rejestr DEF opisuje zadania: tytuł, zleceniodawcę, miejsce, sławę za ukończenie i etapy
 * (t = bieżący krok w dzienniku, wpis = wpis do historii, znak = region z „!” na mapie świata, koniec = ukończone).
 * Stan: S.zadania[id] = { etap, start, koniec, hist: [{ d, t }] }   (d = dzień gry, null = wpis odtworzony ze starego zapisu)
 *       S.slawa = { pkt, przydomek: { litosciwy, chciwy, srogi… }, hist: [{ d, n, t }] }
 * Zadanie odczytuje swój etap funkcją etap(st) (null = jeszcze nieodkryte). sync() porównuje go z dziennikiem,
 * dopisuje historię i przy ukończeniu daje sławę. Działa przy każdym upgradeState33 (render, wczytanie),
 * więc nie trzeba opakowywać każdego miejsca, które zmienia etap. Nowe zadanie: wpis w DEF z własnym etap(st),
 * np. etap: st => st.q49 && st.q49.mojeZadanie (stan trzymać w osobnym obiekcie, z migracją).
 * impuls: true = zdarzenie (wilki, rana, wóz): nie stoi na liście aktywnych, po zakończeniu w „Ukończonych” jako „Zdarzenia”.
 * Kielich: stan zostaje w S.quest (czytają go story.js, items-v40.js, mateusz-v48.js), dziennik tylko go odczytuje.
 * S.flags.zadania49: 1 = dziennik założony (stare zapisy: odtworzenie historii i sława za oddany kielich). */
(() => {
  'use strict';
  const PROGI = [[0, 'Giermek'], [10, 'Zbrojny'], [25, 'Rycerz z Brzeziny']];
  const SPRZEDAZ_DOBROMIRA = -3; // liczba tymczasowa, do ustalenia razem z handlem

  // Prolog: gramy Dobromirem, więc dziennik i sława są jego. Po pożegnaniu te zadania znikają.
  const wProlog = st => !!(st && st.master && st.master.alive && st.prologue && !st.prologue.done);
  const SLAWA_DOBROMIRA = { tytul: 'Sędziwy rycerz', pkt: 40, nx: null };

  const DEF = {
    brzeziny79: {
      prolog: true, tytul: 'Droga do Brzeziny', kto: 'Pan Dobromir', gdzie: 'Brzezina', slawa: 0,
      etap: st => wProlog(st) ? 'droga' : null,
      etapy: { droga: { t: 'Udaj się z giermkiem do Brzeziny. Trakt prowadzi na wschód.', wpis: 'Ruszasz z giermkiem do Brzeziny.', znak: 'village', cel: { map: 'village' } } }
    },
    wilki79: {
      prolog: true, impuls: true, tytul: 'Wilki przy trakcie', kto: 'Pan Dobromir', gdzie: 'Wilczy trakt', slawa: 0,
      etap: st => wProlog(st) && st.prologue.wolves ? (st.prologue.wolvesWon ? 'koniec' : 'walka') : null,
      etapy: {
        walka: { t: 'Rozpraw się z watahą.', wpis: 'Wilki zastąpiły wam drogę.', znak: 'road1' },
        koniec: { t: 'Wataha rozbita.', wpis: 'Rozbiłeś watahę.', koniec: true }
      }
    },
    rana79: {
      prolog: true, impuls: true, tytul: 'Rana po Basiorze', kto: 'Pan Dobromir', gdzie: 'Wilczy trakt', slawa: 0,
      etap: st => wProlog(st) && st.prologue.opatrunek ? (st.prologue.opatrunek === 'zrobione' ? 'koniec' : 'juki') : null,
      etapy: {
        juki: { t: 'Weź opatrunek z juków Chabra i opatrz ranę.', wpis: 'Basior rozszarpał Dobromirowi udo.', znak: 'road1' },
        koniec: { t: 'Rana opatrzona.', wpis: 'Opatrzyłeś ranę płótnem z juków.', koniec: true }
      }
    },
    woz79: {
      prolog: true, impuls: true, tytul: 'Rozbity wóz', kto: 'Pan Dobromir', gdzie: 'Wilczy trakt', slawa: 0,
      // v84: wpis pojawia się dopiero za mostkiem, gdy widać dym nad wozem; rozmowę z kupcem zaczyna gracz.
      etap: st => wProlog(st) && st.prologue.wolvesWon ? (st.prologue.traveller ? 'koniec' : st.prologue.wozHint ? 'idz' : null) : null,
      etapy: {
        idz: { t: 'Zagadaj do kupca przy przewróconym wozie, za mostkiem.', wpis: 'Za mostkiem leży przewrócony wóz.', znak: 'road1', cel: { map: 'road1', x: 48, y: 16 } },
        koniec: { t: st => st.flags && st.flags.kupiec60 === 1 ? 'Wóz stoi. Kupiec Wojciech został przy nim, żeby pozbierać towar.' : 'Kupiec Wojciech został sam przy wozie.', wpis: 'Spotkałeś kupca Wojciecha przy rozbitym wozie.', koniec: true }
        }
      },
    // Pierwszy wpis po prologu (v80.1): ostatnia wola Dobromira. Kończy go pierwsza rozmowa z księdzem
    // (S.quest.discovered ustawia tylko priestDialog i jego nakładki). Stary zapis z odbytą już rozmową,
    // ale bez wpisu w dzienniku: zadanie zostaje ukryte (null), żeby nie pojawiało się po fakcie.
    wola: {
      tytul: 'Ostatnia wola', kto: 'Pan Dobromir', gdzie: 'Brzezina, kościół', slawa: 0,
      etap: st => {
        if (!st.prologue || !st.prologue.done) return null;
        const z = st.zadania && st.zadania.wola;
        if (st.quest && st.quest.discovered) return z ? 'koniec' : null;
        return 'idz';
      },
      etapy: {
        idz: { t: 'Idź do księdza Mateusza w Brzezinie.', wpis: 'Umierający Dobromir prosił, żebyś zawiózł jego księgę księdzu Mateuszowi do Brzeziny. Dobromir spisał w niej imiona swoich dzieci, a ty nie umiesz czytać.', znak: 'village' },
        koniec: { t: 'Dotarłeś do księdza Mateusza.', wpis: 'Dotarłeś do księdza Mateusza. Obiecał, że usiądzie z tobą nad księgą, gdy odzyskasz kielich.', koniec: true }
      }
    },
    kielich: {
      tytul: 'Kielich i księga', kto: 'Ksiądz Mateusz', gdzie: 'Brzezina, kościół', slawa: 5,
      etap: st => st.quest && (st.quest.discovered ? st.quest.stage : null),
      sciezka: ['notStarted', 'accepted', 'return', 'completed'],
      etapy: {
        notStarted: { t: 'Porozmawiaj z księdzem o propozycji.', wpis: 'Ksiądz Mateusz z Brzeziny chce odzyskać kielich skradziony z kościoła.', znak: 'village' },
        accepted: { t: 'Pokonaj Brunona Żelaznego w obozie, podnieś kielich z kościoła i wróć.', wpis: 'Obiecałeś księdzu, że odzyskasz kielich od Brunona Żelaznego.', znak: 'forest' },
        foundBeforeQuest: { t: 'Masz kielich z kościoła. Zanieś go księdzu.', wpis: 'Przy Brunonie znalazłeś srebrny kielich.', znak: 'village' },
        return: { t: 'Kielich w sakwie. Zwróć go księdzu.', wpis: 'Kielich odzyskany. Trzeba go zanieść do kościoła.', znak: 'village' },
        completed: { t: 'Kielich zwrócony. Nauka mistrza objaśniona.', wpis: 'Oddałeś kielich. Mateusz objaśnił ci nauki z księgi Dobromira.', koniec: true }
      }
    }
  };

  const dzien = st => 1 + Math.floor((st.minutes || 0) / 1440);
  const tytul = pkt => { let t = PROGI[0][1]; for (const [p, n] of PROGI) if (pkt >= p) t = n; return t; };
  const nastepny = pkt => PROGI.find(([p]) => p > pkt) || null;
  const poprzedni = pkt => { let r = 0; for (const [p] of PROGI) if (pkt >= p) r = p; return r; };

  function init(st) {
    if (!st.zadania) st.zadania = {};
    if (!st.slawa) st.slawa = { pkt: 0, przydomek: {}, hist: [] };
    if (!st.slawa.przydomek) st.slawa.przydomek = {};
    if (!st.slawa.hist) st.slawa.hist = [];
  }

  function slawa(n, powod, st = S) {
    if (!st || !n) return;
    init(st);
    const s = st.slawa, przed = tytul(s.pkt);
    s.pkt = Math.max(0, s.pkt + n);
    s.hist.push({ d: dzien(st), n, t: powod });
    s.hist = s.hist.slice(-60);
    if (st === S) {
      log('SŁAWA ' + (n > 0 ? '+' : '') + n + ': ' + powod + '.', n > 0 ? 'heal' : 'miss');
      const po = tytul(s.pkt);
      if (po !== przed) log('Ludzie mówią o tobie: ' + po + '.', n > 0 ? 'heal' : 'miss');
    }
  }
  // Przydomek (Litościwy, Chciwy, Srogi…): na razie tylko licznik, nic go nie zmienia i nigdzie się nie pokazuje.
  function przydomek(k, n = 1, st = S) { init(st); st.slawa.przydomek[k] = (st.slawa.przydomek[k] || 0) + n; }
  // Do handlu (KOLEJKA.md): sprzedaż rzeczy Dobromira obniża sławę. Jeszcze nikt tego nie wywołuje.
  function sprzedazDobromira(it) { slawa(SPRZEDAZ_DOBROMIRA, 'sprzedaż rzeczy po mistrzu (' + it.name + ')'); }

  // Stary zapis: historia odtworzona po ścieżce etapów (bez dni), sława za ukończone zadania.
  function migruj(st) {
    init(st);
    for (const [id, def] of Object.entries(DEF)) {
      const cur = def.etap(st);
      if (cur == null || st.zadania[id]) continue;
      const sc = def.sciezka && def.sciezka.includes(cur) ? def.sciezka.slice(0, def.sciezka.indexOf(cur) + 1) : [cur];
      const z = st.zadania[id] = { etap: cur, start: null, koniec: null, hist: sc.filter(e => def.etapy[e].wpis).map(e => ({ d: null, t: def.etapy[e].wpis })) };
      if (def.etapy[cur].koniec) {
        z.koniec = dzien(st);
        if (def.slawa) slawa(def.slawa, 'ukończone zadanie „' + def.tytul + '” (wpis ze starego zapisu)', st);
      }
    }
    st.flags.zadania49 = 1;
  }

  function sync(st = S) {
    if (!st || !st.p || !st.flags) return;
    if (st.flags.zadania49 !== 1) { migruj(st); return; }
    init(st);
    for (const [id, def] of Object.entries(DEF)) {
      const cur = def.etap(st);
      if (cur == null || !def.etapy[cur]) continue;
      let z = st.zadania[id];
      if (!z) z = st.zadania[id] = { etap: null, start: dzien(st), koniec: null, hist: [] };
      if (z.etap === cur) continue;
      z.etap = cur;
      if (def.etapy[cur].wpis) z.hist.push({ d: dzien(st), t: def.etapy[cur].wpis });
      if (def.etapy[cur].koniec && !z.koniec) { z.koniec = dzien(st); if (def.slawa) slawa(def.slawa, 'zadanie „' + def.tytul + '”', st); }
    }
  }

  // Bieżący krok: tekst albo funkcja (st) => tekst, gdy zadanie ma kilka wątków naraz.
  const tekst = (e, st = S) => e ? (typeof e.t === 'function' ? e.t(st) : e.t) : '';
  // Wpis do historii spoza zmiany etapu (np. kilka wątków jednego zadania).
  function dopisz(id, t, st = S) { sync(st); const z = st.zadania && st.zadania[id]; if (z) z.hist.push({ d: dzien(st), t }); }
  const lista = (st = S) => Object.keys(DEF).filter(id => st.zadania && st.zadania[id] && !!DEF[id].prolog === wProlog(st)).map(id => ({ id, def: DEF[id], z: st.zadania[id], e: DEF[id].etapy[st.zadania[id].etap] }));

  /* ── Migracja i synchronizacja przy każdym upgradeState33 ─────────── */
  const _fresh = freshState;
  freshState = function () { const r = _fresh(); init(S); S.flags.zadania49 = 1; return r; };
  // v53.2: wpisy kielicha w zwrocie do gracza („Cię”), jak w reszcie dziennika. Stare zapisy: podmiana tekstów w historii.
  const STARE = { 'Obiecałem księdzu, że odzyskam kielich od Brunona Żelaznego.': 'Obiecałeś księdzu, że odzyskasz kielich od Brunona Żelaznego.', 'Przy Brunonie znalazłem srebrny kielich.': 'Przy Brunonie znalazłeś srebrny kielich.', 'Oddałem kielich. Mateusz objaśnił mi księgę mistrza.': 'Oddałeś kielich. Mateusz objaśnił ci księgę mistrza.' };
  function wpisyDoGracza(st) { const z = st && st.zadania && st.zadania.kielich; if (z && z.hist) for (const h of z.hist) if (STARE[h.t]) h.t = STARE[h.t]; }
  Hooks.wrap('upgradeState33', function (_up, st) { const r = _up(st); try { sync(st); wpisyDoGracza(st); } catch (e) { console.warn('[zadania49]', e); } return r; });

  // Odkrycie zadania w trakcie rozmowy (przed render) też trafia do historii.
  const _disc = discoverQuest;
  discoverQuest = function () { const r = _disc(); try { sync(S); } catch (e) { console.warn('[zadania49]', e); } return r; };

  // Nagroda za kielich: sława od razu w oknie nagrody.
  const _complete = completeQuest;
  completeQuest = function () {
    const was = S.quest.stage, przed = S.slawa ? S.slawa.pkt : 0;
    _complete();
    if (was !== 'completed' && S.quest.stage === 'completed') {
      sync(S);
      const n = S.slawa.pkt - przed;
      if (n && $('dialog').open) para($('dialogBody'), 'Sława +' + n + '. Ludzie mówią o tobie: ' + tytul(S.slawa.pkt) + '.', 'numeric');
      save();
    }
  };

  /* ── Mapa świata: znaczniki i opisy regionów ze wszystkich zadań ──── */
  const _marker = questMarker;
  questMarker = function (id) {
    const m = _marker(id); // kielich i „?” przy nieodkrytym zadaniu, jak dotąd
    if (m) return m;
    return lista().some(q => q.id !== 'kielich' && q.e && !q.e.koniec && q.e.znak === id) ? '!' : '';
  };
  regionTooltip = function (id) {
    const r = REGIONS[id], known = S.world.known[id] || S.world.visited[id];
    if (!known) return 'Nieodkryta okolica\n? oznacza możliwość zbadania, bez ujawniania misji.';
    const z = lista().filter(q => q.e && !q.e.koniec && q.e.znak === id && questMarker(id) === '!').map(q => '\n' + q.def.tytul + ': ' + tekst(q.e));
    return r.name + '\n' + r.desc + z.join('') + '\nKliknięcie nie teleportuje.';
  };

  /* ── Dziennik ─────────────────────────────────────────────────────── */
  function el(tag, cls, html) { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const otwarte = new Set();

  // To, co pokazuje dziennik: w prologu sława Dobromira, potem giermka.
  function slawaInfo(st = S) {
    if (wProlog(st)) return SLAWA_DOBROMIRA;
    const pkt = (st.slawa && st.slawa.pkt) || 0;
    return { tytul: tytul(pkt), pkt, nx: nastepny(pkt) };
  }
  function slawaBox(d) {
    init(S);
    const { tytul: nazwa, pkt, nx } = slawaInfo(), od = poprzedni(pkt);
    const proc = nx ? Math.round((pkt - od) / (nx[0] - od) * 100) : 100;
    const box = el('div', 'slawa49', `<div class="slawa49Top"><b>Sława</b><span>${esc(nazwa)}</span><em>${pkt}${nx ? ' / ' + nx[0] : ''}</em></div>
<div class="slawa49Bar" role="progressbar" aria-valuemin="${od}" aria-valuemax="${nx ? nx[0] : pkt}" aria-valuenow="${pkt}"><i style="width:${proc}%"></i></div>
<p class="slawa49Hint">${nx ? 'Do tytułu „' + esc(nx[1]) + '” brakuje ' + (nx[0] - pkt) + '.' : wProlog(S) ? 'Imię znane na wielu traktach.' : 'Najwyższy tytuł.'}</p>`);
    d.append(box);
  }
  function karta(d, q) {
    const done = !!(q.e && q.e.koniec), rozw = otwarte.has(q.id);
    const c = el('div', 'zad49' + (done ? ' done' : '') + (rozw ? ' open' : ''));
    const b = el('button', 'zad49Head', `<span class="zad49Title">${esc(q.def.tytul)}${done ? ' ✓' : ''}</span><span class="zad49Who">${esc(q.def.kto)} · ${esc(q.def.gdzie)}</span>`);
    b.setAttribute('aria-expanded', rozw ? 'true' : 'false');
    b.onclick = () => { if (otwarte.has(q.id)) otwarte.delete(q.id); else otwarte.add(q.id); c.replaceWith(karta(null, q)); };
    c.append(b);
    if (q.e) c.append(el('p', 'zad49Now', esc(tekst(q.e))));
    if (rozw) {
      const ul = el('ul', 'zad49Hist');
      for (const h of q.z.hist) ul.append(el('li', '', (h.d ? '<b>Dzień ' + h.d + ':</b> ' : '') + esc(h.t)));
      if (!q.z.hist.length) ul.append(el('li', '', 'Brak wpisów.'));
      c.append(ul);
    }
    if (d) d.append(c);
    return c;
  }
  function dziennik(d, naglowek = true) {
    sync(S);
    d.classList.add('dziennik49');
    if (naglowek) d.append(el('h3', '', 'Dziennik zadań'));
    slawaBox(d);
    const all = lista().filter(q => !q.def.impuls || (q.e && q.e.koniec)), akt = all.filter(q => !(q.e && q.e.koniec)), uk = all.filter(q => q.e && q.e.koniec);
    if (!all.length) { para(d, 'Nie odkryłeś jeszcze żadnego zadania.', 'fine'); return; }
    if (akt.length) { d.append(el('h4', 'zad49Sec', 'Aktywne')); akt.forEach(q => karta(d, q)); }
    for (const [naglowekUk, grupa] of [['Ukończone zadania', uk.filter(q => !q.def.impuls)], ['Zdarzenia', uk.filter(q => q.def.impuls)]])
      if (grupa.length) { d.append(el('h4', 'zad49Sec', naglowekUk)); grupa.forEach(q => karta(d, q)); }
  }
  renderQuestList = dziennik;

  Hooks.wrap('panel', function (_panel, type, opt) {
    if (type === 'quest') {
      if (busy || !S) return;
      const d = open('Dziennik zadań', 'quest'); if (!d) return;
      const box = el('div', 'questList'); d.append(box); dziennik(box, false);
      btn(d, 'Mapa świata', () => { mapTab = 'world'; panel('map'); });
      scheduleScroll();
      return;
    }
    return _panel(type, opt);
  });

  window.Zadania = { slawaInfo, wProlog, slawaBox, DEF, PROGI, sync, dopisz, tekst, slawa, przydomek, sprzedazDobromira, tytul, lista, dziennik };
})();
