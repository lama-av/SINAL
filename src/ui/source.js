// ui/source.js — seção Fonte: mostra a fonte atual e os botões de troca (doc 07: Imagem · Vídeo · Câmera · Texto ·
// Mapa de pixel · Abrir arquivo). Os botões de abrir chegam com o #006; Texto e Mapa de pixel, na 0.5.
(function (S) {
  'use strict';
  const { h } = S.dom;
  S.ui.components.source = function () {
    const a = S.app;
    const atual = h('div.ajuda');
    const botoes = h('div.botoes');
    const params = S.ui.panels.stageParams('source', 'source.params', 'source.type');
    const el = h('div', null, [atual, botoes, params.el]);
    const extra = [];   // pedidos seguintes acrescentam botões por S.ui.sourceButtons
    for (const make of S.ui.sourceButtons || []) { const b = make(); if (b) { extra.push(b); botoes.appendChild(b.el); } }
    function update() {
      const p = a.project;
      const e = S.registry.get('source', p.source.type);
      atual.textContent = 'Agora: ' + (p.source.type === 'demo' ? 'demo' : ((e ? e.label : '') + (p.source.name ? ' · ' + p.source.name : '')));
      extra.forEach((b) => b.update && b.update());
      params.update();
    }
    return { el, update };
  };
})(window.SINAL = window.SINAL || {});
