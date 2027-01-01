import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const motionJS=readFileSync(new URL('../tilt/motion-v2.2.js',import.meta.url),'utf8');
const rollJS=readFileSync(new URL('../tilt/roll-v2.1.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../tilt/index.html',import.meta.url),'utf8');
const gameJS=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];

function rig({permission='granted',embedded=false,width=1024,height=768,angle=0,legacy,appleTouch=false,hash='#launcher'}={}){
  let now=0,frame,choose,requests=0,nextTimer=0;const timers=new Map(),listeners=new Map(),dom=new Map();
  function el(id){
    if(!dom.has(id))dom.set(id,{hidden:false,disabled:false,href:'../',textContent:'',events:{},
      addEventListener(k,f){this.events[k]=f;},setAttribute(){},querySelectorAll(){return ['next','again','center'].map(el);}});
    return dom.get(id);
  }
  const ctx=new Proxy({},{get(o,k){if(k==='createLinearGradient')return ()=>({addColorStop(){}});return o[k]??((...args)=>{for(const n of args)if(typeof n==='number')assert(Number.isFinite(n),'finite canvas '+k);});}});
  const Kit={ctx,W:width,H:height,init(){},firstPointer(){throw Error('Touch steering used');},guide(){throw Error('Finger guide used');},
    loop(f){frame=f;},tray(items,f){choose=f;return el('tray');}};
  const document={hidden:false,getElementById:el,querySelector:el,addEventListener(k,f){listeners.set('doc:'+k,f);}};
  const context=vm.createContext({document,Kit,console,performance:{now:()=>now},screen:{orientation:{angle,type:angle%180?'landscape-primary':'portrait-primary'}},orientation:legacy,navigator:{userAgent:appleTouch?'iPad':'Android',platform:appleTouch?'MacIntel':'Linux',maxTouchPoints:appleTouch?5:1},
    drawEmoji(){},location:{hash},Sound:new Proxy({},{get:()=>()=>{}}),clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),rand:(a,b)=>(a+b)/2,pick:x=>x[0],
    setTimeout:(f,ms)=>{let id=++nextTimer;timers.set(id,{f,at:now+ms});return id;},clearTimeout:id=>timers.delete(id),
    isSecureContext:true,DeviceMotionEvent:{requestPermission(){requests++;return permission==='error'?Promise.reject(Error('denied')):Promise.resolve(permission)}},
    addEventListener:(k,f)=>listeners.set(k,f),removeEventListener:(k,f)=>{if(listeners.get(k)===f)listeners.delete(k);}});
  context.window=context;context.self=context;context.top=embedded?{}:context;
  vm.runInContext(motionJS,context);vm.runInContext(rollJS,context);vm.runInContext(gameJS,context);
  const advance=(ms,raw)=>{
    now+=ms;
    if(raw!==undefined)listeners.get('devicemotion')?.({accelerationIncludingGravity:raw});
    for(const [id,t] of [...timers])if(t.at<=now){timers.delete(id);t.f();}
    frame(Math.min(ms/1000,.05),now/1000);
  };
  const steer=(raw,frames=20)=>{for(let i=0;i<frames;i++)advance(20,raw)};
  const pos=()=>JSON.parse(vm.runInContext('JSON.stringify(marble)',context));
  return {context,document,Kit,el,advance,steer,pos,click:()=>el('tiltBtn').events.click(),requests:()=>requests,choose:id=>choose(id),listeners,
    resize:(w,h)=>{Kit.W=w;Kit.H=h;Kit.onResize();},run:s=>vm.runInContext(s,context)};
}

// Physical vectors derived independently from the W3C device basis. A
// screen-right slope at 90° CCW is natural device -Y, NOT +Y.
// Proper acceleration (accelerometer) opposes the downhill gravity vector.
function rawFor(angle,dx,dy,sign=1,strength=4){
 const rad=angle*Math.PI/180,c=Math.cos(rad),s=Math.sin(rad);
 const x=-(dx*c+dy*s)*strength,y=(-dx*s+dy*c)*strength;
 return {x:x*sign,y:y*sign,z:Math.sqrt(9.81**2-Math.min(9.7**2,x*x+y*y))*sign};
}
const flat={x:0,y:0,z:9.81};
const near=(x,y,eps=.01)=>Math.abs(x-y)<eps;

