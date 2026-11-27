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

  // Avaliadores por fonte. LFO e ruído desde a 0.4 (#016). Rampa, sequência, pista solta e mod entram na 0.7:
  // até lá, devolvem o valor de repouso.
  const evaluators = {};
  const TAU = Math.PI * 2;

  // Pista (usada dentro de um campo de LFO/ruído nesta versão; pista solta na timeline entra na 0.7).
  function evalTrack(v, t) {
    const k = v.keys;
    if (k.length === 1) return k[0][1];
    const end = k[k.length - 1][0];
    let tt = t;
    if (end > 0) {
      if (v.mode === 'loop') tt = t % end;
      else if (v.mode === 'pingpong') { const c = t % (2 * end); tt = c > end ? 2 * end - c : c; }
    }
    if (tt <= k[0][0]) return k[0][1];
    for (let i = 1; i < k.length; i++) {
      if (tt <= k[i][0]) {
        const a = k[i - 1], b = k[i];
        const u = (tt - a[0]) / Math.max(1e-9, b[0] - a[0]);
        return a[1] + (b[1] - a[1]) * S.ease.apply(b[2] || 'linear', u);
      }
    }
    return k[k.length - 1][1];
  }
  const f = (x, t) => (typeof x === 'number' ? x : isMotion(x) && x.src === 'track' ? evalTrack(x, t) : 0);
  function seconds(period, unit, bpm) { return unit === 'beat' ? period * 60 / (bpm || 120) : period; }

  // Formas da onda, todas começando em 0 e subindo (como o seno), entre −1 e 1.
  function wave(shape, x) {
    const fr = x - Math.floor(x);
    switch (shape) {
      case 'tri': { const u = (fr + 0.25) % 1; return 1 - 4 * Math.abs(u - 0.5); }
      case 'saw': return 2 * ((fr + 0.5) % 1) - 1;
      case 'square': return fr < 0.5 ? 1 : -1;
      default: return Math.sin(TAU * fr);
    }
  }
  evaluators.lfo = (v, t, env) => {
    const per = Math.max(0.01, seconds(f(v.period, t), v.unit, env.bpm));
    const x = f(v.phase, t) + t / per;
    let w = wave(v.shape, x);
    if (v.smooth) w = w + (Math.sin(TAU * (x - Math.floor(x))) - w) * v.smooth;   // suaviza puxando para o seno
    return f(v.center, t) + f(v.amp, t) * w;
  };
  evaluators.noise = (v, t, env) => {
    const per = Math.max(0.01, f(v.period, t));
    const seed = S.prng.hash(env.seed >>> 0, v.seed | 0, S.prng.hashString(env.path || ''));
    return f(v.center, t) + f(v.amp, t) * (2 * S.noise.noise1(seed, t / per, v.smooth) - 1);
  };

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

  S.live = { SRC, SHAPES, MODES, NESTABLE, isMotion, validate, base, setBase, evaluate, evaluators, wave, evalTrack };
})(window.SINAL = window.SINAL || {});
