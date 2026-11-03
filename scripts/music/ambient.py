"""
Our own calm background loop (2026-11-03, the owner: «фоновую музыку на нормальную, тихую»): soft pad chords
Am – F – C – G (8 s each, 64 s loop), sine/triangle voices with slow swells, a gentle high shimmer and a tape-like
echo. Rendered offline, no samples — nobody else's music. The loop is seamless: the echo tail wraps to the start.
Run: python3 scripts/music/ambient.py out.wav && ffmpeg -i out.wav -b:a 96k public/music/calm.mp3
"""
import sys, wave
import numpy as np

SR = 44100
BAR = 8.0
CHORDS = [  # A minor, F, C, G — root notes an octave down
    [220.0, 261.63, 329.63, 110.0],
    [174.61, 220.0, 261.63, 87.31],
    [196.0, 261.63, 329.63, 130.81],
    [196.0, 246.94, 293.66, 98.0],
] * 2
total = int(SR * BAR * len(CHORDS))
t = np.arange(total) / SR
out = np.zeros(total)

def env(n, attack, release):
    e = np.ones(n)
    a = int(attack * SR); r = int(release * SR)
    e[:a] = np.sin(np.linspace(0, np.pi / 2, a)) ** 2
    e[-r:] = np.cos(np.linspace(0, np.pi / 2, r)) ** 2
    return e

for k, chord in enumerate(CHORDS):
    start = int(k * BAR * SR)
    n = int((BAR + 2.5) * SR)
    tt = np.arange(n) / SR
    e = env(n, 2.2, 3.0)
    voice = np.zeros(n)
    for i, f in enumerate(chord):
        det = 1 + 0.0015 * (i - 1.5)
        voice += 0.5 * np.sin(2 * np.pi * f * det * tt) + 0.18 * np.sin(2 * np.pi * 2 * f * tt + i)
    voice *= (0.85 + 0.15 * np.sin(2 * np.pi * 0.11 * tt + k))  # slow breathing
    seg = voice * e * 0.09
    idx = (start + np.arange(n)) % total
    np.add.at(out, idx, seg)

# a soft shimmer: a high note every bar, very quiet
for k, chord in enumerate(CHORDS):
    start = int((k * BAR + 3.5) * SR)
    n = int(3.5 * SR); tt = np.arange(n) / SR
    s = np.sin(2 * np.pi * chord[2] * 4 * tt) * env(n, 0.8, 2.4) * 0.012
    np.add.at(out, (start + np.arange(n)) % total, s)

# echo (wraps around for a seamless loop)
for d, g in ((0.37, 0.28), (0.74, 0.14)):
    out += g * np.roll(out, int(d * SR))

out /= np.max(np.abs(out)) * 1.6
pcm = (out * 32767).astype(np.int16)
stereo = np.stack([pcm, np.roll(pcm, int(0.012 * SR))], axis=1)
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(stereo.tobytes())
print('ok', len(out) / SR, 's')
