import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const starts=[], stops=[], loads=[], decoded=[], listeners={};
const tick=()=>new Promise(r=>setImmediate(r));
let hold, release;
const ctx={
  currentTime:1,state:'running',destination:{},
  async decodeAudioData(b){const id=new TextDecoder().decode(b);decoded.push(id);if(id===hold)await new Promise(r=>release=r);return {id}},
  createBufferSource(){return {playbackRate:{value:1},connect(){},disconnect(){},start(){starts.push({id:this.buffer.id,rate:this.playbackRate.value})},stop(){stops.push(this.buffer.id);this.onended?.()}}},
  createGain(){return {connect(){},disconnect(){},gain:{value:1,cancelScheduledValues(){},setTargetAtTime(){}}}}
};
const Sound={on:true,ctx,unlock(){},tone(){}};
const Kit={ctx:{},canvas:{addEventListener:(n,f)=>listeners[n]=f},init(){},guide(){},W:1024,H:768,pointers:new Map(),taps:[],loop(){},tray(items,callback){this.pick=callback}};
const sandbox={Sound,Kit,console,document:{hidden:false,addEventListener:(n,f)=>listeners[n]=f},window:{addEventListener:(n,f)=>listeners[n]=f},rand:(a,b)=>(a+b)/2,clamp:(v,a,b)=>Math.max(a,Math.min(b,v)),setTimeout:()=>0,fetch:async url=>{const id=path.basename(url,'.mp3');loads.push(id);assert.ok(fs.statSync(root+url).size>1000);return {ok:true,headers:{get:()=> 'audio/mpeg'},arrayBuffer:async()=>new TextEncoder().encode(id).buffer}}};
vm.createContext(sandbox);
for(const file of ['animal-sounds-v1.js','soundboard-audio-v2.js'])vm.runInContext(fs.readFileSync(root+'/noises/'+file,'utf8'),sandbox);
const html=fs.readFileSync(root+'/noises/index.html','utf8');vm.runInContext(html.match(/<script>\s*('use strict';[\s\S]*?)<\/script>/)[1],sandbox);
const run=s=>vm.runInContext(s,sandbox), check=(label,v)=>{assert.ok(v,label);console.log('PASS',label)};
await tick();
const expected={
 keys:'piano-c4 piano-c4 piano-c4 piano-c5 piano-c5 piano-c5 piano-c5 piano-c5 piano-c6 piano-c6 piano-c6 piano-c6',
 drums:'kick snare hat-closed hat-open tom-low tom-mid clap crash cowbell rim kick-deep crash-long',
 horn:'sax-c4 sax-c4 sax-c4 sax-c4 sax-c5 sax-c5 sax-c5 sax-c5 sax-c5 sax-c5 sax-c5 sax-c5',
 space:'rocket saucer star alien comet planet satellite moon warp scanner zap galaxy',
 bells:'bell-c4 bell-c4 bell-c4 bell-c5 bell-c5 bell-c5 bell-c5 bell-c5 bell-c6 bell-c6 bell-c6 bell-c6'
};
const kitIds=Object.keys(expected);
check('every non-barn pad uses a local sample, not a synthesizer',run('THEMES.filter(t=>t.id!=="barn").every(t=>t.pads.length===12&&t.pads.every(p=>p.sample&&!p.s&&!p.z))'));
for(const id of kitIds){
 const pads=run('THEMES.find(t=>t.id==="'+id+'").pads');
 // Independently verify note selection and exact target frequency.
 if(['keys','horn','bells'].includes(id)){
  const midi=id==='horn'?[60,63,65,66,67,70,72,75,77,78,79,82]:[60,62,64,67,69,72,74,76,79,81,84,86];
  check(id+' preserves its original scale',pads.every((p,i)=>p.midi===midi[i]&&Math.abs(p.rate*run('Object.values(ANCHORS).flat().find(a=>a.sample==="'+p.sample+'").hz')-440*2**((midi[i]-69)/12))<.001));
 }else check(id+' effects map in the expected order',pads.map(p=>p.sample).join(' ')===expected[id]);
 Kit.pick(id);await tick();
 for(let i=0;i<12;i++){
  const c=run('cellOf('+i+')');
  listeners.pointerdown({clientX:c.cx,clientY:c.cy,pointerId:1});await tick();
  check(id+' pad '+(i+1)+' plays mapped sample on touch',starts.at(-1).id===pads[i].sample&&Math.abs(starts.at(-1).rate-(pads[i].rate||1))<1e-9);
 }
}
check('32 new files loaded and decoded once',new Set(decoded).size===32&&decoded.length===32&&new Set(loads.filter(x=>decoded.includes(x))).size===32&&loads.filter(x=>decoded.includes(x)).length===32);
Kit.pick('keys');await tick();
let before=stops.length;
for(let i=0;i<5;i++)await run('boardSounds.play("keys",THEMES[0].pads['+i+'],'+i+')');
check('four-voice limit preserves chords and releases oldest voice',stops.length===before+1);
before=stops.length;Kit.pick('space');check('changing kits stops all four voices',stops.length===before+4);
await run('boardSounds.play("space",SPACE[0],0)');await run('boardSounds.play("space",SPACE[1],1)');check('space sound replaces previous effect',stops.at(-1)==='rocket');
before=starts.length;Sound.on=false;await run('boardSounds.play("space",SPACE[2],2)');check('mute prevents new effects',starts.length===before);Sound.on=true;
await run('boardSounds.play("space",SPACE[0],0)');sandbox.document.hidden=true;listeners.visibilitychange();check('backgrounding stops current voice',stops.at(-1)==='rocket');sandbox.document.hidden=false;
// New engine instance: delay an uncached decode then change kits before it arrives.
hold='snare';run('globalThis.probe=createPadSounds(Sound)');
const late=run('probe.play("drums",DRUMS[1],1)');await tick();run('probe.stop()');release();check('late decode cannot play after a kit switch',await late===false);
check('all nine kits retain twelve pads',run('THEMES.length===9&&THEMES.every(t=>t.pads.length===12)'));
hold=undefined;
for(const id of ['rainbow-xylophone','wood-marimba','tube-chime']){
 Kit.pick(id);await tick();
 const pads=run('theme.pads');
 check(id+' notes match the ordered pentatonic scale',pads.every((p,i)=>p.midi===[60,62,64,67,69,72,74,76,79,81,84,86][i]&&p.sample.startsWith(id+'-v1-')&&Math.abs(p.rate*run('Object.values(ANCHORS).flat().find(a=>a.sample==="'+p.sample+'").hz')-440*2**((p.midi-69)/12))<.001));
 check(id+' is a responsive twelve-bar layout',run('cols===12&&rows===1&&cells.length===12'));
 for(let i=0;i<12;i++){
  const c=run('cellOf('+i+')');
  listeners.pointerdown({clientX:c.cx,clientY:c.cy,pointerId:1});await tick();
  check(id+' bar '+(i+1)+' plays its tuned local sample',starts.at(-1).id===pads[i].sample&&Math.abs(starts.at(-1).rate-pads[i].rate)<1e-9);
 }
 Kit.W=390;Kit.H=844;Kit.onResize();
 check(id+' phone shows two rows of six',run('cols===6&&rows===2&&cellOf(11).w>=44&&padAt(gx+gw,gy)===-1&&padAt(gx,gy+gh)===-1'));
 Kit.W=1024;Kit.H=768;Kit.onResize();
 const from=run('cellOf(0)'),to=run('cellOf(3)');
 Kit.pointers.set(17,{x:from.cx,y:from.cy});
 listeners.pointerdown({clientX:from.cx,clientY:from.cy,pointerId:17});await tick();
 const before=starts.length;
 listeners.pointermove({clientX:to.cx,clientY:to.cy,pointerId:17});await tick();
 check(id+' fast sweep triggers three intervening bars',starts.length===before+3);
 Kit.pointers.clear();
}
check('all nine percussion anchors decoded',new Set(decoded.filter(id=>id.includes('-v1-c'))).size===9);


