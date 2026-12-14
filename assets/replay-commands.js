// Only recorded operator argument lists can produce a panel command.
// Historical CLI projections are labelled separately by the caller.
export function panelCommand(args) {
  return ['python3', '-B', 'panel.py', ...args].join(' ');
}

function node(tag, cls, text) {
  const n = document.createElement(tag);
  n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

export function commandBox(lines, label, zh) {
  const box = node('div', 'rs-cmd-box');
  const head = node('div', 'rs-cmd-head');
  const copy = node('button', 'rs-cmd-copy', zh ? '复制' : 'Copy');
  copy.type = 'button';
  copy.dataset.rsCopyCmd = '';
  copy.addEventListener('click', async () => {
    try {
      const text = lines.join('\n');
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(text);
      else {
        const area = document.createElement('textarea');
        area.value = text;
        area.readOnly = true;
        area.style.position = 'fixed';
        document.body.append(area);
        try {
          area.select();
          if (!document.execCommand('copy')) throw new Error('Copy unavailable');
        } finally {
          area.remove();
          copy.focus({ preventScroll: true });
        }
      }
      copy.textContent = zh ? '已复制' : 'Copied';
    } catch {
      copy.textContent = zh ? '请手动复制' : 'Select to copy';
    }
    setTimeout(() => { copy.textContent = zh ? '复制' : 'Copy'; }, 1500);
  });
  head.append(node('span', 'rs-cmd-label', label), copy);
  const pre = node('pre', 'rs-cmd-pre');
  pre.append(node('code', '', lines.map(line => '$ ' + line).join('\n')));
  box.append(head, pre);
  return box;
}

// A disposition is issued at the last reading's boundary. A scan on
// the next plate may share the same time, but belongs to the next step.
export function dispositionAfter(run, step) {
  const next = run.decisions?.[step.turn + 1];
  if (next?.before_step !== step.index + 1 || !['HOLD', 'ACCEPT'].includes(next.action)) return null;
  if (run.steps?.[next.before_step]?.turn === step.turn + 1) return null;
  return next;
}

// Render one command per model turn. For a multi-job turn, attach its
// history to the first event. The current event always shows the full call.
function pastCall(row, args, turn) {
  const code = node('code', 'rs-past-call', '$ ' + panelCommand(args));
  code.dataset.turn = turn;
  row.append(code);
}

export function mountTimedCommand(els, run, step, zh) {
  const trace = els.traceList;
  const group = node('div', 'rs-timed-call');
  const decision = run.decisions?.[step.turn];
  const cmd = decision ? [decision.plate, decision.action] : step.command;
  const turn = decision ? step.turn : step.index;
  for (const row of trace.children) {
    const event = run.steps[Number(row.firstElementChild?.dataset.rsTraceIdx)];
    // Rows are reused while scrubbing. Drop all future calls on rewind.
    for (const old of row.querySelectorAll('.rs-past-call')) old.remove();
    if (!event || event.index >= step.index) continue;
    if (run.decisions) {
      const issued = run.decisions[event.turn];
      if (issued.before_step === event.index && event.turn !== turn) {
        pastCall(row, [issued.plate, issued.action], event.turn);
      }
      const close = dispositionAfter(run, event);
      if (close) {
        pastCall(row, [close.plate, close.action], event.turn + 1);
      }
    } else {
      pastCall(row, event.command, event.index);
    }
  }
  const index = turn + 1;
  const total = decision ? run.decisions.length : run.steps.length;
  const label = zh ? 'Agent 实际调用' : 'Recorded agent command';
  const box = commandBox([panelCommand(cmd)], `${label} · ${index}/${total}`, zh);
  const caption = node('p', 'rs-call-context');
  const first = decision?.before_step ?? step.index;
  const count = decision ? run.steps.filter(s => s.turn === turn).length : 1;
  const part = count > 1
    ? zh ? ` · 指令内第 ${step.index-first+1}/${count} 项` : ` · Event ${step.index-first+1}/${count} in this call`
    : '';
  const at = decision?.at_s ?? step.receipt.start_s;
  const when = zh ? `${at.toFixed(1)} s 发出` : `Sent at ${at.toFixed(1)} s`;
  caption.textContent = when + part;
  const result = node('div', 'rs-command-result');
  group.append(box, caption, result);
  els.currentCommand.replaceChildren(group);

  // Time scrub within a job does not rebuild the whole trace. Explicitly
  // clear any late receipt, including zero-duration accept/hold decisions.
  let previous;
  return phase => {
    const done = phase >= 1;
    if (done === previous) return;
    previous = done;
    result.replaceChildren();
    if (!done) {
      result.append(node('span', 'rs-awaiting', zh ? '等待本步回执' : 'Awaiting receipt'));
      return;
    }
    const details = node('details', 'rs-step-cli');
    const receipt = decision ? step : step.receipt;
    const ref = decision ? step.job_id : `${step.carrier_id} → ${step.receipt.confirmed}`;
    details.append(node('summary', '', (zh ? '查看回执 · ' : 'Receipt · ') + ref),
      node('pre', 'rs-cli-pre', JSON.stringify(receipt, null, 2)));
    result.append(details);
    const closing = dispositionAfter(run, step);
    if (closing) {
      const choice = zh ? '收到读数后，Agent 调用' : 'Agent command after reading';
      result.append(commandBox([panelCommand([closing.plate, closing.action])],
        `${choice} · ${index + 1}/${total}`, zh));
    }
  };
}
