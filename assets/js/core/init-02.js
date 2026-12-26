'use strict';

document.addEventListener(
  'pointerover',
  (e) => {
    if (!busy && e.pointerType === 'mouse') {
      let b = helpTarget(e);
      if (b && !b.disabled) tooltip(b.dataset.help, e.clientX, e.clientY);
    }
  },
  true,
);

document.addEventListener(
  'pointerup',
  () => {
    stopHold();
    if (!hold) return;
    clearTimeout(hold.timer);
    if (hold.long) {
      suppress = { b: hold.b, until: Date.now() + 1000 };
      tipTimer = setTimeout(hideTip, 3500);
    }
    hold = null;
  },
  true,
);

document.addEventListener(
  'pointercancel',
  () => {
    stopHold();
    clearTimeout(hold?.timer);
    hold = null;
    hideTip();
  },
  true,
);

document.addEventListener(
  'click',
  (e) => {
    if (suppress && Date.now() < suppress.until && suppress.b.contains(e.target)) {
      e.preventDefault();
      e.stopImmediatePropagation();
      suppress = null;
    }
  },
  true,
);

document.addEventListener('focusout', hideTip);

document.addEventListener('pointerout', (e) => {
  let b = helpTarget(e);
  if (e.pointerType === 'mouse' && b && !b.contains(e.relatedTarget)) hideTip();
});

for (let b of $('pad').querySelectorAll('button')) {
  b.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    if (!canAct() || (fighting() && !tutorialLock())) return; // w walce kursor: joystick w sterowanie-v86.js
    let d = [+b.dataset.dx, +b.dataset.dy];
    heldDirection = fighting() ? null : d;
    lastStep = performance.now();
    move(...d);
    b.setPointerCapture(e.pointerId);
  });
  b.addEventListener('pointerup', stopHold);
  b.addEventListener('pointercancel', stopHold);
}

const LANDSCAPES = [
  'Dolina o świcie',
  'Zamek nad rzeką',
  'Jesienny trakt',
  'Strażnica w górach',
  'Brzezina o zmierzchu',
];

for (let i = 0; i < 5; i++) {
  let b = document.createElement('button');
  b.dataset.index = i;
  b.textContent = i + 1;
  b.setAttribute('aria-label', LANDSCAPES[i]);
  b.onclick = () => {
    landscape = i;
    drawLandscape();
  };
  $('landscapeDots').append(b);
}

const world = $('world');

world.addEventListener('pointerdown', (e) => {
  if (titleActive || busy || e.button !== 0) return;
  world.setPointerCapture(e.pointerId);
  drag = { id: e.pointerId, x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, moved: false };
  hideTip();
});

world.addEventListener('pointermove', (e) => {
  if (titleActive || busy) return;
  if (drag && drag.id === e.pointerId) {
    let dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (Math.hypot(dx, dy) > 8) drag.moved = true;
    if (drag.moved) {
      cam.follow = false;
      cam.x = Math.max(-400, Math.min(1400, drag.cx - dx / cam.scale));
      cam.y = Math.max(-350, Math.min(1100, drag.cy - dy / cam.scale));
      draw();
    }
    return;
  }
  if (e.pointerType === 'mouse') {
    let h = hit(e.clientX, e.clientY);
    if (h) tooltip(h.text, e.clientX, e.clientY);
    else hideTip();
  }
});

world.addEventListener('pointerup', (e) => {
  if (!drag || busy || drag.id !== e.pointerId) return;
  let moved = drag.moved;
  drag = null;
  if (world.hasPointerCapture(e.pointerId)) world.releasePointerCapture(e.pointerId);
  if (moved) return;
  if (fighting()) {
    if ($('cardModal').hidden) Kursor87.dotknij(e.clientX, e.clientY);
    return;
  }
  let h = hit(e.clientX, e.clientY);
  if (!h) return;
  if (h.e) {
    target = h.e.id;
    render();
  } else if (h.npc) talk(h.npc);
  else if (h.lup) Lupy82.klik(h.lup);
  else {
    let d = open('Na szlaku');
    para(d, h.text);
  }
});

world.addEventListener('pointercancel', () => (drag = null));

