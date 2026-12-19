"""Prepare offline mono footfall recordings. See public/licenses/footsteps.txt."""
from pathlib import Path
import base64
import json
import subprocess
import sys
import numpy as np

root = Path(__file__).resolve().parents[1]
folder = Path(sys.argv[1])
clips = {}
for surface in ['hard','sand','water']:
    clips[surface] = []
    for i in range(1,4):
        path = folder/f'default_{surface}_footstep.{i}.ogg'
        raw = subprocess.check_output(['ffmpeg','-loglevel','error','-i',str(path),
              '-af','highpass=f=55,lowpass=f=6800','-ac','1','-ar','16000','-f','f32le','-'])
        data = np.frombuffer(raw,dtype='<f4')
        start = max(0,np.argmax(np.abs(data)>.07*np.max(np.abs(data)))-140)
        data = data[start:start+(8400 if surface=='water' else 4480)].copy()
        data[:80] *= np.linspace(0,1,80)
        data[-580:] *= np.linspace(1,0,580)
        data *= .81/np.max(abs(data))
        clips[surface].append(base64.b64encode((data*32767).astype('<i2')).decode())
(root/'src/footfalls.json').write_text(json.dumps(clips)+'\n')
