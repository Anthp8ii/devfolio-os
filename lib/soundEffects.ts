// Signature JINCX Acoustic & Polyphonic Harmonic Sound Engine
// Uses Web Audio API FM synthesis, stereo detuned harmonics, and resonant filters
// to create a tactile, musical soundscape (zero external audio file dependencies).

const SOUND_STORAGE_KEY = 'jincx_acoustic_sound_enabled';

let sharedAudioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  try {
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return null;
    if (!sharedAudioCtx || sharedAudioCtx.state === 'closed') {
      sharedAudioCtx = new AudioCtx();
    }
    if (sharedAudioCtx.state === 'suspended') {
      sharedAudioCtx.resume().catch(() => {});
    }
    return sharedAudioCtx;
  } catch {
    return null;
  }
}

export function isSoundEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return localStorage.getItem(SOUND_STORAGE_KEY) !== 'false';
  } catch {
    return true;
  }
}

export function setSoundEnabled(enabled: boolean): void {
  try {
    localStorage.setItem(SOUND_STORAGE_KEY, String(enabled));
    window.dispatchEvent(new CustomEvent('jincx-sound-toggled', { detail: { enabled } }));
  } catch {
    // Ignore storage errors
  }
}

// Helper: Play a single FM-modulated crystalline pluck/bell voice
function triggerHarmonicVoice(
  ctx: AudioContext,
  freq: number,
  startTime: number,
  duration: number,
  volume = 0.08,
  modRatio = 2.0,
  modIndex = 45,
  pan = 0
) {
  const carrier = ctx.createOscillator();
  const modulator = ctx.createOscillator();
  const modGain = ctx.createGain();
  const envGain = ctx.createGain();
  const filter = ctx.createBiquadFilter();

  carrier.type = 'sine';
  carrier.frequency.setValueAtTime(freq, startTime);

  modulator.type = 'triangle';
  modulator.frequency.setValueAtTime(freq * modRatio, startTime);

  // FM index decays quickly for a glassy kalimba/marimba attack
  modGain.gain.setValueAtTime(modIndex, startTime);
  modGain.gain.exponentialRampToValueAtTime(0.5, startTime + duration * 0.65);

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(freq * 5.5, startTime);
  filter.frequency.exponentialRampToValueAtTime(freq * 1.4, startTime + duration);

  envGain.gain.setValueAtTime(0.0001, startTime);
  envGain.gain.linearRampToValueAtTime(volume, startTime + 0.012);
  envGain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  modulator.connect(modGain);
  modGain.connect(carrier.frequency);
  carrier.connect(filter);

  if (typeof ctx.createStereoPanner === 'function') {
    const panner = ctx.createStereoPanner();
    panner.pan.setValueAtTime(pan, startTime);
    filter.connect(panner);
    panner.connect(envGain);
  } else {
    filter.connect(envGain);
  }

  envGain.connect(ctx.destination);

  modulator.start(startTime);
  carrier.start(startTime);
  modulator.stop(startTime + duration + 0.02);
  carrier.stop(startTime + duration + 0.02);
}

