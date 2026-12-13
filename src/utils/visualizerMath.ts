export interface AudioBands {
  bass: number; // 0..1
  mid: number; // 0..1 (vocal presence)
  treble: number; // 0..1 (fine harmonics)
}

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

/**
 * Extracts normalized bass, mid (vocal), and treble energy from an FFT byte array.
 */
export function extractAudioBands(bins: ArrayLike<number>): AudioBands {
  const len = bins.length;
  if (len === 0) {
    return { bass: 0, mid: 0, treble: 0 };
  }

  const bassEnd = Math.max(1, Math.floor(len * 0.14));
  const midEnd = Math.max(bassEnd + 1, Math.floor(len * 0.52));
  const trebleEnd = Math.max(midEnd + 1, Math.floor(len * 0.85));

  let bassSum = 0;
  for (let i = 0; i < bassEnd; i++) {
    bassSum += bins[i] ?? 0;
  }

  let midSum = 0;
  for (let i = bassEnd; i < midEnd; i++) {
    midSum += bins[i] ?? 0;
  }

  let trebleSum = 0;
  for (let i = midEnd; i < trebleEnd; i++) {
    trebleSum += bins[i] ?? 0;
  }

  const bass = clamp01((bassSum / bassEnd / 255) * 1.28);
  const mid = clamp01((midSum / (midEnd - bassEnd) / 255) * 1.45);
  const treble = clamp01((trebleSum / (trebleEnd - midEnd) / 255) * 1.6);

  return { bass, mid, treble };
}

/**
 * Exponential smoothing with independent attack and release inertia so waves rise
 * crisply with beats/vocals and settle organically during pauses.
 */
export function smoothEnvelope(
  current: number,
  target: number,
  attack: number = 0.28,
  release: number = 0.085
): number {
  const safeCurrent = clamp01(current);
  const safeTarget = clamp01(target);
  const factor = safeTarget > safeCurrent ? clamp01(attack) : clamp01(release);
  return clamp01(safeCurrent + (safeTarget - safeCurrent) * factor);
}

/**
 * Generates organic, tempo-aware fallback bands when mobile browsers block
 * MediaElementAudioSourceNode frequency reads while audio is playing.
 */
export function computeFallbackBands(timeSec: number, trackIndex: number): AudioBands {
  const tempoScale = trackIndex === 1 ? 1.55 : trackIndex === 2 ? 1.25 : 1.15;
  const t = Math.max(0, timeSec) * tempoScale;

  const beatPulse = Math.pow(0.5 + 0.5 * Math.sin(t * 2.7 + Math.sin(t * 0.7)), 2.2);
  const bass = clamp01(0.24 + beatPulse * 0.52);

  const vocalPhrase =
    0.5 +
    0.3 * Math.sin(t * 1.9 + trackIndex * 0.8) +
    0.2 * Math.cos(t * 3.4);
  const mid = clamp01(0.22 + vocalPhrase * 0.48);

  const shimmer = 0.5 + 0.5 * Math.sin(t * 4.3 + Math.cos(t * 2.1));
  const treble = clamp01(0.14 + shimmer * 0.36);

  return { bass, mid, treble };
}

/**
 * Formats seconds as MM:SS for clean tabular-nums track progress display.
 */
export function formatAudioTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds <= 0) return '00:00';
  const totalSec = Math.floor(seconds);
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}
