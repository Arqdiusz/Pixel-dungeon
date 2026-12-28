'use strict';

function rect(c, x, y, w, h, col) {
  c.fillStyle = col;
  c.fillRect(x, y, w, h, col);
}

function horseDraw(c, x, y, scale = 1, dir = 'right', phase = 0) {
  c.save();
  c.translate(x, y);
  c.scale(scale, scale);
  if (dir === 'left') c.scale(-1, 1);
  let r = (x, y, w, h, col) => rect(c, x, y, w, h, col),
    leg = Math.sin(phase) * 2;
  if (dir === 'up' || dir === 'down') {
    r(-7, -5, 14, 19, '#927654');
    r(-6, 11, 3, 6 + leg, '#53442f');
    r(3, 11, 3, 6 - leg, '#53442f');
    r(-5, -12, 10, 10, '#a18562');
    r(-4, -15, 2, 4, '#6b5136');
    r(2, -15, 2, 4, '#6b5136');
    r(-6, 0, 12, 7, '#66533a');
  } else {
    r(-10, -3, 20, 9, '#927654');
    r(-9, 5, 3, 9 + leg, '#5b4835');
    r(5, 5, 3, 9 - leg, '#5b4835');
    r(7, -10, 5, 13, '#927654');
    r(9, -13, 10, 7, '#a18562');
    r(9, -16, 2, 4, '#775c40');
    r(16, -10, 1, 1, '#2e2c22');
    r(-14, -4, 4, 12, '#4e3c2c');
    r(-5, -4, 10, 9, '#63523a');
  }
  c.restore();
}

function little(c, x, y, type = -1, mount = false, dir = 'down', phase = 0) {
  c.save();
  c.translate(x, y);
  if (mount) {
    horseDraw(c, 0, 3, 1, dir, phase);
    c.translate(-2, -10 + Math.sin(phase) * 0.8);
  }
  if (dir === 'left') c.scale(-1, 1);
  let side = dir === 'left' || dir === 'right',
    back = dir === 'up',
    r = (x, y, w, h, col) => rect(c, x, y, w, h, col);
  if (type === 3) {
    r(-10, 1, 19, 8, '#949781');
    r(6, -3, 8, 8, '#a9ac94');
    r(7, -7, 2, 5, '#777e6b');
    r(11, 0, 1, 1, '#252d24');
    r(-10, 8, 3, 5 + Math.sin(phase) * 2, '#58634f');
    r(3, 8, 3, 5 - Math.sin(phase) * 2, '#58634f');
    c.restore();
    return;
  }
  if (type === 5) c.scale(1.12, 1.12);
  if (!mount) {
    r(-4, 4, 3, 6 + Math.sin(phase) * 2, '#34392d');
    r(2, 4, 3, 6 - Math.sin(phase) * 2, '#34392d');
  }
  let cloth =
    type < 0
      ? '#d3c6a0'
      : type <= 5
        ? TYPES[type].color
        : type === 10
          ? '#8f9a94'
          : type === 8
            ? '#332e2c'
            : '#a8afa0';
  r(-5, -2, side ? 9 : 11, 7, cloth);
  r(-7, 0, 2, 5, '#dab08a');
  r(6, 0, 2, 5, '#dab08a');
  r(-4, -9, side ? 8 : 9, 8, back ? '#735335' : '#dcb68d');
  r(-4, -10, side ? 8 : 9, 3, type === 5 ? '#332b25' : '#65482f');
  if (!back) {
    r(side ? 1 : -2, -5, 1, 1, '#243026');
    if (!side) r(2, -5, 1, 1, '#243026');
  }
  if (type === 10) {
    r(-5, -11, 11, 6, '#aeb9b0');
    r(-6, -7, 13, 2, '#d0d6c5');
    r(-4, -5, 9, 3, '#566461');
    if (!back) r(side ? 0 : -2, -4, side ? 4 : 5, 1, '#1c2d2b');
  }
  if (type === 8) {
    r(-5, -1, 11, 10, '#2c2d29');
    r(0, -1, 2, 6, '#ddd9bd');
  }
  if (type === 5) {
    r(-5, -1, 11, 2, '#ae9980');
    r(8, -1, 3, 12, '#5c4932');
  }
  if (type === 2) {
    r(10, -13, 1, 24, '#b99a61');
    r(9, -16, 3, 4, '#bac3b0');
  }
  if (type < 0 || type === 10) r(-10, -3, 2, 11, '#c9ceb7');
  c.restore();
}

