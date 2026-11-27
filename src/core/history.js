// core/history.js — desfazer/refazer (doc 10 §5). Guarda instantâneos do projeto (objetos congelados,
// com partes compartilhadas, então cada passo custa pouco). Um gesto contínuo (arrastar um slider) = um passo.
(function (S) {
  'use strict';
  function create(initial, opts) {
    opts = opts || {};
    const limit = opts.limit || S.config.HISTORY_LIMIT;
    const onDrop = opts.onDrop || function () {};
    const h = {
      present: initial,
      past: [],      // { project, label }
      future: [],
      gestureBase: null,
      // Ação comum: o estado atual vai para o passado.
      commit(next, label) {
        if (next === h.present) return false;
        if (h.gestureBase) { h.present = next; return true; }   // dentro de um gesto: só atualiza
        h.past.push({ project: h.present, label: label || '' });
        h.present = next;
        h._clearFuture();
        h._trim();
        return true;
      },
      // Muda o estado atual sem criar passo (estado da interface, ex.: seção aberta).
      replace(next) { h.present = next; },
      begin() { if (!h.gestureBase) h.gestureBase = { project: h.present }; },
      end(label) {
        const g = h.gestureBase;
        h.gestureBase = null;
        if (!g || g.project === h.present) return false;
        h.past.push({ project: g.project, label: label || '' });
        h._clearFuture();
        h._trim();
        return true;
      },
      undo() {
        if (h.gestureBase) h.end();
        const e = h.past.pop();
        if (!e) return null;
        h.future.push({ project: h.present, label: e.label });
        h.present = e.project;
        return e.label;
      },
      redo() {
        const e = h.future.pop();
        if (!e) return null;
        h.past.push({ project: h.present, label: e.label });
        h.present = e.project;
        return e.label;
      },
      canUndo: () => h.past.length > 0,
      canRedo: () => h.future.length > 0,
      all: () => h.past.map((e) => e.project).concat([h.present], h.future.map((e) => e.project)),
      _clearFuture() { if (h.future.length) { const f = h.future; h.future = []; onDrop(f.map((e) => e.project)); } },
      _trim() { if (h.past.length > limit) onDrop(h.past.splice(0, h.past.length - limit).map((e) => e.project)); }
    };
    return h;
  }
  S.history = { create };
})(window.SINAL = window.SINAL || {});
