import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFile} from 'node:fs/promises';
const get=async slug=>import('data:text/javascript;base64,'+Buffer.from(await readFile(new URL('../'+slug+'/model.js',import.meta.url))).toString('base64'));
const [train,dino,music,boat,shadow]=await Promise.all(['trainyard','dinodig','musicgarden','boatharbor','shadowpuppets'].map(get));
test('Train Yard connects fast strokes symmetrically and rejects invalid edges',()=>{
 const s=train.createYard();train.connectLine(s,[0,0],[9,6]);
 for(const [k,ns] of s.edges)for(const n of ns){assert(s.edges.get(n).has(k));const a=train.point(k),b=train.point(n);assert.equal(Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1]),1);}
 assert.equal(train.connect(s,[-1,0],[0,0]),false);assert.equal(train.connect(s,[0,0],[2,0]),false);
 train.erase(s,'4,0');for(const ns of s.edges.values())assert(!ns.has('4,0'));
});
test('Train Yard visits stations, limits trains and safely reroutes after erasing',()=>{
 const s=train.createYard();let arrivals=0;for(let i=0;i<2000;i++)train.tickYard(s,1/60,()=>arrivals++);assert(arrivals>2);
 assert(train.addTrain(s));assert(train.addTrain(s));assert.equal(train.addTrain(s),false);
 train.erase(s,s.trains[0].from);for(let i=0;i<100;i++)train.tickYard(s,1/60);
 for(const t of s.trains){assert(Number.isFinite(t.p));assert(s.edges.get(t.from).has(t.to));}
 for(const k of [...s.edges.keys()])train.erase(s,k);assert.doesNotThrow(()=>train.tickYard(s,.016));
});
test('Train Yard junction choice and dead ends are predictable',()=>{
 const s={edges:new Map(),switches:new Map([['1,1',1]]),stations:new Map(),tunnels:new Set(),trains:[{from:'0,1',to:'1,1',p:.99,wait:0}]};
 train.connect(s,[0,1],[1,1]);train.connect(s,[1,1],[2,1]);train.connect(s,[1,1],[1,2]);train.tickYard(s,.02);assert.equal(s.trains[0].to,'1,2');
 s.trains[0].p=.99;train.tickYard(s,.02);assert.equal(s.trains[0].to,'1,1');
});
test('Dino Dig hides unrevealed pieces and completes all three layouts',()=>{
 for(let kind=0;kind<3;kind++){const s=dino.createDig(kind);assert.equal(dino.place(s,0),false);assert.equal(s.pieces.length,6);
  for(const p of s.pieces){assert.deepEqual(dino.brush(s,p.x,p.y,.001,.001),[]);assert.equal(p.found,false);dino.brush(s,p.x,p.y,.1,.15);assert(p.found);assert(dino.place(s,p.id));assert.equal(dino.place(s,p.id),false);}
  assert(s.complete);assert.equal(dino.skeleton(kind).length,6);
 }
});
test('Music Garden preserves sticky planting, bounds and a pentatonic scale',()=>{
 const s=music.createGarden();for(let r=0;r<4;r++)for(let c=0;c<8;c++)assert(music.plant(s,c,r,r));
 assert.equal(s.flowers.size,32);music.plant(s,0,0,1);assert.equal(s.flowers.size,32);assert.equal(music.plant(s,8,0,1),false);assert.equal(music.plant(s,0,0,'1'),false);
 const notes=[];for(let i=0;i<1000;i++)music.tickGarden(s,1/60,(_,n)=>notes.push(n));assert(notes.length>32);assert(notes.every(n=>music.NOTES.includes(n)));
 music.plant(s,0,0,'erase');assert.equal(s.flowers.size,31);
});
test('Music Garden pauses phase, resumes cleanly and bounds long frame catchup',()=>{
 const s=music.createGarden();s.playing=false;music.tickGarden(s,999,()=>assert.fail());assert.equal(s.phase,0);
 s.playing=true;let notes=0;music.tickGarden(s,999,()=>notes++);assert(notes<=4);assert(s.phase<1);s.playing=false;const phase=s.phase;music.tickGarden(s,.05);assert.equal(s.phase,phase);
});
test('Boat Harbor cargo torque, capacity recovery and lifetime caps remain stable',()=>{
 const s=boat.createHarbor();assert.equal(boat.load(s,'unknown'),false);boat.load(s,'elephant',.8);for(let i=0;i<120;i++)boat.tickHarbor(s,1/60);assert(s.angle>0);
 for(let i=0;i<20;i++)boat.load(s,'elephant',-.8);assert.equal(s.cargo.length,8);let rescued=0;
 for(let i=0;i<600;i++)boat.tickHarbor(s,1/60,()=>rescued++);assert(rescued>0);assert(boat.totalMass(s)<=boat.HULLS[s.hull].capacity);assert(s.floaters.length<=16);
 s.wind=100;for(let i=0;i<1200;i++)boat.tickHarbor(s,1/60);for(const k of ['x','y','vx','vy','angle','av'])assert(Number.isFinite(s[k]),k);assert(s.x>=.165&&s.x<=.835);assert.equal(s.floaters.length,0);
});
test('Shadow Puppets grow nearer the light and constrain touch coordinates and object count',()=>{
 const s=shadow.createTheater(),far=shadow.project({x:.5,y:.5},s.lamp),near=shadow.project({x:.5,y:.79},s.lamp);assert(near.scale>far.scale);
 assert.equal(shadow.addPuppet(s,'unknown',.5,.6),null);for(let i=0;i<30;i++)shadow.addPuppet(s,shadow.KINDS[i%6],-2,4);assert.equal(s.puppets.length,6);
 shadow.movePuppet(s.puppets[0],2,-1);assert.equal(s.puppets[0].x,.91);assert.equal(s.puppets[0].y,.5);shadow.moveLamp(s,-1,2);assert.equal(s.lamp.x,.1);assert.equal(s.lamp.y,.98);
 for(const p of s.puppets){const q=shadow.project(p,s.lamp);assert(Number.isFinite(q.x));assert(q.scale<=5);}
});
