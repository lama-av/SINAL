// ui/levels-extra.js — o resto dos Níveis de tom (#014, doc 10 §3.4): quantidade 2–16, cor própria ou a tinta,
// Cor original (módulo Próprio), Remover módulo, arrastar um arquivo direto na linha do nível, e restaurar os
// níveis padrão sem confirmação, com o aviso "Níveis padrão restaurados · Desfazer".
(function (S) {
  'use strict';
  const { h } = S.dom;
  const P = S.params;

  function resize(p, n) {
    const cur = p.modules.levels;
    n = Math.max(S.config.MIN_LEVELS, Math.min(S.config.MAX_LEVELS, Math.round(n)));
    if (n === cur.length) return p;
    const next = cur.slice(0, n);
    while (next.length < n) next.push(S.project.levelDefault(next.length ? next[next.length - 1].module === 'none' ? 'square' : next[next.length - 1].module : 'square'));
    return P.setIn(p, 'modules.levels', next);
  }

  S.ui.levelsExtra = function (slots) {
    const a = S.app;
    // quantidade de níveis
    const countDecl = { path: 'modules.levels.length', type: 'int', label: 'Níveis', min: 2, max: 16, step: 1, default: 2 };
    let gestureOn = false;
    const count = S.controls.slider({
      decl: countDecl, path: 'modules.levels.length',
      get: () => a.project.modules.levels.length,
      set: (v, g) => {
        if (g === 'begin') { a.dispatch({ type: 'begin' }); gestureOn = true; }
        a.dispatch({ type: 'apply', label: 'Níveis', fn: (p) => resize(p, v) });
        if (g === 'end' && gestureOn) { a.dispatch({ type: 'end', label: 'Níveis' }); gestureOn = false; }
      }
    });
    slots.head.appendChild(count.el);
    const restore = h('button.btn.borda', { type: 'button' }, 'Restaurar níveis padrão');
    restore.addEventListener('click', () => {
      a.dispatch({ type: 'apply', label: 'Restaurar níveis', fn: (p) => P.setIn(p, 'modules.levels', S.project.defaults().modules.levels) });
      a.notice('Níveis padrão restaurados', { actions: [{ label: 'Desfazer', fn: () => a.dispatch({ type: 'undo' }) }] });
    });
    slots.foot.appendChild(h('div.botoes', null, [restore]));

    const set = (i, patch, label) => a.dispatch({ type: 'apply', label, fn: (p) => P.setIn(p, 'modules.levels.' + i, Object.assign({}, p.modules.levels[i], patch)) });

    return {
      controls(i) {
        const color = h('input.cor', { type: 'color', 'aria-label': 'Cor do nível ' + i, title: 'Cor do nível' });
        color.addEventListener('input', () => set(i, { color: color.value.toLowerCase() }, 'Cor do nível'));
        const ink = h('button.btn.borda', { type: 'button', title: 'Usar a tinta' }, 'Tinta');
        ink.addEventListener('click', () => set(i, { color: null }, 'Cor do nível'));
        const orig = h('button.btn.borda', { type: 'button' }, 'Cor original');
        orig.addEventListener('click', () => set(i, { original: !a.project.modules.levels[i].original }, 'Cor original'));
        const rm = h('button.btn.borda', { type: 'button' }, 'Remover módulo');
        rm.addEventListener('click', () => a.dispatch({ type: 'apply', label: 'Remover módulo', fn: (p) => {
          const lv = Object.assign({}, p.modules.levels[i], { module: 'square', params: {}, original: false });
          delete lv.asset;
          return P.setIn(p, 'modules.levels.' + i, lv);
        } }));
        return [color, ink, orig, rm];
      },
      update(i, row) {
        const lv = a.project.modules.levels[i];
        if (!lv) return;
        const [, , , color, ink, orig, rm] = row.querySelector('.resto').children;
        const c = lv.color || a.project.ink.ink;
        if (color.value !== c) color.value = c;
        color.hidden = lv.module === 'none';
        ink.hidden = lv.module === 'none';
        ink.setAttribute('aria-pressed', lv.color ? 'false' : 'true');
        orig.hidden = lv.module !== 'upload';
        orig.setAttribute('aria-pressed', lv.original ? 'true' : 'false');
        rm.hidden = lv.module !== 'upload';
        if (!row._drop) {   // arrastar um arquivo direto na linha do nível
          row._drop = true;
          row.addEventListener('dragover', (e) => {
            if (!e.dataTransfer || !Array.from(e.dataTransfer.types || []).includes('Files')) return;
            e.preventDefault(); e.stopPropagation();
            row.classList.add('arrastando'); row.setAttribute('data-frase', 'Solte para usar no nível ' + i);
          });
          row.addEventListener('dragleave', () => row.classList.remove('arrastando'));
          row.addEventListener('drop', (e) => {
            e.preventDefault(); e.stopPropagation(); row.classList.remove('arrastando');
            const f = e.dataTransfer.files && e.dataTransfer.files[0];
            if (f) S.filesDom.open(f, { to: 'level', index: i });
          });
        }
      },
      updateAll() { count.update(); }
    };
  };
})(window.SINAL = window.SINAL || {});
