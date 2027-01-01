// Candidate for the CURRENT launcher-entry wrapper. Does not touch Family Progress.
// Apply only when a staged exact launcher snapshot has passed these anchors.
export function injectLauncherRescue(html,{endpoint,release,catalog}){
 const url=new URL(endpoint);
 if(url.protocol!=='https:'||url.pathname!=='/'||url.search||url.hash||!/^[a-z0-9.-]{1,64}$/.test(release))throw Error('Invalid deployment config');
 const anchors=['function mountGame(g){','let state=persisted(),games=FALLBACK,filter=','<h3>Privacy</h3>','</body>'];
 if(anchors.some(a=>html.split(a).length!==2))throw Error('Launcher markup changed; do not deploy');
 const known=Object.fromEntries(catalog.map(x=>[x.id,x.url]));
 const data=JSON.stringify({endpoint:url.href,release,known}).replace(/</g,'\\u003c');
 const script='<script>(()=>{const config='+data+';const get=()=>currentGame&&config.known[currentGame.id]===currentGame.url?{id:currentGame.id,url:currentGame.url}:null;window.__rcRescueHooks=Object.freeze({endpoint:config.endpoint,release:config.release,ids:Object.keys(config.known),game:get,frame:()=>get()?frame:null,restart:()=>{if(currentGame)mountGame(currentGame);else location.reload()},active:()=>document.getElementById("settings").hidden})})();</script><script type="module" src="/rescue/launcher-boot.mjs"></script>';
 return html.replace(anchors[2],'<div id="rc-rescue-settings"></div>'+anchors[2]).replace('</body>',script+'</body>');
}
