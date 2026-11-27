// sources/video.js — fonte Vídeo, em loop e presa ao relógio único (doc 05 §d): o vídeo toca quando o relógio
// toca, pausa junto, volta ao início no Reiniciar e segue a velocidade geral.
(function (S) {
  'use strict';
  S.registry.add({
    kind: 'source', id: 'video', label: 'Vídeo', since: '0.2.0',
    params: [],
    ratio: (st, m) => (m && m.w && m.h ? m.w / m.h : 16 / 9),
    animated: () => true,
    key: (st, m) => (m ? m.id + ':' + (m.el ? m.el.currentTime.toFixed(3) : '') : 'sem-midia'),
    sample(cols, rows, st, m, out) {
      if (!m || !m.el || m.el.readyState < 2) { S.sample.ensure(cols, rows); return S.sample.read(cols, rows, out); }
      return S.sample.fromMedia(m.el, m.w, m.h, cols, rows, out);
    }
  });

  // Mídia de vídeo: cria o <video> e as funções de sincronia com o relógio.
  S.videoMedia = function (url, name) {
    return new Promise((resolve, reject) => {
      const v = document.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto';
      v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
      let lastT = 0;
      const m = {
        kind: 'video', name, el: v, url, w: 0, h: 0,
        sync(clock) {
          if (clock.mode !== 'realtime') return;
          if (clock.t < lastT - 0.05) { try { v.currentTime = 0; } catch (e) { /* ainda carregando */ } }
          lastT = clock.t;
          if (v.playbackRate !== clock.speed && clock.speed > 0) v.playbackRate = clock.speed;
          if (clock.playing && v.paused) v.play().catch(() => {});
          else if (!clock.playing && !v.paused) v.pause();
        },
        suspend() { v.pause(); },
        dispose() { v.pause(); v.removeAttribute('src'); v.load(); URL.revokeObjectURL(url); }
      };
      v.addEventListener('loadeddata', () => { m.w = v.videoWidth; m.h = v.videoHeight; resolve(m); }, { once: true });
      v.addEventListener('error', () => reject(new Error('video')), { once: true });
      v.src = url;
    });
  };
})(window.SINAL = window.SINAL || {});
