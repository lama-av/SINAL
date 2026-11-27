// #015 — fusão de áreas fortes (L14) e troca aleatória estável (L15).
export default function ({ test, assert, eq, S }) {
  const st = (mod) => {
    const p = S.project.defaults();
    p.t = 0;
    mod(p);
    return p;
  };
  test('L14 área sólida 4×4 vira um bloco 4×4; abaixo do limite não funde', () => {
    const cols = 8, rows = 8, n = 64, L = 2;
    const level = new Uint8Array(n), tone = new Float32Array(n);
    for (let r = 0; r < 4; r++) for (let c = 4; c < 8; c++) { level[r * cols + c] = 1; tone[r * cols + c] = 1; }
    for (let r = 4; r < 8; r++) for (let c = 0; c < 4; c++) { level[r * cols + c] = 1; tone[r * cols + c] = 0.7; }
    const s = st((p) => { p.modules.merge = { on: true, threshold: 0.9, block: 4 }; });
    const out = S.post.apply(level, tone, cols, rows, L, s, 0);
    eq(out.block[0 * cols + 4], 4, 'origem do bloco');
    let absorbed = 0; for (let i = 0; i < n; i++) if (out.block[i] === 1) absorbed++;
    eq(absorbed, 15, 'células absorvidas');
    eq(out.block[4 * cols + 0], 0, 'área abaixo do limite fundiu');
    // layout: um módulo 4×4 só no lugar das 16 células
    const l = S.gridLayout.build(S.drawlist.create(64), out.level, tone, null, out.block, { cols, rows });
    const big = Array.from({ length: l.n }, (_, k) => l.w[k]).filter((w) => w === 4).length;
    eq(big, 1, 'módulo grande');
    eq(l.n, 1 + 16, 'total de módulos (1 bloco + 16 células da área fraca)');
  });

  test('L15 troca estável no mesmo período; muda no seguinte; manual só muda a cada toque', () => {
    const cols = 40, rows = 20, n = cols * rows, L = 6;
    const level = new Uint8Array(n), tone = new Float32Array(n);
    for (let i = 0; i < n; i++) { level[i] = 1 + (i % 5); tone[i] = 0.5; }
    const timed = (t) => st((p) => { p.t = t; p.modules.levels = Array.from({ length: L }, () => ({ module: 'square', params: {}, color: null })); p.modules.swap = { on: true, amount: 0.3, reach: 2, hold: 0.5, trigger: 'time', count: 0 }; });
    const run = (s) => Buffer.from(S.post.apply(level, tone, cols, rows, L, s, S.post.period(s)).level).toString('base64');
    eq(run(timed(0.1)), run(timed(0.4)), 'mudou dentro do mesmo período de espera');
    assert(run(timed(0.1)) !== run(timed(0.6)), 'não mudou no período seguinte');
    assert(run(timed(0.1)) !== Buffer.from(level).toString('base64'), 'não trocou nada');
    const manual = (t, count) => { const s = timed(t); s.modules.swap.trigger = 'manual'; s.modules.swap.count = count; return s; };
    eq(run(manual(0.1, 3)), run(manual(9.7, 3)), 'manual mudou com o tempo');
    assert(run(manual(0.1, 3)) !== run(manual(0.1, 4)), 'manual não mudou com o toque');
    const out = S.post.apply(level, tone, cols, rows, L, timed(0.1), 0).level;
    for (let i = 0; i < n; i++) if (out[i] < 1 || out[i] > L - 1) throw new Error('nível fora de 1…L−1');
  });
}
