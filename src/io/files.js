// io/files.js — reconhece arquivos pelo conteúdo (bytes mágicos), não pela extensão (doc 05, pilar 4).
// Parte pura (testável no Node). A leitura de verdade (object URLs, <img>, <video>) fica em io/files-dom.js.
(function (S) {
  'use strict';
  const C = S.config;

  function ascii(b, at, len) { let s = ''; for (let i = 0; i < len && at + i < b.length; i++) s += String.fromCharCode(b[at + i]); return s; }
  function startsWith(b, arr, at) { at = at || 0; for (let i = 0; i < arr.length; i++) if (b[at + i] !== arr[i]) return false; return true; }

  // bytes: Uint8Array com o começo do arquivo (≥ 64 bytes; 1024 para reconhecer SVG com comentário/XML no topo).
  // Devolve { kind, mime } com kind: image · svg · video · font · woff2 · json · null.
  function detect(bytes) {
    const b = bytes;
    if (startsWith(b, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return { kind: 'image', mime: 'image/png' };
    if (startsWith(b, [0xff, 0xd8, 0xff])) return { kind: 'image', mime: 'image/jpeg' };
    if (ascii(b, 0, 4) === 'RIFF' && ascii(b, 8, 4) === 'WEBP') return { kind: 'image', mime: 'image/webp' };
    if (ascii(b, 4, 4) === 'ftyp') return { kind: 'video', mime: ascii(b, 8, 2) === 'qt' ? 'video/quicktime' : 'video/mp4' };
    if (startsWith(b, [0x1a, 0x45, 0xdf, 0xa3])) return { kind: 'video', mime: 'video/webm' };
    const tag = ascii(b, 0, 4);
    if (tag === 'wOF2') return { kind: 'woff2', mime: 'font/woff2' };
    if (tag === 'wOFF') return { kind: 'font', mime: 'font/woff' };
    if (tag === 'OTTO') return { kind: 'font', mime: 'font/otf' };
    if (startsWith(b, [0, 1, 0, 0]) || tag === 'true') return { kind: 'font', mime: 'font/ttf' };
    // texto: tira BOM e espaços
    let i = 0;
    if (startsWith(b, [0xef, 0xbb, 0xbf])) i = 3;
    while (i < b.length && (b[i] === 0x20 || b[i] === 0x09 || b[i] === 0x0a || b[i] === 0x0d)) i++;
    if (b[i] === 0x7b) return { kind: 'json', mime: 'application/json' };   // {
    if (b[i] === 0x3c) {                                                   // <
      const head = ascii(b, i, Math.min(1024, b.length - i)).toLowerCase();
      if (/<svg[\s>]/.test(head)) return { kind: 'svg', mime: 'image/svg+xml' };
    }
    return { kind: null, mime: '' };
  }

  // Limite de tamanho por tipo; devolve a mensagem de erro (doc 07) ou null.
  function checkSize(kind, size) {
    if (kind === 'image' && size > C.IMAGE_MAX_BYTES) return 'A imagem passa de 50 MB. Reduza e abra de novo.';
    if (kind === 'svg' && size > C.SVG_MAX_BYTES) return 'Este SVG passa de 2 MB. Simplifique e abra de novo.';
    if ((kind === 'font' || kind === 'woff2') && size > C.FONT_MAX_BYTES) return 'A fonte passa de 20 MB.';
    return null;
  }

  const MSG = {
    type: 'Este arquivo não é uma imagem, um vídeo nem uma fonte. Envie PNG, JPEG, WebP, SVG, MP4, WebM, TTF, OTF ou WOFF.',
    big: 'A imagem passa de 16 384 px de lado. Reduza e abra de novo.',
    svgComplex: 'Este SVG tem mais de 20 mil formas. Simplifique e abra de novo.',
    svgBad: 'Este SVG não abriu. O arquivo pode estar incompleto. Exporte de novo e tente outra vez.',
    fontSoon: 'Fontes chegam na versão 0.5. Por enquanto, envie uma imagem ou um vídeo.',
    projectSoon: 'Abrir projeto chega na versão 0.6. Por enquanto, envie uma imagem ou um vídeo.',
    videoBad: 'Este vídeo não abriu neste navegador. Tente MP4 (H.264) ou WebM.',
    imageBad: 'Esta imagem não abriu. O arquivo pode estar corrompido.'
  };

  S.files = { detect, checkSize, MSG };
})(window.SINAL = window.SINAL || {});
