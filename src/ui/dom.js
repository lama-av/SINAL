// ui/dom.js — criar elementos sem nunca inserir texto como HTML (decisão 13): só textContent e atributos.
(function (S) {
  'use strict';
  const NS = 'http://www.w3.org/2000/svg';

  // h('button.btn.icone', { onclick, 'aria-label': '…' }, ['texto', outroNó])
  function h(sel, attrs, kids) {
    const [tag, ...cls] = sel.split('.');
    const el = document.createElement(tag || 'div');
    if (cls.length) el.className = cls.join(' ');
    if (attrs) for (const k of Object.keys(attrs)) {
      const v = attrs[k];
      if (v === undefined || v === null || v === false) continue;
      if (k.startsWith('on') && typeof v === 'function') el.addEventListener(k.slice(2), v);
      else if (k === 'text') el.textContent = v;
      else if (k === 'style' && typeof v === 'object') Object.assign(el.style, v);
      else el.setAttribute(k, v === true ? '' : String(v));
    }
    if (kids !== undefined) append(el, kids);
    return el;
  }

  function append(el, kids) {
    for (const k of [].concat(kids)) {
      if (k === null || k === undefined || k === false) continue;
      el.appendChild(typeof k === 'string' || typeof k === 'number' ? document.createTextNode(String(k)) : k);
    }
    return el;
  }

  function clear(el) { while (el.firstChild) el.removeChild(el.firstChild); return el; }

  // Ícones na grade 5×5 do logo (doc 08 §3): cada ícone é uma lista de células [x, y].
  const ICONS = {
    logo: [[0, 0, 5, 5]],
    undo: [[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2], [4, 2], [4, 3], [1, 4], [2, 4], [3, 4], [4, 4]],
    redo: [[3, 0], [1, 1], [2, 1], [3, 1], [4, 1], [0, 2], [3, 2], [0, 3], [0, 4], [1, 4], [2, 4], [3, 4]],
    theme: [[0, 0, 5, 1], [0, 1, 1, 4], [4, 1, 1, 4], [0, 4, 5, 1], [1, 1, 2, 3]],
    play: [[1, 0], [1, 1], [2, 1], [1, 2], [2, 2], [3, 2], [1, 3], [2, 3], [1, 4]],
    pause: [[1, 0, 1, 5], [3, 0, 1, 5]],
    lock: [[1, 0, 3, 1], [1, 1], [3, 1], [0, 2, 5, 3]],
    restart: [[0, 0, 1, 5], [4, 0], [3, 1], [4, 1], [2, 2], [3, 2], [4, 2], [3, 3], [4, 3], [4, 4]]
  };
  function icon(name) {
    const svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 5 5');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('shape-rendering', 'crispEdges');
    for (const c of ICONS[name] || []) {
      const r = document.createElementNS(NS, 'rect');
      r.setAttribute('x', c[0]); r.setAttribute('y', c[1]);
      r.setAttribute('width', c[2] || 1); r.setAttribute('height', c[3] || 1);
      r.setAttribute('fill', 'currentColor');
      svg.appendChild(r);
    }
    return svg;
  }

  const isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '');
  const mod = isMac ? 'Cmd' : 'Ctrl';

  S.dom = { h, append, clear, icon, isMac, mod };
})(window.SINAL = window.SINAL || {});
