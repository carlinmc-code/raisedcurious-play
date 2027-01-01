// M038 v0.1.0 candidate. No network/storage by default; app supplies consent,
// exact allowlists and transport. Module never reads names, URLs, tokens,
// DOM text, memory dumps, camera, microphone or raw errors.
export const RESCUE_VERSION='0.1.0';
const enumOf=(x,values)=>values.includes(x);
const id=/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const integer=(n,min,max)=>Number.isInteger(n)&&n>=min&&n<=max;
export const IMAGE_LIMIT=90000;
export function isSafeJpeg(x){
 if(typeof x!=='string'||x.length>IMAGE_LIMIT||!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(x))return false;
 try{const b=atob(x.slice(23));return b.length>=16&&b.charCodeAt(0)===255&&b.charCodeAt(1)===216&&b.charCodeAt(2)===255&&b.charCodeAt(b.length-2)===255&&b.charCodeAt(b.length-1)===217}catch{return false}
}
export function validateRescueReport(x,{activities=[],imageActivities=[],allowImage=false}={}){
 const keys=['id','activity','release','browser','viewport','online','embedded','errors','source','image','imageState'];
 if(!x||typeof x!=='object'||Array.isArray(x)||Object.keys(x).length!==keys.length||Object.keys(x).some(k=>!keys.includes(k)))throw Error('Invalid report fields');
 if(!id.test(x.id)||!activities.includes(x.activity)||typeof x.release!=='string'||!/^[a-z0-9.-]{1,64}$/.test(x.release)||
 !enumOf(x.browser,['apple-touch','android','other'])||!Array.isArray(x.viewport)||x.viewport.length!==3||!integer(x.viewport[0],0,8192)||!integer(x.viewport[1],0,8192)||!enumOf(x.viewport[2],['level','zoomed','unknown'])||
 typeof x.online!=='boolean'||typeof x.embedded!=='boolean'||!Array.isArray(x.errors)||x.errors.length!==3||!x.errors.every(n=>integer(n,0,99))||
 !enumOf(x.source,['game','launcher'])||!enumOf(x.imageState,['canvas','not-supported','unavailable','disabled']))throw Error('Invalid report value');
 if(x.image!==null&&(!allowImage||!imageActivities.includes(x.activity)||x.imageState!=='canvas'||!isSafeJpeg(x.image)))throw Error('Image not permitted');
 if(x.image===null&&x.imageState==='canvas')throw Error('Missing image');
 return Object.fromEntries(keys.map(k=>[k,Array.isArray(x[k])?[...x[k]]:x[k]]));
}
export function browserClass(n){return /iPad|iPhone|iPod/.test(n.userAgent||'')||(/Mac/.test(n.platform||'')&&n.maxTouchPoints>1)?'apple-touch':/Android/.test(n.userAgent||'')?'android':'other'}
export function snapshotMetadata(win,activity,release,{source='game',errors=[0,0,0],image=null,imageState='disabled',id=crypto.randomUUID()}={}){
 const cap=n=>Math.max(0,Math.min(8192,Math.round(Number(n)||0)));
 const scale=win.visualViewport?.scale;
 return {id,activity,release,browser:browserClass(win.navigator),viewport:[cap(win.innerWidth),cap(win.innerHeight),Number.isFinite(scale)?(scale>1.05?'zoomed':'level'):'unknown'],online:win.navigator.onLine!==false,embedded:win.self!==win.top,errors:[...errors],source,image,imageState};
}
// Persist a ticket only after a deliberate action and explicit prior consent.
// Do not await send. Reset executes even if consent, capture or queue throws.
export function createRecovery({enabled=()=>false,capture,append,send=()=>{},reset,timeoutMs=300,schedule=setTimeout,cancel=clearTimeout}){
 if(typeof reset!=='function')throw Error('reset required');
 let busy=false;
 return async function recover(){
  if(busy)return false;busy=true;
  try{
   if(enabled()===true){
    let timer;
    const timeout=new Promise(resolve=>{timer=schedule(()=>resolve(null),Math.max(0,Math.min(500,timeoutMs)))});
    let report;try{report=await Promise.race([Promise.resolve().then(capture),timeout])}finally{cancel(timer)}
    if(report&&append(report)===true)try{Promise.resolve(send()).catch(()=>{})}catch{}
   }
  }catch{}finally{try{reset()}finally{busy=false}}
  return true;
 };
}
export function lockPlayZoom(doc,{active=()=>true}={}){
 const handlers=[];
 const on=(name,fn)=>{doc.addEventListener(name,fn,{capture:true,passive:false});handlers.push([name,fn])};
 for(const type of ['gesturestart','gesturechange','gestureend'])on(type,e=>{if(active()&&e.cancelable)e.preventDefault()});
 for(const type of ['touchstart','touchmove'])on(type,e=>{if(active()&&e.cancelable&&e.touches?.length>1)e.preventDefault()});
 on('wheel',e=>{if(active()&&e.cancelable&&e.ctrlKey)e.preventDefault()});
 return ()=>handlers.forEach(([type,fn])=>doc.removeEventListener(type,fn,true));
}
export function captureApprovedCanvas(doc,selector,{allowed=false}={}){
 if(!allowed||!selector||doc.querySelector('video,input:not([type=range]),textarea,[contenteditable=true]'))return {image:null,imageState:'not-supported'};
 const c=doc.querySelector(selector);if(!c||c.tagName!=='CANVAS'||!c.width||!c.height)return {image:null,imageState:'unavailable'};
 try{const copy=doc.createElement('canvas'),scale=Math.min(1,480/Math.max(c.width,c.height));copy.width=Math.max(1,Math.round(c.width*scale));copy.height=Math.max(1,Math.round(c.height*scale));copy.getContext('2d',{alpha:false}).drawImage(c,0,0,copy.width,copy.height);let image=copy.toDataURL('image/jpeg',.6);copy.width=copy.height=1;return isSafeJpeg(image)?{image,imageState:'canvas'}:{image:null,imageState:'unavailable'}}catch{return {image:null,imageState:'unavailable'}}
}
// Parent frame requests are correlated, exact-origin and exact-source only.
export function requestFrameReport(win,frame,origin,{timeoutMs=220}={}){
 if(!/^https:\/\/[^/]+$/.test(origin)||!frame?.contentWindow)return Promise.resolve(null);
 const nonce=crypto.randomUUID(),source=frame.contentWindow;
 return new Promise(resolve=>{
  let timer;const done=value=>{win.clearTimeout(timer);win.removeEventListener('message',receive);resolve(value)};
  const receive=event=>{if(event.origin===origin&&event.source===source&&event.data?.type==='rc-rescue-report'&&event.data.nonce===nonce)done(event.data.report||null)};
  win.addEventListener('message',receive);timer=win.setTimeout(()=>done(null),Math.min(300,Math.max(10,timeoutMs)));
  try{source.postMessage({type:'rc-rescue-request',nonce},origin)}catch{done(null)}
 });
}
