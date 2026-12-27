/* karta-v65.js — karta przedmiotu „C Szuflada” i udogodnienia Ekwipunku (v65.0, projekt: design/eq-karty/).
 * Mała karta wysuwa się od dołu Ekwipunku (giermek, sloty i pasek cech zostają widoczne), slot docelowy mruga,
 * pasek cech pokazuje zmianę; „Więcej” otwiera pełną kartę pod zakładkami (duży obraz, cechy z porównaniem,
 * przy założonej rzeczy „Lepsze w sakwie i jukach”). Udogodnienia: pasek cech, ▲ na slocie, lista „Zamień na…”,
 * filtr sakwy i juk, przedmiot fabularny → zadanie na mapie (mapa-v64.js) i „Wróć do ekwipunku”.
 * Przejmuje kliknięcia w Ekwipunku przed eq-v40.js (faza przechwytywania); logika przedmiotów bez zmian (Items40).
 * Ładowany po eq-v40.js i mapa-v64.js. */
(() => {
  'use strict';
  const I = window.Items40, C = window.Chars39;
  let filtr = 'all', sheet = null, wrocDo = null;
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const sgn = v => (v > 0 ? '+' : v < 0 ? '−' : '±') + Math.abs(v);
  const RC = r => 'var(--rar' + Math.max(0, Math.min(4, r || 0)) + ')';
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const ROWS = [['hp', 'Życie', ''], ['sta', 'Stamina', ''], ['str', 'Siła', ''], ['kon', 'Koncentracja', ''], ['parry', 'Parowanie', '%'], ['regen', 'Regeneracja', '']];
  const RNAME = { hp: 'Życie', sta: 'Stamina', str: 'Siła', kon: 'Koncentracja', parry: 'Parowanie', regen: 'Regen.' };
  const UNIT = k => (k === 'parry' ? '%' : '');
  const SCORE = { str: 2, kon: 2, hp: .5, sta: .5, parry: 1, regen: 1.5 };
  const MIEJSCE = { eq: 'Założone', bag: 'W sakwie', juki: 'W jukach', belt: 'Na pasie', drop: 'Na ziemi' };
  // przedmiot fabularny → zadanie w dzienniku (Zadania.DEF)
  const ZADANIE = { chalice: 'kielich', book: 'kielich', ziola50: 'rodzina' };
  // Znaczki cech (te same co w zakładce Postać, zlota-v57)
  const ZN = {
    hp: '<path d="M12 20C5 15 3 11 3 8.2a4.2 4.2 0 0 1 9-1.6 4.2 4.2 0 0 1 9 1.6C21 11 19 15 12 20z"/>',
    sta: '<path d="M13 2 5 13h6l-1 9 9-12h-6z"/>',
    str: '<path d="M4 5h10v6H4z"/><path d="M9 11v10M14 8h5"/>',
    dmg: '<path d="M19 3 9 13M5 15l4 4M7 17l-3 3M16 3h3v3"/>',
    pas: '<path d="M2 9h20v6H2zM9 7h6v10H9zM12 12h5"/>',
    kon: '<path d="M2 12s4-6.5 10-6.5S22 12 22 12s-4 6.5-10 6.5S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    parry: '<path d="M4 4l16 16M20 4 4 20"/><path d="M4 16l4 4M16 20l4-4"/>',
    regen: '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/>',
    lvl: '<path d="M12 2 20 5v6c0 5-3.4 8.6-8 11-4.6-2.4-8-6-8-11V5z"/>',
    ok: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    no: '<path d="M6 6l12 12M18 6 6 18"/>',
    up: '<path d="M12 5l7 9H5z"/>',
    lock: '<path d="M6 11h12v10H6z"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>',
    swap: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
    quest: '<path d="M6 3h10l2 3v15H6z"/><path d="M9 9h6M9 13h6M9 17h4"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>'
  };
  const zn = (k, c = '') => `<svg class="pk-zn ${c}" viewBox="0 0 24 24" aria-hidden="true">${ZN[k] || ''}</svg>`;

  /* ── dane do kart ──────────────────────────────────────────────── */
  const gear = it => it && it.kind === 'gear';
  // W prologu gracz prowadzi Dobromira: karty jego rzeczy tylko do oglądania, bez porównań z giermkiem i bez zakładania.
  const nosi = () => hero().eq || {};
  const info = it => { const i = I.info(it); return asMaster() && i ? { ...i, desc: Dobromir62.opis(it) || i.desc, src: '' } : i; };
  const rodzaj = it => {
    if (!gear(it)) return it.kind === 'potion' ? 'Mikstura' : it.kind === 'food' ? 'Prowiant' : it.kind === 'mat' ? 'Materiał' : it.kind === 'quest' ? 'Przedmiot fabularny' : it.kicker || 'Przedmiot';
    if (it.slot === 'weapon') return it.hands === 2 ? 'Broń dwuręczna' : 'Broń jednoręczna';
    return I.KINDNAME[it.slot];
  };
  const eff = it => (it ? (asMaster() || I.lockedLvl(it) ? it.stats : I.eff(it)) : {}) || {};
  function delta(it) { // różnica pojedynczych przedmiotów: nowy − założony (z karą za Siłę)
    const cur = nosi()[I.miejsce(it, nosi())], a = cur && cur !== it ? eff(cur) : {}, b = eff(it), out = {};
    for (const k of I.STAT_ORDER) { const d = (b[k] || 0) - (a[k] || 0); if (d || b[k] || a[k]) out[k] = d; }
    return out;
  }
  function wynik(it) { // ocena do sortowania listy „Zamień na…” i znaczka ▲ na slocie
    if (!gear(it) || I.lockedLvl(it)) return -99;
    const t = I.totalsWith(it); let s = 0;
    for (const k in SCORE) s += SCORE[k] * ((t.after[k] || 0) - (t.before[k] || 0));
    return s;
  }
  const kandydaci = slot => (asMaster() ? [] : [...S.p.bag.map((it, i) => [it, 'bag', i]), ...I.jukiList().map((it, i) => [it, 'juki', i])])
    .filter(([it]) => gear(it) && it.slot === I.rodzajMiejsca(slot))
    .map(x => (x.push(wynik(x[0])), x)).sort((a, b) => b[3] - a[3]);
  const lepszeNa = slot => kandydaci(slot).filter(x => x[3] > .05).length;

  /* ── kawałki kart ──────────────────────────────────────────────── */
  const ikona = (it, kadr) => `<div class="pk-ic" style="--rc:${RC(it.rarity)}">${C.itemSVG(it, kadr || (gear(it) && it.slot === 'weapon' ? 'slot' : 'tile'))}</div>`;
  // v92: obrażenia broni [od, do] z karą cudzego i za Siłę; średnia do porównań
  const obr = it => (gear(it) && it.slot === 'weapon' ? I.dmgBroni(it, asMaster() || I.lockedLvl(it) ? null : S.p) : null);
  const obrTxt = it => { const d = obr(it); return d ? d.join('–') : ''; };
  const obrSr = it => { const d = obr(it); return d ? (d[0] + d[1]) / 2 : 0; };
  const liczba = (it, k) => { const v = eff(it)[k] || 0; return v ? sgn(v) + UNIT(k) : '0'; };
  // Jedna linijka o rzeczy (okno juk): premie albo co to jest
  const wSkrocie = it => (gear(it) ? (obr(it) ? ['obrażenia ' + obrTxt(it)] : []).concat(I.STAT_ORDER.filter(k => it.stats && it.stats[k]).map(k => liczba(it, k) + ' ' + I.STAT[k].toLowerCase())).join(', ') : '') || rodzaj(it);
  const tagi = it => `<div class="pk-tagi"><span>${rodzaj(it)}</span>${gear(it) ? `<span style="--rc:${RC(it.rarity)}" class="rar">${I.RAR5[it.rarity || 0]}</span>` : ''}${it.cudzy ? '<span class="zly">cudzy −20%</span>' : it.ulep ? `<span>poziom ${it.ulep}</span>` : ''}</div>`;
  function wymagania(it) {
    if (!gear(it) || asMaster()) return '';
    const lv = it.lvl || 1, okL = !I.lockedLvl(it), m = I.missStr(it), okS = !m;
    return `<div class="pk-req"><span class="${okL ? 'ok' : 'no'}">${zn(okL ? 'ok' : 'no')}Poziom ${lv}${okL ? '' : ` <small>(masz ${S.p.level || 1})</small>`}</span>` +
      (it.str ? `<span class="${okS ? 'ok' : 'no'}">${zn(okS ? 'ok' : 'no')}Siła ${it.str}${okS ? '' : ` <small>(masz ${I.baseStr()})</small>`}</span>` : '') +
      `</div>` + (!okL ? `<p class="pk-uw no pk-czemu">${zn('lock')}Założysz od poziomu ${lv} (masz ${S.p.level || 1}). Widzisz, co daje.</p>` : !okS ? `<p class="pk-uw no">Za mało Siły: premie słabsze o ${Math.min(100, m * 25)}%.</p>` : '');
  }
  function opis(it) {
    if (gear(it)) { const inf = info(it); return `<p class="pk-op">${esc(inf.desc)}</p>${inf.roll ? `<p class="pk-drob">${esc(inf.roll)}.</p>` : ''}${inf.src ? `<p class="pk-drob"><b>Skąd:</b> ${esc(inf.src)}</p>` : ''}`; }
    if (it.kind === 'potion') return `<p class="pk-op">${it.ctxFrom === 'belt' ? 'Łyk z pasa w walce nie kosztuje tury.' : 'Z sakwy pijesz w walce za turę. Z pasa łyk nic nie kosztuje.'}</p>`;
    if (it.kind === 'food') return `<p class="pk-op">${esc(I.FOOD[it.food][1])}</p>${window.Meals44 ? `<p class="pk-drob">${esc(Meals44.foodInfo(it.food))}</p>` : ''}`;
    if (it.kind === 'quest') return `<p class="pk-op">${it.questId === 'chalice' ? 'Srebrny kielich z kościoła w Brzezinie. Zanieś go księdzu Mateuszowi.' : asMaster() && it.questId === 'book' ? Dobromir62.KSIEGA : it.questId === 'book' ? 'Księga Dobromira. ' + (it.read ? 'Ksiądz objaśnił Ci zamach.' : 'Pokaż ją księdzu Mateuszowi.') : esc(it.desc || 'Potrzebne do zadania.')}</p><p class="pk-drob">Nie zajmuje miejsca w sakwie i nie da się go wyrzucić.</p>`;
    return it.desc ? `<p class="pk-op">${esc(it.desc)}</p>` : '';
  }
  function zestaw(it) {
    if (asMaster()) return '';
    return I.setOf(it).map(s => {
      const czesci = Object.entries(s.parts), n = czesci.filter(([sl, b]) => S.p.eq[sl] && !S.p.eq[sl].uniq && S.p.eq[sl].base === b).length;
      const bon = o => Object.entries(o).map(([k, v]) => sgn(v) + UNIT(k) + ' ' + I.STAT[k].toLowerCase()).join(', ');
      return `<details class="pk-zest"><summary><b>Zestaw: ${esc(s.name)}</b><span class="pips">${czesci.map(([sl, b]) => `<i class="${S.p.eq[sl] && S.p.eq[sl].base === b && !S.p.eq[sl].uniq ? 'on' : ''}" title="${esc(I.CAT[sl][b][0])}"></i>`).join('')}</span><span>${n}/${czesci.length}</span></summary>
<ul>${czesci.map(([sl, b]) => `<li class="${S.p.eq[sl] && S.p.eq[sl].base === b && !S.p.eq[sl].uniq ? 'on' : ''}">${esc(I.CAT[sl][b][0])}</li>`).join('')}</ul>
<p class="${n >= 2 ? 'on' : ''}">2 części: ${bon(s.b2)}</p><p class="${n >= 4 ? 'on' : ''}">4 części: ${bon(s.b4)}</p></details>`;
    }).join('');
  }
  const stopka = it => gear(it) ? `<div class="pk-stopka"><span>${esc(I.info(it).weight || '')}</span><span>${esc(I.info(it).hands || '')}</span></div>` : '';
  // Ile zmienią się cechy bohatera (sumy z totalsWith): tylko to, co się zmienia
  function poZalozeniu(it) {
    if (!gear(it) || asMaster() || I.lockedLvl(it) || S.p.eq[I.miejsce(it)] === it) return '';
    const t = I.totalsWith(it), zm = ROWS.filter(([k]) => (t.after[k] || 0) !== (t.before[k] || 0));
    if (!zm.length) return '<p class="pk-drob">Po założeniu cechy bez zmian.</p>';
    return `<div class="pk-po"><span class="pk-mini">Po założeniu</span>${zm.map(([k, l, u]) => { const d = t.after[k] - t.before[k]; return `<span class="${d > 0 ? 'up' : 'down'}">${zn(k)}${l} ${t.before[k]}${u} → <b>${t.after[k]}${u}</b></span>`; }).join('')}</div>`;
  }

  /* v88.4: dlaczego tej rzeczy teraz nie założysz (poza poziomem, o którym mówią wymagania) */
  function czemuNie(it, ctx) {
    if (!gear(it)) return '';
    if (asMaster()) return ctx.from === 'eq' ? '' : I.gearLock(it.slot);
    if (I.lockedLvl(it)) return '';
    if (ctx.from === 'none') return I.jukiAccess();
    return ['bag', 'juki', 'drop'].includes(ctx.from) ? I.canWear(it, ctx.from) : '';
  }
  const naPoziom = it => `Założysz od poziomu ${it.lvl}, masz ${S.p.level || 1}.`;

  /* ── czynności ─────────────────────────────────────────────────── */
  function czynnosci(it, ctx) {
    const out = [], g = gear(it), f = ctx.from, walka = fighting();
    const P = (l, fn, o = {}) => out.push({ l, fn, ...o });
    if (it.kind === 'quest') {
      const z = ZADANIE[it.questId];
      if (z && !asMaster() && Zadania.DEF[z]) P('Pokaż zadanie', () => pokazZadanie(z), { p: 1, k: 'Z', ic: 'quest' });
      if (window.QuestAkcje && !asMaster()) for (const [l, fn] of QuestAkcje(it)) P(l, () => { zamknij(); fn(); });
    }
    if (!g && it.kind !== 'quest' && window.PrzedmiotAkcje) for (const [l, fn] of PrzedmiotAkcje(it, ctx)) P(l, () => fn(), { p: 1 });
    if (g && !asMaster() && (f === 'bag' || f === 'juki')) {
      const lk = I.lockedLvl(it), why = lk ? naPoziom(it) : I.canWear(it, f);
      P(lk ? 'Od poziomu ' + it.lvl : 'Załóż' + (walka && it.slot === 'weapon' ? ' (tura)' : ''), () => I.wear(it, f), { p: 1, off: !!why, why, k: 'E' });
      if (!walka) P(f === 'bag' ? 'Do juk' : 'Do sakwy', () => I.moveItem(f, ctx.idx, f === 'bag' ? 'juki' : 'bag'));
      if (!walka) P('Wyrzuć', () => I.discard(it), { warn: 1 });
    }
    if (f === 'drop') {
      if (g && !I.gearLock(it.slot)) { const lk = I.lockedLvl(it), why = lk ? naPoziom(it) : I.canWear(it, 'drop'); P(lk ? 'Od poziomu ' + it.lvl : 'Załóż', () => I.wear(it, 'drop', ctx.drop), { off: !!why, why, p: !why && wynik(it) > .05 }); }
      P('Weź', () => I.take(ctx.drop), { p: !(g && wynik(it) > .05) });
    }
    if (g && f === 'eq' && !walka && !asMaster()) {
      P('Zdejmij', () => I.unwear(I.miejsce(it)));
    }
    if (it.kind === 'potion') {
      if (f === 'belt') { P('Wypij', () => { const m = I.drink('belt', ctx.idx); if (m) log(m, 'miss'); }, { p: 1, k: 'E' }); P('Do sakwy', () => I.fromBelt(ctx.idx)); }
      if (f === 'bag' || f === 'juki') {
        P('Wypij' + (walka ? ' (tura)' : ''), () => { const m = I.drink(f, ctx.idx); if (m) log(m, 'miss'); }, { p: 1, k: 'E' });
        if (!walka) { P('Do pasa', () => I.toBelt(ctx.idx, f)); P(f === 'bag' ? 'Do juk' : 'Do sakwy', () => I.moveItem(f, ctx.idx, f === 'bag' ? 'juki' : 'bag')); }
      }
    }
    if ((it.kind === 'food' || it.kind === 'mat') && (f === 'bag' || f === 'juki')) {
      const M = window.Meals44, je = it.kind === 'food' && M && !M.canEat(it.food);
      if (je) P(it.food === 'fruit' ? 'Przekąś' : 'Zjedz', () => I.eat(f, ctx.idx), { p: 1, k: 'E' });
      if (!walka) P(f === 'bag' ? 'Do juk' : 'Do sakwy', () => I.moveItem(f, ctx.idx, f === 'bag' ? 'juki' : 'bag'), { p: !je });
      if (!walka) P('Wyrzuć', () => I.discard(it), { warn: 1 });
    }
    return out;
  }
  // W szufladzie główna czynność jest dużym przyciskiem, reszta małymi napisami pod spodem (.ok-male).
  function podepnij(box, it, ctx, tylkoGlowna) {
    const acts = box.querySelector('.pk-acts'), male = box.querySelector('.ok-male'), err = box.querySelector('.pk-err');
    let lista = czynnosci(it, ctx);
    if (!acts) return;
    const glowna = lista.find(a => a.p) || lista.find(a => !a.warn);
    if (tylkoGlowna) lista = lista.filter(a => a === glowna);
    lista.forEach(a => {
      const b = el('button', (male && a !== glowna ? 'ok-maly' : 'b40' + (a.p ? ' p' : '')) + (a.warn ? ' pk-warn' : '') + (a.off ? ' pk-nie' : ''), (a.off ? zn('lock') : a.ic ? zn(a.ic) : '') + esc(a.l) + (a.k && !a.off ? `<kbd>${a.k}</kbd>` : ''));
      if (a.off) b.setAttribute('aria-disabled', 'true');
      b.onclick = () => {
        if (a.off) { // v88.4: zamiast cichego, szarego przycisku pokazujemy powód i podświetlamy go
          const uw = box.querySelector('.pk-czemu');
          if (uw) { uw.classList.remove('pk-mig'); void uw.offsetWidth; uw.classList.add('pk-mig'); }
          else if (a.why) { err.textContent = a.why; err.hidden = false; }
          return;
        }
        if (a.warn && !b.dataset.sure) { b.dataset.sure = 1; b.innerHTML = 'Na pewno?'; return; }
        const m = a.fn();
        if (m === 'zostan') return;
        if (m) { err.textContent = m; err.hidden = false; return; }
        if (ctx.po) { zamknijPelna(); save(); render(); ctx.po(); return; } // karta otwarta z worka
        zamknij(); save(); render(); panel('gear');
      };
      (male && a !== glowna ? male : acts).append(b);
    });
    if (male && !male.children.length) male.remove();
    if (!acts.children.length) acts.remove();
    box.querySelectorAll('[data-zamien]').forEach(b => b.onclick = () => {
      const [src, i] = b.dataset.zamien.split(':'), cel = (src === 'juki' ? I.jukiList() : S.p.bag)[+i];
      const m = I.wear(cel, src);
      if (m) { err.textContent = m; err.hidden = false; return; }
      zamknij(); save(); render(); panel('gear');
    });
    box.querySelectorAll('[data-pokaz]').forEach(b => b.onclick = () => {
      const [src, i] = b.dataset.pokaz.split(':'), cel = (src === 'juki' ? I.jukiList() : S.p.bag)[+i];
      pokaz(cel, { from: src, idx: +i });
    });
  }
  // Lista „Zamień na…”: rzeczy z sakwy i juk na to samo miejsce, najlepsze pierwsze, założenie jednym dotknięciem
  function zamien(slot) {
    if (asMaster()) return '<p class="pk-drob">Swoich rzeczy Dobromir nie zmienia.</p>';
    const l = kandydaci(slot);
    if (!l.length) return `<div class="pk-zam"><span class="pk-mini">Zamień na…</span><p class="pk-drob">W sakwie i jukach nie ma nic na to miejsce.</p></div>`;
    return `<div class="pk-zam"><span class="pk-mini">Zamień na… <small>(${l.length})</small></span>${l.map(([it, src, i, w]) => {
      const d = delta(it), ch = Object.entries(d).filter(([, v]) => v).slice(0, 3).map(([k, v]) => `<i class="${v > 0 ? 'up' : 'down'}">${sgn(v)}${UNIT(k)} ${RNAME[k]}</i>`).join('');
      const lk = I.lockedLvl(it);
      return `<div class="pk-zr"><button class="pk-zrIc" data-pokaz="${src}:${i}" aria-label="Pokaż ${esc(it.name)}">${ikona(it)}</button><button class="pk-zrTx" data-pokaz="${src}:${i}"><b style="color:${RC(it.rarity)}">${esc(it.name)}</b><span>${ch || '<i>bez zmian</i>'}${src === 'juki' ? ' <em>· juki</em>' : ''}</span></button>${lk ? `<span class="pk-zrLk" title="Założysz od poziomu ${it.lvl}">${zn('lock')}poz. ${it.lvl}</span>` : `<button class="b40 ${w > .05 ? 'p' : ''} pk-zrB" data-zamien="${src}:${i}">${w > .05 ? zn('up') : ''}Załóż</button>`}</div>`;
    }).join('')}</div>`;
  }

  // Poziom rzeczy; przy zbroi zawsze, bo od niego zależą miejsca przy pasie
  const poziomTxt = it => it.slot === 'armor' || it.ulep ? ' · poziom ' + I.poziomRzeczy(it) : '';
  /* Zbroja na tors: ile flaszek i talizmanów mieści się przy pasie (v82) */
  const przyPasie = (it, cur) => {
    if (it.slot !== 'armor') return [];
    const m = I.miejscaPasa(it), c = cur ? I.miejscaPasa(cur) : m;
    return [['Flaszki', m.flaszki, m.flaszki - c.flaszki], ['Talizmany', m.talizmany, m.talizmany - c.talizmany]];
  };
  const uwagaPasa = (it, ctx) => ctx.from === 'eq' && ctx.slot && !I.czynne(ctx.slot, nosi()) ? `<p class="pk-uw no">${Pas53.brak(I.TALIZMANY.indexOf(ctx.slot) + 1)}</p>` : '';

  /* ── C: Szuflada ───────────────────────────────────────────────── */
  const obraz = it => (gear(it) ? `<div class="ok-ob" style="--rc:${RC(it.rarity)}">${Grafiki61.gablota(it)}</div>` : ikona(it));
  // Jedna rzecz: obraz, nazwa, cechy ze strzałkami względem `inny`, wymagania
  function artykul(it, inny, gdzie, klucze, por) {
    const g = gear(it), m = g ? I.missStr(it) : 0;
    const od = obr(it) && inny && obr(inny) ? obrSr(it) - obrSr(inny) : 0;
    const cechy = (obr(it) ? `<span><small>Obrażenia</small><b class="${od > 0 ? 'up' : od < 0 ? 'down' : ''}">${obrTxt(it)}${Okno74.strzalka(od)}</b></span>` : '') + klucze.map(k => { const d = inny ? (eff(it)[k] || 0) - (eff(inny)[k] || 0) : 0; return `<span><small>${I.STAT[k]}</small><b class="${d > 0 ? 'up' : d < 0 ? 'down' : ''}">${liczba(it, k)}${Okno74.strzalka(d)}</b></span>`; }).join('')
      + (g ? przyPasie(it, inny).map(([l, n, d]) => `<span><small>${l}</small><b class="${d > 0 ? 'up' : d < 0 ? 'down' : ''}">${n}${Okno74.strzalka(d)}</b></span>`).join('') : '');
    return `<article class="ok-k${por ? ' por' : ''}"><span class="ok-g">${gdzie}</span>${obraz(it)}<div class="ok-t"><h3 class="pk-name" style="color:${(it.rarity || 0) >= 1 ? RC(it.rarity) : 'var(--zk-tx)'}">${esc(it.name)}${it.qty > 1 ? ` <small>×${it.qty}</small>` : ''}</h3><small>${rodzaj(it)}${g ? ' · ' + I.RAR5[it.rarity || 0] + (it.cudzy ? ' · <b class="down">cudzy −20%</b>' : poziomTxt(it)) : ''}</small>${g ? `<div class="ok-c">${cechy || '<small>Bez premii do cech.</small>'}</div>` : opis(it)}</div>${g && !asMaster() ? `<div class="ok-wym"><small>Wymaga</small><span class="${I.lockedLvl(it) ? 'zle' : ''}">Poziom <b>${it.lvl || 1}</b>${I.lockedLvl(it) ? ` <em>(masz ${S.p.level || 1})</em>` : ''}</span>${it.str ? `<span class="${m ? 'zle' : ''}">Siła <b>${it.str}</b>${m ? ` <em>(masz ${I.baseStr()})</em>` : ''}</span>` : ''}<span class="ok-waga">Waga <b>${esc(info(it).weight || '—').toLowerCase()}</b></span></div>` : ''}</article>`;
  }
  // por = widok „Porównaj”: nowa rzecz i pod nią założona, cechy w tych samych miejscach
  function kartaC(it, ctx, por = false) {
    const d = document.querySelector('dialog#dialog[open]');
    if (!d) return;
    zamknijSzuflade(false);
    const g = gear(it), zal = g ? nosi()[I.miejsce(it, nosi())] : null, cur = ctx.from !== 'eq' && !asMaster() && zal && zal !== it ? zal : null;
    const klucze = g ? I.STAT_ORDER.filter(x => (it.stats && it.stats[x]) || (cur && eff(cur)[x])) : [];
    sheet = el('section', 'pkc ok-sz', `${por ? '' : `<button class="pkc-x" aria-label="Zamknij">${zn('no')}</button>`}
${artykul(it, cur, MIEJSCE[ctx.from] || (g ? 'Rynsztunek' : 'Przedmiot'), klucze, por)}${por ? artykul(cur, null, 'Założone', klucze, true) : ''}
${g && !por ? (wymagania(it).match(/<p class="pk-uw[\s\S]*$/) || [''])[0] : ''}
${g && !por && czemuNie(it, ctx) ? `<p class="pk-uw no pk-czemu">${zn('lock')}${esc(czemuNie(it, ctx))}</p>` : ''}
${g && !por ? uwagaPasa(it, ctx) : ''}
${g && ctx.from === 'eq' ? zamien(it.slot) : ''}
<p class="pk-err" role="alert" hidden></p><div class="pk-acts"><button class="b40 pkc-more">${por ? 'Wróć' : 'Więcej'}</button>${cur && !por ? '<button class="b40 pkc-por">Porównaj</button>' : ''}</div>${por ? '' : '<div class="ok-male"></div>'}`);
    d.append(sheet);
    const na = (sel, fn) => { const b = sheet.querySelector(sel); if (b) b.onclick = fn; };
    na('.pkc-x', () => zamknijSzuflade());
    na('.pkc-more', () => (por ? kartaC(it, ctx) : pelna(it, ctx)));
    na('.pkc-por', () => kartaC(it, ctx, true));
    podepnij(sheet, it, ctx, por);
    // podświetl miejsce, w które trafi przedmiot, i pokaż zmianę na pasku cech
    if (ctx.key) { const t = d.querySelector(`.t40[data-k="${ctx.key}"]`); if (t) t.classList.add('pk-wyb'); }
    if (g) { const f = d.querySelector(`.fr40[data-slot="${ctx.slot || I.miejsce(it, nosi())}"]`); if (f) f.classList.add('pk-cel'); }
    pasek(d, g && !asMaster() && ctx.from !== 'eq' && !I.lockedLvl(it) ? it : null);
    d.classList.add('pk-zszuf');
    ustawSzuflade(d);
  }
  let pkp = null;
  /* ── C: pełna karta przedmiotu („Więcej”): duży obraz, cechy, porównanie; zakładki zostają widoczne ── */
  const linia = t => `<p class="pkp-lin"><span>${t}</span><i></i></p>`;
  // Wielkość obrazu według rzeczy: zbroja i broń wypełniają kartę i zanikają pod opisem, hełm jest średni, jabłko małe.
  const WIELKOSC = { weapon: 'skos', armor: 'duza', left: 'tarcza', helm: 'srednia', gloves: 'srednia', boots: 'srednia', podreczna: 'srednia' };
  function obrazDuzy(it) {
    const bron = gear(it) && it.slot === 'weapon';
    return `<div class="pkp-art ${(gear(it) && WIELKOSC[it.slot]) || 'mala'}" style="--rc:${RC(it.rarity)}"><div class="pkp-blask"></div><div class="pkp-obr">${C.itemSVG(it, bron ? 'slot' : 'tile')}</div></div>`;
  }
  function sekcjaCechy(it, ctx) {
    if (gear(it)) {
      const e = eff(it), d = delta(it), cur = nosi()[I.miejsce(it, nosi())], por = ctx.from !== 'eq' && cur && cur !== it && !asMaster();
      const keys = I.STAT_ORDER.filter(k => it.stats[k] || (por && d[k]));
      return `<section><h4>Cechy${por ? ` <small>względem: ${esc(cur.name)}</small>` : ''}</h4><dl class="pkp-dl">${obr(it) ? `<dt>${zn('dmg')}Obrażenia</dt><dd><b>${obrTxt(it)}</b>${por && obr(cur) && obrSr(it) !== obrSr(cur) ? `<em class="${obrSr(it) > obrSr(cur) ? 'up' : 'down'}">${obrTxt(cur)}</em>` : ''}</dd>` : ''}${keys.map(k => `<dt>${zn(k)}${I.STAT[k]}</dt><dd><b>${it.stats[k] ? sgn(e[k] || 0) + UNIT(k) : '—'}</b>${por && d[k] ? `<em class="${d[k] > 0 ? 'up' : 'down'}">${sgn(d[k])}</em>` : ''}</dd>`).join('')}${przyPasie(it, por ? cur : null).map(([l, n, r]) => `<dt>${zn('pas')}${l}</dt><dd><b>${n}</b>${r ? `<em class="${r > 0 ? 'up' : 'down'}">${sgn(r)}</em>` : ''}</dd>`).join('')}</dl>${uwagaPasa(it, ctx)}${!keys.length && !obr(it) ? '<p class="pk-drob">Bez premii do cech.</p>' : ''}</section>`;
    }
    if (it.kind === 'potion') return `<section><h4>Działanie</h4><dl class="pkp-dl"><dt>${zn(it.potion === 'sta' ? 'sta' : 'hp')}${it.potion === 'sta' ? 'Stamina' : it.potion === 'hp' ? 'Życie' : 'Moc'}</dt><dd><b>+${I.POTGAIN[it.potion]}</b></dd></dl></section>`;
    if (it.kind === 'food') return `<section><h4>Działanie</h4><p class="pk-drob">${esc(window.Meals44 ? Meals44.foodInfo(it.food) : I.FOOD[it.food][1])}</p></section>`;
    if (it.kind === 'quest') { const z = ZADANIE[it.questId], q = z && Zadania.DEF[z], st = z && S.zadania && S.zadania[z]; return q ? `<section><h4>Zadanie</h4><p class="pkp-zad"><b>${esc(q.tytul)}</b><span>${esc(q.kto)} · ${esc(q.gdzie)}</span></p></section>` : ''; void st; }
    return '';
  }
  function sekcjaPor(it, ctx) {
    if (!gear(it) || asMaster()) return '';
    if (ctx.from !== 'eq') return poZalozeniu(it) ? `<section><h4>Po założeniu</h4>${poZalozeniu(it).replace('<span class="pk-mini">Po założeniu</span>', '')}</section>` : '';
    // założone: czy gdzieś leży coś lepszego w danej cesze
    const e = eff(it), lista = kandydaci(it.slot).filter(([x]) => !I.lockedLvl(x));
    const wiersze = I.STAT_ORDER.map(k => { let best = null; for (const x of lista) { const v = eff(x[0])[k] || 0; if (v > (e[k] || 0) && (!best || v > best[1])) best = [x, v]; } return best && [k, best]; }).filter(Boolean);
    return `<section><h4>Lepsze w sakwie i jukach</h4>${wiersze.length ? wiersze.map(([k, [[x, src, i], v]]) => `<button class="pkp-lep" data-pokaz="${src}:${i}">${zn(k)}<span>${I.STAT[k]} <b class="up">${sgn(v - (e[k] || 0))}${UNIT(k)}</b></span><small style="color:${RC(x.rarity)}">${esc(x.name)}${src === 'juki' ? ' · juki' : ''}</small></button>`).join('') : '<p class="pk-drob">Nic lepszego. To najlepsze, co masz na to miejsce.</p>'}</section>`;
  }
  function pelna(it, ctx) {
    const d = ctx.host || document.querySelector('dialog#dialog[open]'); if (!d) return;
    zamknijPelna();
    const g = gear(it), inf = g ? info(it) : null;
    const wym = g ? `<div class="pkp-wym">${asMaster() ? '' : `<h4>Wymagania</h4>${wymagania(it).replace(/<p class="pk-uw[\s\S]*$/, '')}`}<h4>Waga</h4><p>${esc(inf.weight || '—')}${inf.hands ? ' · ' + esc(inf.hands) : ''}</p></div>`
      : `<div class="pkp-wym"><h4>Ilość</h4><p>${it.qty || 1}${it.kind === 'food' || it.kind === 'potion' || it.kind === 'mat' ? ' <small>(stos do ' + I.STACK + ')</small>' : ''}</p><h4>Miejsce</h4><p>${MIEJSCE[ctx.from] || '—'}</p></div>`;
    const ops = g ? `<p class="pk-op">${esc(inf.desc)}</p>${inf.roll ? `<p class="pk-drob">${esc(inf.roll)}.</p>` : ''}${inf.src ? `<p class="pk-drob"><b>Skąd:</b> ${esc(inf.src)}</p>` : ''}` : it.kind === 'food' ? `<p class="pk-op">${esc(I.FOOD[it.food][1])}</p>` : opis(it);
    pkp = el('section', 'pkp', `<header class="pkp-h"><h2 style="color:${(it.rarity || 0) >= 1 ? RC(it.rarity) : 'var(--zk-tx)'}">${esc(it.name)}${it.qty > 1 ? ` <small>×${it.qty}</small>` : ''}</h2>${linia(rodzaj(it))}${g ? linia(`<b style="color:${RC(it.rarity)}">${I.RAR5[it.rarity || 0]}</b>${it.cudzy ? ' · <b class="down">cudzy −20%</b>' : poziomTxt(it)}`) : linia(MIEJSCE[ctx.from] || '')}</header>
${wym}${obrazDuzy(it)}
<div class="pkp-sek">${sekcjaCechy(it, ctx)}${sekcjaPor(it, ctx)}<section class="pkp-opis"><h4>Opis</h4>${ops}</section>${g && !asMaster() && I.setOf(it).length ? `<section><h4>Zestaw</h4>${zestaw(it)}</section>` : ''}${g && !asMaster() && (I.lockedLvl(it) || I.missStr(it)) ? `<section>${(wymagania(it).match(/<p class="pk-uw[\s\S]*$/) || [''])[0]}</section>` : ''}${g && czemuNie(it, ctx) ? `<section><p class="pk-uw no pk-czemu">${zn('lock')}${esc(czemuNie(it, ctx))}</p></section>` : ''}</div>
<p class="pk-err" role="alert" hidden></p><div class="pk-acts"><button class="b40 pkc-more">${ctx.host ? 'Wróć' : 'Mniej'}</button></div>`);
    d.append(pkp);
    const tabs = d.querySelector('.tabs40'), rd = d.getBoundingClientRect();
    if (ctx.host) Object.assign(pkp.style, { left: '8px', right: '8px', bottom: '8px' });
    pkp.style.top = ctx.host ? '0' : ((tabs ? tabs.getBoundingClientRect().bottom : rd.top + 60) - rd.top + 4) + 'px';
    pkp.querySelector('.pkc-more').onclick = () => zamknijPelna();
    podepnij(pkp, it, ctx);
    if (sheet) sheet.hidden = true;
  }
  function zamknijPelna() { if (pkp) { pkp.remove(); pkp = null; } if (sheet) sheet.hidden = false; }
  // W poziomie szuflada zajmuje prawą kolumnę pod paskiem cech (pasek i sloty po lewej zostają widoczne).
  function ustawSzuflade(d) {
    if (!sheet || !document.documentElement.classList.contains('poziom')) return;
    const p = d.querySelector('.pk-pasek'); if (!p) return;
    const rd = d.getBoundingClientRect(), rp = p.getBoundingClientRect();
    Object.assign(sheet.style, { left: (rp.left - rd.left) + 'px', width: rp.width + 'px', right: 'auto', top: (rp.bottom - rd.top + 6) + 'px' });
  }
  function zamknijSzuflade(pas = true) {
    if (pkp) { pkp.remove(); pkp = null; }
    if (sheet) { sheet.remove(); sheet = null; }
    const d = document.querySelector('dialog#dialog');
    if (!d) return;
    d.classList.remove('pk-zszuf');
    d.querySelectorAll('.pk-cel,.pk-wyb').forEach(x => x.classList.remove('pk-cel', 'pk-wyb'));
    if (pas) pasek(d, null);
  }
  function zamknij() { if (Card39.isOpen()) Card39.close(); zamknijSzuflade(); }

  /* ── wspólne: klawisze, pokaz ──────────────────────────────────── */
  let teraz = null;
  function pokaz(it, ctx) {
    if (!it) return;
    teraz = [it, ctx];
    return kartaC(it, ctx);
  }
  // X okna przy otwartej karcie „Więcej” zamyka tylko kartę i wraca do Ekwipunku (w worku: do worka)
  document.addEventListener('click', e => {
    if (!pkp || !e.target.closest('#closeDialog, .x39')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    if (pkp.closest('dialog#dialog')) zamknijSzuflade(); else zamknijPelna();
  }, true);
  document.addEventListener('keydown', e => {
    if (!teraz || e.target.closest('input,textarea')) return;
    const box = pkp || sheet;
    if (!box) return;
    const k = e.key.toUpperCase();
    if (k === 'ESCAPE' && pkp) { e.preventDefault(); zamknijPelna(); return; }
    if (k === 'ESCAPE' && sheet) { zamknijSzuflade(); return; }
    const b = [...box.querySelectorAll('.pk-acts button')].find(b => (b.querySelector('kbd') || {}).textContent === k)
      || (k === 'E' ? box.querySelector('.pk-acts button.p:not(:disabled)') || [...box.querySelectorAll('.pk-acts button')].find(b => /Zdejmij/.test(b.textContent)) : null);
    if (b && !b.disabled) { e.preventDefault(); b.click(); }
  });

  /* ── przejścia: przedmiot fabularny → zadanie → z powrotem ────── */
  function pokazZadanie(id) {
    zamknij();
    wrocDo = 'gear';
    panel('quest'); // mapa-v64.js: zakładka Zadania
    requestAnimationFrame(() => {
      const w = document.querySelector(`dialog[open] [data-q="${id}"]`);
      const gl = w && w.querySelector('.mp64QGl');
      if (gl && gl.getAttribute('aria-expanded') !== 'true') gl.click();
    });
    return 'zostan';
  }

  /* ── Ekwipunek: pasek cech, znaczki na slotach, filtr sakwy ────── */
  function pasek(d, it) {
    let p = d.querySelector('.pk-pasek');
    if (!p) return;
    const a = hero(), teraz = () => ({ hp: total('hp', a), sta: total('sta', a), str: total('str', a), kon: koncentracja(a), regen: total('regen', a), parry: parryChance(a) });
    const t = asMaster() ? { before: teraz(), after: teraz() } : I.totalsWith(it || null);
    p.innerHTML = ROWS.map(([k, l, u]) => { const a = t.before[k] || 0, b = t.after[k] || 0, dd = b - a; return `<span class="${dd > 0 ? 'up' : dd < 0 ? 'down' : ''}" title="${l}"><small>${RNAME[k]}</small><b>${it && dd ? `${b}${u}${Okno74.strzalka(dd)}` : a + u}</b></span>`; }).join('');
    p.classList.toggle('podglad', !!it);
  }
  const GRUPY = [['all', 'Wszystko', () => true], ['gear', 'Oręż i strój', it => gear(it)], ['potion', 'Mikstury', it => it.kind === 'potion'], ['food', 'Jadło', it => it.kind === 'food'], ['mat', 'Materiały', it => it.kind === 'mat']];
  function ulepsz() {
    const d = document.querySelector('dialog#dialog[open]');
    if (!d || !d.querySelector('#sakwa40') || d.querySelector('.pk-pasek')) return;
    d.classList.add('pk-eq');
    // 1. pasek cech pod zakładkami
    const top = d.querySelector('.eqTop40');
    const p = el('div', 'pk-pasek'); p.setAttribute('aria-label', 'Cechy z ekwipunkiem');
    if (top) top.after(p); pasek(d, null);
    // 2. ▲ na slocie, gdy w sakwie albo jukach leży coś lepszego
    d.querySelectorAll('.fr40[data-slot]').forEach(f => { const n = lepszeNa(f.dataset.slot); if (n) f.insertAdjacentHTML('beforeend', `<i class="pk-lep" title="W sakwie lub jukach: ${n} lepsze">${zn('up')}${n > 1 ? n : ''}</i>`); });
    // 3. filtr sakwy i juk
    const sak = d.querySelector('#sakwa40'), jk = d.querySelector('#juki40');
    const licz = (sel, f) => [...(sel ? sel.querySelectorAll('.t40[data-k]') : [])].filter(t => f(item(t.dataset.k))).length;
    const fb = el('div', 'pk-filtr', GRUPY.map(([id, l]) => `<button data-f="${id}" title="${l}" aria-label="${l}">${Okno74.svg(id)}</button>`).join('') + '<span class="ok-fo" aria-live="polite"></span>');
    sak.querySelector('.ok-h').after(fb);
    const zastosuj = () => {
      const [, nazwa, f] = GRUPY.find(g => g[0] === filtr);
      fb.querySelector('.ok-fo').textContent = nazwa + ' · ' + (licz(sak, f) + licz(jk, f));
      d.querySelectorAll('#sakwa40 .t40,#juki40 .t40').forEach(t => { t.classList.toggle('pk-ukryj', !!(filtr !== 'all' && (!t.dataset.k || !f(item(t.dataset.k))))); });
      fb.querySelectorAll('button').forEach(b => { b.classList.toggle('on', b.dataset.f === filtr); b.setAttribute('aria-pressed', b.dataset.f === filtr); });
    };
    fb.querySelectorAll('button').forEach(b => b.onclick = () => { filtr = b.dataset.f; zastosuj(); });
    zastosuj();
    // 4. podpowiedź pod sakwą: krócej
    const h = sak.querySelector('.hint40'); if (h && !asMaster()) h.innerHTML = `${zn('up')} lepsze od założonego · dotknij slotu, by zamienić${d.querySelector('.t40.zak40') ? `<br>${zn('lock')} kłódka z liczbą: założysz od tego poziomu` : ''}`;
    // 5. przedmioty fabularne: od razu „→ zadanie” pod ikoną
    d.querySelectorAll('#fab40 .t40[data-k]').forEach(t => { const it = item(t.dataset.k); if (it && !asMaster() && ZADANIE[it.questId]) t.insertAdjacentHTML('beforeend', `<i class="pk-zad" title="Należy do zadania">${zn('quest')}</i>`); });
  }
  function item(key) {
    const [src, k] = (key || '').split(':');
    if (k === 'ksiega') return book();
    if (src === 'bag') return S.p.bag[+k];
    if (src === 'juki') return I.jukiList()[+k];
    if (src === 'belt') return { kind: 'potion', potion: S.p.belt[+k], name: I.POTNAME[S.p.belt[+k]], rarity: 0 };
    return null;
  }
  // Kliknięcia w Ekwipunku: przejmujemy przed eq-v40.js (faza przechwytywania)
  document.addEventListener('click', e => {
    const d = e.target.closest('dialog#dialog[open].pk-eq');
    if (!d) return;
    const t = e.target.closest('.t40[data-k]'), f = e.target.closest('.fr40[data-slot]');
    if (!t && !f) { if (sheet && !e.target.closest('.pkc,.pkp,.pk-filtr')) zamknijSzuflade(); return; }
    e.stopPropagation(); e.preventDefault();
    if (t) {
      const [src, k] = t.dataset.k.split(':'), it = item(t.dataset.k);
      if (!it) return;
      if (src === 'belt') it.ctxFrom = 'belt';
      pokaz(it, { from: src === 'juki' && I.jukiAccess() ? 'none' : src, idx: +k, key: t.dataset.k });
    } else {
      const sl = f.dataset.slot, it = nosi()[sl];
      if (it) pokaz(it, { from: 'eq', slot: sl });
      else if (!asMaster()) pustySlot(sl);
    }
  }, true);
  function pustySlot(slot) {
    const h = `<div class="pk-wst"><span>Puste miejsce</span></div><div class="pk-head"><h3 class="pk-name">${I.SLOTNAME[slot]}</h3></div>${zamien(slot)}<p class="pk-err" role="alert" hidden></p>`;
    const d = document.querySelector('dialog#dialog[open]'); zamknijSzuflade(false);
    sheet = el('section', 'pkc', `<button class="pkc-x" aria-label="Zamknij">${zn('no')}</button>${h}`); d.append(sheet);
    sheet.querySelector('.pkc-x').onclick = () => zamknijSzuflade();
    const fr = d.querySelector(`.fr40[data-slot="${slot}"]`); if (fr) fr.classList.add('pk-cel');
    podepnij(sheet, { kind: 'none' }, { from: 'none' });
  }
  // Każde otwarcie Ekwipunku dostaje udogodnienia; dziennik po „Pokaż zadanie” dostaje powrót.
  $('dialog').addEventListener('close', () => zamknijSzuflade(false));
  Hooks.wrap('panel', function (_panel, type, opt) {
    zamknijSzuflade(false); // karta nie może zostać nad inną zakładką
    const r = _panel(type, opt);
    if (type === 'gear' || type === 'bag') { wrocDo = null; requestAnimationFrame(ulepsz); }
    if (type === 'quest' && wrocDo) requestAnimationFrame(() => {
      const d = document.querySelector('dialog#dialog[open]'); if (!d) return;
      const b = el('button', 'b40 pk-wroc', zn('back') + 'Wróć do ekwipunku');
      b.onclick = () => { wrocDo = null; panel('gear'); };
      const body = d.querySelector('#dialogBody') || d; body.prepend(b);
    });
    return r;
  });

  window.Karta65 = { artykul, pokaz, pokazZadanie, obraz, pelna, zamknijPelna, zn, ikona, rodzaj, wSkrocie, gear, eff, delta, wynik };
})();
