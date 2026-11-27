// render/modules/shapes.js — módulos vetoriais embutidos (doc 07): Ponto, Tríade RGB, Varredura, Cruz.
// Cada um declara a geometria num quadrado unitário (0–1); o canvas e o SVG (0.6) usam a mesma geometria.
// Com Uma tinta ligada (padrão), toda parte sai na tinta; as cores próprias (tríade) aparecem com ela desligada.
(function (S) {
  'use strict';
  const add = (id, label, parts) => S.registry.add({ kind: 'module', id, label, since: '0.4.0', params: [], shape: () => ({ parts }) });

  add('dot', 'Ponto', [{ d: 'M0.5 0A0.5 0.5 0 1 1 0.5 1A0.5 0.5 0 1 1 0.5 0Z', fill: 'ink' }]);
  // três barras verticais, como a máscara de abertura de um tubo
  add('triad', 'Tríade RGB', [
    { d: 'M0.04 0H0.30V1H0.04Z', fill: '#ff2b2b' },
    { d: 'M0.37 0H0.63V1H0.37Z', fill: '#2bff4a' },
    { d: 'M0.70 0H0.96V1H0.70Z', fill: '#2b6bff' }
  ]);
  add('scan', 'Varredura', [{ d: 'M0 0.34H1V0.66H0Z', fill: 'ink' }]);
  add('cross', 'Cruz', [{ d: 'M0.36 0H0.64V0.36H1V0.64H0.64V1H0.36V0.64H0V0.36H0.36Z', fill: 'ink' }]);
})(window.SINAL = window.SINAL || {});
