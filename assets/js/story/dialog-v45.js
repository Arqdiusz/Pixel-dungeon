/* dialog-v45.js — okno rozmowy (wariant A z listą, projekt: design/DIALOG.md).
 * Stałe okno na dole kolumny gry. Kwestie pojawiają się jedna po drugiej (Dalej / Wstecz),
 * portret mówiącego po lewej, odpowiedzi listą pod ostatnią kwestią.
 * Działa przez przechwycenie say/para/choices/progress: sceny i rozmowy NPC nie wymagają zmian.
 * Tryb rozmowy włącza się w scenach (open(...,'scene')) i przy pierwszym say() w zwykłym oknie. */
(function () {
  const C = window.Chars39;
  const dlg = () => document.getElementById('dialog');
  const body = () => document.getElementById('dialogBody');
  let cv = null; // {items, i, final, queued}

  const _open = open, _say = say, _para = para, _choices = choices, _progress = progress;

  function reset(on) {
    cv = on ? { items: [], i: 0, final: null, queued: false } : null;
    const d = dlg(); if (!d) return;
    d.classList.toggle('cv45', !!on);
    if (!on) { d.style.removeProperty('--cv45-top'); d.querySelectorAll('.cv45head').forEach(e => e.remove()); }
  }
  function mine(d) { return cv && d && d === body(); }
  function queue() { if (cv && !cv.queued) { cv.queued = true; queueMicrotask(() => { if (cv) { cv.queued = false; show(); } }); } }

  open = function (title, v = null) {
    const d = _open(title, v);
    if (d) reset(v === 'scene');
    return d;
  };
  say = function (d, name, type, text, mina) {
    if (!cv && d && d === body() && !view) reset(true);
    if (!mine(d)) return _say(d, name, type, text, mina);
    cv.items.push({ name, type, text, mina }); queue();
  };
  para = function (d, t, cls = '') {
    if (!mine(d)) return _para(d, t, cls);
    cv.items.push({ text: t, narr: true, fine: cls === 'fine' }); queue();
  };
  Hooks.wrap('choices', function (_choices, d, opts) {
    if (!mine(d)) return _choices(d, opts);
    cv.final = { kind: 'choices', opts }; queue();
  });
  progress = function (t, fn) {
    if (!cv) return _progress(t, fn);
    const b = document.getElementById('progressButton'); b.hidden = true; b.onclick = null;
    document.getElementById('closeDialog').hidden = true;
    cv.final = { kind: 'progress', t, fn }; queue();
  };

  function el(tag, cls, txt) { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function place() {
    const d = dlg(), hud = document.getElementById('hud'), vw = document.getElementById('view');
    if (!d || !hud || hud.hidden) return;
    const h = hud.getBoundingClientRect(), v = vw ? vw.getBoundingClientRect() : null;
    d.style.setProperty('--cv45-left', h.left + 'px');
    d.style.setProperty('--cv45-width', h.width + 'px');
    d.style.setProperty('--cv45-bottom', Math.max(0, innerHeight - h.bottom) + 'px');
    const top = v && v.height > 120 ? v.bottom + 4 - h.top : h.height * 0.63;
    d.style.setProperty('--cv45-min', Math.max(250, h.bottom - h.top - top) + 'px');
    d.style.setProperty('--cv45-max', Math.max(300, h.height - 70) + 'px');
  }

  /* Wariant C: duże popiersia nad ramą. Zbyszko po lewej, rozmówca po prawej, jaśniej ten, kto mówi. */
  function heads(cur) {
    const d = dlg();
    d.querySelectorAll('.cv45head').forEach(e => e.remove());
    const it = cv.items;
    const kwestie = it.filter(x => !x.narr);
    const obcy = (it.slice(0, cv.i + 1).reverse().find(x => !x.narr && x.type !== -1)) || kwestie.find(x => x.type !== -1);
    const zb = (it.slice(0, cv.i + 1).reverse().find(x => !x.narr && x.type === -1)) || kwestie.find(x => x.type === -1);
    const mowi = cur && !cur.narr ? cur : null;
    const dodaj = (x, strona, domyslna) => {
      if (!x && strona === 'l') x = { type: -1, name: 'Giermek' };
      if (!x) return;
      const aktywny = mowi && ((x.type === -1) === (mowi.type === -1));
      // Przy narracji mina jak w najbliższej kwestii tej postaci (napadnięty kupiec się nie uśmiecha).
      const mina = aktywny ? mowi.mina : cur && cur.narr && x.mina ? x.mina : 'neutralna';
      let h = C && C.bust ? C.bust(x.type, x.name, mina) : null, stary = false;
      if (!h && C) { h = C.speaker(x.type, x.name, mina); stary = true; }
      if (!h) return;
      const e = el('div', 'cv45head ' + (strona === 'l' ? 'zb' : 'pr') + (stary ? ' stary' : '') + (mowi && !aktywny ? ' cicho' : ''));
      e.innerHTML = h; d.append(e);
    };
    dodaj(zb, 'l'); dodaj(obcy, 'p');
  }

  function show() {
    if (!cv || !dlg().open) return;
    place();
    const b = body(), it = cv.items, n = it.length;
    if (cv.i > Math.max(0, n - 1)) cv.i = Math.max(0, n - 1);
    const cur = it[cv.i], last = cv.i >= n - 1, f = cv.final;
    const root = el('div', 'cv45root'), main = el('div', 'cv45main');
    heads(cur);
    const col = el('div', 'cv45col');
    if (cur) {
      if (!cur.narr) col.append(el('div', 'cv45name', cur.name));
      col.append(el('p', cur.narr ? (cur.fine ? 'cv45fine' : 'cv45narr') : 'cv45text', cur.text));
    }
    if (last && f && f.kind === 'choices') {
      const box = el('div', 'cv45choices'); col.append(box); _choices(box, f.opts);
    } else choiceHandlers = [];
    main.append(col); root.append(main);
    const showNav = !(last && f && f.kind === 'choices') || n > 1;
    if (showNav) {
      const nav = el('div', 'cv45nav');
      const back = el('button', 'cv45back', '‹ Wstecz'); back.disabled = cv.i === 0; back.onclick = () => step(-1);
      const cnt = el('span', 'cv45cnt', n > 1 ? (cv.i + 1) + ' / ' + n : '');
      nav.append(back, cnt);
      // v89: „Pomiń” przeskakuje do ostatniej kwestii (wyboru albo przycisku dalej).
      if (!last && n - cv.i > 2) { const sk = el('button', 'cv45skip', 'Pomiń »'); sk.onclick = () => { cv.i = n - 1; show(); }; nav.append(sk); }
      if (!(last && f && f.kind === 'choices')) {
        const nx = el('button', 'cv45next p', last ? (f && f.kind === 'progress' ? f.t + ' →' : 'Zamknij') : 'Dalej ›');
        nx.onclick = () => step(1); nav.append(nx);
      }
      root.append(nav);
    }
    b.replaceChildren(root); b.scrollTop = 0;
    if (!document.activeElement || !document.activeElement.isConnected || document.activeElement === document.body) { root.tabIndex = -1; root.focus({ preventScroll: true }); }
  }

  function step(dir) {
    if (!cv) return;
    const n = cv.items.length;
    if (dir < 0) { if (cv.i > 0) { cv.i--; show(); } return; }
    if (cv.i < n - 1) { cv.i++; show(); return; }
    const f = cv.final;
    if (f && f.kind === 'progress') f.fn();
    else if (!f) { locked = false; closeDialog(); }
  }

    document.addEventListener('DOMContentLoaded', () => {
    const d = dlg(); if (!d) return;
    d.addEventListener('close', () => { if (!d.open) reset(false); });
    addEventListener('resize', () => { if (cv && d.open) place(); });
  });
  document.addEventListener('keydown', e => {
    if (!cv || !dlg().open || e.repeat) return;
    const k = e.key;
    if (k === 'ArrowLeft') { e.preventDefault(); e.stopImmediatePropagation(); step(-1); }
    else if (k === 'ArrowRight' || (k === 'Enter' && document.activeElement?.tagName !== 'BUTTON')) {
      const last = cv.i >= cv.items.length - 1;
      if (last && cv.final && cv.final.kind === 'choices') return;
      e.preventDefault(); e.stopImmediatePropagation(); step(1);
    }
  }, true);

  window.Dialog45 = { step, show, get state() { return cv; } };
})();