world.addEventListener('pointerleave', hideTip);

const DIRS = {
  w: [0, -1],
  arrowup: [0, -1],
  s: [0, 1],
  arrowdown: [0, 1],
  a: [-1, 0],
  arrowleft: [-1, 0],
  d: [1, 0],
  arrowright: [1, 0],
};

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    hideTip();
    stopHold();
    Kursor87.zamknij();
    return;
  }
  if ($('dialog').open) {
    if (e.repeat) return;
    let n = +e.key;
    if (n >= 1 && n <= 9 && choiceHandlers[n - 1] && !choiceHandlers[n - 1].disabled) {
      e.preventDefault();
      choiceHandlers[n - 1].click();
    } else if (
      e.key === 'Enter' &&
      !$('progressButton').hidden &&
      document.activeElement?.tagName !== 'BUTTON'
    ) {
      e.preventDefault();
      $('progressButton').click();
    }
    return;
  }
  if (titleActive || busy) return;
  let k = e.key.toLowerCase();
  if (fighting() && !tutorialLock()) {
    // W walce klawisze przesuwają kursor, a Enter albo spacja zatwierdza opcję z dużego przycisku.
    if (DIRS[k]) {
      e.preventDefault();
      if (e.repeat && performance.now() - lastStep < 110) return;
      lastStep = performance.now();
      Kursor87.rusz(...DIRS[k]);
      return;
    }
    if ((k === 'enter' || k === ' ') && !document.activeElement?.matches('button:focus-visible')) {
      e.preventDefault();
      if (!e.repeat) Kursor87.zatwierdz();
      return;
    }
  }
  if (DIRS[k]) {
    e.preventDefault();
    if (!e.repeat) {
      wcisniete = wcisniete.filter((x) => x !== k).concat(k);
      lastStep = performance.now();
      heldDirection = fighting() ? null : DIRS[k];
      move(...DIRS[k]);
    } else if (!heldDirection && !fighting() && canAct() && wcisniete.at(-1) === k) {
      // v60.1: klawisz wciąż trzymany po scenie, oknie albo puszczeniu innej strzałki: idziemy dalej
      heldDirection = DIRS[k];
    }
    return;
  }
  if (e.repeat) return;
  if (k === 'z') undo();
  if (k === 'e') defend();
  if (k === 'r') toggleMount();
  if (k === 'f') talk();
  if (k === 'm') panel('map');
  if (k === '?') panel('help');
  if (['1', '2', '3'].includes(k)) attack(+k - 1);
  if (k === 'tab') {
    e.preventDefault();
    let es = map().enemies.filter((e) => !fighting() || S.combat.ids.includes(e.id)),
      i = es.findIndex((e) => e.id === target);
    target = es[(i + 1) % es.length]?.id;
    render();
  }
});

// v60.1: kolejność wciśniętych strzałek. Puszczenie innej strzałki niż ta, w którą idziesz,
// nie zatrzymuje marszu; po puszczeniu bieżącej idziesz w poprzednio wciśniętą, jeśli wciąż trzymana.
let wcisniete = [];
const tenSamKierunek = (a, b) => !!a && !!b && a[0] === b[0] && a[1] === b[1];
document.addEventListener('keyup', (e) => {
  let k = e.key.toLowerCase();
  if (!DIRS[k]) return;
  wcisniete = wcisniete.filter((x) => x !== k);
  if (!heldDirection || !tenSamKierunek(heldDirection, DIRS[k])) return;
  let dalej = wcisniete.at(-1);
  if (dalej && !tenSamKierunek(DIRS[dalej], DIRS[k]) && !fighting()) heldDirection = DIRS[dalej];
  else if (!dalej) stopHold();
});
window.addEventListener('blur', () => {
  wcisniete = [];
  stopHold();
});

window.addEventListener('resize', () => {
  if (titleActive) drawLandscape();
  else {
    positionLog();
    draw();
  }
  scheduleScroll();
});

document.addEventListener('fullscreenchange', () => {
  updateTitleFullscreen();
  setTimeout(() => {
    if (titleActive) drawLandscape();
    else {
      positionLog();
      draw();
    }
    scheduleScroll();
  }, 60);
});

