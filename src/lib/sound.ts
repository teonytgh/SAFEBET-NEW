/** Synthesised UI sounds (Web Audio) — no audio files to download, works offline. */

const MUTE_KEY = 'brainrotcrash:muted';

function readMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

let muted = readMuted();

const VOLUME_KEY = 'brainrotcrash:volume';
/** The app's volume 0…1 (Настройки → «Громкость»): every sound goes through one master gain; the music follows it. */
let volume = (() => {
  try {
    const v = Number(localStorage.getItem(VOLUME_KEY));
    return localStorage.getItem(VOLUME_KEY) === null || !Number.isFinite(v) ? 1 : Math.min(1, Math.max(0, v));
  } catch {
    return 1;
  }
})();
let masterGain: GainNode | null = null;

function dest(ac: AudioContext): AudioNode {
  if (!masterGain || masterGain.context !== ac) {
    masterGain = ac.createGain();
    masterGain.gain.value = volume;
    masterGain.connect(ac.destination);
  }
  return masterGain;
}

export const VOLUME_EVENT = 'brainrotcrash:volume';

export function getVolume() {
  return volume;
}

export function setVolume(v: number) {
  volume = Math.min(1, Math.max(0, v));
  if (masterGain) masterGain.gain.value = volume;
  try {
    localStorage.setItem(VOLUME_KEY, String(volume));
  } catch {
    // Won't persist; fine.
  }
  window.dispatchEvent(new Event(VOLUME_EVENT));
}
let ctx: AudioContext | null = null;
let noise: AudioBuffer | null = null;
let lastTick = 0;
let lastType = 0;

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

/**
 * Every sound is a short CC0 sample from Kenney (kenney.nl — «Interface Sounds», «UI Audio», «Impact Sounds»; licences
 * in public/sfx/LICENSE-kenney*.txt): the owner, 2026-11-28 — «нормальные звуки, обычные, быстрые, простые… клик
 * везде… и на апгрейдере, и во всех режимах». The clicks and the common ones load on the first touch, the rest a moment
 * later; until a file is in, the old synth plays once as the fallback.
 */
type SampleName =
  | 'click'
  | 'soft'
  | 'tab'
  | 'coin'
  | 'cashout'
  | 'error'
  | 'peg'
  | 'reel'
  | 'win'
  | 'bigwin'
  | 'lose'
  | 'whoosh'
  | 'land'
  | 'open'
  | 'reveal'
  | 'tick'
  | 'boom'
  | 'chime'
  | 'absorb'
  | 'sparkle'
  | 'knock'
  | 'gulp'
  | 'growl'
  | 'creak'
  | 'ghost'
  | 'flash';
const SAMPLES: SampleName[] = ['click', 'soft', 'tab', 'coin', 'cashout', 'error', 'peg', 'reel', 'win', 'bigwin', 'lose', 'whoosh', 'land', 'open', 'reveal', 'tick', 'boom', 'chime', 'absorb', 'sparkle', 'knock', 'gulp', 'growl', 'creak', 'ghost', 'flash'];
const buffers = new Map<SampleName, AudioBuffer>();
let samplesLoading = false;

const FIRST: SampleName[] = ['click', 'soft', 'coin', 'win', 'lose', 'error', 'peg', 'reel', 'land'];

function loadSamples(ac: AudioContext) {
  if (samplesLoading) return;
  samplesLoading = true;
  const rest = SAMPLES.filter((n) => !FIRST.includes(n));
  loadSet(ac, FIRST);
  setTimeout(() => loadSet(ac, rest), 1500);
}

