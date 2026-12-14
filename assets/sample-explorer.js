// Explanatory artwork only. Recorded readings and sample IDs stay in the replay.
const tau = 2 * Math.PI;
const ease = x => {
  const t = Math.min(1, Math.max(0, x));
  return t * t * (3 - 2 * t);
};

function suspension() {
  // Keep the same distribution when resizing, pausing or switching languages.
  let seed = 417;
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  return Array.from({ length: 168 }, (_, i) => ({
    bead: i % 3 === 0, phase: random() * tau, radial: Math.sqrt(random()) * .89,
    height: random(), size: .7 + random() * .53, speed: .8 + random() * .44,
  }));
}

// Reuse the component icons as schematic glyphs. These are not molecular structures from a run.
function componentArtwork(button) {
  if (button.dataset.component === 'solvent') {
    // The liquid is already drawn by the vessel. Only ions belong inside it.
    return (ctx, size, angle, index) => {
      const positive = index % 2 === 0;
      const r = size * .28;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, tau);
      ctx.fillStyle = positive ? '#2464ad' : '#008782';
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(-r*.52, 0);
      ctx.lineTo(r*.52, 0);
      if (positive) {
        ctx.moveTo(0, -r*.52);
        ctx.lineTo(0, r*.52);
      }
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 3;
      ctx.stroke();
    };
  }
  const paths = [...button.querySelectorAll('svg path, svg circle, svg ellipse')].map(node => {
    const attr = name => Number(node.getAttribute(name));
    const shape = new Path2D(node.getAttribute('d') || '');
    if (node.localName !== 'path') {
      shape.ellipse(attr('cx'),attr('cy'),attr('r')||attr('rx'),attr('r')||attr('ry'),0,0,tau);
    }
    const paint = node.getAttribute('fill');
    const color = paint === 'url(#cell-membrane)' ? '#ffd29c' : paint === 'url(#cell-nucleus)' ? '#ef866d' : paint;
    return { shape, color, stroke:node.getAttribute('stroke'), width:attr('stroke-width') };
  });
  return (ctx,size,angle) => {
    ctx.save();
    ctx.rotate(angle);
    ctx.scale(size/100,size/100);
    ctx.translate(-50,-50);
    ctx.lineJoin = ctx.lineCap = 'round';
    for (const {shape,color,stroke,width} of paths) {
      if (color && color !== 'none') { ctx.fillStyle=color; ctx.fill(shape); }
      if (stroke) { ctx.strokeStyle=stroke; ctx.lineWidth=width; ctx.stroke(shape); }
    }
    ctx.restore();
  };
}

