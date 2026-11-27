// #016 — parâmetro vivo (L16) e Sortear (L17).
export default function ({ test, assert, eq, near, S }) {
  const d = { path: 'signal.value', type: 'num', label: 'Sinal', min: 0, max: 100, step: 1, default: 100, live: true };
  const ev = (v, t) => S.live.evaluate(v, t, { seed: 7, path: 'signal.value', decl: d });
  test('L16 LFO nas 4 formas em t = 0, ¼, ½, ¾; ruído repetível; limite aplicado; pista dentro de campo', () => {
    const lfo = (shape) => ({ src: 'lfo', shape, center: 50, amp: 40, period: 4, unit: 's', phase: 0, smooth: 0 });
    const exp = { sine: [50, 90, 50, 10], tri: [50, 90, 50, 10], saw: [50, 70, 10, 30], square: [90, 90, 10, 10] };
    for (const [shape, vals] of Object.entries(exp)) [0, 1, 2, 3].forEach((q, i) => near(ev(lfo(shape), q), vals[i], 1e-6, `${shape} t=${q}`));
    near(ev(Object.assign(lfo('sine'), { unit: 'beat', period: 2 }), 0.25), 90, 1e-6, 'unidade beat a 120 BPM');
    eq(ev(Object.assign(lfo('sine'), { amp: 200 }), 1), 100, 'não respeitou o limite');
    const nz = { src: 'noise', center: 50, amp: 30, period: 1, seed: 3, smooth: 0.5 };
    eq(ev(nz, 2.37), ev(nz, 2.37));
    let varies = false; for (let t = 0; t < 5; t += 0.3) { const x = ev(nz, t); if (Math.abs(x - 50) > 3) varies = true; assert(x >= 20 && x <= 80); }
    assert(varies, 'ruído não varia');
    assert(S.live.evaluate(nz, 1.1, { seed: 8, path: 'signal.value', decl: d }) !== ev(nz, 1.1), 'semente não muda o ruído');
    const nested = { src: 'lfo', shape: 'sine', center: 50, period: 4, amp: { src: 'track', keys: [[0, 0], [4, 40]], mode: 'once' } };
    near(ev(nested, 1), 50 + 10 * 1, 1e-6, 'amplitude pela pista');
  });

  test('L17 Sortear: só rand:true, dentro de randMin/randMax, sem os travados; voltar restaura exatamente', () => {
    const P = S.params;
    let p = P.deepFreeze(S.project.defaults());
    p = P.deepFreeze(P.setIn(p, 'ui.locks', { 'image.gamma': true }));
    const before = S.mutate.snapshot(p);
    const list = S.mutate.candidates(p);
    assert(list.length > 5, 'poucos candidatos');
    assert(!list.some((x) => x.path === 'image.gamma'), 'sorteou um travado');
    assert(!list.some((x) => x.path === 'seed' || x.path === 'frame.exportSize'), 'sorteou algo sem rand');
    const g = S.mutate.gallery();
    g.push(before);
    for (let n = 1; n <= 3; n++) {
      const r = S.mutate.roll(p, n);
      for (const { path, decl } of list) {
        const v = r.values[path];
        assert(v >= decl.randMin - 1e-9 && v <= decl.randMax + 1e-9, `${path}=${v} fora da faixa`);
      }
      p = P.deepFreeze(S.mutate.apply(p, r.values));
      g.push(S.mutate.snapshot(p));
    }
    eq(JSON.stringify(S.mutate.roll(p, 2)), JSON.stringify(S.mutate.roll(p, 2)), 'sorteio não é determinístico');
    for (let k = 0; k < 3; k++) p = P.deepFreeze(S.mutate.apply(p, g.prev()));
    eq(JSON.stringify(S.mutate.snapshot(p)), JSON.stringify(before), 'voltar 3× não restaurou');
    // em movimento: sorteia o centro, não apaga o movimento
    let q = P.setIn(S.project.defaults(), 'image.contrast', { src: 'lfo', shape: 'sine', center: 0, amp: 0.2, period: 2 });
    q = S.mutate.apply(q, S.mutate.roll(q, 1).values);
    assert(S.live.isMotion(q.image.contrast), 'sorteio apagou o movimento');
  });
}
