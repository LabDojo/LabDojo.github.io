// Only observations whose jobs have finished may be shown, even when scrubbing backwards.
import { dispositionAfter, panelCommand } from './replay-commands.js';

export const OPTICS_ID = 'foundry_optics';
const seats = { rgb_imager: 'D1-06', absorbance_reader: 'D1-01', plate_shaker: 'B1-07' };
const actions = {
  SCAN: ['balance', 'arm_transfer', 'image'],
  MIX: ['arm_transfer', 'maglev_handoff', 'mix'],
  READ: ['arm_transfer', 'read'],
  RECHECK: ['arm_transfer', 'read'],
  ACCEPT: ['arm_transfer'],
  HOLD: ['arm_transfer'],
};
const fields = Array.from({length: 8}, (_, i) => 'A' + (i + 1));
const lots = Array.from({length: 8}, (_, i) => 'P' + (i + 1));
const closed = d => d?.action === 'ACCEPT' || d?.action === 'HOLD';
const nonnegative = x => Number.isFinite(x) && x >= 0;
const numericRow = row => fields.every(k => nonnegative(row?.[k]));

export function validOptics(run, entry) {
  if (![run, entry].every(r => r?.kind === 'recorded_optics' && r.task === 'foundry_optics_v2' &&
      r.agent === 'gemini-4-neon-xhigh' && r.scored === false && r.physics_kernel_coupled === true &&
      r.provenance === 'recorded' && r.sample === 'synthetic_dye' && r.clock === 'LabWorld' &&
      r.visual_motion === 'recorded_kinematics' && r.local_handling === 'recorded_rail_arm' &&
      r.mechanical_schema_version === 1 &&
      !('score' in r || 'success' in r || 'reward' in r)) ||
      !nonnegative(run.limits?.max_blue_gap_dn) || !nonnegative(run.limits?.max_od_error) ||
      !Array.isArray(run.decisions) || !lots.every(p => numericRow(run.references?.[p])) ||
      run.duration_s !== run.steps.at(-1)?.t_end_s) return false;
  const ids = new Set();
  let next = 0, plate = 0, clock = 0, operations = 0, handlings = 0;
  for (const [turn, cmd] of run.decisions.entries()) {
    if (!Number.isInteger(cmd.before_step) || !lots.includes(cmd.plate) ||
        typeof cmd.action !== 'string' || !(closed(cmd) || Object.hasOwn(actions, cmd.action)) ||
        cmd.before_step !== next || cmd.at_s !== clock || cmd.plate !== lots[plate]) return false;
    if (closed(cmd)) {
      const priorRead = run.steps.slice(0, next).reverse().find(s => s.lot === cmd.plate && s.kind === 'operation');
      if (priorRead?.action !== 'read') return false;
      plate++;
      if (run.steps[next]?.turn !== turn) continue;
    }
    const first = next;
    while (next < run.steps.length && run.steps[next].turn === turn) {
      const s = run.steps[next++];
      if (!actions[cmd.action]?.includes(s.action) || s.lot !== cmd.plate ||
          s.status !== 'completed' || s.t_start_s !== clock || s.t_end_s <= clock ||
          !s.job_id || ids.has(s.job_id) || s.carrier_id !== (s.action === 'balance' ? null : s.lot)) return false;
      ids.add(s.job_id);
      clock = s.t_end_s;
      if (s.kind === 'operation') {
        operations++;
        if (!s.seat || seats[s.asset] !== s.seat || s.island !== s.seat.slice(0, 2)) return false;
        if (s.action === 'image' && (s.asset !== 'rgb_imager' || !fields.includes(s.well) ||
            !nonnegative(s.gap_dn) || s.rows?.length !== 8 || !s.rows.every(r => /^[a-f0-9]{48}$/.test(r)))) return false;
        if (s.action === 'read' && (s.asset !== 'absorbance_reader' || !numericRow(s.od))) return false;
        if (s.action === 'balance' && (s.asset !== 'rgb_imager' || !s.calibrated)) return false;
        if (s.action === 'mix' && s.asset !== 'plate_shaker') return false;
      } else if (s.kind === 'handling') {
        handlings++;
        if (s.action !== 'arm_transfer' || s.asset !== 'pf400_z750') return false;
      } else {
        const h = s.maglev_handoff;
        if (s.kind !== 'transport' || s.asset !== 'planar_motor_platform' || s.action !== 'maglev_handoff' ||
            !['B1D1','D1B1'].includes(h?.src_island + h?.dst_island) ||
            Math.abs(h.duration_s - (clock - s.t_start_s)) > 1e-6) return false;
      }
    }
    if (next === first) return false;
  }
  return plate === lots.length && next === run.steps.length && operations >= 100 &&
    [entry, run].every(r => r.counts.operation === operations && r.counts.handling === handlings &&
      r.counts.transport === next - operations - handlings);
}

