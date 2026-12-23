import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  RefreshCw,
  Send,
  X,
} from 'lucide-react';
import { DepthSurface } from './DepthSurface';
import {
  formatRelativeDatePt,
  normalizeCoupleAuthor,
  validateRecadoInput,
  type RecadoArvoreRecord,
  type RecadoAutor,
} from '../utils/newBlocksHelpers';

interface ArvoreDeRecadosProps {
  recados: RecadoArvoreRecord[];
  loading: boolean;
  error: string | null;
  isUsingStarterFallback: boolean;
  lightsPaused: boolean;
  tiltDisabled?: boolean;
  onRefresh: () => Promise<void>;
  onAddRecado: (texto: string, autor: RecadoAutor, ornamentoIdx: number) => Promise<boolean>;
  onMarkRead: (recado: RecadoArvoreRecord) => Promise<void>;
  onClickSound?: () => void;
  onRevealSound?: () => void;
}

/**
 * Curated spatial positions along the sculpted conifer boughs (percentage inside
 * the tree stage box). Carefully staggered for real visual balance and depth.
 */
const ORNAMENT_SLOTS: { left: number; top: number; tone: 'amber' | 'gold' | 'wine'; size: number }[] = [
  { left: 50, top: 27, tone: 'gold', size: 22 },
  { left: 39, top: 41, tone: 'amber', size: 20 },
  { left: 61, top: 42, tone: 'wine', size: 21 },
  { left: 31, top: 57, tone: 'gold', size: 20 },
  { left: 51, top: 56, tone: 'amber', size: 22 },
  { left: 69, top: 58, tone: 'gold', size: 19 },
  { left: 24, top: 73, tone: 'wine', size: 21 },
  { left: 41, top: 72, tone: 'gold', size: 20 },
  { left: 59, top: 73, tone: 'amber', size: 22 },
  { left: 76, top: 74, tone: 'wine', size: 19 },
  { left: 46, top: 34, tone: 'wine', size: 18 },
  { left: 56, top: 48, tone: 'gold', size: 18 },
  { left: 35, top: 64, tone: 'amber', size: 19 },
  { left: 64, top: 65, tone: 'wine', size: 18 },
  { left: 50, top: 81, tone: 'gold', size: 19 },
];

