import React, { useEffect, useRef } from 'react';
import {
  Disc3,
  Music2,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Heart,
  Sparkles,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { ALIANCA_DEDICATORIA, PLAYLIST_TRILHA } from '../data/playlist';
import {
  computeFallbackBands,
  extractAudioBands,
  formatAudioTime,
  smoothEnvelope,
  type AudioBands,
} from '../utils/visualizerMath';
import { playTactileSfx } from '../utils/soundEffects';

interface AnalyserBundle {
  ctx: AudioContext;
  analyser: AnalyserNode;
  freqData: Uint8Array<ArrayBuffer>;
}

const audioAnalyserRegistry = new WeakMap<HTMLAudioElement, AnalyserBundle>();

function getOrWireAudioAnalyser(audioEl: HTMLAudioElement | null): AnalyserBundle | null {
  if (!audioEl || typeof window === 'undefined') return null;

  const existing = audioAnalyserRegistry.get(audioEl);
  if (existing) {
    if (existing.ctx.state === 'suspended') {
      existing.ctx.resume().catch(() => {});
    }
    return existing;
  }

  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;

  try {
    const ctx = new Ctor();
    const source = ctx.createMediaElementSource(audioEl);
    const analyser = ctx.createAnalyser();
    analyser.fftSize = 256;
    analyser.smoothingTimeConstant = 0.78;
    source.connect(analyser);
    analyser.connect(ctx.destination);

    const freqData = new Uint8Array(new ArrayBuffer(analyser.frequencyBinCount));
    const bundle: AnalyserBundle = { ctx, analyser, freqData };
    audioAnalyserRegistry.set(audioEl, bundle);

    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return bundle;
  } catch {
    return null;
  }
}

interface LightParticle {
  x: number; // 0..1
  y: number; // 0..1
  vx: number;
  vy: number;
  radius: number;
  baseAlpha: number;
  hueIndex: number; // 0: gold, 1: amber, 2: terracotta, 3: wine
  phase: number;
}

const PARTICLE_COLORS = [
  '253, 230, 138', // soft gold #fde68a
  '245, 158, 11',  // amber #f59e0b
  '224, 122, 95',  // terracotta #e07a5f
  '190, 24, 93',   // warm wine #be185d
];

function createParticles(count: number): LightParticle[] {
  const list: LightParticle[] = [];
  for (let i = 0; i < count; i++) {
    list.push({
      x: ((i * 37 + 13) % 100) / 100,
      y: ((i * 53 + 29) % 100) / 100,
      vx: (((i % 7) - 3) * 0.0022),
      vy: -(0.006 + (i % 5) * 0.0028),
      radius: 1.2 + (i % 4) * 0.65,
      baseAlpha: 0.16 + (i % 5) * 0.06,
      hueIndex: i % PARTICLE_COLORS.length,
      phase: i * 0.7,
    });
  }
  return list;
}

interface MusicShowcaseProps {
  audioRef: React.RefObject<HTMLAudioElement | null>;
  currentTrackIndex: number;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  playbackNotice: string | null;
  soundEnabled: boolean;
  onTogglePlay: () => void;
  onSelectTrack: (index: number) => void;
  onNextTrack: () => void;
  onPrevTrack: () => void;
  onSeek: (timeSec: number) => void;
  onChangeVolume: (vol: number) => void;
  onToggleSound: () => void;
}

export const MusicShowcase: React.FC<MusicShowcaseProps> = ({
  audioRef,
  currentTrackIndex,
  isPlaying,
  currentTime,
  duration,
  volume,
  playbackNotice,
  soundEnabled,
  onTogglePlay,
  onSelectTrack,
  onNextTrack,
  onPrevTrack,
  onSeek,
  onChangeVolume,
  onToggleSound,
}) => {
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const isPlayingRef = useRef(isPlaying);
  const trackIndexRef = useRef(currentTrackIndex);
  isPlayingRef.current = isPlaying;
  trackIndexRef.current = currentTrackIndex;

  const activeTrack = PLAYLIST_TRILHA[currentTrackIndex] ?? PLAYLIST_TRILHA[0];
  const progressPercent = duration > 0 ? Math.min(100, Math.max(0, (currentTime / duration) * 100)) : 0;

  // Wire Web Audio AnalyserNode when playback activates
  useEffect(() => {
    if (isPlaying && audioRef.current) {
      getOrWireAudioAnalyser(audioRef.current);
    }
  }, [isPlaying, currentTrackIndex, audioRef]);

  // High-DPI Reactive Cinematic Canvas Loop
  useEffect(() => {
    const wrap = canvasWrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let cssWidth = wrap.clientWidth || 320;
    let cssHeight = wrap.clientHeight || 220;

    const resizeCanvas = () => {
      const rect = wrap.getBoundingClientRect();
      cssWidth = Math.max(240, rect.width);
      cssHeight = Math.max(170, rect.height);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(cssWidth * dpr);
      canvas.height = Math.round(cssHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeCanvas();
    const ro = new ResizeObserver(() => {
      resizeCanvas();
      if (prefersReducedMotion) {
        drawFrame(performance.now());
      }
    });
    ro.observe(wrap);

    const particles = createParticles(26);
    const smoothed: AudioBands = { bass: 0.04, mid: 0.03, treble: 0.02 };
    let rafId = 0;
    let timerId = 0;
    let lastTs = performance.now();
    let isVisible = true;

    const motionQuery =
      typeof window !== 'undefined' && window.matchMedia
        ? window.matchMedia('(prefers-reduced-motion: reduce)')
        : null;
    let prefersReducedMotion = Boolean(motionQuery?.matches);

    const drawSmoothWave = (
      points: { x: number; y: number }[],
      strokeStyle: string | CanvasGradient,
      lineWidth: number,
      glowColor: string,
      glowWidthAdd: number,
      fillGradient?: CanvasGradient
    ) => {
      if (points.length < 2) return;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length - 1; i++) {
        const xc = (points[i].x + points[i + 1].x) * 0.5;
        const yc = (points[i].y + points[i + 1].y) * 0.5;
        ctx.quadraticCurveTo(points[i].x, points[i].y, xc, yc);
      }
      const last = points[points.length - 1];
      ctx.lineTo(last.x, last.y);

      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Fast luminous outer halo stroke (zero CPU Gaussian shadowBlur stall)
      if (glowWidthAdd > 0) {
        ctx.strokeStyle = glowColor;
        ctx.lineWidth = lineWidth + glowWidthAdd;
        ctx.stroke();
      }

      // Crisp core studio wave stroke
      ctx.strokeStyle = strokeStyle;
      ctx.lineWidth = lineWidth;
      ctx.stroke();

      if (fillGradient) {
        ctx.lineTo(cssWidth, cssHeight);
        ctx.lineTo(0, cssHeight);
        ctx.closePath();
        ctx.fillStyle = fillGradient;
        ctx.fill();
      }
      ctx.restore();
    };

    const drawFrame = (now: number) => {
      const dt = Math.min(0.06, Math.max(0.001, (now - lastTs) / 1000));
      lastTs = now;
      const t = now * 0.001;

      const playing = isPlayingRef.current;
      const audioEl = audioRef.current;
      let targetBands: AudioBands = { bass: 0, mid: 0, treble: 0 };

      if (playing) {
        const bundle = audioEl ? audioAnalyserRegistry.get(audioEl) : undefined;
        let hasLiveEnergy = false;
        if (bundle) {
          bundle.analyser.getByteFrequencyData(bundle.freqData);
          let sum = 0;
          for (let i = 0; i < bundle.freqData.length; i++) {
            sum += bundle.freqData[i];
            if (sum > 8) {
              hasLiveEnergy = true;
              break;
            }
          }
          if (hasLiveEnergy) {
            targetBands = extractAudioBands(bundle.freqData);
          }
        }
        if (!hasLiveEnergy) {
          targetBands = computeFallbackBands(audioEl?.currentTime || t, trackIndexRef.current);
        }
      }

      const motionScale = prefersReducedMotion ? 0.35 : 1;
      smoothed.bass = smoothEnvelope(smoothed.bass, targetBands.bass * motionScale, 0.28, 0.065);
      smoothed.mid = smoothEnvelope(smoothed.mid, targetBands.mid * motionScale, 0.34, 0.085);
      smoothed.treble = smoothEnvelope(smoothed.treble, targetBands.treble * motionScale, 0.36, 0.1);

      // 1. Deep Warm Editorial Backdrop
      const bgGrad = ctx.createLinearGradient(0, 0, 0, cssHeight);
      bgGrad.addColorStop(0, '#090b18');
      bgGrad.addColorStop(0.52, '#130e24');
      bgGrad.addColorStop(1, '#0b0a17');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, cssWidth, cssHeight);

      // 2. Reactive Warm Diffused Center Glow (Amber / Wine / Terracotta)
      const centerGlowRadius = Math.max(cssWidth, cssHeight) * (0.42 + smoothed.bass * 0.22);
      const centerGlow = ctx.createRadialGradient(
        cssWidth * 0.5,
        cssHeight * 0.54,
        4,
        cssWidth * 0.5,
        cssHeight * 0.54,
        centerGlowRadius
      );
      centerGlow.addColorStop(0, `rgba(224, 122, 95, ${0.11 + smoothed.bass * 0.2})`);
      centerGlow.addColorStop(0.45, `rgba(159, 18, 57, ${0.07 + smoothed.mid * 0.14})`);
      centerGlow.addColorStop(1, 'rgba(11, 10, 23, 0)');
      ctx.fillStyle = centerGlow;
      ctx.fillRect(0, 0, cssWidth, cssHeight);

      // 3. Subtle Floating Warm Light Particles
      const speedMult = playing ? 1 + smoothed.bass * 1.6 : 0.35;
      for (const p of particles) {
        if (!prefersReducedMotion) {
          p.x += p.vx * dt * speedMult;
          p.y += p.vy * dt * speedMult;
          if (p.y < -0.05) p.y = 1.05;
          if (p.x < -0.04) p.x = 1.04;
          if (p.x > 1.04) p.x = -0.04;
        }
        const px = p.x * cssWidth;
        const py = p.y * cssHeight;
        const pulse = 0.72 + 0.28 * Math.sin(t * 1.8 + p.phase);
        const alpha = Math.min(0.72, p.baseAlpha * (0.65 + smoothed.bass * 1.45) * pulse);
        const rad = p.radius * (1 + smoothed.treble * 0.55);

        ctx.beginPath();
        ctx.arc(px, py, rad, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${PARTICLE_COLORS[p.hueIndex]}, ${alpha.toFixed(3)})`;
        ctx.fill();
      }

      const midY = cssHeight * 0.56;
      const sampleCount = 52;
      const idleBreath = prefersReducedMotion ? 1.2 : 1.7;

      // 4. Primary Sweeping Bass Wave (Depth & Warmth)
      const bassAmp = idleBreath + smoothed.bass * (cssHeight * 0.28);
      const bassPoints: { x: number; y: number }[] = [];
      for (let i = 0; i <= sampleCount; i++) {
        const u = i / sampleCount;
        const edgeTaper = Math.sin(u * Math.PI);
        const wave =
          Math.sin(u * Math.PI * 2.2 - t * 1.45) * 0.68 +
          Math.sin(u * Math.PI * 4.1 + t * 0.9) * 0.32;
        const y = midY + wave * bassAmp * (0.28 + 0.72 * edgeTaper);
        bassPoints.push({ x: u * cssWidth, y });
      }

      const bassStroke = ctx.createLinearGradient(0, 0, cssWidth, 0);
      bassStroke.addColorStop(0, 'rgba(159, 18, 57, 0.35)');
      bassStroke.addColorStop(0.28, '#e07a5f');
      bassStroke.addColorStop(0.5, '#fde68a');
      bassStroke.addColorStop(0.72, '#f59e0b');
      bassStroke.addColorStop(1, 'rgba(159, 18, 57, 0.35)');

      const bassFill = ctx.createLinearGradient(0, midY - bassAmp, 0, cssHeight);
      bassFill.addColorStop(0, `rgba(245, 158, 11, ${(0.08 + smoothed.bass * 0.14).toFixed(3)})`);
      bassFill.addColorStop(0.6, `rgba(159, 18, 57, ${(0.05 + smoothed.bass * 0.08).toFixed(3)})`);
      bassFill.addColorStop(1, 'rgba(11, 10, 23, 0)');

      drawSmoothWave(
        bassPoints,
        bassStroke,
        playing ? 2.3 + smoothed.bass * 1.4 : 1.6,
        `rgba(245, 158, 11, ${(0.14 + smoothed.bass * 0.14).toFixed(3)})`,
        playing ? 7 : 3,
        bassFill
      );

      // 5. Vocal Expressive Center Peaks Wave (Mids + Highs centered Gaussian bloom)
      const vocalAmp = idleBreath * 0.75 + (smoothed.mid * 0.75 + smoothed.treble * 0.25) * (cssHeight * 0.31);
      const vocalPoints: { x: number; y: number }[] = [];
      for (let i = 0; i <= sampleCount; i++) {
        const u = i / sampleCount;
        const centerFocus = Math.exp(-Math.pow((u - 0.5) * 2.55, 2));
        const edgeTaper = Math.sin(u * Math.PI);
        const fineVocal =
          Math.sin(u * Math.PI * 6.5 + t * 2.35) * 0.55 +
          Math.cos(u * Math.PI * 10.2 - t * 3.1) * 0.45;
        const y = midY - fineVocal * vocalAmp * (0.14 + 0.86 * centerFocus) * edgeTaper;
        vocalPoints.push({ x: u * cssWidth, y });
      }

      const vocalStroke = ctx.createLinearGradient(0, 0, cssWidth, 0);
      vocalStroke.addColorStop(0, 'rgba(190, 24, 93, 0.18)');
      vocalStroke.addColorStop(0.35, '#be185d');
      vocalStroke.addColorStop(0.5, '#fde68a');
      vocalStroke.addColorStop(0.65, '#e07a5f');
      vocalStroke.addColorStop(1, 'rgba(190, 24, 93, 0.18)');

      drawSmoothWave(
        vocalPoints,
        vocalStroke,
        playing ? 1.8 + smoothed.mid * 1.1 : 1.15,
        `rgba(224, 122, 95, ${(0.14 + smoothed.mid * 0.14).toFixed(3)})`,
        playing ? 5 : 2
      );

      // 6. Delicate High-Frequency Champagne Shimmer Thread
      const shimmerAmp = idleBreath * 0.45 + smoothed.treble * (cssHeight * 0.16);
      const shimmerPoints: { x: number; y: number }[] = [];
      for (let i = 0; i <= sampleCount; i++) {
        const u = i / sampleCount;
        const edgeTaper = Math.sin(u * Math.PI);
        const ripple = Math.sin(u * Math.PI * 9 - t * 2.8) * Math.cos(u * Math.PI * 3 + t * 1.2);
        const y = midY + ripple * shimmerAmp * edgeTaper;
        shimmerPoints.push({ x: u * cssWidth, y });
      }

      drawSmoothWave(
        shimmerPoints,
        `rgba(253, 230, 138, ${(0.24 + smoothed.treble * 0.45).toFixed(3)})`,
        1.1,
        'rgba(253, 230, 138, 0.10)',
        2.5
      );
    };

    const scheduleNext = () => {
      if (!isVisible || prefersReducedMotion) return;
      if (isPlayingRef.current) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        // Calm resting breathing cadence (~18fps) avoids saturating mobile GPUs or low-power devices while paused
        timerId = window.setTimeout(() => {
          timerId = 0;
          if (isVisible && !prefersReducedMotion) {
            rafId = window.requestAnimationFrame(tick);
          }
        }, 55);
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      drawFrame(now);
      scheduleNext();
    };

    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
      if (timerId) {
        window.clearTimeout(timerId);
        timerId = 0;
      }
    };

    const startLoop = () => {
      stopLoop();
      lastTs = performance.now();
      drawFrame(lastTs);
      if (!prefersReducedMotion && isVisible) {
        scheduleNext();
      }
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      prefersReducedMotion = e.matches;
      startLoop();
    };
    motionQuery?.addEventListener('change', handleMotionChange);

    const io =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isVisible = entries[0]?.isIntersecting ?? true;
              if (isVisible) {
                startLoop();
              } else {
                stopLoop();
              }
            },
            { threshold: 0.02 }
          )
        : null;

    if (io) io.observe(wrap);
    startLoop();

    return () => {
      stopLoop();
      motionQuery?.removeEventListener('change', handleMotionChange);
      if (io) io.disconnect();
      ro.disconnect();
    };
  }, [audioRef]);

  return (
    <section
      id="sec-musica"
      aria-labelledby="heading-musica-especial"
      className="scroll-mt-20 bia-card rounded-3xl p-5 sm:p-9 space-y-6 border border-amber-200/20"
    >
      {/* Editorial Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-amber-200/15">
        <div className="space-y-1.5">
          <p className="text-xs font-medium tracking-wide text-amber-200/90 flex items-center gap-2">
            <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
            <span>Nossa trilha sonora em tempo real</span>
          </p>
          <h2
            id="heading-musica-especial"
            className="font-editorial text-2xl sm:text-3xl font-semibold text-white"
          >
            Estúdio Musical do Nosso Cantinho
          </h2>
        </div>

        <button
          type="button"
          onClick={() => {
            const next = !soundEnabled;
            onToggleSound();
            if (next) playTactileSfx(true, 'click');
          }}
          aria-pressed={soundEnabled}
          className="bia-btn-secondary min-h-[42px] px-3.5 py-2 rounded-xl text-xs font-medium text-indigo-100 inline-flex items-center gap-2 cursor-pointer shrink-0"
        >
          {soundEnabled ? (
            <Volume2 className="w-4 h-4 text-amber-200 shrink-0" aria-hidden="true" />
          ) : (
            <VolumeX className="w-4 h-4 text-indigo-300/60 shrink-0" aria-hidden="true" />
          )}
          <span>{soundEnabled ? 'Efeitos táteis: ligados' : 'Efeitos táteis: mudos'}</span>
        </button>
      </div>

      {/* Cinematic Canvas Visualizer Stage */}
      <div className="relative rounded-2xl overflow-hidden border border-amber-200/20 bg-[#090b18] shadow-[0_24px_52px_-20px_rgba(4,6,18,0.95)]">
        <div ref={canvasWrapRef} className="relative w-full h-52 sm:h-64">
          <canvas
            ref={canvasRef}
            aria-label="Visualizador musical reativo às frequências da música"
            className="block w-full h-full"
          />

          {/* Subtle Top Info Strip Inside Stage */}
          <div className="pointer-events-none absolute top-3.5 inset-x-4 sm:inset-x-6 flex flex-wrap items-center justify-between gap-2">
            <span className="inline-flex items-center gap-2 font-mono text-[11px] tracking-wider text-amber-200/90">
              <Music2 className="w-3.5 h-3.5 text-amber-300 shrink-0" aria-hidden="true" />
              <span>{activeTrack.faixaLabel.toUpperCase()}</span>
            </span>
            <span className="font-mono text-[11px] text-amber-100/80 tabular-nums">
              {isPlaying ? 'ONDAS ATIVAS' : 'EM REPOUSO'}
            </span>
          </div>

          {/* Bottom Track Title & Dedication Overlay */}
          <div className="pointer-events-none absolute bottom-3.5 inset-x-4 sm:inset-x-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div className="min-w-0">
              <h3 className="font-editorial text-xl sm:text-3xl font-semibold text-amber-50 truncate">
                {activeTrack.titulo}
              </h3>
              <p className="text-xs sm:text-sm text-rose-200/85 font-medium">
                {activeTrack.artista}
              </p>
            </div>
            <p className="font-mono text-xs text-amber-100/90 tabular-nums shrink-0">
              {formatAudioTime(currentTime)} / {formatAudioTime(duration)}
            </p>
          </div>
        </div>

        {/* Dedicated Editorial Controls Bar */}
        <div className="bg-[#0d0f20]/95 border-t border-amber-200/15 p-4 sm:p-6 space-y-5">
          {/* Progress Scrubbing Bar */}
          <div className="space-y-1.5">
            <label htmlFor="music-showcase-progress" className="sr-only">
              Progresso da música atual
            </label>
            <input
              id="music-showcase-progress"
              type="range"
              min={0}
              max={duration > 0 ? duration : 100}
              step={0.5}
              value={duration > 0 ? Math.min(currentTime, duration) : 0}
              onChange={(e) => onSeek(Number(e.target.value))}
              style={{
                background: `linear-gradient(90deg, #f59e0b 0%, #e07a5f ${progressPercent}%, rgba(199, 210, 254, 0.16) ${progressPercent}%)`,
              }}
              className="bia-audio-range w-full cursor-pointer"
            />
          </div>

          {/* Playback Controls Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center justify-center sm:justify-start gap-2.5">
              <button
                type="button"
                onClick={onPrevTrack}
                aria-label="Música anterior"
                className="bia-btn-secondary min-h-[46px] min-w-[46px] px-3.5 rounded-xl text-amber-100 inline-flex items-center justify-center cursor-pointer"
              >
                <SkipBack className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={onTogglePlay}
                className="bia-btn-amber min-h-[48px] px-6 py-2.5 rounded-xl text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                {isPlaying ? (
                  <>
                    <Pause className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Pausar música</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Tocar música</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={onNextTrack}
                aria-label="Próxima música"
                className="bia-btn-secondary min-h-[46px] min-w-[46px] px-3.5 rounded-xl text-amber-100 inline-flex items-center justify-center cursor-pointer"
              >
                <SkipForward className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            {/* Volume Control */}
            <div className="flex items-center justify-center sm:justify-end gap-2.5 px-3.5 py-2 rounded-xl bg-[#12152b] border border-amber-200/15 min-h-[46px]">
              <Volume2 className="w-4 h-4 text-amber-200 shrink-0" aria-hidden="true" />
              <label htmlFor="music-showcase-volume" className="sr-only">
                Volume da música
              </label>
              <input
                id="music-showcase-volume"
                type="range"
                min={0}
                max={1}
                step={0.05}
                value={volume}
                onChange={(e) => onChangeVolume(Number(e.target.value))}
                style={{
                  background: `linear-gradient(90deg, #fde68a 0%, #e07a5f ${volume * 100}%, rgba(199, 210, 254, 0.16) ${volume * 100}%)`,
                }}
                className="bia-audio-range w-24 sm:w-28 cursor-pointer"
              />
              <span className="font-mono text-[11px] text-amber-100/80 tabular-nums w-9 text-right">
                {Math.round(volume * 100)}%
              </span>
            </div>
          </div>

          {/* Active Track Dedication Quote */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTrack.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              className="bia-surface-inner rounded-2xl p-4 sm:p-5 border border-amber-200/20 flex items-start gap-3"
            >
              <Heart
                className="w-4 h-4 text-rose-300 fill-rose-400/35 shrink-0 mt-1"
                aria-hidden="true"
              />
              <div className="space-y-1">
                <p className="font-mono text-[10px] tracking-wider text-amber-200/80">
                  DEDICATÓRIA DESTA FAIXA
                </p>
                <p className="font-editorial italic text-sm sm:text-base text-rose-50/95 leading-relaxed">
                  &ldquo;{activeTrack.dedicatoria}&rdquo;
                </p>
              </div>
            </motion.div>
          </AnimatePresence>

          {playbackNotice && (
            <p className="font-mono text-xs text-amber-200/95">{playbackNotice}</p>
          )}
        </div>
      </div>

      {/* Playlist Selector Cards */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="font-mono text-xs tracking-wider text-amber-200/85">
            ESCOLHER FAIXA DA PLAYLIST ({PLAYLIST_TRILHA.length} MÚSICAS)
          </p>
          <p className="font-editorial italic text-xs sm:text-sm text-rose-200/85">
            {ALIANCA_DEDICATORIA.titulo}, {ALIANCA_DEDICATORIA.artista}: &ldquo;{ALIANCA_DEDICATORIA.verso}&rdquo;
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {PLAYLIST_TRILHA.map((track, idx) => {
            const active = idx === currentTrackIndex;
            return (
              <button
                key={track.id}
                type="button"
                onClick={() => onSelectTrack(idx)}
                className={`min-h-[96px] p-4 sm:p-5 rounded-2xl border text-left flex items-start gap-3.5 cursor-pointer transition-all ${
                  active
                    ? 'bg-gradient-to-br from-[#2b1a36] via-[#211738] to-[#1a1834] border-amber-300/60 shadow-[0_14px_30px_-16px_rgba(245,158,11,0.4)]'
                    : 'bia-surface-inner hover:border-amber-200/40'
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-xl border flex items-center justify-center shrink-0 mt-0.5 ${
                    active
                      ? 'bg-gradient-to-br from-amber-500/30 to-rose-600/30 border-amber-200/50 text-amber-100'
                      : 'bg-[#111530] border-indigo-300/20 text-indigo-200/75'
                  }`}
                >
                  <Disc3
                    className={`w-4 h-4 ${active && isPlaying ? 'animate-spin' : ''}`}
                    style={active && isPlaying ? { animationDuration: '5s' } : undefined}
                    aria-hidden="true"
                  />
                </div>

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10px] tracking-wider text-amber-200/90">
                      {track.faixaLabel}
                    </span>
                    {active && (
                      <span className="font-mono text-[10px] text-rose-200">
                        {isPlaying ? 'Tocando agora' : 'Selecionada'}
                      </span>
                    )}
                  </div>
                  <p className="font-editorial text-base sm:text-lg font-semibold text-white truncate">
                    {track.titulo} · <span className="font-normal text-rose-100/85">{track.artista}</span>
                  </p>
                  <p className="text-xs text-indigo-100/75 line-clamp-2 leading-relaxed">
                    {track.dedicatoria}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
};