function el(tag, name, value) {
  const node = document.createElement(tag);
  node.className = name;
  if (value != null) node.textContent = value;
  return node;
}

function endpointLabel(zh, ep) {
  if (!ep) return '';
  if (ep.kind === 'rack') return zh ? 'D1 板架' : 'D1 rack';
  if (ep.kind === 'dock') return ep.id ? ep.id.replace('.maglev_dock', zh ? ' 泊位' : ' dock') : 'Dock';
  const names = {
    rgb_imager: zh ? '成像仪' : 'RGB imager',
    absorbance_reader: zh ? '读板仪' : 'Reader',
    plate_shaker: zh ? '振荡器' : 'Shaker',
  };
  return names[ep.asset || ep.id] || ep.id || '';
}

function choose(zh, step) {
  const route = step.maglev_handoff;
  if (route) return `${route.src_island} → ${route.dst_island}`;
  if (step.kind === 'handling' || step.action === 'arm_transfer') {
    const src = endpointLabel(zh, step.source);
    const dst = endpointLabel(zh, step.target);
    return src && dst ? `${src} → ${dst}` : (zh ? 'PF400 导轨抓放' : 'PF400 arm transfer');
  }
  if (step.action === 'balance') return zh ? '校准相机白平衡' : 'Calibrate white balance';
  if (step.action === 'read') return zh ? '读取 8 个色块的吸光度' : 'Read all 8 absorbances';
  if (step.action === 'mix') return zh ? '振荡混匀整板' : 'Mix the colour plate';
  return zh ? `拍摄 ${step.well} 色块` : `Image field ${step.well}`;
}

