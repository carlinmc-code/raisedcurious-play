// Place this inside the existing discreet parent settings, never in the child game UI.
export function mountRescueParentPanel(doc,host,adapter,dashboard){
 const box=doc.createElement('section'),head=doc.createElement('h3'),status=doc.createElement('p'),explain=doc.createElement('p'),input=doc.createElement('input'),connect=doc.createElement('button'),disconnect=doc.createElement('button'),link=doc.createElement('a');
 head.textContent='Game Rescue';explain.textContent='Optional device reports. Restart works without reporting. No camera, microphone or family progress data are sent.';
 input.type='text';input.autocomplete='off';input.spellcheck=false;input.setAttribute('aria-label','One-time reporting code');input.placeholder='Reporting code';
 connect.type=disconnect.type='button';connect.textContent='Connect reporting';disconnect.textContent='Disconnect and clear queued reports';link.href=new URL('/admin/',dashboard).href;link.textContent='Open private support dashboard';link.rel='noopener noreferrer';link.target='_blank';
 const refresh=()=>{status.textContent=adapter.connected()?'Reporting enabled on this device':'Reporting disabled';disconnect.hidden=!adapter.connected()};
 connect.onclick=async()=>{connect.disabled=true;try{await adapter.enroll(input.value.trim());input.value='';refresh()}catch{status.textContent='Code invalid, expired or storage unavailable'}finally{connect.disabled=false}};
 disconnect.onclick=async()=>{await adapter.disconnect();refresh()};
 box.append(head,status,explain,link,input,connect,disconnect);host.append(box);refresh();return box;
}
