// Illustrations only. No synthetic readings are added to a recorded run.
const tau = Math.PI * 2;
const { sin, cos } = Math;

function circle(c,x,y,r,paint,stroke,width=1) {
  c.beginPath();
  c.arc(x,y,r,0,tau);
  if (paint) { c.fillStyle = paint; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = width; c.stroke(); }
}

function line(c,x,y,u,v,paint,width=2) {
  c.beginPath();
  c.moveTo(x,y);
  c.lineTo(u,v);
  c.lineWidth = width;
  c.strokeStyle = paint;
  c.stroke();
}

function sphere(c,x,y,r,light,base,shade) {
  const g = c.createRadialGradient(x-.34*r,y-.44*r,0,x,y,r);
  g.addColorStop(0,light);
  g.addColorStop(.58,base);
  g.addColorStop(1,shade);
  circle(c,x,y,r,g);
}

// Project two helical strands, drawing the rear half before the foreground.
function strand(c,rna,t,split) {
  const phase = x => x*.05 + t;
  for (let i=-16;i<=16;i++) {
    const x = 6*i, h = sin(phase(x))*22;
    const offset = Math.sign(x)*split*23;
    if (i || !split) line(c,x+offset,-h,x+offset,rna ? -h*.18 : h,rna ? '#9affdc' : '#b7eaff',3.2);
  }
  for (const front of [false,true]) {
    for (const sign of rna ? [-1] : [-1,1]) {
      for (let x=-99;x<99;x+=2) {
        const z = sign*cos(phase(x+1));
        if ((z>=0) !== front) continue;
        const shift = Math.sign(x)*split*23;
        const color = rna ? (front ? '#56efd4' : '#1a999e')
          : sign===1 ? (front ? '#73eaff' : '#2a93e0') : (front ? '#5298ff' : '#315dce');
        line(c,x+shift,sign*sin(phase(x))*22,x+2+shift,sign*sin(phase(x+2))*22,color,7+1.8*z);
      }
    }
  }
}

function specimen(c,kind,t,change,index) {
  if (kind==='dna' || kind==='rna') {
    strand(c,kind==='rna',t,change);
  } else if (kind==='cell') {
    c.globalAlpha *= 1-change*.7;
    sphere(c,0,0,50,'#ffefce','#fba36e','#c85254');
    circle(c,0,0,46,null,'#ffddbaba',2);
    sphere(c,-6,5,21,'#ffcbbb','#d55567','#922e54');
    circle(c,0,9,7,'#8e2d54');
    for(let i=0;i<22;i++) {
      const a=i*2.4, r=30+10*sin(i*3.7);
      circle(c,r*cos(a),r*sin(a),1.8+sin(i),'#aa383c77');
    }
  } else if (kind==='lipid') {
    const radius = 45 + (index%2 ? -13 : 13)*change;
    circle(c,0,0,radius,'#ffbf5036','#ffdb87',2);
    strandCore(c,'#71eedd',.4);
    for(let i=0;i<22;i++) {
      const a=i*tau/22;
      line(c,(radius-12)*cos(a),(radius-12)*sin(a),radius*cos(a),radius*sin(a),'#ffc562',3);
      sphere(c,radius*cos(a),radius*sin(a),6,'#fffbd9','#ffc552','#da7534');
    }
  } else if (kind==='protein') {
    strandCore(c,'#b9a5ff',change);
  } else if (kind==='molecule') {
    const initial = c.globalAlpha;
    for (let i=0;i<6;i++) {
      const a=i*tau/6, b=(i+1)*tau/6;
      const shift = (cos(a)>0 ? 1 : -1)*change*22;
      if (i===1 || i===4) c.globalAlpha *= 1-change;
      line(c,40*cos(a)+shift,40*sin(a),40*cos(b)+shift,40*sin(b),'#9accff',6);
      c.globalAlpha = initial;
    }
    for (let i=0;i<6;i++) {
      const a=i*tau/6;
      sphere(c,40*cos(a)+(cos(a)>0 ? 1 : -1)*change*22,40*sin(a),13,'#defaff','#6eb7ff','#3552ac');
    }
    line(c,40+change*22,0,66+change*22,0,'#99d7fc',6);
    sphere(c,68+change*22,0,12,'#ffd3b7','#ff7969','#ae353f');
  } else if (kind==='solvent') {
    const plus = index%2===0;
    sphere(c,0,0,33,'#ccffff',plus ? '#459afa' : '#21b2a4',plus ? '#2042aa' : '#076a8c');
    line(c,-11,0,11,0,'white',4);
    if (plus) line(c,0,-11,0,11,'white',4);
  }
}

