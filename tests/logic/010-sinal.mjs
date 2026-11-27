// #010 — Sinal (L9 completo).
export default function ({ test, assert, eq, near, S }) {
  const cols = 40, rows = 30, n = cols * rows;
  const inside = (c, r) => c >= 10 && c < 30 && r >= 8 && r < 22;
  const shape = new Float32Array(n);
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) shape[r * cols + c] = inside(c, r) ? 1 : 0;
  function render(sig, algo) {
    const s = S.signal.apply(shape, cols, rows, Object.assign({ value: 100, floor: 0.5, keepEdge: true, edgeWidth: 1 }, sig));
    const e = S.registry.get('dither', algo || 'threshold');
    const out = new Uint8Array(n);
    e.run(s.tone, out, { cols, rows, levels: 2, params: S.registry.defaults(e), seed: 1, scale: new Float32Array(n) });
    if (s.edge) for (let i = 0; i < n; i++) if (s.edge[i]) out[i] = 1;
    return out;
  }
  const isEdge = (c, r, w) => inside(c, r) && !(inside(c - w, r - w) && inside(c + w, r + w) && inside(c - w, r + w) && inside(c + w, r - w));

  test('L9 Sinal 100 + Limiar: forma sólida; Sinal 0 + piso 0,5: metade dentro; contorno preso; nada fora', () => {
    const solid = render({ value: 100 }, 'threshold');
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) eq(solid[r * cols + c], inside(c, r) ? 1 : 0, `sólido ${c},${r}`);
    for (const algo of ['bayer4', 'atkinson', 'blue-noise']) {
      const z = render({ value: 0, keepEdge: false }, algo);
      let on = 0, cnt = 0, outside = 0;
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        if (inside(c, r)) { cnt++; on += z[i]; } else outside += z[i];
      }
      near(on / cnt, 0.5, 0.08, `${algo}: densidade dentro`);
      eq(outside, 0, `${algo}: aceso fora da forma`);
    }
    for (const w of [1, 2, 3]) {
      const z = render({ value: 0, keepEdge: true, edgeWidth: w }, 'bayer8');
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        if (isEdge(c, r, w)) eq(z[i], 1, `borda ${w}: ${c},${r} apagada`);
        if (!inside(c, r)) eq(z[i], 0, `borda ${w}: ${c},${r} acesa fora`);
      }
    }
  });

  test('Sinal: a borda do quadro não conta como fora', () => {
    const full = new Float32Array(n).fill(1);
    const s = S.signal.apply(full, cols, rows, { value: 0, floor: 0.5, keepEdge: true, edgeWidth: 2 });
    eq(s.edge.reduce((a, b) => a + b, 0), 0);
  });
}
