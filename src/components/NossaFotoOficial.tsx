import React, { useEffect, useState } from 'react';
import { Heart, Maximize2, Sparkles, X, ShieldCheck } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { getBrasiliaDateParts } from '../utils/brasiliaTime';

export const OFFICIAL_PHOTO_SRC =
  '/assets/aistudio/5b7f8d9d-ded5-4e16-80b2-15dd293c8b6f_c8998ab1.jfif';

interface NossaFotoOficialProps {
  onLogPhotoOpen: (detalhe: string) => Promise<void>;
}

interface TwinkleStarSpec {
  id: string;
  positionClass: string;
  size: number;
  colorClass: string;
  duration: string;
  delay: string;
}

// Positioned strictly around the outer perimeter & frame edges so faces remain 100% unobstructed
const FRAME_SPARKLES: TwinkleStarSpec[] = [
  {
    id: 's1',
    positionClass: '-top-3 left-6 sm:left-4',
    size: 18,
    colorClass: 'text-amber-200',
    duration: '2.9s',
    delay: '0s',
  },
  {
    id: 's2',
    positionClass: 'top-8 -left-3 sm:-left-6',
    size: 13,
    colorClass: 'text-fuchsia-300',
    duration: '3.6s',
    delay: '0.6s',
  },
  {
    id: 's3',
    positionClass: '-top-2 right-7 sm:right-2',
    size: 16,
    colorClass: 'text-cyan-200',
    duration: '3.1s',
    delay: '1.1s',
  },
  {
    id: 's4',
    positionClass: 'top-20 -right-2.5 sm:-right-6',
    size: 14,
    colorClass: 'text-amber-100',
    duration: '3.8s',
    delay: '0.35s',
  },
  {
    id: 's5',
    positionClass: 'bottom-20 -left-2.5 sm:-left-6',
    size: 15,
    colorClass: 'text-cyan-300',
    duration: '3.4s',
    delay: '1.4s',
  },
  {
    id: 's6',
    positionClass: 'bottom-14 -right-3 sm:-right-5',
    size: 18,
    colorClass: 'text-fuchsia-200',
    duration: '2.8s',
    delay: '0.85s',
  },
  {
    id: 's7',
    positionClass: '-bottom-2.5 left-10 sm:left-8',
    size: 14,
    colorClass: 'text-amber-200',
    duration: '3.5s',
    delay: '1.7s',
  },
  {
    id: 's8',
    positionClass: '-bottom-3 right-12 sm:right-10',
    size: 15,
    colorClass: 'text-cyan-200',
    duration: '3.0s',
    delay: '0.45s',
  },
];

// Subtle inner-edge glints strictly tucked into outer corners of the mat (away from faces)
const CORNER_GLINTS: TwinkleStarSpec[] = [
  {
    id: 'g1',
    positionClass: 'top-2.5 left-2.5',
    size: 12,
    colorClass: 'text-amber-100/90',
    duration: '2.7s',
    delay: '0.2s',
  },
  {
    id: 'g2',
    positionClass: 'top-2.5 right-2.5',
    size: 11,
    colorClass: 'text-cyan-200/90',
    duration: '3.3s',
    delay: '1.0s',
  },
  {
    id: 'g3',
    positionClass: 'bottom-14 left-3',
    size: 11,
    colorClass: 'text-fuchsia-200/90',
    duration: '3.7s',
    delay: '1.5s',
  },
];

interface FloatingHeartSpec {
  id: string;
  positionClass: string;
  size: number;
  colorClass: string;
  duration: string;
  delay: string;
}

// Discreet tiny pure-CSS animated hearts placed strictly along the outer frame perimeter
const FRAME_HEARTS: FloatingHeartSpec[] = [
  {
    id: 'h1',
    positionClass: '-top-3.5 left-1/2 -translate-x-1/2',
    size: 14,
    colorClass: 'text-rose-300/90',
    duration: '3.2s',
    delay: '0.2s',
  },
  {
    id: 'h2',
    positionClass: 'top-1/3 -left-3.5 sm:-left-6',
    size: 13,
    colorClass: 'text-fuchsia-300/85',
    duration: '3.6s',
    delay: '0.9s',
  },
  {
    id: 'h3',
    positionClass: 'top-1/2 -right-3.5 sm:-right-6',
    size: 14,
    colorClass: 'text-rose-200/90',
    duration: '3.1s',
    delay: '0.5s',
  },
  {
    id: 'h4',
    positionClass: '-bottom-3.5 left-1/2 -translate-x-1/2',
    size: 13,
    colorClass: 'text-amber-200/85',
    duration: '3.7s',
    delay: '1.2s',
  },
];

const SparkleStarSvg: React.FC<{ size: number; className?: string }> = ({ size, className }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M12 1.5L14.4 9.6L22.5 12L14.4 14.4L12 22.5L9.6 14.4L1.5 12L9.6 9.6L12 1.5Z" />
  </svg>
);

