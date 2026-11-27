// #013 — módulos: cada um tem geometria (ou pintor) e rótulo do doc 07.
export default function ({ test, assert, eq, S }) {
  test('Módulos embutidos registrados com rótulo do doc 07 e geometria no quadrado unitário', () => {
    const labels = S.registry.list('module').map((e) => e.id + ':' + e.label).join(',');
    eq(labels, 'square:Quadrado,dot:Ponto,triad:Tríade RGB,scan:Varredura,cross:Cruz,glyph:Glifo,upload:Próprio');
    for (const e of S.registry.list('module')) {
      if (e.id === 'upload') continue;
      assert(e.shape || e.paint, e.id + ' sem geometria');
      if (e.shape) for (const part of e.shape({}).parts) {
        const nums = (part.d.match(/-?\d*\.?\d+/g) || []).map(Number);
        assert(nums.length && nums.every((n) => n >= 0 && n <= 1), `${e.id}: coordenada fora de 0–1`);
      }
    }
  });
  test('Layout: tamanho, espaçamento, sobreposição e escala pelo tom', () => {
    const lv = new Uint8Array([1, 1]), tone = new Float32Array([0, 1]);
    const l = S.gridLayout.build(S.drawlist.create(4), lv, tone, null, null,
      { cols: 2, rows: 1, size: 1, spacing: 0.5, overlap: 0.2, overlapX: 0.1, overlapY: 0, scaleMin: 0.5, scaleMax: 1 });
    eq(+l.w[0].toFixed(4), +(0.5 * 1.3 * 0.5).toFixed(4), 'largura com tom 0');
    eq(+l.w[1].toFixed(4), +(0.5 * 1.3 * 1).toFixed(4), 'largura com tom 1');
    eq(+l.h[1].toFixed(4), +(0.5 * 1.2).toFixed(4), 'altura');
  });
}
