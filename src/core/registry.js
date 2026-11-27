// core/registry.js — registro de estágios (ADR-003). Fontes, dithering, módulos, fundos e transições entram aqui.
// Adicionar um algoritmo ou módulo = um arquivo novo que chama SINAL.registry.add({...}).
(function (S) {
  'use strict';
  const KINDS = ['source', 'dither', 'module', 'background', 'transition'];
  const store = {};
  KINDS.forEach((k) => { store[k] = new Map(); });

  function add(entry) {
    if (!entry || typeof entry !== 'object') throw new Error('registro: entrada vazia');
    const { kind, id, label } = entry;
    if (!KINDS.includes(kind)) throw new Error(`registro: tipo desconhecido "${kind}"`);
    if (!id || typeof id !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(id)) throw new Error(`registro: id inválido "${id}"`);
    if (store[kind].has(id)) throw new Error(`registro: "${kind}/${id}" já existe`);
    if (typeof label !== 'string' || !label) throw new Error(`registro: "${id}" sem rótulo`);
    const params = entry.params || [];
    const seen = new Set();
    for (const p of params) {
      S.params.checkDecl(p);
      if (seen.has(p.id)) throw new Error(`registro: "${id}" repete o parâmetro "${p.id}"`);
      seen.add(p.id);
    }
    const e = Object.freeze(Object.assign({}, entry, { params: Object.freeze(params.slice()) }));
    store[kind].set(id, e);
    return e;
  }

  function get(kind, id) { return store[kind] ? store[kind].get(id) : undefined; }
  function list(kind) { return store[kind] ? Array.from(store[kind].values()) : []; }

  // Valores padrão dos parâmetros de uma entrada: { id: default }.
  function defaults(entry) {
    const o = {};
    if (entry) for (const p of entry.params) o[p.id] = p.default;
    return o;
  }

  S.registry = { KINDS, add, get, list, defaults };
})(window.SINAL = window.SINAL || {});
