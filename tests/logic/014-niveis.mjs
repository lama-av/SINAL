// #014 — níveis de tom (L13).
export default function ({ test, assert, eq, S }) {
  test('L13 2 a 16 níveis; nível sempre em 0…L−1 em todos os métodos', () => {
    const p = S.project.defaults();
    eq(p.modules.levels.length, 2);
    const many = JSON.parse(JSON.stringify(p)); many.modules.levels = Array.from({ length: 30 }, () => ({ module: 'dot' }));
    eq(S.project.validate(many).project.modules.levels.length, 16, 'passou de 16');
    const one = JSON.parse(JSON.stringify(p)); one.modules.levels = [{ module: 'none' }];
    eq(S.project.validate(one).project.modules.levels.length, 2, 'ficou abaixo de 2');
    const cols = 64, rows = 16, n = cols * rows, tone = new Float32Array(n);
    for (let i = 0; i < n; i++) tone[i] = (i % cols) / (cols - 1) * 1.2 - 0.1;   // inclui fora de 0–1
    for (const e of S.registry.list('dither')) for (const L of [2, 3, 7, 16]) {
      const out = new Uint8Array(n);
      e.run(tone.map((v) => Math.min(1, Math.max(0, v))), out, { cols, rows, levels: L, params: S.registry.defaults(e), seed: 1, scale: new Float32Array(n) });
      for (let i = 0; i < n; i++) if (out[i] > L - 1) throw new Error(`${e.id} L=${L}: nível ${out[i]}`);
      if (e.id !== 'halftone') assert(out.includes(L - 1) && out.includes(0), `${e.id} L=${L} não usou o primeiro e o último nível`);
    }
  });
  test('Cor por nível: própria ou a tinta; cor inválida volta a herdar', () => {
    const p = S.project.defaults();
    p.modules.levels[1].color = '#FF00AA';
    eq(S.project.validate(p).project.modules.levels[1].color, '#ff00aa');
    p.modules.levels[1].color = 'rosa';
    eq(S.project.validate(p).project.modules.levels[1].color, null);
  });
}
