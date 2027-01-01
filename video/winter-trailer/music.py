"""Our own score and sound design for the winter trailer (no samples of anyone's): synthesised in numpy, cut to the
frames of trailer.py (30 fps). Run: python3 video/winter-trailer/music.py → out/score.wav (44.1 kHz stereo, 51 s)."""
import numpy as np, wave, os

SR = 44100
DUR = 51.0
N = int(SR * DUR)
FPS = 30
S1, S2, S3, S4, S5, S6, PULSE, VIG = 1, 211, 391, 571, 841, 1291, 560, 75
t_of = lambda f: (f - 1) / FPS
rng = np.random.default_rng(3)
L = np.zeros(N)
R = np.zeros(N)


def tt(d):
    return np.arange(int(SR * d)) / SR


def env(n, a, r, sustain=1.0):
    e = np.ones(n) * sustain
    na, nr = int(SR * a), int(SR * r)
    if na:
        e[:na] = np.linspace(0, sustain, na)
    if nr:
        e[-nr:] *= np.linspace(1, 0, nr)
    return e


def put(sig, at, pan=0.0, gain=1.0):
    i = int(SR * at)
    j = min(N, i + len(sig))
    if j <= i:
        return
    s = sig[: j - i] * gain
    L[i:j] += s * np.sqrt((1 - pan) / 2)
    R[i:j] += s * np.sqrt((1 + pan) / 2)


def note(m):
    return 440 * 2 ** ((m - 69) / 12)


def lowpass(x, cut):
    F = np.fft.rfft(x)
    fr = np.fft.rfftfreq(len(x), 1 / SR)
    F *= 1 / (1 + (fr / cut) ** 4)
    return np.fft.irfft(F, len(x))


def band(x, lo, hi):
    F = np.fft.rfft(x)
    fr = np.fft.rfftfreq(len(x), 1 / SR)
    F[(fr < lo) | (fr > hi)] = 0
    return np.fft.irfft(F, len(x))


def noise(d):
    return rng.standard_normal(int(SR * d))


def pad(freqs, d, a=1.0, r=1.5, bright=900):
    x = tt(d)
    s = np.zeros_like(x)
    for f in freqs:
        for det in (-0.12, 0, 0.12):
            ph = rng.uniform(0, 6.28)
            s += np.sign(np.sin(2 * np.pi * f * (1 + det / 100) * x + ph)) * 0.25 + np.sin(2 * np.pi * f * x + ph)
    s = lowpass(s, bright)
    return s / (len(freqs) * 3) * env(len(x), a, r)


def bell(f, d=2.0, g=1.0):
    x = tt(d)
    s = sum(a * np.sin(2 * np.pi * f * k * x) * np.exp(-x * dk) for k, a, dk in ((1, 1, 2.2), (2.76, 0.45, 4), (5.4, 0.25, 7), (8.9, 0.1, 10)))
    return s * g * env(len(x), 0.002, 0.05)


def kick(g=1.0, f0=110, f1=38, d=0.6):
    x = tt(d)
    f = f1 + (f0 - f1) * np.exp(-x * 18)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-x * 6) * g


def taiko(g=1.0):
    return kick(g, 160, 55, 0.9) + lowpass(noise(0.9), 600) * np.exp(-tt(0.9) * 14) * 0.6 * g


def snare(g=0.6):
    return band(noise(0.35), 700, 7000) * np.exp(-tt(0.35) * 14) * g + np.sin(2 * np.pi * 190 * tt(0.35)) * np.exp(-tt(0.35) * 25) * 0.4 * g


def whoosh(d=1.0, g=0.6, up=True):
    n = noise(d)
    x = tt(d)
    e = (x / d) ** 2 if up else (1 - x / d) ** 1.5
    return band(n, 300, 6000) * e * g


def ice(g=0.8):
    """Ice breaking: glassy partials scattered over a short noise burst."""
    d = 1.2
    s = band(noise(d), 2500, 12000) * np.exp(-tt(d) * 9) * 0.6
    for _ in range(14):
        f = rng.uniform(1800, 6500)
        b = bell(f, 0.6, rng.uniform(0.1, 0.35))
        i = int(SR * rng.uniform(0, 0.25))
        s[i:i + len(b)] += b[: len(s) - i]
    return s * g