function nav(els, run, step, zh, seek) {
  const strip = els.colourCards;
  strip.setAttribute('aria-label', zh ? '选择色板' : 'Choose colour plate');
  if (!strip.childElementCount) {
    for (const lot of lots) {
      const btn = el('button', 'rs-variant-btn', lot);
      btn.type = 'button';
      btn.addEventListener('click', () => seek(run.steps.findIndex(s => s.lot === lot), 0));
      strip.append(btn);
    }
  }
  for (const b of strip.children) {
    b.classList.toggle('is-active', b.textContent === step.lot);
    b.setAttribute('aria-pressed', String(b.textContent === step.lot));
  }
  const full = els.scope.getAttribute('aria-pressed') === 'true';
  els.scope.textContent = full ? (zh ? '仅看本板' : 'This plate') : (zh ? '查看全程' : 'All plates');
  const grouped = els.byCommand.getAttribute('aria-pressed') === 'true';
  els.byCommand.textContent = zh ? '按指令' : 'By command';
  els.byCommand.title = grouped ? (zh ? '返回逐步轨迹' : 'Show each step') : (zh ? '按 Agent 调用汇总' : 'Group steps by agent call');
  els.byCommand.classList.toggle('is-active', grouped);
  if (grouped) return;
  els.traceHeading.textContent = full ? (zh ? '完整轨迹' : 'Run history') : (zh ? '本板轨迹' : 'Plate history');
  const series = full ? run.steps : run.steps.filter(s => s.lot === step.lot);
  const list = els.traceList;
  const scope = full ? 'all' : step.lot;
  if (list.dataset.run !== run.id || list.dataset.plate !== scope || !list.querySelector('.qc-jump')) {
    list.dataset.run = run.id;
    list.dataset.plate = scope;
    list.replaceChildren(...series.map(s => {
      const li = el('li', 'qc-line');
      const button = el('button', 'qc-jump');
      button.type = 'button';
      button.dataset.rsTraceIdx = s.index;
      button.addEventListener('click', () => seek(s.index));
      button.append(el('small', '', String(s.index + 1).padStart(2, '0')), el('span', ''), el('time', ''));
      li.append(button);
      return li;
    }));
  }
  els.traceCount.textContent = `${step.lot} · ${series.indexOf(step)+1} / ${series.length}`;
  list.querySelectorAll('.qc-jump').forEach((button, i) => {
    const s = series[i], future = s.index > step.index;
    const isNow = s === step;
    if (isNow) button.setAttribute('aria-current', 'step');
    else button.removeAttribute('aria-current');
    button.classList.toggle('is-transfer', s.kind === 'transport');
    button.classList.toggle('is-later', future);
    const isRepeat = run.decisions[s.turn].action === 'RECHECK';
    const title = isRepeat ? (zh ? '复测吸光度' : 'Recheck absorbance') : choose(zh, s);
    button.children[1].textContent = (full ? s.lot + ' · ' : '') + title;
    if (s.index < step.index && s.kind === 'operation') {
      const result = s.action === 'image' ? `ΔB ${s.gap_dn.toFixed(2)} DN` :
        s.action === 'read' ? (zh ? '8 孔读数' : '8 values') : s.job_id;
      const sub = el('small', 'qc-previous', result);
      if (s.gap_dn > run.limits.max_blue_gap_dn) sub.classList.add('is-off');
      button.children[1].append(sub);
    }
    button.children[2].textContent = `${(s.t_end_s - s.t_start_s).toFixed(1)} s`;
  });
}

function paint(s, title) {
  const canvas = el('canvas', 'qc-image');
  canvas.width = canvas.height = 8;
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label', title);
  const ctx = canvas.getContext('2d');
  const pixels = ctx.createImageData(8, 8);
  for (const [y, row] of s.rows.entries()) {
    for (let x = 0; x < 8; x++) {
      const p = (y*8 + x)*4;
      for (let c = 0; c < 3; c++) pixels.data[p+c] = parseInt(row.slice(x*6 + c*2, x*6 + c*2 + 2), 16);
      pixels.data[p+3] = 255;
    }
  }
  ctx.putImageData(pixels,0,0);
  return canvas;
}

function resultGrid(zh, run, step, history, seek) {
  const ref = run.references[step.lot];
  const grid = el('div','qc-grid');
  const reads = history.filter(s => s.action === 'read');
  const isReading = step.action === 'read';
  for (const well of fields) {
    const shots = history.filter(s => s.well === well);
    const shot = shots.at(-1);
    const current = step.well === well;
    const tile = el('button', 'qc-field');
    tile.type = 'button';
    tile.disabled = !shot;
    if (current) tile.setAttribute('aria-current','true');
    if (shot) tile.addEventListener('click', () => seek(shot.index));
    const detail = el('span', 'qc-swatches');
    for (const s of shots) detail.append(paint(s, `${step.lot} ${well} · ΔB ${s.gap_dn} DN`));
    if (!shot) detail.append(el('span','qc-empty'));
    const mark = el('strong','',well);
    tile.append(mark,detail);
    if (isReading) {
      tile.append(el('span','qc-target',`${ref[well].toFixed(2)}`));
      for (const r of reads) {
        const off = Math.abs(r.od[well]-ref[well]) > run.limits.max_od_error + 1e-9;
        tile.append(el('span',off ? 'is-off' : 'qc-value',r.od[well].toFixed(4)));
      }
    } else if (shot) {
      for (const s of shots) {
        tile.append(el('span',s.gap_dn > run.limits.max_blue_gap_dn ? 'is-off' : 'qc-value', s.gap_dn.toFixed(2)));
      }
    } else {
      tile.append(el('span','qc-target',zh ? '待拍' : 'Pending'));
    }
    grid.append(tile);
  }
  const note = isReading
    ? (zh ? '目标 OD / 读板 OD' : 'Target OD / observed OD') + (reads.length > 1 ? (zh ? ' / 复测' : ' / retest') : '')
    : (zh ? '左右半幅蓝通道均值差 ΔB，单位 DN' : 'Mean blue difference between left and right halves (DN)');
  const cap = el('div','qc-chart-key');
  cap.append(el('span','',note), el('span','',isReading
    ? (zh ? `允许偏差 ±${run.limits.max_od_error} OD` : `Tolerance ±${run.limits.max_od_error} OD`)
    : (zh ? `上限 ${run.limits.max_blue_gap_dn} DN` : `Limit ${run.limits.max_blue_gap_dn} DN`)));
  const group = el('div','qc-group');
  group.append(cap,grid);
  return group;
}