test('permission is requested on gesture; no touch or simulation before valid sensor',async()=>{
 const r=rig();const p=r.pos();
 r.steer(rawFor(0,1,0));assert.deepEqual(r.pos(),p);assert.equal(r.requests(),0);
 await r.click();assert.equal(r.requests(),1);assert(!r.el('motionGate').hidden);
 r.steer({x:null,y:0,z:9.8});assert(!r.el('motionGate').hidden);assert.deepEqual(r.pos(),p);
 r.steer(flat,6);assert(r.el('motionGate').hidden);assert.deepEqual(r.pos(),p);
 r.steer(rawFor(0,1,0),35);assert(r.pos().x>p.x+20);assert(near(r.pos().y,p.y));
});
test('physical screen axes: four rotations × four slopes × both sensor polarities',()=>{
 const r=rig(),api=r.context.TiltMotion;
 for(const angle of [0,90,180,270])for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]])for(const sign of [1,-1]){
  const m=api.create();for(let i=0;i<8;i++)m.sample({x:0,y:0,z:sign*9.81},angle,20*i);
  let v;for(let i=8;i<48;i++)v=m.sample(rawFor(angle,dx,dy,sign),angle,20*i);
  assert.equal(v.state,'ready');
  assert(v.x*dx+v.y*dy>.8,'downhill at '+angle+' '+dx+','+dy+' sign '+sign);
  assert(Math.abs(v.x*dy-v.y*dx)<.001);
 }
});
test('iPad legacy landscape angle is normalized; modern fallback when legacy is stale',()=>{
 const api=rig().context.TiltMotion;
 assert.equal(api.resolveAngle(0,-90,true,'landscape-secondary'),270);
 assert.equal(api.resolveAngle(270,90,true,'landscape-primary'),90);
 assert.equal(api.resolveAngle(90,0,true,'landscape-primary'),90);
 assert.equal(api.resolveAngle(180,0,false,'portrait-secondary'),180);
 assert.equal(api.resolveAngle(undefined,-90,false,''),270);
});
test('actual inline game rolls correctly on the open diagnostic board in all screen directions',async()=>{
 for(const angle of [0,90,180,270])for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const r=rig({hash:'#motion-check',angle,width:angle%180?1180:820,height:angle%180?820:1180});await r.click();r.steer(flat,6);
  const p=r.pos();r.steer(rawFor(angle,dx,dy),28);const q=r.pos();
  assert((q.x-p.x)*dx+(q.y-p.y)*dy>20,'actual roll direction '+angle+' '+dx+','+dy);
  assert(Math.abs((q.x-p.x)*dy-(q.y-p.y)*dx)<.01);
  assert.match(r.el('motionStatus').textContent,/Motion ready/);
 }
});
test('starting already tilted does not swallow gravity, and recenter never neutralizes a held slope',async()=>{
 const r=rig({hash:'#motion-check'});const p=r.pos();await r.click();
 r.steer(rawFor(0,1,0,1,7),28);assert(r.el('motionGate').hidden);assert(r.pos().x>p.x+60);
 r.choose('center');const q=r.pos();r.steer(rawFor(0,-1,0,1,7),28);assert(r.pos().x<q.x-60);
});
test('denied or rejected permission shows retry; sensor cannot move it',async()=>{
 for(const permission of ['denied','error']){
  const r=rig({permission,embedded:true});const p=r.pos();await r.click();
  assert(!r.el('motionGate').hidden);assert.equal(r.el('tiltBtn').textContent,'Try again');assert.match(r.el('motionMessage').textContent,/Open separately/);
  assert(!r.listeners.has('devicemotion'));r.steer(rawFor(0,1,0));assert.deepEqual(r.pos(),p);
 }
});
test('initial timeout and both short and long sensor interruption recover without another tap',async()=>{
 const r=rig({hash:'#motion-check'});await r.click();r.advance(6001,{x:null,y:null,z:null});
 assert.equal(r.el('motionTitle').textContent,'No motion detected');assert(r.listeners.has('devicemotion'));
 r.steer(flat,6);assert(r.el('motionGate').hidden);
 r.steer(rawFor(0,1,0),24);r.advance(800);const p=r.pos();
 assert.equal(p.vx,0);assert(r.el('motionGate').hidden);assert.equal(r.el('motionStatus').textContent,'Tilt to resume');
 r.steer(rawFor(0,-1,0),24);assert(r.pos().x<p.x-20);
 r.advance(5000);assert.equal(r.el('motionTitle').textContent,'Motion paused');assert(!r.el('motionGate').hidden);assert(r.listeners.has('devicemotion'));
 const q=r.pos();r.steer(rawFor(0,1,0),24);assert(r.el('motionGate').hidden);assert(r.pos().x>q.x+20);assert.equal(r.requests(),1);
});
test('screen rotation in flight retains polarity, clears old velocity, does not recalibrate',async()=>{
 const r=rig({hash:'#motion-check'});await r.click();r.steer(flat,6);const p=r.pos();
 r.steer(rawFor(0,1,0),20);assert(r.pos().x>p.x+10);
 r.context.screen.orientation.angle=90;r.context.screen.orientation.type='landscape-primary';
 const q=r.pos();r.steer(rawFor(90,0,1),30);assert(r.el('motionGate').hidden);assert(r.pos().y>q.y+25);
 assert.equal(r.requests(),1);
});
test('visibility lifecycle resumes without a new permission prompt and preserves position',async()=>{
 const r=rig({hash:'#motion-check'});await r.click();r.steer(flat,6);r.steer(rawFor(0,1,0),20);
 r.document.hidden=true;r.listeners.get('doc:visibilitychange')();
 assert(!r.listeners.has('devicemotion'));const p=r.pos();r.advance(1000);assert.deepEqual(r.pos(),p);
 r.document.hidden=false;r.listeners.get('doc:visibilitychange')();
 assert(r.listeners.has('devicemotion'));r.steer(rawFor(0,-1,0),30);assert(r.pos().x<p.x-25);assert.equal(r.requests(),1);
});
test('wall contact slides and releases immediately on reverse tilt; no embedding in corners',async()=>{
 const r=rig();await r.click();r.steer(flat,6);
 r.run('marble.x=wallRects()[0].x-marble.r; marble.y=board().y+marble.r+30; marble.vx=marble.vy=0');
 const p=r.pos();r.steer(rawFor(0,1,0),120);assert(near(r.pos().x,p.x,.02));assert(r.run('TiltRoll.free(marble.x,marble.y,marble.r,board(),wallRects())'));
 r.steer(rawFor(0,Math.SQRT1_2,Math.SQRT1_2),48);assert(r.pos().y>p.y+30);
 const q=r.pos();r.steer(rawFor(0,-1,0),30);assert(r.pos().x<q.x-20);
 r.steer(rawFor(0,-Math.SQRT1_2,-Math.SQRT1_2),180);assert(r.run('TiltRoll.free(marble.x,marble.y,marble.r,board(),wallRects())'));
 const corner=r.pos();r.steer(rawFor(0,Math.SQRT1_2,Math.SQRT1_2),50);assert(Math.hypot(r.pos().x-corner.x,r.pos().y-corner.y)>40);
});
test('layout and position remain legal across repeated resize and rotation',async()=>{
 const r=rig();await r.click();r.steer(flat,6);r.steer(rawFor(0,0,1),30);const p=r.pos();
 r.resize(1024,768);assert.deepEqual(r.pos(),p,'same-size resize must not restart');
 r.resize(768,1024);assert(r.run('TiltRoll.free(marble.x,marble.y,marble.r,board(),wallRects())'));
 const q=r.pos();assert(q.y>100);r.resize(390,320);assert(r.run('TiltRoll.free(marble.x,marble.y,marble.r,board(),wallRects())'));
});
function geometry(r,level){
 r.run('loadLevel('+level+')');
 return JSON.parse(r.run('JSON.stringify({b:board(),walls:wallRects(),cup:point(LAYOUTS[level].cup),marble})'));
}
function route(roll,b,walls,m,cup,margin=0){
 const a=m.r+margin,step=Math.max(1,m.r*.48),q=[[m.x,m.y,0,0,-1]],seen=new Set(['0,0']);let end=-1;
 const legal=(x,y)=>roll.free(x,y,a,b,walls);
 for(let i=0;i<q.length;i++){
  const [x,y,gx,gy]=q[i];if(Math.hypot(x-cup.x,y-cup.y)<m.r*1.3){end=i;break;}
  for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const nx=x+dx*step,ny=y+dy*step,k=(gx+dx)+','+(gy+dy);
   if(!seen.has(k)&&legal(nx,ny)){seen.add(k);q.push([nx,ny,gx+dx,gy+dy,i]);}
  }
 }
 if(end<0)return null;const path=[];
 for(let i=end;i>=0;i=q[i][4])path.push(q[i].slice(0,2));
 return path.reverse();
}
test('all three mazes reachable at five viewport sizes; collision stress stays legal',()=>{
 const roll=rig().context.TiltRoll;
 let seed=19270;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/2**32;};
 let count=0;
 for(const [width,height] of [[390,844],[1024,768],[844,327],[320,300],[768,1024]])for(let level=0;level<3;level++){
  const {b,walls,cup,marble:m}=geometry(rig({width,height}),level);
  assert(roll.free(m.x,m.y,m.r,b,walls),'start legal');
  assert(route(roll,b,walls,m,cup),'accessible '+width+' '+height+' maze '+level);
  let ax=0,ay=0;
  for(let i=0;i<1800;i++){
   if(i%40===0){const theta=rand()*Math.PI*2;ax=Math.cos(theta);ay=Math.sin(theta);}
   roll.step(m,ax,ay,i%15===0?.05:.016,b,walls);count++;
   assert(roll.free(m.x,m.y,m.r,b,walls),'embedded '+width+' '+height+' maze '+level+' step '+i);
  }
 }
 assert.equal(count,27000);
});
test('physics can actually complete all three mazes on both iPad orientations',()=>{
 const roll=rig().context.TiltRoll;
 for(const [width,height] of [[1024,768],[768,1024]])for(let level=0;level<3;level++){
  const {b,walls,cup,marble:m}=geometry(rig({width,height}),level),path=route(roll,b,walls,m,cup,1.5);
  assert(path,'safe-margin path');
  for(const [tx,ty] of path.slice(1)){
   for(let i=0;i<220&&Math.hypot(tx-m.x,ty-m.y)>1.2;i++){
    const ax=Math.max(-1,Math.min(1,(tx-m.x)*.11-m.vx*.035));
    const ay=Math.max(-1,Math.min(1,(ty-m.y)*.11-m.vy*.035));
    roll.step(m,ax,ay,.02,b,walls);
   }
   assert(Math.hypot(tx-m.x,ty-m.y)<=1.2,'stuck navigating '+width+' maze '+level);
  }
  assert(Math.hypot(m.x-cup.x,m.y-cup.y)<m.r*1.55,'actually reached cup');
 }
});
test('no input forwarding, touch steering, or orientation event; assets have a fresh versioned path',()=>{
 assert(!/Kit\.firstPointer|deviceorientation|DeviceOrientationEvent|Kit\.guide/.test(gameJS));
 assert.match(gameJS,/DeviceMotionEvent\.requestPermission/);assert.match(gameJS,/ev\.accelerationIncludingGravity/);
 assert(!/fetch\(|postMessage\(|localStorage|sessionStorage/.test(gameJS+motionJS+rollJS));
 assert.match(html,/motion-v2\.2\.js/);assert.match(html,/roll-v2\.1\.js/);
});

// Model the specific on-device evidence: the previous iPad path mapped both
// axes backwards. Feed the opposite horizontal plane; z is unchanged.
test('iPad mirror correction: actual game rolls toward lowered edge in all four orientations', async()=>{
 for(const angle of [0,90,180,270])for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
  const r=rig({hash:'#motion-check',angle,legacy:angle===270?-90:angle,appleTouch:true,width:angle%180?1180:820,height:angle%180?820:1180});
  await r.click();r.steer(flat,6);const p=r.pos();const input=rawFor(angle,-dx,-dy);
  r.steer(input,28);const q=r.pos();
  assert((q.x-p.x)*dx+(q.y-p.y)*dy>20,'iPad roll '+angle+' '+dx+','+dy);
  assert(Math.abs((q.x-p.x)*dy-(q.y-p.y)*dx)<.01);
 }
});
