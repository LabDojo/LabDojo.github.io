export function instrumentMotion(dialog, translate) {
  const panel = dialog.querySelector('.dialog-media');
  const poster = panel.querySelector('img');
  const canvas = panel.querySelector('canvas');
  const button = panel.querySelector('#instrument-motion-toggle');
  const label = panel.querySelector('#instrument-motion-label');
  const context = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let manifest;
  let current;

  function writeLabel(element, key) {
    element.dataset.i18n = key;
    element.textContent = translate(key);
  }

  function show(state, kind) {
    panel.dataset.motionState = state;
    panel.dataset.motionKind = kind ?? '';
    button.disabled = ['resolving', 'loading', 'closed'].includes(state);
    writeLabel(button, state === 'playing' ? 'detail_pause'
      : ['resolving', 'loading'].includes(state) ? 'detail_loading' : 'detail_play');
    writeLabel(label, state === 'error' ? 'detail_unavailable'
      : kind === 'turntable' ? 'detail_turntable' : kind === 'mechanism' ? 'detail_mechanism' : 'detail_static');
    const displayFrame = state === 'playing' || state === 'paused';
    canvas.hidden = !displayFrame;
    poster.hidden = displayFrame;
  }

  async function read(path, signal) {
    const response = await fetch(path, { signal });
    if (!response.ok) throw new Error('Instrument preview manifest is unavailable');
    return response.json();
  }

  async function loadManifest(signal) {
    if (manifest) return manifest;
    const entries = await read('data/instrument-detail-motion.json', signal);
    manifest = new Map(entries.map(entry => [entry.asset, entry]));
    return manifest;
  }

  function draw(session, frame) {
    if (frame === session.frame) return;
    const { width, height, columns } = session.entry;
    context.clearRect(0, 0, width, height);
    context.drawImage(session.sheet, (frame % columns) * width,
      Math.floor(frame / columns) * height, width, height, 0, 0, width, height);
    session.frame = frame;
    canvas.dataset.frame = String(frame);
  }

  function play(session) {
    const started = performance.now() - session.elapsed;
    const { frames, duration_ms = 3400 } = session.entry;
    function tick(now) {
      if (current !== session || !dialog.open) return;
      session.elapsed = (now - started) % duration_ms;
      draw(session, Math.floor(session.elapsed * frames / duration_ms));
      session.animation = requestAnimationFrame(tick);
    }

    draw(session, Math.floor(session.elapsed * frames / duration_ms));
    show('playing', session.entry.kind);
    session.animation = requestAnimationFrame(tick);
  }

  async function load(session, autoPlay = false) {
    const { entry, controller } = session;
    show('loading', entry.kind);
    try {
      const response = await fetch(entry.source, { signal: controller.signal });
      if (!response.ok) throw new Error('Unable to read instrument preview');
      const sheet = await createImageBitmap(await response.blob());
      if (current !== session || !dialog.open) {
        sheet.close();
        return;
      }
      if (sheet.width !== entry.width * entry.columns ||
          sheet.height * entry.columns !== entry.height * entry.frames) {
        sheet.close();
        throw new Error('Unexpected instrument frame size');
      }
      session.sheet = sheet;
      canvas.width = entry.width;
      canvas.height = entry.height;
      if (autoPlay && reduced.matches) show('idle', entry.kind);
      else play(session);
    } catch {
      if (current === session && dialog.open) show('error', entry.kind);
    }
  }

  function pause() {
    if (!current?.animation) return;
    cancelAnimationFrame(current.animation);
    current.animation = null;
    show('paused', current.entry.kind);
  }

  function close() {
    if (current) {
      current.controller.abort();
      if (current.animation) cancelAnimationFrame(current.animation);
      current.sheet?.close();
    }
    current = null;
    canvas.width = 1;
    canvas.height = 1;
    delete canvas.dataset.frame;
    show('closed');
  }

  async function open(asset) {
    close();
    const session = { asset, controller: new AbortController(), frame: -1, elapsed: 0 };
    current = session;
    show('resolving');
    try {
      const entries = await loadManifest(session.controller.signal);
      if (current !== session || !dialog.open) return;
      session.entry = entries.get(asset);
      if (!session.entry) throw new Error('Missing instrument preview');
      if (reduced.matches) show('idle', session.entry.kind);
      else load(session, true);
    } catch {
      if (current === session && dialog.open) show('error');
    }
  }

  button.addEventListener('click', () => {
    if (!current) return;
    if (current.animation) pause();
    else if (current.sheet) play(current);
    else if (current.entry) load(current);
    else open(current.asset);
  });
  reduced.addEventListener('change', event => { if (event.matches) pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });

  return { open, close };
}
