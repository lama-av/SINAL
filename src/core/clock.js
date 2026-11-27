// core/clock.js — o único relógio de animação (decisão 9).
// Tempo real (prévia): t avança com o relógio do navegador × velocidade.
// Passo fixo (exportação de quadros): t = n / fps, sem acumular erro.
(function (S) {
  'use strict';
  function create(opts) {
    opts = opts || {};
    const c = {
      playing: opts.playing !== false,
      speed: 1,
      t: 0,
      mode: 'realtime',
      fps: 30,
      frame: 0,
      _last: null,
      // Avança em tempo real. `nowMs` = performance.now() (ou um número de teste).
      tick(nowMs) {
        if (c.mode === 'fixed') return c.t;
        if (c._last === null) c._last = nowMs;
        const dt = Math.min(0.25, Math.max(0, (nowMs - c._last) / 1000));   // aba em segundo plano não dá salto
        c._last = nowMs;
        if (c.playing) c.t += dt * c.speed;
        return c.t;
      },
      play() { c.playing = true; c._last = null; },
      pause() { c.playing = false; },
      toggle() { if (c.playing) c.pause(); else c.play(); return c.playing; },
      restart() { c.t = 0; c.frame = 0; c._last = null; },
      seek(t) { c.t = Math.max(0, t); c._last = null; },
      setSpeed(s) { c.speed = Math.max(0, Math.min(8, s)); },
      // Passo fixo: começa no quadro n (padrão 0); cada step() vai ao próximo.
      startFixed(fps, n) { c.mode = 'fixed'; c.fps = fps; c.frame = n || 0; c.t = c.frame / fps; return c.t; },
      step() { c.frame += 1; c.t = c.frame / c.fps; return c.t; },
      stopFixed() { c.mode = 'realtime'; c._last = null; }
    };
    return c;
  }
  S.clock = { create };
})(window.SINAL = window.SINAL || {});
