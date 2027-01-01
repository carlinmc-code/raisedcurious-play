/* Raised Curious child-play recovery candidate. M001 remains pinned/local.
   No network, no screenshot of DOM/camera, no real account/session data.
   Parent enables local tickets once, each report is an explicit child click. */
(function(){
'use strict';
const VERSION='0.1.0', SETTING='rc-support-opt-in-v1', QUEUE='rc-support-tickets-v1';
const MAX=12, TTL=7*86400000, IMAGE_MAX=95000;
const scope=document.currentScript?.dataset || {};
const ACTIVITY=scope.activity;
const isGame=/^[a-z][a-z0-9-]{0,40}$/.test(ACTIVITY||'');
const snapshotCanvases=Object.freeze({
 tilt:'stage',balance:'stage',orbit:'stage',magnet:'stage',pipes:'stage',bugs:'stage',bees:'stage',topple:'stage',marbles:'stage',marbles2:'stage',launch:'stage',
 circuit:'game',bridge:'game',weather:'game',light:'game',ecosystem:'game',machines:'game',wind:'game',chemistry:'game',predict:'game',sound:'game',
 bubbles:'stage',marblerun:'stage',pour:'stage',stack:'stage',factory:'stage',dominoes:'stage',dropzone:'stage',peekaboo:'stage',contraption:'stage',sorter:'stage',frogworld:'stage',farm:'stage',trainyard:'stage',dinodig:'stage',boatharbor:'stage',ricochet:'stage',musicgarden:'stage',dancers:'stage',noises:'stage',sand:'stage'
});
const count=n=>Number.isInteger(n)&&n>=0&&n<=99;
const dimension=n=>Number.isInteger(n)&&n>=0&&n<=8192;
const allowedActivity=/^[a-z][a-z0-9-]{0,40}$/;
const rel=/^[a-z0-9.-]{1,64}$/;
const enabled=()=>{try{return localStorage.getItem(SETTING)==='yes'}catch{return false}};
function clean(t){
 if(!t||typeof t!=='object'||Object.keys(t).some(k=>!['id','activity','release','created','viewport','browser','online','embedded','errors','image','imageState'].includes(k)))return null;
 if(!/^[0-9a-f-]{36}$/i.test(t.id)||!allowedActivity.test(t.activity)||!rel.test(t.release)||!Number.isFinite(t.created)||
  !Array.isArray(t.viewport)||t.viewport.length!==3||!dimension(t.viewport[0])||!dimension(t.viewport[1])||!['level','zoomed','unknown'].includes(t.viewport[2])||
  !['apple-touch','android','other'].includes(t.browser)||typeof t.online!=='boolean'||typeof t.embedded!=='boolean'||
  !Array.isArray(t.errors)||t.errors.length!==3||!t.errors.every(count)||
  !['canvas','not-supported','unavailable'].includes(t.imageState))return null;
 const image=t.image;
 if(image!==null&&(typeof image!=='string'||image.length>IMAGE_MAX||!/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(image)||t.imageState!=='canvas'||!Object.hasOwn(snapshotCanvases,t.activity)))return null;
 if(image===null&&t.imageState==='canvas')return null;
 return t;
}
function list(){
 try{
  const raw=JSON.parse(localStorage.getItem(QUEUE)||'[]');
  return Array.isArray(raw)?raw.map(clean).filter(t=>t&&t.created>=Date.now()-TTL&&t.created<=Date.now()+60000).slice(-MAX):[];
 }catch{return []}
}
function write(rows){try{localStorage.setItem(QUEUE,JSON.stringify(rows.slice(-MAX)));return true}catch{return false}}
function setEnabled(on){try{localStorage.setItem(SETTING,on?'yes':'no');if(!on)localStorage.removeItem(QUEUE);return true}catch{return false}}
function reset(){location.reload()}
function noZoom(){
 // Apply only to child gameplay, never the adult support/preferences UI.
 const meta=document.querySelector('meta[name=viewport]');
 if(meta){const v=(meta.content||'').split(',').map(s=>s.trim()).filter(s=>s&&!/^(maximum-scale|minimum-scale|user-scalable)\s*=/i.test(s));meta.content=[...v,'maximum-scale=1','user-scalable=no'].join(', ')}
 for(const name of ['gesturestart','gesturechange','gestureend'])document.addEventListener(name,e=>{if(e.cancelable)e.preventDefault()},{capture:true,passive:false});
 for(const name of ['touchstart','touchmove'])document.addEventListener(name,e=>{if(e.touches.length>1&&e.cancelable)e.preventDefault()},{capture:true,passive:false});
 document.addEventListener('wheel',e=>{if(e.ctrlKey&&e.cancelable)e.preventDefault()},{capture:true,passive:false});
 const style=document.createElement('style');style.textContent='html,body{touch-action:manipulation!important;overscroll-behavior:none}.kit-tray{max-width:max(140px,calc(100vw - 150px))!important}.toy-tray{padding-right:82px!important}.rc-recovery{position:fixed;z-index:2147483644;right:max(10px,env(safe-area-inset-right));bottom:max(10px,env(safe-area-inset-bottom));width:56px;height:56px;border:2px solid #fff;border-radius:50%;background:#2d5a3d;color:white;display:grid;place-items:center;font-size:34px;line-height:1;box-shadow:0 3px 12px #0006;touch-action:manipulation;cursor:pointer;pointer-events:auto}.rc-recovery:focus-visible{outline:4px solid #e7c059;outline-offset:2px}.rc-recovery:disabled{opacity:.8}';document.head.append(style);
}
function captureCanvas(){
 if(!Object.hasOwn(snapshotCanvases,ACTIVITY)||document.querySelector('video,input:not([type=range]),textarea,[contenteditable=true]'))return {image:null,imageState:'not-supported'};
 const canvas=document.getElementById(snapshotCanvases[ACTIVITY]);
 if(!canvas||canvas.tagName!=='CANVAS'||!canvas.width||!canvas.height)return {image:null,imageState:'unavailable'};
 try{
  const copy=document.createElement('canvas'),ratio=Math.min(1,480/Math.max(canvas.width,canvas.height));
  copy.width=Math.max(1,Math.round(canvas.width*ratio));copy.height=Math.max(1,Math.round(canvas.height*ratio));
  const ctx=copy.getContext('2d',{alpha:false});if(!ctx)throw Error();
  ctx.drawImage(canvas,0,0,copy.width,copy.height);
  const img=copy.toDataURL('image/jpeg',.62);
  copy.width=copy.height=1;
  if(!img.startsWith('data:image/jpeg;base64,')||img.length>IMAGE_MAX)throw Error();
  return {image:img,imageState:'canvas'};
 }catch{return {image:null,imageState:'unavailable'}}
}
function browserClass(){const n=navigator;return /iPad|iPhone|iPod/.test(n.userAgent)||(/Mac/.test(n.platform||'')&&n.maxTouchPoints>1)?'apple-touch':/Android/.test(n.userAgent)?'android':'other'}
function createTicket(errors){
 const scale=window.visualViewport?.scale;
 const ticket={id:crypto.randomUUID(),activity:ACTIVITY,release:rel.test(scope.release||'')?scope.release:'recovery-'+VERSION,created:Date.now(),
  viewport:[Math.min(8192,Math.max(0,Math.round(innerWidth))),Math.min(8192,Math.max(0,Math.round(innerHeight))),Number.isFinite(scale)?scale>1.05?'zoomed':'level':'unknown'],
  browser:browserClass(),online:navigator.onLine!==false,embedded:window.self!==window.top,errors:[...errors],...captureCanvas()};
 return clean(ticket);
}
function mount(){
 const meta=document.querySelector('meta[name=viewport]');
 if(meta){const v=(meta.content||'').split(',').map(s=>s.trim()).filter(s=>s&&!/^(maximum-scale|minimum-scale|user-scalable)\s*=/i.test(s));meta.content=[...v,'maximum-scale=1','user-scalable=no'].join(', ')}
 const b=document.createElement('button');b.type='button';b.className='rc-recovery';b.textContent='↻';b.setAttribute('aria-label','Restart game and report a problem if enabled');b.title='Restart game';
 let pressed=false;
 b.addEventListener('click',()=>{
  if(pressed)return;pressed=true;b.disabled=true;
  // No collection or retained state at all if a parent has not enabled it.
  try{
   if(enabled()){
    const t=createTicket(errors);if(t){const rows=list();if(!write([...rows,t]))write([...rows.map(x=>({...x,image:null,imageState:x.image?'unavailable':x.imageState})),{...t,image:null,imageState:t.image?'unavailable':t.imageState}]);}
   }
  }catch{}finally{reset()}
 });
 document.body.append(b);
}
const errors=[0,0,0]; // runtime error, resource error, rejected promise; never messages/stack/URLs
function add(i){if(enabled())errors[i]=Math.min(99,errors[i]+1)}
if(scope.mode==='parent'){
 const checkbox=document.getElementById('rc-ticket-enabled'),host=document.getElementById('rc-tickets'),exportBtn=document.getElementById('rc-export'),clearBtn=document.getElementById('rc-clear');
 function render(){
  checkbox.checked=enabled();const rows=list();if(enabled())write(rows);host.replaceChildren();
  for(const t of [...rows].reverse()){
   const item=document.createElement('article'),title=document.createElement('strong'),details=document.createElement('p');
   title.textContent=t.activity+' — '+new Date(t.created).toLocaleString();
   details.textContent=t.release+' • '+t.browser+' • '+t.viewport.slice(0,2).join('×')+' • '+t.viewport[2]+' • '+(t.online?'online':'offline')+' • errors '+t.errors.join('/');
   item.append(title,details);
   if(t.image){const image=document.createElement('img');image.alt='Game canvas snapshot';image.src=t.image;image.style.cssText='display:block;max-width:100%;max-height:180px;object-fit:contain';item.append(image)}
   else{const p=document.createElement('p');p.textContent='No game image available.';item.append(p)}
   host.append(item);
  }
  if(!rows.length)host.textContent='No reports on this device.';
  exportBtn.disabled=clearBtn.disabled=!rows.length;
 }
 checkbox.addEventListener('change',()=>{setEnabled(checkbox.checked);render()});
 clearBtn.addEventListener('click',()=>{write([]);render()});
 exportBtn.addEventListener('click',()=>{const blob=new Blob([JSON.stringify({schema:1,tickets:list().map(({image,...t})=>({...t,imageState:image?'local-image-omitted':t.imageState}))},null,2)],{type:'application/json'});const u=URL.createObjectURL(blob);const link=document.createElement('a');link.href=u;link.download='raisedcurious-support.json';link.click();setTimeout(()=>URL.revokeObjectURL(u),1000)});
 render();
}else if(isGame){
 noZoom();
 if(enabled()){window.addEventListener('error',e=>add(e.target===window?0:1),true);window.addEventListener('unhandledrejection',()=>add(2));}
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount,{once:true});else mount();
}
})();
