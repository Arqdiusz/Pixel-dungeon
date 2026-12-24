/* oboz-v70.js — okno Obóz (v70.0). Projekt: design/oboz-v70/, zasady: design/OBOZ.md.
 *
 * Trzy zakładki: Odpoczynek (oś nocy z ryzykiem godzina po godzinie, cztery tryby, podgląd skutków),
 * Gotowanie (potrawy, składniki, bonus „teraz działa → po zjedzeniu”, spiżarnia, przejedzenie), Chaber (pasza).
 * Układ: zakładki i pasek zasobów stoją u góry, treść się przewija, na dole jeden główny przycisk.
 * Po spokojnym odpoczynku pokazuje się podsumowanie (view 'campEnd').
 *
 * Tu jest tylko wygląd. Liczą: previewRest (oboz-v57), restAtCamp i campRisk (world-1), Meals44 (meals-v44),
 * Chaber69 (chaber-v69).
 * Pamięć między obozami: S.p.camp.tryb (ostatni odpoczynek), S.meals.ost (ostatnia potrawa).
 */
(() => {
  'use strict';
  const M = window.Meals44, I = window.Items40, C = window.Chars39;
  const TRYBY = { drzemka: 'Drzemka', postoj: 'Postój', nocleg: 'Nocleg', pelna: 'Do pełna' };
  const KARTA = ['gulasz', 'grzybowa', 'rosol', 'kompot', 'strawa', 'roast', 'dshroom'];
  const SKL = ['meat', 'veggie', 'mushroom', 'fruit'];
  const ING = {
    meat: ['Mięso', ['mięso', 'mięsa', 'mięs'], 'poluj w lesie albo na wilki'],
    veggie: ['Warzywa', ['warzywo', 'warzywa', 'warzyw'], 'ogródki we wsi i łąki'],
    mushroom: ['Grzyby', ['grzyb', 'grzyby', 'grzybów'], 'rosną w lesie'],
    fruit: ['Owoce', ['owoc', 'owoce', 'owoców'], 'jabłonie i krzaki jagód'],
  };
  const KROTKO = { gulasz: '+2 Siły', grzybowa: '+20% STA', rosol: 'STA w walce', kompot: 'od trucizn', strawa: 'samo życie', roast: '+1 Siły', dshroom: '+10% STA' };
  const DUZE = { gulasz: '+2 Siły', grzybowa: '+20% staminy', rosol: '+1 STA co 2. turę', kompot: 'Trucizny nie szkodzą', strawa: '+20% życia', roast: '+1 Siły', dshroom: '+10% staminy' };
  const KARA = ['', '', '', 'w walce odnawiasz 2 STA mniej na turę', 'w walce odnawiasz 3 STA mniej na turę, a maksimum staminy spada o 25%', 'w walce stamina się nie odnawia, a jej maksimum spada o połowę'];
  const UCZY = { herb: 'Marta', hunter: 'Bartosz' };

  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const odm = (n, f) => (n === 1 ? f[0] : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? f[1] : f[2]);
  const monet = (n) => n + ' ' + odm(n, ['moneta', 'monety', 'monet']);
  const zegar = (m) => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const pct = (v) => String(Math.round(v * 10) / 10).replace('.', ',') + '%';
  const kara = (n) => KARA[Math.min(5, n)];
  const mam = (k) => I.countFood(k);
  const porcje = (id) => (id === 'roast' ? mam('roast') + mam('ration') : id === 'dshroom' ? mam('dshroom') : 0);
  const moznaGotowac = (id) => !M.cookWhy(id);

  let zakladka = 'o', danie = null, ile = 1, tryb = null, kom = 0;

  /* ── Rysunki ───────────────────────────────────────────────────── */
  const ramka = (w) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="2 2 44 44" aria-hidden="true"><g fill="none" stroke="var(--pg-atrament)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round">${w}</g></svg>`;
  const misa = (zupa, k) => ramka(
    (k ? `<g transform="translate(12 1) scale(.5)">${C.MISC[k]}</g>` : '<path d="M17 17c-3-4 3-5 0-10M25 16c-3-4 3-5 0-10M33 17c-3-4 3-5 0-10" stroke-width="1.6"/>') +
    `<ellipse cx="24" cy="25" rx="18" ry="5" fill="var(--ob-${zupa})"/><path d="M6 25c0 10 6 17 18 17s18-7 18-17c-3 4-9 5-18 5S9 29 6 25z" fill="var(--pg-drewno)"/><path d="M17 42h14" stroke-width="3"/>`);
  const ikona = (id) => ({
    gulasz: () => misa('gulasz', 'meat'), grzybowa: () => misa('grzybowa', 'mushroom'), rosol: () => misa('rosol', 'veggie'),
    kompot: () => misa('kompot', 'fruit'), strawa: () => misa('strawa'),
  }[id] || (() => C.miscSVG(id)))();

  // Mały obrazek obozu: niebo z pory dnia, za plecami las, wieś, młyn albo pole.
  function scena(min) {
    const p = phaseAt(min), noc = p === 'Noc', ogien = noc || p === 'Wieczór';
    const r = (x, y, w, h, c) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(--${c})"/>`;
    const niebo = { Poranek: 'ob-ranek', Dzień: 'ob-dzien', Wieczór: 'ob-wieczor', Noc: 'ob-noc' }[p];
    const swiatlo = noc ? r(80, 4, 5, 5, 'ob-ksiezyc') + r(82, 4, 3, 3, 'ob-noc') + r(20, 6, 1, 1, 'ob-ksiezyc') + r(60, 3, 1, 1, 'ob-ksiezyc') + r(34, 9, 1, 1, 'ob-ksiezyc')
      : p === 'Wieczór' ? r(78, 12, 7, 5, 'ob-slonce') : r(78, 4, 6, 6, 'ob-slonce');
    const drzewa = (xs) => xs.map((x) => r(x + 2, 17, 2, 5, 'pg-drewno3') + r(x, 9, 6, 9, 'ob-las') + r(x + 1, 7, 4, 3, 'ob-las')).join('');
    const chata = (x, y, w, h) => r(x, y, w, h, 'pg-drewno') + r(x - 1, y - 3, w + 2, 4, 'ob-dach');
    const tlo = S.map === 'forest' ? drzewa([4, 12, 64, 72, 86])
      : S.map === 'village' ? chata(66, 12, 16, 10) + r(72, 16, 3, 6, 'pg-drewno3') + chata(8, 14, 10, 8)
      : S.map === 'mill' ? r(70, 6, 3, 16, 'pg-drewno') + `<g fill="var(--pg-plotno)"><rect x="62" y="8" width="18" height="2" transform="rotate(30 71 9)"/><rect x="62" y="8" width="18" height="2" transform="rotate(-40 71 9)"/></g>`
      : drzewa([6, 84]);
    const plomien = ogien ? '<ellipse cx="48" cy="23" rx="16" ry="5" fill="var(--ob-slonce)" opacity=".25"/>' + r(46, 17, 4, 5, 'ob-ogien') + r(47, 15, 2, 3, 'ob-slonce') + r(45, 19, 6, 3, 'ob-ogien') : r(48, 16, 1, 3, 'ob-dym');
    return `<svg viewBox="0 0 96 28" preserveAspectRatio="xMidYMid slice" shape-rendering="crispEdges" aria-hidden="true">${r(0, 0, 96, 28, niebo)}${swiatlo}${tlo}${r(0, 21, 96, 7, 'ob-ziemia')}
      <path d="M22 22L30 12L38 22Z" fill="var(--pg-plotno)"/><path d="M29 22L30 15L31 22Z" fill="var(--pg-drewno3)"/>
      ${r(44, 21, 8, 1, 'pg-drewno3')}${r(43, 22, 2, 1, 'ob-dym')}${r(51, 22, 2, 1, 'ob-dym')}${plomien}
      ${r(58, 16, 9, 4, 'pg-drewno')}${r(66, 13, 3, 4, 'pg-drewno')}${r(58, 20, 1, 2, 'pg-drewno3')}${r(65, 20, 1, 2, 'pg-drewno3')}${r(68, 12, 1, 2, 'pg-drewno3')}</svg>`;
  }

  /* ── Wspólne klocki ────────────────────────────────────────────── */
  // Pasek zasobów; `po` = wartości po odpoczynku albo posiłku.
  function pasek(po = {}) {
    const a = S.p, h = a.horse;
    const c = (nazwa, v, max, do_, kol) => {
      const b = do_ == null ? v : do_, w = (x) => (max > 0 ? Math.max(0, Math.min(100, (x / max) * 100)) : 0);
      return `<span style="--c:var(${kol});--a:${w(Math.min(v, b))}%;--b:${w(b)}%"><small>${nazwa}</small><b>${b !== v ? `${Math.round(v)} → <em class="${b > v ? 'dobrze' : 'zle'}">${Math.round(b)}</em>` : `${Math.round(v)}/${max}`}</b><i></i></span>`;
    };
    return c('Życie', a.hp, total('hp', a), po.hp, '--hp') + c('Stamina', a.sta, total('sta', a), po.sta, '--sta') +
      (total('power', a) > 0 ? c('Moc', a.power, total('power', a), po.power, '--blue') : '') + c('Chaber', h.power, h.maxPower, po.chaber, '--horse');
  }
  // Przejedzenie pokazujemy dopiero, gdy już jest albo gdy grozi po posiłku.
  function sytosc(po) {
    const m = M.ms(), n = Math.max(m.sat, po);
    if (n < 3) return '';
    const teraz = m.sat >= 3, wiecej = po > m.sat, za = Math.max(1, Math.ceil((m.satAt + 720 - S.minutes) / 60));
    const kratki = [1, 2, 3, 4, 5].map((i) => `<i class="${i <= m.sat ? 'jest' : i <= po ? 'dojdzie' : ''}${i >= 3 ? ' zla' : ''}"></i>`).join('');
    return `<div class="syt"><div><b>${teraz ? 'Jesteś przejedzony' : 'Uwaga, przejesz się'}</b><span class="pips" role="img" aria-label="Sytość ${m.sat} z 5${wiecej ? ', po zjedzeniu ' + Math.min(5, po) : ''}">${kratki}</span></div>
      <p>${wiecej ? `Po tym posiłku ${kara(po)}.` : `Teraz ${kara(m.sat)}.`}${m.sat ? ` Sytość spadnie o 1 za ${za} godz.` : ''}</p></div>`;
  }
  const przeszkoda = () => (S.campSession ? '' : fighting() ? 'Nie w trakcie walki.' : !S.prologue.done ? 'Obóz rozbijesz dopiero po prologu.' : '');

  /* ── Zakładka Odpoczynek ───────────────────────────────────────── */
  const RYZ = (v) => (v < 3 ? 'dobrze' : v <= 8 ? 'srednio' : 'zle');
  function podglady() {
    const p = {};
    for (const k in TRYBY) p[k] = previewRest(k);
    return p;
  }
  function wybranyTryb(p) {
    for (const k of [tryb, S.p.camp.tryb, 'pelna', 'drzemka']) if (p[k] && p[k].godziny) return k;
    return null;
  }
  function os(pv) {
    const N = 12, lvl = S.p.camp.level, h = pv ? pv.godziny : 0;
    const g = [...Array(N)].map((_, i) => { const m = S.minutes + i * 60; return { m, r: campRisk(S.map, m, 1, lvl), p: phaseAt(m) }; });
    const max = Math.max(...g.map((x) => x.r));
    const slupki = g.map((x, i) => `<div class="g ${i < h ? 'sen' : ''} ${!max ? '' : x.p === 'Noc' ? 'noc' : x.p === 'Wieczór' ? 'wiecz' : ''}" style="height:${max ? 30 + (70 * x.r) / max : 30}%" title="${zegar(x.m)}: ${pct(x.r)}">${i % 2 ? '' : `<span>${zegar(x.m).slice(0, 2)}</span>`}</div>`).join('');
    const poz = Math.min(1, h / N) * 100;
    return `<div class="os" role="img" aria-label="Ryzyko napadu w najbliższych 12 godzinach">${h ? `<em style="left:clamp(44px,${poz}%,calc(100% - 44px))">pobudka ${zegar(S.minutes + h * 60)}${h > N ? ' →' : ''}</em>` : ''}<div class="gg">${slupki}</div></div>` +
      (max ? '<div class="leg"><span><i></i>dzień</span><span><i class="wiecz"></i>wieczór ×1,5</span><span><i class="noc"></i>noc ×2</span></div>' : '');
  }
  function odpoczynek(p, k) {
    const pv = k && p[k], lvl = S.p.camp.level, r1 = campRisk(S.map, S.minutes, 1, lvl), h = S.p.horse, m = M.ms();
    const rady = [];
    if (m.sat >= 3) rady.push(sytosc(m.sat));
    const zje = KARTA.find((id) => id === m.ost && id !== 'strawa' && moznaGotowac(id)) || KARTA.find((id) => id !== 'strawa' && moznaGotowac(id));
    if (!m.last && zje) rady.push(`<div class="rada"><span class="ic">${ikona(zje)}</span><span>Możesz ugotować: <b>${M.R[zje].name}</b>, ${esc(M.R[zje].short)}</span><button class="zw" data-zak="g">Do kuchni</button></div>`);
    if (pv && h.power + pv.zyski.chaber < h.maxPower && pasza().some((x) => !x.nie) && !Chaber69.stan().zostalo)
      rady.push(`<div class="rada"><span class="ic">${C.miscSVG('fruit')}</span><span>Chaber nie odpocznie do pełna. Możesz go nakarmić.</span><button class="zw" data-zak="c">Nakarm</button></div>`);
    const w = (a, b) => `<div><span>${a}</span><span>${b}</span></div>`;
    const skutki = pv ? `<div class="skutki">${[
      w('Ryzyko napadu', pv.ryzyko ? `<b class="${RYZ(pv.ryzyko)}">${pct(pv.ryzyko)}</b> za cały sen` : '<b class="dobrze">0%</b>, tu jest bezpiecznie'),
      pv.lyki ? w('Flaszki', `${pv.lyki.przed} → <b>${pv.lyki.po}</b> z ${pv.lyki.max}`) : '',
      w('Bonus po przebudzeniu', pv.bonusPo ? `${esc(pv.bonusPo.nazwa)}, ${esc(pv.bonusPo.opis)} (${pv.bonusPo.godziny} godz.)` : 'brak'),
      pv.sytoscPo >= 2 ? w('Sytość', `${pv.sytoscPo} z 5${pv.sytoscPo >= 3 ? ' <b class="zle">przejedzenie</b>' : ''}`) : '',
    ].join('')}</div>` : '';
    const chipy = Object.entries(TRYBY).map(([id, n]) => {
      const x = p[id];
      return `<button class="tryb" data-tryb="${id}" aria-pressed="${id === k}" ${x.godziny ? '' : 'disabled'}><b>${n}</b><small>${x.godziny ? `${x.godziny} godz. · <em class="${RYZ(x.ryzyko)}">${pct(x.ryzyko)}</em>` : 'pełnia sił'}</small></button>`;
    }).join('');
    const cena = lvl * 12;
    const zestaw = lvl >= 3 ? '<p class="mala">Lepszego zestawu nie ma.</p>'
      : `<div class="wiersz"><span class="ic">${C.miscSVG('coin')}</span><span><b>Ulepsz zestaw do P${lvl + 1}</b><small>szybsze odnawianie, mniejsze ryzyko napadu (×${['0,75', '0,5'][lvl - 1]})</small></span><button class="zw" data-ulepsz="1" ${S.p.gold < cena || fighting() ? 'disabled' : ''}>${monet(cena)}</button></div><p class="mala">Masz ${monet(S.p.gold)}.</p>`;
    return `<div class="scena">${scena(S.minutes)}<div><span>${esc(map().name)}<br>${phaseAt(S.minutes).toLowerCase()} ${zegar(S.minutes)} · zestaw P${lvl}</span><span class="napad">${r1 ? 'napad ' + pct(r1) + ' / godz.' : 'bezpiecznie'}</span></div></div>${rady.join('')}
      <section><header><h3>Do kiedy śpisz?</h3><span>${r1 ? 'wyższy słupek = większe ryzyko' : ''}</span></header>${os(pv)}<div class="tryby">${chipy}</div></section>${skutki}
      <section><header><h3>Zestaw obozowy</h3><span>P${lvl}</span></header>${zestaw}</section>`;
  }
  function stopkaSnu(p, k) {
    if (S.campSession) return '<button class="gl p" data-wroc="1">Wróć do obozowego zdarzenia</button>';
    const nie = przeszkoda();
    if (nie || !k) return `<button class="gl p" disabled>${nie || 'Pełnia sił'}</button>`;
    const pv = p[k];
    return `<button class="gl p" data-spij="${k}">Odpocznij · ${TRYBY[k]} ${pv.godziny} godz.<small>wstajesz ${zegar(pv.koniec)} · ryzyko ${pct(pv.ryzyko)}</small></button>`;
  }

  /* ── Zakładka Gotowanie ────────────────────────────────────────── */
  // Domyślnie potrawa gotowana ostatnio, a jeśli się nie da, pierwsza możliwa.
  const wybrane = () => danie || (M.ms().ost && moznaGotowac(M.ms().ost) ? M.ms().ost : KARTA.find((k) => k !== 'strawa' && moznaGotowac(k)) || (moznaGotowac('strawa') ? 'strawa' : 'gulasz'));
  const ilePorcji = (id) => (M.R[id].camp ? 1 : Math.max(1, Math.min(ile, M.naIle(id))));
  function brakuje(id) {
    const n = M.sklad(id);
    return SKL.filter((k) => (n[k] || 0) > mam(k)).map((k) => n[k] - mam(k) + ' ' + odm(n[k] - mam(k), ING[k][1])).join(', ');
  }
  function bonusy(id, zje) {
    const m = M.ms(), r = M.R[id], b = M.last(), strawa = id === 'strawa', zmiana = b && !strawa && m.last !== id && zje;
    const czas = (w) => `<u style="--w:${Math.round(w * 100)}%"></u>`;
    const polka = (t, ic, b1, i, cl, w) => `<div class="pol ${cl}"><small>${t}</small><div><span class="ic">${ic}</span><span><b>${b1}</b><i>${i}</i></span></div>${czas(w)}</div>`;
    const teraz = b ? polka('Teraz działa', ikona(m.last), DUZE[m.last], zmiana ? `${b.name} przepadnie (${M.hoursLeft()} godz.)` : `${b.name}, jeszcze ${M.hoursLeft()} godz.`, zmiana ? 'zgas' : '', M.hoursLeft() / M.HOURS(b))
      : polka('Teraz działa', '', 'Brak bonusu', 'zjedz coś, żeby go mieć', 'nic', 0);
    const po = strawa ? polka('Po zjedzeniu', ikona(id), DUZE[id], b ? 'bonus zostaje' : 'bez bonusu', zje ? 'da' : '', 0)
      : polka('Po zjedzeniu', ikona(id), DUZE[id], `${M.HOURS(r)} godz. i +${Math.round(r.heal * 100)}% życia`, zje ? 'da' : '', 1);
    return `<div class="polki">${teraz}<span aria-hidden="true">→</span>${po}</div>`;
  }
  function gotowanie() {
    const id = wybrane(), r = M.R[id], zna = M.zna(id), nie = M.cookWhy(id), n = ilePorcji(id), sk = M.sklad(id), m = M.ms();
    const kafel = (k) => {
      const z = M.zna(k), ok = moznaGotowac(k), p = porcje(k);
      return `<button class="dan ${ok || p ? '' : 'nie'}" data-dan="${k}" aria-pressed="${k === id}">${k === m.ost && ok ? '<u>ostatnio</u>' : ''}${p ? `<em>masz ${p}</em>` : ''}<span class="ic">${ikona(k)}</span><b>${M.R[k].name}</b><small class="${ok ? 'dobrze' : ''}">${z ? KROTKO[k] : 'nie znasz'}</small></button>`;
    };
    const skl = SKL.map((k) => {
      const v = (sk[k] || 0) * n, ma = mam(k);
      return `<button class="skl ${v ? 'uz' : ''} ${v > ma ? 'br' : ''} ${ma || v ? '' : 'zero'}" data-skl="${k}" aria-label="${ING[k][0]}: masz ${ma}${v ? ', potrzeba ' + v : ''}"><span class="ic">${C.miscSVG(k)}</span><b>${v ? `${ma} / ${v}` : ma}</b><small>${ING[k][0]}</small></button>`;
    }).join('');
    const braki = SKL.filter((k) => (sk[k] || 0) > mam(k));
    const uwagi = !zna ? [`Przepis zna ${UCZY[r.from]}, nauka kosztuje ${monet(r.price)}. Składniki: ${M.needsTxt(r.needs)}.`]
      : id === 'strawa' ? (nie ? [nie] : [])
      : braki.length ? braki.map((k) => `${ING[k][0]}: ${ING[k][2]}.`) : nie ? [nie] : [];
    if (!I.horseNear()) uwagi.push('Chaber stoi za daleko, więc liczą się tylko składniki z sakwy.');
    const max = nie || r.camp ? 1 : M.naIle(id);
    return `${bonusy(id, !nie || porcje(id) > 0)}
      <section><header><h3>Zjesz teraz</h3><button class="lnk" data-spiz="1">Spiżarnia</button></header><div class="dania">${KARTA.filter((k) => M.R[k].camp).map(kafel).join('')}</div></section>
      <section><header><h3>Weźmiesz na drogę</h3></header><div class="dania">${KARTA.filter((k) => !M.R[k].camp).map(kafel).join('')}</div></section>
      <section><header><h3>${r.name}</h3><span>${id === 'strawa' ? '3 dowolne składniki' : 'masz / potrzeba'}</span></header>${uwagi.map((x) => `<p class="opis">${esc(x)}</p>`).join('')}<div class="skls">${skl}</div>
      ${max > 1 ? `<div class="ilosc"><span>Ile porcji?</span><button class="zw" data-ile="-1" aria-label="mniej" ${n <= 1 ? 'disabled' : ''}>−</button><b>${n}</b><button class="zw" data-ile="1" aria-label="więcej" ${n >= max ? 'disabled' : ''}>+</button></div>` : ''}</section>
      ${S.map === 'village' ? `<p class="mala">Nie chce Ci się gotować? W karczmie Bogdan poda miskę strawy za ${monet(M.MISKA).replace('moneta', 'monetę')}.</p>` : ''}`;
  }
  function stopkaKuchni() {
    const id = wybrane(), r = M.R[id], nie = przeszkoda() || M.cookWhy(id), n = ilePorcji(id), p = porcje(id), hp = M.leczy(id);
    const b = nie
      ? `<button class="gl p" disabled>${!M.zna(id) ? 'Nie znasz przepisu' : id === 'strawa' ? 'Za mało składników' : brakuje(id) ? 'Brakuje: ' + brakuje(id) : 'Nie teraz'}</button>`
      : `<button class="gl p" data-gotuj="${id}">Ugotuj: ${r.name}${n > 1 ? ' ×' + n : ''}<small>${r.camp ? '30 min, zjadasz od razu' + (hp > 0 ? ` · +${hp} życia` : '') : '20 min, schowasz do juk albo sakwy'}</small></button>`;
    const je = (!nie && r.camp) || p > 0;
    return sytosc(M.ms().sat + (je ? 1 : 0)) + (p ? `<div class="dwa"><button class="zw" data-zjedz="${id}" ${przeszkoda() ? 'disabled' : ''}>Zjedz porcję<small>masz ${p}</small></button>${b}</div>` : b);
  }
  function spizarnia() {
    const wiersz = (k) => {
      const n = mam(k), d = KARTA.filter((id) => M.R[id].needs && M.R[id].needs[k]);
      return `<div class="spw ${n ? '' : 'nie'}"><span class="ic">${C.miscSVG(k)}</span><span><b>${ING[k][0]}</b><small>${ING[k][2]}${pasza().some((x) => x.id === k) ? ' · zje też Chaber' : ''}</small><span class="zczego">${d.map((id) => `<button data-spdan="${id}" class="${moznaGotowac(id) ? 'da' : ''}" aria-label="${M.R[id].name}, potrzeba ${M.R[id].needs[k]}">${ikona(id)}<em>${M.R[id].needs[k]}</em></button>`).join('')}</span></span><strong>${n}</strong></div>`;
    };
    const gotowe = ['roast', 'dshroom'].filter(porcje);
    const owies = pasza().find((x) => x.id === 'owies' && x.masz);
    return `<h3>Spiżarnia</h3><p class="opis">Wszystko z sakwy${I.horseNear() ? ' i juk' : ', bo juki są przy Chabrze'}. Jasną potrawę ugotujesz od razu. Liczba przy potrawie mówi, ile sztuk zużyje.</p>${SKL.map(wiersz).join('')}
      ${owies ? `<div class="spw"><span class="ic">${C.itemSVG(I.foodItem('owies', 1))}</span><span><b>Owies</b><small>pasza dla Chabra</small></span><strong>${owies.masz}</strong></div>` : ''}
      ${gotowe.map((k) => `<div class="spw"><span class="ic">${ikona(k)}</span><span><b>${M.R[k].name}</b><small>gotowa porcja na drogę</small></span><strong>${porcje(k)}</strong></div>`).join('')}
      <div class="akc"><button class="zw" data-zamknij="1">Zamknij</button></div>`;
  }
  function skladnik(k) {
    const p = pasza().find((x) => x.id === k), n = mam(k), sur = M.SNACK[k];
    const z = KARTA.filter((id) => M.R[id].needs && M.R[id].needs[k]).map((id) => `${M.R[id].name} (${M.R[id].needs[k]})${M.zna(id) ? '' : ', nieznany przepis'}`);
    const w = (a, b) => `<li><span>${a}</span><span>${b}</span></li>`;
    return `<div class="glowa"><span class="ic">${C.miscSVG(k)}</span><div><small>Składnik · masz ${n}</small><h3>${ING[k][0]}</h3></div></div>
      <ul class="lista">${w('Gotujesz z tego', z.join('<br>'))}${w('Skąd wziąć', ING[k][2])}${p ? w('Chaber', `+${p.razem} energii w ${p.godziny} godz.`) : ''}${sur ? w('Na surowo', '+10% życia, najwyżej do połowy') : ''}</ul>
      <div class="akc">${sur ? `<button class="zw" data-surowe="${k}" ${n && !przeszkoda() ? '' : 'disabled'}>Przekąś</button>` : ''}${p ? `<button class="zw" data-pasza="${k}" ${p.nie || pelnyKon() ? 'disabled' : ''}>Nakarm Chabra</button>` : ''}<button class="zw" data-zamknij="1">Zamknij</button></div>`;
  }

  /* ── Zakładka Chaber ───────────────────────────────────────────── */
  const pasza = () => Chaber69.pokarmy().sort((a, b) => b.razem - a.razem);
  const pelnyKon = () => S.p.horse.power >= S.p.horse.maxPower;
  function chaber() {
    const h = S.p.horse, z = Chaber69.stan(), syty = z.dzis >= z.naDobe;
    const czas = z.minuty >= 60 ? Math.ceil(z.minuty / 60) + ' godz.' : z.minuty + ' min';
    const wiersz = (x) => `<div class="wiersz ${x.masz ? '' : 'nie'}"><span class="ic">${C.itemSVG(I.foodItem(x.id, 1))}</span><span><b>${esc(x.nazwa)} ×${x.masz}</b><small>+${x.razem} energii w ${x.godziny} godz.</small>${x.masz && x.nie && !syty ? `<small class="zle">${esc(x.nie)}</small>` : x.masz && z.zostalo && !x.nie && !pelnyKon() ? '<small class="zle">reszta poprzedniej paszy przepadnie</small>' : ''}</span><button class="zw ${x.nie || pelnyKon() ? '' : 'gl2 p'}" data-pasza="${x.id}" ${x.nie || pelnyKon() ? 'disabled' : ''}>${x.masz ? 'Nakarm' : 'Brak'}</button></div>`;
    return `<div class="kon"><div class="fig">${C.svgFor('chaber', 'full')}</div><div><h3>${esc(h.name || 'Chaber')}</h3><p>Energia <b>${Math.round(h.power)}/${h.maxPower}</b></p>
      <p>${z.zostalo ? `Z paszy dojdzie jeszcze <b class="dobrze">+${z.zostalo}</b>, najdalej za ${czas}` : 'Teraz nic nie trawi.'}</p><p>Karmienia dziś: <b>${z.dzis} z ${z.naDobe}</b></p></div></div>
      <section><header><h3>Nakarm</h3><span>${pelnyKon() ? 'pełnia sił' : syty ? 'syty do jutra' : ''}</span></header>${pasza().map(wiersz).join('')}</section>
      <p class="mala">Sen odnawia Chabrowi 35% energii na godzinę, więc po trzech godzinach jest wypoczęty. Paszę najlepiej dać mu przed drogą albo przy krótkim postoju.</p>`;
  }

  /* ── Rysowanie okna ────────────────────────────────────────────── */
  const okno = () => ($('dialog').dataset.view === 'camp' && $('dialog').open ? $('dialogBody').querySelector('.ob70') : null);
  function rysuj(odGory) {
    const o = okno();
    if (!o) return;
    const cz = (k) => o.querySelector(':scope>.' + k), scr = cz('tresc'), top = scr.scrollTop;
    const p = zakladka === 'o' ? podglady() : null, k = p && wybranyTryb(p), h = S.p.horse;
    const ileDan = KARTA.filter((id) => id !== 'strawa' && moznaGotowac(id)).length;
    const ilePasz = !pelnyKon() && !Chaber69.stan().zostalo ? pasza().filter((x) => !x.nie).length : 0;
    cz('tabs40').innerHTML = [['o', 'Odpoczynek', 0], ['g', 'Gotowanie', ileDan], ['c', 'Chaber', ilePasz]]
      .map(([id, n, b]) => `<button class="${id === zakladka ? 'on' : ''}" data-zak="${id}"${id === zakladka ? ' aria-current="page"' : ''}><span>${n}</span>${b ? `<em>${b}</em>` : ''}</button>`).join('');
    let po = {};
    if (k) po = { hp: S.p.hp + p[k].zyski.hp, sta: S.p.sta + p[k].zyski.sta, power: S.p.power + p[k].zyski.power, chaber: h.power + p[k].zyski.chaber };
    if (zakladka === 'g') { const id = wybrane(); if ((M.R[id].camp && moznaGotowac(id)) || porcje(id)) po = { hp: S.p.hp + M.leczy(id) }; }
    cz('pas').innerHTML = pasek(po);
    scr.innerHTML = zakladka === 'o' ? odpoczynek(p, k) : zakladka === 'g' ? gotowanie() : chaber();
    cz('stopka').innerHTML = zakladka === 'o' ? stopkaSnu(p, k) : zakladka === 'g' ? stopkaKuchni() : '';
    cz('stopka').hidden = zakladka === 'c';
    scr.scrollTop = odGory ? 0 : top;
  }
  function dymek(t) {
    const e = okno() && okno().querySelector(':scope>.dymek');
    if (!e || !t) return;
    e.textContent = t;
    e.hidden = false;
    e.style.bottom = okno().querySelector(':scope>.stopka').offsetHeight + 14 + 'px'; // tuż nad przyciskiem
    clearTimeout(kom);
    kom = setTimeout(() => { e.hidden = true; }, 2400);
  }
  function szuflada(html) {
    const s = okno().querySelector(':scope>.szuf');
    s.hidden = !html;
    s.firstElementChild.innerHTML = html ? '<i class="uchwyt"></i>' + html : '';
    s.firstElementChild.scrollTop = 0;
  }
  // potrawa: otwiera od razu kuchnię z wybraną potrawą (np. ognisko Radosza).
  function panel(potrawa) {
    const nowe = !okno();
    if (nowe) { zakladka = potrawa ? 'g' : 'o'; danie = potrawa || null; ile = 1; tryb = null; }
    if (nowe) {
      const d = open('Obóz', 'camp');
      if (!d) return;
      const o = document.createElement('div');
      o.className = 'ob70';
      o.innerHTML = '<nav class="tabs40" aria-label="Zakładki obozu"></nav><div class="pas"></div><div class="tresc"></div><div class="stopka"></div><div class="szuf" hidden><div></div></div><div class="dymek" role="status" hidden></div>';
      o.addEventListener('click', klik);
      d.append(o);
    }
    rysuj(nowe);
  }

  /* ── Czynności ─────────────────────────────────────────────────── */
  // Czynność zwraca pusty tekst albo powód odmowy; `ok` to treść dymka po udanej.
  function zrob(fn, ok) {
    const nie = fn();
    render();
    if (okno()) { rysuj(); dymek(nie || ok()); }
  }
  function klik(e) {
    if (e.target.classList.contains('szuf')) return szuflada('');
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const d = b.dataset, hp = S.p.hp, zycie = () => `+${S.p.hp - hp} życia`;
    if (d.zak) { zakladka = d.zak; return rysuj(true); }
    if (d.tryb) { tryb = d.tryb; return rysuj(); }
    if (d.dan) { danie = d.dan; ile = 1; return rysuj(); }
    if (d.spdan) { danie = d.spdan; ile = 1; szuflada(''); return rysuj(); }
    if (d.ile) { ile = Math.max(1, Math.min(M.naIle(wybrane()), ilePorcji(wybrane()) + +d.ile)); return rysuj(); }
    if (d.spiz) return szuflada(spizarnia());
    if (d.skl) return szuflada(skladnik(d.skl));
    if (d.zamknij) return szuflada('');
    if (d.ulepsz) return upgradeCamp();
    if (d.wroc) { closeDialog(); return resumeScene(); }
    if (d.spij) return spij(d.spij);
    if (d.gotuj) {
      const id = d.gotuj, r = M.R[id], bylo = porcje(id);
      return zrob(() => { const nie = M.cook(id, ilePorcji(id)); danie = id; ile = 1; return nie; },
        () => { const n = porcje(id) - bylo; return r.camp ? `${r.name}: ${zycie()}${r.bonus ? ', ' + r.short : ''}` : `${r.name}: ${n === 1 ? 'porcja schowana' : 'schowane porcje: ' + n}`; });
    }
    if (d.zjedz) return zrob(() => M.eatAny(d.zjedz === 'roast' && !mam('roast') ? 'ration' : d.zjedz), () => `${M.R[d.zjedz].name}: ${zycie()}`);
    if (d.surowe) { szuflada(''); return zrob(() => M.eatAny(d.surowe), () => `Przekąska: ${zycie()}`); }
    if (d.pasza) { szuflada(''); return zrob(() => Chaber69.nakarm(d.pasza), () => 'Chaber je ze smakiem.'); }
  }
  function spij(k) {
    const a = S.p, stan = () => ({ hp: a.hp, sta: a.sta, power: a.power, chaber: a.horse.power, min: S.minutes, lyki: window.Mikstury53 && a.eq.belt ? Mikstury53.lykow() : null });
    const przed = stan();
    a.camp.tryb = k;
    closeDialog();
    restAtCamp(k);
    // Napad, scena z zegara albo odmowa: podsumowania nie ma.
    if (S.campSession || S.scene || $('dialog').open || S.minutes === przed.min) return;
    koniec(k, przed, stan());
  }
  function koniec(k, a, b) {
    const d = open('Koniec obozowania', 'campEnd');
    if (!d) return;
    const m = M.ms(), r = M.last(), h = (b.min - a.min) / 60, l = b.lyki - a.lyki;
    const zysk = (n, v) => `<div><b class="${v > 0 ? 'dobrze' : v < 0 ? 'zle' : ''}">${v > 0 ? '+' : ''}${Math.round(v)}</b><small>${n}</small></div>`;
    const w = (x, y) => `<li><span>${x}</span><span>${y}</span></li>`;
    d.innerHTML = `<div class="ob70 koniec70"><div class="scena">${scena(b.min)}</div>
      <p>${TRYBY[k]}, ${h} godz. Wstajesz o ${zegar(b.min)} (${phaseAt(b.min).toLowerCase()}). Nikt Cię nie niepokoił.</p>
      <div class="zyski">${zysk('życie', b.hp - a.hp)}${zysk('STA', b.sta - a.sta)}${total('power', S.p) > 0 ? zysk('moc', b.power - a.power) : ''}${zysk('Chaber', b.chaber - a.chaber)}</div>
      <ul class="lista">${b.lyki == null ? '' : w('Flaszki', l > 0 ? `+${l} ${odm(l, ['łyk', 'łyki', 'łyków'])}, razem ${b.lyki}` : `bez zmian, razem ${b.lyki}`)}${w('Bonus z posiłku', r ? `${r.name}, jeszcze ${M.hoursLeft()} godz.` : 'brak')}${m.sat ? w('Sytość', `${m.sat} z 5${m.sat >= 3 ? ', <b class="zle">przejedzenie</b>' : ''}`) : ''}</ul>
      <button class="gl p">Ruszaj w drogę</button></div>`;
    d.querySelector('.gl').onclick = closeDialog;
  }

  window.Oboz70 = { panel };
})();
