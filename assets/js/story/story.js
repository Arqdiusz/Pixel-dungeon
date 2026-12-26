'use strict';

function start(skip = false) {
  enterWorld();
  freshState();
  if (skip) {
    S.prologue.done = true;
    S.prologue.knighted = true;
    S.prologue.skipped = true;
    S.prologue.intro = true;
    S.prologue.wolvesWon = true;
    S.tutorial.done = true;
    S.master.alive = false;
    S.story.bossSeen = true;
    S.story.banditsStarted = true;
    S.map = 'village';
    S.p.x = 3;
    S.p.y = 24;
    S.p.mounted = true;
    S.p.eq.weapon = {
      kind: 'gear',
      slot: 'weapon',
      name: 'Wysłużony miecz Dobromira',
      rarity: 0,
      stats: { str: 1, parry: 1 },
    };
    S.p.bag.push(book());
    discoverRegion('village');
    S.scene = { kind: 'skip', step: 0 };
    log(
      'Tutorial pominięty. Przydziel dwie lekcje. Brunon zabił mistrza; jego los odgrywasz dalej w misji.',
    );
  } else log('Prowadzisz Dobromira na Chabrze. Giermek jedzie za tobą na jucznym koniu.');
  syncHorse();
  cam.follow = true;
  render();
  save();
  resumeScene();
}

function spendPoint(kind) {
  if (!S.p.points || fighting() || !['str', 'kon'].includes(kind)) return;
  S.p.points--;
  S.p.base[kind]++;
  save();
  panel('character');
  render();
}

function desc(i) {
  if (i.kind === 'quest') return i.name + '\nPrzedmiot fabularny. Nie można zniszczyć ani założyć.';
  if (i.kind === 'gold') return 'Monety ' + i.qty;
  if (i.kind === 'potion')
    return (
      i.name +
      ' ×' +
      i.qty +
      '\nPrzywraca ' +
      { hp: '16 życia', sta: '18 staminy', power: '12 mocy' }[i.potion] +
      '. W walce kończy turę.\nKoszt: jedna mikstura. Nie odnawia energii konia.'
    );
  return (
    i.name +
    '\n' +
    Object.entries(i.stats)
      .map(
        ([k, v]) =>
          (k === 'parry' ? 'Parowanie' : LAB[k]) + ': ' + signed(v) + (k === 'parry' ? ' pp' : ''),
      )
      .join('\n') +
    (i.capacity ? '\nPojemność +' + i.capacity : '')
  );
}

function edesc(e) {
  let t = TYPES[e.type],
    range = t.d.map((v) => Math.max(1, Math.floor(v * (e.damageScale || 1))));
  return (
    t.name +
    ' P' +
    e.level +
    (e.boss ? ' · BOSS' : '') +
    '\nHP ' +
    e.hp +
    '/' +
    e.max +
    ' · STA ' +
    e.sta +
    '/' +
    e.maxSta +
    '\nAtak ' +
    range.join('–') +
    '; Koszt: ' +
    t.cost +
    ' STA\nTwoje trafienie ' +
    chance(hero(), e) +
    '%' +
    (e.boss ? '\nOdporny na natychmiastową eliminację z zaskoczenia.' : '') +
    (e.prologueBoss ? '\nCiężki napierśnik: 45% redukcji. Finał tego starcia jest fabularny.' : '')
  );
}

function autoTarget(enemies = map().enemies, a = hero()) {
  if (enemies.some((e) => e.id === target)) return;
  let es = enemies
    .filter((e) => S.combat.ids.includes(e.id) || visible(e, a))
    .sort(
      (u, v) =>
        Math.abs(u.x - a.x) + Math.abs(u.y - a.y) - (Math.abs(v.x - a.x) + Math.abs(v.y - a.y)),
    );
  target = es[0]?.id ?? null;
}

// Właściwe kwestie w rozmowach: eq-v40.js i dialog-v45.js (nadpisują tę deklarację).
function say() {}

