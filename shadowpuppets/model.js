export const KINDS=['cat','rabbit','bird','dino','tree','star'];
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export function createTheater(){return {lamp:{x:.5,y:.96},scene:0,next:3,puppets:[{id:1,kind:'cat',x:.34,y:.64},{id:2,kind:'rabbit',x:.66,y:.64}]};}
export function addPuppet(s,kind,x,y){
  if(!KINDS.includes(kind))return null;
  const p={id:s.next++,kind,x:clamp(x,.09,.91),y:clamp(y,.5,.79)};
  if(s.puppets.length>=6)s.puppets.shift();s.puppets.push(p);return p;
}
export function project(p,lamp){
  // Similar triangles: an object nearer the lamp casts a larger shadow.
  const scale=clamp((lamp.y-.12)/Math.max(.12,lamp.y-p.y),1.2,5);
  return {x:clamp(lamp.x+(p.x-lamp.x)*scale,-.4,1.4),scale};
}
export function movePuppet(p,x,y){p.x=clamp(x,.09,.91);p.y=clamp(y,.5,.79);}
export function moveLamp(s,x,y){s.lamp.x=clamp(x,.1,.9);s.lamp.y=clamp(y,.88,.98);}
