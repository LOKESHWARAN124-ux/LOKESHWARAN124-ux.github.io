/* Hero model: a pre-engineered steel building that erects itself, from slab and
   columns to wall cladding and roof sheeting. Drag or use the arrow keys to orbit.
   A short finishing sequence (exploded, frame, assembled) plays once at the end.
   The poster image stays in place if the script or the canvas is unavailable. */
(() => {
"use strict";
// Orthographic construction model. X is the gable span, Y runs along the bays,
// and Z is elevation. Each assembly carries its own movement and drawing order.
const stages = [
  'Foundations & slab', 'Steel columns', 'Roof trusses', 'Bracing & purlins',
  'Wall cladding', 'Roof sheeting', 'Doors & finishing'
];
const homeAngle = 0.87;
const homeElevation = 0.43;
const halfWidth = 6.4, halfLength = 9, eave = 5.1, ridge = 7.25, bays = 5;
const bay = 2 * halfLength / bays;
const roof = x => ridge - Math.abs(x) * (ridge - eave) / halfWidth;
const limit = value => Math.min(1, Math.max(0, value));
const smooth = value => value * value * (3 - 2 * value);

function createBuilding() {
  const groups = [];
  function group(stage, order, anchor, kind, motion = {}, normal = null) {
    const assembly = {stage, order, anchor, kind, motion, normal, shapes: []};
    groups.push(assembly);
    return assembly;
  }
  function shape(part, points, fill, stroke = null, weight = 1) {
    part.shapes.push({points, fill, stroke, weight});
  }
  function line(part, a, b, color, weight = 1) {
    shape(part, [a, b], null, color, weight);
  }
  function block(part, x, y, z, w, d, h, colors) {
    const a = [x-w/2,y-d/2,z], b = [x+w/2,y-d/2,z], c = [x+w/2,y+d/2,z], f = [x-w/2,y+d/2,z];
    const up = p => [p[0],p[1],z+h];
    // Backface culling keeps closed solids correct throughout a full orbit.
    for (const [u,v,normal,shade] of [[a,b,[0,-1,0],1],[b,c,[1,0,0],2],[c,f,[0,1,0],1],[f,a,[-1,0,0],2]]) {
      part.shapes.push({points:[u,v,up(v),up(u)],fill:colors[shade],normal});
    }
    shape(part,[up(a),up(b),up(c),up(f)],colors[0]);
  }
  const ground = group(-1,0,[0,0,-1],'ground');
  for (let x=-10;x<=10;x++) line(ground,[x,-12,-.29],[x,12,-.29],x%2?'#28414b':'#33505a',.55);
  for (let y=-12;y<=12;y++) line(ground,[-10,y,-.29],[10,y,-.29],y%2?'#28414b':'#33505a',.55);
  const floorColors=['#8b9a9a','#596e74','#697e82'];
  for (let i=0;i<bays;i++) {
    const y=halfLength-bay*(i+.5);
    const slab=group(0,.09+i*.12,[0,y,0],'base',{lift:.55});
    block(slab,0,y,-.15,halfWidth*2+.5,bay,.28,floorColors);
    line(slab,[-halfWidth-.2,y+bay/2,.135],[halfWidth+.2,y+bay/2,.135],'#697f84',.65);
  }
  const apron=group(0,.72,[0,-halfLength-1,0],'base',{lift:.3});
  block(apron,-.4,-halfLength-1.05,-.2,7.8,2.1,.31,floorColors);

  for (let i=0;i<=bays;i++) {
    const y=halfLength-i*bay;
    const order=i/(bays+1);
    const gold=i===bays || i===0;
    const metal=gold?'#e9a767':'#c8dce0', shadow=gold?'#996543':'#628897';
    for (const side of [-1,1]) {
      const x=side*halfWidth;
      const foot=group(0,order,[x,y,0],'foot',{lift:.7});
      block(foot,x,y,-.22,.86,.86,.52,['#c0c9c4','#7f9397','#94a3a2']);
      block(foot,x,y,.30,.58,.53,.075,['#b8c9c6','#71878e','#809a9c']);
      const col=group(1,order,[x,y,eave/2],'steel',{hinge:y>0?-1:1});
      block(col,x,y,.375,.14,.28,eave-.375,[metal,shadow,metal]);
      for (const edge of [-.14,.14]) block(col,x,y+edge,.375,.36,.045,eave-.375,[metal,shadow,metal]);
      const knee=group(2,order,[x,y,eave-.2],'steel',{lift:2.9,explode:[0,0,1.55]});
      shape(knee,[[x,y,eave-.85],[x,y,eave+.02],[x-side*.8,y,roof(x-side*.8)-.38]],shadow,metal,.8);
    }
    const truss=group(2,order,[0,y,eave+.6],'steel',{lift:2.9,explode:[0,0,1.55]});
    for (let j=0;j<8;j++) {
      const a=-halfWidth+2*halfWidth*j/8, b=a+2*halfWidth/8;
      const atop=[a,y,roof(a)],btop=[b,y,roof(b)];
      const abot=[a,y,roof(a)-.60],bbot=[b,y,roof(b)-.60];
      line(truss,atop,btop,shadow,4.3); line(truss,atop,btop,metal,2.25);
      line(truss,abot,bbot,metal,2.35);
      line(truss,atop,abot,shadow,1.25);
      line(truss,j%2?abot:atop,j%2?btop:bbot,metal,1.6);
    }
    line(truss,[halfWidth,y,eave],[halfWidth,y,eave-.6],metal,1.5);
    if (i===bays) continue;
    const near=y-bay;
    const secondary=group(3,order,[0,y-bay/2,eave],'steel',{extendY:y,explode:[0,0,2.5]});
    for (let j=0;j<=8;j++) {
      const x=-halfWidth+2*halfWidth*j/8;
      line(secondary,[x,near,roof(x)+.08],[x,y,roof(x)+.08],'#a0bec3',1.7);
    }
    for (const side of [-1,1]) {
      const x=side*halfWidth;
      const rail=group(3,order,[x,y-bay/2,2.4],'steel',{extendY:y,explode:[side*.4,0,0]});
      for (const z of [1.4,3.1,4.6]) line(rail,[x,near,z],[x,y,z],'#a5c1c5',1.5);
      if (i===0 || i===bays-1) {
        line(rail,[x,near,.4],[x,y,eave-.08],'#c8d6c9',1.5);
        line(rail,[x,near,eave-.08],[x,y,.4],'#c8d6c9',1.5);
        line(secondary,[x,near,eave+.1],[0,y,ridge+.1],'#92afb5',1.0);
        line(secondary,[x,y,eave+.1],[0,near,ridge+.1],'#92afb5',1.0);
      }
    }
  }

  // Each wall bay is a complete panel with a plinth, corrugations and clerestory.
  const wallX=halfWidth+.20, wallY=halfLength+.16;
  function wallSurface(part, map, u0, u1, base, top, fill, stroke) {
    shape(part,[map(u0,base),map(u1,base),map(u1,top),map(u0,top)],fill,stroke,.8);
  }
  for (const side of [-1,1]) {
    const x=side*wallX;
    const map=(y,z)=>[x,y,z];
    for (let i=0;i<bays;i++) {
      const a=-wallY+(2*wallY/bays)*i, b=-wallY+(2*wallY/bays)*(i+1);
      const part=group(4,(bays-1-i)*.12,[x,(a+b)/2,2.5],'skin',
        {arrival:[side*2.5,0,.5],explode:[side*2.9,0,.15]},[side,0,0]);
      wallSurface(part,map,a,b,.13,eave+.12,i%2?'#51929b':'#599aa1','#8eb4b4');
      for(let k=1;k<12;k++) {
        const u=a+(b-a)*k/12;
        line(part,map(u,.28),map(u,eave+.1),'#3e7c86',.74);
      }
      wallSurface(part,map,a,b,.13,.48,'#a4aba0','#bdc1b4');
      wallSurface(part,map,a+.12,b-.12,3.4,4.40,'#284a5b','#bad0ce');
      for(let k=0;k<4;k++) {
        const w=(b-a-.24)/4, u=a+.12+k*w;
        wallSurface(part,map,u+.04,u+w-.04,3.47,4.34,k%2?'#53808c':'#476f7c');
        shape(part,[map(u+.04,4.34),map(u+w-.04,4.34),map(u+w-.04,4.09),map(u+.08,3.61)],'#6295a0');
      }
    }
  }
  for (const end of [-1,1]) {
    const y=end*wallY, map=(x,z)=>[x,y,z], normal=[0,end,0];
    for (let i=0;i<8;i++) {
      const a=-wallX+2*wallX*i/8, b=a+2*wallX/8;
      const part=group(4,.08+i*.06,[(a+b)/2,y,2.5],'skin',
        {arrival:[0,end*2.5,.5],explode:[0,end*3,.15]},normal);
      shape(part,[map(a,.13),map(b,.13),map(b,roof(b)+.16),map(a,roof(a)+.16)],i%2?'#779ca0':'#81a5a5','#8eb5b5',.65);
      for(let k=1;k<6;k++) {
        const u=a+(b-a)*k/6;
        line(part,map(u,.29),map(u,roof(u)+.16),'#648b91',.72);
      }
      wallSurface(part,map,a,b,.13,.47,'#b7b9aa');
    }
    const door=group(6,.06,[0,y,2],'facadeDetail',
      {arrival:[0,end*.9,1.1],explode:[0,end*3,.15]},normal);
    const doorMap=(x,z)=>[x,y+end*.045,z];
    const left=end<0?-3.75:-2.5, right=end<0?1.35:2.5;
    wallSurface(door,doorMap,left-.16,right+.16,.14,3.77,'#d59e65','#5a534d');
    wallSurface(door,doorMap,left,right,.15,3.57,'#435d65','#2a414b');
    for(let z=.28;z<3.52;z+=.18) line(door,doorMap(left+.04,z),doorMap(right-.04,z),'#81959a',.8);
    wallSurface(door,doorMap,3.2,4.38,.14,2.55,'#e5b073','#4f6870');
    wallSurface(door,doorMap,3.36,4.22,1.35,2.36,'#345a69','#f5d1a5');
    line(door,doorMap(3.34,1.12),doorMap(3.54,1.12),'#394854',1.4);
    wallSurface(door,doorMap,-1.4,1.4,5.23,5.94,'#365b65','#adbdb5');
    for(let z=5.34;z<5.91;z+=.14) line(door,doorMap(-1.3,z),doorMap(1.3,z),'#86a3a1',.9);
  }

  const overhang=.42;
  for (const side of [-1,1]) {
    const plane=(r,y,lift=0)=>[side*r,y,roof(r)+.22+lift];
    for(let i=0;i<bays;i++) {
      const start=-halfLength-overhang+i*(2*(halfLength+overhang)/bays);
      const end=start+2*(halfLength+overhang)/bays;
      const part=group(5,(bays-1-i)*.135+(side<0?.04:0),[side*halfWidth/2,(start+end)/2,6.3],'roof',
        {arrival:[side*1.1,0,3.4],explode:[side*.8,0,4.9]},[side*(ridge-eave)/halfWidth,0,1]);
      shape(part,[plane(0,start),plane(halfWidth+overhang,start),plane(halfWidth+overhang,end),plane(0,end)],
        side>0?(i%2?'#aac6bf':'#b0cbc3'):(i%2?'#88aeb1':'#90b5b6'),'#c2d5cd',.85);
      for(let k=0;k<11;k++) {
        const yy=start+k*(end-start)/11;
        line(part,plane(.04,yy,.015),plane(halfWidth+overhang,yy,.015),side>0?'#829e99':'#6a9198',.82);
      }
      if (i===1 || i===3) {
        for (const offset of [.22,.61]) {
          const yy=start+(end-start)*offset;
          shape(part,[plane(1.1,yy,.03),plane(4.75,yy,.03),plane(4.75,yy+.59,.03),plane(1.1,yy+.59,.03)],
            '#d8ece3','#637e81',.9);
          line(part,plane(2.9,yy,.04),plane(2.9,yy+.59,.04),'#99b4b0',.85);
        }
      }
      const edge=group(6,.25+i*.075,[side*(halfWidth+overhang),(start+end)/2,eave],'edge',
        {arrival:[side*.6,0,1.7],explode:[side*.8,0,4.9]},[side,0,.4]);
      line(edge,plane(halfWidth+overhang,start),plane(halfWidth+overhang,end),'#344f57',4.2);
      line(edge,plane(halfWidth+overhang,start,.08),plane(halfWidth+overhang,end,.08),'#d6dfcf',1.45);
      if(side>0) line(part,plane(0,start,.09),plane(0,end,.09),'#eff0db',2.2);
    }
    for(const end of [-1,1]) {
      const y=end*(halfLength+overhang);
      const fascia=group(6,.35,[side*halfWidth/2,y,6],'edge',
        {lift:1.6,explode:[side*.8,0,4.9]},[0,end,.4]);
      line(fascia,plane(0,y),plane(halfWidth+overhang,y),'#658185',4.5);
      line(fascia,plane(0,y,.09),plane(halfWidth+overhang,y,.09),'#e3e6cc',1.7);
      const pipe=group(6,.40,[side*wallX,end*(wallY-.25),2.5],'facadeDetail',
        {growZ:true,explode:[side*2.9,0,.15]},[side,0,0]);
      const x=side*(wallX+.09), yy=end*(wallY-.25);
      line(pipe,[x,yy,.18],[x,yy,eave],'#384f58',3.4);
      line(pipe,[x,yy,.18],[x,yy,eave],'#c1c9bc',1.7);
    }
  }
  return groups;
}

function drawBuilding(ctx, groups, {progress, angle, elevation, spread, frame}) {
  // Work in a fixed logical drawing area, independently of display pixel density.
  const c=Math.cos(angle), s=Math.sin(angle), ce=Math.cos(elevation), se=Math.sin(elevation);
  // Leave headroom for lifted roof members and for the steeper orbit angles.
  const hoist = smooth(limit(Math.min((progress*7-1.45)/.5,(3.5-progress*7)/.5)));
  const liftRoom = .20 * Math.sin(Math.PI * progress) + .08*hoist;
  const scale=21/(1+.5*spread+Math.max(0,elevation-homeElevation)*.78+liftRoom);
  const y0=231+12*spread+26*hoist;
  const project=(x,y,z)=>[300+(x*c+y*s)*scale,y0+((x*s-y*c)*se-z*ce)*scale];
  const depth=(x,y,z)=>(x*s-y*c)*ce+z*se;
  ctx.clearRect(0,0,600,380);
  ctx.lineJoin='round'; ctx.lineCap='round';
  const items=[];
  for(const g of groups) {
    const q=g.stage<0?1:smooth(limit((progress*stages.length-g.stage-g.order*.64)/.42));
    if(!q) continue;
    const m=g.motion, out=m.explode||[0,0,0], arrive=m.arrival||[0,0,m.lift||0];
    const shell=g.kind==='skin'||g.kind==='roof'||g.kind==='edge'||g.kind==='facadeDetail';
    const exposure=g.normal?depth(...g.normal):1;
    const opacity=shell?(1-frame)*(1-spread*(g.kind==='skin'?.54:.18)):1;
    if(opacity<.005) continue;
    const dx=arrive[0]*(1-q)+out[0]*spread, dy=arrive[1]*(1-q)+out[1]*spread, dz=arrive[2]*(1-q)+out[2]*spread;
    let layer=2;
    if(g.kind==='ground') layer=-2;
    else if(g.kind==='base'||g.kind==='foot') layer=-1;
    else if(shell) {
      const surfaces = {skin:3,facadeDetail:4,roof:5,edge:6};
      layer=exposure<0?1:surfaces[g.kind];
    }
    const zOrder=depth(g.anchor[0]+dx,g.anchor[1]+dy,g.anchor[2]+dz);
    items.push({g,q,dx,dy,dz,opacity,layer,zOrder});
  }
  items.sort((a,b)=>a.layer-b.layer || a.zOrder-b.zOrder);
  for(const item of items) {
    const {g,q,dx,dy,dz,opacity}=item;
    const m=g.motion;
    ctx.globalAlpha=opacity*Math.min(q*6,1);
    const tilt=m.hinge ? (1-q)*Math.PI/2*m.hinge : 0;
    const ct=Math.cos(tilt), st=Math.sin(tilt);
    for(const shape of g.shapes) {
      if(shape.normal && depth(...shape.normal)<=0) continue;
      ctx.beginPath();
      for(let i=0;i<shape.points.length;i++) {
        let [x,y,z]=shape.points[i];
        if(tilt) {
          const baseY=y-g.anchor[1], baseZ=z-.375;
          y=g.anchor[1]+baseY*ct+baseZ*st;
          z=.375+baseZ*ct-baseY*st;
        }
        if(m.growZ) z=.27+(z-.27)*q;
        if(m.extendY!==undefined) y=m.extendY+(y-m.extendY)*q;
        const [px,py]=project(x+dx,y+dy,z+dz);
        if(i===0) ctx.moveTo(px,py); else ctx.lineTo(px,py);
      }
      if(shape.fill) {ctx.closePath();ctx.fillStyle=shape.fill;ctx.fill();}
      if(shape.stroke) {ctx.strokeStyle=shape.stroke;ctx.lineWidth=shape.weight;ctx.stroke();}
    }
    // A brief flash marks each steel member as it seats.
    if((g.stage===1||g.stage===2) && q>.80 && q<.999) {
      const f=1-Math.abs(q-.92)/.12;
      if(f>0) {
        const ends=g.stage===1?[[g.anchor[0],g.anchor[1],.45]]:[[-halfWidth,g.anchor[1],eave],[halfWidth,g.anchor[1],eave]];
        if(g.stage===1 || g.anchor[0]===0) for(const e of ends) {
          const [fx,fy]=project(...e);
          const glow=ctx.createRadialGradient(fx,fy,0,fx,fy,13);
          glow.addColorStop(0,'rgba(255,226,178,.95)');glow.addColorStop(.3,'rgba(240,168,92,.55)');glow.addColorStop(1,'rgba(240,168,92,0)');
          ctx.globalAlpha=f;ctx.fillStyle=glow;ctx.fillRect(fx-13,fy-13,26,26);
        }
      }
    }
    // Rigging is visible only while an individual truss is being lowered.
    if(g.stage===2 && g.anchor[0]===0 && q<.995) {
      const y=g.anchor[1], peak=ridge+1.18+dz;
      ctx.globalAlpha=opacity*Math.min(q*8,1,(1-q)*8);
      ctx.beginPath();
      ctx.moveTo(...project(-2.5,y,roof(2.5)+dz));
      ctx.lineTo(...project(0,y,peak));
      ctx.lineTo(...project(2.5,y,roof(2.5)+dz));
      ctx.moveTo(...project(0,y,peak));
      ctx.lineTo(...project(0,y,peak+1));
      ctx.strokeStyle='#edba7a';ctx.lineWidth=1;ctx.stroke();
    }
  }
  ctx.globalAlpha=1;
}


const viewer = document.querySelector('.frame-viewer');
if (!viewer) return;
const canvas = viewer.querySelector('canvas');
const ctx = canvas.getContext('2d');
if (ctx) mountViewer();

function mountViewer() {
  const building = createBuilding();
  const controls = viewer.querySelector('.model-controls');
  const range = controls.querySelector('input[type=range]');
  const phase = controls.querySelector('.build-phase');
  const index = controls.querySelector('.build-index');
  const play = controls.querySelector('.build-play');
  const playText = play.querySelector('span');
  const modes = controls.querySelectorAll('[data-view-choice]');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const duration = 14000;
  let progress = 1, playing = false, visible = true, entered = false;
  let angle = homeAngle, elevation = homeElevation, spread = 0, frame = 0;
  let targetAngle = angle, targetElevation = elevation, targetSpread = 0, targetFrame = 0;
  let frameId = 0, lastFrame = 0, pointer = null, dragging = false;
  let pixelWidth = 0, pixelHeight = 0;
  let touring = false, tourTime = 0;
  const tourLength = 9600;

  function updateControls() {
    const step = Math.max(0,Math.ceil(progress * stages.length) - 1);
    const name = progress >= 1 ? 'Construction complete' : stages[step];
    if (phase.textContent !== name) {
      phase.textContent = name;
      phase.classList.remove('is-new'); void phase.offsetWidth; phase.classList.add('is-new');
    }
    const ordinal = String(step + 1).padStart(2,'0') + ' / 07';
    if (index.textContent !== ordinal) index.textContent = ordinal;
    const value = Math.round(progress * 1000);
    if (Number(range.value) !== value) range.value = value;
    range.style.setProperty('--built', (progress * 100).toFixed(2) + '%');
    range.setAttribute('aria-valuetext', name + ', ' + Math.round(progress * 100) + '%');
    const action = reduce.matches ? (progress >= 1 ? 'Start stages' : 'Next stage') :
      (playing || touring ? 'Pause' : progress >= 1 ? 'Replay' : 'Play');
    if (playText.textContent !== action) {
      playText.textContent = action;
      play.setAttribute('aria-label', action + ' construction sequence');
    }
    play.dataset.action = playing || touring ? 'pause' : progress >= 1 ? 'replay' : 'play';
  }
  function setMode(mode) {
    viewer.dataset.view = mode;
    targetSpread = mode === 'exploded' ? 1 : 0;
    targetFrame = mode === 'frame' ? 1 : 0;
    modes.forEach(b => b.setAttribute('aria-pressed',String(b.dataset.viewChoice === mode)));
  }
  function requestDraw() {
    if (!frameId && visible && !document.hidden) frameId = requestAnimationFrame(paint);
  }
  function approach(current, goal, speed) {
    return Math.abs(current-goal) < .001 ? goal : current+(goal-current)*speed;
  }
  function paint(now) {
    frameId = 0;
    if (!visible || document.hidden) {lastFrame = 0; return;}
    const dt = lastFrame ? Math.min(80,now-lastFrame) : 0;
    lastFrame = now;
    if (playing) {
      progress = Math.min(1,progress+dt/duration);
      if (progress===1) { playing=false; touring=true; tourTime=0; }
      updateControls();
    }
    if (touring) {
      // Finishing sequence: one full orbit while the parts separate, strip back to
      // the frame and close up again. Any input hands control to the visitor.
      tourTime += dt;
      const t = Math.min(1, tourTime / tourLength);
      const mode = t < .07 ? 'assembled' : t < .40 ? 'exploded' : t < .70 ? 'frame' : 'assembled';
      if (viewer.dataset.view !== mode) setMode(mode);
      targetAngle = homeAngle + Math.PI * 2 * smooth(t);
      if (t === 1) { touring = false; angle -= Math.PI * 2; targetAngle = homeAngle; updateControls(); }
    }
    const speed = reduce.matches || dragging ? 1 : 1-Math.exp(-Math.max(10,dt)/125);
    angle = approach(angle,targetAngle,speed);
    elevation = approach(elevation,targetElevation,speed);
    spread = approach(spread,targetSpread,speed);
    frame = approach(frame,targetFrame,speed);
    const rect = canvas.getBoundingClientRect();
    const density = Math.min(2,window.devicePixelRatio||1);
    const w = Math.max(1,Math.round(rect.width*density)), h = Math.max(1,Math.round(rect.height*density));
    if (pixelWidth!==w || pixelHeight!==h) {
      canvas.width=w; canvas.height=h; pixelWidth=w; pixelHeight=h;
    }
    ctx.setTransform(w/600,0,0,h/380,0,0);
    // A small camera arc follows the sequence and settles back at the chosen view.
    const arc = !reduce.matches ? Math.sin(progress*Math.PI)*.12 : 0;
    drawBuilding(ctx,building,{progress,angle:angle+arc,elevation,spread,frame});
    if (playing || touring || angle!==targetAngle || elevation!==targetElevation || spread!==targetSpread || frame!==targetFrame) requestDraw();
    else lastFrame=0;
  }
  function setProgress(value) {
    endTour(); entered=true; playing=false; progress=Math.max(0,Math.min(1,value));
    setMode('assembled');
    updateControls(); requestDraw();
  }
  function endTour() {
    if (!touring) return;
    touring = false; targetAngle = angle; updateControls();
  }
  function togglePlayback() {
    entered=true;
    if (touring) { endTour(); setMode('assembled'); requestDraw(); return; }
    if (reduce.matches) {
      // Each press reveals the next completed stage without automatic movement.
      const next = progress>=1 ? 1 : Math.min(7,Math.floor(progress*7+.00001)+1);
      setProgress(next/7);
      return;
    }
    if (playing) playing=false;
    else {
      if (progress>=1) progress=0;
      setMode('assembled');
      playing=true;
    }
    lastFrame=0; updateControls(); requestDraw();
  }
  modes.forEach(button => button.addEventListener('click', () => {
    endTour(); entered=true; playing=false; progress=1;
    setMode(button.dataset.viewChoice);
    updateControls(); requestDraw();
  }));
  play.addEventListener('click',togglePlayback);
  range.addEventListener('input',() => setProgress(Number(range.value)/1000));
  function rotate(amount) {
    endTour(); entered=true; targetAngle+=amount; requestDraw();
  }
  viewer.querySelectorAll('[data-rotate]').forEach(button => button.addEventListener('click', () => rotate(Number(button.dataset.rotate)*Math.PI/6)));
  canvas.addEventListener('keydown',event=>{
    if (!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Home'].includes(event.key)) return;
    event.preventDefault(); endTour(); entered=true;
    if (event.key==='ArrowLeft' || event.key==='ArrowRight') rotate(event.key==='ArrowLeft'?-.22:.22);
    if (event.key==='ArrowUp' || event.key==='ArrowDown') targetElevation=Math.max(.22,Math.min(.70,targetElevation+(event.key==='ArrowUp'?.07:-.07)));
    if (event.key==='Home') {targetAngle=homeAngle;targetElevation=homeElevation;}
    requestDraw();
  });
  canvas.addEventListener('pointerdown',event=>{
    if (!event.isPrimary || event.button!==0) return;
    endTour();
    pointer={id:event.pointerId,x:event.clientX,y:event.clientY,angle:targetAngle,elevation:targetElevation};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove',event=>{
    if (!pointer || event.pointerId!==pointer.id) return;
    const dx=event.clientX-pointer.x,dy=event.clientY-pointer.y;
    if (!dragging && Math.abs(dx)+Math.abs(dy)<4) return;
    dragging=true;entered=true;canvas.classList.add('is-dragging');
    targetAngle=pointer.angle+dx*.012;
    if(event.pointerType!=='touch') targetElevation=Math.max(.22,Math.min(.7,pointer.elevation+dy*.005));
    requestDraw();
  });
  function endDrag(event) {
    if(!pointer || event.pointerId!==pointer.id) return;
    pointer=null;dragging=false;canvas.classList.remove('is-dragging');
  }
  canvas.addEventListener('lostpointercapture',endDrag);
  canvas.addEventListener('pointerup',endDrag);
  canvas.addEventListener('pointercancel',endDrag);
  reduce.addEventListener('change',()=>{
    if(reduce.matches) {endTour();setMode('assembled');playing=false;progress=1;}
    updateControls();requestDraw();
  });
  // The first build waits for the intro curtain so that no stage is missed.
  function begin() {
    if (entered) return;
    if (document.documentElement.classList.contains('is-loading')) {setTimeout(begin,150);return;}
    entered=true;
    if(!reduce.matches) {progress=0;playing=true;lastFrame=0;}
    updateControls();requestDraw();
  }
  function updateVisibility() {
    lastFrame=0;
    if(visible && !document.hidden) requestDraw();
    else if(frameId) {cancelAnimationFrame(frameId);frameId=0;}
  }
  document.addEventListener('visibilitychange',updateVisibility);
  if('IntersectionObserver' in window) {
    const observer=new IntersectionObserver(entries=>{
      const entry=entries[entries.length-1];
      visible=entry.isIntersecting;
      if(visible && !entered) begin();
      updateVisibility();
    },{threshold:0});
    observer.observe(viewer);
  }
  if('ResizeObserver' in window) new ResizeObserver(requestDraw).observe(canvas);
  else window.addEventListener('resize',requestDraw);
  controls.hidden=false;
  viewer.querySelector('.orbit-tools').hidden=false;
  canvas.hidden=false;
  viewer.querySelector('.model-poster').hidden=true;
  updateControls();requestDraw();
}

})();