function nextScene(step) {
  S.scene.step = step;
  save();
  resumeScene();
}

function choiceBonus(k, v, text, next) {
  S.p.base[k] += v;
  if (['hp', 'sta'].includes(k)) S.p[k] += v;
  S.prologue.choices.push(text + ' — ' + LAB[k] + ' ' + signed(v));
  log('Lekcja: ' + text + ' (' + LAB[k] + ' ' + signed(v) + ').');
  nextScene(next);
}

function resumeScene() {
  if (titleActive || !S || busy) return;
  if (S.scene) {
    let sc = S.scene,
      d = open(
        {
          intro: 'Mistrz i uczeń',
          skip: 'Start w Brzezinie',
          traveller: 'Wóz na poboczu',
          wolfAmbush: 'Lekcja walki pieszej',
          wolfVictory: 'Po walce',
          banditIntro: 'Brunon Żelazny — zasadzka',
          farewell: 'Ostatnia przysięga',
          thief: 'Złodziej na rynku',
          campVictory: 'Obóz obroniony',
        }[sc.kind],
        'scene',
      );
    locked = true;
    $('closeDialog').hidden = true;
    if (sc.kind === 'intro' || sc.kind === 'skip') {
      if (sc.step === 0) {
        if (sc.kind === 'intro') {
          // v89: krótko (design/PROLOG-SAMOUCZEK.md, scena 1)
          say(d, 'Zbyszko', -1, 'Panie, po co nam właściwie ta Brzezina?');
          say(d, 'Pan Dobromir', 10, 'Zobaczysz, jak dojedziemy. Na razie ci wystarczy.');
          say(d, 'Pan Dobromir', 10, 'Trzy tygodnie pytasz o to samo. Powiedz lepiej, co zapamiętałeś z moich nauk. Co ważniejsze w marszu?', 'kpina');
        } else
          para(
            d,
            'Mistrz zginął z ręki Brunona Żelaznego. Przed śmiercią wyznał, że jechał odnaleźć swoje dzieci. Ich imiona są w księdze, której nie umiesz przeczytać. Pochowałeś go pod starym dębem. Jego miecz, sztylet, hełm i zbroja jadą w jukach. Tarczę zabrał Brunon, kiedy uciekał ranny. Juczny koń spłoszył się w walce i uciekł ze wszystkimi zapasami. Docierasz do Brzeziny. Przydziel dwie lekcje.',
          );
        choices(d, [
          {
            text: 'Wytrwałość w marszu.',
            meta: 'Koszt: brak. Bonus: +3 maks. staminy.',
            fn: () => choiceBonus('sta', 3, 'Wytrwałość', 1),
          },
          {
            text: 'Gotowość do dźwigania.',
            meta: 'Koszt: brak. Bonus: +1 siły.',
            fn: () => choiceBonus('str', 1, 'Siła obowiązku', 1),
          },
        ]);
      } else if (sc.step === 1) {
        if (sc.kind === 'intro')
          say(d, 'Pan Dobromir', 10, 'No proszę, coś jednak zostało. A w walce? Oddech czy twarda skóra?', 'kpina');
        else para(d, 'Wybierz drugą lekcję.');
        choices(d, [
          {
            text: 'Spokojny oddech.',
            meta: 'Koszt: brak. Bonus: +1 regeneracji staminy.',
            fn: () => choiceBonus('regen', 1, 'Spokój', 2),
          },
          {
            text: 'Hart ciała.',
            meta: 'Koszt: brak. Bonus: +3 maks. HP.',
            fn: () => choiceBonus('hp', 3, 'Hart', 2),
          },
        ]);
      } else {
        if (sc.kind === 'intro')
          say(d, 'Pan Dobromir', 10, 'Pilnuj jucznego. Wszystkie zapasy na nim. Prowadź.');
        else para(d, 'Masz konia, nóż i nieodczytaną księgę. Zaraz wybierzesz broń i zbroję po zbirach. Misje poznasz w rozmowach.');
        progress(sc.kind === 'skip' ? 'Zacznij w wiosce' : 'Jedź dalej', () => finishScene(true));
      }
    }
    if (sc.kind === 'traveller') {
      // v60: Kupiec Wojciech i wóz rozbity przez bandę Brunona (design/PROLOG.md, 2.5). Nagroda za pomoc jest ukryta.
      // v84: scenę otwiera rozmowa z kupcem (znacznik nad głową). v89: krócej (design/PROLOG-SAMOUCZEK.md, scena 5).
      const krew = Prolog60.krwawi(S.master);
      para(d, 'Wóz leży na boku. Koło wyrwane, skrzynie rozbite.');
      say(d, 'Kupiec Wojciech', 9, 'Zbóje, panie! Herszt z młotem i zezem.', 'bol');
      if (krew) {
        say(d, 'Kupiec Wojciech', 9, 'Krwawicie, panie.', 'zaskoczenie');
        say(d, 'Pan Dobromir', 10, 'Nie moja krew tu ważna.');
      }
      say(d, 'Pan Dobromir', 10, 'Zapamiętaj ten młot, Zbyszko.', 'gniew');
      say(d, 'Kupiec Wojciech', 9, 'Pomożecie postawić wóz?');
      choices(d, [
        {
          text: 'Postawmy wóz.',
          meta: 'Koszt: 10 STA giermka i 20 minut.',
          disabled: S.p.sta < 10,
          fn: () => resolveTraveller(true),
        },
        {
          text: 'Nie mamy czasu.',
          meta: 'Koszt: brak.',
          fn: () => resolveTraveller(false),
        },
      ]);
    }
    if (sc.kind === 'wolfAmbush') {
      // v89: krótko; Moc i krwawienie tłumaczy pas nad planszą (samouczek-v89.js)
      if (sc.step === 0) {
        para(d, 'Z lasu wychodzą trzy wilki. Za nimi czwarty, większy.');
        say(d, 'Pan Dobromir', 10, 'Herszt. Najpierw jego psy.', 'gniew');
        para(d, 'Szeroki zamach [3] bije wszystkich wokół. Kosztuje 1 Moc. Moc wraca tylko po pełnym odpoczynku.', 'fine');
        progress('Zsiądź i walcz', () => {
          dismountFree();
          S.tutorial.forceSpecial = true;
          finishScene();
          render();
        });
      } else {
        progress('Zsiądź i walcz', () => {
          dismountFree();
          S.tutorial.forceSpecial = true;
          finishScene();
          render();
        });
      }
    }
    if (sc.kind === 'wolfVictory') {
      // v89: krótko; potem obóz (samouczek-v89.js)
      if (S.prologue.basior === 'jama') {
        para(d, 'Basior znika w jamie pod korzeniami.');
        say(d, 'Zbyszko', -1, 'Wróci, panie?', 'zaskoczenie');
        say(d, 'Pan Dobromir', 10, 'Takie zawsze wracają.', 'kpina');
      }
      if (Prolog60.krwawi(S.master)) {
        say(d, 'Zbyszko', -1, 'Krwawi pan. Opatrunek jest w jukach.', 'smutek');
        say(d, 'Pan Dobromir', 10, 'Uparty jesteś. Dawaj.', 'kpina');
      }
      say(d, 'Pan Dobromir', 10, 'Zmierzcha. Zostajemy tu na noc. Rozpal ogień, Zbyszko.');
      progress('Rozbij obóz', finishScene);
    }
    if (sc.kind === 'banditIntro') {
      // v89: krótko (design/PROLOG-SAMOUCZEK.md, scena 6); obrony uczy napad o świcie
      say(d, 'Brunon Żelazny', 5, 'Stary wilk i jego szczenię. Zostaw sakwy, rycerzu.', 'kpina');
      say(d, 'Pan Dobromir', 10, 'Za mną, Zbyszko. Zapamiętaj jego twarz.', 'gniew');
      para(d, 'Broń się jak o świcie. Po udanym parowaniu zaświeci sztylet: pchnięcie bez tury, raz na walkę.', 'fine');
      progress('Do walki', () => finishScene());
    }
    if (sc.kind === 'farewell') {
      if (sc.step === 0) {
        para(
          d,
          'Brunon tnie pod zbroję. Dobromir pada, ale zdąży ciąć go przez bok. Brunon ucieka z tarczą mistrza. Juczny koń zrywa wodze i gna w las.',
        );
        say(d, 'Brunon Żelazny', 5, 'Jeszcze się spotkamy, szczeniaku.', 'bol');
        progress('Podejdź do mistrza', () => nextScene(1));
      } else if (sc.step === 1) {
        say(d, 'Pan Dobromir', 10, 'Klęknij jako giermek. Powstań jako rycerz.', 'bol');
        say(d, 'Pan Dobromir', 10, 'Weź księgę i moje rzeczy. Tarczę odbierz mu kiedyś.', 'bol');
        say(d, 'Pan Dobromir', 10, 'Jechałem przeprosić. Mam w tych stronach dzieci. Ich imiona są w księdze.', 'bol');
        say(d, 'Pan Dobromir', 10, 'Naucz się liter. W Brzezinie jest ksiądz.', 'bol');
        choices(d, [
          {
            text: 'Przyrzekam.',
            fn: () => {
              S.scene.answer = 'yes';
              nextScene(3);
            },
          },
          {
            text: 'Nie umiem czytać.',
            fn: () => {
              S.scene.answer = 'read';
              nextScene(3);
            },
          },
        ]);
      } else if (sc.step === 3) {
        if (sc.answer === 'read') say(d, 'Pan Dobromir', 10, 'To się naucz.', 'bol');
        else say(d, 'Pan Dobromir', 10, 'Wiedziałem.', 'bol');
        progress('Zostań z nim', applyFarewell);
      } else {
        para(d, 'Mistrz umiera. Jego rzeczy troczysz do siodła Chabra. Na trakcie zostało, co zbójom wypadło z rąk.');
        progress('Dalej', () => finishScene(true));
      }
    }
    if (sc.kind === 'thief') {
      para(d, 'Złodziej wyrywa kupcowi sakiewkę.');
      choices(d, [
        {
          text: 'Goń go.',
          meta: 'Koszt: 15 STA i 5 minut. Nagroda: 6 monet.',
          disabled: S.p.sta < 15,
          fn: () => resolveThief(true),
        },
        {
          text: 'Wołaj straż.',
          meta: 'Koszt: brak. Nagroda: brak.',
          fn: () => resolveThief(false),
        },
      ]);
    }
    if (sc.kind === 'campVictory') {
      locked = false;
      if (S.campSession.stage === 'afterDefense') {
        para(d, 'Obroniłeś obóz. Wybierz odpoczynek.');
        choices(d, [
          {
            text: 'Bezpieczne dwie godziny.',
            meta: 'Koszt: 2 godz. +50% maks. HP/mocy, pełna stamina i energia Chabra. Bez napadu.',
            fn: safeRecoveryAfterDefense,
          },
          {
            text: 'Odpoczynek do pełna.',
            meta:
              'Koszt: ' +
              fullRestHours() +
              ' godz. Ryzyko jednego słabszego napadu: ' +
              Math.round(campRisk(S.campSession.map, S.minutes, fullRestHours(), S.p.camp.level) * 5) / 10 +
              '%.',
            fn: fullRecoveryAfterDefense,
          },
          {
            text: 'Zwiń obóz.',
            meta: 'Koszt: brak. Bez regeneracji.',
            fn: () => returnFromCamp('Obóz zwinięty bez dalszego snu.'),
          },
        ]);
      } else {
        para(d, 'Druga grupa pokonana. Możesz dokończyć sen bez trzeciego ataku.');
        progress('Dokończ odpoczynek', finishSecondRecovery);
      }
    }
    scheduleScroll();
    return;
  }
  if (S.outcome) outcomeDialog();
}

