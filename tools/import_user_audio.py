#!/usr/bin/env python3
"""Taglia i file scaricati da Freesound (CC0) in singoli eventi e li mette in audio/.
Uso: python3 tools/import_user_audio.py <cartella con i .wav> <cartella con il pacchetto Kenney RPG Audio (Audio/*.ogg)>
Ordine pipeline: gen_audio.py -> import_real_audio.py -> import_user_audio.py -> darken.py"""
import glob, os, subprocess, sys, tempfile, wave
import numpy as np
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from seg import load, events

UP = sys.argv[1]; KR = sys.argv[2] if len(sys.argv) > 2 else ''; QV = sys.argv[3] if len(sys.argv) > 3 else ''; KI = sys.argv[4] if len(sys.argv) > 4 else ''
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio'); SR = 44100
def src(key): return sorted(glob.glob(os.path.join(UP, f'*{key}*.wav')) + glob.glob(os.path.join(UP, f'*{key}*.ogg')))[0]
def fade(x, a=0.02, b=0.05):
    x = x.copy(); na, nb = int(a * SR), int(b * SR); x[:na] *= np.linspace(0, 1, na); x[-nb:] *= np.linspace(1, 0, nb); return x
def kl(d, pat, n=9): return [load(f) for f in sorted(glob.glob(os.path.join(d, pat)))[:n]] if d else []

def norm(x, fade=0.02):
    x = x - x.mean(); x = x / (np.abs(x).max() + 1e-9) * 0.89; n = min(len(x), int(fade * SR)); x[-n:] *= np.linspace(1, 0, n); return x
def pitch(x, f):  # cambia velocita' (e tono) ricampionando
    idx = np.arange(0, len(x) - 1, f); return np.interp(idx, np.arange(len(x)), x)
def cut(x, a, b): return x[int(a * SR):int(b * SR)]
def write(name, i, x):
    fn = os.path.join(OUT, (name if i == 0 else f'{name}_{i}') + '.mp3')
    with tempfile.TemporaryDirectory() as td:
        w = os.path.join(td, 'x.wav')
        with wave.open(w, 'wb') as f: f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((norm(x) * 32767).astype('<i2').tobytes())
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', w, '-b:a', '112k', fn], check=True)
def put(name, clips):
    for f in glob.glob(os.path.join(OUT, name + '.mp3')) + glob.glob(os.path.join(OUT, name + '_[0-9].mp3')): os.remove(f)
    for i, c in enumerate(clips[:5]): write(name, i, c)
    print(name, min(5, len(clips)))
def ev(key, n=5, **kw):
    x = load(src(key)); e = events(x, **kw); return x, e
def clips_from(key, n=5, pkmin=0.0, lenmin=0.0, **kw):
    x, e = ev(key, **kw); out = []
    for a, b, p in e:
        if p >= pkmin and (b - a) >= lenmin: out.append(cut(x, a, b))
    return out[:n]
def windows(key, n, d, lo=0, hi=None):  # finestre di durata d con piu' energia, distanziate
    x = load(src(key)); w = int(d * SR); hi = hi or len(x) / SR; r = []
    step = int(0.1 * SR); sc = [(np.sqrt((x[i:i + w] ** 2).mean()), i) for i in range(int(lo * SR), int(hi * SR) - w, step)]
    sc.sort(reverse=True); used = []
    for s, i in sc:
        if all(abs(i - j) > w * 1.5 for j in used): used.append(i); r.append(x[i:i + w])
        if len(r) >= n: break
    return r

put('step_stone', clips_from('fission9', 5, maxlen=0.5))
put('step_metal', clips_from('hello_flowers', 5, pkmin=0.45, lenmin=0.2, maxlen=0.5))
put('step_wet', clips_from('patchytherat', 5, pkmin=0.2, lenmin=0.12, maxlen=0.5))
g = load(src('owlstorm')); put('step_grass', [g, pitch(g, 0.92), pitch(g, 1.08), pitch(g, 1.0)[: int(0.35 * SR)] * 0.9])
w = cut(load(src('rudmer_rotteveel')), 0, 0.5); wood = [w, pitch(w, 0.9), pitch(w, 1.1)]
for k in (1, 3):
    p = os.path.join(KR, f'footstep0{k}.ogg')
    if os.path.exists(p): wood.append(load(p))
