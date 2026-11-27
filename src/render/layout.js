// render/layout.js — geometria da grade → lista de desenho. Regular ou hexagonal (linhas ímpares deslocadas
// meia célula), dispersão fixa por célula (hash da semente: nunca muda entre quadros), tamanho, espaçamento,
// sobreposição e escala pelo tom. Blocos da fusão de áreas fortes saem como um módulo grande.
(function (S) {
  'use strict';
  const { hash01 } = S.prng;

  // lv: níveis; tone: tons; scale: escala do método (1 ou o tom no Meio-tom); block: 0 normal, 1 absorvido, B≥2 bloco B×B.
  function build(list, lv, tone, scale, block, o) {
    const cols = o.cols, rows = o.rows, n = cols * rows;
    S.drawlist.ensure(list, n);
    list.cols = cols; list.rows = rows;
    const hex = o.kind === 'hex', sc = o.scatter || 0, seed = o.seed >>> 0;
    const base = (o.size === undefined ? 1 : o.size) * (1 - (o.spacing || 0));
    const fx = 1 + (o.overlap || 0) + (o.overlapX || 0), fy = 1 + (o.overlap || 0) + (o.overlapY || 0);
    const smin = o.scaleMin === undefined ? 1 : o.scaleMin, smax = o.scaleMax === undefined ? 1 : o.scaleMax;
    let k = 0;
    for (let r = 0, i = 0; r < rows; r++) {
      const off = hex && (r & 1) ? 0.5 : 0;
      for (let c = 0; c < cols; c++, i++) {
        const L = lv[i];
        if (L === 0) continue;
        const b = block ? block[i] : 0;
        if (b === 1) continue;
        const B = b >= 2 ? b : 1;
        const t = tone[i];
        const s = (scale ? scale[i] : 1) * (smin + (smax - smin) * t);
        const w = B * base * fx * s, h = B * base * fy * s;
        if (w <= 0 || h <= 0) continue;
        let x = c + B / 2 + off, y = r + B / 2;
        if (sc) { x += (hash01(seed, c, r, 101) - 0.5) * sc; y += (hash01(seed, c, r, 202) - 0.5) * sc; }
        list.x[k] = x; list.y[k] = y; list.w[k] = w; list.h[k] = h;
        list.rot[k] = 0; list.level[k] = L; list.tone[k] = t;
        k++;
      }
    }
    list.n = k;
    return list;
  }

  S.gridLayout = { build };
})(window.SINAL = window.SINAL || {});
