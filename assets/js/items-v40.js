/* items-v40.js — arsenał, ekwipunek, pas, juki i łup (v40)
 *
 * Dane przedmiotów (bronie, tarcze, hełmy, zbroje, spodnie, buty, pasy, pierścienie),
 * losowanie (jakość, przydomki, rzadkość), wymagania (poziom = blokada, Siła = −25%
 * bonusów za każdy brakujący punkt), zestawy, przedmioty unikatowe.
 *
 * Model przedmiotu w zapisie:
 *   {kind:'gear', slot, base, name, rarity, stats, lvl, str, q, aff:[...], hands, uniq, look, col, pots, v40:1}
 * S.p.belt — lista mikstur w pasie ('hp' | 'sta' | 'power'), długość ≤ pojemność pasa.
 * Juki — porcje i surowce z survival-v37 (S.survival.food, S.survival.raw), dostępne przy Chabrze.
 *
 * Nadpisuje: equipment, parryItems, cap, addBag, pickup, defeat, gear, potion (bez zmian), attack (zasięg włóczni),
 * upgradeState33 (migracja zapisu), freshState (nowy zestaw startowy), completeQuest (nagroda).
 * Interfejs (okna, karty) jest w eq-v40.js.
 */
(() => {
  'use strict';
  const RAR5 = ['Zwykły', 'Niezwykły', 'Rzadki', 'Epicki', 'Legendarny'];
  const RCOL = ['#5d5a50', '#2f6b2a', '#24518a', '#5f3389', '#8a5d0c'];
  const SLOTS40 = ['weapon', 'left', 'helm', 'armor', 'belt', 'pants', 'boots', 'ring'];
  const SLOTNAME = { weapon: 'Broń', left: 'Tarcza', helm: 'Głowa', armor: 'Tułów', belt: 'Pas', pants: 'Nogi', boots: 'Buty', ring: 'Pierścień' };
  const KINDNAME = { weapon: 'Broń', left: 'Tarcza', helm: 'Hełm', armor: 'Zbroja', belt: 'Pas', pants: 'Spodnie', boots: 'Buty', ring: 'Pierścień' };
  const STAT = { hp: 'Życie', sta: 'Stamina', str: 'Siła', regen: 'Regeneracja', parry: 'Parowanie' };
  const STAT_ORDER = ['str', 'hp', 'sta', 'regen', 'parry'];

  // [nazwa, rodzaj gram. (m/f/n/p), stopień 0–3, waga, ręce, statystyki, opis, poziom, Siła, dodatki]
  const CAT = {
    weapon: {
      staff: ['Kij podróżny', 'm', 0, 'Lekka', 'jedna ręka', { str: 1, parry: 3, regen: 1 }, 'Pielgrzymi i wędrowcy. Lepszy do odpierania ciosów niż do bicia.', 1, 0],
      dagger: ['Puginał', 'm', 0, 'Lekka', 'jedna ręka', { str: 1, parry: 2, sta: 2 }, 'Krótki i poręczny, mało męczy.', 1, 3],
      club: ['Pałka', 'f', 0, 'Średnia', 'jedna ręka', { str: 2 }, 'Okuty kawał drewna, ulubiona broń zbójców.', 1, 4],
      hatchet: ['Siekiera', 'f', 1, 'Średnia', 'jedna ręka', { str: 3, regen: -1 }, 'Drwalska, mocno bije, szybko męczy.', 2, 4],
      short: ['Krótki miecz', 'm', 1, 'Lekka', 'jedna ręka', { str: 2, parry: 2 }, 'Wygodna broń dla początkującego rycerza.', 2, 4],
      sword: ['Miecz rycerski', 'm', 2, 'Średnia', 'jedna ręka', { str: 4, parry: 3 }, 'Wyważony, dobry do wszystkiego.', 3, 5],
      spear: ['Włócznia', 'f', 2, 'Średnia', 'jedna ręka, zasięg 2 pola', { str: 4, parry: 2, regen: -1 }, 'Pieszo sięgasz wroga dwa pola dalej, zwykłym i mocnym ciosem.', 3, 5],
      mace: ['Buzdygan', 'm', 2, 'Ciężka', 'jedna ręka', { str: 5, parry: 1, regen: -1 }, 'Żelazna głowa z piórami, łamie zbroje.', 4, 6],
      axe: ['Topór bojowy', 'm', 3, 'Ciężka', 'jedna ręka', { str: 6, regen: -1, hp: 2 }, 'Szeroki łuk ostrza, kolec z drugiej strony.', 5, 7],
      hammer: ['Młot bojowy', 'm', 3, 'Ciężka', 'jedna ręka', { str: 7, sta: -2 }, 'Rozbija hełmy, męczy ramię.', 6, 8],
      great: ['Miecz dwuręczny', 'm', 3, 'Ciężka', 'dwie ręce', { str: 8, parry: 2, sta: -3 }, 'Zajmuje obie ręce, tarczy nie założysz.', 6, 8, { hands: 2 }]
    },
    left: {
      buckler: ['Puklerz', 'm', 0, 'Lekka', '', { parry: 3, regen: 1 }, 'Mała okrągła tarczka, nie spowalnia.', 1, 0],
      round: ['Tarcza okrągła', 'f', 1, 'Średnia', '', { parry: 5, hp: 2 }, 'Drewniana, obita żelazem.', 2, 4],
      kite: ['Tarcza wędrowna', 'f', 2, 'Ciężka', '', { parry: 6, hp: 4, regen: -1 }, 'Długa, osłania nogi.', 3, 5],
      heater: ['Tarcza herbowa', 'f', 3, 'Ciężka', '', { parry: 8, hp: 6 }, 'Z herbem rodu. Giermek ma swoje barwy.', 5, 6]
    },
    helm: {
      hood: ['Kaptur', 'm', 0, 'Lekka', '', { sta: 2 }, 'Ciepły, wełniany.', 1, 0],
      cap: ['Czapka skórzana', 'f', 0, 'Lekka', '', { hp: 2 }, 'Miękka, trochę chroni głowę.', 1, 0],
      coif: ['Kolczy kaptur', 'm', 2, 'Średnia', '', { hp: 4, regen: 1 }, 'Kolczy, otula głowę i boki twarzy.', 3, 4],
      nasal: ['Hełm z nosalem', 'm', 2, 'Średnia', '', { hp: 5 }, 'Stożkowy, z osłoną nosa.', 3, 4],
      kettle: ['Kapalin', 'm', 3, 'Ciężka', '', { hp: 7, regen: -1 }, 'Szerokie rondo zasłania ramiona przed cięciem.', 5, 6],
      great: ['Wielki hełm', 'm', 3, 'Ciężka', '', { hp: 10, sta: -2 }, 'Zamknięty, ze szczeliną na oczy.', 7, 8]
    },
    armor: {
      shirt: ['Koszula lniana', 'f', 0, 'Lekka', '', { hp: 1, sta: 2 }, 'Na początek wystarczy.', 1, 0],
      tunic: ['Tunika wełniana', 'f', 0, 'Lekka', '', { hp: 2, regen: 1 }, 'Z łatą na piersi, ciepła.', 1, 0],
      leather: ['Skórznia', 'f', 1, 'Średnia', '', { hp: 4 }, 'Skóra z pasami na ramionach, nity.', 2, 4],
      gambeson: ['Kaftan pikowany', 'm', 2, 'Średnia', '', { hp: 6, sta: 1 }, 'Wielowarstwowy, tłumi ciosy.', 3, 4],
      mail: ['Kolczuga', 'f', 3, 'Ciężka', '', { hp: 10, regen: -1 }, 'Tysiące kółek, ciężka, ale pewna.', 5, 7],
      plate: ['Napierśnik płytowy', 'm', 3, 'Ciężka', '', { hp: 14, regen: -2, sta: -3 }, 'Stalowa płyta na kaftanie.', 7, 9]
    },
    pants: {
      linen: ['Lniane portki', 'p', 0, 'Lekka', '', { sta: 1 }, 'Najprostsze, jasne.', 1, 0],
      worn: ['Wełniane portki', 'p', 0, 'Lekka', '', { sta: 2 }, 'Z łatą na kolanie.', 1, 0],
      leather: ['Skórzane spodnie', 'p', 1, 'Średnia', '', { hp: 2, sta: 2 }, 'Odporne, pasują do skórzni.', 2, 4],
      quilt: ['Pikowane nogawice', 'p', 2, 'Średnia', '', { hp: 3, sta: 3 }, 'Do zbroi, miękkie jak kaftan.', 3, 4],
      chausses: ['Nogawice kolcze', 'p', 3, 'Ciężka', '', { hp: 5, regen: -1 }, 'Kolczy pancerz na nogi.', 5, 6],
      plate: ['Nagolenniki płytowe', 'p', 3, 'Ciężka', '', { hp: 6, regen: -2 }, 'Stalowe płyty na łydki i kolana.', 7, 8]
    },
    boots: {
      lapcie: ['Łapcie', 'p', 0, 'Lekka', '', { sta: 1 }, 'Plecione z łyka. Dla tych, których nie stać na skórę.', 1, 0],
      shoes: ['Trzewiki skórzane', 'p', 0, 'Lekka', '', { sta: 2 }, 'Zwykłe, trwałe.', 1, 0],
      boots: ['Buty z cholewą', 'p', 1, 'Średnia', '', { sta: 2, hp: 2 }, 'Wysokie, chronią łydki przed błotem.', 2, 4],
      riding: ['Buty jeździeckie', 'p', 2, 'Średnia', '', { sta: 4 }, 'Z wywiniętą cholewą, do jazdy na Chabrze i długich marszów.', 3, 5],
      fur: ['Buty podbite futrem', 'p', 2, 'Średnia', '', { regen: 1, hp: 3 }, 'Ciepłe, zimą nie do przecenienia.', 3, 4],
      steel: ['Trzewiki żelazne', 'p', 3, 'Ciężka', '', { hp: 6, regen: -1 }, 'Okute stalą, z ochroną stopy.', 6, 7]
    },
    belt: {
      rope: ['Pas sznurkowy', 'm', 0, 'Lekka', '', {}, 'Zwykły sznur z dwiema pętlami na flaszki.', 1, 0, { pots: 2 }],
      leather: ['Pas skórzany', 'm', 1, 'Lekka', '', { sta: 1 }, 'Szeroki, z uchwytami na trzy mikstury.', 2, 0, { pots: 3 }],
      soldier: ['Pas żołnierski', 'm', 2, 'Średnia', '', { hp: 2 }, 'Z mosiężną klamrą i czterema uchwytami.', 3, 4, { pots: 4 }]
    },
    ring: {
      copper: ['Miedziany pierścień', 'm', 0, 'Lekka', '', { regen: 1 }, 'Prosta obrączka, ciepła w dłoni.', 1, 0],
      amber: ['Pierścień z bursztynem', 'm', 1, 'Lekka', '', { sta: 3 }, 'Bursztyn znad morza, w środku uwięziona mucha.', 2, 0],
      sapphire: ['Sygnet z szafirem', 'm', 2, 'Lekka', '', { parry: 3, hp: 2 }, 'Szafir w srebrze. Ręka sama wie, kiedy się zasłonić.', 3, 0],
      gold: ['Złoty sygnet', 'm', 3, 'Lekka', '', { str: 2, hp: 3 }, 'Ciężki, z wyrytym gryfem.', 5, 0]
    }
  };
  // Unikaty: zawsze Legendarne, bez losowania.
  const UNIQ = {
    maul: { slot: 'weapon', draw: 'maul', name: 'Maul Brunona', weight: 'Ciężka', hands: 2, stats: { str: 10, hp: 5, sta: -4 }, lvl: 7, str: 9, src: 'Brunon Żelazny',
      desc: 'Ogromny maul z czarnego żelaza. Wygląda, jakby dźwigał go ktoś, kto nigdy nie nauczył się zwalniać.' },
    sword_d: { slot: 'weapon', draw: 'sword_d', name: 'Miecz Pana Dobromira', weight: 'Średnia', stats: { str: 6, parry: 5, sta: 3 }, lvl: 5, str: 7, src: 'Pan Dobromir, zadanie',
      desc: 'Miecz starego rycerza z błękitnym klejnotem w głowicy.' },
    mace_g: { slot: 'weapon', draw: 'mace_g', name: 'Buzdygan Proboszcza', weight: 'Ciężka', stats: { str: 5, hp: 8, regen: 2 }, lvl: 4, str: 6, src: 'Ksiądz Mateusz, zadanie',
      desc: 'Poświęcony złoty buzdygan z krzyżem. Ksiądz Mateusz nie bije nim ludzi, chyba że bardzo trzeba.' },
    shield_d: { slot: 'left', draw: 'heater', name: 'Tarcza Rodu Dobromira', weight: 'Ciężka', stats: { parry: 10, hp: 8 }, lvl: 5, str: 6, src: 'Pan Dobromir, zadanie', look: 'dobromir',
      desc: 'Błękitna tarcza ze złotym polem. Herb rodu, który kiedyś strzegł tej krainy.' },
    alpha: { slot: 'armor', draw: 'leather', name: 'Skóra Alfy', weight: 'Średnia', stats: { hp: 9, sta: 4, regen: 1 }, lvl: 4, str: 5, src: 'Wilk alfa (rzadki wróg)', col: '#8f9189',
      desc: 'Szara skóra przewodnika stada. Pachnie lasem i niepokojem.' },
    gonca: { slot: 'boots', draw: 'gonca', name: 'Trzewiki Gońca', weight: 'Lekka', stats: { sta: 8, regen: 3 }, lvl: 3, str: 4, src: 'Kupiec, eskorta',
      desc: 'Czerwone, ze złotymi mankietami. Podobno nosił je goniec, który nigdy się nie spóźnił.' }
  };
  // Zestawy: części to pary slot:podstawa.
  const SETS = [
    { id: 'wedrowiec', name: 'Strój wędrowca', parts: { helm: 'hood', armor: 'tunic', pants: 'leather', weapon: 'staff', boots: 'boots' }, b2: { regen: 1 }, b4: { sta: 3, parry: 3 } },
    { id: 'zboj', name: 'Zbójnicki ekwipunek', parts: { helm: 'cap', armor: 'leather', pants: 'leather', weapon: 'club', left: 'round', boots: 'boots' }, b2: { str: 1 }, b4: { str: 3, regen: -1 } },
    { id: 'straz', name: 'Straż Dobromira', parts: { helm: 'nasal', armor: 'mail', pants: 'chausses', weapon: 'sword', left: 'heater', boots: 'riding' }, b2: { hp: 4 }, b4: { hp: 10, parry: 5 } },
    { id: 'zakon', name: 'Rycerz zakonny', parts: { helm: 'great', armor: 'plate', pants: 'plate', weapon: 'great', boots: 'steel' }, b2: { hp: 4 }, b4: { hp: 12, str: 2 } }
  ];
  const ADJ = { worn: ['Zużyty', 'Zużyta', 'Zużyte', 'Zużyte'], good: ['Dobry', 'Dobra', 'Dobre', 'Dobre'], master: ['Mistrzowski', 'Mistrzowska', 'Mistrzowskie', 'Mistrzowskie'] };
  const GI = { m: 0, f: 1, n: 2, p: 3 };
  const AFF = [['Wilka', 'sta'], ['Niedźwiedzia', 'hp'], ['Dzika', 'str'], ['Lisa', 'parry'], ['Rysia', 'regen']];
  const QUAL = { '-1': 'Zużyty: −1 do głównej cechy', '1': 'Dobry: +1 do głównej cechy', '2': 'Mistrzowski: +2 do głównej cechy' };

  const r100 = () => Math.random() * 100;
  const pickW = (a, w) => { let t = w.reduce((x, y) => x + y, 0), r = Math.random() * t; for (let i = 0; i < a.length; i++) { r -= w[i]; if (r <= 0) return a[i]; } return a[a.length - 1]; };
  const pick = a => a[Math.floor(Math.random() * a.length)];
  const lower1 = s => s[0].toLowerCase() + s.slice(1);

  /* ── Tworzenie przedmiotów ─────────────────────────────────────── */
  function make(slot, base, o = {}) {
    const d = CAT[slot] && CAT[slot][base];
    if (!d) return null;
    const [n, g, t, w, hands, s, desc, lvl, str, extra = {}] = d;
    const q = o.q || 0, aff = o.aff || [];
    const stats = { ...s };
    const prim = Object.keys(s)[0];
    if (prim && q) stats[prim] = Math.max(1, stats[prim] + q * (prim === 'hp' ? 2 : 1));
    for (const a of aff) { const k = AFF.find(x => x[0] === a)[1]; stats[k] = (stats[k] || 0) + (t >= 2 ? 2 : 1); }
    const adj = q === -1 ? ADJ.worn : q === 1 ? ADJ.good : q === 2 ? ADJ.master : null;
    let name = o.name || (adj ? adj[GI[g]] + ' ' + lower1(n) : n);
    if (!o.name && aff.length) name += ' ' + aff.join(' i ');
    // Legendarne są tylko unikaty: losowe przedmioty kończą się na Epickim.
    const rarity = o.rarity ?? Math.max(0, Math.min(3, t + aff.length + (q === 2 ? 1 : 0) - (q === -1 && t > 0 ? 1 : 0)));
    const it = { kind: 'gear', slot, base, name, rarity, tier: t, stats, lvl: o.lvl ?? lvl, str: o.str ?? str, q, aff, weight: w, v40: 1 };
    if (extra.hands || /dwie ręce/.test(hands)) it.hands = 2;
    if (extra.pots) it.pots = extra.pots;
    if (o.desc) it.desc = o.desc;
    return it;
  }
  function makeUnique(id) {
    const u = UNIQ[id]; if (!u) return null;
    const it = { kind: 'gear', slot: u.slot, base: u.draw, uniq: id, name: u.name, rarity: 4, tier: 4, stats: { ...u.stats }, lvl: u.lvl, str: u.str, q: 0, aff: [], weight: u.weight, v40: 1 };
    if (u.hands) it.hands = 2;
    if (u.look) it.look = u.look;
    if (u.col) it.col = u.col;
    return it;
  }
  // Losowanie: pula 'slot:podstawa', limit stopnia zależny od poziomu wroga.
  function roll(pool, tierMax = 3) {
    let list = pool.map(k => k.split(':')).filter(([s, b]) => CAT[s] && CAT[s][b] && CAT[s][b][2] <= tierMax);
    if (!list.length) list = pool.map(k => k.split(':')).filter(([s, b]) => CAT[s] && CAT[s][b]);
    const [slot, base] = pick(list);
    const simple = slot === 'belt' || slot === 'ring';
    const q = simple ? 0 : pickW([-1, 0, 1, 2], [20, 50, 22, 8]);
    const na = pickW([0, 1, 2], simple ? [75, 25, 0] : [60, 32, 8]);
    const pool2 = AFF.slice(), aff = [];
    for (let i = 0; i < na; i++) aff.push(pool2.splice(Math.floor(Math.random() * pool2.length), 1)[0][0]);
    return make(slot, base, { q, aff });
  }
  const gear40 = (slot, tierMax = 2) => roll(Object.keys(CAT[slot] || CAT.weapon).map(b => (CAT[slot] ? slot : 'weapon') + ':' + b), tierMax);

  /* ── Opis przedmiotu (dla kart) ────────────────────────────────── */
  function info(it) {
    if (!it || it.kind !== 'gear') return null;
    if (it.uniq) { const u = UNIQ[it.uniq]; return { desc: u.desc, src: u.src, weight: u.weight, hands: it.hands === 2 ? 'dwie ręce' : it.slot === 'weapon' ? 'jedna ręka' : '' }; }
    const d = CAT[it.slot] && CAT[it.slot][it.base];
    if (!d) return { desc: '', weight: '', hands: '' };
    const parts = [];
    if (it.q) parts.push(QUAL[String(it.q)]);
    if (it.aff && it.aff.length) parts.push('Przydomki: ' + it.aff.map(a => a + ' (' + STAT[AFF.find(x => x[0] === a)[1]] + ')').join(', '));
    return { desc: it.desc || d[6], weight: d[3], hands: d[4], base: d[0], tier: d[2], roll: parts.join('. ') };
  }
  const setOf = it => it && it.kind === 'gear' && !it.uniq ? SETS.filter(s => s.parts[it.slot] === it.base) : [];

  /* ── Wymagania i statystyki ─────────────────────────────────────── */
  const sum2 = l => l.reduce((a, b) => a + b.value, 0);
  const baseStr = (a = S.p) => (a.base.str || 0) + sum2(effects('str', a));
  const lockedLvl = (it, a = S.p) => (it.lvl || 1) > (a.level || 1);
  const missStr = (it, a = S.p) => Math.max(0, (it.str || 0) - baseStr(a));
  const factor = (it, a = S.p) => Math.max(0, 1 - .25 * missStr(it, a));
  function eff(it, a = S.p) {
    const f = a === S.p ? factor(it, a) : 1, out = {};
    for (const [k, v] of Object.entries(it.stats || {})) out[k] = v > 0 ? Math.floor(v * f) : v;
    return out;
  }
  function activeSets(a = S.p, eq = a.eq) {
    const out = [];
    for (const s of SETS) {
      const n = Object.entries(s.parts).filter(([slot, base]) => eq[slot] && !eq[slot].uniq && eq[slot].base === base).length;
      if (n >= 2) { const b = {}; for (const src of n >= 4 ? [s.b2, s.b4] : [s.b2]) for (const [k, v] of Object.entries(src)) b[k] = (b[k] || 0) + v; out.push({ ...s, n, bonus: b }); }
    }
    return out;
  }
  equipment = function (k, a = hero()) {
    if (a === S.p) fix(S.p);
    const list = [];
    for (const it of Object.values(a.eq || {})) {
      if (!it || !it.stats) continue;
      const v = (a === S.p ? eff(it, a) : it.stats)[k];
      if (v) list.push({ name: it.name, value: v });
    }
    if (a === S.p) for (const s of activeSets(a)) if (s.bonus[k]) list.push({ name: s.name + ' (' + s.n + ' części)', value: s.bonus[k] });
    return list;
  };
  parryItems = function (a = hero()) { return equipment('parry', a); };
  cap = function () { return 10; };
  // Statystyki bohatera, gdyby założył dany przedmiot (porównanie).
  function totalsWith(it) {
    const p = S.p, saved = p.eq, keys = ['hp', 'sta', 'str', 'regen'];
    const before = {}, after = {};
    for (const k of keys) before[k] = total(k, p);
    before.parry = parryChance(p);
    if (it) {
      const eq = { ...saved, [it.slot]: it };
      if (it.hands === 2) delete eq.left;
      if (it.slot === 'left' && eq.weapon && eq.weapon.hands === 2) delete eq.weapon;
      p.eq = eq;
    }
    try { for (const k of keys) after[k] = total(k, p); after.parry = parryChance(p); } finally { p.eq = saved; }
    return { before, after };
  }

  /* ── Pas z miksturami ──────────────────────────────────────────── */
  const POTNAME = { hp: 'Mikstura życia', sta: 'Mikstura staminy', power: 'Mikstura mocy' };
  const POTGAIN = { hp: 16, sta: 18, power: 12 };
  const beltCap = () => (S.p.eq.belt && S.p.eq.belt.pots) || 0;
  const bagCount = () => S.p.bag.filter(i => i.kind !== 'quest').length;
  const bagFree = () => cap() - bagCount();
  function stackPotion(k, qty) {
    const st = S.p.bag.find(i => i.kind === 'potion' && i.potion === k);
    if (st) { st.qty += qty; return true; }
    if (bagFree() <= 0) return false;
    S.p.bag.push(potion(k, qty)); return true;
  }
  // Mikstura trafia najpierw w wolne miejsce w pasie, reszta do sakwy.
  function addPotion(k, qty = 1) {
    let left = qty;
    while (left > 0 && S.p.belt.length < beltCap()) { S.p.belt.push(k); left--; }
    if (left > 0 && !stackPotion(k, left)) return qty - left;
    return qty;
  }
  function fitBelt() { // po zmianie pasa: nadmiar do sakwy
    while (S.p.belt.length > beltCap()) { const k = S.p.belt.pop(); if (!stackPotion(k, 1)) { map().drops.push({ x: hero().x, y: hero().y, item: potion(k, 1) }); log(POTNAME[k] + ' nie mieści się w sakwie, zostaje na ziemi.', 'miss'); } }
  }
  function toBelt(n) {
    const i = S.p.bag[n];
    if (!i || i.kind !== 'potion') return 'Tylko mikstury.';
    if (S.p.belt.length >= beltCap()) return 'Pas jest pełny.';
    S.p.belt.push(i.potion); if (--i.qty <= 0) S.p.bag.splice(n, 1);
    save(); return '';
  }
  function fromBelt(j) {
    const k = S.p.belt[j]; if (!k) return '';
    if (!stackPotion(k, 1)) return 'Sakwa jest pełna.';
    S.p.belt.splice(j, 1); save(); return '';
  }
  // Wypicie: z pasa (także w walce) albo z sakwy (tylko poza walką).
  function drink(src, j) {
    if (!active() || busy || tutorialLock()) return 'Teraz nie możesz.';
    const a = hero();
    const k = src === 'belt' ? S.p.belt[j] : (S.p.bag[j] && S.p.bag[j].potion);
    if (!k) return 'Brak mikstury.';
    if (src === 'bag' && fighting()) return 'W walce pijesz tylko z pasa.';
    if (a[k] >= total(k, a)) return 'Zasób pełny, mikstura zostaje.';
    if (fighting()) begin();
    const before = snapshot(), old = a[k];
    a[k] = Math.min(total(k, a), a[k] + POTGAIN[k]);
    const gain = a[k] - old;
    if (src === 'belt') S.p.belt.splice(j, 1);
    else { const it = S.p.bag[j]; if (--it.qty <= 0) S.p.bag.splice(j, 1); }
    if (fighting()) a.counter = false;
    log(POTNAME[k] + ': +' + gain + '.', 'heal');
    record({ kind: 'potion', from: { x: a.x, y: a.y }, targets: [{ x: a.x, y: a.y }], value: gain, resource: k }, before);
    if ($('dialog').open) closeDialog();
    if (fighting()) enemyPhase(); else { save(); playTimeline(render); }
    return '';
  }

  /* ── Juki przy siodle (prowiant) ───────────────────────────────── */
  const JUKI_SLOTS = 6, JUKI_STACK = 5, BAG_FOOD = 2;
  const FOOD = { ration: ['Porcja prowiantu', 'Gotowa do jedzenia. Syci na pół dnia.'], fruit: ['Owoce', 'Surowe. W obozie przyrządzisz z nich prowiant.'], veggie: ['Warzywa', 'Surowe. W obozie przyrządzisz z nich prowiant.'], meat: ['Mięso', 'Surowe. W obozie upieczesz je na dwie porcje.'], mushroom: ['Grzyby', 'Surowe. W obozie zrobisz z nich zupę. Czasem trafi się trujak.'] };
  const sv = () => { if (!S.survival) S.survival = { hunger: 'full', lastFedPhase: 0, lastFedDay: 0, food: 0, raw: { fruit: 0, veggie: 0, meat: 0 }, walkSteps: 0, combatRound: {}, gatherNodes: {} }; if (!S.survival.raw) S.survival.raw = { fruit: 0, veggie: 0, meat: 0 }; S.survival.food = S.survival.food || 0; return S.survival; };
  function horseNear() {
    if (asMaster()) return false;
    const a = S.p, h = a.horse;
    if (a.mounted) return true;
    return !!h && h.map === S.map && Math.max(Math.abs(h.x - a.x), Math.abs(h.y - a.y)) <= 3;
  }
  const jukiQty = k => k === 'ration' ? sv().food : (sv().raw[k] || 0);
  const jukiSet = (k, v) => { if (k === 'ration') sv().food = v; else sv().raw[k] = v; };
  const jukiUsed = () => ['ration', 'fruit', 'veggie', 'meat', 'mushroom'].reduce((n, k) => n + Math.ceil(jukiQty(k) / JUKI_STACK), 0);
  const jukiRoom = (k, q) => { const cur = jukiQty(k); return jukiUsed() - Math.ceil(cur / JUKI_STACK) + Math.ceil((cur + q) / JUKI_STACK) <= JUKI_SLOTS; };
  const bagFoodQty = () => S.p.bag.filter(i => i.kind === 'food').reduce((n, i) => n + i.qty, 0);
  const foodItem = (k, qty = 1) => ({ kind: 'food', food: k, name: FOOD[k][0], qty, rarity: 0 });
  // Jedzenie trafia do juków (gdy Chaber obok), inaczej do sakwy (najwyżej 2 sztuki).
  function addFood(k, qty = 1, prefer) {
    if (prefer !== 'bag' && horseNear() && jukiRoom(k, qty)) { jukiSet(k, jukiQty(k) + qty); return 'juki'; }
    if (bagFoodQty() + qty <= BAG_FOOD) {
      const st = S.p.bag.find(i => i.kind === 'food' && i.food === k);
      if (st) { st.qty += qty; return 'sakwa'; }
      if (bagFree() > 0) { S.p.bag.push(foodItem(k, qty)); return 'sakwa'; }
    }
    return '';
  }
  function eat(src, k) {
    if (k !== 'ration') return 'Surowe jedzenie przyrządzisz w obozie.';
    if (fighting()) return 'Nie w trakcie walki.';
    if (src === 'juki') { if (!horseNear()) return 'Chabra nie ma obok.'; if (sv().food < 1) return 'Brak porcji.'; sv().food--; }
    else { const it = S.p.bag.find(i => i.kind === 'food' && i.food === 'ration'); if (!it) return 'Brak porcji.'; if (--it.qty <= 0) S.p.bag.splice(S.p.bag.indexOf(it), 1); }
    sv().hunger = 'full'; sv().lastFedPhase = typeof timePhase === 'function' ? timePhase() : 0; sv().lastFedDay = Math.floor(S.minutes / 1440);
    log('Zjadłeś porcję prowiantu. Głód minął.', 'heal'); save(); return '';
  }
  function moveFood(k, to) {
    if (!horseNear()) return 'Chabra nie ma obok.';
    if (to === 'bag') {
      if (jukiQty(k) < 1) return 'Pusto.';
      if (bagFoodQty() >= BAG_FOOD) return 'W sakwie zmieścisz najwyżej ' + BAG_FOOD + ' sztuki jedzenia.';
      const st = S.p.bag.find(i => i.kind === 'food' && i.food === k);
      if (!st && bagFree() <= 0) return 'Sakwa jest pełna.';
      jukiSet(k, jukiQty(k) - 1); if (st) st.qty++; else S.p.bag.push(foodItem(k, 1));
    } else {
      const it = S.p.bag.find(i => i.kind === 'food' && i.food === k); if (!it) return 'Pusto.';
      if (!jukiRoom(k, 1)) return 'Juki są pełne.';
      jukiSet(k, jukiQty(k) + 1); if (--it.qty <= 0) S.p.bag.splice(S.p.bag.indexOf(it), 1);
    }
    save(); return '';
  }
  // Obóz: brakujące porcje dobiera z sakwy, zanim survival-v37 policzy odpoczynek.
  const _recover = recoverHours;
  recoverHours = function (hours) {
    if (hours > 0) {
      const need = Math.ceil(hours / 6) - sv().food;
      for (let i = 0; i < need; i++) { const it = S.p.bag.find(x => x.kind === 'food' && x.food === 'ration'); if (!it) break; sv().food++; if (--it.qty <= 0) S.p.bag.splice(S.p.bag.indexOf(it), 1); }
    }
    return _recover(hours);
  };

  /* ── Zakładanie, zdejmowanie, wyrzucanie ──────────────────────── */
  const gearLock = () => asMaster() ? 'Ekwipunek giermka zmienisz, gdy poprowadzisz giermka.' : fighting() ? 'Strój zmienisz poza walką.' : busy ? 'Poczekaj.' : '';
  // Sprawdza, czy można założyć i ile miejsca potrzeba. src: 'bag' | 'drop'.
  function canWear(it, src) {
    const lk = gearLock(); if (lk) return lk;
    if (lockedLvl(it)) return 'Wymaga poziomu ' + it.lvl + '.';
    const eq = S.p.eq, back = [];
    if (eq[it.slot]) back.push(eq[it.slot]);
    if (it.hands === 2 && eq.left) back.push(eq.left);
    if (it.slot === 'left' && eq.weapon && eq.weapon.hands === 2) back.push(eq.weapon);
    const need = back.length - (src === 'bag' ? 1 : 0);
    if (need > bagFree()) return 'Zwolnij miejsce w sakwie (' + need + ').';
    return '';
  }
  function wear(it, src, drop) {
    const why = canWear(it, src); if (why) return why;
    const eq = S.p.eq, back = [];
    if (src === 'bag') S.p.bag.splice(S.p.bag.indexOf(it), 1);
    else if (drop) map().drops.splice(map().drops.indexOf(drop), 1);
    if (eq[it.slot]) back.push(eq[it.slot]);
    if (it.hands === 2 && eq.left) { back.push(eq.left); delete eq.left; }
    if (it.slot === 'left' && eq.weapon && eq.weapon.hands === 2) { back.push(eq.weapon); delete eq.weapon; }
    eq[it.slot] = it;
    for (const b of back) S.p.bag.push(b);
    if (it.slot === 'belt' || back.some(b => b.slot === 'belt')) fitBelt();
    clamp(S.p); Chars39Cache(); save(); render();
    return '';
  }
  function unwear(slot) {
    const lk = gearLock(); if (lk) return lk;
    const it = S.p.eq[slot]; if (!it) return '';
    if (bagFree() <= 0) return 'Sakwa jest pełna.';
    delete S.p.eq[slot]; S.p.bag.push(it);
    if (slot === 'belt') fitBelt();
    clamp(S.p); Chars39Cache(); save(); render(); return '';
  }
  function take(drop) {
    const i = drop.item;
    if (i.kind === 'potion') { const n = addPotion(i.potion, i.qty || 1); if (!n) return 'Brak miejsca.'; if (n < (i.qty || 1)) { i.qty -= n; return 'Zmieściło się ' + n + '.'; } }
    else if (i.kind === 'food') { const w = addFood(i.food, i.qty || 1); if (!w) return horseNear() ? 'Brak miejsca na jedzenie.' : 'Juki są przy Chabrze, w sakwie zmieścisz najwyżej ' + BAG_FOOD + ' sztuki jedzenia.'; }
    else if (i.kind === 'gold') S.p.gold += i.qty;
    else if (i.kind === 'quest') S.p.bag.push(i);
    else { if (bagFree() <= 0) return 'Sakwa jest pełna.'; S.p.bag.push(i); }
    map().drops.splice(map().drops.indexOf(drop), 1);
    log('Zabrano: ' + i.name + (i.qty > 1 ? ' ×' + i.qty : '') + '.');
    save(); return '';
  }
  function discard(it) {
    if (it.kind === 'quest') return 'Przedmiotów fabularnych nie wyrzucisz.';
    const n = S.p.bag.indexOf(it); if (n < 0) return '';
    S.p.bag.splice(n, 1);
    map().drops.push({ x: hero().x, y: hero().y, item: it, dropped: true });
    log('Zostawiasz na ziemi: ' + it.name + '.'); save(); return '';
  }
  const Chars39Cache = () => { if (window.Chars39 && Chars39.flush) Chars39.flush(); };

  /* ── Łup: złoto od razu, reszta w worku ───────────────────────── */
  const dropsHere = () => { const a = hero(); return map().drops.filter(d => d.x === a.x && d.y === a.y); };
  pickup = function () {
    const a = hero(), m = map();
    let gold = 0;
    for (let j = m.drops.length - 1; j >= 0; j--) {
      const d = m.drops[j], i = d.item;
      if (d.x !== a.x || d.y !== a.y) continue;
      if (i.kind === 'gold') { S.p.gold += i.qty; gold += i.qty; m.drops.splice(j, 1); }
      else if (i.kind === 'quest') {
        S.p.bag.push(i); m.drops.splice(j, 1);
        log('Zebrano: ' + i.name + ' (przedmiot fabularny).', 'heal');
        if (i.questId === 'chalice') S.quest.stage = S.quest.discovered ? 'return' : 'foundBeforeQuest';
      }
    }
    if (gold) { log('Zebrano ' + gold + ' monet.'); Items40.onGold && Items40.onGold(gold); }
    if (m.drops.some(d => d.x === a.x && d.y === a.y) && !fighting()) Items40.onLoot && Items40.onLoot();
  };
  addBag = function (i) {
    if (i.kind === 'potion') { const n = addPotion(i.potion, i.qty || 1); if (n < (i.qty || 1)) map().drops.push({ x: hero().x, y: hero().y, item: potion(i.potion, (i.qty || 1) - n) }); return; }
    if (i.kind === 'food') { if (!addFood(i.food, i.qty || 1)) map().drops.push({ x: hero().x, y: hero().y, item: i }); return; }
    if (i.kind === 'quest' || bagFree() > 0) S.p.bag.push(i);
    else map().drops.push({ x: hero().x, y: hero().y, item: i });
  };
  // Opis do dymków na mapie (worek).
  desc = function (i) {
    if (!i) return '';
    if (i.kind === 'quest') return i.name + '\nPrzedmiot fabularny.';
    if (i.kind === 'gold') return 'Monety ' + i.qty;
    if (i.kind === 'potion') return i.name + (i.qty > 1 ? ' ×' + i.qty : '') + '\nPrzywraca ' + POTGAIN[i.potion] + ' ' + { hp: 'życia', sta: 'staminy', power: 'mocy' }[i.potion] + '.';
    if (i.kind === 'food') return i.name + (i.qty > 1 ? ' ×' + i.qty : '') + '\n' + FOOD[i.food][1];
    const st = Object.entries(i.stats || {}).map(([k, v]) => (STAT[k] || k) + ': ' + (v > 0 ? '+' : '') + v + (k === 'parry' ? '%' : ''));
    return i.name + '\n' + RAR5[i.rarity || 0] + ' · ' + (KINDNAME[i.slot] || '') + (st.length ? '\n' + st.join('\n') : '');
  };
  // Stary generator zwraca teraz przedmiot z arsenału.
  gear = function (slot) { return gear40(SLOTS40.includes(slot) ? slot : 'weapon', 2); };

  // Łup zależny od rodzaju wroga.
  const LOOT = {
    'Leśny napastnik': { gold: [2, 5], gear: 45, pool: ['weapon:club', 'weapon:dagger', 'weapon:hatchet', 'helm:cap', 'helm:hood', 'armor:shirt', 'armor:leather', 'pants:linen', 'pants:leather', 'boots:lapcie', 'boots:boots', 'left:round', 'left:buckler'], potion: 30, food: ['ration', 25] },
    'Oskrzydlający': { gold: [3, 6], gear: 45, pool: ['weapon:short', 'weapon:dagger', 'weapon:hatchet', 'helm:hood', 'armor:tunic', 'armor:leather', 'pants:worn', 'pants:leather', 'boots:shoes', 'boots:riding', 'left:buckler'], potion: 30, food: ['ration', 20] },
    'Włócznik': { gold: [4, 8], gear: 50, pool: ['weapon:spear', 'weapon:staff', 'helm:nasal', 'helm:coif', 'armor:gambeson', 'pants:quilt', 'boots:boots', 'boots:fur', 'left:kite'], potion: 30, food: ['ration', 20] },
    'Zbójca kościelny': { gold: [3, 7], gear: 45, pool: ['weapon:mace', 'weapon:club', 'helm:coif', 'helm:cap', 'armor:gambeson', 'armor:leather', 'pants:leather', 'pants:quilt', 'boots:boots', 'left:round', 'left:kite'], potion: 30, food: ['ration', 25] },
    'Wygłodniały wilk': { gold: [0, 0], gear: 0, pool: [], potion: 0, food: ['meat', 75] },
    'Brunon Żelazny': { gold: [15, 25], gear: 100, pool: ['armor:leather', 'helm:nasal', 'boots:boots', 'pants:leather', 'left:round'], potion: 100, food: ['ration', 60], uniq: 'maul' }
  };
  const tierFor = lvl => lvl <= 1 ? 1 : lvl === 2 ? 2 : 3;
  const _defeat = defeat;
  defeat = function (e) {
    if (e.prologueBoss) return _defeat(e);
    const m = map(), had = m.drops.length;
    _defeat(e);
    if (S.map === '_camp') return;
    // Usuń stary łup (złoto + mikstura/losowy przedmiot), zostaw kielich.
    const extra = m.drops.splice(had).filter(d => d.item.kind === 'quest');
    m.drops.push(...extra);
    const t = TYPES[e.type] || {}, L = LOOT[t.name] || LOOT['Leśny napastnik'];
    const at = it => m.drops.push({ x: e.x, y: e.y, item: it });
    const g = L.gold[1] ? rng(L.gold[0], L.gold[1]) : 0;
    if (g) at({ kind: 'gold', name: 'Monety', qty: g });
    if (L.uniq && !S.flags['uniq_' + L.uniq]) { S.flags['uniq_' + L.uniq] = true; at(makeUnique(L.uniq)); log('Brunon upuszcza swój maul. Leży w worku obok kielicha.', 'hit'); }
    if (L.pool.length && r100() < L.gear) at(roll(L.pool, tierFor(e.level || 1)));
    if (r100() < 6 && t.name !== 'Wygłodniały wilk') at(roll(['belt:leather', 'belt:soldier', 'belt:rope'], tierFor(e.level || 1)));
    if (r100() < 5 && t.name !== 'Wygłodniały wilk') at(roll(['ring:copper', 'ring:amber', 'ring:sapphire'], tierFor(e.level || 1)));
    if (r100() < L.potion) at(potion(pick(['hp', 'hp', 'sta']), 1));
    if (L.food && r100() < L.food[1]) at(foodItem(L.food[0], 1));
  };
  // Nagroda od księdza: Buzdygan Proboszcza.
  const _complete = completeQuest;
  completeQuest = function () {
    const was = S.quest.stage;
    _complete();
    if (was !== 'completed' && S.quest.stage === 'completed' && !S.flags.uniq_mace_g) {
      S.flags.uniq_mace_g = true; addBag(makeUnique('mace_g'));
      log('Ksiądz Mateusz wręcza Ci Buzdygan Proboszcza. Leży w sakwie.', 'heal');
      if ($('dialog').open) para($('dialogBody'), 'Ksiądz dokłada poświęcony Buzdygan Proboszcza. Na razie za ciężki, ale kiedyś się przyda.', 'numeric');
      save();
    }
  };

  /* ── Zasięg włóczni ─────────────────────────────────────────────── */
  const reach = () => (!asMaster() && !mounted() && S.p.eq.weapon && S.p.eq.weapon.base === 'spear' && !S.p.eq.weapon.uniq) ? 2 : 1;
  const _attack = attack;
  attack = function (i) {
    if (reach() > 1 && i !== 2) {
      const L = line, me = hero();
      line = function (f, t, r, id) { return L(f, t, f === me && r === 1 ? 2 : r, id); };
      try { return _attack(i); } finally { line = L; }
    }
    return _attack(i);
  };

  /* ── Migracja zapisu i zestaw startowy ─────────────────────────── */
  const LEGACY = {
    'Miecz treningowy': () => make('weapon', 'short', { name: 'Miecz treningowy', stats: null, lvl: 1, str: 0, rarity: 0, desc: 'Tępy miecz do ćwiczeń, z którym zaczynał każdy giermek Dobromira.' }),
    'Wysłużony miecz Dobromira': () => make('weapon', 'sword', { name: 'Wysłużony miecz Dobromira', lvl: 1, str: 0, rarity: 1, desc: 'Ostatni dar mistrza. Wyszczerbiony, ale trzyma linię.' }),
    'Łatany kaftan': () => make('armor', 'tunic', { name: 'Łatana tunika', lvl: 1, str: 0, rarity: 0, desc: 'Wełna z łatą na piersi. Trochę grzeje, mało chroni.' }),
    'Znoszone spodnie': () => make('pants', 'worn', { name: 'Znoszone portki', lvl: 1, str: 0, rarity: 0 }),
    'Miecz Dobromira': () => makeUnique('sword_d'),
    'Hełm weterana': () => make('helm', 'nasal', { name: 'Hełm weterana', lvl: 1, str: 0, rarity: 1 }),
    'Stara zbroja': () => make('armor', 'mail', { name: 'Stara zbroja', lvl: 1, str: 0, rarity: 1 })
  };
  // Stałe statystyki przedmiotów startowych (balans jak przed v40).
  const LEGACY_STATS = { 'Miecz treningowy': { str: 1 }, 'Wysłużony miecz Dobromira': { str: 2, parry: 2 }, 'Łatana tunika': { hp: 1 }, 'Znoszone portki': { sta: 1 } };
  const BYRAR = { weapon: ['club', 'short', 'sword', 'mace', 'axe'], left: ['buckler', 'round', 'kite', 'heater', 'heater'], helm: ['hood', 'cap', 'nasal', 'kettle', 'great'], armor: ['shirt', 'leather', 'gambeson', 'mail', 'plate'], pants: ['linen', 'leather', 'quilt', 'chausses', 'plate'], ring: ['copper', 'amber', 'sapphire', 'gold', 'gold'] };
  function convert(it, keepStats) {
    if (!it || it.v40 || it.kind !== 'gear') return it;
    let n = null;
    if (LEGACY[it.name]) { n = LEGACY[it.name](); if (LEGACY_STATS[n.name]) n.stats = { ...LEGACY_STATS[n.name] }; if (keepStats) n.stats = { ...(it.stats || {}) }; }
    else if (BYRAR[it.slot]) n = make(it.slot, BYRAR[it.slot][Math.max(0, Math.min(4, it.rarity || 0))], { lvl: 1, str: 0 });
    return n;
  }
  function fix(p, isMaster) {
    if (!p) return p;
    if (!p.eq) p.eq = {};
    for (const k of Object.keys(p.eq)) {
      const it = p.eq[k];
      if (!it || it.v40) continue;
      if (k === 'backpack') { delete p.eq.backpack; if (!isMaster) { p.gold = (p.gold || 0) + 3 * ((it.rarity || 0) + 1); } continue; }
      const n = convert(it, isMaster);
      if (n) p.eq[n.slot] = n; else delete p.eq[k];
      if (n && n.slot !== k) delete p.eq[k];
    }
    if (isMaster) return p;
    if (!Array.isArray(p.belt)) p.belt = [];
    if (!p.v40) {
      p.v40 = 1;
      if (!p.eq.belt) p.eq.belt = make('belt', 'rope');
      if (!p.eq.boots) p.eq.boots = make('boots', 'shoes');
    }
    if (!p.bag) p.bag = [];
    if (p.bag.some(it => it && it.kind === 'gear' && !it.v40)) p.bag = p.bag.map(it => {
      if (it && it.kind === 'gear' && !it.v40) {
        if (it.slot === 'backpack') { p.gold = (p.gold || 0) + 3 * ((it.rarity || 0) + 1); return null; }
        return convert(it);
      }
      return it;
    }).filter(Boolean);
    // Pierwsze mikstury do pasa.
    if (!p._beltFilled) {
      p._beltFilled = 1;
      for (const k of ['hp', 'sta']) {
        const st = p.bag.find(i => i.kind === 'potion' && i.potion === k);
        if (st && p.belt.length < ((p.eq.belt && p.eq.belt.pots) || 0)) { p.belt.push(k); if (--st.qty <= 0) p.bag.splice(p.bag.indexOf(st), 1); }
      }
    }
    return p;
  }
  function fixState(st) {
    if (!st || !st.p) return st;
    fix(st.p);
    if (st.master) fix(st.master, true);
    if (!st.flags) st.flags = {};
    for (const m of Object.values(st.maps || {})) for (const d of (m.drops || [])) if (d.item && d.item.kind === 'gear' && !d.item.v40) d.item = convert(d.item) || d.item;
    return st;
  }
  const _up = upgradeState33;
  upgradeState33 = function (st) { const r = _up(st); fixState(st); return r; };
  const _fresh = freshState;
  freshState = function () {
    const r = _fresh();
    fixState(S);
    return r;
  };
  // Opowieść nadpisuje broń starym obiektem: popraw przy każdym rysowaniu.
  const _render = render;
  render = function (...a) { if (S && S.p) { fix(S.p); if (S.master) fix(S.master, true); } return _render.apply(this, a); };

  window.Items40 = {
    CAT, UNIQ, SETS, AFF, RAR5, RCOL, SLOTS40, SLOTNAME, KINDNAME, STAT, STAT_ORDER, FOOD, POTNAME, POTGAIN, JUKI_SLOTS, JUKI_STACK, BAG_FOOD,
    make, makeUnique, roll, info, setOf, activeSets, eff, factor, missStr, lockedLvl, baseStr, totalsWith,
    beltCap, bagCount, bagFree, addPotion, toBelt, fromBelt, drink,
    horseNear, jukiQty, jukiUsed, bagFoodQty, addFood, eat, moveFood, foodItem,
    canWear, wear, unwear, take, discard, gearLock, dropsHere, reach, fix, fixState,
    onGold: null, onLoot: null
  };
})();
