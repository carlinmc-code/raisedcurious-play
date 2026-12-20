'use strict';
const $=id=>document.getElementById(id);
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const order='MSATPINCDBHRFEGLOUKJVWYZQX'.split(''); // deliberate early reusable letter-sound group
const info={
A:['Apple','🍎','apple','Listen to the short a in apple.'],B:['Bear','🐻','bear'],C:['Cat','🐱','cat','Listen to the hard c in cat.'],D:['Dog','🐶','dog'],E:['Elephant','🐘','elephant','Listen to the short e in elephant.'],F:['Fox','🦊','fox'],G:['Goat','🐐','goat','Listen to the hard g in goat.'],H:['Hippo','🦛','hippo'],I:['Igloo','🧊','igloo','Listen to the short i in igloo.'],J:['Jellyfish','🪼','jellyfish'],K:['Koala','🐨','koala'],L:['Lion','🦁','lion'],M:['Monkey','🐵','monkey'],N:['Narwhal','🐋','narwhal'],O:['Octopus','🐙','octopus','Listen to the short o in octopus.'],P:['Penguin','🐧','penguin'],Q:['Queen','👑','queen','Q and u usually work together, as in queen.'],R:['Rabbit','🐰','rabbit'],S:['Snake','🐍','snake'],T:['Tiger','🐯','tiger'],U:['Umbrella','☂️','umbrella','Listen to the short u in umbrella.'],V:['Van','🚐','van'],W:['Whale','🐳','whale'],X:['Fox','🦊','fox','Listen for the final ks sound in fox.'],Y:['Yeti','yeti','yeti'],Z:['Zebra','🦓','zebra']};
const paths={
A:['M160 60 L78 230','M160 60 L242 230','M111 162 L209 162'],B:['M104 60 L104 230','M104 60 L160 60 Q228 60 228 103 Q228 145 160 145 L104 145','M104 145 L161 145 Q242 145 242 188 Q242 230 161 230 L104 230'],C:['M238 80 Q212 60 165 60 Q85 60 85 145 Q85 230 165 230 Q212 230 238 210'],D:['M102 60 L102 230','M102 60 L153 60 Q244 60 244 145 Q244 230 153 230 L102 230'],E:['M106 60 L106 230','M106 60 L235 60','M106 145 L212 145','M106 230 L235 230'],F:['M106 60 L106 230','M106 60 L235 60','M106 145 L211 145'],G:['M237 80 Q211 60 165 60 Q84 60 84 145 Q84 230 165 230 Q218 230 238 202 L238 153 L177 153'],H:['M96 60 L96 230','M224 60 L224 230','M96 145 L224 145'],I:['M160 60 L160 230','M105 60 L215 60','M105 230 L215 230'],J:['M210 60 L210 183 Q210 230 160 230 Q113 230 106 195','M150 60 L236 60'],K:['M104 60 L104 230','M236 60 L104 152 L238 230'],L:['M104 60 L104 230 L235 230'],M:['M68 60 L68 230','M68 60 L160 176 L252 60','M252 60 L252 230'],N:['M91 60 L91 230','M91 60 L229 230','M229 60 L229 230'],O:['M160 60 C266 60 266 230 160 230 C54 230 54 60 160 60'],P:['M104 60 L104 230','M104 60 L160 60 Q238 60 238 109 Q238 156 160 156 L104 156'],Q:['M160 60 C266 60 266 230 160 230 C54 230 54 60 160 60','M190 195 L248 248'],R:['M104 60 L104 230','M104 60 L160 60 Q238 60 238 106 Q238 150 160 150 L104 150','M160 150 L240 230'],S:['M234 84 Q204 60 161 60 Q90 60 90 104 Q90 139 162 145 Q235 151 235 188 Q235 230 161 230 Q115 230 86 208'],T:['M75 60 L245 60','M160 60 L160 230'],U:['M94 60 L94 158 Q94 230 160 230 Q226 230 226 158 L226 60'],V:['M76 60 L160 230 L244 60'],W:['M48 60 L100 230 L160 94 L220 230 L272 60'],X:['M82 60 L238 230','M238 60 L82 230'],Y:['M82 60 L160 150','M238 60 L160 150 L160 230'],Z:['M82 60 L238 60 L82 230 L238 230'],
a:['M209 143 Q183 121 155 121 Q104 121 104 176 Q104 230 155 230 Q191 230 209 210','M209 122 L209 230'],b:['M110 60 L110 230','M110 145 Q131 121 164 121 Q216 121 216 176 Q216 230 164 230 Q132 230 110 209'],c:['M213 141 Q190 121 159 121 Q103 121 103 176 Q103 230 159 230 Q190 230 213 211'],d:['M209 60 L209 230','M209 144 Q185 121 155 121 Q104 121 104 176 Q104 230 155 230 Q189 230 209 210'],e:['M105 176 L213 176 Q213 121 160 121 Q104 121 104 176 Q104 230 162 230 Q193 230 211 212'],f:['M207 65 Q183 50 166 70 Q149 83 149 122 L149 230','M105 123 L207 123'],g:['M211 144 Q184 121 155 121 Q103 121 103 176 Q103 230 155 230 Q189 230 211 210','M211 121 L211 237 Q211 278 166 278 Q133 278 109 263'],h:['M111 60 L111 230','M111 153 Q137 121 165 121 Q211 121 211 166 L211 230'],i:['M160 121 L160 230','M160 76 L160 78'],j:['M177 121 L177 243 Q177 278 141 278 Q120 278 108 266','M177 76 L177 78'],k:['M110 60 L110 230','M211 121 L110 182 L224 230'],l:['M160 60 L160 230'],m:['M66 121 L66 230','M66 151 Q87 121 111 121 Q151 121 151 160 L151 230','M151 151 Q172 121 197 121 Q239 121 239 160 L239 230'],n:['M110 121 L110 230','M110 151 Q135 121 164 121 Q212 121 212 164 L212 230'],o:['M160 121 C234 121 234 230 160 230 C86 230 86 121 160 121'],p:['M110 121 L110 278','M110 145 Q132 121 164 121 Q216 121 216 176 Q216 230 164 230 Q132 230 110 210'],q:['M210 144 Q187 121 155 121 Q103 121 103 176 Q103 230 155 230 Q186 230 210 210','M210 121 L210 278'],r:['M120 121 L120 230','M120 153 Q150 120 198 126'],s:['M209 139 Q189 121 160 121 Q113 121 113 151 Q113 174 160 176 Q208 179 208 203 Q208 230 160 230 Q129 230 106 213'],t:['M160 82 L160 203 Q160 230 186 230 L203 225','M110 123 L205 123'],u:['M108 121 L108 186 Q108 230 155 230 Q186 230 211 203','M211 121 L211 230'],v:['M100 121 L160 230 L220 121'],w:['M68 121 L111 230 L160 144 L209 230 L252 121'],x:['M107 121 L213 230','M213 121 L107 230'],y:['M102 121 L160 230','M222 121 L135 278'],z:['M107 121 L213 121 L107 230 L213 230']};
const YETI='<div class="yeti"><div class="arm l"></div><div class="arm r"></div><div class="body"></div><div class="belly"></div><div class="head"></div><div class="tuft"></div><div class="face"></div><div class="eye l"></div><div class="eye r"></div><div class="cheek l"></div><div class="cheek r"></div><div class="mouth"></div><div class="foot l"></div><div class="foot r"></div></div>';
// Local progress is practice evidence, not a diagnostic score.
const STORAGE='rc-letter-v1';
function blank(){return {traced:[],sounds:0,words:0,free:[],letterStats:{},soundStats:{},wordStats:{},sentenceStats:{},daily:{},name:'',nameCompleted:0,completedBuilds:0,connected:0,selfChecks:0,lastLevel:0}}
let progress=blank();
try{const p=JSON.parse(localStorage.getItem(STORAGE));if(p&&Array.isArray(p.traced)){progress={...progress,...p};for(const key of ['letterStats','soundStats','wordStats','sentenceStats','daily'])if(!progress[key]||typeof progress[key]!=='object'||Array.isArray(progress[key]))progress[key]={};}}catch(e){}
let letter='Y',letterCase='upper',mode='trace',mute=false,free=false,complete=false,current=0,point=0,active=false,previous=null,strokes=[],demoTimer=0,demoPos=null,freeLines=[],ctxAudio=null;
let nameMode=false,nameChars=[],nameIndex=0,nameFinished=false,selectedLevel=null;
const canvas=$('canvas'),ctx=canvas.getContext('2d'),ns='http://www.w3.org/2000/svg';
let scale=1,ox=0,oy=0,W=0,H=0,ratio=1;
const safeName=s=>String(s||'').replace(/[^a-zA-Z ]/g,'').replace(/ +/g,' ').trim().slice(0,20);
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'",'&#39;');
const norm=s=>String(s).trim().toLowerCase();
function dayKey(){let d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')}
function logActivity(kind){const key=dayKey();progress.daily[key]??={};progress.daily[key][kind]=(progress.daily[key][kind]||0)+1;const dates=Object.keys(progress.daily).sort();while(dates.length>60)delete progress.daily[dates.shift()]}
function save(){try{localStorage.setItem(STORAGE,JSON.stringify(progress))}catch(e){}updateProgress()}
const stats=(map,k)=>map[k]??={attempts:0,first:0,recent:[],errors:0,last:0};
function record(map,k,first,errors=0){let s=stats(map,k);s.attempts++;s.first+=first?1:0;s.errors+=errors;s.recent=[...(Array.isArray(s.recent)?s.recent:[]),!!first].slice(-5);s.last=Date.now();return s}
function soundReady(l){let r=progress.soundStats[l]?.recent||[];return r.length>=3&&r.slice(-3).every(Boolean)}
function stageWords(i){return STAGES[i].words||[]}
function independentWord(w){return (progress.wordStats[norm(w)]?.independent||0)>0}
function stageWordCount(i){return stageWords(i).filter(w=>independentWord(w[0])).length}
function stageSentenceCount(){return STAGES[5].sentences.filter(s=>(progress.sentenceStats[s[0]]?.independent||0)>0).length}
function requiredWords(i){return Math.min(4,stageWords(i).filter(w=>w[1]).length)}
function stageReady(i){if(i===5)return stageSentenceCount()>=3;if(i===4)return stageWordCount(i)>=4;const s=STAGES[i];return [...s.letters].every(soundReady)&&stageWordCount(i)>=requiredWords(i)}
function recommendedStage(){for(let i=0;i<STAGES.length;i++)if(!stageReady(i))return i;return 5}
function level(){return selectedLevel??recommendedStage()}
function letterStage(l){return Math.max(0,STAGES.findIndex(s=>s.letters.includes(l)))}
function getLetterStat(c){return progress.letterStats[c]??={completed:0,restarts:0,demos:0,recoveries:0}}
function needTrace(l){return !progress.traced.includes(l)||!progress.traced.includes(l.toLowerCase())}
function nextTraceLetter(i=level()){let ls=[...STAGES[Math.min(i,2)].letters];if(!ls.length)ls=[...order];return ls.filter(needTrace).sort((a,b)=>{let p=(l)=>Number(progress.traced.includes(l))+Number(progress.traced.includes(l.toLowerCase()));return p(a)-p(b)})[0]||ls.find(l=>!soundReady(l))||ls[0]||'M'}
function chooseRecommended(){let i=recommendedStage();selectedLevel=i;let s=STAGES[i];if(i<3){let l=nextTraceLetter(i);if(needTrace(l)){choose(l,true);if(progress.traced.includes(l)&&!progress.traced.includes(l.toLowerCase())){letterCase='lower';prepare()}return}if([...s.letters].some(l=>!soundReady(l))){setMode('sound');return}}setMode('read')}

// Pre-recorded audio sprites from Fal/ElevenLabs. Media served only through same-origin fixed routes.
// Web Audio avoids inaccurate seek timing on mobile; browser voice is fallback for dynamic text.
let audioCache=new Map(),playing=null,audioSerial=0,audioStatus='Recorded narration',currentUtterance=null;
function getAudioContext(){if(!ctxAudio){let C=window.AudioContext||window.webkitAudioContext;if(!C)return null;ctxAudio=new C()}if(ctxAudio.state==='suspended')ctxAudio.resume().catch(()=>{});return ctxAudio}
function stopAudio(){audioSerial++;if(playing){try{playing.stop()}catch(e){}playing=null}if('speechSynthesis'in window)speechSynthesis.cancel()}
function browserVoice(t){return new Promise(resolve=>{if(mute||!('speechSynthesis'in window)||!t)return resolve(false);try{const u=new SpeechSynthesisUtterance(t);u.lang='en-US';u.rate=.8;u.pitch=1.05;let vs=speechSynthesis.getVoices();let voice=vs.find(v=>v.lang==='en-US'&&v.localService)||vs.find(v=>v.lang==='en-US');if(voice)u.voice=voice;u.onend=()=>resolve(true);u.onerror=()=>resolve(false);currentUtterance=u;speechSynthesis.speak(u)}catch(e){resolve(false)}})}
async function bufferFor(file){if(!audioCache.has(file)){let c=getAudioContext();if(!c)throw Error('Audio unavailable');let p=fetch('/media/'+file,{cache:'force-cache',credentials:'same-origin'}).then(r=>{if(!r.ok)throw Error('Media unavailable');return r.arrayBuffer()}).then(b=>c.decodeAudioData(b));audioCache.set(file,p);p.catch(()=>audioCache.delete(file))}return audioCache.get(file)}
async function playClip(key,fallback='',serial=null){if(mute)return false;if(serial===null){stopAudio();serial=audioSerial}let clip=CLIPS[key];if(!clip){if(serial!==audioSerial)return false;return browserVoice(fallback)}try{let c=getAudioContext();if(!c)throw Error('Audio unavailable');let buf=await bufferFor(clip[0]);if(serial!==audioSerial||mute)return false;const start=Math.min(clip[1],buf.duration),duration=Math.min(clip[2]-start,buf.duration-start);if(duration<=0.07)throw Error('Invalid clip');return await new Promise(resolve=>{const src=c.createBufferSource(),gain=c.createGain();src.buffer=buf;gain.gain.value=.86;src.connect(gain).connect(c.destination);playing=src;src.onended=()=>{if(playing===src)playing=null;resolve(true)};src.start(0,start,duration)})}catch(e){audioStatus='Browser voice fallback';if(serial!==audioSerial||mute)return false;return browserVoice(fallback)}}
function speech(t){return playClip('say:'+norm(t),t)}
function sayWord(w,serial=null){return playClip('word:'+norm(w),w,serial)}
function soundLetter(l,serial=null){l=l.toUpperCase();let d=info[l];return playClip('sound:'+l,l==='X'?'Listen to the end of fox.':('Listen to the first sound in '+d[2]+'.'),serial)}
function sayLetter(){let d=info[letter];return playClip('letter:'+letter,letter==='X'?'X. Fox ends with X.':letter+'. '+d[0]+'.')}
function exampleLetter(l,serial=null){return playClip('example:'+l,info[l][2],serial)}
function chime(type='small',l=letter){if(mute)return;try{let c=getAudioContext();if(!c)return;let base=type==='reward'?([440,523,587,659,392,494][alphabet.indexOf(l)%6]||523):523;let notes=type==='reward'?[base,base*1.25,base*1.5,base*2]:[base,base*1.25];notes.forEach((n,i)=>{let o=c.createOscillator(),g=c.createGain(),t=c.currentTime+i*.105;o.frequency.value=n;o.type=type==='reward'?'triangle':'sine';g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.1,t+.035);g.gain.exponentialRampToValueAtTime(.001,t+.24);o.connect(g).connect(c.destination);o.start(t);o.stop(t+.25)})}catch(e){}}
function confetti(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;for(let i=0;i<24;i++){let el=document.createElement('span');el.className='confetti';el.style.left=Math.random()*100+'%';el.style.background=['#ffce62','#65b59a','#7bc9e6','#ee9ba9'][i%4];el.style.animationDelay=Math.random()*.4+'s';document.body.append(el);setTimeout(()=>el.remove(),2200)}}