function finishScene(checkpoint = false) {
  let kind = S.scene.kind;
  S.scene = null;
  locked = false;
  if (checkpoint || ['intro', 'skip', 'farewell', 'banditIntro'].includes(kind)) {
    history = [];
    pending = null;
  }
  closeDialog();
  render();
  save();
}

function addBag(i) {
  let st = i.kind === 'potion' ? S.p.bag.find((a) => a.potion === i.potion) : null;
  if (st) st.qty += i.qty;
  else if (i.kind === 'quest' || S.p.bag.filter((i) => i.kind !== 'quest').length < cap())
    S.p.bag.push(i);
  else map().drops.push({ x: hero().x, y: hero().y, item: i });
}

function resolveTraveller(help) {
  if (help && S.p.sta < 10) return;
  // v60: pomoc kosztuje giermka; nagroda za nią (zniżka u kupca w Brzezinie) jest ukryta do pierwszej rozmowy we wsi.
  S.flags.kupiec60 = help ? 1 : 0;
  if (help) {
    S.p.sta -= 10;
    addTime(20);
    addBag(potion('sta', 1));
  }
  S.scene = null;
  locked = false;
  S.outcome = {
    title: 'Wóz kupca',
    story: help
      ? 'Podważasz wóz drągiem, kupiec ciągnie za lejce. Wóz staje na kołach, ale skrzynie dalej leżą w błocie, a płótno wisi w strzępach. Kupiec dziękuje: „Niech wam Bóg wynagrodzi. Pozbieram ten bałagan, załatam, co się da, i dopiero ruszę do Brzeziny. Tam mnie znajdziecie.” Na koniec wciska ci do ręki flaszkę.'
      : 'Dobromir mówi, że do Brzeziny niedaleko i że ktoś po kupca wróci. Kupiec spluwa w błoto i zaczyna sam zbierać skrzynie.',
    changes: [help ? 'Koszt: 10 STA i 20 minut. Dostajesz miksturę staminy.' : 'Koszt: brak.'],
  };
  log(help ? 'Pomagasz postawić wóz Kupca Wojciecha.' : 'Jedziecie dalej bez kupca.');
  save();
  render();
  outcomeDialog();
}

