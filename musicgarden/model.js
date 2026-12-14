export const STEPS=8,ROWS=4,NOTES=[262,294,330,392,440];
export function createGarden(){
  const s={flowers:new Map(),step:0,phase:0,bpm:112,playing:true,first:true};
  [[0,2,0],[2,1,1],[4,2,2],[6,0,3]].forEach(([c,r,v])=>plant(s,c,r,v));return s;
}
export function plant(s,col,row,voice){
  if(!Number.isInteger(col)||!Number.isInteger(row)||col<0||col>=STEPS||row<0||row>=ROWS)return false;
  const k=col+','+row;
  if(voice==='erase'){s.flowers.delete(k);return true;}
  if(!Number.isInteger(voice)||voice<0||voice>3)return false;
  s.flowers.set(k,{col,row,voice,pulse:0});return true;
}
export function tickGarden(s,dt,note){
  for(const f of s.flowers.values())f.pulse=Math.max(0,f.pulse-dt*2);
  if(!s.playing)return;
  const fire=()=>{for(const f of s.flowers.values())if(f.col===s.step){f.pulse=1;note?.(f,NOTES[(ROWS-1-f.row+f.voice)%NOTES.length]);}};
  if(s.first){s.first=false;fire();}
  s.phase+=Math.max(0,Math.min(.05,dt))*s.bpm/60;
  while(s.phase>=1){s.phase--;s.step=(s.step+1)%STEPS;fire();}
}
