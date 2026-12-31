import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';
const motionJS=readFileSync(new URL('../tilt/motion-v2.js',import.meta.url),'utf8');
const html=readFileSync(new URL('../tilt/index.html',import.meta.url),'utf8');
const gameJS=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].at(-1)[1];

function rig({permission='granted',embedded=false,width=1024,height=768}={}){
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
  const context=vm.createContext({document,Kit,console,performance:{now:()=>now},screen:{orientation:{angle:0}},
    drawEmoji(){},location:{hash:'#launcher'},Sound:new Proxy({},{get:()=>()=>{}}),clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),rand:(a,b)=>(a+b)/2,pick:x=>x[0],
    setTimeout:(f,ms)=>{let id=++nextTimer;timers.set(id,{f,at:now+ms});return id;},clearTimeout:id=>timers.delete(id),
    isSecureContext:true,DeviceMotionEvent:{requestPermission(){requests++;return permission==='error'?Promise.reject(Error('denied')):Promise.resolve(permission)}},
    addEventListener:(k,f)=>listeners.set(k,f),removeEventListener:(k,f)=>{if(listeners.get(k)===f)listeners.delete(k);}});
  context.window=context;context.self=context;context.top=embedded?{}:context;
  vm.runInContext(motionJS,context);vm.runInContext(gameJS,context);
  const advance=(ms,raw)=>{
    now+=ms;
    if(raw!==undefined)listeners.get('devicemotion')?.({accelerationIncludingGravity:raw});
    for(const [id,t] of [...timers])if(t.at<=now){timers.delete(id);t.f();}
    frame(Math.min(ms/1000,.05),now/1000);
  };
  const steer=(raw,frames=20)=>{for(let i=0;i<frames;i++)advance(20,raw)};
  const pos=()=>JSON.parse(vm.runInContext('JSON.stringify(marble)',context));
  return {context,document,Kit,el,advance,steer,pos,click:()=>el('tiltBtn').events.click(),requests:()=>requests,choose:id=>choose(id),listeners,
    run:s=>vm.runInContext(s,context)};
}

