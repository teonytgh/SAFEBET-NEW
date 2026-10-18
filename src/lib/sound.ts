/** Synthesised UI sounds (Web Audio) — no audio files to download, works offline. */

const MUTE_KEY = 'ggbrainx:muted';

function readMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

let muted = readMuted();
let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;
let lastTick = 0;
/** When the global press click last played (see pressFeedback): a component's own tap right after is skipped. */
let lastPress = 0;

function audio(): AudioContext | null {
  if (muted) return null;
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function noiseBuffer(ac: AudioContext): AudioBuffer {
  if (noise) return noise;
  noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
  const data = noise.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
  return noise;
}

interface ToneOptions {
  freq: number;
  to?: number;
  type?: OscillatorType;
  dur?: number;
  vol?: number;
  delay?: number;
}

function tone({ freq, to, type = 'sine', dur = 0.12, vol = 0.12, delay = 0 }: ToneOptions) {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + 0.008);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(ac.destination);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function burst({ dur = 0.4, vol = 0.2, from = 2000, to = 300, type = 'lowpass' as BiquadFilterType, delay = 0 }) {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const src = ac.createBufferSource();
  src.buffer = noiseBuffer(ac);
  const filter = ac.createBiquadFilter();
  filter.type = type;
  filter.frequency.setValueAtTime(from, t);
  filter.frequency.exponentialRampToValueAtTime(to, t + dur);
  const gain = ac.createGain();
  gain.gain.setValueAtTime(vol, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  src.connect(filter).connect(gain).connect(ac.destination);
  src.start(t);
  src.stop(t + dur + 0.05);
}

export const sfx = {
  tap: () => {
    if (performance.now() - lastPress < 160) return;
    tone({ freq: 620, type: 'triangle', dur: 0.05, vol: 0.06 });
  },
  /** The soft click every button, tab and switch makes. */
  press: () => {
    lastPress = performance.now();
    tone({ freq: 540, to: 660, type: 'sine', dur: 0.045, vol: 0.045 });
  },
  /** Rate-limited so fast reels don't turn into a buzz. */
  tick: () => {
    const now = performance.now();
    if (now - lastTick < 28) return;
    lastTick = now;
    tone({ freq: 1700, type: 'square', dur: 0.02, vol: 0.025 });
  },
  coin: () => {
    tone({ freq: 1320, type: 'triangle', dur: 0.08, vol: 0.08 });
    tone({ freq: 1980, type: 'triangle', dur: 0.14, vol: 0.07, delay: 0.07 });
  },
  win: () => [523, 659, 784, 1047].forEach((f, i) => tone({ freq: f, type: 'triangle', dur: 0.22, vol: 0.09, delay: i * 0.08 })),
  bigWin: () => {
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone({ freq: f, type: 'triangle', dur: 0.3, vol: 0.09, delay: i * 0.07 }));
    [1568, 2093].forEach((f, i) => tone({ freq: f, type: 'sine', dur: 0.5, vol: 0.05, delay: 0.4 + i * 0.1 }));
  },
  lose: () => {
    tone({ freq: 330, to: 140, type: 'sawtooth', dur: 0.45, vol: 0.05 });
    tone({ freq: 220, to: 90, type: 'sine', dur: 0.5, vol: 0.08, delay: 0.05 });
  },
  whoosh: () => burst({ dur: 0.45, vol: 0.12, from: 400, to: 3200, type: 'bandpass' }),
  open: () => {
    burst({ dur: 0.35, vol: 0.12, from: 600, to: 4000, type: 'bandpass' });
    tone({ freq: 880, to: 1760, type: 'sine', dur: 0.35, vol: 0.05, delay: 0.1 });
  },
  land: () => tone({ freq: 190, to: 80, type: 'sine', dur: 0.16, vol: 0.14 }),
  boom: () => {
    burst({ dur: 0.9, vol: 0.35, from: 1800, to: 60 });
    tone({ freq: 120, to: 40, type: 'sine', dur: 0.7, vol: 0.25 });
  },
  cashout: () => [784, 988, 1175, 1568].forEach((f, i) => tone({ freq: f, type: 'square', dur: 0.12, vol: 0.04, delay: i * 0.05 })),
  error: () => tone({ freq: 200, type: 'square', dur: 0.12, vol: 0.05 }),
};

/** Rocket engine hum whose pitch follows the multiplier. */
export function startEngine(): { set(multiplier: number): void; stop(): void } {
  const ac = audio();
  if (!ac) return { set() {}, stop() {} };
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  const filter = ac.createBiquadFilter();
  osc.type = 'sawtooth';
  osc.frequency.value = 70;
  filter.type = 'lowpass';
  filter.frequency.value = 420;
  gain.gain.setValueAtTime(0.0001, ac.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.035, ac.currentTime + 0.3);
  osc.connect(filter).connect(gain).connect(ac.destination);
  osc.start();
  return {
    set(m) {
      osc.frequency.setTargetAtTime(70 + Math.log(m) * 70, ac.currentTime, 0.1);
    },
    stop() {
      gain.gain.setTargetAtTime(0.0001, ac.currentTime, 0.05);
      osc.stop(ac.currentTime + 0.3);
    },
  };
}

export function isMuted() {
  return muted;
}

export function setMuted(value: boolean) {
  muted = value;
  try {
    localStorage.setItem(MUTE_KEY, value ? '1' : '0');
  } catch {
    // Preference just won't persist.
  }
}

/** Browsers only allow audio after a user gesture; warm the context on the first tap. */
export function unlockAudioOnFirstTap() {
  const unlock = () => {
    audio();
    window.removeEventListener('pointerdown', unlock);
  };
  window.addEventListener('pointerdown', unlock);
}
