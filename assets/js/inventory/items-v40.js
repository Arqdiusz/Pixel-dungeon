/* items-v40.js — arsenał, ekwipunek, pas, juki i łup (v40)
 *
 * Dane przedmiotów (bronie, tarcze, hełmy, zbroje, rękawice, buty ze spodniami, talizmany),
 * losowanie (jakość, przydomki, rzadkość), wymagania (poziom = blokada, Siła = −25%
 * bonusów za każdy brakujący punkt), zestawy, przedmioty unikatowe.
 *
 * Model przedmiotu w zapisie:
 *   {kind:'gear', slot, base, name, rarity, stats, lvl, str, q, aff:[...], hands, uniq, look, col, pots, v40:1}
 * S.p.belt — lista mikstur w pasie ('hp' | 'sta' | 'power'), długość ≤ pojemność pasa.
 * S.p.juki — juki przy siodle (16 miejsc), S.p.bag — sakwa (8 miejsc). Stosy jedzenia i mikstur po 5 (v44).
 *
 * Nadpisuje: equipment, parryItems, cap, addBag, pickup, defeat, gear, potion (bez zmian), attack (zasięg włóczni),
 * upgradeState33 (migracja zapisu), freshState (nowy zestaw startowy), completeQuest (nagroda).
 * Interfejs (okna, karty) jest w eq-v40.js.
 */
