/* poziom.js — TESTOWY układ poziomy (poziom.html → game.html?poziom=1).
 * Duże panele (Postać, Ekwipunek, Chaber, Obóz…) otwierają się na cały ekran
 * i dzielą treść na dwie kolumny przewijane osobno. W zwykłej grze nic nie robi. */
(function () {
  if (!document.documentElement.classList.contains('poziom')) return;
  const dlg = document.getElementById('dialog'), body = document.getElementById('dialogBody');
  let busy = false;
  // Zmieniamy klasę tylko gdy trzeba: każda zmiana atrybutu budzi obserwatora (inaczej pętla).
  const wideOn = on => { if (dlg.classList.contains('pz-wide') !== on) dlg.classList.toggle('pz-wide', on); };

  function arrange() {
    if (busy) return;
    if (dlg.classList.contains('cv45')) { wideOn(false); return; } // okno rozmowy ma własny układ
    const kids = [...body.children];
    if (kids.some(k => k.classList.contains('pzCols'))) return;               // już ułożone
    const tabs = kids.filter(k => k.matches('nav.tabs40, .tabs'));
    const rest = kids.filter(k => !tabs.includes(k));
    const secs = rest.filter(k => k.matches('section.sec40'));
    const wide = tabs.length || secs.length >= 2;
    wideOn(!!wide);
    if (!wide || rest.length < 2) return;
    let left, right;
    const other = rest.filter(k => !secs.includes(k));
    if (other.length && secs.length) { left = other; right = secs; }           // Postać, Ekwipunek: karta/plansza po lewej, sekcje po prawej
    else { const n = Math.ceil(rest.length / 2); left = rest.slice(0, n); right = rest.slice(n); } // Obóz: po równo
    busy = true;
    const cols = document.createElement('div'); cols.className = 'pzCols';
    const L = document.createElement('div'), R = document.createElement('div');
    L.className = 'pzCol pzL'; R.className = 'pzCol pzR';
    L.append(...left); R.append(...right); cols.append(L, R);
    body.append(cols);
    busy = false;
  }
  new MutationObserver(arrange).observe(body, { childList: true });
  new MutationObserver(arrange).observe(dlg, { attributes: true, attributeFilter: ['class', 'open'] });
  console.log('[poziom] testowy układ poziomy włączony.');
})();
