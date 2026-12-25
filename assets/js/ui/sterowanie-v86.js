/* sterowanie-v86.js — nowy układ sterowania (v86.0, układ A z projektu 25.12, w stylu SVG „Złota kuta”).
 *
 * Trzy części pod oknem gry (w poziomie: krzyżak po lewej, reszta po prawej):
 *  - pas #pas86: flaszki (jedno stuknięcie = łyk), broń podręczna i „cofnij”;
 *  - krzyżak #pad w jednej oprawie, strefy dotyku większe niż ramiona;
 *  - #act39: duży medalion głównej akcji i cztery przyciski o stałych miejscach.
 * Medalion: w walce cios, poza walką to, co jest obok (rozmowa, zbierz, kup, poluj), a gdy nic, „czekaj”.
 * Miejsca (data-m): 1 mocny / szarża / tryb jazdy, 2 zamach / obóz (w siodle w walce ekwipunek), 3 obrona / ekwipunek, 4 koń.
 * Same przyciski i ich działanie dalej buduje ui-v39.js (renderGrid) i forage-v43.js; tu są tylko rozstawiane.
 * Nagłówek: Opcje zamiast sakwy; w walce pieszo sakwa stoi obok Opcji.
 * Ładowany po modułach, które zmieniają #act39 w render(). Wygląd: sterowanie-v86.css. */
