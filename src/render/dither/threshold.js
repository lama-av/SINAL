// render/dither/threshold.js — Limiar: cada célula acende se o tom passa do meio (doc 07: "Limiar").
(function (S) {
  'use strict';
  const { quantize, fillScale } = S.ditherBase;
  S.registry.add({
    kind: 'dither', id: 'threshold', label: 'Limiar', group: '', since: '0.2.0',
    params: [],
    run(tone, out, o) {
      const L = o.levels;
      for (let i = 0; i < tone.length; i++) out[i] = quantize(tone[i], L);
      fillScale(o.scale);
    }
  });
})(window.SINAL = window.SINAL || {});
