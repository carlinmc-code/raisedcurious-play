// Deliberate structured data allowlist: no URLs, messages, stack, IDs of people, IPs, screenshots or arbitrary notes.
export const CATEGORIES=['error','performance','accessibility','compatibility','improvement'];
export const CODES=['unexpected_failure','network_failure','timeout','permission_denied','slow_render','slow_query','keyboard_navigation','contrast','touch_target','audio_playback','offline_cache','ui_layout','missing_capability','simplify_workflow','reduce_cost','other_structured'];
export const CONTEXTS=['startup','navigation','interaction','background','api','render','audio','offline','other'];
export const SEVERITIES=['low','medium','high','critical'];
export const ID_RE=/^[MN]\d{3}$/;
export const VERSION_RE=/^\d+\.\d+\.\d+$/;
export const EVENT_RE=/^[a-f0-9-]{36}$/i;
export function safeFeedback(x) {
 if(!x||typeof x!=='object'||Array.isArray(x)) throw Error('Invalid event');
 const allowed=['eventId','moduleId','moduleVersion','category','code','context','severity'];
 if(Object.keys(x).some(k=>!allowed.includes(k))) throw Error('Unapproved event field');
 if(!EVENT_RE.test(x.eventId)||!ID_RE.test(x.moduleId)||!VERSION_RE.test(x.moduleVersion)||!CATEGORIES.includes(x.category)||!CODES.includes(x.code)||!CONTEXTS.includes(x.context)||!SEVERITIES.includes(x.severity)) throw Error('Invalid event value');
 return Object.fromEntries(allowed.map(k=>[k,x[k]]));
}
export function createDiagnostics({moduleId,moduleVersion,transport,enabled=false,max=20}){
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
export function summarizeFeedback(rows){
 const groups=new Map();const severityRank={low:0,medium:1,high:2,critical:3};
 for(const f of rows){if(f.status==='resolved'||f.status==='deferred')continue;
  const k=[f.module_id,f.module_version,f.category,f.code].join(':');
  const g=groups.get(k)||{moduleId:f.module_id,moduleVersion:f.module_version,category:f.category,code:f.code,reportCount:0,apps:new Set(),severity:'low'};
  g.reportCount++;g.apps.add(f.app_id);if(severityRank[f.severity]>severityRank[g.severity])g.severity=f.severity;groups.set(k,g);
 }
 const recommendation={error:'Reproduce the error using synthetic input; add a regression test.',performance:'Measure a baseline and query/render profile; optimize and compare.',accessibility:'Reproduce with keyboard and touch; test relevant accessibility criteria.',compatibility:'Reproduce across supported browsers and consumer configurations.',improvement:'Validate the requested workflow change with affected consumers before changing the contract.'};
 return [...groups.values()].map(({apps,...g})=>({...g,consumerCount:apps.size,scope:apps.size>1?'cross_consumer_signal':'single_consumer_signal',recommendation:recommendation[g.category]||'Investigate using synthetic fixtures.'})).sort((a,b)=>severityRank[b.severity]-severityRank[a.severity]||b.consumerCount-a.consumerCount||b.reportCount-a.reportCount);
}
