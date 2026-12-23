/* ruch-v59.js — spokojny ruch NPC i wrogów na żywo, przenikanie przez NPC, kropki statusu (v59.0).
 *
 * 1) Ruch na zegarze (zamiast „jeden krok świata na krok gracza” z turnbased-v38.js):
 *    każda postać ma własny rytm. NPC wybiera losowe pole koło domu (home), idzie do niego
 *    spacerem (krok co 1,3–2 s, animacja kroku 0,9 s), staje na kilka sekund, czasem rozgląda się.
 *    NPC z usługami i zadaniami (AKTYWNI) trzymają się blisko swojej posiadłości (promień 2),
 *    przechodnie chodzą szerzej (promień 4). Wrogowie patrolują losowe ścieżki koło swojego
 *    miejsca (promień 4), trochę żwawiej, i po każdym kroku sprawdzają, czy widzą bohatera.
 *    Gdy bohater stoi obok NPC, NPC czeka (łatwo zagadać). Świat stoi w walce, rozmowie,
 *    oknach, scenach i na ekranie tytułowym. Stan ruchu nie trafia do zapisu (Map po id).
 * 2) worldTick() po kroku gracza już nie rusza NPC ani wrogów, zostaje wykrywanie wrogów.
 * 3) Przenikanie: bohatera blokują tylko przeszkody i wrogowie (heroBlocked w world-1.js),
 *    NPC można przejść na wylot. Rozmowa działa także, gdy stoisz na polu NPC.
 * 4) Kropki nad głowami AKTYWNYCH NPC (rysuje render-1.js przez Ruch59.kropka):
 *    zielona = coś nowego (jeszcze nie rozmawiałeś albo zadanie przy nim ruszyło od ostatniej rozmowy),
 *    żółta = zwykłe usługi albo przypomnienie bieżącego kroku zadania.
 *    Pamięć rozmów: S.npc59 = { id: podpis zadań przy ostatniej rozmowie }.
 */