function strandCore(c,paint,change) {
  for(let i=0;i<=96;i++) {
    const u=i/96, a=u*tau;
    const x=(1-change)*(32*cos(3*a)+15*sin(7*a))+change*(u-.5)*138;
    const y=(1-change)*(36*sin(2*a)+8*cos(5*a))+change*14*sin(3*a);
    circle(c,x,y,6, sin(4*a)<-.2 ? '#735add' : paint);
    circle(c,x-1,y-2,2.2,'#ffffff55');
  }
}

// A circular field is shared by the overview, comparison and lineage drawings.
const positions = [
  [0,0,1],[-.54,-.41,.72],[.55,.4,.76],[.21,-.69,.58],[-.25,.7,.54],
  [-.73,.24,.55],[.7,-.27,.48],[.24,.6,.38],[-.22,-.68,.43],[-.36,.29,.38],
  [.29,-.36,.4],[-.1,-.38,.31],
];
const strands = [
  [0,0,1],[-.48,-.43,.64],[.48,.43,.64],[.18,-.76,.42],[-.18,.76,.42],[-.76,.2,.38],
  [.76,-.2,.38],
];
const beam = '#6edcff', response = '#78ffcd';

function field(c,kind,x,y,r,t,{change=0,interaction=false,count=12}={}) {
  c.save();
  c.translate(x,y);
  c.scale(r/180,r/180);
  const g=c.createRadialGradient(-45,-75,0,0,0,180);
  g.addColorStop(0,'#255790');
  g.addColorStop(.76,'#133965');
  g.addColorStop(1,'#0c2347');
  circle(c,0,0,188,'#aacfff20','#83b5e566',1);
  circle(c,0,0,180,g,'#c8eaff99',2);
  c.clip();
  for(let i=0;i<130;i++){
    const d=179*Math.sqrt((i+.5)/130), a=i*2.4;
    circle(c,d*cos(a)+3*sin(t+i),d*sin(a)+3*cos(.7*t+i),.6+1.3*(i%5)/5,'#b1e2ff35');
  }
  const scan = -171+342*(.5-.5*cos(1.4*t));
  const nucleic = kind==='dna'||kind==='rna';
  const pulse=.5-.5*cos(3*t);
  if(kind==='solid') {
    const fall = interaction ? Math.exp(-1.35*t) : change;
    for(let i=0;i<9*count;i++) {
      const a=i*2.4+(interaction ? t*1.7*(1-fall) : t*.08);
      const d=158*Math.sqrt((i+.5)/(9*count));
      const px=d*cos(a);
      const py=(1-fall)*d*sin(a)+fall*(.99-.18*(i%7)/7)*Math.sqrt(164**2-px**2);
      sphere(c,px,py,4+i%7,'#e2f7ff',i%3 ? '#75baf7':'#ffc17c',i%3 ? '#3663c3':'#cf733d');
    }
  } else {
    if (kind==='solvent' && change) {
      line(c,-180,-160+105*change,180,-160+105*change,'#b5eaff',3);
      c.fillStyle='#081d405e';
      c.fillRect(-180,-180,360,20+105*change);
    }
    const layout = nucleic ? strands : positions;
    for(let i=Math.min(count,layout.length)-1;i>=0;i--) {
      const [x0,y0,size]=layout[i];
      let px=x0*176+sin(t+i*7)*5, py=y0*176+cos(.7*t+i*5)*5;
      if(kind==='solvent'){
        py=py*(1-.36*change)+change*52;
        if(interaction) {
          const dx=sin(2*t)*(i%2 ? -1 : 1);
          line(c,px-24*dx,py,px+22*dx,py,i%2 ? '#65ffd388' : '#6acedf88',2);
          px+=dx*28;
        }
      }
      c.save();
      c.translate(px,py);
      const hit=interaction && kind==='cell' && py<scan;
      if(hit) circle(c,0,0,55*size,null,response,2.6);
      const scale = size*(nucleic ? 1.15 : .91);
      c.scale(scale,scale);
      c.rotate((nucleic ? -.66+i*.04 : i*1.7) + .13*sin(t*.6+i));
      if (kind==='solvent') c.rotate(-i*1.7);
      c.globalAlpha *= i===0||hit ? 1 : nucleic ? .12+.89*size : .38+.68*size;
      specimen(c,kind,t*.64+i,change,i);
      if(interaction && kind==='dna') {
        for(let j=-2;j<=2;j++) {
          const bx=36*j, by=sin(.05*bx+t*.64+i)*12;
          const glow=c.createRadialGradient(bx,by,0,bx,by,22);
          glow.addColorStop(0,response);
          glow.addColorStop(1,'#78ffcd00');
          circle(c,bx,by,22*pulse,glow);
          circle(c,bx,by,1+4*pulse,response);
        }
      }
      c.restore();
    }
  }
  if(interaction) {
    if(kind==='solvent'){
      for (const sign of [-1,1]){
        const dx = sign*32*cos(2*t);
        const y = sign*94;
        const color = sign===1 ? response : beam;
        line(c,-26,y,26,y,color,2);
        line(c,dx,y,dx-Math.sign(dx)*8,y-6,color,2);
        line(c,dx,y,dx-Math.sign(dx)*8,y+6,color,2);
      }
    } else if(kind==='cell'){
      const band=c.createLinearGradient(0,scan-54,0,scan);
      band.addColorStop(0,'#74ffde00');
      band.addColorStop(1,'#74ffde55');
      c.fillStyle=band;
      c.fillRect(-180,scan-54,360,54);
      line(c,-180,scan,180,scan,response,2);
    } else if (kind==='lipid' || kind==='protein' || kind==='molecule' || kind==='dna') {
      c.globalAlpha = .45+.55*pulse;
      line(c,-180,0,0,0,'#4cbcff77',18);
      line(c,-180,0,0,0,beam,6);
      if (kind==='lipid') {
        for(let i=-3;i<=3;i++) line(c,0,0,183*cos(.4*i),183*sin(.4*i),response,1.6+.9*sin(8*t+i));
      } else if (kind!=='dna') line(c,0,0,180,0,response,2.5);
      circle(c,0,0,5+3*pulse,'white');
    }
  }
  c.restore();
}

