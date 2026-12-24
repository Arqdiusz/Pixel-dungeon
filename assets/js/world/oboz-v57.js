/* oboz-v57.js — podgląd skutków odpoczynku w obozie (model v2, etap E4, design/OBOZ.md).
 *
 * previewRest(tryb) mówi, co da odpoczynek, zanim gracz go wybierze. Nie zmienia stanu gry:
 * liczy na kopiach i odtwarza kolejność z restAtCamp (najpierw upływ czasu, potem odpoczynek).
 *
 * Tryby (kontrakt z etapu E2): 'drzemka' 1 h bez łyku, 'postoj' 2 h (+1 łyk),
 * 'nocleg' stałe 8 h (flaszki pełne), 'pelna' fullRestHours() (flaszki pełne od 6 h, krócej +1).
 * Stare nazwy: 'short' = postój, 'full' = do pełna.
 *
 * Co uwzględnia, bo dzieje się w trakcie odpoczynku:
 *   – głód (survival-v37): przy zmianie pory po dobie bez posiłku gracz głodnieje,
 *     a już głodny traci 1 życia (najwyżej do 25%). Głodny odpoczywa jak w _emergencyRest:
 *     STA pełna, Chaber co najmniej 50%, życie i moc bez zmian;
 *   – zatrucie (forage-v43): −5 życia przy zmianie pory, chyba że chroni kompot;
 *   – posiłki (meals-v44): sytość spada co 12 h, bonus wygasa, a z nimi zmienia się maks. STA.
 * Napadu nie przewiduje, podaje tylko jego szansę (campRisk).
 *
 * Wynik: { tryb, godziny, koniec, pora, zyski:{hp,sta,power,chaber}, lyki:{przed,po,max}|null,
 *          ryzyko, bonusPo:{nazwa,opis,godziny}|null, sytoscPo, glodny, zgloduje }
 *   koniec – minuty gry po odpoczynku (jak S.minutes), pora – pora dnia na końcu,
 *   zyski – zmiana zasobów netto (życie może być ujemne, gdy głód lub zatrucie zabiorą więcej),
 *   lyki – łyki w pasie przed i po (null bez pasa albo w roli rycerza), ryzyko – szansa napadu w %,
 *   glodny – głodny teraz, zgloduje – zgłodnieje w trakcie tego odpoczynku.
 */
