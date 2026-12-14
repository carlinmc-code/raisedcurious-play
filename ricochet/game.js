import {boot,Sound,settings} from '../assets/toy.js?v=7912eea2a343';
import {round,emoji,burst,particles} from '../assets/new-toys.js?v=1';
import {createArena,tick,takeEvents,setDestination,setAim,steer,shoot,trace,ARENAS,RADIUS,SIZE} from './model.js?v=1';
let state=createArena(),tool='move',W=0,H=0,board={x:0,y:0,size:300},fx=[],rings=[],active=null,lastMove=-1,aimVisible=0;
const keys=new Set(),colors=['#2D5A3D','#2A6B8A'],sparks=['#C9922A','#2A6B8A'];
function layout(a){
 W=a.W;H=a.H;
 const short=H<560,available=Math.max(150,H-(short?190:350));
 const size=Math.min(W-(short?220:26),available,700);
 board={x:(W-size)/2,y:short?88:154+Math.max(0,(H-350-size)/2),size};
 // The built-in guide follows the actual board on every orientation.
 if(a.coach){const y=(board.y+size*.8-a.pad.y)/a.pad.h;a.coach.steps=[{type:'drag',from:[(board.x+size*.18)/W,y],to:[(board.x+size*.45)/W,y]}];}
}
function world(x,y){return {x:(x-board.x)/board.size*SIZE,y:(y-board.y)/board.size*SIZE};}
function inside(x,y){return x>=board.x&&x<=board.x+board.size&&y>=board.y&&y<=board.y+board.size;}
function point(x,y,id){
 if(!inside(x,y)||state.mode==='watch'||state.paused)return;
 if(active!==null&&active!==id)return;active=id;
 const p=world(x,y);if(tool==='aim'){setAim(state,p.x,p.y);aimVisible=3;}
 else if(state.time-lastMove>.07||lastMove<0){setDestination(state,p.x,p.y);lastMove=state.time;}
}
function change(mode=state.mode,arena=state.arena,fast=state.fast){state=createArena({mode,arena,fast});if(tool==='aim'&&mode!=='watch'){const r=state.rovers[0];setAim(state,r.x+Math.cos(r.angle)*300,r.y+Math.sin(r.angle)*300);}fx=[];rings=[];active=null;lastMove=-1;keys.clear();sync();}
function sync(){
 const watching=state.mode==='watch';
 action.querySelector('.ico').textContent=watching?(state.paused?'▶️':'⏸️'):'✨';
 const label=watching?(state.paused?'Watch rovers':'Pause rovers'):'Send a spark';action.querySelector('.lbl').textContent=label;action.setAttribute('aria-label',label);
 controls.hidden=watching;
 for(const b of controls.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.tool===tool));
 for(const b of tray.querySelectorAll('button')){
  b.classList.toggle('sel',b.dataset.id===state.mode);
  if(b.dataset.id==='pace'){b.querySelector('span').textContent=state.fast?'🐇':'🐢';const label=state.fast?'Switch to gentle pace':'Switch to faster pace';b.setAttribute('aria-label',label);b.title=label;}
  if(b.dataset.id==='arena'){const label='Next arena: '+ARENAS[(state.arena+1)%3].name;b.setAttribute('aria-label',label);b.title=label;}
 }
}
function send(){
 if(state.mode==='watch'){state.paused=!state.paused;sync();Sound.tap();return;}
 if(shoot(state,0,true))aimVisible=2;else Sound.tap();
}
function rover(ctx,r){
 const sleeping=r.sleep>0,blink=sleeping?.4:1;
 ctx.save();ctx.translate(r.x,r.y);ctx.globalAlpha=blink;
 ctx.fillStyle='rgba(28,26,22,.12)';ctx.beginPath();ctx.ellipse(0,15,43,35,0,0,7);ctx.fill();
 if(r.shield>0){ctx.strokeStyle=colors[r.id];ctx.lineWidth=4;ctx.setLineDash([12,9]);ctx.beginPath();ctx.arc(0,0,51,0,7);ctx.stroke();ctx.setLineDash([]);}
 ctx.save();ctx.rotate(r.heading);
 round(ctx,-35,-39,70,20,7,'#4A4540');round(ctx,-35,19,70,20,7,'#4A4540');
 ctx.strokeStyle='#8C8278';ctx.lineWidth=4;for(let x=-23;x<30;x+=12){ctx.beginPath();ctx.moveTo(x,-36);ctx.lineTo(x,-22);ctx.moveTo(x,22);ctx.lineTo(x,36);ctx.stroke();}
 round(ctx,-35,-28,70,56,17,colors[r.id]);round(ctx,-27,-23,54,11,5,'rgba(250,247,240,.18)');ctx.restore();
 ctx.save();ctx.rotate(r.angle);round(ctx,5,-9,51,18,7,'#FAF7F0');round(ctx,41,-12,14,24,5,sparks[r.id]);
 ctx.fillStyle=colors[r.id];ctx.beginPath();ctx.arc(0,0,23,0,7);ctx.fill();
 ctx.fillStyle='#FAF7F0';for(const y of [-8,8]){ctx.beginPath();ctx.arc(8,y,5,0,7);ctx.fill();ctx.fillStyle='#1C1A16';ctx.beginPath();ctx.arc(10,y,2,0,7);ctx.fill();ctx.fillStyle='#FAF7F0';}ctx.restore();
 if(sleeping)emoji(ctx,'⭐',0,-63,33);else if(r.id===0&&state.mode!=='watch'){ctx.strokeStyle='#C9922A';ctx.lineWidth=4;ctx.beginPath();ctx.arc(0,0,46,0,7);ctx.stroke();}
 ctx.restore();
}
function draw(a,dt){
 const ctx=a.ctx;ctx.clearRect(0,0,W,H);ctx.fillStyle='#F0EBE0';ctx.fillRect(0,0,W,H);
 const scale=board.size/SIZE;
 ctx.save();ctx.translate(board.x,board.y);ctx.scale(scale,scale);
 round(ctx,-10,2,1020,1020,40,'rgba(28,26,22,.10)');round(ctx,-9,-9,1018,1018,38,'#D7DCCF','#B4BDAA');round(ctx,0,0,1000,1000,32,'#E6EADB');
 ctx.save();ctx.beginPath();ctx.roundRect(0,0,1000,1000,30);ctx.clip();
 ctx.strokeStyle='rgba(45,90,61,.065)';ctx.lineWidth=1.5;for(let p=50;p<1000;p+=50){ctx.beginPath();ctx.moveTo(p,0);ctx.lineTo(p,1000);ctx.moveTo(0,p);ctx.lineTo(1000,p);ctx.stroke();}
 // A fixed border makes reflections legible without decorative physics changes.
 ctx.strokeStyle='#A4B296';ctx.lineWidth=8;ctx.strokeRect(4,4,992,992);
 for(const wall of state.walls){
  round(ctx,wall.x+5,wall.y+10,wall.w,wall.h,9,'rgba(28,26,22,.14)');round(ctx,wall.x,wall.y,wall.w,wall.h,9,'#819486','#63796C');
  round(ctx,wall.x+7,wall.y+5,wall.w-14,Math.min(13,wall.h-12),4,'#ACBAA6');
  ctx.strokeStyle='#D8C79A';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(wall.x+10,wall.y+wall.h-8);ctx.lineTo(wall.x+wall.w-10,wall.y+wall.h-8);ctx.stroke();
 }
 if(state.mode==='practice')for(const t of state.targets){
  ctx.save();ctx.translate(t.x,t.y);ctx.globalAlpha=t.off>0?.22:1;ctx.fillStyle='#FAF7F0';ctx.beginPath();ctx.arc(0,0,38,0,7);ctx.fill();ctx.strokeStyle='#C9922A';ctx.lineWidth=7;ctx.beginPath();ctx.arc(0,0,29,0,7);ctx.stroke();emoji(ctx,t.off>0?'✨':'🌼',0,0,34);ctx.restore();
 }
 const p=state.rovers[0];
 if(state.mode!=='watch'&&p.sleep<=0){
  const x=p.x+Math.cos(p.angle)*(RADIUS+12),y=p.y+Math.sin(p.angle)*(RADIUS+12);
  if(tool==='aim'||aimVisible>0||state.mode==='practice'){
   ctx.strokeStyle='rgba(45,90,61,.35)';ctx.lineWidth=4;ctx.setLineDash([5,18]);
   for(const line of trace(state,x,y,p.angle,1800,2)){ctx.beginPath();ctx.moveTo(line.x,line.y);ctx.lineTo(line.nx,line.ny);ctx.stroke();}ctx.setLineDash([]);
  }
  if(p.path.length){const goal=p.path[p.path.length-1];ctx.strokeStyle='rgba(45,90,61,.35)';ctx.lineWidth=4;ctx.beginPath();ctx.arc(goal.x,goal.y,23,0,7);ctx.stroke();ctx.beginPath();ctx.moveTo(goal.x-9,goal.y);ctx.lineTo(goal.x+9,goal.y);ctx.moveTo(goal.x,goal.y-9);ctx.lineTo(goal.x,goal.y+9);ctx.stroke();}
 }
 for(const b of state.sparks){
  ctx.strokeStyle=sparks[b.owner];ctx.globalAlpha=.35;ctx.lineWidth=7;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(b.x-b.vx*.045,b.y-b.vy*.045);ctx.lineTo(b.x,b.y);ctx.stroke();ctx.globalAlpha=1;
  ctx.fillStyle=sparks[b.owner];ctx.beginPath();ctx.arc(b.x,b.y,9,0,7);ctx.fill();ctx.fillStyle='#FAF7F0';ctx.beginPath();ctx.arc(b.x,b.y,4,0,7);ctx.fill();
 }
 for(const r of state.rovers)if(state.mode!=='practice'||r.id===0)rover(ctx,r);
 for(let i=rings.length-1;i>=0;i--){const r=rings[i];if(!state.paused)r.age+=dt;if(r.age>.65){rings.splice(i,1);continue;}ctx.globalAlpha=(1-r.age/.65)*.65;ctx.strokeStyle=sparks[r.owner];ctx.lineWidth=5;ctx.beginPath();ctx.arc(r.x,r.y,14+(settings.motion?r.age*85:10),0,7);ctx.stroke();}ctx.globalAlpha=1;
 ctx.restore();ctx.restore();
 if(state.mode==='watch'){emoji(ctx,state.paused?'⏸️':'🤖',W/2,115,32);}
 // The map marker uses shape and colour rather than words.
 for(let i=0;i<3;i++){ctx.fillStyle=i===state.arena?'#C9922A':'#DDD5C8';ctx.beginPath();ctx.arc(board.x+board.size-24-(2-i)*17,board.y+board.size-18,i===state.arena?5:3.5,0,7);ctx.fill();}
 particles(ctx,fx,state.paused?0:dt,settings.motion);
}
const api=boot({title:'Ricochet Rovers',coach:[{type:'drag',from:[.2,.65],to:[.55,.65]}],onResize:layout,
 onReset(){change();},onDown(x,y,id){point(x,y,id);Sound.tap();},onMove:point,onUp(x,y,id){if(id===active)active=null;},
 tick(dt,a){
  if(!state.paused){
   if(state.mode!=='watch'){
    const dx=Number(keys.has('ArrowRight')||keys.has('d'))-Number(keys.has('ArrowLeft')||keys.has('a')),dy=Number(keys.has('ArrowDown')||keys.has('s'))-Number(keys.has('ArrowUp')||keys.has('w'));
    if(dx||dy){if(tool!=='move'){tool='move';sync();}state.rovers[0].path=[];state.rovers[0].manual=null;steer(state,0,dx,dy,dt);}if(keys.has(' '))shoot(state,0,true);
   }
   tick(state,dt);aimVisible=Math.max(0,aimVisible-dt);
   let sound=false;
   for(const e of takeEvents(state)){
    if(e.type==='shot'){if(!sound){Sound.tone(e.owner?370:520,.07,'sine',.018);sound=true;}}
    else if(e.type==='bounce'){rings.push({...e,age:0});if(rings.length>32)rings.shift();}
    else if(e.type==='tag'||e.type==='target'){const x=board.x+e.x*board.size/SIZE,y=board.y+e.y*board.size/SIZE;burst(fx,x,y,['⭐','✨'],12);if(!sound){Sound.ding();sound=true;}}
   }
  }
  draw(a,dt);
 }});
