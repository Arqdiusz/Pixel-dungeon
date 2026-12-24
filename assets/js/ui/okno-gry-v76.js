/* okno-gry-v76.js — okno gry, nagłówek, ekran startowy i kronika „Dziennik dni” (v76.0, projekt: artefakt
 * „Okno gry, ekran startowy, menu i kronika: propozycje”, zgoda Arka 24.12 bez nowych ikon).
 *
 * - Kamera zatrzymuje się na skraju mapy (bez czarnej pustki za krawędzią).
 * - Kronika znika z planszy: nowe wpisy pokazują się jako dymki u góry okna gry i same gasną.
 *   Wpisy „Samouczek: …” to podpowiedź na dole okna z przyciskiem „Rozumiem”.
 * - Przyciski na planszy: Opcje w prawym górnym rogu, Kronika, pola widzenia, przybliżenie i Mapa w pionowym pasku po prawej.
 * - Nagłówek: Zbyszko (w prologu Dobromir), tytuł ze sławy, „Poz. N”, cienki pasek EXP; stany jako plakietki.
 * - Ekran startowy: tytuł nad krajobrazem, „Kontynuuj” mówi, co się wczyta; bez technicznych napisów.
 * - Kronika: wpisy po dniach, z godziną i ikoną rodzaju, filtry, walka zwinięta do jednej linii.
 * Wpisy kroniki mają od v76 pola m (minuta świata) i w (wpis z walki), patrz log() w core.js.
 */
