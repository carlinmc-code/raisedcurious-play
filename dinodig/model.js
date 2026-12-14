const layouts=[
  [[.20,.30],[.47,.24],[.75,.26],[.30,.65],[.59,.64],[.81,.67]],
  [[.18,.31],[.43,.27],[.72,.25],[.27,.69],[.57,.61],[.82,.67]],
  [[.21,.24],[.48,.29],[.77,.27],[.20,.67],[.53,.66],[.81,.68]]
];
export function createDig(kind=0){
  return {kind:kind%3,complete:false,pieces:layouts[kind%3].map(([x,y],i)=>({id:i,x,y,reveal:0,found:false,placed:false}))};
}
const samples=[[0,0],[-.03,0],[.03,0],[0,-.04],[0,.04]];
export function brush(s,x,y,rx,ry){
  const found=[];
  for(const p of s.pieces){
    if(p.found)continue;
    samples.forEach(([dx,dy],i)=>{if(((p.x+dx-x)/rx)**2+((p.y+dy-y)/ry)**2<1)p.reveal|=1<<i;});
    let bits=0;for(let mask=p.reveal;mask;mask>>=1)bits+=mask&1;
    if(bits>=4){p.found=true;found.push(p.id);}
  }return found;
}
export function place(s,id){
  const p=s.pieces[id];if(!p?.found||p.placed)return false;
  p.placed=true;s.complete=s.pieces.every(p=>p.placed);return true;
}
export function skeleton(kind){
  if(kind===1)return [[.27,.43],[.47,.45],[.72,.40],[.40,.72],[.56,.72],[.81,.39]];
  if(kind===2)return [[.24,.37],[.43,.45],[.68,.46],[.43,.68],[.59,.68],[.84,.44]];
  return [[.24,.34],[.43,.43],[.65,.44],[.46,.70],[.62,.70],[.82,.37]];
}
