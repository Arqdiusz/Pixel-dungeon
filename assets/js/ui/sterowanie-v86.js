/* sterowanie-v86.js — nowy układ sterowania (v86.0, układ A z projektu 25.12, w stylu SVG „Złota kuta”).
 *
 * Trzy części pod oknem gry (w poziomie: krzyżak po lewej, reszta po prawej):
 *  - belka #pas86, menu podręczne: w walce poty (stuknięcie rozwija flaszki) i koń, poza walką obóz i duży ekwipunek, w walce mała sakwa; po prawej zawsze „cofnij”;
 *  - krzyżak #pad: cztery osobne przyciski, pośrodku romb jako gałka joysticka (v86.1), na skosach martwe kliny (v87.2);
 *  - #act39: duży okrągły medalion głównej akcji, po lewej na łuku trzy okrągłe przyciski, czwarty wpasowany w wycięcie na dole po prawej.
 * Medalion: w walce cios, poza walką to, co jest obok (rozmowa, zbierz, kup, poluj), a gdy nic, „czekaj”.
 * Miejsca (data-m) w walce: na łuku 1 mocny / szarża, 2 zamach, 3 broń podręczna; w wycięciu 4 obrona.
 * Poza walką komendy dla konia: na łuku 1 stęp / galop, 2 zostań / zagwiżdż (v88), 3 karmienie; w wycięciu 4 wsiądź / zsiądź.
 * Same przyciski i ich działanie dalej buduje ui-v39.js (renderGrid) i forage-v43.js; tu są tylko rozstawiane.
 * Ładowany po modułach, które zmieniają #act39 w render(). Wygląd: sterowanie-v86.css. */
