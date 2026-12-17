/* survival-v37.js — regeneracja staminy, zmęczenie marszem, głód, prowiant, obóz
 * Ładowany po combat.js i travel-v36.js w game.html.
 * Nie modyfikuje travel-v36.js ani combat.js bezpośrednio — nadpisuje wybrane funkcje
 * przez przechowanie oryginałów w obiekcie _sv37 i zastąpienie globalnych referencji.
 *
 * Zmiany v37:
 *   – regeneracja staminy w walce: 100/150/200% statystyki regen zależnie od obrony/parowania
 *   – stałe +6 STA z obrony zastąpione tym systemem
 *   – marsz pieszo: −1 STA co 20 pól (gracza), spokojna jazda nadal +1 STA co 2 pola
 *   – głód przy zmianie pory dnia: −1 HP jeśli bez prowiantu, min. 25% maxHP
 *   – v44: prowiant, gotowanie i posiłki przeniesione do items-v40 i meals-v44
 *   – odpoczynek głodnego jest awaryjny (bez leczenia życia), także do pełna i po obronie obozu (v46)
 */

(function(){
  'use strict';

  /* ── 1. Ochrona przed podwójnym ładowaniem ──────────────────────────────── */
  if(window._sv37){ return; }
  window._sv37 = true;

  /* ── 2. Referencje do oryginałów (nadpisywane poniżej) ─────────────────── */
  const orig = {
    defend,
    enemyPhase,
    addTime,
    recoverHours,
  };

  /* ── 3. Inicjalizacja stanu przeżycia w zapisie ─────────────────────────── */
  function initSurvival(){
    const st = S;
    if(!st.survival){
      st.survival = {
        // głód
        hunger:       'full',   // 'full' | 'hungry'
        lastFedPhase: timePhase(), // faza pory dnia przy ostatnim posiłku/inicjalizacji
        lastFedDay:   Math.floor(st.minutes / 1440),
        // porcje jedzenia (przetworzone, gotowe do jedzenia)
        food: 0,
        // surowce do przetworzenia
        raw: { fruit: 0, veggie: 0, meat: 0 },
        // zmęczenie marszem — licznik pól
        walkSteps: 0,
        // ograniczenie regeneracji bojowej konia między odpoczynkami (v36 też używa)
        // — tutaj śledzimy flagi tury walki dla premii regen staminy
        combatRound: { defended: false, parried: false },
        // punkty zbierania: { 'map:x:y': dayLastPicked }
        gatherNodes: {},
      };
    }
    // migracja starszych zapisów bez surowców
    if(!st.survival.raw){ st.survival.raw = { fruit:0, veggie:0, meat:0 }; }
    if(st.survival.food === undefined){ st.survival.food = 0; }
  }

  /* ── 4. Pomocnicze ──────────────────────────────────────────────────────── */
  function sv(){ initSurvival(); return S.survival; }
  function currentDay(){ return Math.floor(S.minutes / 1440); }

  // Zwraca numer kolejnej pory dnia (0-Noc, 1-Poranek, 2-Dzień, 3-Wieczór)
  function phaseIndex(){ const h=Math.floor(S.minutes/60)%24; return h>=6&&h<12?1:h>=12&&h<18?2:h>=18&&h<22?3:0; }

  function regenValue(){ return total('regen'); }

  /* ── 5. Walka — regeneracja staminy i śledzenie obrony/parowania ────────── */

  // Nadpisujemy defend() — usuwamy stały +6 STA, podpinamy flagę 'defended'
  defend = function(){
    if(!canAct() || tutorialLock()) return;
    if(!fighting()){ panel('camp'); return; }
    begin();
    const a = hero(), before = snapshot(), old = a.sta;
    a.counter = false;
    // NIE dodajemy już stałego +6 STA tutaj — regeneracja rozliczana po turze
    a.guard = true;
    sv().combatRound.defended = true;
    // Koń: zachowujemy ograniczoną regenerację energii z v36
    let gain = 0;
    if(a.mounted){
      const h = S.p.horse, p = h.power;
      h.power = Math.min(h.maxPower, h.power + Math.min(3, 3 - (sv().horseRegenUsed || 0)));
      gain = h.power - p;
      sv().horseRegenUsed = (sv().horseRegenUsed || 0) + gain;
    }
    log('Obrona: redukcja 50%, parowanie ' + parryChance(a) + '%'
      + (a.mounted ? ', Chaber +' + gain + ' energii' : '')
      + '. Po turze: +' + window.defenseSta40(false) + ' STA (po parowaniu +' + window.defenseSta40(true) + ').', 'heal');
    record({ kind: 'rest', from: { x: a.x, y: a.y }, targets: [{ x: a.x, y: a.y }], value: 0 }, before);
    // v40: przez globalne enemyPhase — inaczej regeneracja po turze (×1,5 / ×2) nigdy się nie naliczała.
    enemyPhase();
  };

  // Nadpisujemy enemyPhase() — po fazie wrogów naliczamy regenerację gracza
  enemyPhase = function(){
    orig.enemyPhase();
    // Sprawdzamy czy walka nadal trwa; po jej zakończeniu też rozliczamy regenerację
    _applyTurnRegen();
    // Resetujemy flagi tury
    sv().combatRound.defended = false;
    sv().combatRound.parried  = false;
    sv().horseRegenUsed = sv().horseRegenUsed || 0; // nie resetujemy między odpoczynkami
  };

  // Ile STA da obrona (do kart i podpowiedzi).
  window.defenseSta40 = (parried) => { const reg = total('regen'); return Math.max(parried ? 5 : 4, Math.round(reg * (parried ? 2 : 1.5))); };

  function _applyTurnRegen(){
    if(!S || !S.p) return;
    const a = hero();
    if(a.hp <= 0) return; // gracz poległ
    const r   = sv().combatRound;
    const reg = regenValue();
    let mult;
    if(r.defended && r.parried) mult = 2.0;
    else if(r.defended)         mult = 1.5;
    else                        mult = 1.0;
    // Obrona gwarantuje odczuwalny zysk także przy niskiej regeneracji (ciężka zbroja).
    let want = r.defended ? Math.max(r.parried ? 5 : 4, Math.round(reg * mult)) : Math.round(reg * mult);
    // v46: rosół (+1 co drugą turę) i przejedzenie (sytość 3: −2, 4: −3, 5+: brak odnawiania)
    const M = window.Meals44, want0 = want;
    if(M) want = M.turnRegen(want);
    want = Math.max(0, want);
    const meal = want - want0, st = M && S.meals ? S.meals.sat : 0;
    const gain = Math.min(total('sta') - a.sta, want);
    if(gain > 0){
      a.sta = Math.min(total('sta'), a.sta + gain);
      log('Regeneracja staminy: +' + gain + ' STA (' + (mult===2?'parowanie':'') + (mult===1.5?'obrona':'') + (mult===1?'zwykła tura':'') + (meal > 0 ? ', rosół +1' : meal < 0 ? ', przejedzenie ' + meal : '') + ').', 'heal');
    } else if(st >= 5 && want0 > 0 && a.sta < total('sta')){
      log('Przejedzenie: stamina się nie odnawia.', 'miss');
    }
  }

  // Podpinamy parowanie: gdy gracz sparuje, ustawiamy flagę
  // applyEnemyStrike ustawia a.counter=true przy parowaniu — obserwujemy to przez patch
  const _origStrike = applyEnemyStrike;
  applyEnemyStrike = function(e, reaction=false){
    const a = hero(), counterBefore = a.counter;
    _origStrike(e, reaction);
    // Jeśli counter wzrósł — parowanie nastąpiło
    if(!counterBefore && a.counter) sv().combatRound.parried = true;
  };

  /* ── 6. Marsz pieszo — zmęczenie ────────────────────────────────────────── */
  // Travel-v36 nadpisuje addTime i liczy kroki konia.
  // My podpinamy się pod RUCH PIESZEJ POSTACI.
  // travel-v36 wywołuje orig.step (oryginalny ruch) — wewnątrz niego zmienia S.p.{x,y}.
  // Obserwujemy to przez patch step-funkcji z v36 (która sama jest już patchem).

  const _origAddTime37 = addTime; // aktualny addTime (może być już patched przez v36)
  addTime = function(n){
    _origAddTime37(n);
    // Po każdej minucie sprawdź zmianę pory dnia
    _checkDayPhase();
  };

  // Rejestracja kroku pieszego — wywoływana przez travel-v36 po ruchu
  // Travel-v36 używa orig.step do faktycznego ruchu; my podpinamy się przez zdarzenie po ruchu.
  // Bezpieczna metoda: obserwujemy zmianę S.p.x/S.p.y po każdym ruchu pieszo.
  let _lastPos = null;
  const _origStep36 = originalMove32; // oryginalny krok (przed patchem v36)

  // Monkey-patch originalMove32 — travel-v36 go zachował jako orig.step
  // Ale nie mamy bezpośredniego dostępu do wewnętrznych zamknięć v36.
  // Zamiast tego podpinamy się przez addTime — każde 1 min to 1 krok (pieszo lub konno).
  // Rozróżniamy: jeśli hero().mounted === false → krok pieszego.
  // Zliczamy kroki na podstawie addTime(1) + brak konia.

  let _pendingWalkStep = false;
  const _sv37AddTimeInner = addTime;
  addTime = function(n){
    // addTime(1) po ruchu pieszym lub konnym
    if(n === 1 && S && !hero().mounted && fighting && !fighting()){
      _pendingWalkStep = true;
    }
    _sv37AddTimeInner(n);
    if(_pendingWalkStep){
      _pendingWalkStep = false;
      _applyWalkFatigue();
    }
  };

  function _applyWalkFatigue(){
    const a = hero();
    if(a.hp <= 0) return;
    const s = sv();
    if(window.Meals44 && Meals44.noFatigue()){ s.walkSteps = 0; return; } // v44: suszone owoce, rosół
    s.walkSteps = (s.walkSteps || 0) + 1;
    if(s.walkSteps >= 20){
      s.walkSteps -= 20;
      if(a.sta > 1){
        a.sta = Math.max(1, a.sta - 1);
        log('Marsz: −1 STA (zmęczenie podróżą).', 'enemy');
      }
    }
  }

  /* ── 7. Głód — zmiana pory dnia ─────────────────────────────────────────── */
  let _lastPhaseIndex = -1;

  function _checkDayPhase(){
    const idx = phaseIndex();
    if(idx === _lastPhaseIndex) return;
    if(_lastPhaseIndex === -1){ _lastPhaseIndex = idx; return; } // init
    _lastPhaseIndex = idx;
    _applyHunger();
  }

  // v44: głód dopiero po dobie bez posiłku (Meals44.starving). Głodny traci 1 HP co porę dnia.
  function _applyHunger(){
    const s = sv(), a = hero();
    if(window.Meals44 && !Meals44.starving()){ s.hunger = 'full'; return; }
    if(s.hunger === 'hungry'){
      const minHp = Math.max(1, Math.ceil(total('hp') * 0.25));
      if(a.hp > minHp){
        a.hp = Math.max(minHp, a.hp - 1);
        log('Głód: −1 HP. Zjedz coś.', 'enemy');
      } else {
        log('Głód: jesteś wyczerpany, ale nie padniesz z głodu samego. Zjedz coś!', 'enemy');
      }
    } else {
      s.hunger = 'hungry';
      log('Od doby nic nie jadłeś. Kiszki marsza grają: zjedz coś.', 'miss');
    }
    save();
  }

  /* ── 8–10. Prowiant i obóz (v44, ujednolicone w etapie 3a obozu) ─────────
   * Jedzenie to przedmioty w sakwie i jukach (items-v40), posiłki w meals-v44.js.
   * Odpoczynek nie zjada już porcji. Odpoczynek od 6 godzin to sen: kończy bonus z posiłku i przejedzenie.
   * Głodny w KAŻDYM trybie odpoczywa awaryjnie (_emergencyRest): stamina pełna,
   * Chaber co najmniej 50% (nigdy nie traci), życie i moc bez zmian.
   * Czas dolicza funkcja wołająca (restAtCamp itd.), tu go nie dodajemy. */
  const hungry = () => !!(S && S.survival && S.survival.hunger === 'hungry');
  const NOTE_HUNGRY = 'Odpoczynek o pustym brzuchu: wraca stamina i część sił Chabra, ale życie się nie goi. Zjedz coś.';

  recoverHours = function(hours){
    if(hours <= 0) return orig.recoverHours(hours);
    let out;
    if(hungry()){
      log(NOTE_HUNGRY, 'miss');
      out = _emergencyRest(() => orig.recoverHours(hours));
    } else out = orig.recoverHours(hours);
    if(hours >= 6 && window.Meals44) Meals44.sleep();
    save();
    return out;
  };

  // „Odpocznij do pełna” (także po obronie obozu): głodny dostaje to samo co w awaryjnym.
  const _sv37full = forceFullRecovery;
  forceFullRecovery = function(...args){
    if(!hungry()) return _sv37full.apply(this, args);
    log(NOTE_HUNGRY, 'miss');
    const out = _emergencyRest(() => _sv37full.apply(this, args));
    save();
    return out;
  };

  // „Bezpieczne dwie godziny” po obronie obozu: głodny też jak w awaryjnym.
  const _sv37safe = safeRecoveryAfterDefense;
  safeRecoveryAfterDefense = function(...args){
    if(!hungry() || S.campSession?.stage !== 'afterDefense') return _sv37safe.apply(this, args);
    log(NOTE_HUNGRY, 'miss');
    const g = _emergencyRest(() => orig.recoverHours(2));
    addTime(120);
    finishCamp('Bezpieczne 2 godziny o pustym brzuchu. ' + resourceText(g) + '. Życie się nie goi.');
  };

  // Głodnemu „do pełna” liczy tylko godziny potrzebne na staminę i 50% Chabra,
  // bo życie i moc i tak nie wracają (wcześniej marnował godziny bez efektu).
  const _sv37hours = fullRestHours;
  fullRestHours = function(...args){
    if(!hungry()) return _sv37hours.apply(this, args);
    const r = hourlyRates(), a = S.p, h = a.horse, m = total('sta', a);
    const half = Math.ceil(h.maxPower * 0.5);
    return Math.max(0,
      m > 0 ? Math.ceil(Math.max(0, m - a.sta) / (m * r.sta) - 1e-10) : 0,
      Math.ceil(Math.max(0, half - h.power) / (h.maxPower * 0.35) - 1e-10));
  };

  // Awaryjny odpoczynek: stamina do maks., Chaber do co najmniej 50%, życie i moc bez zmian.
  // `base` to zwykły odpoczynek, wołany dla skutków ubocznych (np. reset zapasu Chabra
  // w travel-v36); jego zmiany zasobów cofamy. Zwraca przyrosty jak recoverHours.
  function _emergencyRest(base){
    const a = S.p, h = a.horse;
    const before = { hp: a.hp, sta: a.sta, power: a.power, horse: h.power };
    if(base) base();
    a.hp = before.hp;
    a.power = before.power;
    a.sta = total('sta', a);
    h.power = Math.min(h.maxPower, Math.max(before.horse, Math.ceil(h.maxPower * 0.5)));
    return { hp: 0, sta: a.sta - before.sta, power: 0, horse: h.power - before.horse, emergency: true };
  }

  /* ── 11. Karta postaci — info o głodzie i prowiancie ────────────────────── */
  // Dorzucamy do panelu statystyk jeśli panel('stats') istnieje
  // Robimy to przez zdarzenie render — bezpieczne rozszerzenie UI

  Hooks.wrap('render', function (_sv37origRender) {
    _sv37origRender();
    _updateSurvivalHUD();
  });

  function _updateSurvivalHUD(){
    // Szukamy elementu z ID survivalStatus; jeśli nie ma — tworzymy w #bars
    let el = document.getElementById('survivalStatus');
    if(!S || !active()) return;
    const s = sv(), M = window.Meals44;
    const info = (s.hunger === 'hungry' ? '🍖 GŁODNY' : '🍖 Najedzony') + (M ? ' · ' + M.hud() : '');
    if(!el){
      el = document.createElement('div');
      el.id = 'survivalStatus';
      el.style.cssText = 'font-size:0.7em;opacity:0.7;padding:1px 4px;';
      const bars = document.getElementById('bars');
      if(bars) bars.appendChild(el);
    }
    el.textContent = info;
  }

  /* ── 12. Inicjalizacja po załadowaniu stanu ─────────────────────────────── */
  // Uruchamiamy po tym, jak gra wczyta zapis (save/load), oraz przy nowej grze.
  // travel-v36 patchuje save i recoverHours — my robimy to samo.

  const _sv37origSave = save;
  save = function(){
    if(S) initSurvival(); // zawsze upewniamy się, że S.survival istnieje przed zapisem
    return _sv37origSave();
  };

  // Inicjalizacja przy starcie
  if(typeof S !== 'undefined' && S){ initSurvival(); }

  /* ── 13. Eksport testowy (używany przez TESTY) ───────────────────────────── */
  window._sv37api = {
    sv,
    initSurvival,
    applyWalkFatigue: _applyWalkFatigue,
    applyHunger: _applyHunger,
    applyTurnRegen: _applyTurnRegen,
    emergencyRest: _emergencyRest,
    phaseIndex,
    currentDay,
  };

  console.log('[survival-v37] załadowany — regeneracja, zmęczenie, głód, prowiant, obóz.');

})();
