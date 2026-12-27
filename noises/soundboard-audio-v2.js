'use strict';
// Same-origin, generated samples; use Kit's existing iOS-unlocked AudioContext.
function createPadSounds(sound, fetcher = fetch) {
  const raw = new Map(), decoded = new Map(), pending = new Map(), voices = new Map();
  let decodeContext = null, generation = 0;
  function bytes(id) {
    if (!/^[a-z0-9-]+$/.test(id)) return Promise.reject(new Error('Invalid sample'));
    if (!raw.has(id)) {
      const request = fetcher('/noises/sample-audio-v2/' + id + '.mp3').then(r => {
        if (!r.ok || !/^audio\//i.test(r.headers.get('content-type') || '')) throw new Error('Sample unavailable');
        return r.arrayBuffer();
      }).catch(e => { raw.delete(id); throw e; });
      raw.set(id, request);
    }
    return raw.get(id);
  }
  function buffer(id, ctx) {
    if (decodeContext !== ctx) { decoded.clear(); decodeContext = ctx; }
    if (!decoded.has(id)) {
      const request = bytes(id).then(b => ctx.decodeAudioData(b.slice(0))).catch(e => {
        if (decoded.get(id) === request) decoded.delete(id);
        throw e;
      });
      decoded.set(id, request);
    }
    return decoded.get(id);
  }
  const ids = pads => [...new Set(pads.map(p => p.sample).filter(Boolean))];
  async function preload(pads) {
    const list = ids(pads);
    // Four small requests at a time rather than saturating a mobile connection.
    for (let i = 0; i < list.length; i += 4)
      await Promise.all(list.slice(i, i+4).map(id => bytes(id).catch(() => {})));
  }
  function warm(pads) {
    sound.unlock();
    if (sound.ctx) for (const id of ids(pads)) buffer(id, sound.ctx).catch(() => {});
  }
  function stopVoice(key) {
    const voice = voices.get(key);
    if (!voice) return;
    voices.delete(key);
    const {src,gain,ctx} = voice;
    try {
      gain.gain.cancelScheduledValues(ctx.currentTime);
      gain.gain.setTargetAtTime(0, ctx.currentTime, .004);
      src.stop(ctx.currentTime + .018);
    } catch (_) {}
  }
  function stop() {
    generation++; pending.clear();
    for (const key of [...voices.keys()]) stopVoice(key);
  }
  async function play(kit, pad, index) {
    if (!sound.on || document.hidden) { stop(); return false; }
    sound.unlock();
    const ctx = sound.ctx;
    if (!ctx || ctx.state === 'closed') return false;
    // Space effects replace one another. Drums and tuned kits support chords.
    if (kit === 'space') stop();
    const key = kit + ':' + index, ticket = {generation};
    stopVoice(key); pending.delete(key);
    while (pending.size >= 4) pending.delete(pending.keys().next().value);
    pending.set(key, ticket);
    try {
      const clip = await buffer(pad.sample, ctx);
      if (pending.get(key) !== ticket || generation !== ticket.generation ||
          !sound.on || document.hidden || sound.ctx !== ctx || ctx.state === 'closed') return false;
      pending.delete(key);
      while (voices.size >= 4) stopVoice(voices.keys().next().value);
      const src = ctx.createBufferSource(), gain = ctx.createGain();
      src.buffer = clip; src.playbackRate.value = pad.rate || 1;
      gain.gain.value = kit === 'space' ? .83 : .69;
      src.connect(gain); gain.connect(ctx.destination);
      const voice = {src,gain,ctx};
      src.onended = () => {
        if (voices.get(key) === voice) voices.delete(key);
        try { src.disconnect(); gain.disconnect(); } catch (_) {}
      };
      voices.set(key, voice); src.start(0); return true;
    } catch (_) { return false; }
    finally { if (pending.get(key) === ticket) pending.delete(key); }
  }
  return {preload, warm, play, stop};
}
