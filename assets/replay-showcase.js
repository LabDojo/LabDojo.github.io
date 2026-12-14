import { initReplayStage } from './replay-stage.js';

function element(tag, className, text) {
  const el = document.createElement(tag);
  el.className = className;
  if (text) el.textContent = text;
  return el;
}

// Show the actual wells at this step. Never sample later steps or join different units.
function readings(step, zh) {
  const read = step.reads?.find(r => r.status === 'completed');
  const rows = read?.measurements?.filter(m => m.status === 'ok' && Number.isFinite(m.value));
  if (!rows?.length) return null;
  const unit = rows[0].unit;
  const group = rows.filter(m => m.unit === unit);
  const shown = group.slice(0, 4);
  const scale = shown.every(m => m.value >= 0) ? Math.max(...shown.map(m => m.value)) : 0;
  const chart = element('div', 're-readings');
  const caption = zh ? '仪器读数' : 'Instrument readings';
  const count = shown.length < group.length ? ' · ' + shown.length + '/' + group.length : '';
  chart.append(element('strong', '', caption + ' · ' + unit + count));
  for (const m of shown) {
    const row = element('div', 're-well');
    const bar = element('span', 're-bar');
    if (scale) {
      bar.style.setProperty('--value', (m.value / scale * 100) + '%');
    }
    row.append(element('span', '', m.well), bar, element('span', '', String(m.value)));
    chart.append(row);
  }
  return chart;
}

function showEvidence(els, step, zh, tab) {
  const panel = els.currentCommand;
  panel.replaceChildren();
  const chart = readings(step, zh);
  if (chart) panel.append(chart);
  if (step.index === 1 && tab === 'serial_dilution') {
    els.sideSummary.textContent = zh
      ? '先比较两个试验孔的读数，再看智能体如何调整移液高度。'
      : 'Compare the two trial wells, then step forward to see how the agent adjusts the pipette height.';
  }
  const commands = step.cli_commands;
  if (!commands?.length) return;
  const label = zh ? 'CLI 示意 · 按归档参数还原' : 'CLI example · Reconstructed from parameters';
  const details = element('details', 're-commands');
  const summary = element('summary', '');
  summary.append(element('span', '', label), element('code', '', '$ ' + commands[0]));
  if (commands.length > 1) summary.append(element('small', '', '+' + (commands.length - 1)));
  details.append(summary, element('pre', '', commands.map(line => '$ ' + line).join('\n')));
  panel.append(details);
}

export async function mountShowcase(section, language, localize) {
  const slot = section.querySelector('.re-player');
  const link = section.querySelector('.re-all-cta');
  const cards = [...section.querySelectorAll('[data-case]')];
  // Keep one copy of the player markup. Import only the stage, never the page scripts.
  const response = await fetch('replays.html');
  if (!response.ok) throw new Error('Missing replay template');
  const doc = new DOMParser().parseFromString(await response.text(), 'text/html');
  const stage = doc.getElementById('replay-stage');
  if (!stage?.querySelector('#rs-layout-a') || stage.querySelector('script')) {
    throw new Error('Invalid replay template');
  }
  const root = document.importNode(stage, true);
  root.querySelector('.rs-page-links')?.remove();
  root.id = 'home-replay-stage';
  root.setAttribute('aria-labelledby', 'replay-entries-heading');
  const title = element('h3', 're-now');
  const source = element('span', 're-source');
  root.querySelector('.rs-finding-card').prepend(source, title);
  const poster = element('img', 're-poster');
  poster.alt = '';
  root.querySelector('#rs-panel-3d').prepend(poster);
  slot.replaceChildren(root);

  let selected = cards[0];
  function describe() {
    title.textContent = selected.querySelector('strong').textContent;
    source.textContent = language() === 'zh' ? '仿真记录 · 3D 动作示意' : 'Simulation replay · Illustrative 3D motion';
    poster.src = selected.querySelector('img').src;
  }
  function setLink(params) {
    const href = 'replays.html#replay=' + params.toString();
    if (link.dataset.replayLink === href) return;
    link.dataset.replayLink = href;
    link.href = localize(link.dataset.replayLink);
  }
  const player = initReplayStage(language(), {
    root, setLink, showEvidence, startIndex: () => Number(selected.dataset.start) - 1,
  });
  describe();
  for (const card of cards) {
    card.addEventListener('click', event => {
      if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !player.canSelect()) return;
      event.preventDefault();
      selected.hidden = false;
      selected = card;
      card.hidden = true;
      describe();
      player.selectTab(card.dataset.case);
      slot.focus({ preventScroll: true });
      if (slot.getBoundingClientRect().top < 65) {
        section.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    });
  }
  // Scrolling to the directory should not leave a simulation running offscreen.
  const observer = new IntersectionObserver(entries => {
    if (!entries[0].isIntersecting) player.pause();
  });
  observer.observe(slot);
  return {
    setLang(lang) { describe(); player.setLang(lang); },
  };
}
