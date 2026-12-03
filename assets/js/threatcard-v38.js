// v38b — lista przeciwników jako ikony sylwetek (jak na mapie) + pełny opis ataków wroga
const threatOld38 = { render };

function threatIcon38(type, boss) {
  let cv = document.createElement('canvas');
  cv.width = 32; cv.height = 32;
  cv.className = 'threatIcon';
  let c = cv.getContext('2d');
  c.imageSmoothingEnabled = false;
  rect(c, 0, 0, 32, 32, boss ? '#3a2c24' : '#293d2b');
  little(c, 16, 23, type, false, 'down', 0);
  return cv;
}

render = function () {
  threatOld38.render();
  if (!S || titleActive) return;
  let a = replay?.actor || hero(), enemies = replay?.enemies || map().enemies;
  let selected = enemies.find(e => e.id === target);
  let es = enemies.filter(e => S.combat.ids.includes(e.id));
  $('threatTabs').replaceChildren();
  if (!selected || !fighting()) return;
  for (let t of es) {
    let b = document.createElement('button');
    b.className = 'threatBtn' + (t.id === target ? ' selected' : '');
    b.disabled = busy;
    b.onclick = () => { target = t.id; render() };
    b.append(threatIcon38(t.type, t.boss));
    let hp = document.createElement('small');
    hp.textContent = t.hp + '/' + t.max;
    b.append(hp);
    b.dataset.help = TYPES[t.type].name + ' P' + t.level + (t.boss ? ' · BOSS' : '') + '\nŻycie ' + t.hp + '/' + t.max + ' · Stamina ' + t.sta + '/' + t.maxSta;
    $('threatTabs').append(b);
  }
  let e = selected, tt = TYPES[e.type], range = tt.d.map(v => Math.max(1, Math.floor(v * (e.damageScale || 1)))), spRange = range.map(v => Math.ceil(v * 1.5)), nb = ' ';
  $('enemyInfo').textContent =
    'Zwykły atak: ' + range.join('–') + nb + 'obr. · ' + (tt.range > 1 ? tt.range + nb + 'pola' : '1' + nb + 'pole') + ' · koszt ' + tt.cost + nb + 'STA\n' +
    tt.special + ' (co 3. turę): ' + spRange.join('–') + nb + 'obr. · koszt ' + tt.cost * 2 + nb + 'STA\n' +
    'Twoje trafienie: ' + chance(a, e) + '%';
};
