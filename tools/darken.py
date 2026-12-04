#!/usr/bin/env python3
"""Passata finale "alla Limbo": suoni asciutti, ovattati e bassi, come sentiti da dietro un panno.
Ordine: gen_audio.py -> import_real_audio.py -> darken.py (una volta sola: ogni esecuzione filtra di nuovo)."""
import glob, os, re, subprocess, tempfile
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio')
LP = {'step': 2300, 'jump': 2400, 'land': 2400, 'cloth': 2600, 'thud': 1800, 'splash': 3000, 'wade': 2800, 'swim': 2800, 'plunge': 2600,
      'snap': 3200, 'crack': 3000, 'debris': 3200, 'click': 3200, 'chime': 4200, 'boom': 1400, 'rumble': 1200, 'collapse': 1600,
      'creak': 2600, 'drip': 3800, 'clink': 4200, 'keys': 4200, 'clock': 3200, 'glass': 4200, 'beat': 700, 'rewind': 3200, 'ping': 4200}
HP = 45
for f in sorted(glob.glob(os.path.join(D, '*.mp3'))):
    base = re.sub(r'(_\d+)?\.mp3$', '', os.path.basename(f))
    key = 'step' if base.startswith('step') else base
    fc = LP.get(key, 3500)
    with tempfile.TemporaryDirectory() as td:
        w = os.path.join(td, 'x.wav')
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', f, '-af', f'highpass=f={HP},lowpass=f={fc}:poles=2,lowpass=f={fc * 1.6:.0f}', w], check=True)
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', w, '-ac', '1', '-b:a', '112k', f], check=True)
    print(os.path.basename(f), fc)
