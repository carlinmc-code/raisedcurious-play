"""Generate original, isolated tuned percussion strikes, not musical sequences.
Requires numpy and ffmpeg. No recordings, models or personal data.
"""
from pathlib import Path
import tempfile, subprocess, wave, hashlib, json
import numpy as np

root=Path(__file__).resolve().parents[1]/'noises'/'sample-audio-v2'
sr=44100
# Modal ratios and decay constants approximate wood and suspended metal.
families={
    'wood-marimba': (1.35, [(1,1,.32),(4,.22,.095),(10,.09,.043),(14.8,.035,.021)], .055),
    'rainbow-xylophone': (.85, [(1,1,.15),(3,.34,.067),(6.1,.13,.032),(9.7,.055,.019)], .09),
    'tube-chime': (2.4, [(1,1,.59),(2.76,.27,.38),(5.4,.13,.25),(8.93,.07,.13)], .04),
}
manifest=[]
for name,(duration,modes,attack) in families.items():
    for midi in (60,72,84):
        f=440*2**((midi-69)/12)
        t=np.arange(round(duration*sr))/sr
        rng=np.random.default_rng(midi+sum(map(ord,name)))
        y=np.zeros_like(t)
        for ratio,amp,decay in modes:
            if f*ratio>sr*.46: continue
            y+=amp*np.sin(2*np.pi*f*ratio*t)*np.exp(-t/(decay*(261.625565/f)**.16))
        # Short, soft mallet contact; deterministic broadband transient.
        n=rng.normal(0,1,len(t)); n=np.convolve(n,[.15,.35,.35,.15],mode='same')
        y+=attack*n*np.exp(-t/.004)
        y*=np.minimum(1,t/.0025)*np.minimum(1,(duration-t)/.04)
        y*=.27/max(abs(y))
        pitch={60:'c4',72:'c5',84:'c6'}[midi]
        target=root/f'{name}-v1-{pitch}.mp3'
        with tempfile.TemporaryDirectory() as tmp:
            src=Path(tmp)/'strike.wav'
            with wave.open(str(src),'wb') as w:
                w.setnchannels(1);w.setsampwidth(2);w.setframerate(sr)
                w.writeframes((y*32767).astype('<i2').tobytes())
            subprocess.run(['ffmpeg','-loglevel','error','-y','-i',str(src),'-codec:a','libmp3lame','-b:a','64k',str(target)],check=True)
        manifest.append(dict(file=target.name,midi=midi,frequency=f,sha256=hashlib.sha256(target.read_bytes()).hexdigest(),bytes=target.stat().st_size,source='original modal percussion synthesis'))
(root.parent/'percussion-audio-v1.json').write_text(json.dumps(manifest,indent=2)+'\n')
