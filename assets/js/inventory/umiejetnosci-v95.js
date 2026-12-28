/* umiejetnosci-v95.js — zakładka Umiejętności w oknie postaci (projekt: design/UMIEJETNOSCI.md, wariant A).
 * Przetrwanie (Zbieractwo, Polowanie, Gotowanie), Walka (ataki, dawniej w Postaci), Biegłość broni, Nauki Dobromira.
 * Tylko pokazuje: liczby liczą forage-v43.js, meals-v44.js, bieglosc-v95.js i cards-v38.js. W prologu są same ataki Dobromira.
 * Zakładkę składa eq-v40.js (skillsPanel40). S.um95 = { nowe: { id: 1 } }: umiejętności, które wzrosły od ostatniego zajrzenia.
 * Kolory tylko ze zmiennych theme.css, wygląd: umiejetnosci-v95.css. Ładowany po okno-v74.js. */
(() => {
  'use strict';
  const esc = Card39.esc, B = window.Bieglosc95, M = window.Meals44, F = window.Forage43;

  const IK = {
    zbier: '<path d="M4 11h16l-2 9H6zM8 11l4-7 4 7M9 15v2M12 15v2M15 15v2"/>',
    poluj: '<path d="M6 3c8 3 8 15 0 18M6 3v18M6 12h14M16 8l4 4-4 4"/>',
    gotuj: '<path d="M4 10h16v3a8 8 0 0 1-16 0zM2 10h20M9 6c0-2 2-2 2-4M14 6c0-2 2-2 2-4"/>',
    walka: '<path d="M4 3l12 12M20 3L8 15M5 14l5 5M19 14l-5 5M7 17l-4 4M17 17l4 4"/>',
    gwiazda: '<path d="M12 3l2.7 5.8 6.3.8-4.6 4.3 1.2 6.2L12 17l-5.6 3.1 1.2-6.2L3 9.6l6.3-.8z"/>',
    krotka: '<path d="M18 4l-8 10M18 4l-1 5-5 7-2-2M7 12l6 5M9 16l-4 5"/>',
    miecze: '<path d="M20 3l-1 4L9 17l-2-2L17 5zM5 13l6 6M7 17l-4 4"/>',
    topory: '<path d="M14 6L5 21M12 4c3-2 7-1 9 3-2 1-3 3-3 6-3 0-6-2-8-5z"/>',
    obuchy: '<path d="M13 11L4 20M12 6l3-3 6 6-3 3zM12 6l6 6M10 8l6 6"/>',
    drzewce: '<path d="M15 9L3 21M14 6l7-3-3 7-3-1z"/>',
    klodka: '<path d="M7 11V8a5 5 0 0 1 10 0v3M5 11h14v10H5zM12 15v2"/>',
    dalej: '<path d="M9 5l7 7-7 7"/>',
    ok: '<path d="M5 12l5 5 9-10"/>'
  };
  const svg = (k, c = '') => `<svg class="ok-i ${c}" viewBox="0 0 24 24" aria-hidden="true">${IK[k]}</svg>`;
  const naglowek = (ik, t, prawo = '') => `<header class="ok-h">${svg(ik)}<h3>${t}</h3><i></i>${prawo}</header>`;
  const romby = (n) => `<span class="um-ro" role="img" aria-label="Poziom ${n} z 5">${[1, 2, 3, 4, 5].map((i) => `<i class="${i <= n ? 'on' : ''}"></i>`).join('')}</span>`;
  const monet = (n) => n + ' ' + (n % 10 >= 2 && n % 10 <= 4 ? 'monety' : 'monet'); // ceny przepisów: 5–8

  /* ── Nowe poziomy: romb przy zakładce, plakietka na karcie ──────── */
  const nowe = () => (S.um95 && S.um95.nowe) || {};
  function awans(id) { S.um95 = S.um95 || {}; (S.um95.nowe = S.um95.nowe || {})[id] = 1; }
  const saNowe = () => !asMaster() && Object.keys(nowe()).length > 0;

  /* ── Dane ───────────────────────────────────────────────────────── */
  // Umiejętność z poziomami: progi[i] = wprawa potrzebna na poziom od + i.
  const lekcja = (kto) => (F.fs().lesson[kto] === Math.floor(S.minutes / 1440) ? 'Dziś już była lekcja, następna jutro.' : 'Dziś możesz jeszcze wziąć lekcję.');
  const zbier = () => ({
    id: 'zbier', nazwa: 'Zbieractwo', poz: F.flvl(), pkt: F.fs().xp, progi: F.XPL, od: 1,
    poziomy: [
      'Trujaki to 15% grzybów.',
      'Trujaki to 12% grzybów.',
      'Trujaki to 9% grzybów. Prawie co trzeciego poznasz i zostawisz.',
      'Trujaki to 6% grzybów, ponad połowę z nich poznasz. Czasem zbierzesz o sztukę więcej.',
      'Trujaki to 3% grzybów i poznasz prawie każdego. Czasem zbierzesz o sztukę więcej.'
    ],
    rosnie: [['Zbieranie w lesie', '+3'], ['Zioła', '+2'], ['Rozpoznany trujak', '+2'], ['Zakupy w sadach i ogródkach', '+1'], ['Lekcja u zielarki Marty', '+15'], ['Lekcja tropienia u łowczego Bartosza', '+10']],
    stopka: 'Lekcja kosztuje 5 monet, raz dziennie. U Marty: ' + lekcja('herb').toLowerCase()
  });
  const poluj = () => ({
    id: 'poluj', nazwa: 'Polowanie', poz: F.hlvl(), pkt: (S.hunt && S.hunt.xp) || 0, progi: F.XPL, od: 1,
    zablok: !(S.hunt && S.hunt.learned) && 'Uczy łowczy Bartosz, który mieszka w lesie. Da ci też\u00a0łuk.',
    poziomy: [
      'Masz 3 strzały na jedne łowy.',
      'Zwierzyna dłużej stoi w miejscu. Co czwarta sztuka daje więcej mięsa.',
      'Masz 4 strzały. Co druga sztuka daje więcej mięsa.',
      'Masz 4 strzały i trafiają się lisy. Trzy sztuki na cztery dają więcej mięsa.',
      'Masz 4 strzały. Zając, jeleń i dzik zawsze dają więcej mięsa, a jeleń prawie zawsze skórę.'
    ],
    rosnie: [['Zając', '+10'], ['Jeleń', '+15'], ['Lis', '+20'], ['Dzik', '+25'], ['Lekcja tropienia u łowczego Bartosza', '+15']],
    stopka: 'Lekcja kosztuje 5 monet, raz dziennie. U Bartosza: ' + lekcja('hunt').toLowerCase()
  });
  const bron = (r) => ({
    id: r.id, nazwa: r.nazwa, poz: B.poziom(r.id), pkt: B.pkt(r.id), progi: B.PROGI, od: 0, bronie: r.bronie,
    poziomy: B.PROGI.slice(1).map((_, i) => B.opis(i + 1)),
    rosnie: [['Cios, który trafił', '+1'], ['Udane parowanie', '+2']],
    stopka: 'Z jednej walki najwyżej ' + B.LIMIT + ' punktów. Rośnie tylko biegłość broni, którą trzymasz. Zostaje na zawsze, także po zmianie broni.'
  });
  const znajdz = (id) => (id === 'zbier' ? zbier() : id === 'poluj' ? poluj() : bron(B.RODZINY.find((r) => r.id === id)));
  // Wprawa do następnego poziomu albo null na najwyższym.
  const postep = (s) => { const i = s.poz - s.od; return i + 1 >= s.progi.length ? null : { v: s.pkt - s.progi[i], max: s.progi[i + 1] - s.progi[i] }; };
  const pasek = (s) => {
    const n = postep(s);
    return n ? `<span class="um-xp"><span class="ok-pa" style="--kol:var(--zk-ln)"><i style="width:${Math.round((n.v / n.max) * 100)}%"></i></span><b>${n.v}<small>/${n.max}</small></b></span>` : '';
  };

  /* ── Karty ──────────────────────────────────────────────────────── */
  const plakietka = (id) => (nowe()[id] ? '<em class="um-nowe">Nowy<span> poziom</span></em>' : '');
  function karta(s) {
    if (s.zablok) return `<button class="um-k zab" data-um="${s.id}"><span class="um-ic">${svg(s.id)}</span><span class="um-t"><span class="um-g"><b>${s.nazwa}</b>${svg('klodka', 'um-kl')}</span><span class="um-p">${s.zablok}</span></span></button>`;
    const teraz = s.poziomy[s.poz - 1], dalej = s.poziomy[s.poz];
    return `<button class="um-k" data-um="${s.id}"><span class="um-ic">${svg(s.id)}</span><span class="um-t"><span class="um-g"><b>${s.nazwa}</b>${plakietka(s.id)}${romby(s.poz)}</span>${pasek(s)}${teraz ? `<span class="um-p"><i>Teraz:</i> ${teraz}</span>` : ''}${dalej ? `<span class="um-p um-dal"><i>Poziom ${s.poz + 1}:</i> ${dalej}</span>` : ''}</span></button>`;
  }
  function gotowanie() {
    const r = M.last(), zna = M.ORDER.filter(M.zna), nie = M.ORDER.filter((id) => !M.zna(id));
    return `<button class="um-k" data-um="gotuj"><span class="um-ic">${svg('gotuj')}</span><span class="um-t"><span class="um-g"><b>Gotowanie</b><small>Przepisy ${zna.length}/${M.ORDER.length}</small></span>
<span class="um-p"><i>${r ? 'Działa:' : 'Teraz:'}</i> ${r ? `${esc(r.name)}, ${esc(r.short)}, jeszcze ${M.hoursLeft()}\u00a0h.` : 'żaden posiłek nie działa. Ugotuj coś i zjedz, a dostaniesz premię.'}</span>
<span class="um-pr">${zna.map((id) => `<span>${svg('ok')}${esc(M.R[id].name)}</span>`).join('')}${nie.map((id) => `<span class="nie">${svg('klodka')}${esc(M.R[id].name)}</span>`).join('')}</span></span></button>`;
  }
  const IKATAK = { normal: 'weapon', special: 'strong', power: 'special', react: 'shield' };
  function ataki() {
    const w = hero().eq && hero().eq.weapon, H = Card38.help, duza = (t) => t[0].toUpperCase() + t.slice(1);
    return `<section class="ok-sek ok-ataki" data-kol="p">${naglowek('walka', 'Walka', w ? `<button class="zkLink">${esc(w.name)}</button>` : '')}${Card38.hero().attacks.map((r) => `<div class="c39Atk${r.locked ? ' locked' : ''}"><span class="c39AtkIc"><svg class="icon" aria-hidden="true"><use href="#ic-${r.name === 'Szarża' ? 'charge' : IKATAK[r.dot] || 'weapon'}"/></svg></span><div><b>${H(r.tip, r.name)}</b><small>${[r.range !== '—' && 'Zasięg ' + r.range, `<span class="${r.short ? 'bad40' : ''}">${r.cost}</span>`, r.dmg !== '—' && 'obrażenia ' + r.dmg].filter(Boolean).join(' · ')}</small>${r.sub ? `<small>${r.locked ? duza(r.sub.replace('🔒 ', '')) : r.sub}</small>` : ''}</div>${r.locked ? svg('klodka', 'um-kl') : ''}</div>`).join('')}</section>`;
  }
  // Broń w ręku jako karta, pozostałe rodziny jako krótkie wiersze.
  function bieglosc() {
    const r = B.wReku(S.p), reszta = B.RODZINY.filter((x) => x !== r);
    return `<section class="ok-sek um-sek" data-kol="p">${naglowek('miecze', 'Biegłość broni')}${r ? karta(bron(r)) : '<p class="um-op">Weź broń do ręki, a każda walka czegoś cię nauczy.</p>'}
<div class="um-li">${reszta.map((x) => { const s = bron(x); return `<button class="um-w" data-um="${x.id}">${svg(x.id)}<span><b>${x.nazwa}</b><small>${x.bronie}</small></span>${nowe()[x.id] ? '<em class="um-nowe">Nowy</em>' : ''}${romby(s.poz)}</button>`; }).join('')}</div></section>`;
  }
  function nauki() {
    const ls = (S.prologue && S.prologue.choices) || [];
    return ls.length ? `<section class="ok-sek um-na">${naglowek('gwiazda', 'Nauki Dobromira')}<ul>${ls.map((x) => { const [a, b] = String(x).split(' — '); return `<li><b>${esc(a)}</b>${b ? `<span>${esc(b)}</span>` : ''}</li>`; }).join('')}</ul></section>` : '';
  }

  /* ── Zakładka ───────────────────────────────────────────────────── */
  function pokaz(d) {
    const mistrz = asMaster();
    d.insertAdjacentHTML('beforeend', mistrz
      ? ataki() + '<p class="um-op">To ciosy starego rycerza. Zbyszko dopiero się ich uczy.</p>'
      : `<section class="ok-sek um-sek">${naglowek('zbier', 'Przetrwanie')}${karta(zbier())}${karta(poluj())}${gotowanie()}</section>${ataki()}${bieglosc()}${nauki()}`);
    const w = hero().eq && hero().eq.weapon, l = d.querySelector('.ok-ataki .zkLink');
    if (l) l.onclick = () => Karta65.pelna(w, { from: 'eq', slot: 'weapon' });
    d.querySelectorAll('[data-um]').forEach((b) => (b.onclick = () => szczegoly(b.dataset.um)));
    if (!mistrz && S.um95 && S.um95.nowe) { delete S.um95.nowe; save(); } // plakietki zostają do zamknięcia okna
  }

  /* ── Szuflada: wszystkie poziomy i skąd wprawa ──────────────────── */
  function szczegoly(id) {
    let html;
    if (id === 'gotuj') {
      html = `<h3 class="c39Title">Gotowanie</h3><p class="um-op">Działa tylko ostatni posiłek. Zupy, gulasz i kompot trzymają 24 godziny, pieczone mięso i suszone grzyby 12.</p><ul class="um-lv">${[...M.ORDER].sort((a, b) => M.zna(b) - M.zna(a)).map((k) => { const r = M.R[k], z = M.zna(k); return `<li class="${z ? 'jest' : ''}">${svg(z ? 'ok' : 'klodka')}<span><b>${esc(r.name)}</b>: ${esc(r.txt)}${z ? '' : `<small>Uczy ${M.WHO[r.from]}, ${monet(r.price)}</small>`}</span></li>`; }).join('')}</ul>`;
    } else {
      const s = znajdz(id), n = postep(s);
      html = `<h3 class="c39Title">${s.nazwa}</h3>${s.bronie ? `<p class="um-op">Należą tu: ${s.bronie}.</p>` : ''}${s.zablok ? `<p class="um-op">${s.zablok}</p>` : `<p class="um-st">${romby(s.poz)}<b>Poziom ${s.poz}</b><small>${n ? `do następnego ${n.max - n.v}` : 'najwyższy'}</small></p>`}
<ol class="um-lv">${s.poziomy.map((t, i) => `<li class="${s.zablok || i + 1 > s.poz ? '' : i + 1 === s.poz ? 'teraz' : 'jest'}"><b>${i + 1}</b><span>${t}</span></li>`).join('')}</ol>
${naglowek('gwiazda', 'Skąd wprawa')}<dl class="um-sk">${s.rosnie.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl>${s.zablok ? '' : `<p class="um-op">${s.stopka}</p>`}`;
    }
    Card39.show(html, 'info um-sz');
    Card39.el.classList.add('wk-dol', 'ok74');
  }

  window.Umiej95 = { pokaz, szczegoly, awans, saNowe };
})();