function applyFarewell() {
  if (S.prologue.done) return;
  let m = S.master;
  S.prologue.done = true;
  S.prologue.knighted = true;
  m.alive = false;
  S.p.x = m.x;
  S.p.y = m.y;
  S.p.dir = m.dir;
  S.p.mounted = true;
  S.p.eq.weapon = {
    kind: 'gear',
    slot: 'weapon',
    name: 'Wysłużony miecz Dobromira',
    rarity: 0,
    stats: { str: 1, parry: 1 },
  };
  S.p.bag = S.p.bag.filter((i) => i.kind !== 'quest');
  addBag(book());
  let b = S.maps.forest.enemies.find((e) => e.id === 'brunonCamp');
  if (b) {
    b.hp = b.max = Math.max(22, 34 - S.story.bossWounds);
  }
  syncHorse();
  S.scene.step = 2;
  log('Dobromir zginął z ręki Brunona. Przejmujesz Chabra, księgę i rzeczy mistrza. Zapasy przepadły z jucznym koniem.');
  render();
  save();
  resumeScene();
}

function resolveThief(help) {
  if (help && S.p.sta < 15) return;
  if (help) {
    S.p.sta -= 15;
    S.p.gold += 6;
    addTime(5);
    S.flags.savedMerchant = true;
  }
  S.scene = null;
  locked = false;
  S.outcome = {
    title: 'Złodziej — wynik',
    story: help ? 'Odzyskujesz sakiewkę. Kupiec daje sześć monet.' : 'Straż reaguje za późno.',
    changes: [help ? 'Koszt: 15 STA i 5 minut. Nagroda: 6 monet.' : 'Koszt: brak.'],
  };
  log(S.outcome.story);
  save();
  render();
  outcomeDialog();
}

