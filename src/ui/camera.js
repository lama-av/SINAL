// ui/camera.js — botão Câmera da seção Fonte (doc 10 §4, máquina "Fonte"): abre, troca a fonte numa ação de
// desfazer; recusa → aviso e a fonte anterior continua. O Microfone liga junto se marcado (guardado para a 0.9).
(function (S) {
  'use strict';
  S.ui.openCamera = async function () {
    const a = S.app;
    if (a.recording) { a.notice('Pare a gravação para trocar a fonte.'); return; }
    const mic = !!(a.project.source.type === 'camera' && a.project.source.params.mic);
    let m;
    try { m = await S.camera.open(mic); } catch (e) { a.notice(S.camera.MSG, { error: true }); return; }
    const id = a.addMedia(m);
    a.dispatch({ type: 'apply', label: 'Abrir câmera', fn: (p) => {
      let q = S.params.setIn(p, 'source', { type: 'camera', media: id, name: 'câmera', params: { mic } });
      return S.params.setIn(q, 'frame.aspect', 'source');
    } });
  };
  // Microfone mudou com a câmera ligada: reabre o fluxo com ou sem áudio.
  S.ui.onMount = S.ui.onMount || [];
  S.ui.onMount.push(() => {
    S.app.subscribe((t) => {
      if (t !== 'project') return;
      const p = S.app.project;
      if (p.source.type !== 'camera') return;
      const m = S.app.media.get(p.source.media);
      const want = !!p.source.params.mic;
      if (m && m.mic !== want) { m.suspend(); m.mic = want; m.start().catch(() => S.app.notice(S.camera.MSG, { error: true })); }
    });
  });
})(window.SINAL = window.SINAL || {});
