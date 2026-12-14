/* Execute real game callbacks with a strict drawing context, without network or audio. */
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import {resolve,dirname} from 'node:path';
import assert from 'node:assert/strict';
import {test} from 'node:test';
const root=resolve(new URL('..',import.meta.url).pathname);
for(const slug of ['trainyard','dinodig','musicgarden','boatharbor','shadowpuppets'])test(slug+' renders, resizes, uses all tools and resets on phone and tablet',async()=>{
 let callbacks,api,draws=0;const actions=[],trays=[];
 const validate=(args)=>{for(const n of args)if(typeof n==='number')assert(Number.isFinite(n),'finite drawing coordinates');};
 const ctx=new Proxy({},{get(o,k){if(k==='createLinearGradient')return (...a)=>{validate(a);return {addColorStop(){}};};return o[k]??((...a)=>{validate(a);if(k==='fillText')assert.equal(typeof a[0],'string');draws++;});},set(o,k,v){if(k==='globalAlpha')assert(typeof v==='number'&&v>=0&&v<=1,'valid opacity');o[k]=v;return true;}});
 const button=()=>({querySelector(){return {textContent:''};},setAttribute(){}});
 const context=vm.createContext({console,Math,Map,Set,performance:{now:()=>1000},document:{createElement:()=>({getContext:()=>ctx})}});
 const shell=new vm.SyntheticModule(['boot','Sound','settings','clamp'],function(){
  this.setExport('Sound',new Proxy({},{get:()=>()=>{}}));this.setExport('settings',{sound:false,motion:true});this.setExport('clamp',(n,a,b)=>Math.max(a,Math.min(b,n)));
  this.setExport('boot',opts=>{callbacks=opts;api={ctx,W:390,H:844};opts.onResize(api);return Object.assign(api,{action(icon,label,cls,fn){const b=button();actions.push(()=>fn(b));return b;},tray(items,choose){trays.push({items,choose});return {querySelectorAll:()=>items.map(it=>({dataset:{id:String(it.id)},classList:{toggle(){}}}))};}});});
 },{context});
 const modules=new Map();async function load(file){if(modules.has(file))return modules.get(file);const m=new vm.SourceTextModule(readFileSync(file,'utf8'),{context,identifier:file});modules.set(file,m);await m.link(async spec=>spec.includes('/toy.js')?shell:load(resolve(dirname(file),spec.split('?')[0])));return m;}
 const entry=await load(resolve(root,slug,'game.js'));await entry.evaluate();assert(callbacks.coach?.length);
 for(const [W,H] of [[390,844],[1024,768],[390,844]]){
  api.W=W;api.H=H;callbacks.onResize(api);
  for(const t of trays)for(const item of t.items){t.choose(item.id);for(let i=0;i<12;i++){const x=W*(.12+(i%6)*.14),y=105+(H-330)*(i%5)/5;callbacks.onDown?.(x,y,i);callbacks.onMove?.(W-x,y+30,i);callbacks.onUp?.(W-x,y+30,i);callbacks.tick(1/60,api);}}
  for(const a of actions)a();for(let i=0;i<600;i++)callbacks.tick(1/60,api);
  callbacks.onReset();callbacks.tick(1/60,api);
 }
 assert(draws>1000);
});
