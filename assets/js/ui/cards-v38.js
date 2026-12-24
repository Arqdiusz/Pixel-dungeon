/* cards-v38.js — wspólny wzór karty postaci (bohater i przeciwnik wyglądają tak samo)
 * Ładowany przed enemycard-v38.js.
 *
 * Card38.build(o) zwraca HTML karty:
 *   nagłówek (imię, znaczniki, odznaka LVL, ×) → paski + portret → wiersz stanu
 *   → 4 kafelki → tabela ataków (kropka, nazwa z opisem, zasięg, koszt, obrażenia).
 * Card38.hero() — dane karty bohatera. Karta bohatera stoi na górze okna postaci
 * (characterPanel) i otwiera się po podwójnym kliknięciu bohatera na mapie.
 */
(() => {
  'use strict';
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const help = (text, label) => text ? `<span class="hasHelp" data-help="${esc(text)}">${label}</span>` : label;
  const fields = n => n === 1 ? '1 pole' : n + ' pola';
  const plural = (n, one, few, many) => n === 1 ? one : n % 10 >= 2 && n % 10 <= 4 && (n % 100 < 12 || n % 100 > 14) ? few : many;

  function bar(b) {
    const pct = b.max ? Math.round(Math.max(0, b.v) / b.max * 100) : 0;
    return `<div class="gcBar${b.max ? '' : ' dim'}"><i style="width:${pct}%;background:${b.col}"></i>` +
      `<span>${help(b.tip, b.label)}<em>${Math.max(0, b.v)} / ${b.max}</em></span></div>`;
  }

  function build(o) {
    const tags = (o.tags || []).map(([cls, txt]) => `<span class="gcTag ${cls}">${txt}</span>`).join('');
    const tiles = o.tiles.map(t => `<div><b>${t.v}</b><small>${help(t.tip, t.label)}</small></div>`).join('');
    const rows = o.attacks.map(r => `<tr class="${r.locked ? 'locked' : ''}">
      <td><i class="dot ${r.dot}"></i>${help(r.tip, r.name)}${r.sub ? `<small class="gcSub${r.subOff ? ' off' : ''}">${r.sub}</small>` : ''}</td>
      <td class="r">${r.range}</td><td class="r${r.short ? ' short' : ''}">${String(r.cost).split(' +').map((x, i) => i ? '<small class="gcPlus">+' + x + '</small>' : x).join('')}</td><td class="r">${r.dmg}</td></tr>`).join('');
    return `<div class="gameCard ${o.cls || ''}">
<div class="gcTop">
  <h3 class="gcName">${o.title}</h3>${o.badge || ''}
  ${o.close ? '<button class="gcClose" aria-label="Zamknij kartę">×</button>' : ''}
</div>
${tags ? `<div class="gcTags">${tags}</div>` : ''}
<div class="gcHead">
  <div class="gcBars">${o.bars.map(bar).join('')}</div>
  <canvas class="gcPortrait" width="64" height="70"></canvas>
</div>
<div class="gcState ${o.state[0]}"><i></i><span><b>${o.state[1]}</b> ${o.state[2]}</span></div>
<div class="gcTiles">${tiles}</div>
<table class="gcAtk">
  <tr><th>Atak</th><th class="r">Zasięg</th><th class="r">Koszt</th><th class="r">Obr.</th></tr>
  ${rows}
</table>
</div>`;
  }

  // ---------- Karta bohatera ----------
  function hero38() {
    const a = hero(), h = S.p.horse, master = asMaster(), combat = fighting();
    const foe = combat ? map().enemies.find(e => e.id === target) : null;
    const hpMax = total('hp'), staMax = total('sta'), pwMax = total('power');
    const special = master || S.p.specialUnlocked;
    const c0 = attackCost(0), c1 = attackCost(1), c2 = attackCost(2), p2 = powerCost(2);
    const n = Math.floor(a.sta / c0);

    let state;
    if (a.guard) state = ['guard', 'Obrona.', 'Ciosy wroga zadają 50% obrażeń, parowanie ' + parryChance(a) + '%.'];
    else if (a.counter) state = ['good', 'Kontra gotowa.', 'Po udanym parowaniu następny zwykły atak +' + kontraProc(a) + '%.'];
    else if (a.sta < c0) state = ['tired', 'Zmęczony.', 'Za mało staminy na atak — użyj obrony (+' + (window.defenseSta40 ? defenseSta40(false) : 4) + ' STA po turze).'];
    else state = ['calm', combat ? 'Twoja tura.' : 'Gotowy.', (combat ? 'Ruch ' + S.combat.movesUsed + '/' + (S.combat.moveAllowance36 ?? (a.mounted ? 2 : 1)) + '. ' : '') + 'Stamina starcza na ' + n + ' ' + plural(n, 'zwykły atak', 'zwykłe ataki', 'zwykłych ataków') + '.'];

    const bars = [
      { label: 'Życie', v: a.hp, max: hpMax, col: '#ae6554', tip: 'Życie\nGdy spadnie do zera, przegrywasz walkę.\nOdnawia się w obozie i jedzeniem.' },
      { label: 'Stamina', v: a.sta, max: staMax, col: '#a58d4c', tip: 'Stamina\nKażdy atak kosztuje STA. Po zwykłej turze: +' + total('regen') + ' STA. Po obronie: +' + (window.defenseSta40 ? defenseSta40(false) : 4) + ' STA, po parowaniu więcej.' },
      { label: 'Moc', v: a.power, max: pwMax, col: '#7779a5', tip: master ? 'Moc\nPan Dobromir nie używa mocy — jego Zamach kosztuje tylko staminę.' : pwMax ? 'Moc\nPotrzebna do Zamachu (8 MOC).' : 'Moc\nOdblokujesz ją razem z Zamachem — pokaż księgę księdzu.' }
    ];
    if (h) bars.push({ label: 'Chaber', v: h.power, max: h.maxPower, col: '#5f9aa0', tip: 'Energia Chabra\nZużywana w siodle: cios z siodła 4 energii, każda tura w siodle 1 energii, podróż 1 energii co kilka pól.' });

    const tiles = [
      { v: total('str'), label: 'SIŁA', tip: 'Siła\nPodstawa obrażeń: zwykły atak to Siła do Siła+' + (master ? 6 : 2) + '.' },
      { v: parryChance(a) + '%', label: 'PAROWANIE', tip: 'Parowanie\nSzansa na całkowite odbicie ciosu, gdy się bronisz.\nPo sukcesie zwykły atak +' + kontraProc(a) + '%. Limit 60%.' },
      { v: '+' + total('regen'), label: 'REGEN. STA', tip: 'Regeneracja staminy\nTyle STA odzyskujesz po każdej turze walki.' },
      foe ? { v: chance(a, foe) + '%', label: 'TY → CEL', tip: 'Twoja szansa trafienia w zaznaczony cel (' + TYPES[foe.type].name + ').\n90% przy równych poziomach, ±4 pkt za każdy poziom różnicy (65–98%).' }
        : { v: '90%', label: 'CELNOŚĆ', tip: 'Szansa trafienia\n90% przy równych poziomach, ±4 pkt za każdy poziom różnicy (65–98%).' }
    ];

    if (koncentracja(a))
      tiles.splice(1, 0, { v: koncentracja(a), label: 'KONCENTRACJA', tip: 'Koncentracja\nKażdy punkt: +3% parowania, +1% uniku i +2% siły odpowiedzi po parowaniu. Dwa punkty: +1 regeneracji staminy.\nTwój unik: ' + unikChance(a) + '% (działa zawsze, także bez obrony; ciężka zbroja go zmniejsza, limit 15%).' });

    const d0 = damage(0), d1 = damage(1), d2 = damage(2);
    const attacks = [
      {
        dot: 'normal', name: a.mounted ? 'Cios z siodła' : 'Zwykły atak', range: '1 pole',
        cost: c0 + ' STA' + (a.mounted ? ' +4 KOŃ' : ''), short: a.sta < c0, dmg: d0.join('–'),
        sub: a.counter ? '⚡ kontra +' + kontraProc(a) + '% wliczona' : '',
        tip: (a.mounted ? 'Cios z siodła' : 'Zwykły atak') + '\nCios w sąsiednie pole przed Tobą.' + (a.mounted ? '\nW siodle kosztuje też 4 energii Chabra.' : '') + '\nPo udanym parowaniu następny taki atak ma +' + kontraProc(a) + '%.'
      },
      a.mounted
        ? { dot: 'special', name: 'Szarża', range: '2–3 pola', cost: '15 KOŃ +6 STA', dmg: '—', locked: true, sub: '🔒 nauka u stajennego w zamku', subOff: true, tip: 'Szarża\nRozpędzony atak z siodła na wroga 2–3 pola dalej.\nTej techniki nauczy Cię stajenny w zamku.' }
        : { dot: 'special', name: 'Mocny cios', range: '1 pole', cost: c1 + ' STA', short: a.sta < c1, dmg: d1.join('–'), tip: 'Mocny cios\nCios z całej siły w sąsiednie pole — podwójne obrażenia za znacznie więcej staminy.' },
      {
        dot: 'power', name: 'Zamach', range: master ? 'wokół' : '2 pola', cost: c2 + ' STA' + (p2 ? ' +' + p2 + ' MOC' : ''),
        short: special && (a.sta < c2 || a.power < p2), dmg: d2.join('–'), locked: !special || a.mounted,
        sub: !special ? '🔒 pokaż księgę księdzu' : a.mounted ? 'tylko pieszo' : '', subOff: true,
        tip: 'Zamach\n' + (master ? 'Szeroki cios we wszystkich wrogów wokół Ciebie (8 pól).' : 'Cięcie w 2 pola w linii przed Tobą — trafia każdego, kto tam stoi.') + '\nWykonasz go tylko pieszo.' + (special ? '' : '\nOdblokujesz go, pokazując księgę księdzu.')
      },
      { dot: 'react', name: 'Obrona', range: '—', cost: '+' + (window.defenseSta40 ? defenseSta40(false) : 4) + ' STA', dmg: '−50%', tip: 'Obrona\nKończy turę. Po turze: +' + (window.defenseSta40 ? defenseSta40(false) : 4) + ' STA (po parowaniu +' + (window.defenseSta40 ? defenseSta40(true) : 5) + '), ciosy wroga zadają 50% obrażeń, szansa na parowanie ' + parryChance(a) + '%.' + (a.mounted ? '\nW siodle Chaber odzyskuje 3 energii.' : '') }
    ];

    return {
      title: a.name, cls: 'hero',
      badge: `<span class="gcLvl self hasHelp" data-help="Twój poziom: ${a.level || 1}\nOd poziomu zależy szansa trafienia — Twoja i wrogów.">LVL${a.level || 1}</span>`,
      tags: [[a.mounted ? 'mount' : 'foot', a.mounted ? 'W SIODLE' : 'PIESZO']].concat(master ? [['obs', 'PROLOG']] : []),
      bars, state, tiles, attacks
    };
  }

  window.Card38 = { build, hero: hero38, help, esc, fields, plural };

  // Okno postaci: karta bohatera na górze, szczegółowa tabela statystyk pod nią.
  const oldPanel = characterPanel;
  characterPanel = function (d) {
    oldPanel(d);
    d.querySelector('.heroPanel')?.remove();
    const box = document.createElement('div');
    if (window.Card39) box.innerHTML = '<div class="c39 card inpanel">' + Card39.build(hero38(), 'hero') + '</div>';
    else { box.innerHTML = build(hero38()); portrait(box.querySelector('.gcPortrait'), asMaster() ? 10 : -1); }
    const h = document.createElement('h3'); h.className = 'gcSection'; h.textContent = 'Statystyki szczegółowe';
    d.prepend(box.firstElementChild, h);
  };

  console.log('[cards-v38] załadowany — wspólny wzór karty bohatera i przeciwnika.');
})();
