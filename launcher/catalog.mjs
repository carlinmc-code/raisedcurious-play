export const PLAY_ORIGIN='https://play.raisedcurious.com/';
export const REGISTRY_URL=PLAY_ORIGIN+'launcher/catalog.external.json';
const CATEGORIES=['Learn','Animals','Build','Move','Create','Science','Christmas','Play together','Explore'];
const featuredSlugs=new Set(['dinodig','trainyard','bubbles','farm']);
const groupBySlug={
  bugs:'Animals',bees:'Animals',balance:'Animals',creature:'Animals',frogworld:'Animals',farm:'Animals',dinodig:'Animals',ecosystem:'Animals',
  topple:'Build',marbles:'Build',marbles2:'Build',pipes:'Build',bridge:'Build',machines:'Build',marblerun:'Build',stack:'Build',factory:'Build',dominoes:'Build',contraption:'Build',trainyard:'Build',dropzone:'Build',
  tilt:'Move',dancers:'Move',ricochet:'Move',launch:'Move',orbit:'Science',magnet:'Science',weather:'Science',light:'Science',wind:'Science',circuit:'Science',chemistry:'Science',predict:'Science',sound:'Science',
  paint:'Create',noises:'Create',musicgarden:'Create',shadowpuppets:'Create',sand:'Explore',pour:'Explore',bubbles:'Explore',boatharbor:'Explore',peekaboo:'Learn',sorter:'Learn',connectfour:'Play together',tictactoe:'Play together'
};
export function parsePlay(html){
  // Play's catalog is a literal array of five-string tuples. Parse literals, never execute remote JavaScript.
  let start=html.search(/\b(?:const|let|var)\s+games\s*=\s*\[/);
  if(start<0)return [];
  let i=html.indexOf('[',start),rows=[];
  function skip(){while(/\s/.test(html[i]||'')&&i<html.length)i++}
  function take(c){skip();if(html[i]!==c)throw Error('Invalid catalog');i++}
  function str(){skip();const q=html[i++];if(q!=="'"&&q!=='"')throw Error('Nonliteral');let s='';while(i<html.length&&s.length<1000){let c=html[i++];if(c===q)return s;if(c==='\\'){const n=html[i++];if(n==='n')s+='\n';else if(n==='t')s+='\t';else if(n==='r')s+='\r';else if(n==='u'){const hex=html.slice(i,i+4);if(!/^[0-9a-f]{4}$/i.test(hex))throw Error('Unicode');s+=String.fromCharCode(parseInt(hex,16));i+=4}else if(n==='x'){const hex=html.slice(i,i+2);if(!/^[0-9a-f]{2}$/i.test(hex))throw Error('Hex');s+=String.fromCharCode(parseInt(hex,16));i+=2}else s+=n;}else s+=c}throw Error('String length')}
  try{take('[');skip();while(html[i]!==']'&&rows.length<500){take('[');const r=[];for(let n=0;n<5;n++){if(n)take(',');r.push(str())}take(']');rows.push(r);skip();if(html[i]===','){i++;skip()}else if(html[i]!==']')throw Error('Delimiter')}take(']');return rows}catch{return []}
}
function clean(s,n){return typeof s==='string'?s.trim().slice(0,n):''}
export function categoryFor(slug,badge){return groupBySlug[slug]||(/MOTION|MOVE|SPACE/.test(badge)?'Move':/BUILD|ENGINEERING|MACHINES/.test(badge)?'Build':/NATURE|BIOLOGY|ANIMALS/.test(badge)?'Animals':/MUSIC|ART|SOUND|CREATE/.test(badge)?'Create':/PHYSICS|SCIENCE|ELECTRICITY|CHEMISTRY|OPTICS/.test(badge)?'Science':/MATCH|COLORS|LEARN/.test(badge)?'Learn':'Explore')}
export function playGames(rows){
  const out=[];
  for(let row of rows){if(!Array.isArray(row)||row.length!==5)continue;let [icon,title,description,path,badge]=row;const p=clean(path,100);
    if(!/^[a-z0-9][a-z0-9-]*\/$/i.test(p)||!clean(title,80))continue;
    let slug=p.slice(0,-1);out.push({id:'play-'+slug,title:clean(title,80),icon:clean(icon,20)||'🎮',description:clean(description,180),url:new URL(p,PLAY_ORIGIN).href,category:categoryFor(slug,clean(badge,80)),featured:featuredSlugs.has(slug),little:badge.startsWith('LITTLE'),new:badge.includes('NEW')});
  }return out
}
export function validateExternal(obj){
  if(!obj||!Array.isArray(obj.games))return null;
  const out=[];
  for(let item of obj.games.slice(0,150)){
    try{let id=clean(item.id,80),title=clean(item.title,80),url=new URL(item.url);
      if(!/^[a-z0-9][a-z0-9-]*$/.test(id)||id.startsWith('play-')||!title||url.protocol!=='https:'||url.username||url.password||url.port||(!url.hostname.endsWith('.raisedcurious.com')&&url.hostname!=='raisedcurious.com')||url.hostname==='launch.raisedcurious.com'||url.hash||url.search)continue;
      // Explicit denylist for non-child properties; new entries still require explicit registration.
      if(['shop','roots','legacy','nearby','mystery','parlour','jury','table','faces','campfire'].some(h=>url.hostname===h+'.raisedcurious.com'))continue;
      out.push({id,title,icon:clean(item.icon,20)||'🎮',description:clean(item.description,180),url:url.href,category:CATEGORIES.includes(item.category)?item.category:'Explore',featured:item.featured===true,camera:item.camera===true&&['wiggle-world.raisedcurious.com','wiggle-world2.raisedcurious.com'].includes(url.hostname),grownup:item.grownup===true});
    }catch{}
  }return out
}
export function merge(external,play){let ids=new Set(),urls=new Set();return [...external,...play].filter(x=>{if(ids.has(x.id)||urls.has(x.url))return false;ids.add(x.id);urls.add(x.url);return true})}
