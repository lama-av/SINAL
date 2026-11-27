// core/resolve.js — resolve(projeto, t) → estado do quadro (doc 05 §d).
// Cada parâmetro vivo vira número no tempo t; o resultado é um objeto novo e congelado.
// O projeto nunca é alterado: "restaurar valores" não existe porque nada foi mudado.
(function (S) {
  'use strict';
  const declCache = new WeakMap();   // projeto → Map(caminho → declaração)

  function declFor(project, path) {
    let m = declCache.get(project);
    if (!m) { m = new Map(); declCache.set(project, m); }
    if (!m.has(path)) m.set(path, S.project.declAt(path, project) || null);
    return m.get(path);
  }

  function resolve(project, t, env) {
    env = env || {};
    const seed = project.seed >>> 0;
    const bpm = 120;
    let moving = false;
    function walk(v, path) {
      if (S.live.isMotion(v)) {
        moving = true;
        if (env.holds && env.holds.has(path)) return S.live.base(v);   // segurando o controle: fica parado
        const decl = declFor(project, path);
        return S.live.evaluate(v, t, { seed, bpm, path, decl, luma: env.luma });
      }
      if (Array.isArray(v)) return v.map((x, i) => walk(x, path ? path + '.' + i : String(i)));
      if (v && typeof v === 'object') {
        const o = {};
        for (const k of Object.keys(v)) o[k] = walk(v[k], path ? path + '.' + k : k);
        return o;
      }
      return v;
    }
    const state = walk(project, '');
    state.t = t;
    state.moving = moving;   // algum parâmetro em movimento? (o pipeline usa para saber se precisa recalcular)
    return S.params.deepFreeze(state);
  }

  // Lista dos caminhos em movimento (para a interface mostrar "~").
  function movingPaths(project) {
    const out = [];
    (function walk(v, path) {
      if (S.live.isMotion(v)) { out.push(path); return; }
      if (v && typeof v === 'object') for (const k of Object.keys(v)) walk(v[k], path ? path + '.' + k : k);
    })(project, '');
    return out;
  }

  S.resolve = { resolve, movingPaths };
})(window.SINAL = window.SINAL || {});
