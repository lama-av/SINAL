// ui/controls.js — controles gerados a partir das declarações (doc 10 §3.2, doc 08 §4).
// Slider + campo: arrastar, clicar no trilho, digitar (vírgula ou ponto), Enter confirma, Esc volta, Shift enquanto
// arrasta = ajuste fino (1/10), setas/Home/End/PageUp/PageDown, roda do mouse só com o controle em foco, clique
// duplo no rótulo = padrão. Um gesto contínuo = uma ação de desfazer.
(function (S) {
  'use strict';
  const { h } = S.dom;
  const P = S.params;
  let uid = 0;

  const snap = P.snap;
  function blink(el) { el.classList.remove('pisca'); void el.offsetWidth; el.classList.add('pisca'); }

  // b = { decl, path, get(): valor do projeto, live(): valor do quadro, set(v, gesto), disabled(): motivo|null,
  //       display(): valor a mostrar quando desligado (opcional), onLabel(ev) (opcional, menu de movimento) }
  function slider(b) {
    const d = b.decl, id = 'c' + (++uid);
    const label = b.onLabel
      ? h('button.rotulo', { id: id + 'l', type: 'button', title: 'Movimento (M)' }, d.label)
      : h('span.rotulo', { id: id + 'l' }, d.label);
    const fill = h('div.cheio'), knob = h('div.alca');
    const track = h('div.slider', { role: 'slider', tabindex: 0, 'aria-labelledby': id + 'l',
      'aria-valuemin': d.min, 'aria-valuemax': d.max }, [fill, knob]);
    const field = h('input.campo', { type: 'text', inputmode: 'decimal', 'aria-labelledby': id + 'l', spellcheck: 'false', autocomplete: 'off' });
    const lock = b.lock ? h('button.trava', { type: 'button', 'aria-label': 'Travar ' + d.label + ' no Sortear', title: 'Travar no Sortear' }, [S.dom.icon('lock')]) : null;
    if (lock) lock.addEventListener('click', () => b.lock.toggle());
    const row = h('div.linha', { 'data-path': b.path }, [label, h('div.resto', null, [track, field].concat(lock ? [lock] : []))]);
    let dragging = false, startX = 0, startV = 0, editing = false, lastShown = null;

    const cur = () => { const v = b.get(); return typeof v === 'number' ? v : S.live.base(v); };
    const pct = (v) => ((v - d.min) / (d.max - d.min)) * 100;
    const isOff = () => !!(b.disabled && b.disabled());

    function valueAt(clientX, fine) {
      const r = track.getBoundingClientRect();
      if (fine) return snap(d, startV + ((clientX - startX) / r.width) * (d.max - d.min) / 10);
      return snap(d, d.min + ((clientX - r.left) / r.width) * (d.max - d.min));
    }
    track.addEventListener('pointerdown', (e) => {
      if (isOff() || e.button !== 0) return;
      e.preventDefault();
      track.focus();
      track.setPointerCapture(e.pointerId);
      dragging = true; startX = e.clientX; startV = cur();
      row.classList.add('ativo');
      b.set(e.shiftKey ? startV : valueAt(e.clientX, false), 'begin');
      if (!e.shiftKey) startV = cur();
    });
    track.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      if (e.shiftKey && !track._fine) { track._fine = true; startX = e.clientX; startV = cur(); }
      if (!e.shiftKey && track._fine) track._fine = false;
      b.set(valueAt(e.clientX, e.shiftKey));
    });
    const up = () => {
      if (!dragging) return;
      dragging = false; track._fine = false;
      row.classList.remove('ativo');
      b.set(cur(), 'end');
    };
    track.addEventListener('pointerup', up);
    track.addEventListener('pointercancel', up);
    track.addEventListener('lostpointercapture', up);
    track.addEventListener('keydown', (e) => {
      if (isOff()) return;
      const st = P.step(d) * (e.shiftKey ? 10 : 1);
      let v = null;
      switch (e.key) {
        case 'ArrowRight': case 'ArrowUp': v = cur() + st; break;
        case 'ArrowLeft': case 'ArrowDown': v = cur() - st; break;
        case 'PageUp': v = cur() + P.step(d) * 10; break;
        case 'PageDown': v = cur() - P.step(d) * 10; break;
        case 'Home': v = d.min; break;
        case 'End': v = d.max; break;
        default: return;
      }
      e.preventDefault();
      b.set(snap(d, v));
    });
    const wheel = (e) => {
      if (document.activeElement !== track && document.activeElement !== field) return;   // só com foco (decisão do chat)
      if (isOff()) return;
      e.preventDefault();
      b.set(snap(d, cur() + (e.deltaY < 0 ? 1 : -1) * P.step(d)));
    };
    track.addEventListener('wheel', wheel, { passive: false });
    field.addEventListener('wheel', wheel, { passive: false });

    function commitField() {
      const x = P.parse(field.value);
      if (Number.isNaN(x)) { blink(field); show(true); return; }
      const v = snap(d, x);
      if (v !== x) blink(field);
      b.set(v);
      show(true);
    }
    field.addEventListener('focus', () => { editing = true; field.select(); });
    field.addEventListener('blur', () => { if (editing) { editing = false; commitField(); } });
    field.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') { e.preventDefault(); commitField(); field.select(); }
      else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); show(true); field.select(); }
      else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault();
        b.set(snap(d, cur() + (e.key === 'ArrowUp' ? 1 : -1) * P.step(d) * (e.shiftKey ? 10 : 1)));
        show(true); field.select();
      }
    });
    label.addEventListener('dblclick', (e) => { e.preventDefault(); if (!isOff()) b.set(d.default); });
    if (b.onLabel) {
      let tm = 0;
      label.addEventListener('click', (e) => { clearTimeout(tm); if (e.detail > 1) return; tm = setTimeout(() => b.onLabel(label), 220); });
    }

    function show(force) {
      const off = isOff();
      const base = off && b.display ? b.display() : cur();
      const lv = b.live ? b.live() : base;
      const anim = typeof lv === 'number' ? lv : base;
      fill.style.width = pct(anim) + '%';
      knob.style.left = pct(anim) + '%';
      track.setAttribute('aria-valuenow', anim);
      track.setAttribute('aria-valuetext', P.format(d, anim));
      if (force || (!editing && base !== lastShown)) { field.value = P.format(d, base); lastShown = base; }
      field.disabled = off; track.setAttribute('aria-disabled', off ? 'true' : 'false');
      row.classList.toggle('desligado', off);
      row.title = off ? b.disabled() : '';
      const moving = S.live.isMotion(b.get());
      row.classList.toggle('vivo', moving);
      label.textContent = (moving ? '~ ' : '') + d.label;
      if (lock) { const on = b.lock.get(); lock.setAttribute('aria-pressed', on ? 'true' : 'false'); row.classList.toggle('travado', on); }
    }
    return { el: row, update: () => show(false), focus: () => track.focus(), label };
  }

  function toggle(b) {
    const d = b.decl, id = 'c' + (++uid);
    const label = h('span.rotulo', { id: id + 'l' }, d.label);
    const sw = h('button.chave', { type: 'button', role: 'switch', 'aria-labelledby': id + 'l' });
    const row = h('div.linha', { 'data-path': b.path }, [label, h('div.resto', null, [sw])]);
    const flip = () => { if (!(b.disabled && b.disabled())) b.set(!b.get()); };
    sw.addEventListener('click', flip);
    label.addEventListener('click', flip);
    function show() {
      sw.setAttribute('aria-checked', b.get() ? 'true' : 'false');
      const off = !!(b.disabled && b.disabled());
      sw.disabled = off; row.classList.toggle('desligado', off); row.title = off ? b.disabled() : '';
    }
    return { el: row, update: show };
  }

  function segmented(b) {
    const d = b.decl;
    const group = h('div.segmentos', { role: 'radiogroup', 'aria-label': d.label });
    const btns = d.options.map((o) => {
      const bt = h('button.btn', { type: 'button', role: 'radio', 'data-v': String(o.value) }, o.label);
      bt.addEventListener('click', () => b.set(o.value));
      bt.addEventListener('keydown', (e) => {
        const i = d.options.indexOf(o);
        const j = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? i + 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? i - 1 : null;
        if (j === null) return;
        e.preventDefault();
        const k = (j + d.options.length) % d.options.length;
        b.set(d.options[k].value); btns[k].focus();
      });
      return bt;
    });
    S.dom.append(group, btns);
    const kids = d.hideLabel ? [group] : [h('span.rotulo', null, d.label), h('div.resto', null, [group])];
    const row = h('div.linha', { 'data-path': b.path }, kids);
    function show() {
      const v = b.get();
      btns.forEach((bt, i) => {
        const on = d.options[i].value === v;
        bt.setAttribute('aria-checked', on ? 'true' : 'false');
        bt.tabIndex = on ? 0 : -1;
      });
    }
    return { el: row, update: show };
  }

  function select(b) {
    const d = b.decl, id = 'c' + (++uid);
    const label = h('label.rotulo', { for: id }, d.label);
    const sel = h('select.lista', { id });
    let groupEl = null, lastGroup = null;
    for (const o of d.options) {
      const opt = h('option', { value: String(o.value) }, o.label);
      if (o.group) {
        if (o.group !== lastGroup) { groupEl = h('optgroup', { label: o.group }); sel.appendChild(groupEl); lastGroup = o.group; }
        groupEl.appendChild(opt);
      } else { sel.appendChild(opt); lastGroup = null; }
    }
    sel.addEventListener('change', () => {
      const o = d.options.find((x) => String(x.value) === sel.value);
      if (o) b.set(o.value);
    });
    const row = h('div.linha', { 'data-path': b.path }, [label, h('div.resto', null, [sel])]);
    return { el: row, update: () => { if (sel.value !== String(b.get())) sel.value = String(b.get()); } };
  }

  function forDecl(b) {
    const d = b.decl;
    if (d.type === 'num' || d.type === 'int') return slider(b);
    if (d.type === 'bool') return toggle(b);
    if (d.type === 'enum') return d.ui === 'segmented' ? segmented(b) : select(b);
    return null;
  }

  S.controls = { slider, toggle, segmented, select, forDecl, snap };
})(window.SINAL = window.SINAL || {});
