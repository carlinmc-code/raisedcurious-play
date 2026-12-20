import {readFile,writeFile} from 'node:fs/promises';
const read=n=>readFile(new URL(n,import.meta.url),'utf8');
let [html,game,css,art,worker]=await Promise.all(['index.html','game.js','style.css','art.json','worker-template.mjs'].map(read));
let data=JSON.parse(art);if(data.forest.length!==18||data.snowbell.length!==18||![...data.forest,...data.snowbell].every(x=>x.startsWith('https://v3b.fal.media/')))throw Error('Forest assets missing');
await writeFile(new URL('worker.mjs',import.meta.url),`const HTML=${JSON.stringify(html)};\nconst GAME=${JSON.stringify(game)};\nconst CSS=${JSON.stringify(css)};\nconst ART=${JSON.stringify(data)};\n${worker}`);