export const ArvoreDeRecados: React.FC<ArvoreDeRecadosProps> = ({
  recados,
  loading,
  error,
  isUsingStarterFallback,
  lightsPaused,
  tiltDisabled = false,
  onRefresh,
  onAddRecado,
  onMarkRead,
  onClickSound,
  onRevealSound,
}) => {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [texto, setTexto] = useState('');
  const [autor, setAutor] = useState<RecadoAutor>('Bia');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);

  const selectedRecado =
    selectedIndex !== null ? (recados[selectedIndex] ?? null) : null;

  useEffect(() => {
    if (selectedRecado === null) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedIndex(null);
      } else if (e.key === 'ArrowRight') {
        setSelectedIndex((idx) =>
          idx === null || recados.length === 0 ? null : (idx + 1) % recados.length
        );
      } else if (e.key === 'ArrowLeft') {
        setSelectedIndex((idx) =>
          idx === null || recados.length === 0
            ? null
            : (idx - 1 + recados.length) % recados.length
        );
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedRecado, recados.length]);

  const handleSelectOrnament = async (idx: number) => {
    const rec = recados[idx];
    if (!rec) return;
    onRevealSound?.();
    setSelectedIndex(idx);
    if (!rec.lido) {
      await onMarkRead(rec);
    }
  };

  const handleSwitch = async (delta: -1 | 1) => {
    if (selectedIndex === null || recados.length === 0) return;
    onClickSound?.();
    const nextIdx = (selectedIndex + delta + recados.length) % recados.length;
    setSelectedIndex(nextIdx);
    const nextRec = recados[nextIdx];
    if (nextRec && !nextRec.lido) {
      await onMarkRead(nextRec);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateRecadoInput(texto);
    if (!check.valid) {
      setFormError(check.error);
      return;
    }
    setFormError(null);
    setSubmitting(true);
    const nextSlot = recados.length % ORNAMENT_SLOTS.length;
    const ok = await onAddRecado(check.cleaned, autor, nextSlot);
    setSubmitting(false);

    if (ok) {
      setTexto('');
      setSavedNotice('Luz acesa na árvore.');
      setFormOpen(false);
      window.setTimeout(() => {
        setSavedNotice((cur) => (cur === 'Luz acesa na árvore.' ? null : cur));
      }, 3200);
    }
  };

  return (
    <section
      id="sec-arvore"
      aria-labelledby="heading-arvore-recados"
      className="scroll-mt-20"
    >
      <DepthSurface
        maxTiltDeg={1.4}
        disabled={tiltDisabled}
        className="bia-card rounded-3xl p-5 sm:p-9 space-y-7"
      >
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-white/10">
          <div className="space-y-1.5">
            <p className="text-xs font-medium tracking-wide bia-accent-text">
              Pequenos bilhetes de fim de ano
            </p>
            <h2
              id="heading-arvore-recados"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-white"
            >
              Árvore de Recados
            </h2>
            <p className="text-xs sm:text-sm text-indigo-100/75 max-w-xl leading-relaxed">
              Cada luz pendurada nos ramos guarda um recado curto. Toque em um ornamento para acender e ler.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onClickSound?.();
                void onRefresh();
              }}
              aria-label="Atualizar recados da árvore"
              className="bia-btn-secondary min-h-[42px] min-w-[42px] px-3 rounded-xl text-indigo-100 inline-flex items-center justify-center cursor-pointer"
            >
              <RefreshCw
                className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={() => {
                onClickSound?.();
                setFormOpen((prev) => !prev);
                setFormError(null);
              }}
              aria-expanded={formOpen}
              className="bia-btn-amber min-h-[42px] px-4 py-2 rounded-xl text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{formOpen ? 'Fechar bilhete' : 'Pendurar recado'}</span>
            </button>
          </div>
        </div>

        {/* Inline add form */}
        <AnimatePresence initial={false}>
          {formOpen && (
            <motion.form
              key="arvore-add-form"
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              onSubmit={handleSubmit}
              noValidate
              className="bia-surface-inner rounded-2xl p-4 sm:p-6 space-y-4 border border-amber-200/20"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <label
                  htmlFor="recado-arvore-textarea"
                  className="text-xs font-semibold text-amber-100"
                >
                  Escreva um recado curto para pendurar
                </label>

                <div className="inline-flex rounded-xl bg-black/30 p-1 border border-white/10">
                  {(['Bia', 'Enzo'] as RecadoAutor[]).map((name) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => {
                        onClickSound?.();
                        setAutor(name);
                      }}
                      aria-pressed={autor === name}
                      className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                        autor === name
                          ? 'bg-[#7d2334] text-amber-50'
                          : 'text-indigo-200/75 hover:text-white'
                      }`}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>

              <textarea
                id="recado-arvore-textarea"
                rows={3}
                maxLength={260}
                value={texto}
                onChange={(e) => {
                  setTexto(e.target.value);
                  if (formError) setFormError(null);
                }}
                placeholder="Algo simples e sincero que você quer deixar guardado aqui..."
                className="w-full px-4 py-3 rounded-xl bg-[#0a0a10]/85 border border-amber-200/20 text-sm text-white placeholder:text-indigo-200/40 focus:outline-none focus:border-amber-200/55 resize-none"
              />

              <div className="flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono text-[11px] text-indigo-200/60 tabular-nums">
                  {texto.length}/260
                </span>

                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => setFormOpen(false)}
                    className="bia-btn-secondary min-h-[42px] px-4 rounded-xl text-xs font-medium text-indigo-100 cursor-pointer"
                  >
                    Cancelar
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="bia-btn-amber min-h-[42px] px-5 rounded-xl text-xs sm:text-sm font-semibold text-white inline-flex items-center gap-2 cursor-pointer disabled:opacity-55"
                  >
                    <Send className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                    <span>{submitting ? 'Pendurando...' : 'Guardar na árvore'}</span>
                  </button>
                </div>
              </div>

              {formError && (
                <p role="alert" className="text-xs text-rose-300">
                  {formError}
                </p>
              )}
            </motion.form>
          )}
        </AnimatePresence>

        {/* Subtle status notices */}
        {savedNotice && (
          <p role="status" className="text-xs bia-accent-text font-medium">
            {savedNotice}
          </p>
        )}

        {error && (
          <p
            role="status"
            className="text-xs text-amber-200/85 bg-[#201614]/80 border border-amber-300/20 rounded-xl px-4 py-2.5 leading-relaxed"
          >
            {isUsingStarterFallback
              ? 'Exibindo os recados iniciais enquanto a tabela recados_arvore não responde no Supabase. Os novos recados ficam salvos nesta sessão.'
              : `Não foi possível atualizar agora: ${error}`}
          </p>
        )}

        {/* Sculpted Minimal Tree Stage + Interactive Ornament List */}
        <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] gap-7 lg:gap-9 items-center">
          {/* Layered 3D Botanical Silhouette Tree */}
          <div className="relative mx-auto w-full max-w-[380px] aspect-[4/4.6] bia-tree-stage rounded-3xl border border-amber-200/12 overflow-hidden flex items-center justify-center">
            {/* Soft warm floor cast shadow beneath the tree */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-[6%] left-1/2 -translate-x-1/2 w-[58%] h-7 rounded-full"
              style={{
                background:
                  'radial-gradient(ellipse at center, rgba(218, 165, 92, 0.20) 0%, rgba(0, 0, 0, 0.65) 55%, transparent 78%)',
              }}
            />

            {/* Minimal sculpted boughs SVG — zero constellation lines, pure curved conifer silhouettes */}
            <svg
              aria-hidden="true"
              viewBox="0 0 400 460"
              fill="none"
              className="relative z-10 w-full h-full pointer-events-none"
            >
              <defs>
                <linearGradient id="biaBoughFill1" x1="200" y1="70" x2="200" y2="395" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="rgba(34, 30, 32, 0.92)" />
                  <stop offset="55%" stopColor="rgba(22, 20, 24, 0.96)" />
                  <stop offset="100%" stopColor="rgba(14, 13, 18, 0.98)" />
                </linearGradient>
                <linearGradient id="biaBoughRim" x1="80" y1="100" x2="320" y2="380" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="rgba(235, 198, 134, 0.42)" />
                  <stop offset="50%" stopColor="rgba(176, 128, 72, 0.26)" />
                  <stop offset="100%" stopColor="rgba(125, 35, 52, 0.34)" />
                </linearGradient>
                <radialGradient id="biaApexHalo" cx="0.5" cy="0.5" r="0.5">
                  <stop offset="0%" stopColor="rgba(246, 208, 132, 0.72)" />
                  <stop offset="45%" stopColor="rgba(214, 154, 72, 0.24)" />
                  <stop offset="100%" stopColor="transparent" />
                </radialGradient>
                <linearGradient id="biaTrunkGrad" x1="184" y1="382" x2="216" y2="425" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#3c2a1f" />
                  <stop offset="100%" stopColor="#1b120e" />
                </linearGradient>
              </defs>

              {/* Soft ambient backlight behind tree */}
              <ellipse cx="200" cy="245" rx="135" ry="155" fill="rgba(218, 165, 92, 0.055)" />

              {/* Solid minimalist plinth shadow base */}
              <ellipse cx="200" cy="422" rx="74" ry="10" fill="rgba(0,0,0,0.58)" />
              <ellipse cx="200" cy="420" rx="58" ry="6.5" fill="rgba(42, 32, 26, 0.78)" stroke="rgba(218, 178, 114, 0.16)" strokeWidth="0.8" />

              {/* Trunk */}
              <path
                d="M 190 374 L 210 374 L 214 420 Q 200 424 186 420 Z"
                fill="url(#biaTrunkGrad)"
                stroke="rgba(218, 178, 114, 0.20)"
                strokeWidth="0.8"
              />

              {/* Tier 4 (lowest wide bough) */}
              <path
                d="M 200 264 Q 145 330 68 364 Q 134 388 200 384 Q 266 388 332 364 Q 255 330 200 264 Z"
                fill="url(#biaBoughFill1)"
                stroke="url(#biaBoughRim)"
                strokeWidth="1.1"
              />
              {/* Subtle curved inner branch contour */}
              <path
                d="M 102 356 Q 152 342 200 352 Q 248 342 298 356"
                stroke="rgba(235, 198, 134, 0.14)"
                strokeWidth="1"
              />

              {/* Tier 3 */}
              <path
                d="M 200 198 Q 152 256 88 286 Q 144 310 200 307 Q 256 310 312 286 Q 248 256 200 198 Z"
                fill="url(#biaBoughFill1)"
                stroke="url(#biaBoughRim)"
                strokeWidth="1.1"
              />
              <path
                d="M 118 279 Q 160 266 200 274 Q 240 266 282 279"
                stroke="rgba(235, 198, 134, 0.15)"
                strokeWidth="1"
              />

              {/* Tier 2 */}
              <path
                d="M 200 136 Q 160 188 112 215 Q 156 236 200 233 Q 244 236 288 215 Q 240 188 200 136 Z"
                fill="url(#biaBoughFill1)"
                stroke="url(#biaBoughRim)"
                strokeWidth="1.1"
              />
              <path
                d="M 136 208 Q 168 198 200 204 Q 232 198 264 208"
                stroke="rgba(235, 198, 134, 0.16)"
                strokeWidth="1"
              />

              {/* Tier 1 (upper crown) */}
              <path
                d="M 200 72 Q 170 116 140 144 Q 170 160 200 158 Q 230 160 260 144 Q 230 116 200 72 Z"
                fill="url(#biaBoughFill1)"
                stroke="url(#biaBoughRim)"
                strokeWidth="1.1"
              />

              {/* Delicate central stem glint */}
              <path
                d="M 200 78 L 200 370"
                stroke="rgba(235, 198, 134, 0.08)"
                strokeWidth="0.9"
              />

              {/* Sculpted brass finial teardrop at the apex */}
              <circle cx="200" cy="64" r="24" fill="url(#biaApexHalo)" />
              <path
                d="M 200 46 L 206 64 L 200 76 L 194 64 Z"
                fill="#f2d59a"
                stroke="#fff6e0"
                strokeWidth="0.7"
              />
            </svg>

            {/* Tactile physical glass ornament buttons hanging on the boughs */}
            <div className="absolute inset-0 z-20">
              {recados.slice(0, ORNAMENT_SLOTS.length).map((rec, idx) => {
                const slot =
                  ORNAMENT_SLOTS[
                    typeof rec.ornamento_idx === 'number' &&
                    rec.ornamento_idx >= 0 &&
                    rec.ornamento_idx < ORNAMENT_SLOTS.length
                      ? rec.ornamento_idx
                      : idx % ORNAMENT_SLOTS.length
                  ];
                const isLit = Boolean(rec.lido);
                const isSelected = selectedIndex === idx;

                // Subtle jitter so two items sharing a slot never hide one another completely
                const slotCollisions = recados
                  .slice(0, idx)
                  .filter(
                    (prev, pIdx) =>
                      (prev.ornamento_idx ?? pIdx % ORNAMENT_SLOTS.length) ===
                      (rec.ornamento_idx ?? idx % ORNAMENT_SLOTS.length)
                  ).length;
                const offsetX = slotCollisions * 12;
                const offsetY = slotCollisions * 8;

                return (
                  <button
                    key={String(rec.id)}
                    type="button"
                    data-testid={`tree-ornament-${idx}`}
                    data-lit={isLit ? 'true' : 'false'}
                    data-tone={slot.tone}
                    data-paused={lightsPaused ? 'true' : 'false'}
                    onClick={() => void handleSelectOrnament(idx)}
                    aria-label={`Recado ${idx + 1} de ${normalizeCoupleAuthor(rec.autor)}${isLit ? ' (aceso)' : ' (toque para acender)'}`}
                    style={
                      {
                        left: `calc(${slot.left}% + ${offsetX}px)`,
                        top: `calc(${slot.top}% + ${offsetY}px)`,
                        width: `${slot.size}px`,
                        height: `${slot.size}px`,
                        '--orn-delay': `${(idx * 0.45).toFixed(2)}s`,
                      } as React.CSSProperties
                    }
                    className={`bia-ornament-btn absolute -translate-x-1/2 -translate-y-1/2 rounded-full cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 ${
                      isSelected ? 'bia-ornament-selected' : ''
                    }`}
                  >
                    <span aria-hidden="true" className="bia-ornament-thread" />
                    <span aria-hidden="true" className="bia-ornament-cap" />
                    <span aria-hidden="true" className="bia-ornament-gloss" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Calm Scannable List of Hanging Notes */}
          <div className="space-y-3.5 min-w-0">
            <div className="flex items-center justify-between gap-2 text-xs text-amber-100/75">
              <span>Recados na árvore</span>
              <span className="font-mono text-[11px] text-amber-200/90 tabular-nums">
                {(() => {
                  const litCount = recados.filter((r) => r.lido).length;
                  return `${litCount} ${litCount === 1 ? 'aceso' : 'acesos'} de ${recados.length}`;
                })()}
              </span>
            </div>

            {recados.length === 0 && !loading ? (
              <div className="bia-surface-inner rounded-2xl p-6 text-center space-y-2">
                <p className="font-editorial text-base text-amber-50">
                  A árvore ainda está quieta.
                </p>
                <p className="text-xs text-indigo-200/70">
                  Use &ldquo;Pendurar recado&rdquo; para acender a primeira luz.
                </p>
              </div>
            ) : (
              <ul className="space-y-2.5 max-h-[340px] overflow-y-auto pr-1">
                {recados.map((rec, idx) => {
                  const isLit = Boolean(rec.lido);
                  const authorLabel = normalizeCoupleAuthor(rec.autor);
                  return (
                    <li key={String(rec.id)}>
                      <button
                        type="button"
                        onClick={() => void handleSelectOrnament(idx)}
                        className={`w-full text-left rounded-2xl px-4 py-3.5 border transition-colors cursor-pointer flex items-start gap-3 ${
                          isLit
                            ? 'bg-[#19151a]/90 border-amber-200/32 hover:border-amber-200/55'
                            : 'bg-[#12121a]/85 border-white/10 hover:border-amber-200/30'
                        }`}
                      >
                        <span
                          aria-hidden="true"
                          className={`mt-1.5 w-2.5 h-2.5 rounded-full shrink-0 transition-all ${
                            isLit
                              ? 'bg-amber-300 shadow-[0_0_10px_rgba(245,190,98,0.85)]'
                              : 'bg-amber-200/25 border border-amber-200/45'
                          }`}
                        />
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center justify-between gap-2 text-[11px]">
                            <span className="font-medium bia-accent-text">
                              {authorLabel}
                            </span>
                            <span className="font-mono text-amber-100/65">
                              {isLit ? 'aceso' : 'por ler'} · {formatRelativeDatePt(rec.created_at)}
                            </span>
                          </div>
                          <p className="text-sm text-indigo-50/90 line-clamp-2 leading-snug">
                            {isLit
                              ? rec.texto
                              : 'Toque para acender esta luz e revelar o recado.'}
                          </p>
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </div>
      </DepthSurface>

      {/* Clean Note Reader Modal (Portal for crisp stacking on mobile & desktop) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {selectedRecado && selectedIndex !== null && (
              <motion.div
                key="arvore-modal-backdrop"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setSelectedIndex(null)}
                className="fixed inset-0 z-50 bg-black/78 px-4 py-6 flex items-center justify-center overflow-y-auto"
              >
                <motion.div
                  key={`recado-${String(selectedRecado.id)}`}
                  role="dialog"
                  aria-modal="true"
                  aria-labelledby="modal-recado-title"
                  initial={{ opacity: 0, y: 16, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.97 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  onClick={(e) => e.stopPropagation()}
                  className="w-full max-w-lg rounded-3xl bia-card p-6 sm:p-8 space-y-6 border border-amber-200/35 shadow-[0_32px_80px_-16px_rgba(0,0,0,0.95),0_0_42px_-16px_rgba(229,169,86,0.38)]"
                >
                  <div className="flex items-start justify-between gap-4 pb-4 border-b border-white/10">
                    <div className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="w-4 h-4 rounded-full bg-amber-300 shadow-[0_0_16px_rgba(245,190,98,0.9)] shrink-0"
                      />
                      <div>
                        <p
                          id="modal-recado-title"
                          className="font-mono text-[11px] uppercase tracking-[0.14em] bia-accent-text"
                        >
                          Luz acesa · {normalizeCoupleAuthor(selectedRecado.autor)}
                        </p>
                        <p className="text-xs text-indigo-200/65 mt-0.5">
                          {formatRelativeDatePt(selectedRecado.created_at)}
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedIndex(null)}
                      aria-label="Fechar recado"
                      className="bia-btn-secondary min-h-[38px] min-w-[38px] rounded-xl text-indigo-100 flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <blockquote className="font-editorial text-xl sm:text-2xl text-amber-50 leading-relaxed whitespace-pre-line">
                    &ldquo;{selectedRecado.texto}&rdquo;
                  </blockquote>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/10">
                    <span className="font-mono text-xs text-indigo-200/70 tabular-nums">
                      Recado {selectedIndex + 1} de {recados.length}
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void handleSwitch(-1)}
                        disabled={recados.length <= 1}
                        className="bia-btn-secondary min-h-[40px] px-3.5 rounded-xl text-xs font-medium text-indigo-100 inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
                      >
                        <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Anterior</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => void handleSwitch(1)}
                        disabled={recados.length <= 1}
                        className="bia-btn-secondary min-h-[40px] px-3.5 rounded-xl text-xs font-medium text-indigo-100 inline-flex items-center gap-1 cursor-pointer disabled:opacity-40"
                      >
                        <span>Próximo</span>
                        <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </section>
  );
};