function arrow(c,x,y,u,v,t) {
  c.save();
  c.translate(x,y);
  c.rotate(Math.atan2(v-y,u-x));
  const length=Math.hypot(v-y,u-x);
  line(c,0,0,length,0,'#91b7e4',2);
  line(c,length-9,-7,length,0,'#91b7e4',2);
  line(c,length-9,7,length,0,'#91b7e4',2);
  circle(c,(length-6)*(t%2)/2,0,4,'#c1f3ff');
  c.restore();
}

function illustration(c,kind,view,t,text) {
  c.lineJoin = c.lineCap = 'round';
  const caption = key => text('sample_'+kind+'_'+key);
  const label = (value,x,y,color='white',width=218) => {
    c.textAlign='center';
    c.textBaseline='middle';
    c.font='500 19px "Gill Sans", "PingFang SC", sans-serif';
    c.fillStyle=color;
    c.fillText(value,x,y,width);
  };
  if (view==='mix') {
    field(c,kind,260,195,175,t);
  } else if (view==='history') {
    field(c,kind,135,175,105,t,{count:6});
    label(text('sample_parent'),135,312);
    for (const [i,cy] of [86,288].entries()) {
      arrow(c,245,174,345,cy,t);
      field(c,kind,428,cy,69,t+i,{count:3});
      label(text('sample_child')+' '+(i+1),428,cy+91);
    }
  } else if (view==='change') {
    const change = .38+.62*(1-Math.exp(-t));
    field(c,kind,128,170,97,t);
    field(c,kind,392,170,97,t,{change});
    arrow(c,239,170,281,170,t);
    label(caption('before'),128,304);
    label(caption('after'),392,304);
  } else {
    if (kind==='rna') {
      // A schematic profile shares its colour and timing with the visible fragments.
      field(c,kind,130,162,108,t,{change:1});
      const wave=t%5/5;
      const profile = x => {
        const peak = (center,width) => Math.exp(-(((x-center)/width)**2));
        return 229 - 45*peak(.16,.056) - 84*peak(.45,.05) - 133*peak(.78,.044);
      };
      line(c,279,230,480,230,'#86a2c6',1.5);
      c.beginPath();
      for(let i=0;i<=200;i++) c.lineTo(279+i,profile(i/200));
      c.strokeStyle=response;
      c.lineWidth=3;
      c.stroke();
      const x=279+200*wave;
      line(c,x,84,x,230,'#b9daff99');
      circle(c,x,profile(wave),5,'white');
    } else field(c,kind,260,160,144,t,{interaction:true});
    label(caption('input'),136,351,beam);
    label(caption('output'),385,351,response);
    arrow(c,233,351,283,351,t);
  }
}


