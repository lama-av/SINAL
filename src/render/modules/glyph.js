// render/modules/glyph.js — módulo Glifo: um caractere escolhido. Nesta versão desenhado com a fonte do sistema
// (sprite); na 0.5 passa para o motor de glifos próprio, com o contorno real (vetorial no SVG).
(function (S) {
  'use strict';
  const FONT = 'ui-monospace, "Cascadia Mono", "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';
  S.registry.add({
    kind: 'module', id: 'glyph', label: 'Glifo', since: '0.4.0',
    params: [{ id: 'char', type: 'text', label: 'Caractere', default: '#', maxLength: 2 }],
    // pinta o sprite: caractere centralizado ocupando a célula
    paint(c, px, color, params) {
      const ch = (params && params.char) || '#';
      c.fillStyle = color;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      let fs = px;
      c.font = `700 ${fs}px ${FONT}`;
      const m = c.measureText(ch);
      const w = m.width || 1, hgt = (m.actualBoundingBoxAscent + m.actualBoundingBoxDescent) || fs;
      fs = fs * Math.min(px / w, px / hgt) * 0.95;
      c.font = `700 ${fs}px ${FONT}`;
      const m2 = c.measureText(ch);
      const dy = ((m2.actualBoundingBoxAscent || 0) - (m2.actualBoundingBoxDescent || 0)) / 2;
      c.textBaseline = 'alphabetic';
      c.fillText(ch, px / 2, px / 2 + dy);
    }
  });
})(window.SINAL = window.SINAL || {});