function largestError(od, ref) {
  const error = well => Math.abs(od[well] - ref[well]);
  const well = fields.reduce((a, b) => error(a) >= error(b) ? a : b);
  return { well, gap: error(well) };
}

// Only use the receipts that have arrived in this command. The second
// scan must not inherit the first scan's largest gap.
function commandResult(run, command, receipts, zh) {
  if (closed(command)) {
    return command.action === 'HOLD' ? (zh ? '留检' : 'Held') : (zh ? '通过' : 'Accepted');
  }
  if (!receipts.length) return zh ? '等待回执' : 'Awaiting receipt';
  if (command.action === 'SCAN') {
    const images = receipts.filter(s => s.action === 'image');
    if (!images.length) return zh ? '相机已校准' : 'Camera calibrated';
    const top = images.reduce((a, b) => a.gap_dn >= b.gap_dn ? a : b);
    const label = zh ? '最大色差' : 'Peak gap';
    return `${images.length}/${fields.length} · ${label} ${top.well} · ΔB ${top.gap_dn.toFixed(2)} DN`;
  }
  const read = receipts.findLast(s => s.action === 'read');
  if (read) {
    const { well, gap } = largestError(read.od, run.references[command.plate]);
    return `${well} · ${read.od[well].toFixed(4)} OD · ${zh ? '偏差' : 'Gap'} ${gap.toFixed(4)}`;
  }
  const mix = receipts.find(s => s.action === 'mix');
  const route = receipts.filter(s => s.maglev_handoff).length;
  const seconds = mix && Number(mix.seconds.toFixed(1));
  const action = mix ? (zh ? `混匀 ${seconds} s · ` : `Mixed ${seconds} s · `) : '';
  return action + (zh ? `${route} 次到站` : `${route} arrival${route === 1 ? '' : 's'}`);
}

function commandHistory(els, run, step, done, zh, seek) {
  const full = els.scope.getAttribute('aria-pressed') === 'true';
  const lastTurn = done && dispositionAfter(run, step) ? step.turn + 1 : step.turn;
  const end = step.index + Number(done);
  const rows = [];
  const focused = els.traceList.contains(document.activeElement) ? document.activeElement.dataset.turn : null;
  for (let turn = 0; turn <= lastTurn; turn++) {
    const d = run.decisions[turn];
    if (!full && d.plate !== step.lot) continue;
    const until = Math.min(end, run.decisions[turn + 1]?.before_step ?? end);
    const receipts = run.steps.slice(d.before_step, until);
    const target = closed(d)
      ? (run.steps[d.before_step]?.turn === turn ? d.before_step : d.before_step - 1)
      : Math.max(d.before_step, until - 1);
    const li = el('li', 'qc-line');
    const button = el('button', 'qc-call');
    button.type = 'button';
    button.dataset.turn = turn;
    if (turn === lastTurn) button.setAttribute('aria-current', 'step');
    const note = el('span', '', commandResult(run, d, receipts, zh));
    if (d.action === 'HOLD') note.className = 'is-off';
    button.append(el('small', '', String(turn + 1).padStart(2, '0')),
      el('code', '', '$ ' + panelCommand([d.plate, d.action])), el('time', '', `${d.at_s.toFixed(1)} s`), note);
    button.addEventListener('click', () => {
      if (target !== step.index) seek(target);
    });
    li.append(button);
    rows.push(li);
  }
  els.traceHeading.textContent = zh ? '指令记录' : 'Agent calls';
  els.traceCount.textContent = full ? `${rows.length} / ${run.decisions.length}` : `${step.lot} · ${rows.length}`;
  els.traceList.replaceChildren(...rows);
  if (focused != null) els.traceList.querySelector(`[data-turn="${focused}"]`)?.focus({ preventScroll: true });
}

