import {boot,Sound,settings,clamp} from '../assets/toy.js?v=7912eea2a343';
import {round,emoji,cloud,burst,particles} from '../assets/new-toys.js?v=1';
import {createHarbor,HULLS,LOADS,load,tickHarbor} from './model.js?v=1';
let harbor=createHarbor(),tool='crate',W=0,H=0,water=300,area=400,clock=0,fx=[],moving=null;
function layout(a){W=a.W;H=a.H;area=Math.max(180,H-300);water=96+area*.57;}
function down(x,y,id){
  if(y<86||y>H-205)return;
  const hull=HULLS[harbor.hull],width=W*hull.width,bx=W*harbor.x,by=water+harbor.y*area;
  if(tool==='fan'){harbor.wind=x < bx ? .6 : -.6;burst(fx,x,y,['💨'],4);Sound.whoosh();return;}
  if(tool==='sail'){harbor.sail=!harbor.sail;Sound.tap();return;}
  if(y>by+25&&Math.abs(x-bx)<width*.65){moving=id;return;}
  const offset=clamp((x-bx)/(width*.42),-.8,.8);
  load(harbor,tool,offset);Sound.splash();burst(fx,bx+offset*width*.4,by-35,['💧'],4);
}
function boat(ctx){
  const hull=HULLS[harbor.hull],w=W*hull.width,h=w*.25,x=W*harbor.x,y=water+harbor.y*area+(settings.motion?Math.sin(clock*1.6)*2:0);
  ctx.save();ctx.translate(x,y);ctx.rotate(harbor.angle);
  if(harbor.sail){
    ctx.strokeStyle='#6E5944';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(0,-h-70);ctx.stroke();
    ctx.fillStyle='#FAF7F0';ctx.beginPath();ctx.moveTo(5,-h-65);ctx.lineTo(w*.34,-14);ctx.lineTo(5,-14);ctx.closePath();ctx.fill();
    ctx.fillStyle='#E9C16C';ctx.beginPath();ctx.moveTo(-5,-h-47);ctx.lineTo(-w*.26,-16);ctx.lineTo(-5,-16);ctx.closePath();ctx.fill();
    ctx.fillStyle=hull.color;ctx.beginPath();ctx.moveTo(0,-h-73);ctx.lineTo(24,-h-65);ctx.lineTo(0,-h-58);ctx.fill();
  }
  for(let i=0;i<harbor.cargo.length;i++){
    const p=harbor.cargo[i],px=p.offset*w*.4,py=-17-Math.floor(i/4)*22-Math.max(0,1-p.age*4)*35;
    emoji(ctx,LOADS[p.kind].icon,px,py,Math.min(35,w*.22));
  }
  ctx.fillStyle=hull.color;ctx.beginPath();ctx.moveTo(-w*.52,0);ctx.lineTo(w*.52,0);ctx.quadraticCurveTo(w*.34,h,-w*.25,h);ctx.quadraticCurveTo(-w*.4,h,-w*.52,0);ctx.fill();
  ctx.strokeStyle='#E8C379';ctx.lineWidth=5;ctx.beginPath();ctx.moveTo(-w*.5,0);ctx.lineTo(w*.5,0);ctx.stroke();
  ctx.fillStyle='#FAF7F0';for(const u of [-.22,0,.22]){ctx.beginPath();ctx.arc(w*u,h*.4,Math.min(6,w*.04),0,7);ctx.fill();}
  if(harbor.rescue>0)emoji(ctx,'🛟',w*.35,h*.35,38);
  ctx.restore();
}
const api=boot({title:'Boat Harbor',coach:[{type:'tap',x:.5,y:.38},{type:'tap',x:.34,y:.38}],onResize:layout,
  onReset(){harbor=createHarbor();fx=[];},onDown:down,onMove(x,y,id){if(moving===id)harbor.x=clamp(x/W,.25,.75);},onUp(x,y,id){if(moving===id)moving=null;},
  tick(dt,a){
    clock+=dt;tickHarbor(harbor,dt,()=>{Sound.pop();burst(fx,W*harbor.x,water,['💧','🛟'],12);});
    const ctx=a.ctx;ctx.fillStyle='#DCEEF0';ctx.fillRect(0,0,W,H);cloud(ctx,W*.22,125,.65);cloud(ctx,W*.76,108,.9);
    emoji(ctx,'🏠',W*.09,water-40,65);emoji(ctx,'🌳',W*.91,water-40,75);
    ctx.fillStyle='#CFDDBF';ctx.fillRect(0,water-10,W,30);
    const sea=ctx.createLinearGradient(0,water,0,H);sea.addColorStop(0,'#8FC4CA');sea.addColorStop(1,'#2A6B8A');ctx.fillStyle=sea;ctx.fillRect(0,water,W,H-water);
    ctx.strokeStyle='rgba(255,255,255,.3)';ctx.lineWidth=2;
    for(let row=0;row<5;row++){ctx.beginPath();for(let x=0;x<=W;x+=8){const y=water+row*34+Math.sin(x/42+clock*(settings.motion?1:0)+row)*3;x?ctx.lineTo(x,y):ctx.moveTo(x,y);}ctx.stroke();}
    ctx.fillStyle='#9A7756';ctx.fillRect(0,water+35,Math.min(60,W*.14),15);ctx.fillRect(18,water+38,8,55);
    boat(ctx);
    for(const p of harbor.floaters){ctx.save();ctx.globalAlpha=Math.min(1,2.5-p.age);emoji(ctx,LOADS[p.kind].icon,W*p.x+p.offset*40,water+45+p.age*10,27);ctx.restore();}
    if(Math.abs(harbor.wind)>.05){ctx.strokeStyle='rgba(255,255,255,.8)';ctx.lineWidth=3;for(let i=0;i<4;i++){const x=(clock*harbor.wind*100+i*93+W*10)%W,y=water-65-i*15;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+Math.sign(harbor.wind)*36,y);ctx.stroke();}}
    particles(ctx,fx,dt,settings.motion);
  }});
api.action('🛶','Change boat','',()=>{harbor.hull=(harbor.hull+1)%HULLS.length;harbor.overload=0;Sound.ding();});
api.tray([{id:'crate',icon:'📦',name:'Load a crate'},{id:'apple',icon:'🍎',name:'Load an apple'},{id:'elephant',icon:'🐘',name:'Load an elephant'},{id:'sail',icon:'⛵',name:'Raise or lower the sail'},{id:'fan',icon:'💨',name:'Blow a breeze'}],id=>{tool=id;},tool);
