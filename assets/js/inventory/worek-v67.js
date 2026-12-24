/* worek-v67.js — worek z łupem jako szuflada od dołu (projekt: design/worek/).
 * Bohater i plansza zostają widoczne. Każdą rzecz weźmiesz albo założysz jednym dotknięciem, różnica
 * względem założonej rzeczy jest od razu widoczna. Szuflada od razu mówi, co się zmieści i dokąd trafi
 * (próba na kopii sakwy i juk), a gdy brakuje miejsca, pozwala od ręki coś zostawić.
 * Rzeczy wyrzucone przez gracza (drop.dropped) leżą osobno i „Zabierz” ich nie rusza.
 * Logika przedmiotów bez zmian (Items40.take, wear, discard). Ładowany po karta-v65.js. */
(() => {
  'use strict';
  const I = window.Items40, K = window.Karta65, { zn, gear } = K;
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const RC = r => 'var(--rar' + Math.max(0, Math.min(4, r || 0)) + ')';
  const sgn = (v, k) => (v > 0 ? '+' : '−') + Math.abs(v) + (k === 'parry' ? '%' : '');
  const odmiana = (n, a, b, c) => n + ' ' + (n === 1 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c);
  const rzeczy = n => odmiana(n, 'rzecz', 'rzeczy', 'rzeczy');
  let wariant = 'A', wybrany = null, miejsce = false;

  /* ── co leży w worku ───────────────────────────────────────────── */
  const lepszy = it => gear(it) && !I.lockedLvl(it) && K.wynik(it) > .05;
  // Kolejność: lepsze od założonego, mikstury, jadło, materiały, reszta sprzętu. W tej kolejności też zabieramy,
  // więc gdy braknie miejsca, zostaje to, co najmniej warte.
  const ranga = it => (it.kind === 'quest' ? 0 : lepszy(it) ? 1 : { potion: 2, food: 3, mat: 4 }[it.kind] || 5);
  const uloz = l => l.sort((a, b) => ranga(a.item) - ranga(b.item) || (b.item.rarity || 0) - (a.item.rarity || 0) || K.wynik(b.item) - K.wynik(a.item));
  const lup = () => uloz(I.dropsHere().filter(d => !d.dropped));
  const zostawione = () => uloz(I.dropsHere().filter(d => d.dropped));

  // Próba na kopiach: ile sztuk każdej rzeczy się zmieści i dokąd trafi. Kolejność miejsc jak w Items40.take.
  function proba(lista) {
    const p = S.p, stare = [p.bag, p.juki], kopia = l => (l || []).map(i => ({ ...i }));
    const konno = I.horseNear() && !fighting(), out = new Map();
    p.bag = kopia(p.bag); p.juki = kopia(p.juki);
    try {
      for (const d of lista) {
        const it = d.item, q = it.qty || 1; let left = q; const gdzie = {};
        if (it.kind === 'quest') { out.set(d, { ile: q, q, gdzie: { bag: q } }); continue; }
        const kol = !konno ? ['bag'] : it.kind === 'food' || it.kind === 'mat' ? ['juki', 'bag'] : ['bag', 'juki'];
        for (const w of kol) { if (left <= 0) break; const n = I.put(w, { ...it, qty: left }, left); if (n) { left -= n; gdzie[w] = n; } }
        out.set(d, { ile: q - left, q, gdzie });
      }
    } finally { [p.bag, p.juki] = stare; }
    return out;
  }

  /* ── kawałki ───────────────────────────────────────────────────── */
  const DOKAD = { bag: 'do sakwy', juki: 'do juk' };
  const nazwa = it => `<b class="wk-n" style="color:${(it.rarity || 0) >= 1 ? RC(it.rarity) : 'var(--zk-tx)'}">${esc(it.name)}${it.qty > 1 ? ` <small>×${it.qty}</small>` : ''}</b>`;
  const rozbiorka = it => { const p = window.Materialy66 && Materialy66.przepis(it); return p ? Object.entries(p[1]).map(([k, n]) => I.MAT[k][0].toLowerCase() + ' ×' + n).join(', ') : ''; };
  // Jedna linijka: co ta rzecz mi daje
  function co(it) {
    if (gear(it)) {
      if (I.lockedLvl(it)) return `<span class="no">${zn('no')}od poziomu ${it.lvl}</span>`;
      const ch = Object.entries(K.delta(it)).filter(([, v]) => v).slice(0, 3).map(([k, v]) => `<span class="${v > 0 ? 'up' : 'down'}">${zn(k)}${sgn(v, k)}</span>`).join('');
      return ch || '<span>jak założone</span>';
    }
    if (it.kind === 'potion') return `<span>${zn(it.potion === 'sta' ? 'sta' : 'hp')}+${I.POTGAIN[it.potion]} ${{ hp: 'życia', sta: 'staminy', power: 'mocy' }[it.potion]}</span>`;
    if (it.kind === 'food') return `<span>${{ ration: 'na drogę', roast: '25% życia, +1 Siły', dshroom: '25% życia, +10% staminy' }[it.food] || 'surowe, do obozu'}</span>`;
    if (it.kind === 'mat') return `<span>materiał · masz ${I.countMat(it.mat)}</span>`;
    return '<span>do zadania</span>';
  }
  function wzgledem(it) {
    if (!gear(it) || I.lockedLvl(it)) return '';
    const c = S.p.eq[it.slot];
    return `<small class="wk-wz">${c ? 'zamiast: ' + esc(c.name) : 'to miejsce masz puste'}</small>`;
  }
  const przyciski = (d, i, pr) => {
    const it = d.item, up = lepszy(it) && !I.gearLock(it.slot), brak = !pr.ile;
    return `${up ? `<button class="b40 p" data-zaloz="${i}">Załóż</button>` : ''}<button class="b40${brak ? ' wk-brak' : ''}" data-wez="${i}">${brak ? 'Brak miejsca' : pr.ile < pr.q ? 'Weź ' + pr.ile : 'Weź'}</button>`;
  };
  function pojemniki() {
    const m = (l, u, c) => `<span class="${u >= c ? 'pelna' : ''}"><small>${l}</small><b>${u}/${c}</b><i style="--wk-p:${c ? Math.min(100, u / c * 100) : 100}%"></i></span>`;
    return `<div class="wk-poj" aria-label="Zajęte miejsce">${m('Sakwa', I.bagCount(), cap())}${m(I.horseNear() ? 'Juki' : 'Juki (daleko)', I.jukiUsed(), I.JUKI_SLOTS)}</div>`;
  }

  /* ── A: Lista ──────────────────────────────────────────────────── */
  const wiersz = (d, i, pr) => `<li class="wk-w${lepszy(d.item) ? ' lep' : ''}" style="--rc:${RC(d.item.rarity)}"><button class="wk-o" data-karta="${i}" aria-label="Pokaż kartę: ${esc(d.item.name)}">${K.ikona(d.item)}<span class="wk-t">${nazwa(d.item)}<span class="wk-co">${co(d.item)}</span>${lepszy(d.item) ? wzgledem(d.item) : ''}</span></button><span class="wk-p">${przyciski(d, i, pr)}</span></li>`;
  const lista = (l, pr) => `<ul class="wk-l">${l.map(d => wiersz(d, wsz.indexOf(d), pr.get(d))).join('')}</ul>`;

  /* ── B: Kratki ─────────────────────────────────────────────────── */
  function kratki(l, pr) {
    if (!wsz.includes(wybrany)) wybrany = l[0] || wsz[0];
    const d = wybrany, it = d.item, i = wsz.indexOf(d);
    return `<div class="wk-pod" style="--rc:${RC(it.rarity)}"><button class="wk-o" data-karta="${i}" aria-label="Pokaż kartę: ${esc(it.name)}">${K.ikona(it)}<span class="wk-t"><small class="wk-wz">${K.rodzaj(it)}</small>${nazwa(it)}<span class="wk-co">${co(it)}</span>${wzgledem(it)}</span></button><span class="wk-p">${przyciski(d, i, pr.get(d))}</span></div>
<div class="wk-k">${l.map(x => `<button class="wk-kr${x === d ? ' on' : ''}" style="--rc:${RC(x.item.rarity)}" data-wyb="${wsz.indexOf(x)}" aria-label="${esc(x.item.name)}">${Chars39.itemSVG(x.item, 'tile')}${x.item.qty > 1 ? `<b>×${x.item.qty}</b>` : ''}${lepszy(x.item) ? `<i class="up">${zn('up')}</i>` : gear(x.item) && I.lockedLvl(x.item) ? `<i class="no">${zn('no')}</i>` : ''}</button>`).join('')}</div>`;
  }

  /* ── Zrób miejsce: co zostawić z sakwy ─────────────────────────── */
  function zrobMiejsce() {
    const l = S.p.bag.map((it, i) => [it, i]).filter(([it]) => it.kind !== 'quest').sort(([a], [b]) => ranga(b) - ranga(a) || K.wynik(a) - K.wynik(b));
    return `<p class="wk-info">Co zostawić na ziemi? Najsłabsze są na górze.</p><ul class="wk-l">${l.map(([it, i]) => `<li class="wk-w" style="--rc:${RC(it.rarity)}"><span class="wk-o">${K.ikona(it)}<span class="wk-t">${nazwa(it)}<span class="wk-co">${co(it)}</span>${rozbiorka(it) ? `<small class="wk-wz">z rozbiórki: ${rozbiorka(it)}</small>` : ''}</span></span><span class="wk-p"><button class="b40" data-zostaw="${i}">Zostaw</button></span></li>`).join('')}</ul>`;
  }

  /* ── Szuflada ──────────────────────────────────────────────────── */
  let wsz = [];
  function otworz(blad) {
    const l = lup(), z = zostawione();
    wsz = [...l, ...z];
    if (!wsz.length) { miejsce = false; if (Card39.isOpen()) Card39.close(); return; }
    // Przycisk przy rzeczy pyta o nią samą, „Zabierz” o cały łup po kolei.
    const pr = new Map(wsz.map(d => [d, proba([d]).get(d)])), prL = proba(l), nie = l.filter(d => prL.get(d).ile < prL.get(d).q), cel = l.length ? l : z;
    const sl = {}; for (const d of l) for (const w in prL.get(d).gdzie) sl[w] = (sl[w] || 0) + 1;
    const info = !l.length ? '' : nie.length
      ? `<p class="wk-info zle">${zn('no')}<span>${/ [2-4]$/.test(' ' + nie.length % 10) && Math.floor(nie.length / 10) !== 1 ? 'Nie zmieszczą' : 'Nie zmieści'} się <b>${rzeczy(nie.length)}</b>.${I.horseNear() ? '' : ' Do juk za daleko.'}</span><button class="b40" data-a="miejsce">Zrób miejsce</button></p>`
      : `<p class="wk-info ok">${zn('ok')}<span>Wszystko się zmieści: ${Object.keys(DOKAD).filter(w => sl[w]).map(w => DOKAD[w]).join(', ')}.</span></p>`;
    const tresc = miejsce ? zrobMiejsce()
      : (wariant === 'B' ? kratki(wsz, pr) : (l.length ? lista(l, pr) : '') + (z.length ? `<h4 class="wk-h">Zostawione wcześniej</h4>${lista(z, pr)}` : ''));
    const stopka = miejsce ? '<button class="b40 p" data-a="wroc">Gotowe</button>'
      : `<button class="b40" data-a="zamknij">Zostaw</button><button class="b40 p" data-a="all"${cel.some(d => pr.get(d).ile) ? '' : ' disabled'}>${l.length ? 'Zabierz ' + (nie.length ? 'co się zmieści' : 'wszystko') : 'Weź z powrotem'}</button>`;
    const box = Card39.show(`<header class="wk-g" tabindex="-1"><h3>${miejsce ? 'Zrób miejsce' : 'Worek'}</h3><span>${miejsce ? '' : rzeczy(cel.length)}</span></header>${pojemniki()}<div class="wk-s">${tresc}</div>${miejsce ? '' : info}<p class="pk-err" role="alert"${blad ? '' : ' hidden'}>${esc(blad || '')}</p><div class="wk-a">${stopka}</div>`, 'worek67 w' + wariant);
    Card39.el.classList.add('wk-dol');
    box.querySelector('.wk-g').focus();
    podepnij(box, l, z);
  }
  function podepnij(box, l, z) {
    const na = (sel, fn) => box.querySelectorAll(`[data-${sel}]`).forEach(b => b.onclick = () => fn(b.dataset[sel]));
    const po = m => { const y = box.querySelector('.wk-s').scrollTop; render(); otworz(m); const s = Card39.el.querySelector('.wk-s'); if (s) s.scrollTop = y; };
    na('wez', i => { const d = wsz[i]; if (box.querySelector(`[data-wez="${i}"]`).classList.contains('wk-brak')) { miejsce = true; return po(); } po(I.take(d)); });
    na('zaloz', i => po(I.wear(wsz[i].item, 'drop', wsz[i])));
    na('zostaw', i => { const it = S.p.bag[i]; po(I.discard(it)); });
    na('wyb', i => { wybrany = wsz[i]; po(); });
    na('karta', i => K.pelna(wsz[i].item, { from: 'drop', drop: wsz[i], host: Card39.el, po: () => otworz() }));
    na('a', a => {
      if (a === 'miejsce' || a === 'wroc') { miejsce = a === 'miejsce'; return po(); }
      if (a === 'zamknij') return Card39.close();
      const cel = l.length ? l : z, pr = proba(cel); let n = 0, reszta = 0; const gdzie = {};
      for (const d of cel) { const p = pr.get(d); if (p.ile) { n++; for (const w in p.gdzie) gdzie[w] = 1; } if (p.ile < p.q) reszta++; I.take(d); }
      render();
      if (n) dymek(`Zabrano ${rzeczy(n)}: ${Object.keys(DOKAD).filter(w => gdzie[w]).map(w => DOKAD[w]).join(', ')}`);
      if (reszta) otworz(); else Card39.close();
    });
  }
  // Krótkie potwierdzenie nad planszą, znika samo.
  function dymek(t) {
    document.querySelectorAll('.wk-dymek').forEach(e => e.remove());
    const e = document.createElement('div'); e.className = 'wk-dymek'; e.setAttribute('role', 'status'); e.innerHTML = zn('ok') + '<span>' + esc(t) + '</span>';
    document.body.append(e); setTimeout(() => e.remove(), 2400);
  }
  Card39.el.addEventListener('card39close', () => { miejsce = false; wybrany = null; K.zamknijPelna(); Card39.el.classList.remove('wk-dol'); });

  window.Worek67 = { otworz: () => { miejsce = false; otworz(); }, proba, wariant: w => { wariant = w; } };
})();