(() => {
  'use strict';

  // NPC z usługami i zadaniami: id → [wzorzec imienia w tekście zadania, czy ma stałe usługi]
  const AKTYWNI = {
    priest: [/Mateusz|księdz/i, false],
    merchant: [/kupc|kupiec|Wojciech/i, true],
    gniewosz: [/Gniewosz/i, true],
    c0: [/Mart[aęy]/i, true],
    hunter: [/Bartosz/i, true],
    bogna: [/Bogn/i, true],
    jagna48: [/Jagn/i, false],
  };
  const NPC = { krok: [1300, 2000], anim: 900, postoj: [4000, 11000], promien: 2, promienPrzechodnia: 4 };
  const WROG = { krok: [800, 1200], anim: 650, postoj: [1500, 4500], promien: 4, promienSzefa: 2 };

  const stan = new Map(); // id → { next, path: [{x,y}], fail }
  let mapaId = null,
    ostatnio = 0;
  const los = (a, b) => a + Math.random() * (b - a);

  function swiatStoi() {
    return (
      !active() || busy || fighting() || $('dialog').open || S.scene || S.outcome ||
      ($('cardModal') && !$('cardModal').hidden)
    );
  }

  function naWyjsciu(m, x, y) {
    return (m.exits || []).some((e) => exitContains33(e, x, y));
  }
  function wolne(m, x, y, id) {
    const a = hero();
    return (
      !blocked(x, y, m) &&
      !(m.v41 && window.V41 && V41.roofZone && V41.roofZone(x, y)) &&
      !occupied(x, y, id) &&
      !(x === a.x && y === a.y) &&
      !naWyjsciu(m, x, y) &&
      !(m.drops || []).some((d) => d.x === x && d.y === y)
    );
  }

  // Losowe pole w promieniu od domu, osiągalne z obecnego miejsca; zwraca ścieżkę bez pola startowego.
  function sciezka(m, e, r) {
    const h = e.home || e,
      q = [{ x: e.x, y: e.y, p: null }],
      seen = new Set([e.x + ',' + e.y]),
      cele = [];
    for (let j = 0; j < q.length && j < 400; j++) {
      const c = q[j];
      if (c.p && Math.abs(c.x - h.x) + Math.abs(c.y - h.y) <= r) cele.push(c);
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const x = c.x + dx,
          y = c.y + dy,
          k = x + ',' + y;
        if (seen.has(k) || Math.abs(x - h.x) + Math.abs(y - h.y) > r + 6) continue;
        seen.add(k);
        if (!wolne(m, x, y, e.id)) continue;
        q.push({ x, y, p: c });
      }
    }
    if (!cele.length) return [];
    let c = cele[Math.floor(Math.random() * cele.length)];
    const out = [];
    while (c.p) {
      out.unshift({ x: c.x, y: c.y });
      c = c.p;
    }
    return out.slice(0, r * 2 + 4);
  }

  function krok(e, p, anim) {
    stepEntity(e, p);
    const mo = motions.get(e.id);
    if (mo) mo.duration = anim;
  }

  function ruszPostac(m, e, now, cfg, r) {
    let s = stan.get(e.id);
    if (!s) {
      s = { next: now + los(500, cfg.postoj[1]), path: [], fail: 0 };
      stan.set(e.id, s);
    }
    if (now < s.next) return false;
    const a = hero();
    if (!e.boss && Math.abs(a.x - e.x) + Math.abs(a.y - e.y) <= 1 && !m.enemies.includes(e)) {
      s.next = now + 1500; // bohater obok: NPC czeka na rozmowę
      return false;
    }
    if (!s.path.length) {
      if (s.fail === -1 || Math.random() < 0.35) {
        // postój: czasem tylko się rozgląda
        if (Math.random() < 0.5) e.dir = ['up', 'down', 'left', 'right'][Math.floor(Math.random() * 4)];
        s.fail = 0;
        s.next = now + los(...cfg.postoj);
        return true;
      }
      s.path = sciezka(m, e, r);
      if (!s.path.length) {
        s.next = now + los(...cfg.postoj);
        return false;
      }
    }
    const p = s.path[0];
    if (!wolne(m, p.x, p.y, e.id) || Math.abs(p.x - e.x) + Math.abs(p.y - e.y) !== 1) {
      if (++s.fail >= 3) {
        s.path = [];
        s.fail = 0;
      }
      s.next = now + los(...cfg.krok);
      return false;
    }
    s.path.shift();
    s.fail = s.path.length ? 0 : -1; // -1: doszedł do celu, następny ruch to postój
    krok(e, p, cfg.anim);
    s.next = now + (s.path.length ? los(...cfg.krok) : los(...cfg.postoj));
    return true;
  }

  function tik(now) {
    if (!S || swiatStoi()) {
      ostatnio = now;
      return;
    }
    const m = map();
    if (mapaId !== S.map) {
      mapaId = S.map;
      stan.clear();
    }
    // po pauzie (rozmowa, okno) przesuwamy zegary, żeby wszyscy nie ruszyli naraz
    if (now - ostatnio > 400) for (const s of stan.values()) s.next += now - ostatnio;
    ostatnio = now;
    let wrogRuszyl = false;
    for (const e of m.enemies) {
      if (e.hp !== undefined && e.hp <= 0) continue;
      if (ruszPostac(m, e, now, WROG, e.boss ? WROG.promienSzefa : WROG.promien)) wrogRuszyl = true;
    }
    for (const n of m.npcs) {
      if (n.stoi59) continue; // NPC przywiązany do miejsca przez scenę
      ruszPostac(m, n, now, NPC, AKTYWNI[n.id] ? NPC.promien : NPC.promienPrzechodnia);
    }
    if (wrogRuszyl) detectEnemies();
  }

  /* ── Pętla: ruch świata co klatkę, rysowanie póki trwa animacja ─────── */
  const _loop = loop;
  loop = function (now) {
    try {
      tik(now);
    } catch (e) {
      console.warn('[ruch59]', e);
    }
    _loop(now); // stara pętla zleca requestAnimationFrame(loop), czyli tę funkcję
  };

  // Krok gracza: świat już nie robi kroku razem z nim, zostaje wykrywanie wrogów.
  worldTick = function () {
    if (!active() || busy || fighting() || $('dialog').open || S.scene || S.outcome) return;
    S.worldTick = (S.worldTick || 0) + 1;
    detectEnemies();
    render();
  };

  /* ── Kropki statusu ────────────────────────────────────────────────── */
  function zadaniaPrzy(id) {
    const def = AKTYWNI[id];
    if (!def || !window.Zadania) return '';
    const z = [];
    for (const q of Zadania.lista()) {
      if (!q.e || q.e.koniec) continue;
      const t = Zadania.tekst(q.e);
      if (def[0].test(t)) z.push(q.id + ':' + t);
    }
    // kielich: ksiądz czeka na pierwszą rozmowę albo na oddanie kielicha, zanim dziennik go zapisze
    if (id === 'priest' && S.quest && ['return', 'foundBeforeQuest'].includes(S.quest.stage))
      z.push('kielich:' + S.quest.stage);
    return z.join('|');
  }
  function status(n) {
    const def = n && AKTYWNI[n.id];
    if (!def || !S) return null;
    const pam = S.npc59 || {},
      z = zadaniaPrzy(n.id);
    if (!(n.id in pam)) return 'nowe';
    if (z && pam[n.id] !== z) return 'nowe';
    if (z || def[1]) return 'usluga';
    return null;
  }
  function kropka(c, x, y, a) {
    const s = status(a);
    if (!s) return;
    const puls = s === 'nowe' ? Math.sin(performance.now() / 380) * 0.8 : 0,
      r = 3 + puls * 0.4;
    c.save();
    c.beginPath();
    c.arc(x, y, r + 1.2, 0, Math.PI * 2);
    c.fillStyle = Kolor('--npc-kropka-obrys');
    c.fill();
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = Kolor(s === 'nowe' ? '--npc-kropka-nowe' : '--npc-kropka-usluga');
    c.fill();
    c.beginPath();
    c.arc(x - 1, y - 1, 1, 0, Math.PI * 2);
    c.fillStyle = Kolor('--npc-kropka-blask');
    c.fill();
    c.restore();
  }
  // Zielona kropka pulsuje: rysujemy co klatkę tylko wtedy, gdy jakaś jest na mapie.
  const _loop2 = loop;
  let ostatniaKlatka = 0;
  loop = function (now) {
    if (S && !swiatStoi() && now - ostatniaKlatka > 120 && map().npcs.some((n) => status(n) === 'nowe')) {
      ostatniaKlatka = now;
      if (!motions.size) draw();
    }
    _loop2(now);
  };

  /* ── Pamięć rozmów: podpis zadań zapamiętany przy zamknięciu rozmowy ─ */
  let rozmowca = null;
  const _talk = talk;
  talk = function (n = null) {
    const ok = S && canAct() && !fighting() && !tutorialLock();
    const a = ok && hero(),
      who = ok && (n && n.id ? n : wybierz(a));
    const r = _talk(who || n);
    if (who && AKTYWNI[who.id] && Math.abs(who.x - a.x) + Math.abs(who.y - a.y) <= 1) {
      rozmowca = who.id;
      if (!$('dialog').open) zapamietaj();
    }
    return r;
  };
  // Kogo zagadać, gdy kilku stoi obok: najpierw NPC na Twoim polu, potem ten, na którego patrzysz, potem najbliższy.
  function wybierz(a) {
    const [fx, fy] = vector(a),
      obok = map().npcs.filter((x) => Math.abs(x.x - a.x) + Math.abs(x.y - a.y) <= 1),
      waga = (x) => (x.x === a.x && x.y === a.y ? 0 : x.x === a.x + fx && x.y === a.y + fy ? 1 : 2);
    return obok.sort((p, q) => waga(p) - waga(q))[0] || null;
  }
  function zapamietaj() {
    if (!rozmowca || !S) return;
    S.npc59 = S.npc59 || {};
    S.npc59[rozmowca] = zadaniaPrzy(rozmowca);
    rozmowca = null;
    save();
  }
  $('dialog').addEventListener('close', () => setTimeout(zapamietaj, 0));

  window.Ruch59 = { status, kropka, zadaniaPrzy, AKTYWNI, NPC, WROG, stan };
})();
