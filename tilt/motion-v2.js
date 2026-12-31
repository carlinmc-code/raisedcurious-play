/* Accelerometer-only, local device tilt. No network or stored sensor data. */
(function(root){
  'use strict';
  const finite = Number.isFinite;
  const norm = v => Math.hypot(v.x,v.y,v.z);
  const angleOf = a => ((Math.round(a / 90) * 90) % 360 + 360) % 360;
  // Device axes: x right, y up, z out of screen. Canvas has y down.
  // Screen angle rotates the coordinate frame, not the accelerometer.
  function toScreen(x,y,angle){
    switch(angleOf(angle)){
      case 90: return {x:y,y:-x};
      case 180: return {x:-x,y:-y};
      case 270: return {x:-y,y:x};
      default: return {x,y};
    }
  }
  function create(){
    let a = null, baseline = null, filtered = null, batch = [], start = 0, last = 0;
    let lastReady = null, sign = 1;
    const reset = () => {a=null;baseline=null;filtered=null;batch=[];start=0;last=0;lastReady=null;sign=1;};
    function sample(raw,angle,time){
      if(!raw || ![raw.x,raw.y,raw.z,angle,time].every(finite) || norm(raw)<2 || norm(raw)>30)
        return {state:'invalid',x:0,y:0};
      angle=angleOf(angle);
      if(a!==angle){reset();a=angle;}
      if(!baseline){
        // Screen must face up and be reasonably level. The sign of z
        // handles implementations that expose the opposite gravity polarity.
        if(Math.abs(raw.z)<5 || norm(raw)<6 || norm(raw)>14){
          batch=[];return {state:'calibrating',x:0,y:0};
        }
        if(!batch.length || Math.hypot(raw.x-batch[0].x,raw.y-batch[0].y,raw.z-batch[0].z)>1.1){
          batch=[];start=time;
        }
        batch.push({x:raw.x,y:raw.y,z:raw.z});
        if(batch.length<4 || time-start<100) return {state:'calibrating',x:0,y:0};
        const mean=k=>batch.reduce((s,v)=>s+v[k],0)/batch.length;
        sign=mean('z')>=0?1:-1;
        baseline={x:mean('x')*sign,y:mean('y')*sign};
        filtered={...baseline};
        batch=[];
        last=time;lastReady=time;
        return {state:'ready',x:0,y:0};
      }
      const dt=Math.max(.001,Math.min(.25,(time-last)/1000));
      last=time;lastReady=time;
      const weight=1-Math.exp(-dt/.105);
      filtered.x+=(raw.x*sign-filtered.x)*weight;
      filtered.y+=(raw.y*sign-filtered.y)*weight;
      const v=toScreen(-(filtered.x-baseline.x)/4.8,(filtered.y-baseline.y)/4.8,angle);
      const mag=Math.hypot(v.x,v.y);
      // Small dead zone prevents jitter. Full steering at a gentle tilt.
      const strength=Math.min(1,Math.max(0,(mag-.09)/.91));
      return {state:'ready',x:mag?strength*v.x/mag:0,y:mag?strength*v.y/mag:0};
    }
    return {sample,reset,fresh:(t,limit=1200)=>lastReady!==null&&t-lastReady<=limit};
  }
  root.TiltMotion=Object.freeze({create,toScreen});
})(typeof window!=='undefined'?window:globalThis);