function outcomeDialog() {
  let o = S.outcome,
    d = open(o.title, 'outcome');
  para(d, o.story);
  for (let t of o.changes) para(d, t, 'numeric');
  progress('Dalej', closeDialog);
}

function discoverQuest() {
  S.quest.discovered = true;
  S.world.known.village = true;
  S.world.known.forest = true;
  S.world.interest.church = true;
  save();
}

function acceptQuest() {
  S.quest.stage = hasQuestItem('chalice') ? 'return' : 'accepted';
  discoverQuest();
  log('ZADANIE: odzyskaj kielich od Brunona Żelaznego w obozie na wschodzie.');
  save();
  priestDialog();
}

function completeQuest() {
  if (S.quest.stage === 'completed' || !hasQuestItem('chalice')) return;
  S.p.bag = S.p.bag.filter((i) => i.questId !== 'chalice');
  S.quest.stage = 'completed';
  S.quest.discovered = true;
  S.p.specialUnlocked = true;
  const poziom = S.p.level;
  Exp67.sync(S); // EXP za kielich (exp-v67.js)
  S.p.power = total('power', S.p);
  let b = S.p.bag.find((i) => i.questId === 'book');
  if (b) b.read = true;
  if (window.Pas53 && Pas53.daj) Pas53.daj(); else addBag(potion('power', 1)); // v89: jedna mikstura mocy przy pasie
  log('ZADANIE ukończone: kielich zwrócony do kościoła. Krótki zamach odblokowany.', 'heal');
  history = [];
  pending = null;
  save();
  let d = open('Kielich i księga — nagroda');
  say(
    d,
    'Ksiądz Mateusz',
    8,
    'Dobromir zostawił ci więcej niż ostrze. Objaśnię ci jego księgę, ale ćwiczyć musisz sam.',
  );
  para(
    d,
    'Zamach pieszy: 2 pola, siła do siła+3 obrażeń, Koszt: 12 STA i 1 Moc. Nagroda: 80 EXP i mikstura mocy przy pasie (+1 Moc).' +
      (S.p.level > poziom ? ' Awans na poziom ' + S.p.level + ' i punkt rozwoju.' : '') +
      ' W siodle ten atak jest niedostępny.',
    'numeric',
  );
  if (S.p.points) btn(d, 'Wybierz rozwój', () => panel('character'));
  progress('Wracam na szlak', closeDialog);
  render();
}