window.addEventListener('blur', () => {
  stopHold();
  clearTimeout(hold?.timer);
  hold = null;
  drag = null;
  hideTip();
});

window.addEventListener('error', (e) => ($('error').textContent = e.message));

const originalSync32 = syncHorse;

syncHorse = function () {
  if (hero().mounted) originalSync32();
  else followHorse32();
};

const originalDamage32 = damage;

damage = function (i) {
  let r = originalDamage32(i);
  if (i === 0 && mounted() && !mountedCounter32(map().enemies.find((e) => e.id === target)))
    r = r.map((n) => Math.round(n * 1.25));
  return r;
};

const originalMove32 = move;

move = function (dx, dy) {
  if (tutorialLock() && !$('dialog').open) {
    tutorialPrompt32();
    return;
  }
  if (!canAct()) return;
  let a = hero(),
    start = { x: a.x, y: a.y, map: S.map },
    riding = mounted(),
    steps = riding ? 2 : 1;
  if (!fighting()) {
    let before = clone(S);
    for (let j = 0; j < steps; j++) {
      let x = a.x,
        y = a.y;
      originalMove32(dx, dy);
      if (
        (a.x === x && a.y === y) ||
        S.map !== start.map ||
        S.scene ||
        S.outcome ||
        $('dialog').open ||
        fighting() ||
        busy
      )
        break;
    }
    if (a.x !== start.x || a.y !== start.y || S.map !== start.map) {
      history.push(before);
      history = history.slice(-5);
      if (S.map === start.map && !fighting())
        motions.set('actor', {
          from: { x: start.x, y: start.y },
          to: { x: a.x, y: a.y },
          start: performance.now(),
          duration: riding ? 270 : 160,
        });
      reveal32();
      render();
      save();
    }
    return;
  }
  stopHold();
  if (S.combat.movesUsed >= moveBudget()) {
    log('Ruch wykorzystany. Zaatakuj albo użyj obrony.');
    render();
    return;
  }
  let moved = 0;
  for (let j = 0; j < steps && S.combat.movesUsed < moveBudget(); j++) {
    let x = a.x + dx,
      y = a.y + dy;
    if (blocked(x, y) || occupied(x, y)) break;
    begin();
    for (let e of map().enemies) {
      if (
        !S.combat.ids.includes(e.id) ||
        S.combat.reactions[e.id] ||
        !line(e, a, TYPES[e.type].range, e.id)
      )
        continue;
      S.combat.reactions[e.id] = true;
      applyEnemyStrike(e, true);
      if (a.hp <= 0) break;
    }
    if (a.hp <= 0) break;
    let before = snapshot(),
      old = { x: a.x, y: a.y };
    a.dir = direction(dx, dy);
    a.x = x;
    a.y = y;
    syncHorse();
    if (asMaster()) {
      S.p.x = old.x;
      S.p.y = old.y;
      S.p.dir = a.dir;
    }
    record({ kind: 'move', entity: 'actor', from: old, to: { x, y }, targets: [] }, before);
    S.combat.movesUsed++;
    moved++;
    pickup();
    reveal32();
    if (map().exits.some((e) => exitContains33(e, x, y))) break;
  }
  if (!moved && a.hp > 0) {
    log('Droga zablokowana.');
    render();
    return;
  }
  if (a.hp <= 0 && S.map === 'road3' && !S.prologue.done) prologueFatal();
  save();
  playTimeline(() => {
    render();
    let e = map().exits.find((e) => exitContains33(e, a.x, a.y));
    if (e && a.hp > 0) useExit(e);
    resumeScene();
  });
};

document.addEventListener(
  'keydown',
  (e) => {
    if (e.target.closest('input,select,textarea')) return;
    if (
      tutorialLock() &&
      !$('dialog').open &&
      [
        'w',
        'a',
        's',
        'd',
        'arrowup',
        'arrowdown',
        'arrowleft',
        'arrowright',
        '1',
        '2',
        'e',
        'r',
        'f',
        'z',
        'm',
      ].includes(e.key.toLowerCase())
    ) {
      e.preventDefault();
      e.stopImmediatePropagation();
      tutorialPrompt32();
    }
  },
  true,
);

