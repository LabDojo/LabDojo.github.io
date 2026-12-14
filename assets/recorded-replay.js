import { setBrandText } from './brand.js';
import { instrumentPartition } from './field-partition.js';

const element = id => document.getElementById(id);
const locale = () => document.documentElement.lang.startsWith('zh') ? 'zh' : 'en';
const words = {
  en: {
    model: 'Model decision', workcell: 'Workcell execution', time: 's sim', noTime: 'Time unrecorded',
    play: 'Play', pause: 'Pause', error: 'Recorded runs unavailable',
  },
  zh: {
    model: '模型决策', workcell: '工作站执行', time: '秒仿真时间', noTime: '时刻未记录',
    play: '播放', pause: '暂停', error: '运行记录加载失败',
  },
};

async function readJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path} returned ${response.status}`);
  return response.json();
}

const HERO_L5_SHOWCASE = Object.freeze({
  asset: 'l5_biofoundry_hall',
  category: 'transport-and-arms',
  image: 'assets/instrument-scale/l5_biofoundry_hall.webp',
  full_name_en: 'LabDojo Foundry One',
  full_name_zh: 'LabDojo Foundry One',
  href: 'replays.html#replay=tab=scale_pool',
});

function instrumentField(instruments, openDetails, imageAssets, workstations, layout) {
  const field = element('instrument-field');
  const tooltip = element('instrument-tooltip');
  const zones = new Map(Array.from(field.querySelectorAll('[data-field-group]'), zone =>
    [zone.dataset.fieldGroup, zone.querySelector('.zone-devices')]));
  const units = new Map();
  let hover = null;

  function name(instrument) {
    if (instrument.asset === 'rail_arm') {
      return locale() === 'zh' ? 'DNA 导轨产线' : 'DNA Rail Line';
    }
    if (instrument.asset === 'maglev_line') {
      return locale() === 'zh' ? '磁悬浮环线' : 'Maglev Loop';
    }
    if (instrument.asset === 'l5_biofoundry_hall') {
      return locale() === 'zh' ? HERO_L5_SHOWCASE.full_name_zh : HERO_L5_SHOWCASE.full_name_en;
    }
    return instrument[`full_name_${locale()}`] || instrument[`name_${locale()}`];
  }

  function label(unit) {
    hover = unit;
    setBrandText(tooltip, name(unit.instrument));
    tooltip.hidden = false;
    const { width, height, left, top } = field.getBoundingClientRect();
    const target = unit.button.getBoundingClientRect();
    const x = target.left - left + (target.width - tooltip.offsetWidth) / 2;
    const y = target.top - top - tooltip.offsetHeight - 4;
    tooltip.style.left = `${Math.max(5, Math.min(width - tooltip.offsetWidth - 5, x))}px`;
    tooltip.style.top = `${y < 4 ? Math.min(height - tooltip.offsetHeight - 4, target.bottom - top) : y}px`;
  }

  function hideLabel(unit) {
    if (hover !== unit) return;
    hover = null;
    tooltip.hidden = true;
  }

  for (const instrument of [...instruments, ...workstations]) {
    const button = document.createElement('button');
    const image = document.createElement('img');
    button.className = 'field-device';
    button.type = 'button';
    button.dataset.asset = instrument.asset;
    button.setAttribute('aria-label', name(instrument));
    const isWorkstation = instrument.kind === 'workcell_line';
    // A few small devices need the denser catalog render at their display size.
    const still = layout?.[instrument.asset]?.studio
      ? `assets/instrument-studio/${instrument.asset}.webp`
      : isWorkstation ? instrument.image : imageAssets?.[instrument.asset]?.source;
    if (isWorkstation || instrument.display_category === 'workcell-lines') {
      button.classList.add('field-device-showcase');
    }
    image.className = still ? 'field-still' : 'field-reference';
    image.src = still ?? instrument.image;
    image.alt = '';
    image.decoding = 'async';
    image.draggable = false;
    button.append(image);
    const unit = { instrument, button, focused: false, pointed: false };
    units.set(instrument.asset, unit);
    zones.get(isWorkstation ? 'transport-and-arms' : instrument.category).append(button);
    button.addEventListener('pointerenter', () => { unit.pointed = true; label(unit); });
    button.addEventListener('pointerleave', () => {
      unit.pointed = false;
      if (!unit.focused) hideLabel(unit);
    });
    button.addEventListener('focus', () => { unit.focused = true; label(unit); });
    button.addEventListener('blur', () => {
      unit.focused = false;
      if (!unit.pointed) hideLabel(unit);
    });
    button.addEventListener('click', () => openDetails(instrument, button));
  }

  // Non-catalog hero showcase node for LabDojo Foundry One (orchestration prototype);
  // catalog counters stay strictly tied to the 98 formal catalog instruments.
  {
    const button = document.createElement('button');
    const image = document.createElement('img');
    button.className = 'field-device field-device-showcase';
    button.type = 'button';
    button.dataset.asset = HERO_L5_SHOWCASE.asset;
    button.dataset.replayTarget = HERO_L5_SHOWCASE.href;
    button.setAttribute('aria-label', name(HERO_L5_SHOWCASE));
    image.className = 'field-still';
    image.src = HERO_L5_SHOWCASE.image;
    image.alt = '';
    image.decoding = 'async';
    image.draggable = false;
    button.append(image);
    const unit = { instrument: HERO_L5_SHOWCASE, button, focused: false, pointed: false };
    units.set(HERO_L5_SHOWCASE.asset, unit);
    zones.get(HERO_L5_SHOWCASE.category)?.append(button);
    button.addEventListener('pointerenter', () => { unit.pointed = true; label(unit); });
    button.addEventListener('pointerleave', () => {
      unit.pointed = false;
      if (!unit.focused) hideLabel(unit);
    });
    button.addEventListener('focus', () => { unit.focused = true; label(unit); });
    button.addEventListener('blur', () => {
      unit.focused = false;
      if (!unit.pointed) hideLabel(unit);
    });
    button.addEventListener('click', () => {
      const target = locale() === 'zh'
        ? 'replays.html?lang=zh#replay=tab=scale_pool'
        : HERO_L5_SHOWCASE.href;
      window.location.href = target;
    });
  }

  function placeDevices() {
    if (!layout || [...units.keys()].some(asset => !Object.hasOwn(layout, asset))) {
      throw new Error('The homepage arrangement does not match the instrument catalogue');
    }
    for (const [asset, unit] of units) {
      const {position: [x, y], size: [w, h], art: [left, top, width, height], hit} = layout[asset];
      const style = unit.button.style;
      style.setProperty('--device-x', `${x}%`);
      style.setProperty('--device-y', `${y}%`);
      style.setProperty('--device-wx', `${w / 14.4}cqw`);
      style.setProperty('--device-wy', `${w / 8.36}cqh`);
      style.setProperty('--device-hx', `${h / 14.4}cqw`);
      style.setProperty('--device-hy', `${h / 8.36}cqh`);
      style.setProperty('--art-left', `${left}%`);
      style.setProperty('--art-top', `${top}%`);
      style.setProperty('--art-width', `${width}%`);
      style.setProperty('--art-height', `${height}%`);
      style.setProperty('--device-hit', `polygon(${hit.map(([x, y]) => `${x}% ${y}%`).join(', ')})`);
    }
    field.prepend(instrumentPartition(Object.fromEntries([...units.keys()].map(id => [id, layout[id]]))));
    field.classList.add('has-field-layout');
  }

  function setReplay(step) {
    const active = new Set(step?.assets ?? []);
    for (const [id, unit] of units) {
      unit.button.classList.toggle('is-recorded', active.has(id));
    }
    field.dataset.activeAssets = [...active].join(' ');
  }

  new MutationObserver(() => {
    for (const unit of units.values()) unit.button.setAttribute('aria-label', name(unit.instrument));
    if (hover) label(hover);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  field.dataset.instruments = String(instruments.length);
  if (layout) placeDevices();
  return { setReplay };
}

function replayPanel(runs, view) {
  const dialog = element('recorded-run');
  const open = element('inert-open');
  const close = element('replay-close');
  const select = element('replay-run');
  const timeline = element('replay-timeline');
  const play = element('replay-play');
  const prev = element('replay-prev');
  const next = element('replay-next');
  let runIndex = 0;
  let stepIndex = 0;
  let timer = null;

  function render() {
    const lang = locale();
    const text = words[lang];
    const run = runs[runIndex];
    const step = run.steps[stepIndex];
    const last = stepIndex === run.steps.length - 1;
    element('replay-summary').textContent = last ? run.summary[lang] : (lang === 'zh'
      ? '模型先读取任务说明，再根据 A2 的读数判断是否需要摇动这块板。'
      : 'After reading the task, the model uses the A2 measurement to decide whether to shake this plate.');
    element('replay-tool').textContent = [
      stepIndex === 0 ? 'task_instructions' : null,
      step.tool || (lang === 'zh' ? 'act · 同一条指令的设备回执' : 'act · receipt for the same call'),
    ].filter(Boolean).join(' → ');
    element('replay-actor').textContent = text[step.actor];
    element('replay-time').textContent = step.time === null ? text.noTime
      : `${step.time.toFixed(2)} ${text.time}`;
    element('replay-step').textContent = step.title[lang];
    element('replay-detail').textContent = step.detail[lang];
    const locations = element('replay-locations');
    locations.hidden = step.locations.length === 0;
    locations.replaceChildren(...step.locations.map(value => {
      const item = document.createElement('li');
      item.textContent = value;
      return item;
    }));
    Array.from(timeline.children).forEach((item, i) => {
      const button = item.firstElementChild;
      const name = run.steps[i].title[lang];
      button.title = name;
      button.setAttribute('aria-label', (i + 1) + ' · ' + name);
      if (i === stepIndex) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    prev.disabled = stepIndex === 0;
    next.disabled = stepIndex === run.steps.length - 1;
    play.textContent = timer === null ? text.play : text.pause;
    view.setReplay(dialog.open ? step : null);
  }

  function renderOptions() {
    const lang = locale();
    select.replaceChildren(...runs.map((run, i) => new Option(run.title[lang], String(i))));
    select.value = String(runIndex);
    timeline.replaceChildren(...runs[runIndex].steps.map((step, i) => {
      const li = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = String(i + 1);
      button.addEventListener('click', () => { pause(); move(i); });
      li.append(button);
      return li;
    }));
  }

  function pause() {
    if (timer !== null) window.clearInterval(timer);
    timer = null;
  }

  function move(index) {
    stepIndex = index;
    render();
  }

  select.addEventListener('change', () => {
    pause();
    runIndex = Number(select.value);
    renderOptions();
    move(0);
  });
  prev.addEventListener('click', () => { pause(); move(stepIndex - 1); });
  next.addEventListener('click', () => { pause(); move(stepIndex + 1); });
  play.addEventListener('click', () => {
    if (timer !== null) {
      pause();
    } else {
      if (stepIndex === runs[runIndex].steps.length - 1) stepIndex = 0;
      timer = window.setInterval(() => {
        const last = runs[runIndex].steps.length - 1;
        if (stepIndex + 1 >= last) pause();
        move(Math.min(stepIndex + 1, last));
      }, 2100);
    }
    render();
  });
  open.addEventListener('click', () => {
    if (dialog.open) return close.focus();
    stepIndex = 0;
    dialog.showModal();
    open.setAttribute('aria-expanded', 'true');
    render();
    select.focus();
  });
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    pause();
    open.setAttribute('aria-expanded', 'false');
    render();
    open.focus();
  });
  new MutationObserver(() => {
    renderOptions();
    render();
  }).observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
  select.disabled = play.disabled = open.disabled = false;
  renderOptions();
  render();
}

export async function initRecordedReplay(instruments, openDetails, imageAssets, workstations = []) {
  const layout = await readJson('data/instrument-field.json').catch(error => {
    console.error('Failed to load the instrument field:', error);
    return null;
  });
  const field = instrumentField(instruments, openDetails, imageAssets, workstations, layout);
  try {
    const { runs } = await readJson('data/inert-replays.json');
    replayPanel(runs, field);
  } catch (error) {
    element('inert-open').textContent = words[locale()].error;
    console.error('Failed to load the recorded runs:', error);
  }
}
