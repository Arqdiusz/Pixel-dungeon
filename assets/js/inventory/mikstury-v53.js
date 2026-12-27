/* mikstury-v53.js — pas z flaszkami (v53.0, ustalenia z 9.12.2026, design/OBOZ.md „Mikstury”).
 * Przy pasie są dwie stałe flaszki: życie i stamina. Trzecie miejsce (wywar od Marty albo mikstura mocy) od zbroi na tors
 * poziomu 2 (Items40.miejscaPasa). Pas nie jest rzeczą (v82). Przy słabszej zbroi wywar zostaje schowany, nie przepada.
 * v90 (decyzja Arka 26.12): mikstur życia i staminy nie ma już w sakwie ani jukach, są tylko flaszki.
 * Jakość flaszki (0 zwykła, 1 dobra, 2 mistrzowska) decyduje o liczbie łyków (3/4/5) i o tym, ile daje łyk.
 * Łyki: sen (odpoczynek od 6 h) napełnia do pełna, krótki obóz (2 h) dodaje 1, wygrana trudniejsza walka (3+ wrogów albo
 * ktoś bardzo silny) dodaje 1 do życia i do staminy. Łyk z pasa bez tury, najwyżej jeden na turę.
 * Wzmocnienie (Siła / Wytrwałość = maks. stamina / Skupienie = Parowanie): tylko w walce, jedno naraz, 3/4/5 tur.
 * Flaszki, wzmocnienia i opatrunki sprzedaje Marta (zielarka). Stan: S.p.pas53 (w prologu S.master.pas53, Dobromir ma własne flaszki) = { hp:{q,l}, sta:{q,l}, boost:{k,q,l}|null }.
 * Stare zapisy: mikstury życia i staminy z sakwy, juków i ziemi zamieniają się w monety. */
