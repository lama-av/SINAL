// ui/export.js — seção Exportar: PNG (1080 · 2160 · 3840 · Próprio) e Exportar PNG. Ctrl/Cmd+E repete o último.
(function (S) {
  'use strict';
  const { h } = S.dom;
  const PRESETS = [1080, 2160, 3840];

  S.ui.components.export = function () {
    const a = S.app;
    const sizeDecl = { path: 'frame.exportSize', type: 'enum', label: 'PNG', ui: 'segmented', default: 1080,
      options: PRESETS.map((v) => ({ value: v, label: String(v) })).concat([{ value: 'proprio', label: 'Próprio' }]) };
    const seg = S.controls.segmented({
      decl: sizeDecl, path: 'frame.exportSize',
      get: () => (a.project.ui.exportCustom || !PRESETS.includes(a.project.frame.exportSize) ? 'proprio' : a.project.frame.exportSize),
      set: (v) => {
        if (v === 'proprio') { a.dispatch({ type: 'ui', path: 'ui.exportCustom', value: true }); return; }
        a.dispatch({ type: 'ui', path: 'ui.exportCustom', value: false });
        a.dispatch({ type: 'set', path: 'frame.exportSize', value: v, label: 'Tamanho do PNG' });
      }
    });
    const custom = S.controls.slider(S.ui.panels.bind('frame.exportSize',
      { path: 'frame.exportSize', type: 'int', label: 'Tamanho', min: 256, max: 4096, step: 1, default: 1080 }));
    const dims = h('div.ajuda');
    const btn = h('button.btn.borda', { type: 'button' }, 'Exportar PNG');
    btn.addEventListener('click', () => S.pngExport.run());
    const el = h('div', null, [seg.el, custom.el, dims, h('div.botoes', null, [btn])]);
    a.subscribe((t, busy) => { if (t === 'exporting') btn.disabled = !!busy; else if (t === 'frame') showDims(); });
    function update() {
      seg.update();
      const showCustom = a.project.ui.exportCustom || !PRESETS.includes(a.project.frame.exportSize);
      custom.el.hidden = !showCustom;
      if (showCustom) custom.update();
      showDims();
    }
    function showDims() {
      const s = a.pipeline && a.pipeline.lastSize;
      if (!s) return;
      const z = a.project.frame.exportSize, big = Math.max(s.cols, s.rows);
      const txt = `Sai com ${Math.round(s.cols * z / big)}×${Math.round(s.rows * z / big)} px`;
      if (dims.textContent !== txt) dims.textContent = txt;
    }
    return { el, update };
  };

  S.ui.keys && S.ui.keys.add((e) => {
    if ((e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey && (e.key === 'e' || e.key === 'E')) {
      S.pngExport.run(S.pngExport.last || S.app.project.frame.exportSize);
      return true;
    }
    return false;
  });
})(window.SINAL = window.SINAL || {});
