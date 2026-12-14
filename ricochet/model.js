/* Deterministic, offline arena simulation. All distances are world units. */
export const SIZE=1000,RADIUS=34,SPARK=6,MAX_SPARKS=64;
export const ARENAS=[
 {name:'Courtyard',walls:[{x:380,y:400,w:240,h:180},{x:220,y:200,w:70,h:260},{x:550,y:700,w:220,h:65},{x:740,y:350,w:60,h:240}]},
 {name:'Stepping stones',walls:[{x:460,y:200,w:80,h:200},{x:180,y:470,w:270,h:65},{x:570,y:570,w:250,h:65},{x:180,y:720,w:150,h:65}]},
 {name:'The winding way',walls:[{x:300,y:160,w:60,h:480},{x:640,y:360,w:60,h:480},{x:440,y:480,w:120,h:60}]}
];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function random(s){s.seed=(Math.imul(s.seed,1664525)+1013904223)>>>0;return s.seed/4294967296;}
export function clearAt(s,x,y,r=RADIUS){
 if(!Number.isFinite(x)||!Number.isFinite(y)||x<r||y<r||x>SIZE-r||y>SIZE-r)return false;
 return !s.walls.some(w=>Math.hypot(x-clamp(x,w.x,w.x+w.w),y-clamp(y,w.y,w.y+w.h))<r+.01);
}
function freePoint(s,p,r=RADIUS){
 if(clearAt(s,p.x,p.y,r))return {...p};
 let best=null,bestD=Infinity;
 for(let y=75;y<950;y+=50)for(let x=75;x<950;x+=50)if(clearAt(s,x,y,r)&&Math.hypot(x-p.x,y-p.y)<bestD){bestD=Math.hypot(x-p.x,y-p.y);best={x,y};}
 return best||{x:100,y:100};
}
function rover(s,id){const home=id?{x:820,y:180}:{x:180,y:820};return {id,...freePoint(s,home),home,angle:id?Math.PI*.75:-Math.PI*.25,heading:0,path:[],sleep:0,shield:1.5,shot:1+id*.6,manualShot:0,think:0,aim:0,manual:null};}
export function createArena({arena=0,mode='solo',fast=false,seed=7}={}){
 const index=Number.isInteger(arena)?((arena%3)+3)%3:0;
 const s={arena:index,mode:['solo','practice','watch'].includes(mode)?mode:'solo',fast:!!fast,walls:ARENAS[index].walls.map(w=>({...w})),rovers:[],sparks:[],events:[],targets:[],paused:false,time:0,seed:seed>>>0,nav:null};
 s.rovers=[rover(s,0),rover(s,1)];
 s.targets=[{x:170,y:170},{x:820,y:820},{x:500,y:250}].map((p,id)=>({...freePoint(s,p,40),id,off:0}));
 const nodes=[];for(let y=75;y<950;y+=50)for(let x=75;x<950;x+=50)if(clearAt(s,x,y,RADIUS+3))nodes.push({x,y});
 const lookup=new Map(nodes.map((n,i)=>[n.x+','+n.y,i]));s.nav={nodes,lookup};return s;
}
function event(s,type,x,y,owner=0){s.events.push({type,x,y,owner});if(s.events.length>80)s.events.shift();}
export function takeEvents(s){return s.events.splice(0);}
export function findPath(s,start,goal){
 const {nodes,lookup}=s.nav;let a=0,b=0,da=Infinity,db=Infinity;
 nodes.forEach((n,i)=>{const x=dist(n,start),y=dist(n,goal);if(x<da){da=x;a=i;}if(y<db){db=y;b=i;}});
 const parent=new Int16Array(nodes.length).fill(-1),queue=[a];parent[a]=a;
 for(let head=0;head<queue.length&&parent[b]<0;head++){
  const i=queue[head],n=nodes[i];for(const [dx,dy] of [[50,0],[-50,0],[0,50],[0,-50]]){const j=lookup.get((n.x+dx)+','+(n.y+dy));if(j!==undefined&&parent[j]<0){parent[j]=i;queue.push(j);}}
 }
 if(parent[b]<0)return [];
 const path=[];for(let i=b;i!==a;i=parent[i])path.push({...nodes[i]});path.push({...nodes[a]});path.reverse();
 if(clearAt(s,goal.x,goal.y,RADIUS+3))path.push({...goal});return path;
}
export function setDestination(s,x,y,id=0){
 const r=s.rovers[id];if(!r||!Number.isFinite(x)||!Number.isFinite(y))return false;
 r.path=findPath(s,r,freePoint(s,{x:clamp(x,45,955),y:clamp(y,45,955)},RADIUS+3));r.manual=null;return r.path.length>0;
}
export function setAim(s,x,y,id=0){const r=s.rovers[id];if(!r||!Number.isFinite(x)||!Number.isFinite(y))return;r.manual={x,y};r.angle=Math.atan2(y-r.y,x-r.x);}
export function steer(s,id,dx,dy,dt){
 const r=s.rovers[id];if(!r||r.sleep>0||!Number.isFinite(dx)||!Number.isFinite(dy))return;
 const length=Math.hypot(dx,dy);if(length<.001)return;
 const step=Math.min(.05,Math.max(0,dt))*(s.fast?235:165),vx=dx/length*step,vy=dy/length*step;
 const count=Math.max(1,Math.ceil(step/8));
 for(let i=0;i<count;i++){if(clearAt(s,r.x+vx/count,r.y))r.x+=vx/count;if(clearAt(s,r.x,r.y+vy/count))r.y+=vy/count;}
 r.heading=Math.atan2(dy,dx);
}
/* Slab intersection with an expanded rectangle; corner contacts reflect both axes. */
function hitRect(x,y,dx,dy,w,r){
 const near=[],far=[];
 for(const [p,d,min,max] of [[x,dx,w.x-r,w.x+w.w+r],[y,dy,w.y-r,w.y+w.h+r]]){
  if(Math.abs(d)<1e-10){if(p<min||p>max)return null;near.push(-Infinity);far.push(Infinity);}
  else{const a=(min-p)/d,b=(max-p)/d;near.push(Math.min(a,b));far.push(Math.max(a,b));}
 }
 const t=Math.max(...near),exit=Math.min(...far);if(t<1e-6||t>exit)return null;
 return {distance:t,nx:Math.abs(near[0]-t)<1e-6?-Math.sign(dx):0,ny:Math.abs(near[1]-t)<1e-6?-Math.sign(dy):0};
}
export function cast(s,x,y,dx,dy,max,r=SPARK){
 const walls=s.walls.concat([{x:-100,y:-100,w:100,h:1200},{x:1000,y:-100,w:100,h:1200},{x:-100,y:-100,w:1200,h:100},{x:-100,y:1000,w:1200,h:100}]);
 let result=null;for(const w of walls){const h=hitRect(x,y,dx,dy,w,r);if(!h||h.distance>max)continue;if(!result||h.distance<result.distance-1e-6)result=h;else if(Math.abs(h.distance-result.distance)<1e-6){result.nx=result.nx||h.nx;result.ny=result.ny||h.ny;}}return result;
}
export function trace(s,x,y,angle,length=2200,maxBounces=2){
 let dx=Math.cos(angle),dy=Math.sin(angle),left=length;const segments=[];
 for(let i=0;i<=maxBounces&&left>0;i++){
  const hit=cast(s,x,y,dx,dy,left),d=hit?hit.distance:left,nx=x+dx*d,ny=y+dy*d;
  segments.push({x,y,nx,ny,bounce:!!hit});left-=d;if(!hit)break;
  if(hit.nx)dx=-dx;if(hit.ny)dy=-dy;x=nx+dx*.02;y=ny+dy*.02;
 }return segments;
}
export function segmentDistance(x,y,ax,ay,bx,by){const dx=bx-ax,dy=by-ay,l=dx*dx+dy*dy,t=l?clamp(((x-ax)*dx+(y-ay)*dy)/l,0,1):0;return Math.hypot(x-ax-t*dx,y-ay-t*dy);}
export function aimAt(s,r,target){
 const mirrors=[target,{x:-target.x+SPARK*2,y:target.y},{x:2000-SPARK*2-target.x,y:target.y},{x:target.x,y:-target.y+SPARK*2},{x:target.x,y:2000-SPARK*2-target.y}];
 for(const w of s.walls)mirrors.push({x:2*(w.x-SPARK)-target.x,y:target.y},{x:2*(w.x+w.w+SPARK)-target.x,y:target.y},{x:target.x,y:2*(w.y-SPARK)-target.y},{x:target.x,y:2*(w.y+w.h+SPARK)-target.y});
 let best=null;
 for(const p of mirrors){
  const angle=Math.atan2(p.y-r.y,p.x-r.x),x=r.x+Math.cos(angle)*(RADIUS+12),y=r.y+Math.sin(angle)*(RADIUS+12);if(!clearAt(s,x,y,SPARK))continue;
  let distance=0;for(const [i,line] of trace(s,x,y,angle).entries()){
   if(segmentDistance(target.x,target.y,line.x,line.y,line.nx,line.ny)<RADIUS-5){const cost=distance+Math.hypot(target.x-line.x,target.y-line.y)+i*180;if(!best||cost<best.cost)best={angle,cost,bounces:i};break;}
   distance+=Math.hypot(line.nx-line.x,line.ny-line.y);
  }
 }return best;
}
export function shoot(s,id=0,manual=false){
 const r=s.rovers[id];if(!r||r.sleep>0||s.paused||s.sparks.length>=MAX_SPARKS||(manual?r.manualShot>0:r.shot>0))return false;
 const dx=Math.cos(r.angle),dy=Math.sin(r.angle),x=r.x+dx*(RADIUS+12),y=r.y+dy*(RADIUS+12);
 if(manual)r.manualShot=.28;r.shot=manual?Math.max(.45,r.shot):(s.fast?(id?1.25:.85):(id?2.7:1.65));
 if(!clearAt(s,x,y,SPARK)){event(s,'bounce',x,y,id);return false;}
 s.sparks.push({x,y,px:x,py:y,vx:dx*(s.fast?440:290),vy:dy*(s.fast?440:290),owner:id,age:0,bounces:0});event(s,'shot',x,y,id);return true;
}
function tagged(s,r){r.sleep=1.3;r.path=[];r.manual=null;event(s,'tag',r.x,r.y,r.id);}
function advanceSpark(s,b,dt){
 b.px=b.x;b.py=b.y;b.age+=dt;if(b.age>6)return false;
 let left=Math.hypot(b.vx,b.vy)*dt,dx=b.vx/Math.hypot(b.vx,b.vy),dy=b.vy/Math.hypot(b.vx,b.vy);
 for(let i=0;i<4&&left>0;i++){
  const hit=cast(s,b.x,b.y,dx,dy,left),d=hit?hit.distance:left,x=b.x+dx*d,y=b.y+dy*d;
  if(s.mode==='practice'){
   for(const target of s.targets)if(target.off<=0&&segmentDistance(target.x,target.y,b.x,b.y,x,y)<32){target.off=1.8;event(s,'target',target.x,target.y,b.owner);return false;}
  }else for(const r of s.rovers)if(r.id!==b.owner&&r.sleep<=0&&segmentDistance(r.x,r.y,b.x,b.y,x,y)<RADIUS+SPARK){
   if(r.shield<=0)tagged(s,r);else event(s,'bounce',x,y,r.id);return false;
  }
  b.x=x;b.y=y;left-=d;if(!hit)break;
  if(++b.bounces>3)return false;
  if(hit.nx){dx=-dx;b.vx=-b.vx;}if(hit.ny){dy=-dy;b.vy=-b.vy;}
  b.x+=dx*.02;b.y+=dy*.02;event(s,'bounce',b.x,b.y,b.owner);
 }
 return true;
}
function aiDestination(s,r,other){
 let goal=null,best=-Infinity;
 for(let i=0;i<12;i++){
  const n=s.nav.nodes[Math.floor(random(s)*s.nav.nodes.length)],range=dist(n,other);
  let value=-Math.abs(range-360)-dist(n,r)*.13;
  for(const b of s.sparks)if(b.owner!==r.id){const t=clamp(((n.x-b.x)*b.vx+(n.y-b.y)*b.vy)/(b.vx*b.vx+b.vy*b.vy),0,.8);value+=Math.min(80,Math.hypot(n.x-b.x-b.vx*t,n.y-b.y-b.vy*t))*.3;}
  if(value>best){best=value;goal=n;}
 }if(goal)r.path=findPath(s,r,goal);
}
export function tick(s,elapsed){
 if(s.paused||!Number.isFinite(elapsed)||elapsed<=0)return;
 const dt=Math.min(.05,elapsed);s.time+=dt;
 for(const t of s.targets)t.off=Math.max(0,t.off-dt);
 for(const r of s.rovers){
  if(s.mode==='practice'&&r.id===1)continue;
  r.shot=Math.max(0,r.shot-dt);r.manualShot=Math.max(0,r.manualShot-dt);r.shield=Math.max(0,r.shield-dt);
  if(r.sleep>0){r.sleep=Math.max(0,r.sleep-dt);if(r.sleep===0){Object.assign(r,freePoint(s,r.home));r.shield=2;r.shot=1;event(s,'return',r.x,r.y,r.id);}continue;}
  const autopilot=s.mode==='watch'||(s.mode==='solo'&&r.id===1),other=s.rovers[1-r.id];
  if(autopilot){r.think-=dt;if(r.think<=0){aiDestination(s,r,other);r.think=.7+random(s)*.7;}}
  while(r.path.length&&dist(r,r.path[0])<9)r.path.shift();
  if(r.path.length)steer(s,r.id,r.path[0].x-r.x,r.path[0].y-r.y,dt);
  r.aim-=dt;
  if(r.manual)r.angle=Math.atan2(r.manual.y-r.y,r.manual.x-r.x);
  else if(r.aim<=0){
   const target=s.mode==='practice'?s.targets.filter(t=>t.off<=0).sort((a,b)=>dist(a,r)-dist(b,r))[0]:other;
   if(target){const aim=aimAt(s,r,target);r.angle=aim?aim.angle:Math.atan2(target.y-r.y,target.x-r.x);r.canHit=!!aim;}else r.canHit=false;
   r.aim=.16;
  }
  if(s.mode!=='practice'&&!r.manual&&r.canHit)shoot(s,r.id);
 }
 const steps=Math.ceil(dt/(1/120));for(let i=0;i<steps;i++)s.sparks=s.sparks.filter(b=>advanceSpark(s,b,dt/steps));
}