(() => {
  'use strict';
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const master = () => typeof asMaster === 'function' && asMaster();

  /* ── Kamera przy krawędzi mapy ─────────────────────────────────── */
  const camPrev = camera;
  camera = function () {
    camPrev();
    const m = map();
    if (!m || !m.w || !cam.scale) return;
    const vw = VW() / cam.scale, vh = VH() / cam.scale, W = m.w * T, H = m.h * T;
    // W walce u góry stoi oś tury: bohater może wtedy zejść pod nią na skraju mapy.
    const ax = $('axis39'), top = fighting() && ax && !ax.hidden ? ax.offsetHeight / cam.scale : 0;
    cam.x = W <= vw ? (W - vw) / 2 : Math.min(Math.max(cam.x, 0), W - vw);
    cam.y = H + top <= vh ? (H - vh - top) / 2 : Math.min(Math.max(cam.y, -top), H - vh);
  };

  /* ── Rodzaj wpisu: kategoria, ikona, waga ──────────────────────── */
  const KAT = {
    opowiesc: ['Opowieść', 'chalice'],
    walka: ['Walka', 'weapon'],
    lup: ['Łup', 'bag'],
    nauka: ['Nauka', 'book'],
    inne: ['Inne', 'log'],
  };
  function kat(e) {
    const t = e.text || '';
    if (e.w || /^(hit|miss|enemy|parry)$/.test(e.kind)) return 'walka';
    if (/^(Samouczek|Lekcja|EXP|AWANS)|poziom postaci|uczysz się|nauczy/i.test(t)) return 'nauka';
    if (/^(Bierzesz|Znajdujesz|Dostajesz|Kupujesz|Sprzedajesz|Łup|Zbierasz)|łup|monet|do sakwy|do juk/i.test(t)) return 'lup';
    if (e.kind === 'scene' || /ZADANIE|zadanie|Zadanie/.test(t)) return 'opowiesc';
    return 'inne';
  }
  const wazny = (e) => /ZADANIE|AWANS|nie żyje|POKONANY|pokonany/.test(e.text || '');
  const godz = (m) => String(Math.floor(m / 60) % 24).padStart(2, '0') + ':' + String(m % 60).padStart(2, '0');
  const dzienZ = (m) => 1 + Math.floor(m / 1440);
  const samouczek = (e) => /^Samouczek:\s*/.test(e.text || '');

  /* ── Dymki zdarzeń i podpowiedź w oknie gry ────────────────────── */
  const dymki = mk('div', 'dymki72');
  dymki.id = 'dymki72';
  dymki.setAttribute('aria-live', 'polite');
  const rada = mk('div', 'rada72');
  rada.id = 'rada72';
  rada.hidden = true;
  rada.innerHTML = '<p></p><button type="button">Rozumiem</button>';
  rada.querySelector('button').onclick = () => { rada.hidden = true; };
  $('view').append(dymki, rada);

  let stanS = null, ostatni = null, radaGdzie = null;
  const przytnij = () => { const max = fighting() ? 1 : 3; while (dymki.children.length > max) dymki.firstElementChild.remove(); };
  // Podpowiedź znika sama, gdy przestaje pasować (v80.1): początek walki, zmiana krainy, zrobiony opatrunek z prologu.
  const radaStan = () => ({ map: S.map, walka: fighting(), opatrunek: S.prologue && S.prologue.opatrunek });
  function radaPilnuj() {
    if (rada.hidden || !radaGdzie) return;
    const t = radaStan();
    if (t.map !== radaGdzie.map || (t.walka && !radaGdzie.walka) || (t.opatrunek === 'zrobione' && radaGdzie.opatrunek !== 'zrobione')) rada.hidden = true;
  }
  const ruch = () => !matchMedia('(prefers-reduced-motion: reduce)').matches;
  function dymek(e) {
    const d = mk('div', 'dymek72 ' + kat(e) + (wazny(e) ? ' wazny' : ''));
    d.innerHTML = '<span class="ic72">' + icon(KAT[kat(e)][1]) + '</span>';
    const t = mk('span', 'tx72');
    richLog(t, e);
    d.append(t);
    dymki.append(d);
    przytnij();
    // W walce (v80.1) dymek jest jeden, w jednej linii i gaśnie szybciej, żeby nie zasłaniał wrogów u góry planszy.
    const czas = fighting() ? 2200 + Math.min(1200, (e.text || '').length * 15) : (wazny(e) ? 7000 : 4500) + Math.min(3000, (e.text || '').length * 25);
    setTimeout(() => {
      if (!d.isConnected) return;
      if (!ruch()) return d.remove();
      d.classList.add('znika');
      setTimeout(() => d.remove(), 400);
    }, czas);
  }
  function noweWpisy() {
    const lista = S.messages || [];
    if (S !== stanS) { // nowa gra albo wczytany zapis: bez dymków ze starych wpisów
      stanS = S; ostatni = lista[lista.length - 1] || null;
      dymki.replaceChildren(); rada.hidden = true;
      return;
    }
    if (!lista.length || lista[lista.length - 1] === ostatni) return;
    // W czasie animacji walki (replay) wpisy czekają: dymek z wynikiem ciosu pokazuje się dopiero, gdy cios doleci.
    if (typeof replay !== 'undefined' && replay) return;
    const i = ostatni ? lista.lastIndexOf(ostatni) : -1;
    const nowe = lista.slice(i >= 0 ? i + 1 : -1);
    ostatni = lista[lista.length - 1];
    for (const e of nowe.slice(-4)) {
      if (samouczek(e)) {
        rada.querySelector('p').innerHTML = '<b>Podpowiedź.</b> ' + esc(e.text.replace(/^Samouczek:\s*/, ''));
        rada.hidden = false;
        radaGdzie = radaStan();
      } else dymek(e);
    }
  }

  /* ── Pasek przycisków na planszy ───────────────────────────────── */
  const pasek = $('mapbtn39');
  if (pasek && $('log39')) pasek.prepend($('log39'));

  /* ── Nagłówek ──────────────────────────────────────────────────── */
  const tytul = mk('button', 'tyt72 zkLink');
  tytul.id = 'tyt72';
  tytul.type = 'button';
  tytul.onclick = () => { if (canAct() && !fighting()) panel('character'); };
  $('name39')?.after(tytul);
  const exp = mk('div', 'exp72', '<i></i>');
  exp.id = 'exp72';
  document.querySelector('#head39 .who39')?.append(exp);

  // Stany pod paskami jako plakietki (dawniej jeden długi wiersz z kropkami).
  function plakietki() {
    const st = $('survivalStatus');
    if (!st || st.dataset.v76 === st.textContent) return;
    const czesci = st.textContent.replace(/^\s*🍖\s*/u, '').split(' · ').map((t) => t.trim()).filter(Boolean);
    const out = [];
    for (let t of czesci) {
      if (/^Polowanie\s*—/.test(t)) continue;
      t = t.replace(/^(Zbieractwo|Polowanie) P(\d)/, '$1 $2');
      const cls = /^bez bonusu/.test(t) ? ' slaba' : /ZATRUTY|głodny|Głodny|przejedzony/i.test(t) ? ' zla' : '';
      t = t === 'ZATRUTY' ? 'Zatruty' : t[0].toUpperCase() + t.slice(1);
      out.push('<span class="pl72' + cls + '">' + esc(t) + '</span>');
    }
    st.innerHTML = out.join('');
    st.dataset.v76 = st.textContent;
  }

  Hooks.wrap('render', function (next, ...args) {
    const r = next(...args);
    if (!S || titleActive) return r;
    const m = master();
    const imie = $('name39');
    if (imie) imie.textContent = m ? 'Dobromir' : 'Zbyszko';
    tytul.textContent = m ? 'Rycerz' : window.Zadania ? Zadania.tytul(S.slawa ? S.slawa.pkt : 0) : 'Giermek';
    tytul.disabled = m;
    const lv = $('lvl39');
    if (lv) lv.textContent = lv.textContent.replace(/^LVL\s*/, 'Poz. ');
    if (window.Exp67 && !m) {
      const e = Exp67.pasek();
      exp.hidden = false;
      exp.firstElementChild.style.width = Math.round((e.v / e.max) * 100) + '%';
      exp.title = e.tip.replace(/\n/g, ' ');
    } else exp.hidden = true;
    plakietki();
    dymki.classList.toggle('wWalce', fighting());
    przytnij();
    noweWpisy();
    radaPilnuj();
    return r;
  });

  /* ── Ekran startowy ────────────────────────────────────────────── */
  const pora = (h) => (h >= 5 && h < 12 ? 'rano' : h < 18 && h >= 12 ? 'w dzień' : h >= 18 && h < 22 ? 'wieczór' : 'noc');
  const kont = $('continueButton'), nowa = $('newGameButton');
  if (kont) {
    for (const n of [...kont.childNodes]) if (n.nodeType === 3) n.remove();
    kont.insertAdjacentHTML('beforeend', '<span class="kt72"><b>Kontynuuj</b><small></small></span>');
  }
  const opcjeStart = mk('button', 'opcje72', 'Opcje');
  opcjeStart.id = 'titleOpcje72';
  opcjeStart.type = 'button';
  $('titleButtons')?.append(opcjeStart);
  const prevSummary = refreshSaveSummary;
  refreshSaveSummary = function () {
    prevSummary();
    const d = readSave();
    if (kont) {
      kont.hidden = !d;
      if (d) {
        const s = d.S, mins = s.minutes || 0, lvl = (s.p && s.p.level) || 1;
        const kto = s.prologue && !s.prologue.done && s.master && s.master.alive ? 'Prolog · ' : 'Zbyszko, poziom ' + lvl + ' · ';
        kont.querySelector('small').textContent = kto + s.maps[s.map].name + ' · dzień ' + dzienZ(mins) + ', ' + pora(Math.floor(mins / 60) % 24);
      }
    }
    nowa?.classList.toggle('zwykly72', !!d);
    $('saveSummary').textContent = '';
  };
  // Wersja i nowość na dole ekranu, krócej.
  {
    const wm = document.querySelector('meta[name="wersja"]'), tn = $('titleNote');
    const num = ((wm && wm.content) || '').replace(/^v/, ''), opis = (wm && wm.dataset.opis) || '';
    if (tn) tn.textContent = 'Wersja ' + num + (opis ? ' · ' + opis : '');
  }
  // Opcje na starcie: motyw i sposób otwierania gry (dawny przełącznik „W oknie” pod przyciskami).
  function opcjeKarta() {
    const box = Card39.show('<span class="c39Kicker">Ekran startowy</span><h3 class="c39Title">Opcje</h3><div class="op72"></div>', 'info op72k');
    const cel = box.querySelector('.op72');
    const wiersz = (nazwa, opcje, teraz, ustaw) => {
      const r = mk('div', 'motyw46', '<span>' + nazwa + '</span>');
      for (const [v, t] of opcje) {
        const b = mk('button', null, t);
        b.type = 'button';
        b.setAttribute('aria-pressed', String(teraz() === v));
        b.onclick = () => { ustaw(v); r.querySelectorAll('button').forEach((x, i) => x.setAttribute('aria-pressed', String(opcje[i][0] === teraz()))); };
        r.append(b);
      }
      cel.append(r);
    };
    if (window.Motyw) wiersz('Motyw', [['auto', 'Auto'], ['jasny', 'Jasny'], ['ciemny', 'Ciemny']], Motyw.get, Motyw.set);
    wiersz('Start gry', [[false, 'Pełny ekran'], [true, 'W oknie']], () => Ustawienia.get('wOknie'), (v) => Ustawienia.set('wOknie', v));
  }
  opcjeStart.onclick = opcjeKarta;
  if (titleActive) refreshSaveSummary();
  window.Opcje72 = { karta: opcjeKarta };

  /* ── Kronika „Dziennik dni” ────────────────────────────────────── */
  let filtr = 'wszystko';
  function wiersz(e, cel) {
    const k = kat(e);
    const r = mk('div', 'wp72 ' + k + (wazny(e) ? ' wazny' : '') + (k === 'inne' || k === 'lup' ? ' cichy' : ''));
    r.innerHTML = '<span class="g72">' + (e.m != null ? godz(e.m) : '') + '</span><span class="ic72">' + icon(KAT[k][1]) + '</span>';
    const t = mk('span', 'tx72');
    richLog(t, e);
    if (e.count > 1) t.append(' ×' + e.count);
    r.append(t);
    cel.append(r);
  }
  function walka(lista, cel) {
    const r = mk('div', 'wp72 walka zwin72');
    const pierwszy = lista[0], ost = lista[lista.length - 1];
    r.innerHTML = '<span class="g72">' + (pierwszy.m != null ? godz(pierwszy.m) : '') + '</span><span class="ic72">' + icon('weapon') + '</span>';
    const t = mk('span', 'tx72');
    t.append(mk('b', null, 'Walka'), ' (' + lista.length + ' wpisów). ');
    richLog(t, ost);
    const btn = mk('button', 'zkLink sz72', 'Szczegóły');
    btn.type = 'button';
    const szcz = mk('div', 'szcz72');
    szcz.hidden = true;
    for (const e of lista) { const p = mk('p'); richLog(p, e); szcz.append(p); }
    btn.onclick = () => { szcz.hidden = !szcz.hidden; btn.textContent = szcz.hidden ? 'Szczegóły' : 'Zwiń'; };
    t.append(' ', btn, szcz);
    r.append(t);
    cel.append(r);
  }
  function kronika(d) {
    d.replaceChildren();
    d.classList.add('kron72');
    const pasekF = mk('div', 'filtry72');
    pasekF.setAttribute('role', 'group');
    pasekF.setAttribute('aria-label', 'Pokaż wpisy');
    for (const [k, t] of [['wszystko', 'Wszystko'], ['opowiesc', 'Opowieść'], ['walka', 'Walka'], ['lup', 'Łup'], ['nauka', 'Nauka']]) {
      const b = mk('button', null, t);
      b.type = 'button';
      b.setAttribute('aria-pressed', String(filtr === k));
      b.onclick = () => { filtr = k; kronika(d); };
      pasekF.append(b);
    }
    d.append(pasekF);
    const wpisy = (S.messages || []).filter((e) => filtr === 'wszystko' || kat(e) === filtr);
    // Grupy: dni (od najnowszego), w dniu wpisy po kolei; wpisy sprzed v76 bez godziny na końcu.
    const dni = new Map();
    for (const e of wpisy) {
      const k = e.m != null ? dzienZ(e.m) : 0;
      if (!dni.has(k)) dni.set(k, []);
      dni.get(k).push(e);
    }
    const klucze = [...dni.keys()].sort((a, b) => (a === 0 ? 1 : b === 0 ? -1 : b - a));
    if (!klucze.length) d.append(mk('p', 'fine', 'Nic tu jeszcze nie ma.'));
    for (const k of klucze) {
      const lista = dni.get(k);
      const miejsca = [...new Set(lista.map((e) => e.place).filter(Boolean))];
      const sek = mk('section', 'dzien72');
      sek.innerHTML = '<header><h3>' + (k ? 'Dzień ' + k : 'Wcześniej') + '</h3><small>' + esc(miejsca.slice(0, 3).join(' → ') + (miejsca.length > 3 ? ' …' : '')) + '</small><i aria-hidden="true"></i></header>';
      for (let i = 0; i < lista.length; i++) {
        if (lista[i].w && filtr !== 'walka') {
          let j = i;
          while (j + 1 < lista.length && lista[j + 1].w) j++;
          if (j > i) { walka(lista.slice(i, j + 1), sek); i = j; continue; }
        }
        wiersz(lista[i], sek);
      }
      d.append(sek);
    }
  }
  Hooks.wrap('panel', function (next, type) {
    next(type);
    if (type === 'logs' && S) kronika($('dialogBody'));
  });

  window.Okno72 = { kat, kronika, noweWpisy };
})();
