// core/mutate.js — Sortear (doc 10 §3.5): sorteia só os parâmetros marcados `rand: true`, dentro de randMin/randMax,
// e menos os travados no cadeado (project.ui.locks). Cada sorteio vai para uma galeria de 50 (para comparar:
// "a terceira era melhor") e também para o desfazer normal (quem chama faz o dispatch).
// Função pura: dado o projeto e o número do sorteio, o resultado é sempre o mesmo.
(function (S) {
  'use strict';
  const P = S.params;
  const LIMIT = 50;

  function candidates(project) {
    const locks = (project.ui && project.ui.locks) || {};
    return S.project.allParams(project).filter((x) => x.decl.rand && !locks[x.path] &&
      (x.decl.type === 'num' || x.decl.type === 'int') && !(x.decl.disabledWhen && x.decl.disabledWhen(project)));
  }

  // Valores atuais (de repouso) dos parâmetros sorteáveis: { caminho: número }.
  function snapshot(project, list) {
    const o = {};
    for (const { path } of list || candidates(project)) {
      const v = P.get(project, path);
      o[path] = typeof v === 'number' ? v : S.live.base(v);
    }
    return o;
  }

  // Sorteio número `n`: devolve { values } com os novos valores.
  function roll(project, n) {
    const list = candidates(project);
    const r = S.prng.create(S.prng.hash(project.seed >>> 0, n, 0x5047));
    const values = {};
    for (const { path, decl } of list) {
      const lo = decl.randMin !== undefined ? decl.randMin : decl.min;
      const hi = decl.randMax !== undefined ? decl.randMax : decl.max;
      values[path] = P.snap(decl, lo + r.next() * (hi - lo));
    }
    return { values };
  }

  // Aplica valores ao projeto. Parâmetro em movimento: muda o valor de repouso (centro), não apaga o movimento.
  function apply(project, values) {
    let p = project;
    for (const path of Object.keys(values)) {
      const cur = P.get(p, path);
      if (cur === undefined) continue;
      p = P.setIn(p, path, S.live.isMotion(cur) ? S.live.setBase(cur, values[path]) : values[path]);
    }
    return p;
  }

  // Galeria: a primeira entrada guarda como estava antes do primeiro sorteio, para "voltar" chegar lá.
  function gallery() {
    const g = {
      items: [], index: -1, counter: 0,
      push(values) {
        if (g.index < g.items.length - 1) g.items = g.items.slice(0, g.index + 1);
        g.items.push(values);
        if (g.items.length > LIMIT) g.items.splice(0, g.items.length - LIMIT);
        g.index = g.items.length - 1;
      },
      prev() { if (g.index <= 0) return null; g.index--; return g.items[g.index]; },
      next() { if (g.index >= g.items.length - 1) return null; g.index++; return g.items[g.index]; }
    };
    return g;
  }

  S.mutate = { LIMIT, candidates, snapshot, roll, apply, gallery };
})(window.SINAL = window.SINAL || {});
