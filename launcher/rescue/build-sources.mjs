import fs from 'node:fs';
for(const [src,dest] of [['client.mjs','client-source.mjs'],['vendor/game-rescue.mjs','rescue-source.mjs'],['parent-panel.mjs','parent-panel-source.mjs'],['launcher-boot.mjs','launcher-boot-source.mjs'],['standalone.mjs','standalone-source.mjs']]){
 const value='export default '+JSON.stringify(fs.readFileSync(new URL(src,import.meta.url),'utf8'))+';\n';
 const p=new URL(dest,import.meta.url);if(process.argv.includes('--check')){if(fs.readFileSync(p,'utf8')!==value)throw Error(dest+' differs')}else fs.writeFileSync(p,value);
}
