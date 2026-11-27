// io/svg-sanitize.js — limpa um SVG enviado (decisão 13). Leitor próprio (sem DOM): passa pelo texto, mantém só
// elementos e atributos de desenho, joga fora o resto inteiro (script, foreignObject, image, animate, a, style…),
// tira eventos (on*), links externos, javascript:/data:, DOCTYPE/ENTITY, e limita a 20 mil elementos.
// Devolve um SVG novo, escrito do zero, com xmlns e largura/altura.
(function (S) {
  'use strict';
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const XLINK_NS = 'http://www.w3.org/1999/xlink';
  const KEEP = new Set(['svg', 'g', 'path', 'rect', 'circle', 'ellipse', 'line', 'polyline', 'polygon', 'defs',
    'lineargradient', 'radialgradient', 'stop', 'clippath', 'mask', 'pattern', 'use', 'symbol', 'title', 'desc', 'text', 'tspan']);
  const NAME_OK = /^[a-zA-Z_][-a-zA-Z0-9_.]*(:[a-zA-Z_][-a-zA-Z0-9_.]*)?$/;

  function err(code, msg) { const e = new Error(msg); e.code = code; return e; }

  function decode(s) {
    return s.replace(/&(#x[0-9a-fA-F]+|#[0-9]+|amp|lt|gt|quot|apos);/g, (m, g) => {
      if (g === 'amp') return '&'; if (g === 'lt') return '<'; if (g === 'gt') return '>';
      if (g === 'quot') return '"'; if (g === 'apos') return "'";
      const n = g[1] === 'x' ? parseInt(g.slice(2), 16) : parseInt(g.slice(1), 10);
      return n > 0 && n < 0x110000 ? String.fromCodePoint(n) : '';
    });
  }
  const escAttr = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const escText = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  function dangerous(v) {
    const t = v.replace(/[\s\u0000-\u001f]+/g, '').toLowerCase();
    return t.includes('javascript:') || t.includes('vbscript:') || t.includes('data:') || t.includes('expression(') || t.includes('@import');
  }
  // url(...) só pode apontar para dentro do próprio arquivo (#id).
  function externalUrl(v) {
    const re = /url\(\s*(['"]?)([^'")]*)\1\s*\)/gi;
    let m;
    while ((m = re.exec(v))) if (!m[2].trim().startsWith('#')) return true;
    return false;
  }

  function cleanAttrs(raw, el) {
    const out = [];
    const re = /([^\s=/>]+)(\s*=\s*("([^"]*)"|'([^']*)'|([^\s>]+)))?/g;
    let m;
    while ((m = re.exec(raw))) {
      const name = m[1];
      if (!NAME_OK.test(name)) continue;
      const lname = name.toLowerCase();
      const v = decode(m[4] !== undefined ? m[4] : m[5] !== undefined ? m[5] : m[6] !== undefined ? m[6] : '');
      if (lname.startsWith('on')) continue;                        // eventos
      if (lname === 'xmlns' || lname.startsWith('xmlns:')) continue; // reescrito no fim
      if (lname === 'href' || lname === 'xlink:href') {
        if (el !== 'use' || !v.trim().startsWith('#')) continue;   // só <use href="#id">
      } else if (lname.includes(':') && !lname.startsWith('xml:')) continue;   // outros namespaces fora
      if (dangerous(v) || externalUrl(v)) continue;
      if (lname === 'style' && /url\(|behavior|binding/i.test(v) && externalUrl(v)) continue;
      out.push([name, v]);
    }
    return out;
  }

  function sanitize(text, maxNodes) {
    maxNodes = maxNodes || S.config.SVG_MAX_NODES;
    const src = String(text);
    let i = 0, count = 0, out = '', rootSeen = false, rootClosed = false, usesXlink = false;
    const stack = [];   // { name, keep }
    let dropDepth = 0;  // > 0 = dentro de um elemento descartado
    const n = src.length;
    while (i < n) {
      const lt = src.indexOf('<', i);
      const textEnd = lt < 0 ? n : lt;
      if (textEnd > i) {
        if (!dropDepth && stack.length && !rootClosed) out += escText(decode(src.slice(i, textEnd)));
        i = textEnd;
        continue;
      }
      if (src.startsWith('<!--', i)) { const e = src.indexOf('-->', i + 4); i = e < 0 ? n : e + 3; continue; }
      if (src.startsWith('<![CDATA[', i)) {
        const e = src.indexOf(']]>', i + 9);
        const body = src.slice(i + 9, e < 0 ? n : e);
        if (!dropDepth && stack.length && !rootClosed) out += escText(body);
        i = e < 0 ? n : e + 3;
        continue;
      }
      if (src.startsWith('<!', i)) {   // DOCTYPE, ENTITY: fora, inclusive o bloco [ ... ]
        let j = i + 2, depth = 0;
        while (j < n && !(src[j] === '>' && depth === 0)) { if (src[j] === '[') depth++; else if (src[j] === ']') depth--; j++; }
        i = j + 1;
        continue;
      }
      if (src.startsWith('<?', i)) { const e = src.indexOf('?>', i + 2); i = e < 0 ? n : e + 2; continue; }
      // fim da tag, respeitando aspas
      let j = i + 1, q = null;
      while (j < n) { const ch = src[j]; if (q) { if (ch === q) q = null; } else if (ch === '"' || ch === "'") q = ch; else if (ch === '>') break; j++; }
      const tag = src.slice(i + 1, j);
      i = j + 1;
      if (tag[0] === '/') {
        const name = tag.slice(1).trim().toLowerCase();
        // fecha até achar o mesmo nome
        for (let k = stack.length - 1; k >= 0; k--) {
          if (stack[k].name === name) {
            while (stack.length > k) {
              const top = stack.pop();
              if (!top.keep) dropDepth--;
              else if (!dropDepth) out += '</' + top.out + '>';
            }
            break;
          }
        }
        if (!stack.length && rootSeen) rootClosed = true;
        continue;
      }
      const selfClose = /\/\s*$/.test(tag);
      const body = selfClose ? tag.replace(/\/\s*$/, '') : tag;
      const mName = body.match(/^\s*([^\s/>]+)/);
      if (!mName) continue;
      const rawName = mName[1];
      const name = rawName.toLowerCase().replace(/^svg:/, '');
      if (++count > maxNodes) throw err('svg-complex', 'complexo demais');
      if (rootClosed) continue;
      if (!rootSeen) {
        if (name !== 'svg') throw err('not-svg', 'não é SVG');
        rootSeen = true;
      }
      const keep = !dropDepth && KEEP.has(name) && NAME_OK.test(rawName.replace(/^svg:/, ''));
      if (keep) {
        const outName = rawName.replace(/^svg:/i, '');
        let attrs = cleanAttrs(body.slice(mName[0].length), name);
        if (attrs.some((a) => a[0].toLowerCase() === 'xlink:href')) usesXlink = true;
        if (stack.length === 0) attrs = rootAttrs(attrs);
        out += '<' + outName + attrs.map((a) => ` ${a[0]}="${escAttr(a[1])}"`).join('');
        if (selfClose) out += '/>';
        else { out += '>'; stack.push({ name, keep: true, out: outName }); }
      } else if (!selfClose) {
        stack.push({ name, keep: false });
        dropDepth++;
      }
    }
    if (!rootSeen) throw err('not-svg', 'não é SVG');
    while (stack.length) { const top = stack.pop(); if (top.keep && !dropDepth) out += '</' + top.out + '>'; else if (!top.keep) dropDepth--; }
    if (usesXlink) out = out.replace(/^<svg/i, `<svg xmlns:xlink="${XLINK_NS}"`);
    return out.replace(/^<svg/i, `<svg xmlns="${SVG_NS}"`);
  }

  // Raiz: garante largura/altura (do viewBox, se faltar), para o SVG ter tamanho ao virar imagem.
  function rootAttrs(attrs) {
    const get = (k) => { const a = attrs.find((x) => x[0].toLowerCase() === k); return a ? a[1] : null; };
    let w = get('width'), hh = get('height');
    const vb = get('viewBox') || get('viewbox');
    const nums = vb ? vb.trim().split(/[\s,]+/).map(Number) : null;
    const bad = (v) => !v || /%$/.test(v.trim());
    if (nums && nums.length === 4 && nums[2] > 0 && nums[3] > 0) {
      if (bad(w) && bad(hh)) { w = String(nums[2]); hh = String(nums[3]); }
      else if (bad(w)) w = String(parseFloat(hh) * nums[2] / nums[3]);
      else if (bad(hh)) hh = String(parseFloat(w) * nums[3] / nums[2]);
    }
    const rest = attrs.filter((x) => !['width', 'height'].includes(x[0].toLowerCase()));
    if (w) rest.push(['width', w]);
    if (hh) rest.push(['height', hh]);
    return rest;
  }

  S.svgSanitize = { sanitize };
})(window.SINAL = window.SINAL || {});
