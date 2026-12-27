/* prototyp.js — makieta zakładki Umiejętności (design/umiejetnosci/). NIE jest ładowany przez game.html.
 * Wstrzykuje się go do działającej gry (skrypt zrzutów), żeby makieta miała prawdziwy wygląd okna.
 * Liczby i progi czyta z gry (forage-v43.js, meals-v44.js, cards-v38.js); stan do zrzutów ustawia zrzuty.js.
 * Umiej.pokaz('A'|'B'), Umiej.szczegoly('zbier'), Umiej.postacBezAtakow(). */
(() => {
  'use strict';
  const esc = Card39.esc;
  const XPL = [0, 30, 80, 150, 250];
  const lvlOf = xp => { let l = 1; while (l < 5 && xp >= XPL[l]) l++; return l; };

  /* ── ikony liniowe w stylu okno-v74 (24×24, kreska) ── */
  const IK = {
    zbier: '<path d="M4 11h16l-2 9H6zM8 11l4-7 4 7M9 15v2M12 15v2M15 15v2"/>',
    poluj: '<path d="M6 3c8 3 8 15 0 18M6 3v18M6 12h14M16 8l4 4-4 4"/>',
    gotuj: '<path d="M4 10h16v3a8 8 0 0 1-16 0zM2 10h20M9 6c0-2 2-2 2-4M14 6c0-2 2-2 2-4"/>',
    walka: '<path d="M4 3l12 12M20 3L8 15M5 14l5 5M19 14l-5 5M7 17l-4 4M17 17l4 4"/>',
    kosz: '<path d="M4 11h16l-2 9H6zM8 11l4-7 4 7"/>',
    klodka: '<path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5zM12 15v2"/>',
    dalej: '<path d="M9 5l7 7-7 7"/>',
    gwiazda: '<path d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z"/>',
    ok: '<path d="M5 12l5 5 9-10"/>'
  };
  const svg = (k, c = '') => `<svg class="ok-i ${c}" viewBox="0 0 24 24" aria-hidden="true">${IK[k]}</svg>`;
  const naglowek = (ik, t, prawo = '') => `<header class="ok-h">${svg(ik)}<h3>${t}</h3><i></i>${prawo ? `<span>${prawo}</span>` : ''}</header>`;
  const romby = (n, max = 5) => `<span class="um-ro" aria-label="Poziom ${n} z ${max}">${Array.from({ length: max }, (_, i) => `<i class="${i < n ? 'on' : ''}"></i>`).join('')}</span>`;

  /* ── dane umiejętności z gry ── */
  function dane() {
    const f = Forage43.fs(), h = S.hunt || { learned: false, xp: 0 }, m = Meals44.ms();
    const fl = lvlOf(f.xp), hl = lvlOf(h.xp);
    const lekcjaM = f.lesson && f.lesson.herb === Math.floor(S.minutes / 1440);
    const zbier = {
      id: 'zbier', ik: 'zbier', nazwa: 'Zbieractwo', poz: fl, xp: f.xp, nowe: S._umNowe === 'zbier',
      poziomy: [
        'Trujaki to 15% zebranych grzybów.',
        'Trujaki to 12% grzybów.',
        'Trujaki to 9% grzybów. Co trzeciego rozpoznasz i zostawisz.',
        'Trujaki to 6% grzybów, rozpoznasz ponad połowę. Czasem zbierzesz o sztukę więcej.',
        'Trujaki to 3% grzybów i rozpoznasz prawie każdego.'
      ],
      rosnie: [['Zbieranie owoców, warzyw i grzybów', '+3'], ['Rozpoznany trujak', '+2'], ['Lekcja u zielarki Marty (5 monet, raz dziennie)', '+15'], ['Lekcja tropienia u łowczego Bartosza', '+10']],
      mistrz: lekcjaM ? 'Marta: lekcja jutro' : 'Marta: lekcja dziś dostępna'
    };
    const poluj = {
      id: 'poluj', ik: 'poluj', nazwa: 'Polowanie', poz: hl, xp: h.xp, zablok: !h.learned,
      jak: 'Łowczy Bartosz mieszka w lesie. Nauczy Cię polować i da łuk.',
      poziomy: [
        '3 strzały na jedne łowy.',
        'Co czwarte trafienie daje dodatkowe mięso.',
        '4 strzały. Co drugie trafienie daje dodatkowe mięso.',
        'Dodatkowe mięso z trzech trafień na cztery. Skóra z jelenia prawie zawsze.',
        'Dodatkowe mięso z każdego trafienia.'
      ],
      rosnie: [['Trafiona zwierzyna na łowisku', '+5 do +25'], ['Lekcja tropienia u łowczego Bartosza (5 monet, raz dziennie)', '+15']],
      mistrz: 'Bartosz: lekcja dziś dostępna'
    };
    const R = Meals44.R, zna = Meals44.ORDER.filter(id => m.known.includes(id));
    const r = Meals44.last && Meals44.last();
    const gotuj = {
      id: 'gotuj', ik: 'gotuj', nazwa: 'Gotowanie', przepisy: Meals44.ORDER.slice().sort((a, b) => m.known.includes(b) - m.known.includes(a)).map(id => ({ id, nazwa: R[id].name, zna: m.known.includes(id), od: R[id].from ? Meals44.WHO[R[id].from] : '', cena: R[id].price, txt: R[id].txt, oboz: !!R[id].camp })),
      ile: zna.length, wszystkie: Meals44.ORDER.length,
      teraz: r ? { nazwa: r.name, txt: r.short, h: Meals44.hoursLeft() } : null
    };
    return { zbier, poluj, gotuj };
  }
  const doNast = s => s.poz >= 5 ? null : { v: s.xp - XPL[s.poz - 1], max: XPL[s.poz] - XPL[s.poz - 1] };
  const pasekXp = s => {
    const n = doNast(s);
    if (!n) return '<p class="um-max">Mistrz. Wyżej się nie da.</p>';
    return `<div class="um-xp"><div class="ok-pa" style="--kol:var(--zk-ln)"><i style="width:${Math.round(n.v / n.max * 100)}%"></i></div><b>${n.v}<small>/${n.max}</small></b></div>`;
  };

  /* ── ataki przeniesione z Postaci ── */
  const IKATAK = { normal: 'weapon', special: 'strong', power: 'special', react: 'shield' };
  function ataki(o) {
    const H = Card38.help, bron = hero().eq && hero().eq.weapon;
    return `<section class="ok-sek ok-ataki">${naglowek('walka', 'Walka', bron ? `<button class="zkLink">${esc(bron.name)}</button>` : '')}${o.attacks.map(r => `<div class="c39Atk${r.locked ? ' locked' : ''}"><span class="c39AtkIc"><svg class="icon" aria-hidden="true"><use href="#ic-${r.name === 'Szarża' ? 'charge' : IKATAK[r.dot] || 'weapon'}"/></svg></span><div><b>${H(r.tip, r.name)}</b><small>${[r.range !== '—' && 'Zasięg ' + r.range, `<span class="${r.short ? 'bad40' : ''}">${r.cost}</span>`, r.dmg !== '—' && 'obrażenia ' + r.dmg].filter(Boolean).join(' · ')}</small>${r.sub ? `<small>${r.sub.replace('🔒 ', '')}</small>` : ''}</div>${r.locked ? svg('klodka', 'um-kl') : ''}</div>`).join('')}</section>`;
  }

  /* ── nauki Dobromira z prologu (dziś „Lekcje mistrza” w Postaci) ── */
  function nauki() {
    const ls = (S.prologue && S.prologue.choices) || [];
    if (!ls.length) return '';
    return `<section class="ok-sek um-na">${naglowek('gwiazda', 'Nauki Dobromira')}<ul>${ls.map(x => { const [a, b] = x.split(' — '); return `<li><b>${esc(a)}</b><span>${esc(b || '')}</span></li>`; }).join('')}</ul></section>`;
  }

  /* ── Wariant A: karty rozwinięte ── */
  function kartaA(s) {
    if (s.zablok) return `<article class="um-k zab"><span class="um-ic">${svg(s.ik)}</span><div class="um-t"><header><b>${s.nazwa}</b>${svg('klodka', 'um-kl')}</header><p>${s.jak}</p></div></article>`;
    const dalej = s.poz < 5 ? `<p class="um-dal"><span>Poziom ${s.poz + 1}:</span> ${s.poziomy[s.poz]}</p>` : '';
    return `<button class="um-k" data-um="${s.id}"><span class="um-ic">${svg(s.ik)}</span><div class="um-t"><header><b>${s.nazwa}</b>${s.nowe ? '<em class="um-nowe">Nowy poziom</em>' : ''}<span class="um-poz">Poz. ${s.poz}</span></header>${romby(s.poz)}${pasekXp(s)}<p class="um-ter"><span>Teraz:</span> ${s.poziomy[s.poz - 1]}</p>${dalej}</div></button>`;
  }
  function gotujA(g) {
    const teraz = g.teraz ? `<p class="um-ter um-dzi"><span>Działa:</span> ${esc(g.teraz.nazwa)}, ${esc(g.teraz.txt)}, jeszcze ${g.teraz.h} h</p>` : '<p class="um-ter um-dzi"><span>Działa:</span> nic. Zjedz coś w obozie, a dostaniesz premię.</p>';
    return `<button class="um-k" data-um="gotuj"><span class="um-ic">${svg('gotuj')}</span><div class="um-t"><header><b>Gotowanie</b><span class="um-poz">Przepisy ${g.ile}/${g.wszystkie}</span></header>${teraz}<ul class="um-pr">${g.przepisy.map(p => `<li class="${p.zna ? 'zna' : ''}">${p.zna ? svg('ok') : svg('klodka')}<span>${esc(p.nazwa)}</span>${p.zna ? '' : `<small>${p.od.split(' ')[1]} · ${p.cena} mon.</small>`}</li>`).join('')}</ul></div></button>`;
  }

  /* ── Wariant B: lista i szuflada ── */
  function wierszB(s) {
    if (s.zablok) return `<button class="um-w zab" data-um="${s.id}"><span class="um-ic">${svg(s.ik)}</span><span class="um-n"><b>${s.nazwa}</b><small>Naucz się u łowczego Bartosza</small></span>${svg('klodka', 'um-kl')}</button>`;
    const n = doNast(s);
    return `<button class="um-w" data-um="${s.id}"><span class="um-ic">${svg(s.ik)}</span><span class="um-n"><b>${s.nazwa}${s.nowe ? ' <em class="um-nowe">Nowy</em>' : ''}</b><small>${n ? `do poziomu ${s.poz + 1}: ${n.v}/${n.max}` : 'mistrz'}</small></span>${romby(s.poz)}${svg('dalej', 'um-da')}</button>`;
  }
  const gotujB = g => `<button class="um-w" data-um="gotuj"><span class="um-ic">${svg('gotuj')}</span><span class="um-n"><b>Gotowanie</b><small>${g.teraz ? `${esc(g.teraz.nazwa)}: ${esc(g.teraz.txt)}, ${g.teraz.h} h` : 'żaden posiłek nie działa'}</small></span><span class="um-licz">${g.ile}/${g.wszystkie}</span>${svg('dalej', 'um-da')}</button>`;

  /* ── okno ── */
  function zakladki(d) {
    const nav = document.createElement('nav');
    nav.className = 'tabs40 um-tabs';
    nav.innerHTML = [['character', 'Postać'], ['skills', 'Umiejętności'], ['gear', 'Ekwipunek'], ['horse', 'Koń']].map(([k, l]) => `<button class="${k === 'skills' ? 'on' : ''}"><span>${l}</span>${k === 'skills' && S._umNowe ? '<em class="um-kr" aria-label="nowe"></em>' : ''}</button>`).join('');
    d.append(nav);
  }
  function pokaz(w = 'A') {
    const d = open('Umiejętności', 'character');
    zakladki(d);
    $('dialog').classList.add('um-okno', 'um-' + w);
    const D = dane(), o = Card38.hero();
    const prz = w === 'A'
      ? `<section class="ok-sek um-sek">${naglowek('kosz', 'Przetrwanie')}<div class="um-siatka">${kartaA(D.zbier)}${kartaA(D.poluj)}${gotujA(D.gotuj)}</div></section>`
      : `<section class="ok-sek um-sek">${naglowek('kosz', 'Przetrwanie')}<div class="um-lista">${wierszB(D.zbier)}${wierszB(D.poluj)}${gotujB(D.gotuj)}</div></section>`;
    d.insertAdjacentHTML('beforeend', `<p class="um-wst">Wprawa rośnie z tego, co robisz. Mistrzowie uczą szybciej.</p><div class="um-kol">${prz}${ataki(o)}${nauki()}</div>`);
    d.querySelectorAll('[data-um]').forEach(b => b.onclick = () => szczegoly(b.dataset.um));
  }

  /* ── szczegóły: wszystkie poziomy, skąd wprawa ── */
  function szczegoly(id) {
    const D = dane(), s = D[id];
    let html;
    if (id === 'gotuj') {
      const g = s;
      html = `<h3 class="c39Title">Gotowanie</h3><p class="um-sz-l">Przepisy ${g.ile} z ${g.wszystkie}. Działa jeden posiłek naraz: obozowy 24 h, na drogę 12 h.</p>
<ol class="um-lv">${g.przepisy.map(p => `<li class="${p.zna ? 'jest' : ''}"><b>${esc(p.nazwa)}</b><span>${esc(p.txt)}${p.zna ? '' : `<small>Uczy: ${p.od}, ${p.cena} monet</small>`}</span></li>`).join('')}</ol>`;
    } else if (s.zablok) {
      html = `<h3 class="c39Title">${s.nazwa}</h3><p class="um-sz-l">${s.jak}</p><ol class="um-lv">${s.poziomy.map((t, i) => `<li><b>${i + 1}</b><span>${t}</span></li>`).join('')}</ol>`;
    } else {
      const n = doNast(s);
      html = `<h3 class="c39Title">${s.nazwa}</h3><div class="um-sz-g">${romby(s.poz)}<b>Poziom ${s.poz}</b>${n ? `<small>do następnego ${n.v}/${n.max} wprawy</small>` : ''}</div>
<ol class="um-lv">${s.poziomy.map((t, i) => `<li class="${i + 1 === s.poz ? 'teraz' : i + 1 < s.poz ? 'jest' : ''}"><b>${i + 1}</b><span>${t}</span></li>`).join('')}</ol>
<header class="ok-h">${svg('dalej')}<h3>Skąd wprawa</h3><i></i></header><dl class="um-sk">${s.rosnie.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><p class="um-sz-l">${s.mistrz}.</p>`;
    }
    Card39.show(html, 'info um-sz');
    Card39.el.classList.add('wk-dol', 'ok74');
    const t = Card39.el.querySelector('.c39Title'); if (t) t.style.cssText = 'font-size:22px;margin:0 0 8px';
    document.activeElement && document.activeElement.blur();
  }

  /* ── Postać po przeniesieniu ataków ── */
  function postacBezAtakow() {
    panel('character');
    const b = $('dialogBody');
    b.querySelector('.ok-ataki')?.remove();
    [...b.querySelectorAll('.sec40')].find(x => /Lekcje mistrza/.test(x.textContent))?.remove();
    const st = b.querySelector('.tabs40'), nav = document.createElement('div');
    zakladki(nav);
    const nowy = nav.firstElementChild;
    nowy.querySelectorAll('button').forEach((x, i) => x.classList.toggle('on', i === 0));
    st.replaceWith(nowy);
    $('dialog').classList.add('um-okno');
  }

  /* ── style makiety (tylko zmienne z theme.css) ── */
  const css = `
.um-okno .um-tabs{position:relative}
body.v40 #dialog.um-okno .tabs40.um-tabs{grid-template-columns:.95fr 1.5fr 1.15fr .65fr;gap:2px}
body.v40 dialog#dialog.ok74.um-okno .um-tabs button{position:relative;padding:6px 0!important;font-size:13.5px!important;letter-spacing:0!important}
body.v40 dialog#dialog.ok74.um-okno .um-tabs button.on{font-size:16px!important}
@media (orientation:landscape){body.v40 dialog#dialog.ok74.um-okno .um-tabs button{font-size:15px!important}body.v40 dialog#dialog.ok74.um-okno .um-tabs button.on{font-size:19px!important}}
.um-kr{position:absolute;top:4px;right:0;width:7px;height:7px;transform:rotate(45deg);background:var(--zk-ln);box-shadow:0 0 6px var(--zk-ln)}
.um-wst{margin:2px 0 12px;font:italic 500 15px 'Alegreya Sans',sans-serif;color:var(--zk-mut);text-align:center}
.um-ro{display:inline-flex;gap:6px;align-items:center}
.um-ro i{width:9px;height:9px;transform:rotate(45deg);border:1px solid var(--zk-ln)}
.um-ro i.on{background:var(--zk-ln);box-shadow:0 0 5px color-mix(in srgb,var(--zk-ln) 60%,transparent)}
.um-ic{flex:none;width:42px;height:42px;display:grid;place-items:center;border:1px solid var(--zk-ln2);background:color-mix(in srgb,var(--zk-pan3) 60%,transparent);color:var(--zk-ic)}
.um-ic .ok-i{width:26px;height:26px}
.um-kl{width:16px;height:16px;color:var(--zk-mut);margin-left:auto}
.um-siatka{display:grid;gap:8px}
body.v40 #dialog .um-k{all:unset;box-sizing:border-box;display:flex;gap:10px;align-items:flex-start;width:100%;padding:9px 10px;border:1px solid var(--zk-ln2);background:color-mix(in srgb,var(--zk-pan3) 35%,transparent);cursor:pointer;color:var(--zk-tx)}
.um-k.zab{opacity:.62}
.um-t{flex:1;min-width:0;display:flex;flex-direction:column;gap:4px}
.um-t header{display:flex;align-items:baseline;gap:8px}
.um-t header b{font:600 17px 'Cinzel',serif;color:var(--zk-tx)}
.um-poz{margin-left:auto;font:600 14px 'Alegreya Sans',sans-serif;color:var(--zk-mut)}
.um-t p{margin:0;font:500 14px/1.3 'Alegreya Sans',sans-serif;color:var(--zk-tx)}
.um-t p span{color:var(--zk-mut);font-weight:600}
.um-dal{opacity:.72}
.um-xp{display:flex;align-items:center;gap:8px}
.um-xp .ok-pa{flex:1;height:5px}
.um-xp b{font:600 13px 'Cinzel',serif;color:var(--zk-tx)}.um-xp small{color:var(--zk-mut)}
.um-max{color:var(--zk-ln)!important}
.um-nowe{font:700 11px 'Alegreya Sans',sans-serif;font-style:normal;padding:1px 6px;background:var(--zk-ln);color:var(--zk-pan);letter-spacing:.03em}
.um-pr{list-style:none;margin:2px 0 0;padding:0;display:grid;grid-template-columns:1fr 1fr;gap:3px 10px}
.um-pr li{display:flex;align-items:center;gap:5px;font:500 13.5px 'Alegreya Sans',sans-serif;color:var(--zk-mut);flex-wrap:wrap}
.um-pr li.zna{color:var(--zk-tx)}
.um-pr li .ok-i{width:13px;height:13px;color:var(--zk-ln)}
.um-pr li small{flex-basis:100%;padding-left:18px;font-size:12.5px;color:var(--zk-mut)}
.um-lista{display:flex;flex-direction:column}
body.v40 #dialog .um-w{all:unset;box-sizing:border-box;display:flex;align-items:center;gap:10px;width:100%;min-height:58px;padding:7px 4px;border-bottom:1px solid color-mix(in srgb,var(--zk-ln2) 60%,transparent);cursor:pointer;color:var(--zk-tx)}
.um-w.zab{opacity:.62}
.um-n{flex:1;min-width:0;display:flex;flex-direction:column}
.um-n b{font:600 16px 'Cinzel',serif}.um-n small{font:500 13.5px 'Alegreya Sans',sans-serif;color:var(--zk-mut)}
.um-licz{font:600 16px 'Cinzel',serif}
.um-da{width:16px;height:16px;color:var(--zk-mut)}
.ok-ataki .c39Atk .um-kl{align-self:center}
.um-na ul{list-style:none;margin:0 0 12px;padding:0;display:flex;flex-direction:column;gap:4px}
.um-na li{display:flex;justify-content:space-between;gap:12px;font:500 15px 'Alegreya Sans',sans-serif;color:var(--zk-tx)}
.um-na li span{color:var(--zk-mut);font-weight:600;white-space:nowrap}
.um-sz .um-sz-g{display:flex;align-items:center;gap:10px;margin:0 0 10px}
.um-sz .um-sz-g b{font:600 16px 'Cinzel',serif;color:var(--zk-tx)}.um-sz .um-sz-g small{margin-left:auto;color:var(--zk-mut);font-size:13px}
.um-sz-l{margin:0 0 10px;font:500 14px/1.35 'Alegreya Sans',sans-serif;color:var(--zk-mut)}
.um-lv{list-style:none;margin:0 0 14px;padding:0;display:flex;flex-direction:column;gap:2px}
.um-lv li{display:flex;gap:10px;align-items:baseline;padding:5px 8px;font:500 14px/1.3 'Alegreya Sans',sans-serif;color:var(--zk-mut);border-left:2px solid transparent}
.um-lv li b{flex:none;min-width:14px;font:600 14px 'Cinzel',serif}
.um-lv li span small{display:block;font-size:12.5px;color:var(--zk-mut)}
.um-lv li.jest{color:var(--zk-tx)}
.um-lv li.teraz{color:var(--zk-tx);border-left-color:var(--zk-ln);background:color-mix(in srgb,var(--zk-ln) 14%,transparent)}
.um-lv li:has(b:not(:only-child)) b{min-width:0}
.um-sk{margin:0 0 8px;display:flex;flex-direction:column;gap:3px}
.um-sk div{display:flex;justify-content:space-between;gap:12px;font:500 14px 'Alegreya Sans',sans-serif}
.um-sk dt{color:var(--zk-mut)}.um-sk dd{margin:0;font-weight:700;color:var(--zk-tx);white-space:nowrap}
@media (orientation:landscape){.um-kol{display:grid;grid-template-columns:1fr 1fr;gap:0 22px;align-items:start}}
.um-nowe{white-space:nowrap}.um-poz{white-space:nowrap}
body.v40 #card39.um-sz .c39Title{font-size:22px!important;margin:0 0 8px!important}
`;
  const st = document.createElement('style'); st.textContent = css; document.head.append(st);
  window.Umiej = { pokaz, szczegoly, postacBezAtakow, dane };
})();