const MiniHeartSvg: React.FC<{ size: number; className?: string }> = ({ size, className }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    aria-hidden="true"
    className={className}
  >
    <path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z" />
  </svg>
);

export const NossaFotoOficial: React.FC<NossaFotoOficialProps> = ({ onLogPhotoOpen }) => {
  const [zoomed, setZoomed] = useState(false);
  const [celebratedAt, setCelebratedAt] = useState<string | null>(null);

  useEffect(() => {
    if (!zoomed) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setZoomed(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [zoomed]);

  const handleOpenSpotlight = async () => {
    setZoomed(true);
    const now = getBrasiliaDateParts();
    setCelebratedAt(now.brShortDateTime);
    await onLogPhotoOpen('Abriu a foto oficial em destaque no porta-retrato');
  };

  return (
    <>
      <section
        id="sec-foto"
        aria-labelledby="heading-foto-oficial"
        className="bia-card rounded-3xl p-5 sm:p-9 space-y-7 sm:space-y-9 overflow-hidden"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-indigo-300/15">
          <div className="min-w-0">
            <p className="font-mono text-[11px] sm:text-xs tracking-wider text-cyan-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-fuchsia-300 shrink-0" aria-hidden="true" />
              <span>MEMÓRIA FIXA · PORTA-RETRATO DO CASAL</span>
            </p>
            <h2
              id="heading-foto-oficial"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-white mt-1"
            >
              Nossa Foto Oficial
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
            <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-violet-500/20 via-fuchsia-500/20 to-cyan-500/20 border border-fuchsia-300/35 text-fuchsia-100 shrink-0">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-300 shrink-0" aria-hidden="true" />
              <span>08/12/2026 · REGISTRO OFICIAL</span>
            </span>
          </div>
        </div>

        {/* Wait Celebration Lead-In */}
        <div className="text-center space-y-1">
          <p className="font-mono text-[11px] tracking-[0.18em] text-amber-200/95">
            ✦ VALEU CADA SEGUNDO DE ESPERA ✦
          </p>
          <p className="text-xs sm:text-sm text-indigo-200/80">
            Você pediu com tanto carinho — agora esse retrato mora para sempre aqui dentro.
          </p>
        </div>

        {/* Editorial Portrait Frame with Pure CSS/DOM Starlight & Animated Hearts */}
        <div className="relative py-4 px-2 sm:px-6">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="relative mx-auto w-full max-w-[390px]"
          >
            {/* Outer Twinkling Stars & Tiny Hearts Layer (Pure CSS Keyframes, Zero Face Overlap) */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-20">
              {FRAME_SPARKLES.map((star) => (
                <span
                  key={star.id}
                  style={
                    {
                      '--star-dur': star.duration,
                      '--star-delay': star.delay,
                    } as React.CSSProperties
                  }
                  className={`bia-star-twinkle absolute ${star.positionClass} ${star.colorClass}`}
                >
                  <SparkleStarSvg size={star.size} />
                </span>
              ))}

              {FRAME_HEARTS.map((heart) => (
                <span
                  key={heart.id}
                  style={
                    {
                      '--heart-dur': heart.duration,
                      '--heart-delay': heart.delay,
                    } as React.CSSProperties
                  }
                  className={`bia-heart-float absolute ${heart.positionClass} ${heart.colorClass}`}
                >
                  <MiniHeartSvg size={heart.size} />
                </span>
              ))}
            </div>

            {/* Ornate Metallic-Indigo Portrait Frame */}
            <div className="relative rounded-[28px] p-3 sm:p-4 bg-gradient-to-br from-[#432e7b] via-[#271e55] to-[#1a2e5c] border border-amber-200/35 shadow-[0_28px_68px_-20px_rgba(0,0,0,0.94),0_0_50px_-14px_rgba(217,70,239,0.48)]">
              {/* Decorative Metallic Corner Pins */}
              <span
                aria-hidden="true"
                className="absolute top-2.5 left-2.5 w-2 h-2 rounded-full bg-gradient-to-br from-amber-100 to-fuchsia-300 opacity-90"
              />
              <span
                aria-hidden="true"
                className="absolute top-2.5 right-2.5 w-2 h-2 rounded-full bg-gradient-to-br from-amber-100 to-cyan-300 opacity-90"
              />
              <span
                aria-hidden="true"
                className="absolute bottom-2.5 left-2.5 w-2 h-2 rounded-full bg-gradient-to-br from-amber-100 to-fuchsia-300 opacity-90"
              />
              <span
                aria-hidden="true"
                className="absolute bottom-2.5 right-2.5 w-2 h-2 rounded-full bg-gradient-to-br from-amber-100 to-cyan-300 opacity-90"
              />

              {/* Inner Recessed Mat */}
              <div className="rounded-[20px] p-1.5 sm:p-2 bg-[#0d122c] border border-amber-200/35">
                <div className="relative aspect-[3/4] w-full rounded-[14px] overflow-hidden bg-[#090c1c]">
                  <img
                    src={OFFICIAL_PHOTO_SRC}
                    alt="Foto oficial de Beatriz e Enzo sorrindo juntos com um sorvete"
                    loading="eager"
                    className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
                  />

                  {/* Corner Edge Glints (Strict Outer Corners, Zero Face Overlap) */}
                  <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-10">
                    {CORNER_GLINTS.map((glint) => (
                      <span
                        key={glint.id}
                        style={
                          {
                            '--star-dur': glint.duration,
                            '--star-delay': glint.delay,
                          } as React.CSSProperties
                        }
                        className={`bia-star-twinkle absolute ${glint.positionClass} ${glint.colorClass}`}
                      >
                        <SparkleStarSvg size={glint.size} />
                      </span>
                    ))}
                  </div>

                  {/* Measured Bottom Contrast Scrim */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#090c1c]/88 via-[#090c1c]/30 to-transparent"
                  />

                  <div className="absolute z-10 bottom-3 inset-x-3 flex items-center justify-between gap-2 font-mono text-[10px] tracking-wider text-indigo-100/95">
                    <span className="px-2.5 py-1 rounded-lg bg-[#0b1029]/85 border border-white/15">
                      BEATRIZ &amp; ENZO
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#0b1029]/85 border border-fuchsia-300/35 text-fuchsia-200 inline-flex items-center gap-1">
                      <Heart
                        className="w-3 h-3 text-fuchsia-300 fill-fuchsia-400/65"
                        aria-hidden="true"
                      />
                      <span>OFICIAL</span>
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>

        {/* Editorial Caption & Spotlight Trigger (No Camera Button) */}
        <div className="bia-surface-inner rounded-2xl p-5 sm:p-7 max-w-2xl mx-auto text-center space-y-4 border border-fuchsia-300/25">
          <div className="flex flex-wrap items-center justify-center gap-2 font-mono text-[11px] tracking-wider">
            <span className="text-cyan-300">08/12/2026 · REGISTRO OFICIAL</span>
            <span aria-hidden="true" className="text-indigo-300/45">
              ·
            </span>
            <span className="text-amber-200">VALEU CADA SEGUNDO DE ESPERA</span>
          </div>

          <h3 className="font-editorial text-xl sm:text-2xl font-semibold text-white leading-snug">
            O sorriso que virou o nosso retrato favorito
          </h3>
          <p className="font-editorial italic text-base sm:text-lg text-indigo-100/90 leading-relaxed">
            &ldquo;Entre sorrisos espontâneos, um sorvete dividido sem pressa e a leveza de estar
            perto de você — essa foto guarda exatamente o que eu mais amo na gente: cumplicidade de
            verdade e alegria nos momentos simples.&rdquo;
          </p>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleOpenSpotlight}
              className="bia-btn-primary w-full sm:w-auto min-h-[46px] px-6 py-2.5 rounded-xl text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <Maximize2 className="w-4 h-4" aria-hidden="true" />
              <span>Ampliar porta-retrato oficial</span>
            </button>

            {celebratedAt && (
              <span className="font-mono text-xs text-cyan-200 tabular-nums">
                Visualizado em {celebratedAt}
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Clean Full-Size Portrait Lightbox (View Only — Outside .bia-card containing block) */}
      <AnimatePresence>
        {zoomed && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="foto-lightbox-title"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-50 bg-[#050818]/95 flex items-start sm:items-center justify-center p-3 sm:p-6 overflow-y-auto"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="w-full max-w-md my-auto bia-card rounded-3xl p-4 sm:p-6 space-y-4"
            >
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-mono text-[11px] text-cyan-300">
                    08/12/2026 · REGISTRO OFICIAL
                  </p>
                  <h3
                    id="foto-lightbox-title"
                    className="font-editorial text-lg sm:text-xl font-semibold text-white truncate"
                  >
                    Nossa Foto Oficial
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setZoomed(false)}
                  aria-label="Fechar porta-retrato ampliado"
                  className="bia-btn-secondary min-h-[40px] min-w-[40px] rounded-xl text-indigo-100 flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div className="rounded-2xl p-2 bg-[#0d122c] border border-amber-200/35">
                <div className="aspect-[3/4] max-h-[65vh] mx-auto w-full rounded-xl overflow-hidden bg-[#090c1c]">
                  <img
                    src={OFFICIAL_PHOTO_SRC}
                    alt="Foto oficial ampliada de Beatriz e Enzo"
                    className="w-full h-full object-cover object-center"
                  />
                </div>
              </div>

              <p className="font-editorial italic text-sm sm:text-base text-center text-indigo-100/90">
                Valeu cada segundo de espera — guardo esse sorriso nosso para sempre.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
