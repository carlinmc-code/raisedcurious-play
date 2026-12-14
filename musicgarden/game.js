import {boot,Sound,settings} from '../assets/toy.js?v=b382b1fa3ea6';
import {round,emoji,cloud,burst,particles} from '../assets/new-toys.js?v=1';
import {createGarden,plant,tickGarden,STEPS,ROWS} from './model.js?v=1';
let garden=createGarden(),tool=0,W=0,H=0,cell=40,ox=0,oy=0,clock=0,fx=[],touches=new Map();
const hues=['#C4522A','#C9922A','#8B6EA6','#2A6B8A'],icons=['🌺','🌻','🌷','🪻'];
function layout(a){W=a.W;H=a.H;cell=Math.min(86,(W-24)/STEPS,Math.max(160,H-360)/ROWS);ox=(W-cell*STEPS)/2;oy=140+Math.max(0,(H-350-cell*ROWS)/2);}
function location(x,y){const c=Math.floor((x-ox)/cell),r=Math.floor((y-oy)/cell);return c>=0&&c<STEPS&&r>=0&&r<ROWS?[c,r]:null;}
function mark(x,y,id){
  const p=location(x,y);if(!p)return;const k=p.join(',');
  const visited=touches.get(id);if(!visited||visited.has(k))return;visited.add(k);
  plant(garden,p[0],p[1],tool);if(tool!=='erase'){Sound.tone(330+p[1]*55,.12,'sine',.025);burst(fx,x,y,['✨'],3);}
}
function down(x,y,id){
  if(y>88&&y<142&&x<76){garden.bpm=76;Sound.tap();return;}
  if(y>88&&y<142&&x>W-76){garden.bpm=152;Sound.tap();return;}
  touches.set(id,new Set());mark(x,y,id);
}
function flower(ctx,f,x,y){
  const u=cell/70,wiggle=settings.motion?Math.sin(clock*2+f.row+f.col)*.035:0,pulse=1+f.pulse*.2;
  ctx.save();ctx.translate(x,y);ctx.scale(u,u);ctx.rotate(wiggle);
  ctx.strokeStyle='#5C8257';ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(0,26);ctx.quadraticCurveTo(-4,8,0,-4);ctx.stroke();
  ctx.fillStyle='#6D985F';ctx.beginPath();ctx.ellipse(-8,14,10,4,.5,0,7);ctx.ellipse(8,19,10,4,-.5,0,7);ctx.fill();
  ctx.translate(0,-8);ctx.scale(pulse,pulse);
  ctx.fillStyle=hues[f.voice];const petals=f.voice===2?5:7;
  for(let i=0;i<petals;i++){const a=i/petals*Math.PI*2;ctx.beginPath();ctx.ellipse(Math.cos(a)*13,Math.sin(a)*13,10,7,a,0,7);ctx.fill();}
  ctx.fillStyle='#FAE8A0';ctx.beginPath();ctx.arc(0,0,9,0,7);ctx.fill();ctx.fillStyle='#4A4540';ctx.beginPath();ctx.arc(-3,-1,1.4,0,7);ctx.arc(3,-1,1.4,0,7);ctx.fill();ctx.restore();
}
const api=boot({title:'Music Garden',coach:[{type:'drag',from:[.15,.38],to:[.8,.38]}],onResize:layout,
  onReset(){garden=createGarden();touches.clear();fx=[];syncButton();},onDown:down,onMove:mark,onUp(x,y,id){touches.delete(id);},
  tick(dt,a){
    clock+=dt;tickGarden(garden,dt,(f,freq)=>{Sound.tone(freq,.28,f.voice===2?'triangle':'sine',.028);});
    const ctx=a.ctx;ctx.fillStyle='#EEF3E5';ctx.fillRect(0,0,W,H);cloud(ctx,W*.24,115,.5);cloud(ctx,W*.78,110,.6);
    round(ctx,12,91,52,48,16,garden.bpm===76?'#F2DEAD':'#fff');emoji(ctx,'🐢',38,116,31);
    round(ctx,W-64,91,52,48,16,garden.bpm===152?'#F2DEAD':'#fff');emoji(ctx,'🐇',W-38,116,31);
    for(let r=0;r<ROWS;r++){round(ctx,ox-3,oy+r*cell+3,cell*STEPS+6,cell-6,16,r%2?'#D7E5CB':'#DFEAD5');}
    for(let c=0;c<STEPS;c++){
      if(garden.step===c){round(ctx,ox+c*cell+2,oy-4,cell-4,ROWS*cell+8,14,'rgba(201,146,42,.17)');}
      for(let r=0;r<ROWS;r++){ctx.fillStyle='rgba(45,90,61,.16)';ctx.beginPath();ctx.arc(ox+(c+.5)*cell,oy+(r+.5)*cell,3,0,7);ctx.fill();}
    }
    for(const f of garden.flowers.values())flower(ctx,f,ox+(f.col+.5)*cell,oy+(f.row+.5)*cell);
    const beeX=ox+((garden.step+garden.phase+.5)%STEPS)*cell;
    emoji(ctx,'🐝',beeX,oy-25+(settings.motion?Math.sin(clock*8)*4:0),Math.min(cell*.65,42));
    particles(ctx,fx,dt,settings.motion);
  }});
const play=api.action('⏸️','Pause garden','',()=>{garden.playing=!garden.playing;syncButton();Sound.ding();});
function syncButton(){play.querySelector('.ico').textContent=garden.playing?'⏸️':'▶️';play.querySelector('.lbl').textContent=garden.playing?'Pause garden':'Play garden';play.setAttribute('aria-label',garden.playing?'Pause garden':'Play garden');}
api.tray(icons.map((icon,id)=>({id,icon,name:['Plant a hibiscus','Plant a sunflower','Plant a tulip','Plant lavender'][id]})).concat([{id:'erase',icon:'🧽',name:'Clear a flower'}]),id=>{tool=id;},tool);