(() => {
  'use strict';
  const M = window.Mikstury53;
  const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const grid = $('act39'), pad = $('pad');

  /* ── Oprawy SVG ─────────────────────────────────────────────────── */
  // Krzyżak (środek w 0,0, ramię = 50): na skosach martwe kliny między kierunkami, pośrodku gałka z rombem.
  const skos = [45, 135, 225, 315].map((a) => `<path class="skos86" transform="rotate(${a})" d="M36 -7.6 70 -14.9A72 72 0 0 1 70 14.9L36 7.6Z"/>`).join('');
  pad.insertAdjacentHTML('afterbegin', `<svg class="opr86" viewBox="-75 -75 150 150" aria-hidden="true">${skos}</svg>`);
  pad.insertAdjacentHTML('beforeend', '<svg class="opr86 galka86" viewBox="-75 -75 150 150" aria-hidden="true"><path class="tlo86" d="M0-17 17 0 0 17-17 0Z"/><path class="romb86" d="M0-10 10 0 0 10-10 0Z"/></svg>');

  /* ── Joystick ───────────────────────────────────────────────────── */
  // Palec na gałce, na skosach albo na strzałce: przesunięcie wybiera jeden z czterech kierunków, bez podnoszenia palca.
  // Poza walką bohater idzie, dopóki palec trzyma kierunek (heldDirection, jak przy strzałkach). W walce gałka przesuwa
  // kursor po planszy (kursor-v87.js): od razu o jedno pole, a przytrzymana dalej, pole po polu.
  const joy = { id: null, dir: null, zegar: 0, start: null };
  const galka = pad.querySelector('.galka86');
  const strzalka = (d) => (d ? pad.querySelector(`button[data-dx="${d[0]}"][data-dy="${d[1]}"]`) : null);
  const ten = (a, b) => !!a && !!b && a[0] === b[0] && a[1] === b[1];
  function pokaz(d) {
    for (const b of pad.querySelectorAll('.on86')) b.classList.remove('on86');
    strzalka(d)?.classList.add('on86');
    galka.style.transform = d ? `translate(${d[0] * 8}%,${d[1] * 8}%)` : '';
  }
  const MARTWA = 0.23, WYCHYL = 0.34; // ułamki szerokości krzyżaka: promień bez reakcji i największe wychylenie gałki (środek strzałki)
  const KLIN = Math.tan((57 * Math.PI) / 180); // martwe kliny na skosach, po 12° w obie strony od przekątnej
  function odSrodka(e) {
    const r = pad.getBoundingClientRect();
    return { x: e.clientX - r.left - r.width / 2, y: e.clientY - r.top - r.height / 2, w: r.width };
  }
  // Gałka idzie za palcem, także na strzałki; dalej niż WYCHYL nie wyjeżdża.
  function zaPalcem(e) {
    const { x, y, w } = odSrodka(e), k = Math.min(1, (w * WYCHYL) / (Math.hypot(x, y) || 1));
    galka.style.transform = `translate(${((x * k) / w) * 100}%,${((y * k) / w) * 100}%)`;
  }
  function kierunek(e) {
    // Palec postawiony na strzałce trzyma jej kierunek, dopóki z niej nie zjedzie.
    if (joy.start) {
      const r = joy.start.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) return joy.dir || undefined;
      joy.start = null;
    }
    const { x, y, w } = odSrodka(e), ax = Math.abs(x), ay = Math.abs(y);
    if (Math.hypot(x, y) < w * MARTWA || Math.max(ax, ay) < Math.min(ax, ay) * KLIN) return null;
    return ax > ay ? [Math.sign(x), 0] : [0, Math.sign(y)];
  }
  function wychyl(d) {
    if (d === undefined || (d === null ? !joy.dir : ten(d, joy.dir))) return;
    if (d === null) {
      joy.dir = null;
      clearTimeout(joy.zegar);
      stopHold();
      return pokaz(null);
    }
    if (!canAct() || tutorialLock()) return;
    joy.dir = d;
    clearTimeout(joy.zegar);
    if (fighting()) {
      pokaz(d);
      kursorem(d, 320);
      return;
    }
    heldDirection = d;
    lastStep = performance.now();
    pokaz(d);
    move(...d);
  }
  function kursorem(d, za) {
    Kursor87.rusz(...d);
    joy.zegar = setTimeout(() => { if (ten(d, joy.dir) && fighting()) kursorem(d, 150); }, za);
  }
  function pusc(e) {
    if (e.pointerId !== joy.id) return;
    clearTimeout(joy.zegar);
    Object.assign(joy, { id: null, dir: null, start: null });
    pad.classList.remove('trzyma86');
    stopHold();
    pokaz(null);
  }
  // Czy walka trwała już w chwili dotknięcia: krok strzałki (init-02.js) może ją dopiero zacząć.
  let wWalce = false;
  pad.addEventListener('pointerdown', () => (wWalce = fighting() && !tutorialLock()), true);
  pad.addEventListener('pointerdown', (e) => {
    if (joy.id !== null || e.button !== 0) return;
    e.preventDefault();
    joy.id = e.pointerId;
    pad.classList.add('trzyma86');
    pad.setPointerCapture(e.pointerId);
    const b = (joy.start = e.target.closest('button'));
    if (b && wWalce) wychyl([+b.dataset.dx, +b.dataset.dy]);
    else if (b) {
      // Pierwszy krok zrobiła już strzałka (init-02.js).
      joy.dir = [+b.dataset.dx, +b.dataset.dy];
      pokaz(joy.dir);
    } else {
      wychyl(kierunek(e));
      zaPalcem(e);
    }
  });
  pad.addEventListener('pointermove', (e) => {
    if (e.pointerId !== joy.id) return;
    wychyl(kierunek(e));
    zaPalcem(e);
  });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) pad.addEventListener(t, pusc);

  // Medalion: koło o promieniu 52 z wycięciem na mniejszy przycisk (jednostki jak --u w CSS, środek koła w 0,0).
  const ROG = 49.5, LUK = 83; // ROG: przesunięcie środka małego koła w prawo i w dół, LUK: promień łuku z ciosami
  const kolo = (R, r) => { // r = promień wycięcia
    const d = ROG * Math.SQRT2, k = Math.acos((R * R + d * d - r * r) / (2 * R * d));
    const p = (a) => (R * Math.cos(a)).toFixed(2) + ' ' + (R * Math.sin(a)).toFixed(2);
    return `M${p(Math.PI / 4 + k)}A${R} ${R} 0 1 1 ${p(Math.PI / 4 - k)}A${r} ${r} 0 0 0 ${p(Math.PI / 4 + k)}Z`;
  };
  const romb = (x, y) => `<path class="romb86" d="M${x} ${y - 5}L${x + 5} ${y} ${x} ${y + 5} ${x - 5} ${y}Z"/>`;
  const MEDALION = `<svg class="opr86" viewBox="-52 -52 104 104" aria-hidden="true"><path class="tlo86" d="${kolo(52, 29)}"/><path class="nit86" d="${kolo(47, 33)}"/>${romb(0, -52)}${romb(0, 52)}${romb(-52, 0)}${romb(52, 0)}</svg>`;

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
    b.onclick = () => {
      const why = M.pij(k);
      if (why) log(why, 'miss'); else rozwin = false;
      render();
    };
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
  // Tymczasowa grafika: flaszka na flaszce.
  function poty(z) {
    const n = z.hp.l + z.sta.l + (M.jestTrzecia() && z.boost ? z.boost.l : 0);
    const b = mk('button', 'g86 poty86' + (n ? '' : ' pusta86'), `<span class="fla86 dwie86">${M.ikona('sta')}${M.ikona('hp')}</span><small>poty</small><b>${n}</b>`);
    b.type = 'button';
    b.setAttribute('aria-label', 'Poty, zostało łyków: ' + n);
    b.setAttribute('aria-expanded', rozwin);
    b.dataset.help = 'Poty\nStuknij, aby rozwinąć flaszki, i wybierz, z której wypić.\nW walce łyk nie kosztuje tury, najwyżej jeden na turę.';
    b.onclick = () => { rozwin = !rozwin; rysujPas(); };
    return b;
  }
  // Przebudowa tylko po zmianie: render() leci też w trakcie dotyku i nie może zabrać przycisku spod palca.
  let stan = '', rozwin = false;
  function rysujPas() {
    const z = M.P(), walka = fighting();
    if (!walka) rozwin = false;
    pas.classList.toggle('rozwin86', rozwin);
    const klucz = JSON.stringify([z, M.jestTrzecia(), walka, rozwin, walka && S.combat.lyk53 === S.combat.round, walka && !!M.wzm()]);
    if (klucz === stan) return;
    stan = klucz;
    flaszki.replaceChildren(...(walka ? [poty(z)] : []), ...(rozwin ? [flaszka('hp', z.hp), flaszka('sta', z.sta), trzecia(z)] : []));
  }

  function ekwipunek() {
    // W walce mały przycisk „sakwa”, bo obok stoją poty, koń i cofanie; innego wejścia do Ekwipunku na ekranie nie ma.
    const walka = fighting(), b = mk('button', walka ? 'a39' : 'a39 ekw86', icon('bag') + `<small>${walka ? 'sakwa' : 'ekwipunek'}</small>`);
    b.type = 'button';
    b.setAttribute('aria-label', 'Ekwipunek');
    b.dataset.help = 'Ekwipunek\nStrój, oręż, sakwa i juki. Zakładki: Postać, Ekwipunek, Koń.';
    b.onclick = () => { if (canAct()) panel('gear'); };
    return b;
  }

  /* ── Komendy dla konia ──────────────────────────────────────────── */
  const jablko = document.createElementNS('http://www.w3.org/2000/svg', 'symbol');
  jablko.id = 'ic-karm';
  jablko.setAttribute('viewBox', '0 0 24 24');
  jablko.innerHTML = '<path d="M12 8c-2-1.6-7.5-1.4-7.5 4.4C4.5 17 7.6 20.5 9.6 20.5c1 0 1.5-.6 2.4-.6s1.4.6 2.4.6c2 0 5.1-3.5 5.1-8.1C19.5 6.6 14 6.4 12 8z"/><path d="M12 8c0-2 .6-3.6 2-5M12.5 5.5C10.5 5.7 9 4.8 8.5 3"/>';
  $('icons').append(jablko);
  function komenda(ik, etykieta, podpis, help, run) {
    const b = mk('button', 'a39', icon(ik) + `<small>${podpis}</small>`);
    b.type = 'button';
    b.setAttribute('aria-label', etykieta);
    b.dataset.help = help;
    if (run) b.onclick = run; else b.disabled = true;
    return b;
  }
  function nakarm() {
    if (!canAct()) return;
    panel('camp');
    document.querySelector('#dialogBody [data-zak="c"]')?.click(); // zakładka „Chaber” w Obozie: wybór pokarmu
  }
  // v88: przy koniu na łuku „Zostań” (koń idzie za Tobą) albo „Zagwiżdż” (koń czeka albo jest daleko), obok karmienie.
  function konie() {
    const blisko = Items40.horseNear(), obcy = asMaster();
    if (!mounted() && !obcy) {
      if (Kon88.idzie() && blisko)
        grid.append(komenda('stay', 'Każ Chabrowi zostać', 'zostań', 'Zostań\nChaber czeka w miejscu, a Ty idziesz bez niego. Przywołasz go gwizdem.', Kon88.zostan));
      else
        grid.append(komenda('whistle', 'Zagwiżdż na Chabra', 'zagwiżdż', 'Zagwiżdż [H]\nChaber przybiega do Ciebie, także zmęczony, i znów idzie za Tobą.', Kon88.zagwizdz));
    }
    grid.append(komenda('karm', 'Nakarm Chabra', 'nakarm',
      'Nakarm\n' + (obcy ? 'Teraz to koń pana Dobromira.' : blisko ? 'Owoce, warzywa i owies od razu dodają Chabrowi energii.' : 'Chaber jest za daleko. Zagwiżdż na niego.'),
      !obcy && blisko ? nakarm : null));
  }

  /* ── Rozstawienie ───────────────────────────────────────────────── */
  const ikonaB = (b) => (b.querySelector('use')?.getAttribute('href') || '').replace('#ic-', '');
  const MIEJSCE = { strong: 1, charge: 1, ride1: 1, ride2: 1, special: 2, whistle: 2, stay: 2, noz: 3, karm: 3, shield: 4, mount: 4, dismount: 4 };
  // Kąty na łuku (180° = dokładnie w lewo) zależnie od tego, ile przycisków na nim stoi.
  const KATY = [[], [180], [201, 159], [223, 180, 137]];
  const obokKogos = () => { const a = hero(); return (map().npcs || []).some((n) => Math.abs(n.x - a.x) + Math.abs(n.y - a.y) <= 1); };