// 1. Unique Crystalline Lydian 3D App Flip Chord
export function playAppFlipChord(): void {
  if (!isSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  // Fmaj9(#11) crystalline shimmer: F4, A4, C5, E5, G5, B5
  const chord = [349.23, 440.0, 523.25, 659.25, 783.99, 987.77];
  chord.forEach((freq, i) => {
    const pan = (i - 2.5) * 0.28;
    triggerHarmonicVoice(ctx, freq, now + i * 0.038, 0.55, 0.045, 3.0, 35, pan);
  });

  // Warm sub-bass air whoosh
  const sub = ctx.createOscillator();
  const subGain = ctx.createGain();
  sub.type = 'sine';
  sub.frequency.setValueAtTime(110, now);
  sub.frequency.exponentialRampToValueAtTime(174.61, now + 0.45);
  subGain.gain.setValueAtTime(0.001, now);
  subGain.gain.linearRampToValueAtTime(0.06, now + 0.08);
  subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
  sub.connect(subGain);
  subGain.connect(ctx.destination);
  sub.start(now);
  sub.stop(now + 0.58);
}

// 2. Tactile Organic Kalimba / Glass Micro-Click for UI Controls
export function playTactileClick(variant: 'soft' | 'crisp' | 'tab' | 'toggle' = 'soft'): void {
  if (!isSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  if (variant === 'tab') {
    triggerHarmonicVoice(ctx, 587.33, now, 0.14, 0.038, 2.5, 28, -0.15);
    triggerHarmonicVoice(ctx, 880.0, now + 0.025, 0.16, 0.032, 2.0, 20, 0.15);
  } else if (variant === 'toggle') {
    triggerHarmonicVoice(ctx, 523.25, now, 0.12, 0.04, 1.5, 22, 0);
    triggerHarmonicVoice(ctx, 783.99, now + 0.035, 0.15, 0.04, 1.5, 22, 0);
  } else if (variant === 'crisp') {
    triggerHarmonicVoice(ctx, 740.0, now, 0.09, 0.035, 3.5, 40, 0);
  } else {
    triggerHarmonicVoice(ctx, 493.88, now, 0.08, 0.028, 2.0, 18, 0);
  }
}

// 3. Unique Musical Resonance Spectrum for Pulse Social Reactions
export type PulseResonanceType = 'spark' | 'cosign' | 'shipped' | 'deepsignal' | 'boost';

export function playPulseResonance(type: PulseResonanceType): void {
  if (!isSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const presets: Record<PulseResonanceType, number[]> = {
    spark: [523.25, 659.25, 1046.5],       // Bright C Major Spark
    cosign: [440.0, 659.25, 880.0],        // Warm A5 Fifth Lock
    shipped: [392.0, 493.88, 587.33, 783.99], // Ascending G Major Launch
    deepsignal: [329.63, 493.88, 659.25, 739.99], // E Lydian Deep Signal
    boost: [587.33, 739.99, 880.0, 1174.66, 1479.98] // Golden D Major9 Arpeggio
  };

  const notes = presets[type] || presets.spark;
  notes.forEach((freq, idx) => {
    const pan = (idx - (notes.length - 1) / 2) * 0.25;
    triggerHarmonicVoice(ctx, freq, now + idx * 0.045, 0.34, 0.055, 2.0, 32, pan);
  });
}

// 4. Capsule Publish / Message Transmission Arpeggio
export function playCapsulePublishChime(): void {
  if (!isSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const notes = [440.0, 554.37, 659.25, 830.61, 1108.73]; // A Major7#11
  notes.forEach((freq, idx) => {
    triggerHarmonicVoice(ctx, freq, now + idx * 0.05, 0.42, 0.05, 2.0, 28, (idx - 2) * 0.2);
  });
}

// 5. Passport Physical Stamp & Achievement Fanfare
export function playPassportStampImpact(): void {
  if (!isSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  // Low mechanical thud + high crystalline seal lock
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'triangle';
  osc.frequency.setValueAtTime(165, now);
  osc.frequency.exponentialRampToValueAtTime(46, now + 0.15);
  gain.gain.setValueAtTime(0.22, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.17);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.18);

  triggerHarmonicVoice(ctx, 880, now + 0.07, 0.28, 0.05, 3.0, 40, -0.2);
  triggerHarmonicVoice(ctx, 1318.5, now + 0.11, 0.35, 0.05, 2.0, 30, 0.2);
}

export function playRewardFanfare(): void {
  if (!isSoundEnabled()) return;
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const fanfare = [523.25, 659.25, 783.99, 987.77, 1174.66, 1567.98];
  fanfare.forEach((freq, idx) => {
    triggerHarmonicVoice(ctx, freq, now + idx * 0.06, 0.5, 0.06, 2.5, 35, (idx - 2.5) * 0.2);
  });
}

// 6. Generative Melodic Audio Wave Player for Pulse Social "Voice & Synth Wave" Capsules
export function playGenerativeWaveCapsule(
  melodyIndex: number,
  onEnd?: () => void
): () => void {
  const ctx = getAudioContext();
  if (!ctx) {
    if (onEnd) setTimeout(onEnd, 1000);
    return () => {};
  }

  const sequences: number[][] = [
    [440.0, 523.25, 659.25, 587.33, 493.88, 659.25, 783.99, 880.0],
    [349.23, 440.0, 523.25, 659.25, 587.33, 523.25, 440.0, 698.46],
    [392.0, 493.88, 587.33, 739.99, 659.25, 587.33, 493.88, 783.99]
  ];
  const seq = sequences[melodyIndex % sequences.length];
  const now = ctx.currentTime;
  const stepDuration = 0.28;

  seq.forEach((freq, i) => {
    triggerHarmonicVoice(ctx, freq, now + i * stepDuration, 0.42, 0.055, 2.0, 26, ((i % 2) - 0.5) * 0.35);
    if (i % 2 === 0) {
      triggerHarmonicVoice(ctx, freq * 0.5, now + i * stepDuration, 0.55, 0.04, 1.0, 12, 0);
    }
  });

  const totalMs = seq.length * stepDuration * 1000 + 250;
  const timer = window.setTimeout(() => {
    onEnd?.();
  }, totalMs);

  return () => {
    window.clearTimeout(timer);
  };
}
