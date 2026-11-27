// ui/strip.js — a faixa do Sinal (doc 08 §5, doc 10 §3.1): rampa 0–100 desenhada com o método e o módulo atuais,
// na tinta atual (uma célula = 4 px), pela mesma lista de desenho do canvas. Número grande à direita.
// Clique pula, arraste segue; setas ±1 (Shift ±10), Home = 0, End = 100; roda do mouse só com foco.
// Um arraste inteiro = uma ação de desfazer. Clique duplo no rótulo = 100.
(function (S) {
  'use strict';
  const { h } = S.dom;
  const PATH = 'signal.value';

  function mount(faixa) {
    const a = S.app;
    const label = h('span.faixa-rotulo', { id: 'faixa-rotulo' }, 'Sinal');
    const cv = h('canvas', { role: 'slider', tabindex: 0, 'aria-labelledby': 'faixa-rotulo', 'aria-valuemin': 0, 'aria-valuemax': 100 });
    const val = h('span.faixa-valor', { 'aria-hidden': 'true' }, '100');
    S.dom.append(faixa, [label, cv, val]);

    const decl = () => S.project.declAt(PATH, a.project);
    const cur = () => { const v = a.project.signal.value; return typeof v === 'number' ? v : S.live.base(v); };
    const set = (v, gesture) => a.dispatch({ type: 'set', path: PATH, value: Math.round(Math.max(0, Math.min(100, v))), gesture, label: 'Sinal' });
    const at = (x) => { const r = cv.getBoundingClientRect(); return ((x - r.left) / r.width) * 100; };

    let dragging = false;
    cv.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault(); cv.focus(); cv.setPointerCapture(e.pointerId);
      dragging = true;
      if (S.ui.liveHold) S.ui.liveHold(PATH, true);
      set(at(e.clientX), 'begin');
    });
    cv.addEventListener('pointermove', (e) => { if (dragging) set(at(e.clientX)); });
    const up = () => {
      if (!dragging) return;
      dragging = false;
      set(cur(), 'end');
      if (S.ui.liveHold) S.ui.liveHold(PATH, false);
    };
    cv.addEventListener('pointerup', up);
    cv.addEventListener('pointercancel', up);
    cv.addEventListener('lostpointercapture', up);
    cv.addEventListener('keydown', (e) => {
      const st = e.shiftKey ? 10 : 1;
      let v = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowUp') v = cur() + st;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') v = cur() - st;
      else if (e.key === 'Home') v = 0;
      else if (e.key === 'End') v = 100;
      else if (e.key === 'PageUp') v = cur() + 10;
      else if (e.key === 'PageDown') v = cur() - 10;
      if (v === null) return;
      e.preventDefault(); e.stopPropagation();
      set(v);
    });
    cv.addEventListener('wheel', (e) => {
      if (document.activeElement !== cv) return;
      e.preventDefault();
      set(cur() + (e.deltaY < 0 ? 1 : -1));
    }, { passive: false });
    label.addEventListener('dblclick', () => set(decl() ? decl().default : 100));
    if (S.ui.liveMenu) {
      let tm = 0;
      label.style.cursor = 'pointer';
      label.addEventListener('click', (e) => { clearTimeout(tm); if (e.detail > 1) return; tm = setTimeout(() => S.ui.liveMenu.open(label, PATH, decl()), 220); });
    }

    // tamanho do canvas = largura disponível × 32 px, em pixels reais
    let lastKey = '';
    function fit() {
      const w = Math.max(40, Math.floor(cv.clientWidth)), hh = 32;
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      const key = w + 'x' + dpr;
      if (key === lastKey) return;
      lastKey = key;
      cv.width = Math.round(w * dpr); cv.height = Math.round(hh * dpr);
      a.invalidate();
    }
    if (window.ResizeObserver) new ResizeObserver(() => fit()).observe(cv);
    fit();

    a.attachStrip(cv, () => {
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      return { cell: Math.max(2, Math.round(4 * dpr)), background: S.theme.token('--fundo') || '#000000',
        dim: S.theme.token('--linha') || '#2e2e2e', color: S.theme.token('--tinta') || '#ffffff' };
    });

    S.ui.onFrame = ((prev) => (st) => {
      if (prev) prev(st);
      const v = st.signal.value;
      val.textContent = String(Math.round(v));
      cv.setAttribute('aria-valuenow', Math.round(v));
      const moving = S.live.isMotion(a.project.signal.value);
      faixa.classList.toggle('vivo', moving);
    })(S.ui.onFrame);
  }

  S.ui.strip = { mount };
})(window.SINAL = window.SINAL || {});
