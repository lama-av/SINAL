// ui/swap.js — botão "Trocar agora (Q)" da troca aleatória (doc 10 §3.6). Cada toque (ou a tecla Q) é uma troca nova;
// o arranjo fica parado até a próxima. No modo Manual o botão mostra o número da troca ("Trocar agora (Q) · 7").
// A contagem não entra no desfazer (como tocar/pausar): é um gesto de performance.
(function (S) {
  'use strict';
  const { h } = S.dom;
  function swapNow() {
    const a = S.app, sw = a.project.modules.swap;
    if (!sw.on || a.project.modules.levels.length < 3) return false;
    a.dispatch({ type: 'ui', path: 'modules.swap.count', value: (sw.count | 0) + 1 });
    return true;
  }
  S.ui.components.swapNow = function () {
    const a = S.app;
    const btn = h('button.btn.borda', { type: 'button' }, 'Trocar agora (Q)');
    btn.addEventListener('click', swapNow);
    const el = h('div.botoes', null, [btn]);
    function update() {
      const p = a.project, sw = p.modules.swap;
      const off = !sw.on || p.modules.levels.length < 3;
      btn.disabled = off;
      btn.title = off ? 'Ligue Troca aleatória e use 3 níveis ou mais' : '';
      btn.textContent = 'Trocar agora (Q)' + (sw.trigger === 'manual' && sw.count ? ' · ' + sw.count : '');
    }
    return { el, update };
  };
  S.ui.keys.add((e) => {
    if ((e.key === 'q' || e.key === 'Q') && !e.ctrlKey && !e.metaKey && !e.altKey) return swapNow();
    return false;
  });
})(window.SINAL = window.SINAL || {});
