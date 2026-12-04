#!/usr/bin/env python3
"""Genera i suoni di Respiro in audio/*.mp3 (sintesi procedurale con numpy/scipy, poi ffmpeg).
Uso: python3 tools/gen_audio.py   (dalla radice del repo)
Per sostituire un suono con una registrazione vera basta mettere un file con lo stesso nome in audio/."""
import os, subprocess, sys, wave
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve

SR = 44100
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'audio')
rng = np.random.default_rng(7)

def t_(d): return np.arange(int(SR * d)) / SR
def noise(d): return rng.standard_normal(int(SR * d))
def brown(d):
    x = np.cumsum(noise(d)); x -= np.linspace(x[0], x[-1], len(x)); return x / (np.abs(x).max() + 1e-9)
def bp(x, f, q=1.0):
    f = np.clip(f, 40, SR * 0.45); bw = f / q
    lo, hi = max(20, f - bw / 2), min(SR * 0.47, f + bw / 2)
    return sosfilt(butter(2, [lo, hi], 'bandpass', fs=SR, output='sos'), x)
def lp(x, f): return sosfilt(butter(2, min(f, SR * 0.45), 'lowpass', fs=SR, output='sos'), x)
def hp(x, f): return sosfilt(butter(2, f, 'highpass', fs=SR, output='sos'), x)
def dec(n, tau, atk=0.002):
    t = np.arange(n) / SR; e = np.exp(-t / tau); a = np.minimum(1, t / max(atk, 1e-4)); return e * a
def sweep(f0, f1, d, kind='sine'):
    t = t_(d); f = f0 * (f1 / f0) ** (t / d); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) if kind == 'sine' else 2 * ((ph / (2 * np.pi)) % 1) - 1
def modes(freqs, taus, amps, d):
    n = int(SR * d); t = np.arange(n) / SR; y = np.zeros(n)
    for f, ta, a in zip(freqs, taus, amps): y += a * np.sin(2 * np.pi * f * t + rng.uniform(0, 6.28)) * np.exp(-t / ta)
    return y
def place(dst, src, at, g=1.0):
    i = int(at * SR)
    if i >= len(dst): return
    n = min(len(src), len(dst) - i); dst[i:i + n] += src[:n] * g
