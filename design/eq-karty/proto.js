/* proto.js — prototyp nowych kart przedmiotów i udogodnień ekwipunku (23.12.2026).
 * Tylko do oceny w artefakcie, NIE jest ładowany przez grę. Dokleja go zbuduj.sh na końcu game.html.
 * Propozycje karty (parametr ?karta= albo wiadomość {karta}):
 *   A „Arkusz”    — pełna karta jak w dużych RPG: poziom w tarczce, wielka liczba głównej cechy, porównanie na żądanie.
 *   B „Obok siebie” — zawsze dwie kolumny: to, co masz na sobie, i nowa rzecz; paski przy każdej cesze.
 *   C „Szuflada”  — mała karta przy dolnej krawędzi Ekwipunku; ekwipunek widać dalej, pasek cech pokazuje zmianę.
 * Udogodnienia (wszystkie propozycje): pasek cech na górze, ▲ na slocie, gdy w sakwie jest coś lepszego,
 * lista „Zamień na…” w karcie założonej rzeczy, filtr sakwy, „Pokaż zadanie” i powrót do Ekwipunku.
 * Logika przedmiotów bez zmian: wszystko idzie przez Items40 (wear, unwear, moveItem, discard, drink, eat…). */
(() => {
  'use strict';
  const I = window.Items40, C = window.Chars39;
  const Q = new URLSearchParams(location.search);
  let WAR = (Q.get('karta') || 'A').toUpperCase();
  let filtr = 'all', cmpOn = false, sheet = null, wrocDo = null;
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const sgn = v => (v > 0 ? '+' : v < 0 ? '−' : '±') + Math.abs(v);
  const RC = r => 'var(--rar' + Math.max(0, Math.min(4, r || 0)) + ')';
  const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; return e; };
  const ROWS = [['hp', 'Życie', ''], ['sta', 'Stamina', ''], ['str', 'Siła', ''], ['parry', 'Parowanie', '%'], ['regen', 'Regeneracja', '']];
  const RNAME = { hp: 'Życie', sta: 'Stamina', str: 'Siła', parry: 'Parowanie', regen: 'Regen.' };
  const UNIT = k => (k === 'parry' ? '%' : '');
  const MAIN = { weapon: 'str', left: 'parry', helm: 'hp', armor: 'hp', pants: 'hp', boots: 'sta', ring: null, belt: null };
  const WAGA = { weapon: 2, left: 1, helm: 1, armor: 1, pants: .5, boots: .5, ring: 1, belt: .5 };
  const SCORE = { str: 2, hp: .5, sta: .5, parry: 1, regen: 1.5 };
  const MIEJSCE = { eq: 'Założone', bag: 'W sakwie', juki: 'W jukach', belt: 'Na pasie', drop: 'W worku' };
  // przedmiot fabularny → zadanie w dzienniku (Zadania.DEF)
  const ZADANIE = { chalice: 'kielich', book: 'kielich', ziola50: 'rodzina' };
  // Znaczki cech (te same co w zakładce Postać, zlota-v57)
  const ZN = {
    hp: '<path d="M12 20C5 15 3 11 3 8.2a4.2 4.2 0 0 1 9-1.6 4.2 4.2 0 0 1 9 1.6C21 11 19 15 12 20z"/>',
    sta: '<path d="M13 2 5 13h6l-1 9 9-12h-6z"/>',
    str: '<path d="M4 5h10v6H4z"/><path d="M9 11v10M14 8h5"/>',
    parry: '<path d="M4 4l16 16M20 4 4 20"/><path d="M4 16l4 4M16 20l4-4"/>',
    regen: '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/>',
    lvl: '<path d="M12 2 20 5v6c0 5-3.4 8.6-8 11-4.6-2.4-8-6-8-11V5z"/>',
    ok: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    no: '<path d="M6 6l12 12M18 6 6 18"/>',
    up: '<path d="M12 5l7 9H5z"/>',
    swap: '<path d="M4 8h13l-3-3M20 16H7l3 3"/>',
    quest: '<path d="M6 3h10l2 3v15H6z"/><path d="M9 9h6M9 13h6M9 17h4"/>',
    back: '<path d="M15 5l-7 7 7 7"/>',
    map: '<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>'
  };
  const zn = (k, c = '') => `<svg class="pk-zn ${c}" viewBox="0 0 24 24" aria-hidden="true">${ZN[k] || ''}</svg>`;

  /* ── dane do kart ──────────────────────────────────────────────── */
  const gear = it => it && it.kind === 'gear';
  const mainKey = it => { const m = MAIN[it.slot]; if (m && it.stats && it.stats[m] != null) return m; return I.STAT_ORDER.find(k => it.stats && it.stats[k] > 0) || null; };
  const rodzaj = it => {
    if (!gear(it)) return it.kind === 'potion' ? 'Mikstura' : it.kind === 'food' ? 'Prowiant' : it.kind === 'quest' ? 'Przedmiot fabularny' : it.kicker || 'Przedmiot';
    if (it.slot === 'weapon') return it.hands === 2 ? 'Broń dwuręczna' : 'Broń jednoręczna';
    return I.KINDNAME[it.slot];
  };
  const eff = it => (it ? (I.lockedLvl(it) ? it.stats : I.eff(it)) : {}) || {};
  function delta(it) { // różnica pojedynczych przedmiotów: nowy − założony (z karą za Siłę)
    const cur = S.p.eq[it.slot], a = cur && cur !== it ? eff(cur) : {}, b = eff(it), out = {};
    for (const k of I.STAT_ORDER) { const d = (b[k] || 0) - (a[k] || 0); if (d || b[k] || a[k]) out[k] = d; }
    return out;
  }
  function wynik(it) { // ocena do sortowania listy „Zamień na…” i znaczka ▲ na slocie
    if (!gear(it) || I.lockedLvl(it)) return -99;
    const t = I.totalsWith(it); let s = 0;
    for (const k in SCORE) s += SCORE[k] * ((t.after[k] || 0) - (t.before[k] || 0));
    return s;
  }
  const kandydaci = slot => [...S.p.bag.map((it, i) => [it, 'bag', i]), ...I.jukiList().map((it, i) => [it, 'juki', i])]
    .filter(([it]) => gear(it) && it.slot === slot)
    .map(x => (x.push(wynik(x[0])), x)).sort((a, b) => b[3] - a[3]);
  const lepszeNa = slot => kandydaci(slot).filter(x => x[3] > .05).length;

  /* ── kawałki kart ──────────────────────────────────────────────── */
  const ikona = (it, kadr) => `<div class="pk-ic" style="--rc:${RC(it.rarity)}">${C.itemSVG(it, kadr || (gear(it) && it.slot === 'weapon' ? 'slot' : 'tile'))}</div>`;
  const wstazka = ctx => `<div class="pk-wst"><span>${MIEJSCE[ctx.from] || 'Przedmiot'}</span></div>`;
  const tarczka = n => `<span class="pk-lvl" title="Wymagany poziom">${zn('lvl')}<b>${n}</b></span>`;
  const tagi = it => `<div class="pk-tagi"><span>${rodzaj(it)}</span>${gear(it) ? `<span style="--rc:${RC(it.rarity)}" class="rar">${I.RAR5[it.rarity || 0]}</span>` : ''}${it.cudzy ? '<span class="zly">cudzy −20%</span>' : ''}</div>`;
  function wymagania(it) {
    if (!gear(it)) return '';
    const lv = it.lvl || 1, okL = !I.lockedLvl(it), m = I.missStr(it), okS = !m;
    return `<div class="pk-req"><span class="${okL ? 'ok' : 'no'}">${zn(okL ? 'ok' : 'no')}Poziom ${lv}${okL ? '' : ` <small>(masz ${S.p.level || 1})</small>`}</span>` +
      (it.str ? `<span class="${okS ? 'ok' : 'no'}">${zn(okS ? 'ok' : 'no')}Siła ${it.str}${okS ? '' : ` <small>(masz ${I.baseStr()})</small>`}</span>` : '') +
      `</div>` + (!okL ? `<p class="pk-uw no">Założysz od poziomu ${lv}. Widzisz, co daje.</p>` : !okS ? `<p class="pk-uw no">Za mało Siły: premie słabsze o ${Math.min(100, m * 25)}%.</p>` : '');
  }
  function opis(it) {
    if (gear(it)) { const inf = I.info(it); return `<p class="pk-op">${esc(inf.desc)}</p>${inf.roll ? `<p class="pk-drob">${esc(inf.roll)}.</p>` : ''}${inf.src ? `<p class="pk-drob"><b>Skąd:</b> ${esc(inf.src)}</p>` : ''}`; }
    if (it.kind === 'potion') return `<p class="pk-op">${it.ctxFrom === 'belt' ? 'Łyk z pasa w walce nie kosztuje tury.' : 'Z sakwy pijesz w walce za turę. Z pasa łyk nic nie kosztuje.'}</p>`;
    if (it.kind === 'food') return `<p class="pk-op">${esc(I.FOOD[it.food][1])}</p>${window.Meals44 ? `<p class="pk-drob">${esc(Meals44.foodInfo(it.food))}</p>` : ''}`;
    if (it.kind === 'quest') return `<p class="pk-op">${it.questId === 'chalice' ? 'Srebrny kielich z kościoła w Brzezinach. Zanieś go księdzu Mateuszowi.' : it.questId === 'book' ? 'Księga Dobromira. ' + (it.read ? 'Ksiądz objaśnił Ci zamach.' : 'Pokaż ją księdzu Mateuszowi.') : esc(it.desc || 'Potrzebne do zadania.')}</p><p class="pk-drob">Nie zajmuje miejsca w sakwie i nie da się go wyrzucić.</p>`;
    return it.desc ? `<p class="pk-op">${esc(it.desc)}</p>` : '';
  }
  function zestaw(it) {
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
    if (!gear(it) || I.lockedLvl(it) || S.p.eq[it.slot] === it) return '';
    const t = I.totalsWith(it), zm = ROWS.filter(([k]) => (t.after[k] || 0) !== (t.before[k] || 0));
    if (!zm.length) return '<p class="pk-drob">Po założeniu cechy bez zmian.</p>';
    return `<div class="pk-po"><span class="pk-mini">Po założeniu</span>${zm.map(([k, l, u]) => { const d = t.after[k] - t.before[k]; return `<span class="${d > 0 ? 'up' : 'down'}">${zn(k)}${l} ${t.before[k]}${u} → <b>${t.after[k]}${u}</b></span>`; }).join('')}</div>`;
  }

  /* ── czynności ─────────────────────────────────────────────────── */
  function czynnosci(it, ctx) {
    const out = [], g = gear(it), f = ctx.from, walka = fighting();
    const P = (l, fn, o = {}) => out.push({ l, fn, ...o });
    if (it.kind === 'quest') {
      const z = ZADANIE[it.questId];
      if (z && Zadania.DEF[z]) P('Pokaż zadanie', () => pokazZadanie(z), { p: 1, k: 'Z', ic: 'quest' });
      if (window.QuestAkcje) for (const [l, fn] of QuestAkcje(it)) P(l, () => { zamknij(); fn(); });
    }
    if (!g && it.kind !== 'quest' && window.PrzedmiotAkcje) for (const [l, fn] of PrzedmiotAkcje(it, ctx)) P(l, () => fn(), { p: 1 });
    if (g && (f === 'bag' || f === 'juki')) {
      const lk = I.lockedLvl(it);
      P(lk ? 'Od poziomu ' + it.lvl : 'Załóż' + (walka && it.slot === 'weapon' ? ' (tura)' : ''), () => I.wear(it, f), { p: 1, off: lk, k: 'E' });
      if (WAR === 'A' && S.p.eq[it.slot]) P(cmpOn ? 'Ukryj założone' : 'Porównaj', () => { cmpOn = !cmpOn; pokaz(it, ctx); return 'zostan'; }, { k: 'C', ic: 'swap' });
      if (!walka) P(f === 'bag' ? 'Do juk' : 'Do sakwy', () => I.moveItem(f, ctx.idx, f === 'bag' ? 'juki' : 'bag'));
      if (!walka) P('Wyrzuć', () => I.discard(it), { warn: 1 });
    }
    if (g && f === 'eq' && !walka) {
      P('Zdejmij', () => I.unwear(it.slot));
    }
    if (it.kind === 'potion') {
      if (f === 'belt') { P('Wypij', () => { const m = I.drink('belt', ctx.idx); if (m) log(m, 'miss'); }, { p: 1, k: 'E' }); P('Do sakwy', () => I.fromBelt(ctx.idx)); }
      if (f === 'bag' || f === 'juki') {
        P('Wypij' + (walka ? ' (tura)' : ''), () => { const m = I.drink(f, ctx.idx); if (m) log(m, 'miss'); }, { p: 1, k: 'E' });
        if (!walka) { P('Do pasa', () => I.toBelt(ctx.idx, f)); P(f === 'bag' ? 'Do juk' : 'Do sakwy', () => I.moveItem(f, ctx.idx, f === 'bag' ? 'juki' : 'bag')); }
      }
    }
    if (it.kind === 'food' && (f === 'bag' || f === 'juki')) {
      const M = window.Meals44, je = M && !M.canEat(it.food);
      if (je) P(it.food === 'fruit' ? 'Przekąś' : 'Zjedz', () => I.eat(f, ctx.idx), { p: 1, k: 'E' });
      if (!walka) P(f === 'bag' ? 'Do juk' : 'Do sakwy', () => I.moveItem(f, ctx.idx, f === 'bag' ? 'juki' : 'bag'), { p: !je });
      if (!walka) P('Wyrzuć', () => I.discard(it), { warn: 1 });
    }
    return out;
  }
  function podepnij(box, it, ctx) {
    const lista = czynnosci(it, ctx), acts = box.querySelector('.pk-acts'), err = box.querySelector('.pk-err');
    if (!acts) return;
    lista.forEach(a => {
      const b = el('button', 'b40' + (a.p ? ' p' : '') + (a.warn ? ' pk-warn' : ''), (a.ic ? zn(a.ic) : '') + esc(a.l) + (a.k ? `<kbd>${a.k}</kbd>` : ''));
      b.disabled = !!a.off;
      b.onclick = () => {
        if (a.warn && !b.dataset.sure) { b.dataset.sure = 1; b.innerHTML = 'Na pewno?'; return; }
        const m = a.fn();
        if (m === 'zostan') return;
        if (m) { err.textContent = m; err.hidden = false; return; }
        zamknij(); save(); render(); panel('gear');
      };
      acts.append(b);
    });
    if (!lista.length) acts.remove();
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
    const l = kandydaci(slot);
    if (!l.length) return `<div class="pk-zam"><span class="pk-mini">Zamień na…</span><p class="pk-drob">W sakwie i jukach nie ma nic na to miejsce.</p></div>`;
    return `<div class="pk-zam"><span class="pk-mini">Zamień na… <small>(${l.length})</small></span>${l.map(([it, src, i, w]) => {
      const d = delta(it), ch = Object.entries(d).filter(([, v]) => v).slice(0, 3).map(([k, v]) => `<i class="${v > 0 ? 'up' : 'down'}">${sgn(v)}${UNIT(k)} ${RNAME[k]}</i>`).join('');
      const lk = I.lockedLvl(it);
      return `<div class="pk-zr"><button class="pk-zrIc" data-pokaz="${src}:${i}" aria-label="Pokaż ${esc(it.name)}">${ikona(it)}</button><button class="pk-zrTx" data-pokaz="${src}:${i}"><b style="color:${RC(it.rarity)}">${esc(it.name)}</b><span>${ch || '<i>bez zmian</i>'}${src === 'juki' ? ' <em>· juki</em>' : ''}</span></button>${lk ? `<span class="pk-zrLk">poz. ${it.lvl}</span>` : `<button class="b40 ${w > .05 ? 'p' : ''} pk-zrB" data-zamien="${src}:${i}">${w > .05 ? zn('up') : ''}Załóż</button>`}</div>`;
    }).join('')}</div>`;
  }

  /* ── A: Arkusz ─────────────────────────────────────────────────── */
  function liczbaGlowna(it, cmp = true) {
    if (!gear(it)) return '';
    const k = mainKey(it), e = eff(it), d = cmp ? delta(it) : {};
    const reszta = I.STAT_ORDER.filter(x => x !== k && it.stats[x]);
    const cur = S.p.eq[it.slot], por = cmp && cur && cur !== it;
    return `<div class="pk-glow">${k ? `<div class="pk-big">${zn(k)}<b>${sgn(e[k] || 0)}${UNIT(k)}</b><span>${I.STAT[k]}</span>${por && d[k] ? `<em class="${d[k] > 0 ? 'up' : 'down'}">${zn(d[k] > 0 ? 'up' : 'up', d[k] > 0 ? '' : 'flip')}${sgn(d[k])}</em>` : ''}</div>` : ''}
<ul class="pk-cechy">${reszta.map(x => `<li><span>${I.STAT[x]}</span><b>${sgn(e[x])}${UNIT(x)}</b>${por && d[x] ? `<em class="${d[x] > 0 ? 'up' : 'down'}">${sgn(d[x])}</em>` : ''}</li>`).join('')}
${por ? Object.keys(d).filter(x => x !== k && !it.stats[x] && d[x]).map(x => `<li class="brak"><span>${I.STAT[x]}</span><b>—</b><em class="down">${sgn(d[x])}</em></li>`).join('') : ''}${it.pots ? `<li><span>Mikstury</span><b>${it.pots} miejsca</b></li>` : ''}</ul>
${por ? `<p class="pk-wzgl">Zmiany względem: ${esc(cur.name)}</p>` : ''}</div>`;
  }
  function arkusz(it, ctx, maly) {
    return `${wstazka(ctx)}<div class="pk-head">${gear(it) ? tarczka(it.lvl || 1) : ''}<h3 class="pk-name" style="color:${(it.rarity || 0) >= 1 ? RC(it.rarity) : 'var(--zk-tx)'}">${esc(it.name)}${it.qty > 1 ? ` <small>×${it.qty}</small>` : ''}</h3></div>
${tagi(it)}<div class="pk-rama"><div class="pk-ramaL">${ikona(it, gear(it) && it.slot === 'weapon' ? 'slot' : 'tile')}</div><div class="pk-ramaR">${liczbaGlowna(it, !maly) || (it.kind === 'potion' ? `<div class="pk-big">${zn(it.potion === 'sta' ? 'sta' : 'hp')}<b>+${I.POTGAIN[it.potion]}</b><span>${it.potion === 'sta' ? 'staminy' : it.potion === 'hp' ? 'życia' : 'mocy'}</span></div>` : '')}</div></div>
${wymagania(it)}${maly ? '' : opis(it) + zestaw(it)}${stopka(it)}`;
  }
  function kartaA(it, ctx) {
    const cur = gear(it) && ctx.from !== 'eq' ? S.p.eq[it.slot] : null, para = cmpOn && cur;
    const glowna = `<div class="pk-kol">${arkusz(it, ctx)}${ctx.from === 'eq' ? zamien(it.slot) : ''}<p class="pk-err" role="alert" hidden></p><div class="pk-acts"></div>${klawisze(it, ctx)}</div>`;
    const h = para ? `<div class="pk-para"><div class="pk-kol pk-stara">${arkusz(cur, { from: 'eq' }, true)}</div>${glowna}</div>` : glowna;
    const box = Card39.show(h, 'item40 pkA' + (para ? ' pk2' : ''));
    podepnij(box, it, ctx);
  }

  /* ── B: Obok siebie ────────────────────────────────────────────── */
  function kartaB(it, ctx) {
    if (!gear(it)) return kartaA(it, ctx);
    const naSobie = ctx.from === 'eq', cur = naSobie ? null : S.p.eq[it.slot];
    const a = cur ? eff(cur) : {}, b = eff(it);
    const keys = I.STAT_ORDER.filter(k => (it.stats && it.stats[k]) || (cur && cur.stats && cur.stats[k]));
    const max = Math.max(1, ...keys.map(k => Math.max(Math.abs(a[k] || 0), Math.abs(b[k] || 0))));
    const kol = (x, rola) => x
      ? `<div class="pkb-kol ${rola}"><span class="pk-mini">${rola === 'nowy' ? MIEJSCE[ctx.from] : 'Na sobie'}</span>${ikona(x)}<b class="pkb-n" style="color:${(x.rarity || 0) >= 1 ? RC(x.rarity) : 'var(--zk-tx)'}">${esc(x.name)}</b><small>${I.RAR5[x.rarity || 0]} · poz. ${x.lvl || 1}</small></div>`
      : `<div class="pkb-kol stary pusto"><span class="pk-mini">Na sobie</span><div class="pk-ic pusto">—</div><b class="pkb-n">Puste miejsce</b><small>${I.SLOTNAME[it.slot]}</small></div>`;
    const rzedy = keys.map(k => {
      const va = a[k] || 0, vb = b[k] || 0, d = vb - va;
      return `<div class="pkb-r"><span class="pkb-v">${cur ? sgn(va) + UNIT(k) : ''}</span><span class="pkb-bar l"><i style="width:${Math.round(Math.abs(va) / max * 100)}%"></i></span><span class="pkb-l">${zn(k)}${I.STAT[k]}</span><span class="pkb-bar p"><i class="${d > 0 ? 'up' : d < 0 ? 'down' : ''}" style="width:${Math.round(Math.abs(vb) / max * 100)}%"></i></span><span class="pkb-v"><b>${sgn(vb)}${UNIT(k)}</b>${cur || naSobie ? '' : ''}${!naSobie && d ? ` <em class="${d > 0 ? 'up' : 'down'}">${sgn(d)}</em>` : ''}</span></div>`;
    }).join('');
    let h = `${wstazka(ctx)}<div class="pk-head">${tarczka(it.lvl || 1)}<h3 class="pk-name" style="color:${(it.rarity || 0) >= 1 ? RC(it.rarity) : 'var(--zk-tx)'}">${esc(it.name)}</h3></div>${tagi(it)}`;
    h += naSobie
      ? `<div class="pkb-sam">${ikona(it)}<div class="pkb-rz">${rzedy}</div></div>`
      : `<div class="pkb-gora">${kol(cur, 'stary')}<span class="pkb-str">${zn('swap')}</span>${kol(it, 'nowy')}</div><div class="pkb-rz">${rzedy}</div>`;
    h += wymagania(it) + poZalozeniu(it);
    h += `<details class="pk-wiecej"><summary>Opis${I.setOf(it).length ? ' i zestaw' : ''}</summary>${opis(it)}${zestaw(it)}${stopka(it)}</details>`;
    if (naSobie) h += zamien(it.slot);
    h += `<p class="pk-err" role="alert" hidden></p><div class="pk-acts"></div>${klawisze(it, ctx)}`;
    const box = Card39.show(h, 'item40 pkB');
    podepnij(box, it, ctx);
  }

  /* ── C: Szuflada ───────────────────────────────────────────────── */
  function kartaC(it, ctx) {
    const d = document.querySelector('dialog#dialog[open]');
    if (!d) return kartaA(it, ctx);
    zamknijSzuflade(false);
    const g = gear(it), dl = g ? delta(it) : {}, k = g ? mainKey(it) : null, e = eff(it);
    const chipy = g ? I.STAT_ORDER.filter(x => it.stats[x] || dl[x]).map(x => `<span class="pkc-ch${x === k ? ' gl' : ''}">${zn(x)}<b>${sgn(e[x] || 0)}${UNIT(x)}</b>${ctx.from !== 'eq' && dl[x] ? `<em class="${dl[x] > 0 ? 'up' : 'down'}">${sgn(dl[x])}</em>` : ''}</span>`).join('') : '';
    sheet = el('section', 'pkc', `<div class="pkc-uchwyt" aria-hidden="true"></div>
<button class="pkc-x" aria-label="Zamknij">${zn('no')}</button>
<div class="pkc-g">${ikona(it)}<div class="pkc-t"><span class="pk-mini">${MIEJSCE[ctx.from] || ''} · ${rodzaj(it)}${g ? ' · <b style="color:' + RC(it.rarity) + '">' + I.RAR5[it.rarity || 0] + '</b>' : ''}</span><h3 class="pk-name" style="color:${(it.rarity || 0) >= 1 ? RC(it.rarity) : 'var(--zk-tx)'}">${esc(it.name)}${it.qty > 1 ? ` <small>×${it.qty}</small>` : ''}</h3>${g ? `<div class="pkc-chipy">${chipy}</div>` : ''}</div></div>
${g && (I.lockedLvl(it) || I.missStr(it)) ? wymagania(it) : ''}
${ctx.from === 'eq' ? zamien(it.slot) : ''}
<p class="pk-err" role="alert" hidden></p><div class="pk-acts"><button class="b40 pkc-more">Więcej</button></div>`);
    d.append(sheet);
    sheet.querySelector('.pkc-x').onclick = () => zamknijSzuflade();
    sheet.querySelector('.pkc-more').onclick = () => pelna(it, ctx);
    podepnij(sheet, it, ctx);
    // podświetl miejsce, w które trafi przedmiot, i pokaż zmianę na pasku cech
    d.querySelectorAll('.fr40.pk-cel').forEach(x => x.classList.remove('pk-cel'));
    d.querySelectorAll('.t40.pk-wyb').forEach(x => x.classList.remove('pk-wyb'));
    if (ctx.key) { const t = d.querySelector(`.t40[data-k="${ctx.key}"]`); if (t) t.classList.add('pk-wyb'); }
    if (g) { const f = d.querySelector(`.fr40[data-slot="${it.slot}"]`); if (f) f.classList.add('pk-cel'); }
    pasek(d, g && ctx.from !== 'eq' && !I.lockedLvl(it) ? it : null);
    d.classList.add('pk-zszuf');
    ustawSzuflade(d);
  }
  let pkp = null;
  /* ── C: pełna karta przedmiotu („Więcej”): duży obraz, cechy, porównanie; zakładki zostają widoczne ── */
  const linia = t => `<p class="pkp-lin"><span>${t}</span><i></i></p>`;
  function obrazDuzy(it) {
    const bron = gear(it) && it.slot === 'weapon';
    return `<div class="pkp-art${bron ? ' skos' : ''}" style="--rc:${RC(it.rarity)}"><div class="pkp-blask"></div><div class="pkp-obr">${C.itemSVG(it, bron ? 'slot' : 'tile')}</div></div>`;
  }
  function sekcjaCechy(it, ctx) {
    if (gear(it)) {
      const e = eff(it), d = delta(it), cur = S.p.eq[it.slot], por = ctx.from !== 'eq' && cur && cur !== it;
      const keys = I.STAT_ORDER.filter(k => it.stats[k] || (por && d[k]));
      return `<section><h4>Cechy${por ? ` <small>względem: ${esc(cur.name)}</small>` : ''}</h4><dl class="pkp-dl">${keys.map(k => `<dt>${zn(k)}${I.STAT[k]}</dt><dd><b>${it.stats[k] ? sgn(e[k] || 0) + UNIT(k) : '—'}</b>${por && d[k] ? `<em class="${d[k] > 0 ? 'up' : 'down'}">${sgn(d[k])}</em>` : ''}</dd>`).join('')}${it.pots ? `<dt>Mikstury</dt><dd><b>${it.pots}</b></dd>` : ''}</dl>${!keys.length ? '<p class="pk-drob">Bez premii do cech.</p>' : ''}</section>`;
    }
    if (it.kind === 'potion') return `<section><h4>Działanie</h4><dl class="pkp-dl"><dt>${zn(it.potion === 'sta' ? 'sta' : 'hp')}${it.potion === 'sta' ? 'Stamina' : it.potion === 'hp' ? 'Życie' : 'Moc'}</dt><dd><b>+${I.POTGAIN[it.potion]}</b></dd></dl></section>`;
    if (it.kind === 'food') return `<section><h4>Działanie</h4><p class="pk-drob">${esc(window.Meals44 ? Meals44.foodInfo(it.food) : I.FOOD[it.food][1])}</p></section>`;
    if (it.kind === 'quest') { const z = ZADANIE[it.questId], q = z && Zadania.DEF[z], st = z && S.zadania && S.zadania[z]; return q ? `<section><h4>Zadanie</h4><p class="pkp-zad"><b>${esc(q.tytul)}</b><span>${esc(q.kto)} · ${esc(q.gdzie)}</span></p></section>` : ''; void st; }
    return '';
  }
  function sekcjaPor(it, ctx) {
    if (!gear(it)) return '';
    if (ctx.from !== 'eq') return poZalozeniu(it) ? `<section><h4>Po założeniu</h4>${poZalozeniu(it).replace('<span class="pk-mini">Po założeniu</span>', '')}</section>` : '';
    // założone: czy gdzieś leży coś lepszego w danej cesze
    const e = eff(it), lista = kandydaci(it.slot).filter(([x]) => !I.lockedLvl(x));
    const wiersze = I.STAT_ORDER.map(k => { let best = null; for (const x of lista) { const v = eff(x[0])[k] || 0; if (v > (e[k] || 0) && (!best || v > best[1])) best = [x, v]; } return best && [k, best]; }).filter(Boolean);
    return `<section><h4>Lepsze w sakwie i jukach</h4>${wiersze.length ? wiersze.map(([k, [[x, src, i], v]]) => `<button class="pkp-lep" data-pokaz="${src}:${i}">${zn(k)}<span>${I.STAT[k]} <b class="up">${sgn(v - (e[k] || 0))}${UNIT(k)}</b></span><small style="color:${RC(x.rarity)}">${esc(x.name)}${src === 'juki' ? ' · juki' : ''}</small></button>`).join('') : '<p class="pk-drob">Nic lepszego. To najlepsze, co masz na to miejsce.</p>'}</section>`;
  }
  function pelna(it, ctx) {
    const d = document.querySelector('dialog#dialog[open]'); if (!d) return;
    zamknijPelna();
    const g = gear(it), inf = g ? I.info(it) : null;
    const wym = g ? `<div class="pkp-wym"><h4>Wymagania</h4>${wymagania(it).replace(/<p class="pk-uw[\s\S]*$/, '')}<h4>Waga</h4><p>${esc(inf.weight || '—')}${inf.hands ? ' · ' + esc(inf.hands) : ''}</p></div>`
      : `<div class="pkp-wym"><h4>Ilość</h4><p>${it.qty || 1}${it.kind === 'food' || it.kind === 'potion' ? ' <small>(stos do ' + I.STACK + ')</small>' : ''}</p><h4>Miejsce</h4><p>${MIEJSCE[ctx.from] || '—'}</p></div>`;
    const ops = g ? `<p class="pk-op">${esc(inf.desc)}</p>${inf.roll ? `<p class="pk-drob">${esc(inf.roll)}.</p>` : ''}${inf.src ? `<p class="pk-drob"><b>Skąd:</b> ${esc(inf.src)}</p>` : ''}` : it.kind === 'food' ? `<p class="pk-op">${esc(I.FOOD[it.food][1])}</p>` : opis(it);
    pkp = el('section', 'pkp', `<button class="pkc-x" aria-label="Wróć do małej karty">${zn('no')}</button>
<header class="pkp-h"><h2 style="color:${(it.rarity || 0) >= 1 ? RC(it.rarity) : 'var(--zk-tx)'}">${esc(it.name)}${it.qty > 1 ? ` <small>×${it.qty}</small>` : ''}</h2>${linia(rodzaj(it))}${g ? linia(`<b style="color:${RC(it.rarity)}">${I.RAR5[it.rarity || 0]}</b>${it.cudzy ? ' · <b class="down">cudzy −20%</b>' : ''}`) : linia(MIEJSCE[ctx.from] || '')}</header>
${wym}${obrazDuzy(it)}
<div class="pkp-sek">${sekcjaCechy(it, ctx)}${sekcjaPor(it, ctx)}<section class="pkp-opis"><h4>Opis</h4>${ops}</section>${g && I.setOf(it).length ? `<section><h4>Zestaw</h4>${zestaw(it)}</section>` : ''}${g && (I.lockedLvl(it) || I.missStr(it)) ? `<section>${(wymagania(it).match(/<p class="pk-uw[\s\S]*$/) || [''])[0]}</section>` : ''}</div>
<p class="pk-err" role="alert" hidden></p><div class="pk-acts"><button class="b40 pkc-more">Mniej</button></div>`);
    d.append(pkp);
    const tabs = d.querySelector('.tabs40'), rd = d.getBoundingClientRect();
    pkp.style.top = ((tabs ? tabs.getBoundingClientRect().bottom : rd.top + 60) - rd.top + 4) + 'px';
    pkp.querySelector('.pkc-x').onclick = () => zamknijPelna();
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
  const klawisze = (it, ctx) => `<p class="pk-klaw"><span><kbd>Esc</kbd> zamknij</span>${gear(it) && ctx.from !== 'eq' && WAR === 'A' ? '<span><kbd>C</kbd> porównaj</span>' : ''}<span><kbd>E</kbd> ${it.kind === 'quest' ? 'zadanie' : gear(it) ? (ctx.from === 'eq' ? 'zdejmij' : 'załóż') : 'użyj'}</span></p>`;
  let teraz = null;
  function pokaz(it, ctx) {
    if (!it) return;
    teraz = [it, ctx];
    if (WAR === 'C') return kartaC(it, ctx);
    if (WAR === 'B') return kartaB(it, ctx);
    return kartaA(it, ctx);
  }
  document.addEventListener('keydown', e => {
    if (!teraz || e.target.closest('input,textarea')) return;
    const box = WAR === 'C' && pkp ? pkp : WAR === 'C' && sheet ? sheet : Card39.isOpen() ? Card39.el.firstElementChild : null;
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
    panel('quest');
    const def = Zadania.DEF[id];
    requestAnimationFrame(() => {
      const b = [...document.querySelectorAll('dialog[open] .zad49Head')].find(x => x.textContent.includes(def.tytul));
      if (b) { if (b.getAttribute('aria-expanded') !== 'true') b.click(); }
      const b2 = [...document.querySelectorAll('dialog[open] .zad49Head')].find(x => x.textContent.includes(def.tytul));
      if (b2) { const k = b2.closest('.zad49'); k.classList.add('pk-swiec'); k.scrollIntoView({ block: 'center' }); }
    });
    return 'zostan';
  }

  /* ── Ekwipunek: pasek cech, znaczki na slotach, filtr sakwy ────── */
  function pasek(d, it) {
    let p = d.querySelector('.pk-pasek');
    if (!p) return;
    const t = I.totalsWith(it || null);
    p.innerHTML = ROWS.map(([k, l, u]) => { const a = t.before[k] || 0, b = t.after[k] || 0, dd = b - a; return `<span class="${dd > 0 ? 'up' : dd < 0 ? 'down' : ''}" title="${l}">${zn(k)}<small>${RNAME[k]}</small><b>${it && dd ? `${a}${u}<i>→</i>${b}` : a}${u}</b></span>`; }).join('');
    p.classList.toggle('podglad', !!it);
  }
  const GRUPY = [['all', 'Wszystko', () => true], ['gear', 'Oręż i strój', it => gear(it)], ['potion', 'Mikstury', it => it.kind === 'potion'], ['food', 'Jadło', it => it.kind === 'food']];
  function ulepsz() {
    const d = document.querySelector('dialog#dialog[open]');
    if (!d || !d.querySelector('#sakwa40') || d.querySelector('.pk-pasek')) return;
    d.classList.add('pk-eq', 'pk-' + WAR);
    // 1. pasek cech pod zakładkami
    const top = d.querySelector('.eqTop40');
    const p = el('div', 'pk-pasek'); p.setAttribute('aria-label', 'Cechy z ekwipunkiem');
    if (top) top.after(p); pasek(d, null);
    // 2. ▲ na slocie, gdy w sakwie albo jukach leży coś lepszego
    d.querySelectorAll('.fr40[data-slot]').forEach(f => { const n = lepszeNa(f.dataset.slot); if (n) f.insertAdjacentHTML('beforeend', `<i class="pk-lep" title="W sakwie lub jukach: ${n} lepsze">${zn('up')}${n > 1 ? n : ''}</i>`); });
    // 3. filtr sakwy i juk
    const sak = d.querySelector('#sakwa40'), jk = d.querySelector('#juki40');
    const licz = (sel, f) => [...(sel ? sel.querySelectorAll('.t40[data-k]') : [])].filter(t => f(item(t.dataset.k))).length;
    const fb = el('div', 'pk-filtr', GRUPY.map(([id, l, f]) => `<button data-f="${id}" class="${filtr === id ? 'on' : ''}">${l}<small>${licz(sak, f) + licz(jk, f)}</small></button>`).join(''));
    sak.before(fb);
    const zastosuj = () => {
      const f = GRUPY.find(g => g[0] === filtr)[2];
      d.querySelectorAll('#sakwa40 .t40,#juki40 .t40').forEach(t => { t.classList.toggle('pk-ukryj', !!(filtr !== 'all' && (!t.dataset.k || !f(item(t.dataset.k))))); });
      fb.querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.f === filtr));
    };
    fb.querySelectorAll('button').forEach(b => b.onclick = () => { filtr = b.dataset.f; zastosuj(); });
    zastosuj();
    // 4. podpowiedź pod sakwą: krócej
    const h = sak.querySelector('.hint40'); if (h) h.innerHTML = `${zn('up')} lepsze od założonego · dotknij slotu, by zamienić`;
    // 5. przedmioty fabularne: od razu „→ zadanie” pod ikoną
    d.querySelectorAll('#fab40 .t40[data-k]').forEach(t => { const it = item(t.dataset.k); if (it && ZADANIE[it.questId]) t.insertAdjacentHTML('beforeend', `<i class="pk-zad" title="Należy do zadania">${zn('quest')}</i>`); });
  }
  function item(key) {
    const [src, k] = (key || '').split(':');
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
      const sl = f.dataset.slot, it = S.p.eq[sl];
      if (it) pokaz(it, { from: 'eq', slot: sl });
      else pustySlot(sl);
    }
  }, true);
  function pustySlot(slot) {
    const h = `<div class="pk-wst"><span>Puste miejsce</span></div><div class="pk-head"><h3 class="pk-name">${I.SLOTNAME[slot]}</h3></div>${zamien(slot)}<p class="pk-err" role="alert" hidden></p>`;
    if (WAR === 'C') {
      const d = document.querySelector('dialog#dialog[open]'); zamknijSzuflade(false);
      sheet = el('section', 'pkc', `<button class="pkc-x" aria-label="Zamknij">${zn('no')}</button>${h}`); d.append(sheet);
      sheet.querySelector('.pkc-x').onclick = () => zamknijSzuflade();
      const fr = d.querySelector(`.fr40[data-slot="${slot}"]`); if (fr) fr.classList.add('pk-cel');
      podepnij(sheet, { kind: 'none' }, { from: 'none' });
      return;
    }
    const box = Card39.show(h, 'item40 pk' + WAR);
    podepnij(box, { kind: 'none' }, { from: 'none' });
  }
  // Każde otwarcie Ekwipunku dostaje udogodnienia; dziennik po „Pokaż zadanie” dostaje powrót.
  Hooks.wrap('panel', function (_panel, type, opt) {
    const r = _panel(type, opt);
    sheet = null;
    if (type === 'gear' || type === 'bag') { wrocDo = null; requestAnimationFrame(ulepsz); }
    if (type === 'quest' && wrocDo) requestAnimationFrame(() => {
      const d = document.querySelector('dialog#dialog[open]'); if (!d) return;
      const b = el('button', 'b40 pk-wroc', zn('back') + 'Wróć do ekwipunku');
      b.onclick = () => { wrocDo = null; panel('gear'); };
      const body = d.querySelector('#dialogBody') || d; body.prepend(b);
    });
    return r;
  });

  /* ── demo do artefaktu: wieś, poziom 3, kilka rzeczy do porównania ── */
  function demo() {
    try { start(true); } catch (e) { }
    let n = 0;
    const klik = () => {
      const b = document.querySelector('dialog[open] .choices button, dialog[open] button.cv45next:not([disabled])');
      if (b && n++ < 12) { b.click(); return setTimeout(klik, 120); }
      try { closeDialog(); } catch (e) { }
      try { S.scene = null; if (window.Wybor60) Wybor60.wybierz(); closeDialog(); } catch (e) { }
      setTimeout(zaladuj, 200);
    };
    setTimeout(klik, 300);
  }
  function zaladuj() {
    const p = S.p; p.level = 3;
    const bron = p.bag.filter(i => gear(i)); p.bag = p.bag.filter(i => !gear(i) || i.name === 'Miecz treningowy');
    p.bag.unshift(I.make('weapon', 'sword', { q: 1, aff: ['Wilka'] }), I.make('left', 'round', {}), I.make('armor', 'gambeson', {}), I.make('helm', 'great', {}), I.make('boots', 'boots', { q: -1 }));
    p.bag.push({ kind: 'quest', questId: 'chalice', name: 'Srebrny kielich', rarity: 0, quest: true });
    S.quest = S.quest || {}; S.quest.discovered = true; S.quest.stage = 'return';
    I.jukiList().push(I.make('helm', 'nasal', {}), I.make('weapon', 'short', { aff: ['Lisa'] }));
    I.addFood('fruit', 3); I.addFood('roast', 1);
    void bron;
    try { Zadania.sync(S); } catch (e) { }
    save(); render();
    panel('gear');
  }
  window.addEventListener('message', e => {
    const m = e.data || {};
    if (m.karta) { WAR = m.karta; cmpOn = false; zamknij(); const d = document.querySelector('dialog#dialog[open].pk-eq'); if (d) panel('gear'); }
    if ('ciemny' in m) { document.documentElement.classList.toggle('ciemny', !!m.ciemny); try { render(); } catch (er) { } }
  });
  if (Q.has('ciemny')) document.documentElement.classList.add('ciemny');
  if (Q.has('demo')) addEventListener('load', () => setTimeout(demo, 300));
  window.EqKarty = { pokaz, demo, set: k => (WAR = k) };
})();