export function initSampleExplorer(section, text) {
  const canvas = section.querySelector('canvas');
  const ctx = canvas.getContext('2d');
  const play = section.querySelector('.sample-play');
  const components = section.querySelector('.sample-components');
  const options = [...components.querySelectorAll('[data-component]')];
  const detail = section.querySelector('.component-detail');
  let selected = options.find(option => option.getAttribute('aria-pressed') === 'true').dataset.component;
  const tabs = [...section.querySelectorAll('[data-view]')];
  const mobileNote = section.querySelector('.sample-mobile-note');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let view = 'mix', paused = motion.matches, visible = false;
  let elapsed = paused ? 5 : 0, frame = 0, previous = 0;
  function draw() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.max(1.5, Math.min(window.devicePixelRatio || 1, 2));
    const inset = 76;
    const bottom = 8;
    const scale = Math.min(w/520,(h-inset-bottom)/400);
    if (canvas.width !== Math.round(w*ratio) || canvas.height !== Math.round(h*ratio)) {
      canvas.width = Math.round(w*ratio);
      canvas.height = Math.round(h*ratio);
    }
    ctx.setTransform(ratio,0,0,ratio,0,0);
    ctx.clearRect(0,0,w,h);
    ctx.translate((w-520*scale)/2,inset+(h-inset-bottom-400*scale)/2);
    ctx.scale(scale,scale);
    illustration(ctx,selected,view,elapsed,text);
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
    detail.textContent = text('component_'+selected);
    section.querySelector('.sample-properties').textContent = text('component_'+selected+'_fields');
    section.querySelector('#sample-mix-note').textContent = text('component_'+selected+'_detail');
    for (const mode of ['change','action','history']) {
      section.querySelector('#sample-'+mode+'-note').textContent = text('sample_'+selected+'_'+mode);
    }
    const note = section.querySelector('#sample-'+view+'-note');
    mobileNote.replaceChildren(...Array.from(note.childNodes, node => node.cloneNode(true)));
    schedule();
  }
  function select(mode) {
    view = mode;
    elapsed = paused ? 5 : .32;
    for (const tab of tabs) tab.setAttribute('aria-pressed',String(tab.dataset.view === view));
    canvas.setAttribute('aria-labelledby','sample-name sample-'+view);
    canvas.setAttribute('aria-describedby','sample-'+view+'-note');
    update();
  }
  for (const option of options) option.addEventListener('click',()=>{
    selected = option.dataset.component;
    for (const other of options) other.setAttribute('aria-pressed', String(other === option));
    select(view);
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
