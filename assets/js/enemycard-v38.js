/* enemycard-v38.js — karta przeciwnika (wariant C2) + podgląd wroga przed walką
 * Zastępuje threatcard-v38.js.
 *
 * - W walce: pionowa lista wrogów ze starcia (S.combat.ids) po lewej, obok karta
 *   wybranego celu: paski, stan (zmęczenie / obrona / oszołomienie), kafelki
 *   Ty→On, On→Ty, Zasięg, Pancerz i tabela ataków (zwykły, specjalny, reakcja).
 * - Poza walką: dotknięcie widocznego wroga na mapie otwiera jego kartę w trybie
 *   OBSERWACJA (bez listy) — z informacją, czy Cię widzi i jak daleko jesteś.
 * - Wszystko, co ma opis, jest podkreślone kropkowaną linią; dotknięcie (lub
 *   najechanie myszą) pokazuje dymek z opisem.
 * Karta nie zmienia mechaniki walki — opisuje to, co już działa w combat.js.
 */
(() => {
  'use strict';
  const old = { render };
  let inspect = null;   // id wroga oglądanego poza walką
  let compact = VW() < 420;  // karta zwinięta do nagłówka i pasków (na wąskim oknie domyślnie)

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
  <h3 class="ecName" role="button" tabindex="0">${t.name}${e.boss ? '<span class="ecTag boss">BOSS</span>' : ''}${observe ? '<span class="ecTag obs">OBSERWACJA</span>' : ''}</h3>
  ${lvlBadge(e)}
  <button class="ecFold" aria-label="${compact ? 'Rozwiń kartę' : 'Zwiń kartę'}">${compact ? '▸' : '▾'}</button>
  ${observe ? '<button class="ecClose" aria-label="Zamknij podgląd">×</button>' : ''}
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
    const card = $('enemyCard'), rail = $('threatTabs'), box = $('enemyBody');
    let e = null, observe = false;
    if (fighting()) { e = enemies.find(x => x.id === target); inspect = null; }
    else if (inspect) {
      e = enemies.find(x => x.id === inspect && x.hp > 0 && seenNow32(x));
      if (!e) inspect = null; else observe = true;
    }
    card.hidden = !e;
    card.classList.toggle('compact', compact);
    rail.replaceChildren();
    if (!e) { box.replaceChildren(); draw(); return; }

    rail.hidden = observe;
    if (!observe) for (const t of enemies.filter(x => S.combat.ids.includes(x.id))) {
      const b = document.createElement('button');
      b.className = 'ecRail' + (t.id === target ? ' selected' : '');
      b.disabled = busy;
      b.onclick = () => { target = t.id; render(); };
      b.append(railIcon(t));
      const hp = document.createElement('span');
      hp.className = 'ecRailHp';
      hp.innerHTML = '<i style="width:' + Math.round(Math.max(0, t.hp) / t.max * 100) + '%"></i>';
      b.append(hp);
      if (t.boss) { const s = document.createElement('small'); s.textContent = 'BOSS'; b.append(s); }
      b.dataset.help = TYPES[t.type].name + ' LVL' + t.level + (t.boss ? ' · BOSS' : '') + '\nŻycie ' + t.hp + '/' + t.max + ' · Stamina ' + t.sta + '/' + t.maxSta;
      rail.append(b);
    }

    box.innerHTML = body(e, a, observe);
    portrait(box.querySelector('.ecPortrait'), e.type);
    const fold = () => { compact = !compact; render(); };
    box.querySelector('.ecFold').onclick = fold;
    box.querySelector('.ecName').onclick = fold;
    const close = box.querySelector('.ecClose');
    if (close) close.onclick = () => { inspect = null; render(); };
    draw();  // kamera ustawia się względem świeżo zbudowanej karty
  };

  // Dotknięcie podkreślonego pojęcia od razu pokazuje dymek (długie przytrzymanie też działa).
  document.addEventListener('click', ev => {
    const h = ev.target.closest('.hasHelp');
    if (!h) return;
    const r = h.getBoundingClientRect();
    tooltip(h.dataset.help, r.left, r.top);
  });

  // Podgląd przed walką: krótkie dotknięcie wroga na mapie.
  let down = null;
  $('world').addEventListener('pointerdown', ev => { down = { x: ev.clientX, y: ev.clientY }; });
  $('world').addEventListener('pointerup', ev => {
    if (!down || titleActive || busy || fighting()) { down = null; return; }
    const moved = Math.hypot(ev.clientX - down.x, ev.clientY - down.y) > 8;
    down = null;
    if (moved) return;
    const h = hit(ev.clientX, ev.clientY);
    inspect = h?.e ? h.e.id : null;
    render();
  });

  console.log('[enemycard-v38] załadowany — karta przeciwnika C2, opisy ataków, podgląd przed walką.');
})();
