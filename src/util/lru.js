// util/lru.js — cache com limite de itens e de bytes; descarta o usado há mais tempo.
(function (S) {
  'use strict';
  function create(maxItems, maxBytes) {
    const map = new Map();   // Map mantém a ordem de inserção: o primeiro é o mais antigo
    let bytes = 0;
    function evict() {
      while (map.size > maxItems || bytes > maxBytes) {
        const k = map.keys().next().value;
        if (k === undefined) break;
        bytes -= map.get(k).bytes;
        map.delete(k);
      }
    }
    return {
      get(k) {
        const e = map.get(k);
        if (!e) return undefined;
        map.delete(k); map.set(k, e);   // vira o mais recente
        return e.value;
      },
      set(k, value, size) {
        const old = map.get(k);
        if (old) { bytes -= old.bytes; map.delete(k); }
        const e = { value, bytes: size || 0 };
        map.set(k, e); bytes += e.bytes;
        evict();
      },
      has: (k) => map.has(k),
      clear() { map.clear(); bytes = 0; },
      get size() { return map.size; },
      get bytes() { return bytes; }
    };
  }
  S.lru = { create };
})(window.SINAL = window.SINAL || {});
