import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import assert from 'node:assert/strict';
import {test} from 'node:test';
const root=resolve(new URL('..',import.meta.url).pathname);
test('real Ricochet callbacks draw finite frames in all modes, tools, maps and orientations',async()=>{
 let callbacks,api,draws=0;const actions=[],trays=[],elements=[],listeners={};
 function element(){const e={tagName:'DIV',dataset:{},events:{},hidden:false,style:{},classList:{toggle(){}},setAttribute(k,v){this[k]=v;},addEventListener(k,f){this.events[k]=f;},querySelector(){return {textContent:''};},querySelectorAll(){return this.buttons||[];}};elements.push(e);return e;}
 const ctx=new Proxy({},{get(o,k){if(k==='createLinearGradient')return ()=>({addColorStop(){}});return o[k]??((...a)=>{for(const n of a)if(typeof n==='number')assert(Number.isFinite(n),'finite '+k);if(k==='fillText')assert.equal(typeof a[0],'string');draws++;});},set(o,k,v){if(k==='globalAlpha')assert(typeof v==='number'&&v>=0&&v<=1,'opacity');o[k]=v;return true;}});
 const document={hidden:false,createElement(){const e=element();e.buttons=['move','aim'].map(tool=>Object.assign(element(),{tagName:'BUTTON',dataset:{tool}}));return e;},body:{appendChild(){}},addEventListener(k,f){listeners['document:'+k]=f;}};
 const context=vm.createContext({console,Math,Map,Set,performance:{now:()=>1000},document,addEventListener:(k,f)=>listeners[k]=f});
 const shell=new vm.SyntheticModule(['boot','Sound','settings','clamp'],function(){this.setExport('Sound',new Proxy({},{get:()=>()=>{}}));this.setExport('settings',{motion:true,sound:false});this.setExport('clamp',(n,a,b)=>Math.max(a,Math.min(b,n)));
 this.setExport('boot',opts=>{callbacks=opts;api={ctx,W:390,H:844,canvas:element(),pad:{x:0,y:84,w:390,h:664},coach:{steps:opts.coach,stop(){}}};opts.onResize(api);return Object.assign(api,{action(icon,label,cls,fn){actions.push(fn);return element();},tray(items,choose){const tray=element();tray.buttons=items.map(it=>Object.assign(element(),{tagName:'BUTTON',dataset:{id:it.id}}));trays.push({items,choose,tray});return tray;}});});},{context});
 const cache=new Map();async function load(file){if(cache.has(file))return cache.get(file);const m=new vm.SourceTextModule(readFileSync(file,'utf8'),{context,identifier:file});cache.set(file,m);await m.link(spec=>spec.includes('/toy.js')?shell:load(resolve(dirname(file),spec.split('?')[0])));return m;}
 await (await load(resolve(root,'ricochet/game.js'))).evaluate();
 for(const [W,H] of [[390,844],[1024,768],[844,390]]){
  Object.assign(api,{W,H,pad:{x:0,y:84,w:W,h:H-180}});callbacks.onResize(api);
  for(const mode of ['solo','practice','watch']){
   trays[0].choose(mode);
   for(let arena=0;arena<3;arena++){
    trays[0].choose('arena');trays[0].choose('pace');
    for(const tool of elements.find(e=>e.className==='rover-tools').buttons){tool.events.click();callbacks.onDown(W*.45,H*.45,1);callbacks.onMove(W*.6,H*.5,1);callbacks.onUp(0,0,1);}
    for(let i=0;i<180;i++){if(i%30===0&&mode!=='watch')actions[0]();callbacks.tick(1/60,api);}
    if(mode==='watch'){actions[0]();callbacks.tick(1/60,api);actions[0]();}
   }
  }
  trays[0].choose('solo');listeners.keydown({key:'ArrowRight',target:{tagName:'CANVAS'},preventDefault(){}});callbacks.tick(.016,api);listeners.keyup({key:'ArrowRight'});listeners.blur();document.hidden=true;listeners['document:visibilitychange']();document.hidden=false;callbacks.onReset();callbacks.tick(.016,api);
  for(const step of api.coach.steps)for(const n of [...step.from,...step.to])assert(n>=0&&n<=1);
 }
 assert(draws>10000);
});