function loadSet(ac: AudioContext, names: SampleName[]) {
  for (const name of names) {
    fetch(`/sfx/${name}.wav?v=bc1`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((b) => ac.decodeAudioData(b))
      .then((buf) => buffers.set(name, buf))
      .catch(() => {});
  }
}

/** Plays a recorded sound; false when it isn't loaded yet (the caller falls back to the synth). */
function sample(name: SampleName, vol = 1, detune = 0): boolean {
  const ac = audio();
  if (!ac) return true; // muted: nothing at all
  loadSamples(ac);
  const buf = buffers.get(name);
  if (!buf) return false;
  const src = ac.createBufferSource();
  src.buffer = buf;
  if (detune) src.playbackRate.value = 1 + (Math.random() - 0.5) * detune;
  const gain = ac.createGain();
  gain.gain.value = vol;
  src.connect(gain).connect(dest(ac));
  src.start();
  return true;
}

/** Starts loading the recorded sounds early (the first tap), so the very first press already plays the good one. */
export function warmSounds() {
  const ac = audio();
  if (ac) loadSamples(ac);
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
  /** Seconds to full volume (a crisp click wants ~2 ms; the default 8 ms is softer). */
  attack?: number;
  /** Where it plays into (a score's own gain, so it can be cut short); the speakers by default. */
  out?: AudioNode;
}


function tone({ freq, to, type = 'sine', dur = 0.12, vol = 0.12, delay = 0, attack = 0.008, out }: ToneOptions) {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime + delay;
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (to) osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  gain.gain.setValueAtTime(0.0001, t);
  gain.gain.exponentialRampToValueAtTime(vol, t + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  osc.connect(gain).connect(out ?? dest(ac));
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function burst({ dur = 0.4, vol = 0.2, from = 2000, to = 300, type = 'lowpass' as BiquadFilterType, delay = 0, out = undefined as AudioNode | undefined }) {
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
  src.connect(filter).connect(gain).connect(out ?? dest(ac));
  src.start(t);
  src.stop(t + dur + 0.05);
}

/** A cat's «мяу» (iteration 37, the broom Meowl): a buzzy voice through two vowel formants, gliding up then down. */
function catMeow(vol = 0.07) {
  const ac = audio();
  if (!ac) return;
  const t = ac.currentTime;
  const dur = 0.5 + Math.random() * 0.15;
  const base = 520 + Math.random() * 120;
  const osc = ac.createOscillator();
  osc.type = 'sawtooth';
  osc.frequency.setValueAtTime(base * 0.85, t);
  osc.frequency.linearRampToValueAtTime(base * 1.45, t + dur * 0.35);
  osc.frequency.exponentialRampToValueAtTime(base * 0.8, t + dur);
  const vib = ac.createOscillator();
  const vibGain = ac.createGain();
  vib.frequency.value = 7;
  vibGain.gain.value = 9;
  vib.connect(vibGain).connect(osc.frequency);
  const out = ac.createGain();
  out.gain.setValueAtTime(0.0001, t);
  out.gain.exponentialRampToValueAtTime(vol, t + 0.05);
  out.gain.setValueAtTime(vol, t + dur * 0.6);
  out.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  // «i» → «a» → «u»: the formants slide with the vowel.
  for (const [f0, f1, f2, q] of [
    [2300, 1300, 800, 6],
    [700, 1100, 450, 5],
  ] as const) {
    const bp = ac.createBiquadFilter();
    bp.type = 'bandpass';
    bp.Q.value = q;
    bp.frequency.setValueAtTime(f0, t);
    bp.frequency.linearRampToValueAtTime(f1, t + dur * 0.4);
    bp.frequency.linearRampToValueAtTime(f2, t + dur);
    osc.connect(bp).connect(out);
  }
  out.connect(dest(ac));
  osc.start(t);
  vib.start(t);
  osc.stop(t + dur + 0.05);
  vib.stop(t + dur + 0.05);
}

/** A loop of wind for the flight: `set(0…1)` follows the speed, `stop()` fades it out. */
export interface WindLoop {
  set(level: number): void;
  stop(): void;
}

export const sfx = {
  /** Presses: one very quiet, short Kenney click (2026-11-28, the owner: «звуков нет почти»). */
  tap: () => void sample('soft', 0.5, 0.06),
  // A plain short default click (Kenney «UI Audio», the owner: «звук клика обычный, простой, везде»).
  press: (kind: 'click' | 'cta' | 'soft' = 'click') => void sample(kind === 'soft' ? 'soft' : 'click', 0.55, 0.04),
  liquid: () => void sample('tab', 0.3, 0.04),
  /** One typed letter of Meowl's speech: a soft typewriter key (a click of filtered noise, a slightly random pitch). */
  type: () => {
    const now = performance.now();
    if (now - lastType < 45) return;
    lastType = now;
    burst({ dur: 0.03, vol: 0.05, from: 5200 + Math.random() * 1600, to: 2400, type: 'bandpass' });
    tone({ freq: 1150 + Math.random() * 260, type: 'triangle', dur: 0.018, vol: 0.016 });
  },
  /** Meowl appears: a short «мяу» — a rising then falling glide. */
  meow: () => {
    tone({ freq: 520, to: 880, type: 'triangle', dur: 0.14, vol: 0.06 });
    tone({ freq: 880, to: 440, type: 'triangle', dur: 0.24, vol: 0.05, delay: 0.13 });
  },
  /** The broom Meowl's own «мяу» (a coin, an egg). */
  catMeow: () => catMeow(),
  /** «Небо Meowl»: the wind of the flight, louder and brighter with speed. */
  wind: (): WindLoop => {
    const ac = audio();
    if (!ac) return { set: () => {}, stop: () => {} };
    const src = ac.createBufferSource();
    src.buffer = noiseBuffer(ac);
    src.loop = true;
    const filter = ac.createBiquadFilter();
    filter.type = 'bandpass';
    filter.Q.value = 0.8;
    filter.frequency.value = 500;
    const gain = ac.createGain();
    gain.gain.value = 0.0001;
    src.connect(filter).connect(gain).connect(dest(ac));
    src.start();
    let stopped = false;
    return {
      set(level: number) {
        if (stopped) return;
        const v = Math.max(0, Math.min(1, level));
        const t = ac.currentTime;
        gain.gain.setTargetAtTime(0.0001 + v * 0.05, t, 0.25);
        filter.frequency.setTargetAtTime(380 + v * 900, t, 0.3);
      },
      stop() {
        if (stopped) return;
        stopped = true;
        gain.gain.setTargetAtTime(0.0001, ac.currentTime, 0.15);
        src.stop(ac.currentTime + 0.6);
      },
    };
  },
  /**
   * «Испытание» (2026-11-09, the owner: «жуткая музыка, оч тайная»): our own creepy loop, synthesised — a low drone a
   * minor second apart breathing through a slow filter, a far-off whistle sliding a tritone, a heartbeat, and now and
   * then a metal creak. `stop()` fades it out.
   */
  creep: (): { stop: () => void } => {
    const ac = audio();
    if (!ac) return { stop: () => {} };
    const out = ac.createGain();
    out.gain.value = 0.0001;
    out.gain.setTargetAtTime(1, ac.currentTime, 1.2);
    out.connect(dest(ac));
    const nodes: AudioScheduledSourceNode[] = [];
    // Drone: 55 Hz and a minor second above, through a lowpass that breathes.
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 260;
    lp.Q.value = 6;
    const droneGain = ac.createGain();
    droneGain.gain.value = 0.05;
    lp.connect(droneGain).connect(out);
    for (const f of [55, 58.27, 82.4]) {
      const o = ac.createOscillator();
      o.type = 'sawtooth';
      o.frequency.value = f;
      o.connect(lp);
      o.start();
      nodes.push(o);
    }
    const lfo = ac.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoAmt = ac.createGain();
    lfoAmt.gain.value = 170;
    lfo.connect(lfoAmt).connect(lp.frequency);
    lfo.start();
    nodes.push(lfo);
    // A far whistle wandering between a tritone, with a slow vibrato.
    const wh = ac.createOscillator();
    wh.type = 'sine';
    wh.frequency.value = 740;
    const vib = ac.createOscillator();
    vib.frequency.value = 4.5;
    const vibAmt = ac.createGain();
    vibAmt.gain.value = 6;
    vib.connect(vibAmt).connect(wh.frequency);
    const whGain = ac.createGain();
    whGain.gain.value = 0.0001;
    wh.connect(whGain).connect(out);
    wh.start();
    vib.start();
    nodes.push(wh, vib);
    // Wind under it all.
    const wind = ac.createBufferSource();
    wind.buffer = noiseBuffer(ac);
    wind.loop = true;
    const wf = ac.createBiquadFilter();
    wf.type = 'lowpass';
    wf.frequency.value = 420;
    const wg = ac.createGain();
    wg.gain.value = 0.025;
    wind.connect(wf).connect(wg).connect(out);
    wind.start();
    nodes.push(wind);
    let beat = 0;
    const timer = window.setInterval(() => {
      const t = ac.currentTime;
      beat++;
      // Heartbeat: two low thumps.
      if (beat % 2 === 0) {
        tone({ freq: 62, to: 40, type: 'sine', dur: 0.18, vol: 0.12, out });
        tone({ freq: 58, to: 38, type: 'sine', dur: 0.16, vol: 0.08, delay: 0.24, out });
      }
      // Now and then the whistle slides up a tritone and back.
      if (beat % 7 === 3) {
        const f = [622, 740, 880][beat % 3]!;
        wh.frequency.setTargetAtTime(f, t, 0.4);
        whGain.gain.setTargetAtTime(0.018, t, 0.6);
        whGain.gain.setTargetAtTime(0.0001, t + 2.2, 0.8);
      }
      // A metal creak somewhere.
      if (beat % 11 === 5) burst({ dur: 0.9, vol: 0.05, from: 900, to: 300, type: 'bandpass', out });
    }, 900);
    let stopped = false;
    return {
      stop() {
        if (stopped) return;
        stopped = true;
        window.clearInterval(timer);
        out.gain.setTargetAtTime(0.0001, ac.currentTime, 0.4);
        for (const n of nodes) n.stop(ac.currentTime + 2);
      },
    };
  },
  /** A sword cutting the air. */
  swing: () => burst({ dur: 0.18, vol: 0.09, from: 1800, to: 5200, type: 'bandpass' }),
  /** A sword landing. */
  hit: () => {
    burst({ dur: 0.12, vol: 0.12, from: 2400, to: 600, type: 'lowpass' });
    tone({ freq: 240, to: 120, type: 'square', dur: 0.1, vol: 0.05 });
  },
  /** Knocked out of the sky: a falling whistle and a thump. */
  ko: () => {
    tone({ freq: 1200, to: 220, type: 'sine', dur: 0.6, vol: 0.06 });
    tone({ freq: 110, to: 60, type: 'sine', dur: 0.25, vol: 0.14, delay: 0.55 });
  },
  /** The fight begins (and ends): a war horn. */
  horn: () => {
    tone({ freq: 196, type: 'sawtooth', dur: 0.7, vol: 0.05 });
    tone({ freq: 294, type: 'sawtooth', dur: 0.7, vol: 0.035, delay: 0.05 });
    tone({ freq: 392, type: 'triangle', dur: 0.5, vol: 0.04, delay: 0.35 });
  },
  /** Rate-limited so fast reels don't turn into a buzz. */
  tick: () => {
    if (sample('tick', 0.3)) return;
    const now = performance.now();
    if (now - lastTick < 28) return;
    lastTick = now;
    tone({ freq: 1700, type: 'square', dur: 0.02, vol: 0.025 });
  },
  coin: () => {
    if (sample('coin', 0.45, 0.04)) return;
    tone({ freq: 1320, type: 'triangle', dur: 0.08, vol: 0.08 });
    tone({ freq: 1980, type: 'triangle', dur: 0.14, vol: 0.07, delay: 0.07 });
  },
  /** A win: a cold, clear bell — a shimmer, a low thump and a glassy chord that rings out. */
  win: () => {
    if (sample('win', 0.5)) return;
    burst({ dur: 0.5, vol: 0.07, from: 7000, to: 11000, type: 'highpass' });
    tone({ freq: 110, to: 70, type: 'sine', dur: 0.25, vol: 0.16 });
    [988, 1480, 1976, 2960].forEach((f, i) => tone({ freq: f, type: 'sine', dur: 0.9 - i * 0.15, vol: 0.075 - i * 0.012, delay: i * 0.05 }));
  },
  /** «Небо Meowl»: an admin dropped a rare egg — a shimmer and a rising horn call. */
  eggAlert: () => {
    burst({ dur: 0.7, vol: 0.06, from: 6000, to: 9000, type: 'highpass' });
    [392, 523, 659, 784].forEach((f, i) => tone({ freq: f, type: 'sawtooth', dur: 0.28, vol: 0.035, delay: 0.05 + i * 0.12 }));
    tone({ freq: 1046, type: 'triangle', dur: 0.6, vol: 0.06, delay: 0.55 });
  },
  /** «Анонс в игре»: a two-note fanfare with a shimmer — someone important is talking. */
  announce: () => {
    burst({ dur: 0.5, vol: 0.05, from: 5000, to: 9000, type: 'highpass' });
    tone({ freq: 659, type: 'triangle', dur: 0.22, vol: 0.1 });
    tone({ freq: 988, type: 'triangle', dur: 0.4, vol: 0.1, delay: 0.16 });
    tone({ freq: 1319, type: 'sine', dur: 0.5, vol: 0.05, delay: 0.32 });
  },
  /** «Небо Meowl»: an egg picked up — a sparkling run up. */
  egg: () => {
    [880, 1109, 1319, 1760, 2217].forEach((f, i) => tone({ freq: f, type: 'triangle', dur: 0.16, vol: 0.07, delay: i * 0.05 }));
    burst({ dur: 0.5, vol: 0.05, from: 4000, to: 8000, type: 'bandpass', delay: 0.1 });
  },
  bigWin: () => {
    if (sample('bigwin', 0.55)) return;
    [523, 659, 784, 1047, 1319].forEach((f, i) => tone({ freq: f, type: 'triangle', dur: 0.3, vol: 0.09, delay: i * 0.07 }));
    [1568, 2093].forEach((f, i) => tone({ freq: f, type: 'sine', dur: 0.5, vol: 0.05, delay: 0.4 + i * 0.1 }));
  },
  /** A loss: a dull steel thud with a low, cold drop. */
  lose: () => {
    if (sample('lose', 0.4)) return;
    burst({ dur: 0.12, vol: 0.2, from: 1400, to: 200, type: 'lowpass' });
    tone({ freq: 174, to: 82, type: 'sine', dur: 0.5, vol: 0.14 });
    tone({ freq: 1320, to: 900, type: 'sine', dur: 0.25, vol: 0.025, delay: 0.03 });
  },
  whoosh: () => sample('whoosh', 0.35) || burst({ dur: 0.45, vol: 0.12, from: 400, to: 3200, type: 'bandpass' }),
  open: () => {
    if (sample('open', 0.45)) return;
    burst({ dur: 0.35, vol: 0.12, from: 600, to: 4000, type: 'bandpass' });
    tone({ freq: 880, to: 1760, type: 'sine', dur: 0.35, vol: 0.05, delay: 0.1 });
  },
  /** The stop: a heavy steel clack and a short cold ring. */
  land: () => {
    if (sample('land', 0.5)) return;
    burst({ dur: 0.05, vol: 0.28, from: 6000, to: 1500, type: 'bandpass' });
    tone({ freq: 140, to: 60, type: 'sine', dur: 0.2, vol: 0.2 });
    [1980, 2970, 4190].forEach((f, i) => tone({ freq: f, type: 'sine', dur: 0.5 - i * 0.12, vol: 0.035 }));
  },
  /** Fingers snapping: a dry, bright click with a little room. */
  snap: () => {
    burst({ dur: 0.05, vol: 0.55, from: 9000, to: 2500, type: 'bandpass' });
    tone({ freq: 1900, to: 700, type: 'triangle', dur: 0.04, vol: 0.12 });
    burst({ dur: 0.25, vol: 0.06, from: 4000, to: 900, type: 'bandpass', delay: 0.03 });
  },
  boom: () => {
    if (sample('boom', 0.6)) return;
    burst({ dur: 0.9, vol: 0.35, from: 1800, to: 60 });
    tone({ freq: 120, to: 40, type: 'sine', dur: 0.7, vol: 0.25 });
  },
  cashout: () => sample('cashout', 0.5) || [784, 988, 1175, 1568].forEach((f, i) => tone({ freq: f, type: 'square', dur: 0.12, vol: 0.04, delay: i * 0.05 })),
  error: () => sample('error', 0.4) || tone({ freq: 200, type: 'square', dur: 0.12, vol: 0.05 }),
  /** The case gathering power before it bursts open: a rising hum and a swelling hiss. */
  charge: (seconds: number, delay = 0, out?: AudioNode) => {
    tone({ freq: 110, to: 440, type: 'sawtooth', dur: seconds, vol: 0.035, delay, out });
    tone({ freq: 220, to: 880, type: 'sine', dur: seconds, vol: 0.05, delay, out });
    burst({ dur: seconds, vol: 0.06, from: 300, to: 5000, type: 'bandpass', delay, out });
  },
  /**
   * «Щелчок»'s walk: a dark drone that swells with Sammyni's aura, a heavy footstep on every step (`steps`, seconds
   * from now; every other one lands on an aura pulse and flares with an eerie chord and a whoosh), then the build-up
   * hum climbs from `walkEnd` to the snap at `snapAt`. Returns stop() for a skipped cutscene.
   */
  snapScore: (steps: number[], walkEnd: number, snapAt: number): { stop(): void } => {
    const ac = audio();
    if (!ac) return { stop() {} };
    const t0 = ac.currentTime;
    const master = ac.createGain();
    master.connect(dest(ac));
    // The drone: two detuned saws and a fifth below, through a low-pass that opens as the aura grows.
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(120, t0);
    lp.frequency.exponentialRampToValueAtTime(900, t0 + walkEnd);
    const drone = ac.createGain();
    drone.gain.setValueAtTime(0.0001, t0);
    drone.gain.exponentialRampToValueAtTime(0.06, t0 + 1.4);
    drone.gain.setValueAtTime(0.06, t0 + walkEnd - 0.3);
    drone.gain.exponentialRampToValueAtTime(0.0001, t0 + snapAt + 0.2);
    lp.connect(drone).connect(master);
    for (const [freq, type] of [[55, 'sawtooth'], [55.6, 'sawtooth'], [36.7, 'triangle']] as const) {
      const osc = ac.createOscillator();
      osc.type = type;
      osc.frequency.value = freq;
      osc.connect(lp);
      osc.start(t0);
      osc.stop(t0 + snapAt + 0.3);
    }
    steps.forEach((at, i) => {
      const heavy = i % 2 === 0;
      tone({ freq: heavy ? 74 : 92, to: 30, type: 'sine', dur: heavy ? 0.42 : 0.24, vol: heavy ? 0.26 : 0.14, delay: at, out: master });
      burst({ dur: 0.14, vol: heavy ? 0.12 : 0.06, from: 900, to: 110, type: 'lowpass', delay: at, out: master });
      if (heavy) {
        // The aura flares: a low diminished chord and a dark whoosh.
        [110, 130.8, 155.6].forEach((f) => tone({ freq: f, type: 'sine', dur: 0.7, vol: 0.022 + i * 0.0012, delay: at + 0.02, out: master }));
        burst({ dur: 0.55, vol: 0.035 + i * 0.002, from: 2600, to: 380, type: 'bandpass', delay: at + 0.03, out: master });
      }
    });
    sfx.charge(snapAt - walkEnd + 0.4, walkEnd - 0.4, master);
    return {
      stop() {
        master.gain.setTargetAtTime(0.0001, ac.currentTime, 0.05);
      },
    };
  },
  /** The lid flies open: a deep thump, a bright crack and a shimmer. */
  burstOpen: () => {
    if (sample('open', 0.45)) return;
    tone({ freq: 90, to: 38, type: 'sine', dur: 0.5, vol: 0.28 });
    burst({ dur: 0.5, vol: 0.22, from: 5000, to: 400, type: 'lowpass' });
    [1568, 2093, 2637].forEach((f, i) => tone({ freq: f, type: 'sine', dur: 0.4, vol: 0.035, delay: 0.05 + i * 0.05 }));
  },
  /**
   * The upgrader needle passing a mark (2026-11-04, the owner: «приятный звук»): a soft music-box pluck walking a
   * pentatonic scale, so a fast spin sounds like a gentle run of notes and the slow end like single drops.
   */
  /**
   * A pawl of the upgrader's ratchet (2026-11-06, the owner: «звук крутки гррр»): while the wheel flies the growl loop
   * carries the sound, so a tick is quiet; as it brakes each pawl knocks louder and lower — «тррр… тр… тк».
   */
  /**
   * The upgrader's pointer clicking past the pegs (2026-11-16, the owner's reference video: «звуки приятные крутки»):
   * a crisp, quiet «тик» — a 2–3 ms bright burst (≈ 6.5 kHz) with a small glassy body, about 20 a second at full
   * speed (never denser) and spreading out as the wheel slows. Each click is a hair higher or lower, so it never drones.
   */
  pegTick: (speed: number) => {
    const now = performance.now();
    if (now - lastTick < 70) return;
    lastTick = now;
    if (sample('peg', 0.18 + (1 - Math.min(1, speed)) * 0.17, 0.08)) return;
    const calm = 1 - Math.min(1, speed);
    const jitter = 0.94 + Math.random() * 0.12;
    burst({ dur: 0.012, vol: 0.05 + calm * 0.05, from: 7200 * jitter, to: 5200 * jitter, type: 'bandpass' });
    tone({ freq: 2350 * jitter, to: 1900 * jitter, type: 'sine', dur: 0.03, vol: 0.018 + calm * 0.035, attack: 0.001 });
  },
  dialTick: (speed: number) => {
    const now = performance.now();
    // 2026-11-08 (the owner: «газонокосилка», «сделай приятнее»): a soft wooden «ток», rarer and quieter at full speed,
    // clearer as the wheel slows — no buzz.
    if (now - lastTick < (speed > 0.5 ? 110 : 70)) return;
    lastTick = now;
    const calm = 1 - Math.min(1, speed);
    tone({ freq: 1250 + calm * 250, to: 900, type: 'sine', dur: 0.05, vol: 0.05 + calm * 0.06, attack: 0.002 });
    burst({ dur: 0.014, vol: 0.045 + calm * 0.035, from: 2400, to: 1400, type: 'bandpass' });
  },
  /**
   * The upgrader's «гррр» while it spins: a low sawtooth chopped by a fast square LFO (a ratchet rattling) through a
   * low-pass; `set(speed 0…1)` raises the pitch, the rattle rate and the volume with the speed, `stop()` fades it.
   */
  spinGrowl: (): WindLoop => {
    // Silent since 2026-11-28 (the owner wants the light sounds only): the ticks carry the spin.
    const ac = null as AudioContext | null;
    if (!ac) return { set: () => {}, stop: () => {} };
    const osc = ac.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.value = 70;
    const lfo = ac.createOscillator();
    lfo.type = 'square';
    lfo.frequency.value = 30;
    const chop = ac.createGain();
    chop.gain.value = 0.5;
    const depth = ac.createGain();
    depth.gain.value = 0.5;
    lfo.connect(depth).connect(chop.gain);
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 600;
    filter.Q.value = 2;
    const gain = ac.createGain();
    gain.gain.value = 0.0001;
    osc.connect(chop).connect(filter).connect(gain).connect(dest(ac));
    osc.start();
    lfo.start();
    let stopped = false;
    return {
      set(level: number) {
        if (stopped) return;
        // The low braking growl all the way (the fast one sounded like a lawnmower): fixed pitch and rattle.
        void level;
        const t = ac.currentTime;
        gain.gain.setTargetAtTime(0.035, t, 0.08);
        osc.frequency.setTargetAtTime(62, t, 0.1);
        lfo.frequency.setTargetAtTime(13, t, 0.1);
        filter.frequency.setTargetAtTime(450, t, 0.1);
      },
      stop() {
        if (stopped) return;
        stopped = true;
        gain.gain.setTargetAtTime(0.0001, ac.currentTime, 0.06);
        osc.stop(ac.currentTime + 0.4);
        lfo.stop(ac.currentTime + 0.4);
      },
    };
  },
  /**
   * A reel card passing the marker: a short woody click. `speed` 0…1 brightens it while the reel flies and
   * lets it get heavier as it slows down.
   */
  reelTick: (speed: number) => {
    // Easy on the ears (2026-11-03, the owner: «прям для ушей приятный»): a soft rounded «tock» — a short sine knock with a
    // gentle glassy top and a hint of click, no harsh noise; a touch warmer and fuller as the reel slows.
    const now = performance.now();
    if (now - lastTick < 30) return;
    lastTick = now;
    if (sample('reel', 0.22 + (1 - Math.max(0, Math.min(1, speed))) * 0.15, 0.08)) return;
    const ac = audio();
    if (!ac) return;
    const v = Math.max(0, Math.min(1, speed));
    const loud = 0.8 + (1 - v) * 0.35;
    tone({ freq: 1180, to: 980, type: 'sine', dur: 0.05, vol: 0.06 * loud });
    tone({ freq: 2360, to: 2200, type: 'sine', dur: 0.03, vol: 0.018 * loud });
    tone({ freq: 330, to: 260, type: 'sine', dur: 0.04, vol: 0.05 * loud });
    burst({ dur: 0.006, vol: 0.05 * loud, from: 6000, to: 4000, type: 'bandpass' });
  },
  /** The drop is revealed: the dearer, the grander. */
  reveal: (tier: 'common' | 'rare' | 'epic' | 'legendary' | 'secret') => {
    if (sample('reveal', 0.5)) return;
    const chords: Record<string, number[]> = {
      common: [523, 659],
      rare: [523, 659, 784],
      epic: [587, 740, 880, 1175],
      legendary: [523, 659, 784, 1047, 1319],
      secret: [440, 554, 659, 880, 1109, 1319],
    };
    const notes = chords[tier]!;
    tone({ freq: 150, to: 60, type: 'sine', dur: 0.25, vol: 0.18 });
    notes.forEach((f, i) => tone({ freq: f, type: 'triangle', dur: 0.5, vol: 0.075, delay: 0.04 + i * 0.06 }));
    if (tier === 'legendary' || tier === 'secret') {
      burst({ dur: 0.9, vol: 0.08, from: 6000, to: 2000, type: 'highpass', delay: 0.1 });
      [2093, 2637, 3136].forEach((f, i) => tone({ freq: f, type: 'sine', dur: 0.6, vol: 0.03, delay: 0.45 + i * 0.09 }));
    }
  },
  /** The stake is sucked into the ring. */
  absorb: () => {
    if (sample('absorb', 0.45)) return;
    burst({ dur: 0.5, vol: 0.1, from: 3200, to: 300, type: 'bandpass' });
    tone({ freq: 660, to: 165, type: 'sine', dur: 0.5, vol: 0.06 });
  },
  /** Glass (or a pumpkin shell) cracking: a sharp snap and a few splinters. */
  crack: () => {
    if (sample('lose', 0.35)) return;
    burst({ dur: 0.12, vol: 0.3, from: 7000, to: 1200, type: 'highpass' });
    tone({ freq: 140, to: 50, type: 'sine', dur: 0.3, vol: 0.18 });
    for (let i = 0; i < 3; i++) burst({ dur: 0.05, vol: 0.08, from: 6000, to: 2500, type: 'highpass', delay: 0.06 + i * 0.05 + Math.random() * 0.03 });
  },
  /** A safe pick: a chime that climbs with each step (`step` 0, 1, 2…). */
  chime: (step: number) => {
    if (sample('chime', 0.4, 0.1)) return;
    const f = 523 * 2 ** (Math.min(step, 14) / 12) * 1.5;
    tone({ freq: f, type: 'triangle', dur: 0.28, vol: 0.08 });
    tone({ freq: f * 1.5, type: 'sine', dur: 0.4, vol: 0.04, delay: 0.05 });
    burst({ dur: 0.08, vol: 0.06, from: 2500, to: 700, type: 'bandpass' });
  },
  /** A ghost: a wobbling, falling «woooo» with a breath of wind. */
  ghost: () => {
    if (sample('ghost', 0.35)) return;
    const ac = audio();
    if (!ac) return;
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    const lfo = ac.createOscillator();
    const depth = ac.createGain();
    const gain = ac.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, t);
    osc.frequency.exponentialRampToValueAtTime(180, t + 1.1);
    lfo.frequency.value = 7;
    depth.gain.value = 26;
    lfo.connect(depth).connect(osc.frequency);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.11, t + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 1.2);
    osc.connect(gain).connect(dest(ac));
    osc.start(t);
    lfo.start(t);
    osc.stop(t + 1.25);
    lfo.stop(t + 1.25);
    burst({ dur: 1.1, vol: 0.07, from: 900, to: 200, type: 'bandpass' });
    tone({ freq: 70, to: 40, type: 'sine', dur: 0.6, vol: 0.2 });
  },
  /** A runner's footfall: a soft low thump, a little different every time. */
  step: () => {
    const f = 90 + Math.random() * 50;
    tone({ freq: f, to: f * 0.6, type: 'sine', dur: 0.07, vol: 0.06 });
    burst({ dur: 0.04, vol: 0.025, from: 900, to: 300, type: 'lowpass' });
  },
  /** The start countdown: three low beeps, then a high one for «Вперёд!». */
  countdown: (go: boolean) => {
    tone({ freq: go ? 1046 : 523, type: 'square', dur: go ? 0.35 : 0.16, vol: 0.05 });
    if (go) burst({ dur: 0.3, vol: 0.08, from: 500, to: 3000, type: 'bandpass' });
  },
  /** Knock-knock on a wooden door. */
  knock: () => {
    if (sample('knock', 0.5, 0.08)) return;
    [0, 0.17].forEach((d) => {
      tone({ freq: 180, to: 90, type: 'sine', dur: 0.09, vol: 0.16, delay: d });
      burst({ dur: 0.05, vol: 0.09, from: 1600, to: 500, type: 'lowpass', delay: d });
    });
  },
  /** The Haunted Fuse's tongue lashing out: a wet rising slurp. */
  slurp: () => {
    if (sample('gulp', 0.4, 0.1)) return;
    burst({ dur: 0.32, vol: 0.12, from: 300, to: 2400, type: 'bandpass' });
    tone({ freq: 140, to: 420, type: 'sine', dur: 0.26, vol: 0.08 });
  },
  /** …and swallowing the set: a deep gulp with a pop. */
  gulp: () => {
    if (sample('gulp', 0.45)) return;
    tone({ freq: 210, to: 60, type: 'sine', dur: 0.32, vol: 0.22 });
    tone({ freq: 90, to: 50, type: 'triangle', dur: 0.4, vol: 0.12, delay: 0.08 });
    burst({ dur: 0.08, vol: 0.12, from: 900, to: 300, type: 'lowpass', delay: 0.02 });
  },
  /** A low growl when the house is poked. */
  growl: () => {
    if (sample('growl', 0.45)) return;
    const ac = audio();
    if (!ac) return;
    const t = ac.currentTime;
    const osc = ac.createOscillator();
    const lfo = ac.createOscillator();
    const depth = ac.createGain();
    const gain = ac.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(70, t);
    osc.frequency.linearRampToValueAtTime(52, t + 0.6);
    lfo.frequency.value = 23;
    depth.gain.value = 0.05;
    lfo.connect(depth).connect(gain.gain);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(0.07, t + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.65);
    osc.connect(gain).connect(dest(ac));
    osc.start(t);
    lfo.start(t);
    osc.stop(t + 0.7);
    lfo.stop(t + 0.7);
  },
  /** A spider scurrying off: a dry little rustle. */
  scurry: () => {
    burst({ dur: 0.22, vol: 0.06, from: 6000, to: 2600, type: 'highpass' });
    [0, 0.05, 0.1].forEach((d) => tone({ freq: 2400, to: 1800, type: 'triangle', dur: 0.03, vol: 0.02, delay: d }));
  },
  /** A door creaking open. */
  creak: () => sample('creak', 0.35) || tone({ freq: 240, to: 520, type: 'sawtooth', dur: 0.35, vol: 0.025 }),
  /** A camera flash at the finish line. */
  flash: () => {
    if (sample('flash', 0.4)) return;
    burst({ dur: 0.18, vol: 0.12, from: 8000, to: 3000, type: 'highpass' });
    tone({ freq: 1800, to: 900, type: 'sine', dur: 0.12, vol: 0.03 });
  },
  /** A few random tinkles (sparkles around a rare drop). */
  sparkle: () => {
    if (sample('sparkle', 0.35, 0.1)) return;
    for (let i = 0; i < 4; i++) tone({ freq: 2200 + Math.random() * 1800, type: 'sine', dur: 0.12, vol: 0.025, delay: i * 0.07 + Math.random() * 0.04 });
  },
};

/** Rocket engine hum whose pitch follows the multiplier. */
export function startEngine(): { set(multiplier: number): void; stop(): void } {
  // 2026-11-28 (the owner: «звуки обычные, простые»): no engine drone any more — one short whoosh at the lift-off.
  sfx.whoosh();
  const ac = null as AudioContext | null;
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
  osc.connect(filter).connect(gain).connect(dest(ac));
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
  // The tacos track follows the app's sound switch (src/lib/tacosMusic.ts).
  window.dispatchEvent(new Event(SOUND_EVENT));
}

export const SOUND_EVENT = 'brainrotcrash:sound';

/** Browsers only allow audio after a user gesture; warm the context on the first tap. */
export function unlockAudioOnFirstTap() {
  const unlock = () => {
    audio();
    window.removeEventListener('pointerdown', unlock);
  };
  window.addEventListener('pointerdown', unlock);
}