const personalities={A:'Apple loves doing little jumps.',B:'Bear gives the biggest bear hugs.',C:'Cat is curious about every new word.',D:'Dog wags when you get a sound right.',E:'Elephant remembers every new friend.',F:'Fox loves quick little spins.',G:'Goat hops over every hill.',H:'Hippo loves splashing in puddles.',I:'Igloo keeps all the snow friends cozy.',J:'Jellyfish floats and twirls.',K:'Koala waves from the treetops.',L:'Lion has a gentle, proud roar.',M:'Monkey swings through the sound trail.',N:'Narwhal swims a magic loop.',O:'Octopus has eight dancing arms.',P:'Penguin likes to waddle and slide.',Q:'Queen celebrates your hard work.',R:'Rabbit does a little happy hop.',S:'Snake wiggles to the beat.',T:'Tiger pounces onto the next sound.',U:'Umbrella spins in the sunshine.',V:'Van loves a new adventure.',W:'Whale swims through sparkling waves.',X:'Arctic fox dances when you hear the end of fox.',Y:'Yeti does the snowball shuffle.',Z:'Zebra loves a stripey little dance.'};
const winDance=['bounce','wiggle','twirl','swoop','bounce','twirl','bounce','wiggle','bounce','swoop','wiggle','twirl','swoop','swoop','wiggle','wiggle','twirl','bounce','wiggle','bounce','twirl','wiggle','swoop','twirl','bounce','wiggle'];
function land(l){return 'YIPX'.includes(l)?'snow':'JNOW'.includes(l)?'ocean':'ABCGKLMRS'.includes(l)?'garden':'sunset'}
function friendArt(l,small=false){let idx=alphabet.indexOf(l);if(idx<0)idx=24;const sheet=Math.floor(idx/9),x=idx%3,y=Math.floor((idx%9)/3);return '<span class="mascot '+(small?'mini-art':'')+'" role="img" aria-label="'+esc(info[l]?.[0]||'Friend')+'" style="background-image:url(/media/friends'+sheet+'.webp);background-position:'+x*50+'% '+y*50+'%"></span>'}
function stars(){return progress.traced.length+progress.sounds+progress.words+progress.nameCompleted+progress.connected}
function updateProgress(){let uniq=new Set(progress.traced.map(x=>x.toUpperCase()));$('starCount').textContent=stars();$('overall').style.width=progress.traced.length/52*100+'%';$('progressLabel').textContent=uniq.size+' of 26 friends unlocked · '+progress.traced.length+' of 52 letter forms';[...$('alphabet').children].forEach(b=>{b.classList.toggle('done',uniq.has(b.textContent));b.classList.toggle('current',b.textContent===letter)});let i=recommendedStage();$('sidebarStage').innerHTML='<strong>Suggested: '+esc(STAGES[i].title)+'</strong>'+esc(STAGES[i].desc);if(mode==='journey')renderJourney();if(!$('modal').classList.contains('hidden'))renderDashboard()}
for(let l of alphabet){let b=document.createElement('button');b.textContent=l;b.setAttribute('aria-label','Practice '+l);b.onclick=()=>{selectedLevel=letterStage(l);choose(l,true)};$('alphabet').append(b)}
function updateFriend(dance=false){let d=info[letter],unlocked=progress.traced.some(x=>x.toUpperCase()===letter),scene=$('scene');$('creature').innerHTML=friendArt(letter);scene.className='scene '+(dance?'unlocked':unlocked?'':'locked');scene.dataset.land=land(letter);scene.dataset.dance=winDance[alphabet.indexOf(letter)];$('pair').innerHTML=letter+' <span>'+letter.toLowerCase()+'</span>';$('friendName').textContent=letter==='X'?'Fox ends with X':letter+' is for '+d[0];$('friendCaption').textContent=dance?'You did it! '+personalities[letter]:unlocked?personalities[letter]:'Trace the letter to meet '+d[0]+'.';$('rewardLabel').textContent=unlocked?'Friend unlocked!':'Trace to unlock'}
$('hearFriend').onclick=()=>{sayLetter();if(progress.traced.some(x=>x.toUpperCase()===letter)){const l=letter;updateFriend(true);setTimeout(()=>{if(letter===l)updateFriend()},3400)}};
$('soundFriend').onclick=()=>soundLetter(letter);$('hearSound').onclick=()=>soundLetter(letter);
function setMode(m){stopAudio();stopDemo();mode=m;nameMode=m==='name';$('traceScreen').classList.toggle('awaiting-name',nameMode);document.querySelectorAll('.nav button').forEach(b=>b.classList.toggle('active',b.dataset.mode===m));['trace','sound','read','collect','journey'].forEach(k=>$(k+'Screen').classList.toggle('hidden',m!==k&&!(m==='name'&&k==='trace')));$('namePanel').classList.toggle('hidden',!nameMode);$('celebrate').classList.add('hidden');if(m==='trace'||m==='name'){if(m==='name'){if(progress.name&&!$('nameInput').value)$('nameInput').value=progress.name;nameChars=[];nameIndex=0;nameFinished=false;letterCase='upper';free=false;$('upper').disabled=true;$('lower').disabled=true;$('nameTrack').classList.add('hidden');$('nameInput').focus();prepare();$('feedback').textContent='Type a name and tap Start.'}else{$('upper').disabled=false;$('lower').disabled=false;prepare()}requestAnimationFrame(resize)}if(m==='sound')newSound();if(m==='read')newWord();if(m==='collect')renderCollection();if(m==='journey')renderJourney()}
document.querySelectorAll('.nav button').forEach(b=>b.onclick=()=>{if(b.dataset.mode==='sound'||b.dataset.mode==='read')selectedLevel=null;setMode(b.dataset.mode)});
function choose(l,voice=false){letter=l;letterCase='upper';free=false;nameMode=false;setMode('trace');updateFriend();updateProgress();if(voice)sayLetter()}
function char(){return letterCase==='upper'?letter:letter.toLowerCase()}
function nameTrack(){let host=$('nameTrack');host.classList.toggle('hidden',!nameChars.length);host.replaceChildren();for(let i=0;i<nameChars.length;i++){let c=nameChars[i];let t=document.createElement('span');t.textContent=c===' '?' ':c;t.className=c===' '?'space':(i<nameIndex||nameFinished?'done':i===nameIndex?'current':'');host.append(t)}}
function selectNameChar(){$('traceScreen').classList.remove('awaiting-name');while(nameChars[nameIndex]===' ')nameIndex++;if(nameIndex>=nameChars.length)return false;let c=nameChars[nameIndex];letter=c.toUpperCase();letterCase=c===letter?'upper':'lower';free=false;prepare();nameTrack();updateFriend();return true}
function startName(){const n=safeName($('nameInput').value);if(!n){$('nameInput').focus();$('nameInput').setCustomValidity('Type at least one letter first.');$('nameInput').reportValidity();return}$('nameInput').value=n;progress.name=n;nameChars=[...n];nameIndex=0;nameFinished=false;nameMode=true;selectNameChar();save();speech('Trace your name, one letter at a time.')}
$('nameStart').onclick=startName;$('nameInput').onkeydown=e=>{if(e.key==='Enter')startName()};$('nameInput').oninput=e=>{$('nameInput').setCustomValidity('');$('nameInput').value=$('nameInput').value.replace(/[^a-zA-Z ]/g,'').slice(0,20)};
function makeStroke(d){let e=document.createElementNS(ns,'path');e.setAttribute('d',d);let len=e.getTotalLength(),n=Math.max(2,Math.ceil(len/5)),pts=Array.from({length:n+1},(_,i)=>{let p=e.getPointAtLength(i*len/n);return{x:p.x,y:p.y}});return{d,path:new Path2D(d),pts,len}}
function stopDemo(){clearInterval(demoTimer);demoTimer=0;demoPos=null}
function prepare(){stopDemo();$('celebrate').classList.add('hidden');strokes=paths[char()].map(makeStroke);current=0;point=0;complete=false;active=false;previous=null;freeLines=[];$('upper').classList.toggle('active',letterCase==='upper');$('lower').classList.toggle('active',letterCase==='lower');$('traceTitle').textContent=(free?'Draw ':'Trace ')+char();$('traceTag').textContent=free?'Make the letter from memory':'Start on the gold dot';$('stepText').textContent=free?'Try without the guide':'Follow the golden dot';$('free').textContent=free?'Back to tracing':'Draw it yourself';$('next').textContent=free?'Done drawing':nameMode?'Next in name':'Next letter';$('next').disabled=nameMode&&!free;$('demo').disabled=free;$('feedback').textContent=free?'Draw '+char()+' on your own. Tap Done when you finish.':'Follow the path with your finger.';renderSteps();draw()}
function renderSteps(){$('steps').innerHTML=free?'':strokes.map((_,i)=>'<span class="'+(i<current?'done':i===current?'active':'')+'"></span>').join('');if(!free)$('steps').setAttribute('aria-label',(Math.min(current+1,strokes.length))+' of '+strokes.length+' strokes')}
function resize(){if(!canvas.offsetWidth)return;let rect=canvas.getBoundingClientRect();ratio=Math.min(2,devicePixelRatio||1);W=rect.width;H=rect.height;canvas.width=W*ratio;canvas.height=H*ratio;scale=Math.min(W/340,H/300);ox=(W-320*scale)/2;oy=(H-300*scale)/2;draw()}
new ResizeObserver(resize).observe(canvas);
function line(x1,y1,x2,y2,color,w=1,dash=[]){ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.setLineDash(dash);ctx.stroke();ctx.setLineDash([])}
function circle(x,y,r,fill,outline,w=2){ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);if(fill){ctx.fillStyle=fill;ctx.fill()}if(outline){ctx.lineWidth=w;ctx.strokeStyle=outline;ctx.stroke()}}
function draw(){if(!W)return;ctx.setTransform(ratio,0,0,ratio,0,0);ctx.clearRect(0,0,W,H);ctx.translate(ox,oy);ctx.scale(scale,scale);ctx.lineCap='round';ctx.lineJoin='round';[60,121,230,278].forEach((y,i)=>line(-ox/scale+12,y,(W-ox)/scale-12,y,i===2?'#9ec9b7':'#d3e6da',i===2?1.8:1,i===1?[6,7]:[]));
if(free){ctx.strokeStyle='#318a72';ctx.lineWidth=10;for(const arr of freeLines){if(!arr.length)continue;ctx.beginPath();ctx.moveTo(arr[0].x,arr[0].y);arr.slice(1).forEach(p=>ctx.lineTo(p.x,p.y));ctx.stroke();if(arr.length===1)circle(arr[0].x,arr[0].y,5,'#318a72')}}else{
strokes.forEach((s,i)=>{ctx.lineWidth=36;ctx.strokeStyle=i<current?'#b7e4d0':'#dceae2';ctx.stroke(s.path);ctx.lineWidth=2;ctx.strokeStyle='#a4c4b5';ctx.setLineDash([3,8]);ctx.stroke(s.path);ctx.setLineDash([]);let n=i<current?s.pts.length:i===current?point+1:0;if(n>0){ctx.strokeStyle='#3ea583';ctx.lineWidth=17;ctx.beginPath();ctx.moveTo(s.pts[0].x,s.pts[0].y);for(let k=1;k<n;k++)ctx.lineTo(s.pts[k].x,s.pts[k].y);ctx.stroke();if(s.len<5&&i<current)circle(s.pts[0].x,s.pts[0].y,9,'#3ea583')}});
if(!complete&&strokes[current]){let s=strokes[current],p=s.pts[point];circle(p.x,p.y,15,'#ffe3a0','#f0b14b',3);circle(p.x,p.y,5,'#c88723');let q=s.pts[Math.min(s.pts.length-1,point+5)];if(Math.hypot(q.x-p.x,q.y-p.y)>5){let a=Math.atan2(q.y-p.y,q.x-p.x);ctx.beginPath();ctx.moveTo(q.x+Math.cos(a)*5,q.y+Math.sin(a)*5);ctx.lineTo(q.x-Math.cos(a-.7)*9,q.y-Math.sin(a-.7)*9);ctx.lineTo(q.x-Math.cos(a+.7)*9,q.y-Math.sin(a+.7)*9);ctx.closePath();ctx.fillStyle='#c98e2d';ctx.fill()}}
if(demoPos){circle(demoPos.x,demoPos.y,18,'#ffcc65','#fff',3);circle(demoPos.x,demoPos.y,6,'#b97015')}
}}
function pos(e){let r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left-ox)/scale,y:(e.clientY-r.top-oy)/scale}}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
function mark(p){if(complete||!active)return;let s=strokes[current],pts=s.pts,tolerance=20;if(dist(p,pts[point])>tolerance+8&&dist(p,pts[Math.min(point+1,pts.length-1)])>tolerance+8){$('feedback').textContent='Come back to the golden dot.';return}
let advanced=false;while(point<pts.length-1&&dist(p,pts[point+1])<=tolerance){point++;advanced=true}if(advanced)$('feedback').textContent='Keep going!';if(point>=pts.length-1&&dist(p,pts[pts.length-1])<=tolerance){current++;point=0;active=false;previous=null;renderSteps();if(current>=strokes.length)finishTrace();else{$('feedback').textContent='Great! Lift your finger and find the next dot.';$('traceTag').textContent='Stroke '+(current+1)+' of '+strokes.length;chime()}}}
canvas.addEventListener('pointerdown',e=>{if(!e.isPrimary||complete||(nameMode&&!nameChars.length))return;stopDemo();let p=pos(e);if(free){active=true;freeLines.push([p]);canvas.setPointerCapture(e.pointerId);draw();return}if(dist(p,strokes[current].pts[point])>27){$('feedback').textContent='Touch the golden dot to start.';getLetterStat(char()).recoveries++;return}active=true;previous=p;canvas.setPointerCapture(e.pointerId);mark(p);draw()});
canvas.addEventListener('pointermove',e=>{if(!active||!e.isPrimary)return;let p=pos(e);if(free){freeLines.at(-1).push(p);draw();return}if(previous){let d=dist(previous,p),n=Math.max(1,Math.ceil(d/4));let a=previous;for(let i=1;i<=n&&active;i++)mark({x:a.x+(p.x-a.x)*i/n,y:a.y+(p.y-a.y)*i/n})}previous=active?p:null;draw()});
for(let ev of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(ev,()=>{active=false;previous=null});
function finishTrace(){
 complete=true;let c=char();
 if(!progress.traced.includes(c))progress.traced.push(c);
 getLetterStat(c).completed++;logActivity('trace');save();
 $('feedback').textContent='You traced '+c+'! '+info[letter][0]+' is dancing!';
 $('traceTag').textContent='Letter complete!';$('stepText').textContent='Wonderful letter formation!';
 $('next').disabled=false;
 const finalName=nameMode&&nameChars.slice(nameIndex+1).every(x=>x===' ');
 if(finalName){nameFinished=true;progress.nameCompleted++;logActivity('name');save();nameTrack()}
 $('next').textContent=nameMode?(finalName?'Trace again':'Next in name'):letterCase==='upper'?'Try lowercase':'Next letter';
 updateFriend(true);$('celebrateArt').innerHTML=friendArt(letter);$('celebrate').dataset.dance=winDance[alphabet.indexOf(letter)];
 $('celebrateTitle').textContent=finalName?'You traced your name!':letter==='X'?'Fox is here!':letter+' is for '+info[letter][0]+'!';
 $('celebrateCopy').textContent=finalName?'All the letters are complete!':'You made your friend dance!';
 $('celebrateContinue').textContent=finalName?'Try again':'Keep going';
 $('celebrate').classList.remove('hidden');confetti();chime('reward',letter);
 if(finalName)speech('Your name is complete!');else playClip('reward:'+letter,letter==='X'?'Fox ends with X!':'You did it! '+letter+' is for '+info[letter][0]+'!');draw()
}
$('celebrateContinue').onclick=()=>{$('celebrate').classList.add('hidden');$('next').click()};
$('upper').onclick=()=>{letterCase='upper';prepare()};$('lower').onclick=()=>{letterCase='lower';prepare()};
$('reset').onclick=()=>{getLetterStat(char()).restarts++;save();prepare();updateFriend()};
$('free').onclick=()=>{if(nameMode&&!nameChars.length){$('feedback').textContent='Type your name first.';return}free=!free;prepare()};
$('next').onclick=()=>{
 if(free){if(freeLines.some(a=>a.length>1)){if(!progress.free.includes(char()))progress.free.push(char());logActivity('free');save();chime();free=false;prepare();$('feedback').textContent='Compare your drawing with the guide.'}else $('feedback').textContent='Draw your letter before tapping Done.';return}
 if(nameMode){if(!complete)return;if(nameFinished){nameIndex=0;nameFinished=false;selectNameChar();return}nameIndex++;if(!selectNameChar()){nameIndex=0;selectNameChar()}return}
 if(complete&&letterCase==='upper'){letterCase='lower';prepare();updateFriend();return}choose(order[(order.indexOf(letter)+1)%order.length],true)
};
$('lesson').onclick=chooseRecommended;
$('demo').onclick=()=>{if(nameMode&&!nameChars.length){$('feedback').textContent='Type your name first.';return}if(complete)prepare();getLetterStat(char()).demos++;save();speech('Follow the gold dot with your finger.');stopDemo();let si=0,pi=0;$('feedback').textContent='Watch how the golden dot moves.';demoTimer=setInterval(()=>{if(si>=strokes.length){stopDemo();draw();$('feedback').textContent='Now it’s your turn!';return}demoPos=strokes[si].pts[pi];draw();pi+=2;if(pi>=strokes[si].pts.length){si++;pi=0}},27)};

function shuffled(arr){return arr.map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1])}
function weighted(items,weight){let a=items.map(x=>[x,Math.max(.01,weight(x))]),sum=a.reduce((n,v)=>n+v[1],0),r=Math.random()*sum;for(let [x,w] of a){r-=w;if(r<=0)return x}return a.at(-1)?.[0]}
let soundTarget='M',soundSolved=false,lastSound='',soundErrors=0,soundKind='example';
function soundPool(){let i=Math.min(level(),2);return{focus:[...STAGES[i].letters],review:[...STAGES.slice(0,i).map(s=>s.letters).join('')]}}
function newSound(){
 const {focus,review}=soundPool();let pool=(review.length&&Math.random()<.23)?review:focus;if(pool.length<2)pool=[...order];
 let options=pool.filter(l=>l!==lastSound);if(!options.length)options=pool;
 soundTarget=weighted(options,l=>{let x=progress.soundStats[l];return x?Math.max(1,6-(x.first||0))+Math.min(6,x.errors||0)*1.3+(soundReady(l)?0:4):10});
 lastSound=soundTarget;soundSolved=false;soundErrors=0;soundKind=(progress.soundStats[soundTarget]?.first>=1&&Math.random()<.5)?'phoneme':'example';
 $('soundStage').textContent=STAGES[Math.min(level(),2)].title+' · Sound hunt';
 const prompt=soundKind==='phoneme'?'Listen to the sound, then find its letter.':soundTarget==='X'?'Listen to the last sound in the word. Find its letter.':'Listen to the first sound in the word. Find its letter.';
 document.querySelector('#soundScreen .big-message p').textContent=prompt;
 $('nextSound').disabled=true;$('soundPrompt').textContent='Tap Listen, then choose a letter.';$('soundChoices').replaceChildren();
 const ambiguity=l=>((soundTarget==='C'||soundTarget==='K')&&(l==='C'||l==='K'))||((soundTarget==='Q')&&(l==='C'||l==='K'))||(soundTarget==='X'&&(l==='K'||l==='C'||l==='S'));
 let distractors=[...new Set([...focus,...review])].filter(l=>l!==soundTarget&&!ambiguity(l));if(distractors.length<2)distractors=[...order].filter(l=>l!==soundTarget&&!ambiguity(l));let wrong=shuffled(distractors).slice(0,2);
 for(let l of shuffled([soundTarget,...wrong])){let b=document.createElement('button');b.className='choice';b.innerHTML=esc(l)+' <small>'+esc(l.toLowerCase())+'</small>';b.onclick=()=>{if(soundSolved)return;if(l===soundTarget){soundSolved=true;b.classList.add('good');$('soundPrompt').textContent='Yes! '+info[l][0]+' '+(l==='X'?'ends':'begins')+' with '+l+'.';record(progress.soundStats,l,soundErrors===0,soundErrors);progress.sounds++;logActivity('sounds');save();chime();sayLetterFor(l);$('nextSound').disabled=false;[...$('soundChoices').children].forEach(x=>x.disabled=true)}else{soundErrors++;b.classList.add('try');$('soundPrompt').textContent='Listen again and try another letter.';playSoundTarget();setTimeout(()=>b.classList.remove('try'),700)}};$('soundChoices').append(b)}
}
function sayLetterFor(l){return playClip('letter:'+l,l+'. '+info[l][0]+'.')}
function playSoundTarget(){if(soundKind==='phoneme')soundLetter(soundTarget);else exampleLetter(soundTarget)}
$('soundListen').onclick=playSoundTarget;$('nextSound').onclick=()=>{newSound();playSoundTarget()};
// Reading stages are explicit; prior sound practice guides the recommendation, without locking exploration.
const HEART_NOTES={the:'The letters th make one voiced sound. The e often sounds like uh in a sentence.',said:'The ai spelling makes the short e sound in said.',was:'The a does not make its usual short sound, and s makes the z sound.',of:'The o is often like uh, and f makes the v sound.',to:'The o makes an oo sound in this word.',you:'The ou spelling makes the oo sound.',I:'The letter I says its own name when it is a word.',a:'This word often sounds like uh in a sentence.',is:'The s makes a z sound in is.'};
const PICTURE_WORDS={cat:'C',dog:'D',fox:'F',van:'V',bear:'B',rabbit:'R',goat:'G',lion:'L',tiger:'T'};
const ALL_WORDS=STAGES.flatMap((s,i)=>s.words.map(w=>({data:w,stage:i})));
let readWord=null,currentSentence=null,readSolved=false,building=false,buildLetters=[],buildBank=[],readRevealed=false,readErrors=0,readAssisted=false,lastRead='',readView='word',sentenceReadErrors=0;
const levelSelect=$('levelSelect');
STAGES.forEach((s,i)=>{let o=document.createElement('option');o.value=String(i);o.textContent=(i+1)+'. '+s.title;levelSelect.append(o)});
levelSelect.onchange=()=>{selectedLevel=Number(levelSelect.value);progress.lastLevel=selectedLevel;save();stopAudio();newWord()};
function wordPictures(w){return !!w[1]&&(w[1]==='mat'||w[1]==='rug'||/[^\x00-\x7F]/.test(w[1]))&&!['yak'].includes(norm(w[0]))}
function pic(w){if(PICTURE_WORDS[norm(w[0])])return friendArt(PICTURE_WORDS[norm(w[0])],true);if(w[1]==='mat')return '<span class="matpic"></span>';if(w[1]==='rug')return '<span class="rugpic"></span>';return esc(w[1]||'')}
function wordWeight(w){const key=norm(w[0]),s=progress.wordStats[key];let lset=[...w[0].toUpperCase()].filter(l=>alphabet.includes(l));let familiar=lset.length?lset.filter(soundReady).length/lset.length:0;return (!s?8:Math.max(1,8-(s.independent||0)*2)+Math.min(5,s.errors||0))+familiar*2}
function newWord(){
 const i=level();levelSelect.value=String(i);$('readStage').textContent=STAGES[i].title+' · '+(i===5?'Connected reading':'Word workshop');readSolved=false;readRevealed=false;readErrors=0;readAssisted=false;buildLetters=[];currentSentence=null;$('heartTip').classList.add('hidden');$('wordChoices').classList.add('hidden');$('wordChoices').replaceChildren();$('nextWord').classList.add('hidden');
 $('buildMode').disabled=i===5;if(i===5)building=false;$('readMode').classList.toggle('active',!building);$('buildMode').classList.toggle('active',building);
 if(i===5){readView='sentence';let pool=STAGES[5].sentences.filter(s=>s[0]!==lastRead);currentSentence=weighted(pool,s=>{let d=progress.sentenceStats[s[0]];return d?Math.max(1,8-(d.independent||0)*3)+Math.min(d.errors||0,5):10});lastRead=currentSentence[0];renderSentence();return}
 readView='word';let stage=STAGES[i],pool=stage.words.map(w=>w);
 // A small amount of mixed review helps maintain earlier practice, but the displayed stage remains explicit.
 if(i>0&&i<4&&Math.random()<.18){let old=STAGES[i-1].words.filter(w=>!independentWord(w[0]));if(old.length)pool=old}
 if(pool.length>1)pool=pool.filter(w=>w[0]!==lastRead);
 readWord=weighted(pool,wordWeight)||stage.words[0];lastRead=readWord[0];
 if(building){const chars=[...readWord[0]],extras=shuffled([...alphabet.toLowerCase()].filter(x=>!chars.map(y=>y.toLowerCase()).includes(x))).slice(0,2);buildBank=shuffled([...new Set([...chars,...extras])]);}
 renderWord()
}
function graphemes(w){let chars=[],lower=w.toLowerCase(),i=0;while(i<w.length){const pair=lower.slice(i,i+2);if(['sh','ch','th','ck','ng','qu'].includes(pair)){chars.push({s:w.slice(i,i+2),type:'team',sound:pair});i+=2}else{chars.push({s:w[i],type:'letter',sound:w[i].toUpperCase()});i++}}
 const silent=/[aeiou][^aeiou]e$/.test(lower)&&lower.length>=3&&!HEART_NOTES[w];if(silent){let vowel=chars.findLastIndex((c,j)=>j<chars.length-1&&/^[aeiou]$/.test(c.s));if(vowel>=0){chars[vowel].type='long';chars[vowel].sound='long-'+chars[vowel].s.toLowerCase();if(lower==='tube')chars[vowel].sound='long-oo'}chars.at(-1).type='silent'}if(lower==='rose')chars.find(c=>c.s==='s').sound='Z';
 let tricky=readWord?.[3];if(tricky){let idx=w.indexOf(tricky);if(idx>=0){let cursor=0;for(let g of chars){if(cursor<idx+tricky.length&&cursor+g.s.length>idx)g.type='tricky';cursor+=g.s.length}}}return chars
}
async function playGrapheme(g,serial=null){if(g.type==='silent')return true;if(g.type==='tricky'){return playClip('word:'+norm(readWord[0]),readWord[0],serial)}if(g.type==='team'){let k=g.sound;if(readWord?.[0]==='the'&&k==='th')k='th-voiced';return playClip('team:'+k,'Listen to the sound team in '+readWord[0]+'.',serial)}if(g.type==='long'){return playClip('team:'+g.sound,'Listen to the vowel in '+readWord[0]+'.',serial)}return soundLetter(g.sound,serial)}
function renderWord(){
 const w=readWord[0];$('readTitle').textContent=building?'Build a word':readWord[3]?'Heart word':'Sound it out';$('readHint').textContent=building?'Listen, then choose the letters in order.':readWord[3]?'Read the word. The pink part is the tricky spelling.':'Tap sounds from left to right, then blend them.';
 $('readListen').textContent=building?'🔊 Listen':'🔊 Hear word';$('blend').classList.toggle('hidden',building||!!readWord[3]);$('readCheck').classList.toggle('hidden',building);$('readCheck').textContent='I read it';$('readCheck').disabled=false;$('readFeedback').textContent='';$('wordDisplay').replaceChildren();$('wordChoices').replaceChildren();$('wordChoices').classList.add('hidden');
 if(readWord[3]){$('heartTip').textContent=HEART_NOTES[w]||'Notice the tricky part of the word.';$('heartTip').classList.toggle('hidden',building)}
 if(building){
   renderBuildSlots();
   $('wordChoices').classList.remove('hidden');
   for(let c of buildBank){let b=document.createElement('button');b.className='choice buildtile';b.textContent=c;b.setAttribute('aria-label','Add '+c);b.onclick=()=>{if(readSolved)return;if(c!==w[buildLetters.length]){readErrors++;b.classList.add('try');$('readFeedback').textContent='Listen to the next sound, then try another letter.';sayWord(w);setTimeout(()=>b.classList.remove('try'),650);return}buildLetters.push(c);renderBuildSlots();$('readFeedback').textContent='Keep going!';chime();if(buildLetters.length===w.length){finishWord('build');$('readFeedback').textContent='You built '+w+'!';[...$('wordChoices').children].forEach(x=>x.disabled=true)}};$('wordChoices').append(b)}
 }else{
  for(let g of graphemes(w)){let b=document.createElement('button');b.textContent=g.s;b.setAttribute('aria-label',g.type==='silent'?'Silent e':'Hear sound of '+g.s);b.className=g.type==='long'?'team':g.type==='letter'?'':g.type;b.onclick=()=>{b.classList.add('lit');if(g.type==='silent'){$('readFeedback').textContent='Silent e helps the vowel say its name.';return}if(g.type==='tricky'){$('readFeedback').textContent=HEART_NOTES[w]||'This is the tricky part.'}else $('readFeedback').textContent='Say this sound: '+g.s;playGrapheme(g);setTimeout(()=>b.classList.remove('lit'),950)};$('wordDisplay').append(b)}
 }
}
function renderBuildSlots(){$('wordDisplay').replaceChildren();for(let i=0;i<readWord[0].length;i++){let s=document.createElement('span');s.className='slot';s.textContent=buildLetters[i]||'';$('wordDisplay').append(s)}}
function finishWord(kind){
 if(readSolved)return;readSolved=true;
 const w=readWord[0],key=norm(w),s=record(progress.wordStats,key,readErrors===0,readErrors);s[kind]=(s[kind]||0)+1;
 if(kind==='read'&&readErrors===0&&!readAssisted)s.independent=(s.independent||0)+1;
 if(kind==='build'){progress.completedBuilds++;if(readErrors===0)s.spelled=(s.spelled||0)+1;}
 if(kind==='self')progress.selfChecks++;
 progress.words++;logActivity(kind==='build'?'build':'read');save();chime('reward');confetti();sayWord(w);$('nextWord').classList.remove('hidden')
}
function revealWord(){
 if(readSolved||readRevealed)return;readRevealed=true;$('readCheck').disabled=true;
 const w=readWord;
 if(!wordPictures(w)){
  $('readFeedback').textContent='Listen to the word and compare it with what you read.';$('wordChoices').classList.remove('hidden');
  let b=document.createElement('button');b.className='choice textchoice';b.textContent='I practiced it';b.onclick=()=>{finishWord('self');b.disabled=true;$('readFeedback').textContent='Good practice!'};$('wordChoices').append(b);sayWord(w[0]);return
 }
 $('readFeedback').textContent='Which picture matches the word?';$('wordChoices').classList.remove('hidden');
 let seen=new Set([w[1]]),p=[];for(let it of shuffled(ALL_WORDS.map(x=>x.data))){if(it[0]!==w[0]&&wordPictures(it)&&!seen.has(it[1])&&!(w[0]==='hat'&&it[0]==='cap')&&!(w[0]==='cap'&&it[0]==='hat')){p.push(it);seen.add(it[1]);if(p.length===2)break}}
 for(let opt of shuffled([w,...p])){let b=document.createElement('button');b.className='choice';b.innerHTML=pic(opt);b.setAttribute('aria-label',opt[2]);b.onclick=()=>{if(readSolved)return;if(opt===w){b.classList.add('good');finishWord('read');$('readFeedback').textContent='Yes! '+w[0]+' — '+w[2]+'.';[...$('wordChoices').children].forEach(x=>x.disabled=true)}else{readErrors++;b.classList.add('try');$('readFeedback').textContent='Try reading the word again.';setTimeout(()=>b.classList.remove('try'),750)}};$('wordChoices').append(b)}
}
function renderSentence(){
 let s=currentSentence;$('readTitle').textContent='Read a sentence';$('readHint').textContent='Read one word at a time from left to right.';$('wordDisplay').innerHTML='<div class="sentence">'+s[0].split(' ').map(w=>'<span>'+esc(w)+'</span>').join(' ')+'</div>';$('readListen').textContent='🔊 Hear sentence';$('blend').classList.add('hidden');$('readCheck').classList.remove('hidden');$('readCheck').textContent='I read it';$('readCheck').disabled=false;$('readFeedback').textContent='';$('heartTip').classList.add('hidden')
}
function revealSentence(){if(readSolved||readRevealed)return;readRevealed=true;const s=currentSentence;$('readCheck').disabled=true;$('readFeedback').textContent=s[1];$('wordChoices').replaceChildren();$('wordChoices').classList.remove('hidden');const items=shuffled(s[2].map((v,i)=>({v,i})));for(let opt of items){let b=document.createElement('button');b.className='choice textchoice';b.textContent=opt.v;b.onclick=()=>{if(readSolved)return;if(opt.i===s[3]){readSolved=true;b.classList.add('good');const st=record(progress.sentenceStats,s[0],readErrors===0,readErrors);if(!readAssisted&&readErrors===0)st.independent=(st.independent||0)+1;progress.connected++;logActivity('sentence');save();confetti();chime('reward');$('readFeedback').textContent='You understood the sentence!';$('nextWord').classList.remove('hidden');[...$('wordChoices').children].forEach(x=>x.disabled=true);playClip('say:'+norm(s[0]),s[0])}else{readErrors++;b.classList.add('try');$('readFeedback').textContent='Read it again. '+s[1];setTimeout(()=>b.classList.remove('try'),750)}};$('wordChoices').append(b)}}
$('readMode').onclick=()=>{if(building){building=false;stopAudio();newWord()}};
$('buildMode').onclick=()=>{if(level()===5)return;if(!building){building=true;stopAudio();newWord()}};
$('readListen').onclick=()=>{if(!building)readAssisted=true;if(readView==='sentence')playClip('say:'+norm(currentSentence[0]),currentSentence[0]);else sayWord(readWord[0])};
$('blend').onclick=async()=>{if(!readWord||readView==='sentence')return;stopAudio();const token=audioSerial;readAssisted=true;const w=readWord[0],gr=graphemes(w),tiles=[...$('wordDisplay').children];for(let i=0;i<gr.length;i++){if(token!==audioSerial||mode!=='read')return;tiles[i]?.classList.add('lit');await playGrapheme(gr[i],token);tiles[i]?.classList.remove('lit');if(token!==audioSerial)return;await new Promise(r=>setTimeout(r,75))}if(token===audioSerial){$('readFeedback').textContent='Blend it together: '+w;await sayWord(w,token)}};
$('readCheck').onclick=()=>readView==='sentence'?revealSentence():revealWord();
$('nextWord').onclick=()=>{stopAudio();newWord();if(building)sayWord(readWord[0])};

