/* mapa-v64.js — nowe okno Mapa (v64.0, projekt: design/mapa-zadania/, wybór Arka: B w pionie, C w poziomie).
 *
 * Mapa lokalna: prawdziwy teren krainy pomniejszony 4 razy (V41.ground + budynki, KR.kraina(id).bake()), mgła nad
 *   nieodkrytym terenem, podpisy budynków, znaczniki jak nad NPC (Ruch59.status: nowe / zadanie / usluga), wyjścia,
 *   cele zadań; wyjście prowadzące do celu w innej krainie ma żółtą obwódkę. Legenda w rogu mapy (dotknięcie ukrywa grupę).
 * Świat: krainy jako wyspy z ich terenu (1/16) połączone drogami, odwiedzone w kolorze, znane z rozmów w sepii.
 *   Zadania: panel na mapie świata (w pionie zwijany od dołu, w poziomie kolumna obok mapy); wszystkie wiersze zwinięte,
 *   rozwija się tylko dotknięty albo ten, do którego przeszło się ze znacznika.
 * Cel zadania jako punkt: etap.cel = { map, x, y } (opcjonalnie), inaczej NPC z Ruch59.AKTYWNI pasujący do tekstu etapu
 *   na mapie z etap.znak, dla kielicha Brunon w lesie; bez punktu znacznik stoi na wyspie krainy.
 * Mgła: odkryte pola z S.world.explored (reveal32); odwiedzona kraina bez zapisu odkryć jest znana w całości.
 * Kolory: --mp-… i --zk-… z theme.css. */
