// sources/camera.js — fonte Câmera (getUserMedia). Microfone opcional, só guardado para a gravação da 0.9.
// Todas as faixas param ao trocar de fonte e ao fechar a página (decisão 12). Se a permissão for recusada,
// a fonte anterior continua e aparece a mensagem do doc 07.
(function (S) {
  'use strict';
  S.registry.add({
    kind: 'source', id: 'camera', label: 'Câmera', since: '0.3.0',
    params: [{ id: 'mic', type: 'bool', label: 'Microfone', default: false }],
    ratio: (st, m) => (m && m.w && m.h ? m.w / m.h : 4 / 3),
    animated: () => true,
    key: (st, m) => (m ? m.id + ':' + (m.frame || 0) : 'sem-midia'),
    sample(cols, rows, st, m, out) {
      if (!m || !m.el || m.el.readyState < 2) { S.sample.ensure(cols, rows); return S.sample.read(cols, rows, out); }
      m.frame = (m.frame || 0) + 1;
      return S.sample.fromMedia(m.el, m.w, m.h, cols, rows, out);
    }
  });

  // Abre a câmera. Devolve a mídia ou lança erro (permissão negada, sem câmera).
  async function open(withMic) {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('sem-camera');
    const v = document.createElement('video');
    v.muted = true; v.playsInline = true; v.setAttribute('playsinline', '');
    const m = {
      kind: 'camera', name: 'câmera', el: v, w: 0, h: 0, stream: null, mic: !!withMic, frame: 0,
      async start() {
        if (m.stream) return;
        m.stream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 } }, audio: m.mic });
        v.srcObject = m.stream;
        await v.play().catch(() => {});
        if (!v.videoWidth) await new Promise((r) => v.addEventListener('loadedmetadata', r, { once: true }));
        m.w = v.videoWidth; m.h = v.videoHeight;
      },
      // fonte deixou de ser a atual (ou a página fechou): para câmera e microfone; a luz apaga
      suspend() {
        if (m.stream) { m.stream.getTracks().forEach((t) => t.stop()); m.stream = null; }
        v.srcObject = null;
      },
      // voltou a ser a atual (ex.: desfazer): liga de novo
      resume() { if (!m.stream) m.start().catch(() => S.app.notice(MSG, { error: true })); },
      audioTracks: () => (m.stream ? m.stream.getAudioTracks() : []),
      dispose() { m.suspend(); }
    };
    await m.start();
    return m;
  }

  const MSG = 'A câmera não abriu. O navegador bloqueou o acesso. Libere a câmera no cadeado da barra de endereço.';
  S.camera = { open, MSG };
})(window.SINAL = window.SINAL || {});
