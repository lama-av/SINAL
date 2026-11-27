// #009 — métodos de dithering (L10, L11, L12).
export default function ({ test, assert, eq, near, S }) {
  const ids = S.registry.list('dither').map((e) => e.id);
  const ramp = (cols, rows) => { const t = new Float32Array(cols * rows); for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) t[r * cols + c] = c / (cols - 1); return t; };
  const run = (id, tone, cols, rows, L, params) => {
    const e = S.registry.get('dither', id), out = new Uint8Array(cols * rows), scale = new Float32Array(cols * rows);
    e.run(tone, out, { cols, rows, levels: L || 2, params: params || S.registry.defaults(e), seed: 1, scale });
    return { out, scale };
  };

  test('L10 todos os métodos são determinísticos e o degradê dá densidade crescente', () => {
    eq(ids.join(','), 'threshold,bayer2,bayer4,bayer8,blue-noise,floyd-steinberg,atkinson,jjn,stucki,sierra,halftone');
    const cols = 128, rows = 64, tone = ramp(cols, rows);
    for (const id of ids) {
      const a = run(id, tone, cols, rows), b = run(id, tone, cols, rows);
      eq(Buffer.from(a.out).toString('base64'), Buffer.from(b.out).toString('base64'), id + ' mudou entre duas execuções');
      // densidade (com escala, no Meio-tom) por quartos da largura
      const dens = [0, 1, 2, 3].map((q) => {
        let s = 0, n = 0;
        for (let r = 0; r < rows; r++) for (let c = q * 32; c < q * 32 + 32; c++) { const i = r * cols + c; s += a.out[i] ? (id === 'halftone' ? a.scale[i] ** 2 : 1) : 0; n++; }
        return s / n;
      });
      for (let q = 1; q < 4; q++) assert(dens[q] >= dens[q - 1] - 0.02, `${id}: densidade caiu (${dens.map((d) => d.toFixed(2))})`);
      if (id !== 'threshold') near(dens[1], 3 / 8, 0.09, `${id}: 2º quarto`);
    }
  });

  test('L11 pesos dos kernels: soma 1 (Atkinson = 6/8, de propósito); serpentina muda e continua determinística', () => {
    for (const [id, k] of Object.entries(S.diffusion.KERNELS)) {
      const sum = k.reduce((s, x) => s + x[2], 0);
      near(sum, id === 'atkinson' ? 0.75 : 1, 1e-9, id);
    }
    const cols = 60, rows = 40, t = new Float32Array(cols * rows).fill(0.37);
    const on = run('floyd-steinberg', t, cols, rows, 2, { serpentine: true }).out;
    const off = run('floyd-steinberg', t, cols, rows, 2, { serpentine: false }).out;
    const on2 = run('floyd-steinberg', t, cols, rows, 2, { serpentine: true }).out;
    assert(Buffer.compare(Buffer.from(on), Buffer.from(off)) !== 0, 'serpentina não mudou nada');
    eq(Buffer.compare(Buffer.from(on), Buffer.from(on2)), 0, 'serpentina não é determinística');
  });

  test('L12 Bayer 2/4/8 corretos; ruído azul 64×64 é permutação de 0…4095, igual a cada carga', () => {
    eq(S.ordered.bayer(2).join(','), '0,2,3,1');
    eq(S.ordered.bayer(4).join(','), '0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5');
    const b8 = S.ordered.bayer(8);
    eq(new Set(b8).size, 64); eq(Math.max(...b8), 63);
    const t0 = Date.now();
    const bn = S.ordered.blueNoise();
    const ms = Date.now() - t0;
    eq(bn.length, 4096);
    const seen = new Uint8Array(4096); for (const v of bn) seen[v]++;
    assert(seen.every((x) => x === 1), 'não é permutação');
    // igual a cada carga: recalcula do zero num contexto novo seria caro; confere uma impressão digital estável
    let h = 0; for (let i = 0; i < 4096; i++) h = (Math.imul(h, 31) + bn[i]) >>> 0;
    eq(h, 4258472198, "o ruído azul mudou (a geração deixou de ser igual a cada carga)");
    console.log(`         (ruído azul gerado em ${ms} ms, impressão ${h})`);
  });
}
