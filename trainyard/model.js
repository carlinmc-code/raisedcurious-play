export const COLS=10,ROWS=7;
export const key=(x,y)=>x+','+y;
export const point=k=>k.split(',').map(Number);
const inside=(x,y)=>Number.isInteger(x)&&Number.isInteger(y)&&x>=0&&x<COLS&&y>=0&&y<ROWS;
export function createYard(){
  const s={edges:new Map(),switches:new Map(),stations:new Map(),tunnels:new Set(),trains:[]};
  const loop=[[1,2],[2,2],[3,2],[4,2],[5,2],[6,2],[7,2],[8,2],[8,3],[8,4],[7,4],[6,4],[5,4],[4,4],[3,4],[2,4],[1,4],[1,3],[1,2]];
  for(let i=1;i<loop.length;i++)connect(s,loop[i-1],loop[i]);
  s.stations.set('1,2',0);s.stations.set('8,4',1);addTrain(s);return s;
}
export function connect(s,a,b){
  if(!inside(...a)||!inside(...b)||Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])!==1)return false;
  const ka=key(...a),kb=key(...b);
  if(!s.edges.has(ka))s.edges.set(ka,new Set());
  if(!s.edges.has(kb))s.edges.set(kb,new Set());
  s.edges.get(ka).add(kb);s.edges.get(kb).add(ka);return true;
}
export function connectLine(s,a,b){
  let p=a.slice();const out=[];
  // Axis-aligned steps keep even a fast finger stroke connected.
  while(p[0]!==b[0]||p[1]!==b[1]){
    const n=p.slice();if(n[0]!==b[0])n[0]+=Math.sign(b[0]-n[0]);else n[1]+=Math.sign(b[1]-n[1]);
    if(!connect(s,p,n))break;out.push(n);p=n;
  }return out;
}
export function erase(s,k){
  for(const n of s.edges.get(k)||[])s.edges.get(n)?.delete(k);
  s.edges.delete(k);s.stations.delete(k);s.tunnels.delete(k);s.switches.delete(k);
}
export function addTrain(s){
  const entry=[...s.edges].find(([,ns])=>ns.size);
  if(!entry||s.trains.length>=3)return false;
  s.trains.push({from:entry[0],to:[...entry[1]][0],p:0,wait:0,cargo:false,color:s.trains.length%3});return true;
}
export function tickYard(s,dt,arrive=()=>{}){
  for(const t of s.trains){
    if(t.wait>0){t.wait=Math.max(0,t.wait-dt);continue;}
    if(!s.edges.get(t.from)?.has(t.to)){
      const e=[...s.edges].find(([,n])=>n.size);if(!e)continue;
      t.from=e[0];t.to=[...e[1]][0];t.p=0;
    }
    t.p+=Math.min(.05,dt)*1.25;
    if(t.p>=1){
      t.p-=1;const old=t.from;t.from=t.to;
      const ns=[...(s.edges.get(t.from)||[])];const choices=ns.filter(n=>n!==old);
      t.to=choices.length?choices[(s.switches.get(t.from)||0)%choices.length]:(ns[0]||old);
      if(s.stations.has(t.from)){t.cargo=!t.cargo;t.wait=1;arrive(t);}
    }
  }
}


// Delivery mode uses its own yard; creative builds are never reset by this mode.
export const DELIVERY_TASKS=[
  {destination:'8,4',cargo:'🍎',place:'🏡'},
  {destination:'5,1',cargo:'📦',place:'🏠'},
  {destination:'1,4',cargo:'🌾',place:'🏘️'}
];
export function createDelivery(index=0){
  const task=DELIVERY_TASKS[((index%DELIVERY_TASKS.length)+DELIVERY_TASKS.length)%DELIVERY_TASKS.length];
  const yard=createYard();
  // A short alternate route makes changing junctions meaningful.
  const branch=[[4,2],[4,1],[5,1],[6,1],[6,2]];
  for(let i=1;i<branch.length;i++)connect(yard,branch[i-1],branch[i]);
  yard.stations.set('5,1',0);yard.stations.set('1,4',2);
  yard.trains[0].cargo=true;
  return {yard,index,task,started:false,complete:false};
}
export function tickDelivery(m,dt,onDrop=()=>{}){
  if(!m.started||m.complete)return;
  tickYard(m.yard,dt,t=>{
    if(t.from===m.task.destination){m.complete=true;t.cargo=false;onDrop(t);}
    else t.cargo=true; // other stops are harmless: continue carrying the parcel
  });
}