def reverb(x, wet=0.28):
    ir_len = int(SR * 2.2)
    ir = rng.standard_normal(ir_len) * np.exp(-np.arange(ir_len) / SR * 3.2)
    ir = lowpass(ir, 5000)
    ir /= np.abs(ir).sum() ** 0.5 * 40
    n = len(x) + ir_len
    y = np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(ir, n), n)[: len(x)]
    return x * (1 - wet) + y * wet


# ---------------------------------------------------------------- 1 · old world: an ember drone (D minor), slow booms
t1, t2, t3, t4, t5, t6 = (t_of(f) for f in (S1, S2, S3, S4, S5, S6))
put(pad([note(38), note(45), note(50)], t2 - t1 + 1.5, a=2.5, r=2.0, bright=500), t1, gain=0.9)
for k in range(4):
    put(kick(0.7, 70, 30, 1.6), t1 + 0.6 + k * 1.7)
put(lowpass(noise(t2), 300) * 0.05, t1)  # room rumble

# ---------------------------------------------------------------- 2 · omen: wind, frost crackle, a high bell motif
w = band(noise(t3 - t2 + 2), 200, 3000)
w *= (0.15 + 0.35 * np.sin(np.linspace(0, 7, len(w))) ** 2) * env(len(w), 2.0, 1.0)
put(w, t2, pan=-0.3, gain=0.35)
put(w[::-1], t2, pan=0.3, gain=0.3)
for k, m in enumerate((74, 77, 81, 86, 81, 77, 74, 69)):
    put(bell(note(m), 2.5, 0.35), t2 + 0.4 + k * 0.62, pan=np.sin(k) * 0.5)
for _ in range(60):  # frost creeping: tiny crackles
    put(band(noise(0.03), 3000, 12000) * np.exp(-tt(0.03) * 120), rng.uniform(t2 + 1, t3 + 3), pan=rng.uniform(-0.8, 0.8), gain=0.25)
put(pad([note(50), note(57), note(62)], t3 - t2 + 1, a=2.0, r=1.0, bright=1400), t2, gain=0.45)

# ---------------------------------------------------------------- 3 · awakening: riser, heartbeats, the PULSE
tp = t_of(PULSE)
d = tp - t3
x = tt(d)
riser = np.sin(2 * np.pi * np.cumsum(80 + 700 * (x / d) ** 2.2) / SR) * (x / d) ** 1.5 * 0.4
put(riser + whoosh(d, 0.5), t3, gain=0.8)
beat = t3 + 0.3
gap = 0.95
while beat < tp - 0.2:
    put(kick(0.9, 90, 40, 0.5), beat)
    put(kick(0.6, 90, 40, 0.5), beat + 0.18)
    beat += gap
    gap = max(0.32, gap * 0.86)
put(whoosh(1.2, 0.8)[::-1][::-1], tp - 1.2, gain=0.8)
# the impact: sub drop + white burst + ice
x = tt(3.0)
sub = np.sin(2 * np.pi * np.cumsum(70 * np.exp(-x * 1.2) + 28) / SR) * np.exp(-x * 1.3)
put(sub * 1.4 + band(noise(3.0), 100, 9000) * np.exp(-x * 3) * 0.7, tp)
put(ice(1.0), tp + 0.05, pan=-0.4)
put(ice(0.9), tp + 0.12, pan=0.4)

# ---------------------------------------------------------------- 4 · transformation: epic chords + taiko, ice as the wave passes
prog = [(50, 53, 57), (46, 50, 53), (53, 57, 60), (48, 52, 55)]  # Dm Bb F C
bar = (t5 - t4) / 4
for k, ch in enumerate(prog):
    put(pad([note(m) for m in ch] + [note(ch[0] - 12)], bar + 0.6, a=0.15, r=0.5, bright=2200), t4 + k * bar, gain=1.1)
    for b in range(4):
        put(taiko(0.9 if b % 2 == 0 else 0.6), t4 + k * bar + b * bar / 4, pan=(-0.2 if b % 2 else 0.2))
