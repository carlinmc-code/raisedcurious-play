// Synthetic stage only. Actual client module, no real child data.
export function demoPage(origin){return `<!doctype html><html><head><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no"><title>Game Rescue staging fixture</title></head><body style="font:17px system-ui;max-width:600px;padding:20px;margin:auto"><h1>Game Rescue test fixture</h1><p>Synthetic test only. Connect with a code created in the owner dashboard; the green restart button reports and resets the game.</p><label>Enrollment code <input id=code></label><button id=connect>Connect reporting</button><button id=disconnect>Disconnect</button><p id=state></p><div id=game style="height:200px;background:#c9e0cf;display:grid;place-items:center;font-size:48px">●</div><script type=module>
import {installGameRescue} from './client.mjs';
const $=id=>document.getElementById(id);let n=0;
const adapter=installGameRescue({endpoint:location.origin+'/',activity:()=> 'synthetic-tilt',release:()=> 'synthetic-test-1',source:'launcher',reset:()=>{$('game').textContent='●';$('state').textContent='Game restarted ('+(++n)+')'}});
$('state').textContent=adapter.connected()?'Reporting connected':'Not connected';
$('connect').onclick=async()=>{try{await adapter.enroll($('code').value.trim());$('code').value='';$('state').textContent='Reporting connected'}catch{$('state').textContent='Code invalid or expired'}};
$('disconnect').onclick=async()=>{await adapter.disconnect();$('state').textContent='Reporting disconnected'};
</script></body></html>`}