function portrait(cv, type = -1) {
  let c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;
  rect(c, 0, 0, 64, 70, '#2b412d');
  if (type === 7) {
    horseDraw(c, 28, 35, 1.6);
    return;
  }
  if (type === 3) {
    c.save();
    c.translate(32, 35);
    c.scale(2, 2);
    little(c, 0, 0, 3);
    c.restore();
    return;
  }
  let r = (x, y, w, h, col) => rect(c, x, y, w, h, col),
    enemy = type >= 0 && type <= 5,
    master = type === 10,
    cloth = enemy ? TYPES[type].color : master ? '#96a098' : type === 8 ? '#292c29' : '#c8b88f';
  r(25, 48, 6, 15, '#5b6350');
  r(35, 48, 6, 15, '#5b6350');
  r(23, 61, 9, 4, '#513d2c');
  r(35, 61, 9, 4, '#513d2c');
  r(type === 5 ? 19 : 24, 32, type === 5 ? 27 : 18, 18, cloth);
  r(20, 34, 4, 15, '#dbb48b');
  r(42, 34, 4, 15, '#dbb48b');
  r(24, 47, 18, 3, '#51412b');
  r(31, 47, 5, 3, '#cbb367');
  r(29, 27, 9, 6, '#b58d6b');
  r(19, 7, 28, 22, '#dbb48b');
  r(16, 11, 34, 13, '#dbb48b');
  r(19, 5, 28, 8, master ? '#d0ccaf' : type === 8 ? '#8b8573' : type === 5 ? '#382e25' : '#624930');
  r(23, 20, 4, 2, '#273124');
  r(39, 20, 4, 2, '#273124');
  if (master) {
    r(17, 3, 32, 12, '#b2beb5');
    r(14, 13, 37, 4, '#d0d7c7');
    r(17, 17, 32, 10, '#6f807a');
    r(21, 20, 23, 3, '#263c36');
  }
  if (type === 5) {
    r(21, 27, 23, 5, '#4c382b');
    r(23, 34, 21, 4, '#a69b7e');
  }
  if (type === 8) {
    r(23, 27, 20, 5, '#cbc3a5');
    r(31, 34, 3, 11, '#d8d2b6');
  }
  if (type < 0 || master || enemy) {
    r(11, 34, 2, 24, '#c8cbb7');
    r(8, 54, 8, 2, '#bba164');
  }
}

function tree(c, x, y) {
  rect(c, x + 13, y + 18, 7, 14, '#67482b');
  rect(c, x + 2, y + 27, 29, 5, '#314d25');
  rect(c, x + 4, y + 6, 25, 20, '#1e4828');
  rect(c, x + 1, y + 11, 31, 12, '#24552b');
  rect(c, x + 8, y + 2, 18, 23, '#326933');
  rect(c, x + 9, y + 4, 13, 6, '#477d39');
}

function miniBar(c, x, y, w, v, max, col) {
  rect(c, x - 1, y - 1, w + 2, 4, '#102219');
  rect(c, x, y, w, 2, '#384236');
  if (max > 0) rect(c, x, y, Math.max(0, (w * v) / max), 2, col);
}

function positionLog() {
  if (titleActive) return;
  let top = Math.min(
    $('pad').getBoundingClientRect().top,
    $('actions').getBoundingClientRect().top,
  );
  $('recent').style.bottom = Math.max(12, innerHeight - top + 13) + 'px';
}

function entityVisual(a, id) {
  let px = a.x,
    py = a.y,
    phase = 0,
    m = motions.get(id);
  if (!fighting() && m) {
    let p = Math.min(1, (performance.now() - m.start) / m.duration);
    px = m.from.x + (m.to.x - m.from.x) * p;
    py = m.from.y + (m.to.y - m.from.y) * p;
    phase = p * Math.PI * 2;
    if (p >= 1) motions.delete(id);
  }
  if (fx?.frame.kind === 'move' && fx.frame.entity === id) {
    let f = fx.frame,
      p = fx.progress;
    px = f.from.x + (f.to.x - f.from.x) * p;
    py = f.from.y + (f.to.y - f.from.y) * p;
    phase = p * Math.PI * 2;
  }
  return { x: px, y: py, phase };
}

