/* Makieta (nie gra): Ekwipunek i Postać po zrzutach od Arka, 24.12.2026. Wpinana w kopię gry po karta-v65.js.
 * Tylko wygląd: niczego nie zapisuje. Zrzuty składa README.md → „Jak odtworzyć”. */
(() => {
  'use strict';
  const I = window.Items40, K = window.Karta65, { zn, gear } = K;
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const RC = r => 'var(--rar' + (r || 0) + ')';
  const dlg = () => document.querySelector('dialog#dialog[open]');
  const svg = (d, c = '') => `<svg class="mk-i ${c}" viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const Z = {
    all: '<path d="M12 2l3 3-3 3-3-3zM5 9l3 3-3 3-3-3zM19 9l3 3-3 3-3-3zM12 16l3 3-3 3-3-3zM12 9l3 3-3 3-3-3z" fill="currentColor" stroke="none"/>',
    gear: '<path d="M4 3l12 12M20 3L8 15M5 14l5 5M19 14l-5 5M7 17l-4 4M17 17l4 4"/>',
    potion: '<path d="M10 3h4M10.5 3v5.5L5 17c-1 2 0 4 2.5 4h9c2.500 0 3.500-2 2.500-4l-5.500-8.500V3M7 15h10"/>',
    food: '<path d="M15 4a5.500 5.500 0 0 1 1 9c-2 2-5 1.500-6.500 3l-3 3a2 2 0 1 1-2.500 1 2 2 0 1 1-1-2.500l3.500-3C8 13 7.500 10 9.500 7.500A5.500 5.500 0 0 1 15 4z"/>',
    mat: '<path d="M3 7h13l5-1c0 4-3 6-7 6v3l3 4H7l3-4v-3C6 12 4 10 3 7z"/>',
    bag: '<path d="M9 3h6l-1.500 4C18 9 20 13 20 16c0 4-3 5-8 5s-8-1-8-5c0-3 2-7 6.500-9zM9 7h6"/>',
    belt: '<path d="M2 9h20v6H2zM9 7h6v10H9zM12 12h5"/>',
    star: '<path d="M12 3l2.700 5.800 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3.100 1.200-6.200L3 9.600l6.300-.8z"/>',
    body: '<path d="M12 3a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM4 21c0-5 3-8 8-8s8 3 8 8z"/>'
  };
  const str = (d, tekst = '') => d > 0 ? `<i class="mk-s up">${svg('<path d="M6 11l6-6 6 6M6 18l6-6 6 6"/>')}${tekst}</i>` : d < 0 ? `<i class="mk-s down">${svg('<path d="M6 6l6 6 6-6M6 13l6 6 6-6"/>')}${tekst}</i>` : '';
  const naglowek = (ic, t, r = '') => `<header class="mk-h">${svg(Z[ic])}<h3>${t}</h3><i></i>${r ? `<span>${r}</span>` : ''}</header>`;

  /* ── Ekwipunek: nagłówki i filtry ──────────────────────────────── */
  const GR = [['all', 'Wszystko'], ['gear', 'Oręż i strój'], ['potion', 'Mikstury'], ['food', 'Jadło'], ['mat', 'Materiały']];
  function eq() {
    const d = dlg(); if (!d) return;
    d.classList.add('mk');
    const na = (sel, ic) => { const s = d.querySelector(sel), h = s && s.querySelector('header'); if (h) h.outerHTML = naglowek(ic, h.querySelector('h3').textContent, (h.querySelector('span') || {}).innerHTML); };
    na('#pas40', 'belt'); na('#sakwa40', 'bag'); na('#juki40', 'bag'); na('#fab40', 'star'); const fs = d.querySelector('#fab40 .mk-h span'); if (fs) fs.remove();
    const f = d.querySelector('.pk-filtr');
    if (f) {
      const b = [...f.querySelectorAll('button')];
      const opisz = () => { const i = b.findIndex(x => x.classList.contains('on')); f.querySelector('.mk-fo').textContent = GR[i][1]; };
      b.forEach((x, i) => { x.title = GR[i][1]; x.setAttribute('aria-label', GR[i][1]); x.innerHTML = svg(Z[GR[i][0]]); x.addEventListener('click', () => requestAnimationFrame(opisz)); });
      f.insertAdjacentHTML('beforeend', '<span class="mk-fo"></span>'); opisz();
      const h = d.querySelector('#sakwa40 .mk-h'); if (h) { d.querySelector('#sakwa40').prepend(h); h.after(f); }
    }
  }

  /* ── karty: jedna rzecz, porównanie ────────────────────────────── */
  const U = k => (k === 'parry' ? '%' : '');
  const ile = (it, k) => (K.eff(it)[k] || 0);
  function wym(it) {
    const okL = !I.lockedLvl(it), m = I.missStr(it);
    return `<div class="mk-wym"><small>Wymaga</small><span class="${okL ? '' : 'zle'}">Poziom <b>${it.lvl || 1}</b></span>${it.str ? `<span class="${m ? 'zle' : ''}">Siła <b>${it.str}</b>${m ? ` <em>(masz ${I.baseStr()})</em>` : ''}</span>` : ''}<span class="mk-waga">Waga <b>${esc(I.info(it).weight || '—').toLowerCase()}</b></span></div>`;
  }
  const obraz = it => `<div class="mk-ob" style="--rc:${RC(it.rarity)}">${Grafiki61.gablota(it)}</div>`;
  function karta(it, inny, gdzie, klucze, por) {
    return `<article class="mk-k${por ? ' por' : ''}" style="--rc:${RC(it.rarity)}"><span class="mk-g">${gdzie}</span>${obraz(it)}<div class="mk-t"><h4 style="color:${it.rarity ? RC(it.rarity) : 'var(--zk-tx)'}">${esc(it.name)}</h4><small>${K.rodzaj(it)} · ${I.RAR5[it.rarity || 0]}</small>
<div class="mk-c">${klucze.map(k => { const d = inny ? ile(it, k) - ile(inny, k) : 0; return `<span><small>${I.STAT[k]}</small><b class="${d > 0 ? 'up' : d < 0 ? 'down' : ''}">${ile(it, k) ? (ile(it, k) > 0 ? '+' : '−') + Math.abs(ile(it, k)) + U(k) : '0'}${str(d)}</b></span>`; }).join('')}</div></div>${wym(it)}</article>`;
  }
  const klucze = (a, b) => I.STAT_ORDER.filter(k => ile(a, k) || (b && ile(b, k)));
  function szuflada(it, porownaj) {
    const d = dlg(), cur = S.p.eq[it.slot], ks = klucze(it, cur);
    d.querySelectorAll('.pkc').forEach(e => e.remove());
    const s = document.createElement('section'); s.className = 'pkc mk-sz';
    s.innerHTML = `${porownaj ? '' : `<button class="pkc-x" aria-label="Zamknij">${zn('no')}</button>`}${karta(it, cur, 'W sakwie', ks, porownaj)}${porownaj ? karta(cur, null, 'Założone', ks, true) : ''}
<div class="mk-a"><button class="b40 mk-cichy">${porownaj ? 'Wróć' : 'Więcej'}</button>${porownaj ? '' : '<button class="b40 mk-cichy">Porównaj</button>'}<button class="b40 mk-gl">Załóż</button></div>${porownaj ? '' : '<div class="mk-male"><button>Do juk</button><button>Wyrzuć</button></div>'}`;
    d.append(s);
    const f = d.querySelector(`.fr40[data-slot="${it.slot}"]`); if (f) f.classList.add('pk-cel');
    // pasek cech: zmiana ze strzałką
    const t = I.totalsWith(it), p = d.querySelector('.pk-pasek');
    ['hp', 'sta', 'str', 'parry', 'regen'].forEach((k, i) => { const a = t.before[k], b = t.after[k]; if (a !== b) { const e = p.children[i]; e.className = b > a ? 'up' : 'down'; e.querySelector('b').innerHTML = `${b}${U(k)}${str(b - a)}`; } });
    p.classList.add('podglad');
  }

  /* ── Postać ────────────────────────────────────────────────────── */
  function postac(wybor) {
    const d = dlg(), a = hero(), px = Exp67.pasek(), pkt = S.p.points || 0;
    d.classList.add('mk', 'mk-po'); d.querySelectorAll('.pkc').forEach(e => e.remove());
    const obr = d.querySelector('.post61 .c39Fig').innerHTML, body = d.querySelector('#dialogBody'), tabs = body.querySelector('.tabs40'), ataki = d.querySelector('.walka61');
    ataki.querySelectorAll('.paski61').forEach(e => e.remove());
    const h = ataki.querySelector('.atakiH61'), br = h.querySelector('small'); h.outerHTML = naglowek('gear', 'Ataki', br ? br.innerHTML.replace('Broń główna: ', '') : '');
    [...body.children].forEach(e => { if (e !== tabs) e.remove(); });
    const wiersz = (k, l, tekst) => { const v = total(k, a), w = wybor === k; return `<button class="mk-ce${w ? ' on' : ''}"><small>${l}</small><b>${w ? `${v}<i>→</i>${v + 1}${str(1)}` : v}</b>${w ? '' : pkt ? '<u>+</u>' : ''}</button>`; };
    const zysk = { str: 'Mocniejsze ciosy i cięższa broń.', kon: 'Parowanie +3%, unik +1%, mocniejsza odpowiedź po parowaniu' + (S.p.base.kon % 2 ? ' i +1 regeneracji staminy.' : '.') };
    const st = (l, v, m) => `<div><dt>${l}</dt><dd>${v}${m != null ? `<small>/${m}</small>` : ''}</dd></div>`;
    const pasek = (l, v, m, kol) => (m > 0 ? `<span>${l}</span><div class="mk-pa" style="--kol:var(${kol})"><i style="width:${Math.round(v / m * 100)}%"></i></div><b>${Math.round(v)}<small>/${m}</small></b>` : '');
    const cel = [...document.createRange().createContextualFragment(Card38.hero().tiles.map(t => `<i data-l="${t.label}">${t.v}</i>`).join('')).children].find(e => /Celno/i.test(e.dataset.l));
    body.insertAdjacentHTML('beforeend', `<div class="mk-bo"><div class="mk-fig">${obr}</div><div class="mk-im"><h3>Zbyszko</h3><small>${esc(Zadania.tytul(S.slawa ? S.slawa.pkt : 0))}</small></div></div>
<section class="mk-poz${pkt ? ' awans' : ''}"><div class="mk-tab"><span>Poziom</span><b>${S.p.level}</b></div>
<div class="mk-pas">${pasek('Życie', a.hp, total('hp', a), '--hp')}${pasek('Stamina', a.sta, total('sta', a), '--sta')}${pasek('Chaber', S.p.horse.power, S.p.horse.maxPower, '--horse')}${pasek('Moc', a.power, total('power', a), '--blue')}${pasek('EXP', px.v, px.max, '--zk-ln')}</div>
${pkt ? `<p class="mk-aw">Awans! Wybierz, co rośnie:</p>` : ''}<div class="mk-dwie">${wiersz('str', 'Siła')}${wiersz('kon', 'Koncentracja')}</div>
${pkt ? `<p class="mk-zy">${zysk[wybor]}</p><button class="b40 mk-gl">Potwierdź</button>` : ''}</section>
${naglowek('gear', 'Walka')}<dl class="mk-dl">${st('Parowanie', parryChance(a) + '%')}${st('Unik', unikChance(a) + '%')}${st('Regeneracja', '+' + total('regen', a))}${st('Celność', cel ? cel.textContent : '90%')}${st('Odpowiedź', '+' + kontraProc(a) + '%')}</dl>`);
    body.append(ataki);
  }
  /* ── Chaber ────────────────────────────────────────────────────── */
  const kaf = (it, wyb, tag = 'button') => it ? `<${tag} class="t40 r${it.rarity || 0}${wyb ? ' pk-wyb' : ''}" aria-label="${esc(it.name)}">${Chars39.itemSVG(it, 'tile')}${it.qty > 1 ? `<b class="q40">×${it.qty}</b>` : ''}</${tag}>` : '<span class="t40 free"></span>';
  function chaber() {
    const d = dlg(), body = d.querySelector('#dialogBody'), tabs = body.querySelector('.tabs40'), h = S.p.horse, k = Chaber69.stan(), j = I.jukiList();
    d.classList.add('mk', 'mk-ch');
    [...body.children].forEach(e => { if (e !== tabs) e.remove(); });
    const st = (l, v) => `<div><dt>${l}</dt><dd>${v}</dd></div>`, pc = v => v / h.maxPower * 100, dojdzie = Math.min(h.maxPower - h.power, k.zostalo);
    body.insertAdjacentHTML('beforeend', `<div class="mk-ko">${Chars39.svgFor('chaber', 'full')}<div class="mk-im"><h3>Chaber</h3><small>Stoi obok</small></div></div>
<section class="mk-poz"><div class="mk-tab"><span>Poziom</span><b>${h.level}</b></div>
<p class="mk-ro">Do następnego: trafione szarże ${[0, 1, 2].map(i => `<i class="${i < h.training ? 'on' : ''}"></i>`).join('')}</p>
<div class="mk-en"><span>Energia</span><div class="mk-pa"><i style="width:${pc(h.power)}%"></i>${dojdzie ? `<i style="left:${pc(h.power)}%;width:${pc(dojdzie)}%"></i>` : ''}</div><b>${h.power}<small>/${h.maxPower}</small></b>${k.zostalo ? `<p>+${k.zostalo} w drodze, jeszcze ${Math.floor(k.minuty / 60)} godz. ${k.minuty % 60} min</p>` : ''}</div><dl class="mk-dl">${st('Szarża', `${22 + 2 * h.level}–${30 + 2 * h.level}`)}${st('Ruchy w siodle', 2)}</dl></section>
${naglowek('bag', 'Juki', `${I.jukiUsed()} / ${I.JUKI_SLOTS} ›`)}<button class="mk-pj" aria-label="Otwórz juki">${j.slice(0, 5).map(it => kaf(it, 0, 'span')).join('')}<span class="wie">+${j.length - 5}</span></button>
${naglowek('food', 'Nakarm', `dziś ${k.dzis} z ${k.naDobe}`)}<div class="mk-ka">${Chaber69.pokarmy().map(p => `<button${p.masz ? '' : ' disabled'}><i>${Chars39.itemSVG(I.foodItem(p.id), 'tile')}${p.masz ? `<b class="q40">×${p.masz}</b>` : ''}</i><span><b>${p.nazwa}</b><small>${p.masz ? `+${p.razem} · ${p.godziny} godz.` : 'nie masz'}</small></span></button>`).join('')}</div>

<div class="mk-dos"><button class="mk-lek">Zasady jazdy</button><button class="b40 mk-gl">Dosiądź</button></div>`);
  }
  // Szuflada juk: ta sama z zakładki Chaber i z planszy (dotknięcie Chabra)
  function juki(ktory) {
    const j = I.jukiList(), b = S.p.bag.filter(i => i.kind !== 'quest'), it = j[ktory];
    const pelne = (l, n) => [...l, ...Array(Math.max(0, n - l.length)).fill(null)];
    const co = gear(it) ? klucze(it).map(k => '+' + ile(it, k) + U(k) + ' ' + I.STAT[k].toLowerCase()).join(', ') : K.rodzaj(it);
    Card39.show(`<div class="mk-szg">${naglowek('bag', 'Juki Chabra', `${I.jukiUsed()} / ${I.JUKI_SLOTS}`)}</div><div class="grid40">${pelne(j, I.JUKI_SLOTS).map((x, i) => kaf(x, i === ktory)).join('')}</div>
${naglowek('bag', 'Sakwa', `${I.bagCount()} / ${cap()}`)}<div class="grid40">${pelne(b, cap()).map(x => kaf(x)).join('')}</div>
<button class="mk-lek">Przełóż jadło i materiały do juk</button>
<div class="mk-wy">${obraz(it).replace(/gablota/, '')}<span><b style="color:${it.rarity ? RC(it.rarity) : 'var(--zk-tx)'}">${esc(it.name)}${it.qty > 1 ? ' ×' + it.qty : ''}</b><small>${esc(co)}</small></span><button class="b40 mk-gl">Do sakwy</button></div>`, 'worek66 mk-ju');
    Card39.el.classList.add('wk-dol', 'mk');
  }
  window.Makieta = { eq, szuflada, postac, chaber, juki };
})();
