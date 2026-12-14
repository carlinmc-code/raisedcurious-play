import {boot,Sound,settings} from '../assets/toy.js?v=7912eea2a343';
import {round,emoji,burst,particles} from '../assets/new-toys.js?v=1';
import {createTheater,addPuppet,movePuppet,moveLamp,project,KINDS} from './model.js?v=1';
let theater=createTheater(),tool='cat',W=0,H=0,stage={},screen={},fx=[],drags=new Map(),clock=0;
const palette=['#C4522A','#9278A6','#2A6B8A','#2D5A3D','#6E8B50','#C9922A'];
const icons=['🐈','🐇','🐦','🦕','🌳','⭐'];
function layout(a){W=a.W;H=a.H;stage={x:18,y:92,w:W-36,h:Math.max(230,H-305)};screen={x:stage.x+12,y:stage.y+12,w:stage.w-24,h:stage.h*.43};}
function xy(p){return {x:stage.x+p.x*stage.w,y:stage.y+p.y*stage.h};}
function norm(x,y){return {x:(x-stage.x)/stage.w,y:(y-stage.y)/stage.h};}
function shape(ctx,kind,x,y,size,color,shadow=false){
  ctx.save();ctx.translate(x,y);ctx.scale(size/50,size/50);ctx.fillStyle=color;ctx.strokeStyle=color;ctx.lineWidth=7;ctx.lineCap='round';ctx.lineJoin='round';
  const oval=(x,y,rx,ry,angle=0)=>{ctx.beginPath();ctx.ellipse(x,y,rx,ry,angle,0,7);ctx.fill();};
  const tri=(a,b,c)=>{ctx.beginPath();ctx.moveTo(...a);ctx.lineTo(...b);ctx.lineTo(...c);ctx.closePath();ctx.fill();};
  if(kind==='cat'){
    oval(0,7,15,18);oval(0,-13,17,14);tri([-16,-19],[-13,-35],[-3,-23]);tri([4,-23],[14,-35],[17,-18]);
    ctx.beginPath();ctx.moveTo(10,19);ctx.bezierCurveTo(39,25,34,-2,28,3);ctx.stroke();
  }else if(kind==='rabbit'){
    oval(0,10,18,19);oval(0,-12,15,13);oval(-8,-34,6,20,-.15);oval(7,-34,6,20,.15);oval(19,16,8,8);
  }else if(kind==='bird'){
    oval(0,1,20,16);oval(11,-14,12,12);oval(-14,-10,11,22,-.9);tri([20,-18],[36,-12],[20,-7]);tri([-17,3],[-34,-5],[-29,14]);
  }else if(kind==='dino'){
    oval(-2,6,23,14);oval(14,-10,10,19,-.3);oval(22,-24,17,10);tri([-20,0],[-47,-11],[-25,14]);
    for(let i=-14;i<11;i+=11)tri([i,-3],[i+2,-18],[i+10,-4]);
    ctx.fillRect(-12,13,8,17);ctx.fillRect(7,13,8,17);
  }else if(kind==='tree'){
    ctx.fillRect(-5,0,10,32);oval(0,-18,25,23);oval(-18,-6,18,17);oval(18,-6,18,17);
  }else{
    ctx.beginPath();for(let i=0;i<10;i++){const a=-Math.PI/2+i*Math.PI/5,r=i%2?13:30;i?ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r):ctx.moveTo(Math.cos(a)*r,Math.sin(a)*r);}ctx.closePath();ctx.fill();
  }
  if(!shadow&&!['tree','star'].includes(kind)){ctx.fillStyle='#FAF7F0';ctx.beginPath();ctx.arc(kind==='dino'?26:5,kind==='dino'?-26:-14,3,0,7);ctx.fill();}
  ctx.restore();
}
function down(x,y,id){
  if(x<stage.x||x>stage.x+stage.w||y<stage.y||y>stage.y+stage.h)return;
  const l=xy(theater.lamp),n=norm(x,y);
  if(Math.hypot(x-l.x,y-l.y)<34){drags.set(id,{lamp:true});Sound.tap();return;}
  for(const p of theater.puppets.slice().reverse()){
    const q=xy(p);if(Math.hypot(x-q.x,y-q.y)<36){
      if(tool==='erase'){theater.puppets=theater.puppets.filter(v=>v!==p);Sound.pop();return;}
      if([...drags.values()].some(v=>v.p===p))return;drags.set(id,{p});Sound.tap();return;
    }
  }
  if(tool==='erase')return;
  const p=addPuppet(theater,tool,n.x,n.y);if(p){drags.set(id,{p});burst(fx,x,y,['✨'],5);Sound.pop();}
}
function move(x,y,id){const d=drags.get(id);if(!d)return;const n=norm(x,y);if(d.lamp)moveLamp(theater,n.x,n.y);else if(theater.puppets.includes(d.p))movePuppet(d.p,n.x,n.y);}
const api=boot({title:'Shadow Puppets',coach:[{type:'drag',from:[.34,.52],to:[.45,.68]},{type:'drag',from:[.5,.78],to:[.7,.78]}],onResize:layout,
  onReset(){theater=createTheater();drags.clear();fx=[];},onDown:down,onMove:move,onUp(x,y,id){drags.delete(id);},
  tick(dt,a){
    clock+=dt;const ctx=a.ctx;ctx.fillStyle='#E8E1D5';ctx.fillRect(0,0,W,H);
    round(ctx,stage.x-4,stage.y-4,stage.w+8,stage.h+8,24,'#8C6950');
    round(ctx,stage.x,stage.y,stage.w,stage.h,22,'#E7D5B6');
    ctx.save();ctx.beginPath();ctx.roundRect(screen.x,screen.y,screen.w,screen.h,16);ctx.clip();
    ctx.fillStyle=['#E8D9AD','#C9E0E3','#D5D0E6'][theater.scene];ctx.fillRect(screen.x,screen.y,screen.w,screen.h);
    if(theater.scene===0){emoji(ctx,'🌙',screen.x+screen.w*.82,screen.y+30,36);for(let i=0;i<5;i++)shape(ctx,'tree',screen.x+i*screen.w/4,screen.y+screen.h*.9,48,'#B7B899',true);}
    if(theater.scene===1){ctx.strokeStyle='#A0C7CD';ctx.lineWidth=4;for(let i=0;i<4;i++){ctx.beginPath();for(let x=0;x<screen.w+8;x+=8){const y=screen.y+screen.h-15-i*12+Math.sin(x/20)*3;x?ctx.lineTo(screen.x+x,y):ctx.moveTo(screen.x+x,y);}ctx.stroke();}}
    if(theater.scene===2){for(let i=0;i<16;i++)emoji(ctx,'✦',screen.x+((i*71)%screen.w),screen.y+15+((i*31)%Math.max(25,screen.h-30)),12);}
    for(const p of theater.puppets){const s=project(p,theater.lamp);shape(ctx,p.kind,screen.x+s.x*screen.w,screen.y+screen.h*.63,Math.min(32,stage.w*.07)*s.scale,'rgba(28,26,22,.82)',true);}
    ctx.restore();
    round(ctx,stage.x,stage.y+4,18,screen.h+28,5,'#9F5947');round(ctx,stage.x+stage.w-18,stage.y+4,18,screen.h+28,5,'#9F5947');
    const l=xy(theater.lamp);
    for(const p of theater.puppets){const q=xy(p);ctx.fillStyle='rgba(255,245,194,.10)';ctx.beginPath();ctx.moveTo(l.x,l.y);ctx.lineTo(q.x-25,q.y-30);ctx.lineTo(q.x+25,q.y-30);ctx.closePath();ctx.fill();}
    for(const p of theater.puppets){const q=xy(p),s=Math.min(53,stage.w*.12);ctx.strokeStyle='#9F8163';ctx.lineWidth=4;ctx.beginPath();ctx.moveTo(q.x,q.y+18);ctx.lineTo(q.x,q.y+43);ctx.stroke();shape(ctx,p.kind,q.x,q.y,s,palette[KINDS.indexOf(p.kind)]);}
    ctx.fillStyle='rgba(255,241,160,.5)';ctx.beginPath();ctx.arc(l.x,l.y,31+(settings.motion?Math.sin(clock*2)*2:0),0,7);ctx.fill();emoji(ctx,'🔦',l.x,l.y,43,-Math.PI/4);
    particles(ctx,fx,dt,settings.motion);
  }});
api.action('🌙','Change scene','',()=>{theater.scene=(theater.scene+1)%3;Sound.ding();});
api.tray(KINDS.map((id,i)=>({id,icon:icons[i],name:['Add a cat','Add a rabbit','Add a bird','Add a dinosaur','Add a tree','Add a star'][i]})).concat([{id:'erase',icon:'🧽',name:'Put a puppet away'}]),id=>{tool=id;},tool);