put('step_wood', wood)
s = cut(load(src('morganveilleux')), 0, 1.1); lx = clips_from('launemax', 6, maxlen=0.6)
put('splash', [s, pitch(s, 0.9), pitch(s, 1.12), lx[0]] if lx else [s])
put('wade', [c for c in lx[1:]] + clips_from('patchytherat', 2, pkmin=0.3, lenmin=0.1, maxlen=0.5)[:2])
p = load(src('epicwizard')); put('swim', [p, pitch(p, 0.85), pitch(p, 1.2)])
put('plunge', clips_from('nikhill', 2, maxlen=1.4))
t = load(src('breviceps')); put('thud', [t, pitch(t, 0.85), pitch(t, 0.7)])
put('land', clips_from('kooust', 5, pkmin=0.6, maxlen=0.5)[:5])
put('cloth', windows('khenshom', 5, 0.6, 1, 36))
put('jump', windows('khenshom', 3, 0.25, 1, 36))
d = load(src('iwanplays')); put('debris', clips_from('iwanplays', 2, maxlen=1.3) + [cut(d, 0, 1.6)])
put('snap', clips_from('shutup_outcast', 5, pkmin=0.45, maxlen=0.5))

# ---- secondo lotto ----
cr = load(src('ingudios')); put('creak', [cr, pitch(cr, 0.9), pitch(cr, 1.12)] + kl(KR, 'creak[12].ogg', 2))
put('click', [load(src('breviceps__normal-click'))] + kl(KR, 'metalClick.ogg', 1) + kl(KR, 'metalLatch.ogg', 1) + kl(KI, 'impactPlate_light_000.ogg', 1))
eq = load(src('bolkmar')); put('rumble', [fade(c, 0.4, 0.9) for c in windows('bolkmar', 3, 3.2)])
ci = load(src('deleted_user_3277771')); put('boom', [fade(cut(ci, 0, 3.0), 0.002, 0.8), fade(pitch(cut(ci, 0, 3.4), 0.85), 0.002, 0.8)])
qb = load(src('cheetahzbrain')); put('collapse', [fade(cut(qb, 0, 4.6), 0.01, 0.9)] + [fade(c, 0.1, 0.9) for c in windows('bolkmar', 1, 3.6)])
gl = load(src('c_rogers')); put('glass', [gl, pitch(gl, 0.88), pitch(gl, 1.1)] + kl(KI, 'impactGlass_heavy_00[01].ogg', 2))
put('beat', [load(src('lunardrive__single-heartbeat'))])
dr = load(src('lunardrive__drip')); put('drip', [cut(dr, 0, 1.6), pitch(cut(dr, 0, 1.6), 0.88), pitch(cut(dr, 0, 1.6), 1.15), pitch(cut(dr, 0, 1.6), 1.35)])
qv = lambda n: [load(f) for f in sorted(glob.glob(os.path.join(QV, f'*{n}*.wav')))[:1]] if QV else []
put('chime', [fade(cut(c, 0, 2.0), 0.002, 0.6) for c in qv('bright-bell') + qv('gentle-reminder-chime') + qv('singing-bowl-strike') + qv('shine-chime')])
put('ping', [fade(cut(c, 0, 1.4), 0.002, 0.4) for c in qv('glass-ping-notification') + qv('soft-notification')])
put('rewind', [load(src('simplewave'))])
tt = load(src('starninjas37')); te = events(tt, thr_rel=0.15, gap=0.08, maxlen=0.3); put('clock', [cut(tt, a, b) for a, b, _ in te[:2]] or [tt])
kj = load(src('sophiehall3535')); put('keys', windows('sophiehall3535', 3, 0.9))
tk = load(src('neotone')); put('clink', [tk, pitch(tk, 0.85), pitch(tk, 1.2), pitch(tk, 1.5)])