(() => {
  'use strict';
  const TRYBY = { drzemka: 'drzemka', postoj: 'postoj', nocleg: 'nocleg', pelna: 'pelna', short: 'postoj', full: 'pelna' };
  const STALE = { drzemka: 1, postoj: 2, nocleg: 8 };
  const kopia = (o) => (o == null ? o : JSON.parse(JSON.stringify(o)));

  // Liczy fn() tak, jakby był już koniec odpoczynku: posiłki na kopii, czas przesunięty, potem wszystko wraca.
  function naKoniec(koniec, fn) {
    const meals = S.meals, min = S.minutes;
    S.meals = kopia(meals);
    S.minutes = koniec;
    try {
      return fn();
    } finally {
      S.meals = meals;
      S.minutes = min;
    }
  }

  // Posiłek po odpoczynku: sytość i bonus (to samo co Meals44.ms(), ale na kopii).
  function posilekPo(koniec) {
    const M = window.Meals44;
    if (!M || !S.meals) return { bonus: null, sat: 0, fed: S.minutes };
    const m = kopia(S.meals);
    while (m.sat > 0 && koniec - m.satAt >= 720) { m.sat--; m.satAt += 720; }
    const r = m.last && koniec < m.until ? M.R[m.last] : null;
    return {
      bonus: r ? { nazwa: r.name, opis: r.short, godziny: Math.max(1, Math.ceil((m.until - koniec) / 60)) } : null,
      sat: m.sat,
      fed: m.fed,
    };
  }

  // Łyki w pasie po odpoczynku (mikstury-v53: napelnij(pelne) dla godzin > 0, poza rolą rycerza).
  function lykiPo(tryb, godziny) {
    const K = window.Mikstury53, b = S.p.eq && S.p.eq.belt, pots = (b && b.pots) || 0;
    if (!K || !pots || asMaster()) return null;
    const z = K.P(), boost = pots >= 3, sloty = [['hp', z.hp], ['sta', z.sta]];
    if (z.boost) sloty.push([z.boost.k, z.boost]);
    const pelne = tryb === 'nocleg' || (tryb === 'pelna' && godziny >= 6);
    const dolej = godziny > 0 && tryb !== 'drzemka';
    let przed = 0, po = 0, max = 0;
    for (const [k, f] of sloty) {
      if (k !== 'hp' && k !== 'sta' && !boost) continue;
      const m = K.maxL(k, f.q);
      przed += f.l;
      po += !dolej ? f.l : pelne ? m : Math.min(m, f.l + 1);
      max += m;
    }
    return { przed, po, max };
  }

  function previewRest(tryb = 'postoj') {
    tryb = TRYBY[tryb];
    if (!tryb) throw new Error('previewRest: nieznany tryb');
    const a = S.p, h = a.horse, start = S.minutes;
    const godziny = tryb === 'pelna' ? fullRestHours() : STALE[tryb];
    const koniec = start + godziny * 60;
    const jedzenie = posilekPo(koniec);
    const glodny = !!(S.survival && S.survival.hunger === 'hungry');
    const wynik = {
      tryb,
      godziny,
      koniec,
      pora: phaseAt(koniec),
      zyski: { hp: 0, sta: 0, power: 0, chaber: 0 },
      lyki: lykiPo(tryb, godziny),
      ryzyko: godziny ? campRisk(S.map, start, godziny, a.camp.level) : 0,
      bonusPo: jedzenie.bonus,
      sytoscPo: jedzenie.sat,
      glodny,
      zgloduje: false,
    };
    if (!godziny) {
      wynik.lyki = wynik.lyki && { ...wynik.lyki, po: wynik.lyki.przed };
      return wynik;
    }

    // 1. Upływ czasu (addTime): głód i zatrucie sprawdzane raz, na końcu, przy zmianie pory.
    let hp = a.hp, glodnyPrzy = glodny;
    const zmianaPory = phaseAt(start) !== phaseAt(koniec);
    naKoniec(koniec, () => {
      if (zmianaPory && S.survival) {
        const doba = koniec - jedzenie.fed >= 1440;
        if (!window.Meals44 || !doba) glodnyPrzy = false;
        else if (glodny) hp = Math.max(Math.min(hp, Math.max(1, Math.ceil(total('hp', a) * 0.25))), hp - 1);
        else glodnyPrzy = true;
      }
      const f = S.forage;
      if (f && !asMaster()) {
        const trucie = f.poison && koniec < f.poison;
        const chroni = window.Meals44 && Meals44.guard();
        if (f.phase !== -1 && f.phase !== phaseIdx(koniec) && trucie && !chroni && hp > 1) hp = Math.max(1, hp - 5);
      }
    });
    wynik.zgloduje = !glodny && glodnyPrzy;

    // 2. Odpoczynek (recoverHours albo forceFullRecovery, dla głodnego awaryjny).
    const po = naKoniec(koniec, () => {
      const max = { hp: total('hp', a), sta: total('sta', a), power: total('power', a) };
      const r = hourlyRates(), pelna = tryb === 'pelna';
      const kon = Math.min(h.maxPower, h.power + (window.Chaber69 ? Chaber69.zaCzas(godziny * 60) : 0)); // z karmienia (chaber-v69.js)
      const z = { hp, sta: a.sta, power: a.power, chaber: kon };
      if (glodnyPrzy) {
        z.sta = max.sta;
        z.chaber = Math.min(h.maxPower, Math.max(kon, Math.ceil(h.maxPower * 0.5)));
        return z;
      }
      for (const k of ['hp', 'sta', 'power'])
        z[k] = pelna ? max[k] : Math.min(max[k], z[k] + Math.ceil(max[k] * r[k] * godziny));
      z.chaber = pelna ? h.maxPower : Math.min(h.maxPower, kon + Math.ceil(h.maxPower * 0.35 * godziny));
      return z;
    });
    wynik.zyski = { hp: po.hp - a.hp, sta: po.sta - a.sta, power: po.power - a.power, chaber: po.chaber - h.power };
    return wynik;
  }

  // Numer pory jak w forage-v43 (0 noc, 1 poranek, 2 dzień, 3 wieczór).
  function phaseIdx(min) {
    const g = Math.floor(min / 60) % 24;
    return g >= 6 && g < 12 ? 1 : g >= 12 && g < 18 ? 2 : g >= 18 && g < 22 ? 3 : 0;
  }

  window.previewRest = previewRest;
})();