const action=api.action('✨','Send a spark','',send);
const tray=api.tray([{id:'solo',icon:'👤',name:'Play against a computer rover'},{id:'practice',icon:'🎯',name:'Practice with flower targets'},{id:'watch',icon:'🤖',name:'Watch two computer rovers'},{id:'arena',icon:'🧱',name:'Next arena: Stepping stones'},{id:'pace',icon:'🐢',name:'Switch to faster pace'}],id=>{
 api.coach.stop();if(id==='arena')change(state.mode,(state.arena+1)%3);else if(id==='pace'){state.fast=!state.fast;sync();Sound.tap();}else change(id);
},'solo');
const controls=document.createElement('div');controls.className='rover-tools';controls.setAttribute('role','group');controls.setAttribute('aria-label','Rover controls');
controls.innerHTML='<button type="button" data-tool="move" aria-label="Move rover and aim automatically" aria-pressed="true"><span>🖐️</span>Move</button><button type="button" data-tool="aim" aria-label="Aim sparks yourself" aria-pressed="false"><span>🎯</span>Aim</button>';
controls.querySelectorAll('button').forEach(b=>b.addEventListener('click',()=>{tool=b.dataset.tool;active=null;api.coach.stop();Sound.unlock();Sound.tap();if(tool==='move')state.rovers[0].manual=null;else state.rovers[0].path=[];sync();}));document.body.appendChild(controls);
api.canvas.tabIndex=0;api.canvas.setAttribute('role','img');api.canvas.setAttribute('aria-label','Ricochet Rovers arena. Drag to move. Choose Aim to point sparks, then Send a spark. Keyboard: arrows or W A S D to move, Space to send sparks.');
addEventListener('keydown',e=>{if(e.target.tagName==='BUTTON'||e.target.tagName==='A')return;const k=e.key.length===1?e.key.toLowerCase():e.key;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d',' '].includes(k)){e.preventDefault();keys.add(k);Sound.unlock();api.coach.stop();}});
addEventListener('keyup',e=>keys.delete(e.key.length===1?e.key.toLowerCase():e.key));addEventListener('blur',()=>{keys.clear();active=null;});document.addEventListener('visibilitychange',()=>{if(document.hidden){keys.clear();active=null;}});
sync();layout(api);
