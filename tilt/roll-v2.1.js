/* Circle collision and reversible roll for a gravity-driven 2D board.
   Each movement axis advances from a known legal center. A blocked axis
   loses its velocity; the tangent axis remains free to slide. */
(function(root){
  'use strict';
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v)), EPS=1e-6;
  function free(x,y,r,b,walls){
    if(![x,y,r].every(Number.isFinite)||x<b.x+r-EPS||x>b.x+b.w-r+EPS||y<b.y+r-EPS||y>b.y+b.h-r+EPS)return false;
    for(const w of walls){
      const dx=x-clamp(x,w.x,w.x+w.w),dy=y-clamp(y,w.y,w.y+w.h);
      if(dx*dx+dy*dy<(r-EPS)*(r-EPS))return false;
    }
    return true;
  }
  function nearest(x,y,r,b,walls){
    if(b.w<2*r||b.h<2*r)return null;
    x=clamp(x,b.x+r,b.x+b.w-r);y=clamp(y,b.y+r,b.y+b.h-r);
    if(free(x,y,r,b,walls))return {x,y};
    const spacing=Math.max(1,r*.42);
    // Resizing may change wall thickness/relative gaps. Search nearby first.
    for(let d=spacing;d<=Math.min(Math.hypot(b.w,b.h),r*8);d+=spacing){
      const n=Math.max(12,Math.ceil(2*Math.PI*d/spacing));
      for(let i=0;i<n;i++){
        const t=i*2*Math.PI/n,px=clamp(x+d*Math.cos(t),b.x+r,b.x+b.w-r),py=clamp(y+d*Math.sin(t),b.y+r,b.y+b.h-r);
        if(free(px,py,r,b,walls))return {x:px,y:py};
      }
    }
    // Bounded fallback for a severely changed viewport. Usually unnecessary.
    const grid=Math.max(spacing,Math.sqrt(b.w*b.h/1600));
    for(let py=b.y+r;py<=b.y+b.h-r;py+=grid)
      for(let px=b.x+r;px<=b.x+b.w-r;px+=grid)
        if(free(px,py,r,b,walls))return {x:px,y:py};
    return null;
  }
  function axis(m,axis,delta,b,walls){
    if(!delta)return false;
    const other=axis==='x'?'y':'x',v=axis==='x'?'vx':'vy',lo=b[axis]+m.r,hi=b[axis]+b[axis==='x'?'w':'h']-m.r;
    const old=m[axis],target=clamp(old+delta,lo,hi);
    const isFree=p=>axis==='x'?free(p,m[other],m.r,b,walls):free(m[other],p,m.r,b,walls);
    let blocked=Math.abs(target-old-delta)>EPS;
    if(isFree(target))m[axis]=target;
    else {
      let low=0,high=1;
      for(let i=0;i<14;i++){
        const mid=(low+high)/2;
        if(isFree(old+(target-old)*mid))low=mid;else high=mid;
      }
      m[axis]=old+(target-old)*low;blocked=true;
    }
    if(blocked)m[v]=0;
    return blocked;
  }
  function step(m,ax,ay,dt,b,walls){
    if(!free(m.x,m.y,m.r,b,walls)){
      const p=nearest(m.x,m.y,m.r,b,walls);
      if(!p){m.vx=m.vy=0;return {blocked:true,recovered:false};}
      m.x=p.x;m.y=p.y;m.vx=m.vy=0;
    }
    const span=Math.max(1,Math.min(b.w,b.h)),accel=Math.max(430,Math.min(1050,span*1.75));
    const cap=Math.max(120,Math.min(430,span*.85)),drag=3.1;
    const count=Math.max(1,Math.ceil(Math.min(dt,.05)/Math.min(.008,m.r*.28/cap))),h=Math.min(dt,.05)/count;
    let hit=false;
    for(let i=0;i<count;i++){
      m.vx=(m.vx+ax*accel*h)*Math.exp(-drag*h);m.vy=(m.vy+ay*accel*h)*Math.exp(-drag*h);
      const speed=Math.hypot(m.vx,m.vy);
      if(speed>cap){m.vx*=cap/speed;m.vy*=cap/speed;}
      // A larger movement first reduces bias when sliding diagonally.
      const first=Math.abs(m.vx)>=Math.abs(m.vy)?'x':'y',second=first==='x'?'y':'x';
      hit=axis(m,first,m[first==='x'?'vx':'vy']*h,b,walls)||hit;
      hit=axis(m,second,m[second==='x'?'vx':'vy']*h,b,walls)||hit;
    }
    return {blocked:hit,recovered:true};
  }
  root.TiltRoll=Object.freeze({free,nearest,step});
})(typeof window!=='undefined'?window:globalThis);
