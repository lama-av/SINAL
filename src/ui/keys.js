// ui/keys.js — atalhos (doc 07 "Atalhos", doc 10 §7). Só valem fora de campos de texto.
// Espaço tocar/pausar · Ctrl/Cmd+Z desfazer · Shift+Ctrl/Cmd+Z refazer · Esc fecha a coisa mais recente.
(function (S) {
  'use strict';
  const handlers = [];   // pedidos seguintes acrescentam atalhos: S.ui.keys.add((e) => true se tratou)

  function typing(el) {
    if (!el) return false;
    const t = el.tagName;
    return t === 'TEXTAREA' || t === 'SELECT' || (t === 'INPUT' && !['checkbox', 'radio', 'button'].includes(el.type)) || el.isContentEditable;
  }
  function nativeSpace(el) {
    if (!el) return false;
    const r = el.getAttribute && el.getAttribute('role');
    return el.tagName === 'BUTTON' || el.tagName === 'A' || r === 'switch' || r === 'radio' || r === 'tab';
  }

  function install(shell) {
    const a = S.app;
    document.addEventListener('keydown', (e) => {
      const el = document.activeElement;
      const ctrl = e.ctrlKey || e.metaKey;
      if (ctrl && !e.altKey && (e.key === 'z' || e.key === 'Z')) {
        if (typing(el)) return;   // dentro de um campo, o desfazer é o do texto
        e.preventDefault();
        a.dispatch({ type: e.shiftKey ? 'redo' : 'undo' });
        return;
      }
      if (ctrl && !e.altKey && (e.key === 'y' || e.key === 'Y') && !typing(el)) { e.preventDefault(); a.dispatch({ type: 'redo' }); return; }
      if (e.key === 'Escape') {
        if (S.ui.escape && S.ui.escape()) { e.preventDefault(); return; }
        if (shell.closeLatest()) e.preventDefault();
        return;
      }
      if (typing(el)) return;
      for (const fn of handlers) if (fn(e)) { e.preventDefault(); return; }
      if (e.key === ' ' && !ctrl && !nativeSpace(el)) { e.preventDefault(); a.dispatch({ type: 'toggle' }); }
    });
  }

  S.ui.keys = { install, add: (fn) => handlers.push(fn), typing };
})(window.SINAL = window.SINAL || {});
