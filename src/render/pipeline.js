// render/pipeline.js — encadeia os estágios (doc 05 §c) e guarda a última saída de cada um com a chave dos
// parâmetros que leu. Se a chave não mudou, o estágio pula. Imagem parada sem movimento = nenhum trabalho.
//   1 fonte → 2 ajustes → 3 máscara (0.5) → 4 Sinal → 5 dithering → 6 pós → 7 layout → 8 compor
// A mesma lista de desenho alimenta a prévia, o PNG (e depois SVG, vídeo e tubo).
(function (S) {
  'use strict';
  const J = JSON.stringify;

  function levelSpecs(st, media) {
    const ink = st.ink.ink;
    return st.modules.levels.map((lv, i) => {
      if (i === 0 && lv.module === 'none') return null;
      // cor do nível ou a tinta (o modo Uma tinta forçado entra com a seção Tinta, na 0.6)
      const color = lv.color || ink;
      if (lv.module === 'none') return null;
      if (String(lv.module).startsWith('upload:') || lv.module === 'upload') {
        const m = lv.asset && media(lv.asset);
        if (!m || !m.el) return null;
        return { entry: { id: 'upload' }, image: true, imageKey: 'img:' + lv.asset, color, original: !!lv.original,
          paintImage: S.uploadPainter ? S.uploadPainter(m, color, !!lv.original) : null };
      }
      const entry = S.registry.get('module', lv.module);
      return entry ? { entry, params: lv.params, color } : null;
    });
  }

  function create(env) {
    const media = env.media || (() => null);
    const c = {
      lastSize: null,
      st: {},           // cache por estágio: { key, out }
      list: S.drawlist.create(4096),
      counts: { sample: 0, adjust: 0, signal: 0, dither: 0, post: 0, layout: 0, compose: 0 }
    };

    function stage(name, key, fn, stats) {
      const s = c.st[name] || (c.st[name] = { key: null, out: null });
      if (s.key === key) { stats.calc[name] = false; return s.out; }
      const t0 = performance.now();
      s.out = fn(s.out);
      s.key = key;
      stats.ms[name] = performance.now() - t0;
      stats.calc[name] = true;
      c.counts[name]++;
      return s.out;
    }

    // Estágios 1–7. Devolve a lista de desenho e o tamanho da grade.
    function compute(st, opts) {
      opts = opts || {};
      const stats = { ms: {}, calc: {} };
      const src = S.registry.get('source', st.source.type) || S.registry.get('source', 'demo');
      const m = st.source.media ? media(st.source.media) : null;
      const srcRatio = src && src.ratio ? src.ratio(st, m) : 0.8;
      const ratio = S.project.aspectRatio(st, srcRatio);
      let { cols, rows } = S.project.gridSize(st.grid.cols, st.grid.rows, st.grid.auto, ratio);
      const fullCols = cols, fullRows = rows;
      const half = !!(opts.gesture && opts.slow);
      if (half) { cols = Math.max(1, Math.ceil(cols / 2)); rows = Math.max(1, Math.ceil(rows / 2)); }
      const n = cols * rows;
      const animated = src && src.animated ? src.animated(st, m) : false;

      const k1 = [st.source.type, st.source.media, J(st.source.params), cols, rows, src && src.key ? src.key(st, m) : '',
        animated ? st.t : ''].join('|');
      const tone = stage('sample', k1, (out) => src ? src.sample(cols, rows, st, m, out) : new Float32Array(n), stats);

      const k2 = k1 + '|' + J(st.image);
      const adj = stage('adjust', k2, (out) => S.adjust.apply(tone, out && out.length === n ? out : null, st.image), stats);

      const k4 = k2 + '|' + J(st.signal);
      const sig = stage('signal', k4, (out) => {
        if (!S.signal) return { tone: adj, edge: null };
        return S.signal.apply(adj, cols, rows, st.signal, out);
      }, stats);

      const L = Math.max(2, st.modules.levels.length);
      const algo = S.registry.get('dither', st.dither.algo) || S.registry.get('dither', 'threshold');
      const k5 = k4 + '|' + algo.id + '|' + J(st.dither.params) + '|' + (st.seed >>> 0) + '|' + L;
      const dith = stage('dither', k5, (out) => {
        if (!out || out.level.length !== n) out = { level: new Uint8Array(n), scale: new Float32Array(n) };
        algo.run(sig.tone, out.level, { cols, rows, levels: L, params: st.dither.params, seed: st.seed >>> 0, scale: out.scale });
        if (sig.edge) for (let i = 0; i < n; i++) if (sig.edge[i]) out.level[i] = L - 1;
        return out;
      }, stats);

      const period = S.post ? S.post.period(st) : 0;
      const k6 = k5 + '|' + J(st.modules.merge) + '|' + J(st.modules.swap) + '|' + period;
      const post = stage('post', k6, (out) => {
        if (!S.post) return { level: dith.level, block: null };
        return S.post.apply(dith.level, sig.tone, cols, rows, L, st, period, out);
      }, stats);

      const md = st.modules;
      const k7 = k6 + '|' + [md.size, md.spacing, md.overlap, md.overlapX, md.overlapY, md.scaleMin, md.scaleMax,
        st.grid.kind, st.grid.scatter].join(',');
      const list = stage('layout', k7, () => S.gridLayout.build(c.list, post.level, sig.tone, dith.scale, post.block, {
        cols, rows, kind: st.grid.kind, scatter: st.grid.scatter, seed: st.seed, size: md.size, spacing: md.spacing,
        overlap: md.overlap, overlapX: md.overlapX, overlapY: md.overlapY, scaleMin: md.scaleMin, scaleMax: md.scaleMax
      }), stats);

      const big = Math.max(fullCols, fullRows);
      const exportCell = st.frame.exportSize / big;
      c.lastSize = {
        cols: fullCols, rows: fullRows, drawCols: cols, drawRows: rows, half,
        ratio: fullCols / fullRows,
        exportW: Math.round(fullCols * exportCell), exportH: Math.round(fullRows * exportCell)
      };
      // Dá para pintar a grade direto (caminho rápido)? Só quadrado cheio, sem dispersão, hexágono, escala nem Meio-tom.
      const specsFast = st.modules.levels.every((lv) => lv.module === 'none' || lv.module === 'square');
      const pixel = specsFast && md.size === 1 && md.spacing === 0 && md.overlap === 0 && md.overlapX === 0 &&
        md.overlapY === 0 && md.scaleMin === 1 && md.scaleMax === 1 && st.grid.kind === 'square' && !st.grid.scatter &&
        !algo.scales;
      // Caminho por padrão: módulos de tamanho igual que cabem na célula (sem dispersão, hexágono, escala pelo tom,
      // Meio-tom nem blocos da fusão).
      const mw = md.size * (1 - md.spacing) * (1 + md.overlap + md.overlapX) * md.scaleMin;
      const mh = md.size * (1 - md.spacing) * (1 + md.overlap + md.overlapY) * md.scaleMin;
      const pattern = !pixel && md.scaleMin === md.scaleMax && st.grid.kind === 'square' && !st.grid.scatter && !algo.scales &&
        !post.block && mw > 0 && mh > 0 && mw <= 1 && mh <= 1;
      return { list, cols, rows, key: k7, stats, dense: fullCols * fullRows > S.config.DENSE_CELLS, levels: L,
        pixel, pattern, mw, mh, level: post.level };
    }

    // Estágio 8: desenha a lista num canvas de W×H (centralizado, células quadradas).
    function compose(st, r, ctx, W, H) {
      const cp = Math.min(W / r.cols, H / r.rows);
      const o = {
        W, H, cellPx: cp, offX: (W - r.cols * cp) / 2, offY: (H - r.rows * cp) / 2,
        background: st.ink.background, levels: levelSpecs(st, media), oneInk: st.ink.oneInk !== false
      };
      if (r.pixel) S.canvas2d.drawGrid(ctx, r.level, r.cols, r.rows, o);
      else if (r.pattern) S.canvas2d.drawPattern(ctx, r.level, r.cols, r.rows, o, r.mw, r.mh);
      else S.canvas2d.draw(ctx, r.list, o);
    }

    function composeKey(st) { return J(st.modules.levels) + '|' + J(st.ink); }

    // Prévia: calcula e, se algo mudou (ou force), desenha no canvas.
    function render(st, canvas, opts) {
      opts = opts || {};
      const r = compute(st, opts);
      const W = canvas.width, H = canvas.height;
      const key = r.key + '|' + W + 'x' + H + '|' + composeKey(st);
      let drew = false;
      if (opts.force || key !== c.composeKeyLast) {
        const t0 = performance.now();
        compose(st, r, canvas.getContext('2d'), W, H);
        r.stats.ms.compose = performance.now() - t0;
        r.stats.calc.compose = true;
        c.counts.compose++;
        c.composeKeyLast = key;
        drew = true;
      } else r.stats.calc.compose = false;
      r.stats.modules = r.list.n;
      r.stats.cells = r.cols * r.rows;
      return { drew, stats: r.stats, dense: r.dense };
    }

    // Exportação: mesma lista, canvas do tamanho final (nunca ampliado da prévia).
    function renderTo(st, canvas, W, H) {
      const r = compute(st, {});
      canvas.width = W; canvas.height = H;
      compose(st, r, canvas.getContext('2d'), W, H);
      return r;
    }

    // Faixa do Sinal (doc 08 §5): rampa 0–100 com o método e o módulo atuais. Trecho acima do valor em `dim`.
    const strip = { tone: null, level: null, scale: null, list: S.drawlist.create(1024), key: '' };
    function renderStrip(st, canvas, opts) {
      opts = opts || {};
      const cell = opts.cell || 4;
      const W = canvas.width, H = canvas.height;
      const cols = Math.max(2, Math.floor(W / cell)), rows = Math.max(1, Math.floor(H / cell)), n = cols * rows;
      const value = st.signal.value;
      const algo = S.registry.get('dither', st.dither.algo) || S.registry.get('dither', 'threshold');
      const L = Math.max(2, st.modules.levels.length);
      const key = [W, H, cell, value, algo.id, J(st.dither.params), st.seed, L, composeKey(st),
        st.modules.size, st.modules.spacing, st.modules.scaleMin, st.modules.scaleMax, opts.dim, opts.color, opts.background].join('|');
      if (!opts.force && key === strip.key) return false;
      strip.key = key;
      if (!strip.tone || strip.tone.length !== n) {
        strip.tone = new Float32Array(n); strip.level = new Uint8Array(n); strip.scale = new Float32Array(n);
      }
      for (let r = 0, i = 0; r < rows; r++) for (let c2 = 0; c2 < cols; c2++, i++) strip.tone[i] = (c2 + 0.5) / cols;
      algo.run(strip.tone, strip.level, { cols, rows, levels: L, params: st.dither.params, seed: st.seed >>> 0, scale: strip.scale });
      const md = st.modules;
      S.gridLayout.build(strip.list, strip.level, strip.tone, strip.scale, null, {
        cols, rows, kind: 'square', scatter: 0, seed: st.seed, size: md.size, spacing: md.spacing,
        overlap: md.overlap, overlapX: md.overlapX, overlapY: md.overlapY, scaleMin: md.scaleMin, scaleMax: md.scaleMax
      });
      const ctx = canvas.getContext('2d');
      let specs = levelSpecs(st, media);
      if (opts.color) specs = specs.map((sp) => (sp ? Object.assign({}, sp, { color: opts.color }) : sp));
      const base = { W, H, cellPx: cell, offX: 0, offY: (H - rows * cell) / 2, background: opts.background || st.ink.background,
        levels: specs, oneInk: st.ink.oneInk !== false };
      S.canvas2d.draw(ctx, strip.list, base);
      // trecho acima do valor: mesmos módulos, cor apagada
      const cut = Math.round((value / 100) * cols) * cell;
      if (cut < W) {
        ctx.save();
        ctx.beginPath(); ctx.rect(cut, 0, W - cut, H); ctx.clip();
        const dimSpecs = specs.map((s) => (s ? Object.assign({}, s, { color: opts.dim || '#2e2e2e' }) : s));
        S.canvas2d.draw(ctx, strip.list, Object.assign({}, base, { levels: dimSpecs, oneInk: true }));
        ctx.restore();
      }
      return true;
    }

    c.compute = compute;
    c.render = render;
    c.renderTo = renderTo;
    c.renderStrip = renderStrip;
    c.compose = compose;
    return c;
  }

  S.pipeline = { create, levelSpecs };
})(window.SINAL = window.SINAL || {});
