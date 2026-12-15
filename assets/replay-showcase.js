import { dispositionAfter, primaryCliCommand } from './replay-commands.js';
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

function showEvidence(els, step, zh, goal) {
  const panel = els.currentCommand;
  panel.replaceChildren();
  const chart = readings(step, zh);
  panel.closest('.rs-finding-card').querySelector('.re-goal p').textContent = goal;
  // A read already names the wells and instrument. Avoid repeating the title.
  els.sideSummary.hidden = Boolean(chart) || step.status === 'failed';
  if (els.sideCallout.dataset.kind === 'fault') {
    els.sideCalloutText.textContent = (zh ? '操作未完成，故障码为 ' : 'Operation stopped with fault code ') + step.reason;
  }
  if (step.cli_commands?.length) panel.append(disclosure(step.cli_commands, zh ? 'CLI 示意' : 'CLI example'));
  if (chart) panel.append(chart);
}

// Foundry One records operator calls, with multiple equipment events per call.
function timedEvidence(els, run, step, zh) {
  const panel = els.currentCommand;
  panel.closest('.rs-finding-card').querySelector('.re-goal p').textContent = zh
    ? '在 B1 和 D1 两个工作岛完成八块色板的光学质检，逐板判断是否需要复测。'
    : 'Inspect eight plates at work islands B1 and D1 and decide which need another reading.';
  els.sideSummary.hidden = false;
  const turn = run.decisions?.[step.turn];
  const baseCommands = Array.isArray(step.cli_commands) && step.cli_commands.length
    ? step.cli_commands.map(String)
    : (() => {
      const fallback = primaryCliCommand(turn?.cli_commands);
      return fallback ? [fallback] : [];
    })();
  const label = zh ? 'Agent 实际调用' : 'Recorded agent command';
  const close = dispositionAfter(run, step);
  let complete;
  return phase => {
    if (complete === (phase >= 1)) return;
    complete = phase >= 1;
    const commands = [...baseCommands];
    if (complete && close) {
      const closeCmd = primaryCliCommand(close.cli_commands);
      if (closeCmd && !commands.includes(closeCmd)) commands.push(closeCmd);
    }
    if (commands.length) panel.replaceChildren(disclosure(commands, label));
    else panel.replaceChildren();
  };
}

function disclosure(commands, label) {
  const details = element('details', 're-commands');
  const summary = element('summary', '');
  summary.append(element('span', '', label), element('code', '', '$ ' + commands[0]));
  if (commands.length > 1) summary.append(element('small', '', '+' + (commands.length - 1)));
  details.append(summary, element('pre', '', commands.map(line => '$ ' + line).join('\n')));
  return details;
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
  const finding = root.querySelector('.rs-finding-card');
  // The standalone page uses h2 for steps. They sit under the replay heading here.
  for (const heading of root.querySelectorAll('h2')) {
    const sub = element('h3', heading.className, heading.textContent);
    sub.id = heading.id;
    heading.replaceWith(sub);
  }
  const goal = element('div', 're-goal');
  goal.append(element('strong', ''), element('p', ''));
  finding.prepend(goal);
  finding.append(root.querySelector('.rs-side-callout'));
  root.querySelector('.rs-layout-a').append(root.querySelector('#rs-toolbar'));
  const poster = element('img', 're-poster');
  poster.alt = '';
  root.querySelector('#rs-panel-3d').prepend(poster);
  slot.replaceChildren(root);

  let selected = cards[0];
  function describe() {
    const zh = language() === 'zh';
    goal.firstChild.textContent = zh ? '实验目标' : 'Goal';
    poster.src = selected.dataset.poster;
    for (const item of cards) {
      if (item === selected) item.setAttribute('aria-current', 'true');
      else item.removeAttribute('aria-current');
    }
  }
  function setLink(params) {
    const href = 'replays.html#replay=' + params.toString();
    if (link.dataset.replayLink === href) return;
    link.dataset.replayLink = href;
    link.href = localize(link.dataset.replayLink);
  }
  const player = initReplayStage(language(), {
    root, setLink, showEvidence, timedEvidence, startIndex: () => Number(selected.dataset.start) - 1,
  });
  describe();
  root.addEventListener('toggle', e => {
    if (e.target.matches('.re-commands[open]')) player.pause();
  }, true);
  for (const card of cards) {
    card.addEventListener('click', async event => {
      if (event.button || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (!player.canSelect()) await player.ready;
      if (!player.canSelect()) { location.assign(card.href); return; }
      if (card === selected) return;
      selected = card;
      describe();
      player.selectTab(card.dataset.case);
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
