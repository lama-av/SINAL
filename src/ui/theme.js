// ui/theme.js — tema escuro (padrão) e claro, guardado com try/catch; a tinta atual vira --tinta quando tiver
// contraste ≥ 3:1 com o fundo (doc 08 §1), senão a interface usa --texto.
(function (S) {
  'use strict';
  function lum(hex) {
    const n = parseInt(hex.slice(1), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
      v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
    });
    return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
  }
  function contrast(a, b) { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }

  const theme = {
    current: 'escuro',
    init() {
      const saved = S.store.get('tema');
      theme.apply(saved === 'claro' ? 'claro' : 'escuro');   // sem preferência: escuro, mesmo com o sistema claro
    },
    apply(t) {
      theme.current = t;
      document.documentElement.setAttribute('data-tema', t);
      theme.ink(theme._ink);
    },
    toggle() {
      theme.apply(theme.current === 'escuro' ? 'claro' : 'escuro');
      S.store.set('tema', theme.current);
      return theme.current;
    },
    ink(hex) {
      theme._ink = hex;
      const fundo = theme.current === 'escuro' ? '#000000' : '#ffffff';
      const texto = theme.current === 'escuro' ? '#ffffff' : '#000000';
      const ok = hex && contrast(hex, fundo) >= 3;
      document.documentElement.style.setProperty('--tinta', ok ? hex : texto);
    },
    // cores atuais dos tokens (para a faixa do Sinal, que é desenhada em canvas)
    token(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); },
    contrast
  };
  S.theme = theme;
})(window.SINAL = window.SINAL || {});