function describe(zh, run, step, history, finished) {
  const cmd = run.decisions[step.turn], ref = run.references[step.lot];
  const next = run.decisions[step.turn + 1];
  const trailingHandling = Boolean(next) && next.before_step > step.index + 1 &&
    run.steps.slice(step.index + 1, next.before_step).every(s => s.turn === step.turn && s.kind === 'handling');
  const chartDone = finished && next && (next.before_step === step.index + 1 || trailingHandling);
  const images = history.filter(s => s.action === 'image');
  const previous = images.find(s => s.well === step.well && s !== step);
  const worst = images.slice(0, fields.length).sort((a,b) => b.gap_dn-a.gap_dn)[0];
  const reading = s => {
    const { well: bad, gap } = largestError(s.od, ref);
    return zh ? `${bad} 偏差最大，目标 ${ref[bad].toFixed(2)}，读数 ${s.od[bad].toFixed(4)}，相差 ${gap.toFixed(4)} OD。`
      : `${bad} differs most. Target ${ref[bad].toFixed(2)}, observed ${s.od[bad].toFixed(4)}, gap ${gap.toFixed(4)} OD.`;
  };
  let summary, cue;
  if (step.action === 'balance') {
    summary = finished ? (zh ? '相机已完成白平衡校准。' : 'White balance confirmed.')
      : (zh ? '相机先校准白色基准，避免色偏影响比较。' : 'Set the camera’s white reference before comparing colours.');
    cue = zh ? '检查 8 块仿真色板。先看每个色块是否均匀，再核对吸光度。' :
      'Inspect eight simulated dye plates. Check uniformity first, then compare absorbance against each reference.';
  } else if (step.action === 'image') {
    summary = !finished
      ? (zh ? '正在曝光。相机完成本孔作业后才返回像素。' : 'Exposing this field. Pixels arrive when the camera finishes.')
      : previous ? (zh ? `${step.well} 混匀前后色差从 ${previous.gap_dn} 变为 ${step.gap_dn} DN。`
        : `${step.well} gap changed from ${previous.gap_dn} to ${step.gap_dn} DN after mixing.`)
      : (zh ? `左侧 ${step.left_dn}，右侧 ${step.right_dn}，相差 ${step.gap_dn} DN。`
        : `Left ${step.left_dn}, right ${step.right_dn}. The gap is ${step.gap_dn} DN.`);
    cue = zh ? '一条扫描指令依次拍摄 8 个孔。每个孔都有独立曝光和回执。'
      : 'One scan request runs eight camera jobs, each with its own exposure and receipt.';
    if (previous) cue = zh ? '对同一块板逐孔复拍，与首次图像并排比较。' : 'Compare each new image with the first exposure of this plate.';
    if (chartDone) {
      const top = images.slice(-8).sort((a,b) => b.gap_dn-a.gap_dn)[0];
      cue = zh ? `本轮最大色差为 ${top.well} 的 ${top.gap_dn} DN。${next.action === 'MIX' ? '超过上限，转去混匀。' : '进入读板核对。'}`
        : `Peak gap ${top.gap_dn} DN at ${top.well}. ${next.action === 'MIX' ? 'Above limit. Mix next.' : 'Check absorbance next.'}`;
    }
  } else if (step.action === 'read') {
    summary = finished ? reading(step) : (zh ? '同时采集 8 个孔的读数，等待读板仪回执。' : 'Waiting for the reader to return all eight values.');
    cue = cmd.action === 'RECHECK' ? (zh ? '首次读数超出容差，原板留在此工区独立复核。' : 'The first reading was out of range. Recheck this plate in the same zone.')
      : (zh ? '比较每个孔的读数与这块板的目标值。' : 'Compare each reading with its per-plate target.');
    if (chartDone && next.action === 'RECHECK') cue = zh ? '偏差超过容差，Gemini 要求再次读板。' : 'Outside tolerance. Gemini requested a repeat reading.';
    if (chartDone && closed(next)) cue = next.action === 'HOLD'
      ? (zh ? '复测仍超出容差。Gemini 将这块板留检。' : 'The repeat was also outside tolerance. Gemini held this plate for review.')
      : (zh ? '色差和吸光度偏差均在容差内。Gemini 接受这块板。' : 'Both checks are within tolerance. Gemini accepted this plate.');
  } else if (step.kind === 'handling' || step.action === 'arm_transfer') {
    const src = endpointLabel(zh, step.source);
    const dst = endpointLabel(zh, step.target);
    summary = finished
      ? (zh ? `PF400 已完成从 ${src} 到 ${dst} 的导轨搬运与抓放。` : `PF400 completed transfer from ${src} to ${dst}.`)
      : (zh ? `工位舱门开启，PF400 正沿导轨从 ${src} 抓放至 ${dst}。` : `Station access open. PF400 transferring plate from ${src} to ${dst}.`);
    cue = step.direction === 'load'
      ? (zh ? '先开舱门或伸出托盘，PF400 再放板并安全闭合。' : 'Access opens before placement and closes before the run starts.')
      : (zh ? '作业完成后打开舱门，PF400 取板转至泊位或板架。' : 'After processing, access opens so the arm can retrieve the plate.');
  } else {
    const returning = step.maglev_handoff?.dst_island === 'D1';
    summary = step.action === 'mix'
      ? (zh ? (finished ? '振荡结束，等待同板复拍。' : '振荡器正在处理同一块色板。') :
        (finished ? 'Mixing complete. Re-image this plate next.' : 'The shaker is mixing this plate.'))
      : (zh ? (finished ? '已收到到站回执。' : '跨区转运中，尚未确认到站。') :
        (finished ? 'Arrival confirmed.' : 'In transit. Arrival is not yet confirmed.'));
    cue = returning ? (zh ? '回到成像工区，用同一台相机核对变化。' : 'Return to the same camera to check the effect.')
      : (zh ? `${worst.well} 左右相差 ${worst.gap_dn} DN，超过 ${run.limits.max_blue_gap_dn} DN。Gemini 选择混匀。`
        : `${worst.well} gap of ${worst.gap_dn} DN exceeds ${run.limits.max_blue_gap_dn} DN. Gemini chose to mix.`);
  }
  return {summary, cue};
}

