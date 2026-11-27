// ui/movement.js — seção Movimento: Semente, Sortear (R), Sorteio anterior (Shift+R), Sorteio seguinte (doc 10 §3.5).
// Desfazer volta a última ação, seja qual for; anterior/seguinte passeiam pela galeria de sorteios (até 50), mesmo
// depois de outros ajustes. Leitura "Sorteio 12" no status por 2 s.
(function (S) {
  'use strict';
  const { h, mod } = S.dom;
  const G = S.mutate.gallery();
  let flash = '', flashT = 0;

  function show(text) {
    flash = text;
    clearTimeout(flashT);
    flashT = setTimeout(() => { flash = ''; if (S.ui.shellRef) S.ui.shellRef.updateStatus(true); }, 2000);
    if (S.ui.shellRef) S.ui.shellRef.updateStatus(true);
  }

  function apply(values, label) {
    S.app.dispatch({ type: 'apply', label, fn: (p) => S.mutate.apply(p, values) });
  }

  function roll() {
    const a = S.app;
    if (!G.items.length) G.push(S.mutate.snapshot(a.project));   // como estava antes do primeiro sorteio
    G.counter++;
    const r = S.mutate.roll(a.project, G.counter);
    apply(r.values, 'Sortear');
    G.push(S.mutate.snapshot(a.project));
    G.labels = G.labels || [];
    G.labels[G.index] = G.counter;
    show('Sorteio ' + G.counter);
  }
  function step(dir) {
    const v = dir < 0 ? G.prev() : G.next();
    if (!v) return false;
    apply(v, dir < 0 ? 'Sorteio anterior' : 'Sorteio seguinte');
    show(G.index === 0 ? 'Antes do primeiro sorteio' : 'Sorteio ' + ((G.labels && G.labels[G.index]) || G.index));
    return true;
  }

  S.ui.components.mutate = function () {
    const bR = h('button.btn.borda', { type: 'button', title: 'Sortear (R)' }, 'Sortear');
    const bP = h('button.btn.borda', { type: 'button', title: 'Sorteio anterior (Shift+R)' }, 'Sorteio anterior');
    const bN = h('button.btn.borda', { type: 'button' }, 'Sorteio seguinte');
    bR.addEventListener('click', roll);
    bP.addEventListener('click', () => step(-1));
    bN.addEventListener('click', () => step(1));
    const help = h('div.ajuda', null, 'Sorteia só os controles com cadeado aberto, dentro de faixas seguras.');
    const el = h('div', null, [h('div.botoes', null, [bR, bP, bN]), help]);
    return {
      el,
      update() { bP.disabled = G.index <= 0; bN.disabled = G.index >= G.items.length - 1; }
    };
  };

  S.ui.keys.add((e) => {
    if (!(e.key === 'r' || e.key === 'R') || e.ctrlKey || e.metaKey || e.altKey) return false;
    if (e.shiftKey) step(-1); else roll();
    return true;
  });

  S.ui.onMount = S.ui.onMount || [];
  S.ui.onMount.push(() => {
    const prev = S.ui.statusExtra;
    S.ui.statusExtra = () => [prev ? prev() : '', flash].filter(Boolean).join(' · ');
  });

  S.ui.mutate = { roll, step, gallery: G };
  void mod;
})(window.SINAL = window.SINAL || {});
