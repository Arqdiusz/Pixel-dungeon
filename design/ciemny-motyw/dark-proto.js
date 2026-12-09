// Prototyp ciemnego motywu do zrzutów: przemapowuje kolory policzone przez przeglądarkę.
// Nie trafia do gry. window.__darkApply(palette)
(() => {
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  function rgb2hsl(r, g, b) { r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2; if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; } return [h, s, l]; }
  function hsl2rgb(h, s, l) { h = ((h % 360) + 360) % 360 / 360; if (!s) return [l, l, l].map(v => Math.round(v * 255)); const q = l < .5 ? l * (1 + s) : l + s - l * s, p = 2 * l - q; const f = t => { t = (t + 1) % 1; return t < 1 / 6 ? p + (q - p) * 6 * t : t < .5 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p; }; return [f(h + 1 / 3), f(h), f(h - 1 / 3)].map(v => Math.round(v * 255)); }
  const lerp = (pts, x) => { if (x <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (x <= pts[i][0]) { const [a, va] = pts[i - 1], [b, vb] = pts[i]; return va + (vb - va) * (x - a) / (b - a); } return pts[pts.length - 1][1]; };

  function mapColor(r, g, b, role, P) {
    const [h, s, l] = rgb2hsl(r, g, b);
    const C = (Math.max(r, g, b) - Math.min(r, g, b)) / 255;
    const accent = l > .15 && l < .8 && (C > .33 || ((h < 18 || h > 50) && C > .15));
    if (accent) {
      let H = h, S = s, L = l;
      if (P.goldTo && h > 32 && h < 52) { H = P.goldTo[0]; S = Math.min(s, P.goldTo[1]); }
      if (role === 'fg') L = Math.max(l, P.accFg ?? .64);
      if (role === 'line') L = Math.max(l, .42);
      if (role === 'bg') { S = s * (P.accSat ?? 1); L = l * (P.accL ?? 1); }
      return hsl2rgb(H, S, L);
    }
    if (role === 'bg') {
      const L = lerp(P.bgRamp, l);
      const S = P.bgS * (l > .5 ? 1 : .9);
      return hsl2rgb(P.bgH, S, L);
    }
    if (role === 'fg') {
      const L = l < .5 ? P.txt - Math.max(0, l - .08) * .9 : .62 + (l - .5) * .58;
      return hsl2rgb(P.txtH, P.txtS * (1 - Math.abs(L - .8)), clamp(L));
    }
    // line
    const L = P.line0 + l * P.lineK;
    return hsl2rgb(P.lineH, P.lineS, L);
  }
  const RX = /rgba?\(\s*([\d.]+)[ ,]+([\d.]+)[ ,]+([\d.]+)(?:\s*[,/]\s*([\d.]+%?))?\s*\)/g;
  function mapStr(str, role, P) {
    return str.replace(RX, (m, r, g, b, a) => {
      const [R, G, B] = mapColor(+r, +g, +b, role, P);
      return a === undefined ? `rgb(${R},${G},${B})` : `rgba(${R},${G},${B},${a})`;
    });
  }
  const PROPS = [
    ['color', 'fg'], ['background-color', 'bg'], ['background-image', 'bg'], ['box-shadow', 'bg'],
    ['border-top-color', 'line'], ['border-right-color', 'line'], ['border-bottom-color', 'line'], ['border-left-color', 'line'],
    ['outline-color', 'line'], ['text-decoration-color', 'line'], ['caret-color', 'fg'],
  ];
  let sheet, seq = 0;
  function mapEl(el, P) { const f = prep(el, P); f && f(); }
  function prep(el, P) {
    if (el.closest('svg') && el.tagName.toLowerCase() !== 'svg') return null;
    const cs = getComputedStyle(el), out = [];
    for (const [pr, role] of PROPS) { const v = cs.getPropertyValue(pr); if (v && /rgb/.test(v) && !/^rgba\([^)]*,\s*0\)$/.test(v.trim())) out.push([pr, mapStr(v, role, P)]); } // przezroczystych nie ruszaj: element mógł dostać kolor chwilę później
    const rules = [];
    for (const ps of ['::before', '::after']) {
      const c = getComputedStyle(el, ps); if (!c.content || c.content === 'none') continue;
      const id = el.dataset.dk || (el.dataset.dk = 'd' + (++seq)); let rule = '';
      for (const [pr, role] of PROPS) { const v = c.getPropertyValue(pr); if (v && /rgb/.test(v)) rule += `${pr}:${mapStr(v, role, P)}!important;`; }
      if (rule) rules.push(`[data-dk="${id}"]${ps}{${rule}}`);
    }
    return () => { for (const [pr, v] of out) el.style.setProperty(pr, v, 'important'); for (const r of rules) sheet.insertRule(r, sheet.cssRules.length); };
  }
  window.__darkApply = P => {
    const st = document.createElement('style'); document.head.append(st); sheet = st.sheet;
    const all = [document.documentElement, document.body, ...document.body.querySelectorAll('*')];
    const fs = all.map(el => prep(el, P)); // najpierw policz wszystko, potem zmień
    fs.forEach(f => f && f());
    const bd = getComputedStyle(document.querySelector('dialog'), '::backdrop').backgroundColor;
    sheet.insertRule(`dialog::backdrop{background:${mapStr(bd || 'rgba(20,12,6,.72)', 'bg', P)}!important}`, 0);
    new MutationObserver(ms => { for (const m of ms) for (const n of m.addedNodes) if (n.nodeType === 1) { mapEl(n, P); n.querySelectorAll('*').forEach(e => mapEl(e, P)); } })
      .observe(document.body, { childList: true, subtree: true });
  };
  window.__darkMapStr = (str, role, P) => mapStr(str, role, P);
  window.__darkMap = (hex, role, P) => { const n = parseInt(hex.slice(1), 16); const c = mapColor(n >> 16, n >> 8 & 255, n & 255, role, P); return '#' + c.map(v => v.toString(16).padStart(2, '0')).join(''); };
})();
