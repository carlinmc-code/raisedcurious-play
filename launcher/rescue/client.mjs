import {createRecovery,snapshotMetadata,captureApprovedCanvas,requestFrameReport,lockPlayZoom,validateRescueReport} from './vendor/game-rescue.mjs';
// Consumer adapter. Supply only reviewed static game IDs/releases and game-only canvas.
export function installGameRescue({win=window,doc=document,endpoint,activity,release,reset=()=>win.location.reload(),canvasSelector=null,frame=()=>null,frameOrigin=()=>null,frameActivities=[],source='game',allowedParent=null,active=()=>true}){
 const base=new URL(endpoint);if(base.protocol!=='https:'||base.pathname!=='/'||base.search||base.hash)throw Error('Invalid support endpoint');
 const keys={grant:'rc.rescue.grant.v1',queue:'rc.rescue.queue.v1'};let mem={};let sending=false;const errors=[0,0,0];
 const read=k=>{try{return JSON.parse(win.localStorage.getItem(k)||'null')}catch{return mem[k]||null}};
 const write=(k,v)=>{try{win.localStorage.setItem(k,JSON.stringify(v));return true}catch{mem[k]=v;return false}};
 const remove=k=>{try{win.localStorage.removeItem(k)}catch{}delete mem[k]};
 const grant=()=>{const g=read(keys.grant);return g?.expires>Date.now()&&typeof g.token==='string'?g:null};
 const endpointFor=p=>new URL(p,base).href;
 const send=async()=>{if(sending||!grant())return;sending=true;try{
   const token=grant().token;for(const item of (read(keys.queue)||[]).filter(x=>x.expires>Date.now())){
     let response;try{const body=JSON.stringify(item.report);response=await win.fetch(endpointFor('/api/report'),{method:'POST',headers:{'Content-Type':'application/json',Authorization:'Bearer '+token},body,keepalive:body.length<55000,credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'})}catch{break}
     if(response.status===401){remove(keys.grant);remove(keys.queue);break}
     if(response.ok||response.status===400){write(keys.queue,(read(keys.queue)||[]).filter(x=>x.report.id!==item.report.id))}else break;
   }
 }finally{sending=false}};
 const enroll=async(code)=>{const r=await win.fetch(endpointFor('/api/enroll'),{method:'POST',headers:{'Content-Type':'application/json'},credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer',body:JSON.stringify({code})});if(!r.ok)throw Error('Unable to connect');const g=await r.json();remove(keys.queue);if(!write(keys.grant,g)){remove(keys.grant);await win.fetch(endpointFor('/api/revoke'),{method:'POST',headers:{Authorization:'Bearer '+g.token},credentials:'omit'}).catch(()=>{});throw Error('Device storage unavailable')}return true};
 const disconnect=async()=>{const g=grant();remove(keys.grant);remove(keys.queue);if(g)await win.fetch(endpointFor('/api/revoke'),{method:'POST',headers:{Authorization:'Bearer '+g.token},credentials:'omit',keepalive:true}).catch(()=>{})};
 const metadata=({allowImage=false,id=crypto.randomUUID()}={})=>snapshotMetadata(win,activity(),release(),{id,source,errors:errors.slice(),...(allowImage&&canvasSelector?captureApprovedCanvas(doc,canvasSelector,{allowed:true}):{image:null,imageState:'disabled'})});
 const capture=async()=>{const g=grant();if(!g)return null;
   const target=frame(),origin=frameOrigin();if(target&&origin){const detail=await requestFrameReport(win,target,origin,{timeoutMs:200});if(detail){try{return validateRescueReport({...detail,source:'launcher'},{activities:frameActivities,imageActivities:[],allowImage:false})}catch{}}}
   return metadata({allowImage:g.allowImage});
 };
 const recovery=createRecovery({enabled:()=>!!grant(),capture,append:r=>{const queue=(read(keys.queue)||[]).filter(x=>x.expires>Date.now()).slice(-4);queue.push({report:r,expires:Date.now()+86400000});write(keys.queue,queue);return true},send,reset,timeoutMs:300});
 const button=doc.createElement('button');button.type='button';button.textContent='↻';button.setAttribute('aria-label','Report a problem and restart');button.title='Report a problem and restart';button.style.cssText='position:fixed;right:max(12px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));z-index:2147483000;border:2px solid white;border-radius:50%;height:52px;width:52px;background:#285b49;color:white;font:36px system-ui;box-shadow:0 2px 8px #0003;touch-action:manipulation';button.onclick=()=>{if(!active())return;button.disabled=true;void recovery().finally(()=>button.disabled=false)};doc.body.append(button);
 for(const [type,i] of [['error',0],['unhandledrejection',2]])win.addEventListener(type,e=>{if(grant()){const index=type==='error'&&e.target!==win?1:i;errors[index]=Math.min(99,errors[index]+1)}},true);
 if(allowedParent)win.addEventListener('message',e=>{if(e.origin!==allowedParent||e.source!==win.parent||e.data?.type!=='rc-rescue-request'||typeof e.data.nonce!=='string'||!/^[a-f0-9-]{36}$/.test(e.data.nonce)||!active())return;
 // Child responds only to exact parent origin/source and deliberate request; no image or identifiers.
 try{e.source.postMessage({type:'rc-rescue-report',nonce:e.data.nonce,report:metadata()},allowedParent)}catch{}
 });
 const unlock=lockPlayZoom(doc,{active});win.addEventListener('online',send);void send();
 return {enroll,disconnect,connected:()=>!!grant(),recover:recovery,button,dispose:()=>{button.remove();unlock();win.removeEventListener('online',send)}};
}
