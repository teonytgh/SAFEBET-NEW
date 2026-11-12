#!/usr/bin/env python3
"""Winter playlist (2026-11-12, the owner: «мелодию… сделай лучше»): our own arrangements of PUBLIC-DOMAIN carols —
«Jingle Bells» (J. L. Pierpont, 1857) and «We Wish You a Merry Christmas» (English folk). The owner asked for «Last
Christmas» — that song is under copyright (1984), so it is not made. Synthesis only, no sampled recordings: a
music-box/celesta melody, warm pad chords, a plucked bass, sleigh bells and a soft kick, through a small room echo.
Run: python3 scripts/music/carols.py  →  public/music/jingle-bells.mp3, public/music/we-wish.mp3 (ffmpeg needed)."""
import subprocess, tempfile, wave
import numpy as np

SR = 44100
NAMES = 'C C# D D# E F F# G G# A A# B'.split()
def hz(n):
    name, octave = n[:-1], int(n[-1])
    return 440 * 2 ** ((NAMES.index(name) - 9) / 12 + octave - 4)
CHORD = {'C': ['C4', 'E4', 'G4'], 'F': ['F3', 'A3', 'C4'], 'G': ['G3', 'B3', 'D4'], 'G7': ['G3', 'B3', 'F4'],
         'Am': ['A3', 'C4', 'E4'], 'Dm': ['D4', 'F4', 'A4'], 'D': ['D4', 'F#4', 'A4'], 'E': ['E3', 'G#3', 'B3']}
BASS = {'C': 'C2', 'F': 'F2', 'G': 'G2', 'G7': 'G2', 'Am': 'A2', 'Dm': 'D2', 'D': 'D2', 'E': 'E2'}
rng = np.random.default_rng(11)


def render(melody, chords, bpm, beats_per_bar, out_path, swing=0.0):
    beat = 60 / bpm
    total = sum(d for _, d in melody)
    n = int((total * beat + 3) * SR)
    mix = np.zeros(n)
    at = lambda b: int(b * beat * SR)

    def put(sig, start, gain=1.0):
        e = min(n, start + len(sig))
        mix[start:e] += gain * sig[: e - start]

    def celesta(f, d):
        L = int((max(d * beat, .3) + 1.2) * SR); t = np.arange(L) / SR
        env = np.exp(-2.6 * t) * np.minimum(1, t / .003)
        return env * (np.sin(2*np.pi*f*t) + .4*np.sin(2*np.pi*2*f*t)*np.exp(-4*t) + .18*np.sin(2*np.pi*3.01*f*t)*np.exp(-7*t) + .08*np.sin(2*np.pi*4.2*f*t)*np.exp(-12*t))

    def pad(fs, d):
        L = int(d * beat * SR); t = np.arange(L) / SR
        env = np.minimum(1, t / .25) * np.minimum(1, (L / SR - t) / .3)
        s = sum(np.sin(2*np.pi*f*t) + .5*np.sin(2*np.pi*f*1.003*t) + .25*np.sin(2*np.pi*2*f*t) for f in fs)
        return env * s / len(fs)

    def pluck_bass(f):
        L = int(beat * .9 * SR); t = np.arange(L) / SR
        return np.exp(-5 * t) * np.minimum(1, t / .006) * (np.sin(2*np.pi*f*t) + .35*np.sin(4*np.pi*f*t))

    def bells():
        L = int(.1 * SR); t = np.arange(L) / SR
        hp = np.diff(rng.standard_normal(L), prepend=0)
        return np.exp(-34 * t) * (.45*hp + .2*sum(np.sin(2*np.pi*f*t) for f in (5300, 6400, 7600, 9100)))

    def kick():
        L = int(.25 * SR); t = np.arange(L) / SR
        return np.exp(-14 * t) * np.sin(2*np.pi*(48 + 70*np.exp(-30*t))*t)

    b = 0.0
    for note, d in melody:
        if note != 'R':
            put(celesta(hz(note), d), at(b), .30)
        b += d
    for i, ch in enumerate(chords):
        start = i * beats_per_bar
        if start >= total: break
        put(pad([hz(x) for x in CHORD[ch]], beats_per_bar), at(start), .085)
        for k in range(beats_per_bar):
            if k % 2 == 0 or beats_per_bar == 3:
                put(pluck_bass(hz(BASS[ch]) * (1.5 if (k == 2 and beats_per_bar == 4) else 1)), at(start + k), .2)
            put(kick(), at(start + k), .16 if k == 0 else .08)
    for k in range(int(total * 2)):
        off = swing if k % 2 else 0
        put(bells(), at(k / 2 + off), .07 if k % 2 == 0 else .045)

    # small room: a few feedback taps
    wet = np.zeros(n)
    for delay, g in ((.031, .35), (.047, .3), (.073, .25), (.113, .2), (.171, .15)):
        dsm = int(delay * SR); wet[dsm:] += g * mix[:-dsm]
    mix = mix + .35 * wet
    mix /= np.max(np.abs(mix)) * 1.1
    pcm = (mix * 32767).astype(np.int16)
    with tempfile.NamedTemporaryFile(suffix='.wav', delete=False) as f:
        with wave.open(f.name, 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f.name, '-af', 'loudnorm=I=-18:TP=-2', '-ac', '2', '-b:a', '128k', out_path], check=True)
    print(f'{out_path}: {total * beat:.1f} s')


