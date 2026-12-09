/* poziom.js — układ poziomy (v46.4). Klasę html.poziom ustawia ramka (index.html + viewport.js) z orientacji ekranu
 * lub z wyboru w Opcjach (Auto / Pion / Poziom); może się zmienić w trakcie gry, także przy otwartym panelu.
 * Pod tą klasą duże panele (Postać, Ekwipunek, Chaber, Obóz…) otwierają się na cały ekran
 * i dzielą treść na dwie kolumny przewijane osobno. Panel może sam wskazać kolumnę: data-kol="l" / "p" na dziecku #dialogBody. W pionie nic nie robi (rozbiera kolumny, jeśli były). */
(function () {
  const root = document.documentElement;
  const isLand = () => root.classList.contains('poziom');
  const dlg = document.getElementById('dialog'), body = document.getElementById('dialogBody');
  let busy = false;
  // Zmieniamy klasę tylko gdy trzeba: każda zmiana atrybutu budzi obserwatora (inaczej pętla).
  const wideOn = on => { if (dlg.classList.contains('pz-wide') !== on) dlg.classList.toggle('pz-wide', on); };

  // Powrót do pionu przy otwartym panelu: kolumny z powrotem w pierwotnej kolejności.
  function unwrap() {
    const cols = body.querySelector(':scope > .pzCols');
    if (!cols) return;
    const kids = [...cols.querySelectorAll(':scope > .pzCol > *')].sort((a, b) => a.dataset.pzi - b.dataset.pzi);
    cols.remove(); body.append(...kids);
    kids.forEach(k => delete k.dataset.pzi);
  }

  function arrange() {
    if (busy) return;
    if (!isLand()) { wideOn(false); unwrap(); return; }
    if (dlg.classList.contains('cv45')) { wideOn(false); return; } // okno rozmowy ma własny układ
    const kids = [...body.children];
    if (kids.some(k => k.classList.contains('pzCols'))) return;               // już ułożone
    const tabs = kids.filter(k => k.matches('nav.tabs40, .tabs'));
    const rest = kids.filter(k => !tabs.includes(k));
    const secs = rest.filter(k => k.matches('section.sec40'));
    const kol = rest.filter(k => k.dataset.kol);                               // panel sam mówi, co w której kolumnie
    const wide = tabs.length || secs.length >= 2 || kol.length;
    wideOn(!!wide);
    if (!wide || rest.length < 2) return;
    let left, right;
    const other = rest.filter(k => !secs.includes(k));
    if (kol.length) { right = rest.filter(k => k.dataset.kol === 'p'); left = rest.filter(k => !right.includes(k)); }
    else if (other.length && secs.length) { left = other; right = secs; }           // Postać, Ekwipunek: karta/plansza po lewej, sekcje po prawej
    else { const n = Math.ceil(rest.length / 2); left = rest.slice(0, n); right = rest.slice(n); } // Obóz: po równo
    busy = true;
    kids.forEach((k, i) => { k.dataset.pzi = i; });
    const cols = document.createElement('div'); cols.className = 'pzCols';
    const L = document.createElement('div'), R = document.createElement('div');
    L.className = 'pzCol pzL'; R.className = 'pzCol pzR';
    L.append(...left); R.append(...right); cols.append(L, R);
    body.append(cols);
    busy = false;
  }
  new MutationObserver(arrange).observe(body, { childList: true });
  new MutationObserver(arrange).observe(dlg, { attributes: true, attributeFilter: ['class', 'open'] });
  new MutationObserver(arrange).observe(root, { attributes: true, attributeFilter: ['class'] });
  console.log('[poziom] układ poziomy: reaguje na html.poziom.');
})();