(() => {
  'use strict';
  const RAR5 = ['Zwykły', 'Niezwykły', 'Rzadki', 'Epicki', 'Legendarny'];
  // Kolory rzadkości z motywu (--rar0…--rar4 w theme.css): odczyt na żywo, więc zmiana motywu działa bez przeładowania.
  const RCOL = [];
  for (let i = 0; i < 5; i++) Object.defineProperty(RCOL, i, { get: () => window.Kolor('--rar' + i), enumerable: true });
  const SLOTS40 = ['weapon', 'left', 'helm', 'armor', 'gloves', 'boots', 'talizman', 'talizman2', 'talizman3'];
  // Talizmany wiszą przy pasie. Pas nie jest rzeczą do noszenia (decyzja Arka 24.12).
  const TALIZMANY = ['talizman', 'talizman2', 'talizman3'];
  const rodzajMiejsca = slot => TALIZMANY.includes(slot) ? 'talizman' : slot;
  // Ile miejsc przy pasie daje poziom torsu: [flaszki, talizmany] (decyzja Arka 24.12). Bez zbroi jak na poziomie 1.
  const PRZY_PASIE = { 1: [2, 1], 2: [3, 2], 3: [3, 3] };
  const poziomRzeczy = it => (it && (it.ulep || (UNIQ[it.uniq] || {}).poziom)) || 1;
  const miejscaPasa = it => { const [flaszki, talizmany] = PRZY_PASIE[Math.min(3, poziomRzeczy(it))]; return { flaszki, talizmany }; };
  // Talizman na miejscu, którego obecna zbroja nie daje, zostaje przy pasie, ale nie działa.
  const czynne = (slot, eq) => TALIZMANY.indexOf(slot) < miejscaPasa(eq.armor).talizmany;
  // Klucz w eq dla rzeczy: talizman idzie na pierwsze wolne czynne miejsce, a gdy wszystkie są zajęte, na pierwsze.
  function miejsce(it, eq = S.p.eq) {
    if (it.slot !== 'talizman') return it.slot;
    return TALIZMANY.find(k => eq[k] === it) || TALIZMANY.find(k => !eq[k] && czynne(k, eq)) || TALIZMANY[0];
  }
  const SLOTNAME = { weapon: 'Broń', left: 'Tarcza', helm: 'Głowa', armor: 'Tors', gloves: 'Rękawice', boots: 'Buty', ring: 'Pierścień', talizman: 'Talizman', talizman2: 'Talizman', talizman3: 'Talizman' };
  const KINDNAME = { weapon: 'Broń', left: 'Tarcza', helm: 'Hełm', armor: 'Zbroja', gloves: 'Rękawice', boots: 'Buty', ring: 'Pierścień', talizman: 'Talizman' };
  const STAT = { hp: 'Życie', sta: 'Stamina', str: 'Siła', kon: 'Koncentracja', regen: 'Regeneracja', parry: 'Parowanie' };
  const STAT_ORDER = ['str', 'kon', 'hp', 'sta', 'regen', 'parry'];

  // [nazwa, rodzaj gram. (m/f/n/p), stopień 0–3, waga, ręce, statystyki, opis, poziom, Siła, dodatki]
  // v92: broń ma własne obrażenia (dodatki.dmg), a Siła dokłada połowę swojej wartości (Items40.ciosBroni). Broń nie dodaje Siły.
  const CAT = {
    weapon: {
      staff: ['Kij podróżny', 'm', 0, 'Lekka', 'jedna ręka', { parry: 3, regen: 1 }, 'Pielgrzymi i wędrowcy. Lepszy do odpierania ciosów niż do bicia.', 1, 0, { dmg: [2, 4] }],
      dagger: ['Puginał', 'm', 0, 'Lekka', 'jedna ręka', { parry: 2, sta: 2 }, 'Krótki i poręczny, mało męczy.', 1, 3, { dmg: [3, 4] }],
      club: ['Pałka', 'f', 0, 'Średnia', 'jedna ręka', {}, 'Okuty kawał drewna, ulubiona broń zbójców.', 1, 4, { dmg: [3, 6] }],
      hatchet: ['Siekiera', 'f', 1, 'Średnia', 'jedna ręka', { regen: -1 }, 'Drwalska, mocno bije, szybko męczy.', 2, 4, { dmg: [3, 7] }],
      short: ['Krótki miecz', 'm', 1, 'Lekka', 'jedna ręka', { parry: 2 }, 'Wygodna broń dla początkującego rycerza.', 2, 4, { dmg: [3, 5] }],
      sword: ['Miecz rycerski', 'm', 2, 'Średnia', 'jedna ręka', { parry: 3 }, 'Wyważony, dobry do wszystkiego.', 3, 5, { dmg: [4, 7] }],
      spear: ['Włócznia', 'f', 2, 'Średnia', 'jedna ręka, zasięg 2 pola', { parry: 2, regen: -1 }, 'Pieszo sięgasz wroga dwa pola dalej, zwykłym i mocnym ciosem.', 3, 5, { dmg: [3, 5] }],
      mace: ['Buzdygan', 'm', 2, 'Ciężka', 'jedna ręka', { parry: 1, regen: -1 }, 'Żelazna głowa z piórami, łamie zbroje.', 4, 6, { dmg: [5, 8] }],
      axe: ['Topór bojowy', 'm', 3, 'Ciężka', 'jedna ręka', { regen: -1, hp: 2 }, 'Szeroki łuk ostrza, kolec z drugiej strony.', 5, 7, { dmg: [5, 9] }],
      hammer: ['Młot bojowy', 'm', 3, 'Ciężka', 'jedna ręka', { sta: -2 }, 'Rozbija hełmy, męczy ramię.', 6, 8, { dmg: [6, 10] }],
      great: ['Miecz dwuręczny', 'm', 3, 'Ciężka', 'dwie ręce', { parry: 2, sta: -3 }, 'Zajmuje obie ręce, tarczy nie założysz.', 6, 8, { hands: 2, dmg: [7, 12] }]
    },
    left: {
      buckler: ['Puklerz', 'm', 0, 'Lekka', '', { parry: 3, regen: 1 }, 'Mała okrągła tarczka, nie spowalnia.', 1, 0],
      round: ['Tarcza okrągła', 'f', 1, 'Średnia', '', { parry: 5, hp: 2 }, 'Drewniana, obita żelazem.', 2, 4],
      kite: ['Tarcza wędrowna', 'f', 2, 'Ciężka', '', { parry: 6, hp: 4, regen: -1 }, 'Długa, osłania nogi.', 3, 5],
      heater: ['Tarcza herbowa', 'f', 3, 'Ciężka', '', { parry: 8, hp: 6 }, 'Z herbem rodu. Giermek ma swoje barwy.', 5, 6]
    },
    helm: {
      hood: ['Kaptur', 'm', 0, 'Lekka', '', { sta: 2 }, 'Ciepły, wełniany.', 1, 0],
      cap: ['Kołpak filcowy', 'm', 0, 'Lekka', '', { hp: 2 }, 'Miękki, trochę chroni głowę.', 1, 0],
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
    gloves: {
      work: ['Rękawice bez palców', 'p', 0, 'Lekka', '', { sta: 1, parry: 1 }, 'Robocza skóra, obcięta przy palcach. Dłoń nie ślizga się na rękojeści.', 1, 0]
    },
    boots: {
      lapcie: ['Łapcie', 'p', 0, 'Lekka', '', { sta: 1 }, 'Plecione z łyka. Dla tych, których nie stać na skórę.', 1, 0],
      shoes: ['Trzewiki skórzane', 'p', 0, 'Lekka', '', { sta: 2 }, 'Zwykłe, trwałe.', 1, 0],
      boots: ['Buty z cholewą', 'p', 1, 'Średnia', '', { sta: 2, hp: 2 }, 'Wysokie, chronią łydki przed błotem.', 2, 4],
      riding: ['Buty jeździeckie', 'p', 2, 'Średnia', '', { sta: 4 }, 'Z wywiniętą cholewą, do jazdy na Chabrze i długich marszów.', 3, 5],
      fur: ['Buty podbite futrem', 'p', 2, 'Średnia', '', { regen: 1, hp: 3 }, 'Ciepłe, zimą nie do przecenienia.', 3, 4],
      steel: ['Trzewiki żelazne', 'p', 3, 'Ciężka', '', { hp: 6, regen: -1 }, 'Okute stalą, z ochroną stopy.', 6, 7]
    },
    /* ODŁOŻONE (decyzja Arka 24.12): pierścienia na razie nie ma w grze, koncepcja może wrócić, może też dojść naszyjnik.
     * Oba mają dawać wzmocnienia mechanik gry (których, do ustalenia z Arkiem).
     * Powrót: klucz 'ring' (albo 'naszyjnik') do SLOTS40, ramka w pokazPas (mikstury-v53.js), szansa na łup po pokonanych wrogach niżej
     * i wyłączenie zamiany na monety w bezPasa. Dane poniżej zostają jako punkt wyjścia. */
    ring: {
      copper: ['Miedziany pierścień', 'm', 0, 'Lekka', '', { regen: 1 }, 'Prosta obrączka, ciepła w dłoni.', 1, 0],
      amber: ['Pierścień z bursztynem', 'm', 1, 'Lekka', '', { sta: 3 }, 'Bursztyn znad morza, w środku uwięziona mucha.', 2, 0],
      sapphire: ['Sygnet z szafirem', 'm', 2, 'Lekka', '', { parry: 3, hp: 2 }, 'Szafir w srebrze. Ręka sama wie, kiedy się zasłonić.', 3, 0],
      gold: ['Złoty sygnet', 'm', 3, 'Lekka', '', { str: 2, hp: 3 }, 'Ciężki, z wyrytym gryfem.', 5, 0]
    }
  };
  // Unikaty: zawsze Legendarne, bez losowania.
  const UNIQ = {
    maul: { slot: 'weapon', draw: 'maul', name: 'Maul Brunona', weight: 'Ciężka', hands: 2, stats: { hp: 5, sta: -4 }, dmg: [9, 15], lvl: 7, str: 9, src: 'Brunon Żelazny',
      desc: 'Ogromny maul z czarnego żelaza. Wygląda, jakby dźwigał go ktoś, kto nigdy nie nauczył się zwalniać.' },
    sword_d: { slot: 'weapon', draw: 'sword_d', name: 'Miecz Pana Dobromira', weight: 'Średnia', stats: { parry: 5, sta: 3 }, dmg: [6, 10], lvl: 5, str: 7, src: 'Pan Dobromir, zadanie',
      desc: 'Długi miecz starego rycerza: prosty jelec, okrągła głowica, rękojeść owinięta skórą.' },
    mace_g: { slot: 'weapon', draw: 'mace_g', name: 'Buzdygan Proboszcza', weight: 'Ciężka', stats: { hp: 8, regen: 2 }, dmg: [5, 9], lvl: 4, str: 6, src: 'Ksiądz Mateusz, zadanie',
      desc: 'Poświęcony złoty buzdygan z krzyżem. Ksiądz Mateusz nie bije nim ludzi, chyba że bardzo trzeba.' },
    shield_d: { slot: 'left', draw: 'heater', name: 'Tarcza Rodu Dobromira', weight: 'Ciężka', stats: { parry: 10, hp: 8 }, lvl: 5, str: 6, src: 'Pan Dobromir, zadanie', look: 'dobromir',
      desc: 'Błękitna tarcza ze złotym polem. Herb rodu, który kiedyś strzegł tej krainy.' },
    alpha: { slot: 'armor', draw: 'leather', name: 'Kaftan z Basiora', weight: 'Średnia', stats: { hp: 9, sta: 4, regen: 1 }, lvl: 4, poziom: 2, str: 5, src: 'Bartosz, z futra Basiora', col: '#8f9189',
      desc: 'Uszyty z futra szefa watahy. Lekki, ciepły i trzyma cios. Pachnie lasem i niepokojem.' },
    kiel78: { slot: 'talizman', draw: 'kiel', name: 'Kieł Basiora na rzemieniu', weight: 'Lekka', stats: { str: 1, sta: 4, regen: 1 }, lvl: 3, str: 0, src: 'Bartosz, z kła Basiora',
      desc: 'Kieł szefa watahy na skórzanym rzemieniu. Ręka od razu mocniej ściska broń.' },
    gonca: { slot: 'boots', draw: 'gonca', name: 'Trzewiki Gońca', weight: 'Lekka', stats: { sta: 8, regen: 3 }, lvl: 3, str: 4, src: 'Kupiec Wojciech, za naprawę wozu',
      desc: 'Czerwone, ze złotymi mankietami. Podobno nosił je goniec, który nigdy się nie spóźnił.' }
  };
  // Zestawy: części to pary slot:podstawa.
  const SETS = [
    { id: 'wedrowiec', name: 'Strój wędrowca', parts: { helm: 'hood', armor: 'tunic', weapon: 'staff', boots: 'boots' }, b2: { regen: 1 }, b4: { sta: 3, parry: 3 } },
    { id: 'zboj', name: 'Zbójnicki ekwipunek', parts: { helm: 'cap', armor: 'leather', gloves: 'work', weapon: 'club', left: 'round', boots: 'boots' }, b2: { str: 1 }, b4: { str: 3, regen: -1 } },
    { id: 'straz', name: 'Straż Dobromira', parts: { helm: 'nasal', armor: 'mail', weapon: 'sword', left: 'heater', boots: 'riding' }, b2: { hp: 4 }, b4: { hp: 10, parry: 5 } },
    { id: 'zakon', name: 'Rycerz zakonny', parts: { helm: 'great', armor: 'plate', weapon: 'great', boots: 'steel' }, b2: { hp: 4 }, b4: { hp: 12, str: 2 } }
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
    const bron = slot === 'weapon';
    const prim = Object.keys(s)[0];
    // v92: u broni jakość i przydomek „Dzika” zmieniają obrażenia, nie cechy (dmgZRzutu).
    if (prim && q && !bron) stats[prim] = Math.max(1, stats[prim] + q * (prim === 'hp' ? 2 : 1));
    for (const a of aff) { const k = AFF.find(x => x[0] === a)[1]; if (bron && k === 'str') continue; stats[k] = (stats[k] || 0) + (t >= 2 ? 2 : 1); }
    const adj = q === -1 ? ADJ.worn : q === 1 ? ADJ.good : q === 2 ? ADJ.master : null;
    let name = o.name || (adj ? adj[GI[g]] + ' ' + lower1(n) : n);
    if (!o.name && aff.length) name += ' ' + aff.join(' i ');
    // Legendarne są tylko unikaty: losowe przedmioty kończą się na Epickim.
    const rarity = o.rarity ?? Math.max(0, Math.min(3, t + aff.length + (q === 2 ? 1 : 0) - (q === -1 && t > 0 ? 1 : 0)));
    const it = { kind: 'gear', slot, base, name, rarity, tier: t, stats, lvl: o.lvl ?? lvl, str: o.str ?? str, q, aff, weight: w, v40: 1 };
    if (extra.hands || /dwie ręce/.test(hands)) it.hands = 2;
    if (extra.pots) it.pots = extra.pots;
    if (bron) it.dmg = o.dmg || dmgZRzutu(it);
    if (o.desc) it.desc = o.desc;
    return it;
  }
  function makeUnique(id) {
    const u = UNIQ[id]; if (!u) return null;
    const it = { kind: 'gear', slot: u.slot, base: u.draw, uniq: id, name: u.name, rarity: 4, tier: 4, stats: { ...u.stats }, lvl: u.lvl, str: u.str, q: 0, aff: [], weight: u.weight, v40: 1 };
    if (u.hands) it.hands = 2;
    if (u.dmg) it.dmg = [...u.dmg];
    if (u.look) it.look = u.look;
    if (u.col) it.col = u.col;
    return it;
  }
  /* ── Obrażenia broni (v92) ─────────────────────────────────────
   * it.dmg = [od, do] zapisane przy przedmiocie: podstawa z CAT/UNIQ, jakość (−1/+1/+2), „Dzika” (+1, od stopnia 2: +2)
   * i poziom 2 od Gniewosza (+1). Cudzy sprzęt i brak Siły zmniejszają je w chwili ciosu (factor), jak inne premie.
   * Cios = obrażenia broni + połowa Siły (w dół). Bez broni pięść 1–2. */
  const PIESC = [1, 2], TRENINGOWY = [2, 4];
  function dmgZRzutu(it) {
    const u = it.uniq && UNIQ[it.uniq], d = (u && u.dmg) || (it.name === 'Miecz treningowy' ? TRENINGOWY : (((CAT.weapon[it.base] || [])[9]) || {}).dmg) || PIESC;
    const t = it.tier || 0, plus = (it.q || 0) + (it.aff || []).filter(a => a === 'Dzika').length * (t >= 2 ? 2 : 1) + (it.ulep >= 2 ? 1 : 0);
    return [Math.max(1, d[0] + plus), Math.max(1, d[1] + plus)];
  }
  function dmgBroni(it, a = S.p) {
    if (!it || it.slot !== 'weapon') return null;
    const d = it.dmg || dmgZRzutu(it), f = a === S.p ? factor(it, a) : 1;
    return f === 1 ? [...d] : d.map(v => Math.max(1, Math.round(v * f)));
  }
  // Zwykły cios postaci [od, do]: broń + ½ Siły.
  function ciosBroni(a = hero()) {
    const w = a.eq && a.eq.weapon, d = dmgBroni(w, a) || PIESC, s = Math.floor(total('str', a) / 2);
    return [d[0] + s, d[1] + s];
  }
  // Zapis sprzed v92: broń dodawała Siłę. Zdejmujemy ją i dopisujemy obrażenia (wszędzie, gdzie leży broń).
  function bezSilyBroni(o, ile = 0) {
    if (!o || typeof o !== 'object' || ile > 8) return;
    if (Array.isArray(o)) { for (const x of o) bezSilyBroni(x, ile + 1); return; }
    if (o.kind === 'gear' && o.slot === 'weapon') {
      if (o.stats && 'str' in o.stats) delete o.stats.str;
      if (!o.dmg) o.dmg = dmgZRzutu(o);
      return;
    }
    for (const v of Object.values(o)) if (v && typeof v === 'object') bezSilyBroni(v, ile + 1);
  }
  // Losowanie: pula 'slot:podstawa', limit stopnia zależny od poziomu wroga.
  function roll(pool, tierMax = 3) {
    let list = pool.map(k => k.split(':')).filter(([s, b]) => CAT[s] && CAT[s][b] && CAT[s][b][2] <= tierMax);
    if (!list.length) list = pool.map(k => k.split(':')).filter(([s, b]) => CAT[s] && CAT[s][b]);
    const [slot, base] = pick(list);
    const simple = slot === 'ring';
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
    const bron = it.slot === 'weapon';
    if (it.q) parts.push(bron ? QUAL[String(it.q)].replace('głównej cechy', 'obrażeń') : QUAL[String(it.q)]);
    if (it.aff && it.aff.length) parts.push('Przydomki: ' + it.aff.map(a => { const k = AFF.find(x => x[0] === a)[1]; return a + ' (' + (bron && k === 'str' ? 'obrażenia' : STAT[k]) + ')'; }).join(', '));
    return { desc: it.desc || d[6], weight: d[3], hands: d[4], base: d[0], tier: d[2], roll: parts.join('. ') };
  }
  const setOf = it => it && it.kind === 'gear' && !it.uniq ? SETS.filter(s => s.parts[it.slot] === it.base) : [];

  /* ── Wymagania i statystyki ─────────────────────────────────────── */
  const sum2 = l => l.reduce((a, b) => a + b.value, 0);
  const baseStr = (a = S.p) => (a.base.str || 0) + sum2(effects('str', a));
  const lockedLvl = (it, a = S.p) => (it.lvl || 1) > (a.level || 1);
  const missStr = (it, a = S.p) => Math.max(0, (it.str || 0) - baseStr(a));
  // v60.8: cudzy sprzęt (łup po zbirach, design/OREZ.md 1.4) działa o 20% słabiej, dopóki rzemieślnik go nie dopasuje.
  const factor = (it, a = S.p) => Math.max(0, 1 - .25 * missStr(it, a)) * (it && it.cudzy ? 0.8 : 1);
  function eff(it, a = S.p) {
    const f = a === S.p ? factor(it, a) : 1, out = {};
    for (const [k, v] of Object.entries(it.stats || {})) out[k] = v > 0 ? Math.max(it.cudzy ? 1 : 0, Math.floor(v * f)) : v;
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
    for (const [slot, it] of Object.entries(a.eq || {})) {
      if (!it || !it.stats || !czynne(slot, a.eq)) continue;
      const v = (a === S.p ? eff(it, a) : it.stats)[k];
      if (v) list.push({ name: it.name, value: v });
    }
    if (a === S.p) for (const s of activeSets(a)) if (s.bonus[k]) list.push({ name: s.name + ' (' + s.n + ' części)', value: s.bonus[k] });
    return list;
  };
  parryItems = function (a = hero()) { return equipment('parry', a); };
  cap = function () { return BAG_SLOTS; };
  // Statystyki bohatera, gdyby założył dany przedmiot (porównanie).
  function totalsWith(it) {
    const p = S.p, saved = p.eq, keys = ['hp', 'sta', 'str', 'kon', 'regen'];
    const before = {}, after = {};
    for (const k of keys) before[k] = total(k, p);
    before.parry = parryChance(p);
    if (it) {
      const eq = { ...saved, [miejsce(it, saved)]: it };
      if (it.hands === 2) delete eq.left;
      if (it.slot === 'left' && eq.weapon && eq.weapon.hands === 2) delete eq.weapon;
      p.eq = eq;
    }
    try { for (const k of keys) after[k] = total(k, p); after.parry = parryChance(p); } finally { p.eq = saved; }
    return { before, after };
  }

  /* ── Sakwa, juki i pas (v44) ───────────────────────────────────
   * Sakwa i juki to listy przedmiotów. Każdy przedmiot zajmuje slot, jedzenie i mikstury
   * leżą w stosach po 5. Juki (16 miejsc) mieszczą wszystko, co sakwa, także broń.
   * Dostęp do juk: poza walką, gdy Chaber jest obok, albo z siodła. W walce tylko konno, za turę.
   * Pas: łyk w walce nie kosztuje tury. Sakwa w walce: każda akcja kosztuje turę. */
  const POTNAME = { hp: 'Mikstura życia', sta: 'Mikstura staminy', power: 'Mikstura mocy' };
  const POTGAIN = { hp: 16, sta: 18, power: 12 };
  const BAG_SLOTS = 8, STACK = 5;
  const jukiMiejsc = () => Konie.cechy().juki; // v81: zależy od rodzaju konia
  const beltCap = () => 0; // flaszki przy pasie mają własny stan: mikstury-v53.js
  const jukiList = () => (S.p.juki || (S.p.juki = []));
  const used = list => list.filter(i => i && i.kind !== 'quest').length;
  const bagCount = () => used(S.p.bag);
  const bagFree = () => cap() - bagCount();
  const jukiUsed = () => used(jukiList());
  const jukiFree = () => jukiMiejsc() - jukiUsed();
  const stackable = i => !!i && (i.kind === 'food' || i.kind === 'potion' || i.kind === 'mat');
  const sameStack = (a, b) => a.kind === b.kind && (a.kind === 'food' ? a.food === b.food : a.kind === 'mat' ? a.mat === b.mat : a.potion === b.potion);
  const listOf = w => w === 'juki' ? jukiList() : S.p.bag;
  const capOf = w => w === 'juki' ? jukiMiejsc() : cap();
  const whereIs = it => S.p.bag.includes(it) ? 'bag' : jukiList().includes(it) ? 'juki' : '';
  // Ile sztuk przedmiotu zmieści się w sakwie albo jukach.
  function room(where, it, qty = (it.qty || 1)) {
    const list = listOf(where);
    if (!stackable(it)) return used(list) < capOf(where) ? 1 : 0;
    let n = Math.max(0, capOf(where) - used(list)) * STACK;
    for (const st of list) if (st !== it && stackable(st) && sameStack(st, it)) n += Math.max(0, STACK - st.qty);
    return Math.min(qty, n);
  }
  // Wkłada (kopię) przedmiotu: najpierw dopełnia stosy, potem zajmuje wolne sloty. Zwraca liczbę sztuk.
  function put(where, it, qty = (it.qty || 1)) {
    const list = listOf(where);
    if (!stackable(it)) { if (used(list) >= capOf(where)) return 0; list.push(it); return 1; }
    let left = qty;
    for (const st of list) { if (left <= 0) break; if (st !== it && stackable(st) && sameStack(st, it) && st.qty < STACK) { const k = Math.min(left, STACK - st.qty); st.qty += k; left -= k; } }
    while (left > 0 && used(list) < capOf(where)) { const k = Math.min(left, STACK); list.push({ ...it, qty: k }); left -= k; }
    return qty - left;
  }
  function horseNear() {
    // v81: w prologu zapasy wiezie juczny koń giermka, który idzie tuż za Dobromirem, więc juki są zawsze pod ręką.
    if (asMaster()) return true;
    const a = S.p, h = a.horse;
    if (a.mounted) return true;
    return !!h && h.map === S.map && Math.max(Math.abs(h.x - a.x), Math.abs(h.y - a.y)) <= 3;
  }
  function jukiAccess() {
    if (fighting()) return mounted() ? '' : 'W walce pieszo sięgasz tylko do sakwy. Do juk sięgniesz z siodła.';
    return horseNear() ? '' : 'Chabra nie ma obok. Juki są przy siodle.';
  }
  // Akcja z sakwy lub juk w walce kosztuje turę; poza walką jest darmowa.
  function inTurn(fn) {
    if (!fighting()) { const r = fn(); if (!r) { save(); render(); } return r; }
    if (!active() || busy || tutorialLock()) return 'Teraz nie możesz.';
    const had = pending; begin();
    const a = hero(), before = snapshot();
    const r = fn();
    if (r) { if (!had) pending = null; return r; }
    a.counter = false;
    record({ kind: 'rest', from: { x: a.x, y: a.y }, targets: [{ x: a.x, y: a.y }], value: 0 }, before);
    if ($('dialog').open) closeDialog();
    enemyPhase();
    return '';
  }
  function stackPotion(k, qty) {
    const p = potion(k, qty);
    if (room('bag', p, qty) < qty) return false;
    put('bag', p, qty); return true;
  }
  // Mikstura trafia najpierw w wolne miejsce w pasie, potem do sakwy, potem do juk.
  function addPotion(k, qty = 1) {
    let left = qty;
    while (left > 0 && S.p.belt.length < beltCap()) { S.p.belt.push(k); left--; }
    for (const w of ['bag', 'juki']) {
      if (left <= 0) break;
      if (w === 'juki' && (!horseNear() || fighting())) continue;
      const n = room(w, potion(k, left), left); if (n) left -= put(w, potion(k, n), n);
    }
    return qty - left;
  }
  function toBelt(n, src = 'bag') {
    if (fighting()) return 'Pas napełnisz poza walką.';
    if (src === 'juki') { const w = jukiAccess(); if (w) return w; }
    const list = listOf(src), i = list[n];
    if (!i || i.kind !== 'potion') return 'Tylko mikstury.';
    if (S.p.belt.length >= beltCap()) return 'Pas jest pełny.';
    S.p.belt.push(i.potion); if (--i.qty <= 0) list.splice(n, 1);
    save(); return '';
  }
  function fromBelt(j) {
    if (fighting()) return 'Pas opróżnisz poza walką.';
    const k = S.p.belt[j]; if (!k) return '';
    if (!stackPotion(k, 1)) return 'Sakwa jest pełna.';
    S.p.belt.splice(j, 1); save(); return '';
  }
  // Wypicie: z pasa za darmo (także w walce), z sakwy lub juk w walce za turę.
  function drink(src, j) {
    if (!active() || busy || tutorialLock()) return 'Teraz nie możesz.';
    const a = hero(), list = src === 'juki' ? jukiList() : S.p.bag;
    const k = src === 'belt' ? S.p.belt[j] : (list[j] && list[j].potion);
    if (!k) return 'Brak mikstury.';
    if (src === 'juki') { const w = jukiAccess(); if (w) return w; }
    if (a[k] >= total(k, a)) return 'Zasób pełny, mikstura zostaje.';
    const fight = fighting(), free = src === 'belt';
    if (fight && !free) begin();
    const before = snapshot(), old = a[k];
    a[k] = Math.min(total(k, a), a[k] + POTGAIN[k]);
    const gain = a[k] - old;
    if (src === 'belt') S.p.belt.splice(j, 1);
    else { const it = list[j]; if (--it.qty <= 0) list.splice(j, 1); }
    if (fight && !free) a.counter = false;
    log(POTNAME[k] + ': +' + gain + '.' + (fight ? free ? ' Łyk z pasa nie kosztuje tury.' : ' Sięgnięcie do ' + (src === 'juki' ? 'juk' : 'sakwy') + ' zajęło turę.' : ''), 'heal');
    record({ kind: 'potion', from: { x: a.x, y: a.y }, targets: [{ x: a.x, y: a.y }], value: gain, resource: k }, before);
    if ($('dialog').open) closeDialog();
    if (fight && !free) enemyPhase(); else { save(); playTimeline(render); }
    return '';
  }

  /* ── Jedzenie w sakwie i jukach ─────────────────────────────────── */
  const FOOD = {
    ration: ['Porcja prowiantu', 'Stary prowiant. Zjesz go jak pieczone mięso.'],
    fruit: ['Owoce', 'Surowe. Przekąska (10% życia, najwyżej do połowy) albo kompot w obozie.'],
    veggie: ['Warzywa', 'Surowe. Przekąska (10% życia, najwyżej do połowy) albo składnik gulaszu, rosołu i zupy grzybowej.'],
    meat: ['Mięso', 'Surowe. W obozie upieczesz je na drogę albo ugotujesz gulasz lub rosół.'],
    mushroom: ['Grzyby', 'Surowe. W obozie zupa albo suszenie. Czasem trafi się trujak.'],
    roast: ['Pieczone mięso', 'Na drogę: odnawia 25% życia, +1 Siły przez 12 godzin.'],
    dshroom: ['Suszone grzyby', 'Na drogę: odnawia 25% życia, +10% maks. staminy przez 12 godzin.'],
    dfruit: ['Suszone owoce', 'Stara porcja. Przy wczytaniu zapisu zamienia się w owoce.']
  };
  const foodItem = (k, qty = 1) => ({ kind: 'food', food: k, name: FOOD[k][0], qty, rarity: 0 });
  const foodIn = (w, k) => listOf(w).filter(i => i.kind === 'food' && i.food === k).reduce((n, i) => n + i.qty, 0);
  const jukiQty = k => foodIn('juki', k);
  // Dostępne teraz (juki tylko z Chabrem obok) albo wszystkie (all).
  const countFood = (k, all) => foodIn('bag', k) + (all || horseNear() ? foodIn('juki', k) : 0);
  // Jedzenie trafia do juk (gdy Chaber obok), reszta do sakwy. Zwraca liczbę sztuk.
  function addFood(k, qty = 1, prefer) {
    const it = foodItem(k, qty); let left = qty;
    const order = prefer === 'bag' || !horseNear() || fighting() ? ['bag'] : ['juki', 'bag'];
    for (const w of order) { if (left <= 0) break; const n = room(w, it, left); if (n) left -= put(w, it, n); }
    return qty - left;
  }
  // Zabiera n sztuk jedzenia: najpierw z juk (gdy dostępne), potem z sakwy.
  function takeFood(k, n) {
    let left = n;
    for (const w of horseNear() ? ['juki', 'bag'] : ['bag']) {
      const list = listOf(w);
      for (let i = list.length - 1; i >= 0 && left > 0; i--) {
        const it = list[i]; if (it.kind !== 'food' || it.food !== k) continue;
        const q = Math.min(left, it.qty); it.qty -= q; left -= q; if (it.qty <= 0) list.splice(i, 1);
      }
    }
    return n - left;
  }
  /* ── Materiały do ulepszeń (v66, design/MISJE-WSI.md sekcja 2) ──── */
  const MAT = {
    plotno: ['Płótno', 'Na podszewki, tuniki i owijki. Daje je rozebrane ubranie po zbójach, sprzedaje je Anna.'],
    skora: ['Skóra', 'Na rękojeści, obicia i buty. Z wilków, niedźwiedzia i polowań, sprzedaje ją Bartosz.'],
    zelazo: ['Żelazo', 'Na ostrza, groty i okucia. Gniewosz odzyska je z broni i hełmów po zbójach.'],
    mosiadz: ['Mosiądz', 'Na klamry i ozdobne okucia. Rzadki: czasem mają go zbóje, wozi go też Kupiec Wojciech.'],
    stal: ['Stal', 'Na najlepsze ostrza. W Brzezinie prawie jej nie ma.']
  };
  const matItem = (k, qty = 1) => ({ kind: 'mat', mat: k, name: MAT[k][0], qty, rarity: 0, desc: MAT[k][1] });
  // Ile sztuk masz w sakwie i jukach razem. Rzemieślnik bierze z obu, także gdy Chaber stoi dalej.
  const countMat = (k, p = S.p) => [...(p.bag || []), ...(p.juki || [])].reduce((n, i) => n + (i && i.kind === 'mat' && i.mat === k ? i.qty : 0), 0);
  // Wkłada materiał do juk (gdy Chaber obok) i sakwy, nadmiar zostawia na ziemi. Zwraca liczbę zabranych sztuk.
  function addMat(k, qty = 1, naZiemie = true) {
    const it = matItem(k, qty); let left = qty;
    for (const w of horseNear() && !fighting() ? ['juki', 'bag'] : ['bag']) { const n = left > 0 ? room(w, it, left) : 0; if (n) left -= put(w, it, n); }
    if (left && naZiemie) { map().drops.push({ x: hero().x, y: hero().y, item: matItem(k, left) }); log(MAT[k][0] + ' ×' + left + ' nie mieści się i zostaje na ziemi.', 'miss'); }
    return qty - left;
  }
  function takeMat(k, n) {
    let left = n;
    for (const list of [jukiList(), S.p.bag]) for (let i = list.length - 1; i >= 0 && left > 0; i--) {
      const it = list[i]; if (!it || it.kind !== 'mat' || it.mat !== k) continue;
      const q = Math.min(left, it.qty); it.qty -= q; left -= q; if (it.qty <= 0) list.splice(i, 1);
    }
    return n - left;
  }
  function eat(src, idx) {
    if (fighting()) return 'Nie w trakcie walki.';
    if (src === 'juki') { const w = jukiAccess(); if (w) return w; }
    const list = listOf(src), it = list[idx];
    if (!it || it.kind !== 'food') return 'Pusto.';
    const M = window.Meals44; if (!M) return 'Teraz nie możesz.';
    const why = M.canEat(it.food); if (why) return why;
    const k = it.food;
    if (--it.qty <= 0) list.splice(idx, 1);
    M.eatFood(k); save(); render(); return '';
  }
  // Przełożenie całego stosu albo przedmiotu między sakwą a jukami.
  function moveItem(from, idx, to) {
    const src = listOf(from), it = src[idx];
    if (!it || it.kind === 'quest') return 'Pusto.';
    const w = jukiAccess(); if (w) return w;
    if (fighting() && to === 'juki') return 'W walce nie odkładasz do juk.';
    const n = room(to, it);
    if (!n) return to === 'juki' ? 'Juki są pełne.' : 'Sakwa jest pełna.';
    return inTurn(() => {
      if (stackable(it)) { put(to, it, n); it.qty -= n; if (it.qty <= 0) src.splice(src.indexOf(it), 1); }
      else { src.splice(src.indexOf(it), 1); listOf(to).push(it); }
      if (fighting()) log('Wyjmujesz z juk: ' + it.name + '. To zajęło turę.', 'miss');
      return '';
    });
  }

  /* ── Zakładanie, zdejmowanie, wyrzucanie ──────────────────────── */
  // W walce zmienisz tylko broń (za turę). Bez slotu: blokada w walce (np. worek z łupem).
  const gearLock = slot => asMaster() ? 'Ekwipunek giermka zmienisz, gdy poprowadzisz giermka.' : busy ? 'Poczekaj.' : fighting() && slot !== 'weapon' ? (slot ? 'W walce zmienisz tylko broń.' : 'Strój zmienisz poza walką.') : '';
  // Sprawdza, czy można założyć i czy zdjęte rzeczy się zmieszczą. src: 'bag' | 'juki' | 'drop'.
  function canWear(it, src) {
    const lk = gearLock(it.slot); if (lk) return lk;
    if (lockedLvl(it)) return 'Wymaga poziomu ' + it.lvl + '.';
    if (src === 'juki') { const w = jukiAccess(); if (w) return w; }
    if (src === 'drop' && fighting()) return 'Łup weźmiesz po walce.';
    const eq = S.p.eq, back = [];
    const m = miejsce(it, eq);
    if (eq[m]) back.push(eq[m]);
    if (it.hands === 2 && eq.left) back.push(eq.left);
    if (it.slot === 'left' && eq.weapon && eq.weapon.hands === 2) back.push(eq.weapon);
    const dest = src === 'juki' ? 'juki' : 'bag';
    const need = back.length - (src === dest ? 1 : 0);
    if (need > (dest === 'juki' ? jukiFree() : bagFree())) return 'Zwolnij miejsce w ' + (dest === 'juki' ? 'jukach' : 'sakwie') + ' (' + need + ').';
    return '';
  }
  function wear(it, src, drop) {
    const why = canWear(it, src); if (why) return why;
    const dest = src === 'juki' ? 'juki' : 'bag';
    return inTurn(() => {
      const eq = S.p.eq, back = [], m = miejsce(it, eq), old = eq[m];
      if (src === 'bag' || src === 'juki') { const l = listOf(src); l.splice(l.indexOf(it), 1); }
      else if (drop) map().drops.splice(map().drops.indexOf(drop), 1);
      if (old) back.push(old);
      if (it.hands === 2 && eq.left) { back.push(eq.left); delete eq.left; }
      if (it.slot === 'left' && eq.weapon && eq.weapon.hands === 2) { back.push(eq.weapon); delete eq.weapon; }
      eq[m] = it;
      for (const b of back) listOf(dest).push(b);
      clamp(S.p); Chars39Cache();
      if (fighting()) log('Zmiana broni: ' + it.name + (old ? ' zamiast: ' + old.name : '') + '. To zajęło turę.', 'miss');
      return '';
    });
  }
  function unwear(slot) {
    if (fighting()) return 'W walce nie zdejmujesz ekwipunku. Broń zmienisz, zakładając inną.';
    const lk = gearLock(slot); if (lk) return lk;
    const it = S.p.eq[slot]; if (!it) return '';
    if (bagFree() <= 0) return 'Sakwa jest pełna.';
    delete S.p.eq[slot]; S.p.bag.push(it);
    clamp(S.p); Chars39Cache(); save(); render(); return '';
  }
  function take(drop) {
    const i = drop.item, q = i.qty || 1;
    if (i.kind === 'potion') { const n = Items40.addPotion(i.potion, q); if (!n) return 'Brak miejsca.'; if (n < q) { i.qty -= n; save(); return 'Zmieściło się ' + n + '.'; } }
    else if (i.kind === 'food') { const n = addFood(i.food, q); if (!n) return horseNear() ? 'Brak miejsca w jukach i sakwie.' : 'Sakwa jest pełna, a juki są przy Chabrze.'; if (n < q) { i.qty -= n; save(); return 'Zmieściło się ' + n + '.'; } }
    else if (i.kind === 'mat') { const n = addMat(i.mat, q, false); if (!n) return 'Brak miejsca.'; if (n < q) { i.qty -= n; save(); return 'Zmieściło się ' + n + '.'; } }
    else if (i.kind === 'gold') S.p.gold += i.qty;
    else if (i.kind === 'quest') S.p.bag.push(i);
    else if (bagFree() > 0) S.p.bag.push(i);
    else if (horseNear() && !fighting() && jukiFree() > 0) { jukiList().push(i); log(i.name + ': sakwa pełna, chowasz do juk.'); }
    else return 'Sakwa jest pełna.' + (horseNear() ? ' Juki też.' : '');
    map().drops.splice(map().drops.indexOf(drop), 1);
    log('Zabrano: ' + i.name + (q > 1 ? ' ×' + q : '') + '.');
    save(); return '';
  }
  function discard(it) {
    if (it.kind === 'quest') return 'Przedmiotów fabularnych nie wyrzucisz.';
    const w = whereIs(it); if (!w) return '';
    if (w === 'juki') { const why = jukiAccess(); if (why) return why; }
    if (fighting()) return 'Wyrzucisz po walce.';
    const list = listOf(w); list.splice(list.indexOf(it), 1);
    map().drops.push({ x: hero().x, y: hero().y, item: it, dropped: true });
    log('Zostawiasz na ziemi: ' + it.name + '.'); save(); return '';
  }
  // Zapis sprzed v44: porcje i surowce z S.survival do juk, porcje → pieczone mięso, nadmiar sakwy do juk.
  function migrateJuki(st) {
    const p = st.p; p.juki = [];
    const sv = st.survival || {};
    const add = (k, n) => { for (let left = n || 0; left > 0; left -= STACK) p.juki.push(foodItem(k, Math.min(STACK, left))); };
    add('roast', sv.food);
    for (const k of ['fruit', 'veggie', 'meat', 'mushroom']) add(k, (sv.raw || {})[k]);
    sv.food = 0; sv.raw = {};
    for (const it of p.bag) if (it.kind === 'food' && (it.food === 'ration' || !FOOD[it.food])) { it.food = 'roast'; it.name = FOOD.roast[0]; }
    const extra = p.bag.filter(i => i.kind !== 'quest');
    while (extra.length > BAG_SLOTS) { const it = extra.pop(); p.bag.splice(p.bag.indexOf(it), 1); p.juki.push(it); }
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
    if (i.kind === 'potion') { const n = Items40.addPotion(i.potion, i.qty || 1); if (n < (i.qty || 1)) map().drops.push({ x: hero().x, y: hero().y, item: potion(i.potion, (i.qty || 1) - n) }); return; }
    if (i.kind === 'food') { const n = addFood(i.food, i.qty || 1); if (n < (i.qty || 1)) map().drops.push({ x: hero().x, y: hero().y, item: foodItem(i.food, (i.qty || 1) - n) }); return; }
    if (i.kind === 'mat') { addMat(i.mat, i.qty || 1); return; }
    if (i.kind === 'quest' || bagFree() > 0) S.p.bag.push(i);
    else if (horseNear() && !fighting() && jukiFree() > 0) jukiList().push(i);
    else map().drops.push({ x: hero().x, y: hero().y, item: i });
  };
  // Opis do dymków na mapie (worek).
  desc = function (i) {
    if (!i) return '';
    if (i.kind === 'quest') return i.name + '\nPrzedmiot fabularny.';
    if (i.kind === 'gold') return 'Monety ' + i.qty;
    if (i.kind === 'potion') return i.name + (i.qty > 1 ? ' ×' + i.qty : '') + '\nPrzywraca ' + POTGAIN[i.potion] + ' ' + { hp: 'życia', sta: 'staminy', power: 'mocy' }[i.potion] + '.';
    if (i.kind === 'food') return i.name + (i.qty > 1 ? ' ×' + i.qty : '') + '\n' + FOOD[i.food][1];
    if (i.kind === 'mat') return i.name + (i.qty > 1 ? ' ×' + i.qty : '') + '\n' + MAT[i.mat][1];
    const st = Object.entries(i.stats || {}).map(([k, v]) => (STAT[k] || k) + ': ' + (v > 0 ? '+' : '') + v + (k === 'parry' ? '%' : ''));
    return i.name + '\n' + RAR5[i.rarity || 0] + ' · ' + (KINDNAME[i.slot] || '') + (st.length ? '\n' + st.join('\n') : '');
  };
  // Stary generator zwraca teraz przedmiot z arsenału.
  gear = function (slot) { return gear40(SLOTS40.includes(slot) ? slot : 'weapon', 2); };

  // Łup zależny od rodzaju wroga. Nowe typy (bandy-v66.js) mają swój łup w polu `lup`.
  const LOOT = {
    'Leśny napastnik': { gold: [2, 5], gear: 45, pool: ['weapon:club', 'weapon:dagger', 'weapon:hatchet', 'helm:cap', 'helm:hood', 'armor:shirt', 'armor:leather', 'gloves:work', 'boots:lapcie', 'boots:boots', 'left:round', 'left:buckler'], food: ['roast', 25], mat: [['plotno', 45, 1], ['zelazo', 20, 1]] },
    'Oskrzydlający': { gold: [3, 6], gear: 45, pool: ['weapon:short', 'weapon:dagger', 'weapon:hatchet', 'helm:hood', 'armor:tunic', 'armor:leather', 'gloves:work', 'boots:shoes', 'boots:riding', 'left:buckler'], food: ['ration', 20], mat: [['plotno', 45, 1], ['skora', 20, 1], ['mosiadz', 5, 1]] },
    'Włócznik': { gold: [4, 8], gear: 50, pool: ['weapon:spear', 'weapon:staff', 'helm:nasal', 'helm:coif', 'armor:gambeson', 'gloves:work', 'boots:boots', 'boots:fur', 'left:kite'], food: ['ration', 20], mat: [['plotno', 45, 1], ['zelazo', 25, 1], ['mosiadz', 8, 1]] },
    'Zbójca kościelny': { gold: [3, 7], gear: 45, pool: ['weapon:mace', 'weapon:club', 'helm:coif', 'helm:cap', 'armor:gambeson', 'armor:leather', 'gloves:work', 'boots:boots', 'left:round', 'left:kite'], food: ['roast', 25], mat: [['plotno', 45, 1], ['zelazo', 20, 1], ['mosiadz', 5, 1]] },
    'Wygłodniały wilk': { gold: [0, 0], gear: 0, pool: [], food: ['meat', 75], mat: [['skora', 60, 1]] },
    'Brunon Żelazny': { gold: [15, 25], gear: 100, pool: ['armor:leather', 'helm:nasal', 'boots:boots', 'gloves:work', 'left:round'], food: ['roast', 60], uniq: 'maul', mat: [['stal', 100, 1], ['mosiadz', 100, 1]] }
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
    const t = TYPES[e.type] || {}, L = LOOT[t.name] || t.lup || LOOT['Leśny napastnik'];
    const zwierz = !!t.beast || t.name === 'Wygłodniały wilk'; // łup po zwierzęciu leży w małym worku (lupy-v82.js)
    const at = it => m.drops.push({ x: e.x, y: e.y, item: it, ...(zwierz && { zwierz }) });
    const g = L.gold[1] ? rng(L.gold[0], L.gold[1]) : 0;
    if (g) at({ kind: 'gold', name: 'Monety', qty: g });
    if (L.uniq && !S.flags['uniq_' + L.uniq]) { S.flags['uniq_' + L.uniq] = true; at(makeUnique(L.uniq)); log('Brunon upuszcza swój maul. Leży w skrzyni razem z kielichem.', 'hit'); }
    if (L.pool.length && r100() < L.gear) at(roll(L.pool, tierFor(e.level || 1)));
    if (L.food && r100() < L.food[1]) at(foodItem(L.food[0], L.food[2] || 1));
    for (const [k, szansa, ile] of L.mat || []) if (r100() < szansa) at(matItem(k, ile));
  };
  // Nagroda od księdza: Buzdygan Proboszcza.
  const _complete = completeQuest;
  completeQuest = function () {
    const was = S.quest.stage;
    _complete();
    if (was !== 'completed' && S.quest.stage === 'completed' && !S.flags.uniq_mace_g) {
      S.flags.uniq_mace_g = true; addBag(makeUnique('mace_g'));
      log('Ksiądz Mateusz wręcza ci Buzdygan Proboszcza. Leży w sakwie.', 'heal');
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
    'Miecz Dobromira': () => makeUnique('sword_d'),
    'Hełm weterana': () => make('helm', 'nasal', { name: 'Hełm weterana', lvl: 1, str: 0, rarity: 1 }),
    'Stara zbroja': () => make('armor', 'mail', { name: 'Stara zbroja', lvl: 1, str: 0, rarity: 1 })
  };
  // Stałe statystyki przedmiotów startowych (balans jak przed v40).
  const LEGACY_STATS = { 'Miecz treningowy': { str: 1 }, 'Wysłużony miecz Dobromira': { str: 2, parry: 2 }, 'Łatana tunika': { hp: 1 } };
  const BYRAR = { weapon: ['club', 'short', 'sword', 'mace', 'axe'], left: ['buckler', 'round', 'kite', 'heater', 'heater'], helm: ['hood', 'cap', 'nasal', 'kettle', 'great'], armor: ['shirt', 'leather', 'gambeson', 'mail', 'plate'] };
  function convert(it, keepStats) {
    if (!it || it.v40 || it.kind !== 'gear') return it;
    let n = null;
    if (LEGACY[it.name]) { n = LEGACY[it.name](); if (LEGACY_STATS[n.name]) n.stats = { ...LEGACY_STATS[n.name] }; if (keepStats) n.stats = { ...(it.stats || {}) }; }
    else if (BYRAR[it.slot]) n = make(it.slot, BYRAR[it.slot][Math.max(0, Math.min(4, it.rarity || 0))], { lvl: 1, str: 0 });
    return n;
  }
  // v67: slotu „Nogi” nie ma, buty decydują o spodniach (design/giermek/karta/WARSTWY.md). Spodnie ze starych zapisów
  // stają się butami z tymi samymi cechami, a założone razem z butami dodają swoje cechy do butów.
  const SPODNIE = { linen: 'lapcie', worn: 'shoes', leather: 'boots', quilt: 'fur', chausses: 'steel', plate: 'steel' };
  const PORTKI = 'Znoszone portki i trzewiki';
  const startowe = it => /^Znoszone (portki|spodnie)$/.test(it.name);
  function zeSpodni(it) {
    if (!it || it.kind !== 'gear' || it.slot !== 'pants') return it;
    const base = it.v40 ? SPODNIE[it.base] || 'shoes' : startowe(it) ? 'shoes' : ['lapcie', 'boots', 'fur', 'steel', 'steel'][it.rarity || 0] || 'shoes';
    const o = { q: it.q, aff: it.aff, lvl: it.lvl || 1, str: it.str || 0, rarity: it.rarity || 0 };
    if (startowe(it)) Object.assign(o, { name: PORTKI, desc: 'Wełniane portki z łatą na kolanie i zwykłe skórzane trzewiki.' });
    const n = make('boots', base, o);
    if (it.v40) n.stats = { ...it.stats };
    else if (startowe(it)) n.stats = { sta: 1 };
    if (it.cudzy) n.cudzy = it.cudzy;
    if (it.ulep) n.ulep = it.ulep; // poziom 2 od Gniewosza (kowal-v70.js) zostaje, drugi raz już nie
    return n;
  }
  function bezSpodni(p, isMaster) {
    for (const l of [p.bag, p.juki]) if (Array.isArray(l)) l.forEach((it, i) => { if (it && it.slot === 'pants') l[i] = zeSpodni(it); });
    const s = p.eq.pants, b = p.eq.boots;
    if (!('pants' in p.eq)) return;
    delete p.eq.pants;
    if (!s) return;
    const n = zeSpodni(s);
    if (!b) { p.eq.boots = n; if (!p.v40 && !isMaster) n.stats.sta = (n.stats.sta || 0) + CAT.boots.shoes[5].sta; return; } // zapis sprzed v40 dostawał trzewiki osobno
    b.stats = { ...b.stats };
    for (const [k, v] of Object.entries(n.stats)) b.stats[k] = (b.stats[k] || 0) + v;
    if (startowe(s) && b.name === CAT.boots.shoes[0]) Object.assign(b, { name: PORTKI, desc: n.desc });
  }
  function fix(p, isMaster) {
    if (!p) return p;
    if (!p.eq) p.eq = {};
    bezSpodni(p, isMaster);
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
    return p;
  }
  // v82: pasa jako rzeczy już nie ma. Pasy ze starych zapisów zamieniają się w monety, jak dawne plecaki.
  // Pasów i pierścieni już się nie nosi: ze starych zapisów zamieniają się w monety, a kieł Basiora w talizman.
  function bezPasa(st) {
    let ile = 0, monety = 0;
    const odpada = it => it && (it.slot === 'belt' || it.slot === 'ring');
    const oddaj = it => { if (!odpada(it)) return false; ile++; monety += 3 * ((it.rarity || 0) + 1); return true; };
    const kiel = it => (it && it.uniq === 'kiel78' && it.slot === 'ring' ? makeUnique('kiel78') : it);
    for (const p of [st.p, st.master]) if (p && p.eq) {
      const r = kiel(p.eq.ring), wolne = TALIZMANY.slice(1).find(k => !p.eq[k]); // pierwsze miejsce jest dla krzyżyka
      if (r && r.slot === 'talizman') { if (wolne) p.eq[wolne] = r; else st.p.bag.push(r); delete p.eq.ring; }
      for (const k of ['belt', 'ring']) if (oddaj(p.eq[k])) delete p.eq[k];
    }
    for (const k of ['bag', 'juki']) if (Array.isArray(st.p[k])) st.p[k] = st.p[k].map(kiel).filter(it => !oddaj(it));
    for (const m of Object.values(st.maps || {})) if (m.drops) { for (const d of m.drops) d.item = kiel(d.item); m.drops = m.drops.filter(d => !odpada(d.item)); }
    if (!ile) return;
    st.p.gold = (st.p.gold || 0) + monety;
    if (st === S) log('Pasów i pierścieni już się nie nosi. Za stare masz ' + monety + ' monet. Liczba flaszek i talizmanów zależy od poziomu zbroi.', 'info');
  }
  function fixState(st) {
    if (!st || !st.p) return st;
    bezPasa(st);
    fix(st.p);
    if (!Array.isArray(st.p.juki)) migrateJuki(st);
    if (st.master) fix(st.master, true);
    if (!st.flags) st.flags = {};
    for (const m of Object.values(st.maps || {})) for (const d of (m.drops || [])) {
      d.item = zeSpodni(d.item);
      if (d.item && d.item.kind === 'gear' && !d.item.v40) d.item = convert(d.item) || d.item;
    }
    bezSilyBroni(st);
    return st;
  }
  Hooks.wrap('upgradeState33', function (_up, st) { const r = _up(st); fixState(st); return r; });
  const _fresh = freshState;
  freshState = function () {
    const r = _fresh();
    fixState(S);
    return r;
  };
  // Opowieść nadpisuje broń starym obiektem: popraw przy każdym rysowaniu.
  Hooks.wrap('render', function (_render, ...a) { if (S && S.p) { fix(S.p); if (S.master) fix(S.master, true); } return _render.apply(this, a); });

  window.Items40 = {
    CAT, UNIQ, SETS, AFF, RAR5, RCOL, SLOTS40, SLOTNAME, KINDNAME, TALIZMANY, miejsce, rodzajMiejsca, poziomRzeczy, miejscaPasa, czynne, STAT, STAT_ORDER, FOOD, POTNAME, POTGAIN, get JUKI_SLOTS() { return jukiMiejsc(); }, BAG_SLOTS, STACK, JUKI_STACK: STACK,
    make, makeUnique, roll, info, dmgBroni, ciosBroni, setOf, activeSets, eff, factor, missStr, lockedLvl, baseStr, totalsWith,
    beltCap, bagCount, bagFree, addPotion, toBelt, fromBelt, drink,
    horseNear, jukiAccess, jukiList, jukiQty, jukiUsed, jukiFree, room, put, listOf, whereIs, inTurn, moveItem,
    addFood, takeFood, countFood, foodIn, eat, foodItem,
    MAT, matItem, addMat, takeMat, countMat,
    canWear, wear, unwear, take, discard, gearLock, dropsHere, reach, fix, fixState,
    onGold: null, onLoot: null
  };
})();