# ---- Jingle Bells (4/4), verse + chorus twice
verse = [('G4',1),('E5',1),('D5',1),('C5',1),('G4',3),('G4',.5),('G4',.5), ('G4',1),('E5',1),('D5',1),('C5',1),('A4',4),
         ('A4',1),('F5',1),('E5',1),('D5',1),('B4',4), ('G5',1),('G5',1),('F5',1),('D5',1),('E5',4),
         ('G4',1),('E5',1),('D5',1),('C5',1),('G4',4), ('G4',1),('E5',1),('D5',1),('C5',1),('A4',3),('A4',1),
         ('A4',1),('F5',1),('E5',1),('D5',1),('G5',1),('G5',1),('G5',1),('G5',1), ('A5',1),('G5',1),('F5',1),('D5',1),('C5',4)]
verse_ch = ['C','C','F','F','G','G','C','C', 'C','C','F','F','G','G','C','C']
b3 = [('E5',1),('E5',1),('E5',2),('E5',1),('E5',1),('E5',2),('E5',1),('G5',1),('C5',1.5),('D5',.5),('E5',4)]
chorus = b3 + [('F5',1),('F5',1),('F5',1.5),('F5',.5),('F5',1),('E5',1),('E5',1),('E5',.5),('E5',.5),
               ('E5',1),('D5',1),('D5',1),('E5',1),('D5',2),('G5',2)] + b3 + [
               ('F5',1),('F5',1),('F5',1.5),('F5',.5),('F5',1),('E5',1),('E5',1),('E5',.5),('E5',.5),('G5',1),('G5',1),('F5',1),('D5',1),('C5',4)]
chorus_ch = ['C','C','C','C','F','C','D','G', 'C','C','C','C','F','C','G7','C']
render(verse + chorus + chorus, verse_ch + chorus_ch + chorus_ch, 138, 4, 'public/music/jingle-bells.mp3', swing=.08)

# ---- We Wish You a Merry Christmas (3/4), twice
ww = [('D4',1), ('G4',1),('G4',.5),('A4',.5),('G4',.5),('F#4',.5), ('E4',1),('C4',1),('E4',1),
      ('A4',1),('A4',.5),('B4',.5),('A4',.5),('G4',.5), ('F#4',1),('D4',1),('D4',1),
      ('B4',1),('B4',.5),('C5',.5),('B4',.5),('A4',.5), ('G4',1),('E4',1),('D4',.5),('D4',.5),
      ('E4',1),('A4',1),('F#4',1), ('G4',2),('R',1)]
# the pickup beat sits in bar 0: chords per 3-beat bar from the downbeat after it
ww_ch = ['G','G','C','A' if False else 'D','D','G','E' if False else 'C','G','D','G']
ww_ch = ['G','C','D','D','G','C','G','D','G','G']
render(ww + ww, ww_ch + ww_ch, 112, 3, 'public/music/we-wish.mp3')
