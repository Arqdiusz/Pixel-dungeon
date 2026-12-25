/* kursor-v87.js — kursor na planszy walki (v87.0, prośba Arka 25.12: krok prosto z joysticka to łatwa pomyłka).
 *
 * W walce joystick, strzałki i klawisze przesuwają kursor (kwadrat), a nie bohatera. Od pola pod kursorem zależy duży przycisk
 * (sterowanie-v86.js): wróg w zasięgu = cios, wolne pole w zasięgu ruchu = idź, cokolwiek innego = brak opcji z powodem.
 * Dopiero ten przycisk (albo Enter / spacja) coś robi. Ciosy na łuku działają na wroga pod kursorem.
 * Dotknięcie pola palcem albo myszą stawia kursor i rozwija po łuku nad polem opcje do wyboru; drugie dotknięcie tego samego
 * wolnego pola znaczy „idź”. Po każdym ruchu i na początku tury kursor staje na wrogu w zasięgu, a gdy go nie ma, na bohaterze.
 * Zasady walki bez zmian. Ładowany przed sterowanie-v86.js. Wygląd menu: sterowanie-v86.css. */
(() => {
  'use strict';
  const K = (n) => Kolor(n);
  for (const [id, d] of [
    ['idz', '<path d="M8 3h7v9.5l4.5 2.2c1.3.7 1.8 1.8 1.8 3.3v1H7.2c-.9 0-1.4-.7-1.2-1.6L8 12z"/><path d="M5.8 19v2h15.5v-2M8 6.5h7"/>'],
    ['brak', '<circle cx="12" cy="12" r="8.5"/><path d="M6 18 18 6"/>'],
  ]) {
    const s = document.createElementNS('http://www.w3.org/2000/svg', 'symbol');
    s.id = 'ic-' + id;
    s.setAttribute('viewBox', '0 0 24 24');
    s.innerHTML = d;
    $('icons').append(s);
  }

  let kur = null; // pole pod kursorem {x, y}
  let klucz = '', znanyCel = null;
  let opcja = { typ: 'brak', powod: 'wybierz pole' };
  const wTurze = () => fighting() && canAct() && !replay;
  const wrog = (x, y) => map().enemies.find((e) => e.hp > 0 && e.x === x && e.y === y);
  const zasieg = () => Items40.reach();
  const siega = (e) => line(hero(), e, zasieg());
  const prosto = (e, r) => { const a = hero(); return (e.x === a.x || e.y === a.y) && line(a, e, r); };

  /* ── Co można zrobić z polem pod kursorem ───────────────────────── */
  // typ: atak | szarza | idz | ja | brak; powod = krótki tekst na przycisku, gdy nic się nie da.
  function policz() {
    const a = hero(), { x, y } = kur;
    if (x === a.x && y === a.y) return { typ: 'ja', powod: 'wybierz pole' };
    const e = wrog(x, y);
    if (e) {
      if (siega(e)) return { typ: 'atak', e };
      if (mounted() && Math.abs(x - a.x) + Math.abs(y - a.y) === 2 && prosto(e, 2)) return { typ: 'szarza', e, powod: 'za daleko' };
      return { typ: 'brak', e, powod: 'za daleko' };
    }
    const droga = Ruch39.reachable().get(x + ',' + y);
    if (droga) return { typ: 'idz', droga, uderzy: odslonisz() };
    if (blocked(x, y) || occupied(x, y)) return { typ: 'brak', powod: 'zajęte' };
    return { typ: 'brak', powod: Ruch39.zostalo() > 0 ? 'za daleko' : 'ruch zużyty' };
  }
  // Odejście od wroga, który sięga bohatera, wywołuje jego uderzenie (raz na turę, move() w init-02.js).
  const odslonisz = () => map().enemies.some((e) => S.combat.ids.includes(e.id) && !S.combat.reactions[e.id] && line(e, hero(), TYPES[e.type].range, e.id));

  function ustaw(x, y) {
    kur = { x, y };
    const e = wrog(x, y);
    if (e) target = e.id;
    znanyCel = target;
  }
  // Wywoływane z rozstaw() (sterowanie-v86.js) przy każdym render(). W trakcie animacji zostaje ostatni stan.
  function stan() {
    if (!fighting()) { kur = null; klucz = ''; zamknij(); return opcja; }
    if (!wTurze()) { zamknij(); return opcja; }
    const a = hero();
    const k = [S.map, S.combat.round, S.combat.movesUsed, a.x, a.y, a.mounted, ...map().enemies.map((e) => e.id + e.x + ',' + e.y)].join('|');
    if (k !== klucz || !kur) {
      klucz = k;
      zamknij();
      const obok = map().enemies.filter((e) => e.hp > 0 && S.combat.ids.includes(e.id) && siega(e));
      const e = obok.find((x) => x.id === target) || obok[0];
      e ? ustaw(e.x, e.y) : ustaw(a.x, a.y);
    } else if (target !== znanyCel) {
      // Cel zmieniony gdzie indziej (oś tury, Tab): kursor idzie za nim.
      const e = map().enemies.find((x) => x.id === target && x.hp > 0);
      if (e) ustaw(e.x, e.y);
      znanyCel = target;
    }
    return (opcja = policz());
  }
  // Czy przycisk ciosu na łuku (1 mocny / szarża, 2 zamach) ma w co trafić.
  function trafi(m) {
    if (tutorialLock()) return true;
    if (m === 1) return opcja.typ === (mounted() ? 'szarza' : 'atak');
    if (asMaster()) { const a = hero(); return map().enemies.some((e) => Math.max(Math.abs(e.x - a.x), Math.abs(e.y - a.y)) <= 1); }
    return !!opcja.e && prosto(opcja.e, 2);
  }

  /* ── Ruch kursora ───────────────────────────────────────────────── */
  const ekran = (x, y) => [(x * T - Math.round(cam.x)) * cam.scale, (y * T - Math.round(cam.y)) * cam.scale];
  // Górna krawędź widocznej planszy: pod osią tury.
  function gora() {
    const os = $('axis39');
    return os && !os.hidden ? os.getBoundingClientRect().bottom - $('view').getBoundingClientRect().top : 0;
  }
  function rusz(dx, dy) {
    if (!wTurze() || tutorialLock()) return;
    if (!kur) stan();
    const x = kur.x + dx, y = kur.y + dy, s = T * cam.scale, [ex, ey] = ekran(x, y);
    if (ex + s / 2 < 0 || ex + s / 2 > VW() || ey + s / 2 < gora() || ey + s / 2 > VH()) return; // kursor nie wychodzi z okna gry
    zamknij();
    ustaw(x, y);
    render();
  }
  const zatwierdz = () => { if (wTurze()) { const b = $('act39').querySelector('[data-m="g"]'); if (b && !b.disabled) b.click(); } };
  function idz() {
    const d = opcja.typ === 'idz' && wTurze() && opcja.droga;
    zamknij();
    if (d) Ruch39.walk(d);
  }

  /* ── Dotyk: opcje po łuku nad polem ─────────────────────────────── */
  const menu = document.createElement('div');
  menu.id = 'luk87';
  menu.hidden = true;
  menu.setAttribute('role', 'group');
  menu.setAttribute('aria-label', 'Co zrobić z tym polem');
  $('view').append(menu);
  const R = 76, BOK = 54, KROK = 46; // promień łuku, średnica przycisku, odstęp w stopniach
  let strona = -90, stoiX = null, stoiY = null;
  function zamknij() { if (!menu.hidden) { menu.hidden = true; menu.replaceChildren(); } }

  // Kopia przycisku ze sterowania: ta sama ikona, podpis i plakietka „obrażenia/koszt”; stuknięcie wciska oryginał.
  function kopia(znajdz) {
    const b = znajdz();
    if (!b || b.disabled || b.querySelector('.lock39')) return null;
    const n = document.createElement('button');
    n.type = 'button';
    n.className = 'o87';
    for (const c of b.querySelectorAll(':scope>.icon,:scope>small,:scope>.ko86')) n.append(c.cloneNode(true));
    n.setAttribute('aria-label', b.getAttribute('aria-label'));
    if (b.dataset.help) n.dataset.help = b.dataset.help;
    n.onclick = () => { const o = znajdz(); zamknij(); if (o && !o.disabled) o.click(); };
    return n;
  }
  function opcje() {
    const m = (n) => () => $('act39').querySelector(`[data-m="${n}"]`);
    if (opcja.e) return [m(1), opcja.typ === 'atak' && m('g'), m(2), Okazja60.cel() === opcja.e && m(3)].filter(Boolean).map(kopia).filter(Boolean);
    if (opcja.typ === 'idz') return [kopia(m('g'))];
    if (opcja.typ !== 'ja') return [];
    const h = S.p.horse, kon = Ruch39.zostalo() > 0 && (mounted() || (Items40.horseNear() && !h.fled && !h.blockFight36 && h.power > 0));
    return [m(4), kon && (() => $('pas86').querySelector('[href="#ic-mount"],[href="#ic-dismount"]')?.closest('button'))].filter(Boolean).map(kopia).filter(Boolean);
  }
  function katy(n, baza) { return Array.from({ length: n }, (_, i) => ((baza + (i - (n - 1) / 2) * KROK) * Math.PI) / 180); }
  // Łuk stoi nad polem; przy krawędzi okna gry obraca się tak, żeby wszystkie przyciski było widać.
  function postaw() {
    const s = T * cam.scale, [ex, ey] = ekran(kur.x, kur.y), x = ex + s / 2, y = ey + s / 2, n = menu.children.length, r = BOK / 2 + 10;
    if (x === stoiX && y === stoiY) return;
    [stoiX, stoiY] = [x, y];
    const g = gora(), ucieka = (b) => katy(n, b).reduce((w, k) => {
      const bx = x + R * Math.cos(k), by = y + R * Math.sin(k);
      return w + Math.max(0, r - bx) + Math.max(0, bx + r - VW()) + Math.max(0, g + r - by) + Math.max(0, by + r - VH());
    }, 0);
    const boki = x < VW() / 2 ? [-60, -30, 0, 30, 60, 90] : [-120, -150, 180, 150, 120, 90];
    strona = [-90, ...boki].map((b) => [ucieka(b), b]).reduce((u, v) => (v[0] < u[0] - 1 ? v : u))[1];
    menu.style.transform = `translate(${x}px,${y}px)`;
    katy(n, strona).forEach((k, i) => {
      const b = menu.children[i];
      b.style.left = R * Math.cos(k) - BOK / 2 + 'px';
      b.style.top = R * Math.sin(k) - BOK / 2 + 'px';
    });
  }
  function otworz() {
    const l = opcje();
    if (!l.length) return;
    // Od lewej do prawej, także gdy łuk stoi pod polem.
    menu.replaceChildren(...l);
    menu.hidden = false;
    stoiX = null;
    postaw();
    draw(); // podpisy schodzą spod łuku
  }
  // Stuknięcie w planszę w walce (init-02.js).
  function dotknij(cx, cy) {
    if (!wTurze()) return;
    const r = $('world').getBoundingClientRect();
    const x = Math.floor(((cx - r.left) / cam.scale + Math.round(cam.x)) / T), y = Math.floor(((cy - r.top) / cam.scale + Math.round(cam.y)) / T);
    const to = kur && kur.x === x && kur.y === y, bylo = !menu.hidden;
    if (to && bylo) return opcja.typ === 'idz' ? idz() : zamknij();
    zamknij();
    ustaw(x, y);
    render();
    otworz();
  }

  /* ── Rysunek kursora ────────────────────────────────────────────── */
  function podpis() {
    if (opcja.typ === 'idz') {
      const n = opcja.droga.length;
      return (n === 1 ? '1 ruch' : n + ' ruchy') + (opcja.uderzy ? ' · wróg uderzy' : '');
    }
    return opcja.typ === 'brak' ? opcja.powod : '';
  }
  Hooks.wrap('draw', function (next, ...a) {
    const w = next(...a);
    if (!S || titleActive || !kur || !wTurze() || tutorialLock()) return w;
    if (!menu.hidden) postaw();
    const c = $('world').getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2), s = T * cam.scale, [x, y] = ekran(kur.x, kur.y);
    const kolor = K({ atak: '--wk-kur-atak', szarza: '--wk-kur-atak', idz: '--wk-kur-idz' }[opcja.typ] || '--wk-kur-brak');
    c.save();
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (opcja.typ === 'idz') {
      const h = hero();
      let [px, py] = [h.x, h.y];
      const kropka = (fx, fy) => { const [a, b] = ekran(fx, fy); return [a + s / 2, b + s / 2]; };
      c.beginPath();
      c.moveTo(...kropka(px, py));
      for (const [dx, dy] of opcja.droga) c.lineTo(...kropka((px += dx), (py += dy)));
      c.setLineDash([6, 5]);
      for (const [k, g] of [['--wk-obrys', 5], ['--wk-kur-idz', 2.5]]) { c.strokeStyle = K(k); c.lineWidth = g; c.stroke(); }
      c.setLineDash([]);
    }
    if (opcja.typ !== 'ja' && opcja.typ !== 'brak') { c.globalAlpha = 0.22; c.fillStyle = kolor; c.fillRect(x + 1, y + 1, s - 2, s - 2); c.globalAlpha = 1; }
    // Kwadrat z grubymi narożnikami, z ciemnym obrysem, żeby był widoczny na trawie i na śniegu.
    const r = s * 0.3, rogi = () => {
      c.beginPath();
      for (const [rx, ry, ix, iy] of [[x, y, 1, 1], [x + s, y, -1, 1], [x, y + s, 1, -1], [x + s, y + s, -1, -1]]) {
        c.moveTo(rx + ix * r, ry); c.lineTo(rx, ry); c.lineTo(rx, ry + iy * r);
      }
      c.stroke();
    };
    c.lineCap = 'square';
    c.strokeStyle = K('--wk-obrys'); c.lineWidth = 6; rogi();
    c.strokeStyle = kolor; c.lineWidth = 1.5; c.strokeRect(x, y, s, s);
    c.lineWidth = 3.5; rogi();
    const t = podpis();
    if (t) {
      c.font = '700 12px system-ui, sans-serif';
      const sz = Math.round(c.measureText(t).width + 14), bx = Math.max(3, Math.min(Math.round(x + s / 2 - sz / 2), VW() - sz - 52)); // po prawej stoją ikony planszy
      const by = Math.round(pod() ? y + s + 6 : y - 24);
      c.fillStyle = K('--wk-tlo'); c.fillRect(bx, by, sz, 18);
      c.fillStyle = kolor; c.fillRect(bx, by + 16, sz, 2);
      c.fillStyle = K('--wk-tekst'); c.textAlign = 'left'; c.textBaseline = 'middle';
      c.fillText(t, bx + 7, by + 8.5);
    }
    c.restore();
    return w;
  });
  // Podpis stoi pod polem, chyba że tam jest bohater, rozwinął się łuk albo kończy się okno gry.
  const nadBohaterem = () => kur.x === hero().x && kur.y + 1 === hero().y;
  const pod = () => (menu.hidden ? !nadBohaterem() : Math.sin((strona * Math.PI) / 180) <= 0) && ekran(0, kur.y + 1)[1] + 26 < VH();
  // Dla podpowiedzi „90% · 6–8” (walka-v77.js): przy rozwiniętym łuku schodzi pod wroga.
  const podpowiedzPod = () => !menu.hidden && pod();

  window.Kursor87 = { stan, trafi, rusz, idz, dotknij, zatwierdz, zamknij, podpowiedzPod, get pole() { return kur; } };
})();
