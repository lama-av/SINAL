// render/canvas2d.js — lista de desenho → canvas 2D (ADR-005). Fundo, depois os módulos agrupados por nível:
// quadrados em lote (um caminho só por nível), os outros como sprite em cache (um desenho por módulo).
(function (S) {
  'use strict';
  const sprites = S.lru.create(S.config.SPRITE_CACHE_ITEMS, S.config.SPRITE_CACHE_BYTES);
  let order = new Int32Array(0), counts = new Int32Array(17), starts = new Int32Array(17);

  // Agrupa os índices da lista por nível (contagem): order[starts[L] … starts[L]+counts[L]].
  function bucket(list) {
    const n = list.n;
    if (order.length < n) order = new Int32Array(Math.max(n, order.length * 2));
    counts.fill(0);
    for (let k = 0; k < n; k++) counts[list.level[k]]++;
    let acc = 0;
    for (let L = 0; L < 17; L++) { starts[L] = acc; acc += counts[L]; }
    const pos = starts.slice();
    for (let k = 0; k < n; k++) order[pos[list.level[k]]++] = k;
  }

  // Sprite de um módulo vetorial (ou imagem) num tamanho em px, já na cor certa.
  function sprite(key, px, paint) {
    const k = key + '@' + px;
    let s = sprites.get(k);
    if (!s) {
      s = document.createElement('canvas');
      s.width = px; s.height = px;
      paint(s.getContext('2d'), px);
      sprites.set(k, s, px * px * 4);
    }
    return s;
  }

  function paintShape(shape, color, oneInk) {
    return (c, px) => {
      c.setTransform(px, 0, 0, px, 0, 0);
      for (const part of shape.parts) {
        c.fillStyle = oneInk || part.fill === 'ink' ? color : part.fill;
        c.fill(new Path2D(part.d), part.rule || 'nonzero');
      }
    };
  }

  // o = { W, H, cellPx, offX, offY, background, levels: [{ entry, params, color, image, original }], oneInk }
  function draw(ctx, list, o) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = o.background;
    ctx.fillRect(0, 0, o.W, o.H);
    if (!list.n) return;
    bucket(list);
    const cp = o.cellPx, ox = o.offX, oy = o.offY;
    const X = list.x, Y = list.y, Wd = list.w, Hd = list.h, R = list.rot;
    for (let L = 1; L < 17; L++) {
      const cnt = counts[L];
      if (!cnt) continue;
      const lv = o.levels[L];
      if (!lv || !lv.entry) continue;
      const a = starts[L], b = a + cnt;
      let anyRot = false;
      for (let j = a; j < b; j++) if (R[order[j]] !== 0) { anyRot = true; break; }
      if (lv.entry.fast === 'rect' && !anyRot) {
        ctx.fillStyle = lv.color;
        ctx.beginPath();
        for (let j = a; j < b; j++) {
          const k = order[j], w = Wd[k] * cp, h = Hd[k] * cp;
          ctx.rect(ox + X[k] * cp - w / 2, oy + Y[k] * cp - h / 2, w, h);
        }
        ctx.fill();
        continue;
      }
      // tamanho do sprite: o maior módulo deste nível, em px (limite 512)
      let maxW = 0;
      for (let j = a; j < b; j++) { const k = order[j]; const m = Math.max(Wd[k], Hd[k]); if (m > maxW) maxW = m; }
      const px = Math.max(4, Math.min(512, Math.ceil(maxW * cp)));
      let img;
      if (lv.image) img = sprite(lv.imageKey + '|' + lv.color + '|' + (lv.original ? 'o' : 'r'), px, lv.paintImage);
      else if (lv.entry.paint) {   // módulo pintado (ex.: Glifo com a fonte do sistema)
        img = sprite(lv.entry.id + '|' + JSON.stringify(lv.params || {}) + '|' + lv.color, px,
          (c, p) => lv.entry.paint(c, p, lv.color, lv.params || {}));
      }
      else {
        const shape = lv.entry.shape(lv.params || {});
        img = sprite(lv.entry.id + '|' + JSON.stringify(lv.params || {}) + '|' + lv.color + '|' + (o.oneInk ? 1 : 0), px,
          paintShape(shape, lv.color, o.oneInk));
      }
      for (let j = a; j < b; j++) {
        const k = order[j], w = Wd[k] * cp, h = Hd[k] * cp;
        const cx = ox + X[k] * cp, cy = oy + Y[k] * cp;
        if (R[k] !== 0) {
          const cs = Math.cos(R[k]), sn = Math.sin(R[k]);
          ctx.setTransform(cs, sn, -sn, cs, cx, cy);
          ctx.drawImage(img, -w / 2, -h / 2, w, h);
          ctx.setTransform(1, 0, 0, 1, 0, 0);
        } else ctx.drawImage(img, cx - w / 2, cy - h / 2, w, h);
      }
    }
  }

  // Caminho rápido (ADR-005): quadrado que ocupa a célula inteira, sem rotação nem dispersão. Pinta a grade
  // pixel a pixel numa imagem cols×rows e amplia sem suavizar. Mesmo resultado do desenho célula a célula.
  let small = null, smallCtx = null, img = null;
  function hexToRgb(h) { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; }
  function drawGrid(ctx, level, cols, rows, o) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = o.background;
    ctx.fillRect(0, 0, o.W, o.H);
    if (!small) { small = document.createElement('canvas'); smallCtx = small.getContext('2d'); }
    if (small.width !== cols || small.height !== rows) { small.width = cols; small.height = rows; img = null; }
    if (!img) img = smallCtx.createImageData(cols, rows);
    const d = img.data;
    const bg = hexToRgb(o.background);
    const pal = o.levels.map((lv) => (lv && lv.entry ? hexToRgb(lv.color) : bg));
    for (let i = 0, j = 0, n = cols * rows; i < n; i++, j += 4) {
      const c = pal[level[i]] || bg;
      d[j] = c[0]; d[j + 1] = c[1]; d[j + 2] = c[2]; d[j + 3] = 255;
    }
    smallCtx.putImageData(img, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(small, o.offX, o.offY, cols * o.cellPx, rows * o.cellPx);
    ctx.imageSmoothingEnabled = true;
  }

  // Caminho por padrão (ADR-005, medido no #013): módulos iguais em todas as células do nível e que cabem na
  // célula (sem dispersão, hexágono, escala pelo tom nem blocos). Para cada nível: máscara das células acesas
  // (ampliada sem suavizar) preenchida com o módulo repetido a cada célula. Poucas operações de tela cheia,
  // em vez de uma por módulo.
  let layer = null, layerCtx = null, maskImg = null, tile = null, tileCtx = null;
  function spriteFor(lv, px, o) {
    if (lv.image) return sprite(lv.imageKey + '|' + lv.color + '|' + (lv.original ? 'o' : 'r'), px, lv.paintImage);
    if (lv.entry.paint) return sprite(lv.entry.id + '|' + JSON.stringify(lv.params || {}) + '|' + lv.color, px, (c, p) => lv.entry.paint(c, p, lv.color, lv.params || {}));
    if (lv.entry.fast === 'rect') return sprite('rect|' + lv.color, px, (c, p) => { c.fillStyle = lv.color; c.fillRect(0, 0, p, p); });
    return sprite(lv.entry.id + '|' + JSON.stringify(lv.params || {}) + '|' + lv.color + '|' + (o.oneInk ? 1 : 0), px, paintShape(lv.entry.shape(lv.params || {}), lv.color, o.oneInk));
  }
  function drawPattern(ctx, level, cols, rows, o, mw, mh) {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = o.background;
    ctx.fillRect(0, 0, o.W, o.H);
    if (!small) { small = document.createElement('canvas'); smallCtx = small.getContext('2d'); }
    if (small.width !== cols || small.height !== rows) { small.width = cols; small.height = rows; img = null; }
    if (!maskImg || maskImg.width !== cols || maskImg.height !== rows) maskImg = smallCtx.createImageData(cols, rows);
    if (!layer) { layer = document.createElement('canvas'); layerCtx = layer.getContext('2d'); tile = document.createElement('canvas'); tileCtx = tile.getContext('2d'); }
    if (layer.width !== o.W || layer.height !== o.H) { layer.width = o.W; layer.height = o.H; }
    const cp = o.cellPx, tp = Math.max(2, Math.round(cp));
    const d = maskImg.data, n = cols * rows;
    for (let L = 1; L < o.levels.length; L++) {
      const lv = o.levels[L];
      if (!lv || !lv.entry) continue;
      let any = false;
      for (let i = 0, j = 3; i < n; i++, j += 4) { const on = level[i] === L; d[j] = on ? 255 : 0; if (on) any = true; }
      if (!any) continue;
      smallCtx.putImageData(maskImg, 0, 0);
      layerCtx.setTransform(1, 0, 0, 1, 0, 0);
      layerCtx.globalCompositeOperation = 'source-over';
      layerCtx.clearRect(0, 0, o.W, o.H);
      layerCtx.imageSmoothingEnabled = false;
      layerCtx.drawImage(small, o.offX, o.offY, cols * cp, rows * cp);
      layerCtx.imageSmoothingEnabled = true;
      // ladrilho: o módulo centralizado numa célula
      if (tile.width !== tp) { tile.width = tp; tile.height = tp; } else tileCtx.clearRect(0, 0, tp, tp);
      const sw = Math.max(1, mw * tp), sh = Math.max(1, mh * tp);
      const sp = spriteFor(lv, Math.max(4, Math.min(512, Math.ceil(Math.max(sw, sh)))), o);
      tileCtx.drawImage(sp, (tp - sw) / 2, (tp - sh) / 2, sw, sh);
      const pat = layerCtx.createPattern(tile, 'repeat');
      if (pat.setTransform) pat.setTransform(new DOMMatrix([cp / tp, 0, 0, cp / tp, o.offX, o.offY]));
      layerCtx.globalCompositeOperation = 'source-in';
      layerCtx.fillStyle = pat;
      layerCtx.fillRect(0, 0, o.W, o.H);
      layerCtx.globalCompositeOperation = 'source-over';
      ctx.drawImage(layer, 0, 0);
    }
  }

  S.canvas2d = { draw, drawGrid, drawPattern, sprites, paintShape };
})(window.SINAL = window.SINAL || {});
