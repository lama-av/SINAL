// main.js — inicia o SINAL depois que todos os scripts carregaram (último <script> do dev.html).
(function (S) {
  'use strict';
  function start() {
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    S.app.init({ playing: !reduce });
    const root = document.getElementById('app');
    if (S.ui && S.ui.mount) S.ui.mount(root, { reducedMotion: reduce });
    else {
      // Sem interface (antes do #005): só o canvas, para ver a demo.
      const cv = document.createElement('canvas');
      cv.width = 864; cv.height = 1080; cv.style.maxHeight = '100vh';
      root.appendChild(cv);
      S.app.attachCanvas(cv);
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
  else start();
})(window.SINAL = window.SINAL || {});