document.addEventListener(
  'click',
  (e) => {
    if (
      tutorialLock() &&
      !$('dialog').open &&
      e.target.closest('#hud button') &&
      !e.target.closest('#attack2, button.tutorial')
    ) {
      e.preventDefault();
      e.stopImmediatePropagation();
      tutorialPrompt32();
    }
  },
  true,
);

$('world').addEventListener(
  'pointermove',
  (e) => {
    if (drag) {
      drag.moved = false;
      drag.x = e.clientX;
      drag.y = e.clientY;
    }
    e.stopImmediatePropagation();
  },
  true,
);


Hooks.wrap('render', function (originalRender32) {
  originalRender32();
  if (!S || titleActive) return;
  for (let i = 0; i < 3; i++) {
    let b = $('a' + i),
      range =
        i === 1 && mounted()
          ? chargeRange32(map().enemies.find((e) => e.id === target))
          : damage(i);
    if (i === 2 && (mounted() || (!asMaster() && !S.p.specialUnlocked))) continue;
    b.textContent =
      range.join('–') +
      ' DMG\n' +
      (i === 1 && mounted()
        ? '15 KOŃ ·6 STA'
        : attackCost(i) + ' STA' + (i === 0 && mounted() ? ' ·4 KOŃ' : ''));
  }
  if (tutorialLock() && !busy)
    for (let b of document.querySelectorAll('#hud button')) b.disabled = false;
  if (mounted()) {
    $('attack0').dataset.help +=
      '\nCios konny: +25% obrażeń (bez premii na włóczników/olbrzymów). Koszt: 4 energii Chabra.';
    $('attack1').dataset.help +=
      '\nObrażenia: ' +
      chargeRange32(map().enemies.find((e) => e.id === target)).join('–') +
      '. Przeciw włócznikom/olbrzymom szarża ma połowę obrażeń.';
  }
});

HELP.controls[1] =
  'WASD/strzałki lub D-pad: pieszo 1 pole, konno do 2 pól. Przeszkody i wyjścia sprawdzane po każdym kroku. Kamera jest przy bohaterze, bez rozglądania przez przeciąganie.\n1 — zwykły atak. 2 — ciężki lub szarża. 3 — specjalny pieszo. E — obrona/obóz. R — koń. F — rozmowa. M — mapa. Z — cofnij jedną z 5 tur, także w eksploracji. I — sakwa.\nW walce strzałki i joystick przesuwają kursor. Duży przycisk (albo Enter) robi to, na co pozwala pole pod kursorem: cios albo krok. Możesz też dotknąć pola i wybrać opcję z łuku nad nim.';

HELP.mounted[1] =
  'Wykrycie przeciwnika nie powoduje zsiadania. Pierwsza tura pozwala na szarżę, jeśli cel jest 2 pola po prostej i istnieje bezpieczny odjazd.\nZwykły cios: +25% obrażeń, koszt 4 energii Chabra oraz normalnej staminy. Z siodła przyjmujesz o 20% mniej obrażeń od zwykłych wrogów. Włócznicy i olbrzymi ignorują te premie; szarża na nich zadaje połowę obrażeń i nie eliminuje automatycznie z zaskoczenia.\nObrona odnawia +3 energii Chabra. Przy 0 energii koń wycofuje się, a Ty walczysz pieszo. Nie dosiądziesz go ponownie w tej walce. Po walce odpocznij. Zsiadanie i wsiadanie w walce kończy turę. Chaber podąża za pieszym bohaterem po dostępnej drodze; wycofany koń nie wraca pod ostrza w trakcie walki.';

HELP.charge[1] +=
  '\nWersja v32: wejście do walki nie zrzuca z siodła. Włócznicy i olbrzymi otrzymują połowę normalnego przedziału obrażeń szarży. Przy zerowej energii po akcji Chaber wycofuje się.';

const fullscreen32 = () => parent.postMessage({ type: 'giermek-fullscreen' }, '*');

toggleFullscreen = fullscreen32;

for (let b of document.querySelectorAll('[data-help]'))
  if (b.dataset.help === 'Pełny ekran') b.onclick = fullscreen32;
