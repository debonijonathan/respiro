#!/usr/bin/env python3
"""Sostituisce in audio/ i suoni sintetizzati con registrazioni vere (Kenney, CC0).
Sorgenti (da clonare in una cartella a parte):
  https://github.com/Boyquotes/kenney-impact-sounds-for-godot   (Kenney Impact Sounds)
  https://github.com/Boyquotes/kenney-rpg-audio-for-godot       (Kenney RPG Audio)
Uso: python3 tools/import_real_audio.py <cartella con i due repo clonati: ki/ e kr/>"""
import glob, os, subprocess, sys, wave, tempfile
import numpy as np

SRC = sys.argv[1] if len(sys.argv) > 1 else '.'
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio')
KI = os.path.join(SRC, 'ki', 'addons', 'kenney impact sounds')
KR = os.path.join(SRC, 'kr', 'addons', 'kenney rpg audio')

def pick(d, pat, n=5): return sorted(glob.glob(os.path.join(d, pat)))[:n]

# nome -> (lista file, velocita' di riproduzione: <1 piu' grave e lungo)
MAP = {
 'step_stone': (pick(KI, 'footstep_concrete_*.ogg'), 1.0),
 'step_wood': (pick(KI, 'footstep_wood_*.ogg', 3) + pick(KR, 'footstep_[0-4].ogg', 2), 1.0),
 'step_grass': (pick(KI, 'footstep_grass_*.ogg'), 1.0),
 'step_metal': (pick(KI, 'impact_metal_light_*.ogg'), 0.8),
 'jump': (pick(KR, 'cloth_[12].ogg', 2), 1.15),
 'land': (pick(KI, 'impact_soft_medium_*.ogg'), 1.0),
 'cloth': (pick(KR, 'cloth_[1-4].ogg', 4) + pick(KR, 'cloth_belt.ogg', 1), 1.0),
 'thud': (pick(KI, 'impact_soft_heavy_*.ogg', 4), 0.9),
 'snap': (pick(KI, 'impact_wood_light_*.ogg'), 1.0),
 'debris': (pick(KI, 'impact_mining_*.ogg'), 0.9),
 'click': (pick(KR, 'metal_click.ogg', 1) + pick(KR, 'metal_latch.ogg', 1) + pick(KI, 'impact_plate_light_000.ogg', 1), 1.0),
 'chime': (pick(KI, 'impact_bell_heavy_*.ogg', 4), 1.0),
 'crack': (pick(KI, 'impact_wood_heavy_*.ogg', 4), 1.0),
 'glass': (pick(KI, 'impact_glass_heavy_*.ogg', 4), 1.0),
 'creak': (pick(KR, 'creak_[1-3].ogg', 3), 1.0),
 'clink': (pick(KI, 'impact_tin_medium_*.ogg', 4), 1.0),
 'keys': (pick(KR, 'handle_coins.ogg', 1) + pick(KR, 'handle_coins_2.ogg', 1), 1.0),
}

def convert(src, dst, speed):
    with tempfile.TemporaryDirectory() as td:
        w = os.path.join(td, 'x.wav')
        af = 'silenceremove=start_periods=1:start_threshold=-55dB,areverse,silenceremove=start_periods=1:start_threshold=-55dB,areverse'
        if speed != 1.0: af = f'asetrate=44100*{speed},aresample=44100,' + af
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', src, '-ac', '1', '-ar', '44100', '-af', af, w], check=True)
        with wave.open(w) as f: x = np.frombuffer(f.readframes(f.getnframes()), '<i2').astype(float) / 32768
        x -= x.mean(); x = x / (np.abs(x).max() + 1e-9) * 0.89
        n = min(len(x), int(0.02 * 44100)); x[-n:] *= np.linspace(1, 0, n)
        with wave.open(w, 'wb') as f:
            f.setnchannels(1); f.setsampwidth(2); f.setframerate(44100); f.writeframes((x * 32767).astype('<i2').tobytes())
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', w, '-b:a', '112k', dst], check=True)

for name, (files, speed) in MAP.items():
    if not files: print('MANCA', name); continue
    for f in glob.glob(os.path.join(OUT, name + '*.mp3')): os.remove(f)
    for i, src in enumerate(files):
        convert(src, os.path.join(OUT, (name if i == 0 else f'{name}_{i}') + '.mp3'), speed)
    print(name, len(files))
