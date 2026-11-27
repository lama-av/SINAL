// render/modules/upload.js — módulo Próprio: SVG (sanitizado), PNG ou WebP enviado pela pessoa, por nível.
// Mantém a proporção (cabe inteiro na célula, centralizado). Recolorido na cor do nível/tinta, ou "Cor original".
(function (S) {
  'use strict';
  S.registry.add({ kind: 'module', id: 'upload', label: 'Próprio', since: '0.4.0', params: [] });

  // Pintor do sprite de uma mídia enviada.
  S.uploadPainter = function (m, color, original) {
    return (c, px) => {
      const w = m.w || 1, h = m.h || 1;
      const s = Math.min(px / w, px / h);
      const dw = w * s, dh = h * s;
      c.drawImage(m.el, (px - dw) / 2, (px - dh) / 2, dw, dh);
      if (!original) {
        c.globalCompositeOperation = 'source-in';
        c.fillStyle = color;
        c.fillRect(0, 0, px, px);
        c.globalCompositeOperation = 'source-over';
      }
    };
  };
})(window.SINAL = window.SINAL || {});