(() => {
  'use strict';
  const I = window.Items40;
  const LYKI = [3, 4, 5], GAIN = { hp: [12, 16, 22], sta: [14, 18, 25] };
  const POZIOM_DOBREJ = 3; // v90: jak przy broni, drugi poziom od 3. poziomu postaci; mistrzowskie dopiero w grodzie
  const MONETY_ZA_MIKSTURE = 4;
  const TURY = [3, 4, 5], BOOST = { str: [2, 3, 4], stam: [6, 9, 12], parry: [8, 12, 16] };
  const CENA = { flaszka: [0, 15, 35], boost: [20, 40, 70], opatrunek: 4 };
  const NAZWA = { moc: 'Mikstura mocy', hp: 'Flaszka życia', sta: 'Flaszka staminy', str: 'Wywar siły', stam: 'Wywar wytrwałości', parry: 'Wywar skupienia' };
  const JAK = { f: ['zwykła', 'dobra', 'mistrzowska'], m: ['zwykły', 'dobry', 'mistrzowski'] };
  const jak = (k, q) => (k === 'moc' ? 'jedna' : JAK[k === 'hp' || k === 'sta' ? 'f' : 'm'][q]);
  const KOL = { moc: '--moc89', hp: null, sta: null, str: '--mik-sila', stam: '--mik-wytrw', parry: '--mik-skup' };
  // Odmiana: 1 łyk, 2–4 łyki, 5+ łyków (tak samo tura/tury/tur).
  const odm = (n, a, b, c) => n === 1 ? a : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 10 || n % 100 >= 20) ? b : c;
  const lyk = n => n + ' ' + odm(n, 'łyk', 'łyki', 'łyków'), tur = n => n + ' ' + odm(n, 'turę', 'tury', 'tur');
  const OPIS = k => k === 'str' ? 'Siła' : k === 'stam' ? 'maks. staminy' : 'Parowania';

  /* ── Stan ──────────────────────────────────────────────────────── */
  const maxL = (k, q) => (k === 'hp' || k === 'sta' ? LYKI[q] : 1);
  function P() {
    const p = hero();
    if (!p.pas53) { const q = p === S.p ? 0 : 1; p.pas53 = { hp: { q, l: maxL('hp', q) }, sta: { q, l: maxL('sta', q) }, boost: null }; } // Dobromir ma dobre flaszki
    return p.pas53;
  }
  const jestTrzecia = () => I.miejscaPasa(hero().eq.armor).flaszki > 2;
  const sloty = () => { const z = P(), o = [['hp', z.hp], ['sta', z.sta]]; if (z.moc && z.moc.l && jestTrzecia() && !z.boost) o.push(['moc', z.moc]); // v89: mikstura mocy tylko na trzecim miejscu (zbroja na tors od poziomu 2), +1 Moc
    if (z.boost && jestTrzecia()) o.push([z.boost.k, z.boost]); return o; };
  const lykow = () => sloty().reduce((n, [, f]) => n + f.l, 0);
  const wzm = (a = hero()) => (a.effects || []).find(e => e.boost53 && e.turns > 0);
  function napelnij(pelne) {
    const z = P();
    for (const [k, f] of [['hp', z.hp], ['sta', z.sta], ...(z.boost ? [[z.boost.k, z.boost]] : [])]) {
      const m = maxL(k, f.q); f.l = pelne ? m : Math.min(m, f.l + 1);
    }
  }
  const przytnij = () => { for (const [k, f] of sloty()) f.l = Math.min(f.l, maxL(k, f.q)); };

  /* ── Picie z pasa ──────────────────────────────────────────────── */
  function pij(k) {
    if (!active() || busy || tutorialLock()) return 'Teraz nie możesz.';
    if (k === 'moc') return pijMoc();
    const z = P(), boost = !(k === 'hp' || k === 'sta'), f = boost ? (jestTrzecia() && z.boost && z.boost.k === k ? z.boost : null) : z[k];
    if (!f || f.l <= 0) return 'Flaszka jest pusta. Napełni ją sen w obozie albo trudniejsza wygrana walka.';
    const a = hero(), fight = fighting();
    if (fight && S.combat.lyk53 === S.combat.round) return 'W tej turze już piłeś. Jeden łyk z pasa na turę.';
    if (boost) {
      if (!fight) return 'Wzmocnienie działa tylko w walce.';
      if (wzm(a)) return 'Jedno wzmocnienie już działa.';
    } else if (a[k] >= total(k, a)) return 'Zasób pełny, łyk zostaje we flaszce.';
    const before = fight ? snapshot() : null;
    let txt;
    if (boost) {
      const v = BOOST[k][f.q], st = k === 'str' ? { str: v } : k === 'stam' ? { sta: v } : { parry: v };
      a.effects = (a.effects || []).filter(e => !e.boost53);
      a.effects.push({ name: NAZWA[k], stats: st, turns: TURY[f.q], boost53: true });
      if (k === 'stam') a.sta = Math.min(total('sta', a), a.sta + v);
      txt = NAZWA[k] + ': +' + v + (k === 'parry' ? '%' : '') + ' ' + OPIS(k) + ' na ' + tur(TURY[f.q]) + '.';
    } else {
      const old = a[k]; a[k] = Math.min(total(k, a), a[k] + GAIN[k][f.q]);
      txt = NAZWA[k] + ': +' + (a[k] - old) + '.';
    }
    f.l--;
    if (fight) { S.combat.lyk53 = S.combat.round; txt += ' Łyk z pasa nie kosztuje tury.'; }
    log(txt + ' We flaszce: ' + lyk(f.l) + '.', 'heal');
    if (fight) record({ kind: 'potion', from: { x: a.x, y: a.y }, targets: [{ x: a.x, y: a.y }], value: 0, resource: boost ? 'sta' : k }, before);
    save(); if (fight) playTimeline(render); else render();
    return '';
  }

  // v89: mikstura mocy na trzecim miejscu przy pasie (od zbroi na tors poziomu 2): oddaje 1 punkt Mocy (samouczek-v89.js), sen jej nie napełnia.
  function pijMoc() {
    if (!active() || busy || tutorialLock()) return 'Teraz nie możesz.';
    const z = P(), a = hero(), fight = fighting(), mx = window.Samouczek89 ? Samouczek89.mocMax(a) : 1;
    if (!z.moc || z.moc.l <= 0) return 'Mikstura mocy wypita. Następną kupisz u Marty.';
    if (fight && S.combat.lyk53 === S.combat.round) return 'W tej turze już piłeś. Jeden łyk z pasa na turę.';
    if ((a.moc || 0) >= mx) return 'Moc pełna, mikstura zostaje przy pasie.';
    a.moc = Math.min(mx, (a.moc || 0) + 1);
    z.moc.l = 0;
    if (fight) S.combat.lyk53 = S.combat.round;
    log('Mikstura mocy: +1 Moc (' + a.moc + '/' + mx + ').' + (fight ? ' Łyk z pasa nie kosztuje tury.' : ''), 'heal');
    save(); render();
    return '';
  }

  /* ── Items40: pas zamiast listy mikstur ────────────────────────── */
  const _drink = I.drink;
  I.drink = function (src, j) { if (src === 'belt') return pij(j); return _drink(src, j); };
  const _addPotion = I.addPotion;
  I.addPotion = function (k, qty = 1) {
    // Łupy nie trafiają już do pasa: tymczasowo „pełny” pas, potem zwykłe wkładanie do sakwy i juk.
    const keep = S.p.belt; S.p.belt = { length: Infinity, push() {}, pop() {} };
    try { return _addPotion(k, qty); } finally { S.p.belt = keep; }
  };
  // „Do pasa” poza walką: mikstura z sakwy lub juk dolewa jeden łyk do flaszki tego samego rodzaju.
  I.toBelt = function (n, src = 'bag') {
    if (fighting()) return 'Flaszkę dolejesz poza walką.';
    if (src === 'juki') { const w = I.jukiAccess(); if (w) return w; }
    const list = src === 'juki' ? I.jukiList() : S.p.bag, it = list[n];
    if (!it || it.kind !== 'potion') return 'Tylko mikstury.';
    if (it.potion === 'power') { const z = P(); if (!jestTrzecia()) return 'Trzecie miejsce przy pasie da zbroja na tors poziomu 2. Na razie miksturę mocy pijesz z sakwy (za turę).'; if (z.boost) return 'Trzecie miejsce przy pasie zajmuje wywar.'; if (z.moc && z.moc.l) return 'Przy pasie jest już mikstura mocy.'; z.moc = { q: 0, l: 1 }; if (--it.qty <= 0) list.splice(n, 1); log('Mikstura mocy przy pasie.', 'heal'); save(); return ''; }
    if (it.potion !== 'hp' && it.potion !== 'sta') return 'Tylko mikstury.';
    const f = P()[it.potion];
    if (f.l >= maxL(it.potion, f.q)) return NAZWA[it.potion] + ' jest pełna.';
    f.l++; if (--it.qty <= 0) list.splice(n, 1);
    log('Dolewasz miksturę do flaszki. ' + NAZWA[it.potion] + ': ' + f.l + ' z ' + lyk(maxL(it.potion, f.q)) + '.', 'heal');
    save(); return '';
  };
  I.fromBelt = () => 'Flaszki zostają w pasie.';

  /* ── Parowanie z efektów (Wywar skupienia) ─────────────────────── */
  const _parryItems = parryItems;
  parryItems = function (a = hero()) { return [..._parryItems(a), ...effects('parry', a)]; };

  /* ── Odpoczynek: łyki wracają ──────────────────────────────────── */
  // Od 6 h snu flaszki pełne, krócej +1 łyk. Drzemka (opcje.bezLyku) nie dolewa nic.
  // forceFullRecovery(godziny): „do pełna” z obozu podaje godziny; bez nich (np. noc u Jagny) pełne.
  const _recover = recoverHours;
  recoverHours = function (hours, opcje) { const g = _recover(hours); try { if (S && S.p && hours > 0 && !(opcje && opcje.bezLyku) && !asMaster()) napelnij(hours >= 6); } catch (e) { console.warn('[mikstury53]', e); } return g; };
  const _full = forceFullRecovery;
  forceFullRecovery = function (hours) { const g = _full(); try { if (S && S.p && !asMaster()) napelnij(hours === undefined || hours >= 6); } catch (e) { console.warn('[mikstury53]', e); } return g; };

  /* ── Wygląd: flaszka, pas w Ekwipunku, dymek w walce ───────────── */
  const esc = s => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  function ikona(k) {
    const svg = window.Chars39 ? Chars39.potionSVG(k === 'sta' ? 'sta' : 'hp') : '';
    return KOL[k] ? svg.replace(/fill="#c0473b"/, 'fill="' + Kolor(KOL[k]) + '"') : svg;
  }
  const dzialanie = (k, q) => k === 'moc' ? '+1 Mocy' : k === 'hp' ? '+' + GAIN.hp[q] + ' życia' : k === 'sta' ? '+' + GAIN.sta[q] + ' staminy' : '+' + BOOST[k][q] + (k === 'parry' ? '%' : '') + ' ' + OPIS(k) + ', ' + tur(TURY[q]);
  function przyciski(walka) {
    return sloty().map(([k, f]) => {
      const m = maxL(k, f.q), boost = !(k === 'hp' || k === 'sta' || k === 'moc');
      const off = f.l <= 0 || (boost && (!walka || wzm())) || (walka && S.combat.lyk53 === S.combat.round);
      return `<button data-k="${k}"${off ? ' disabled' : ''} aria-label="Wypij: ${esc(NAZWA[k])}, ${f.l} z ${lyk(m)}"><span class="flask39" style="width:34px;height:36px">${ikona(k)}</span><b>${dzialanie(k, f.q)}</b><small>${esc(NAZWA[k])} (${jak(k, f.q)}) · ${f.l}/${m}</small></button>`;
    }).join('');
  }
  const podpowiedz = () => 'Łyk z pasa w walce nie kosztuje tury, najwyżej jeden na turę. Sen w obozie napełnia flaszki. Krótki obóz i trudniejsza wygrana walka dodają po łyku. ' + (!jestTrzecia() ? 'Trzecia flaszka, na wywar wzmacniający, zmieści się przy zbroi na tors od poziomu 2.' : P().boost ? 'Wzmocnienie działa tylko w walce, jedno naraz.' : 'Miejsce na wzmocnienie jest puste: wywary sprzedaje Marta.') + ' Miksturą z sakwy dolejesz łyk poza walką („Do pasa”).';
  // v61.1: sekcja „Przy pasie” w Ekwipunku: flaszki | talizmany; miejsca zamknięte mają kłódkę i poziom zbroi. Dotknięcie flaszki otwiera kartę z „Wypij”.
  const PODPIS = { moc: 'Moc', hp: 'Życie', sta: 'Stamina', str: 'Siła', stam: 'Wytrwał.', parry: 'Skupienie' };
  function kartaFlaszki(k) {
    const f = k ? sloty().find(([n]) => n === k)[1] : null, m = f && maxL(k, f.q);
    const box = Card39.show((f ? `<div class="ic40Head"><div class="ic40Icon">${ikona(k)}</div><div class="ic40Name"><span class="c39Kicker">Flaszka przy pasie</span><h3 class="c39Title">${esc(NAZWA[k])}</h3><p class="c39Sub">${jak(k, f.q)} · ${f.l} z ${lyk(m)}</p></div></div><div class="chips40"><span class="ch40">${dzialanie(k, f.q)}</span></div>`
      : '<span class="c39Kicker">Puste miejsce</span><h3 class="c39Title">Wzmocnienie</h3>') +
      `<p class="desc40">${podpowiedz()}</p><p class="err40" role="alert" hidden></p>${f ? '<div class="acts40"><button class="b40 p">Wypij łyk</button></div>' : ''}`, 'item40');
    const b = box.querySelector('.b40'); if (!b) return;
    b.onclick = () => {
      const why = pij(k), err = box.querySelector('.err40');
      if (why) { err.textContent = why; err.hidden = false; return; }
      Card39.close(); if ($('dialog').open) panel('gear');
    };
  }
  // Od którego poziomu zbroi jest miejsce na n-ty talizman (n = 1–3) i na trzecią flaszkę (n = 0).
  const odPoziomu = n => n === 3 ? 3 : 2;
  const brak = n => n ? `Zbroja na tors poziomu ${odPoziomu(n)} da miejsce na ${n === 3 ? 'trzeci' : 'drugi'} talizman.` : 'Zbroja na tors poziomu 2 da miejsce na trzecią flaszkę, na wywar wzmacniający.';
  function kartaZamka(n) {
    const wywar = !n && P().boost;
    Card39.show(`<span class="c39Kicker">Zamknięte miejsce</span><h3 class="c39Title">${n ? 'Talizman' : 'Wzmocnienie'}</h3><p class="desc40">${brak(n)}${wywar ? ` ${esc(NAZWA[wywar.k])} czeka schowany.` : ''}</p>`, 'item40');
  }
  function pokazPas(sec, ramka) {
    const m = sloty().reduce((n, [k, f]) => n + maxL(k, f.q), 0);
    const flaszka = ([k, f]) => `<div class="sw61"><button class="fr40 fl61" data-flaszka="${k}" style="--r:var(--rar${f.q})" aria-label="${esc(NAZWA[k])}, ${f.l} z ${lyk(maxL(k, f.q))}">${ikona(k)}<b class="bd40">${f.l}/${maxL(k, f.q)}</b></button><span>${PODPIS[k]}</span></div>`;
    const puste = '<div class="sw61"><button class="fr40 empty" data-flaszka="" aria-label="Wzmocnienie: pusto"></button><span>Fiolka</span></div>';
    const zamek = n => `<button class="fr40 empty zam82" data-zamek="${n}" aria-label="${n ? 'Talizman' : 'Wzmocnienie'}: zamknięte, potrzebna zbroja poziomu ${odPoziomu(n)}">${icon('lock')}<small>tors ${odPoziomu(n)}</small></button>`;
    const l = sloty().map(flaszka);
    if (!jestTrzecia()) l.push(`<div class="sw61">${zamek(0)}<span>Fiolka</span></div>`);
    else if (l.length < 3) l.push(puste);
    const eq = hero().eq, talizman = (k, i) => I.czynne(k, eq) ? ramka(k) : eq[k] ? `<div class="niecz82">${ramka(k)}</div>` : `<div class="sw61">${zamek(i + 1)}</div>`;
    sec.innerHTML = `${Okno74.naglowek('belt', 'Przy pasie', lykow() + ' / ' + lyk(m))}<div class="pas61">${l.join('')}<i class="sep61"></i><div class="tal61"><div>${I.TALIZMANY.map(talizman).join('')}</div><span>Talizmany</span></div></div>`;
    sec.querySelectorAll('[data-zamek]').forEach(b => b.onclick = () => kartaZamka(+b.dataset.zamek));
    sec.querySelectorAll('[data-flaszka]').forEach(b => b.onclick = () => kartaFlaszki(b.dataset.flaszka));
  }
  window.Pas53 = { pokaz: pokazPas, brak };

  function dymek() {
    const pop = document.getElementById('pot39'); if (!pop) return;
    if (!pop.hidden) { pop.hidden = true; return; }
    if (!lykow()) return;
    pop.innerHTML = `<div class="pot39Head"><b>Pas · ${lyk(lykow())}</b><span>stuknij, aby wypić${fighting() ? ' · bez tury, jeden łyk na turę' : ''}</span></div><div class="pot39List">${przyciski(fighting())}</div>`;
    pop.querySelectorAll('button[data-k]').forEach(b => b.onclick = () => { pop.hidden = true; const why = pij(b.dataset.k); if (why) log(why, 'miss'); render(); });
    const anchor = document.querySelector('#act39 .pot39'), hud = $('hud');
    pop.hidden = false;
    if (anchor && hud) {
      const r = anchor.getBoundingClientRect(), hr = hud.getBoundingClientRect();
      pop.style.left = (hr.left + 12) + 'px'; pop.style.width = (hr.width - 24) + 'px';
      pop.style.bottom = (innerHeight - r.top + 12) + 'px';
      pop.style.setProperty('--ax', (r.left + r.width / 2 - hr.left - 12) + 'px');
    }
  }
  function przyciskPotow() {
    const b = document.querySelector('#act39 .pot39'); if (!b) return;
    const n = lykow(), badge = b.querySelector('.badge39');
    if (badge) badge.textContent = n;
    b.disabled = !n; b.setAttribute('aria-label', 'Pas: ' + lyk(n));
    b.dataset.help = 'Pas\nFlaszki w pasie. Stuknij, aby wybrać i wypić.\nW walce łyk nie kosztuje tury, najwyżej jeden na turę. Sen w obozie napełnia flaszki, trudniejsza walka dolewa łyk.';
    b.onclick = dymek;
  }

  /* ── Render: migracja, koniec walki, przycisk pasa ─────────────── */
  function migruj() {
    const p = S.p; if (p.pas53) return;
    const stare = Array.isArray(p.belt) ? p.belt.splice(0) : [];
    P();
    for (const k of stare) if (k === 'hp' || k === 'sta') S.p.gold += MONETY_ZA_MIKSTURE; else I.addPotion(k, 1);
    if (stare.length) log('Pas ma teraz stałe flaszki życia i staminy.', 'info');
    save();
  }
  // v90: mikstury życia i staminy znikają z sakwy, juków i ziemi; za każdą z sakwy lub juków wpadają monety.
  const stara = (i) => !!i && i.kind === 'potion' && (i.potion === 'hp' || i.potion === 'sta');
  function wyprzedaj() {
    let n = 0;
    for (const list of [S.p.bag, S.p.juki, S.master && S.master.bag]) {
      for (let j = (list || []).length - 1; j >= 0; j--) if (stara(list[j])) { n += list[j].qty || 1; list.splice(j, 1); }
    }
    for (const m of Object.values(S.maps || {})) for (const d of m.drops || []) if (stara(d.item)) d.item = { kind: 'gold', name: 'Monety', qty: MONETY_ZA_MIKSTURE * (d.item.qty || 1) };
    if (!n) return;
    S.p.gold += MONETY_ZA_MIKSTURE * n;
    log('Życie i staminę leczą teraz tylko flaszki przy pasie. Za stare mikstury masz ' + MONETY_ZA_MIKSTURE * n + ' monet.', 'info');
    save();
  }

  // Trudniejsza walka: 3 i więcej wrogów naraz albo ktoś z dużym zapasem życia (Brunon, Basior, herszt, niedźwiedź).
  function nagrodaZaWalke() {
    const c = S.combat; if (!c) return;
    if (c.active) {
      const wrogowie = map().enemies.filter((e) => c.ids.includes(e.id));
      if (c.ids.length >= 3 || wrogowie.some((e) => e.max >= 28)) c.trudna90 = true;
      return;
    }
    if (!c.trudna90 || c.lyk90 || hero().hp <= 0 || (S.scene && S.scene.kind === 'farewell')) return;
    if (map().enemies.some((e) => c.ids.includes(e.id))) return; // ucieczka albo przeciwnik przeżył
    c.lyk90 = true;
    const z = P(), dolane = ['hp', 'sta'].filter((k) => z[k].l < maxL(k, z[k].q));
    for (const k of dolane) z[k].l++;
    if (dolane.length) { log('Po ciężkiej walce dolewasz po łyku do flaszek.', 'heal'); save(); }
  }

  Hooks.wrap('render', function (_render, ...__a) {
    try {
      if (S && S.p && !asMaster()) {
        if (!S.p.pas53) migruj();
        wyprzedaj();
        if (S.p.belt && S.p.belt.length) S.p.belt.length = 0;
        przytnij();
        if (!fighting() && (S.p.effects || []).some(e => e.boost53)) S.p.effects = S.p.effects.filter(e => !e.boost53);
      }
    } catch (e) { console.warn('[mikstury53]', e); }
    try { if (S && S.p) nagrodaZaWalke(); } catch (e) { console.warn('[mikstury53]', e); }
    const out = _render.apply(this, __a);
    try { if (S && S.p) przyciskPotow(); } catch (e) { console.warn('[mikstury53]', e); }
    return out;
  });

  /* ── Marta: flaszki i wywary ───────────────────────────────────── */
  const MARTA = 'Marta, zielarka';
  let typM = 9;   // portret: typ postaci Marty z mapy (ustawiany przy rozmowie)
  const zaplac = n => { if (S.p.gold < n) return false; S.p.gold -= n; return true; };
  function sklep() {
    const d = open(MARTA); const z = P();
    say(d, MARTA, typM, 'Flaszki z dobrego szkła, a w środku moje wywary. Starą flaszkę zostawisz u mnie, umyję ją dla kogoś innego.');
    const o = [];
    for (const k of ['hp', 'sta']) for (const q of [1]) if (z[k].q < q) o.push({ text: NAZWA[k] + ' (' + jak(k, q) + ').', meta: (S.p.level < POZIOM_DOBREJ ? 'Od ' + POZIOM_DOBREJ + '. poziomu postaci. ' : '') + 'Koszt: ' + CENA.flaszka[q] + ' monet. ' + lyk(maxL(k, q)) + ' po ' + dzialanie(k, q) + '.', disabled: S.p.level < POZIOM_DOBREJ || S.p.gold < CENA.flaszka[q], fn: () => kup(k, q) });
    const miejsce = gdzieOpatrunek(), mam = [...S.p.bag, ...(S.p.juki || [])].filter((x) => x.kind === 'opatrunek').length;
    o.push({ text: 'Opatrunek.', meta: miejsce ? 'Koszt: ' + CENA.opatrunek + ' monety. Zatrzymuje krwawienie. Masz: ' + mam + '.' : 'Nie masz na niego miejsca w sakwie.', disabled: !miejsce || S.p.gold < CENA.opatrunek, fn: kupOpatrunek });
    o.push({ text: 'Wywary wzmacniające.', meta: jestTrzecia() ? 'Siła, wytrwałość albo skupienie, tylko w walce.' : brak(0), disabled: !jestTrzecia(), fn: wywary });
    o.push({ text: 'Wrócę później.', fn: closeDialog });
    choices(d, o);
  }
  // Najpierw sakwa (sięgniesz do niej w walce pieszo), potem juki, gdy koń stoi obok.
  function gdzieOpatrunek() {
    const I = window.Items40, it = Prolog60.opatrunek();
    return I.room('bag', it) ? 'bag' : I.horseNear() && I.room('juki', it) ? 'juki' : null;
  }
  function kupOpatrunek() {
    const w = gdzieOpatrunek();
    if (!w || !zaplac(CENA.opatrunek)) return;
    Items40.put(w, Prolog60.opatrunek());
    log('Kupujesz u Marty opatrunek' + (w === 'juki' ? ' (do juków)' : '') + '. −' + CENA.opatrunek + ' monety.', 'heal');
    save(); render(); sklep();
  }
  function wywary() {
    const d = open(MARTA);
    say(d, MARTA, typM, 'Wywar pije się w walce, nie przed nią. Działa krótko, więc nie marnuj go na byle wilka. Przy pasie zmieści się jeden.');
    const o = [];
    for (const k of ['str', 'stam', 'parry']) for (const q of [0, 1, 2]) o.push({ text: NAZWA[k] + ' (' + jak(k, q) + ').', meta: 'Koszt: ' + CENA.boost[q] + ' monet. ' + dzialanie(k, q) + '.', disabled: S.p.gold < CENA.boost[q], fn: () => kup(k, q) });
    o.push({ text: 'Wrócę później.', fn: closeDialog });
    choices(d, o);
  }
  function kup(k, q) {
    const boost = !(k === 'hp' || k === 'sta'), c = boost ? CENA.boost[q] : CENA.flaszka[q];
    if (!zaplac(c)) return;
    const z = P(), f = { q, l: maxL(k, q) };
    if (boost) { const stary = z.boost; z.boost = { k, ...f }; log('Kupujesz u Marty: ' + NAZWA[k] + ' (' + jak(k, q) + '). −' + c + ' monet.' + (stary ? ' Poprzedni wywar zostaje u niej.' : ''), 'heal'); }
    else { z[k] = f; log('Kupujesz u Marty: ' + NAZWA[k] + ' (' + jak(k, q) + '), pełna. −' + c + ' monet.', 'heal'); }
    save(); closeDialog(); render();
  }
  const _talk = talk;
  talk = function (n = null) {
    if (!S || !canAct() || tutorialLock() || fighting() || (n && !n.id) || !map().v41) return _talk(n);
    const a = hero(), who = n && n.id ? n : map().npcs.find(x => Math.abs(x.x - a.x) + Math.abs(x.y - a.y) <= 1);
    if (!who || who.id !== 'c0' || Math.abs(who.x - a.x) + Math.abs(who.y - a.y) > 1) return _talk(n);
    typM = who.type;
    const extra = [{ text: 'Flaszki, wywary i opatrunki.', meta: 'Lepsze flaszki do pasa, wywary wzmacniające i płótno na rany.', fn: sklep }];
    const off = Hooks.wrap('choices', function (next, d, opts) { off(); return next(d, [...extra, ...opts]); });
    try { return _talk(n || who); } finally { off(); }
  };

  window.Mikstury53 = { ikona, P, jestTrzecia, pij, lykow, maxL, napelnij, sklep, kup, kupOpatrunek, wzm, LYKI, GAIN, BOOST, TURY, CENA, NAZWA };
})();
