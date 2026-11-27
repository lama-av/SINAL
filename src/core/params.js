// core/params.js — declaração de parâmetro, validação, limites e caminhos ("grid.cols", "modules.levels.1.color").
// Uma declaração é a fonte da interface, do JSON, do Sortear e da timeline (ADR-003).
(function (S) {
  'use strict';

  const TYPES = ['num', 'int', 'bool', 'enum', 'color', 'text', 'file'];

  // Confere uma declaração; lança erro com o motivo. Devolve a própria declaração.
  function checkDecl(d) {
    if (!d || typeof d !== 'object') throw new Error('declaração vazia');
    const name = d.path || d.id;
    if (!name || typeof name !== 'string') throw new Error('parâmetro sem id/path');
    if (!TYPES.includes(d.type)) throw new Error(`${name}: tipo desconhecido "${d.type}"`);
    if (typeof d.label !== 'string' || !d.label) throw new Error(`${name}: sem rótulo`);
    if (d.type === 'num' || d.type === 'int') {
      if (!Number.isFinite(d.min) || !Number.isFinite(d.max) || d.min >= d.max) throw new Error(`${name}: limites inválidos`);
      if (!Number.isFinite(d.default) || d.default < d.min || d.default > d.max) throw new Error(`${name}: padrão fora dos limites`);
      if (d.randMin !== undefined && (d.randMin < d.min || d.randMax > d.max || d.randMin >= d.randMax)) {
        throw new Error(`${name}: faixa de sorteio fora dos limites`);
      }
    }
    if (d.type === 'enum') {
      if (!Array.isArray(d.options) || !d.options.length) throw new Error(`${name}: enum sem opções`);
      if (!d.options.some((o) => o.value === d.default)) throw new Error(`${name}: padrão não está nas opções`);
    }
    if (d.live && d.type !== 'num' && d.type !== 'int') throw new Error(`${name}: só número pode ser vivo`);
    return d;
  }

  function step(d) { return d.step || (d.type === 'int' ? 1 : (d.max - d.min) / 100); }

  function clamp(d, v) {
    if (d.type !== 'num' && d.type !== 'int') return v;
    let x = Math.min(d.max, Math.max(d.min, v));
    if (d.type === 'int') x = Math.round(x);
    return x;
  }

  // Arredonda ao passo da declaração e aplica os limites.
  function snap(d, v) {
    const st = step(d);
    const x = +(Math.round((v - d.min) / st) * st + d.min).toFixed(6);
    return clamp(d, x);
  }

  // Coage um valor qualquer para a declaração. Devolve { value, changed }.
  // `changed` = o valor precisou ser corrigido (fora do limite, tipo errado → padrão).
  function coerce(d, v) {
    const def = d.default;
    switch (d.type) {
      case 'num': case 'int': {
        if (S.live && S.live.isMotion(v)) {
          try { return { value: S.live.validate(v, d), changed: false }; }
          catch (e) { return { value: def, changed: true }; }
        }
        if (typeof v !== 'number' || !Number.isFinite(v)) return { value: def, changed: v !== undefined };
        const x = clamp(d, v);
        return { value: x, changed: x !== v };
      }
      case 'bool': return typeof v === 'boolean' ? { value: v, changed: false } : { value: def, changed: v !== undefined };
      case 'enum': return d.options.some((o) => o.value === v) ? { value: v, changed: false } : { value: def, changed: v !== undefined };
      case 'color': {
        if (v === null && d.nullable) return { value: null, changed: false };
        if (typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v)) return { value: v.toLowerCase(), changed: false };
        return { value: def, changed: v !== undefined };
      }
      case 'text': {
        if (typeof v !== 'string') return { value: def, changed: v !== undefined };
        const max = d.maxLength || 200;
        return v.length > max ? { value: v.slice(0, max), changed: true } : { value: v, changed: false };
      }
      case 'file': return (v === null || typeof v === 'string') ? { value: v, changed: false } : { value: null, changed: true };
    }
    return { value: def, changed: true };
  }

  // ---- caminhos ----
  function split(path) { return Array.isArray(path) ? path : String(path).split('.'); }

  function get(obj, path) {
    let o = obj;
    for (const k of split(path)) { if (o === null || o === undefined) return undefined; o = o[k]; }
    return o;
  }

  // Cópia rasa ao longo do caminho (o resto é compartilhado). Nunca altera `obj`.
  function setIn(obj, path, value) {
    const keys = split(path);
    function rec(o, i) {
      const k = keys[i];
      const isArr = Array.isArray(o);
      const copy = isArr ? o.slice() : Object.assign({}, o);
      if (i === keys.length - 1) copy[k] = value;
      else {
        const child = o && o[k] !== undefined && o[k] !== null ? o[k] : (/^\d+$/.test(keys[i + 1]) ? [] : {});
        copy[k] = rec(child, i + 1);
      }
      return copy;
    }
    return rec(obj || {}, 0);
  }

  function deepFreeze(o) {
    if (o && typeof o === 'object' && !Object.isFrozen(o)) {
      Object.freeze(o);
      for (const k of Object.keys(o)) deepFreeze(o[k]);
    }
    return o;
  }

  // Formata um número para a interface: vírgula decimal, casas pelo passo (doc 07).
  function format(d, v) {
    if (typeof v !== 'number') return String(v);
    const st = step(d);
    const dec = d.type === 'int' ? 0 : Math.max(0, Math.min(4, Math.ceil(-Math.log10(st) - 1e-9)));
    return v.toFixed(dec).replace('.', ',').replace(/^-0(,0+)?$/, '0$1');
  }

  // Lê o que a pessoa digitou (aceita vírgula ou ponto). NaN se não for número.
  function parse(text) {
    const s = String(text).trim().replace(/\s/g, '').replace(',', '.');
    if (!/^[-+]?(\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
    return parseFloat(s);
  }

  S.params = { TYPES, checkDecl, step, clamp, snap, coerce, get, setIn, deepFreeze, format, parse };
})(window.SINAL = window.SINAL || {});
