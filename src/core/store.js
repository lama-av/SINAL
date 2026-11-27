// core/store.js — localStorage só para tema e autosave (decisão 12), sempre com try/catch.
// Se o navegador bloquear, o app continua e `blocked` fica verdadeiro (a UI avisa quando houver autosave, 0.6).
(function (S) {
  'use strict';
  const PREFIX = 'sinal.';
  const store = {
    blocked: false,
    get(k) {
      try { return window.localStorage.getItem(PREFIX + k); } catch (e) { store.blocked = true; return null; }
    },
    set(k, v) {
      try { window.localStorage.setItem(PREFIX + k, v); return true; } catch (e) { store.blocked = true; return false; }
    }
  };
  S.store = store;
})(window.SINAL = window.SINAL || {});
