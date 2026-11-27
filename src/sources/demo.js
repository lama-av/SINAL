// sources/demo.js — demo inicial (doc 10 §2): degradê + "PICO", com movimento leve para nunca parecer parada.
// Fonte do sistema por enquanto; a fonte variável embutida entra na 0.5.
(function (S) {
  'use strict';
  const FONT = 'ui-monospace, "Cascadia Mono", "SF Mono", Menlo, Consolas, "Liberation Mono", monospace';
  S.registry.add({
    kind: 'source', id: 'demo', label: 'Demo', since: '0.2.0',
    params: [],
    ratio: () => 0.8,                 // 4:5
    animated: () => true,
    sample(cols, rows, st, media, out) {
      const c = S.sample.ensure(cols, rows);
      const t = st.t;
      // degradê que gira devagar (período de 12 s) e respira (período de 7 s)
      const a = 0.35 * Math.sin(t * 2 * Math.PI / 12);
      const cx = cols / 2, cy = rows / 2, r = Math.hypot(cols, rows) / 2;
      const g = c.createLinearGradient(cx - Math.cos(a) * r, cy - Math.sin(a) * r, cx + Math.cos(a) * r, cy + Math.sin(a) * r);
      const top = 0.55 + 0.1 * Math.sin(t * 2 * Math.PI / 7);
      g.addColorStop(0, 'rgb(8,8,8)');
      g.addColorStop(1, `rgb(${Math.round(top * 255)},${Math.round(top * 255)},${Math.round(top * 255)})`);
      c.fillStyle = g;
      c.fillRect(0, 0, cols, rows);
      // "PICO" ocupando ~80% da largura
      let fs = rows * 0.3;
      c.font = `700 ${fs}px ${FONT}`;
      const w = c.measureText('PICO').width || 1;
      fs = Math.min(fs * (cols * 0.8) / w, rows * 0.4);
      c.font = `700 ${fs}px ${FONT}`;
      c.textAlign = 'center';
      c.textBaseline = 'middle';
      c.fillStyle = '#fff';
      c.fillText('PICO', cols / 2, rows / 2);
      return S.sample.read(cols, rows, out);
    }
  });
})(window.SINAL = window.SINAL || {});
