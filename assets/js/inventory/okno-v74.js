/* okno-v74.js — nowy wygląd zakładek Postać i Chaber oraz okno juk (projekt: design/eq-v2/).
 * Postać: duża postać, tabliczka poziomu z paskami, awans z „Potwierdź”, cechy jako lista.
 * Chaber: koń na całą szerokość, karmienie jednym dotknięciem (Chaber69), przycisk „Juki”.
 * Juki: jedno okno z jukami i sakwą, otwierane z zakładki Koń albo dotknięciem konia na planszy.
 * Zakładki składa eq-v40.js (characterPanel40, horsePanel40), tu jest tylko ich treść. Ładowany po karta-v65.js.
 * Logika bez zmian: Items40.moveItem, Chaber69.nakarm, spendPoint. */
(() => {
  'use strict';
  const I = window.Items40, K = window.Karta65, C = window.Chars39, esc = Card39.esc;
  const WIDOKI = ['character', 'equipment32', 'horse'];
  const el = h => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstElementChild; };

  /* ── wspólne: ikony, nagłówek sekcji, strzałki ─────────────────── */
  const Z = {
    all: '<path d="M12 2l3 3-3 3-3-3zM5 9l3 3-3 3-3-3zM19 9l3 3-3 3-3-3zM12 16l3 3-3 3-3-3zM12 9l3 3-3 3-3-3z" fill="currentColor" stroke="none"/>',
    gear: '<path d="M4 3l12 12M20 3L8 15M5 14l5 5M19 14l-5 5M7 17l-4 4M17 17l4 4"/>',
    potion: '<path d="M10 3h4M10.5 3v5.5L5 17c-1 2 0 4 2.5 4h9c2.5 0 3.5-2 2.5-4l-5.5-8.5V3M7 15h10"/>',
    food: '<path d="M15 4a5.5 5.5 0 0 1 1 9c-2 2-5 1.5-6.5 3l-3 3a2 2 0 1 1-2.5 1 2 2 0 1 1-1-2.5l3.5-3C8 13 7.5 10 9.5 7.5A5.5 5.5 0 0 1 15 4z"/>',
    mat: '<path d="M3 7h13l5-1c0 4-3 6-7 6v3l3 4H7l3-4v-3C6 12 4 10 3 7z"/>',
    bag: '<path d="M9 3h6l-1.5 4C18 9 20 13 20 16c0 4-3 5-8 5s-8-1-8-5c0-3 2-7 6.5-9zM9 7h6"/>',
    belt: '<path d="M2 9h20v6H2zM9 7h6v10H9zM12 12h5"/>',
    star: '<path d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z"/>',
    dalej: '<path d="M9 5l7 7-7 7"/>'
  };
  const svg = (k, c = '') => `<svg class="ok-i ${c}" viewBox="0 0 24 24" aria-hidden="true">${Z[k]}</svg>`;
  const STRZALKA = { up: '<path d="M6 11l6-6 6 6M6 18l6-6 6 6"/>', down: '<path d="M6 6l6 6 6-6M6 13l6 6 6-6"/>' };
  // Podwójna strzałka przy liczbie: zielona w górę, czerwona w dół
  const strzalka = d => { const s = d > 0 ? 'up' : d < 0 ? 'down' : ''; return s && `<i class="ok-s ${s}"><svg class="ok-i" viewBox="0 0 24 24" aria-hidden="true">${STRZALKA[s]}</svg></i>`; };
  const naglowek = (ik, tekst, prawo = '') => `<header class="ok-h">${svg(ik)}<h3>${tekst}</h3><i></i>${prawo ? `<span>${prawo}</span>` : ''}</header>`;
  const tabliczka = n => `<div class="ok-tab"><span>Poziom</span><b>${n}</b></div>`;
  const cecha = (l, v, tip) => `<div><dt>${tip ? Card38.help(tip, l) : l}</dt><dd>${v}</dd></div>`;
  const pasek = (nazwa, v, max, kolor, wDrodze = 0) => {
    const pr = x => Math.round(Math.min(1, Math.max(0, x) / max) * 1000) / 10;
    return `<span>${nazwa}</span><div class="ok-pa" style="--kol:var(${kolor})"><i style="width:${pr(v)}%"></i>${wDrodze > 0 ? `<i style="left:${pr(v)}%;width:${pr(wDrodze)}%"></i>` : ''}</div><b>${Math.round(Math.max(0, v))}<small>/${max}</small></b>`;
  };

  // Klasa ok74 = nowy wygląd okna; ok-scr = treść przewinięta, więc przyklejone zakładki dostają tło
  const _open = open;
  open = function (title, v = null) {
    const d = _open(title, v);
    if (d) { $('dialog').classList.toggle('ok74', WIDOKI.includes(v)); $('dialog').classList.remove('ok-scr'); }
    return d;
  };
  $('dialogBody').addEventListener('scroll', () => $('dialog').classList.toggle('ok-scr', $('dialogBody').scrollTop > 6), { passive: true });

  /* ── Postać ────────────────────────────────────────────────────── */
  const KOLOR = { 'Życie': '--hp', Stamina: '--sta', Moc: '--blue', Chaber: '--horse' };
  const IKATAK = { normal: 'weapon', special: 'strong', power: 'special', react: 'shield' };
  let wybor = null; // cecha zaznaczona przy awansie
  const zysk = k => (k === 'str' ? 'Mocniejsze ciosy i cięższa broń.' : 'Parowanie +3%, unik +1%, mocniejsza odpowiedź po parowaniu' + (S.p.base.kon % 2 ? ' i +1 regeneracji staminy.' : '.'));

  function postac(d) {
    const o = Card38.hero(), a = hero(), m = asMaster(), H = Card38.help, bron = a.eq && a.eq.weapon, kon = koncentracja(a);
    const pkt = m ? 0 : S.p.points || 0, exp = Exp67.pasek();
    const tytul = m ? 'Rycerz' : esc(Zadania.tytul(S.slawa ? S.slawa.pkt : 0));
    const tip = l => (o.tiles.find(t => t.label === l) || {}).tip;
    const cel = o.tiles[o.tiles.length - 1]; // celność albo szansa na zaznaczony cel
    if (!pkt) wybor = null;
    const wiersz = (k, l) => {
      const v = total(k, a), w = pkt && wybor === k;
      return `<button class="ok-ce${w ? ' on' : ''}" data-cecha="${k}" aria-pressed="${!!w}"><small>${l}</small><b>${w ? `${v}<i>→</i>${v + 1}${strzalka(1)}` : v}</b>${w ? '' : '<u aria-hidden="true">+</u>'}</button>`;
    };
    // Pasek cech jak w Ekwipunku; Życie i Stamina są tuż nad nim na paskach, przy awansie Siła i Koncentracja mają przyciski
    const belka = [...(pkt ? [] : [['Siła', total('str', a), tip('SIŁA')], ['Koncentracja', kon, tip('KONCENTRACJA')]]),
      ['Parowanie', parryChance(a) + '%', tip('PAROWANIE')], ['Unik', unikChance(a) + '%', 'Unik\nDziała zawsze, także bez obrony. Ciężka zbroja go zmniejsza. Najwyżej 15%.'],
      ['Regen.', total('regen', a), tip('REGEN. STA')]];
    d.insertAdjacentHTML('beforeend', `<div class="ok-bo"><div class="ok-fig">${C.svgFor('hero', 'karta')}</div><div class="ok-im"><h3>${m ? 'Dobromir' : 'Zbyszko'}</h3>${m ? `<small>${tytul}</small>` : `<button class="ok-tytul">${tytul}</button>`}</div></div>
<section class="ok-poz${pkt ? ' awans' : ''}">${tabliczka(a.level || 1)}
<div class="ok-pas">${o.bars.filter(b => b.max > 0).map(b => pasek(H(b.tip, b.label === 'Chaber' ? 'Koń' : b.label), b.v, b.max, KOLOR[b.label])).join('')}${m ? '' : pasek(H(exp.tip, 'EXP'), exp.v, exp.max, '--zk-ln')}</div>
<div class="ok-belka">${belka.map(([l, v, t]) => `<span><small>${H(t, l)}</small><b>${v}</b></span>`).join('')}</div>
${pkt ? `<p class="ok-aw">Awans! Wybierz, co rośnie:${pkt > 1 ? ` <small>(punkty: ${pkt})</small>` : ''}</p>` : ''}${pkt ? `<div class="ok-dwie">${wiersz('str', 'Siła')}${wiersz('kon', 'Koncentracja')}</div>` : ''}
${pkt ? `<p class="ok-zy">${fighting() ? 'Punkt rozdasz po walce.' : wybor ? zysk(wybor) : 'Dotknij cechy, a zobaczysz, co daje.'}</p><button class="b40 p" data-potwierdz${wybor && !fighting() ? '' : ' disabled'}>Potwierdź</button>` : ''}</section>
<section class="ok-sek">${naglowek('gear', 'Walka')}<dl class="ok-dl">${cecha(cel.label === 'CELNOŚĆ' ? 'Celność' : 'Ty → cel', cel.v, cel.tip)}${cecha('Odpowiedź', '+' + kontraProc(a) + '%', 'Odpowiedź\nTyle mocniejszy jest zwykły atak zaraz po udanym parowaniu.')}</dl></section>
<section class="ok-sek ok-ataki">${naglowek('gear', 'Ataki', bron ? `<button class="zkLink">${esc(bron.name)}</button>` : '')}${o.attacks.map(r => `<div class="c39Atk${r.locked ? ' locked' : ''}"><span class="c39AtkIc"><svg class="icon" aria-hidden="true"><use href="#ic-${r.name === 'Szarża' ? 'charge' : IKATAK[r.dot] || 'weapon'}"/></svg></span><div><b>${H(r.tip, r.name)}</b><small>${[r.range !== '—' && 'Zasięg ' + r.range, `<span class="${r.short ? 'bad40' : ''}">${r.cost}</span>`, r.dmg !== '—' && 'obrażenia ' + r.dmg].filter(Boolean).join(' · ')}</small>${r.sub ? `<small>${r.sub}</small>` : ''}</div></div>`).join('')}</section>`);
    const na = (sel, fn) => { const b = d.querySelector(sel); if (b) b.onclick = fn; };
    na('.ok-tytul', () => {
      const box = Card39.show('<h3 class="c39Title">Sława</h3><div class="sl61"></div><p class="hint40">Sławę dają ukończone zadania i dobre imię. Zła sława ją odbiera. Szczegóły są w dzienniku zadań na mapie świata.</p>', 'info');
      Zadania.slawaBox(box.querySelector('.sl61'));
    });
    na('.ok-ataki .zkLink', () => K.pelna(bron, { from: 'eq', slot: 'weapon' }));
    d.querySelectorAll('[data-cecha]').forEach(b => b.onclick = () => { wybor = b.dataset.cecha; Eq40.odswiez('character'); });
    na('[data-potwierdz]', () => { const k = wybor; wybor = null; spendPoint(k); });
  }

  /* ── Chaber ────────────────────────────────────────────────────── */
  const ZASADY = () => `<h3 class="c39Title">Zasady jazdy</h3><ul class="list40">
<li><b>Stęp:</b> 1 pole na krok, co 2 pola odzyskujesz 1 STA.</li>
<li><b>Galop:</b> do 2 pól na krok, bez odnawiania STA.</li>
<li><b>Energia:</b> Chaber traci 1 co ${Konie.cechy().pola} przejechanych pól.</li>
<li><b>Cios z siodła:</b> +${Konie.cechy().cios}% obrażeń, kosztuje ${Konie.koszt()} energii konia i ${Konie.STA_SIODLO} STA. Wypoczęty koń starcza na 2 ciosy, z poziomem na więcej.</li>
<li><b>Poziom konia:</b> co ${Konie.TRAFIEN} trafionych ciosów z siodła poziom wyżej i +5 maks. energii (najwyżej ${Konie.cechy().poziomMax}. poziom).</li>
<li><b>Rodzaje koni:</b> zwykły jest tani, wytrwały ma najwięcej energii i miejsca w jukach, bojowy najmocniej bije i najlepiej osłania.</li>
<li><b>Ruch w walce:</b> 2 pola na turę w siodle.</li>
<li><b>Szarża:</b> na razie niedostępna, nauczy jej stajenny w zamku.</li>
<li><b>Obrona w siodle:</b> energii konia nie rusza. Twoja stamina po turze rośnie jak przy obronie pieszo.</li>
<li><b>Bez energii:</b> koń nie poniesie Cię dalej. Zsiądź i idź pieszo, nakarm go albo rozbij obóz.</li>
<li><b>Karmienie:</b> owoce +${Chaber69.POKARM.fruit.razem}, warzywa +${Chaber69.POKARM.veggie.razem}, owies +${Chaber69.POKARM.owies.razem} energii od razu, poza walką.</li>
<li><b>Za Tobą:</b> po zsiadaniu koń idzie za Tobą. „Zostań” każe mu czekać, a gwizd przywołuje go zawsze, także zmęczonego.</li>
<li><b>Juki:</b> ${I.JUKI_SLOTS} miejsc przy siodle, także na broń. Sięgasz do nich, gdy Chaber stoi najwyżej 3 pola od Ciebie albo z siodła. W walce tylko z siodła, za turę.</li></ul>`;
  const zajete = () => `${I.jukiUsed()} / ${I.JUKI_SLOTS}`;

  function chaber(d) {
    const h = S.p.horse, kc = Konie.cechy(h), near = I.horseNear(), k = Chaber69.stan(), jadlo = Chaber69.pokarmy();
    const wDrodze = 0, powod = (jadlo.find(p => p.masz && p.nie) || {}).nie;
    d.insertAdjacentHTML('beforeend', `<div class="ok-ko">${C.svgFor('chaber', 'full')}<div class="ok-im"><h3>${esc(h.name || 'Chaber')}</h3>${Konie.tag(h)}<small>${mounted() ? 'W siodle' : !near ? 'Daleko' : h.zostan ? 'Stoi obok' : 'Idzie za Tobą'}</small></div></div>
<section class="ok-poz">${tabliczka(h.level)}
${h.level >= kc.poziomMax ? '<p class="ok-ro">Najwyższy poziom</p>' : `<p class="ok-ro" aria-label="Trafione ciosy z siodła do następnego poziomu: ${h.wprawa88 || 0} z ${Konie.TRAFIEN}">Do następnego: trafione ciosy z siodła ${Array.from({ length: Konie.TRAFIEN }, (_, i) => `<i class="${i < (h.wprawa88 || 0) ? 'on' : ''}"></i>`).join('')}</p>`}
<div class="ok-pas">${pasek('Energia', h.power, h.maxPower, '--horse', wDrodze)}</div>
<dl class="ok-dl">${cecha('Szarża', Konie.szarza(h).join('–'))}${cecha('Cios z siodła', `+${kc.cios}%`)}${cecha('Koszt ciosu', `${kc.koszt} energii`)}${cecha('Osłona w siodle', `${kc.oslona}%`)}${cecha('Pola na 1 energię', kc.pola)}</dl></section>
<button class="ok-juki">${svg('bag')}<b>Juki</b><span>${zajete()}</span>${svg('dalej')}</button>
<section class="ok-sek">${naglowek('food', 'Nakarm', 'energia od razu')}<div class="ok-ka">${jadlo.map(p => `<button data-karm="${p.id}"${p.masz && !p.nie ? '' : ' disabled'}><i>${C.itemSVG(I.foodItem(p.id), 'tile')}${p.masz ? `<b>×${p.masz}</b>` : ''}</i><span><b>${p.nazwa}</b><small>${p.masz ? `+${p.razem} energii` : 'nie masz'}</small></span></button>`).join('')}</div>${powod ? `<p class="ok-powod">${powod}</p>` : ''}</section>
<div class="ok-dol"><button class="b40" data-zasady>Zasady jazdy</button><button class="b40 p" data-siodlo>${mounted() ? 'Zsiądź' : near ? 'Dosiądź' : 'Zagwiżdż na Chabra'}</button></div>`);
    d.querySelector('.ok-juki').onclick = () => juki();
    d.querySelector('[data-zasady]').onclick = () => Card39.show(ZASADY(), 'info');
    d.querySelector('[data-siodlo]').onclick = () => { closeDialog(); if (!mounted() && !near) Kon88.zagwizdz(); else toggleMount(); };
    d.querySelectorAll('[data-karm]').forEach(b => b.onclick = () => { const nie = Chaber69.nakarm(b.dataset.karm); if (nie) log(nie, 'miss'); render(); Eq40.odswiez('horse'); });
  }

  /* ── Juki: okno od dołu, juki i sakwa razem ────────────────────── */
  let wyb = null; // ['juki' | 'bag', numer rzeczy]
  const lista = src => (src === 'juki' ? I.jukiList() : S.p.bag).map((it, i) => [it, i]).filter(([it]) => it.kind !== 'quest');
  function kratka(src, ile) {
    const l = lista(src);
    return `<div class="grid40">${l.map(([it, i]) => `<button class="t40 r${it.rarity || 0}${wyb && wyb[0] === src && wyb[1] === i ? ' pk-wyb' : ''}" data-rzecz="${src}:${i}" aria-label="${esc(it.name)}${it.qty > 1 ? ', ' + it.qty + ' sztuk' : ''}">${C.itemSVG(it, 'tile')}${it.qty > 1 ? `<b class="q40">×${it.qty}</b>` : ''}</button>`).join('')}${'<span class="t40 free" aria-hidden="true"></span>'.repeat(Math.max(0, ile - l.length))}</div>`;
  }
  const jadloMat = it => it.kind === 'food' || it.kind === 'mat';
  function juki(blad = '') {
    const nie = I.jukiAccess(), walka = fighting(), it = wyb && (wyb[0] === 'juki' ? I.jukiList() : S.p.bag)[wyb[1]];
    const zJuk = wyb && wyb[0] === 'juki', wszystko = !nie && !walka && S.p.bag.some(jadloMat);
    const stopka = it ? `<div class="ok-wy" style="--rc:var(--rar${it.rarity || 0})"><button class="ok-wyKarta" aria-label="Pokaż kartę: ${esc(it.name)}">${K.obraz(it)}<span><b style="color:${it.rarity ? 'var(--rc)' : 'var(--zk-tx)'}">${esc(it.name)}${it.qty > 1 ? ' ×' + it.qty : ''}</b><small>${K.wSkrocie(it)}</small></span></button><button class="b40 p" data-przeloz${nie || (walka && !zJuk) ? ' disabled' : ''}>${zJuk ? 'Do sakwy' + (walka ? ' (tura)' : '') : 'Do juk'}</button></div>` : '<p class="ok-wy ok-wskaz">Dotknij rzeczy, żeby ją przełożyć albo obejrzeć.</p>';
    const y = Card39.isOpen() && Card39.el.querySelector('.ok-przew'), stary = y ? y.scrollTop : 0;
    const box = Card39.show(`<div class="ok-gora">${naglowek('bag', 'Juki Chabra', zajete())}</div>${nie ? `<p class="ok-powod">${nie}</p>` : ''}<div class="ok-przew">${kratka('juki', I.JUKI_SLOTS)}${naglowek('bag', 'Sakwa', `${I.bagCount()} / ${cap()}`)}${kratka('bag', cap())}</div>${wszystko ? '<button class="b40" data-wszystko>Przełóż jadło i materiały do juk</button>' : ''}<p class="pk-err" role="alert"${blad ? '' : ' hidden'}>${esc(blad)}</p>${stopka}`, 'worek66 ok-ju');
    Card39.el.classList.add('wk-dol', 'ok74');
    box.querySelector('.ok-przew').scrollTop = stary;
    const po = b => { if (fighting() || !$('card39')?.open) { Card39.close(); return; } wyb = null; juki(b || ''); };
    box.querySelectorAll('[data-rzecz]').forEach(b => b.onclick = () => { const [s, i] = b.dataset.rzecz.split(':'); wyb = [s, +i]; juki(); if (asMaster()) Card39.el.querySelector('.ok-wyKarta').click(); }); // w prologu od razu karta z „Opatrz ranę”
    const na = (sel, fn) => { const b = box.querySelector(sel); if (b) b.onclick = fn; };
    na('[data-przeloz]', () => { const m = I.moveItem(wyb[0], wyb[1], zJuk ? 'bag' : 'juki'); if (m) juki(m); else po(); });
    na('[data-wszystko]', () => { let m = ''; for (let i = S.p.bag.length - 1; i >= 0; i--) if (jadloMat(S.p.bag[i])) m = I.moveItem('bag', i, 'juki') || m; po(m); });
    na('.ok-wyKarta', () => K.pelna(it, { from: nie ? 'none' : wyb[0], idx: wyb[1], host: Card39.el, po: () => po() }));
  }
  Card39.el.addEventListener('card39close', () => {
    wyb = null;
    K.zamknijPelna();
    Card39.el.classList.remove('ok74');
    const n = document.querySelector('dialog#dialog[open] .ok-juki span');
    if (n) n.textContent = zajete();
  });

  // Skrót z planszy: dotknięcie Chabra stojącego blisko otwiera juki (kafelek konia albo ten nad nim, bo koń jest wysoki)
  $('world').addEventListener('pointerup', e => {
    const h = S && S.p && S.p.horse;
    if (!h || titleActive || busy || fighting() || tutorialLock() || S.scene || $('dialog').open || mounted() || h.map !== S.map || !I.horseNear() || !drag || drag.moved) return;
    const r = $('world').getBoundingClientRect(), pole = (v, start, kam) => Math.floor(((v - start) / cam.scale + Math.round(kam)) / T);
    const x = pole(e.clientX, r.left, cam.x), y = pole(e.clientY, r.top, cam.y), co = hit(e.clientX, e.clientY);
    if (x !== h.x || (y !== h.y && y !== h.y - 1) || (co && (co.e || co.npc)) || (x === hero().x && y === hero().y)) return;
    e.stopImmediatePropagation();
    drag = null;
    if ($('world').hasPointerCapture(e.pointerId)) $('world').releasePointerCapture(e.pointerId);
    juki();
  }, true);

  window.Okno74 = { postac, chaber, juki: () => { wyb = null; juki(); }, naglowek, svg, strzalka };
})();
