const $=s=>document.querySelector(s),game=$('#game');
const animals=['cow','horse','pig','sheep','goat','hen','duck','donkey','turkey','rabbit','dog','cat','calf','foal','piglet','chick'];
const equipment=['tractor','combine','trailer','watercan','barn','hay','carrot','corn','pumpkin'];
const names={apple:'Apple',watercan:'Watering can',combine:'Combine harvester',hay:'Hay bale',...Object.fromEntries([...animals,...equipment].filter(id=>!['watercan','combine','hay'].includes(id)).map(id=>[id,id[0].toUpperCase()+id.slice(1)]))};
const assetSounds={watercan:'water',barn:'door',hay:'harvest',carrot:'harvest',corn:'harvest',pumpkin:'harvest'};
const primary=[['puzzle','🧩','Puzzle'],['explore','🏡','Explore'],['hunt','📷','Photo Hunt'],['feed','🥕','Feed Animals'],['sounds','👂','Animal Sounds']];
const moreModes=[['babies','🐣','Find My Baby'],['eggs','🥚','Collect Eggs'],['build','🚜','My Farms']];
const originalModes=[['care','🪮','Animal Care'],['machines','🚜','Machines'],['grow','🌱','Grow'],['day','☀️','Farm Day']];
const modes=[...primary,...moreModes,...originalModes];
const narration=Object.fromEntries(modes.map(([id])=>[id,id]));
const defaultSettings={mute:false,sound:true,voice:true,ambient:false,motion:!matchMedia('(prefers-reduced-motion: reduce)').matches,volume:.6,voicevolume:.72,ambientvolume:.22};
let settings={...defaultSettings};try{const saved=JSON.parse(localStorage.getItem('rc.farm.settings')||'{}');for(const k of Object.keys(defaultSettings)){if(typeof saved[k]===typeof defaultSettings[k]) settings[k]=typeof saved[k]==='number'?Math.max(0,Math.min(1,saved[k])):saved[k]}}catch{}
const saveSettings=()=>{try{localStorage.setItem('rc.farm.settings',JSON.stringify(settings))}catch{}};
let manifest={effects:{},voices:{}}, ready=false;let effect=new Audio(),voice=new Audio(),ambient=new Audio();ambient.loop=true;let mode='puzzle', timers=[],toastTimer,unlocked=false;
fetch('./assets/audio/manifest.json',{cache:'no-cache'}).then(r=>r.ok?r.json():null).then(d=>{if(d&&d.effects&&d.voices)manifest=d;ready=true}).catch(()=>{ready=true});
function stop(a){a.pause();a.removeAttribute('src');a.load()}
function play(a,url,volume){if(!url||!unlocked)return false;a.pause();a.src=url;a.volume=volume;a.currentTime=0;a.play().catch(()=>{});return true}
function effectPlay(id){if(!settings.mute&&settings.sound)play(effect,manifest.effects[id]||manifest.effects[assetSounds[id]],settings.volume)}
function say(id){if(!settings.mute&&settings.voice)play(voice,manifest.voices[id],settings.voicevolume)}
function audioAction(id){effectPlay(id);if(!manifest.effects[id]&&!manifest.effects[assetSounds[id]])say(id)}
function startAmbient(){if(unlocked&&!settings.mute&&settings.sound&&settings.ambient&&manifest.effects.ambience&&!document.hidden)play(ambient,manifest.effects.ambience,settings.ambientvolume)}
document.addEventListener('pointerdown',()=>{if(!unlocked){unlocked=true;startAmbient()}},{capture:true});document.addEventListener('keydown',()=>{if(!unlocked){unlocked=true;startAmbient()}},{capture:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop(effect);stop(voice);stop(ambient)}else startAmbient()});
function msg(t){const el=$('#message');el.textContent=t;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),1800)}
function sprite(id){const ai=animals.indexOf(id), ei=equipment.indexOf(id),i=ai>=0?ai:ei,n=ai>=0?4:3;if(i<0)return '<span aria-hidden="true" class="sprite extra">'+({apple:'🍎',egg:'🥚',soil:'🟤',seed:'🌰',sprout:'🌱',flower:'🌿'}[id]||'•')+'</span>';return '<span aria-hidden="true" class="sprite '+(ai<0?'equip':'')+'" style="--pos:'+((i%n)*100/(n-1))+'% '+(Math.floor(i/n)*100/(n-1))+'%"></span>'}
function btn(label,icon,action,extra=''){return '<button type="button" data-action="'+action+'" class="tool '+extra+'" aria-label="'+label+'"><b aria-hidden="true">'+icon+'</b><span>'+label+'</span></button>'}
function panel(title,desc,controls,body){game.innerHTML='<section class="panel"><div class="panelhead"><div><h2>'+title+'</h2><p>'+desc+'</p></div><div class="controls">'+controls+'</div></div>'+body+'</section>'}
function bind(action,fn){game.querySelectorAll('[data-action="'+action+'"]').forEach(el=>el.addEventListener('click',fn))}
function clean(){if(drag)drag();timers.forEach(clearInterval);timers=[];stop(effect);stop(voice);document.querySelectorAll('.ghost').forEach(e=>e.remove())}
function switchMode(id){const renderer={puzzle:renderPuzzle,explore:renderExplore,care:renderCare,machines:renderMachines,grow:renderGrow,day:renderDay,hunt:renderHunt,feed:renderFeed,sounds:renderSounds,babies:renderBabies,eggs:renderEggs,build:renderFarmGallery,more:renderMore}[id];if(!renderer)return;clean();mode=id;document.querySelectorAll('#tabs button').forEach(el=>{el.setAttribute('aria-pressed',String(el.dataset.mode===id||el.dataset.mode==='more'&&moreModes.concat(originalModes).some(m=>m[0]===id)))});renderer();if(id!=='more'&&id!=='build')say(narration[id]);}
$('#tabs').innerHTML=[...primary,['more','⋯','More Activities']].map(([id,icon,label])=>'<button data-mode="'+id+'" aria-pressed="false"><span class="emoji" aria-hidden="true">'+icon+'</span>'+label+'</button>').join('');
$('#tabs').addEventListener('click',e=>{const b=e.target.closest('button[data-mode]');if(b)switchMode(b.dataset.mode)});
function renderMore(){const tile=([id,icon,label])=>'<button class="activity-tile" data-mode="'+id+'"><span aria-hidden="true">'+icon+'</span>'+label+'</button>';panel('More Activities','','','<div class="activity-grid">'+moreModes.map(tile).join('')+'</div><details class="classic"><summary>Original farm activities</summary><div class="activity-grid">'+originalModes.map(tile).join('')+'</div></details>');game.querySelectorAll('[data-mode]').forEach(b=>b.onclick=()=>switchMode(b.dataset.mode))}
function updateSettings(){document.body.classList.toggle('reduced',!settings.motion);$('#sound').textContent=settings.mute?'🔇':'🔊';$('#sound').setAttribute('aria-pressed',String(settings.mute));if(settings.mute||!settings.sound)stop(effect);if(settings.mute||!settings.voice)stop(voice);if(settings.mute||!settings.ambient||!settings.sound)stop(ambient);saveSettings()}
$('#sound').onclick=()=>{settings.mute=!settings.mute;updateSettings();startAmbient()};
$('#settings').onclick=()=>{for(const k of ['sound','voice','ambient','motion'])$('#opt-'+k).checked=settings[k];for(const k of ['volume','voicevolume','ambientvolume'])$('#opt-'+k).value=settings[k];$('#parent').showModal()};
for(const k of ['sound','voice','ambient','motion'])$('#opt-'+k).onchange=e=>{settings[k]=e.target.checked;updateSettings();if(k==='ambient'||k==='sound')startAmbient()};
for(const k of ['volume','voicevolume','ambientvolume'])$('#opt-'+k).oninput=e=>{settings[k]=Number(e.target.value);updateSettings();({volume:effect,voicevolume:voice,ambientvolume:ambient}[k]).volume=settings[k]};
updateSettings();

