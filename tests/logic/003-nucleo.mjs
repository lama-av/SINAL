// #003 — núcleo: registro, parâmetros, resolve, projeto, histórico (L5, L6, L7, L25) e parâmetro vivo (formato).
export default function ({ test, assert, eq, near, throws, S }) {
  test('L5 registro recusa id repetido, tipo desconhecido e parâmetro sem limites; lista em ordem estável', () => {
    const base = { kind: 'transition', label: 'Teste' };
    S.registry.add(Object.assign({ id: 'teste-a' }, base));
    S.registry.add(Object.assign({ id: 'teste-b' }, base));
    throws(() => S.registry.add(Object.assign({ id: 'teste-a' }, base)), 'aceitou id repetido');
    throws(() => S.registry.add({ kind: 'efeito', id: 'x', label: 'X' }), 'aceitou tipo desconhecido');
    throws(() => S.registry.add(Object.assign({ id: 'teste-c', params: [{ id: 'q', type: 'num', label: 'Q', default: 0 }] }, base)),
      'aceitou número sem limites');
    throws(() => S.registry.add(Object.assign({ id: 'Teste D' }, base)), 'aceitou id com espaço');
    throws(() => S.registry.add({ kind: 'transition', id: 'teste-e' }), 'aceitou sem rótulo');
    const ids = S.registry.list('transition').map((e) => e.id).filter((i) => i.startsWith('teste-'));
    eq(ids.join(','), 'teste-a,teste-b');
  });

  test('L6 parâmetros: clamp, tipos, caminhos; valor fora do limite volta ao mais próximo', () => {
    const d = { path: 'x', type: 'num', label: 'X', min: 0, max: 10, step: 0.1, default: 5 };
    eq(S.params.coerce(d, 12).value, 10);
    eq(S.params.coerce(d, -3).value, 0);
    eq(S.params.coerce(d, 12).changed, true);
    eq(S.params.coerce(d, 'oi').value, 5);
    eq(S.params.coerce({ path: 'i', type: 'int', label: 'I', min: 1, max: 400, default: 120 }, 3.6).value, 4);
    eq(S.params.coerce({ path: 'b', type: 'bool', label: 'B', default: false }, 1).value, false);
    eq(S.params.coerce({ path: 'c', type: 'color', label: 'C', default: '#000000' }, '#ABCDEF').value, '#abcdef');
    eq(S.params.coerce({ path: 'c', type: 'color', label: 'C', default: '#000000' }, 'red').value, '#000000');
    const o = { a: { b: { c: 1 } }, z: [1, 2] };
    const n = S.params.setIn(o, 'a.b.c', 2);
    eq(o.a.b.c, 1, 'setIn alterou o original'); eq(n.a.b.c, 2); assert(n.z === o.z, 'não compartilhou o resto');
    eq(S.params.get(n, 'z.1'), 2);
    eq(S.params.parse('0,5'), 0.5); eq(S.params.parse('1.25'), 1.25); assert(Number.isNaN(S.params.parse('abc')));
    eq(S.params.format(d, 0.5), '0,5');
  });

  test('L7 resolve não altera o projeto e é estável no mesmo t', () => {
    const p = S.params.deepFreeze(S.project.defaults());
    const before = JSON.stringify(p);
    const a = S.resolve.resolve(p, 1.5), b = S.resolve.resolve(p, 1.5);
    eq(JSON.stringify(p), before, 'projeto mudou');
    eq(JSON.stringify(a), JSON.stringify(b));
    assert(Object.isFrozen(a) && Object.isFrozen(a.grid), 'estado não está congelado');
    // com um parâmetro em movimento (avaliado como repouso nesta versão)
    const m = S.params.deepFreeze(S.params.setIn(p, 'image.contrast', { src: 'lfo', shape: 'sine', center: 0.2, amp: 0.1, period: 2 }));
    const s = S.resolve.resolve(m, 0.7);
    eq(typeof s.image.contrast, 'number');
    assert(S.live.isMotion(m.image.contrast), 'projeto perdeu o movimento');
  });

  test('Parâmetro vivo: validador aceita os formatos do doc 05 e recusa os errados', () => {
    const d = { path: 'signal.value', type: 'num', label: 'Sinal', min: 0, max: 100, default: 100, live: true };
    const ok = [
      { src: 'lfo', shape: 'tri', center: 50, amp: 50, period: 2, unit: 'beat', phase: 0.25, smooth: 0 },
      { src: 'noise', center: 50, amp: 30, period: 1.5, seed: 3, smooth: 0.5 },
      { src: 'ramp', from: 0, to: 100, dur: 2, delay: 0, ease: 'cubicInOut', mode: 'pingpong' },
      { src: 'seq', values: [0, 100, 40], step: 1, unit: 'beat', ease: 'none' },
      { src: 'track', keys: [[0, 0], [1.2, 100, 'elastic'], [4, 100]], mode: 'loop' },
      { src: 'mod', base: 60, by: 'luma', amount: 40, smooth: 0.3 },
      { src: 'lfo', shape: 'sine', center: 50, period: 2, amp: { src: 'track', keys: [[0, 0], [4, 50]], mode: 'once' } }
    ];
    for (const v of ok) S.live.validate(v, d);
    throws(() => S.live.validate({ src: 'xyz' }, d), 'aceitou fonte desconhecida');
    throws(() => S.live.validate({ src: 'lfo', shape: 'sine', center: 0, amp: 1, period: { src: 'lfo', center: 1, amp: 1, period: 1 } }, d),
      'aceitou LFO dentro de LFO');
    throws(() => S.live.validate({ src: 'lfo', shape: 'sine', center: 0, period: 1,
      amp: { src: 'track', keys: [[0, { src: 'track', keys: [[0, 1]] }]] } }, d), 'aceitou dois níveis');
    throws(() => S.live.validate({ src: 'track', keys: [[2, 0], [1, 1]] }, d), 'aceitou chaves fora de ordem');
    eq(S.live.base({ src: 'lfo', shape: 'sine', center: 30, amp: 1, period: 1 }), 30);
    eq(S.live.setBase({ src: 'lfo', shape: 'sine', center: 30, amp: 1, period: 1 }, 70).center, 70);
  });

  test('Projeto: padrão é válido; erros com código; valores fora do limite corrigidos', () => {
    const p = S.project.defaults();
    const r = S.project.validate(JSON.parse(JSON.stringify(p)));
    eq(r.warnings.length, 0, 'padrão gerou avisos: ' + r.warnings.join(','));
    let code = '';
    try { S.project.validate({ foo: 1 }); } catch (e) { code = e.code; }
    eq(code, 'not-project');
    try { S.project.validate({ schema: 99 }); } catch (e) { code = e.code; }
    eq(code, 'newer');
    const bad = JSON.parse(JSON.stringify(p)); bad.grid.cols = 9999; bad.image.gamma = 'x';
    const r2 = S.project.validate(bad);
    eq(r2.project.grid.cols, 400); eq(r2.project.image.gamma, 1);
    assert(r2.warnings.includes('grid.cols') && r2.warnings.includes('image.gamma'), 'sem aviso');
  });

  test('L25 desfazer: gesto contínuo = 1 passo; limite de 100; refazer some depois de nova ação', () => {
    let dropped = 0;
    const h = S.history.create({ v: 0 }, { limit: 100, onDrop: (l) => { dropped += l.length; } });
    h.begin();
    for (let i = 1; i <= 20; i++) h.commit({ v: i }, 'arrastar');
    h.end('arrastar');
    eq(h.past.length, 1, 'gesto virou mais de um passo');
    eq(h.undo(), 'arrastar'); eq(h.present.v, 0);
    eq(h.redo(), 'arrastar'); eq(h.present.v, 20);
    h.undo();
    h.commit({ v: 99 }, 'outra');
    eq(h.canRedo(), false, 'refazer continuou depois de nova ação');
    for (let i = 0; i < 150; i++) h.commit({ v: 1000 + i }, 'x');
    eq(h.past.length, 100, 'limite');
    assert(dropped > 0, 'onDrop não foi chamado');
  });

  test('Relógio: tempo real pausa e retoma; passo fixo sem acúmulo de erro', () => {
    const c = S.clock.create();
    c.tick(0); c.tick(1000); near(c.t, 0.25, 1e-9, 'salto limitado a 0,25 s');
    c.tick(1100); near(c.t, 0.35, 1e-9);
    c.pause(); c.tick(2000); near(c.t, 0.35, 1e-9, 'andou pausado');
    c.startFixed(30);
    for (let i = 0; i < 10000; i++) c.step();
    eq(c.t, 10000 / 30, 'passo fixo acumulou erro');
  });
}
