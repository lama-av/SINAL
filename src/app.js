// app.js — a ponte entre interface e render (doc 05 §a). Dono do projeto, do histórico, do relógio, das mídias
// e do loop requestAnimationFrame. A UI só chama app.dispatch(...) e lê app.getState(); o render só recebe
// o estado do quadro e um alvo.
(function (S) {
  'use strict';
  const P = S.params;

  const app = {
    debug: false,
    history: null,
    clock: null,
    frameState: null,
    fps: 0,
    lastFrameMs: 0,
    stats: null,
    gesture: false,          // um gesto contínuo está acontecendo (arrastar)
    media: new Map(),        // id → { kind, name, el, url, w, h, dispose() }
    _listeners: new Set(),
    _canvas: null,
    _strip: null,
    _raf: 0,
    _denseWarned: false,
    holds: new Set(),        // caminhos em movimento que a pessoa está segurando (param enquanto segura)

    init(opts) {
      opts = opts || {};
      app.history = S.history.create(P.deepFreeze(S.project.defaults()), { onDrop: () => app._gcMedia() });
      app.clock = S.clock.create({ playing: opts.playing !== false });
      if (S.pipeline) app.pipeline = S.pipeline.create({ media: (id) => app.media.get(id) });
      app._loop = app._loop.bind(app);
      app._raf = requestAnimationFrame(app._loop);
      window.addEventListener('pagehide', () => app._stopLiveMedia());
      return app;
    },

    get project() { return app.history.present; },

    subscribe(fn) { app._listeners.add(fn); return () => app._listeners.delete(fn); },
    emit(type, data) { for (const fn of app._listeners) { try { fn(type, data); } catch (e) { console.error(e); } } },
    notice(text, opts) { app.emit('notice', Object.assign({ text }, opts || {})); },

    attachCanvas(canvas) { app._canvas = canvas; app.invalidate(); },
    attachStrip(canvas, opts) { app._strip = canvas; app._stripOpts = opts || (() => ({})); app.invalidate(); },
    invalidate() { app._dirty = true; },

    getState() {
      const p = app.project;
      return {
        project: p,
        frame: app.frameState,
        t: app.clock.t,
        playing: app.clock.playing,
        speed: app.clock.speed,
        fps: app.fps,
        stats: app.stats,
        size: app.pipeline ? app.pipeline.lastSize : null,
        canUndo: app.history.canUndo(),
        canRedo: app.history.canRedo(),
        moving: S.resolve.movingPaths(p)
      };
    },

    // Ações. { type, ... }. Toda mudança de projeto passa por aqui (e pelo histórico).
    dispatch(a) {
      const h = app.history;
      switch (a.type) {
        case 'set': {
          const decl = S.project.declAt(a.path, app.project);
          let v = a.value;
          if (decl && !a.raw) {
            const cur = P.get(app.project, a.path);
            if (S.live.isMotion(cur) && typeof v === 'number') v = S.live.setBase(cur, P.clamp(decl, v));
            else v = P.coerce(decl, v).value;
          }
          if (a.gesture === 'begin') { h.begin(); app.gesture = true; }
          const changed = P.get(app.project, a.path) !== v;
          if (changed) {
            let next = P.setIn(app.project, a.path, v);
            if (decl && decl.onChange) next = decl.onChange(next);
            h.commit(P.deepFreeze(next), a.label || a.path);
          }
          if (a.gesture === 'end') { h.end(a.label || a.path); app.gesture = false; }
          if (changed || a.gesture) app._changed();
          break;
        }
        case 'begin': h.begin(); app.gesture = true; break;
        case 'end': h.end(a.label); app.gesture = false; app._changed(); break;
        case 'apply': {
          const next = a.fn(app.project);
          if (next && next !== app.project) {
            if (a.history === false) h.replace(P.deepFreeze(next));
            else h.commit(P.deepFreeze(next), a.label || '');
            app._changed();
          }
          break;
        }
        case 'ui': h.replace(P.deepFreeze(P.setIn(app.project, a.path, a.value))); app.emit('project'); break;
        case 'undo': if (h.undo() !== null) app._changed(); break;
        case 'redo': if (h.redo() !== null) app._changed(); break;
        case 'play': app.clock.play(); app.emit('transport'); break;
        case 'pause': app.clock.pause(); app.emit('transport'); break;
        case 'toggle': app.clock.toggle(); app.emit('transport'); break;
        case 'restart': app.clock.restart(); app.emit('transport'); app.invalidate(); break;
        case 'speed': app.clock.setSpeed(a.value); app.emit('transport'); break;
        default: console.warn('ação desconhecida', a.type);
      }
    },

    _changed() {
      app._syncMedia();
      app.invalidate();
      app.emit('project');
    },

    // Mídia: a fonte atual pode precisar começar (câmera) ou tocar (vídeo); as outras param.
    _syncMedia() {
      const cur = app.project.source.media;
      for (const [id, m] of app.media) {
        if (id === cur) { if (m.resume) m.resume(app.clock); }
        else if (m.suspend) m.suspend();
      }
    },
    _stopLiveMedia() { for (const m of app.media.values()) if (m.suspend) m.suspend(true); },

    // Revoga mídias que nenhum passo do histórico usa mais (decisão 12).
    _gcMedia() {
      const used = new Set(app.history.all().map((p) => p.source.media).filter(Boolean));
      for (const p of app.history.all()) for (const l of p.modules.levels) if (l.asset) used.add(l.asset);
      for (const [id, m] of app.media) if (!used.has(id)) { if (m.dispose) m.dispose(); app.media.delete(id); }
    },

    addMedia(m) {
      const id = m.id || ('m' + Date.now().toString(36) + Math.floor(performance.now() * 1000).toString(36));
      m.id = id;
      app.media.set(id, m);
      return id;
    },

    _loop(now) {
      app._raf = requestAnimationFrame(app._loop);
      const t0 = performance.now();
      const t = app.clock.tick(now);
      const cur = app.project.source.media && app.media.get(app.project.source.media);
      if (cur && cur.sync) cur.sync(app.clock);
      const st = S.resolve.resolve(app.project, t, { holds: app.holds });
      app.frameState = st;
      if (app.pipeline && app._canvas) {
        const r = app.pipeline.render(st, app._canvas, {
          gesture: app.gesture, slow: app.lastFrameMs > S.config.SLOW_FRAME_MS, force: app._dirty, debug: app.debug
        });
        if (app._strip && app.pipeline.renderStrip) app.pipeline.renderStrip(st, app._strip, Object.assign({ force: app._dirty }, app._stripOpts()));
        app.stats = r.stats;
        app._dirty = false;
        if (r.dense && !app._denseWarned) {
          app._denseWarned = true;
          app.notice('Grade densa: a prévia pode ficar lenta. A exportação não muda.');
        }
      }
      const dt = performance.now() - t0;
      app.lastFrameMs = dt;
      // fps aproximado (média móvel do intervalo entre quadros)
      if (app._prev) {
        const inst = 1000 / Math.max(1, now - app._prev);
        app.fps = app.fps ? app.fps * 0.9 + inst * 0.1 : inst;
      }
      app._prev = now;
      if (app.debug && app.stats && (!app._dbgT || now - app._dbgT > 1000)) {
        app._dbgT = now;
        const ms = app.stats.ms, calc = app.stats.calc;
        const steps = ['sample', 'adjust', 'signal', 'dither', 'post', 'layout'];
        const sum = steps.reduce((acc, k) => acc + (calc[k] ? ms[k] || 0 : 0), 0);
        app.debugText = `1–7: ${sum.toFixed(1)} ms (${steps.filter((k) => calc[k]).join(' ') || 'nada recalculado'}) · ` +
          `8: ${calc.compose ? (ms.compose || 0).toFixed(1) + ' ms' : 'não redesenhou'} · ${app.stats.modules} módulos`;
        if (!S.ui) console.log('[SINAL debug] ' + app.debugText);
      }
      app.emit('frame', st);
    }
  };

  S.app = app;
})(window.SINAL = window.SINAL || {});
