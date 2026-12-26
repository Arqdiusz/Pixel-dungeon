/* worek-v66.js — worek z łupem jako szuflada od dołu, w układzie Ekwipunku (projekt: design/worek/).
 * Bohater i plansza zostają widoczne. Rzeczy leżą w kratkach jak w sakwie, dotknięta ma pod spodem tę samą
 * kartę co w Ekwipunku i przyciski „Weź”, „Załóż”, „Więcej”. Szuflada od razu mówi, co się zmieści i dokąd
 * trafi (próba na kopii sakwy i juk), a gdy brakuje miejsca, pozwala od ręki coś zostawić.
 * Rzeczy wyrzucone przez gracza (drop.dropped) leżą osobno i „Zabierz” ich nie rusza.
 * Logika przedmiotów bez zmian (Items40.take, wear, discard). Ładowany po karta-v65.js. */
(() => {
  'use strict';
  const I = window.Items40, K = window.Karta65, { zn, gear } = K, C = window.Chars39;
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const RC = r => 'var(--rar' + Math.max(0, Math.min(4, r || 0)) + ')';
  const odmiana = (n, a, b, c) => n + ' ' + (n === 1 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? b : c);
  const rzeczy = n => odmiana(n, 'rzecz', 'rzeczy', 'rzeczy');
  let miejsce = false; // otwarty ekran „Zrób miejsce”
  let wyb = null; // dotknięta rzecz (drop albo przedmiot z sakwy)
  let pole = null; // v82: łup dotknięty z daleka (tylko podgląd i „Podejdź”)
  const daleko = () => !!pole && (hero().x !== pole.x || hero().y !== pole.y);
  const tu = () => daleko() ? map().drops.filter(d => d.x === pole.x && d.y === pole.y) : I.dropsHere();

  /* ── co leży w worku ───────────────────────────────────────────── */
  const lepszy = it => gear(it) && !I.lockedLvl(it) && K.wynik(it) > .05;
  // Kolejność: lepsze od założonego, mikstury, jadło, materiały, reszta sprzętu. W tej kolejności też zabieramy,
  // więc gdy braknie miejsca, zostaje to, co najmniej warte.
  const ranga = it => (it.kind === 'quest' ? 0 : lepszy(it) ? 1 : { potion: 2, food: 3, mat: 4 }[it.kind] || 5);
  const uloz = l => l.sort((a, b) => ranga(a.item) - ranga(b.item) || (b.item.rarity || 0) - (a.item.rarity || 0) || K.wynik(b.item) - K.wynik(a.item));
  const lup = () => uloz(tu().filter(d => !d.dropped));
  const zostawione = () => uloz(tu().filter(d => d.dropped));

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
  const rozbiorka = it => { const p = window.Materialy66 && Materialy66.przepis(it); return p ? Object.entries(p[1]).map(([k, n]) => I.MAT[k][0].toLowerCase() + ' ×' + n).join(', ') : ''; };
  const zalozone = it => (gear(it) && !asMaster() ? S.p.eq[I.miejsce ? I.miejsce(it) : it.slot] : null);
  // Kratka jak w sakwie: obraz rzeczy, liczba sztuk, strzałka albo kłódka.
  function kratka(it, i) {
    const znak = !gear(it) || asMaster() ? '' : I.lockedLvl(it) ? `<span class="lk40 nie40" title="Od poziomu ${it.lvl}">${icon('lock')}<b>${it.lvl}</b></span>` : lepszy(it) ? '<i class="ar40 up" title="Lepszy">▲</i>' : K.wynik(it) < -.05 ? '<i class="ar40 down" title="Gorszy">▼</i>' : '';
    const zak = gear(it) && !asMaster() && I.lockedLvl(it);
    return `<button class="t40 r${it.rarity || 0}${wyb === it ? ' pk-wyb' : ''}${zak ? ' zak40' : ''}" data-rzecz="${i}" aria-pressed="${wyb === it}" aria-label="${esc(it.name)}${it.qty > 1 ? ', ' + it.qty + ' sztuk' : ''}${zak ? ', od poziomu ' + it.lvl : ''}">${C.itemSVG(it, gear(it) && it.slot === 'weapon' ? 'slot' : 'tile')}${it.qty > 1 ? `<b class="q40">×${it.qty}</b>` : ''}${znak}</button>`;
  }
  const kratki = (l, indeks) => `<div class="grid40">${l.map(it => kratka(it, indeks(it))).join('')}${'<span class="t40 free" aria-hidden="true"></span>'.repeat((6 - l.length % 6) % 6)}</div>`;
  // Karta dotkniętej rzeczy: ta sama co w Ekwipunku.
  function karta(it) {
    const cur = zalozone(it);
    const klucze = gear(it) ? I.STAT_ORDER.filter(k => (it.stats && it.stats[k]) || (cur && K.eff(cur)[k])) : [];
    return K.artykul(it, cur, cur ? 'Zamiast: ' + esc(cur.name) : gear(it) && !asMaster() ? 'To miejsce masz puste' : miejsce ? 'W sakwie' : 'Na ziemi', klucze, false);
  }
  function pojemniki() {
    const m = (l, u, c) => `<span class="${u >= c ? 'pelna' : ''}"><small>${l}</small><b>${u}/${c}</b><i style="--wk-p:${c ? Math.min(100, u / c * 100) : 100}%"></i></span>`;
    return `<div class="wk-poj" aria-label="Zajęte miejsce">${m('Sakwa', I.bagCount(), cap())}${m(I.horseNear() ? 'Juki' : 'Juki (daleko)', I.jukiUsed(), I.JUKI_SLOTS)}</div>`;
  }

  const przyciski = (d, i, pr) => {
    const it = d.item, up = lepszy(it) && !I.gearLock(it.slot), brak = !pr.ile;
    return `${up ? `<button class="b40 p" data-zaloz="${i}">Załóż</button>` : ''}<button class="b40${brak ? ' wk-brak' : up ? '' : ' p'}" data-wez="${i}">${brak ? 'Brak miejsca' : pr.ile < pr.q ? 'Weź ' + pr.ile : 'Weź'}</button>`;
  };

  /* ── Zrób miejsce: co zostawić z sakwy ─────────────────────────── */
  const zbedne = () => S.p.bag.filter(it => it.kind !== 'quest').sort((a, b) => ranga(b) - ranga(a) || K.wynik(a) - K.wynik(b));

  /* ── Szuflada ──────────────────────────────────────────────────── */
  let wsz = [];
  function otworz(blad) {
    const l = lup(), z = zostawione();
    wsz = [...l, ...z];
    for (const d of wsz) d.zajrzane = true; // v82: skrzynia na planszy zostaje otwarta
    if (!wsz.length) { miejsce = false; if (Card39.isOpen()) Card39.close(); return; }
    // Przycisk przy rzeczy pyta o nią samą, „Zabierz” o cały łup po kolei.
    const pr = new Map(wsz.map(d => [d, proba([d]).get(d)])), prL = proba(l), nie = l.filter(d => prL.get(d).ile < prL.get(d).q), cel = l.length ? l : z;
    const sl = {}; for (const d of l) for (const w in prL.get(d).gdzie) sl[w] = (sl[w] || 0) + 1;
    const info = daleko() ? `<p class="wk-info"><span>Łup leży dalej. Podejdź, żeby go zabrać.${fighting() ? ' Najpierw skończ walkę.' : ''}</span></p>` : !l.length ? '' : nie.length
      ? `<p class="wk-info zle">${zn('no')}<span>${/ [2-4]$/.test(' ' + nie.length % 10) && Math.floor(nie.length / 10) !== 1 ? 'Nie zmieszczą' : 'Nie zmieści'} się <b>${rzeczy(nie.length)}</b>.${I.horseNear() ? '' : ' Do juk za daleko.'}</span><button class="b40" data-a="miejsce">Zrób miejsce</button></p>`
      : `<p class="wk-info ok">${zn('ok')}<span>Wszystko się zmieści: ${Object.keys(DOKAD).filter(w => sl[w]).map(w => DOKAD[w]).join(', ')}.</span></p>`;
    const naglowek = window.Okno74.naglowek;
    const sakwa = zbedne(), lista = miejsce ? sakwa : wsz.map(d => d.item);
    if (!lista.includes(wyb)) wyb = lista[0] || null;
    const i = lista.indexOf(wyb), d = miejsce ? null : wsz[i];
    const tresc = miejsce
      ? `<p class="wk-info">Co zostawić na ziemi? Najsłabsze są na początku.</p>${kratki(sakwa, it => sakwa.indexOf(it))}`
      : (l.length ? kratki(l.map(x => x.item), it => lista.indexOf(it)) : '') + (z.length ? `<h4 class="wk-h">Zostawione wcześniej</h4>${kratki(z.map(x => x.item), it => lista.indexOf(it))}` : '');
    const akcje = !wyb ? '' : miejsce ? `<button class="b40 p" data-zostaw="${S.p.bag.indexOf(wyb)}">Zostaw na ziemi</button>`
      : `<button class="b40" data-karta="${i}">Więcej</button>${daleko() ? '' : przyciski(d, i, pr.get(d))}`;
    const opisKarty = !wyb ? '' : `<div class="wk-karta">${karta(wyb)}${miejsce && rozbiorka(wyb) ? `<small class="wk-wz">z rozbiórki: ${rozbiorka(wyb)}</small>` : ''}<div class="wk-p">${akcje}</div></div>`;
    const stopka = daleko() ? `<button class="b40" data-a="zamknij">Zamknij</button><button class="b40 p" data-a="idz"${fighting() ? ' disabled' : ''}>Podejdź</button>`
      : miejsce ? '<button class="b40 p" data-a="wroc">Gotowe</button>'
      : `<button class="b40" data-a="zamknij">Zostaw</button><button class="b40 p" data-a="all"${cel.some(x => pr.get(x).ile) ? '' : ' disabled'}>${l.length ? 'Zabierz ' + (nie.length ? 'co się zmieści' : 'wszystko') : 'Weź z powrotem'}</button>`;
    const box = Card39.show(`<div class="ok-gora" tabindex="-1">${naglowek('bag', miejsce ? 'Zrób miejsce' : 'Łup', miejsce ? '' : rzeczy(cel.length))}</div>${pojemniki()}<div class="wk-s">${tresc}${opisKarty}</div>${miejsce ? '' : info}<p class="pk-err" role="alert"${blad ? '' : ' hidden'}>${esc(blad || '')}</p><div class="wk-a">${stopka}</div>`, 'worek66 ok-ju');
    Card39.el.classList.add('wk-dol', 'ok74');
    box.querySelector('.ok-gora').focus();
    podepnij(box, l, z);
  }
  function podepnij(box, l, z) {
    const na = (sel, fn) => box.querySelectorAll(`[data-${sel}]`).forEach(b => b.onclick = () => fn(b.dataset[sel]));
    const po = m => { const y = box.querySelector('.wk-s').scrollTop; render(); otworz(m); const s = Card39.el.querySelector('.wk-s'); if (s) s.scrollTop = y; };
    na('wez', i => { const d = wsz[i]; if (box.querySelector(`[data-wez="${i}"]`).classList.contains('wk-brak')) { miejsce = true; return po(); } po(I.take(d)); });
    na('zaloz', i => po(I.wear(wsz[i].item, 'drop', wsz[i])));
    na('zostaw', i => po(I.discard(S.p.bag[i])));
    na('rzecz', i => { wyb = miejsce ? zbedne()[i] : wsz[i].item; po(); });
    na('karta', i => K.pelna(wsz[i].item, { from: daleko() ? 'none' : 'drop', drop: wsz[i], host: Card39.el, po: () => otworz() }));
    na('a', a => {
      if (a === 'miejsce' || a === 'wroc') { miejsce = a === 'miejsce'; return po(); }
      if (a === 'zamknij') return Card39.close();
      if (a === 'idz') { const cel = pole; Card39.close(); return Lupy82.idz(cel); }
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
  Card39.el.addEventListener('card39close', () => { miejsce = false; wyb = null; pole = null; K.zamknijPelna(); Card39.el.classList.remove('wk-dol', 'ok74'); });

  window.Worek66 = { otworz: cel => { if (Card39.isOpen()) Card39.close(); miejsce = false; pole = cel || null; otworz(); }, proba };
})();
