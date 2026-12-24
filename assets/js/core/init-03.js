'use strict';

const eqOld32 = { portrait };

portrait = function (cv, type = -1, override = null) {
  let actor = type === 10 ? S?.master : type < 0 ? S?.p : null;
  if (!actor && !override) return eqOld32.portrait(cv, type);
  let eq = override || actor.eq,
    c = cv.getContext('2d'),
    r = (x, y, w, h, col) => rect(c, x, y, w, h, col);
  r(0, 0, 64, 70, '#2b412d');
  let col = eq.armor ? ['#c8b88f', '#96a098', '#8d7750'][eqModel32(eq.armor)] : '#b8ae87';
  r(25, 48, 6, 15, '#5b6350');
  r(35, 48, 6, 15, '#5b6350');
  r(23, 61, 9, 4, '#513d2c');
  r(35, 61, 9, 4, '#513d2c');
  r(24, 32, 18, 18, col);
  r(20, 34, 4, 10, col);
  r(42, 34, 4, 10, col);
  if (eq.armor && eqModel32(eq.armor) === 1)
    for (let yy = 34; yy < 47; yy += 3) r(25, yy, 16, 1, '#bac6b4');
  r(24, 47, 18, 3, '#51412b');
  r(31, 47, 5, 3, '#cbb367');
  r(29, 27, 9, 6, '#b58d6b');
  r(19, 7, 28, 22, '#dbb48b');
  r(16, 11, 34, 13, '#dbb48b');
  r(19, 5, 28, 8, type === 10 ? '#d0ccaf' : '#624930');
  r(23, 20, 4, 2, '#273124');
  r(39, 20, 4, 2, '#273124');
  if (eq.helm) eqPart32(c, eq.helm, 32, 16);
  r(14, 40, 10, 5, '#dbb48b');
  r(42, 40, 9, 5, '#dbb48b');
  if (eq.weapon) {
    eqPart32(c, eq.weapon, 14, 44);
    r(13, 43, 3, 3, '#dbb48b');
  }
  if (eq.left) {
    eqPart32(c, eq.left, 50, 44);
    r(49, 43, 3, 3, '#dbb48b');
  }
  if (eq.backpack) r(42, 47, 4, 5, '#936f43');
  if (eq.ring) r(47, 44, 2, 1, '#d6bc78');
};

document.addEventListener('keydown', (e) => {
  if (
    e.key.toLowerCase() !== 'i' ||
    e.repeat ||
    e.target.closest('input,select,textarea') ||
    titleActive ||
    busy ||
    locked ||
    !S
  )
    return;
  e.preventDefault();
  if ($('dialog').open && view === 'equipment32') closeDialog();
  else if (!$('dialog').open) panel('bag');
});

showTitle(false);

requestAnimationFrame(loop);
