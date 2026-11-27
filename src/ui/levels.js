// ui/levels.js — Níveis de tom na seção Módulos e tons. Uma linha por nível: módulo (Quadrado · Ponto · Tríade RGB ·
// Varredura · Cruz · Glifo · Próprio), Caractere (no Glifo), Abrir módulo (no Próprio).
// O nível 0 é o mais escuro (apagado por padrão); o último é o mais claro.
(function (S) {
  'use strict';
  const { h } = S.dom;
  const P = S.params;

  function moduleOptions() {
    return [{ value: 'none', label: 'Nenhum' }].concat(S.registry.list('module').map((e) => ({ value: e.id, label: e.label })));
  }

  function pickFor(index) {
    const inp = h('input', { type: 'file', accept: 'image/svg+xml,.svg,image/png,image/webp', style: { display: 'none' } });
    inp.addEventListener('change', () => { if (inp.files && inp.files[0]) S.filesDom.open(inp.files[0], { to: 'level', index }); inp.remove(); });
    document.body.appendChild(inp);
    inp.click();
  }

  // Arquivo que chegou para um nível (arrastado na linha ou pelo botão): vira o módulo Próprio daquele nível.
  S.ui.levelAsset = function (index, mediaId, r) {
    const a = S.app;
    if (r.media.kind !== 'image') { a.notice('Use uma imagem (SVG, PNG ou WebP) como módulo.', { error: true }); return; }
    a.dispatch({ type: 'apply', label: 'Abrir módulo', fn: (p) => {
      const lv = Object.assign({}, p.modules.levels[index], { module: 'upload', asset: mediaId, params: {} });
      return P.setIn(p, 'modules.levels.' + index, lv);
    } });
  };

  function setModule(index, id) {
    const a = S.app;
    if (id === 'upload' && !a.project.modules.levels[index].asset) { pickFor(index); return; }
    a.dispatch({ type: 'apply', label: 'Módulo', fn: (p) => {
      const e = S.registry.get('module', id);
      const lv = Object.assign({}, p.modules.levels[index], { module: id, params: S.registry.defaults(e) });
      if (id !== 'upload') delete lv.asset;
      return P.setIn(p, 'modules.levels.' + index, lv);
    } });
  }

  function levelRow(i, extras) {
    const a = S.app;
    const id = 'nv' + i;
    const name = h('span.rotulo', { id }, 'Nível ' + i);
    const sel = h('select.lista', { 'aria-labelledby': id });
    for (const o of moduleOptions()) sel.appendChild(h('option', { value: o.value }, o.label));
    sel.addEventListener('change', () => setModule(i, sel.value));
    const ch = h('input.campo', { type: 'text', maxlength: 2, 'aria-label': 'Caractere do nível ' + i, spellcheck: 'false' });
    ch.addEventListener('change', () => {
      const v = Array.from(ch.value).slice(0, 2).join('') || '#';
      a.dispatch({ type: 'set', path: `modules.levels.${i}.params.char`, value: v, label: 'Caractere' });
    });
    const open = h('button.btn.borda', { type: 'button' }, 'Abrir módulo');
    open.addEventListener('click', () => pickFor(i));
    const row = h('div.linha.nivel', { 'data-nivel': i }, [name, h('div.resto', null, [sel, ch, open].concat(extras ? extras.controls(i) : []))]);
    function update() {
      const lv = a.project.modules.levels[i];
      if (!lv) return;
      if (sel.value !== lv.module) sel.value = lv.module;
      ch.hidden = lv.module !== 'glyph';
      if (!ch.hidden && document.activeElement !== ch) ch.value = (lv.params && lv.params.char) || '#';
      open.hidden = lv.module !== 'upload';
      if (extras) extras.update(i, row);
    }
    return { el: row, update };
  }

  S.ui.components.levels = function () {
    const a = S.app;
    const head = h('div');
    const list = h('div.niveis');
    const foot = h('div');
    const el = h('div', null, [head, list, foot]);
    const ext = S.ui.levelsExtra ? S.ui.levelsExtra({ head, foot }) : null;
    let rows = [], count = -1;
    function update() {
      const L = a.project.modules.levels.length;
      if (L !== count) {
        count = L;
        S.dom.clear(list);
        rows = [];
        for (let i = 0; i < L; i++) { const r = levelRow(i, ext); rows.push(r); list.appendChild(r.el); }
      }
      rows.forEach((r) => r.update());
      if (ext) ext.updateAll();
    }
    return { el, update };
  };
})(window.SINAL = window.SINAL || {});