const shuffle=arr=>{const a=[...arr];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
let difficulty='easy',pack='animals',puzzleState=null,selected=null,drag=null,firstGuide=true,puzzleOptionsOpen=false;
const packs={animals:animals.slice(0,12),babies:['calf','foal','piglet','chick','cow','horse','pig','hen'],machines:equipment.slice(0,6),crops:['carrot','corn','pumpkin','hay'],mixed:[...animals,...equipment]};
function newPuzzle(){firstGuide=true;const limit={easy:4,medium:8,hard:12}[difficulty],items=shuffle(packs[pack]).slice(0,limit);puzzleState={items,tray:shuffle(items),matched:new Set()};selected=null}
function renderPuzzle(){if(!puzzleState)newPuzzle();const {items,tray,matched}=puzzleState;const cols=items.length>8?4:items.length>4?3:2;
const control='<details class="puzzle-options" '+(puzzleOptionsOpen?'open':'')+'><summary>Choose pictures &amp; difficulty</summary><div class="controls" aria-label="Puzzle packs">'+Object.keys(packs).map(k=>'<button data-pack="'+k+'" aria-pressed="'+(k===pack)+'">'+({animals:'Animals',babies:'Babies',machines:'Machines',crops:'Crops',mixed:'Mixed'}[k])+'</button>').join('')+'</div><div class="controls" aria-label="Difficulty">'+['easy','medium','hard'].map(k=>'<button data-level="'+k+'" aria-pressed="'+(k===difficulty)+'">'+({easy:'Easy',medium:'Medium',hard:'Hard'}[k])+'</button>').join('')+'</div></details><button data-action="reset" aria-label="New puzzle">↻</button><button data-action="help" aria-label="Hear instructions">🔊</button>';
panel('Farm Puzzle','Match each piece to its shape.',control,'<div class="puzzle"><div class="board" style="--cols:'+cols+'">'+items.map(id=>'<button class="slot '+difficulty+(matched.has(id)?' matched':'')+'" data-slot="'+id+'" aria-label="'+names[id]+' matching shape" aria-pressed="'+matched.has(id)+'">'+sprite(id)+(matched.has(id)?'<span class="done">✓</span>':'')+'</button>').join('')+'</div><div class="tray" style="--cols:'+Math.min(3,cols)+';--traycols:'+Math.min(4,items.length)+'">'+tray.map(id=>'<button class="piece '+(matched.has(id)?'used':'')+(selected===id?' selected':'')+'" data-piece="'+id+'" aria-label="Pick up '+names[id]+'" aria-pressed="'+(selected===id)+'" '+(matched.has(id)?'disabled':'')+'>'+sprite(id)+'</button>').join('')+'</div></div><div class="hinttext"><span aria-hidden="true">☝ → ◇</span> <span id="pcount">'+matched.size+' / '+items.length+'</span></div>');
game.querySelector('.puzzle-options').ontoggle=e=>{puzzleOptionsOpen=e.currentTarget.open};game.querySelectorAll('[data-pack]').forEach(b=>b.onclick=()=>{pack=b.dataset.pack;newPuzzle();renderPuzzle()});game.querySelectorAll('[data-level]').forEach(b=>b.onclick=()=>{difficulty=b.dataset.level;newPuzzle();renderPuzzle()});bind('reset',()=>{newPuzzle();renderPuzzle()});bind('help',()=>{say('puzzle');const p=game.querySelector('.piece:not(.used)');if(p)selectPiece(p.dataset.piece,false)});
game.querySelectorAll('[data-piece]').forEach(b=>{b.onclick=()=>selectPiece(b.dataset.piece);b.onpointerdown=e=>beginDrag(e,b.dataset.piece,b)});game.querySelectorAll('[data-slot]').forEach(b=>b.onclick=()=>{if(puzzleState.matched.has(b.dataset.slot)){audioAction(b.dataset.slot);return}if(selected)match(selected,b.dataset.slot)});
if(matched.size===items.length&&!game.querySelector('.complete-next')){const next=document.createElement('button');next.className='complete-next';next.textContent='↻ Play again';next.onclick=()=>{newPuzzle();renderPuzzle()};game.querySelector('.hinttext').append(next)}
if(firstGuide&&!matched.size){const id=tray[0],piece=game.querySelector('[data-piece="'+id+'"]'),slot=game.querySelector('[data-slot="'+id+'"]');piece?.classList.add('guide-piece');slot?.classList.add('guide-slot');}
}
function clearGuide(){firstGuide=false;game.querySelectorAll('.guide-piece,.guide-slot').forEach(el=>el.classList.remove('guide-piece','guide-slot'))}
function selectPiece(id,narrate=true){if(puzzleState.matched.has(id))return;clearGuide();selected=id;game.querySelectorAll('[data-piece]').forEach(b=>{b.classList.toggle('selected',b.dataset.piece===id);b.setAttribute('aria-pressed',String(b.dataset.piece===id))});if(difficulty==='easy')game.querySelectorAll('[data-slot]').forEach(b=>b.classList.toggle('hint',b.dataset.slot===id));if(narrate)say(id)}
function match(id,target){if(id!==target||puzzleState.matched.has(id)){if(selected)selectPiece(selected,false);return false}puzzleState.matched.add(id);selected=null;audioAction(id);renderPuzzle();if(puzzleState.matched.size===puzzleState.items.length){msg('All matched!');say('done');}else msg(names[id]);return true}
function beginDrag(e,id,b){if(e.button!==0||puzzleState.matched.has(id))return;clearGuide();const origin={x:e.clientX,y:e.clientY};let moved=false,g=null;const pid=e.pointerId;const cleanup=()=>{window.removeEventListener('pointermove',mv);window.removeEventListener('pointerup',up);window.removeEventListener('pointercancel',cancel);if(g)g.remove();game.querySelectorAll('.slot').forEach(el=>el.classList.remove('hint'));drag=null};if(drag)drag();drag=cleanup;
function mv(ev){if(ev.pointerId!==pid)return;if(!moved&&Math.hypot(ev.clientX-origin.x,ev.clientY-origin.y)<8)return;moved=true;ev.preventDefault();if(!g){g=document.createElement('div');g.className='ghost';g.innerHTML=sprite(id);document.body.append(g)}g.style.left=ev.clientX+'px';g.style.top=ev.clientY+'px';const hit=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-slot]');game.querySelectorAll('.slot').forEach(el=>el.classList.toggle('hint',el===hit&&el.dataset.slot===id))}
function up(ev){if(ev.pointerId!==pid)return;const hit=document.elementFromPoint(ev.clientX,ev.clientY)?.closest('[data-slot]');cleanup();if(moved){ev.preventDefault();if(hit)match(id,hit.dataset.slot);else selectPiece(id)}}
function cancel(ev){if(ev.pointerId===pid)cleanup()}window.addEventListener('pointermove',mv,{passive:false});window.addEventListener('pointerup',up);window.addEventListener('pointercancel',cancel);
}

const zones={pasture:['cow','calf','sheep','goat','horse','foal','donkey'],barn:['pig','piglet','cat','dog','rabbit'],pond:['duck','hen','chick','turkey']};
let zone='all',night=false,exploreSelected=null;
const positions=[[16,68],[31,79],[45,58],[59,72],[75,57],[89,80],[87,46],[31,47],[73,39],[82,81],[50,87],[63,48],[23,57],[38,64],[84,66],[52,39]];
function worldAnimal(id,i,cls=''){let [x,y]=positions[i%positions.length];return '<button aria-label="'+names[id]+'" data-animal="'+id+'" class="animal '+cls+'" style="--x:'+x+'%;--y:'+y+'%;--w:'+(i%3===0?16:13)+'%">'+sprite(id)+'</button>'}
function animate(el){el.classList.remove('act');void el.offsetWidth;el.classList.add('act')}
function renderExplore(){const ids=zone==='all'?animals.slice(0,12):zones[zone];panel('Explore the Farm','Touch animals, gates, doors and places.','<button data-action="help" aria-label="Hear instructions">?</button><button data-action="daylight">'+(night?'☀️ Day':'🌙 Night')+'</button>','<div class="world '+(night?'night':'')+'" id="explore-world">'+ids.map((id,i)=>worldAnimal(id,i)).join('')+'<button class="place" data-zone="barn" style="--x:17%;--y:20%">🏚️ Barn</button><button class="place" data-zone="pasture" style="--x:48%;--y:19%">🌿 Pasture</button><button class="place" data-zone="pond" style="--x:84%;--y:24%">💧 Pond</button><button class="place" data-action="gate" style="--x:65%;--y:89%">🚪 Gate</button><span class="label">'+({all:'Whole farm',barn:'Barn',pasture:'Pasture',pond:'Pond'}[zone])+'</span></div><div class="tools">'+btn('Whole farm','🏡','whole')+btn('Barn','🏚️','barn')+btn('Pasture','🌿','pasture')+btn('Pond','💧','pond')+'</div><div class="explore-inspect" aria-live="polite"></div>');function inspect(id){exploreSelected=id;const el=game.querySelector('.explore-inspect');el.innerHTML=sprite(id)+'<strong>'+names[id]+'</strong><button data-action="hear-name" aria-label="Hear animal name">🗣</button><button data-action="hear-call" aria-label="Hear animal sound">🔊</button>';bind('hear-name',()=>say(id));bind('hear-call',()=>effectPlay(id));}if(exploreSelected&&ids.includes(exploreSelected))inspect(exploreSelected);game.querySelectorAll('[data-animal]').forEach(b=>b.onclick=()=>{audioAction(b.dataset.animal);animate(b);inspect(b.dataset.animal)});game.querySelectorAll('[data-zone]').forEach(b=>b.onclick=()=>{zone=b.dataset.zone;effectPlay(zone==='pond'?'water':'door');renderExplore()});for(const [a,z] of [['whole','all'],['barn','barn'],['pasture','pasture'],['pond','pond']])bind(a,()=>{zone=z;renderExplore()});bind('daylight',()=>{night=!night;renderExplore()});bind('gate',e=>{effectPlay('door');e.currentTarget.textContent=e.currentTarget.textContent.includes('Open')?'🚪 Gate':'🚪 Open';msg('Gate')});bind('help',()=>say('explore'));if(settings.motion){if(timers.length)timers.forEach(clearInterval);timers=[setInterval(()=>{if(mode!=='explore'||document.hidden||!settings.motion)return;const list=[...game.querySelectorAll('[data-animal]')];const el=list[Math.floor(Math.random()*list.length)];if(!el)return;const x=parseFloat(el.style.getPropertyValue('--x')),y=parseFloat(el.style.getPropertyValue('--y'));el.style.setProperty('--x',Math.max(10,Math.min(90,x+(Math.random()-.5)*10))+'%');el.style.setProperty('--y',Math.max(40,Math.min(85,y+(Math.random()-.5)*6))+'%')},2200)]}}
let careTool='food',careState={},eggs=0;
const careIds=['cow','horse','pig','sheep','goat','hen','duck','dog','cat','rabbit','calf','foal'];
const careTools=[['food','🥕','Feed'],['water','💧','Water'],['brush','🪮','Brush'],['wash','🫧','Wash']];
function renderCare(){panel('Animal Care','Choose a tool, then touch an animal.','<button data-action="help" aria-label="Hear instructions">?</button><button data-action="reset">↻</button>','<div class="tools">'+careTools.map(([id,icon,label])=>btn(label,icon,'care-'+id,careTool===id?'active':'')).join('')+'</div><div class="cards" style="margin-top:12px">'+careIds.map(id=>'<article class="carecard"><button data-animal="'+id+'" aria-label="'+names[id]+'">'+sprite(id)+'</button><strong>'+names[id]+'</strong><div class="meter" aria-label="Care completed">'+careTools.map(([k,ic])=>'<span class="'+(careState[id]?.[k]?'finished':'')+'">'+ic+'</span>').join('')+'</div></article>').join('')+'</div><div class="tools">'+btn('Collect eggs '+eggs,'🥚','eggs')+'</div>');
careTools.forEach(([id])=>bind('care-'+id,()=>{careTool=id;renderCare()}));game.querySelectorAll('[data-animal]').forEach(b=>b.onclick=()=>{const id=b.dataset.animal;careState[id]??={};careState[id][careTool]=true;if(careTool==='water'||careTool==='wash')effectPlay('water');else if(careTool==='brush')effectPlay('brush');else audioAction(id);renderCare();msg(({food:'Fed',water:'Watered',brush:'Brushed',wash:'Cleaned'}[careTool])+' '+names[id])});bind('eggs',()=>{eggs++;effectPlay('harvest');renderCare();msg('Egg collected')});bind('reset',()=>{careState={};eggs=0;renderCare()});bind('help',()=>say('care'))}
let vehicle='tractor',mx=20,my=76,reverse=false,attached=false,cargo=false,loads=0,engine=false;
function renderMachines(){panel('Farm Machines','Drive to the field, pick up supplies, then return to the barn.','<button data-action="help" aria-label="Hear instructions">?</button><button data-action="reset">↻</button>','<div class="world"><button class="place" data-action="barnUnload" style="--x:19%;--y:40%">🏚️ Barn</button><button class="place" data-action="fieldLoad" style="--x:80%;--y:64%">🌾 Field</button><button aria-label="'+names[vehicle]+'" class="animal tractor '+(reverse?'reverse':'')+'" id="machine" style="--x:'+mx+'%;--y:'+my+'%">'+sprite(vehicle)+'</button>'+(attached?'<div class="animal" aria-hidden="true" style="--x:'+Math.max(8,Math.min(92,mx+(reverse?14:-14)))+'%;--y:'+my+'%;--w:15%;pointer-events:none">'+sprite('trailer')+'</div>':'')+'<span class="label">🧺 '+loads+' delivered '+(cargo?'· Loaded':'')+'</span></div><div class="tools">'+btn('Tractor','🚜','tractor',vehicle==='tractor'?'active':'')+btn('Combine','🌾','combine',vehicle==='combine'?'active':'')+btn(engine?'Stop engine':'Start engine',engine?'⏹':'▶','engine')+btn('Horn','📣','horn')+btn(attached?'Unhitch':'Attach trailer','🛒','attach')+btn('Reverse','⬅️','left')+btn('Forward','➡️','right')+btn('Up','⬆️','up')+btn('Down','⬇️','down')+'</div>');
for(const id of ['tractor','combine'])bind(id,()=>{vehicle=id;effectPlay(id);renderMachines()});bind('engine',()=>{engine=!engine;if(engine)effectPlay(vehicle);else stop(effect);renderMachines()});bind('horn',()=>effectPlay('horn'));bind('attach',()=>{attached=!attached;effectPlay('trailer');renderMachines()});for(const [a,dx,dy] of [['left',-10,0],['right',10,0],['up',0,-9],['down',0,9]])bind(a,()=>{mx=Math.max(10,Math.min(90,mx+dx));my=Math.max(43,Math.min(85,my+dy));if(dx)reverse=dx<0;engine=true;effectPlay(vehicle);renderMachines()});bind('fieldLoad',()=>{if(mx<62){msg('Drive toward the field →');return}if(vehicle==='tractor'&&!attached){msg('Attach the trailer first');return}cargo=true;effectPlay('combine');renderMachines();msg('Loaded! Return to the barn')});bind('barnUnload',()=>{if(mx>40){msg('Drive toward the barn ←');return}if(!cargo){msg('Pick up supplies in the field');return}cargo=false;loads++;effectPlay('trailer');renderMachines();msg('Delivery complete!')});bind('reset',()=>{mx=20;my=76;reverse=false;cargo=false;loads=0;attached=false;engine=false;renderMachines()});bind('help',()=>say('machines'));$('#machine').onclick=()=>effectPlay(vehicle)}
let cropTool='carrot',plots=Array.from({length:6},()=>({crop:null,stage:0})),harvest={carrot:0,corn:0,pumpkin:0};
function renderGrow(){panel('Grow & Harvest','Plant a seed, water it twice, then harvest.','<button data-action="help" aria-label="Hear instructions">?</button><button data-action="reset">↻</button>','<div class="tools">'+[['carrot','🥕'],['corn','🌽'],['pumpkin','🎃'],['water','💧'],['pick','🧺']].map(([id,ic])=>btn(({carrot:'Carrot',corn:'Corn',pumpkin:'Pumpkin',water:'Water',pick:'Harvest'}[id]),ic,'crop-'+id,cropTool===id?'active':'')).join('')+'</div><div class="garden" style="margin-top:12px">'+plots.map((p,i)=>'<button class="plot" data-plot="'+i+'" aria-label="Plot '+(i+1)+': '+(['Empty','Seed','Sprout','Ready to harvest'][p.stage])+'">'+(p.stage===3?sprite(p.crop):'<span class="stageicon">'+(['🟤','🌰','🌱'][p.stage])+'</span>')+'<small>'+(['Plant','Water','Water','Harvest'][p.stage])+'</small></button>').join('')+'</div><div class="basket">🧺 '+Object.entries(harvest).map(([id,n])=>({carrot:'🥕',corn:'🌽',pumpkin:'🎃'}[id])+' '+n).join('　')+'</div>');for(const id of ['carrot','corn','pumpkin','water','pick'])bind('crop-'+id,()=>{cropTool=id;renderGrow()});game.querySelectorAll('[data-plot]').forEach(b=>b.onclick=()=>{const p=plots[Number(b.dataset.plot)];if(p.stage===0&&['carrot','corn','pumpkin'].includes(cropTool)){p.crop=cropTool;p.stage=1;effectPlay('harvest');msg('Seed planted')}else if(p.stage<3&&p.stage>0&&cropTool==='water'){p.stage++;effectPlay('water');msg(p.stage===3?'Ready to harvest!':'Growing')}else if(p.stage===3&&cropTool==='pick'){harvest[p.crop]++;p.crop=null;p.stage=0;effectPlay('harvest');msg('Harvested!')}else{msg(p.stage===0?'Choose a seed':p.stage===3?'Choose the basket':'Choose water');return}renderGrow()});bind('reset',()=>{plots=Array.from({length:6},()=>({crop:null,stage:0}));harvest={carrot:0,corn:0,pumpkin:0};renderGrow()});bind('help',()=>say('grow'))}
const jobs=[{id:'morning',icon:'☀️',label:'Morning',animal:'cow',steps:[['🌾','Feed cow','cow'],['💧','Fill water','water'],['🚪','Open gate','door']]},{id:'eggs',icon:'🥚',label:'Eggs',animal:'hen',steps:[['🌽','Feed hen','hen'],['🥚','Collect eggs','harvest']]},{id:'field',icon:'🌱',label:'Fields',animal:'tractor',steps:[['🚜','Drive tractor','tractor'],['🌱','Plant seeds','harvest'],['💧','Water plants','water']]},{id:'evening',icon:'🌙',label:'Evening',animal:'horse',steps:[['🪮','Brush horse','brush'],['🌾','Feed horse','horse'],['🚪','Close barn','door']]}];let jobId='morning',jobProgress={};
function renderDay(){const j=jobs.find(x=>x.id===jobId),n=jobProgress[jobId]||0,s=j.steps[n];panel('A Day on the Farm','Pick a job and do the picture steps in order.','<button data-action="help" aria-label="Hear instructions">?</button><button data-action="reset">↻</button>','<div class="dayjobs">'+jobs.map(t=>'<button class="job '+((jobProgress[t.id]||0)>=t.steps.length?'completed':'')+'" data-job="'+t.id+'" aria-pressed="'+(t.id===jobId)+'"><span class="big">'+t.icon+'</span>'+t.label+((jobProgress[t.id]||0)>=t.steps.length?' ✓':'')+'</button>').join('')+'</div><div class="daytask">'+sprite(j.animal)+(s?'<div class="wordless">→ '+s[0]+'</div><button data-action="step">'+s[0]+' '+s[1]+'</button>':'<div><h2>All done!</h2><button data-action="again">↻ Play again</button></div>')+'</div><div class="hinttext">'+j.steps.map((x,i)=>'<span style="opacity:'+(i<n?1:i===n?.8:.28)+';font-size:28px">'+(i<n?'✓':x[0])+'</span>').join(' → ')+'</div>');game.querySelectorAll('[data-job]').forEach(b=>b.onclick=()=>{jobId=b.dataset.job;renderDay()});bind('step',()=>{if(!s)return;effectPlay(s[2]);jobProgress[jobId]=n+1;renderDay();if(n+1===j.steps.length){msg('Job complete!');say('done')}});bind('again',()=>{jobProgress[jobId]=0;renderDay()});bind('reset',()=>{jobProgress={};renderDay()});bind('help',()=>say('day'))}
// Activities use the existing original sprite atlas, local Fal audio and session-only state.
const retryButton='<button class="complete-next" data-action="again">↻ Play again</button>';
const helpButton='<button data-action="help" aria-label="Hear instructions">🔊</button>';
function picture(id,attr,extra=''){return '<button class="picture '+extra+'" '+attr+'="'+id+'" aria-label="'+(names[id]||id)+'">'+sprite(id)+'<span>'+ (names[id]||id)+'</span></button>'}
function roundHelp(id){bind('help',()=>say(id))}
function revealChoice(attr,id){const button=game.querySelector('['+attr+'="'+id+'"]');button?.classList.add('gentle-hint')}
let huntLevel='easy',huntState=null;
const huntPositions=[[13,34],[38,34],[64,34],[87,34],[13,57],[38,57],[64,57],[87,57],[13,80],[38,80],[64,80],[87,80]];
function newHunt(){const n={easy:4,medium:8,hard:12}[huntLevel],pool=shuffle([...animals.slice(0,12),'tractor','combine','trailer','hay','pumpkin','watercan']);const total=Math.min(12,n+({easy:3,medium:3,hard:0}[huntLevel]));const all=pool.slice(0,total),positions=shuffle(huntPositions);huntState={targets:all.slice(0,n),all:shuffle(all).map((id,i)=>({id,xy:positions[i]})),found:new Set(),selected:all[0],hint:false}}
function renderHunt(){if(!huntState)newHunt();const h=huntState,done=h.found.size===h.targets.length;
panel('Farm Photo Hunt','Choose a picture, then find it on the farm.',helpButton+'<button data-action="hint" aria-label="Show a hint">🔎</button><button data-action="reset" aria-label="New photo hunt">↻</button><details class="puzzle-options"><summary>Difficulty</summary><div class="controls">'+['easy','medium','hard'].map(k=>'<button data-hunt-level="'+k+'" aria-pressed="'+(k===huntLevel)+'">'+k+'</button>').join('')+'</div></details>',
'<div class="hunt-targets" aria-label="Pictures to find">'+h.targets.map(id=>'<button class="hunt-target '+(h.found.has(id)?'found':h.selected===id?'active':'')+'" data-target="'+id+'" aria-label="Find '+names[id]+'" aria-pressed="'+(h.selected===id)+'" '+(h.found.has(id)?'disabled':'')+'>'+sprite(id)+(h.found.has(id)?'<span class="done">✓</span>':'')+'</button>').join('')+'</div><div class="world hunt-world">'+h.all.map(({id,xy:[x,y]},i)=>'<button class="animal hunt-item '+(h.found.has(id)?'discovered':h.hint&&h.selected===id?'gentle-hint':'')+'" style="--x:'+x+'%;--y:'+y+'%;--w:15%" data-find="'+id+'" aria-label="'+names[id]+'">'+sprite(id)+(h.found.has(id)||done?'':'<span class="hunt-cover cover-'+(i%3)+'" aria-hidden="true">'+['🌾','🌿','🌱'][i%3]+'</span>')+'</button>').join('')+'</div><div class="round-bottom" aria-live="polite">'+(done?'<strong>📷 All found!</strong>'+retryButton:'<span>📷 '+h.found.size+' / '+h.targets.length+'</span>')+'</div>');
game.querySelectorAll('[data-hunt-level]').forEach(b=>b.onclick=()=>{huntLevel=b.dataset.huntLevel;newHunt();renderHunt()});game.querySelectorAll('[data-target]').forEach(b=>b.onclick=()=>{h.selected=b.dataset.target;h.hint=false;say(h.selected);renderHunt()});game.querySelectorAll('[data-find]').forEach(b=>b.onclick=()=>{const id=b.dataset.find;if(h.found.has(id)||done){audioAction(id);animate(b);return}if(id!==h.selected){h.hint=true;revealChoice('data-find',h.selected);return}h.found.add(id);h.selected=h.targets.find(t=>!h.found.has(t))||null;h.hint=false;audioAction(id);renderHunt();if(h.found.size===h.targets.length)say('done')});bind('hint',()=>{if(!h.selected)return;h.hint=true;renderHunt();say(h.selected)});for(const a of ['reset','again'])bind(a,()=>{newHunt();renderHunt()});roundHelp('hunt')}
const feedRounds=[['cow','hay',['corn','carrot']],['horse','hay',['pumpkin','corn']],['hen','corn',['hay','apple']],['rabbit','carrot',['corn','hay']],['pig','pumpkin',['hay','apple']],['goat','hay',['corn','pumpkin']]];
let feedState=null;
function newFeed(){const rounds=shuffle(feedRounds);feedState={rounds,n:0,solved:false,options:null}}
function renderFeed(){if(!feedState)newFeed();const f=feedState,[id,food,others]=f.rounds[f.n];if(!f.options)f.options=shuffle([food,...others]);const finished=f.solved&&f.n===f.rounds.length-1;panel('Feed the Animals','Match the food in the animal’s picture.',helpButton+'<button data-action="hint" aria-label="Show food hint">🔎</button>','<div class="round-scene"><button class="round-animal" data-action="animal" aria-label="Hear '+names[id]+'">'+sprite(id)+'</button><div class="round-bubble">'+(f.solved?'💚':sprite(food))+'</div></div><div class="choices">'+f.options.map(x=>picture(x,'data-food',f.solved&&x===food?'correct':'')).join('')+'</div><div class="round-bottom">'+(f.solved?(finished?retryButton:'<button class="complete-next" data-action="next">Next animal →</button>'):'<span aria-hidden="true">☝</span>')+'</div>');bind('animal',()=>audioAction(id));game.querySelectorAll('[data-food]').forEach(b=>b.onclick=()=>{if(f.solved)return;const chosen=b.dataset.food;if(chosen!==food){revealChoice('data-food',food);return}f.solved=true;audioAction(id);renderFeed();if(finished)say('done')});bind('hint',()=>revealChoice('data-food',food));bind('next',()=>{if(!f.solved||finished)return;f.n++;f.solved=false;f.options=null;renderFeed();say(f.rounds[f.n][0])});bind('again',()=>{newFeed();renderFeed()});roundHelp('feed')}
const soundPool=['cow','horse','pig','sheep','goat','hen','duck','donkey','turkey','dog','cat'];
let soundState=null;
function newSounds(){soundState={rounds:shuffle(soundPool).slice(0,6),n:0,options:null,solved:false,hint:false}}
function renderSounds(){if(!soundState)newSounds();const s=soundState,id=s.rounds[s.n],finished=s.solved&&s.n===s.rounds.length-1;if(!s.options)s.options=shuffle([id,...shuffle(soundPool.filter(x=>x!==id)).slice(0,2)]);panel('Who Made That Sound?','Listen, then choose the animal.',helpButton+'<button data-action="hint" aria-label="Show picture hint">🔎</button>','<div class="sound-prompt"><button class="listen" data-action="listen" aria-label="Play mystery animal sound">🔊<span>Listen</span></button>'+(s.hint||s.solved?'<div class="sound-hint">'+sprite(id)+'</div>':'')+'</div><div class="choices">'+s.options.map(x=>picture(x,'data-sound-choice',s.solved&&x===id?'correct':'')).join('')+'</div><div class="round-bottom">'+(s.solved?(finished?retryButton:'<button class="complete-next" data-action="next">Next sound →</button>'):'')+'</div>');bind('listen',()=>{if(settings.mute||!settings.sound||!manifest.effects[id]){s.hint=true;renderSounds();return}effectPlay(id)});bind('hint',()=>{s.hint=true;renderSounds()});game.querySelectorAll('[data-sound-choice]').forEach(b=>b.onclick=()=>{if(s.solved)return;if(b.dataset.soundChoice!==id){s.hint=true;renderSounds();return}s.solved=true;say(id);renderSounds();if(finished)msg('All done!')});bind('next',()=>{s.n++;s.options=null;s.solved=false;s.hint=false;renderSounds();if(!settings.mute&&settings.sound)effectPlay(s.rounds[s.n])});bind('again',()=>{newSounds();renderSounds()});roundHelp('sounds')}
const babyPairs=[['cow','calf'],['horse','foal'],['pig','piglet'],['hen','chick']];
let babyState=null;
function newBabies(){babyState={rounds:shuffle(babyPairs),n:0,solved:false,options:null}}
function renderBabies(){if(!babyState)newBabies();const b=babyState,[adult,baby]=b.rounds[b.n],finished=b.solved&&b.n===b.rounds.length-1;if(!b.options)b.options=shuffle([baby,...shuffle(babyPairs.map(p=>p[1]).filter(x=>x!==baby)).slice(0,2)]);panel('Find My Baby','Find the baby animal that belongs with its parent.',helpButton+'<button data-action="hint" aria-label="Show baby hint">🔎</button>','<div class="round-scene"><button class="round-animal" data-action="parent-animal" aria-label="Hear '+names[adult]+'">'+sprite(adult)+'</button>'+(b.solved?'<button class="round-bubble" data-action="baby-name" aria-label="Hear '+names[baby]+' name">'+sprite(baby)+'</button>':'<div class="round-bubble">❔</div>')+'</div><div class="choices">'+b.options.map(x=>picture(x,'data-baby',b.solved&&x===baby?'correct':'')).join('')+'</div><div class="round-bottom">'+(b.solved?(finished?retryButton:'<button class="complete-next" data-action="next">Next family →</button>'):'')+'</div>');bind('parent-animal',()=>audioAction(adult));bind('baby-name',()=>say(baby));bind('hint',()=>revealChoice('data-baby',baby));game.querySelectorAll('[data-baby]').forEach(el=>el.onclick=()=>{if(b.solved){if(el.dataset.baby===baby)effectPlay(baby);return}if(el.dataset.baby!==baby){revealChoice('data-baby',baby);return}b.solved=true;stop(voice);effectPlay(baby);renderBabies()});bind('next',()=>{b.n++;b.solved=false;b.options=null;renderBabies();say(b.rounds[b.n][0])});bind('again',()=>{newBabies();renderBabies()});roundHelp('babies')}
let eggState=null;
function newEggs(){const n=1+Math.floor(Math.random()*5);eggState={n,positions:shuffle(huntPositions).slice(0,n),found:new Set()}}
function renderEggs(){if(!eggState)newEggs();const e=eggState,done=e.found.size===e.n;panel('Collect the Eggs','Tap each egg to fill the basket.',helpButton+'<button data-action="reset" aria-label="New egg collection">↻</button>','<div class="world egg-world">'+e.positions.map(([x,y],i)=>e.found.has(i)?'':'<button class="egg-item" style="--x:'+x+'%;--y:'+y+'%" data-egg="'+i+'" aria-label="Collect egg '+(i+1)+'">🥚</button>').join('')+'</div><div class="egg-basket" aria-live="polite"><span>🧺</span><strong>'+e.found.size+' / '+e.n+'</strong><span>'+Array.from({length:e.n},(_,i)=>'<span class="'+(i<e.found.size?'filled':'empty')+'">🥚</span>').join('')+'</span></div><div class="round-bottom">'+(done?retryButton:'')+'</div>');game.querySelectorAll('[data-egg]').forEach(el=>el.onclick=()=>{const i=Number(el.dataset.egg);if(e.found.has(i))return;e.found.add(i);effectPlay('harvest');renderEggs();if(e.found.size===e.n)say('done')});for(const a of ['reset','again'])bind(a,()=>{newEggs();renderEggs()});roundHelp('eggs')}
const buildItems=['cow','horse','pig','sheep','goat','hen','duck','dog','cat','calf','foal','piglet','chick','tractor','combine','trailer','barn','hay','carrot','corn','pumpkin'];
// Local-only versioned farm gallery. Never upload, identify a child, or overwrite a concurrent save.
const LEGACY_FARM_KEY='rc.farm.builder.v1',OLD_GALLERY_KEY='rc.farm.gallery.v2',GALLERY_KEY='rc.farm.gallery.v3';
const BUILD_LIMIT=15,FARM_LIMIT=50,REMOVED_LIMIT=100,GALLERY_BYTES=524288;
function validateFarmItems(items){
 if(!Array.isArray(items)||items.length>BUILD_LIMIT)throw Error('Invalid farm');
 const seen=new Set();
 return items.map(it=>{
  if(!it||!buildItems.includes(it.id)||!Number.isFinite(it.x)||!Number.isFinite(it.y)||it.x<9||it.x>91||it.y<23||it.y>90||!Number.isSafeInteger(it.key)||it.key<1||it.key>1000000000||seen.has(it.key))throw Error('Invalid farm item');
  seen.add(it.key);return {id:it.id,x:it.x,y:it.y,key:it.key};
 });
}
function validateFarmRecords(records,limit,seen){
 if(!Array.isArray(records)||records.length>limit)throw Error('Invalid gallery');
 return records.map(f=>{
  if(!f||!Number.isSafeInteger(f.id)||f.id<1||f.id>1000000000||seen.has(f.id))throw Error('Invalid farm id');
  seen.add(f.id);return {id:f.id,items:validateFarmItems(f.items)};
 });
}
function restoreGallery(){
 let raw;
 try{
  raw=localStorage.getItem(GALLERY_KEY);
  if(raw!==null){
   if(raw.length>GALLERY_BYTES)throw Error('Invalid gallery');
   const record=JSON.parse(raw),seen=new Set();
   if(record?.version!==3)throw Error('Invalid gallery version');
   const farms=validateFarmRecords(record.farms,FARM_LIMIT,seen),removed=validateFarmRecords(record.removed,REMOVED_LIMIT,seen);
   return {farms,removed,raw,status:'saved',locked:false,migrate:false};
  }
  const previous=localStorage.getItem(OLD_GALLERY_KEY);
  if(previous!==null){
   if(previous.length>131072)throw Error('Invalid previous gallery');
   const record=JSON.parse(previous);
   if(record?.version!==2)throw Error('Invalid previous gallery version');
   return {farms:validateFarmRecords(record.farms,FARM_LIMIT,new Set()),removed:[],raw:null,status:'idle',locked:false,migrate:true};
  }
  const old=localStorage.getItem(LEGACY_FARM_KEY);
  if(old===null)return {farms:[],removed:[],raw:null,status:'idle',locked:false,migrate:false};
  if(old.length>4096)throw Error('Invalid legacy farm');
  const record=JSON.parse(old);
  if(record?.version!==1)throw Error('Invalid legacy farm');
  return {farms:[{id:1,items:validateFarmItems(record.items)}],removed:[],raw:null,status:'idle',locked:false,migrate:true};
 }catch{return {farms:[],removed:[],raw,status:'unavailable',locked:typeof raw==='string',migrate:false}}
}
const farmGallery=restoreGallery();
let buildState=null,lastRemovedId=null,pendingFarmId=null,deleteTrigger=null;
// Save both farm lists in one localStorage transaction. A failed write leaves the visible list unchanged.
function saveGallery(nextFarms=farmGallery.farms,nextRemoved=farmGallery.removed){
 try{
  if(farmGallery.locked||localStorage.getItem(GALLERY_KEY)!==farmGallery.raw)throw Error('Save conflict');
  const seen=new Set(),farms=validateFarmRecords(nextFarms,FARM_LIMIT,seen),removed=validateFarmRecords(nextRemoved,REMOVED_LIMIT,seen);
  const raw=JSON.stringify({version:3,farms,removed});
  if(raw.length>GALLERY_BYTES)throw Error('Gallery full');
  localStorage.setItem(GALLERY_KEY,raw);farmGallery.raw=raw;farmGallery.status='saved';return true;
 }catch{farmGallery.status='unavailable';return false}
}
if(farmGallery.migrate)saveGallery(); // v1/v2 stay untouched for rollback.
function saveBuild(){return saveGallery()}
function saveLabel(status){return status==='saved'?'✓ Saved':status==='unavailable'?'⚠ Not saved':'💾 Ready to save'}
function farmPreview(farm){
 return '<span class="farm-preview" aria-hidden="true">'+farm.items.map(it=>'<span class="farm-preview-item" data-preview-item="'+it.id+'" style="--x:'+it.x+'%;--y:'+it.y+'%">'+sprite(it.id)+'</span>').join('')+'</span>';
}
function openFarm(id){
 const f=farmGallery.farms.find(f=>f.id===id);if(!f)return;
 buildState={farm:f,items:f.items,selected:'cow',remove:false,history:[],serial:Math.max(0,...f.items.map(it=>it.key))};
 clean();renderBuild();say('build');
}
function newFarm(){
 if(farmGallery.farms.length>=FARM_LIMIT)return;
 const id=1+Math.max(0,...farmGallery.farms.map(f=>f.id),...farmGallery.removed.map(f=>f.id));
 if(id>1000000000)return;
 farmGallery.farms.unshift({id,items:[]});saveGallery();openFarm(id);
}
const farmDeleteDialog=$('#farm-delete-dialog');
function requestFarmDeletion(id,trigger){
 const f=farmGallery.farms.find(f=>f.id===id);
 if(!f||farmGallery.removed.length>=REMOVED_LIMIT||farmDeleteDialog.open||typeof farmDeleteDialog.showModal!=='function')return;
 pendingFarmId=id;deleteTrigger=trigger;
 $('#farm-delete-preview').innerHTML=farmPreview(f);
 $('#farm-delete-title').textContent='Remove Farm '+f.id+'?';
 farmDeleteDialog.showModal();$('#farm-keep').focus();
}
function cancelFarmDeletion(){if(farmDeleteDialog.open)farmDeleteDialog.close()}
farmDeleteDialog.addEventListener('close',()=>{if(farmDeleteDialog.open)return;pendingFarmId=null;if(deleteTrigger?.isConnected)deleteTrigger.focus();deleteTrigger=null});
$('#farm-keep').onclick=cancelFarmDeletion;
$('#farm-confirm-remove').onclick=()=>{
 if(!farmDeleteDialog.open||pendingFarmId===null)return;
 const id=pendingFarmId,f=farmGallery.farms.find(f=>f.id===id);
 pendingFarmId=null;farmDeleteDialog.close();
 if(!f||farmGallery.removed.length>=REMOVED_LIMIT)return;
 const nextFarms=farmGallery.farms.filter(x=>x.id!==id),nextRemoved=[f,...farmGallery.removed];
 if(saveGallery(nextFarms,nextRemoved)){
  farmGallery.farms=nextFarms;farmGallery.removed=nextRemoved;lastRemovedId=id;renderFarmGallery();game.querySelector('[data-undo-farm]')?.focus();msg('Farm removed. You can bring it back.');
 }else{renderFarmGallery();msg('Farm not removed. It is still here.')}
};
function restoreRemovedFarm(id){
 const f=farmGallery.removed.find(x=>x.id===id);
 if(!f||farmGallery.farms.length>=FARM_LIMIT)return;
 const nextFarms=[f,...farmGallery.farms],nextRemoved=farmGallery.removed.filter(x=>x.id!==id);
 if(saveGallery(nextFarms,nextRemoved)){
  farmGallery.farms=nextFarms;farmGallery.removed=nextRemoved;if(lastRemovedId===id)lastRemovedId=null;renderFarmGallery();game.querySelector('[data-open-farm="'+id+'"]')?.focus();msg('Farm is back!');
 }else{renderFarmGallery();msg('Farm not restored. It is still in Removed Farms.')}
}
function renderFarmGallery(){
 clean();buildState=null;
 const available=farmGallery.farms.length<FARM_LIMIT,removeAvailable=farmGallery.removed.length<REMOVED_LIMIT;
 const cardIcons=f=>'<span class="farm-card-icons" aria-hidden="true">'+[...new Set(f.items.map(it=>it.id))].slice(0,4).map(sprite).join('')+'</span>';
 const cards=farmGallery.farms.map(f=>'<div class="farm-card-wrap"><button type="button" class="farm-card" data-open-farm="'+f.id+'" aria-label="Open farm '+f.id+'">'+farmPreview(f)+cardIcons(f)+'<span class="farm-card-caption"><span aria-hidden="true">🏡</span> Farm '+f.id+' <span aria-hidden="true">▶</span></span></button><button type="button" class="farm-delete" data-delete-farm="'+f.id+'" aria-label="Remove farm '+f.id+'" '+(removeAvailable?'':'disabled')+'>🗑</button></div>').join('');
 const removed=farmGallery.removed.map(f=>'<button type="button" class="farm-card farm-restore" data-restore-farm="'+f.id+'" aria-label="Restore farm '+f.id+'" '+(available?'':'disabled')+'>'+farmPreview(f)+cardIcons(f)+'<span class="farm-card-caption"><span aria-hidden="true">↶</span> Restore Farm '+f.id+'</span></button>').join('');
 const undo=lastRemovedId!==null&&farmGallery.removed.some(f=>f.id===lastRemovedId)?'<div class="farm-undo" role="status"><span>Farm removed</span><button type="button" data-undo-farm="'+lastRemovedId+'" aria-label="Undo farm removal" '+(available?'':'disabled')+'>↶ Undo</button></div>':'';
 panel('My Farms','Tap a farm picture to play, or the plus to make a new one.','',undo+'<div class="farm-gallery"><button type="button" class="farm-card farm-card-new" data-action="new-farm" aria-label="Create a new farm" '+(available?'':'disabled')+'><span class="farm-preview farm-new-preview" aria-hidden="true"><span class="farm-plus">+</span></span><span class="farm-card-caption">New Farm</span></button>'+cards+'</div>'+(available?'':'<p class="farm-gallery-note" role="status">All 50 farm spaces are full. Your farms are safe.</p>')+(removeAvailable?'':'<p class="farm-gallery-note" role="status">Removed Farms is full. No farms will be erased.</p>')+(farmGallery.status==='unavailable'?'<p class="farm-gallery-note" role="status">⚠ Farm changes are not saved in this browser.</p>':'')+(removed?'<details class="classic farm-recovery"><summary>↶ Removed Farms ('+farmGallery.removed.length+')</summary><div class="farm-gallery">'+removed+'</div></details>':''));
 bind('new-farm',newFarm);game.querySelectorAll('[data-open-farm]').forEach(el=>el.onclick=()=>openFarm(Number(el.dataset.openFarm)));
 game.querySelectorAll('[data-delete-farm]').forEach(el=>el.onclick=()=>requestFarmDeletion(Number(el.dataset.deleteFarm),el));
 game.querySelectorAll('[data-restore-farm]').forEach(el=>el.onclick=()=>restoreRemovedFarm(Number(el.dataset.restoreFarm)));
 game.querySelectorAll('[data-undo-farm]').forEach(el=>el.onclick=()=>restoreRemovedFarm(Number(el.dataset.undoFarm)));
}
// Keep layout coordinates in percentages, independent of phone/tablet orientation.
const clampBuildX=x=>Math.max(9,Math.min(91,x)),clampBuildY=y=>Math.max(23,Math.min(90,y));
function buildPosition(x,y){return {x:Math.round(clampBuildX(x)*1000)/1000,y:Math.round(clampBuildY(y)*1000)/1000}}
function buildOccupied(b,pos,key=null){return b.items.some(it=>it.key!==key&&Math.abs(it.x-pos.x)<8&&Math.abs(it.y-pos.y)<8)}
function rememberBuild(b){b.history.push(b.items.map(it=>({...it})));if(b.history.length>30)b.history.shift()}
function undoBuild(b){
 if(b.history.length){const prior=b.history.pop();b.items.splice(0,b.items.length,...prior);saveBuild()}
 else if(b.items.length){b.items.pop();saveBuild()} // Preserve v2.3's undo-last-placement fallback on reopening a farm.
 renderBuild();
}
function refreshBuildStatus(){
 const label=game.querySelector('.farm-save-status');if(label){label.dataset.state=farmGallery.status;label.textContent=saveLabel(farmGallery.status)}
 const undo=game.querySelector('[data-action=undo]');if(undo)undo.setAttribute('aria-label',buildState.history.length?'Undo last change':'Undo last placement');
}
function setBuildPosition(el,pos){el.style.setProperty('--x',pos.x+'%');el.style.setProperty('--y',pos.y+'%')}
function commitBuildMove(b,item,el,pos){
 if(pos.x===item.x&&pos.y===item.y)return false;
 if(buildOccupied(b,pos,item.key))return false;
 rememberBuild(b);item.x=pos.x;item.y=pos.y;setBuildPosition(el,pos);saveBuild();refreshBuildStatus();return true;
}
function bindBuildMovement(world,b){
 let suppressClick=false;
 // A drag never falls through to the tap-to-place or tap-to-hear handlers.
 world.addEventListener('pointerdown',e=>{if(e.isPrimary!==false)suppressClick=false},true);
 world.addEventListener('click',e=>{if(suppressClick&&e.detail!==0){suppressClick=false;e.preventDefault();e.stopImmediatePropagation()}},true);
 world.querySelectorAll('[data-built]').forEach(el=>{
  const item=b.items.find(it=>it.key===Number(el.dataset.built));if(!item)return;
  el.addEventListener('pointerdown',e=>{
   if(b.remove||e.isPrimary===false||e.button!==0||drag)return;
   const pid=e.pointerId,rect=world.getBoundingClientRect();if(!rect.width||!rect.height)return;
   const origin={x:e.clientX,y:e.clientY},start={x:item.x,y:item.y};let last=start,moved=false,active=true;
   function cleanup(){
    if(!active)return;active=false;window.removeEventListener('pointermove',move);window.removeEventListener('pointerup',up);
    window.removeEventListener('pointercancel',cancel);window.removeEventListener('blur',abort);window.removeEventListener('resize',abort);el.removeEventListener('lostpointercapture',cancel);
    el.classList.remove('build-dragging');setBuildPosition(el,{x:item.x,y:item.y});
    try{if(el.hasPointerCapture(pid))el.releasePointerCapture(pid)}catch{}
    if(drag===cleanup)drag=null;
   }
   function update(ev){
    const dx=ev.clientX-origin.x,dy=ev.clientY-origin.y;
    if(!moved&&Math.hypot(dx,dy)<8)return;
    if(!moved){moved=true;suppressClick=true;el.classList.add('build-dragging')}
    const pos=buildPosition(start.x+dx/rect.width*100,start.y+dy/rect.height*100);
    // Let the object stop at the last free location instead of hiding another item.
    if(!buildOccupied(b,pos,item.key)){last=pos;setBuildPosition(el,last)}
    if(ev.cancelable)ev.preventDefault();
   }
   function move(ev){if(active&&ev.pointerId===pid)update(ev)}
   function up(ev){
    if(!active||ev.pointerId!==pid)return;update(ev);
    const target=last,wasMoved=moved;cleanup();
    if(wasMoved)commitBuildMove(b,item,el,target);
   }
   function cancel(ev){if(ev.pointerId===pid)cleanup()}
   function abort(){cleanup()}
   drag=cleanup;window.addEventListener('pointermove',move,{passive:false});window.addEventListener('pointerup',up);
   window.addEventListener('pointercancel',cancel);window.addEventListener('blur',abort);window.addEventListener('resize',abort);el.addEventListener('lostpointercapture',cancel);
   try{el.setPointerCapture(pid)}catch{} // Window listeners also support devices without capture.
  });
  el.addEventListener('keydown',e=>{
   const offsets={ArrowLeft:[-5,0],ArrowRight:[5,0],ArrowUp:[0,-5],ArrowDown:[0,5]};
   if(b.remove||!offsets[e.key])return;e.preventDefault();e.stopPropagation();
   const [dx,dy]=offsets[e.key];commitBuildMove(b,item,el,buildPosition(item.x+dx,item.y+dy));
  });
 });
}
function renderBuild(){
 if(drag)drag();const b=buildState;
 panel('Build Your Own Farm','Tap the farm to place a picture. Drag animals and machines to move them.',
 '<button data-action="farm-gallery" class="farm-gallery-back" aria-label="Back to my farms">▦ My Farms</button>'+helpButton+
 '<button data-action="save-farm" class="save-farm" aria-label="Save farm">💾 Save</button><button data-action="undo" aria-label="'+(b.history.length?'Undo last change':'Undo last placement')+'">↶</button><button data-action="remove" aria-label="Remove an item" aria-pressed="'+b.remove+'">🗑</button>',
 '<div class="build-palette" aria-label="Farm items">'+buildItems.map(id=>'<button data-build-pick="'+id+'" aria-label="Choose '+names[id]+'" aria-pressed="'+(!b.remove&&b.selected===id)+'">'+sprite(id)+'</button>').join('')+'</div>'+
 '<div class="world build-world '+(b.remove?'build-removing':'')+'" id="build-world" tabindex="0" role="group" aria-label="Farm layout. Tap to place. Drag placed objects or focus and use arrow keys to move them.">'+b.items.map(it=>'<button class="animal build-item" data-built="'+it.key+'" aria-label="'+(b.remove?'Remove ':'Hear or move ')+names[it.id]+'" style="--x:'+it.x+'%;--y:'+it.y+'%;--w:15%">'+sprite(it.id)+'</button>').join('')+'</div>'+
 '<div class="round-bottom"><span>'+ (b.remove?'🗑 Tap an item to remove it':'☝ Place · ↔ Move')+'</span><span>'+b.items.length+' / '+BUILD_LIMIT+'</span><span class="farm-save-status" role="status" data-state="'+farmGallery.status+'">'+saveLabel(farmGallery.status)+'</span></div>');
 const world=$('#build-world');
 function place(x,y){
  if(b.remove||b.items.length>=BUILD_LIMIT)return;
  const pos=buildPosition(x,y);if(buildOccupied(b,pos))return;
  rememberBuild(b);b.items.push({id:b.selected,x:pos.x,y:pos.y,key:++b.serial});saveBuild();audioAction(b.selected);renderBuild();
 }
 game.querySelectorAll('[data-build-pick]').forEach(el=>el.onclick=()=>{b.selected=el.dataset.buildPick;b.remove=false;say(b.selected);renderBuild()});
 world.onclick=e=>{if(e.target.closest('[data-built]'))return;const r=world.getBoundingClientRect();place((e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100)};
 world.onkeydown=e=>{if(e.target!==world||!['Enter',' '].includes(e.key))return;e.preventDefault();const spot=huntPositions.find(([x,y])=>!buildOccupied(b,{x,y}));if(spot)place(...spot)};
 game.querySelectorAll('[data-built]').forEach(el=>el.onclick=()=>{
  const i=b.items.findIndex(it=>it.key===Number(el.dataset.built));if(i<0)return;
  if(b.remove){rememberBuild(b);b.items.splice(i,1);saveBuild();renderBuild()}
  else{audioAction(b.items[i].id);animate(el)}
 });
 bindBuildMovement(world,b);
 bind('remove',()=>{b.remove=!b.remove;renderBuild()});bind('undo',()=>undoBuild(b));bind('save-farm',()=>{saveBuild();renderBuild()});bind('farm-gallery',renderFarmGallery);roundHelp('build');
}

switchMode('puzzle');
if('serviceWorker' in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('./sw.js').catch(()=>{});

