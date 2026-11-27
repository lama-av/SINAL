// Medidas de desempenho (doc 06 §3), rodadas dentro da página do app pelo verificar.py:
//   python tests/navegador/verificar.py index.html --evalfile tests/navegador/bench.js
// Cada medida força todos os estágios a recalcular a cada quadro (t muda e a demo se move) — é o pior caso.
// Devolve um objeto com ms por quadro e fps estimado (limitado a 60, a taxa da tela).
(async function () {
  const S = window.SINAL;
  const P = S.params;
  function proj(mut) { let p = S.project.defaults(); p = mut(p) || p; return P.deepFreeze(p); }
  function bench(name, project, W, H, frames) {
    const pipe = S.pipeline.create({ media: (id) => S.app && S.app.media.get(id) });
    const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    let total = 0, compose = 0, calc = 0, n = 0, mods = 0;
    for (let f = 0; f < frames + 5; f++) {
      const st = S.resolve.resolve(project, f / 60);
      const t0 = performance.now();
      const r = pipe.render(st, cv, { force: true });
      cv.getContext('2d').getImageData(0, 0, 1, 1);   // força o navegador a desenhar de fato (o canvas adia)
      const dt = performance.now() - t0;
      if (f >= 5) { total += dt; compose += r.stats.ms.compose || 0; n++; mods = r.stats.modules; }
    }
    cv.getContext('2d').getImageData(0, 0, 1, 1);   // espera o desenho terminar
    const ms = total / n;
    return { medida: name, ms_por_quadro: +ms.toFixed(2), ms_desenho: +(compose / n).toFixed(2), fps_estimado: Math.min(60, Math.round(1000 / ms)), modulos: mods, canvas: W + 'x' + H };
  }
  const out = [];
  out.push(bench('D1 demo 120 colunas, quadrados', proj((p) => p), 864, 1080, 120));
  out.push(bench('D2 400×400, quadrados', proj((p) => { p.frame.aspect = '1:1'; p.grid.cols = 400; return p; }), 1000, 1000, 40));
  out.push(bench('D2 400×400, quadrados, quase tudo aceso', proj((p) => { p.frame.aspect = '1:1'; p.grid.cols = 400; p.image.invert = true; return p; }), 1000, 1000, 40));
  if (S.registry.get('dither', 'atkinson')) {
    out.push(bench('D2b 400×400, Atkinson, quadrados', proj((p) => { p.frame.aspect = '1:1'; p.grid.cols = 400; p.dither.algo = 'atkinson'; p.dither.params = S.registry.defaults(S.registry.get('dither', 'atkinson')); return p; }), 1000, 1000, 40));
  }
  for (const id of ['dot', 'triad']) {
    if (!S.registry.get('module', id)) continue;
    out.push(bench(`D3 400×400, ${id}`, proj((p) => { p.frame.aspect = '1:1'; p.grid.cols = 400; p.image.invert = true; p.modules.levels[1].module = id; return p; }), 1000, 1000, 30));
  }
  for (const id of ['dot', 'triad']) {
    if (!S.registry.get('module', id)) continue;
    out.push(bench(`D3b 400×400, ${id}, escala pelo tom (sem caminho rápido)`, proj((p) => { p.frame.aspect = '1:1'; p.grid.cols = 400; p.image.invert = true; p.modules.scaleMin = 0.4; p.modules.levels[1].module = id; return p; }), 1000, 1000, 10));
  }
  if (S.pngExport && S.pngExport.measure) out.push(await S.pngExport.measure(4096));
  return out;
})()
