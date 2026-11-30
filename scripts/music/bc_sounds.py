"""Our own UI / game sounds (2026-11-30, the owner: «их звуки… но не целиком»). Synthesised from scratch in the
CHARACTER of the reference app (short bright two-tone opens, a soft stop thud with a shimmer, coin cascades, rising
launch whoosh, arpeggio cash-outs) — no sample of theirs is used. Writes public/sfx/<name>.wav (32 kHz mono, 16-bit),
replacing the matching Kenney files. Run: python3 scripts/music/bc_sounds.py"""
import numpy as np, wave, os

SR = 32000
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'sfx')
rng = np.random.default_rng(7)


def t(d):
    return np.arange(int(SR * d)) / SR


def env(n, a=0.004, d=0.2, curve=4.0):
    x = np.arange(n) / SR
    e = np.minimum(1, x / max(a, 1e-4)) * np.exp(-np.maximum(0, x - a) * curve / max(d, 1e-3))
    return e


def bell(f, d, vol=1.0, partials=((1, 1), (2.01, 0.35), (3.02, 0.16), (4.2, 0.07)), decay=None):
    x = t(d)
    s = sum(a * np.sin(2 * np.pi * f * k * x) for k, a in partials)
    return vol * s * env(len(x), 0.003, decay or d, 5)


def pluck(f, d, vol=1.0):
    x = t(d)
    s = np.sin(2 * np.pi * f * x) + 0.4 * np.sin(2 * np.pi * 2 * f * x) * np.exp(-x * 30)
    return vol * s * env(len(x), 0.002, d, 7)


def noise(d, lo, hi, vol=1.0, a=0.005, curve=5.0):
    n = int(SR * d)
    w = rng.standard_normal(n)
    F = np.fft.rfft(w)
    fr = np.fft.rfftfreq(n, 1 / SR)
    F[(fr < lo) | (fr > hi)] = 0
    w = np.fft.irfft(F, n)
    w /= np.abs(w).max() + 1e-9
    return vol * w * env(n, a, d, curve)


def sweep(f0, f1, d, vol=1.0, kind='sin'):
    x = t(d)
    f = f0 * (f1 / f0) ** (x / d)
    ph = 2 * np.pi * np.cumsum(f) / SR
    s = np.sin(ph) if kind == 'sin' else np.sign(np.sin(ph)) * 0.5
    return vol * s


def mix(total, *parts):
    out = np.zeros(int(SR * total))
    for at, sig in parts:
        i = int(SR * at)
        j = min(len(out), i + len(sig))
        out[i:j] += sig[: j - i]
    return out


def room(x, wet=0.18):
    # a small, soft room: a few decaying echoes
    y = x.copy()
    for ms, g in ((23, 0.5), (37, 0.4), (53, 0.3), (79, 0.22), (113, 0.15)):
        k = int(SR * ms / 1000)
        y[k:] += x[:-k] * g * wet
    return y


def save(name, x, peak=0.85):
    x = room(x)
    x = x / (np.abs(x).max() + 1e-9) * peak
    fade = int(SR * 0.01)
    x[-fade:] *= np.linspace(1, 0, fade)
    with wave.open(os.path.join(OUT, f'{name}.wav'), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((x * 32767).astype('<i2').tobytes())


# a soft rounded tap
save('click', mix(0.12, (0, pluck(1850, 0.07, 0.8)), (0, noise(0.02, 2000, 8000, 0.25, 0.001, 30))), 0.6)
save('soft', mix(0.12, (0, pluck(1300, 0.09, 0.8))), 0.5)
save('tab', mix(0.12, (0, pluck(1550, 0.06, 0.7)), (0.025, pluck(2100, 0.06, 0.5))), 0.45)
# case open: a quick bright two-tone + a puff
save('open', mix(0.6, (0, noise(0.18, 600, 5000, 0.35, 0.01, 6)), (0.02, bell(1290, 0.45, 0.9)), (0.09, bell(2150, 0.45, 0.8))))
# the reel stops: a soft thud + a short shimmer
save('land', mix(0.8, (0, sweep(140, 60, 0.18, 0.9) * env(int(SR * 0.18), 0.002, 0.15, 6)), (0.02, noise(0.1, 200, 1500, 0.5, 0.002, 12)),
                 (0.05, bell(1760, 0.6, 0.35)), (0.11, bell(2637, 0.55, 0.25))))
# coins: a cascade of small bright clinks (selling)
parts = []
for i in range(9):
    f = rng.uniform(3200, 5200)
    parts.append((i * 0.06 + rng.uniform(0, 0.02), bell(f, 0.25, 0.6 - i * 0.04, ((1, 1), (2.76, 0.5), (5.4, 0.25)))))
save('coin', mix(1.0, *parts))
# cash-out: a rising major arpeggio
save('cashout', mix(1.2, *[(i * 0.07, bell(f, 0.7, 0.8)) for i, f in enumerate((784, 988, 1175, 1568, 1976))]))
# win / reward: a sparkly arpeggio with a soft pad underneath
pad = sum(np.sin(2 * np.pi * f * t(0.9)) for f in (523, 659, 784)) * env(int(SR * 0.9), 0.08, 0.9, 3) * 0.25
save('win', mix(1.0, (0, pad), *[(i * 0.06, bell(f, 0.6, 0.7)) for i, f in enumerate((1047, 1319, 1568, 2093))]))
save('bigwin', mix(1.6, (0, pad * 1.3), *[(i * 0.07, bell(f, 0.9, 0.8)) for i, f in enumerate((784, 1047, 1319, 1568, 2093, 2637))],
                   (0.45, noise(1.0, 4000, 11000, 0.25, 0.05, 4))))
# lose: two soft falling tones
save('lose', mix(0.7, (0, bell(440, 0.4, 0.7, ((1, 1), (2, 0.2)))), (0.16, bell(330, 0.5, 0.7, ((1, 1), (2, 0.2))))), 0.6)
# crash launch: a rising whoosh
save('whoosh', mix(1.1, (0, noise(1.1, 300, 4000, 0.6, 0.35, 2.5) * np.linspace(0.3, 1, int(SR * 1.1))),
                   (0, sweep(120, 420, 1.1, 0.35) * env(int(SR * 1.1), 0.3, 1.1, 2))))
# crash burst: a low boom + crackle
save('boom', mix(1.6, (0, sweep(90, 30, 0.7, 1.0) * env(int(SR * 0.7), 0.003, 0.6, 4)), (0, noise(1.5, 60, 3000, 0.8, 0.003, 3.5)),
                 (0.05, noise(0.5, 2000, 9000, 0.25, 0.01, 8))))
# a light tick (crash countdown, generic)
save('tick', mix(0.2, (0, pluck(2400, 0.05, 0.8))), 0.45)
print('ok')
