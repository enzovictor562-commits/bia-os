let sharedSfxContext: AudioContext | null = null;
let mobileUnlockBound = false;

function getAudioContextConstructor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    AudioContext?: typeof AudioContext;
    webkitAudioContext?: typeof AudioContext;
  };
  return win.AudioContext || win.webkitAudioContext || null;
}

export function getOrCreateSfxContext(): AudioContext | null {
  const Ctor = getAudioContextConstructor();
  if (!Ctor) return null;
  if (!sharedSfxContext) {
    sharedSfxContext = new Ctor();
  }
  if (sharedSfxContext.state === 'suspended') {
    sharedSfxContext.resume().catch(() => {});
  }
  return sharedSfxContext;
}

/**
 * Unlocks Web Audio on the first mobile touch/pointer/keyboard gesture so iOS Safari
 * and Android Chrome never drop subtle tactile SFX.
 */
export function initMobileSfxUnlock(): () => void {
  if (typeof window === 'undefined' || mobileUnlockBound) {
    return () => {};
  }
  mobileUnlockBound = true;

  const unlock = () => {
    const ctx = getOrCreateSfxContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    if (ctx && ctx.state === 'running') {
      cleanup();
    }
  };

  const cleanup = () => {
    window.removeEventListener('pointerdown', unlock);
    window.removeEventListener('touchstart', unlock);
    window.removeEventListener('keydown', unlock);
    mobileUnlockBound = false;
  };

  window.addEventListener('pointerdown', unlock, { passive: true });
  window.addEventListener('touchstart', unlock, { passive: true });
  window.addEventListener('keydown', unlock, { passive: true });

  return cleanup;
}

export type TactileSoundTone =
  | 'click'
  | 'unlock'
  | 'redeem'
  | 'denied'
  | 'success'
  | 'alert'
  | 'collect';

function triggerSoftNote(
  ctx: AudioContext,
  startAt: number,
  freqStart: number,
  freqEnd: number,
  duration: number,
  peakGain: number,
  type: OscillatorType = 'sine',
  filterCutoff: number = 1800
): void {
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, startAt);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), startAt + duration);
  }

  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(filterCutoff, startAt);
  filter.Q.setValueAtTime(0.7, startAt);

  gain.gain.setValueAtTime(0.0001, startAt);
  gain.gain.linearRampToValueAtTime(peakGain, startAt + Math.min(0.014, duration * 0.2));
  gain.gain.exponentialRampToValueAtTime(0.0001, startAt + duration);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startAt);
  osc.stop(startAt + duration + 0.02);
}

/**
 * Plays subtle, warm physical/paper-like Web Audio SFX independent of music playback.
 */
export function playTactileSfx(enabled: boolean, tone: TactileSoundTone = 'click'): void {
  if (!enabled) return;
  const ctx = getOrCreateSfxContext();
  if (!ctx) return;

  try {
    const now = ctx.currentTime;

    if (tone === 'click') {
      // Soft wooden/paper tap
      triggerSoftNote(ctx, now, 340, 210, 0.048, 0.028, 'sine', 950);
      triggerSoftNote(ctx, now + 0.004, 620, 480, 0.028, 0.012, 'triangle', 1400);
      return;
    }

    if (tone === 'denied') {
      // Gentle, warm low two-note nudge (never harsh)
      triggerSoftNote(ctx, now, 260, 240, 0.11, 0.032, 'sine', 780);
      triggerSoftNote(ctx, now + 0.09, 205, 190, 0.16, 0.028, 'sine', 680);
      return;
    }

    if (tone === 'redeem' || tone === 'collect') {
      // Delicate shimmer chime for opening a letter, memory, or redeeming a vale
      triggerSoftNote(ctx, now, 587.33, 587.33, 0.18, 0.026, 'sine', 2200);
      triggerSoftNote(ctx, now + 0.055, 880.0, 880.0, 0.24, 0.024, 'triangle', 2400);
      triggerSoftNote(ctx, now + 0.11, 1174.66, 1174.66, 0.3, 0.018, 'sine', 2600);
      return;
    }

    if (tone === 'alert') {
      triggerSoftNote(ctx, now, 392.0, 440.0, 0.16, 0.032, 'triangle', 1400);
      triggerSoftNote(ctx, now + 0.1, 523.25, 523.25, 0.22, 0.026, 'sine', 1600);
      return;
    }

    if (tone === 'unlock') {
      // Warm major-9th welcoming chord sweep on entry unlock
      triggerSoftNote(ctx, now, 440.0, 440.0, 0.26, 0.026, 'sine', 1800);
      triggerSoftNote(ctx, now + 0.06, 554.37, 554.37, 0.28, 0.025, 'sine', 2000);
      triggerSoftNote(ctx, now + 0.12, 659.25, 659.25, 0.34, 0.024, 'sine', 2200);
      triggerSoftNote(ctx, now + 0.18, 987.77, 987.77, 0.42, 0.018, 'triangle', 2400);
      return;
    }

    // success
    triggerSoftNote(ctx, now, 523.25, 523.25, 0.18, 0.026, 'sine', 1900);
    triggerSoftNote(ctx, now + 0.065, 659.25, 659.25, 0.22, 0.024, 'sine', 2100);
    triggerSoftNote(ctx, now + 0.13, 783.99, 783.99, 0.28, 0.022, 'triangle', 2200);
  } catch {
    // Ignore browser audio restrictions gracefully
  }
}
