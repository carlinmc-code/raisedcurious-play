/* DRAFT M001 v0.1.0 / RC local adapter v0.1.0 — no transport. */
(function(){
'use strict';
// Deliberate structured data allowlist: no URLs, messages, stack, IDs of people, IPs, screenshots or arbitrary notes.
const CATEGORIES=['error','performance','accessibility','compatibility','improvement'];
const CODES=['unexpected_failure','network_failure','timeout','permission_denied','slow_render','slow_query','keyboard_navigation','contrast','touch_target','audio_playback','offline_cache','ui_layout','missing_capability','simplify_workflow','reduce_cost','other_structured'];
const CONTEXTS=['startup','navigation','interaction','background','api','render','audio','offline','other'];
const SEVERITIES=['low','medium','high','critical'];
const ID_RE=/^[MN]\d{3}$/;
const VERSION_RE=/^\d+\.\d+\.\d+$/;
const EVENT_RE=/^[a-f0-9-]{36}$/i;
function safeFeedback(x) {
 if(!x||typeof x!=='object'||Array.isArray(x)) throw Error('Invalid event');
 const allowed=['eventId','moduleId','moduleVersion','category','code','context','severity'];
 if(Object.keys(x).some(k=>!allowed.includes(k))) throw Error('Unapproved event field');
 if(!EVENT_RE.test(x.eventId)||!ID_RE.test(x.moduleId)||!VERSION_RE.test(x.moduleVersion)||!CATEGORIES.includes(x.category)||!CODES.includes(x.code)||!CONTEXTS.includes(x.context)||!SEVERITIES.includes(x.severity)) throw Error('Invalid event value');
 return Object.fromEntries(allowed.map(k=>[k,x[k]]));
}
function createDiagnostics({moduleId,moduleVersion,transport,enabled=false,max=20}){
 let buffer=[]; return {
  capture({category,code,context='other',severity='medium'}){
   if(!enabled)return null;
   const e=safeFeedback({eventId:crypto.randomUUID(),moduleId,moduleVersion,category,code,context,severity});
   buffer=[...buffer,e].slice(-Math.min(max,50));return e;
  },
  pending:()=>buffer.map(x=>({...x})),
  async submit(){if(!enabled)return {sent:0};let sent=0;for(const e of [...buffer]){try{await transport(e);buffer=buffer.filter(x=>x.eventId!==e.eventId);sent++}catch{break}}return {sent,pending:buffer.length}},
  clear(){buffer=[]}
 };
}
// Group only structured module-level signals. Repeated reports do not by themselves establish a shared defect.
function summarizeFeedback(rows){
 const groups=new Map();const severityRank={low:0,medium:1,high:2,critical:3};
 for(const f of rows){if(f.status==='resolved'||f.status==='deferred')continue;
  const k=[f.module_id,f.module_version,f.category,f.code].join(':');
  const g=groups.get(k)||{moduleId:f.module_id,moduleVersion:f.module_version,category:f.category,code:f.code,reportCount:0,apps:new Set(),severity:'low'};
  g.reportCount++;g.apps.add(f.app_id);if(severityRank[f.severity]>severityRank[g.severity])g.severity=f.severity;groups.set(k,g);
 }
 const recommendation={error:'Reproduce the error using synthetic input; add a regression test.',performance:'Measure a baseline and query/render profile; optimize and compare.',accessibility:'Reproduce with keyboard and touch; test relevant accessibility criteria.',compatibility:'Reproduce across supported browsers and consumer configurations.',improvement:'Validate the requested workflow change with affected consumers before changing the contract.'};
 return [...groups.values()].map(({apps,...g})=>({...g,consumerCount:apps.size,scope:apps.size>1?'cross_consumer_signal':'single_consumer_signal',recommendation:recommendation[g.category]||'Investigate using synthetic fixtures.'})).sort((a,b)=>severityRank[b.severity]-severityRank[a.severity]||b.consumerCount-a.consumerCount||b.reportCount-a.reportCount);
}

// Draft adapter for M001 v0.1.0; local-only, explicit parent diagnostic mode.
// No import of app records, no storage, no network or registry transport.
const ADAPTER_VERSION='0.1.0';
const SLUG=/^[a-z0-9-]{1,64}$/;
const RELEASE=/^[a-z0-9.-]{1,64}$/;
const MAX=20;
const LIFETIME=10*60*1000;
function createLocalDiagnostics({app,activity,release,enabled=false}){
 if(![app,activity].every(v=>typeof v==='string'&&SLUG.test(v))||typeof release!=='string'||!RELEASE.test(release))throw Error('Invalid static diagnostic scope');
 let active=enabled===true;
 const core=createDiagnostics({moduleId:'M001',moduleVersion:'0.1.0',max:MAX,enabled:active,transport:async()=>{throw Error('Local only')}});
 function capture(category,code,context='other',severity='medium'){
  if(!active||![category,code,context,severity].every(v=>typeof v==='string')||!CATEGORIES.includes(category)||!CODES.includes(code)||!CONTEXTS.includes(context)||!SEVERITIES.includes(severity))return false;
  try{core.capture({category,code,context,severity});return true}catch{return false}
 }
 function snapshot(){
  // Only counts and fixed enums. Internal event IDs are discarded, never exposed.
  const grouped=new Map();
  if(active)for(const {category,code,context,severity} of core.pending()){
   const key=[category,code,context,severity].join(':');const row=grouped.get(key)||{category,code,context,severity,count:0};row.count++;grouped.set(key,row);
  }
  return {module:'M001',moduleVersion:'0.1.0',adapterVersion:ADAPTER_VERSION,app,activity,release,mode:'local-parent-diagnostics',signals:[...grouped.values()]};
 }
 return {capture,snapshot,clear:()=>core.clear(),stop(){active=false;core.clear()},get active(){return active}};
}
function attachLocalDiagnostics({win,doc,app,activity,release}){
 // Fragment is not sent in HTTP requests. It is opt-in, not authentication.
 if(win.location.hash!=='#rc-debug')return null;
 const session=createLocalDiagnostics({app,activity,release,enabled:true});
 let panel=null,trigger=null,report=null,timer=null,ready=null;
 const refresh=()=>{if(report)report.value=JSON.stringify(session.snapshot(),null,2)};
 const capture=(...args)=>{const ok=session.capture(...args);if(ok)refresh();return ok};
 const context=()=>doc.readyState==='loading'?'startup':'interaction';
 // Never read messages, rejection reasons, stack traces, element URLs or input values.
 const onError=e=>{const tag=e.target?.tagName;const resource=['SCRIPT','LINK','IMG','AUDIO','VIDEO','SOURCE'].includes(tag);capture('error',resource?'network_failure':'unexpected_failure',resource&&['AUDIO','VIDEO','SOURCE'].includes(tag)?'audio':context(),'medium')};
 const onRejection=()=>capture('error','unexpected_failure',context(),'medium');
 function stop(){
  session.stop();win.removeEventListener('error',onError,true);win.removeEventListener('unhandledrejection',onRejection);
  win.removeEventListener('pagehide',stop);if(timer!==null)win.clearTimeout(timer);if(ready)doc.removeEventListener('DOMContentLoaded',ready);
  panel?.remove();trigger?.remove();panel=trigger=report=null;
  if(win.RCDebug?.capture===capture)delete win.RCDebug;
  if(win.location.hash==='#rc-debug')try{win.history.replaceState(null,'',win.location.pathname+win.location.search)}catch{}
 }
 win.addEventListener('error',onError,true);win.addEventListener('unhandledrejection',onRejection);win.addEventListener('pagehide',stop,{once:true});
 const button=(label,handler)=>{const b=doc.createElement('button');b.type='button';b.textContent=label;b.style.cssText='min-height:44px;min-width:44px;padding:10px 14px;margin:4px;border:1px solid #2d5a3d;border-radius:8px;background:#f4f8f3;color:#173527;font:600 14px system-ui;touch-action:manipulation;cursor:pointer';b.addEventListener('click',handler);return b};
 function mount(){
  if(!session.active||!doc.body||trigger)return;
  trigger=button('Diagnostics',()=>{panel.hidden=false;refresh();report.focus()});
  trigger.style.cssText='position:fixed;top:12px;right:12px;z-index:2147483646;min-height:44px;padding:10px;background:#fff;color:#173527;border:1px solid #173527;border-radius:8px;font:600 13px system-ui;touch-action:manipulation';
  panel=doc.createElement('section');panel.hidden=true;panel.setAttribute('role','dialog');panel.setAttribute('aria-label','Parent diagnostics');
  panel.style.cssText='position:fixed;top:50%;left:50%;transform:translate(-50%,-50%);width:calc(100% - 24px);z-index:2147483647;max-width:560px;max-height:90vh;max-height:90dvh;overflow:auto;background:#fff;color:#173527;border:2px solid #173527;border-radius:12px;padding:18px;font:16px/1.45 system-ui;box-sizing:border-box;touch-action:pan-y;box-shadow:0 12px 48px #0006';
  const addText=(tag,text)=>{const el=doc.createElement(tag);el.textContent=text;el.style.margin=tag==='h2'?'0 0 8px':'8px 0';panel.append(el);return el};
  addText('h2','Parent diagnostics');
  addText('p','Local only. No report is sent automatically. Select a symptom, then copy the technical summary if you choose.');
  const label=addText('label','What went wrong?');const select=doc.createElement('select');select.id='rc-debug-symptom';label.htmlFor=select.id;label.style.display='block';label.style.fontWeight='600';select.style.cssText='display:block;width:100%;min-height:44px;padding:8px;border:1px solid #2d5a3d;border-radius:8px;background:#fff;color:#173527;font:16px system-ui;margin-bottom:4px';
  for(const [code,title] of [['unexpected_failure','Game stopped or did not load'],['audio_playback','Sound did not play'],['permission_denied','Camera or permission issue'],['offline_cache','Offline game did not load'],['touch_target','Tap or drag did not work'],['slow_render','Game is slow'],['ui_layout','Layout is misplaced']]){
   const o=doc.createElement('option');o.value=code;o.textContent=title;select.append(o);
  }
  panel.append(select,button('Add symptom',()=>capture('compatibility',select.value,select.value==='audio_playback'?'audio':select.value==='offline_cache'?'offline':'interaction')));
  report=doc.createElement('textarea');report.readOnly=true;report.setAttribute('aria-label','Sanitized diagnostic summary');report.rows=11;report.style.cssText='display:block;width:100%;box-sizing:border-box;font:13px/1.4 monospace;margin:12px 0;padding:8px;border-radius:8px;border:1px solid #bac7bd;max-height:30vh;min-height:100px;resize:vertical';panel.append(report);
  const status=addText('p','');status.setAttribute('role','status');
  panel.append(button('Copy summary',async()=>{refresh();try{await win.navigator.clipboard.writeText(report.value);status.textContent='Copied. You decide where to share it.'}catch{report.focus();report.select();status.textContent='Select and copy the summary manually.'}}),
    button('Clear',()=>{session.clear();refresh();status.textContent='Cleared.'}),
    button('Close panel',()=>{panel.hidden=true;trigger.focus()}),
    button('End diagnostics',stop));
  doc.body.append(trigger,panel);refresh();
 }
 if(doc.readyState==='loading'){ready=mount;doc.addEventListener('DOMContentLoaded',ready,{once:true})}else mount();
 timer=win.setTimeout(stop,LIFETIME);
 win.RCDebug=Object.freeze({capture});
 return {capture,stop,snapshot:session.snapshot};
}

try { const d=document.currentScript?.dataset;if(d)attachLocalDiagnostics({win:window,doc:document,app:d.app,activity:d.activity,release:d.release}); } catch(_) {}
})();
