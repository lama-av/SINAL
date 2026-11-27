// Teste no navegador do #006 (M2, M3 e tipo errado), rodado pelo verificar.py:
//   python tests/navegador/verificar.py index.html --evalfile tests/navegador/abrir-arquivos.js
// Gera os arquivos na própria página (canvas → PNG; canvas gravado → WebM) e abre pelo mesmo caminho do arrastar.
(async function () {
  const S = window.SINAL, a = S.app, out = {};
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const notices = [];
  a.subscribe((t, d) => { if (t === 'notice') notices.push(d.text); });

  // 1. PNG 300×100 (proporção 3:1)
  const c = document.createElement('canvas'); c.width = 300; c.height = 100;
  const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, 300, 100); g.fillStyle = '#fff'; g.fillRect(50, 20, 200, 60);
  const png = await new Promise((r) => c.toBlob(r, 'image/png'));
  await S.filesDom.open(new File([png], 'faixa.png'));
  await wait(300);
  out.png = { fonte: a.project.source.type, nome: a.project.source.name, proporcao: a.project.frame.aspect,
    grade: a.pipeline.lastSize.cols + 'x' + a.pipeline.lastSize.rows, desfazer: a.history.past.length };

  // 2. Tipo errado: nada muda
  const before = a.project;
  await S.filesDom.open(new File([new Uint8Array([0x47, 0x49, 0x46, 0x38, 0x39, 0x61])], 'gato.gif'));
  out.tipoErrado = { mudou: a.project !== before, aviso: notices[notices.length - 1] };

  // 3. SVG com script: abre limpo
  const svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 10"><script>window.hackeado=1</script><rect width="20" height="10" fill="#fff" onload="window.hackeado=2"/></svg>';
  await S.filesDom.open(new File([svg], 'logo.svg', { type: 'image/svg+xml' }));
  await wait(300);
  const m = a.media.get(a.project.source.media);
  out.svg = { fonte: a.project.source.type, tamanho: m.w + 'x' + m.h, script: /script|onload/.test(m.svgText), hackeado: !!window.hackeado };

  // 4. Desfazer volta para o PNG; desfazer de novo, para a demo
  a.dispatch({ type: 'undo' }); const u1 = a.project.source.name;
  a.dispatch({ type: 'undo' }); const u2 = a.project.source.type;
  out.desfazer = [u1, u2];
  a.dispatch({ type: 'redo' }); a.dispatch({ type: 'redo' });

  // 5. Vídeo: grava 1 s de um canvas animado em WebM e abre
  if (window.MediaRecorder) {
    const vc = document.createElement('canvas'); vc.width = 160; vc.height = 90;
    const vg = vc.getContext('2d');
    const rec = new MediaRecorder(vc.captureStream(30), { mimeType: 'video/webm' });
    const chunks = []; rec.ondataavailable = (e) => chunks.push(e.data);
    rec.start();
    for (let i = 0; i < 30; i++) { vg.fillStyle = '#000'; vg.fillRect(0, 0, 160, 90); vg.fillStyle = '#fff'; vg.fillRect(i * 4, 20, 40, 50); await wait(33); }
    await new Promise((r) => { rec.onstop = r; rec.stop(); });
    await S.filesDom.open(new File([new Blob(chunks, { type: 'video/webm' })], 'teste.webm'));
    await wait(800);
    const vm = a.media.get(a.project.source.media);
    out.video = { fonte: a.project.source.type, tamanho: vm && (vm.w + 'x' + vm.h), tocando: vm && !vm.el.paused,
      loop: vm && vm.el.loop };
    a.dispatch({ type: 'pause' }); await wait(200);
    out.video.pausaJunto = vm && vm.el.paused;
  }
  out.avisos = notices;
  return out;
})()
