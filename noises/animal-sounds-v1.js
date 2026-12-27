'use strict';
// Original, generated animal clips. Fetch/decode once; play with the same
// AudioContext as Kit, avoiding a second autoplay gate in iPad Safari.
function createAnimalSounds(sound, fetcher = fetch) {
  const ids=['cow','hen','pig','sheep','horse','dog','cat','duck','goat','turkey','mouse','bee'];
  const raw=new Map(), decoded=new Map();
  let current=null, generation=0;
  function bytes(id) {
    if (!ids.includes(id)) return Promise.reject(new Error('Unknown animal'));
    if (!raw.has(id)) {
      const pending=fetcher('/noises/animal-audio-v1/'+id+'.mp3').then(r=>{
        if (!r.ok || !/^audio\//i.test(r.headers.get('content-type')||'')) throw new Error('Animal audio unavailable');
        return r.arrayBuffer();
      }).catch(e=>{raw.delete(id);throw e;});
      raw.set(id,pending);
    }
    return raw.get(id);
  }
  function buffer(id,ctx) {
    if (!decoded.has(id)) {
      const pending=bytes(id).then(b=>ctx.decodeAudioData(b.slice(0))).catch(e=>{decoded.delete(id);throw e;});
      decoded.set(id,pending);
    }
    return decoded.get(id);
  }
  function preload() { for (const id of ids) bytes(id).catch(()=>{}); }
  function warm() {
    sound.unlock();
    if (sound.ctx) for (const id of ids) buffer(id,sound.ctx).catch(()=>{});
  }
  function stop() {
    generation++;
    if (!current) return;
    const {src,gain,ctx}=current;
    current=null;
    try {
      const now=ctx.currentTime;
      gain.gain.cancelScheduledValues(now);
      gain.gain.setTargetAtTime(0,now,.005);
      src.stop(now+.02);
    } catch (_) {}
  }
  async function play(id) {
    stop();
    if (!sound.on) return false;
    sound.unlock();
    const ctx=sound.ctx, ticket=generation;
    if (!ctx) return false;
    try {
      const clip=await buffer(id,ctx);
      if(ticket!==generation || !sound.on || ctx.state==='closed' || document.hidden) return false;
      // A suspended context queues only the latest clip while Safari resumes.
      // Discard stale requests on a visibility change, another pad or kit change.
      const src=ctx.createBufferSource(),gain=ctx.createGain();
      src.buffer=clip;
      gain.gain.value=.82;
      src.connect(gain);gain.connect(ctx.destination);
      const voice={src,gain,ctx};
      src.onended=()=>{if(current===voice)current=null;try{src.disconnect();gain.disconnect();}catch(_){}};
      current=voice;src.start(0);return true;
    } catch(_) {return false;}
  }
  return {preload,warm,stop,play};
}
