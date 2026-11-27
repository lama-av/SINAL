// render/dither/halftone.js — Meio-tom: não binariza; o tom vira a escala do módulo (como a retícula da gráfica).
// A escala é a raiz do tom, para a ÁREA do módulo acompanhar o tom (ponto com metade da área = tom 0,5).
(function (S) {
  'use strict';
  const { quantize } = S.ditherBase;
  const EPS = 1 / 512;
  S.registry.add({
    kind: 'dither', id: 'halftone', label: 'Meio-tom', group: '', since: '0.3.0',
    params: [],
    scales: true,   // o desenho usa a escala por célula (sem o caminho rápido de quadrados cheios)
    run(tone, out, o) {
      const L = o.levels;
      for (let i = 0; i < tone.length; i++) {
        const v = tone[i];
        if (v <= EPS) { out[i] = 0; if (o.scale) o.scale[i] = 0; continue; }
        out[i] = Math.max(1, quantize(v, L));
        if (o.scale) o.scale[i] = Math.sqrt(v);
      }
    }
  });
})(window.SINAL = window.SINAL || {});