for k in range(9):
    put(ice(0.55), t4 + 0.4 + k * 0.9 + rng.uniform(0, 0.3), pan=rng.uniform(-0.9, 0.9))
put(whoosh(2.0, 0.6), t4 + 0.1, pan=-0.5)
put(whoosh(2.0, 0.6, up=False), t4 + 2.0, pan=0.5)

# ---------------------------------------------------------------- 5 · new era: an upbeat winter theme, a chime on every cut
bpm = 128
beat_s = 60 / bpm
melody = [74, 76, 74, 69, 74, 76, 78, 81, 79, 78, 76, 74, 76, 78, 74, 69]  # our own line, D major
bass = [50, 50, 47, 47, 43, 43, 45, 45]
k = 0
tcur = t5
while tcur < t6 - 0.05:
    put(kick(0.8), tcur)
    if k % 2:
        put(snare(0.45), tcur, pan=0.1)
    put(band(noise(0.06), 7000, 14000) * np.exp(-tt(0.06) * 60), tcur + beat_s / 2, pan=0.4, gain=0.3)  # hats
    put(bell(note(melody[k % len(melody)]), 1.2, 0.5), tcur, pan=-0.2)
    if k % 2 == 0:
        bf = note(bass[(k // 2) % len(bass)])
        x = tt(beat_s * 2)
        put(lowpass(np.sign(np.sin(2 * np.pi * bf * x)), 700) * env(len(x), 0.01, 0.1) * 0.35, tcur)
    tcur += beat_s
    k += 1
put(pad([note(62), note(66), note(69), note(74)], t6 - t5, a=0.5, r=0.6, bright=2500), t5, gain=0.5)
for i in range(6):  # a sparkle + whoosh on every vignette cut
    tc = t_of(S5 + i * VIG)
    put(whoosh(0.5, 0.5), tc - 0.5)
    put(bell(note(86), 1.5, 0.45) + bell(note(93), 1.5, 0.3), tc, pan=0.3)

# ---------------------------------------------------------------- 6 · finale: blizzard, a big swell, the logo hit, the ring-out
bz = band(noise(DUR - t6), 150, 4000)
bz *= env(len(bz), 1.5, 2.0) * (0.3 + 0.25 * np.sin(np.linspace(0, 9, len(bz))) ** 2)
put(bz, t6, pan=-0.2, gain=0.45)
put(pad([note(38), note(50), note(57), note(62), note(66)], DUR - t6, a=3.0, r=2.5, bright=2600), t6, gain=1.0)
t_logo = t_of(S6 + 120)
put(whoosh(1.4, 0.7), t_logo - 1.4)
put(taiko(1.3), t_logo)
put(kick(1.0, 80, 30, 1.8), t_logo)
put(ice(0.8), t_logo + 0.05)
for i, m in enumerate((74, 78, 81, 86)):
    put(bell(note(m), 4.0, 0.5), t_of(S6 + 150) + i * 0.09, pan=(i - 1.5) * 0.3)
put(bell(note(98), 4.0, 0.3), t_of(S6 + 180))

# ---------------------------------------------------------------- mix
L, R = reverb(L), reverb(R)
st = np.stack([L, R], 1)
st /= np.abs(st).max() + 1e-9
st = np.tanh(st * 1.6) / np.tanh(1.6) * 0.92
fade = int(SR * 1.2)
st[-fade:] *= np.linspace(1, 0, fade)[:, None]
os.makedirs(os.path.join(os.path.dirname(__file__), 'out'), exist_ok=True)
path = os.path.join(os.path.dirname(__file__), 'out', 'score.wav')
with wave.open(path, 'wb') as w:
    w.setnchannels(2)
    w.setsampwidth(2)
    w.setframerate(SR)
    w.writeframes((st * 32767).astype('<i2').tobytes())
print('ok', path)
