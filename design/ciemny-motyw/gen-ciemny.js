// node design/ciemny-motyw/gen-ciemny.js — liczy wartości ciemnego motywu (paleta „kakao”) dla zmiennych z assets/css/theme.css
// i wstawia je do theme.css między znacznikami /* ciemny:start */ … /* ciemny:end */. Ręczne poprawki są PO znaczniku end (nie giną).
const fs = require('fs'); const path = require('path');
global.window = {}; global.document = {};
require('./dark-proto.js');
const PAL = require('./palettes.js').kakao;
const file = path.join(__dirname, '../../assets/css/theme.css');
let css = fs.readFileSync(file, 'utf8');
const root = css.match(/:root\{([\s\S]*?)\n\}/)[1];
const NAT = { leather: 'bg', leather2: 'bg', parch: 'bg', parch2: 'bg', ink: 'fg', mut: 'fg', line: 'ln', frame: 'ln', wax: 'bg', wax2: 'bg', gold: 'bg', onbg: 'fg', onbgmut: 'fg', good: 'fg', bad: 'fg', blue: 'fg', onwax: 'fg', waxdk: 'ln', edge: 'sh', edge2: 'ln', hi: 'ln', amber: 'fg', hp: 'bg', sta: 'bg', horse: 'bg' };
const MAP = { fg: 'fg', bg: 'bg', ln: 'line', sh: 'bg', def: 'fg' };
const toRgb = v => { v = v.trim(); if (!v.startsWith('#')) return v; let h = v.slice(1); if (h.length <= 4) h = [...h].map(c => c + c).join(''); const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16); if (h.length === 8) return `rgba(${r},${g},${b},${+(parseInt(h.slice(6, 8), 16) / 255).toFixed(3)})`; return `rgb(${r},${g},${b})`; };
const toHex = v => { const m = v.match(/rgba?\(\s*(\d+)[ ,]+(\d+)[ ,]+(\d+)(?:[ ,/]+([\d.]+))?\s*\)/); if (!m) return v; const x = k => (+k).toString(16).padStart(2, '0'); return '#' + x(m[1]) + x(m[2]) + x(m[3]) + (m[4] !== undefined && +m[4] < 1 ? x(Math.round(m[4] * 255)) : ''); };
const out = []; let n = 0;
for (const m of root.matchAll(/^(--[\w-]+):([^;]+);/gm)) {
  const [, name, val] = m; let role;
  const suf = name.match(/-(fg|bg|ln|sh|def)$/);
  if (suf) role = suf[1]; else if (/^--k-/.test(name)) throw new Error('--k- bez roli: ' + name); else role = NAT[name.slice(2)];
  if (!role) throw new Error('nieznana rola: ' + name);
  const nv = val.trim().startsWith('#') ? toHex(window.__darkMapStr(toRgb(val), MAP[role], PAL)) : window.__darkMapStr(val, MAP[role], PAL);
  out.push(`${name}:${nv};`); n++;
}
const block = `/* ciemny:start — wygenerowane przez design/ciemny-motyw/gen-ciemny.js (paleta Gorzkie kakao). Nie edytuj ręcznie, poprawki niżej. */\nhtml.ciemny{color-scheme:dark;\n${out.join('\n')}\n}\n/* ciemny:end */`;
css = /\/\* ciemny:start[\s\S]*?\/\* ciemny:end \*\//.test(css) ? css.replace(/\/\* ciemny:start[\s\S]*?\/\* ciemny:end \*\//, () => block) : css.replace(/\s*$/, '\n') + block + '\n';
fs.writeFileSync(file, css); console.log('zmiennych ciemnych:', n);
