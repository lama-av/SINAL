// main.js — inicia o SINAL depois que todos os scripts carregaram (último <script> do dev.html).
(function (S) {
  'use strict';
  function start() {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    S.app.init({ playing: !reduce });
    if (S.ui && S.ui.mount) S.ui.mount(document.getElementById('app'), { reducedMotion: reduce });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})(window.SINAL = window.SINAL || {});