function illustration(ctx, particles, view, time, text, small, artwork) {
  const { sin, cos } = Math;
  const phase = time % 8;
  const progress = ease(phase / 5);
  const wave = view === 'action' ? sin(time * 10) * 4 : 0;
  const settling = view === 'change' ? progress : 0;
  const mixing = view === 'action' ? 1 - progress : 0;
  const ink = '#314e80';
  const fill = (paint, stroke, width = 1) => {
    if (paint) { ctx.fillStyle = paint; ctx.fill(); }
    if (stroke) { ctx.lineWidth = width; ctx.strokeStyle = stroke; ctx.stroke(); }
  };
  const ellipse = (x,y,rx,ry,paint,stroke,width) => {
    ctx.beginPath();
    ctx.ellipse(x,y,rx,ry,0,0,tau);
    fill(paint,stroke,width);
  };
  const gradient = (g, stops) => {
    stops.forEach(([offset,color]) => g.addColorStop(offset,color));
    return g;
  };
  const across = stops => gradient(ctx.createLinearGradient(-110,0,110,0),stops);
  function label(name,x,y,align='center') {
    ctx.fillStyle = ink;
    ctx.font = '500 ' + (small ? 23 : 17) + 'px "Gill Sans", "PingFang SC", sans-serif';
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(name,x,y);
  }
  function callout(key,x,y,right,color) {
    const edge = right ? (small ? 462 : 486) : 134;
    ctx.beginPath();
    ctx.moveTo(x,y);
    ctx.lineTo(edge,y);
    fill(null,'#819ec5',1.3);
    ellipse(x,y,4,4,color,'white',1.6);
    label(text(key),edge+(right?10:-10),y+1,right?'left':'right');
  }

  // Local vessel coordinates. Project the circular cross-section onto an ellipse.
  function vessel(x,y,scale,level,portion=1) {
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(scale,scale);
    const shadow = ctx.createRadialGradient(0,0,0,0,0,149);
    shadow.addColorStop(0,'#5e82bf70');
    shadow.addColorStop(1,'#769cce00');
    ctx.save();
    ctx.translate(4,312);
    ctx.scale(1.15,.29);
    ellipse(0,0,149,149,shadow);
    ctx.restore();
    const shell = new Path2D('M-110 0 C-110 -39 110 -39 110 0 V290 C110 341 -110 341 -110 290 Z');
    ctx.fillStyle = across([[0,'#96b5d2'],[.03,'#ecf9ff'],[.09,'#c9dfef'],[.28,'#eff8ffaa'],[.63,'#fafdffbb'],[.9,'#d6e8f8'],[.98,'#abcbe2'],[1,'#7597b8']]);
    ctx.fill(shell);
    ctx.strokeStyle='#82a1c1';
    ctx.lineWidth=1.4;
    ctx.stroke(shell);
    ellipse(0,290,108,32,'#8dbbde75','#769fc5',1.3);
    ellipse(0,286,103,28,'#d1e7fe','#ffffff',2);
    const depth = 283 - level;
    if (depth > .2) {
      const liquid = ctx.createLinearGradient(0,level,0,315);
      liquid.addColorStop(0,'#b6edff');
      liquid.addColorStop(.5,'#88d0f6');
      liquid.addColorStop(1,'#4d9bcf');
      ctx.beginPath();
      ctx.ellipse(0,level,103,25,0,Math.PI,tau);
      ctx.lineTo(103,283);
      ctx.ellipse(0,283,103,27,0,0,Math.PI);
      ctx.closePath();
      fill(liquid,'#599cc9');
      ellipse(0,283,102,26,'#356ead40');
      ellipse(0,level,103,25,'#c6f4ff','#4c9bc3',1.4);
      ellipse(0,level,99,22,'#9ae4fa','#ebffff',2);
      const cloud = artwork ? [] : particles.slice(0,Math.round(portion*particles.length)).map(p => {
        const spin = view === 'action' ? time*2.8 : time*.055;
        const angle = p.phase + spin*p.speed;
        const z = p.radial*sin(angle);
        const drift = view === 'action' ? .5 + .46*sin(time*2*p.speed+p.height*tau) : p.height;
        const fall = p.bead ? ease((settling + mixing)*p.speed*1.24) : 0;
        const h = drift*(1-fall)+(1-.1*p.height)*fall;
        return {x:96*p.radial*cos(angle),y:level+z*24 + 6+(depth-13)*h,z,p};
      }).sort((a,b)=>a.z-b.z);
      if (artwork) {
        // Distribute the symbols across the liquid, keeping a margin at the glass wall.
        for (let i=0; i<10; i++) {
          const p = particles[i];
          const a = time*.37 + p.phase;
          const row = Math.floor(i / 2.5);
          const columns = row % 2 === 0 ? 3 : 2;
          const x = (i % 5 - (columns === 3 ? 1 : 3.5))*60 + sin(a)*9;
          const y = level + 27 + row*48 + cos(a)*6 + (i%2 ? 5 : -2);
          ctx.save();
          ctx.translate(x,y);
          ctx.globalAlpha = .85 + .15*cos(a);
          artwork(ctx,40+10*p.height, p.phase + .35*sin(a), i);
          ctx.restore();
        }
      }
      for (const dot of cloud) {
        const {x,y,z,p} = dot;
        const r = (p.bead ? 6.6 : 2.9)*p.size*(1+.13*z);
        ctx.globalAlpha = (.83+.16*z)*ease(depth/20);
        if (p.bead) {
          const bead = ctx.createRadialGradient(x-r*.34,y-r*.42,.15,x,y,r);
          bead.addColorStop(0,'#d8f4ff');
          bead.addColorStop(.32,'#619bfa');
          bead.addColorStop(.78,'#285bb7');
          bead.addColorStop(1,'#183e8a');
          ellipse(x,y,r,r,bead);
        } else ellipse(x,y,r,r,'#ee982d','#fff0bd',.65);
      }
      ctx.globalAlpha=1;
      ctx.beginPath();
      ctx.ellipse(0,level,103,25,0,0,Math.PI);
      fill(null,'#f2ffffbb',2);
    }
    ctx.fillStyle = across([[0,'#406b8d66'],[.05,'#fff1'],[.09,'#fff9'],[.14,'#fff2'],[.23,'#fff0'],[.79,'#fff0'],[.9,'#ffffff66'],[.96,'#4176b73d'],[1,'#fff8']]);
    ctx.fill(shell);
    for(let i=0;i<11;i++){
      ctx.beginPath();
      ctx.moveTo(-89,54+i*22);
      ctx.lineTo(i%2 ? -80 : -70,56+i*22);
      fill(null,'#527ea5bb',1.6);
    }
    ellipse(0,0,111,30,'#e6f5ffc4','#789cbb',2);
    ellipse(0,0,109,28,null,'#fff',3);
    ellipse(0,0,103,24,'#bcd7eb44','#9dbbd3',1.3);
    ctx.restore();
  }
  if (view === 'history') {
    const branch = ease((phase-.4)/3);
    const sourceScale = .71, childScale = .39;
    const drop = 200*.25*(sourceScale/childScale)**2;
    vessel(132,95,sourceScale,83+100*branch,1-.5*branch);
    label(text('sample_parent'),132,357);
    for (const [i,cy] of [119,299].entries()) {
      ctx.beginPath();
      ctx.moveTo(217,207);
      ctx.bezierCurveTo(316,207,302,cy,409,cy);
      fill(null,'#afc6e3',2);
      ctx.setLineDash([5,11]);
      ctx.lineDashOffset=-time*23;
      fill(null,'#3d66ab',3);
      ctx.setLineDash([]);
      ctx.beginPath();
      ctx.moveTo(398,cy-6);ctx.lineTo(409,cy);ctx.lineTo(398,cy+6);
      fill(null,'#3d66ab',2);
      vessel(470,cy-56,childScale,283-drop*branch,.25*branch);
      label(text('sample_child')+' '+(i+1),470,cy+94);
    }
    return;
  }
  if (view === 'mix') {
    vessel(310,68,.8,87);
    return;
  }
  const top = 59;
  if (view === 'action') {
    ctx.beginPath();
    ctx.roundRect(152+wave,346,316,40,12);
    fill('#354d75');
    ctx.beginPath();
    ctx.roundRect(152+wave,332,316,36,12);
    fill('#819abc');
    ellipse(310+wave,348,136,24,'#567398');
    ellipse(434+wave,376,4,4,'#6cf4de');
  }
  vessel(310+wave,top,1,87+settling*41);
  if (view === 'change') {
    ctx.setLineDash([5,5]);
    ellipse(310,top+87,103,25,null,'#597ea2',1.5);
    ctx.setLineDash([]);
    callout('sample_surface',392,131,true,'#209aba');
    callout('sample_sediment',242,303+settling*35,false,'#285bb7');
    for(const x of [267,310,353]){
      const position = (time*.46+x*.019)%1;
      ctx.globalAlpha = sin(Math.PI*position)*.78;
      const y=126-position*79+settling*38;
      ctx.beginPath();
      ctx.moveTo(x,y+26);
      ctx.bezierCurveTo(x+10,y+15,x-10,y+10,x,y);
      fill(null,'#4096ba',2);
    }
    ctx.globalAlpha=1;
  } else {
    callout('sample_shaking',175+wave,357,false,'#3d5fa3');
    callout('sample_suspended',367,205,true,'#285bb7');
    for (const sign of [-1,1]) {
      ctx.save();
      ctx.translate(310+wave,237);
      ctx.scale(sign,sign);
      ctx.beginPath();
      ctx.moveTo(-58,14);
      ctx.bezierCurveTo(-67,-48,-20,-74,34,-48);
      ctx.lineTo(20,-46);ctx.moveTo(34,-48);ctx.lineTo(27,-61);
      fill(null,'#ffffffeb',3.5);
      ctx.restore();
    }
  }
}

