/* Local accelerometer proper-acceleration -> downhill canvas vector.
   Device coordinates are fixed; the screen angle describes a physical
   counterclockwise rotation from natural orientation (W3C). */
(function(root){
  'use strict';
  const finite=Number.isFinite, norm=v=>Math.hypot(v.x,v.y,v.z);
  const angleOf=a=>((Math.round(a/90)*90)%360+360)%360;
  function resolveAngle(modern,legacy,appleTouch=false,type=''){
    const m=finite(modern)?angleOf(modern):null,l=finite(legacy)?angleOf(legacy):null;
    // iPad WebKit's legacy orientation is in the portrait sensor frame.
    // If modern type and legacy agree on portrait/landscape, prefer legacy
    // on iOS. If legacy is temporarily stale, use the modern reading.
    if(appleTouch&&l!==null){
      const landscape=type.startsWith('landscape'),portrait=type.startsWith('portrait');
      if((!landscape&&!portrait)||(landscape&&l%180===90)||(portrait&&l%180===0)||m===null)return l;
    }
    return m??l??0;
  }
  function toScreen(x,y,angle){
    // Here x/y are already downhill in the natural CSS frame (right/down).
    // A 90° CCW *device* rotation maps its right axis to screen-up.
    switch(angleOf(angle)){
      case 90:return {x:-y,y:x};
      case 180:return {x:-x,y:-y};
      case 270:return {x:y,y:-x};
      default:return {x,y};
    }
  }
  function create({appleTouch=false}={}){
    let sign=0, candidate=0, count=0, started=0, filtered=null, lastReady=null;
    function reset(){sign=0;candidate=0;count=0;started=0;filtered=null;lastReady=null;}
    function sample(raw,angle,time){
      if(!raw||![raw.x,raw.y,raw.z,angle,time].every(finite)||norm(raw)<2||norm(raw)>30)
        return {state:'invalid',x:0,y:0};
      if(!sign){
        // Infer polarity from a face-up screen. Never subtract an initial
        // pitched/rolled gravity vector: a tilted board is not level.
        if(Math.abs(raw.z)<2.5||norm(raw)<6||norm(raw)>14){
          candidate=0;count=0;return {state:'calibrating',x:0,y:0};
        }
        const s=raw.z>=0?1:-1;
        if(s!==candidate){candidate=s;count=0;started=time;}
        if(++count<3||time-started<30)return {state:'calibrating',x:0,y:0};
        sign=s;
      }
      // Proper acceleration points uphill; normalize polarity from z.
      // Filter in the device frame so screen turns never recalibrate gravity.
      const x=Math.max(-10,Math.min(10,raw.x*sign)),y=Math.max(-10,Math.min(10,raw.y*sign));
      const elapsed=lastReady===null?Infinity:time-lastReady;
      if(!filtered||elapsed>650)filtered={x,y};
      else {
        const w=1-Math.exp(-Math.max(.001,Math.min(.15,elapsed/1000))/.075);
        filtered.x+=(x-filtered.x)*w;filtered.y+=(y-filtered.y)*w;
      }
      lastReady=time;
      // Physical iPad test reported both axes mirrored in v2.1. Correct the
      // WebKit touch-device horizontal plane, retaining other platforms.
      const polarity=appleTouch?-1:1;
      const v=toScreen(-filtered.x*polarity,filtered.y*polarity,angle),mag=Math.hypot(v.x,v.y);
      const strength=Math.min(1,Math.max(0,(mag-.24)/(4.5-.24)));
      return {state:'ready',x:mag?strength*v.x/mag:0,y:mag?strength*v.y/mag:0};
    }
    return {sample,reset,fresh:(t,limit=650)=>lastReady!==null&&t-lastReady<=limit,
      age:t=>lastReady===null?Infinity:Math.max(0,t-lastReady)};
  }
  root.TiltMotion=Object.freeze({create,toScreen,resolveAngle,angleOf});
})(typeof window!=='undefined'?window:globalThis);