function priestDialog() {
  discoverQuest();
  let d = open('Ksiądz Mateusz');
  if (S.quest.stage === 'completed') {
    say(
      d,
      'Ksiądz Mateusz',
      8,
      'Kielich wrócił. Dobromir byłby dumny. Ćwicz krótki zamach na nogach.',
    );
    progress('Zakończ', closeDialog);
    return;
  }
  if (hasQuestItem('chalice')) {
    say(
      d,
      'Ksiądz Mateusz',
      8,
      'To nasz kielich. Brunon już nie będzie się nim chwalił. Oddaj go, a objaśnię księgę.',
    );
    choices(d, [
      {
        text: 'Oddaj kielich i poproś o naukę.',
        meta: 'Koszt: kielich. Nagroda: piesza umiejętność, awans, mikstura mocy.',
        fn: completeQuest,
      },
      { text: 'Wrócę później.', meta: 'Koszt: brak.', fn: closeDialog },
    ]);
    return;
  }
  if (S.quest.stage === 'notStarted') {
    say(d, 'Giermek', -1, 'Dobromir zostawił księgę. Zabił go przywódca zbójców, Brunon Żelazny.');
    say(d, 'Ksiądz Mateusz', 8, 'Dobromir nie żyje? Wiele mu zawdzięczałem. Niech mu ziemia lekką będzie.');
    say(
      d,
      'Ksiądz Mateusz',
      8,
      'Ten sam Brunon ograbił nasz kościół. Trzyma kielich w obozie na wschód stąd. Mówią, że wrócił tam ciężko ranny, z cudzą tarczą. Odzyskaj kielich, a pokażę ci naukę mistrza.',
    );
    choices(d, [
      {
        text: 'Odnajdę Brunona i odzyskam kielich.',
        meta: 'Koszt: brak opłaty. Cel: pokonaj Brunona, podnieś kielich i wróć.',
        fn: acceptQuest,
      },
      { text: 'Najpierw się przygotuję.', meta: 'Koszt: brak.', fn: closeDialog },
    ]);
  } else {
    say(
      d,
      'Ksiądz Mateusz',
      8,
      'Kielich ma Brunon. Pilnują go dwaj zbójcy. Wyjście do lasu jest na wschodzie.',
    );
    progress('Zakończ', closeDialog);
  }
}