function camera() {
  cam.follow = true;
  let pm = VW() < 650 && VH() > VW(),
    short = VH() < 550 && VW() > VH();
  const baseZoom = pm ? 1.45 : short ? 1.25 : Math.min(2, Math.max(1.4, VH() / 440));
  cam.scale = (replay?.combat ?? fighting()) ? baseZoom : baseZoom / 2;
  if (cam.follow) {
    let a = entityVisual(replay?.actor || hero(), 'actor'),
      lr = $('recent').getBoundingClientRect(),
      cx = VW() * 0.49,
      cy = (150 + Math.max(210, lr.top - 35)) / 2;
    if (pm) {
      cx = VW() * 0.53;
      cy = Math.min(VH() * 0.5, lr.top - 45);
    }
    cam.x = a.x * T + 16 - cx / cam.scale;
    cam.y = a.y * T + 16 - cy / cam.scale;
  }
}

function draw() {
  if (!S || titleActive) return;
  reveal32();
  camera();
  let visualCombat = replay?.combat ?? fighting(),
    cv = $('world'),
    dpr = Math.min(devicePixelRatio || 1, 2);
  if (cv.width !== Math.round(VW() * dpr) || cv.height !== Math.round(VH() * dpr)) {
    cv.width = Math.round(VW() * dpr);
    cv.height = Math.round(VH() * dpr);
  }
  let c = cv.getContext('2d');
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  c.imageSmoothingEnabled = false;
  rect(c, 0, 0, VW(), VH(), '#2a4c29');
  c.scale(cam.scale, cam.scale);
  c.translate(-Math.round(cam.x), -Math.round(cam.y));
  hits = [];
  let m = map(),
    enemies = (replay?.enemies || m.enemies).filter((e) => seenNow32(e)),
    npcs = replay?.npcs || m.npcs,
    actor = replay?.actor || hero(),
    xmin = Math.floor(cam.x / T) - 1,
    xmax = Math.ceil((cam.x + VW() / cam.scale) / T) + 1,
    ymin = Math.floor(cam.y / T) - 1,
    ymax = Math.ceil((cam.y + VH() / cam.scale) / T) + 1;
  if (m.v41) V41.ground(c, xmin, ymin, xmax, ymax);
  else if (m.kr) KR.ground(c, xmin, ymin, xmax, ymax);
  else
    for (let y = ymin; y <= ymax; y++)
      for (let x = xmin; x <= xmax; x++) {
        let h = hash(x, y),
          road =
            S.map !== '_camp' &&
            ((y >= 10 && y <= 14) || (REGIONS[S.map] && x >= 14 && x <= 18)) &&
            x >= 0 &&
            x < m.w;
        rect(
          c,
          x * T,
          y * T,
          T,
          T,
          road
            ? ['#9c8c5c', '#958655', '#a09364'][h % 3]
            : ['#487233', '#466d30', '#527939'][h % 3],
        );
        for (let j = 0; j < 5; j++) {
          let v = hash(x, y, j);
          rect(
            c,
            x * T + (v % 30),
            y * T + ((v >>> 8) % 30),
            1 + (v % 3),
            1,
            road ? '#bbab79' : v % 2 ? '#648d47' : '#375f2c',
          );
        }
        if (x <= 0 || x >= m.w - 1 || y <= 0 || y >= m.h - 1) tree(c, x * T, y * T);
      }
  for (let o of m.obstacles) {
    if (m.kr || (o.type && o.type.startsWith('v41'))) continue; // krainy: wszystko jest już w obrazie tła
    if (window.NPC48 && NPC48.obstacle(c, o, T)) continue;
    if (o.type === 'tree') tree(c, o.x * T, o.y * T);
    else if (o.type === 'rock') {
      rect(c, o.x * T + 4, o.y * T + 12, 24, 17, '#69765f');
      rect(c, o.x * T + 8, o.y * T + 7, 15, 10, '#9b9f82');
    } else if (o.type === 'fire') {
      rect(c, o.x * T + 6, o.y * T + 20, 21, 4, '#69513a');
      rect(c, o.x * T + 12, o.y * T + 7, 9, 16, '#df9b45');
      rect(c, o.x * T + 15, o.y * T + 5, 4, 15, '#ffe7a1');
    } else {
      let x = o.x * T,
        y = o.y * T,
        w = o.w * T,
        h = o.h * T;
      rect(
        c,
        x,
        y,
        w,
        h,
        o.type === 'church' ? '#b8b59b' : o.type === 'tower' ? '#878d7b' : '#c3b88d',
      );
      rect(c, x, y - 5, w, 18, o.type === 'church' ? '#6e7367' : '#87523c');
      rect(c, x + w / 2 - 10, y + h - 29, 20, 29, '#463e30');
      if (o.type === 'church') {
        rect(c, x + w / 2 - 18, y - 58, 36, 59, '#bebaa0');
        rect(c, x + w / 2 - 2, y - 92, 4, 27, '#d0be81');
        rect(c, x + w / 2 - 11, y - 85, 22, 4, '#d0be81');
      }
    }
  }
  if (m.v41) V41.ambient(c);
  else if (m.kr && KR.zycie) KR.zycie(c, visualCombat);
  if (showVision)
    for (let e of enemies)
      for (let y = e.y - 4; y <= e.y + 4; y++)
        for (let x = e.x - 4; x <= e.x + 4; x++)
          if (!blocked(x, y) && visible(e, { x, y }))
            rect(c, x * T + 1, y * T + 1, 30, 30, '#f5c65a30');
  for (let e of m.exits) {
    // v85: poświata i delikatne strzałki (przejscia-v85.js)
    Przejscia85.rysuj(c, m, e);
    hits.push({ x: e.x * T, y: e.y * T, text: e.label + '\nWejdź na pole.' });
  }
  let groups = {};
  for (let d of m.drops) (groups[d.x + ',' + d.y] ??= []).push(d);
  for (let ds of Object.values(groups)) {
    let d = ds[0];
    // v82: grafika i okno łupu w lupy-v82.js
    window.Lupy82?.rysuj(c, d.x, d.y, ds);
    hits.push({ x: d.x * T, y: d.y * T, lup: { x: d.x, y: d.y }, text: ds.map((d) => d.item.name + (d.item.qty > 1 ? ' ×' + d.item.qty : '')).join('\n') });
  }
  let h = replay?.horse || S.p.horse;
  // v89: koń bez jeźdźca. Gdy idzie za giermkiem, stoi w drugim planie tuż za nim (chod-konia-v89.js).
  let hv = null, zaMna = false;
  if (!actor.mounted && h.map === S.map) {
    zaMna = !replay && !fighting() && !h.zostan && S.scene?.kind !== 'farewell'; // przy umierającym mistrzu Chaber stoi z boku
    const stary = replay && !(ChodKonia.stan && ChodKonia.stan.lx === h.x && ChodKonia.stan.ly === h.y);
    hv = stary ? { x: h.x, y: h.y, dir: h.dir || 'right', klatka: null } : ChodKonia.poz(replay ? S.p.horse : h, !replay && asMaster() ? entityVisual(S.p, 'squire') : entityVisual(actor, 'actor'), zaMna);
  } else motions.delete('horse');
  // v89: w prologu, gdy Dobromir idzie pieszo, giermek prowadzi Chabra, a juczny idzie po tym samym śladzie pole dalej.
  const sznur = !replay && asMaster() && !actor.mounted && zaMna && hv;
  const rysujKonia = () => {
    if (sznur && S.scene?.kind !== 'farewell') {
      const j = ChodKonia.drugi();
      if (j) { Ludziki.cien(c, j.x * T + 16, j.y * T + 27, 16); Ludziki.kon(c, j.x * T + 16, j.y * T + 27, 'juczny', j.dir, j.klatka); }
    }
    Ludziki.cien(c, hv.x * T + 16, hv.y * T + 27, 16);
    Ludziki.kon(c, hv.x * T + 16, hv.y * T + 27, Konie.wyglad(h), hv.dir, hv.klatka);
  };
  let actors = [...enemies, ...npcs];
  if (!replay?.scena96) actors.push({ ...actor, type: (replay?.master ?? asMaster()) ? 10 : -1, controlled: true });
  actors.push(...(replay?.dodatki || window.Final96?.naPlanszy() || [])); // v96: postacie sceny z Brunonem rysują się same (final-v96.js)
  if ((replay?.master ?? asMaster()) && !replay?.scena96) {
    let p = replay?.p || S.p;
    if (!enemies.some((e) => e.x === p.x && e.y === p.y)) {
      // v81: giermek jedzie na jucznym koniu; gdy mistrz zsiada, giermek staje obok swojego konia.
      const konno = !!actor.mounted;
      actors.push({ ...p, type: -1, id: 'squire', mounted: konno, kon: 'juczny' });
      if (!konno && !sznur && S.scene?.kind !== 'farewell') { // w scenie pożegnania juczny już uciekł
        const obok = [[-1, 0], [1, 0], [0, 1], [0, -1]].map(([dx, dy]) => ({ x: p.x + dx, y: p.y + dy }))
          .find((q) => !blocked(q.x, q.y) && !occupied(q.x, q.y) && !(q.x === actor.x && q.y === actor.y) && !(q.x === h.x && q.y === h.y));
        if (obok) { Ludziki.cien(c, obok.x * T + 16, obok.y * T + 27, 16); Ludziki.kon(c, obok.x * T + 16, obok.y * T + 27, 'juczny'); }
      }
    }
  }
  if (hv && !zaMna) actors.unshift({ luzak: true, y: hv.y - 0.5 }); // koń stoi za ludźmi z tego samego rzędu
  for (let a of actors.sort((u, v) => u.y - v.y)) {
    if (m.v41) V41.flush(c, a.y);
    if (a.luzak || (zaMna && hv && (sznur ? a.id === 'squire' : a.controlled))) rysujKonia();
    if (a.luzak) continue;
    if (a.rys) { a.rys(c); continue; }
    if (a.hp !== undefined && a.hp <= 0) continue;
    let id = a.controlled ? 'actor' : a.id,
      v = entityVisual(a, id),
      px = v.x,
      py = v.y,
      dx = 0;
    if (
      fx?.frame.kind === 'hit' &&
      !window.WALKA77 && // v77: drżenie celu w walka-v77.js
      !matchMedia('(prefers-reduced-motion: reduce)').matches &&
      fx.progress > 0.34 &&
      fx.progress < 0.7 &&
      fx.frame.targets.some((t) => t.x === a.x && t.y === a.y && !t.miss && !t.parry)
    )
      dx = Math.sin(fx.progress * 70) * 1.7;
    const stopy = py * T + 27,
      znak = a.id && !a.controlled && !replay && window.Ruch59 && npcs.some((n) => n.id === a.id) ? Ruch59.status(a) : null;
    if (a.controlled) Ludziki.poswiata(c, px * T + 16, stopy, a.mounted);
    else if (znak) Ludziki.znakPod(c, px * T + 16, stopy);
    if (!a.controlled && a.id === target && visualCombat) {
      c.strokeStyle = '#ffe2a0';
      c.lineWidth = 1.5;
      c.strokeRect(px * T + 3, py * T + 3, 26, 27);
    }
    Ludziki.postac(c, px * T + 16 + dx, stopy, a, v.phase);
    if (m.v41 && a.controlled)
      V41.hero = [
        px * T + 16 + dx,
        py * T + 17,
        a.type,
        a.mounted,
        a.dir || 'down',
        v.phase,
        px,
        py,
      ];
    if (a.id && enemies.some((e) => e.id === a.id)) {
      let y = py * T - 5;
      miniBar(c, px * T + 3, y, 26, a.hp, a.max, a.boss ? '#eb6b48' : '#e2524c');
      if (visualCombat) miniBar(c, px * T + 3, y + 5, 26, a.sta, a.maxSta, '#e3c26b');
      hits.push({ x: a.x * T, y: a.y * T, e: a, text: edesc(a) });
    } else if (a.id && npcs.some((n) => n.id === a.id)) {
      if (znak) Ludziki.znacznik(c, px * T + 16 + dx, stopy, znak);
      hits.push({ x: a.x * T, y: a.y * T, npc: a, text: a.name + '\nPodejdź obok.' });
    }
    if (a.controlled && visualCombat) {
      /* v38: paski bohatera są w panelu stanu — na mapie zasłaniały wroga nad nim */ if (a.guard) {
        c.strokeStyle = '#c6d9bb';
        c.beginPath();
        c.arc(px * T + 16, py * T + 13, 20, 0, Math.PI * 2);
        c.stroke();
      }
    }
  }
  if (m.v41) {
    V41.flush(c, 1e9);
    V41.over(c);
    V41.silhouette(c);
  }
  if (fx && fx.frame.kind !== 'move' && !window.WALKA77) {
    // v77: błyski i ślady ciosów rysuje walka-v77.js
    let f = fx.frame,
      p = fx.progress;
    c.save();
    if (f.kind === 'hit') {
      if (f.area) {
        c.strokeStyle = '#fff0b8';
        c.lineWidth = 2;
        c.globalAlpha = 1 - p;
        c.beginPath();
        c.arc(f.from.x * T + 16, f.from.y * T + 16, 12 + p * 35, 0, Math.PI * 2);
        c.stroke();
      }
      for (let t of f.targets) {
        let x = t.x * T + 16,
          y = t.y * T + 10;
        if (p > 0.18 && p < 0.65 && !t.miss) {
          c.globalAlpha = Math.sin(((p - 0.18) / 0.47) * Math.PI);
          rect(
            c,
            t.x * T + 2,
            t.y * T + 2,
            28,
            28,
            t.parry ? '#b8aaff88' : f.enemy ? '#ff968777' : '#fff2b477',
          );
          c.strokeStyle = t.parry ? '#d4c9ff' : f.enemy ? '#ffb197' : '#fff6d2';
          c.lineWidth = 3;
          c.beginPath();
          c.moveTo(x - 10, y + 12);
          c.lineTo(x + 10, y - 8);
          c.stroke();
        }
        if (p > 0.32 && !window.FX_TEXT38) {
          c.globalAlpha = 1;
          c.font = t.miss || t.parry || t.scripted ? 'bold 9px system-ui' : 'bold 13px system-ui';
          c.textAlign = 'center';
          c.strokeStyle = '#152316';
          c.lineWidth = 3;
          let s = t.scripted
              ? 'CIOS BRUNONA'
              : t.parry
                ? 'PAROWANIE'
                : t.miss
                  ? 'PUDŁO'
                  : t.instant
                    ? 'ZASKOCZENIE'
                    : '−' + t.damage,
            yy = y - 8 - (p - 0.32) * 20;
          c.strokeText(s, x, yy);
          c.fillStyle = t.parry ? '#d1c2ff' : t.miss ? '#a9daff' : f.enemy ? '#ffb098' : '#fff0a9';
          c.fillText(s, x, yy);
        }
      }
    } else if (p > 0.25 && !window.FX_TEXT38) {
      let t = f.targets[0];
      c.font = 'bold 11px system-ui';
      c.textAlign = 'center';
      c.fillStyle = '#a9efb3';
      c.fillText(
        '+' +
          f.value +
          ' ' +
          (f.kind === 'rest' ? 'STA' : { hp: 'HP', sta: 'STA', power: 'MOC' }[f.resource]),
        t.x * T + 16,
        t.y * T - 10 - p * 12,
      );
    }
    c.restore();
  }
  fog32(c);
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  if (timePhase() === 'Noc') rect(c, 0, 0, VW(), VH(), '#10203f66');
  else if (timePhase() === 'Wieczór') rect(c, 0, 0, VW(), VH(), '#794e271e');
}

