/* zlota-v57.js — ramki SVG stylu „Złota kuta” (projekt: design/ui-zlota-kuta/).
 * Okno (dialog#dialog) i karta (.c39): ścięte rogi, podwójna złota linia, romby w rogach, ozdoba u góry.
 * Krzyżyk zamykania (.x40): ośmiokąt. Rysowane z rozmiaru elementu; odświeżane przy zmianie rozmiaru i treści.
 * Kolory tylko jako var(--zk-…) z theme.css. */
(function () {
  'use strict';
  let gid = 0;
  const poly = (p) => p.map((q) => q.join(',')).join(' ');
  const notch = (x, y, w, h, c) => poly([[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c]]);
  const dia = (x, y, r, f) => `<path d="M${x},${y - r}L${x + r},${y}L${x},${y + r}L${x - r},${y}Z" fill="${f}"/>`;
  const FR = {
    panel(w, h) {
      const g = 'zk' + ++gid;
      return `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="var(--zk-pan2)"/><stop offset="1" stop-color="var(--zk-pan)"/></linearGradient></defs>` +
        `<polygon points="${notch(1, 1, w - 2, h - 2, 12)}" fill="url(#${g})" stroke="var(--zk-ln)" stroke-width="1.4"/>` +
        `<polygon points="${notch(6, 6, w - 12, h - 12, 9)}" fill="none" stroke="var(--zk-ln2)" stroke-width="1"/>` +
        [[7, 7], [w - 7, 7], [7, h - 7], [w - 7, h - 7]].map(([x, y]) => dia(x, y, 4.5, 'var(--zk-ln)')).join('') +
        `<path d="M${w / 2 - 40},1.5H${w / 2 - 8}M${w / 2 + 8},1.5H${w / 2 + 40}" stroke="var(--zk-ln)" stroke-width="3"/>${dia(w / 2, 2, 6, 'var(--zk-ln)')}${dia(w / 2, 2, 2.5, 'var(--zk-pan)')}`;
    },
    x(w, h) {
      return `<polygon points="${notch(2, 2, w - 4, h - 4, 6)}" fill="var(--zk-pan2)" stroke="var(--zk-ln)" stroke-width="1.2"/>`;
    },
  };
  const TARGETS = [['dialog#dialog', 'panel'], ['.c39:not(.inpanel)', 'panel'], ['dialog#dialog .x40', 'x'], ['.c39 .x39', 'x']];
  const ro = typeof ResizeObserver === 'function' ? new ResizeObserver((es) => es.forEach((e) => draw(e.target))) : null;
  function draw(el) {
    const kind = el.dataset.zk;
    if (!kind) return;
    const w = el.offsetWidth, h = el.offsetHeight;
    let svg = el.querySelector(':scope>svg.zkfr');
    if (!w || !h) return;
    if (svg && svg.dataset.s === w + 'x' + h) return;
    if (!svg) {
      svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('class', 'zkfr');
      svg.setAttribute('aria-hidden', 'true');
      el.prepend(svg);
    }
    svg.dataset.s = w + 'x' + h;
    svg.setAttribute('width', w);
    svg.setAttribute('height', h);
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    svg.innerHTML = FR[kind](w, h);
  }
  // v60.6: przewinięte okno dostaje klasę zkPrzew (łagodne przejście pod nagłówkiem w zlota-v57.css)
  function przewiniete() {
    const b = document.getElementById('dialogBody');
    if (b) b.classList.toggle('zkPrzew', b.scrollTop > 2);
  }
  document.addEventListener('scroll', (e) => { if (e.target && e.target.id === 'dialogBody') przewiniete(); }, true);
  function scan() {
    przewiniete();
    for (const [sel, kind] of TARGETS) {
      document.querySelectorAll(sel).forEach((el) => {
        if (!el.dataset.zk) {
          el.dataset.zk = kind;
          if (ro) ro.observe(el);
        }
        draw(el);
      });
    }
  }
  let pending = false;
  const later = () => { if (!pending) { pending = true; requestAnimationFrame(() => { pending = false; scan(); }); } };
  function start() {
    scan();
    new MutationObserver(later).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['open', 'class'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  window.Zlota57 = { scan };
})();
