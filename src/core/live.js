// core/live.js — parâmetro vivo (ADR-002). Um número fixo OU uma fonte de movimento:
//   lfo · noise · ramp · seq · track · mod   (formatos no doc 05, pilar 2)
// Um campo numérico da fonte (amp, center, period, phase) pode ser uma pista (track), UM nível só.
// evaluate() é função pura de (definição, t, semente): mesmo t → mesmo valor.
(function (S) {
  'use strict';
  const SRC = ['lfo', 'noise', 'ramp', 'seq', 'track', 'mod'];
  const SHAPES = ['sine', 'tri', 'saw', 'square'];
  const MODES = ['once', 'loop', 'pingpong'];
  const NESTABLE = ['amp', 'center', 'period', 'phase'];

  function isMotion(v) { return !!v && typeof v === 'object' && !Array.isArray(v) && typeof v.src === 'string'; }

  function fail(msg) { throw new Error('movimento: ' + msg); }
  function num(v, name, lo, hi) {
    if (typeof v !== 'number' || !Number.isFinite(v)) fail(`${name} precisa ser número`);
    if (lo !== undefined && v < lo) return lo;
    if (hi !== undefined && v > hi) return hi;
    return v;
  }
  function oneOf(v, list, name, def) {
    if (v === undefined) return def;
    if (!list.includes(v)) fail(`${name} inválido`);
    return v;
  }

  function validateTrack(v) {
    if (!Array.isArray(v.keys) || v.keys.length < 1 || v.keys.length > 256) fail('pista precisa de 1 a 256 chaves');
    let last = -Infinity;
    const keys = v.keys.map((k) => {
      if (!Array.isArray(k) || k.length < 2) fail('chave da pista inválida');
      const t = num(k[0], 'tempo da chave', 0, 3600), val = num(k[1], 'valor da chave');
      if (t < last) fail('chaves fora de ordem');
      last = t;
      const out = [t, val];
      if (k[2] !== undefined) out.push(oneOf(k[2], S.ease.names, 'curva', 'linear'));
      return out;
    });
    return { src: 'track', keys, mode: oneOf(v.mode, MODES, 'repetir', 'loop') };
  }

  // Campo que aceita número ou (um nível) pista.
  function field(v, name, depth, lo, hi) {
    if (isMotion(v)) {
      if (depth > 0) fail('só um nível de pista dentro de uma fonte');
      if (v.src !== 'track') fail(`${name} só aceita pista`);
      return validateTrack(v);
    }
    return num(v, name, lo, hi);
  }

  // Valida e limpa uma definição. `decl` dá os limites do parâmetro. Lança erro se não der para aproveitar.
  function validate(v, decl, depth) {
    depth = depth || 0;
    if (typeof v === 'number') return decl ? S.params.clamp(decl, v) : v;
    if (!isMotion(v)) fail('formato desconhecido');
    if (depth > 0 && v.src !== 'track') fail('só um nível de pista dentro de uma fonte');
    const nest = (k, lo, hi) => field(v[k], k, depth, lo, hi);
    switch (v.src) {
      case 'lfo': return {
        src: 'lfo', shape: oneOf(v.shape, SHAPES, 'onda', 'sine'),
        center: nest('center'), amp: nest('amp', 0), period: nest('period', 0.01, 600),
        unit: oneOf(v.unit, ['s', 'beat'], 'unidade', 's'),
        phase: v.phase === undefined ? 0 : nest('phase', 0, 1),
        smooth: v.smooth === undefined ? 0 : num(v.smooth, 'suavização', 0, 1)
      };
      case 'noise': return {
        src: 'noise', center: nest('center'), amp: nest('amp', 0), period: nest('period', 0.01, 600),
        seed: v.seed === undefined ? 0 : Math.round(num(v.seed, 'semente', 0, 4294967295)),
        smooth: v.smooth === undefined ? 0.5 : num(v.smooth, 'suavização', 0, 1)
      };
      case 'ramp': return {
        src: 'ramp', from: num(v.from, 'de'), to: num(v.to, 'até'), dur: num(v.dur, 'duração', 0.01, 3600),
        delay: v.delay === undefined ? 0 : num(v.delay, 'atraso', 0, 3600),
        ease: oneOf(v.ease, S.ease.names, 'curva', 'linear'), mode: oneOf(v.mode, MODES, 'repetir', 'once')
      };
      case 'seq': {
        if (!Array.isArray(v.values) || !v.values.length || v.values.length > 64) fail('sequência precisa de 1 a 64 valores');
        return {
          src: 'seq', values: v.values.map((x) => num(x, 'valor')), step: num(v.step === undefined ? 1 : v.step, 'passo', 0.01, 64),
          unit: oneOf(v.unit, ['s', 'beat'], 'unidade', 'beat'), ease: oneOf(v.ease, ['none', 'linear'], 'curva', 'none')
        };
      }
      case 'track': return validateTrack(v);
      case 'mod': return {
        src: 'mod', base: num(v.base, 'base'), by: oneOf(v.by, ['luma', 'audio'], 'origem', 'luma'),
        amount: num(v.amount, 'quantidade'), smooth: v.smooth === undefined ? 0 : num(v.smooth, 'suavização', 0, 1)
      };
    }
    fail(`fonte "${v.src}" desconhecida`);
  }

  // Valor "de repouso" de uma definição: o que a interface mostra e edita quando o controle está em movimento.
  function base(v) {
    if (!isMotion(v)) return v;
    switch (v.src) {
      case 'lfo': case 'noise': return typeof v.center === 'number' ? v.center : base(v.center);
      case 'ramp': return v.from;
      case 'seq': return v.values[0];
      case 'track': return v.keys[0][1];
      case 'mod': return v.base;
    }
    return 0;
  }

  // Grava um novo valor de repouso sem apagar o movimento (doc 10 §3.1: mexer grava o centro).
  function setBase(v, n) {
    if (!isMotion(v)) return n;
    const c = Object.assign({}, v);
    switch (v.src) {
      case 'lfo': case 'noise': c.center = n; break;
      case 'ramp': c.to = c.to + (n - c.from); c.from = n; break;
      case 'seq': { const d = n - v.values[0]; c.values = v.values.map((x) => x + d); break; }
      case 'track': { const d = n - v.keys[0][1]; c.keys = v.keys.map((k) => [k[0], k[1] + d].concat(k.slice(2))); break; }
      case 'mod': c.base = n; break;
    }
    return c;
  }

  // Avaliadores por fonte. Nesta versão (0.2) só o número fixo é avaliado; as fontes de movimento
  // devolvem o valor de repouso. LFO e ruído entram no #016 (0.4); pistas, sequência e mod na 0.7.
  const evaluators = {};

  function evaluate(v, t, env) {
    let x;
    if (typeof v === 'number') x = v;
    else if (isMotion(v)) {
      const f = evaluators[v.src];
      x = f ? f(v, t, env || {}) : base(v);
      if (typeof x !== 'number' || !Number.isFinite(x)) x = base(v);
    } else x = 0;
    const decl = env && env.decl;
    return decl ? S.params.clamp(decl, x) : x;
  }

  S.live = { SRC, SHAPES, MODES, NESTABLE, isMotion, validate, base, setBase, evaluate, evaluators };
})(window.SINAL = window.SINAL || {});