(() => {
  'use strict';
  const T = 32;
  const NAZWY_B = { church: 'Kościół', inn: 'Karczma', smithy: 'Kuźnia', bath: 'Łaźnia', stable: 'Stajnia', zielarka: 'Zielarka', barn: 'Stodoła' };
  // Układ wysp na mapie świata (współrzędne środka w polu 384×440); nowe krainy bez wpisu: z siatki REGIONS.
  const WYSPY = { road1: [56, 300], road3: [142, 270], village: [234, 272], forest: [140, 162], tower: [156, 54], mill: [328, 240], meadow: [240, 384], capital: [262, 150] };
  const SW = 384, SH = 440, SKALA_W = 1.7;

  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const motyw = () => document.documentElement.classList.contains('ciemny') ? 'c' : 'j';
  const poziomo = () => document.documentElement.classList.contains('poziom');

  /* ── Teren: pełny obraz krainy → pomniejszenia (pamięć podręczna na sesję) ─────────── */
  const cache = new Map();
  function pelny(id) {
    const m = S.maps[id];
    if (!m) return null;
    if (m.v41 && window.V41) {
      const c = document.createElement('canvas'); c.width = V41.MW * T; c.height = V41.MH * T;
      const g = c.getContext('2d'); g.imageSmoothingEnabled = false;
      V41.ground(g, 0, 0, V41.MW - 1, V41.MH - 1);
      V41.ambient(document.createElement('canvas').getContext('2d')); // zeruje licznik budynków
      V41.flush(g, 1e9);
      V41.okno = null;
      return c;
    }
    if (m.kr && window.KR && KR.kraina) return KR.kraina(m.kr).bake();
    return null;
  }
  function pomniejsz(src, dziel) {
    let c = src, w = src.width, h = src.height;
    const cw = Math.round(src.width / dziel), ch = Math.round(src.height / dziel);
    while (w / 2 >= cw) { // po połowie: gładko, bez szumu
      const n = document.createElement('canvas'); n.width = Math.round(w / 2); n.height = Math.round(h / 2);
      const g = n.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(c, 0, 0, n.width, n.height);
      c = n; w = n.width; h = n.height;
    }
    return c;
  }
  // Pustkę (kolor z rogu mapy) zamieniamy na przezroczystość: wyspa leży na pergaminie.
  function bezPustki(c) {
    const g = c.getContext('2d'), d = g.getImageData(0, 0, c.width, c.height), p = d.data;
    const r0 = p[0], g0 = p[1], b0 = p[2];
    for (let i = 0; i < p.length; i += 4) if (Math.abs(p[i] - r0) + Math.abs(p[i + 1] - g0) + Math.abs(p[i + 2] - b0) < 10) p[i + 3] = 0;
    g.putImageData(d, 0, 0);
    return c;
  }
  function obrazy(id) {
    const k = id + '|' + motyw();
    if (cache.has(k)) return cache.get(k);
    let r = null;
    try {
      const src = pelny(id);
      if (src) { const lok = bezPustki(pomniejsz(src, 4)); r = { lok, wys: pomniejsz(lok, 4) }; }
    } catch (e) { console.warn('[mapa64] teren', id, e); }
    cache.set(k, r);
    return r;
  }

  /* ── Mgła: odkryte pola z S.world.explored (reveal32, promień 12) ─────── */
  function maska(id) { // null = cała mapa znana (odwiedzona przed zapisem odkryć)
    const m = S.maps[id], ex = S.world && S.world.explored && S.world.explored[id];
    if (ex && m && ex.length === m.w * m.h) return ex;
    return S.world && S.world.visited && S.world.visited[id] && id !== S.map ? null : (m ? new Array(m.w * m.h).fill(0) : null);
  }
  const odkryte = (id, x, y) => { const m = S.maps[id], b = maska(id); return !b || !!(m && x >= 0 && y >= 0 && x < m.w && y < m.h && b[y * m.w + x]); };

  /* ── Zadania: aktywne, punkt celu, droga między krainami ─────────────── */
  function aktywne() {
    if (!window.Zadania) return [];
    try { Zadania.sync(S); } catch (e) { /* stan w trakcie budowy */ }
    return Zadania.lista().filter(q => q.e && !q.e.koniec).map((q, i) => ({ ...q, nr: i + 1, cel: punkt(q) }));
  }
  function punkt(q) {
    const e = q.e, region = e.znak || null;
    if (e.cel) return { region: e.cel.map, x: e.cel.x, y: e.cel.y };
    if (!region) return null;
    const m = S.maps[region];
    if (q.id === 'kielich' && region === 'forest' && m) {
      const b = (m.enemies || []).find(x => x.boss && !(x.hp <= 0));
      if (b) return { region, x: b.x, y: b.y, kto: b.name };
    }
    const AK = window.Ruch59 && Ruch59.AKTYWNI, t = Zadania.tekst(e);
    if (m && AK) for (const n of m.npcs || []) if (AK[n.id] && AK[n.id][0].test(t)) return { region, x: n.x, y: n.y, kto: n.name };
    return { region };
  }
  function sasiedzi(id) { const m = S.maps[id]; return ((m && m.exits) || []).filter(e => e.to && S.maps[e.to] && !(REGIONS[e.to] && REGIONS[e.to].locked)); }
  function droga(z, doK) { // lista krain od z do doK (BFS po wyjściach)
    if (z === doK) return [z];
    const prev = { [z]: null }, kol = [z];
    while (kol.length) {
      const a = kol.shift();
      for (const e of sasiedzi(a)) if (!(e.to in prev)) { prev[e.to] = a; if (e.to === doK) { const r = [doK]; let c = a; while (c) { r.unshift(c); c = prev[c]; } return r; } kol.push(e.to); }
    }
    return null;
  }
  const nazwaKrainy = id => (REGIONS[id] && REGIONS[id].name) || (S.maps[id] && S.maps[id].name) || id;

  /* ── Stan okna ─────────────────────────────────────────────────────── */
  const ST = { wybor: null, otwarte: null, wyspa: null, lok: null, zw: { world: false, local: false }, ukonczone: false, ukryte: {}, kotwica: null };
  let korzen = null, kartaEl = null;

  function zakladki(root) {
    const nav = el('nav', 'tabs40 mp64Tabs');
    for (const [id, t] of [['local', 'Mapa lokalna'], ['world', 'Świat'], ['zadania', 'Zadania']]) {
      const b = el('button', mapTab === id ? 'on' : '', t);
      b.type = 'button';
      b.setAttribute('aria-pressed', mapTab === id ? 'true' : 'false');
      b.onclick = () => { mapTab = id; ST.wybor = null; if (id === 'local') ST.lok = null; rysuj(); };
      nav.append(b);
    }
    root.append(nav);
  }
  function znak(kl, glif, opis) { // znacznik: przycisk z kształtem (koło / romb / kwadrat / trójkąt)
    const b = el('button', 'mp64Pin ' + kl, `<i><b>${esc(glif)}</b></i>`);
    b.type = 'button'; b.setAttribute('aria-label', opis);
    return b;
  }
  const proc = (v, n) => ((v + 0.5) / n * 100).toFixed(2) + '%';

  /* ── Mapa lokalna ───────────────────────────────────────────────────── */
  function lokalna(root, bok) {
    const id = ST.lok && S.maps[ST.lok] && ST.lok !== S.map ? ST.lok : S.map, tu = id === S.map, m = S.maps[id], img = obrazy(id);
    const info = el('div', 'mp64Info', `<span><b>${esc(tu ? m.name || nazwaKrainy(id) : nazwaKrainy(id))}</b> · ${tu ? esc(timeText()) : 'podgląd'}</span>`);
    const akt = aktywne();
    if (!tu) { const w = el('button', 'zkLink mp64Zad', 'Wróć tam, gdzie jesteś'); w.type = 'button'; w.onclick = () => { ST.lok = null; ST.wybor = null; rysuj(); }; info.append(w); }
    root.append(info);
    const box = el('div', 'mp64Mapa'); box.style.aspectRatio = m.w + ' / ' + m.h;
    if (!img) { // obóz i mapy bez obrazu terenu: dawna mapa (tylko tam, gdzie jesteś)
      if (tu) { const stara = el('div', 'mp64Stara'); root.append(stara); localMapPanel(stara); }
      else root.append(el('p', 'mp64Hint', 'Tej krainy nie da się jeszcze pokazać na mapie.'));
      return;
    }
    const cv = el('canvas', 'mp64Teren'); cv.width = img.lok.width; cv.height = img.lok.height;
    cv.getContext('2d').drawImage(img.lok, 0, 0); cv.setAttribute('aria-hidden', 'true');
    box.append(cv);
    // mgła: kreskowany pergamin, wycięty miękko tam, gdzie byłeś
    const b = maska(id);
    if (b) {
      const f = el('canvas', 'mp64Mgla'); f.width = m.w * 8; f.height = m.h * 8; f.setAttribute('aria-hidden', 'true');
      const g = f.getContext('2d');
      g.fillStyle = Kolor('--zk-pan2'); g.fillRect(0, 0, f.width, f.height);
      g.strokeStyle = Kolor('--zk-pan3'); g.lineWidth = 1.2;
      for (let x = -f.height; x < f.width; x += 7) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x + f.height, f.height); g.stroke(); }
      g.globalCompositeOperation = 'destination-out'; g.filter = 'blur(7px)'; g.fillStyle = '#000';
      for (let y = 0; y < m.h; y++) for (let x = 0; x < m.w; x++) if (b[y * m.w + x]) g.fillRect(x * 8 - 3, y * 8 - 3, 14, 14);
      box.append(f);
    }
    const warstwa = el('div', 'mp64Warstwa'); box.append(warstwa);
    const pin = (x, y, kl, glif, opis, karta) => {
      const p = znak(kl, glif, opis); p.style.left = proc(x, m.w); p.style.top = proc(y, m.h);
      p.onclick = () => { ST.wybor = karta; pokazKarte(); warstwa.querySelectorAll('.sel').forEach(s => s.classList.remove('sel')); p.classList.add('sel'); };
      if (ST.wybor && ST.wybor.klucz === karta.klucz) p.classList.add('sel');
      if (karta.zad) p.dataset.zad = karta.zad;
      warstwa.append(p); return p;
    };
    // podpisy budynków (wieś)
    if (!ST.ukryte.nazwy) for (const o of m.obstacles || []) if (o.type === 'v41b' && NAZWY_B[o.key] && odkryte(id, o.x + (o.w >> 1), o.y)) {
      const l = el('span', 'mp64Lbl', NAZWY_B[o.key]); l.style.left = proc(o.x + o.w / 2 - 0.5, m.w); l.style.top = proc(o.y - 1, m.h); warstwa.append(l);
    }
    // wyjścia; te, które prowadzą do celu zadania w innej krainie, mają żółtą obwódkę
    const doCelu = {};
    for (const q of akt) {
      if (!q.cel || q.cel.region === id) continue;
      const d = droga(id, q.cel.region); if (d && d[1]) (doCelu[d[1]] = doCelu[d[1]] || []).push(q);
    }
    if (!ST.ukryte.wyj) for (const e of m.exits || []) {
      const ps = exitCells33(e, m), cx = ps.reduce((s, p) => s + p.x, 0) / ps.length, cy = ps.reduce((s, p) => s + p.y, 0) / ps.length;
      const kier = cx <= 2 ? 'w' : cx >= m.w - 3 ? 'e' : cy <= 2 ? 'n' : 's';
      const zamk = REGIONS[e.to] && REGIONS[e.to].locked, cel = doCelu[e.to];
      const opis = cel ? 'Tędy do celu: ' + cel.map(q => q.def.tytul).join(', ') + '.' : zamk ? 'Brama zamknięta. Stolica będzie dalszym etapem.' : 'Wyjście. Wejdź na brzeg mapy, aby przejść.';
      const p = pin(cx, cy, 'wyj kier-' + kier + (zamk ? ' zamk' : '') + (cel ? ' doCelu' : ''), '', e.label, { klucz: 'w:' + e.to, n: e.label, tag: zamk ? 'Zamknięte' : 'Wyjście', kol: '--mp-wyj', t: opis, wyjscie: e.to, zad: cel && cel[0].id });
      if (cel) { const t = el('span', 'mp64DoCelu kier-' + kier, 'Do celu' + (cel.length > 1 ? ' (' + cel.length + ')' : '')); t.style.left = p.style.left; t.style.top = p.style.top; warstwa.append(t); }
    }
    // NPC: znaczniki jak nad głową; reszta to drobne kropki (tylko na odkrytym terenie)
    const zadNPC = {};
    for (const q of akt) if (q.cel && q.cel.region === id && q.cel.kto) zadNPC[q.cel.kto] = q;
    for (const n of m.npcs || []) {
      if (!odkryte(id, n.x, n.y)) continue;
      const st = window.Ruch59 ? Ruch59.status(n) : null, q = zadNPC[n.name];
      const kl = st === 'nowe' ? 'nowe' : st === 'zadanie' || q ? 'toku' : st === 'usluga' ? 'usl' : 'lud';
      const grupa = kl === 'lud' ? 'lud' : kl;
      if (ST.ukryte[grupa]) continue;
      const tag = { nowe: 'Coś nowego', toku: 'Zadanie w toku', usl: 'Usługi', lud: 'Mieszkaniec' }[kl];
      const t = q ? q.def.tytul + ': ' + Zadania.tekst(q.e) : kl === 'nowe' ? 'Ma dla Ciebie coś nowego. Podejdź i porozmawiaj.' : kl === 'usl' ? 'Handel albo usługi. Podejdź i porozmawiaj.' : 'Podejdź obok, aby porozmawiać.';
      pin(n.x, n.y, kl, kl === 'nowe' ? '!' : kl === 'toku' ? (q ? q.nr : '!') : '', n.name, { klucz: 'n:' + n.id, n: n.name, tag, kol: '--mp-' + (kl === 'lud' ? 'lud' : kl), t, zad: q && q.id });
    }
    // cele zadań na tej mapie bez NPC (np. Brunon) albo w mgle (przerywane kółko)
    for (const q of akt) {
      const c = q.cel; if (!c || c.region !== id || c.x == null || ST.ukryte.toku) continue;
      if (c.kto && m.npcs.some(n => n.name === c.kto) && odkryte(id, c.x, c.y)) continue;
      if (!odkryte(id, c.x, c.y)) {
        const k = el('span', 'mp64Okolo'); k.style.left = proc(c.x, m.w); k.style.top = proc(c.y, m.h); warstwa.append(k);
      }
      pin(c.x, c.y, 'toku', q.nr, q.def.tytul, { klucz: 'q:' + q.id, n: q.def.tytul, tag: odkryte(id, c.x, c.y) ? 'Cel zadania' : 'Cel w nieodkrytym terenie', kol: '--mp-toku', t: Zadania.tekst(q.e), zad: q.id });
    }
    // wrogowie w zasięgu wzroku i Chaber
    for (const e of tu ? m.enemies || [] : []) if (!(e.hp <= 0) && typeof seenNow32 === 'function' && seenNow32(e)) {
      const p = el('span', 'mp64Kropka wrog' + (e.boss ? ' boss' : '')); p.title = e.name; p.style.left = proc(e.x, m.w); p.style.top = proc(e.y, m.h); warstwa.append(p);
    }
    const kon = S.p.horse;
    if (kon && kon.map === id && !mounted()) { const p = el('span', 'mp64Kropka kon'); p.title = 'Chaber'; p.style.left = proc(kon.x, m.w); p.style.top = proc(kon.y, m.h); warstwa.append(p); }
    if (tu) { const a = hero(), ty = el('span', 'mp64Ty'); ty.title = 'Ty'; ty.style.left = proc(a.x, m.w); ty.style.top = proc(a.y, m.h); warstwa.append(ty); }
    box.append(legenda([['nowe', 'Nowe'], ['toku', 'W toku'], ['usl', 'Usługi'], ['lud', 'Ludzie'], ['wyj', 'Wyjścia'], ['nazwy', 'Nazwy']]));
    if (ST.otwarte) warstwa.querySelectorAll('.mp64Pin').forEach(p => { if (p.dataset.zad === ST.otwarte) p.classList.add('sel'); });
    root.append(box);
    kartaEl = el('div', 'mp64Karta'); bok.append(kartaEl);
    pokazKarte();
    const tutaj = akt.filter(q => q.cel && q.cel.region === id);
    const lista = listaZadan(tutaj, 'Zadania w tej krainie', 'local');
    if (poziomo()) bok.append(lista); else box.append(lista);
  }
  function legenda(lista) {
    const l = el('div', 'mp64Leg');
    for (const [k, t] of lista) {
      const b = el('button', 'mp64LegB' + (ST.ukryte[k] ? ' off' : ''), `<span class="mp64Sym ${k}"></span>${esc(t)}`);
      b.type = 'button'; b.setAttribute('aria-pressed', ST.ukryte[k] ? 'false' : 'true');
      b.onclick = () => { ST.ukryte[k] = !ST.ukryte[k]; rysuj(); };
      l.append(b);
    }
    return l;
  }
  function pokazKarte() {
    const k = kartaEl; if (!k) return;
    k.replaceChildren();
    const w = ST.wybor;
    if (!w) { k.append(el('p', 'mp64Hint', 'Dotknij znacznika, aby zobaczyć opis. Legenda w rogu mapy ukrywa i pokazuje znaczniki.')); return; }
    k.append(el('div', 'mp64KartaTop', `<b>${esc(w.n)}</b><span style="color:var(${w.kol})">${esc(w.tag)}</span>`));
    k.append(el('p', '', esc(w.t)));
    const rz = el('div', 'mp64Btns');
    if (w.zad) { const b = el('button', 'b40 p', 'Pokaż zadanie'); b.type = 'button'; b.onclick = () => { ST.otwarte = w.zad; ST.kotwica = w.zad; ST.zw.local = false; ST.wybor = null; rysuj(); }; rz.append(b); }
    if (w.wyjscie) { const b = el('button', 'b40', 'Pokaż na mapie świata'); b.type = 'button'; b.onclick = () => { mapTab = 'world'; ST.wyspa = w.wyjscie; ST.wybor = null; rysuj(); }; rz.append(b); }
    if (rz.children.length) k.append(rz);
  }

  /* ── Świat: wyspy krain ─────────────────────────────────────────────── */
  function pozycja(id) {
    if (WYSPY[id]) return WYSPY[id];
    const r = REGIONS[id] || { x: 0, y: 0 };
    return [r.x * 96 + 48, r.y * 110 + 55];
  }
  function rozmiar(id) { const m = S.maps[id]; return m ? [m.w * SKALA_W, m.h * SKALA_W] : [90, 60]; }
  function swiat(root, bok) {
    const akt = aktywne();
    const info = el('div', 'mp64Info', `<span>Jesteś: <b>${esc(nazwaKrainy(S.map === '_camp' ? (S.campSession && S.campSession.map) || 'village' : S.map))}</b> · ${esc(timeText())}</span>`);
    root.append(info);
    const box = el('div', 'mp64Mapa mp64Swiat');
    const svg = `<svg class="mp64Drogi" viewBox="0 0 ${SW} ${SH}" aria-hidden="true">`;
    const znane = id => S.world.visited[id] || S.world.known[id];
    const ids = Object.keys(REGIONS);
    let drogi = '', bylo = new Set();
    for (const id of ids) for (const e of ((S.maps[id] && S.maps[id].exits) || [])) {
      if (!e.to || !REGIONS[e.to]) continue;
      const k = [id, e.to].sort().join('-'); if (bylo.has(k)) continue; bylo.add(k);
      if (!(znane(id) && znane(e.to)) && !(znane(id) && REGIONS[e.to].locked)) continue;
      const [x1, y1] = pozycja(id), [x2, y2] = pozycja(e.to);
      drogi += `<path d="M${x1} ${y1}L${x2} ${y2}" class="${REGIONS[e.to].locked || REGIONS[id].locked ? 'zamk' : ''}"/>`;
    }
    // trasa do celu wybranego zadania
    let trasa = '';
    const wyb = akt.find(q => q.id === ST.otwarte);
    if (wyb && wyb.cel) {
      const tu = S.map === '_camp' ? null : S.map, d = tu && droga(tu, wyb.cel.region);
      if (d && d.length > 1) trasa = `<path class="trasa" d="${d.map((r, i) => (i ? 'L' : 'M') + pozycja(r).join(' ')).join('')}"/>`;
    }
    box.insertAdjacentHTML('beforeend', svg + drogi + trasa + `<g class="roza" transform="translate(350 30)"><path d="M0-20L5-5 0 0-5-5Z"/><path d="M0 20L5 5 0 0-5 5Z" opacity=".5"/><path d="M-20 0L-5-5 0 0-5 5Z" opacity=".5"/><path d="M20 0L5-5 0 0 5 5Z" opacity=".5"/></g></svg>`);
    const warstwa = el('div', 'mp64Warstwa'); box.append(warstwa);
    const P = (x, y) => [(x / SW * 100).toFixed(2) + '%', (y / SH * 100).toFixed(2) + '%'];
    for (const id of ids) {
      const r = REGIONS[id], [cx, cy] = pozycja(id), [w, h] = rozmiar(id), byl = S.world.visited[id], zna = znane(id);
      if (r.locked || !zna) { // zarys: zamknięte albo nieodkryte sąsiedztwo
        if (!r.locked && !akt.some(q => q.cel && q.cel.region === id) && !ids.some(o => znane(o) && sasiedzi(o).some(e => e.to === id))) continue;
        const celem = akt.some(q => q.cel && q.cel.region === id);
        const z = el('div', 'mp64Zarys', r.locked ? 'Zamknięte' : celem ? esc(r.name) : '?'); z.title = r.locked ? r.name + ': zamknięte' : celem ? r.name : 'Nieodkryte';
        const [l, t] = P(cx, cy); z.style.left = l; z.style.top = t; z.style.width = (Math.min(w, 96) / SW * 100) + '%'; z.style.height = (Math.min(h, 62) / SH * 100) + '%';
        warstwa.append(z); continue;
      }
      const b = el('button', 'mp64Wyspa' + (byl ? '' : ' znana') + (ST.wyspa === id ? ' sel' : ''));
      b.type = 'button'; b.setAttribute('aria-label', r.name);
      const [l, t] = P(cx, cy); b.style.left = l; b.style.top = t; b.style.width = (w / SW * 100) + '%'; b.style.height = (h / SH * 100) + '%';
      const im = obrazy(id);
      if (im) { const c = el('canvas'); c.width = im.wys.width; c.height = im.wys.height; c.getContext('2d').drawImage(im.wys, 0, 0); b.append(c); }
      else b.classList.add('pusta');
      b.append(el('span', 'mp64WNazwa', esc(r.name)));
      b.onclick = () => { ST.wyspa = ST.wyspa === id ? null : id; rysuj(); };
      warstwa.append(b);
      if (id === S.map) { const a = hero(), m = S.maps[id], ty = el('span', 'mp64Ty'); ty.style.left = `calc(${l} + ${((a.x + .5) / m.w - .5) * w / SW * 100}%)`; ty.style.top = `calc(${t} + ${((a.y + .5) / m.h - .5) * h / SH * 100}%)`; warstwa.append(ty); }
    }
    // numerowane cele zadań na wyspach
    for (const q of akt) {
      const c = q.cel; if (!c || !REGIONS[c.region]) continue;
      const [cx, cy] = pozycja(c.region), [w, h] = rozmiar(c.region), m = S.maps[c.region];
      const fx = c.x != null && m ? (c.x + .5) / m.w - .5 : 0.38, fy = c.y != null && m ? (c.y + .5) / m.h - .5 : -0.3;
      const p = znak('toku', q.nr, q.def.tytul);
      p.style.left = ((cx + fx * w) / SW * 100) + '%'; p.style.top = ((cy + fy * h) / SH * 100) + '%';
      if (ST.otwarte === q.id) p.classList.add('sel'); else if (ST.otwarte) p.classList.add('przyg');
      p.onclick = () => { ST.otwarte = q.id; ST.kotwica = q.id; ST.zw[mapTab === 'local' ? 'local' : 'world'] = false; rysuj(); };
      warstwa.append(p);
    }
    root.append(box);
    // karta wybranej wyspy
    if (ST.wyspa && REGIONS[ST.wyspa]) {
      const r = REGIONS[ST.wyspa], k = el('div', 'mp64Karta');
      k.append(el('div', 'mp64KartaTop', `<b>${esc(r.name)}</b><span>${ST.wyspa === S.map ? 'Tu jesteś' : S.world.visited[ST.wyspa] ? 'Odwiedzone' : 'Znane z rozmów'}</span>`));
      k.append(el('p', '', esc(r.desc)));
      for (const q of akt.filter(q => q.cel && q.cel.region === ST.wyspa)) {
        const b = el('button', 'zkLink mp64KZad', esc(q.nr + '. ' + q.def.tytul)); b.type = 'button';
        b.onclick = () => { ST.otwarte = q.id; ST.kotwica = q.id; ST.zw[mapTab === 'local' ? 'local' : 'world'] = false; ST.wyspa = null; rysuj(); };
        k.append(b);
      }
      bok.append(k);
    }
    // lista zadań: w pionie panel na mapie, w poziomie kolumna obok
    const lista = listaZadan(akt, 'Zadania', 'world');
    if (poziomo()) bok.append(lista); else box.append(lista);
  }
  // Lista zadań: tryb 'world' i 'local' = panel na mapie (w pionie zwijany), 'zadania' = pełna zakładka.
  function listaZadan(akt, tytul, tryb) {
    const panel = tryb !== 'zadania' && !poziomo(), zw = panel && ST.zw[tryb];
    const L = el('section', 'mp64Lista' + (tryb === 'zadania' ? ' pelna' : '') + (zw ? ' zw' : ''));
    const gl = el('button', 'mp64ListaGl', `<span>${esc(tytul)} (${akt.length})</span><em>${panel ? (zw ? 'Rozwiń ▴' : 'Zwiń ▾') : ''}</em>`);
    gl.type = 'button'; gl.setAttribute('aria-expanded', zw ? 'false' : 'true');
    gl.onclick = () => { if (!panel) return; ST.zw[tryb] = !ST.zw[tryb]; rysuj(); };
    L.append(gl);
    if (zw) return L;
    const tresc = el('div', 'mp64ListaTresc'); L.append(tresc);
    if (tryb !== 'local' && window.Zadania && S.slawa) {
      const s = S.slawa.pkt, nx = Zadania.PROGI.find(([p]) => p > s);
      tresc.append(el('div', 'mp64Slawa', `<b>Sława</b> ${esc(Zadania.tytul(s))} <em>${s}${nx ? ' / ' + nx[0] : ''}</em>`));
    }
    if (!akt.length) tresc.append(el('p', 'mp64Hint', tryb === 'local' ? 'Żadne z Twoich zadań nie prowadzi do tej krainy.' : 'Nie masz zadań w toku. Rozmawiaj z ludźmi, zielony znacznik nad głową oznacza coś nowego.'));
    for (const q of akt) tresc.append(wiersz(q, true, tryb));
    if (tryb === 'local') return L;
    const uk = window.Zadania ? Zadania.lista().filter(q => q.e && q.e.koniec) : [];
    if (uk.length) {
      const b = el('button', 'zkLink mp64Uk', 'Ukończone (' + uk.length + ') ' + (ST.ukonczone ? '▾' : '▸')); b.type = 'button';
      b.onclick = () => { ST.ukonczone = !ST.ukonczone; rysuj(); };
      tresc.append(b);
      if (ST.ukonczone) for (const q of uk) tresc.append(wiersz(q, false, tryb));
    }
    return L;
  }
  function wiersz(q, aktywne, tryb) {
    const otw = ST.otwarte === q.id;
    const w = el('div', 'mp64Q' + (otw ? ' otw' : '') + (aktywne ? '' : ' done'));
    w.dataset.q = q.id;
    const gl = el('button', 'mp64QGl', `${aktywne ? `<span class="mp64Pin toku stat"><i><b>${q.nr}</b></i></span>` : '<span class="mp64Ok">✓</span>'}<b>${esc(q.def.tytul)}</b><span class="mp64QCel">${esc(aktywne && q.cel ? nazwaKrainy(q.cel.region) : q.def.gdzie || '')}</span><span class="mp64Ch">${otw ? '▾' : '▸'}</span>`);
    gl.type = 'button'; gl.setAttribute('aria-expanded', otw ? 'true' : 'false');
    gl.onclick = () => { ST.otwarte = otw ? null : q.id; ST.kotwica = null; rysuj(); };
    w.append(gl);
    if (otw) {
      const s = el('div', 'mp64QSz');
      if (q.e) s.append(el('p', 'mp64QTeraz', esc(Zadania.tekst(q.e))));
      if (aktywne && q.cel && q.cel.region !== S.map && S.map !== '_camp') {
        const d = droga(S.map, q.cel.region);
        if (d && d.length > 1) s.append(el('p', 'mp64QDroga', d.length === 2 ? 'Sąsiednia kraina: ' + esc(nazwaKrainy(d[1])) + '.' : 'Droga: ' + d.slice(1).map(nazwaKrainy).map(esc).join(', ') + '.'));
      }
      s.append(el('p', 'mp64QKto', `Zleca: ${esc(q.def.kto)} · ${esc(q.def.gdzie)}`));
      const h = (q.z && q.z.hist) || [];
      if (h.length) { const ul = el('ul', 'mp64QHist'); for (const x of h.slice(-4)) ul.append(el('li', '', (x.d ? '<b>Dzień ' + x.d + '.</b> ' : '') + esc(x.t))); s.append(ul); }
      const rz = el('div', 'mp64Btns');
      const idz = (tab, lok) => { mapTab = tab; ST.lok = lok || null; ST.otwarte = q.id; ST.kotwica = q.id; ST.wybor = null; if (tab === 'world') ST.wyspa = null; ST.zw[tab === 'local' ? 'local' : 'world'] = false; rysuj(); };
      if (aktywne && q.cel && tryb !== 'world') { const b = el('button', 'b40 p', 'Pokaż na mapie świata'); b.type = 'button'; b.onclick = () => idz('world'); rz.append(b); }
      if (aktywne && q.cel && tryb !== 'local' && S.maps[q.cel.region]) { const b = el('button', 'b40' + (tryb === 'world' ? ' p' : ''), 'Pokaż na mapie lokalnej'); b.type = 'button'; b.onclick = () => idz('local', q.cel.region); rz.append(b); }
      if (rz.children.length) s.append(rz);
      w.append(s);
    }
    return w;
  }

  /* ── Rysowanie okna ─────────────────────────────────────────────────── */
  function rysuj() {
    if (!korzen || !korzen.isConnected) return;
    const przew = korzen.querySelector('.mp64ListaTresc'), sc = przew ? przew.scrollTop : 0;
    korzen.replaceChildren();
    korzen.classList.toggle('swiat', mapTab === 'world');
    korzen.classList.toggle('zad', mapTab === 'zadania');
    const lewa = el('div', 'mp64L'), bok = el('div', 'mp64Bok');
    zakladki(poziomo() && mapTab !== 'zadania' ? bok : lewa);
    if (mapTab === 'world') swiat(lewa, bok);
    else if (mapTab === 'zadania') { const akt = aktywne(); lewa.append(listaZadan(akt, 'W toku', 'zadania')); }
    else lokalna(lewa, bok);
    korzen.append(lewa, bok);
    const t = korzen.querySelector('.mp64ListaTresc');
    if (t) {
      if (ST.kotwica) { const r = t.querySelector(`[data-q="${ST.kotwica}"]`); if (r) t.scrollTop = r.offsetTop - t.offsetTop - 4; ST.kotwica = null; }
      else t.scrollTop = sc;
    }
    if (typeof scheduleScroll === 'function') scheduleScroll();
  }
  mapPanel = function (d) {
    korzen = el('div', 'mp64'); korzen.dataset.kol = 'l';
    d.append(korzen);
    if (mapTab !== 'world' && mapTab !== 'zadania') mapTab = 'local';
    rysuj();
  };
  // Obrót ekranu albo zmiana motywu przy otwartym oknie: układ od nowa.
  new MutationObserver(() => { if (korzen && korzen.isConnected) rysuj(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });

  Hooks.wrap('panel', function (next, type, opt) {
    if (type === 'quest') { // dziennik = lista zadań na mapie świata
      if (busy || !S) return;
      mapTab = 'zadania'; ST.otwarte = null;
      return next('map', opt);
    }
    if (type === 'map') { ST.wybor = null; ST.wyspa = null; ST.otwarte = null; ST.lok = null; ST.ukonczone = false; }
    const r = next(type, opt);
    if (type === 'map' && $('dialogTitle')) $('dialogTitle').textContent = 'Mapa';
    return r;
  });
  window.Mapa64 = { obrazy, maska, droga, aktywne, punkt, ST };
})();