def reverb(x, d=1.2, wet=0.3, dark=3500):
    n = int(SR * d); ir = noise(d) * np.exp(-np.arange(n) / SR / (d / 5)); ir = lp(ir, dark); ir[:int(SR * 0.012)] = 0
    ir /= np.sqrt((ir ** 2).sum()) + 1e-9
    y = fftconvolve(x, ir)[:len(x) + n // 2]
    xp = np.concatenate([x, np.zeros(len(y) - len(x))])
    return xp * (1 - wet) + y * wet * 2.2
def finish(x, peak=0.89, fade=0.02):
    x = x - np.mean(x); m = np.abs(x).max()
    if m > 0: x = x / m * peak
    n = int(SR * fade)
    if n < len(x): x[-n:] *= np.linspace(1, 0, n)
    # taglia il silenzio in coda
    idx = np.where(np.abs(x) > 0.004)[0]
    if len(idx): x = x[:min(len(x), idx[-1] + int(SR * 0.05))]
    return x

def save(name, x):
    os.makedirs(OUT, exist_ok=True)
    wav = os.path.join(OUT, name + '.wav')
    with wave.open(wav, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype('<i2').tobytes())
    subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', wav, '-ac', '1', '-b:a', '112k', os.path.join(OUT, name + '.mp3')], check=True)
    os.remove(wav)

def U(a, b): return rng.uniform(a, b)

# ---------- passi ----------
def step_stone():
    r = U(0.88, 1.12); d = 0.32; y = np.zeros(int(SR * d))
    place(y, hp(noise(0.02), 2500) * dec(int(SR * 0.02), 0.004), 0, 0.5)
    place(y, bp(noise(0.12), 900 * r, 1.4) * dec(int(SR * 0.12), 0.03), 0.001, 1.0)
    place(y, sweep(130 * r, 62 * r, 0.14) * dec(int(SR * 0.14), 0.04), 0, 0.9)
    place(y, modes([410 * r, 780 * r], [0.05, 0.03], [0.1, 0.06], 0.15), 0.002)
    return reverb(y, 0.5, 0.18)
def step_wood():
    r = U(0.88, 1.12); d = 0.34; y = np.zeros(int(SR * d))
    place(y, sweep(165 * r, 82 * r, 0.16) * dec(int(SR * 0.16), 0.05), 0, 1.0)
    place(y, bp(noise(0.1), 520 * r, 1.2) * dec(int(SR * 0.1), 0.025), 0, 0.8)
    place(y, modes([215 * r, 340 * r, 560 * r], [0.09, 0.06, 0.04], [0.4, 0.3, 0.15], 0.25), 0.002)
    if rng.random() < 0.35: place(y, bp(noise(0.2), U(700, 1200), 8) * np.sin(np.pi * t_(0.2) / 0.2) * 0.2, 0.03)
    return reverb(y, 0.6, 0.2)
def step_metal():
    r = U(0.9, 1.1); d = 0.6; y = np.zeros(int(SR * d))
    place(y, bp(noise(0.1), 1700 * r, 3) * dec(int(SR * 0.1), 0.02), 0, 0.8)
    place(y, modes([620 * r, 1130 * r, 1870 * r, 2650 * r], [0.2, 0.14, 0.09, 0.06], [0.5, 0.35, 0.25, 0.12], d), 0.001)
    place(y, sweep(110, 70, 0.1) * dec(int(SR * 0.1), 0.03), 0, 0.5)
    return reverb(y, 0.8, 0.25)
def step_wet():
    r = U(0.85, 1.15); d = 0.5; y = np.zeros(int(SR * d))
    place(y, bp(noise(0.18), 520 * r, 0.9) * dec(int(SR * 0.18), 0.05, 0.01), 0, 0.9)
    place(y, sweep(180 * r, 90, 0.1) * dec(int(SR * 0.1), 0.03), 0, 0.5)
    for k in range(int(U(2, 4))):
        f = U(900, 1800) * r; place(y, sweep(f, f * 1.7, 0.07) * dec(int(SR * 0.07), 0.02), U(0.04, 0.22), 0.25)
    return reverb(y, 0.5, 0.2)
def step_grass():
    r = U(0.9, 1.1); d = 0.3; y = np.zeros(int(SR * d))
    y += bp(noise(d), 2800 * r, 0.5) * dec(int(SR * d), 0.06, 0.012) * 0.7
    for k in range(int(U(6, 12))): place(y, hp(noise(0.006), 3000) * dec(int(SR * 0.006), 0.002), U(0, 0.14), U(0.2, 0.6))
    place(y, sweep(95 * r, 60, 0.08) * dec(int(SR * 0.08), 0.03), 0, 0.5)
    return reverb(y, 0.4, 0.1)

# ---------- movimento ----------
def cloth_core(d, f0=1200):
    x = noise(d); env = np.zeros(int(SR * d))
    for k in range(int(U(3, 6))):
        c = U(0.05, d - 0.05); w = U(0.04, 0.12); env += np.exp(-((t_(d) - c) ** 2) / (2 * w * w)) * U(0.4, 1)
    return (bp(x, f0 * U(0.8, 1.3), 0.5) * 0.8 + hp(x, 3500) * 0.15) * env
def jump():
    d = 0.22; x = cloth_core(d, 700); y = x * np.sin(np.pi * t_(d) / d) ** 0.7
    return reverb(y, 0.3, 0.08)
def land():
    d = 0.3; y = np.zeros(int(SR * d))
    place(y, sweep(110, 56, 0.16) * dec(int(SR * 0.16), 0.05), 0, 0.9)
    place(y, lp(noise(0.12), 600) * dec(int(SR * 0.12), 0.03), 0, 0.7)
    place(y, cloth_core(0.2, 900), 0.01, 0.35)
    return reverb(y, 0.4, 0.12)
def cloth():
    d = 0.55; y = cloth_core(d, 1300) * np.sin(np.pi * t_(d) / d) ** 0.5
    return reverb(y, 0.3, 0.06)
def thud():
    d = 0.5; y = np.zeros(int(SR * d))
    place(y, lp(brown(d) , 220) * dec(int(SR * d), 0.08), 0, 0.9)
    place(y, sweep(85, 45, 0.3) * dec(int(SR * 0.3), 0.09), 0, 1.0)
    place(y, bp(noise(0.05), 400, 1) * dec(int(SR * 0.05), 0.01), 0, 0.3)
    return reverb(y, 0.5, 0.15)

# ---------- acqua ----------
def bubbles(y, n, t0, t1, g=0.25, f=(700, 2200)):
    for k in range(n):
        f0 = U(*f); dd = U(0.04, 0.09); place(y, sweep(f0, f0 * U(1.5, 2.4), dd) * dec(int(SR * dd), 0.025), U(t0, t1), g * U(0.5, 1))
def splash():
    d = 0.7; y = np.zeros(int(SR * d)); r = U(0.9, 1.1)
    n = noise(d); f = 500 * r * (4 ** (t_(d) / d))
    y += sosfilt(butter(2, [300, 4200], 'bandpass', fs=SR, output='sos'), n) * dec(int(SR * d), 0.12, 0.004) * 0.9
    bubbles(y, 7, 0.02, 0.5, 0.3)
    return reverb(y, 0.7, 0.2)
def wade():
    d = 0.55; y = np.zeros(int(SR * d))
    for k in range(3):
        c = U(0, 0.3); s = bp(noise(0.25), U(400, 700), 0.7) * dec(int(SR * 0.25), 0.07, 0.015); place(y, s, c, 0.5)
    bubbles(y, 5, 0, 0.4, 0.25, (500, 1500))
    return reverb(y, 0.6, 0.2)
def swim():
    d = 0.7; y = bp(noise(d), 420, 0.8) * np.sin(np.pi * t_(d) / d) ** 1.5
    y += bp(noise(d), 1500, 0.6) * np.sin(np.pi * t_(d) / d) ** 3 * 0.3
    z = np.zeros(len(y)); bubbles(z, 5, 0.1, 0.6, 0.2); return reverb(y + z, 0.6, 0.2)
def plunge():
    d = 1.3; y = np.zeros(int(SR * d))
    place(y, sosfilt(butter(2, [200, 3500], 'bandpass', fs=SR, output='sos'), noise(1.0)) * dec(int(SR * 1.0), 0.2, 0.005), 0, 0.9)
    place(y, sweep(180, 50, 0.5) * dec(int(SR * 0.5), 0.15), 0, 0.8)
    bubbles(y, 14, 0.05, 1.0, 0.3, (300, 1400))
    return reverb(y, 1.0, 0.25)

# ---------- impatti ----------
def snap():
    d = 0.3; y = np.zeros(int(SR * d)); r = U(0.9, 1.1)
    place(y, hp(noise(0.03), 1500) * dec(int(SR * 0.03), 0.006, 0.0005), 0, 1.0)
    place(y, modes([1100 * r, 1900 * r, 3100 * r], [0.03, 0.02, 0.012], [0.5, 0.3, 0.2], 0.12), 0)
    place(y, hp(noise(0.02), 2500) * dec(int(SR * 0.02), 0.005, 0.0005), U(0.05, 0.1), 0.5)
    return reverb(y, 0.5, 0.15)
def debris():
    d = 1.3; y = np.zeros(int(SR * d))
    for k in range(int(U(14, 24))):
        at = U(0, 0.9) ** 1.4 * 0.9; f = U(700, 3200)
        place(y, bp(noise(0.04), f, 3) * dec(int(SR * 0.04), 0.008, 0.0004), at, U(0.2, 1.0) * (1 - at / 1.3))
    place(y, lp(brown(0.5), 300) * dec(int(SR * 0.5), 0.15), 0, 0.5)
    return reverb(y, 0.8, 0.2)
def click():
    d = 0.12; y = np.zeros(int(SR * d))
    place(y, bp(noise(0.02), 1400, 2.5) * dec(int(SR * 0.02), 0.004, 0.0004), 0, 1.0)
    place(y, sweep(220, 130, 0.05) * dec(int(SR * 0.05), 0.02), 0, 0.5)
    place(y, bp(noise(0.015), 2600, 3) * dec(int(SR * 0.015), 0.003), 0.045, 0.5)
    return reverb(y, 0.3, 0.08)
def chime():
    d = 2.6; y = np.zeros(int(SR * d))
    for at, f, g in [(0, 523.25, 1.0), (0.18, 784.0, 0.8)]:
        ratios = [1, 2.01, 2.76, 4.07, 5.4]; amps = [1, 0.5, 0.35, 0.18, 0.1]
        place(y, modes([f * q for q in ratios], [1.2 / (1 + i * 0.5) for i in range(5)], amps, 2.2), at, g)
    return reverb(y, 1.8, 0.3, 5000)
def boom():
    d = 2.6; y = np.zeros(int(SR * d))
    place(y, sweep(58, 27, 1.2) * dec(int(SR * 1.2), 0.45), 0, 1.0)
    place(y, lp(brown(1.5), 180) * dec(int(SR * 1.5), 0.35), 0, 0.8)
    place(y, lp(noise(0.12), 900) * dec(int(SR * 0.12), 0.03), 0, 0.5)
    return reverb(y, 2.0, 0.35, 1800)
def crack():
    d = 0.7; y = np.zeros(int(SR * d))
    place(y, hp(noise(0.25), 1500) * dec(int(SR * 0.25), 0.05, 0.0005), 0, 0.9)
    place(y, bp(noise(0.18), 700, 1) * dec(int(SR * 0.18), 0.04, 0.0005), 0.003, 0.6)
    place(y, sweep(210, 48, 0.3) * dec(int(SR * 0.3), 0.08), 0, 0.7)
    return reverb(y, 0.9, 0.25)
def collapse():
    d = 3.0; y = np.zeros(int(SR * d))
    place(y, sweep(70, 30, 1.0) * dec(int(SR * 1.0), 0.35), 0, 0.9)
    place(y, lp(brown(2.4), 260) * dec(int(SR * 2.4), 0.7), 0, 0.9)
    for k in range(int(U(18, 30))):
        at = U(0.05, 1.8) ** 1.2; place(y, bp(noise(0.05), U(500, 3000), 2.5) * dec(int(SR * 0.05), 0.01, 0.0004), at, U(0.1, 0.6))
    place(y, hp(noise(0.2), 1500) * dec(int(SR * 0.2), 0.05), 0, 0.5)
    return reverb(y, 1.8, 0.3, 2500)
def rumble():
    d = 3.0; env = np.sin(np.pi * t_(d) / d) ** 1.3
    y = lp(brown(d), 140) * env + lp(noise(d), 90) * env * 0.4
    return reverb(y, 1.5, 0.2, 1200)

# ---------- meccanismi ----------
def creak():
    d = U(1.3, 2.0); n = int(SR * d); t = np.arange(n) / SR
    base = U(110, 180); glide = base * (1 + U(-0.4, 0.5) * (t / d)); rate = np.cumsum(glide * 0.28) / SR
    saw = 2 * (rate % 1) - 1
    f = U(450, 750); src = saw + 0.25 * noise(d); w = 0.5 + 0.5 * np.sin(2 * np.pi * U(0.5, 1.4) * t); res = bp(src, f * 0.8, 6) * w + bp(src, f * 1.25, 6) * (1 - w)
    env = np.sin(np.pi * t / d) ** 1.2 * (0.6 + 0.4 * np.sin(2 * np.pi * U(2, 5) * t + U(0, 6)))
    return reverb(res * env, 1.0, 0.25)
def drip():
    d = 2.0; y = np.zeros(int(SR * d)); f = U(1100, 1900)
    place(y, sweep(f, f * 1.9, 0.09) * dec(int(SR * 0.09), 0.03, 0.001), 0, 1.0)
    place(y, bp(noise(0.01), 3000, 2) * dec(int(SR * 0.01), 0.002), 0, 0.2)
    y = reverb(y, 1.8, 0.45, 4500)
    return y
def clink():
    d = 0.5; r = U(0.9, 1.15)
    y = modes([2300 * r, 3350 * r, 4900 * r, 6300 * r], [0.12, 0.08, 0.05, 0.03], [1, 0.6, 0.35, 0.2], d)
    return reverb(y, 0.6, 0.2, 6000)
def clock():
    d = 0.18; y = np.zeros(int(SR * d))
    place(y, bp(noise(0.03), 3000, 3) * dec(int(SR * 0.03), 0.004, 0.0003), 0, 1.0)
    place(y, modes([1700, 1500], [0.02, 0.015], [0.5, 0.3], 0.08), 0)
    return reverb(y, 0.3, 0.08)
def rewind():
    d = 0.7; y = sweep(1100, 90, d, 'saw') * dec(int(SR * d), 0.5, 0.01) * 0.5
    y += bp(noise(d), 900, 2) * np.linspace(1, 0.3, int(SR * d)) * 0.4
    return reverb(lp(y, 5000), 0.4, 0.1)
def ping():
    d = 0.9; y = modes([1320, 1760], [0.22, 0.2], [0.8, 0.5], d); return reverb(y, 0.8, 0.2, 6000)
def glass():
    d = 1.6; y = np.zeros(int(SR * d))
    place(y, hp(noise(0.05), 2500) * dec(int(SR * 0.05), 0.01, 0.0003), 0, 1.0)
    for k in range(int(U(35, 55))):
        f = U(2500, 9500); at = U(0, 0.7) ** 1.5 * 0.7; place(y, modes([f, f * 1.51], [U(0.02, 0.09), 0.03], [0.5, 0.2], 0.2), at, U(0.1, 0.5))
    place(y, sweep(200, 70, 0.1) * dec(int(SR * 0.1), 0.03), 0, 0.3)
    return reverb(y, 1.0, 0.25, 6500)
def beat():
    d = 0.7; y = np.zeros(int(SR * d))
    for at, g in [(0, 1.0), (0.2, 0.75)]:
        place(y, sweep(66, 34, 0.25) * dec(int(SR * 0.25), 0.07, 0.004), at, g)
        place(y, lp(noise(0.08), 200) * dec(int(SR * 0.08), 0.02), at, g * 0.4)
    return reverb(y, 0.6, 0.1, 800)
def keys():
    d = 0.9; y = np.zeros(int(SR * d))
    for k in range(int(U(9, 15))):
        at = U(0, 0.5); f = U(2000, 5200); place(y, modes([f, f * 1.47, f * 2.2], [U(0.04, 0.1), 0.05, 0.03], [1, 0.5, 0.25], 0.25), at, U(0.2, 0.9))
    place(y, hp(noise(0.4), 3500) * dec(int(SR * 0.4), 0.1) * 0.1, 0)
    return reverb(y, 0.5, 0.15, 6500)

SOUNDS = {
 'step_stone': (step_stone, 4), 'step_wood': (step_wood, 4), 'step_metal': (step_metal, 4), 'step_wet': (step_wet, 4), 'step_grass': (step_grass, 4),
 'jump': (jump, 2), 'land': (land, 2), 'cloth': (cloth, 3), 'thud': (thud, 2),
 'splash': (splash, 3), 'wade': (wade, 3), 'swim': (swim, 3), 'plunge': (plunge, 2),
 'snap': (snap, 3), 'debris': (debris, 2), 'click': (click, 3), 'chime': (chime, 1),
 'boom': (boom, 2), 'crack': (crack, 3), 'collapse': (collapse, 2), 'rumble': (rumble, 2),
 'creak': (creak, 4), 'drip': (drip, 4), 'clink': (clink, 3), 'clock': (clock, 1),
 'rewind': (rewind, 1), 'ping': (ping, 1), 'glass': (glass, 2), 'beat': (beat, 1), 'keys': (keys, 3),
}
if __name__ == '__main__':
    only = sys.argv[1:] or list(SOUNDS)
    for name in only:
        fn, n = SOUNDS[name]
        for i in range(n):
            save(name if i == 0 else f'{name}_{i}', finish(fn()))
        print(name, n)
