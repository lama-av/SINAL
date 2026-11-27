// io/png-export.js — PNG no tamanho final (1080, 2160, 3840 ou próprio até 4096 no lado maior), desenhado pela
// mesma lista de desenho da prévia, num canvas do tamanho final (nunca ampliado da prévia). doc 10 §3.9.
(function (S) {
  'use strict';
  let busy = null;

  function stamp() {
    const d = new Date(), p = (n) => String(n).padStart(2, '0');
    return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
  }

  function download(blob, name) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = name; a.style.display = 'none';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  // Desenha o quadro atual no tamanho pedido e devolve { blob, W, H } (ou null se cancelado).
  async function render(size, isCancelled) {
    const app = S.app;
    const p = S.params.setIn(app.project, 'frame.exportSize', size);
    const st = S.resolve.resolve(S.params.deepFreeze(p), app.clock.t);
    const cv = document.createElement('canvas');
    const r = app.pipeline.compute(st, {});
    const s = app.pipeline.lastSize;
    const W = s.exportW, H = s.exportH;
    cv.width = W; cv.height = H;
    app.pipeline.compose(st, r, cv.getContext('2d'), W, H);
    await new Promise((res) => setTimeout(res, 0));
    if (isCancelled && isCancelled()) return null;
    const blob = await new Promise((res) => cv.toBlob(res, 'image/png'));
    cv.width = 1; cv.height = 1;   // libera a memória do canvas grande
    if (!blob) throw new Error('sem memória');
    return { blob, W, H };
  }

  async function run(size) {
    const app = S.app;
    if (busy) return;
    size = Math.max(S.config.EXPORT_MIN, Math.min(S.config.EXPORT_MAX, Math.round(size || app.project.frame.exportSize)));
    const job = { cancelled: false };
    busy = job;
    let progress = null;
    const tm = setTimeout(() => {   // passou de 1 s: barra e Cancelar
      const s = app.pipeline.lastSize;
      progress = S.ui && S.ui.notice ? S.ui.notice({ text: `Exportando PNG ${s.exportW}×${s.exportH}…`, sticky: true, id: 'exportando',
        actions: [{ label: 'Cancelar', fn: () => { job.cancelled = true; } }] }) : null;
      app.emit('exporting', true);
    }, 1000);
    try {
      const r = await render(size, () => job.cancelled);
      if (!r || job.cancelled) { app.notice('Exportação cancelada'); return; }
      download(r.blob, `sinal-${stamp()}-${r.W}x${r.H}.png`);
      app.notice(`PNG exportado (${r.W}×${r.H})`, {
        actions: [{ label: `Exportar de novo (${S.dom ? S.dom.mod : 'Ctrl'}+E)`, fn: () => run(size) }]
      });
      S.pngExport.last = size;
    } catch (e) {
      app.notice('Não deu para exportar o PNG. O navegador ficou sem memória. Tente um tamanho menor.', { error: true });
    } finally {
      clearTimeout(tm);
      if (progress) progress.close();
      app.emit('exporting', false);
      busy = null;
    }
  }

  // Para a medida D5 (tests/navegador/bench.js): tempo de desenhar + codificar o PNG.
  async function measure(size) {
    const t0 = performance.now();
    const r = await render(size);
    const ms = performance.now() - t0;
    return { medida: `D5 PNG ${size} (desenho + codificação)`, ms: Math.round(ms), tamanho: r.W + 'x' + r.H, bytes: r.blob.size };
  }

  S.pngExport = { run, render, measure, last: null };
})(window.SINAL = window.SINAL || {});
