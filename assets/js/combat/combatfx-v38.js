/* combatfx-v38.js — czytelniejszy przebieg walki
 *
 * - Każde uderzenie w osi czasu dostaje nazwę ciosu (z wpisu w kronice, który
 *   powstaje tuż przed record()). Nazwa pojawia się nad atakującym.
 * - Liczby obrażeń / PUDŁO / PAROWANIE rysowane w pikselach ekranu, więc są
 *   czytelne przy każdym zoomie; trwają dłużej (dłuższe klatki w combat.js:
 *   uderzenie 1900 ms, odpoczynek 1100 ms, krok 360 ms).
 * - Kropka statusu przy postaciach w walce: zielona = gotowy do ataku,
 *   niebieska = obrona, pomarańczowa = zmęczony, fioletowa = oszołomiony,
 *   złota (bohater) = kontra po parowaniu.
 * - Poza walką: obrys wroga zaznaczonego kliknięciem.
 */
(() => {
  'use strict';
  const old = { record, draw };
  window.FX_TEXT38 = true;   // stare napisy w świecie gry (render-1.js) wyłączone

  // Nazwa ciosu z ostatniego wpisu kroniki.
  function labelFromLog() {
    const m = S.messages[S.messages.length - 1];
    if (!m) return null;
    let x = /^.+? — (.+?):/.exec(m.text);
    if (x) return x[1] === 'atak' ? 'Zwykły atak' : x[1] === 'reakcja' ? 'Reakcja' : x[1];
    x = /^(.+?) → /.exec(m.text);
    if (x) return { 'Atak': 'Zwykły atak', 'SZARŻA': 'Szarża' }[x[1]] || x[1].replace(/^Odpowiedź/, 'Kontra');
    return null;
  }

  record = function (f, before) {
    if (!f.label) {
      if (f.kind === 'hit' && !f.targets?.some(t => t.scripted)) f.label = labelFromLog();
      else if (f.kind === 'rest') f.label = /^Obrona/.test(S.messages[S.messages.length - 1]?.text || '') ? 'Obrona' : 'Odpoczynek';
    }
    old.record(f, before);
  };

  function screen(wx, wy) {
    return [(wx - Math.round(cam.x)) * cam.scale, (wy - Math.round(cam.y)) * cam.scale];
  }

  function outlined(c, s, x, y, font, fill, align = 'center') {
    c.font = font; c.textAlign = align; c.textBaseline = 'alphabetic';
    c.lineJoin = 'round'; c.lineWidth = 4; c.strokeStyle = '#0d1a10';
    c.strokeText(s, x, y); c.fillStyle = fill; c.fillText(s, x, y);
  }

  function dot(c, x, y, col) {
    c.fillStyle = '#0d1a10'; c.fillRect(Math.round(x) - 5, Math.round(y) - 5, 10, 10);
    c.fillStyle = col; c.fillRect(Math.round(x) - 3, Math.round(y) - 3, 6, 6);
  }

  const noticed = {}; let redraw = null;
  const DIFFC = { easy: '#2f6b2a', even: '#b5851f', hard: '#9a2c22' };
  function lvlShield(c, cx, top, e) {
    const cls = window.Lvl39 ? Lvl39.threat(e) : 'even', w = 12, h = 14, x = Math.round(cx - w / 2), y = Math.round(top - 3);
    c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w, y + 2); c.lineTo(x + w, y + 7); c.quadraticCurveTo(x + w, y + 12, x + w / 2, y + h);
    c.quadraticCurveTo(x, y + 12, x, y + 7); c.lineTo(x, y + 2); c.closePath();
    c.fillStyle = DIFFC[cls]; c.fill(); c.lineWidth = 1.5; c.strokeStyle = '#1a120c'; c.stroke();
    c.fillStyle = '#fbf1dc'; c.font = 'bold 9px Georgia,serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(String(e.level), x + w / 2, y + 7); c.textBaseline = 'alphabetic';
  }
  function bang(c, cx, top) {
    const x = Math.round(cx), y = Math.round(top - 6);
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + 9, y + 16); c.lineTo(x - 9, y + 16); c.closePath();
    c.fillStyle = '#f2c14e'; c.fill(); c.lineWidth = 1.6; c.strokeStyle = '#1a120c'; c.stroke();
    c.fillStyle = '#1a120c'; c.fillRect(x - 1, y + 5, 2, 6); c.fillRect(x - 1, y + 12.5, 2, 2);
  }
  function pixel(c, x, y, col) {
    c.fillStyle = '#1a120c'; c.fillRect(Math.round(x) - 1, Math.round(y) - 1, 6, 6);
    c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), 4, 4);
  }

  draw = function () {
    old.draw();
    if (!S || titleActive) return;
    const cv = $('world'), c = cv.getContext('2d'), dpr = Math.min(devicePixelRatio || 1, 2), tile = T * cam.scale;
    c.save();
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    const combat = replay?.combat ?? fighting();
    const enemies = (replay?.enemies || map().enemies).filter(e => e.hp > 0 && seenNow32(e));

    // v39: tarcza z poziomem po lewej od pasków (na chwilę zastąpiona „!” po zauważeniu),
    // stan = mały piksel w prawym dolnym rogu postaci (tylko w walce). Nic nie zasłania pasków.
    const now = performance.now();
    for (const e of enemies) {
      const v = entityVisual(e, e.id), [bx, by] = screen(v.x * T + 3, v.y * T - 5), [px, py] = screen(v.x * T + 32, v.y * T + 32);
      const engaged = combat && S.combat.ids.includes(e.id);
      if (engaged && !noticed[e.id]) noticed[e.id] = now;
      if (!engaged && !combat) delete noticed[e.id];
      const fresh = noticed[e.id] && now - noticed[e.id] < 2600;
      if (fresh) { bang(c, bx - 9, by + 1); if (!redraw) redraw = setTimeout(() => { redraw = null; draw(); }, 400); }
      else lvlShield(c, bx - 8, by + 1, e);
      if (engaged) pixel(c, px - 5, py - 6, enemyStatus38(e)[1]);
    }
    if (combat) {
      const a = replay?.actor || hero(), v = entityVisual(a, 'actor'), [x, y] = screen(v.x * T + 32, v.y * T + 32);
      if (a.guard || a.counter) pixel(c, x - 5, y - 6, a.guard ? '#6fb4ff' : '#ffd76a');
    } else for (const k in noticed) delete noticed[k];
    if (!combat && window.picked38) {
      const e = enemies.find(x => x.id === window.picked38);
      if (e) {
        const v = entityVisual(e, e.id), [x, y] = screen(v.x * T, v.y * T);
        c.strokeStyle = '#ffe2a0'; c.lineWidth = 2; c.setLineDash([4, 3]);
        c.strokeRect(Math.round(x) + 2, Math.round(y) + 2, Math.round(tile) - 4, Math.round(tile) - 4);
        c.setLineDash([]);
      } else window.picked38 = null;
    }

    // Napisy klatki walki.
    if (fx && fx.frame.kind !== 'move' && !window.WALKA77) {  // v77: napisy rysuje walka-v77.js
      const f = fx.frame, p = fx.progress, fade = p > .86 ? (1 - p) / .14 : 1;
      if (f.label && f.from && p < .92) {
        const [x, y] = screen(f.from.x * T + 16, f.from.y * T);
        c.globalAlpha = Math.min(1, p / .08) * (p > .8 ? (.92 - p) / .12 : 1);
        c.font = '600 12px system-ui';
        const below = f.kind === 'hit' && f.targets.some(t => t.y < f.from.y);  // cel nad atakującym → nazwa pod nim
        const w = c.measureText(f.label).width + 14, bx = Math.round(x - w / 2), by = Math.round(below ? y + tile + 4 : y - 34);
        c.fillStyle = '#0d1a10ee'; c.fillRect(bx, by, w, 19);
        c.fillStyle = f.enemy ? '#ff8f7a' : f.kind === 'rest' ? '#8fd07a' : '#ffe2a0';
        c.fillRect(bx, by, w, 2);
        c.fillStyle = '#f3ead0'; c.textAlign = 'center'; c.textBaseline = 'middle';
        c.fillText(f.label, x, by + 10.5);
        c.textBaseline = 'alphabetic';
      }
      if (f.kind === 'hit') {
        for (const t of f.targets) {
          if (p < .22) continue;
          const [x, y] = screen(t.x * T + 16, t.y * T);
          const s = t.scripted ? 'CIOS BRUNONA' : t.parry ? 'PAROWANIE' : t.unik ? 'UNIK' : t.miss ? 'PUDŁO' : t.instant ? 'ZASKOCZENIE' : '−' + t.damage;
          const small = t.miss || t.parry || t.scripted || t.instant;
          // Atakujący w tej samej kolumnie (nad/pod celem) — liczba obok celu, żeby nie zasłaniać postaci.
          const side = f.from && t.x === f.from.x && t.y !== f.from.y, rise = (p - .22) * (side ? 12 : 22);
          c.globalAlpha = fade;
          outlined(c, s, side ? x + tile * .45 : x, side ? y + tile * .6 - rise : y - 6 - rise,
            small ? 'bold 13px system-ui' : 'bold 19px system-ui',
            t.parry ? '#d1c2ff' : t.miss ? '#a9daff' : f.enemy ? '#ffb098' : '#fff0a9', side ? 'left' : 'center');
        }
      } else if (p > .2 && f.targets?.[0] && f.value != null) {
        const t = f.targets[0], [x, y] = screen(t.x * T + 16, t.y * T);
        c.globalAlpha = fade;
        outlined(c, '+' + f.value + ' ' + (f.kind === 'rest' ? 'STA' : { hp: 'HP', sta: 'STA', power: 'MOC' }[f.resource] || ''), x, y - 6 - (p - .2) * 16, 'bold 14px system-ui', '#a9efb3');
      }
    }
    c.restore();
  };

  console.log('[combatfx-v38] załadowany — nazwy ciosów, dłuższe liczby obrażeń, kropki statusu.');
})();
