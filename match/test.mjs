import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFile} from 'node:fs/promises';
class Element{
 constructor(){this.children=[];this.hidden=false;this.disabled=false;this.checked=false;this.dataset={};this.style={setProperty(){}};this.classList={add(){},remove(){},toggle(){}};this.parentElement={hidden:false};this.attributes={}}
 append(...children){this.children.push(...children)}
 replaceChildren(...children){this.children=children}
 addEventListener(){}
 setAttribute(k,v){this.attributes[k]=v}
 replaceWith(){}
 showModal(){}
 close(){}
}
const nodes=new Map,storage=new Map,timer=new Map;let tid=0;
let window={scrollTo(){},speechSynthesis:{cancel(){},speak(){}},confirm(){return true}};window.self=window;window.top=window;
let context=vm.createContext({window,document:{body:new Element,getElementById:id=>{if(!nodes.has(id))nodes.set(id,new Element);return nodes.get(id)},createElement:()=>new Element},localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},setTimeout:(f,ms)=>{timer.set(++tid,{f,ms});return tid},clearTimeout:id=>timer.delete(id),console,Date,Math,speechSynthesis:window.speechSynthesis,SpeechSynthesisUtterance:class{}});
const run=s=>vm.runInContext(s,context), flush=()=>{let n=0;while(timer.size){if(n++>1000)throw Error('timer loop');let [id,v]=[...timer].sort((a,b)=>a[1].ms-b[1].ms)[0];timer.delete(id);v.f()}};
run(await readFile(new URL('game.js',import.meta.url),'utf8'));
assert.equal(run('Object.keys(PACKS).length'),16);assert.equal(run('PACKS.forest.items.length'),18);assert.equal(run('PACKS.snowbell.items.length'),18);assert.equal(run('PACKS.forest.items.every(x=>x.art.startsWith("/forest/"))'),true);
const n=run(`let tested=0;for(let theme of Object.keys(PACKS))for(let size=0;size<SIZES.length;size++){Object.assign(prefs,{theme,size,mode:'pairs',preview:false});start();let n=state.n;let counts={};for(let card of state.cards)if(!card.free)counts[card.item.key]=(counts[card.item.key]||0)+1;if(state.cards.length!==n||state.cards.filter(c=>c.free).length!==n%2||Object.values(counts).some(v=>v!==2)||Object.keys(counts).length!==Math.floor(n/2))throw Error('Invalid deck '+theme+' '+size);goHome();tested++}tested`);assert.equal(n,144);
run(`Object.assign(prefs,{theme:'forest',size:2,mode:'pairs',preview:false,level:0});start();let a=state.cards.findIndex(c=>!c.free),b=state.cards.findIndex(c=>!c.free&&c.item.key!==state.cards[a].item.key);selectPair(a);selectPair(b)`);assert.equal(run('state.errors'),1);assert.equal(run('state.locked'),true);flush();assert.equal(run('state.locked'),false);
const solvePairs=()=>run(`while(state.done<state.total){let a=state.cards.findIndex(c=>!c.free&&!c.matched),b=state.cards.findIndex((c,i)=>i!==a&&!c.free&&!c.matched&&c.item.key===state.cards[a].item.key);selectPair(a);selectPair(b)}`);
solvePairs();flush();assert.equal(run('screen'),'win');
run(`Object.assign(prefs,{theme:'count',size:0,mode:'open'});start()`);assert.equal(run('state.cards.filter(c=>c.item.kind==="dots").length'),2);solvePairs();flush();assert.equal(run('screen'),'win');
run(`Object.assign(prefs,{theme:'forest',size:2,mode:'spots',level:0});start();state.phase='recall';for(let i of state.targets)selectSpot(i)`);flush();assert.equal(run('screen'),'win');
run(`Object.assign(prefs,{mode:'sequence'});start();playPattern()`);flush();assert.equal(run('state.phase'),'recall');run('for(let i of state.pattern)selectSequence(i)');flush();assert.equal(run('screen'),'win');
run(`Object.assign(prefs,{mode:'missing'});start()`);for(let i=0;i<3;i++){run(`state.phase='recall';selectMissing(state.options.findIndex(x=>x.key===state.missing.key))`);flush()}assert.equal(run('screen'),'win');assert.equal(run('history.length'),5);
console.log('PASS: 144 deck combinations; 18 Forest Friends; all 5 mode completion paths; mismatch recovery; local storage progress.');