export function initSampleExplorer(section, text) {
  const canvas = section.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const play = section.querySelector('.sample-play');
  const components = section.querySelector('.sample-components');
  const options = [...components.querySelectorAll('[data-component]')];
  const detail = components.querySelector('.component-detail');
  const glyphs = new Map(options.map(o => [o.dataset.component, componentArtwork(o)]));
  let selected = options.find(option => option.getAttribute('aria-pressed') === 'true').dataset.component;
  const tabs = [...section.querySelectorAll('[data-view]')];
  const mobileNote = section.querySelector('.sample-mobile-note');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const particles = suspension();
  let view = 'mix', paused = motion.matches, visible = false;
  let elapsed = paused ? 5 : 0, frame = 0, previous = 0;
  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const scale = view === 'mix' ? Math.min(w/630, (h-130)/304) : Math.min(w/620, h/422);
    if (canvas.width !== Math.round(w*ratio) || canvas.height !== Math.round(h*ratio)) {
      canvas.width = Math.round(w*ratio);
      canvas.height = Math.round(h*ratio);
    }
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,w,h);
    ctx.translate((w-620*scale)/2,(h-422*scale)/2 - (view === 'mix' ? 10 : 0));
    ctx.scale(scale,scale);
    // Fade between independent cycles instead of reversing a transfer or evaporation.
    const t = elapsed % 8;
    ctx.save();
    if (view !== 'mix' && !paused) ctx.globalAlpha = Math.min(ease(t/.32),ease((8-t)/.32));
    illustration(ctx, particles, view, elapsed, text, w < 470, view === 'mix' && glyphs.get(selected));
    ctx.restore();
  }
  function tick(now) {
    if (previous && now-previous >= 32) {
      elapsed += Math.min(now-previous,100)/1000;
      previous = now;
      draw();
    } else if (!previous) previous = now;
    frame = requestAnimationFrame(tick);
  }
  function schedule() {
    cancelAnimationFrame(frame);
    previous = 0;
    if (!visible || document.hidden) return;
    draw();
    if (!paused) frame = requestAnimationFrame(tick);
  }
  function update() {
    play.dataset.paused = String(paused);
    play.setAttribute('aria-label',text(paused ? 'sample_start' : 'sample_stop'));
    components.hidden = view !== 'mix';
    section.querySelector('#inert-open').hidden = view !== 'action';
    detail.textContent = text('component_'+selected+'_detail');
    const note = section.querySelector('#sample-'+view+'-note');
    mobileNote.replaceChildren(...Array.from(note.childNodes, node => node.cloneNode(true)));
    schedule();
  }
  function select(mode) {
    view = mode;
    elapsed = paused ? 5 : .32;
    for (const tab of tabs) tab.setAttribute('aria-pressed',String(tab.dataset.view === view));
    canvas.setAttribute('aria-labelledby','sample-'+view);
    canvas.setAttribute('aria-describedby','sample-'+view+'-note');
    update();
  }
  for (const option of options) option.addEventListener('click',()=>{
    selected = option.dataset.component;
    for (const other of options) other.setAttribute('aria-pressed', String(other === option));
    detail.textContent = text('component_'+selected+'_detail');
    schedule();
  });
  for (const tab of tabs) tab.addEventListener('click',()=>select(tab.dataset.view));
  for (const link of document.querySelectorAll('.how-layers a[href="#samples"]')) {
    link.addEventListener('click',()=>select(link.dataset.i18n === 'dc_dynamics' ? 'change' : 'mix'));
  }
  play.addEventListener('click',()=>{ paused = !paused; update(); });
  motion.addEventListener('change',()=>{ paused = motion.matches; select(view); });
  document.addEventListener('visibilitychange',schedule);
  new ResizeObserver(schedule).observe(canvas);
  new IntersectionObserver(([entry])=>{
    visible = entry.isIntersecting;
    schedule();
  }).observe(section);
  update();
  return update;
}
