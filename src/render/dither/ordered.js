// render/dither/ordered.js — dithering ordenado: matrizes de Bayer (Bayer, 1973) e ruído azul gerado na carga pelo
// método void-and-cluster (Ulichney, 1993), com semente fixa: igual em toda carga, nada copiado de textura pronta.
// Multinível: q = tom × (L−1); sobe um nível quando a parte fracionária passa do limiar da matriz.
(function (S) {
  'use strict';

  // Bayer recursivo: M(2n) = [[4M, 4M+2], [4M+3, 4M+1]]. Devolve postos 0…n²−1.
  function bayer(n) {
    let m = [0], size = 1;
    while (size < n) {
      const next = new Array(size * size * 4);
      const s2 = size * 2;
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) {
        const v = m[y * size + x] * 4;
        next[y * s2 + x] = v;
        next[y * s2 + x + size] = v + 2;
        next[(y + size) * s2 + x] = v + 3;
        next[(y + size) * s2 + x + size] = v + 1;
      }
      m = next; size = s2;
    }
    return m;
  }

  // Ruído azul 64×64 por void-and-cluster. Energia com núcleo gaussiano (σ = 1,5) em toro, janela de raio 6.
  const BN = 64;
  let blueRanks = null;
  function blueNoise() {
    if (blueRanks) return blueRanks;
    const N = BN, NN = N * N, R = 6, sigma = 1.5;
    const ker = [];
    for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) ker.push([dx, dy, Math.exp(-(dx * dx + dy * dy) / (2 * sigma * sigma))]);
    const E = new Float64Array(NN);
    const bits = new Uint8Array(NN);
    function splat(i, sign) {
      const x = i % N, y = (i / N) | 0;
      for (const [dx, dy, w] of ker) E[((y + dy + N) % N) * N + ((x + dx + N) % N)] += sign * w;
    }
    const pick = (want, best) => {   // want=1: maior energia entre os 1 (aglomerado); want=0: menor entre os 0 (vazio)
      let bi = -1, bv = best ? -Infinity : Infinity;
      for (let i = 0; i < NN; i++) if (bits[i] === want) {
        if (best ? E[i] > bv : E[i] < bv) { bv = E[i]; bi = i; }
      }
      return bi;
    };
    // padrão inicial: ~10% de pontos, semeado
    const rnd = S.prng.create(0x5167a1);
    const ones = Math.round(NN * 0.1);
    let placed = 0;
    while (placed < ones) { const i = rnd.int(NN); if (!bits[i]) { bits[i] = 1; splat(i, 1); placed++; } }
    // espalha: move o ponto mais aglomerado para o maior vazio até estabilizar
    for (let guard = 0; guard < NN * 4; guard++) {
      const c = pick(1, true);
      bits[c] = 0; splat(c, -1);
      const v = pick(0, false);
      bits[v] = 1; splat(v, 1);
      if (v === c) break;
    }
    const rank = new Uint16Array(NN);
    const proto = bits.slice(), protoE = E.slice();
    // fase 1: tira os pontos do padrão do mais aglomerado para o menos → postos descendentes
    for (let r = ones - 1; r >= 0; r--) { const c = pick(1, true); bits[c] = 0; splat(c, -1); rank[c] = r; }
    // fase 2 e 3: a partir do padrão, preenche o maior vazio → postos ascendentes até o fim
    bits.set(proto); E.set(protoE);
    for (let r = ones; r < NN; r++) { const v = pick(0, false); bits[v] = 1; splat(v, 1); rank[v] = r; }
    blueRanks = rank;
    return rank;
  }

  function makeRun(getMatrix) {
    let cache = null;
    return function run(tone, out, o) {
      if (!cache) {
        const m = getMatrix();
        const n = Math.round(Math.sqrt(m.length));
        const th = new Float32Array(m.length);
        for (let i = 0; i < m.length; i++) th[i] = (m[i] + 0.5) / m.length;
        cache = { n, th };
      }
      const { n, th } = cache, cols = o.cols, L1 = o.levels - 1;
      for (let i = 0, r = 0, c = 0; i < tone.length; i++) {
        const q = tone[i] * L1;
        let b = Math.floor(q);
        if (b >= L1) b = L1;
        else if (q - b > th[(r % n) * n + (c % n)]) b++;
        out[i] = b < 0 ? 0 : b;
        if (++c === cols) { c = 0; r++; }
      }
      S.ditherBase.fillScale(o.scale);
    };
  }

  const G = 'Ordenado';
  S.registry.add({ kind: 'dither', id: 'bayer2', label: 'Bayer 2×2', group: G, since: '0.3.0', params: [], run: makeRun(() => bayer(2)) });
  S.registry.add({ kind: 'dither', id: 'bayer4', label: 'Bayer 4×4', group: G, since: '0.3.0', params: [], run: makeRun(() => bayer(4)) });
  S.registry.add({ kind: 'dither', id: 'bayer8', label: 'Bayer 8×8', group: G, since: '0.3.0', params: [], run: makeRun(() => bayer(8)) });
  S.registry.add({ kind: 'dither', id: 'blue-noise', label: 'Ruído azul', group: G, since: '0.3.0', params: [], run: makeRun(blueNoise) });

  S.ordered = { bayer, blueNoise, BN };
})(window.SINAL = window.SINAL || {});
