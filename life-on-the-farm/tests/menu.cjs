const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const source=fs.readFileSync(require('node:path').join(__dirname,'../game.js'),'utf8');
const lines=source.split('\n');
const index=lines.filter(x=>/^const (primary|moreModes|originalModes|modes|narration)=/.test(x));
const menu=lines.filter(x=>/^function (switchMode|renderMore)\(|^\$\('#tabs'\)\.innerHTML=/.test(x));
let rendered='',panelHTML='',said=[],buttons=[],active=[];
const tab={set innerHTML(v){buttons=[...v.matchAll(/data-mode="([^"]+)"/g)].map(([,id])=>({dataset:{mode:id},setAttribute(k,v){this[k]=v}}))}};
const g={querySelectorAll(){return []}};
const ctx={$:()=>tab,game:g,document:{querySelectorAll:()=>buttons},clean(){},mode:'',say(id){said.push(id)},panel(t,d,c,b){rendered=t;panelHTML=b}};
for(const x of ['Puzzle','Explore','Care','Machines','Grow','Day','Hunt','Feed','Sounds','Babies','Eggs','FarmGallery'])ctx['render'+x]=()=>{rendered=x};
vm.createContext(ctx);vm.runInContext([...index,...menu].join('\n'),ctx);
assert.deepEqual(buttons.map(x=>x.dataset.mode),['puzzle','build','explore','hunt','sounds','more']);
ctx.switchMode('more');assert.deepEqual([...panelHTML.matchAll(/data-mode="([^"]+)"/g)].map(x=>x[1]),['feed','babies','eggs','care','machines','grow','day']);
for(const [id,r,pressed] of [['puzzle','Puzzle','puzzle'],['build','FarmGallery','build'],['explore','Explore','explore'],['hunt','Hunt','hunt'],['sounds','Sounds','sounds'],['feed','Feed','more'],['babies','Babies','more'],['eggs','Eggs','more'],['care','Care','more'],['machines','Machines','more'],['grow','Grow','more'],['day','Day','more']]){
 ctx.switchMode(id);assert.equal(rendered,r);assert.deepEqual(buttons.filter(x=>x['aria-pressed']==='true').map(x=>x.dataset.mode),[pressed]);
}
assert(!said.includes('build'));assert(said.includes('feed'));assert.equal(vm.runInContext('new Set(modes.map(x=>x[0])).size',ctx),12);
console.log('PASS: exact tab order, More Activities order, all 12 renderers and active states, narration retained');
