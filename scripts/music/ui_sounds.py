"""
UI sounds for BrainrotCrash (2026-11-16, the owner: «обычные звуки везде поменяй на качественные»; the upgrader's and
the case reel's own sounds stay). Rendered offline at 32 kHz with layered partials, smooth envelopes and a short soft
room, then normalised — the Web Audio synth pops they replace were single raw oscillators. Our own synthesis, no samples.

    python3 scripts/music/ui_sounds.py   → public/sfx/*.wav
"""
import os
import wave

import numpy as np

SR = 32000
OUT = os.path.join(os.path.dirname(__file__), '..', '..', 'public', 'sfx')
rng = np.random.default_rng(7)


def t(dur):
    return np.arange(int(SR * dur)) / SR


def env(n, attack=0.002, decay=0.05):
    x = np.arange(n) / SR
    a = np.clip(x / max(attack, 1e-4), 0, 1)
    return a * np.exp(-x / decay)


def sine(freq, dur, decay, attack=0.0015, glide=None, phase=0.0):
    x = t(dur)
    f = freq if glide is None else freq * (glide / freq) ** (x / dur)
    ph = 2 * np.pi * np.cumsum(f) / SR + phase
    return np.sin(ph) * env(len(x), attack, decay)


def noise(dur, decay, lo, hi):
    n = int(SR * dur)
    w = rng.standard_normal(n)
    spec = np.fft.rfft(w)
    fr = np.fft.rfftfreq(n, 1 / SR)
    spec[(fr < lo) | (fr > hi)] = 0
    return np.fft.irfft(spec, n) * env(n, 0.0005, decay)


def room(x, amount=0.12, length=0.14):
    """A short, soft early-reflection tail — makes a dry click sound like it lives in a space."""
    n = int(SR * length)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR / (length / 5))
    spec = np.fft.rfft(ir)
    fr = np.fft.rfftfreq(n, 1 / SR)
    spec[fr > 6000] *= 0.25
    ir = np.fft.irfft(spec, n)
    ir /= np.abs(ir).sum() / 6
    wet = np.convolve(x, ir)[: len(x) + n]
    out = np.zeros(len(wet))
    out[: len(x)] += x
    return out + wet * amount


def mix(*parts):
    n = max(len(p) for p in parts)
    out = np.zeros(n)
    for p in parts:
        out[: len(p)] += p
    return out


def place(x, at):
    return np.concatenate([np.zeros(int(SR * at)), x])


def save(name, x, peak_db=-6.0):
    x = x / (np.abs(x).max() + 1e-9) * 10 ** (peak_db / 20)
    fade = int(SR * 0.004)
    x[-fade:] *= np.linspace(1, 0, fade)
    data = (np.clip(x, -1, 1) * 32767).astype('<i2')
    with wave.open(os.path.join(OUT, name + '.wav'), 'wb') as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(data.tobytes())
    print(name, f'{len(x) / SR * 1000:.0f} ms')


os.makedirs(OUT, exist_ok=True)

# A button: a rounded wooden «tok» — a pitched body that falls a little, a felt-soft transient, a hint of room.
save('click', room(mix(sine(820, 0.09, 0.022, glide=560) * 0.9, sine(1640, 0.05, 0.008) * 0.18, noise(0.02, 0.0018, 2500, 9000) * 0.35), 0.1), -9)
# The main buttons: deeper and fuller — a low thump under the tok and a small glassy glint on top.
save('cta', room(mix(sine(190, 0.16, 0.05, glide=120) * 1.0, sine(620, 0.1, 0.022, glide=430) * 0.55, place(sine(2350, 0.08, 0.02) * 0.12, 0.006), noise(0.02, 0.002, 2000, 8000) * 0.3), 0.14), -7)
# Chips, tabs, switches: a tiny bright tick.
save('soft', room(mix(sine(1900, 0.05, 0.009, glide=1500) * 0.7, noise(0.012, 0.0012, 4000, 12000) * 0.4), 0.08), -13)
# The bottom bar: a water drop — a quick rising pitch with a round decay and a second, smaller drip.
save('tab', room(mix(sine(420, 0.14, 0.035, attack=0.003, glide=1150) * 0.9, place(sine(1300, 0.08, 0.02, glide=1700) * 0.25, 0.055)), 0.16), -9)
# A coin: two bright inharmonic bell partials, a second strike, a short shimmer.
coin = lambda f: mix(sine(f, 0.5, 0.12) * 0.7, sine(f * 2.76, 0.4, 0.06) * 0.25, sine(f * 5.4, 0.2, 0.02) * 0.1)
save('coin', room(mix(coin(1975), place(coin(2637), 0.07)), 0.18), -8)
# A cash-out: a quick rising arpeggio of soft bells (C6 E6 G6 C7).
save('cashout', room(mix(*[place(coin(f) * (0.8 + i * 0.06), i * 0.06) for i, f in enumerate([1047, 1319, 1568, 2093])]), 0.2), -8)
# An error: two soft low notes going down — dull, never harsh.
dull = lambda f, d: mix(sine(f, d, d / 3.5, attack=0.006) * 0.8, sine(f * 2, d, d / 6, attack=0.006) * 0.2)
save('error', room(mix(dull(330, 0.16), place(dull(247, 0.22), 0.1)), 0.12), -10)
