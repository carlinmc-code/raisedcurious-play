import {boot,Sound,settings,clamp} from '../assets/toy.js?v=b382b1fa3ea6';
import {round,emoji,burst,particles} from '../assets/new-toys.js?v=1';
import {createDig,brush,place,skeleton} from './model.js?v=1';
let state=createDig(),W=0,H=0,dig={},museum={},tool='brush',drag=null,last=null,active=null,fx=[],celebrated=false;
const cover=document.createElement('canvas'),sand=cover.getContext('2d');
function makeCover(){
  cover.width=Math.round(dig.w);cover.height=Math.round(dig.h);
  sand.fillStyle='#D8AE75';sand.fillRect(0,0,cover.width,cover.height);
  for(let i=0;i<750;i++){sand.fillStyle=i%2?'rgba(128,85,46,.15)':'rgba(255,248,218,.4)';sand.fillRect((i*83.7)%dig.w,(i*37.1)%dig.h,2,2);}
  // Preserve cleared sand across a resize without exposing every fossil.
  for(const p of state.pieces)if(p.found){sand.save();sand.globalCompositeOperation='destination-out';sand.beginPath();sand.ellipse(p.x*dig.w,p.y*dig.h,Math.min(58,dig.w*.12),Math.min(55,dig.h*.22),0,0,7);sand.fill();sand.restore();}
}
function layout(a){
  W=a.W;H=a.H;const usable=Math.max(220,H-300);
  dig={x:16,y:92,w:W-32,h:usable*.57};
  museum={x:16,y:dig.y+dig.h+15,w:W-32,h:usable*.43};
  makeCover();
}
function reset(next=false){state=createDig(next?(state.kind+1)%3:state.kind);drag=null;last=null;active=null;fx=[];celebrated=false;makeCover();}
function bone(ctx,id,x,y,size,ghost=false){
  ctx.save();ctx.translate(x,y);ctx.scale(size/55,size/55);ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle=ghost?'#BEBAB0':'#FAF7E5';ctx.fillStyle=ghost?'rgba(45,90,61,.05)':'#FAF7E5';ctx.lineWidth=9;
  if(ghost)ctx.setLineDash([5,5]);
  if(id===0){
    ctx.beginPath();ctx.moveTo(-25,-15);ctx.lineTo(14,-18);ctx.lineTo(27,-4);ctx.lineTo(24,14);ctx.lineTo(-18,15);ctx.closePath();ctx.fill();ctx.stroke();
    if(!ghost){ctx.fillStyle='#514634';ctx.beginPath();ctx.arc(-8,-3,5,0,7);ctx.fill();ctx.fillRect(7,7,17,3);}
  }else{
    ctx.beginPath();
    if(id===1){ctx.moveTo(-26,0);ctx.lineTo(25,3);for(let i=-16;i<20;i+=12){ctx.moveTo(i,-16);ctx.lineTo(i+4,19);}}
    if(id===2){ctx.moveTo(-25,2);ctx.bezierCurveTo(-8,-22,11,25,27,-2);}
    if(id===3||id===4){ctx.moveTo(-13,-20);ctx.lineTo(0,0);ctx.lineTo(-7,23);ctx.lineTo(15,23);}
    if(id===5){ctx.moveTo(-26,10);ctx.quadraticCurveTo(0,10,28,-12);}
    ctx.stroke();
    if(!ghost){ctx.fillStyle='#E5D4AC';ctx.beginPath();ctx.arc(-24,id===5?10:0,5,0,7);ctx.fill();}
  }ctx.restore();
}
function target(p){const t=skeleton(state.kind)[p.id];return {x:museum.x+t[0]*museum.w,y:museum.y+t[1]*museum.h};}
function digPoint(p){return {x:dig.x+p.x*dig.w,y:dig.y+p.y*dig.h};}
function inBox(x,y,b){return x>=b.x&&x<=b.x+b.w&&y>=b.y&&y<=b.y+b.h;}
function scratch(x,y){
  if(!inBox(x,y,dig))return;const r=tool==='scoop'?45:32;
  sand.save();sand.globalCompositeOperation='destination-out';sand.beginPath();sand.arc(x-dig.x,y-dig.y,r,0,7);sand.fill();sand.restore();
  const ids=brush(state,(x-dig.x)/dig.w,(y-dig.y)/dig.h,r/dig.w,r/dig.h);
  if(ids.length){Sound.ding();burst(fx,x,y,['✨','🦴'],8);}
}
function down(x,y,id){
  active=id;
  for(const p of state.pieces)if(p.found&&!p.placed){
    const q=digPoint(p);if(Math.hypot(q.x-x,q.y-y)<Math.min(42,dig.w*.13)){drag={p,x,y};Sound.tap();return;}
  }
  if(tool==='new'){reset(true);return;}
  scratch(x,y);last={x,y};Sound.noise(.08,.018,900);
}
function move(x,y,id){
  if(id!==active)return;if(drag){drag.x=x;drag.y=y;return;}
  if(last){const d=Math.hypot(x-last.x,y-last.y),steps=Math.min(40,Math.max(1,Math.ceil(d/14)));for(let i=1;i<=steps;i++)scratch(last.x+(x-last.x)*i/steps,last.y+(y-last.y)*i/steps);}
  last={x,y};
}
function up(x,y,id){
  if(id!==active)return;
  if(drag){if(inBox(x,y,{x:museum.x-10,y:museum.y-20,w:museum.w+20,h:museum.h+40})){place(state,drag.p.id);const q=target(drag.p);burst(fx,q.x,q.y,['✨'],7);Sound.ding();}drag=null;}
  last=null;active=null;
}
const api=boot({title:'Dino Dig',coach:[{type:'drag',from:[.18,.18],to:[.75,.18]},{type:'drag',from:[.18,.34],to:[.8,.34]}],onResize:layout,onReset(){reset();},onDown:down,onMove:move,onUp:up,
  tick(dt,a){
    const ctx=a.ctx;ctx.fillStyle='#EFE6D6';ctx.fillRect(0,0,W,H);
    round(ctx,dig.x,dig.y,dig.w,dig.h,22,'#B98C58');ctx.save();ctx.beginPath();ctx.roundRect(dig.x,dig.y,dig.w,dig.h,22);ctx.clip();
    const size=Math.min(60,dig.w*.15);
    for(const p of state.pieces)if(!p.placed&&drag?.p!==p){const q=digPoint(p);bone(ctx,p.id,q.x,q.y,size);}
    ctx.drawImage(cover,dig.x,dig.y);ctx.restore();
    round(ctx,museum.x,museum.y,museum.w,museum.h,20,'#E0E8DB','#BBC9B7');
    for(const p of state.pieces){const q=target(p);bone(ctx,p.id,q.x,q.y,Math.min(museum.w*.15,museum.h*.48),!p.placed);}
    emoji(ctx,'🏛️',museum.x+30,museum.y+25,28);
    if(drag)bone(ctx,drag.p.id,drag.x,drag.y,size*1.15);
    if(state.complete){
      if(!celebrated){celebrated=true;burst(fx,W/2,museum.y+museum.h*.4,['❤️','✨','🦕'],22);Sound.ding();}
      emoji(ctx,['🦖','🦕','🦖'][state.kind],W/2,museum.y+museum.h*.5+Math.sin(performance.now()/700)*3,Math.min(museum.h*.8,130));
    }
    particles(ctx,fx,dt,settings.motion);
  }});
api.action('🦕','Build the dinosaur','',()=>{for(const p of state.pieces)if(p.found)place(state,p.id);Sound.ding();});
const tools=api.tray([{id:'brush',icon:'🖌️',name:'Brush the sand'},{id:'scoop',icon:'🥄',name:'Scoop the sand'},{id:'new',icon:'🥚',name:'Start a new dig'}],id=>{
  if(id==='new'){reset(true);tools.querySelectorAll('button').forEach(b=>b.classList.toggle('sel',b.dataset.id===tool));}
  else tool=id;
},tool);