function talk(n = null) {
  if (!canAct() || tutorialLock()) return;
  if (fighting()) {
    log('Rozmowy są dostępne poza walką.');
    render();
    return;
  }
  n = n || map().npcs.find((n) => Math.abs(n.x - hero().x) + Math.abs(n.y - hero().y) <= 1);
  if (!n) {
    log('Podejdź obok NPC.');
    render();
    return;
  }
  if (Math.abs(n.x - hero().x) + Math.abs(n.y - hero().y) > 1) {
    let d = open(n.name);
    say(d, n.name, n.type, 'Podejdź bliżej.');
    progress('Zakończ', closeDialog);
    return;
  }
  if (n.id === 'priest') {
    priestDialog();
    return;
  }
  let d = open(n.name);
  say(d, n.name, n.type, n.text || 'Kościół stoi na północy, ścieżką od studni.');
  progress('Zakończ rozmowę', closeDialog);
  log('Rozmowa: ' + n.name);
  save();
}

function questText() {
  return {
    notStarted: 'Porozmawiaj z księdzem o propozycji.',
    accepted: 'Pokonaj Brunona Żelaznego w obozie, podnieś kielich z kościoła i wróć.',
    foundBeforeQuest: 'Masz kielich z kościoła. Zanieś go księdzu.',
    return: 'Kielich w sakwie. Zwróć go księdzu.',
    completed: 'Kielich zwrócony. Nauka mistrza objaśniona.',
  }[S.quest.stage];
}

function questMarker(id) {
  if (!S.quest.discovered) return id === 'village' && S.world.visited.village ? '?' : '';
  if (S.quest.stage === 'notStarted') return id === 'village' ? '!' : '';
  if (S.quest.stage === 'accepted') return id === 'forest' ? '!' : '';
  if (['return', 'foundBeforeQuest'].includes(S.quest.stage)) return id === 'village' ? '!' : '';
  return '';
}

function regionTooltip(id) {
  let r = REGIONS[id],
    known = S.world.known[id] || S.world.visited[id];
  return known
    ? r.name +
        '\n' +
        r.desc +
        (S.quest.discovered && questMarker(id) === '!'
          ? '\nKielich i księga: ' + questText()
          : '') +
        '\nKliknięcie nie teleportuje.'
    : 'Nieodkryta okolica\n? oznacza możliwość zbadania, bez ujawniania misji.';
}

function renderQuestList(d) {
  let h = document.createElement('h3');
  h.textContent = 'Odkryte zadania';
  d.append(h);
  if (!S.quest.discovered) {
    para(d, 'Nie odkryłeś jeszcze żadnego zadania.', 'fine');
    return;
  }
  btn(d, 'Kielich i księga' + (S.quest.stage === 'completed' ? ' ✓' : ''), () => panel('quest'));
  para(d, questText(), 'fine');
}