(() => {
  'use strict';
  const M = window.Mikstury53;
  const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const grid = $('act39'), pad = $('pad');

  /* ── Oprawy SVG ─────────────────────────────────────────────────── */
  // Krzyżak 150×150: ramiona po 50, ścięte rogi, w środku romb jak w ramkach okien.
  const krzyz = (o, c) => { // o = odsunięcie od krawędzi, c = ścięcie rogu
    const a = o, b = 150 - o, p = 50 + o, q = 100 - o;
    return `M${p + c} ${a}H${q - c}L${q} ${a + c}V${p}H${b - c}L${b} ${p + c}V${q - c}L${b - c} ${q}H${q}V${b - c}L${q - c} ${b}H${p + c}L${p} ${b - c}V${q}H${a + c}L${a} ${q - c}V${p + c}L${a + c} ${p}H${p}V${a + c}Z`;
  };
  pad.insertAdjacentHTML('afterbegin', `<svg class="opr86" viewBox="0 0 150 150" aria-hidden="true"><path class="tlo86" d="${krzyz(1, 7)}"/><path class="nit86" d="${krzyz(5, 5)}"/><path class="romb86" d="M75 66 84 75 75 84 66 75Z"/></svg>`);
  const romb = (x, y) => `<path class="romb86" d="M${x} ${y - 5}L${x + 5} ${y} ${x} ${y + 5} ${x - 5} ${y}Z"/>`;
  const MEDALION = `<svg class="opr86" viewBox="0 0 120 120" aria-hidden="true"><circle class="tlo86" cx="60" cy="60" r="55"/><circle class="nit86" cx="60" cy="60" r="49.5"/>${romb(60, 5)}${romb(60, 115)}${romb(5, 60)}${romb(115, 60)}</svg>`;

  /* ── Pas ────────────────────────────────────────────────────────── */
  const pas = mk('div');
  pas.id = 'pas86';
  pas.setAttribute('role', 'group');
  pas.setAttribute('aria-label', 'Pas');
  const flaszki = mk('div', 'fl86'), prawa = mk('div', 'pr86');
  pas.append(flaszki, prawa);
  $('controls').prepend(pas);
  const DZIALA = { hp: 'życia', sta: 'staminy', str: 'Siły', stam: 'maks. staminy', parry: 'Parowania' };
  function flaszka(k, f) {
    const boost = k !== 'hp' && k !== 'sta', m = M.maxL(k, f.q), ile = (boost ? M.BOOST : M.GAIN)[k][f.q];
    const walka = fighting(), stop = !f.l || (boost && (!walka || M.wzm())) || (walka && S.combat.lyk53 === S.combat.round);
    const b = mk('button', 'g86' + (stop ? ' pusta86' : ''), `<span class="fla86">${M.ikona(k)}</span><b>${f.l}/${m}</b>`);
    b.type = 'button';
    b.dataset.f = k;
    b.setAttribute('aria-label', `Wypij: ${M.NAZWA[k]}, łyki ${f.l} z ${m}`);
    b.dataset.help = `${M.NAZWA[k]}\nŁyk: +${ile}${k === 'parry' ? '%' : ''} ${DZIALA[k]}. Zostało ${f.l} z ${m}.\nW walce łyk nie kosztuje tury, najwyżej jeden na turę. Sen w obozie napełnia flaszki.`;
    b.onclick = () => { const why = M.pij(k); if (why) { log(why, 'miss'); render(); } };
    return b;
  }
  function trzecia(z) {
    if (M.jestTrzecia() && z.boost) return flaszka(z.boost.k, z.boost);
    const zamek = !M.jestTrzecia();
    const txt = zamek ? window.Pas53.brak(0) : 'Miejsce na wzmocnienie jest puste. Wywary sprzedaje Marta.';
    const b = mk('button', 'g86 pusta86', zamek ? icon('lock') : '');
    b.type = 'button';
    b.setAttribute('aria-label', zamek ? 'Trzecia flaszka: zamknięte miejsce' : 'Trzecia flaszka: puste miejsce');
    b.dataset.help = 'Trzecia flaszka\n' + txt;
    b.onclick = () => Card39.info('Trzecia flaszka\n' + txt);
    return b;
  }
  // Przebudowa tylko po zmianie: render() leci też w trakcie dotyku i nie może zabrać przycisku spod palca.
  let stan = '';
  function rysujPas() {
    const z = M.P(), walka = fighting();
    const klucz = JSON.stringify([z, M.jestTrzecia(), walka, walka && S.combat.lyk53 === S.combat.round, walka && !!M.wzm()]);
    if (klucz === stan) return;
    stan = klucz;
    flaszki.replaceChildren(flaszka('hp', z.hp), flaszka('sta', z.sta), trzecia(z));
  }

  /* ── Nagłówek: Opcje na stałe, sakwa tylko w walce pieszo ───────── */
  const sakwaG = $('menu39'), opcje = $('opt47');
  if (sakwaG && opcje) { opcje.classList.add('hb39'); sakwaG.after(opcje); }
  function ekwipunek() {
    const b = mk('button', 'a39', icon('bag') + '<small>sakwa</small>');
    b.type = 'button';
    b.setAttribute('aria-label', 'Ekwipunek');
    b.dataset.help = 'Ekwipunek\nStrój, oręż, sakwa i juki. Zakładki: Postać, Ekwipunek, Koń.';
    b.onclick = () => { if (canAct()) panel('gear'); };
    return b;
  }

  /* ── Rozstawienie ───────────────────────────────────────────────── */
  const ikonaB = (b) => (b.querySelector('use')?.getAttribute('href') || '').replace('#ic-', '');
  const MIEJSCE = { strong: 1, charge: 1, ride1: 1, ride2: 1, special: 2, camp: 2, shield: 3, mount: 4, dismount: 4, whistle: 4 };
  const obokKogos = () => { const a = hero(); return (map().npcs || []).some((n) => Math.abs(n.x - a.x) + Math.abs(n.y - a.y) <= 1); };
  const koszt = (b, n) => b.insertAdjacentHTML('beforeend', `<span class="ko86">${n}<i> staminy</i></span>`);
  function rozstaw() {
    const walka = fighting(), konno = mounted(), lista = [...grid.children];
    grid.classList.remove('cols4', 'cols5');
    const wez = (...k) => lista.find((b) => k.includes(ikonaB(b)));
    const noz = wez('noz'), cof = wez('undo'), czekaj = wez('wait');
    wez('pot')?.remove();
    noz?.remove();
    cof?.remove();
    prawa.replaceChildren(...[noz, cof].filter(Boolean));
    let glowny;
    if (walka) glowny = wez('weapon');
    else {
      const akcja = lista[0]; // rozmowa; forage-v43 zamienia ją na zbierz / kup / poluj (.act43)
      const jest = akcja.classList.contains('act43') || obokKogos();
      glowny = jest ? akcja : czekaj;
      (jest ? czekaj : akcja)?.remove();
    }
    for (const b of grid.children) { const m = MIEJSCE[ikonaB(b)]; if (m) b.dataset.m = m; }
    if (!walka || konno) {
      const e = ekwipunek();
      e.dataset.m = walka ? 2 : 3;
      grid.append(e);
    }
    if (walka) {
      const mocny = grid.querySelector('[data-m="1"]');
      if (mocny && !mocny.querySelector('.lock39')) koszt(mocny, konno ? 6 : attackCost(1));
      const zam = grid.querySelector('[data-m="2"]');
      if (zam && !konno && !zam.querySelector('.lock39')) koszt(zam, attackCost(2));
    }
    if (glowny) {
      glowny.dataset.m = 'g';
      glowny.classList.add('gl86');
      glowny.insertAdjacentHTML('afterbegin', MEDALION);
      if (walka) koszt(glowny, attackCost(0));
    }
    if (sakwaG) sakwaG.hidden = !(walka && !konno);
  }
  Hooks.wrap('render', function (next, ...args) {
    const r = next(...args);
    if (!S || titleActive) return r;
    rozstaw();
    rysujPas();
    return r;
  });
})();
