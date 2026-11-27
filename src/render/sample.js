// render/sample.js — amostragem na resolução da grade (decisão 10): um canvas pequeno, reutilizado,
// do tamanho colunas × linhas. A fonte desenha nele e sai um Float32Array de tons 0–1 (um por célula).
(function (S) {
  'use strict';
  let canvas = null, ctx = null;

  function ensure(cols, rows) {
    if (!canvas) {
      canvas = document.createElement('canvas');
      ctx = canvas.getContext('2d', { willReadFrequently: true });
    }
    if (canvas.width !== cols || canvas.height !== rows) { canvas.width = cols; canvas.height = rows; }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, cols, rows);
    return ctx;
  }

  // Lê o canvas pequeno e devolve a luminância (Rec. 709) de cada célula; transparente conta como preto.
  function read(cols, rows, out) {
    const n = cols * rows;
    if (!out || out.length !== n) out = new Float32Array(n);
    const d = ctx.getImageData(0, 0, cols, rows).data;
    for (let i = 0, j = 0; i < n; i++, j += 4) {
      out[i] = (0.2126 * d[j] + 0.7152 * d[j + 1] + 0.0722 * d[j + 2]) / 255;
    }
    return out;
  }

  // Desenha `el` (imagem, vídeo, canvas) cobrindo cols×rows, centralizado, mantendo a proporção (cover).
  function drawCover(c, el, sw, sh, w, h) {
    if (!sw || !sh) return;
    const s = Math.max(w / sw, h / sh);
    const dw = sw * s, dh = sh * s;
    c.drawImage(el, (w - dw) / 2, (h - dh) / 2, dw, dh);
  }

  // Atalho: desenha uma mídia em cover e lê os tons.
  function fromMedia(el, sw, sh, cols, rows, out) {
    const c = ensure(cols, rows);
    drawCover(c, el, sw, sh, cols, rows);
    return read(cols, rows, out);
  }

  S.sample = { ensure, read, drawCover, fromMedia };
})(window.SINAL = window.SINAL || {});