function setHTML(el, html) {
  if (el._html === html) return;
  el._html = html;
  el.innerHTML = html;
}
function bar(n, v, max, col) {
  return (
    '<div class="bar"><i style="width:' +
    (max ? Math.max(0, (v / max) * 100) : 0) +
    '%;background:' +
    col +
    '"></i><span>' +
    n +
    ' ' +
    Math.max(0, v) +
    ' / ' +
    max +
    '</span></div>'
  );
}

function render() {
  if (!S || titleActive) return;
  upgradeState33(S);
  reveal32();
  let a = replay?.actor || hero(),
    enemies = replay?.enemies || map().enemies;
  autoTarget(enemies, a);
  let hm = a.mounted,
    h = replay?.horse || S.p.horse;
  $('location').textContent = map().name;
  $('clock').textContent = timeText();
  $('turn').textContent =
    a.name +
    ' P' +
    a.level +
    ' · ' +
    (hm ? 'W SIODLE' : 'PIESZO') +
    ' · ' +
    (fighting()
      ? 'runda ' + S.combat.round + ' · ruch ' + S.combat.movesUsed + '/' + (hm ? 2 : 1)
      : 'eksploracja');
  $('bars').innerHTML =
    bar('Życie', a.hp, replay?.actor.maxHp ?? total('hp'), '#ac5653') +
    bar('Stamina', a.sta, replay?.actor.maxSta ?? total('sta'), '#a58c45') +
    (hm
      ? bar('Chaber — energia', h.power, h.maxPower, '#548f8a')
      : !asMaster()
        ? bar(
            S.p.specialUnlocked ? 'Moc' : 'Moc zablokowana',
            a.power,
            replay?.actor.maxPower ?? total('power'),
            '#7779a5',
          )
        : '');
  $('counterLabel').textContent = a.counter ? 'PAROWANIE: zwykły atak +' + kontraProc(a) + '%' : '';
  $('busyLabel').textContent = busy ? 'Rozstrzyganie akcji…' : '';
  $('recentLines').replaceChildren();
  for (let e of S.messages.slice(-3)) {
    let l = document.createElement('div');
    l.className = 'line';
    richLog(l, e);
    $('recentLines').append(l);
  }
  $('recentHeader').querySelector('button').disabled = busy;
  $('undo').disabled = busy || tutorialLock() || (!pending && !history.length);
  $('undoCount').textContent = Math.min(5, history.length + (pending ? 1 : 0)) + '/5';
  let selected = enemies.find((e) => e.id === target);
  for (let i = 0; i < 3; i++) {
    let b = $('attack' + i),
      isLocked = i === 2 && (hm || (!asMaster() && !S.p.specialUnlocked)),
      charging = i === 1 && hm;
    $('a' + i).textContent = charging
      ? '15 KOŃ ·6 STA'
      : isLocked
        ? hm
          ? 'Pieszo'
          : 'Zablok.'
        : attackCost(i) + ' STA' + (powerCost(i) ? ' ·8 M' : '');
    setHTML(
      b.firstElementChild,
      '<use href="#ic-' +
        (isLocked ? 'lock' : charging ? 'charge' : ['weapon', 'strong', 'special'][i]) +
        '"/>',
    );
    b.classList.toggle('tutorial', i === 2 && tutorialLock());
    b.classList.toggle('counter', i === 0 && !!a.counter);
    b.dataset.help = charging
      ? 'Szarża\nCel dokładnie 2 pola po prostej. Bezpieczny odjazd 2 pola.\nKoszt: 15 energii Chabra i 6 STA. Wymaga niewykorzystanego ruchu.'
      : isLocked
        ? hm
          ? 'Atak dostępny pieszo\nZsiądź ikoną konia [R].'
          : 'Nieznana sztuka\nPokaż księgę księdzu.'
        : (i === 2
            ? asMaster()
              ? 'Szeroki zamach — 8 pól'
              : 'Krótki zamach — 2 pola'
            : i === 1
              ? 'Ciężki atak'
              : a.counter
                ? 'Zwykły atak +' + kontraProc(a) + '%'
                : 'Zwykły atak') +
          '\nObrażenia ' +
          damage(i).join('–') +
          '\nKoszt: ' +
          attackCost(i) +
          ' STA' +
          (powerCost(i) ? ' i 8 mocy' : '') +
          '\n' +
          (selected ? 'Celność ' + chance(hero(), selected) + '%' : 'Wybierz cel.');
    b.disabled = busy || !active() || (tutorialLock() && i !== 2);
    b.setAttribute(
      'aria-label',
      charging ? 'Szarża' : i === 0 ? 'Zwykły atak' : i === 1 ? 'Ciężki atak' : 'Specjalny atak',
    );
  }
  $('tutorialBanner').hidden = !tutorialLock() || $('dialog').open || busy;
  let e = selected,
    es = enemies.filter((e) => S.combat.ids.includes(e.id));
  $('enemyCard').hidden = !e || !fighting();
  $('threatTabs').replaceChildren();
  if (e && fighting()) {
    $('enemyName').textContent = TYPES[e.type].name + ' P' + e.level + (e.boss ? ' · BOSS' : '');
    portrait($('enemyPortrait'), e.type);
    $('enemyInfo').textContent =
      'Atak ' +
      TYPES[e.type].d.map((v) => Math.max(1, Math.floor(v * (e.damageScale || 1)))).join('–') +
      '\nKoszt: ' +
      TYPES[e.type].cost +
      ' STA\nCelność ' +
      chance(a, e) +
      '%';
    setHTML($('enemyBar'), bar('Życie', e.hp, e.max, '#ae6554') + bar('Stamina', e.sta, e.maxSta, '#a58d4c'));
    $('enemyTactic').textContent = edesc(e);
    for (let t of es) {
      let b = document.createElement('button');
      b.textContent = TYPES[t.type].name + ' ' + t.hp + ' HP';
      b.className = t.id === target ? 'selected' : '';
      b.disabled = busy;
      b.onclick = () => {
        target = t.id;
        render();
      };
      $('threatTabs').append(b);
    }
  }
  for (let b of $('pad').querySelectorAll('button')) b.disabled = busy || tutorialLock();
  positionLog();
  draw();
}

