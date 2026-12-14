import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {test} from 'node:test';
const m=await import('data:text/javascript;base64,'+Buffer.from(readFileSync(new URL('../ricochet/model.js',import.meta.url))).toString('base64'));
const {createArena,findPath,clearAt,setDestination,setAim,steer,cast,trace,aimAt,shoot,tick,takeEvents,RADIUS,MAX_SPARKS}=m;
test('all arenas have clear spawns, reachable routes and targets outside walls',()=>{
 for(let arena=0;arena<3;arena++){const s=createArena({arena});assert(clearAt(s,s.rovers[0].x,s.rovers[0].y));assert(clearAt(s,s.rovers[1].x,s.rovers[1].y));assert(findPath(s,s.rovers[0],s.rovers[1]).length>3);for(const t of s.targets)assert(clearAt(s,t.x,t.y,40));
  assert(setDestination(s,500,500));for(const p of s.rovers[0].path)assert(clearAt(s,p.x,p.y,RADIUS+3));
  assert(!setDestination(s,NaN,5));assert(!setDestination(s,2,3,9));
 }
});
test('steering and fast pointer destinations cannot cross walls or arena bounds',()=>{
 const s=createArena();s.rovers[0].x=180;s.rovers[0].y=300;
 for(let i=0;i<200;i++)steer(s,0,1,0,.05);assert(clearAt(s,s.rovers[0].x,s.rovers[0].y));assert(s.rovers[0].x<220-RADIUS);
 for(let i=0;i<300;i++)steer(s,0,-1,-1,.05);assert(s.rovers[0].x>=RADIUS);assert(s.rovers[0].y>=RADIUS);
});
test('slab collisions reflect exactly on walls, boundaries and simultaneous corners',()=>{
 const s=createArena();s.walls=[];
 const h=cast(s,500,500,1,0,1000);assert.equal(h.distance,494);assert.equal(h.nx,-1);assert.equal(h.ny,0);
 const d=Math.SQRT1_2,c=cast(s,500,500,d,d,1000);assert.equal(c.nx,-1);assert.equal(c.ny,-1);
 const lines=trace(s,500,500,Math.PI/4,2000,2);assert(lines[1].nx<lines[1].x&&lines[1].ny<lines[1].y);
 for(const l of lines)for(const n of [l.x,l.y,l.nx,l.ny])assert(n>=5.9&&n<=994.1,n);
 s.walls=[{x:400,y:400,w:200,h:200}];const b=cast(s,300,500,1,0,900);assert.equal(b.distance,94);assert.equal(b.nx,-1);
});
test('automatic aim finds a real bank shot when a direct route is blocked',()=>{
 const s=createArena();s.walls=[{x:450,y:350,w:100,h:300}];const r={x:220,y:500},target={x:780,y:500};
 const aim=aimAt(s,r,target);assert(aim);assert(aim.bounces>=1);assert(Math.abs(aim.angle)>0.1);
 const x=r.x+Math.cos(aim.angle)*(RADIUS+12),y=r.y+Math.sin(aim.angle)*(RADIUS+12);
 assert(trace(s,x,y,aim.angle).some(l=>m.segmentDistance(target.x,target.y,l.x,l.y,l.nx,l.ny)<RADIUS-5));
});
test('manual sparks are immediate, rate limited, bounded and bounce without tunneling',()=>{
 const s=createArena({mode:'practice'});s.walls=[];s.rovers[0].x=500;s.rovers[0].y=500;setAim(s,1000,1000);
 assert(shoot(s,0,true));assert(!shoot(s,0,true));let bounced=false;
 for(let i=0;i<600;i++){tick(s,1/60);for(const e of takeEvents(s))if(e.type==='bounce')bounced=true;for(const b of s.sparks){assert(b.x>=5.8&&b.x<=994.2);assert(b.y>=5.8&&b.y<=994.2);}if(i%18===0)shoot(s,0,true);assert(s.sparks.length<=MAX_SPARKS);}
 assert(bounced);
 s.sparks=Array.from({length:MAX_SPARKS},()=>({}));s.rovers[0].manualShot=0;assert(!shoot(s,0,true));
});
test('tagged rovers recharge and return without ending play; targets regrow',()=>{
 const s=createArena();s.walls=[];s.rovers[1].x=500;s.rovers[1].y=500;s.rovers[1].shield=0;s.rovers[1].think=100;s.rovers[1].shot=100;s.rovers[0].shot=100;
 s.sparks=[{x:450,y:500,vx:400,vy:0,owner:0,age:0,bounces:0}];tick(s,.05);assert(s.rovers[1].sleep>0);assert(takeEvents(s).some(e=>e.type==='tag'));
 for(let i=0;i<100;i++)tick(s,1/60);assert.equal(s.rovers[1].sleep,0);assert(s.rovers[1].shield>0);assert.equal(s.mode,'solo');
 const p=createArena({mode:'practice'});p.walls=[];p.targets=[{x:500,y:500,off:0}];p.sparks=[{x:450,y:500,vx:400,vy:0,owner:0,age:0,bounces:0}];tick(p,.05);assert(p.targets[0].off>0);for(let i=0;i<150;i++)tick(p,1/60);assert.equal(p.targets[0].off,0);
});
test('watch mode moves and fires for both rovers and pause freezes the whole simulation',()=>{
 const s=createArena({mode:'watch'}),start=s.rovers.map(r=>({x:r.x,y:r.y}));let owners=new Set();
 for(let i=0;i<1800;i++){tick(s,1/60);for(const e of takeEvents(s))if(e.type==='shot')owners.add(e.owner);}
 assert.equal(owners.size,2);assert(s.rovers.some((r,i)=>Math.hypot(r.x-start[i].x,r.y-start[i].y)>10));
 s.paused=true;const before=JSON.stringify(s);tick(s,10);assert.equal(JSON.stringify(s),before);
});
test('both paces, every arena and every mode stay finite with bounded events and sparks',()=>{
 for(const mode of ['solo','practice','watch'])for(let arena=0;arena<3;arena++)for(const fast of [false,true]){
  const s=createArena({arena,mode,fast});for(let i=0;i<900;i++){if(mode!=='watch'&&i%90===0)setDestination(s,(i*71)%1000,(i*97)%1000);if(i%20===0)shoot(s,0,true);tick(s,i%111===0?10:1/60);}
  for(const r of s.rovers){assert(clearAt(s,r.x,r.y));for(const k of ['x','y','angle','sleep','shield'])assert(Number.isFinite(r[k]));}
  assert(s.events.length<=80);assert(s.sparks.length<=MAX_SPARKS);for(const b of s.sparks)assert(Number.isFinite(b.x)&&Number.isFinite(b.y));
 }
});