export function renderOptics(els, run, step, zh, seek) {
  const start = step.t_start_s, end = step.t_end_s;
  const { operation, handling = 0, transport } = run.counts;
  const dev = {
    rgb_imager: zh ? 'RGB 成像仪' : 'RGB imager',
    plate_shaker: zh ? '微孔板振荡器' : 'Plate shaker',
    absorbance_reader: zh ? '吸光度读板仪' : 'Absorbance reader',
    planar_motor_platform: zh ? '磁悬浮转运' : 'Maglev transfer',
    pf400_z750: zh ? 'PF400 导轨机械臂' : 'PF400 rail arm',
  }[step.asset] || step.asset;
  els.budgetSummary.textContent = zh
    ? `${operation} 个仪器作业 · ${handling} 次机内转运 · ${transport} 次跨区转运 · ${run.decisions.length} 条模型指令`
    : `${operation} instrument jobs · ${handling} local handoffs · ${transport} transfers · ${run.decisions.length} model commands`;
  els.sourceBadge.textContent = zh ? 'Gemini 4 Neon xhigh · 仿真质检' : 'Gemini 4 Neon xhigh · Simulated QC';
  els.sideStep.textContent = els.stepCounter.textContent;
  els.sideRole.dataset.role = step.kind === 'transport' ? 'transport' : step.kind === 'handling' ? 'arm' : 'instrument';
  els.sideRole.textContent = step.kind === 'transport'
    ? (zh ? '跨区转运' : 'Transfer')
    : step.kind === 'handling'
      ? (zh ? '导轨机械臂' : 'Rail arm')
      : (zh ? '仪器作业' : 'Instrument job');
  els.sidePlate.hidden = !step.carrier_id;
  els.sidePlate.textContent = step.carrier_id ?? '';
  if (step.carrier_id) els.sidePlate.dataset.plate = step.carrier_id.toLowerCase();
  else delete els.sidePlate.dataset.plate;
  els.sideDevice.textContent = step.seat ? `${step.seat} · ${dev}` : dev;
  els.sideTime.textContent = `${start.toFixed(1)} → ${end.toFixed(1)} s`;
  els.sideTimeLapse.hidden = true;
  els.sideTitle.textContent = run.decisions[step.turn].action === 'RECHECK' ? (zh ? '复测吸光度' : 'Recheck absorbance') : choose(zh,step);
  els.sideCallout.hidden = false;
  els.sideCallout.dataset.kind = 'decision';
  els.sideCalloutLabel.textContent = zh ? 'Gemini 决策' : 'Gemini decision';
  els.dataHeading.textContent = zh ? `${step.lot} 色板 · 仪器读数` : `${step.lot} · Instrument readings`;
  nav(els,run,step,zh,seek);
  const panel = els.dispatchPanel;
  const meter = el('progress','qc-progress');
  meter.setAttribute('aria-label',zh ? '当前作业进度' : 'Current progress');
  meter.max = 1;
  const history = run.steps.slice(0,step.index).filter(s => s.lot === step.lot);
  const chart = el('div','qc-chart');
  const details = el('details','qc-receipt');
  const header = el('summary','');
  const raw = el('pre','');
  details.append(header,raw);
  const strip = el('div', 'qc-outcomes');
  panel.replaceChildren(chart, meter, strip, details);
  let previous;
  return phase => {
    const done = phase >= 1;
    const last = done && step.index === run.steps.length-1;
    const t = done ? end : Math.floor((start + (end-start)*phase)*10 + 1e-7) / 10;
    const label = (zh ? '仿真时间' : 'Sim time') + ' · ' + t.toFixed(1) + ' s';
    if (els.clock.textContent !== label || els.scrubber.getAttribute('aria-valuetext') !== label) {
      els.clock.textContent = label;
      els.scrubber.setAttribute('aria-valuetext',label);
    }
    if (els.scrubber.valueAsNumber !== t) els.scrubber.valueAsNumber = t;
    els.btnStart.disabled = els.btnPrev.disabled = t === 0;
    els.btnNext.disabled = last;
    meter.value = phase;
    if (done === previous) return;
    previous = done;
    els.verdictPill.hidden = !last;
    if (last) {
      delete els.verdictPill.dataset.verdict;
      els.verdictPill.textContent = zh ? '质检完成' : 'Inspection complete';
    }
    if (els.byCommand.getAttribute('aria-pressed') === 'true') commandHistory(els, run, step, done, zh, seek);
    const visible = done ? history.concat(step) : history;
    const {summary, cue} = describe(zh,run,step,visible,done);
    els.sideSummary.textContent = summary;
    els.sideCalloutText.textContent = cue;
    chart.replaceChildren(resultGrid(zh,run,step,visible,seek));
    const finished = run.decisions.filter(d => closed(d) && d.before_step <= step.index + Number(done));
    strip.replaceChildren(...finished.map(d => {
      const hold = d.action === 'HOLD';
      const b = el('button', hold ? 'is-held' : '', d.plate + ' ' + (hold ? (zh ? '留检' : 'Hold') : (zh ? '通过' : 'OK')));
      b.type = 'button';
      const holdStep = run.steps[d.before_step]?.turn === run.decisions.indexOf(d) ? d.before_step : d.before_step - 1;
      b.addEventListener('click', () => seek(holdStep));
      return b;
    }));
    header.textContent = (zh ? '查看回执' : 'View receipt') + ' · ' + step.job_id;
    details.hidden = !done;
    if (!done) details.open = false;
    raw.textContent = done ? JSON.stringify(step,null,2) : '';
  };
}
