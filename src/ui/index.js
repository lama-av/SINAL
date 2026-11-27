// ui/index.js — monta a interface e liga os eventos do app. A UI só usa app.dispatch e app.getState.
(function (S) {
  'use strict';
  const ui = S.ui;

  ui.mount = function (root, opts) {
    opts = opts || {};
    const a = S.app;
    S.theme.init();
    const shell = ui.shell.build(root, opts);
    ui.shellRef = shell;
    ui.notice = shell.notice;
    a.attachCanvas(shell.canvas);
    const panels = ui.panels.mount(shell.esq, shell.dir);
    ui.panelsRef = panels;
    if (ui.strip) ui.strip.mount(shell.faixa);
    for (const fn of ui.onMount || []) fn(shell);
    ui.keys.install(shell);

    S.theme.ink(a.project.ink.ink);
    panels.update(true);

    a.subscribe((type, data) => {
      if (type === 'project') {
        S.theme.ink(a.project.ink.ink);
        panels.update(false);
        shell.updateStatus(true);
      } else if (type === 'frame') {
        shell.fit();
        shell.updateStatus(false);
        if (ui.onFrame) ui.onFrame(data);
        // controles em movimento acompanham o quadro
        if (data && data.moving) panels.update(false);
      } else if (type === 'transport') {
        shell.showTransport();
      } else if (type === 'notice') {
        shell.notice(data);
      }
    });

    // Primeira abertura (doc 07): some ao primeiro gesto.
    const hint = shell.notice({ text: 'Arraste uma imagem, um vídeo ou uma fonte para o canvas. O Sinal leva a forma de sólida a pontos.', sticky: true, id: 'primeira' });
    const gone = () => { hint.close(); window.removeEventListener('pointerdown', gone, true); window.removeEventListener('keydown', gone, true); };
    window.addEventListener('pointerdown', gone, true);
    window.addEventListener('keydown', gone, true);
  };
})(window.SINAL = window.SINAL || {});
