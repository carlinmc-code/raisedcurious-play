import {readFileSync,writeFileSync} from 'node:fs';
const read=n=>readFileSync(new URL(n,import.meta.url),'utf8');
const assets=read('./assets.js').replace(/^const ASSET_URLS=.*;\n/,'');
const html=read('./shell.html')+'<script>\n'+assets+read('./curriculum.js')+'\n'+read('./game.js')+'\n</script></body></html>\n';
writeFileSync(new URL('./index.html',import.meta.url),html);
writeFileSync(new URL('./worker.mjs',import.meta.url),'const HTML = '+JSON.stringify(html)+';\nconst MEDIA_URLS='+read('./media.json').trim()+';\n'+read('./worker-template.mjs'));
