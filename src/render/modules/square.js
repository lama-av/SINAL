// render/modules/square.js — módulo Quadrado (doc 07). Geometria num quadrado unitário: serve ao canvas e ao SVG.
(function (S) {
  'use strict';
  S.registry.add({
    kind: 'module', id: 'square', label: 'Quadrado', since: '0.2.0',
    params: [],
    fast: 'rect',   // o canvas desenha com retângulos em lote, sem sprite
    shape() { return { parts: [{ d: 'M0 0H1V1H0Z', fill: 'ink' }] }; }
  });
})(window.SINAL = window.SINAL || {});