function renderJourney(){
 const rec=recommendedStage();const host=$('journeyCards');host.replaceChildren();
 STAGES.forEach((s,i)=>{
  let card=document.createElement('article');card.className='stage-card'+(i===rec?' recommended':'');
  let done=stageReady(i),soundCount=[...s.letters].filter(soundReady).length,wordCount=i===5?stageSentenceCount():stageWordCount(i);
  card.innerHTML='<div class="stage-number" style="background:'+s.color+'">'+(i+1)+'</div><div><span class="tag">'+(i===rec?'Suggested next':done?'Practice goal reached':'Explore')+'</span><h3>'+esc(s.title)+'</h3><p>'+esc(s.goal)+'</p><div class="stage-meta">'+(s.letters?'<span>'+soundCount+'/'+s.letters.length+' sounds practiced successfully</span>':'')+'<span>'+wordCount+'/'+(i===5?3:requiredWords(i))+' independent '+(i===5?'sentence':'word')+' checks</span></div></div><div class="stage-actions"></div>';
  let actions=card.querySelector('.stage-actions');
  function button(label,fn){let b=document.createElement('button');b.className='soft';b.textContent=label;b.onclick=fn;actions.append(b)}
  if(i<3){button('Trace',()=>{selectedLevel=i;let l=nextTraceLetter(i);choose(l,true);if(progress.traced.includes(l)&&!progress.traced.includes(l.toLowerCase())){letterCase='lower';prepare()}});button('Sounds',()=>{selectedLevel=i;setMode('sound')})}
  button(i===5?'Sentences':'Read',()=>{selectedLevel=i;building=false;setMode('read')});host.append(card)
 })
}
function renderCollection(){$('collection').replaceChildren();for(let l of alphabet){let u=progress.traced.some(x=>x.toUpperCase()===l),b=document.createElement('button');b.className='collect'+(u?'':' locked');b.innerHTML=friendArt(l)+'<strong>'+l+' '+l.toLowerCase()+'</strong><small>'+esc(u?info[l][0]:'Not yet found')+'</small>';b.onclick=()=>{selectedLevel=letterStage(l);choose(l,true)};$('collection').append(b)}}
function renderDashboard(){
 const host=$('dashboard'),ready=[...alphabet].filter(soundReady),uniq=new Set(progress.traced.map(c=>c.toUpperCase())),independent=Object.values(progress.wordStats).filter(s=>s.independent>0).length,attempts=Object.values(progress.soundStats).reduce((n,s)=>n+(s.attempts||0),0),first=Object.values(progress.soundStats).reduce((n,s)=>n+(s.first||0),0);
 let review=[...alphabet].map(l=>[l,progress.soundStats[l]]).filter(([l,s])=>s&&s.errors>0&&!soundReady(l)).sort((a,b)=>(b[1].errors||0)-(a[1].errors||0)).slice(0,6).map(x=>x[0]);
 let traces=Object.entries(progress.letterStats).filter(([c,s])=>(s.restarts||0)+(s.demos||0)+(s.recoveries||0)>0).sort((a,b)=>((b[1].restarts||0)*2+(b[1].demos||0)+(b[1].recoveries||0))-((a[1].restarts||0)*2+(a[1].demos||0)+(a[1].recoveries||0))).slice(0,6).map(x=>x[0]);
 const dates=Object.keys(progress.daily).sort().slice(-7).reverse();
 let rows=dates.map(d=>{let daily=progress.daily[d];return '<div class="profile-note"><span>'+esc(d)+'</span><span>'+Object.values(daily).reduce((n,v)=>n+Number(v||0),0)+' activities</span></div>'}).join('');
 host.innerHTML='<div class="dashboard-kpis"><div><strong>'+progress.traced.length+'/52</strong><small>Letter forms traced</small></div><div><strong>'+ready.length+'/26</strong><small>Sounds with three recent first-try successes</small></div><div><strong>'+independent+'</strong><small>Distinct independent word checks</small></div><div><strong>'+progress.completedBuilds+'</strong><small>Words built · '+progress.connected+' sentences completed</small></div></div>'+
 '<div class="dashboard-panel"><h3>Suggested next step</h3><p><strong>'+esc(STAGES[recommendedStage()].title)+'</strong> — '+esc(STAGES[recommendedStage()].goal)+'</p><button id="parentContinue" class="primary">Continue suggested practice</button><p class="coach-note">Recommendation uses activity evidence, not a standardized reading score. Stages are open for exploration.</p></div>'+
 '<div class="dashboard-panel"><h3>Letter-sound practice</h3><div class="score-grid">'+[...alphabet].map(l=>'<span class="'+(soundReady(l)?'ready':progress.soundStats[l]?.attempts?'practiced':'')+'" title="'+esc(l+': '+(progress.soundStats[l]?.attempts||0)+' completed questions')+'">'+l+'</span>').join('')+'</div><p class="coach-note">Green: last 3 questions correct on first try. Gold: practice recorded. Gray: no new sound evidence. Other activity totals may include the earlier version.</p><p><strong>Sound review:</strong> '+(review.length?esc(review.join(', ')):'No missed sounds recorded yet')+'</p><p><strong>Tracing support used:</strong> '+(traces.length?esc(traces.join(', ')):'No restarts or demonstration requests recorded yet')+'</p><p><strong>First-attempt sound accuracy:</strong> '+(attempts?Math.round(first/attempts*100)+'% ('+first+'/'+attempts+')':'Not enough data')+'</p></div>'+
 '<div class="dashboard-panel"><h3>Learning journey</h3>'+STAGES.map((s,i)=>{let v=i===5?stageSentenceCount():stageWordCount(i),need=i===5?3:requiredWords(i);return '<div class="stage-meter"><span>'+esc(s.title)+'</span><span>'+v+'/'+need+'</span><div class="smallbar"><span style="width:'+Math.min(100,v/Math.max(1,need)*100)+'%"></span></div><span></span></div>'}).join('')+'<p class="coach-note">Word goals use first-try picture checks without playing the whole word first. Sounded-out and spelling activities are valuable practice but counted separately.</p></div>'+
 '<div class="dashboard-panel"><h3>Recent activity</h3><p><strong>Independent letter drawings:</strong> '+progress.free.length+' · <strong>Name completions:</strong> '+progress.nameCompleted+'</p>'+(rows||'<p>Practice dates appear after the next activity.</p>')+'<p class="coach-note">Your device only. No account, child profile, uploads, or microphone.</p></div>';
 $('parentContinue').onclick=()=>{closeGuide();chooseRecommended()}
}
$('stars').onclick=()=>setMode('collect');$('mute').onclick=()=>{mute=!mute;$('mute').textContent=mute?'🔇':'🔊';$('mute').setAttribute('aria-pressed',String(mute));if(mute)stopAudio()};
let previousFocus;
function showGuide(){previousFocus=document.activeElement;stopAudio();$('modal').classList.remove('hidden');renderDashboard();$('closeModal').focus()}
function closeGuide(){$('modal').classList.add('hidden');previousFocus?.focus()}
$('parent').onclick=showGuide;$('research').onclick=showGuide;$('closeModal').onclick=closeGuide;$('modal').addEventListener('click',e=>{if(e.target===$('modal'))closeGuide()});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!$('modal').classList.contains('hidden'))closeGuide()});
$('clearProgress').onclick=()=>{if(confirm('Reset all practice and your saved name on this device?')){progress=blank();selectedLevel=null;$('nameInput').value='';save();choose('Y');closeGuide()}};
prepare();updateFriend();updateProgress();resize();
