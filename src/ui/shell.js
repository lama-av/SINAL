// ui/shell.js — a casca (doc 08 §4): topo fixo, colunas, palco com o canvas, faixa do Sinal, timeline,
// barra de status, avisos em bloco invertido (região aria-live) e abas Entrada/Saída no tablet.
(function (S) {
  'use strict';
  const { h, icon, mod } = S.dom;
  const app = () => S.app;

  function fmtTime(t) {
    const m = Math.floor(t / 60), s = t - m * 60;
    return m + ':' + (s < 10 ? '0' : '') + s.toFixed(1).replace('.', ',');
  }

  function build(root, opts) {
    const a = app();
    const V = S.config.VERSION;

    // ---- topo ----
    const undo = h('button.btn.icone', { type: 'button', 'aria-label': `Desfazer (${mod}+Z)`, title: `Desfazer (${mod}+Z)` }, [icon('undo')]);
    const redo = h('button.btn.icone', { type: 'button', 'aria-label': `Refazer (Shift+${mod}+Z)`, title: `Refazer (Shift+${mod}+Z)` }, [icon('redo')]);
    undo.addEventListener('click', () => a.dispatch({ type: 'undo' }));
    redo.addEventListener('click', () => a.dispatch({ type: 'redo' }));
    const openP = h('button.btn', { type: 'button', disabled: true, title: 'Chega na versão 0.6' }, 'Abrir projeto');
    const saveP = h('button.btn', { type: 'button', disabled: true, title: 'Chega na versão 0.6' }, 'Salvar projeto');
    const status = h('div.status', { role: 'status', 'aria-live': 'off' });
    const themeBtn = h('button.btn.icone', { type: 'button' }, [icon('theme')]);
    const setThemeLabel = () => {
      const txt = S.theme.current === 'escuro' ? 'Tema claro' : 'Tema escuro';   // diz para onde vai (doc 07)
      themeBtn.setAttribute('aria-label', txt); themeBtn.title = txt;
    };
    themeBtn.addEventListener('click', () => { S.theme.toggle(); setThemeLabel(); a.invalidate(); });
    setThemeLabel();
    const topo = h('header.topo', null, [
      h('div.marca', { 'aria-label': `SINAL, versão ${V}`, role: 'img' }, [icon('logo'), h('span', { 'aria-hidden': 'true' }, 'SINAL')]),
      h('div.grupo', null, [undo, redo]),
      h('div.grupo.projeto', null, [openP, saveP]),
      status, themeBtn
    ]);

    // ---- abas (tablet) ----
    const tabIn = h('button.btn', { type: 'button', role: 'tab', 'aria-selected': 'true' }, 'Entrada');
    const tabOut = h('button.btn', { type: 'button', role: 'tab', 'aria-selected': 'false' }, 'Saída');
    const abas = h('div.abas', { role: 'tablist', 'aria-label': 'Painéis' }, [tabIn, tabOut]);

    // ---- colunas ----
    const esq = h('aside.coluna.esq', { 'aria-label': 'Entrada' });
    const dir = h('aside.coluna.dir', { 'aria-label': 'Saída' });

    // ---- centro ----
    const canvas = h('canvas', { tabindex: 0, role: 'img', 'aria-label': 'Prévia' });
    const dbg = h('div.depurar', { hidden: true });
    const avisos = h('div.avisos', { role: 'status', 'aria-live': 'polite' });
    const alerta = h('div.sr', { role: 'alert', 'aria-live': 'assertive' });
    const progresso = h('div.progresso', { hidden: true });
    const palco = h('div.palco', { 'data-frase': 'Solte para usar como fonte' }, [canvas, dbg, avisos, alerta, progresso]);
    const faixa = h('div.faixa', { 'aria-label': 'Sinal' });
    const play = h('button.btn', { type: 'button' });
    const restart = h('button.btn', { type: 'button' }, [icon('restart'), 'Reiniciar']);
    const tempo = h('span.tempo', { 'aria-live': 'off' }, '0:00,0');
    play.addEventListener('click', () => a.dispatch({ type: 'toggle' }));
    restart.addEventListener('click', () => a.dispatch({ type: 'restart' }));
    const timeline = h('div.timeline', { 'aria-label': 'Timeline' }, [play, restart, tempo]);
    const centro = h('main.centro', null, [palco, faixa, timeline]);

    const casca = h('div.casca', { 'data-aba': 'entrada' }, [topo, abas, esq, centro, dir]);
    S.dom.clear(root).appendChild(casca);
    const setTab = (t) => {
      casca.setAttribute('data-aba', t);
      tabIn.setAttribute('aria-selected', t === 'entrada' ? 'true' : 'false');
      tabOut.setAttribute('aria-selected', t === 'saida' ? 'true' : 'false');
    };
    tabIn.addEventListener('click', () => setTab('entrada'));
    tabOut.addEventListener('click', () => setTab('saida'));

    // ---- transporte ----
    function showTransport() {
      const p = a.clock.playing;
      S.dom.clear(play);
      S.dom.append(play, [icon(p ? 'pause' : 'play'), p ? 'Pausar' : 'Tocar']);
      play.classList.toggle('destaque', !p && opts.reducedMotion && a.clock.t === 0);
    }
    showTransport();

    // ---- canvas que encaixa no palco mantendo a proporção ----
    let lastFit = '';
    function fit() {
      const size = a.pipeline && a.pipeline.lastSize;
      if (!size) return;
      const pw = palco.clientWidth - 16, ph = palco.clientHeight - 16;
      if (pw <= 0 || ph <= 0) return;
      const k = size.ratio;
      let w = pw, hh = pw / k;
      if (hh > ph) { hh = ph; w = ph * k; }
      w = Math.max(1, Math.floor(w)); hh = Math.max(1, Math.floor(hh));
      const dpr = Math.min(3, window.devicePixelRatio || 1);
      const key = w + 'x' + hh + '@' + dpr;
      if (key === lastFit) return;
      lastFit = key;
      canvas.style.width = w + 'px'; canvas.style.height = hh + 'px';
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(hh * dpr);
      a.invalidate();
    }
    if (window.ResizeObserver) new ResizeObserver(() => { lastFit = ''; fit(); }).observe(palco);
    window.addEventListener('resize', () => { lastFit = ''; fit(); });

    // ---- avisos (doc 08 §6: bloco invertido, some em 6 s; erro que bloqueia fica até fechar) ----
    const live = [];
    function notice(n) {
      const el = h('div.aviso', { role: n.error ? 'alert' : null });
      el.appendChild(h('span', null, n.text));
      for (const act of n.actions || []) {
        const b = h('button.btn', { type: 'button' }, act.label);
        b.addEventListener('click', () => { act.fn(); close(); });
        el.appendChild(b);
      }
      if (n.sticky || n.error) {
        const x = h('button.btn', { type: 'button', 'aria-label': 'Fechar aviso' }, 'Fechar');
        x.addEventListener('click', () => close());
        el.appendChild(x);
      }
      if (n.id) { const old = live.find((o) => o.id === n.id); if (old) old.close(); }
      avisos.appendChild(el);
      if (n.error) alerta.textContent = n.text;
      while (avisos.children.length > 3) avisos.removeChild(avisos.firstChild);
      let tm = 0;
      const rec = { id: n.id, el, close };
      function close() { clearTimeout(tm); if (el.parentNode) el.parentNode.removeChild(el); const i = live.indexOf(rec); if (i >= 0) live.splice(i, 1); }
      if (!n.sticky && !n.error) tm = setTimeout(close, n.ms || S.config.NOTICE_MS);
      live.push(rec);
      return rec;
    }
    function closeLatest() { const r = live[live.length - 1]; if (r) { r.close(); return true; } return false; }

    // ---- status e descrição do canvas ----
    let lastStatus = 0;
    function updateStatus(force) {
      const now = performance.now();
      if (!force && now - lastStatus < 250) return;
      lastStatus = now;
      const s = a.pipeline && a.pipeline.lastSize;
      if (!s) return;
      const fps = Math.round(a.fps || 0);
      const extra = S.ui.statusExtra ? S.ui.statusExtra() : '';
      status.textContent = `${s.exportW}×${s.exportH} · ${s.cols}×${s.rows} · ${fps} fps${extra ? ' · ' + extra : ''} · v${V}`;
      status.setAttribute('aria-label', `Canvas ${s.exportW} por ${s.exportH}, grade ${s.cols} por ${s.rows}, ${fps} quadros por segundo`);
      const p = a.project;
      const src = p.source.type === 'demo' ? 'demo' : (S.registry.get('source', p.source.type) || {}).label + (p.source.name ? ' ' + p.source.name : '');
      const algo = (S.registry.get('dither', p.dither.algo) || {}).label || '';
      canvas.setAttribute('aria-label', `Prévia: ${src}, ${s.cols}×${s.rows} células, ${algo}`);
      tempo.textContent = fmtTime(a.clock.t);
      undo.disabled = !a.history.canUndo();
      redo.disabled = !a.history.canRedo();
      dbg.hidden = !a.debug;
      if (a.debug) dbg.textContent = a.debugText || '';
    }

    return { casca, topo, esq, dir, palco, canvas, faixa, timeline, status, fit, notice, closeLatest, updateStatus,
      showTransport, progresso, setThemeLabel };
  }

  S.ui.shell = { build, fmtTime };
})(window.SINAL = window.SINAL || {});
