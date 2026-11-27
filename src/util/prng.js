// util/prng.js — aleatório sempre semeado (decisão 8). Nada no SINAL usa Math.random.
// sfc32 (domínio público, Chris Doty-Humphrey) para sequências; hash inteiro para valores por célula.
(function (S) {
  'use strict';

  // Mistura de 32 bits (finalizador do tipo "lowbias32", domínio público).
  function mix(h) {
    h ^= h >>> 16; h = Math.imul(h, 0x7feb352d);
    h ^= h >>> 15; h = Math.imul(h, 0x846ca68b);
    h ^= h >>> 16;
    return h >>> 0;
  }

  // hash(a, b, c, d) → inteiro 0…2³²−1, estável. Ex.: hash(semente, i, j, período).
  function hash(a, b, c, d) {
    let h = mix((a | 0) ^ 0x9e3779b9);
    h = mix(h ^ (((b | 0) + 0x85ebca6b) | 0));
    h = mix(h ^ (((c | 0) + 0xc2b2ae35) | 0));
    h = mix(h ^ (((d | 0) + 0x27d4eb2f) | 0));
    return h;
  }

  function hash01(a, b, c, d) { return hash(a, b, c, d) / 4294967296; }

  // Hash de texto (para transformar um caminho como "signal.value" num número).
  function hashString(s) {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
    return h >>> 0;
  }

  // Gerador sfc32: create(semente).next() → 0 ≤ x < 1.
  function create(seed) {
    let a = 0x9e3779b9, b = 0x243f6a88, c = 0xb7e15162, d = (seed >>> 0) ^ 0xdeadbeef;
    function next32() {
      a >>>= 0; b >>>= 0; c >>>= 0; d >>>= 0;
      let t = (a + b) | 0;
      a = b ^ (b >>> 9);
      b = (c + (c << 3)) | 0;
      c = (c << 21) | (c >>> 11);
      d = (d + 1) | 0;
      t = (t + d) | 0;
      c = (c + t) | 0;
      return t >>> 0;
    }
    for (let i = 0; i < 12; i++) next32();   // aquece o estado
    return {
      next: () => next32() / 4294967296,
      int: (n) => Math.floor((next32() / 4294967296) * n),
      range: (lo, hi) => lo + (next32() / 4294967296) * (hi - lo)
    };
  }

  S.prng = { mix, hash, hash01, hashString, create };
})(window.SINAL = window.SINAL || {});