test('permission requested only from enable tap; no simulation until calibrated',async()=>{
  const r=rig();const p=r.pos();
  r.steer({x:-6,y:0,z:8});assert.deepEqual(r.pos(),p);assert.equal(r.requests(),0);
  await r.click();assert.equal(r.requests(),1);assert.equal(r.el('motionGate').hidden,false);
  r.steer({x:null,y:0,z:9.8});assert.equal(r.el('motionGate').hidden,false);
  r.steer({x:0,y:0,z:9.8},7);assert.equal(r.el('motionGate').hidden,true);
  assert.deepEqual(r.pos(),p);
  r.steer({x:-4,y:0,z:9});assert(r.pos().x>p.x+25);assert.equal(r.pos().y,p.y);
});
test('denied/rejected motion permission has visible retry and no false play',async()=>{
 for(const permission of ['denied','error']){
  const r=rig({permission,embedded:true});const p=r.pos();await r.click();
  assert.equal(r.el('motionGate').hidden,false);assert.equal(r.el('tiltBtn').textContent,'Try again');
  assert.match(r.el('motionMessage').textContent,/Open separately/);
  assert(!r.listeners.has('devicemotion'));r.steer({x:-5,y:0,z:9});assert.deepEqual(r.pos(),p);
 }
});
test('permission granted but missing/invalid samples times out; stale motion stops',async()=>{
  let r=rig();await r.click();r.advance(6001,{x:null,y:null,z:null});
  assert.equal(r.el('motionTitle').textContent,'No motion detected');assert.equal(r.el('motionGate').hidden,false);
  r=rig();await r.click();r.steer({x:0,y:0,z:9.8},7);r.steer({x:-5,y:0,z:9});
  r.advance(1300);const p=r.pos();assert.equal(r.el('motionTitle').textContent,'Motion paused');assert.equal(p.vx,0);
  r.advance(1000);assert.deepEqual(r.pos(),p);
});
test('portrait, landscape-left/right and inverted sensor polarity map correctly',()=>{
 const r=rig();const api=r.context.TiltMotion;
 for(const [angle,raw] of [[0,{x:-4,y:0,z:9}],[90,{x:0,y:4,z:9}],[180,{x:4,y:0,z:9}],[270,{x:0,y:-4,z:9}]]){
  for(const sign of [1,-1]){
   const m=api.create();for(let i=0;i<8;i++)m.sample({x:0,y:0,z:sign*9.8},angle,i*20);
   let v;for(let i=8;i<40;i++)v=m.sample(Object.fromEntries(Object.entries(raw).map(([k,n])=>[k,n*sign])),angle,i*20);
   assert.equal(v.state,'ready');assert(v.x>.65,'rightward at '+angle+' sign '+sign);assert(Math.abs(v.y)<1e-8);
  }
 }
 for(const [angle,raw] of [[0,{x:0,y:4,z:9}],[90,{x:4,y:0,z:9}],[180,{x:0,y:-4,z:9}],[270,{x:-4,y:0,z:9}]]){
   const m=api.create();for(let i=0;i<8;i++)m.sample({x:0,y:0,z:9.8},angle,i*20);
   let v;for(let i=8;i<40;i++)v=m.sample(raw,angle,i*20);
   assert(v.y>.65,'downward at '+angle);assert(Math.abs(v.x)<1e-8);
 }
});
test('calibration, low-pass/dead zone, rotation, recenter and visibility lifecycle',async()=>{
  const r=rig();await r.click();r.steer({x:0,y:0,z:9.8},8);
  const p=r.pos();r.steer({x:.1,y:.1,z:9.8});assert.deepEqual(r.pos(),p);
  r.context.screen.orientation.angle=90;r.advance(20,{ x:0,y:0,z:9.8 });
  assert.equal(r.el('motionGate').hidden,false);r.steer({x:0,y:0,z:9.8},8);assert.equal(r.el('motionGate').hidden,true);
  r.choose('center');assert.equal(r.el('motionGate').hidden,false);
  r.steer({x:0,y:0,z:9.8},8);assert.equal(r.el('motionGate').hidden,true);
  r.document.hidden=true;r.listeners.get('doc:visibilitychange')();
  assert(!r.listeners.has('devicemotion'));assert.equal(r.el('motionTitle').textContent,'Motion paused');
  r.document.hidden=false;await r.click();r.steer({x:0,y:0,z:9.8},8);assert.equal(r.el('motionGate').hidden,true);
  assert.equal(r.el('gateHome').href,'https://launch.raisedcurious.com/');
});
test('each original layout has a ball-width route in portrait and short landscape',()=>{
  for(const [width,height] of [[390,844],[1024,768],[844,327],[320,300],[768,1024]]){
    const r=rig({width,height});
    for(let level=0;level<3;level++){
      r.run('loadLevel('+level+')');
      const {b,walls,cup,marble}=JSON.parse(r.run('JSON.stringify({b:board(),walls:wallRects(),cup:point(LAYOUTS[level].cup),marble})'));
      const a=marble.r,step=Math.max(2,a*.48);
      const valid=(x,y)=>x>=b.x+a&&x<=b.x+b.w-a&&y>=b.y+a&&y<=b.y+b.h-a&&!walls.some(w=>Math.hypot(x-Math.max(w.x,Math.min(x,w.x+w.w)),y-Math.max(w.y,Math.min(y,w.y+w.h)))<a);
      assert(valid(marble.x,marble.y),'start accessible');
      const q=[[marble.x,marble.y,0,0]],seen=new Set(['0,0']);let success=false;
      for(let i=0;i<q.length;i++){
        const [x,y,gx,gy]=q[i];if(Math.hypot(x-cup.x,y-cup.y)<a*1.55){success=true;break;}
        for(const [dx,dy] of [[1,0],[-1,0],[0,1],[0,-1]]){
          const nx=x+dx*step,ny=y+dy*step,k=(gx+dx)+','+(gy+dy);
          if(!seen.has(k)&&valid(nx,ny)){seen.add(k);q.push([nx,ny,gx+dx,gy+dy]);}
        }
      }
      assert(success,'reachable level '+level+' at '+width+'×'+height);
    }
  }
});
test('actual integration has no touch steering, no orientation-angle sensor, no third-party motion export',()=>{
 assert(!/Kit\.firstPointer|deviceorientation|DeviceOrientationEvent|Kit\.guide/.test(gameJS));
 assert.match(gameJS,/DeviceMotionEvent\.requestPermission/);
 assert.match(gameJS,/ev\.accelerationIncludingGravity/);
 assert(!/fetch\(|postMessage\(|localStorage|sessionStorage/.test(gameJS+motionJS));
});
