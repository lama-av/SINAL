// render/signal.js — o Sinal (decisão do chat nº 1): tom' = tom × (piso + (1 − piso) × Sinal/100).
// Sinal 100 = forma sólida; Sinal 0 = a forma vira um meio-tom de pontos (densidade = piso).
// "Prender contorno": as células da borda da forma (tom ≥ 0,5 com vizinho < 0,5 a até `Borda` células) ficam sempre
// acesas, então a silhueta não se perde. A borda do quadro não conta como "fora".
(function (S) {
  'use strict';

  function apply(adj, cols, rows, sig, out) {
    const n = cols * rows;
    if (!out || !out.tone || out.tone.length !== n) out = { tone: new Float32Array(n), edgeBuf: new Uint8Array(n), edge: null };
    const k = sig.floor + (1 - sig.floor) * (sig.value / 100);
    const t = out.tone;
    for (let i = 0; i < n; i++) t[i] = adj[i] * k;
    if (!sig.keepEdge) { out.edge = null; return out; }
    const e = out.edgeBuf;
    e.fill(0);
    const w = Math.max(1, Math.min(3, Math.round(sig.edgeWidth || 1)));
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const i = r * cols + c;
        if (adj[i] < 0.5) continue;
        let edge = false;
        for (let dy = -w; dy <= w && !edge; dy++) {
          const y = r + dy;
          if (y < 0 || y >= rows) continue;
          const row = y * cols;
          for (let dx = -w; dx <= w; dx++) {
            const x = c + dx;
            if (x < 0 || x >= cols) continue;
            if (adj[row + x] < 0.5) { edge = true; break; }
          }
        }
        if (edge) e[i] = 1;
      }
    }
    out.edge = e;
    return out;
  }

  S.signal = { apply };
})(window.SINAL = window.SINAL || {});
