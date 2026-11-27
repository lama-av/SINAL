// ui/drop.js — arrastar e soltar em qualquer ponto do canvas, botão "Abrir arquivo", Ctrl+V de imagem (doc 10 §3.4),
// e os botões da seção Fonte. Durante o arraste: borda tracejada e a frase do doc 07.
(function (S) {
  'use strict';
  const { h } = S.dom;

  function pick(accept) {
    const inp = h('input', { type: 'file', accept, style: { display: 'none' } });
    inp.addEventListener('change', () => { if (inp.files && inp.files[0]) S.filesDom.open(inp.files[0]); inp.remove(); });
    document.body.appendChild(inp);
    inp.click();
  }

  // Botões da seção Fonte (doc 07: Imagem · Vídeo · Câmera · Texto · Mapa de pixel · Abrir arquivo).
  S.ui.sourceButtons = S.ui.sourceButtons || [];
  S.ui.sourceButtons.push(() => {
    const a = S.app;
    const mk = (label, type, onClick, disabledWhy) => {
      const b = h('button.btn.borda', { type: 'button', disabled: !!disabledWhy, title: disabledWhy || null, 'data-fonte': type }, label);
      if (onClick) b.addEventListener('click', onClick);
      return b;
    };
    const camWhy = S.registry.get('source', 'camera') ? null : 'Chega na versão 0.3';
    const list = [
      mk('Imagem', 'image', () => pick('image/png,image/jpeg,image/webp,image/svg+xml,.svg')),
      mk('Vídeo', 'video', () => pick('video/mp4,video/webm,video/quicktime')),
      mk('Câmera', 'camera', S.ui.openCamera ? () => S.ui.openCamera() : null, camWhy),
      mk('Texto', 'text', null, 'Chega na versão 0.5'),
      mk('Mapa de pixel', 'pixelmap', null, 'Chega na versão 0.5'),
      mk('Abrir arquivo', 'file', () => pick(''))
    ];
    const el = h('div.botoes', null, list);
    return {
      el,
      update() {
        const t = a.project.source.type;
        list.forEach((b) => { const ft = b.getAttribute('data-fonte'); if (ft !== 'file') b.setAttribute('aria-pressed', ft === t ? 'true' : 'false'); });
      }
    };
  });

  S.ui.onMount = S.ui.onMount || [];
  S.ui.onMount.push((shell) => {
    const palco = shell.palco;
    let depth = 0;
    const hasFiles = (e) => e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files');
    // nunca deixar o navegador abrir o arquivo no lugar do app
    window.addEventListener('dragover', (e) => { if (hasFiles(e)) e.preventDefault(); });
    window.addEventListener('drop', (e) => { if (hasFiles(e)) e.preventDefault(); });
    palco.addEventListener('dragenter', (e) => { if (!hasFiles(e)) return; depth++; palco.classList.add('arrastando'); });
    palco.addEventListener('dragover', (e) => { if (!hasFiles(e)) return; e.preventDefault(); e.dataTransfer.dropEffect = 'copy'; });
    palco.addEventListener('dragleave', () => { depth = Math.max(0, depth - 1); if (!depth) palco.classList.remove('arrastando'); });
    palco.addEventListener('drop', (e) => {
      e.preventDefault(); depth = 0; palco.classList.remove('arrastando');
      const f = e.dataTransfer.files && e.dataTransfer.files[0];
      if (f) S.filesDom.open(f);
    });
    window.addEventListener('paste', (e) => {
      if (S.ui.keys.typing(document.activeElement)) return;
      const f = e.clipboardData && Array.from(e.clipboardData.files || []).find((x) => /^image\//.test(x.type));
      if (f) { e.preventDefault(); S.filesDom.open(f); }
    });
    // "Abrindo nome…" depois de 300 ms; barra fina depois de 1 s (doc 10 §3.4)
    S.app.subscribe((type, d) => {
      if (type !== 'loading') return;
      S.ui.loadingText = d ? 'Abrindo ' + d.name + '…' : '';
      shell.progresso.hidden = !(d && d.stage >= 2);
      if (shell.progresso.hidden === false) shell.progresso.style.width = '40%';
      shell.updateStatus(true);
    });
    const prev = S.ui.statusExtra;
    S.ui.statusExtra = () => [prev ? prev() : '', S.ui.loadingText || ''].filter(Boolean).join(' · ');
  });
})(window.SINAL = window.SINAL || {});
