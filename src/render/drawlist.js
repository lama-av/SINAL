// render/drawlist.js — a lista de desenho: o contrato entre "calcular" e "desenhar" (doc 05 §c).
// Uma linha por módulo, em unidades de célula (a célula mede 1). Canvas, PNG, SVG e tubo leem a mesma lista.
(function (S) {
  'use strict';
  function create(cap) {
    const l = { n: 0, cap: 0, cols: 0, rows: 0 };
    ensure(l, cap || 1024);
    return l;
  }
  function ensure(l, cap) {
    if (cap <= l.cap) return l;
    l.cap = cap;
    l.x = new Float32Array(cap);      // centro x
    l.y = new Float32Array(cap);      // centro y
    l.w = new Float32Array(cap);      // largura
    l.h = new Float32Array(cap);      // altura
    l.rot = new Float32Array(cap);    // rotação em radianos
    l.level = new Uint8Array(cap);    // nível de tom (escolhe módulo e cor)
    l.tone = new Float32Array(cap);   // tom da célula (módulos que variam com o tom)
    return l;
  }
  S.drawlist = { create, ensure };
})(window.SINAL = window.SINAL || {});
