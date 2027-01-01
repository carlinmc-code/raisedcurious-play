// Integration entry point for each reviewed game. No auto-adoption or remote runtime.
import {installGameRescue} from './client.mjs';
import {mountRescueParentPanel} from './parent-panel.mjs';
export function installStandaloneRescue({activity,release,endpoint,settingsHost,reset,canvasSelector=null,active=()=>true,allowedParent='https://launch.raisedcurious.com'}){
 if(!/^[a-z0-9-]{1,64}$/.test(activity)||!/^[a-z0-9.-]{1,64}$/.test(release)||!settingsHost)throw Error('Explicit reviewed game settings and version required');
 const adapter=installGameRescue({activity:()=>activity,release:()=>release,endpoint,reset,canvasSelector,active,allowedParent});
 mountRescueParentPanel(document,settingsHost,adapter,endpoint);
 // Play embeds may replace an older local button only after compatibility review.
 // If a game has camera/mic/child artwork, leave canvasSelector null.
 return adapter;
}