function poly(c, p, col) {
  c.fillStyle = col;
  c.beginPath();
  c.moveTo(...p[0]);
  for (let pt of p.slice(1)) c.lineTo(...pt);
  c.closePath();
  c.fill();
}

function pine(c, x, y, s, col) {
  rect(c, x - 2, y, 4, s * 0.6, '#413c29');
  poly(
    c,
    [
      [x, y - s],
      [x + s * 0.5, y + s * 0.2],
      [x - s * 0.5, y + s * 0.2],
    ],
    col,
  );
}

function titleCastle(c, x, y, s) {
  rect(c, x, y - s * 0.45, s * 1.4, s * 0.45, '#989c81');
  for (let dx of [0, 0.6, 1.2]) {
    rect(c, x + dx * s, y - s * 0.9, s * 0.3, s * 0.9, '#a0a58a');
    poly(
      c,
      [
        [x + dx * s - 2, y - s * 0.9],
        [x + (dx + 0.15) * s, y - s * 1.2],
        [x + (dx + 0.3) * s + 2, y - s * 0.9],
      ],
      '#4b6257',
    );
  }
}

function landscapeScene(c, i) {
  let sky = ['#8ca48b', '#8d9fa6', '#b5a17a', '#738b99', '#535f7b'][i],
    mid = ['#7f986d', '#7d9491', '#ad8951', '#93a8a0', '#77796e'][i],
    near = ['#435e3f', '#496d67', '#765e39', '#566e6d', '#344f3d'][i];
  rect(c, 0, 0, 640, 360, sky);
  rect(c, 492, i === 4 ? 92 : 51, 32, 32, '#e9cc8f');
  let pts = [];
  for (let x = 0; x <= 640; x += 16) pts.push([x, 130 + Math.round(20 * Math.sin(x / 65 + i))]);
  poly(c, [...pts, [640, 360], [0, 360]], mid);
  if (i === 3)
    poly(
      c,
      [
        [240, 180],
        [375, 30],
        [465, 160],
        [510, 80],
        [640, 190],
      ],
      '#536d72',
    );
  pts = [];
  for (let x = 0; x <= 640; x += 16) pts.push([x, 210 + Math.round(20 * Math.sin(x / 87 + i))]);
  poly(c, [...pts, [640, 360], [0, 360]], near);
  poly(
    c,
    i === 1
      ? [
          [290, 360],
          [430, 260],
          [510, 218],
          [530, 185],
          [546, 188],
          [540, 238],
          [470, 285],
          [406, 360],
        ]
      : [
          [330, 360],
          [450, 258],
          [493, 195],
          [506, 190],
          [482, 271],
          [418, 360],
        ],
    i === 1 ? '#819fa0' : '#b6a16a',
  );
  if (i !== 2) titleCastle(c, 500, i === 3 ? 215 : 192, i === 1 ? 55 : 35);
  if (i === 4)
    for (let j = 0; j < 6; j++) {
      let x = 350 + j * 37,
        y = 235 + (j % 2) * 10;
      rect(c, x, y, 29, 23, '#a49776');
      poly(
        c,
        [
          [x - 3, y],
          [x + 14, y - 20],
          [x + 32, y],
        ],
        '#78503b',
      );
    }
  for (let j = 0; j < 25; j++) {
    let x = hash(j, i + 3) % 640,
      y = 250 + (hash(j, i + 6) % 90),
      s = 18 + (hash(j, 8) % 25);
    if (i === 1 && x > 340) continue;
    if (i === 2) {
      rect(c, x, y - s * 0.3, 4, s * 0.8, '#5e4931');
      rect(c, x - s * 0.4, y - s, s * 0.8, s * 0.9, ['#ad7b3b', '#c89a46', '#976237'][j % 3]);
    } else pine(c, x, y, s, '#273f2c');
  }
  little(c, 440, 326, 10, true, 'right');
  little(c, 413, 332, -1, false, 'right');
}
