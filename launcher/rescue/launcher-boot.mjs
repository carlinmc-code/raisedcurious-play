import {installGameRescue} from './client.mjs';
import {mountRescueParentPanel} from './parent-panel.mjs';
const h=window.__rcRescueHooks;if(h){
 const adapter=installGameRescue({endpoint:h.endpoint,activity:()=>h.game()?.id||'launcher',release:()=>h.release,source:'launcher',frame:()=>h.frame(),frameOrigin:()=>{const g=h.game();return g?new URL(g.url).origin:null},frameActivities:h.ids,reset:()=>h.restart(),active:()=>h.active()});
 // Keep button clear of parent settings and help; parent can always revoke.
 const sync=()=>{adapter.button.hidden=!h.active()};new MutationObserver(sync).observe(document.getElementById('settings'),{attributes:true,attributeFilter:['hidden']});sync();
 mountRescueParentPanel(document,document.getElementById('rc-rescue-settings'),adapter,h.endpoint);
}
