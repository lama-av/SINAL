// util/ease.js — curvas de 0 a 1. Rótulos (doc 07): Linear · Suave · Cúbica · Elástica.
(function (S) {
  'use strict';
  const fns = {
    linear: (t) => t,
    smooth: (t) => t * t * (3 - 2 * t),
    cubicIn: (t) => t * t * t,
    cubicOut: (t) => 1 - Math.pow(1 - t, 3),
    cubicInOut: (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2),
    elastic: (t) => {
      if (t === 0 || t === 1) return t;
      return Math.pow(2, -10 * t) * Math.sin((t * 10 - 0.75) * (2 * Math.PI / 3)) + 1;
    }
  };
  function get(name) { return fns[name] || fns.linear; }
  function apply(name, t) { return get(name)(t < 0 ? 0 : t > 1 ? 1 : t); }
  S.ease = { fns, get, apply, names: Object.keys(fns) };
})(window.SINAL = window.SINAL || {});
