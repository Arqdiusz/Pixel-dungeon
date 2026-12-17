// Test obozu, etap E4: previewRest(tryb) z oboz-v57.js.
// Sprawdza, że sam podgląd nie zmienia stanu gry i że jego wynik zgadza się z prawdziwym
// odpoczynkiem (różnica stanu po restAtCamp, napad wyłączony).
// Serwer: python3 -m http.server 8765 w katalogu gry; uruchom: node tools/test-oboz-podglad.js
// Tryby 'drzemka' i 'nocleg' wchodzą w etapie E2. Dopóki restAtCamp ich nie zna, test odtwarza
// odpoczynek ręcznie (addTime + recoverHours) i nie porównuje łyków drzemki.
const { chromium } = require('playwright');
const ok = (c, m) => { console.log((c ? 'OK   ' : 'BŁĄD ') + m); if (!c) process.exitCode = 1; };
const U = 'http://127.0.0.1:8765/index.html';
(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1 })).newPage();
  const errs = [];
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.addInitScript(() => { if (!sessionStorage.getItem('init')) { sessionStorage.setItem('init', '1'); localStorage.clear(); } });
  await p.goto(U); await p.waitForTimeout(1500);
  const F = p.frames().find(f => f.url().includes('game.html'));
  await F.evaluate(() => start(true)); await p.waitForTimeout(500);
  await F.evaluate(() => { try { closeDialog(); } catch (e) {} window.__baza = JSON.stringify(S); });
  ok(await F.evaluate(() => typeof previewRest === 'function'), 'previewRest jest dostępne');

  // Jeden przypadek: przygotuj stan, podgląd, sprawdź brak zmian, odpocznij naprawdę, porównaj.
  const przypadek = (c) => F.evaluate((c) => {
    S = JSON.parse(window.__baza);
    locked = false; S.scene = null; $('dialog').close();
    S.prologue.done = true; S.campSession = null; S.map = c.map; S.p.camp.level = c.poziom || 1;
    S.minutes = 3 * 1440 + c.godz * 60;
    addTime(0); // zgranie pory w nakładkach czasu (głód, zatrucie) z nowym czasem
    const a = S.p;
    a.eq.belt = Items40.make('belt', 'leather');
    const z = Mikstury53.P(); z.hp.l = 0; z.sta.l = 1; z.boost = { k: 'str', q: 0, l: 0 };
    S.meals = { v: 2, known: ['roast'], last: c.posilek || null, until: S.minutes + (c.bonusH || 0) * 60,
      sat: c.sat || 0, satAt: S.minutes - (c.satWiek || 0) * 60, fed: S.minutes - (c.glodH || 2) * 60, frac: 0 };
    S.survival.hunger = c.glodny ? 'hungry' : 'full';
    if (c.trucie) { Forage43.fs().poison = S.minutes + c.trucie * 60; }
    a.hp = Math.max(1, Math.floor(total('hp') * (c.hpPct || 0.3))); a.sta = 2; a.power = 0;
    a.horse.power = Math.floor(a.horse.maxPower * 0.2);
    render(); $('dialog').close();
    if (!canAct()) throw new Error('gra nie przyjmuje akcji');
    const przed = JSON.stringify(S);
    const w = previewRest(c.tryb);
    const bezZmian = JSON.stringify(S) === przed;
    const st = () => { const m = Meals44.ms(), q = S.p; return { hp: q.hp, sta: q.sta, power: q.power, chaber: q.horse.power,
      min: S.minutes, lyki: Mikstury53.lykow(), glod: S.survival.hunger, sat: m.sat, bonus: m.last ? Meals44.R[m.last].name : null }; };
    const s0 = st(), _rng = rng;
    rng = (x, y) => y; // bez napadu
    // Przed E2 restAtCamp zna tylko 'short' (2 h) i 'full': drzemkę i nocleg odtwarzamy ręcznie.
    const e2 = restAtCamp.toString().includes('nocleg');
    const tryb = e2 ? c.tryb : { postoj: 'short', pelna: 'full' }[c.tryb];
    const recznie = !tryb;
    try {
      if (tryb) restAtCamp(tryb);
      else { addTime(w.godziny * 60); recoverHours(w.godziny); }
    } finally { rng = _rng; }
    const s1 = st();
    return { w, bezZmian, recznie, s0, s1 };
  }, c);

  const PRZ = [
    { n: 'las, 22:00, najedzony', map: 'forest', godz: 22 },
    { n: 'pole, 12:00, P2', map: 'road1', godz: 12, poziom: 2 },
    { n: 'wieś, 20:00, głodny', map: 'village', godz: 20, glodny: 1, glodH: 30, hpPct: 0.6 },
    { n: 'las, 17:30, zgłodnieje w trakcie', map: 'forest', godz: 17.5, glodH: 23.5 },
    { n: 'pole, 11:00, grzybowa wygasa za 1 h', map: 'road1', godz: 11, posilek: 'grzybowa', bonusH: 1, sat: 4, satWiek: 11 },
    { n: 'las, 17:00, zatruty', map: 'forest', godz: 17, trucie: 5 },
  ];
  const tabela = [];
  for (const c0 of PRZ) for (const tryb of ['drzemka', 'postoj', 'nocleg', 'pelna']) {
    const c = { ...c0, tryb }, r = await przypadek(c), w = r.w, d = (k) => r.s1[k] - r.s0[k];
    const nazwa = c.n + ', ' + tryb + (r.recznie ? ' (ręcznie, przed E2)' : '');
    ok(r.bezZmian, nazwa + ': podgląd nie zmienia stanu');
    const zgodne = w.koniec === r.s1.min && ['hp', 'sta', 'power', 'chaber'].every(k => w.zyski[k] === d(k));
    ok(zgodne, nazwa + ': zyski zgodne (' + JSON.stringify(w.zyski) + ' vs ' +
      JSON.stringify({ hp: d('hp'), sta: d('sta'), power: d('power'), chaber: d('chaber'), h: d('min') / 60 }) + ')');
    if (!(r.recznie && tryb === 'drzemka'))
      ok(w.lyki && w.lyki.po === r.s1.lyki, nazwa + ': łyki ' + (w.lyki && w.lyki.przed) + '→' + (w.lyki && w.lyki.po) + ' (gra: ' + r.s1.lyki + ')');
    ok((w.glodny || w.zgloduje) === (r.s1.glod === 'hungry'), nazwa + ': głód po odpoczynku zgodny');
    ok(w.sytoscPo === r.s1.sat && (w.bonusPo ? w.bonusPo.nazwa : null) === r.s1.bonus,
      nazwa + ': sytość ' + w.sytoscPo + ', bonus ' + (w.bonusPo ? w.bonusPo.nazwa + ' ' + w.bonusPo.godziny + ' h' : 'brak'));
    if (c0 === PRZ[0] || c0 === PRZ[2]) tabela.push([nazwa, w]);
  }
  ok(await F.evaluate(() => { try { previewRest('xyz'); return false; } catch (e) { return true; } }), 'nieznany tryb zgłasza błąd');

  // Przykład do opisu PR.
  console.log('\n| Przypadek | Godz. | Koniec | Zyski (życie/STA/moc/Chaber) | Łyki | Ryzyko |\n|---|---|---|---|---|---|');
  for (const [n, w] of tabela) {
    const g = Math.floor(w.koniec / 60) % 24, mm = w.koniec % 60;
    console.log('| ' + n + ' | ' + w.godziny + ' | ' + g + ':' + String(mm).padStart(2, '0') + ' (' + w.pora + ') | ' +
      [w.zyski.hp, w.zyski.sta, w.zyski.power, w.zyski.chaber].map(x => (x >= 0 ? '+' : '') + x).join(' / ') + ' | ' +
      (w.lyki ? w.lyki.przed + '→' + w.lyki.po : '—') + ' | ' + String(w.ryzyko).replace('.', ',') + '% |');
  }
  console.log('\nPrzykład wyniku:', JSON.stringify(tabela[1][1]));
  ok(errs.length === 0, 'konsola bez błędów' + (errs.length ? ': ' + errs.join(' | ') : ''));
  await b.close();
})();
