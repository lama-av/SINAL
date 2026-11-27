// io/files-dom.js — abre um arquivo de verdade: confere o tipo pelo conteúdo, o tamanho, sanitiza SVG, cria a mídia
// (object URL, revogado quando a mídia sai do histórico) e troca a fonte numa ação de desfazer.
// Se qualquer coisa falhar, nada muda e aparece a mensagem do doc 07.
(function (S) {
  'use strict';
  const M = S.files.MSG;

  function imageMedia(url, name) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve({ kind: 'image', name, el: img, url, w: img.naturalWidth, h: img.naturalHeight,
        dispose() { URL.revokeObjectURL(url); } });
      img.onerror = () => reject(new Error('image'));
      img.src = url;
    });
  }

  function fail(text) { S.app.notice(text, { error: true }); return null; }

  // Lê e prepara a mídia, sem trocar nada no projeto. Devolve { media, kind } ou null (já avisou).
  async function load(file) {
    const head = new Uint8Array(await file.slice(0, 1024).arrayBuffer());
    const d = S.files.detect(head);
    if (!d.kind) return fail(M.type);
    if (d.kind === 'font' || d.kind === 'woff2') return fail(M.fontSoon);
    if (d.kind === 'json') return fail(M.projectSoon);
    const tooBig = S.files.checkSize(d.kind, file.size);
    if (tooBig) return fail(tooBig);
    const name = String(file.name || 'arquivo').slice(0, 120);
    let media;
    if (d.kind === 'svg') {
      let clean;
      try { clean = S.svgSanitize.sanitize(await file.text()); }
      catch (e) { return fail(e.code === 'svg-complex' ? M.svgComplex : M.svgBad); }
      const url = URL.createObjectURL(new Blob([clean], { type: 'image/svg+xml' }));
      try { media = await imageMedia(url, name); } catch (e) { URL.revokeObjectURL(url); return fail(M.svgBad); }
      media.svgText = clean;
    } else if (d.kind === 'image') {
      const url = URL.createObjectURL(file);
      try { media = await imageMedia(url, name); } catch (e) { URL.revokeObjectURL(url); return fail(M.imageBad); }
    } else if (d.kind === 'video') {
      const url = URL.createObjectURL(file);
      try { media = await S.videoMedia(url, name); } catch (e) { URL.revokeObjectURL(url); return fail(M.videoBad); }
    }
    if (!media) return fail(M.type);
    if (media.kind === 'image' && (media.w > S.config.IMAGE_MAX_SIDE || media.h > S.config.IMAGE_MAX_SIDE)) {
      media.dispose(); return fail(M.big);
    }
    if (media.kind === 'image' && (!media.w || !media.h)) { media.dispose(); return fail(d.kind === 'svg' ? M.svgBad : M.imageBad); }
    return { media, kind: d.kind };
  }

  // Abre como fonte (padrão) ou entrega ao destino (ex.: linha de um nível, 0.4).
  async function open(file, target) {
    const a = S.app;
    target = target || { to: 'source' };
    if (target.to === 'source' && S.app.recording) { a.notice('Pare a gravação para trocar a fonte.'); return; }
    const name = String(file.name || 'arquivo').slice(0, 120);
    const t300 = setTimeout(() => a.emit('loading', { name, stage: 1 }), 300);
    const t1000 = setTimeout(() => a.emit('loading', { name, stage: 2 }), 1000);
    let r;
    try { r = await load(file); } finally { clearTimeout(t300); clearTimeout(t1000); a.emit('loading', null); }
    if (!r) return;
    const id = a.addMedia(r.media);
    if (target.to === 'level' && S.ui.levelAsset) { S.ui.levelAsset(target.index, id, r); return; }
    const type = r.media.kind === 'video' ? 'video' : 'image';
    a.dispatch({
      type: 'apply', label: 'Abrir ' + name,
      fn: (p) => {
        let q = S.params.setIn(p, 'source', { type, media: id, name, params: {} });
        q = S.params.setIn(q, 'frame.aspect', 'source');   // proporção passa para a da mídia (dá para trocar)
        return q;
      }
    });
  }

  S.filesDom = { open, load, imageMedia };
})(window.SINAL = window.SINAL || {});
