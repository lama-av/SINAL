// render/adjust.js — ajustes de tom sobre a grade: brilho, contraste, gama, inverter, viés.
// Ordem: brilho → contraste → gama → inverter → viés. Tudo entre 0 e 1 no fim.
(function (S) {
  'use strict';
  function contrastFactor(c) { return c >= 0 ? 1 / Math.max(0.01, 1 - c) : 1 + c; }

  function one(v, p, k, ig) {
    v += p.brightness;
    v = (v - 0.5) * k + 0.5;
    v = v < 0 ? 0 : v > 1 ? 1 : v;
    if (ig !== 1) v = Math.pow(v, ig);
    if (p.invert) v = 1 - v;
    v += p.bias;
    return v < 0 ? 0 : v > 1 ? 1 : v;
  }

  // tone (entrada) → out (pode ser o mesmo array). p = { brightness, contrast, gamma, bias, invert }.
  function apply(tone, out, p) {
    const n = tone.length;
    if (!out || out.length !== n) out = new Float32Array(n);
    const k = contrastFactor(p.contrast), ig = 1 / p.gamma;
    for (let i = 0; i < n; i++) out[i] = one(tone[i], p, k, ig);
    return out;
  }

  function single(v, p) { return one(v, p, contrastFactor(p.contrast), 1 / p.gamma); }

  S.adjust = { apply, single, contrastFactor };
})(window.SINAL = window.SINAL || {});
