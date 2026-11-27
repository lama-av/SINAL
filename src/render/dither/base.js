// render/dither/base.js — peças comuns a todos os métodos de dithering.
// Um método recebe tons (Float32Array 0–1) e preenche níveis (Uint8Array 0…L−1). Nível 0 = apagado.
(function (S) {
  'use strict';
  // Quantiza um tom em L níveis; empate (meio exato) fica no nível de baixo.
  function quantize(v, L) {
    const q = Math.ceil(v * (L - 1) - 0.5);
    return q < 0 ? 0 : q > L - 1 ? L - 1 : q;
  }
  // Escala padrão (1 = módulo inteiro). Só o Meio-tom muda.
  function fillScale(scale, v) { if (scale) scale.fill(v === undefined ? 1 : v); }
  S.ditherBase = { quantize, fillScale };
})(window.SINAL = window.SINAL || {});
