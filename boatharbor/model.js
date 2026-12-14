export const LOADS={apple:{mass:1,icon:'🍎'},crate:{mass:3,icon:'📦'},elephant:{mass:5,icon:'🐘'}};
export const HULLS=[{capacity:9,width:.30,color:'#C4522A'},{capacity:16,width:.39,color:'#2A6B8A'},{capacity:24,width:.46,color:'#2D5A3D'}];
export function createHarbor(){return {hull:0,x:.5,vx:0,y:0,vy:0,angle:0,av:0,sail:true,cargo:[],floaters:[],overload:0,rescue:0,wind:0};}
export function totalMass(s){return 3+s.cargo.reduce((n,p)=>n+LOADS[p.kind].mass,0);}
export function load(s,kind,offset=0){
  if(!LOADS[kind])return false;
  if(s.cargo.length>=8)s.floaters.push({...s.cargo.shift(),x:s.x,age:0});
  s.cargo.push({kind,offset:Math.max(-.8,Math.min(.8,offset)),age:0});return true;
}
export function tickHarbor(s,dt,onRescue){
  dt=Math.max(0,Math.min(.035,dt));const hull=HULLS[s.hull],mass=totalMass(s);
  const draft=Math.min(.14,mass/hull.capacity*.085);
  const target=s.rescue>0?-.015:draft;
  s.vy+=((target-s.y)*22-s.vy*7)*dt;s.y+=s.vy*dt;
  const torque=s.cargo.reduce((n,p)=>n+LOADS[p.kind].mass*p.offset,0);
  const angle=Math.max(-.38,Math.min(.38,torque/(mass+2)*.65));
  s.av+=((angle-s.angle)*18-s.av*6)*dt;s.angle+=s.av*dt;
  s.vx+=(s.wind*(s.sail?1.6:.5)/(mass+2)-s.vx*2.6)*dt;s.x+=s.vx*dt;
  s.x=Math.max(hull.width*.55,Math.min(1-hull.width*.55,s.x));
  s.wind*=Math.exp(-dt*.65);s.rescue=Math.max(0,s.rescue-dt);
  s.overload=mass>hull.capacity?s.overload+dt:0;
  if(s.overload>2){
    while(totalMass(s)>hull.capacity&&s.cargo.length)s.floaters.push({...s.cargo.pop(),x:s.x,age:0});
    s.rescue=2;s.overload=0;onRescue?.();
  }
  for(const p of s.cargo)p.age+=dt;
  for(const p of s.floaters){p.age+=dt;p.x+=dt*(p.offset<0?-.03:.03);}
  s.floaters=s.floaters.filter(p=>p.age<2.5).slice(-16);
}
