// sources/image.js — fonte Imagem (PNG, JPEG, WebP, SVG sanitizado). Parada: só recalcula se algo mudar.
(function (S) {
  'use strict';
  S.registry.add({
    kind: 'source', id: 'image', label: 'Imagem', since: '0.2.0',
    params: [],
    ratio: (st, m) => (m && m.w && m.h ? m.w / m.h : 1),
    animated: () => false,
    key: (st, m) => (m ? m.id : 'sem-midia'),
    sample(cols, rows, st, m, out) {
      if (!m || !m.el) { S.sample.ensure(cols, rows); return S.sample.read(cols, rows, out); }
      return S.sample.fromMedia(m.el, m.w, m.h, cols, rows, out);
    }
  });
})(window.SINAL = window.SINAL || {});
