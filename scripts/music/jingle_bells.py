#!/usr/bin/env python3
"""«Jingle Bells» for the winter theme (2026-11-12, the owner: «замени на jingle bell»).

The tune is J. L. Pierpont's 1857 song — public domain. This is our own arrangement and our own synthesis (no sampled
recording): a glockenspiel melody, a soft oom-pah bass and sleigh bells, one verse + chorus that loops.
Run: python3 scripts/music/jingle_bells.py  →  public/music/jingle-bells.mp3 (ffmpeg needed)."""
import subprocess, tempfile, wave
import numpy as np

SR = 44100
BPM = 132
BEAT = 60 / BPM
N = {n: 440 * 2 ** ((i - 9) / 12 + o - 4) for o in range(2, 7) for i, n0 in enumerate('C C# D D# E F F# G G# A A# B'.split()) for n in [f'{n0}{o}']}

verse = [
    ('G4', 1), ('E5', 1), ('D5', 1), ('C5', 1), ('G4', 3), ('G4', .5), ('G4', .5),
    ('G4', 1), ('E5', 1), ('D5', 1), ('C5', 1), ('A4', 4),
    ('A4', 1), ('F5', 1), ('E5', 1), ('D5', 1), ('B4', 4),
    ('G5', 1), ('G5', 1), ('F5', 1), ('D5', 1), ('E5', 4),
    ('G4', 1), ('E5', 1), ('D5', 1), ('C5', 1), ('G4', 4),
    ('G4', 1), ('E5', 1), ('D5', 1), ('C5', 1), ('A4', 3), ('A4', 1),
    ('A4', 1), ('F5', 1), ('E5', 1), ('D5', 1), ('G5', 1), ('G5', 1), ('G5', 1), ('G5', 1),
    ('A5', 1), ('G5', 1), ('F5', 1), ('D5', 1), ('C5', 4),
]
bell3 = [('E5', 1), ('E5', 1), ('E5', 2), ('E5', 1), ('E5', 1), ('E5', 2), ('E5', 1), ('G5', 1), ('C5', 1.5), ('D5', .5), ('E5', 4)]
chorus = bell3 + [
    ('F5', 1), ('F5', 1), ('F5', 1.5), ('F5', .5), ('F5', 1), ('E5', 1), ('E5', 1), ('E5', .5), ('E5', .5),
    ('E5', 1), ('D5', 1), ('D5', 1), ('E5', 1), ('D5', 2), ('G5', 2),
] + bell3 + [
    ('F5', 1), ('F5', 1), ('F5', 1.5), ('F5', .5), ('F5', 1), ('E5', 1), ('E5', 1), ('E5', .5), ('E5', .5),
    ('G5', 1), ('G5', 1), ('F5', 1), ('D5', 1), ('C5', 4),
]
melody = verse + chorus
total_beats = sum(d for _, d in melody)
# One chord per bar (4 beats): verse then chorus.
chords = ['C', 'C', 'C', 'F', 'G', 'G', 'C', 'C'] + ['C', 'C', 'F', 'C', 'C', 'C', 'F', 'C', 'G', 'G'] + ['C', 'C', 'C', 'C', 'F', 'C', 'G', 'C']
ROOT = {'C': ('C3', 'G2'), 'F': ('F2', 'C3'), 'G': ('G2', 'D3')}

length = int((total_beats * BEAT + 1.5) * SR)
out = np.zeros(length)
t_of = lambda b: int(b * BEAT * SR)


def add(sig, at):
    end = min(length, at + len(sig))
    out[at:end] += sig[: end - at]


def glock(f, dur):
    n = int(max(dur * BEAT, 0.35) * SR + 0.9 * SR)
    t = np.arange(n) / SR
    env = np.exp(-3.2 * t) * np.minimum(1, t / 0.004)
    return 0.22 * env * (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-6 * t) + 0.15 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-10 * t))


def bass(f):
    n = int(BEAT * SR * 0.95)
    t = np.arange(n) / SR
    env = np.exp(-4 * t) * np.minimum(1, t / 0.01)
    return 0.16 * env * (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t))


rng = np.random.default_rng(7)


def sleigh(level):
    n = int(0.12 * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    # crude high-pass: difference of the noise
    hp = np.diff(noise, prepend=0)
    jingle = sum(np.sin(2 * np.pi * f * t) for f in (5200, 6300, 7400, 8800)) * 0.25
    return level * np.exp(-30 * t) * (0.5 * hp + jingle)


b = 0.0
for note, d in melody:
    add(glock(N[note], d), t_of(b))
    b += d
for bar, ch in enumerate(chords):
    lo, hi = ROOT[ch]
    for beat in range(4):
        at = bar * 4 + beat
        if at >= total_beats:
            break
        if beat % 2 == 0:
            add(bass(N[lo] if beat == 0 else N[hi]), t_of(at))
for k in range(int(total_beats * 2)):
    add(sleigh(0.09 if k % 2 == 0 else 0.05), t_of(k / 2))

out /= np.max(np.abs(out)) * 1.15
pcm = (out * 32767).astype(np.int16)
with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f:
    with wave.open(f.name, 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f.name, '-af', 'loudnorm=I=-18:TP=-2', '-ac', '2', '-b:a', '128k', 'public/music/jingle-bells.mp3'], check=True)
print(f'{total_beats} beats, {total_beats * BEAT:.1f} s → public/music/jingle-bells.mp3')
