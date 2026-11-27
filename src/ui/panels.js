// ui/panels.js — seções recolhíveis geradas a partir das declarações (S.project.sections + registro).
// Componentes especiais (Fonte, Exportar, Níveis…) se registram em S.ui.components[nome] = (ctx) → { el, update }.
(function (S) {
  'use strict';
  const { h } = S.dom;
  const P = S.params;
  const app = () => S.app;

  // Liga um parâmetro do projeto a um controle.
  function bind(path, decl, extra) {
    const a = app();
    return Object.assign({
      decl, path,
      get: () => P.get(a.project, path),
      live: () => (a.frameState ? P.get(a.frameState, path) : undefined),
      set: (v, gesture) => a.dispatch({ type: 'set', path, value: v, gesture, label: decl.label }),
      disabled: decl.disabledWhen ? () => (decl.disabledWhen(a.project) ? decl.disabledWhy || 'Indisponível' : null) : null,
      onLabel: decl.live && S.ui.liveMenu ? (anchor) => S.ui.liveMenu.open(anchor, path, decl) : null,
      // cadeado: trava o parâmetro no Sortear (guardado no projeto, fora do desfazer)
      lock: decl.rand ? {
        get: () => !!(a.project.ui.locks && a.project.ui.locks[path]),
        toggle: () => a.dispatch({ type: 'apply', history: false, fn: (p) => {
          const locks = Object.assign({}, p.ui.locks || {});
          if (locks[path]) delete locks[path]; else locks[path] = true;
          return P.setIn(p, 'ui.locks', locks);
        } })
      } : null
    }, extra || {});
  }

  // Parâmetros de um estágio do registro (ex.: Serpentina do método atual). Recria quando o estágio muda.
  function stageParams(kind, basePath, idPath) {
    const box = h('div');
    let built = null, controls = [];
    function rebuild() {
      const id = P.get(app().project, idPath);
      if (id === built) return;
      built = id;
      S.dom.clear(box);
      const e = S.registry.get(kind, id);
      controls = (e ? e.params : []).map((d) => S.controls.forDecl(bind(basePath + '.' + d.id, d))).filter(Boolean);
      controls.forEach((c) => box.appendChild(c.el));
    }
    rebuild();
    return { el: box, update: () => { rebuild(); controls.forEach((c) => c.update()); }, controls: () => controls };
  }

  function buildItem(it) {
    if (it.path) {
      const extra = {};
      if (it.path === 'grid.rows') extra.display = () => { const s = app().pipeline && app().pipeline.lastSize; return s ? s.rows : 0; };
      return S.controls.forDecl(bind(it.path, it, extra));
    }
    if (it.ui === 'stageParams') return stageParams(it.kind, it.kind + '.params', it.kind + '.algo');
    const comp = S.ui.components[it.ui];
    return comp ? comp(it) : null;
  }

  function section(sec) {
    const id = 'sec-' + sec.id;
    const btn = h('button.secao-btn', { type: 'button', 'aria-expanded': 'false', 'aria-controls': id }, [
      h('span', null, sec.label), h('span.seta', { 'aria-hidden': 'true' }, '▾')]);
    const lines = h('div.linhas');
    const body = h('div.secao-corpo', { id, hidden: true }, [h('div', null, [lines])]);
    const el = h('section.secao', { 'data-secao': sec.id }, [h('h2', null, [btn]), body]);
    const items = sec.items.map(buildItem).filter(Boolean);
    items.forEach((c) => lines.appendChild(c.el));
    btn.addEventListener('click', () => {
      const open = !app().project.ui.open[sec.id];
      app().dispatch({ type: 'ui', path: 'ui.open.' + sec.id, value: open });
    });
    function update(all) {
      const open = !!app().project.ui.open[sec.id];
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open) body.removeAttribute('hidden'); else body.setAttribute('hidden', '');
      if (all || open) items.forEach((c) => c.update());
    }
    return { el, update, empty: items.length === 0, items };
  }

  // Monta as seções nas colunas. Devolve { update(all) }.
  function mount(left, right) {
    let built = [];
    function build() {
      S.dom.clear(left); S.dom.clear(right);
      built = S.project.sections().map((sec) => {
        const s = section(sec);
        if (!s.empty) (sec.side === 'right' ? right : left).appendChild(s.el);
        return s;
      });
    }
    build();
    let sig = S.project.sections();
    return {
      update(all) {
        if (S.project.sections() !== sig) { sig = S.project.sections(); build(); }
        built.forEach((s) => s.update(all));
      }
    };
  }

  S.ui = S.ui || {};
  S.ui.components = S.ui.components || {};
  S.ui.panels = { mount, bind, stageParams };
})(window.SINAL = window.SINAL || {});
