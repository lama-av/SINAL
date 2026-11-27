// config.js — versão e limites globais do SINAL. Lido por todos os outros módulos.
(function (S) {
  'use strict';
  S.config = Object.freeze({
    VERSION: '0.3.0',
    MAX_COLS: 400,
    MAX_ROWS: 400,
    MIN_LEVELS: 2,
    MAX_LEVELS: 16,
    DENSE_CELLS: 200 * 200,          // acima disso, aviso de grade densa (uma vez por projeto)
    EXPORT_SIZES: [1080, 2160, 3840],
    EXPORT_MIN: 256,
    EXPORT_MAX: 4096,
    HISTORY_LIMIT: 100,
    SPRITE_CACHE_ITEMS: 256,
    SPRITE_CACHE_BYTES: 64 * 1024 * 1024,
    IMAGE_MAX_BYTES: 50 * 1024 * 1024,
    IMAGE_MAX_SIDE: 16384,
    SVG_MAX_BYTES: 2 * 1024 * 1024,
    SVG_MAX_NODES: 20000,
    FONT_MAX_BYTES: 20 * 1024 * 1024,
    SLOW_FRAME_MS: 50,               // acima disso, meia grade enquanto o gesto dura (doc 10 §6)
    NOTICE_MS: 6000
  });
})(window.SINAL = window.SINAL || {});
