// util/noise.js — ruído suave semeado (value noise). Função pura de (semente, x): sem estado, determinístico.
(function (S) {
  'use strict';
  const { hash01 } = S.prng;

  function fade(t) { return t * t * t * (t * (t * 6 - 15) + 10); }   // curva de Perlin (quíntica)

  // noise1(semente, x) → 0…1, contínuo em x. `smooth` 0 = interpolação linear, 1 = quíntica.
  function noise1(seed, x, smooth) {
    const i = Math.floor(x), f = x - i;
    const a = hash01(seed, i, 7), b = hash01(seed, i + 1, 7);
    const s = smooth === undefined ? 1 : smooth;
    const w = f * (1 - s) + fade(f) * s;
    return a + (b - a) * w;
  }

  function noise2(seed, x, y) {
    const ix = Math.floor(x), iy = Math.floor(y);
    const fx = fade(x - ix), fy = fade(y - iy);
    const a = hash01(seed, ix, iy, 11), b = hash01(seed, ix + 1, iy, 11);
    const c = hash01(seed, ix, iy + 1, 11), d = hash01(seed, ix + 1, iy + 1, 11);
    const top = a + (b - a) * fx, bot = c + (d - c) * fx;
    return top + (bot - top) * fy;
  }

  S.noise = { noise1, noise2 };
})(window.SINAL = window.SINAL || {});
