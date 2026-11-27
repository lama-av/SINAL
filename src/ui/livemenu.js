// ui/livemenu.js — menu do parâmetro (doc 10 §3.3): clicar no rótulo de um controle vivo (ou foco + M) abre um painel
// preso ao controle, sem diálogo: Fixo · LFO · Ruído (Rampa, Sequência e Pista chegam na 0.7). Vale na hora; não
// há "Aplicar". Fecha ao clicar fora, com Esc ou clicando de novo no rótulo. Trocar para Fixo guarda a última
// definição durante a sessão (voltar para LFO restaura).
(function (S) {
  'use strict';
  const { h } = S.dom;
  const P = S.params;
  const memory = new Map();   // caminho → última definição de movimento (só nesta sessão)
  let open = null;            // { path, el, anchor, controls, update }

  const SRC = [
    { v: 'fixed', label: 'Fixo' }, { v: 'lfo', label: 'LFO' }, { v: 'noise', label: 'Ruído' },
    { v: 'ramp', label: 'Rampa', soon: true }, { v: 'seq', label: 'Sequência', soon: true }, { v: 'track', label: 'Pista', soon: true }
  ];
  const SHAPES = [{ value: 'sine', label: 'Seno' }, { value: 'tri', label: 'Triângulo' }, { value: 'saw', label: 'Serra' }, { value: 'square', label: 'Quadrada' }];

  function close() {
    if (!open) return false;
    open.el.remove();
    document.removeEventListener('pointerdown', outside, true);
    if (open.anchor && open.anchor.focus) open.anchor.focus();
    open = null;
    return true;
  }
  function outside(e) { if (open && !open.el.contains(e.target) && e.target !== open.anchor) close(); }

  function defaultsFor(src, decl, base) {
    const span = decl.max - decl.min;
    const amp = Math.min(span / 4, Math.max(base - decl.min, decl.max - base, span / 8));
    if (src === 'lfo') return { src: 'lfo', shape: 'sine', center: base, amp: P.snap(Object.assign({}, decl, { min: 0, max: span }), amp), period: 4, unit: 's', phase: 0, smooth: 0 };
    return { src: 'noise', center: base, amp: P.snap(Object.assign({}, decl, { min: 0, max: span }), amp), period: 2, seed: 0, smooth: 0.5 };
  }

  function build(path, decl, anchor) {
    const a = S.app;
    const cur = () => P.get(a.project, path);
    const setDef = (v, gesture) => a.dispatch({ type: 'set', path, value: v, raw: true, gesture, label: decl.label });
    const el = h('div.menu-vivo', { role: 'group', 'aria-label': 'Movimento: ' + decl.label });
    const srcRow = h('div.segmentos', { role: 'radiogroup', 'aria-label': 'Fonte de movimento' });
    const srcBtns = SRC.map((o) => {
      const b = h('button.btn', { type: 'button', role: 'radio', disabled: !!o.soon, title: o.soon ? 'Chega na versão 0.7' : null }, o.label);
      b.addEventListener('click', () => {
        const c = cur();
        const base = typeof c === 'number' ? c : S.live.base(c);
        if (S.live.isMotion(c)) memory.set(path + ':' + c.src, c);
        if (o.v === 'fixed') setDef(P.clamp(decl, base));
        else if (!S.live.isMotion(c) || c.src !== o.v) setDef(memory.get(path + ':' + o.v) || defaultsFor(o.v, decl, base));
        rebuild();
      });
      return b;
    });
    S.dom.append(srcRow, srcBtns);
    const fields = h('div');
    const foot = h('div.ajuda');
    S.dom.append(el, [srcRow, fields, foot]);
    let controls = [];

    function field(key, d, toUi, fromUi) {
      return S.controls.slider({
        decl: d, path: path + '#' + key,
        get: () => { const c = cur(); const v = S.live.isMotion(c) ? c[key] : undefined; return typeof v === 'number' ? (toUi ? toUi(v) : v) : d.default; },
        set: (v, g) => { const c = cur(); if (!S.live.isMotion(c)) return; setDef(Object.assign({}, c, { [key]: fromUi ? fromUi(v) : v }), g); }
      });
    }
    function rebuild() {
      S.dom.clear(fields);
      const c = cur();
      const src = S.live.isMotion(c) ? c.src : 'fixed';
      srcBtns.forEach((b, i) => b.setAttribute('aria-checked', SRC[i].v === src ? 'true' : 'false'));
      controls = [];
      if (src === 'lfo' || src === 'noise') {
        const span = decl.max - decl.min, st = P.step(decl);
        if (src === 'lfo') {
          const shape = S.controls.segmented({ decl: { label: 'Onda', options: SHAPES, ui: 'segmented' }, path: path + '#shape',
            get: () => cur().shape, set: (v) => setDef(Object.assign({}, cur(), { shape: v })) });
          controls.push(shape);
        }
        controls.push(field('center', { type: 'num', label: 'Centro', min: decl.min, max: decl.max, step: st, default: decl.default }));
        controls.push(field('amp', { type: 'num', label: 'Amplitude', min: 0, max: span, step: st, default: span / 4 }));
        controls.push(field('period', { type: 'num', label: 'Frequência', min: 0.01, max: 10, step: 0.01, default: 0.25 },
          (per) => 1 / per, (hz) => 1 / Math.max(0.01, hz)));
        if (src === 'lfo') controls.push(field('phase', { type: 'num', label: 'Fase', min: 0, max: 1, step: 0.01, default: 0 }));
        controls.push(field('smooth', { type: 'num', label: 'Suavização', min: 0, max: 1, step: 0.01, default: 0 }));
        controls.forEach((x) => fields.appendChild(x.el));
        foot.textContent = 'Este controle está em movimento.';
      } else foot.textContent = '';
      update();
    }
    function update() { controls.forEach((x) => x.update()); }
    rebuild();
    return { el, update, rebuild };
  }

  S.ui.liveMenu = {
    open(anchor, path, decl) {
      if (!decl || !decl.live) return;
      if (open && open.path === path) { close(); return; }
      close();
      const m = build(path, decl, anchor);
      document.body.appendChild(m.el);
      const r = anchor.getBoundingClientRect();
      const w = Math.min(300, window.innerWidth - 16);
      m.el.style.width = w + 'px';
      m.el.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left)) + 'px';
      const below = r.bottom + 4, hgt = m.el.offsetHeight;
      m.el.style.top = (below + hgt > window.innerHeight - 8 ? Math.max(8, r.top - hgt - 4) : below) + 'px';
      open = { path, el: m.el, anchor, update: m.update };
      setTimeout(() => document.addEventListener('pointerdown', outside, true), 0);
      const first = m.el.querySelector('[aria-checked="true"]') || m.el.querySelector('button');
      if (first) first.focus();
    },
    close,
    isOpen: () => !!open
  };

  // Esc fecha o menu antes de qualquer outra coisa.
  const prevEsc = S.ui.escape;
  S.ui.escape = () => close() || (prevEsc ? prevEsc() : false);
  // Com o projeto mudando (desfazer, sorteio), o menu acompanha.
  S.ui.onMount = S.ui.onMount || [];
  S.ui.onMount.push(() => S.app.subscribe((t) => { if (t === 'project' && open) open.update(); }));
  // Segurar a faixa do Sinal com ele em movimento: pausa só ele enquanto segura (doc 10 §3.1).
  S.ui.liveHold = (path, on) => { if (on) S.app.holds.add(path); else S.app.holds.delete(path); };

  // M: abre o menu do controle com foco.
  S.ui.keys.add((e) => {
    if (!(e.key === 'm' || e.key === 'M') || e.ctrlKey || e.metaKey || e.altKey) return false;
    const el = document.activeElement;
    const row = el && el.closest ? el.closest('[data-path]') : null;
    const path = row ? row.getAttribute('data-path') : (el && el.closest && el.closest('.faixa') ? 'signal.value' : null);
    if (!path || path.includes('#')) return false;
    const decl = S.project.declAt(path, S.app.project);
    if (!decl || !decl.live) return false;
    S.ui.liveMenu.open(row ? row.querySelector('.rotulo') : el, path, decl);
    return true;
  });
})(window.SINAL = window.SINAL || {});
