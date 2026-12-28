'use strict';
/* final-v96.js — koniec walki z Brunonem pokazany na planszy (prolog, przed sceną „Ostatnia przysięga”).
 *
 * Brunon podchodzi, uderza młotem, Dobromir tnie go przez bok i pada, Brunon zabiera tarczę i ucieka do lasu,
 * za nim zbóje i spłoszony juczny koń. Zbyszko podbiega do mistrza. Dopiero potem otwiera się rozmowa.
 * Dotknięcie planszy przyspiesza scenę. Przy ograniczonym ruchu (prefers-reduced-motion) sceny nie ma, od razu jest rozmowa.
 *
 * Zasady gry się nie zmieniają: prologueFatal() (combat.js) liczy wszystko jak dotąd i zapisuje S.scene 'farewell',
 * więc po odświeżeniu strony w trakcie sceny gra wraca prosto do rozmowy. Tu jest tylko obraz: replay z polem
 * `dodatki` (render-1.js rysuje je w kolejności głębi) i klatka `fx` jak przy zwykłym ciosie (walka-v77.js).
 * W czasie rozmowy Dobromir leży na trakcie, a Zbyszko stoi przy nim: naPlanszy(). */
(() => {
  const cicho = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const LAS = { x: 20, y: 8 }; // przesieka do lasu Brunona na Kamiennym zakręcie
  const BIEG = 5; // pól na sekundę
  const lerp = (a, b, p) => a + (b - a) * p;
  const obok = (a, b) => Math.abs(a.x - b.x) + Math.abs(a.y - b.y) === 1;
  let przed = null, szybko = 1;

  // Najbliższe wolne pole, z którego koń nie zasłania mistrza, giermka ani jucznego.
  function miejsceKonia(od, juczny) {
    const a = hero(), z = S.p, ludzie = [a, z, juczny].filter(Boolean);
    const wolne = (x, y) => !blocked(x, y) && !ludzie.some((p) => p.y === y && Math.abs(p.x - x) <= 1) && !(a.x === x && Math.abs(a.y - y) <= 1);
    const pola = [];
    for (let dy = -3; dy <= 3; dy++) for (let dx = -3; dx <= 3; dx++) if (wolne(od.x + dx, od.y + dy)) pola.push({ x: od.x + dx, y: od.y + dy, w: Math.abs(dx) + Math.abs(dy) * 1.5 });
    pola.sort((u, v) => u.w - v.w);
    return pola[0] ? { x: pola[0].x, y: pola[0].y } : { x: od.x, y: od.y };
  }

  Hooks.wrap('prologueFatal', function (next, ...args) {
    const s = snapshot(), a = hero(), h = S.p.horse;
    // Juczny stoi obok giermka: to samo pole, które wybiera render-1.js.
    const pole = [[-1, 0], [1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: S.p.x + dx, y: S.p.y + dy }))
      .find((q) => !blocked(q.x, q.y) && !occupied(q.x, q.y) && !(q.x === a.x && q.y === a.y) && !(q.x === h.x && q.y === h.y));
    const kon = { map: h.map, x: h.x, y: h.y }, r = next(...args);
    // Mistrz spada z siodła, a Chaber staje z boku: nie na leżącym i nie przed giermkiem.
    a.mounted = false;
    const skad = s.actor.mounted || kon.map !== S.map ? { x: a.x, y: a.y } : { x: kon.x, y: kon.y }, dokad = miejsceKonia(skad, pole);
    h.x = dokad.x;
    h.y = dokad.y;
    if (cicho() || !s.enemies.some((e) => e.id === 'brunonPrologue')) return r;
    const i = timeline.findIndex((f) => f.targets && f.targets.some((t) => t.scripted));
    if (i >= 0) timeline.splice(i, 1); // zamiast napisu „CIOS BRUNONA” jest cała scena
    przed = { s, juczny: pole, skad, dokad };
    return r;
  });
  Hooks.wrap('playTimeline', function (next, done, ...rest) {
    if (!przed) return next(done, ...rest);
    // Dopóki `przed` czeka, walka-v77.js nie robi przerwy „Za chwilę rozmowa…”: scena rusza od razu po ostatnim ciosie.
    // S.scene zostaje 'farewell' przez cały czas, bo zapis może pójść w każdej chwili.
    return next(() => { const p = przed; przed = null; graj(p, done); }, ...rest);
  });

  function droga(od, cel) {
    const q = [{ x: od.x, y: od.y }], byly = new Set([od.x + ',' + od.y]);
    for (const p of q) {
      if (p.x === cel.x && p.y === cel.y) {
        const t = [];
        for (let k = p; k; k = k.z) t.unshift({ x: k.x, y: k.y });
        return t;
      }
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = p.x + dx, y = p.y + dy, k = x + ',' + y;
        if (byly.has(k) || blocked(x, y)) continue;
        byly.add(k);
        q.push({ x, y, z: p });
      }
    }
    return [{ x: od.x, y: od.y }, { x: cel.x, y: cel.y }];
  }
  // Postać na trasie po przejściu d pól; po drodze ustawia kierunek i krok.
  function idz(a, t, d) {
    const k = Math.min(Math.floor(d), t.length - 1), n = Math.min(k + 1, t.length - 1), u = Math.min(1, d - k);
    a.x = n === k ? t[k].x : lerp(t[k].x, t[n].x, u);
    a.y = n === k ? t[k].y : lerp(t[k].y, t[n].y, u);
    if (n !== k) a.dir = direction(t[n].x - t[k].x, t[n].y - t[k].y);
    a.krok = n === k ? 0 : d * Math.PI * 2 + 0.01;
  }

  /* ── Rysunki ───────────────────────────────────────────────────── */
  // Leżący: ta sama postać obrócona o ćwierć obrotu; p = 0 stoi, 1 leży.
  function lezacy(c, a, p) {
    c.save();
    c.translate(a.x * T + 16 + 14 * p, a.y * T + 27 - 5 * p);
    c.rotate((-Math.PI / 2) * p);
    Ludziki.postac(c, 0, 0, { ...a, dir: 'right' }, 0);
    c.restore();
  }
  // Tarcza Rodu: granat i złoto, jak na tarczy przy siodle Chabra.
  function tarcza(c, x, y) {
    rect(c, x - 5, y - 6, 10, 10, Kolor('--lu-sakiewka'));
    rect(c, x - 3, y + 4, 6, 2, Kolor('--lu-sakiewka'));
    rect(c, x - 4, y - 5, 8, 9, Kolor('--lu-granat'));
    rect(c, x - 1, y - 5, 2, 9, Kolor('--lu-sakiewka'));
  }
  const osoba = (a) => ({
    a,
    get y() { return a.y; },
    rys(c) {
      if (a.alfa === 0) return;
      const v = entityVisual(a, a.id);
      c.save();
      c.globalAlpha = a.alfa ?? 1;
      if (a.konik) {
        Ludziki.cien(c, a.x * T + 16, a.y * T + 27, 16);
        Ludziki.kon(c, a.x * T + 16, a.y * T + 27, 'juczny', a.dir || 'right', a.krok ? Math.floor(a.krok / 2) % 4 : null);
      } else Ludziki.postac(c, v.x * T + 16, v.y * T + 27, a, a.krok || 0);
      if (a.tarcza) tarcza(c, a.x * T + (a.dir === 'left' ? 9 : 23), a.y * T + 17);
      c.restore();
    },
  });

  /* ── Scena ─────────────────────────────────────────────────────── */
  function graj({ s, juczny, skad, dokad }, done) {
    const mistrz = { ...s.actor, type: 10, id: 'actor', controlled: true, mounted: false, hp: 1 }, z = s.p;
    const zb = { ...z, type: -1, id: 'squire', mounted: false };
    const wrog = s.enemies.filter((e) => e.hp > 0), b = wrog.find((e) => e.id === 'brunonPrologue');
    const zajete = (x, y, bez) => wrog.some((e) => e !== bez && e.x === x && e.y === y) || (zb.x === x && zb.y === y) || (mistrz.x === x && mistrz.y === y);
    // Miejsce ciosu: pole obok mistrza, najlepiej z boku i blisko Brunona. Zbój, który tam stoi, ustępuje.
    const pola = [[1, 0], [-1, 0], [0, 1], [0, -1]].map(([dx, dy], i) => ({ x: mistrz.x + dx, y: mistrz.y + dy, w: i > 1 ? 1.5 : 0 }))
      .filter((p) => !blocked(p.x, p.y) && !(zb.x === p.x && zb.y === p.y))
      .sort((u, v) => u.w + Math.hypot(u.x - b.x, u.y - b.y) - v.w - Math.hypot(v.x - b.x, v.y - b.y));
    const cel = obok(b, mistrz) ? { x: b.x, y: b.y } : pola[0] || { x: b.x, y: b.y };
    const ustep = wrog.find((e) => e !== b && e.x === cel.x && e.y === cel.y);
    let kroczek = null;
    if (ustep) {
      const w = [[0, 1], [0, -1], [1, 0], [-1, 0]].map(([dx, dy]) => ({ x: ustep.x + dx, y: ustep.y + dy })).find((p) => !blocked(p.x, p.y) && !zajete(p.x, p.y, b));
      if (w) kroczek = [{ x: ustep.x, y: ustep.y }, w];
      else ustep.alfa = 0;
    }
    const kon = { konik: true, id: 'juczny96', alfa: juczny ? 1 : 0, dir: 'right', ...(juczny || { x: zb.x, y: zb.y }) };
    const stan = { pada: 0, lot: null };
    const cialo = { get y() { return mistrz.y - 0.1; }, rys(c) {
      if (stan.pada) lezacy(c, mistrz, stan.pada);
      else { const v = entityVisual(mistrz, 'actor'); Ludziki.postac(c, v.x * T + 16, v.y * T + 27, mistrz, 0); }
    } };
    const lotTarczy = { y: 1e6, rys(c) { if (stan.lot) tarcza(c, stan.lot.x, stan.lot.y); } };
    const R = { ...s, combat: true, enemies: [], scena96: true, p: zb, dodatki: [cialo, ...wrog.map(osoba), osoba(zb), osoba(kon), lotTarczy] };
    // Kamera i „kto gra” biorą się z R.actor; sam rysunek mistrza robi `cialo`.
    R.actor = { ...mistrz, hp: Math.max(1, s.actor.hp) };

    const cios = (kto, w, label, tekst, kolor, po) => {
      let byl = false;
      const f = { kind: 'hit', from: { x: kto.x, y: kto.y }, targets: [{ x: w.x, y: w.y, damage: 1 }], enemy: kto === b, label };
      return [1250, (p) => {
        fx = p < 1 ? { frame: f, progress: p } : null;
        if (p >= 0.32 && !byl) { byl = true; window.Walka77?.napis(w.x, w.y, tekst, null, kolor); po?.(); }
      }];
    };
    const podejscie = droga(b, cel);
    const kroki = [
      [350, () => {}],
      [Math.max(300, ((podejscie.length - 1) / 3.2) * 1000), (p) => {
        if (kroczek) idz(ustep, kroczek, Math.min(1, p * 2));
        idz(b, podejscie, p * (podejscie.length - 1));
        const k = Math.min(1, p * 1.5);
        R.horse = { ...s.horse, rider: null, map: S.map, x: lerp(skad.x, dokad.x, k), y: lerp(skad.y, dokad.y, k) };
        if (p === 1) { Object.assign(b, cel, { krok: 0 }); b.dir = direction(mistrz.x - b.x, mistrz.y - b.y); mistrz.dir = direction(b.x - mistrz.x, b.y - mistrz.y); }
      }],
      () => cios(b, mistrz, 'Cios młotem', s.actor.hp > 0 ? '−' + s.actor.hp : 'powalony', '--wk-otrzymane', () => { R.actor.hp = 0; render(); }),
      () => cios(mistrz, b, 'Cięcie przez bok', 'ranny', '--wk-zadane'),
      [450, (p) => { stan.pada = p * p; }],
      [350, () => {}],
      [550, (p) => {
        const x0 = mistrz.x * T + 16, y0 = mistrz.y * T + 18, x1 = b.x * T + (b.dir === 'left' ? 9 : 23), y1 = b.y * T + 17;
        stan.lot = p < 1 ? { x: Math.round(lerp(x0, x1, p)), y: Math.round(lerp(y0, y1, p) - Math.sin(p * Math.PI) * 14) } : null;
        if (p === 1) b.tarcza = true;
      }],
      [300, () => {}],
      () => {
        // Ucieczka: Brunon pierwszy, zbóje i spłoszony juczny za nim. Znikają po siedmiu polach.
        const ucieka = [b, ...wrog.filter((e) => e !== b), kon].filter((a) => a.alfa !== 0).map((a, i) => ({ a, t: droga({ x: Math.round(a.x), y: Math.round(a.y) }, LAS), po: i * 0.12 }));
        const D = 7, dl = (D / BIEG + 0.12 * ucieka.length) * 1000;
        const doMistrza = droga(zb, mistrz).slice(0, -1);
        return [dl, (p) => {
          const sek = (p * dl) / 1000;
          for (const { a, t, po } of ucieka) {
            const d = Math.max(0, sek - po) * BIEG;
            idz(a, t, d);
            a.alfa = d >= Math.min(D, t.length - 1) ? 0 : Math.min(1, Math.min(D, t.length - 1) - d);
          }
          if (sek > 0.5 && doMistrza.length > 1) idz(zb, doMistrza, Math.min(doMistrza.length - 1, (sek - 0.5) * 3));
          if (p === 1) zb.krok = 0;
          zb.dir = p === 1 || doMistrza.length < 2 ? direction(mistrz.x - zb.x, mistrz.y - zb.y) : zb.dir;
        }];
      },
      [500, () => {}],
    ];

    busy = true;
    szybko = 1;
    replay = R;
    render();
    let i = 0;
    const koniec = () => {
      fx = null;
      replay = null;
      Object.assign(S.p, { x: Math.round(zb.x), y: Math.round(zb.y), dir: zb.dir });
      busy = false;
      save();
      render();
      done();
    };
    const dalej = () => {
      if (i >= kroki.length) return koniec();
      let k = kroki[i++];
      if (typeof k === 'function') k = k();
      const [dl, fn] = k;
      let bylo = performance.now(), el = 0;
      const klatka = (t) => {
        el += Math.max(0, t - bylo) * szybko;
        bylo = t;
        const p = Math.min(1, el / dl);
        fn(p);
        draw();
        if (p < 1) requestAnimationFrame(klatka); else dalej();
      };
      requestAnimationFrame(klatka);
    };
    dalej();
  }
  $('view').addEventListener('pointerdown', () => { if (replay?.scena96) szybko = 3; }, true);

  // Rozmowa „Ostatnia przysięga”: mistrz leży na trakcie (rysuje render-1.js zamiast postaci bez życia).
  function naPlanszy() {
    if (replay || !S || S.scene?.kind !== 'farewell' || !asMaster()) return [];
    const a = hero();
    return [{ y: a.y - 0.1, rys: (c) => lezacy(c, { ...a, type: 10, controlled: true, mounted: false }, 1) }];
  }
  window.Final96 = { naPlanszy, czeka: () => !!przed };
})();
