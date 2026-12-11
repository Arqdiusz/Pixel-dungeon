'use strict';
/* Szyna hooków — zastępuje łańcuchy „const _x = fn; fn = function(){ _x() }”.
 *
 * Hooks.wrap(nazwa, function (next, ...args) { ... return next(...args); })
 *   — owija globalną funkcję `nazwa`. Wrappery działają w kolejności rejestracji
 *     (ostatnio dodany jest najbardziej zewnętrzny, tak jak w dawnym łańcuchu).
 *     `next` wywołuje kolejny wrapper w głąb, a na końcu oryginał.
 *     `this` jest przekazywany. Zwraca funkcję `off()` usuwającą wrapper (idempotentną).
 *
 * Pierwszy wrap danej nazwy podmienia globalną funkcję na jeden dyspozytor;
 * oryginał zostaje zapamiętany. Nie przypisuj później `nazwa = ...` ręcznie. */
const Hooks = (() => {
  const reg = Object.create(null);

  function install(name) {
    const base = window[name];
    if (typeof base !== 'function') throw new Error('Hooks: brak funkcji globalnej ' + name);
    const entry = (reg[name] = { base, list: [] });
    window[name] = function () {
      const list = entry.list.slice();
      const self = this;
      const run = (i, args) => (i < 0 ? entry.base.apply(self, args) : list[i].fn.call(self, (...a) => run(i - 1, a), ...args));
      return run(list.length - 1, arguments);
    };
  }

  function wrap(name, fn) {
    if (!reg[name]) install(name);
    const item = { fn };
    reg[name].list.push(item);
    return function off() {
      const l = reg[name].list, i = l.indexOf(item);
      if (i >= 0) l.splice(i, 1);
    };
  }

  return { wrap, count: (name) => (reg[name] ? reg[name].list.length : 0) };
})();
window.Hooks = Hooks;
