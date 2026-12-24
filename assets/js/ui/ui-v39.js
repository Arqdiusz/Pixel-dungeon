/* ui-v39.js — interfejs „Skóra i pergamin” (kierunek A z makiet)
 * Ładowany jako ostatni moduł. Nie zmienia zapisu gry ani mechaniki walki.
 *
 * - Nagłówek: portret, imię, poziom, miejsce i czas; przyciski Mapa i Menu.
 * - Paski Życie / Stamina / Chaber pod nagłówkiem, mapa jako kwadrat.
 * - Zoom i pola widzenia na rogu mapy. Kronika (2 linie) pod mapą.
 * - Sterowanie: strzałki + siatka akcji zależna od trybu (eksploracja, walka konna, walka piesza).
 * - Cofnij z licznikiem, Czekaj (pomiń ruch), Poty (mikstury z dymku).
 * - Walka: oś tury z portretami, ruch stuknięciem w pole z podglądem i potwierdzeniem.
 * - Przytrzymanie ikony = karta na środku ekranu, zamykana krzyżykiem.
 * - Card39: wspólny wygląd kart (wróg, bohater, opis akcji, menu).
 */
(() => {
  'use strict';
  const old = { camera, tooltip, draw };
  document.body.classList.add('v39');
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const el = (tag, attrs = {}, html = '') => {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
    if (html) e.innerHTML = html;
    return e;
  };

  /* ── Ikony i wzory ───────────────────────────────────────────────── */
  const HORSE =
    '<g opacity=".5"><path d="M10 21v-3.8l-3.6.9-2.6-1.9.9-3.7C5.7 9 8.2 6 11.6 5.1L12.8 2.5l1.5 2.6c3.7.9 6.2 4.3 6.2 8.4V21z"/><path d="M14.6 6.2c1.6 2 2.3 4.8 1.8 7.6"/><circle fill="currentColor" stroke="none" cx="10.6" cy="9.6" r="1"/></g>';
  const arrow = (d) =>
    `<path stroke="var(--knock,#f4ead2)" stroke-width="5.5" d="${d}"/><path stroke-width="2.4" d="${d}"/>`;
  const SYM = {
    mount: ['0 0 24 24', HORSE + arrow('M16.5 18.5 19.8 15.2 23.1 18.5M19.8 15.4V23')],
    dismount: ['0 0 24 24', HORSE + arrow('M16.5 19.5 19.8 22.8 23.1 19.5M19.8 22.6V15')],
    // Klepsydra wg wzoru od gracza (sandclock).
    wait: [
      '0 0 512 512',
      '<g stroke-width="30" stroke-linecap="butt"><path d="M91 15H421M91 497H421"/><path d="M166 497L233 417.6C238.6 411.1 246.8 407 256 407C265.2 407 273.4 411.1 278.9 417.6L346 497"/><path d="M133.5 16.4C134.7 255.7 374.7 257.7 376 497M376 16.4C374.7 255.7 134.7 257.7 133.5 497"/><path d="M175 165.8C250.5 160.6 267.8 140.9 350.2 137.5"/><path d="M256 332V362"/></g>',
    ],
    whistle: [
      '0 0 24 24',
      HORSE +
        '<path stroke="var(--knock,#f4ead2)" stroke-width="5" d="M17 14.5c1.6 1.4 1.6 4.6 0 6M20 12.5c2.8 2.5 2.8 8 0 10.5"/><path stroke-width="2" d="M17 14.5c1.6 1.4 1.6 4.6 0 6M20 12.5c2.8 2.5 2.8 8 0 10.5"/>',
    ],
    pot: [
      '0 0 24 24',
      '<path d="M10 3h4v3.2a6.5 6.5 0 1 1-4 0z"/><path d="M9 3h6"/><path d="M7.2 14.5c1.6-.8 3.2-.8 4.8 0s3.2.8 4.8 0"/>',
    ],
    close: ['0 0 24 24', '<path d="M6 6l12 12M18 6 6 18" stroke-width="2.4"/>'],
  };
  const host = $('icons');
  for (const [k, [vb, body]] of Object.entries(SYM)) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'symbol');
    s.id = 'ic-' + k;
    s.setAttribute('viewBox', vb);
    s.innerHTML = body;
    host.append(s);
  }
  host.insertAdjacentHTML(
    'beforeend',
    '<pattern id="mail" width="5" height="4.2" patternUnits="userSpaceOnUse"><rect width="5" height="4.2" fill="#8f989c"/><path d="M0 2.6a2.5 2.1 0 0 1 5 0" fill="none" stroke="#545d62" stroke-width=".9"/></pattern><pattern id="quilt" width="8" height="8" patternUnits="userSpaceOnUse"><rect width="8" height="8" fill="#cdb98a"/><path d="M4 0v8" stroke="#a8925f" stroke-width="1"/></pattern>',
  );

  /* ── Tarcza poziomu i trudność ───────────────────────────────────── */
  const DIFF = {
    easy: ['#2f6b2a', 'łatwy'],
    even: ['#b5851f', 'wyrównany'],
    hard: ['#9a2c22', 'groźny'],
  };
  function threat(e) {
    const diff = e.level + (e.boss ? 1 : 0) - (hero().level || 1);
    return diff <= -2 ? 'easy' : diff >= 2 ? 'hard' : 'even';
  }
  function shieldSVG(n, cls, size = 34) {
    const c = DIFF[cls] ? DIFF[cls][0] : '#24518a';
    return `<svg class="lvl39" width="${size}" height="${Math.round(size * 1.15)}" viewBox="0 0 30 34" aria-hidden="true"><path d="M15 1.5 28 6v10c0 8-5.6 13.6-13 16.5C7.6 29.6 2 24 2 16V6z" fill="${c}" stroke="#221c16" stroke-width="1.6"/><path d="M15 4.6 25 8.2v7.8c0 6.4-4.3 11-10 13.4C9.3 27 5 22.4 5 16V8.2z" fill="none" stroke="#fbf1dc" stroke-opacity=".55" stroke-width="1"/><text x="15" y="21.5" text-anchor="middle" font-family="Cormorant Garamond,Georgia,serif" font-weight="700" font-size="16" fill="#fbf1dc">${n}</text></svg>`;
  }
  window.Lvl39 = { threat, shieldSVG, DIFF };

  /* ── Karta na środku ekranu (Card39) ─────────────────────────────── */
  // Karta jest osobnym <dialog>: pokazuje się nad oknami (górna warstwa przeglądarki).
  const modal = el('dialog', { id: 'card39', 'aria-label': 'Karta' });
  modal.innerHTML = '<section class="c39"></section>';
  document.body.append(modal);
  const closeCard = () => {
    if (modal.open) modal.close();
    modal.firstElementChild.replaceChildren();
    modal.dispatchEvent(new Event('card39close'));
  };
  modal.addEventListener('click', (e) => {
    if (e.target === modal || e.target.closest('.x39')) closeCard();
  });
  modal.addEventListener('cancel', (e) => {
    e.preventDefault();
    closeCard();
  });
  const X =
    '<button class="x39 gcClose" aria-label="Zamknij kartę"><svg class="icon" aria-hidden="true"><use href="#ic-close"/></svg></button>';
  function showCard(html, cls = '') {
    const box = modal.firstElementChild;
    box.className = 'c39 ' + cls;
    box.innerHTML = X + html;
    if (!modal.open) {
      hideTip();
      modal.showModal();
    }
    box.scrollTop = 0;
    return box;
  }
  // Opis z dymku: pierwsza linia to tytuł, reszta to treść.
  function info(text) {
    const [title, ...rest] = String(text).split('\n');
    showCard(
      `<span class="c39Kicker">Opis</span><h3 class="c39Title">${esc(title)}</h3>${rest
        .filter(Boolean)
        .map((l) => `<p>${esc(l)}</p>`)
        .join('')}`,
      'info',
    );
  }
  const ATK_ICON = { normal: 'weapon', special: 'strong', power: 'special', react: 'shield' };
  // Treść karty postaci: dane z Card38 (o), rysunek z Chars39.
  function build(o, ent) {
    const isHero = ent === 'hero';
    const lvl = isHero ? hero().level || 1 : ent.level,
      cls = isHero ? 'self' : threat(ent);
    const sub = isHero
      ? (hero().mounted ? 'W siodle' : 'Pieszo') + ' · poziom ' + lvl
      : (o.observe ? 'Obserwacja · ' : '') +
        'poziom ' +
        lvl +
        ', <b style="color:' +
        DIFF[cls][0] +
        '">' +
        DIFF[cls][1] +
        '</b>' +
        (ent.boss ? ' · BOSS' : '');
    const bars = o.bars
      .filter((b) => b.max > 0)
      .map(
        (b) =>
          `<div class="c39Bar"><b>${Card38.help(b.tip, b.label)}</b><span><i style="width:${Math.round((Math.max(0, b.v) / b.max) * 100)}%;background:${b.col}"></i></span><em>${Math.max(0, b.v)}/${b.max}</em></div>`,
      )
      .join('');
    const fig = window.Chars39 ? Chars39.svgFor(isHero ? 'hero' : ent, 'karta') : '';
    const tiles = o.tiles
      .map(
        (t) =>
          `<div class="c39Tile"><b>${t.v}</b><small>${Card38.help(t.tip, t.label)}</small></div>`,
      )
      .join('');
    const rows = o.attacks
      .map(
        (r) => `<div class="c39Atk${r.locked ? ' locked' : ''}">
<span class="c39AtkIc">${icon(r.name === 'Szarża' ? 'charge' : ATK_ICON[r.dot] || 'weapon')}</span>
<div><b>${Card38.help(r.tip, r.name)}</b><div class="c39Tags"><span><i>Zasięg</i> ${r.range}</span><span class="${r.short ? 'short' : ''}"><i>Koszt</i> ${r.cost}</span><span><i>Obrażenia</i> ${r.dmg}</span></div>${r.sub ? `<small class="${r.subOff ? 'off' : ''}">${r.sub}</small>` : ''}</div></div>`,
      )
      .join('');
    return `<div class="c39Head">${shieldSVG(lvl, cls, 40)}<div><h3 class="c39Title">${o.title}</h3><p class="c39Sub">${sub}</p></div></div>
<div class="c39Bars">${bars}</div>
<div class="c39Body"><div class="c39Fig">${fig}</div><div class="c39Side"><p class="c39State ${o.state[0]}"><i></i><span><b>${o.state[1]}</b> ${o.state[2]}</span></p>${tiles}</div></div>
<div class="c39List"><span class="c39Kicker">Ataki</span>${rows}</div>`;
  }
  window.Card39 = {
    show: showCard,
    info,
    build,
    close: closeCard,
    esc,
    isOpen: () => modal.open,
    el: modal,
  };

  /* ── Nagłówek ────────────────────────────────────────────────────── */
  const head = el('div', { id: 'head39' });
  head.innerHTML = `<button id="face39" aria-label="Karta postaci"></button>
<div class="who39"><p class="name39"><b id="name39">Giermek</b> <span id="lvl39" class="lvlTag39">LVL 1</span></p><p id="sub39"></p></div>
<button id="menu39" class="hb39" aria-label="Menu gry">${icon('menu')}</button>`;
  $('hudHead').append(head);
  // Portret: w eksploracji okno postaci z zakładkami, w walce karta bojowa.
  $('face39').onclick = () => {
    if (fighting()) openCardFor('hero');
    else if (canAct()) panel('character');
  };
  // v42: menu uproszczone. Mapa, kronika i obóz mają własne przyciski, pełny ekran i pomoc są w Opcjach.
  const MENU = [
    ['person', 'Postać', () => panel('character')],
    ['bag', 'Ekwipunek', () => panel('gear')],
    ['horse', 'Koń', () => panel('horse')],
    ['menu', 'Opcje', () => panel('menu')],
  ];
  $('menu39').onclick = () => {
    if (!canAct() && !fighting()) return;
    const box = showCard(
      `<h3 class="c39Title">Menu</h3><div class="menu39">${MENU.map(([k, l], i) => `<button data-i="${i}">${icon(k)}<span>${l}</span></button>`).join('')}</div>`,
      'menu',
    );
    box.querySelectorAll('.menu39 button').forEach(
      (b) =>
        (b.onclick = () => {
          closeCard();
          MENU[+b.dataset.i][2]();
        }),
    );
  };

  /* ── Kronika pod mapą, przyciski na rogu mapy, oś tury ───────────── */
  $('view').append($('recent')); // kronika z powrotem na mapie, na przezroczystym tle
  const logBtn = el(
    'button',
    {
      id: 'log39',
      'aria-label': 'Kronika — cała historia',
      'data-help': 'Kronika\nCała historia zdarzeń z tej wyprawy.',
    },
    icon('log'),
  );
  logBtn.onclick = () => {
    if (canAct()) panel('logs');
  };
  $('recent').append(logBtn); // v42: mała ikona kroniki z prawej strony modułu
  const mapBtns = el('div', { id: 'mapbtn39' });
  $('view').append(mapBtns);
  const eyeOld = () =>
    [...$('toolRow').querySelectorAll('button')].find(
      (b) => b.querySelector('use')?.getAttribute('href') === '#ic-eye',
    );
  const eye = el(
    'button',
    {
      'aria-label': 'Pola widzenia wrogów',
      'data-help':
        'Pola widzenia\nNiebieski stożek: co widzisz Ty (strzałka to kierunek patrzenia). Żółte pola: dokąd patrzą wrogowie, wejście w nie zaczyna walkę.',
    },
    icon('eye'),
  );
  eye.onclick = () => {
    eyeOld()?.click();
    eye.setAttribute('aria-pressed', eyeOld()?.getAttribute('aria-pressed') || 'false');
  };
  // v42: zoom, pola widzenia i mapa w prawym dolnym rogu okna gry, od lewej do prawej.
  const mapBtn = el(
    'button',
    {
      id: 'map39',
      'aria-label': 'Mapa i zadania',
      'data-help': 'Mapa\nMapa lokalna oraz świat i zadania.',
    },
    icon('map'),
  );
  mapBtn.onclick = () => {
    if (canAct()) panel('map');
  };
  mapBtns.append($('zoom38'), eye, mapBtn);
  // Zoom: licznik ×1/×2 na ikonie (×2 = bliżej).
  const zoomBadge = () => {
    const z = $('zoom38');
    if (!z) return;
    const i = window.Zoom38 ? Zoom38.get() : Ustawienia.get('zoom');
    let b = z.querySelector('.badge39');
    if (!b) {
      b = el('b', { class: 'badge39' });
      z.append(b);
    }
    b.textContent = '×' + ((window.Zoom38 ? Zoom38.n : 3) - i);
  };
  $('zoom38').addEventListener('click', () => setTimeout(zoomBadge));
  addEventListener('keydown', (e) => {
    if (e.key === 'z' || e.key === 'Z') setTimeout(zoomBadge);
  });
  const axis = el('div', { id: 'axis39', hidden: '' });
  $('view').append(axis);

  /* ── Siatka akcji ────────────────────────────────────────────────── */
  const grid = el('div', { id: 'act39' });
  $('controls').append(grid);
  const tool = (k) =>
    [...$('toolRow').querySelectorAll('button')].find(
      (b) => b.querySelector('use')?.getAttribute('href') === '#ic-' + k,
    );
  const undoLeft = () => Math.min(5, history.length + (pending ? 1 : 0));
  // Poty w walce: tylko z pasa (v40). Każde miejsce w pasie to jedna mikstura.
  const potions = () =>
    (S.p.belt || []).map((k, i) => [
      { potion: k, name: window.Items40 ? Items40.POTNAME[k] : k, qty: 1 },
      i,
    ]);
  function wait39() {
    if (!canAct() || fighting() || tutorialLock() || S.scene || S.outcome) return;
    addTime(1);
    log('Czekasz chwilę w miejscu. Świat idzie dalej.');
    worldTick();
    save();
    render();
  }
  function act(spec) {
    const b = el('button', {
      class: 'a39' + (spec.cls ? ' ' + spec.cls : ''),
      'aria-label': spec.label,
      'data-help': spec.help || spec.label,
    });
    b.innerHTML =
      icon(spec.icon) +
      (spec.badge != null ? `<b class="badge39">${spec.badge}</b>` : '') +
      (spec.sub ? `<small>${spec.sub}</small>` : '') +
      (spec.locked ? `<span class="lock39">${icon('lock')}</span>` : '');
    if (spec.disabled) b.disabled = true;
    if (spec.pressed) b.setAttribute('aria-pressed', 'true');
    b.onclick = spec.run;
    return b;
  }
  // Koń: jedna ikona, trzy czynności — zsiądź / wsiądź (Chaber w kwadracie 7×7 wokół Ciebie) / gwizd (przybiega, kosztuje jego energię).
  const horseNear = () => {
    const h = S.p.horse,
      a = hero();
    return h && h.map === S.map && Math.max(Math.abs(h.x - a.x), Math.abs(h.y - a.y)) <= 3;
  };
  function whistleCost() {
    const h = S.p.horse,
      a = hero();
    if (!h || h.map !== S.map) return 4;
    return Math.min(6, 2 + Math.floor((Math.abs(h.x - a.x) + Math.abs(h.y - a.y)) / 10));
  }
  function callHorse() {
    const h = S.p.horse,
      cost = whistleCost();
    if (!h || h.power < cost) {
      log('Chaber jest zbyt zmęczony, żeby przybiec (potrzeba ' + cost + ' energii).');
      render();
      return;
    }
    toggleMount(); // poza walką toggleMount sam gwiżdże (whistle z travel-v36 nie jest globalny)
    if (hero().mounted) {
      h.power = Math.max(0, h.power - cost);
      log('Chaber przybiega na gwizd (−' + cost + ' energii).');
      render();
      save();
    }
  }
  function horseSpec() {
    if (mounted())
      return {
        icon: 'dismount',
        label: 'Zsiądź z konia',
        help: 'Zsiądź [R]\nChaber zostaje na miejscu.',
        sub: 'zsiądź',
        run: () => toggleMount(),
      };
    if (horseNear())
      return {
        icon: 'mount',
        label: 'Wsiądź na Chabra',
        help: 'Wsiądź [R]\nChaber jest blisko (do 3 pól), dosiadasz go od razu.',
        sub: 'wsiądź',
        run: () => toggleMount(),
      };
    return {
      icon: 'whistle',
      label: 'Gwizd na Chabra',
      help:
        'Gwizd [H]\nChaber jest daleko. Przybiega na gwizd i od razu go dosiadasz.\nKosztuje go ' +
        whistleCost() +
        ' energii.',
      sub: 'gwizd',
      run: callHorse,
    };
  }
  const clickOld = (b) => () => b && !b.disabled && b.click();
  function specs() {
    const combat = fighting(),
      horse = mounted(),
      list = [];
    const atk = (i) => $('attack' + i);
    const undoSpec = {
      icon: 'undo',
      label: 'Cofnij, zostało ' + undoLeft() + ' z 5',
      help:
        'Cofnij [Z]\nCofasz ostatni ruch. Możesz cofnąć do 5 ruchów wstecz.\nZostało: ' +
        undoLeft() +
        ' z 5.',
      badge: undoLeft() + '<i>/5</i>',
      sub: 'cofnij',
      cls: 'undo39',
      disabled: !undoLeft(),
      run: () => undo(),
    };
    const pots = potions(),
      potSpec = {
        icon: 'pot',
        label: 'Poty: ' + pots.reduce((s, [it]) => s + (it.qty || 1), 0),
        help: 'Poty\nMikstury z pasa. Stuknij, aby wybrać i wypić.\nW walce wypicie kończy Twoją turę. Pas uzupełnisz z sakwy poza walką.',
        badge: pots.reduce((s, [it]) => s + (it.qty || 1), 0),
        sub: 'poty',
        disabled: !pots.length,
        cls: 'pot39',
        run: togglePots,
      };
    if (combat) {
      const a0 = atk(0),
        a1 = atk(1),
        a2 = atk(2);
      list.push({
        icon: 'weapon',
        label: horse ? 'Cios z siodła' : 'Zwykły atak',
        sub: 'cios',
        help: a0?.dataset.help,
        cls: 'primary',
        disabled: a0?.disabled,
        run: clickOld(a0),
      });
      if (horse) {
        list.push({
          icon: 'charge',
          label: 'Szarża',
          sub: 'szarża',
          help: a1?.dataset.help,
          locked: a1?.classList.contains('lockedAtk'),
          disabled: a1?.disabled,
          run: clickOld(a1),
        });
        list.push({
          icon: 'shield',
          label: 'Obrona',
          sub: 'obrona',
          help: tool('shield')?.dataset.help,
          run: clickOld(tool('shield')),
        });
        list.push({
          icon: 'dismount',
          label: 'Zsiądź z Chabra',
          help: 'Zsiądź [R]\nW walce zmiana dosiadania kosztuje 1 ruch.',
          sub: 'zsiądź',
          run: () => toggleMount(),
        });
        if (window.AkcjeWalki) list.push(...window.AkcjeWalki());
        list.push(potSpec, undoSpec);
      } else {
        list.push({
          icon: 'strong',
          label: 'Mocny cios',
          sub: 'mocny',
          help: a1?.dataset.help,
          locked: a1?.classList.contains('lockedAtk'),
          disabled: a1?.disabled,
          run: clickOld(a1),
        });
        list.push({
          icon: 'special',
          label: 'Zamach',
          sub: 'zamach',
          help: a2?.dataset.help,
          // v83: lekcja Dobromira — podświetlony i przepuszczany przez blokadę (init-02.js)
          cls: tutorialLock() ? 'tutorial' : '',
          locked: a2?.classList.contains('lockedAtk'),
          disabled: a2?.disabled,
          run: clickOld(a2),
        });
        list.push({
          icon: 'shield',
          label: 'Obrona',
          sub: 'obrona',
          help: tool('shield')?.dataset.help,
          run: clickOld(tool('shield')),
        });
        // v60.8: dodatkowe akcje walki (broń podręczna i okazja, okazja-v60.js; też w siodle)
        if (window.AkcjeWalki) list.push(...window.AkcjeWalki());
        list.push(potSpec, undoSpec);
        if (S.p.horse && !S.p.horse.fled)
          list.push({
            icon: 'mount',
            label: 'Wsiądź na Chabra',
            help: 'Wsiądź [R]\nGdy Chaber stoi obok. W walce kosztuje 1 ruch.',
            sub: 'wsiądź',
            run: () => toggleMount(),
          });
      }
    } else {
      list.push({
        icon: 'talk',
        label: 'Rozmowa',
        sub: 'rozmowa',
        help: 'Rozmowa [F]\nPorozmawiaj z kimś, kto stoi obok.',
        run: () => talk(),
      });
      list.push(horseSpec());
      const gal = S.travel36?.mode === 'gallop';
      list.push({
        icon: gal ? 'ride2' : 'ride1',
        label: 'Tryb jazdy: ' + (gal ? 'galop' : 'stęp'),
        help:
          'Tryb jazdy [G]\nStęp: jedno pole na krok. Galop: kilka pól na krok, męczy Chabra.\nTeraz: ' +
          (gal ? 'galop' : 'stęp') +
          '.',
        sub: gal ? 'galop' : 'stęp',
        disabled: !horse,
        run: () => {
          $('gallop36')?.click();
          render();
        },
      });
      list.push({
        icon: 'camp',
        label: 'Obóz',
        sub: 'obóz',
        help: 'Obóz [E]\nOdpoczynek, posiłek, przygotowanie prowiantu.',
        run: () => panel('camp'),
      });
      list.push(undoSpec);
      list.push({
        icon: 'wait',
        label: 'Czekaj',
        help: 'Czekaj\nPomijasz ruch: stoisz w miejscu, a świat idzie dalej.\nPrzyda się, gdy chcesz przeczekać patrol albo zastawić zasadzkę.',
        sub: 'czekaj',
        run: wait39,
      });
    }
    return list;
  }
  function renderGrid() {
    grid.replaceChildren(...specs().map(act));
    // v76: w walce więcej przycisków mieści się w 4 kolumnach (2 rzędy), więc okno gry nie podskakuje.
    grid.classList.toggle('cols4', grid.children.length > 6 && grid.children.length <= 8);
    grid.classList.toggle('cols5', grid.children.length > 8);
  }

  /* ── Poty: dymek nad przyciskiem ─────────────────────────────────── */
  const pop = el('div', { id: 'pot39', hidden: '' });
  document.body.append(pop);
  const POT = {
    hp: ['Życie', 16, '#b8402f'],
    sta: ['Stamina', 18, '#c99a2e'],
    power: ['Moc', 12, '#5f6ab0'],
  };
  function togglePots() {
    if (!pop.hidden) {
      pop.hidden = true;
      return;
    }
    const list = potions();
    if (!list.length) return;
    const capB = window.Items40 ? Items40.beltCap() : list.length;
    pop.innerHTML =
      `<div class="pot39Head"><b>Pas · ${list.length}/${capB}</b><span>stuknij, aby wypić${fighting() ? ' · kończy turę' : ''}</span></div><div class="pot39List">` +
      list
        .map(([it, i]) => {
          const p = POT[it.potion] || ['?', 0, '#888'];
          return `<button data-i="${i}" aria-label="Wypij: ${esc(it.name)}"><span class="flask39">${window.Chars39 ? Chars39.potionSVG(it.potion) : icon('pot')}</span><b>+${p[1]} ${p[0]}</b><small>${esc(it.name)}</small></button>`;
        })
        .join('') +
      '</div>';
    pop.querySelectorAll('button[data-i]').forEach(
      (b) =>
        (b.onclick = () => {
          pop.hidden = true;
          const why = Items40.drink('belt', +b.dataset.i);
          if (why) log(why, 'miss');
          render();
        }),
    );
    const anchor = grid.querySelector('.pot39');
    pop.hidden = false;
    if (anchor) {
      const r = anchor.getBoundingClientRect(),
        hr = $('hud').getBoundingClientRect();
      pop.style.left = hr.left + 12 + 'px';
      pop.style.width = hr.width - 24 + 'px';
      pop.style.bottom = innerHeight - r.top + 12 + 'px';
      pop.style.setProperty('--ax', r.left + r.width / 2 - hr.left - 12 + 'px');
    }
  }
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!pop.hidden && !pop.contains(e.target) && !e.target.closest('.pot39')) pop.hidden = true;
    },
    true,
  );

  /* ── Oś tury ─────────────────────────────────────────────────────── */
  const STC = { ready: '#5fae4f', guard: '#4f8fd6', tired: '#e0903a', stun: '#a77fe0' };
  function renderAxis() {
    const combat = fighting();
    axis.hidden = !combat;
    if (!combat) {
      axis.replaceChildren();
      return;
    }
    const enemies = (replay?.enemies || map().enemies).filter(
      (x) => S.combat.ids.includes(x.id) && x.hp > 0,
    );
    const actor = replay?.actor;
    const act = actor && actor.id ? actor.id : busy ? null : 'hero';
    const chip = (ent, name, st, lvl, cls) => {
      const id = ent === 'hero' ? 'hero' : ent.id;
      const port = window.Chars39 ? Chars39.svgFor(ent, 'portrait') : '';
      return `<button class="ax39${act === id ? ' active' : ''}${ent !== 'hero' && id === target ? ' target' : ''}" data-id="${id}" aria-label="${esc(name)}">
<span class="axFace">${port}</span><span class="axName">${esc(name)}</span>${lvl != null ? `<span class="axLvl">${shieldSVG(lvl, cls, 16)}</span>` : ''}<i class="axSt" style="background:${STC[st] || STC.ready}"></i></button>`;
    };
    const a = hero();
    let h =
      `<span class="axRound">RUNDA ${S.combat.round || 1}</span>` +
      chip('hero', 'Ty', a.guard ? 'guard' : 'ready', null);
    for (const e of enemies)
      h +=
        `<span class="axArr">${icon('mv1')}</span>` +
        chip(e, TYPES[e.type].name.split(' ')[0], enemyStatus38(e)[0], e.level, threat(e));
    axis.innerHTML = h;
    // v40: stuknięcie zaznacza cel, przytrzymanie albo prawy przycisk otwiera kartę.
    axis.querySelectorAll('.ax39').forEach((b) =>
      pressable(
        b,
        () => {
          const id = b.dataset.id;
          if (id !== 'hero' && fighting()) {
            target = id;
            render();
          }
        },
        () => openCardFor(b.dataset.id),
      ),
    );
  }
  // Karta na tap (wróg / bohater): przez enemycard-v38 (window.openCard38).
  const openCardFor = (id) => window.openCard38 && openCard38(id);
  // Przycisk: krótkie stuknięcie = tap(), przytrzymanie 0,45 s albo prawy przycisk = hold().
  function pressable(b, tap, hold) {
    let t = null,
      held = false,
      sx = 0,
      sy = 0;
    b.addEventListener('pointerdown', (e) => {
      if (e.button > 0) return;
      held = false;
      sx = e.clientX;
      sy = e.clientY;
      clearTimeout(t);
      b.classList.add('pressing');
      t = setTimeout(() => {
        held = true;
        b.classList.remove('pressing');
        if (navigator.vibrate)
          try {
            navigator.vibrate(12);
          } catch (x) {}
        hold();
      }, 450);
    });
    const stop = () => {
      clearTimeout(t);
      b.classList.remove('pressing');
    };
    b.addEventListener('pointermove', (e) => {
      if (Math.hypot(e.clientX - sx, e.clientY - sy) > 10) stop();
    });
    b.addEventListener('pointerup', stop);
    b.addEventListener('pointercancel', stop);
    b.addEventListener('pointerleave', stop);
    b.addEventListener('contextmenu', (e) => {
      e.preventDefault();
      if (!held) {
        stop();
        held = true;
        hold();
      }
    });
    b.addEventListener('click', (e) => {
      if (held) {
        held = false;
        e.preventDefault();
        return;
      }
      tap();
    });
    b.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' && e.shiftKey) {
        e.preventDefault();
        hold();
      }
    });
  }

  /* ── Ruch stuknięciem w walce: podgląd i potwierdzenie ───────────── */
  let preview = null; // {x,y,path:[[dx,dy],...]}
  const allowance = () => S.combat.moveAllowance36 ?? (mounted() ? 2 : 1);
  function reachable() {
    const a = hero(),
      left = allowance() - (S.combat.movesUsed || 0),
      out = new Map();
    if (left <= 0 || !canAct() || busy || replay) return out;
    const q = [[a.x, a.y, []]],
      seen = new Set([a.x + ',' + a.y]);
    while (q.length) {
      const [x, y, path] = q.shift();
      if (path.length >= left) continue;
      for (const [dx, dy] of [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1],
      ]) {
        const nx = x + dx,
          ny = y + dy,
          k = nx + ',' + ny;
        if (seen.has(k) || blocked(nx, ny) || occupied(nx, ny)) continue;
        seen.add(k);
        const p = path.concat([[dx, dy]]);
        out.set(k, p);
        q.push([nx, ny, p]);
      }
    }
    return out;
  }
  async function walk(path) {
    for (const d of path) {
      if (!fighting() || !canAct()) break;
      move(...d);
      await new Promise((r) => setTimeout(r, 380));
      while (busy) await new Promise((r) => setTimeout(r, 60));
    }
  }
  let down = null;
  $('world').addEventListener(
    'pointerdown',
    (e) => {
      down = { x: e.clientX, y: e.clientY };
    },
    true,
  );
  $('world').addEventListener(
    'pointerup',
    (e) => {
      if (!down || titleActive) {
        down = null;
        return;
      }
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y) > 8;
      down = null;
      if (moved || !fighting() || !canAct()) return;
      const r = $('world').getBoundingClientRect();
      const tx = Math.floor(((e.clientX - r.left) / cam.scale + Math.round(cam.x)) / T),
        ty = Math.floor(((e.clientY - r.top) / cam.scale + Math.round(cam.y)) / T);
      const a = hero();
      if (tx === a.x && ty === a.y) return; // bohater: karta (enemycard-v38)
      if (map().enemies.some((x) => x.hp > 0 && x.x === tx && x.y === ty)) return; // wróg: karta
      e.stopImmediatePropagation();
      const path = reachable().get(tx + ',' + ty);
      if (!path) {
        preview = null;
        draw();
        return;
      }
      if (preview && preview.x === tx && preview.y === ty) {
        preview = null;
        walk(path);
        return;
      }
      preview = { x: tx, y: ty, path };
      draw();
    },
    true,
  );
  draw = function () {
    old.draw();
    if (!S || titleActive || !fighting() || replay || busy) return;
    const reach = reachable();
    if (!reach.size) return;
    const c = $('world').getContext('2d'),
      dpr = Math.min(devicePixelRatio || 1, 2),
      s = T * cam.scale;
    const sx = (x) => (x * T - Math.round(cam.x)) * cam.scale,
      sy = (y) => (y * T - Math.round(cam.y)) * cam.scale;
    c.save();
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const k of reach.keys()) {
      const [x, y] = k.split(',').map(Number);
      c.fillStyle = 'rgba(244,234,210,.22)';
      c.fillRect(sx(x) + 1, sy(y) + 1, s - 2, s - 2);
      c.strokeStyle = 'rgba(255,244,214,.7)';
      c.lineWidth = 1;
      c.strokeRect(sx(x) + 1.5, sy(y) + 1.5, s - 3, s - 3);
    }
    if (preview && reach.has(preview.x + ',' + preview.y)) {
      const a = hero();
      let x = a.x,
        y = a.y;
      c.strokeStyle = '#8e2b20';
      c.lineWidth = 3;
      c.setLineDash([6, 4]);
      c.beginPath();
      c.moveTo(sx(x) + s / 2, sy(y) + s / 2);
      for (const [dx, dy] of preview.path) {
        x += dx;
        y += dy;
        c.lineTo(sx(x) + s / 2, sy(y) + s / 2);
      }
      c.stroke();
      c.setLineDash([]);
      c.lineWidth = 3;
      c.strokeRect(sx(preview.x) + 2, sy(preview.y) + 2, s - 4, s - 4);
      const n = preview.path.length,
        txt = n + (n === 1 ? ' ruch' : ' ruchy') + ' · stuknij znów';
      c.font = '700 12px "Alegreya Sans",system-ui';
      const w = c.measureText(txt).width + 14;
      const bx = Math.max(
          4,
          Math.min(sx(preview.x) + s / 2 - w / 2, $('world').clientWidth - w - 4),
        ),
        by = sy(preview.y) + s + 4;
      c.fillStyle = '#f4ead2';
      c.fillRect(bx, by, w, 20);
      c.strokeStyle = '#4a3220';
      c.lineWidth = 1.5;
      c.strokeRect(bx + 0.5, by + 0.5, w - 1, 19);
      c.fillStyle = '#2b1d12';
      c.textAlign = 'left';
      c.textBaseline = 'middle';
      c.fillText(txt, bx + 7, by + 10.5);
    }
    c.restore();
  };

  /* ── Kamera: bohater zawsze na środku okna (pod osią tury w walce) ── */
  // v60.2: bez getBoundingClientRect w każdej klatce (wymuszało przeliczenie układu strony);
  // wysokość okna gry z VH() (pamięć w wydajnosc-v61.js), oś tury czytana tylko w walce.
  let ramka = null; // obramowanie okna gry (getBoundingClientRect liczy je do wysokości)
  addEventListener('resize', () => (ramka = null));
  if (window.ResizeObserver) new ResizeObserver(() => (ramka = null)).observe($('view'));
  camera = function () {
    if (window.camScale38) {
      cam.follow = true;
      cam.scale = camScale38();
    } else old.camera();
    const w = VW(),
      v = $('view');
    if (ramka === null && v.clientHeight) ramka = v.offsetHeight - v.clientHeight;
    const h = VH() + (ramka || 0);
    let top = 0;
    if (fighting() && !axis.hidden)
      top = axis.getBoundingClientRect().bottom - $('view').getBoundingClientRect().top;
    const a = entityVisual(replay?.actor || hero(), 'actor');
    cam.x = a.x * T + 16 - (w * 0.5) / cam.scale;
    cam.y = a.y * T + 16 - ((top + h) * 0.5) / cam.scale;
  };

  /* ── Przytrzymanie = karta na środku ─────────────────────────────── */
  tooltip = function (text, x, y) {
    if (typeof hold !== 'undefined' && hold && hold.long) {
      hideTip();
      info(text);
      return;
    }
    return old.tooltip(text, x, y);
  };

  /* ── Render ──────────────────────────────────────────────────────── */
  Hooks.wrap('render', function (next) {
    next();
    if (!S || titleActive) return;
    const a = hero();
    $('name39').textContent = a.name || 'Giermek';
    $('lvl39').textContent = 'LVL ' + (a.level || 1);
    const where = $('location').textContent.trim(),
      when = $('clock').textContent.trim();
    // Każda część w osobnym spanie: w pionie jedna linia z kropkami, w poziomie osobne wiersze (poziom.css).
    const dot = '<span class="dot39"> · </span>';
    $('sub39').innerHTML =
      '<span class="loc39">' +
      esc(where) +
      '</span>' +
      (when ? dot + '<span class="when39">' + esc(when) + '</span>' : '') +
      (fighting()
        ? dot +
          '<span class="fight39"><b>walka ' +
          (a.mounted ? 'konna' : 'piesza') +
          ', runda ' +
          (S.combat.round || 1) +
          '</b></span>'
        : '');
    if (window.Chars39) {
      const f = Chars39.svgFor('hero', 'face');
      if ($('face39').dataset.k !== f.length + '') {
        $('face39').innerHTML = f;
        $('face39').dataset.k = f.length + '';
      }
    }
    for (const sp of $('bars').querySelectorAll('.bar span'))
      sp.textContent = sp.textContent
        .replace('Chaber — energia', 'Chaber')
        .replace('Moc zablokowana', 'Moc');
    if (!fighting()) preview = null;
    renderGrid();
    renderAxis();
    eye.setAttribute('aria-pressed', eyeOld()?.getAttribute('aria-pressed') || 'false');
    zoomBadge();
  });

  console.log('[ui-v39] załadowany — interfejs „Skóra i pergamin”.');
})();
