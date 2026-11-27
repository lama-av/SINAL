// render/post.js — estágio 6 (depois do dithering):
// • Fundir áreas fortes: blocos alinhados de B×B (2, 3 ou 4) com todas as células no nível mais alto e tom ≥ Limite
//   viram um módulo só, grande. Alinhados à grade → determinístico.
// • Troca aleatória estável: uma parte das células acesas (Quantidade) troca de nível por um vizinho até Alcance
//   níveis de distância. O sorteio usa semente + "período" (tempo ÷ Espera, mais o contador da tecla Q), então o
//   arranjo fica parado até a próxima troca: nada pisca a cada quadro.
(function (S) {
  'use strict';
  const { hash, hash01 } = S.prng;

  function period(st) {
    const sw = st.modules.swap;
    if (!sw || !sw.on) return 0;
    const timed = sw.trigger === 'time' ? Math.floor(st.t / Math.max(0.05, sw.hold)) : 0;
    return timed * 7919 + (sw.count | 0);
  }

  function apply(level, tone, cols, rows, L, st, per, out) {
    const n = cols * rows;
    if (!out || out.level.length !== n) out = { level: new Uint8Array(n), blockBuf: new Uint8Array(n), block: null };
    const lv = out.level;
    lv.set(level.length === n ? level : level.subarray(0, n));
    const mg = st.modules.merge, sw = st.modules.swap;
    const seed = st.seed >>> 0;
    out.block = null;

    if (sw && sw.on && L >= 3) {
      const amount = sw.amount, reach = Math.max(1, Math.round(sw.reach));
      for (let i = 0; i < n; i++) {
        const v = lv[i];
        if (!v) continue;
        if (hash01(seed, i, per, 77) >= amount) continue;
        const off = 1 + Math.floor(hash01(seed, i, per, 78) * reach);
        const sign = hash(seed, i, per, 79) & 1 ? 1 : -1;
        let nv = v + sign * off;
        if (nv < 1 || nv > L - 1) nv = v - sign * off;
        if (nv >= 1 && nv <= L - 1) lv[i] = nv;
      }
    }

    if (mg && mg.on) {
      const B = mg.block, th = mg.threshold, top = L - 1;
      const bl = out.blockBuf;
      bl.fill(0);
      let any = false;
      for (let r0 = 0; r0 + B <= rows; r0 += B) {
        for (let c0 = 0; c0 + B <= cols; c0 += B) {
          let ok = true;
          for (let y = r0; y < r0 + B && ok; y++) {
            for (let x = c0; x < c0 + B; x++) {
              const i = y * cols + x;
              if (lv[i] !== top || tone[i] < th) { ok = false; break; }
            }
          }
          if (!ok) continue;
          any = true;
          for (let y = r0; y < r0 + B; y++) for (let x = c0; x < c0 + B; x++) bl[y * cols + x] = 1;
          bl[r0 * cols + c0] = B;
        }
      }
      if (any) out.block = bl;
    }
    return out;
  }

  S.post = { period, apply };
})(window.SINAL = window.SINAL || {});
