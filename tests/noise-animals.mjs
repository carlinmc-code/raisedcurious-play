import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const ids=['cow','hen','pig','sheep','horse','dog','cat','duck','goat','turkey','mouse','bee'];
const emojis=['🐄','🐔','🐷','🐑','🐴','🐕','🐈','🦆','🐐','🦃','🐭','🐝'];
const loads=[],starts=[],stops=[],decodeCounts={},listeners={};
let resolveCat;
const ctx={
 currentTime:1,state:'running',destination:{},decodeAudioData:async b=>{
  const id=new TextDecoder().decode(b);decodeCounts[id]=(decodeCounts[id]||0)+1;
  if(id==='cat')await new Promise(r=>{resolveCat=r});
  return {id};
 },
 createBufferSource(){return {connect(){},disconnect(){},start(){starts.push(this.buffer.id)},stop(){stops.push(this.buffer.id)}}},
 createGain(){return {connect(){},disconnect(){},gain:{value:1,cancelScheduledValues(){},setTargetAtTime(){}}}}
};
const Sound={on:true,ctx,unlock(){},tone(){},};
const Kit={ctx:{},canvas:{addEventListener:(n,f)=>listeners[n]=f},init(){},guide(){},W:1024,H:768,pointers:new Map(),taps:[],loop(){},tray(items,callback){this.pick=callback;}};
const fetcher=async url=>{
 const id=path.basename(url,'.mp3');loads.push(id);assert.ok(fs.statSync(root+url).size>1000);
 return {ok:true,headers:{get:()=> 'audio/mpeg'},arrayBuffer:async()=>new TextEncoder().encode(id).buffer}
};
const sandbox={console,fetch:fetcher,Sound,Kit,document:{hidden:false,addEventListener:(n,f)=>listeners[n]=f},window:{addEventListener:(n,f)=>listeners[n]=f},rand:(a,b)=>(a+b)/2,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),setTimeout:()=>0,TextDecoder,TextEncoder};
vm.createContext(sandbox);
vm.runInContext(fs.readFileSync(root+'/noises/animal-sounds-v1.js','utf8'),sandbox);
vm.runInContext(fs.readFileSync(root+'/noises/soundboard-audio-v2.js','utf8'),sandbox);
const html=fs.readFileSync(root+'/noises/index.html','utf8');
vm.runInContext(html.match(/<script>\s*('use strict';[\s\S]*?)<\/script>/)[1],sandbox);
const check=(label,expr)=>{assert.ok(expr,label);console.log('PASS',label)};
const run=s=>vm.runInContext(s,sandbox);
check('all twelve animal icons map in the expected order',JSON.stringify(run('BARN.map(p=>[p.i,p.animal])'))===JSON.stringify(ids.map((id,i)=>[emojis[i],id])));
check('no oscillator fallback on animal pads',run('BARN.every(p=>!p.s&&!p.z)'));
await new Promise(r=>setImmediate(r));
check('all twelve clips preload exactly once',JSON.stringify(loads.filter(id=>ids.includes(id)))===JSON.stringify(ids));
run("Kit.pick('barn')");
await new Promise(r=>setImmediate(r));resolveCat();await new Promise(r=>setImmediate(r));
for(let i=0;i<ids.length;i++){
 const c=run('cellOf('+i+')');listeners.pointerdown({clientX:c.cx,clientY:c.cy,pointerId:1});
 await new Promise(r=>setImmediate(r));
}
check('all twelve touch hits start their matching decoded clip',JSON.stringify(starts)===JSON.stringify(ids));
check('each clip decoded once',ids.every(id=>decodeCounts[id]===1));
check('previous voices stopped as new animal is played',stops.length===11);
run("Kit.pick('drums')");check('switching kits stops animal audio',stops.at(-1)==='bee');
run("Kit.pick('barn')");Sound.on=false;await run("animalSounds.play('cow')");check('mute respected',starts.length===12);
Sound.on=true;await run("animalSounds.play('cow')");sandbox.document.hidden=true;listeners.visibilitychange();check('backgrounding stops playback',stops.at(-1)==='cow');
sandbox.document.hidden=false;
const late=run("animalSounds.play('cat')");const last=run("animalSounds.play('dog')");await Promise.all([late,last]);check('rapid taps play only the latest pending call',starts.at(-1)==='dog'&&starts.length===14);
check('other kits still present and unchanged in size',JSON.stringify(run('THEMES.slice(0,6).map(t=>[t.id,t.pads.length])'))===JSON.stringify([['keys',12],['drums',12],['horn',12],['barn',12],['space',12],['bells',12]]));