// Plakietka „obrażenia/koszt staminy”, np. 12–15/20.
  const koszt = (b, zakres, sta) => {
    b.insertAdjacentHTML('beforeend', `<span class="ko86">${zakres.join('–')}/${sta}</span>`);
    b.setAttribute('aria-label', `${b.getAttribute('aria-label')}, obrażenia ${zakres.join('–')}, koszt staminy ${sta}`);
  };
  function rozstaw() {
    const walka = fighting(), konno = mounted(), lista = [...grid.children];
    grid.classList.remove('cols4', 'cols5');
    const wez = (...k) => lista.find((b) => k.includes(ikonaB(b)));
    const cof = wez('undo'), czekaj = wez('wait'), noz = wez('noz');
    const kon = wez('mount', 'dismount', 'whistle'), oboz = wez('camp');
    wez('pot')?.remove();
    const naBelke = [oboz, ekwipunek(), walka && kon, cof].filter(Boolean);
    naBelke.forEach((b) => b.remove());
    prawa.replaceChildren(...naBelke);
    let glowny;
    if (walka) {
      glowny = wez('weapon');
      const o = Kursor87.stan();
      if (!tutorialLock() && o.typ !== 'atak') {
        const cios = glowny, szarza = o.typ === 'szarza' && lista.find((b) => ikonaB(b) === 'charge' && !b.disabled && !b.querySelector('.lock39'));
        if (szarza) glowny = komenda('charge', 'Szarża na wskazanego wroga', 'szarża', szarza.dataset.help, () => szarza.click());
        else if (o.typ === 'idz') glowny = komenda('idz', 'Idź na wskazane pole', 'idź', 'Idź\nBohater przechodzi na pole pod kursorem.' + (o.uderzy ? '\nWróg obok zdąży uderzyć, gdy odejdziesz.' : ''), Kursor87.idz);
        else glowny = komenda('brak', 'Brak opcji: ' + o.powod, o.powod, 'Brak opcji\nPrzesuń kursor na wroga w zasięgu albo na jasne pole.');
        if (busy) glowny.disabled = true;
        cios.replaceWith(glowny);
      }
    } else {
      const akcja = lista[0]; // rozmowa; forage-v43 zamienia ją na zbierz / kup / poluj (.act43)
      const jest = akcja.classList.contains('act43') || obokKogos();
      glowny = jest ? akcja : czekaj;
      (jest ? czekaj : akcja)?.remove();
      konie();
    }
    for (const b of grid.children) { const m = b !== glowny && MIEJSCE[ikonaB(b)]; if (m) b.dataset.m = m; }
    const naLuku = [1, 2, 3].map((m) => grid.querySelector(`[data-m="${m}"]`)).filter(Boolean);
    naLuku.forEach((b, i) => {
      const a = KATY[naLuku.length][i] * Math.PI / 180;
      b.style.setProperty('--x', (LUK * Math.cos(a)).toFixed(1));
      b.style.setProperty('--y', (LUK * Math.sin(a)).toFixed(1));
    });
    if (walka) {
      const mocny = grid.querySelector('[data-m="1"]');
      for (const b of [mocny, grid.querySelector('[data-m="2"]')]) if (b && !Kursor87.trafi(+b.dataset.m)) b.disabled = true; // nie ma w co trafić
      if (mocny && !mocny.querySelector('.lock39')) koszt(mocny, damage(1), konno ? 6 : attackCost(1));
      const zam = grid.querySelector('[data-m="2"]');
      if (zam && !konno && !zam.querySelector('.lock39')) koszt(zam, damage(2), attackCost(2));
      if (noz) koszt(noz, Okazja60.zakres(), Okazja60.bron().sta);
    }
    if (glowny) {
      glowny.dataset.m = 'g';
      glowny.classList.add('gl86');
      glowny.insertAdjacentHTML('afterbegin', MEDALION);
      if (ikonaB(glowny) === 'weapon') koszt(glowny, damage(0), attackCost(0));
    }
  }
  Hooks.wrap('render', function (next, ...args) {
    const r = next(...args);
    if (!S || titleActive) return r;
    rozstaw();
    rysujPas();
    return r;
  });
})();
