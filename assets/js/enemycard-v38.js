/* enemycard-v38.js — lista wrogów w rzędzie u góry okna + karta przeciwnika na żądanie
 *
 * - W walce: rząd ikonek wrogów ze starcia (S.combat.ids) u góry okna gry.
 * - Jedno kliknięcie ikonki albo wroga na mapie = zaznaczenie celu.
 *   Podwójne kliknięcie = karta przeciwnika na środku ekranu (zamyka × lub tap obok).
 * - Poza walką karta działa jako OBSERWACJA (widoczny wróg, którego jeszcze nie ma w starciu).
 * - Pojęcia z opisem są podkreślone kropkowaną linią; dotknięcie pokazuje dymek.
 * Karta nie zmienia mechaniki walki — opisuje to, co już działa w combat.js.
 */
(() => {
  'use strict';
  const old = { render };
  let cardId = null;    // id wroga, którego karta jest otwarta
  let lastTap = { id: null, t: 0 };
  const DOUBLE_MS = 380;
  window.picked38 = null; // wróg zaznaczony poza walką (obrys rysuje combatfx-v38.js)

  // Stan wroga do kropki na mapie / ikonce: [klasa, kolor, opis].
  window.enemyStatus38 = function (e) {
    const t = TYPES[e.type];
    if (e.stagger > 0) return ['stun', '#c79cff', 'Oszołomiony'];
    if (e.guard) return ['guard', '#6fb4ff', 'Broni się'];
    if (e.sta < t.cost) return ['tired', '#f0a24f', 'Zmęczony'];
    return ['ready', '#7fe06a', 'Gotowy do ataku'];
  };

  // Jedno kliknięcie zaznacza, dwa szybkie z rzędu otwierają kartę.
  function tapEnemy(id) {
    const now = performance.now(), dbl = lastTap.id === id && now - lastTap.t < DOUBLE_MS;
    lastTap = { id, t: dbl ? 0 : now };
    if (fighting()) target = id; else window.picked38 = id;
    if (dbl) cardId = id;
    render();
  }

  // Krótki opis fabularny ataku specjalnego (mechanika jest wspólna, dopisywana niżej).
  const FLAVOR = {
    'Mocny cios': 'Zamach z całej siły — wolniejszy, ale bolesny.',
    'Doskok': 'Doskakuje z boku i tnie w lukę w gardzie.',
    'Mocne pchnięcie': 'Wkłada w pchnięcie cały ciężar ciała.',
    'Szarpnięcie': 'Wgryza się i szarpie, rozrywając ranę.',
    'Ciężkie cięcie': 'Tnie z góry, oburącz.',
    'Miażdżący cios': 'Jedno ciężkie uderzenie, które miażdży gardę.'
  };
  const fields = n => n === 1 ? '1 pole' : n + ' pola';
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  // Trudność wg różnicy poziomów (boss liczy się o poziom wyżej): zielony / żółty / czerwony.
  function threat(e) {
    const diff = e.level + (e.boss ? 1 : 0) - (hero().level || 1);
    return diff <= -2 ? ['easy', 'Łatwy'] : diff >= 2 ? ['hard', 'Groźny'] : ['even', 'Wyrównany'];
  }
  function lvlBadge(e) {
    const [cls, name] = threat(e);
    return `<span class="ecLvl ${cls} hasHelp" data-help="${'Poziom ' + e.level + ' — ' + name + '\nPorównanie z Twoim poziomem (' + (hero().level || 1) + ').\nZielony: łatwy (2+ poziomy niżej)\nŻółty: wyrównany\nCzerwony: groźny (2+ poziomy wyżej). Boss liczy się o poziom wyżej.'}">LVL${e.level}</span>`;
  }
  const help = (text, label, cls = '') => `<span class="hasHelp ${cls}" data-help="${esc(text)}">${label}</span>`;

  function bar(label, v, max, col, tip) {
    const pct = max ? Math.round(Math.max(0, v) / max * 100) : 0;
    return `<div class="ecBar${max ? '' : ' dim'}"><i style="width:${pct}%;background:${col}"></i>` +
      `<span>${help(tip, label)}<em>${Math.max(0, v)}/${max}</em></span></div>`;
  }

  function stateLine(e, t, a, observe) {
    if (observe) {
      const dist = Math.abs(e.x - a.x) + Math.abs(e.y - a.y);
      if (visible(e, a)) return ['alert', 'Widzi Cię!', 'Za chwilę zacznie się walka.'];
      if (behind(e, a)) return ['good', 'Stoisz za jego plecami.', 'Atak z zaskoczenia — szarża konna może go wyeliminować' + (e.boss ? ' (bossa tylko zrani).' : '.')];
      return ['calm', 'Nie zauważył Cię.', 'Widzi na ' + fields(viewRange()) + ' przed sobą. Dzieli was ' + fields(dist) + '.'];
    }
    if (e.stagger > 0) return ['good', 'Oszołomiony.', 'Po szarży pominie najbliższą odpowiedź.'];
    if (e.guard) return ['tired', 'Broni się.', 'Odpoczywał w poprzedniej turze — Twoje ciosy zadają 50% obrażeń.'];
    if (e.sta < t.cost) return ['tired', 'Zmęczony.', 'W swojej turze odpocznie (+7 STA) i będzie się bronić — wtedy Twoje ciosy zadadzą 50%.'];
    const n = Math.floor(e.sta / t.cost);
    return ['calm', 'Gotowy do walki.', 'Stamina starcza na ' + n + ' ' + (n === 1 ? 'atak' : n < 5 ? 'ataki' : 'ataków') + '.'];
  }

  function body(e, a, observe) {
    const t = TYPES[e.type], sc = e.damageScale || 1;
    const d = t.d.map(v => Math.max(1, Math.floor(v * sc))), sp = d.map(v => Math.ceil(v * 1.5)), re = d.map(v => Math.ceil(v * .5));
    const spCost = t.cost * 2, reCost = Math.max(1, Math.ceil(t.cost / 2));
    const you = chance(a, e), him = chance(e, a), armor = Math.round((e.armor || 0) * 100);
    const round = S.combat?.round || 1, wait = (3 - round % 3) % 3;
    const spNote = observe ? 'co 3. turę' : e.sta < spCost ? 'brak STA na ten atak' : wait === 0 ? 'w tej turze' : 'za ' + wait + ' ' + (wait === 1 ? 'turę' : 'tury');
    const [kind, head, text] = stateLine(e, t, a, observe);

    const tipSta = 'Stamina\nKażdy atak kosztuje STA. Gdy zabraknie, wróg odpoczywa (+7 STA) i broni się.\nOdzyskuje 3 STA na turę.';
    const tipNormal = 'Zwykły atak\nPodstawowy cios w zasięgu ' + fields(t.range) + '.\nObrażenia ' + d.join('–') + ', koszt ' + t.cost + ' STA.';
    const tipSpecial = t.special + '\n' + (FLAVOR[t.special] || '') + '\nUżywa go co 3. turę, jeśli ma co najmniej ' + spCost + ' STA.\n1,5× obrażeń: ' + sp.join('–') + ', koszt ' + spCost + ' STA.';
    const tipReact = 'Reakcja\nGdy odchodzisz z jego zasięgu, uderza w odsłonięte plecy.\nPołowa obrażeń (' + re.join('–') + ') za połowę kosztu (' + reCost + ' STA), raz na turę.';

    return `
<div class="ecTop">
  <h3 class="ecName">${t.name}${e.boss ? '<span class="ecTag boss">BOSS</span>' : ''}${observe ? '<span class="ecTag obs">OBSERWACJA</span>' : ''}</h3>
  ${lvlBadge(e)}
  <button class="ecClose" aria-label="Zamknij kartę">×</button>
</div>
<div class="ecHead">
  <div class="ecBars">
    ${bar('Życie', e.hp, e.max, '#ae6554', 'Życie\nGdy spadnie do zera, przeciwnik pada.')}
    ${bar('Stamina', e.sta, e.maxSta, '#a58d4c', tipSta)}
    ${bar('Moc', 0, 0, '#7779a5', 'Moc\nTen przeciwnik nie używa mocy.')}
  </div>
  <canvas class="ecPortrait" width="64" height="70"></canvas>
</div>
<div class="ecState ${kind}"><i></i><span><b>${head}</b> ${text}</span></div>
<div class="ecMore">
  <div class="ecDuel">
    <div><b>${you}%</b><small>${help('Twoja szansa trafienia\nZależy od różnicy poziomów: 90% przy równych, ±4 pkt za każdy poziom różnicy (od 65% do 98%).', 'TY → ON')}</small></div>
    <div><b>${him}%</b><small>${help('Jego szansa trafienia\nTa sama zasada co u Ciebie.\nObrona zmniejsza jego obrażenia o połowę i daje szansę na parowanie.', 'ON → TY')}</small></div>
    <div><b>${fields(t.range)}</b><small>${help('Zasięg\nNa ile pól po prostej sięga jego atak.\nOdejście z zasięgu prowokuje reakcję.', 'ZASIĘG')}</small></div>
    <div><b>${armor}%</b><small>${help('Pancerz\nO tyle procent zmniejsza obrażenia od Twoich ciosów.', 'PANCERZ')}</small></div>
  </div>
  <table class="ecAtk">
    <tr><th>Atak</th><th class="r">Zasięg</th><th class="r">Koszt</th><th class="r">Obr.</th></tr>
    <tr><td><i class="dot normal"></i>${help(tipNormal, 'Zwykły atak')}</td><td class="r">${fields(t.range)}</td><td class="r${e.sta < t.cost ? ' short' : ''}">${t.cost} STA</td><td class="r">${d.join('–')}</td></tr>
    <tr><td><i class="dot special"></i>${help(tipSpecial, t.special)}<small class="ecSub${e.sta < spCost && !observe ? ' off' : ''}">⚡ ${spNote}</small></td><td class="r">${fields(t.range)}</td><td class="r${e.sta < spCost ? ' short' : ''}">${spCost} STA</td><td class="r">${sp.join('–')}</td></tr>
    <tr><td><i class="dot react"></i>${help(tipReact, 'Reakcja')}</td><td class="r">${fields(t.range)}</td><td class="r${e.sta < reCost ? ' short' : ''}">${reCost} STA</td><td class="r">${re.join('–')}</td></tr>
  </table>
</div>`;
  }

  function railIcon(t) {
    const cv = document.createElement('canvas');
    cv.width = 32; cv.height = 32;
    const c = cv.getContext('2d');
    c.imageSmoothingEnabled = false;
    rect(c, 0, 0, 32, 32, t.boss ? '#3a2c24' : '#293d2b');
    little(c, 16, 23, t.type, false, 'down', 0);
    return cv;
  }

  render = function () {
    old.render();
    if (!S || titleActive) return;
    const a = replay?.actor || hero(), enemies = replay?.enemies || map().enemies;
    const card = $('enemyCard'), rail = $('threatTabs'), box = $('enemyBody'), combat = fighting();

    // Rząd ikonek — tylko w walce.
    rail.replaceChildren();
    const engaged = combat ? enemies.filter(x => S.combat.ids.includes(x.id) && x.hp > 0) : [];
    rail.hidden = !engaged.length;
    for (const t of engaged) {
      const b = document.createElement('button');
      b.className = 'ecRail' + (t.id === target ? ' selected' : '');
      b.onclick = () => tapEnemy(t.id);
      b.append(railIcon(t));
      const [, col, st] = enemyStatus38(t);
      const dot = document.createElement('i'); dot.className = 'ecDot'; dot.style.background = col; b.append(dot);
      const hp = document.createElement('span');
      hp.className = 'ecRailHp';
      hp.innerHTML = '<i style="width:' + Math.round(Math.max(0, t.hp) / t.max * 100) + '%"></i>';
      b.append(hp);
      b.dataset.help = TYPES[t.type].name + ' LVL' + t.level + (t.boss ? ' · BOSS' : '') + '\n' + st + ' · Życie ' + t.hp + '/' + t.max + '\nKliknij: zaznacz. Kliknij dwa razy: karta.';
      b.setAttribute('aria-label', TYPES[t.type].name + ', ' + st);
      rail.append(b);
    }

    // Karta na środku ekranu — tylko na żądanie.
    let e = cardId ? enemies.find(x => x.id === cardId && x.hp > 0) : null, observe = false;
    if (e && !combat && !seenNow32(e)) e = null;
    if (e) observe = !combat || !S.combat.ids.includes(e.id);
    if (!e) cardId = null;
    card.hidden = !e;
    if (!e) { box.replaceChildren(); draw(); return; }
    box.innerHTML = body(e, a, observe);
    portrait(box.querySelector('.ecPortrait'), e.type);
    box.querySelector('.ecClose').onclick = () => { cardId = null; hideTip(); render(); };
    draw();
  };

  // Tap obok karty (na przyciemnione tło) zamyka ją.
  $('enemyCard').addEventListener('click', ev => { if (ev.target === $('enemyCard')) { cardId = null; hideTip(); render(); } });
  addEventListener('keydown', ev => { if (ev.key === 'Escape' && cardId && !$('dialog').open) { cardId = null; render(); } });

  // Dotknięcie podkreślonego pojęcia od razu pokazuje dymek (długie przytrzymanie też działa).
  document.addEventListener('click', ev => {
    const h = ev.target.closest('.hasHelp');
    if (!h) return;
    const r = h.getBoundingClientRect();
    tooltip(h.dataset.help, r.left, r.top);
  });

  // Kliknięcie wroga na mapie: zaznacz (jedno) / karta (dwa).
  let down = null;
  $('world').addEventListener('pointerdown', ev => { down = { x: ev.clientX, y: ev.clientY }; });
  $('world').addEventListener('pointerup', ev => {
    if (!down || titleActive || busy) { down = null; return; }
    const moved = Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 8;
    down = null;
    if (moved) return;
    const h = hit(ev.clientX, ev.clientY);
    if (h?.e) tapEnemy(h.e.id);
    else if (!fighting() && window.picked38) { window.picked38 = null; render(); }
  });

  console.log('[enemycard-v38] załadowany — rząd wrogów, zaznaczanie, karta na podwójne kliknięcie.');
})();
