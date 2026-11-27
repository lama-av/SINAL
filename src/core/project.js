// core/project.js — projeto do esquema 1 (doc 05 §b): padrão, declarações das seções e validação.
// As seções daqui + os parâmetros das entradas do registro geram os painéis da interface (ADR-003).
// Rótulos: doc 07. Salvar/abrir arquivo entra na 0.6; a validação já existe para o desfazer e os testes.
(function (S) {
  'use strict';
  const P = S.params;
  const SCHEMA = 1;

  const ASPECTS = [
    { value: 'source', label: 'Original' }, { value: '1:1', label: '1:1' }, { value: '4:5', label: '4:5' },
    { value: '4:3', label: '4:3' }, { value: '3:4', label: '3:4' }, { value: '16:9', label: '16:9' },
    { value: '9:16', label: '9:16' }, { value: 'A-land', label: 'A paisagem' }, { value: 'A-port', label: 'A retrato' },
    { value: 'SD-640', label: '4:3 SD (640×480)' }
  ];
  // Largura ÷ altura de cada proporção (A = √2).
  const RATIO = { '1:1': 1, '4:5': 0.8, '4:3': 4 / 3, '3:4': 0.75, '16:9': 16 / 9, '9:16': 9 / 16,
    'A-land': Math.SQRT2, 'A-port': 1 / Math.SQRT2, 'SD-640': 4 / 3 };

  // Seções fixas. `params` com `path` são parâmetros comuns; `ui` marca um componente especial da interface.
  // A ordem e os nomes seguem o doc 07; `open` = aberta na primeira vez (doc 10 §2).
  const swapOff = (p) => !p.modules.swap.on || p.modules.levels.length < 3;
  const SWAP_WHY = 'Ligue Troca aleatória e use 3 níveis ou mais';

  function buildSections() {
    const ditherOptions = S.registry.list('dither').map((e) => ({ value: e.id, label: e.label, group: e.group || '' }));
    const sec = [
      { id: 'source', label: 'Fonte', side: 'left', open: true, items: [{ ui: 'source' }] },
      { id: 'grid', label: 'Grade', side: 'left', items: [
        { path: 'frame.aspect', type: 'enum', label: 'Proporção', default: 'source', options: ASPECTS },
        { path: 'grid.cols', type: 'int', label: 'Colunas', min: 1, max: 400, step: 1, default: 120,
          live: true, rand: true, randMin: 24, randMax: 200 },
        { path: 'grid.auto', type: 'bool', label: 'Automático', default: true },
        { path: 'grid.rows', type: 'int', label: 'Linhas', min: 1, max: 400, step: 1, default: 150,
          disabledWhen: (p) => p.grid.auto, disabledWhy: 'Desligue Automático para escolher as linhas' },
        { path: 'grid.kind', type: 'enum', label: 'Tipo de grade', hideLabel: true, ui: 'segmented', default: 'square',
          options: [{ value: 'square', label: 'Regular' }, { value: 'hex', label: 'Hexagonal' }] },
        { path: 'grid.scatter', type: 'num', label: 'Dispersão', min: 0, max: 1, step: 0.01, default: 0,
          live: true, rand: true, randMin: 0, randMax: 0.4 }
      ] },
      { id: 'image', label: 'Imagem', side: 'left', items: [
        { path: 'image.brightness', type: 'num', label: 'Brilho', min: -1, max: 1, step: 0.01, default: 0,
          live: true, rand: true, randMin: -0.3, randMax: 0.3 },
        { path: 'image.contrast', type: 'num', label: 'Contraste', min: -1, max: 1, step: 0.01, default: 0,
          live: true, rand: true, randMin: -0.3, randMax: 0.6 },
        { path: 'image.gamma', type: 'num', label: 'Gama', min: 0.1, max: 5, step: 0.01, default: 1,
          live: true, rand: true, randMin: 0.5, randMax: 2 },
        { path: 'image.bias', type: 'num', label: 'Viés', min: -0.5, max: 0.5, step: 0.01, default: 0,
          live: true, rand: true, randMin: -0.2, randMax: 0.2 },
        { path: 'image.invert', type: 'bool', label: 'Inverter', default: false }
      ] },
      { id: 'dither', label: 'Dithering', side: 'left', open: true, items: [
        { path: 'dither.algo', type: 'enum', label: 'Método', default: 'threshold', ui: 'select',
          options: ditherOptions.length ? ditherOptions : [{ value: 'threshold', label: 'Limiar' }],
          // trocar de método traz os padrões dos parâmetros do novo (mantém os de mesmo nome)
          onChange: (p) => {
            const e = S.registry.get('dither', p.dither.algo);
            const prev = p.dither.params || {};
            const next = S.registry.defaults(e);
            for (const k of Object.keys(next)) if (prev[k] !== undefined) next[k] = prev[k];
            return P.setIn(p, 'dither.params', next);
          } },
        { ui: 'stageParams', kind: 'dither' },
        { path: 'signal.value', type: 'int', label: 'Sinal', min: 0, max: 100, step: 1, default: 100, live: true,
          rand: true, randMin: 20, randMax: 100 },
        { path: 'signal.floor', type: 'num', label: 'Piso', min: 0, max: 1, step: 0.01, default: 0.5, live: true,
          rand: true, randMin: 0.2, randMax: 0.8 },
        { path: 'signal.keepEdge', type: 'bool', label: 'Prender contorno', default: true },
        { path: 'signal.edgeWidth', type: 'int', label: 'Borda', min: 1, max: 3, step: 1, default: 1,
          disabledWhen: (p) => !p.signal.keepEdge, disabledWhy: 'Ligue Prender contorno para escolher a borda' }
      ].concat(S.project && S.project.extraItems ? S.project.extraItems('dither') : []) },
      { id: 'modules', label: 'Módulos e tons', side: 'right', items: [
        { ui: 'levels' },
        { path: 'modules.size', type: 'num', label: 'Tamanho', min: 0.05, max: 2, step: 0.01, default: 1, live: true,
          rand: true, randMin: 0.5, randMax: 1.2 },
        { path: 'modules.spacing', type: 'num', label: 'Espaçamento', min: 0, max: 0.9, step: 0.01, default: 0, live: true,
          rand: true, randMin: 0, randMax: 0.4 },
        { path: 'modules.overlap', type: 'num', label: 'Sobreposição', min: 0, max: 1, step: 0.01, default: 0, live: true,
          rand: true, randMin: 0, randMax: 0.5 },
        { path: 'modules.overlapX', type: 'num', label: 'Horizontal', min: -0.9, max: 1, step: 0.01, default: 0, live: true,
          rand: true, randMin: -0.3, randMax: 0.5 },
        { path: 'modules.overlapY', type: 'num', label: 'Vertical', min: -0.9, max: 1, step: 0.01, default: 0, live: true,
          rand: true, randMin: -0.3, randMax: 0.5 },
        { path: 'modules.scaleMin', type: 'num', label: 'Escala mínima', min: 0, max: 4, step: 0.01, default: 1, live: true,
          rand: true, randMin: 0, randMax: 1 },
        { path: 'modules.scaleMax', type: 'num', label: 'Escala máxima', min: 0, max: 4, step: 0.01, default: 1, live: true,
          rand: true, randMin: 0.5, randMax: 2 },
        { path: 'modules.merge.on', type: 'bool', label: 'Fundir áreas fortes', default: false },
        { path: 'modules.merge.block', type: 'enum', label: 'Bloco', ui: 'segmented', default: 2,
          options: [{ value: 2, label: '2×2' }, { value: 3, label: '3×3' }, { value: 4, label: '4×4' }] },
        { path: 'modules.merge.threshold', type: 'num', label: 'Limite', min: 0, max: 1, step: 0.01, default: 0.9,
          live: true, rand: true, randMin: 0.6, randMax: 1, disabledWhen: (p) => !p.modules.merge.on,
          disabledWhy: 'Ligue Fundir áreas fortes' },
        { path: 'modules.swap.on', type: 'bool', label: 'Troca aleatória', default: false },
        { path: 'modules.swap.amount', type: 'num', label: 'Quantidade', min: 0, max: 1, step: 0.01, default: 0.1,
          live: true, rand: true, randMin: 0, randMax: 0.5, disabledWhen: swapOff, disabledWhy: SWAP_WHY },
        { path: 'modules.swap.reach', type: 'int', label: 'Alcance', min: 1, max: 15, step: 1, default: 1,
          rand: true, randMin: 1, randMax: 3, disabledWhen: swapOff, disabledWhy: SWAP_WHY },
        { path: 'modules.swap.hold', type: 'num', label: 'Espera', min: 0.05, max: 10, step: 0.05, default: 0.5,
          disabledWhen: (p) => swapOff(p) || p.modules.swap.trigger !== 'time', disabledWhy: 'Só com a troca Por tempo' },
        { path: 'modules.swap.trigger', type: 'enum', label: 'Trocar', ui: 'segmented', default: 'time',
          options: [{ value: 'time', label: 'Por tempo' }, { value: 'manual', label: 'Manual' }] },
        { ui: 'swapNow' }
      ].concat(S.project && S.project.extraItems ? S.project.extraItems('modules') : []) },
      { id: 'motion', label: 'Movimento', side: 'right', items: [
        { path: 'seed', type: 'int', label: 'Semente', min: 0, max: 99999, step: 1, default: 1987 },
        { ui: 'mutate' }
      ] },
      { id: 'export', label: 'Exportar', side: 'right', open: true, items: [{ ui: 'export' }] }
    ];
    // Pedidos seguintes acrescentam seções (Módulos e tons, Movimento) por `extraSections`.
    const extra = S.project && S.project.extraSections ? S.project.extraSections() : [];
    for (const e of extra) {
      const at = e.before ? sec.findIndex((s) => s.id === e.before) : sec.length;
      sec.splice(at < 0 ? sec.length : at, 0, e.section);
    }
    return sec;
  }

  let cache = null, cacheKey = '';
  function sections() {
    const key = S.registry.KINDS.map((k) => S.registry.list(k).length).join(',') + '|' + extensions.length;
    if (!cache || key !== cacheKey) { cache = buildSections(); cacheKey = key; }
    return cache;
  }

  // Extensões: pedidos seguintes registram itens/seções aqui sem editar buildSections.
  const extensions = [];
  function extend(ext) { extensions.push(ext); cache = null; }
  function extraItems(sectionId) {
    return extensions.filter((e) => e.items && e.section === sectionId).flatMap((e) => e.items);
  }
  function extraSections() { return extensions.filter((e) => e.newSection).map((e) => ({ before: e.before, section: e.newSection })); }

  function sectionParams() {
    const out = [];
    for (const s of sections()) for (const it of s.items) if (it.path) out.push(it);
    return out;
  }

  // Parâmetros extras que não aparecem em nenhuma seção, mas existem no projeto (ex.: tamanho de exportação).
  const HIDDEN = [
    { path: 'frame.exportSize', type: 'int', label: 'Tamanho', min: 256, max: 4096, step: 1, default: 1080 },
    { path: 'modules.swap.count', type: 'int', label: 'Trocas', min: 0, max: 1000000000, step: 1, default: 0 }
  ];

  function levelDefault(module) { return { module: module || 'square', params: {}, color: null, original: false }; }

  function defaults() {
    const p = {
      schema: SCHEMA,
      app: 'SINAL ' + S.config.VERSION,
      seed: 1987,
      frame: { aspect: 'source', exportSize: 1080 },
      source: { type: 'demo', media: null, name: '', params: {} },
      grid: { cols: 120, rows: 150, auto: true, kind: 'square', scatter: 0 },
      image: { brightness: 0, contrast: 0, gamma: 1, bias: 0, invert: false },
      signal: { value: 100, floor: 0.5, keepEdge: true, edgeWidth: 1 },
      dither: { algo: 'threshold', params: {} },
      modules: {
        size: 1, spacing: 0, overlap: 0, overlapX: 0, overlapY: 0, scaleMin: 1, scaleMax: 1,
        levels: [levelDefault('none'), levelDefault('square')],
        merge: { on: false, threshold: 0.9, block: 2 },
        swap: { on: false, amount: 0.1, reach: 1, hold: 0.5, trigger: 'time', count: 0 }
      },
      ink: { base: 'screen', oneInk: true, ink: '#ffffff', background: '#000000' },
      ui: { open: {}, exportCustom: false, locks: {} }
    };
    for (const s of sections()) if (s.open) p.ui.open[s.id] = true;
    const d = S.registry.get('dither', p.dither.algo);
    p.dither.params = S.registry.defaults(d);
    for (const ext of extensions) if (ext.defaults) ext.defaults(p);
    return p;
  }

  // Declaração do parâmetro num caminho (para limites, Sortear e resolve).
  function declAt(path, project) {
    const keys = path.split('.');
    for (const d of sectionParams()) if (d.path === path) return d;
    for (const d of HIDDEN) if (d.path === path) return d;
    for (const ext of extensions) if (ext.decls) for (const d of ext.decls) if (d.path === path) return d;
    if (keys[0] === 'dither' && keys[1] === 'params' && project) {
      const e = S.registry.get('dither', project.dither.algo);
      return e && e.params.find((p) => p.id === keys[2]);
    }
    if (keys[0] === 'source' && keys[1] === 'params' && project) {
      const e = S.registry.get('source', project.source.type);
      return e && e.params.find((p) => p.id === keys[2]);
    }
    if (keys[0] === 'modules' && keys[1] === 'levels' && keys[3] === 'params' && project) {
      const lv = project.modules.levels[+keys[2]];
      const e = lv && S.registry.get('module', lv.module);
      return e && e.params.find((p) => p.id === keys[4]);
    }
    return undefined;
  }

  // Lista de todos os parâmetros do projeto atual com caminho e declaração (para Sortear e timeline).
  function allParams(project) {
    const out = [];
    for (const d of sectionParams()) out.push({ path: d.path, decl: d });
    for (const ext of extensions) if (ext.decls) for (const d of ext.decls) out.push({ path: d.path, decl: d });
    const dith = S.registry.get('dither', project.dither.algo);
    if (dith) for (const d of dith.params) out.push({ path: 'dither.params.' + d.id, decl: d });
    const src = S.registry.get('source', project.source.type);
    if (src) for (const d of src.params) out.push({ path: 'source.params.' + d.id, decl: d });
    project.modules.levels.forEach((lv, i) => {
      const m = S.registry.get('module', lv.module);
      if (m) for (const d of m.params) out.push({ path: `modules.levels.${i}.params.${d.id}`, decl: d });
    });
    return out;
  }

  function projectError(code, msg) { const e = new Error(msg); e.code = code; return e; }

  // Valida um objeto qualquer como projeto. Devolve { project, warnings } ou lança erro com `code`:
  // 'not-project' (não é do SINAL) · 'newer' (esquema mais novo). Valores fora do limite são corrigidos (warnings).
  function validate(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input) || input.schema === undefined) {
      throw projectError('not-project', 'Não deu para abrir. Este arquivo não é um projeto do SINAL. O projeto atual continua aqui.');
    }
    if (typeof input.schema !== 'number' || input.schema > SCHEMA) {
      throw projectError('newer', 'Este projeto foi salvo numa versão mais nova do SINAL. Atualize a página e tente de novo.');
    }
    const warnings = [];
    let p = defaults();
    const take = (path, decl) => {
      const v = P.get(input, path);
      if (v === undefined) return;
      const r = P.coerce(decl, v);
      if (r.changed) warnings.push(path);
      p = P.setIn(p, path, r.value);
    };
    for (const d of sectionParams()) take(d.path, d);
    for (const d of HIDDEN) take(d.path, d);
    for (const ext of extensions) if (ext.decls) for (const d of ext.decls) take(d.path, d);

    // Estágios: o id precisa existir no registro; parâmetros pela declaração da entrada.
    const stage = (kind, path) => {
      const e = S.registry.get(kind, p[path].type || p[path].algo);
      if (!e) return;
      const given = (input[path] && input[path].params) || {};
      const out = S.registry.defaults(e);
      for (const d of e.params) {
        if (given[d.id] === undefined) continue;
        const r = P.coerce(d, given[d.id]);
        if (r.changed) warnings.push(`${path}.params.${d.id}`);
        out[d.id] = r.value;
      }
      p = P.setIn(p, path + '.params', out);
    };
    if (input.source && typeof input.source === 'object') {
      const t = input.source.type;
      if (S.registry.get('source', t)) p = P.setIn(p, 'source.type', t);
      else if (t !== undefined && S.registry.list('source').length) warnings.push('source.type');
      if (typeof input.source.media === 'string' || input.source.media === null) p = P.setIn(p, 'source.media', input.source.media);
      if (typeof input.source.name === 'string') p = P.setIn(p, 'source.name', input.source.name.slice(0, 200));
    }
    stage('source', 'source');
    stage('dither', 'dither');

    // Níveis de tom (2–16).
    const lv = input.modules && input.modules.levels;
    if (lv !== undefined) {
      if (!Array.isArray(lv)) warnings.push('modules.levels');
      else {
        const list = lv.slice(0, S.config.MAX_LEVELS).map((l, i) => {
          const o = levelDefault(i === 0 ? 'none' : 'square');
          if (!l || typeof l !== 'object') { warnings.push(`modules.levels.${i}`); return o; }
          const known = l.module === 'none' || S.registry.get('module', l.module) || /^upload:[a-z0-9-]+$/.test(String(l.module));
          if (known || (typeof l.module === 'string' && !S.registry.list('module').length)) o.module = l.module;
          else warnings.push(`modules.levels.${i}.module`);
          const e = S.registry.get('module', o.module);
          o.params = S.registry.defaults(e);
          if (e && l.params) for (const d of e.params) if (l.params[d.id] !== undefined) o.params[d.id] = P.coerce(d, l.params[d.id]).value;
          const c = P.coerce({ path: 'c', type: 'color', label: 'Cor', default: null, nullable: true }, l.color === undefined ? null : l.color);
          o.color = c.value;
          o.original = l.original === true;
          if (typeof l.asset === 'string') o.asset = l.asset;
          return o;
        });
        while (list.length < S.config.MIN_LEVELS) list.push(levelDefault('square'));
        if (lv.length > S.config.MAX_LEVELS) warnings.push('modules.levels');
        p = P.setIn(p, 'modules.levels', list);
      }
    }
    // Tinta (interface completa na 0.6).
    if (input.ink && typeof input.ink === 'object') {
      for (const k of ['ink', 'background']) {
        const v = input.ink[k];
        if (typeof v === 'string' && /^#[0-9a-fA-F]{6}$/.test(v)) p = P.setIn(p, 'ink.' + k, v.toLowerCase());
      }
      if (typeof input.ink.oneInk === 'boolean') p = P.setIn(p, 'ink.oneInk', input.ink.oneInk);
    }
    if (input.ui && input.ui.open && typeof input.ui.open === 'object') {
      const open = {};
      for (const k of Object.keys(input.ui.open)) if (input.ui.open[k] === true && /^[a-z]+$/.test(k)) open[k] = true;
      p = P.setIn(p, 'ui.open', open);
    }
    if (input.ui && input.ui.locks && typeof input.ui.locks === 'object') {
      const locks = {};
      for (const k of Object.keys(input.ui.locks)) if (input.ui.locks[k] === true && /^[a-zA-Z0-9.]{1,80}$/.test(k)) locks[k] = true;
      p = P.setIn(p, 'ui.locks', locks);
    }
    return { project: p, warnings };
  }

  // Proporção efetiva (largura ÷ altura) do quadro.
  function aspectRatio(project, sourceRatio) {
    const a = project.frame.aspect;
    if (a === 'source') return sourceRatio > 0 ? sourceRatio : 0.8;
    return RATIO[a] || 1;
  }

  // Colunas e linhas efetivas. `cols` já resolvido (pode estar em movimento).
  function gridSize(cols, rowsManual, auto, ratio) {
    const c = Math.max(1, Math.min(S.config.MAX_COLS, Math.round(cols)));
    const r = auto ? Math.round(c / ratio) : Math.round(rowsManual);
    return { cols: c, rows: Math.max(1, Math.min(S.config.MAX_ROWS, r)) };
  }

  S.project = { SCHEMA, ASPECTS, RATIO, sections, sectionParams, extend, extraItems, extraSections, defaults, declAt,
    allParams, validate, aspectRatio, gridSize, levelDefault, HIDDEN };
})(window.SINAL = window.SINAL || {});
