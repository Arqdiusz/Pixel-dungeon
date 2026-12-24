/* eq-v40.js — wspólny wygląd okien („Skóra i pergamin”) i nowy ekwipunek (v40)
 *
 * - Okna: pergaminowy arkusz, tytuł Cormorant, krzyżyk w rogu (jak na kartach), stopka tylko z przyciskiem dalej.
 * - Zakładki postaci: Postać · Ekwipunek · Chaber.
 * - Ekwipunek: ramki jak w PoE na przygaszonej sylwetce, potem Sakwa, Pas, Juki, Przedmioty fabularne.
 * - Karta przedmiotu (porównanie, wymagania, zestaw, akcje), karta worka z łupem, „+N monet”.
 * - Rozmowy z portretami SVG, mapa lokalna na pergaminie, obóz z prowiantem.
 * Logika przedmiotów jest w items-v40.js.
 */
(() => {
  'use strict';
  const K = (n) => window.Kolor(n); // kolor z aktualnego motywu (theme.css), do rysowania na canvasie
  const I = window.Items40,
    C = window.Chars39,
    esc = (s) =>
      String(s ?? '')
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;');
  document.body.classList.add('v40');
  const el = (tag, cls, html) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  };
  const RC = (r) => I.RCOL[Math.max(0, Math.min(4, r || 0))];
  const sgn = (v) => (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v);

  /* ── Okno: krzyżyk w rogu, stopka tylko z „dalej” ─────────────── */
  const xBtn = $('closeDialog');
  xBtn.innerHTML = icon('close');
  xBtn.setAttribute('aria-label', 'Zamknij okno');
  xBtn.classList.add('x40');
  $('dialog').insertBefore(xBtn, $('scrollCue'));
  const _open = open;
  open = function (title, v = null) {
    const d = _open(title, v);
    if (d) $('dialog').dataset.view = v || '';
    return d;
  };

  /* ── Zakładki postaci ─────────────────────────────────────────── */
  const TABS = [
    ['character', 'Postać', 'person'],
    ['gear', 'Ekwipunek', 'bag'],
    ['horse', 'Chaber', 'horse'],
  ];
  function tabs(d, cur) {
    const nav = el('nav', 'tabs40');
    nav.setAttribute('aria-label', 'Zakładki postaci');
    for (const [k, l, ic] of TABS) {
      const b = el('button', k === cur ? 'on' : '', icon(ic) + '<span>' + l + '</span>');
      if (k === cur) b.setAttribute('aria-current', 'page');
      b.onclick = () => panel(k);
      nav.append(b);
    }
    d.append(nav);
  }
  // Odświeżenie okna bez skoku przewijania.
  let keepScroll = null;
  function refresh(type) {
    keepScroll = $('dialogBody').scrollTop;
    panel(type);
  }
  function restoreScroll() {
    if (keepScroll != null) {
      const v = keepScroll;
      keepScroll = null;
      requestAnimationFrame(() => {
        $('dialogBody').scrollTop = v;
        scheduleScroll();
      });
    }
  }

  /* ── Ikony i kafelki ──────────────────────────────────────────── */
  const SCORE = { str: 2, hp: 0.5, sta: 0.5, regen: 1.5, parry: 0.7 };
  function better(it) {
    // ▲/▼ względem tego, co masz na sobie
    if (!it || it.kind !== 'gear' || asMaster()) return ''; // v62: w prologu nie porównujemy z rzeczami giermka
    if (I.lockedLvl(it)) return 'lock';
    const t = I.totalsWith(it);
    let s = 0;
    for (const k in SCORE) s += SCORE[k] * ((t.after[k] || 0) - (t.before[k] || 0));
    return s > 0.05 ? 'up' : s < -0.05 ? 'down' : 'same';
  }
  function tile(it, key, opts = {}) {
    if (!it) return `<span class="t40 free" aria-hidden="true">${opts.free || ''}</span>`;
    const cmp = opts.noCmp ? '' : better(it);
    const qty = it.qty > 1 ? `<b class="q40">×${it.qty}</b>` : '';
    const mark =
      cmp === 'lock'
        ? `<span class="lk40" title="Za niski poziom">${icon('lock')}</span>`
        : cmp === 'up'
          ? '<i class="ar40 up" title="Lepszy">▲</i>'
          : cmp === 'down'
            ? '<i class="ar40 down" title="Gorszy">▼</i>'
            : '';
    const warn =
      it.kind === 'gear' && !asMaster() && !I.lockedLvl(it) && I.missStr(it)
        ? '<i class="sw40" title="Za mało Siły">!</i>'
        : '';
    return `<button class="t40 r${it.rarity || 0}" data-k="${key}" aria-label="${esc(it.name)}${it.qty > 1 ? ', ' + it.qty + ' sztuk' : ''}">${C.itemSVG(it)}${qty}${mark}${warn}</button>`;
  }
  function statChips(it) {
    const f = I.factor(it),
      e = I.lockedLvl(it) || asMaster() ? it.stats : I.eff(it);
    return (
      I.STAT_ORDER.filter((k) => it.stats && it.stats[k])
        .map((k) => {
          const v = it.stats[k],
            ev = e[k],
            cut = v > 0 && ev !== v;
          return `<span class="ch40${v < 0 ? ' neg' : ''}${cut ? ' cut' : ''}">${sgn(cut ? ev : v)}${k === 'parry' ? '%' : ''} ${I.STAT[k]}${cut ? ` <s>${sgn(v)}</s>` : ''}</span>`;
        })
        .join('') +
      (it.pots ? `<span class="ch40">${it.pots} miejsca na mikstury</span>` : '') +
      (f < 1 && f >= 0 ? '' : '')
    );
  }
  function summary(it) {
    if (!it) return '';
    if (it.kind === 'gear') {
      const e = asMaster() ? it.stats : I.eff(it);
      const s = I.STAT_ORDER.filter((k) => e[k]).map(
        (k) => sgn(e[k]) + (k === 'parry' ? '%' : '') + ' ' + I.STAT[k],
      );
      if (it.pots) s.push(it.pots + ' mikstury');
      return I.KINDNAME[it.slot] + (s.length ? ' · ' + s.join(', ') : '');
    }
    if (it.kind === 'potion')
      return (
        '+' + I.POTGAIN[it.potion] + ' ' + { hp: 'życia', sta: 'staminy', power: 'mocy' }[it.potion]
      );
    if (it.kind === 'food') return I.FOOD[it.food][1];
    if (it.kind === 'mat') return I.MAT[it.mat][1];
    if (it.kind === 'gold') return 'Trafia prosto do sakiewki.';
    if (it.kind === 'quest') return 'Przedmiot fabularny';
    return '';
  }

  /* ── Karta przedmiotu ─────────────────────────────────────────── */
  // ctx: {from:'bag'|'eq'|'mistrz'|'belt'|'juki'|'drop', idx, slot, drop, food, back}
  // 'mistrz' (v62): rzecz, którą nosi Dobromir w prologu, tylko do oglądania
  function itemCard(it, ctx) {
    if (!it) return;
    const r = it.rarity || 0,
      gear = it.kind === 'gear';
    const mistrz = ctx.from === 'mistrz',
      inf = gear ? I.info(it) : null;
    if (mistrz && inf) Object.assign(inf, { desc: Dobromir62.opis(it) || inf.desc, src: '' });
    let kicker = gear
      ? I.RAR5[r] + ' · ' + I.KINDNAME[it.slot]
      : it.kind === 'potion'
        ? 'Mikstura'
        : it.kind === 'food'
          ? 'Prowiant'
          : it.kind === 'mat'
            ? 'Materiał'
          : it.kind === 'quest'
            ? 'Przedmiot fabularny'
            : it.kicker || 'Przedmiot';
    let sub = gear ? [inf.weight, inf.hands].filter(Boolean).join(' · ') : '';
    if (ctx.from === 'eq') sub = (sub ? sub + ' · ' : '') + 'założone';
    if (mistrz && gear) sub = (sub ? sub + ' · ' : '') + 'nosi Dobromir';
    if (ctx.from === 'belt') sub = 'w pasie';
    if (ctx.from === 'juki') sub = 'w jukach przy siodle';
    if (ctx.from === 'drop') sub = (sub ? sub + ' · ' : '') + 'w worku';
    if (gear && it.cudzy) sub = (sub ? sub + ' · ' : '') + 'cudzy: −20%, dopasuje rzemieślnik';
    let h = `<div class="ic40Head"><div class="ic40Icon r${r}">${C.itemSVG(it, gear && it.slot === 'weapon' ? 'slot' : 'tile')}</div><div class="ic40Name"><span class="c39Kicker" style="color:${RC(r)}">${kicker}</span><h3 class="c39Title" style="color:${r >= 1 ? RC(r) : '#2b1d12'}">${esc(it.name)}${it.qty > 1 ? ' <small>×' + it.qty + '</small>' : ''}</h3>${sub ? `<p class="c39Sub">${esc(sub)}</p>` : ''}</div></div>`;
    if (gear) {
      const lk = I.lockedLvl(it),
        miss = I.missStr(it);
      const st = lk
        ? [
            'lock',
            'Zablokowane: wymaga poziomu ' +
              it.lvl +
              '. Widzisz, co daje, ale jeszcze go nie założysz.',
          ]
        : miss
          ? [
              'warn',
              'Za mało Siły o ' +
                miss +
                ': bonusy −' +
                Math.min(100, miss * 25) +
                '% (liczy się Siła bez ekwipunku: ' +
                I.baseStr() +
                ').',
            ]
          : ['ok', 'Możesz nosić z pełnymi bonusami.'];
      if (!asMaster()) h += `<div class="req40 ${st[0]}"><b>Wymaga: poziom ${it.lvl || 1}${it.str ? ' · Siła ' + it.str : ''}</b><span>${st[1]}</span></div>`;
      h += `<div class="chips40">${statChips(it) || '<span class="ch40 dim">Bez premii do cech</span>'}</div>`;
      if (ctx.from !== 'eq' && !lk && !asMaster()) {
        const t = I.totalsWith(it),
          rows = [
            ['hp', 'Życie'],
            ['sta', 'Stamina'],
            ['str', 'Siła'],
            ['parry', 'Parowanie'],
            ['regen', 'Regeneracja'],
          ];
        const cur = S.p.eq[it.slot];
        h += `<div class="cmp40"><span class="c39Kicker">Po założeniu ${cur ? '(zamiast: ' + esc(cur.name) + ')' : '(miejsce puste)'}</span><table>${rows
          .map(([k, l]) => {
            const a = t.before[k] || 0,
              b = t.after[k] || 0,
              d = b - a;
            return `<tr><th>${l}</th><td>${a}${k === 'parry' ? '%' : ''}</td><td class="arr">→</td><td><b>${b}${k === 'parry' ? '%' : ''}</b></td><td class="${d > 0 ? 'up' : d < 0 ? 'down' : ''}">${d ? sgn(d) : '—'}</td></tr>`;
          })
          .join(
            '',
          )}</table>${it.hands === 2 && S.p.eq.left ? '<p class="note40">Broń dwuręczna: tarcza wróci do sakwy.</p>' : ''}${it.slot === 'left' && S.p.eq.weapon && S.p.eq.weapon.hands === 2 ? '<p class="note40">Trzymasz broń dwuręczną: wróci do sakwy.</p>' : ''}</div>`;
      }
      h += `<p class="desc40">${esc(inf.desc)}</p>`;
      if (inf.roll) h += `<p class="roll40">${esc(inf.roll)}.</p>`;
      if (inf.src) h += `<p class="roll40"><b>Skąd:</b> ${esc(inf.src)}</p>`;
      for (const s of I.setOf(it)) {
        const act = I.activeSets().find((x) => x.id === s.id),
          n = act
            ? act.n
            : Object.entries(s.parts).filter(
                ([sl, b]) => S.p.eq[sl] && !S.p.eq[sl].uniq && S.p.eq[sl].base === b,
              ).length;
        const parts = Object.entries(s.parts)
          .map(([sl, b]) => {
            const on = S.p.eq[sl] && !S.p.eq[sl].uniq && S.p.eq[sl].base === b;
            return `<li class="${on ? 'on' : ''}">${esc(I.CAT[sl][b][0])}</li>`;
          })
          .join('');
        const bon = (o) =>
          Object.entries(o)
            .map(([k, v]) => sgn(v) + (k === 'parry' ? '%' : '') + ' ' + I.STAT[k].toLowerCase())
            .join(', ');
        h += `<div class="set40"><b>Zestaw: ${esc(s.name)}</b> <span>${n}/${Object.keys(s.parts).length} założone</span><ul class="parts40">${parts}</ul><ul class="bon40"><li class="${n >= 2 ? 'on' : ''}">2 części: ${bon(s.b2)}</li><li class="${n >= 4 ? 'on' : ''}">4 części: ${bon(s.b4)}</li></ul></div>`;
      }
    } else if (it.kind === 'potion') {
      h += `<div class="chips40"><span class="ch40">+${I.POTGAIN[it.potion]} ${{ hp: 'życia', sta: 'staminy', power: 'mocy' }[it.potion]}</span></div><p class="desc40">${ctx.from === 'belt' ? 'Łyk z pasa w walce nie kosztuje tury.' : ctx.from === 'juki' ? 'Z juk pijesz poza walką albo w walce z siodła, za turę.' : 'Z sakwy pijesz w walce za turę. Z pasa łyk nic nie kosztuje.'}</p>`;
    } else if (it.kind === 'food') {
      h += `<p class="desc40">${esc(I.FOOD[it.food][1])}</p><p class="roll40">${esc(window.Meals44 ? Meals44.foodInfo(it.food) : '')}</p><p class="roll40">${S.survival && S.survival.hunger === 'hungry' ? '<b>Jesteś głodny.</b> ' : ''}Stos do ${I.STACK} sztuk · Sakwa ${I.bagCount()}/${cap()} · Juki ${I.jukiUsed()}/${I.JUKI_SLOTS}</p>`;
    } else if (it.kind === 'mat') {
      h += `<p class="desc40">${esc(I.MAT[it.mat][1])}</p><p class="roll40">Masz razem ${I.countMat(it.mat)} · Stos do ${I.STACK} sztuk</p>`;
    } else if (it.kind === 'quest') {
      h += `<p class="desc40">${mistrz ? esc(Dobromir62.KSIEGA) : it.questId === 'chalice' ? 'Srebrny kielich z kościoła w Brzezinach. Zanieś go księdzu Mateuszowi.' : it.questId === 'book' ? 'Księga Dobromira. ' + (it.read ? 'Ksiądz objaśnił Ci zamach.' : 'Pokaż ją księdzu Mateuszowi.') : esc(it.desc || '')}</p><p class="roll40">Nie zajmuje miejsca w sakwie i nie da się jej wyrzucić.</p>`;
    } else if (it.desc) {
      // v60.1: inne przedmioty (np. opatrunek z prolog-v60.js) mają własny opis
      h += `<p class="desc40">${esc(it.desc)}</p>`;
    }
    h += '<p class="err40" role="alert" hidden></p><div class="acts40"></div>';
    const box = Card39.show(h, 'item40');
    const acts = box.querySelector('.acts40'),
      err = box.querySelector('.err40');
    const fail = (m) => {
      if (m) {
        err.textContent = m;
        err.hidden = false;
        return true;
      }
      return false;
    };
    const done = () => {
      Card39.close();
      if (ctx.back) ctx.back();
    };
    const add = (label, fn, primary, cls) => {
      const b = el('button', 'b40' + (primary ? ' p' : '') + (cls ? ' ' + cls : ''), label);
      b.onclick = () => fn(b);
      acts.append(b);
      return b;
    };
    const confirmDiscard = (b, fn) => {
      if (b.dataset.sure) fn();
      else {
        b.dataset.sure = '1';
        b.textContent = 'Na pewno wyrzucić?';
        b.classList.add('warn');
      }
    };
    // v51: czynności przy przedmiotach fabularnych (np. czytanie księgi), dostarcza window.QuestAkcje(it) → [[etykieta, fn]]
    if (it.kind === 'quest' && !mistrz && window.QuestAkcje)
      for (const [l, fn] of window.QuestAkcje(it))
        add(
          l,
          () => {
            Card39.close();
            fn();
          },
          true,
        );
    // v60.1: czynności przy innych przedmiotach (np. „Opatrz ranę”), dostarcza window.PrzedmiotAkcje(it, ctx) → [[etykieta, fn]]
    if (!gear && it.kind !== 'quest' && window.PrzedmiotAkcje)
      for (const [l, fn] of window.PrzedmiotAkcje(it, ctx))
        add(
          l,
          () => {
            const m = fn();
            if (!fail(m)) done();
          },
          true,
        );
    if (gear && !mistrz) {
      const lkL = I.lockedLvl(it);
      const turn = fighting() && it.slot === 'weapon' ? ' (tura)' : '';
      if (ctx.from === 'bag' || ctx.from === 'juki') {
        const wb = add(
          lkL ? 'Załóż od poziomu ' + it.lvl : 'Załóż' + turn,
          () => {
            if (!fail(I.wear(it, ctx.from))) done();
          },
          !lkL,
        );
        wb.disabled = lkL;
        if (!fighting())
          add(ctx.from === 'bag' ? 'Do juk' : 'Do sakwy', () => {
            if (!fail(I.moveItem(ctx.from, ctx.idx, ctx.from === 'bag' ? 'juki' : 'bag'))) done();
          });
        if (!fighting())
          add('Wyrzuć', (b) =>
            confirmDiscard(b, () => {
              if (!fail(I.discard(it))) done();
            }),
          );
      }
      if (ctx.from === 'eq' && !fighting())
        add(
          'Zdejmij do sakwy',
          () => {
            if (!fail(I.unwear(it.slot))) done();
          },
          true,
        );
      if (ctx.from === 'drop') {
        if (!lkL && !I.gearLock())
          add(
            'Załóż',
            () => {
              if (!fail(I.wear(it, 'drop', ctx.drop))) done();
            },
            true,
          );
        add(
          'Zabierz do sakwy',
          () => {
            if (!fail(I.take(ctx.drop))) done();
          },
          lkL || !!I.gearLock(),
        );
      }
      const lk = ctx.from === 'juki' ? I.jukiAccess() || I.gearLock(it.slot) : I.gearLock(it.slot);
      if (lk && ctx.from !== 'drop') {
        err.textContent = lk;
        err.hidden = false;
      } else if (fighting() && it.slot === 'weapon' && ctx.from !== 'eq' && ctx.from !== 'drop') {
        err.textContent = 'Zmiana broni w walce kosztuje turę.';
        err.hidden = false;
      }
    } else if (it.kind === 'potion') {
      if (ctx.from === 'belt') {
        add(
          'Wypij',
          () => {
            Card39.close();
            const m = I.drink('belt', ctx.idx);
            if (m) log(m, 'miss');
            render();
          },
          true,
        );
        add('Do sakwy', () => {
          if (!fail(I.fromBelt(ctx.idx))) done();
        });
      }
      if (ctx.from === 'bag' || ctx.from === 'juki') {
        add(
          'Wypij' + (fighting() ? ' (tura)' : ''),
          () => {
            Card39.close();
            const m = I.drink(ctx.from, ctx.idx);
            if (m) log(m, 'miss');
            render();
          },
          true,
        );
        if (!fighting()) {
          add('Do pasa', () => {
            if (!fail(I.toBelt(ctx.idx, ctx.from))) done();
          });
          add(ctx.from === 'bag' ? 'Do juk' : 'Do sakwy', () => {
            if (!fail(I.moveItem(ctx.from, ctx.idx, ctx.from === 'bag' ? 'juki' : 'bag'))) done();
          });
          add('Wyrzuć', (b) =>
            confirmDiscard(b, () => {
              if (!fail(I.discard(it))) done();
            }),
          );
        } else if (ctx.from === 'juki')
          add('Do sakwy (tura)', () => {
            if (!fail(I.moveItem('juki', ctx.idx, 'bag'))) done();
          });
      }
      if (ctx.from === 'drop')
        add(
          'Zabierz',
          () => {
            if (!fail(I.take(ctx.drop))) done();
          },
          true,
        );
    } else if (it.kind === 'food' || it.kind === 'mat') {
      if (ctx.from === 'bag' || ctx.from === 'juki') {
        const M = window.Meals44,
          edible = it.kind === 'food' && M && !M.canEat(it.food);
        if (edible)
          add(
            it.food === 'fruit' ? 'Przekąś' : 'Zjedz',
            () => {
              if (!fail(I.eat(ctx.from, ctx.idx))) done();
            },
            true,
          );
        if (!fighting())
          add(
            ctx.from === 'bag' ? 'Do juk' : 'Do sakwy',
            () => {
              if (!fail(I.moveItem(ctx.from, ctx.idx, ctx.from === 'bag' ? 'juki' : 'bag'))) done();
            },
            !edible,
          );
        else if (ctx.from === 'juki')
          add('Do sakwy (tura)', () => {
            if (!fail(I.moveItem('juki', ctx.idx, 'bag'))) done();
          });
        if (!fighting())
          add('Wyrzuć', (b) =>
            confirmDiscard(b, () => {
              if (!fail(I.discard(it))) done();
            }),
          );
        if (ctx.from === 'juki') {
          const w = I.jukiAccess();
          if (w) {
            err.textContent = w;
            err.hidden = false;
          }
        }
      }
      if (ctx.from === 'drop')
        add(
          'Zabierz',
          () => {
            if (!fail(I.take(ctx.drop))) done();
          },
          true,
        );
    }
    if (ctx.back && ctx.from === 'drop')
      add('Wróć do worka', () => {
        Card39.close();
        ctx.back();
      });
    if (!acts.children.length) acts.remove();
  }
  // Pusty slot: przedmioty z sakwy, które tam pasują.
  function slotCard(slot) {
    const list = S.p.bag
      .map((it, i) => [it, i])
      .filter(([it]) => it.kind === 'gear' && it.slot === slot);
    let h = `<span class="c39Kicker">Puste miejsce</span><h3 class="c39Title">${I.SLOTNAME[slot]}</h3>`;
    h += list.length
      ? `<p class="c39Sub">Wybierz z sakwy, co założyć.</p><div class="lrows40">${list.map(([it, i]) => `<button class="lr40" data-i="${i}">${tile(it, 'x', { noCmp: true }).replace('<button', '<span').replace('</button>', '</span>')}<span><b style="color:${RC(it.rarity)}">${esc(it.name)}</b><small>${esc(summary(it))}${I.lockedLvl(it) ? ' · wymaga poziomu ' + it.lvl : ''}</small></span></button>`).join('')}</div>`
      : `<p>${slot === 'ring' ? 'Pierścienia jeszcze nie masz. Zdarzają się u zbójców.' : 'W sakwie nie ma nic na to miejsce. Łup z pokonanych wrogów leży w workach na mapie.'}</p>`;
    const box = Card39.show(h, 'item40');
    box.querySelectorAll('.lr40').forEach(
      (b) =>
        (b.onclick = () => {
          const it = S.p.bag[+b.dataset.i];
          itemCard(it, { from: 'bag', idx: +b.dataset.i, back: () => refresh('gear') });
        }),
    );
  }

  /* ── Ekwipunek ────────────────────────────────────────────────── */
  // v61.1: układ z design/ui-zlota-kuta/ (A1): kolumny slotów po bokach wygaszonego giermka z orężem.
  // Pas i pierścień leżą w sekcji Pas (mikstury-v53.js), juki mają własną sekcję.
  const KOLUMNY = [
    ['weapon', 'left', 'podreczna'],
    ['helm', 'armor', 'gloves', 'boots'],
  ];
  function frame(slot) {
    const a = hero(), // v62: w prologu rzeczy Dobromira
      it = a.eq[slot];
    const two = slot === 'left' && !it && a.eq.weapon && a.eq.weapon.hands === 2;
    const inner = it ? C.itemSVG(it, slot === 'weapon' ? 'kadr' : 'slot') : two ? '<small>zajęta</small>' : '';
    const warn = it && !asMaster() && I.missStr(it) ? '<i class="sw40" title="Za mało Siły">!</i>' : '';
    const flaga = it ? `<b class="lv40" aria-hidden="true">${it.rarity || 0}</b>` : '';
    const opis = it ? esc(it.name) + ', ' + I.RAR5[it.rarity || 0].toLowerCase() : two ? 'zajęte przez broń dwuręczną' : 'pusto';
    return `<div class="sw61"><span>${I.SLOTNAME[slot]}</span><button class="fr40${it ? '' : ' empty'}${two ? ' two' : ''}" data-slot="${slot}"${it ? ` style="--r:${RC(it.rarity)}"` : ''} aria-label="${I.SLOTNAME[slot]}: ${opis}">${inner}${flaga}${warn}</button></div>`;
  }
  function gearPanel() {
    const d = open('Ekwipunek', 'equipment32');
    if (!d) return;
    tabs(d, 'gear');
    const p = S.p,
      m = asMaster(), // v62: w prologu okno pokazuje Dobromira, giermek ma tylko „Niesie Zbyszko”
      near = I.horseNear();
    const [lewa, prawa] = KOLUMNY.map((k) => '<div class="kol61">' + k.map(frame).join('') + '</div>');
    const board = el(
      'section',
      'board40',
      lewa + `<div class="lalka61" aria-hidden="true">${window.Grafiki61.lalka()}</div>` + prawa,
    );
    board.setAttribute('aria-label', 'Założone przedmioty');
    d.append(
      el('div', 'eqTop40', m ? `<span class="gold40">Pan Dobromir · poziom ${hero().level}</span>` : `<span class="gold40">${C.miscSVG('coin')}<b>${p.gold}</b> monet · poziom ${p.level}</span>`),
      board,
    );
    const sets = m ? [] : I.activeSets();
    if (sets.length)
      d.append(
        el(
          'p',
          'sets40',
          sets
            .map(
              (s) =>
                `<b>${esc(s.name)}</b> (${s.n} części): ` +
                Object.entries(s.bonus)
                  .map(
                    ([k, v]) => sgn(v) + (k === 'parry' ? '%' : '') + ' ' + I.STAT[k].toLowerCase(),
                  )
                  .join(', '),
            )
            .join('<br>'),
        ),
      );
    // Pas: treść wstawia mikstury-v53.js (flaszki), obok pas jako rzecz i pierścień
    let s = m ? '' : '<section class="sec40" id="pas40"></section>';
    // Sakwa
    const bag = p.bag.map((it, i) => [it, i]).filter(([it]) => it.kind !== 'quest');
    const free = Math.max(0, cap() - bag.length);
    let sakwa = `<section class="sec40" id="sakwa40"><header><h3>${m ? 'Niesie Zbyszko' : 'Sakwa'}</h3><span>${bag.length} / ${cap()}</span></header><div class="grid40">`;
    sakwa +=
      bag.map(([it, i]) => tile(it, 'bag:' + i)).join('') +
      Array.from({ length: free }, () => tile(null, '')).join('');
    sakwa += `</div><p class="hint40">${m ? 'Sakwę, sakiewkę i pas z flaszkami nosi giermek. Z sakwy poda Dobromirowi miksturę.' : '▲ ▼ lepszy lub gorszy od tego, co masz na sobie. Kłódka: za niski poziom. Wykrzyknik: za mało Siły.'}</p></section>`;
    if (!m) s += sakwa;
    // Juki
    const jk = I.jukiList()
      .map((it, i) => [it, i])
      .filter(([it]) => it.kind !== 'quest');
    s += `<section class="sec40${near ? '' : ' away'}" id="juki40"><header><h3>Juki przy siodle</h3><span><i class="dot40 ${near ? 'on' : ''}"></i>${near ? 'Chaber obok' : 'Chaber daleko'} · ${I.jukiUsed()} / ${I.JUKI_SLOTS}</span></header>`;
    s += `<div class="grid40">${jk.map(([it, i]) => tile(it, 'juki:' + i, { noCmp: it.kind !== 'gear' })).join('')}${Array.from({ length: Math.max(0, I.JUKI_SLOTS - I.jukiUsed()) }, () => tile(null, '')).join('')}</div>`;
    s += `<p class="hint40">${near ? 'Prowiant, składniki, mikstury i zapasowa broń. W walce sięgniesz tu tylko z siodła, za turę.' : 'Gdy Chabra nie ma obok, juki są niedostępne.'}</p></section>`;
    // Fabularne
    const q = p.bag.map((it, i) => [it, i]).filter(([it]) => it.kind === 'quest');
    if (m) q.unshift([book(), 'ksiega']);
    s += `<section class="sec40" id="fab40"><header><h3>Przedmioty fabularne</h3><span>nie zajmują miejsca</span></header>${q.length ? `<div class="grid40 row">${q.map(([it, i]) => tile(it, 'bag:' + i, { noCmp: true })).join('')}</div>` : '<p class="hint40">Na razie nic.</p>'}</section>`;
    if (m) s += sakwa;
    d.insertAdjacentHTML('beforeend', s);
    if (window.Pas53 && !m) window.Pas53.pokaz(document.getElementById('pas40'), frame);
    for (const k of d.children) if (k !== board && !k.classList.contains('tabs40')) k.dataset.kol = 'p';
    d.querySelectorAll('.fr40[data-slot]').forEach(
      (b) =>
        (b.onclick = () => {
          const sl = b.dataset.slot;
          const it = hero().eq[sl];
          if (it) itemCard(it, { from: m ? 'mistrz' : 'eq', slot: sl, back: () => refresh('gear') });
          else if (!m) slotCard(sl);
        }),
    );
    d.querySelectorAll('.t40[data-k]').forEach(
      (b) =>
        (b.onclick = () => {
          const [src, k] = b.dataset.k.split(':'),
            back = () => refresh('gear');
          if (k === 'ksiega') return itemCard(book(), { from: 'mistrz', back });
          if (src === 'bag') {
            const it = S.p.bag[+k];
            itemCard(it, { from: 'bag', idx: +k, back });
          }
          if (src === 'belt')
            itemCard(
              { kind: 'potion', potion: S.p.belt[+k], name: I.POTNAME[S.p.belt[+k]], rarity: 0 },
              { from: 'belt', idx: +k, back },
            );
          if (src === 'juki') {
            const it = I.jukiList()[+k];
            if (it) itemCard(it, { from: I.jukiAccess() ? 'none' : 'juki', idx: +k, back });
          }
        }),
    );
    restoreScroll();
    scheduleScroll();
  }

  /* ── Postać ───────────────────────────────────────────────────── */
  // v61.1: układ zakładki z design/ui-zlota-kuta/ (A1): karta przed drzewem, obok imię, tytuł i cechy, niżej paski i ataki.
  const ZN = {
    'Życie': '<path d="M12 20C5 15 3 11 3 8.2a4.2 4.2 0 0 1 9-1.6 4.2 4.2 0 0 1 9 1.6C21 11 19 15 12 20z"/>',
    Stamina: '<path d="M13 2 5 13h6l-1 9 9-12h-6z"/>',
    Moc: '<path d="M4 18C6 9 13 4 21 4"/><path d="M15 3l6 1-2 5"/>',
    Chaber: '<path d="M6 4v7a6 6 0 0 0 12 0V4"/><path d="M4.5 4h3M16.5 4h3M8.6 8.5h.01M15.4 8.5h.01M10 14.6h.01M14 14.6h.01"/>',
    'SIŁA': '<path d="M4 5h10v6H4z"/><path d="M9 11v10M14 8h5"/>',
    PAROWANIE: '<path d="M4 4l16 16M20 4 4 20"/><path d="M4 16l4 4M16 20l4-4"/>',
    'REGEN. STA': '<path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/>',
    tytul: '<path d="M12 21V9"/><path d="M12 12c-3 0-5-2-5-5 3 0 5 2 5 5zM12 12c3 0 5-2 5-5-3 0-5 2-5 5zM12 17c-3 0-5-2-5-5 3 0 5 2 5 5zM12 17c3 0 5-2 5-5-3 0-5 2-5 5z"/>',
    cel: '<path d="M2 12c4-6 16-6 20 0-4 6-16 6-20 0z"/><circle cx="12" cy="12" r="3"/>',
  };
  const zn = (k) => `<svg class="zn61" viewBox="0 0 24 24" aria-hidden="true">${ZN[k] || ZN.cel}</svg>`;
  function kartaPostaci(d) {
    const o = Card38.hero(), a = hero(), m = asMaster(), H = Card38.help, bron = a.eq && a.eq.weapon;
    const tytul = m ? 'Rycerz' : Zadania.tytul(S.slawa ? S.slawa.pkt : 0);
    const karta = el('div', 'c39 card inpanel hero post61', `<div class="c39Fig">${C.svgFor('hero', 'karta')}</div>
<div class="cechy61"><h3 class="imie61">${m ? 'Dobromir' : 'Zbyszko'}</h3><${m ? 'span' : 'button'} class="tytul61">${zn('tytul')}<span>${esc(tytul)}</span></${m ? 'span' : 'button'}>
${o.tiles.map((t) => `<div class="c39Tile">${zn(t.label)}<b>${t.v}</b><small>${H(t.tip, t.label)}</small></div>`).join('')}</div>`);
    const walka = el('div', 'c39 inpanel walka61', `<div class="paski61">${o.bars.filter((b) => b.max > 0).map((b) => `<div class="pasek61">${zn(b.label)}<div class="c39Bar"><b>${H(b.tip, b.label)}</b><span><i style="width:${Math.round((Math.max(0, b.v) / b.max) * 100)}%;background:${b.col}"></i></span></div><em>${Math.max(0, b.v)}/${b.max}</em></div>`).join('')}</div>
<header class="atakiH61"><h3>Ataki</h3>${bron ? `<small>Broń główna: <button class="zkLink">${esc(bron.name)}</button></small>` : ''}</header>
${o.attacks.map((r) => `<div class="c39Atk${r.locked ? ' locked' : ''}"><span class="c39AtkIc">${icon(r.name === 'Szarża' ? 'charge' : { normal: 'weapon', special: 'strong', power: 'special', react: 'shield' }[r.dot] || 'weapon')}</span><div><b>${H(r.tip, r.name)}</b><small>${[r.range !== '—' && 'Zasięg ' + r.range, `<span class="${r.short ? 'bad40' : ''}">${r.cost}</span>`, r.dmg !== '—' && 'obrażenia ' + r.dmg].filter(Boolean).join(' · ')}</small>${r.sub ? `<small>${r.sub}</small>` : ''}</div></div>`).join('')}`);
    d.append(karta, walka);
    const t = karta.querySelector('button.tytul61');
    if (t)
      t.onclick = () => {
        const box = Card39.show(`<h3 class="c39Title">Sława</h3><div class="sl61"></div><p class="hint40">Sławę dają ukończone zadania i dobre imię. Zła sława ją odbiera. Szczegóły są w dzienniku zadań na mapie świata.</p>`, 'info');
        Zadania.slawaBox(box.querySelector('.sl61'));
      };
    const w = walka.querySelector('.zkLink');
    if (w) w.onclick = () => itemCard(bron, { from: m ? 'mistrz' : 'eq', slot: 'weapon', back: () => refresh('character') });
  }
  function characterPanel40() {
    const d = open('Postać', 'character');
    if (!d) return;
    tabs(d, 'character');
    const a = hero();
    kartaPostaci(d);
    const rows = [
      ['hp', 'Życie'],
      ['sta', 'Stamina'],
      ['power', 'Moc'],
      ['str', 'Siła'],
      ['regen', 'Regeneracja'],
    ];
    const base = (k) =>
      k === 'power' && a === S.p ? (a.specialUnlocked ? 20 + a.level - 1 : 0) : a.base[k];
    const sum = (l) => l.reduce((x, y) => x + y.value, 0);
    let t = `<section class="sec40"><header><h3>Cechy</h3><span>${a.name} · poziom ${a.level}</span></header><table class="tbl40"><thead><tr><th>Cecha</th><th>Baza</th><th>Ekwipunek</th><th>Chwilowe</th><th>Razem</th></tr></thead><tbody>`;
    for (const [k, l] of rows) {
      const e = sum(equipment(k, a)),
        f = sum(effects(k, a));
      t += `<tr><th>${l}</th><td>${base(k)}</td><td class="${e > 0 ? 'up' : e < 0 ? 'down' : ''}">${e ? sgn(e) : '—'}</td><td>${f ? sgn(f) : '—'}</td><td><b>${total(k, a)}</b></td></tr>`;
    }
    const pi = parryItems(a),
      pe = sum(pi);
    t += `<tr><th>Parowanie</th><td>${a.parryBase}%</td><td class="${pe ? 'up' : ''}">${pe ? sgn(pe) + '%' : '—'}</td><td>${a.parryTraining ? '+' + a.parryTraining + '%' : '—'}</td><td><b>${parryChance(a)}%</b></td></tr>`;
    t += `</tbody></table><p class="hint40">Parowanie: baza, rozwój i ekwipunek, najwyżej 50%. Po udanym parowaniu zwykły atak +20%.</p></section>`;
    d.insertAdjacentHTML('beforeend', t);
    if (S.p.points && !asMaster()) {
      const sec = el(
        'section',
        'sec40',
        `<header><h3>Punkty rozwoju</h3><span>${S.p.points} do rozdania</span></header>`,
      );
      d.append(sec);
      choices(sec, [
        {
          text: 'Wytrzymałość.',
          meta: 'Koszt: 1 punkt. +4 do maks. życia.',
          disabled: fighting(),
          fn: () => spendPoint('hp'),
        },
        {
          text: 'Siła.',
          meta: 'Koszt: 1 punkt. +1 Siły (liczy się też do wymagań broni).',
          disabled: fighting(),
          fn: () => spendPoint('str'),
        },
        {
          text: 'Parowanie.',
          meta: 'Koszt: 1 punkt. +4 pp. Limit 50%.',
          disabled: fighting() || parryChance(S.p) >= 50,
          fn: () => spendPoint('parry'),
        },
      ]);
    }
    // v60.1: efekty (np. krwawienie) i rzeczy Dobromira w prologu (samouczek 2.4a, design/PROLOG.md)
    const ef = (a.effects || []).filter((e) => e.turns > 0 && !e.boost53);
    if (ef.length)
      d.insertAdjacentHTML(
        'beforeend',
        `<section class="sec40" id="efekty40"><header><h3>Efekty</h3><span>${ef.length}</span></header><ul class="list40">${ef.map((e) => `<li><b>${esc(e.name)}</b>${e.opis ? ': ' + esc(e.opis) : ''}</li>`).join('')}</ul><p class="hint40">Efekty widać w karcie. Część mija sama, część trzeba opatrzyć.</p></section>`,
      );
    if (asMaster()) {
      const sec = el(
        'section',
        'sec40',
        `<header><h3>Rzeczy Dobromira</h3></header><p class="hint40">Miecz, tarczę i zbroję obejrzysz w zakładce Ekwipunek. Swoich rzeczy Dobromir nie zmienia. Juki wiszą przy siodle Chabra: sięgniesz do nich, gdy koń stoi obok.</p>`,
      );
      d.append(sec);
      choices(sec, [
        {
          text: 'Juki Chabra.',
          meta: I.horseNear() ? 'Chaber stoi obok.' : 'Chabra nie ma obok: podejdź do konia.',
          fn: () => {
            panel('gear');
            requestAnimationFrame(() => {
              const j = document.getElementById('juki40');
              if (j) j.scrollIntoView({ block: 'start' });
            });
          },
        },
      ]);
    }
    const ls = (S.prologue && S.prologue.choices) || [];
    if (ls.length && !asMaster())
      d.insertAdjacentHTML(
        'beforeend',
        `<section class="sec40"><header><h3>Lekcje mistrza</h3></header><ul class="list40">${ls.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>`,
      );
    for (const k of d.children) if (!k.matches('.post61,.tabs40')) k.dataset.kol = 'p';
    restoreScroll();
    scheduleScroll();
  }

  /* ── Chaber ───────────────────────────────────────────────────── */
  function horsePanel40() {
    const d = open('Chaber', 'horse');
    if (!d) return;
    tabs(d, 'horse');
    const h = S.p.horse,
      near = I.horseNear();
    const card = el('div', 'c39 card inpanel horse40');
    card.innerHTML = `<div class="c39Head"><div><h3 class="c39Title">${esc(h.name || 'Chaber')}</h3><p class="c39Sub">Koń bojowy · poziom ${h.level} · wprawa ${h.training}/3 · ${mounted() ? 'w siodle' : near ? 'stoi obok' : 'daleko'}</p></div></div>
<div class="c39Bars"><div class="c39Bar"><b>Energia</b><span><i style="width:${Math.round((h.power / h.maxPower) * 100)}%;background:var(--horse)"></i></span><em>${Math.round(h.power)}/${h.maxPower}</em></div></div>
<div class="c39Body"><div class="c39Fig horseFig40">${C.svgFor('chaber', 'full')}</div><div class="c39Side">
<div class="c39Tile"><b>${22 + 2 * h.level}–${30 + 2 * h.level}</b><small>Szarża</small></div>
<div class="c39Tile"><b>2</b><small>Ruchy w siodle</small></div>
<div class="c39Tile"><b>${I.jukiUsed()}/${I.JUKI_SLOTS}</b><small>Juki</small></div></div></div>`;
    d.append(card);
    d.insertAdjacentHTML(
      'beforeend',
      `<section class="sec40"><header><h3>Jazda i szarża</h3></header><ul class="list40">
<li><b>Stęp:</b> 1 pole na krok, Chaber odpoczywa po drodze.</li>
<li><b>Galop:</b> kilka pól na krok, męczy Chabra.</li>
<li><b>Szarża:</b> 15 energii i 6 STA, cel dokładnie 2 pola po prostej, potem bezpieczny odjazd o 2 pola.</li>
<li><b>Obrona w siodle:</b> do +3 energii konia; Twoja stamina po turze rośnie jak przy obronie pieszo.</li>
<li><b>Rozwój:</b> 3 trafione szarże dają poziom, +5 maks. energii i +2 obrażeń.</li>
<li><b>Juki:</b> ${I.JUKI_SLOTS} miejsc przy siodle, także na broń. Sięgasz do nich, gdy Chaber stoi najwyżej 3 pola od Ciebie albo z siodła. W walce tylko z siodła, za turę.</li></ul></section>`,
    );
    const acts = el('div', 'acts40');
    const b = el('button', 'b40 p', mounted() ? 'Zsiądź' : near ? 'Dosiądź' : 'Gwizdnij na Chabra');
    b.onclick = () => {
      closeDialog();
      toggleMount();
    };
    acts.append(b);
    d.append(acts);
    restoreScroll();
    scheduleScroll();
  }

  /* ── Obóz: odpoczynek i posiłki (v44) ─────────────────────────── */
  function campPanel40() {
    const d = open('Obóz', 'camp');
    if (!d) return;
    const M = window.Meals44,
      m = M.ms(),
      near = I.horseNear();
    const hungry = S.survival && S.survival.hunger === 'hungry',
      r = M.last();
    // Nagłówek (E5a): miejsce, godzina i pora, zestaw, ryzyko napadu na godzinę.
    // campRisk(mapa, minuta, godziny, poziom) przychodzi z E1; do tego czasu campRiskAt().
    const lvl = S.p.camp.level,
      hh = String(Math.floor(S.minutes / 60) % 24).padStart(2, '0') + ':' + String(S.minutes % 60).padStart(2, '0');
    const risk =
      typeof campRisk === 'function' ? campRisk(S.map, S.minutes, 1, lvl) : campRiskAt();
    const pct = (+risk).toFixed(risk % 1 ? 1 : 0).replace('.', ',');
    d.append(
      el(
        'div',
        'campHead40',
        `<p><b>${esc(map().name)}</b> · ${esc(timePhase())} ${hh} · zestaw P${lvl}</p><p>Ryzyko napadu na godzinę: <b class="${risk ? '' : 'good40'}">${pct}%</b></p>`,
      ),
    );
    // Stan: cztery paski, bonus i sytość, głód.
    const h = S.p.horse;
    const bar = (lab, v, max, col) =>
      !(max > 0) ? '' : `<div class="c39Bar"><b>${lab}</b><span><i style="width:${Math.round((Math.max(0, v) / max) * 100)}%;background:var(${col})"></i></span><em>${Math.round(Math.max(0, v))}/${max}</em></div>`;
    const left = Math.max(0, Math.ceil((m.fed + 1440 - S.minutes) / 60));
    const stan = el(
      'section',
      'sec40 campStan40',
      `<header><h3>Stan</h3></header><div class="c39Bars campBars40">${bar('Życie', S.p.hp, total('hp', S.p), '--hp')}${bar('STA', S.p.sta, total('sta', S.p), '--sta')}${bar('Moc', S.p.power, total('power', S.p), '--blue')}${bar('Chaber', h.power, h.maxPower, '--horse')}</div>
<p class="hint40">${esc(M.hud())}</p>
<p class="hint40"><b>Głód:</b> ${hungry ? '<b class="bad40">głodny</b>, życie się nie goi. Zjedz coś przed snem.' : 'najedzony, głód za ' + left + ' godz.'}</p>`,
    );
    d.append(stan);
    const rest = el(
      'section',
      'sec40 camp40',
      '<header><h3>Odpoczynek</h3></header>',
    );
    d.append(rest);
    campPanel(rest);
    const cnt = (k) => I.countFood(k);
    const sec = el(
      'section',
      'sec40',
      `<header><h3>Posiłki</h3><span>${hungry ? '<b class="bad40">głodny</b>' : 'najedzony'}${m.sat ? ' · sytość ' + m.sat : ''}</span></header>
<div class="stats40 four"><div><b>${cnt('meat')}</b><small>mięso</small></div><div><b>${cnt('veggie')}</b><small>warzywa</small></div><div><b>${cnt('mushroom')}</b><small>grzyby</small></div><div><b>${cnt('fruit')}</b><small>owoce</small></div></div>
<p class="hint40">${r ? '<b>Bonus:</b> ' + esc(r.name) + ', ' + esc(r.txt) + ', jeszcze ' + M.hoursLeft() + ' godz.' : 'Brak bonusu z posiłku.'}${m.sat >= 3 ? ' <b class="bad40">Sytość ' + m.sat + '</b>: ' + esc(M.satTxt(m.sat)) + '.' : ''} Bonus działa tylko z ostatniego posiłku: z obozu 24 godziny, na drogę 12. Każdy posiłek to +1 sytości, schodzi o 1 co 12 godzin. Od sytości 3 przejedzenie.${near ? '' : ' Juki są przy Chabrze: liczą się tylko składniki z sakwy.'}</p>`,
    );
    sec.dataset.kol = 'p';
    d.append(sec);
    // Na drogę: zjedz z sakwy lub juk
    const ready = ['roast', 'dshroom', 'ration', 'fruit', 'veggie'].filter((k) => cnt(k) > 0);
    if (ready.length) {
      const acts = el('div', 'acts40');
      for (const k of ready) {
        const snack = !!M.SNACK[k];
        const b = el(
          'button',
          'b40' + (snack ? '' : ' p'),
          (k === 'fruit'
            ? 'Przekąś owoc'
            : k === 'veggie'
              ? 'Przekąś warzywo'
              : 'Zjedz: ' + I.FOOD[k][0].toLowerCase()) +
            ' (' +
            cnt(k) +
            ')',
        );
        b.disabled = fighting();
        b.onclick = () => {
          const e = M.eatAny(k);
          if (e) log(e, 'miss');
          render();
          refresh('camp');
        };
        acts.append(b);
      }
      sec.append(acts);
    }
    const ck = el(
      'section',
      'sec40',
      `<header><h3>Gotuj</h3><span>z sakwy${near ? ' i juk' : ''}</span></header>`,
    );
    ck.dataset.kol = 'p';
    d.append(ck);
    for (const camp of [1, 0]) {
      ck.insertAdjacentHTML(
        'beforeend',
        `<p class="hint40"><b>${camp ? 'W obozie' : 'Na drogę'}</b>: ${camp ? 'zjadasz od razu, odnawia 50% życia.' : 'porcja trafia do juk lub sakwy, odnawia 25% życia.'}</p>`,
      );
      const list = el('div', 'lrows40');
      for (const id of M.ORDER.filter((id) => !!M.R[id].camp === !!camp)) {
        const rc = M.R[id],
          known = m.known.includes(id),
          why = M.cookWhy(id);
        const ico =
          rc.gives || (rc.needs.mushroom ? 'mushroom' : rc.needs.meat ? 'ration' : 'fruit');
        const b = el(
          'button',
          'lr40 recipe40',
          `<span class="t40 r0">${C.miscSVG(ico)}</span><span><b>${esc(rc.name)}</b><small>${known ? esc(M.needsTxt(rc.needs)) + ' → ' + esc(rc.txt) : 'Przepis zna ' + esc(M.WHO[rc.from])}</small></span>`,
        );
        b.disabled = !!why;
        if (why && known) b.title = why;
        b.onclick = () => {
          const e = M.cook(id);
          if (e) log(e, 'miss');
          render();
          refresh('camp');
        };
        list.append(b);
      }
      ck.append(list);
    }
    restoreScroll();
    scheduleScroll();
  }

  /* ── panel(): nowe okna ───────────────────────────────────────── */
  Hooks.wrap('panel', function (_panel, type, opt) {
    if (busy) return;
    if (Card39.isOpen && Card39.isOpen()) Card39.close();
    if (type === 'bag') {
      gearPanel();
      requestAnimationFrame(() => {
        const s = document.getElementById('sakwa40');
        if (s) s.scrollIntoView({ block: 'start' });
      });
      return;
    }
    if (type === 'gear') return gearPanel();
    if (type === 'character') return characterPanel40();
    if (type === 'horse') return horsePanel40();
    if (type === 'camp') return campPanel40();
    return _panel(type, opt);
  });
  inspect = function (n) {
    if (busy || !S.p.bag[n]) return;
    gearPanel();
    itemCard(S.p.bag[n], { from: 'bag', idx: n, back: () => refresh('gear') });
  };
  equip = function (n) {
    const it = S.p.bag[n];
    if (!it) return;
    if (it.kind === 'potion') {
      const m = I.drink('bag', n);
      if (m) log(m, 'miss');
      return;
    }
    if (it.kind === 'gear') {
      const m = I.wear(it, 'bag');
      if (m) log(m, 'miss');
    }
  };

  /* ── Worek z łupem ───────────────────────────────────────────── */
  const ORDER = { gear: 0, potion: 1, food: 2, mat: 3, quest: 4, gold: 5 };
  function lootCard(msg) {
    const drops = I.dropsHere().sort(
      (a, b) =>
        (ORDER[a.item.kind] ?? 9) - (ORDER[b.item.kind] ?? 9) ||
        (b.item.rarity || 0) - (a.item.rarity || 0),
    );
    if (!drops.length) {
      if (Card39.isOpen()) Card39.close();
      return;
    }
    const all = map().drops;
    let h = `<div class="ic40Head"><div class="ic40Icon r0">${C.miscSVG('sack')}</div><div class="ic40Name"><span class="c39Kicker">Łup</span><h3 class="c39Title">Worek</h3><p class="c39Sub">${drops.length} ${drops.length === 1 ? 'przedmiot' : drops.length < 5 ? 'przedmioty' : 'przedmiotów'} · stuknij, aby obejrzeć</p></div></div>`;
    h += `<div class="lrows40">${drops
      .map((d) => {
        const it = d.item,
          cmp = better(it);
        return `<button class="lr40" data-j="${all.indexOf(d)}">${tile(it, 'x', { noCmp: true }).replace('<button', '<span').replace('</button>', '</span>')}<span><b style="color:${(it.rarity || 0) >= 1 ? RC(it.rarity) : '#2b1d12'}">${esc(it.name)}${it.qty > 1 ? ' ×' + it.qty : ''}</b><small>${esc(summary(it))}</small></span>${cmp === 'up' ? '<i class="ar40 up">▲</i>' : cmp === 'down' ? '<i class="ar40 down">▼</i>' : cmp === 'lock' ? `<span class="lk40">${icon('lock')}</span>` : ''}</button>`;
      })
      .join('')}</div>`;
    h += `<p class="hint40">Sakwa ${I.bagCount()}/${cap()} · Pas ${S.p.belt.length}/${I.beltCap()} · Juki ${I.horseNear() ? I.jukiUsed() + '/' + I.JUKI_SLOTS : 'daleko'}</p>`;
    h += `<p class="err40" role="alert"${msg ? '' : ' hidden'}>${esc(msg || '')}</p><div class="acts40"><button class="b40 p" data-a="all">Zabierz wszystko</button><button class="b40" data-a="leave">Zostaw</button></div>`;
    const box = Card39.show(h, 'item40 loot40');
    box.querySelectorAll('.lr40').forEach(
      (b) =>
        (b.onclick = () => {
          const d = map().drops[+b.dataset.j];
          if (d) itemCard(d.item, { from: 'drop', drop: d, back: () => lootCard() });
        }),
    );
    box.querySelector('[data-a="all"]').onclick = () => {
      const fails = [];
      for (const d of I.dropsHere().slice()) {
        const m = I.take(d);
        if (m) fails.push(d.item.name + ': ' + m);
      }
      render();
      if (fails.length) lootCard('Nie wszystko się zmieściło. ' + fails[0]);
      else Card39.close();
    };
    box.querySelector('[data-a="leave"]').onclick = () => Card39.close();
  }
  // Po wejściu na worek: karta, gdy animacja ruchu się skończy.
  let lootTimer = null;
  I.onLoot = () => {
    clearTimeout(lootTimer);
    const t0 = performance.now(),
      pos = hero().x + ',' + hero().y;
    const tick = () => {
      if (!S || titleActive) return;
      if (busy || replay || $('dialog').open) {
        if (performance.now() - t0 < 4000) lootTimer = setTimeout(tick, 150);
        return;
      }
      if (hero().x + ',' + hero().y !== pos || fighting() || S.scene || S.outcome) return;
      if (I.dropsHere().length) lootCard();
    };
    lootTimer = setTimeout(tick, 120);
  };
  // „+N monet” nad bohaterem.
  I.onGold = (n) => {
    const cv = $('world');
    if (!cv || !S) return;
    const r = cv.getBoundingClientRect(),
      a = hero(),
      s = T * cam.scale;
    const x = r.left + (a.x * T - Math.round(cam.x)) * cam.scale + s / 2,
      y = r.top + (a.y * T - Math.round(cam.y)) * cam.scale;
    const g = el('div', 'goldfx40', C.miscSVG('coin') + '<b>+' + n + '</b> monet');
    g.style.left = x + 'px';
    g.style.top = y + 'px';
    document.body.append(g);
    setTimeout(() => g.remove(), 1700);
  };
  // Stuknięcie w bohatera stojącego na worku otwiera worek.
  $('world').addEventListener(
    'pointerup',
    (e) => {
      if (!S || titleActive || fighting() || busy || $('dialog').open || !I.dropsHere().length)
        return;
      const r = $('world').getBoundingClientRect(),
        s = T * cam.scale;
      const tx = Math.floor(((e.clientX - r.left) / cam.scale + Math.round(cam.x)) / T),
        ty = Math.floor(((e.clientY - r.top) / cam.scale + Math.round(cam.y)) / T);
      if (tx === hero().x && ty === hero().y) {
        e.stopImmediatePropagation();
        e.preventDefault();
        lootCard();
      }
    },
    true,
  );
  // Gdy karta jest otwarta, klawisze gry nie ruszają bohatera za jej plecami.
  document.addEventListener(
    'keydown',
    (e) => {
      if (
        Card39.isOpen &&
        Card39.isOpen() &&
        e.key !== 'Escape' &&
        !e.target.closest('input,textarea,select')
      )
        e.stopImmediatePropagation();
    },
    true,
  );
  // Koniec walki na worku: pokaż łup.
  let wasFight = false;
  Hooks.wrap('render', function (_render, ...args) {
    const r = _render.apply(this, args);
    if (S && !titleActive) {
      const f = fighting();
      if (wasFight && !f && I.dropsHere().length) I.onLoot();
      wasFight = f;
    }
    return r;
  });

  /* ── Stożek patrzenia bohatera (przy włączonych polach widzenia) ─── */
  // Ta sama zasada co u wrogów: zasięg wzroku, nic za plecami, teren zasłania.
  function heroCone(c, dpr, s, sx, sy, m) {
    const a = hero(),
      R = viewRange(),
      vis = new Set();
    for (let y = a.y - R; y <= a.y + R; y++)
      for (let x = a.x - R; x <= a.x + R; x++) {
        if (x < 0 || y < 0 || x >= m.w || y >= m.h || (x === a.x && y === a.y)) continue;
        if (!blocked(x, y) && visible(a, { x, y })) vis.add(x + ',' + y);
      }
    vis.add(a.x + ',' + a.y);
    c.save();
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    c.fillStyle = 'rgba(111,180,255,.20)';
    for (const k of vis) {
      const [x, y] = k.split(',').map(Number);
      if (x === a.x && y === a.y) continue;
      c.fillRect(sx(x) + 1, sy(y) + 1, s - 2, s - 2);
    }
    c.strokeStyle = 'rgba(160,210,255,.85)';
    c.lineWidth = Math.max(1.5, s / 16);
    c.setLineDash([s / 6, s / 8]);
    c.beginPath();
    for (const k of vis) {
      const [x, y] = k.split(',').map(Number),
        X = sx(x),
        Y = sy(y);
      if (!vis.has(x + ',' + (y - 1))) {
        c.moveTo(X, Y);
        c.lineTo(X + s, Y);
      }
      if (!vis.has(x + ',' + (y + 1))) {
        c.moveTo(X, Y + s);
        c.lineTo(X + s, Y + s);
      }
      if (!vis.has(x - 1 + ',' + y)) {
        c.moveTo(X, Y);
        c.lineTo(X, Y + s);
      }
      if (!vis.has(x + 1 + ',' + y)) {
        c.moveTo(X + s, Y);
        c.lineTo(X + s, Y + s);
      }
    }
    c.stroke();
    c.setLineDash([]);
    // Strzałka kierunku patrzenia przed bohaterem.
    const [dx, dy] = vector(a),
      cx = sx(a.x) + s / 2 + dx * s * 0.62,
      cy = sy(a.y) + s / 2 + dy * s * 0.62,
      u = s / 32;
    c.translate(cx, cy);
    c.rotate(Math.atan2(dy, dx));
    c.fillStyle = '#a0d2ff';
    c.strokeStyle = '#1b2a3a';
    c.lineWidth = Math.max(1, 1.4 * u);
    c.beginPath();
    c.moveTo(6 * u, 0);
    c.lineTo(-4 * u, -5 * u);
    c.lineTo(-2 * u, 0);
    c.lineTo(-4 * u, 5 * u);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  }

  /* ── Worki na mapie ──────────────────────────────────────────── */
  const _draw = draw;
  draw = function (...args) {
    const r = _draw.apply(this, args);
    if (!S || titleActive || !map()) return r;
    const m = map();
    const c = $('world').getContext('2d'),
      dpr = Math.min(devicePixelRatio || 1, 2),
      s = T * cam.scale;
    const sx = (x) => (x * T - Math.round(cam.x)) * cam.scale,
      sy = (y) => (y * T - Math.round(cam.y)) * cam.scale;
    if (showVision && !replay) heroCone(c, dpr, s, sx, sy, m);
    if (!m.drops || !m.drops.length) return r;
    const groups = {};
    for (const d of m.drops) (groups[d.x + ',' + d.y] ??= []).push(d);
    c.save();
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
    for (const [k, ds] of Object.entries(groups)) {
      const [x, y] = k.split(',').map(Number);
      const a = hero();
      if (a.x === x && a.y === y) continue;
      if (
        m.enemies.some((e) => e.x === x && e.y === y) ||
        m.npcs.some((n) => n.x === x && n.y === y)
      )
        continue;
      const X = sx(x),
        Y = sy(y),
        u = s / 32;
      const best = Math.max(...ds.map((d) => d.item.rarity || 0)),
        quest = ds.some((d) => d.item.kind === 'quest');
      c.fillStyle = 'rgba(0,0,0,.28)';
      c.beginPath();
      c.ellipse(X + 16 * u, Y + 27 * u, 10 * u, 3 * u, 0, 0, 7);
      c.fill();
      c.lineWidth = Math.max(1, 1.6 * u);
      c.strokeStyle = '#2a1d12';
      c.lineJoin = 'round';
      c.fillStyle = '#a8844f';
      c.beginPath();
      c.moveTo(X + 11 * u, Y + 12 * u);
      c.quadraticCurveTo(X + 4 * u, Y + 18 * u, X + 6 * u, Y + 24 * u);
      c.quadraticCurveTo(X + 8 * u, Y + 28 * u, X + 16 * u, Y + 28 * u);
      c.quadraticCurveTo(X + 24 * u, Y + 28 * u, X + 26 * u, Y + 24 * u);
      c.quadraticCurveTo(X + 28 * u, Y + 18 * u, X + 21 * u, Y + 12 * u);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = '#8a6a3a';
      c.beginPath();
      c.moveTo(X + 12 * u, Y + 12 * u);
      c.lineTo(X + 20 * u, Y + 12 * u);
      c.lineTo(X + 22 * u, Y + 7 * u);
      c.lineTo(X + 10 * u, Y + 7 * u);
      c.closePath();
      c.fill();
      c.stroke();
      c.strokeStyle = quest || best >= 3 ? '#d9b55a' : '#5a3d24';
      c.lineWidth = Math.max(1, 2 * u);
      c.beginPath();
      c.moveTo(X + 11 * u, Y + 13 * u);
      c.lineTo(X + 21 * u, Y + 13 * u);
      c.stroke();
      if (quest || best >= 2) {
        c.fillStyle = quest ? '#f2c14e' : RC(best);
        c.beginPath();
        c.arc(X + 25 * u, Y + 8 * u, 3.2 * u, 0, 7);
        c.fill();
        c.lineWidth = Math.max(1, 1.2 * u);
        c.strokeStyle = '#2a1d12';
        c.stroke();
      }
    }
    c.restore();
    return r;
  };

  /* ── Rozmowy: portrety SVG ───────────────────────────────────── */
  say = function (d, name, type, text, mina) {
    const row = el('div', 'speaker speaker40');
    const pic = el('div', 'face40', C.speaker(type, name, mina));
    const body = el('div', 'said40');
    body.append(el('div', 'name', esc(name)));
    para(body, text);
    row.append(pic, body);
    d.append(row);
  };

  /* ── Mapa lokalna na pergaminie ──────────────────────────────── */
  localMapPanel = function (d) {
    const m = map(),
      Z = 10;
    para(d, 'Jesteś: ' + m.name + ' · ' + timeText(), 'fine');
    const cv = document.createElement('canvas');
    cv.id = 'localMap';
    cv.width = m.w * Z;
    cv.height = m.h * Z;
    const c = cv.getContext('2d');
    c.fillStyle = K('--mapa-tlo');
    c.fillRect(0, 0, cv.width, cv.height);
    for (let y = 0; y < m.h; y++)
      for (let x = 0; x < m.w; x++) {
        const z = m.kr ? KR.zona(m.kr, x, y) : null; // v58: krainy prologu mają własny układ
        if (z === 'void') continue;
        const b = blocked(x, y),
          road = m.kr ? z === 'road' || z === 'bridge' || z === 'path' : y >= 10 && y <= 14;
        if (b) {
          c.fillStyle = K('--mapa-las');
          c.fillRect(x * Z, y * Z, Z, Z);
          c.fillStyle = K('--mapa-las2');
          c.fillRect(x * Z + 3, y * Z + 2, 4, 5);
        } else if (road) {
          c.fillStyle = K('--mapa-droga');
          c.fillRect(x * Z, y * Z, Z, Z);
        }
      }
    for (const o of m.obstacles)
      if (['church', 'mill', 'tower'].includes(o.type)) {
        c.fillStyle = K('--mapa-budynek');
        c.strokeStyle = K('--mapa-obrys');
        c.lineWidth = 2;
        c.fillRect(o.x * Z, o.y * Z, o.w * Z, o.h * Z);
        c.strokeRect(o.x * Z + 1, o.y * Z + 1, o.w * Z - 2, o.h * Z - 2);
        c.fillStyle = K('--mapa-napis');
        c.font = '700 11px "Alegreya Sans",sans-serif';
        c.fillText(
          { church: 'Kościół', mill: 'Młyn', tower: 'Wieża' }[o.type],
          o.x * Z + 2,
          o.y * Z - 3,
        );
      }
    for (const e of m.exits) {
      const cells = typeof exitCells33 === 'function' ? exitCells33(e) : [{ x: e.x, y: e.y }];
      c.fillStyle = K('--mapa-wyjscie');
      for (const p of cells) c.fillRect(p.x * Z, p.y * Z, Z, Z);
    }
    const dot = (x, y, col, r = 3.4) => {
      c.fillStyle = col;
      c.strokeStyle = K('--mapa-kontur');
      c.lineWidth = 1.5;
      c.beginPath();
      c.arc(x * Z + Z / 2, y * Z + Z / 2, r, 0, 7);
      c.fill();
      c.stroke();
    };
    for (const dr of m.drops || []) {
      c.fillStyle = K('--mapa-worek');
      c.strokeStyle = K('--mapa-kontur');
      c.lineWidth = 1.2;
      c.fillRect(dr.x * Z + 2, dr.y * Z + 3, Z - 4, Z - 4);
      c.strokeRect(dr.x * Z + 2, dr.y * Z + 3, Z - 4, Z - 4);
    }
    for (const n of m.npcs) dot(n.x, n.y, K('--mapa-npc'));
    for (const e of m.enemies) dot(e.x, e.y, e.boss ? K('--mapa-boss') : K('--mapa-wrog'));
    const h = S.p.horse;
    if (h && h.map === S.map && !mounted()) dot(h.x, h.y, K('--mapa-kon'), 3);
    const a = hero();
    c.fillStyle = K('--mapa-ty');
    c.strokeStyle = K('--mapa-ty-kontur');
    c.lineWidth = 2;
    c.beginPath();
    c.moveTo(a.x * Z + Z / 2, a.y * Z - 1);
    c.lineTo(a.x * Z + Z + 1, a.y * Z + Z / 2);
    c.lineTo(a.x * Z + Z / 2, a.y * Z + Z + 1);
    c.lineTo(a.x * Z - 1, a.y * Z + Z / 2);
    c.closePath();
    c.fill();
    c.stroke();
    d.append(cv);
    d.insertAdjacentHTML(
      'beforeend',
      '<div class="legend40"><span><i style="background:var(--mapa-ty)"></i>Ty</span><span><i style="background:var(--mapa-npc)"></i>Rozmówcy</span><span><i style="background:var(--mapa-wrog)"></i>Wrogowie</span><span><i style="background:var(--mapa-wyjscie)"></i>Wyjścia</span><span><i style="background:var(--mapa-worek)"></i>Worki</span><span><i style="background:var(--mapa-las)"></i>Las, przeszkody</span></div>',
    );
    const details = el('div', 'detail40');
    d.append(details);
    para(details, 'Stuknij kościół, rozmówcę albo wyjście, aby zobaczyć opis.', 'fine');
    const pois = localPOIs();
    const point = (e) => {
      const r = cv.getBoundingClientRect(),
        x = ((e.clientX - r.left) / r.width) * m.w,
        y = ((e.clientY - r.top) / r.height) * m.h;
      return [...pois]
        .reverse()
        .find((p) => x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h);
    };
    cv.onclick = (e) => {
      const p = point(e);
      if (p) {
        details.replaceChildren();
        para(details, p.name + '\n' + p.text);
      }
    };
  };

  /* ── Ekran startowy ───────────────────────────────────────────── */
  const eb = document.querySelector('#titlePanel .eyebrow');
  // Numer i opis wersji z <meta name="wersja"> (wpisuje tools/bump-version.py z VERSION.txt).
  const wm = document.querySelector('meta[name="wersja"]'),
    wNum = ((wm && wm.content) || 'v40').replace(/^v/, ''),
    wOpis = (wm && wm.dataset.opis) || '';
  if (eb) eb.textContent = 'Wersja ' + wNum;
  const tn = $('titleNote');
  const male = (t) => (/^\p{Lu}\p{Ll}/u.test(t) ? t[0].toLowerCase() + t.slice(1) : t);
  if (tn) tn.textContent = wOpis ? 'Nowość w wersji ' + wNum + ': ' + male(wOpis) + '.' : '';
  for (const [id, k] of [
    ['continueButton', 'undo'],
    ['newGameButton', 'person'],
    ['titleFullscreen', 'full'],
  ]) {
    const b = $(id);
    if (b && !b.querySelector('.icon')) b.insertAdjacentHTML('afterbegin', icon(k));
  }

  /* ── Dymek nad kartą: przenieś go do górnej warstwy ─────────────── */
  const _tooltip = tooltip;
  tooltip = function (text, x, y) {
    const r = _tooltip(text, x, y);
    const t = $('tip');
    if (
      Card39.isOpen &&
      Card39.isOpen() &&
      t &&
      t.style.display !== 'none' &&
      t.parentElement !== Card39.el
    ) {
      Card39.el.append(t);
    }
    return r;
  };

  /* ── Karta bohatera: zasięg włóczni; pomoc o ekwipunku ─────────── */
  if (window.Card38 && Card38.hero) {
    const _hero = Card38.hero;
    Card38.hero = function () {
      const o = _hero();
      if (I.reach() > 1)
        for (const r of o.attacks)
          if (r.name === 'Zwykły atak' || r.name === 'Mocny cios') r.range = '2 pola · włócznia';
      return o;
    };
  }
  if (typeof HELP === 'object' && !HELP.gear40) {
    HELP.gear40 = [
      'Ekwipunek i łup',
      'Okno Ekwipunek (klawisz I) ma trzy zakładki: Postać, Ekwipunek, Chaber.\n' +
        'Miejsca: głowa, tułów, pas, nogi, buty, broń, tarcza, pierścień. Broń dwuręczna zajmuje też miejsce tarczy.\n' +
        'Wymagania: poziom blokuje przedmiot całkiem (widzisz, co daje). Za każdy brakujący punkt Siły premie przedmiotu słabną o 25%. Liczy się Siła bez ekwipunku.\n' +
        'Jakość i przydomki: Zużyty −1, Dobry +1, Mistrzowski +2 do głównej cechy. Przydomek Wilka, Niedźwiedzia, Dzika, Lisa albo Rysia dodaje staminę, życie, Siłę, parowanie albo regenerację.\n' +
        'Rzadkość: Zwykły, Niezwykły, Rzadki, Epicki. Legendarne są tylko przedmioty unikatowe, np. Maul Brunona.\n' +
        'Zestawy: 2 i 4 części tego samego zestawu dają premię. Karta przedmiotu pokazuje, czego brakuje.\n' +
        'Pas: w walce pijesz tylko mikstury z pasa. Lepszy pas ma więcej miejsc.\n' +
        'Sakwa: 10 miejsc, mikstury tego samego rodzaju zajmują jedno. Jedzenie: najwyżej 2 sztuki.\n' +
        'Juki: prowiant przy siodle Chabra, 6 miejsc. Dostępne, gdy Chaber jest najwyżej 3 pola od Ciebie.\n' +
        'Łup: po walce zostaje worek. Monety zbierasz od razu, resztę wybierasz z karty worka albo bierzesz wszystko.',
    ];
  }

  window.Eq40 = {
    gearPanel,
    itemCard,
    lootCard,
    slotCard,
    characterPanel40,
    horsePanel40,
    campPanel40,
  };
})();
