// render/dither/diffusion.js — difusão de erro: um núcleo só e uma tabela de pesos por método.
// Floyd–Steinberg (1976), Jarvis–Judice–Ninke (1976), Stucki (1981), Sierra (1989) e Atkinson (que espalha só 6/8 do
// erro, de propósito: os claros e escuros "estouram" e o contraste sobe). Serpentina: linhas ímpares da direita
// para a esquerda (espelha o núcleo). Sempre a mesma ordem → determinístico.
(function (S) {
  'use strict';
  const { quantize } = S.ditherBase;

  // [dx, dy, peso] já divididos pelo total.
  function k(div, list) { return list.map(([dx, dy, w]) => [dx, dy, w / div]); }
  const KERNELS = {
    'floyd-steinberg': k(16, [[1, 0, 7], [-1, 1, 3], [0, 1, 5], [1, 1, 1]]),
    atkinson: k(8, [[1, 0, 1], [2, 0, 1], [-1, 1, 1], [0, 1, 1], [1, 1, 1], [0, 2, 1]]),
    jjn: k(48, [[1, 0, 7], [2, 0, 5], [-2, 1, 3], [-1, 1, 5], [0, 1, 7], [1, 1, 5], [2, 1, 3],
      [-2, 2, 1], [-1, 2, 3], [0, 2, 5], [1, 2, 3], [2, 2, 1]]),
    stucki: k(42, [[1, 0, 8], [2, 0, 4], [-2, 1, 2], [-1, 1, 4], [0, 1, 8], [1, 1, 4], [2, 1, 2],
      [-2, 2, 1], [-1, 2, 2], [0, 2, 4], [1, 2, 2], [2, 2, 1]]),
    sierra: k(32, [[1, 0, 5], [2, 0, 3], [-2, 1, 2], [-1, 1, 4], [0, 1, 5], [1, 1, 4], [2, 1, 2],
      [-1, 2, 2], [0, 2, 3], [1, 2, 2]])
  };

  let buf = null;
  function diffuse(tone, out, cols, rows, L, kernel, serpentine) {
    const n = cols * rows;
    if (!buf || buf.length < n) buf = new Float32Array(n);
    buf.set(tone.length === n ? tone : tone.subarray(0, n));
    const L1 = L - 1;
    for (let y = 0; y < rows; y++) {
      const rev = serpentine && (y & 1);
      for (let s = 0; s < cols; s++) {
        const x = rev ? cols - 1 - s : s;
        const i = y * cols + x;
        const v = buf[i];
        const q = quantize(v < 0 ? 0 : v > 1 ? 1 : v, L);
        out[i] = q;
        const err = v - q / L1;
        if (err === 0) continue;
        for (let j = 0; j < kernel.length; j++) {
          const kk = kernel[j];
          const nx = x + (rev ? -kk[0] : kk[0]), ny = y + kk[1];
          if (nx < 0 || nx >= cols || ny >= rows) continue;
          buf[ny * cols + nx] += err * kk[2];
        }
      }
    }
  }

  const LABELS = { 'floyd-steinberg': 'Floyd–Steinberg', atkinson: 'Atkinson', jjn: 'Jarvis–Judice–Ninke', stucki: 'Stucki', sierra: 'Sierra' };
  for (const id of Object.keys(KERNELS)) {
    S.registry.add({
      kind: 'dither', id, label: LABELS[id], group: 'Difusão de erro', since: '0.3.0',
      params: [{ id: 'serpentine', type: 'bool', label: 'Serpentina', default: true }],
      run(tone, out, o) {
        diffuse(tone, out, o.cols, o.rows, o.levels, KERNELS[id], o.params ? o.params.serpentine !== false : true);
        S.ditherBase.fillScale(o.scale);
      }
    });
  }

  S.diffusion = { KERNELS, diffuse };
})(window.SINAL = window.SINAL || {});
