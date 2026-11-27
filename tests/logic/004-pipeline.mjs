// #004 — ajustes (L8), Limiar (L9, parte do Limiar), layout e lista de desenho.
export default function ({ test, assert, eq, near, S }) {
  const base = { brightness: 0, contrast: 0, gamma: 1, bias: 0, invert: false };
  const run = (p, tones) => Array.from(S.adjust.apply(Float32Array.from(tones), null, Object.assign({}, base, p)));
  const T5 = [0, 0.25, 0.5, 0.75, 1];

  test('L8 ajustes com valores de referência em 5 tons', () => {
    const close = (a, b, m) => a.forEach((x, i) => near(x, b[i], 1e-5, `${m}[${i}]`));
    close(run({}, T5), T5, 'neutro');
    close(run({ brightness: 0.2 }, T5), [0.2, 0.45, 0.7, 0.95, 1], 'brilho');
    close(run({ contrast: 0.5 }, T5), [0, 0, 0.5, 1, 1], 'contraste +0,5 (×2)');
    close(run({ contrast: -0.5 }, T5), [0.25, 0.375, 0.5, 0.625, 0.75], 'contraste −0,5 (×0,5)');
    close(run({ gamma: 2 }, T5), [0, 0.5, Math.SQRT1_2, Math.sqrt(0.75), 1], 'gama 2');
    close(run({ invert: true }, T5), [1, 0.75, 0.5, 0.25, 0], 'inverter');
    close(run({ bias: 0.1 }, T5), [0.1, 0.35, 0.6, 0.85, 1], 'viés');
  });

  test('L9 (Limiar) silhueta: tudo dentro aceso, tudo fora apagado', () => {
    const cols = 20, rows = 10, n = cols * rows;
    const tone = new Float32Array(n), out = new Uint8Array(n);
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) tone[r * cols + c] = (c >= 5 && c < 15 && r >= 2 && r < 8) ? 1 : 0;
    S.registry.get('dither', 'threshold').run(tone, out, { cols, rows, levels: 2, params: {}, scale: new Float32Array(n) });
    for (let i = 0; i < n; i++) eq(out[i], tone[i] ? 1 : 0, 'célula ' + i);
  });

  test('Limiar: quantização em L níveis, empate fica embaixo', () => {
    eq(S.ditherBase.quantize(0.5, 2), 0); eq(S.ditherBase.quantize(0.51, 2), 1);
    eq(S.ditherBase.quantize(1, 4), 3); eq(S.ditherBase.quantize(0, 4), 0); eq(S.ditherBase.quantize(0.4, 4), 1);
  });

  test('Layout: hexagonal desloca linhas ímpares; dispersão igual em dois cálculos; nível 0 não desenha', () => {
    const cols = 4, rows = 2, n = 8;
    const lv = new Uint8Array(n).fill(1); lv[0] = 0;
    const tone = new Float32Array(n).fill(1);
    const a = S.gridLayout.build(S.drawlist.create(8), lv, tone, null, null, { cols, rows, kind: 'hex', scatter: 0, seed: 1 });
    eq(a.n, 7);
    near(a.x[3], 1.0, 1e-6, 'linha 1, coluna 0: centro 0,5 + deslocamento 0,5');   // índice 3 = primeira da linha ímpar
    const o = { cols, rows, kind: 'square', scatter: 0.5, seed: 7 };
    const b1 = S.gridLayout.build(S.drawlist.create(8), lv, tone, null, null, o);
    const b2 = S.gridLayout.build(S.drawlist.create(8), lv, tone, null, null, o);
    eq(Array.from(b1.x).join(), Array.from(b2.x).join(), 'dispersão mudou');
  });
}
