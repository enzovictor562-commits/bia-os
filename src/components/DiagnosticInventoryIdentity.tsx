import React, { useEffect, useRef, useState } from 'react';
import { Dices, Ticket, CheckCircle2, UserCheck, RotateCcw, Sparkles, ChevronRight, ChevronLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  IDENTIDADE_PERGUNTAS,
  MISSOES_CASAL,
  MOTIVOS_ROLETA,
  VALES_CARTEIRA,
  type MotivoItem,
} from '../data/biaContent';
import { drawNextCycleItem, getBrasiliaDateParts } from '../utils/brasiliaTime';

interface DiagnosticInventoryIdentityProps {
  onLogAction: (acao: string, detalhe: string) => Promise<void>;
  redeemedVales: Record<string, string>;
  onRedeemVale: (codigo: string, titulo: string) => Promise<void>;
  onClickSound?: () => void;
  onRevealSound?: () => void;
  compactMode: boolean;
}

const SLOT_HEIGHT_PX = 82;

const INITIAL_PREVIEW_STRIP: MotivoItem[] = [
  MOTIVOS_ROLETA[11],
  MOTIVOS_ROLETA[0],
  MOTIVOS_ROLETA[1],
];

export const DiagnosticInventoryIdentity: React.FC<DiagnosticInventoryIdentityProps> = ({
  onLogAction,
  redeemedVales,
  onRedeemVale,
  onClickSound,
  onRevealSound,
  compactMode,
}) => {
  // 02 / Roleta de motivos (12 sem repetir até fechar o ciclo + carrossel de 3 cartões visíveis)
  const [usedMotivos, setUsedMotivos] = useState<number[]>([]);
  const [currentMotivoIdx, setCurrentMotivoIdx] = useState<number | null>(null);
  const [cycleNotice, setCycleNotice] = useState(false);

  const [reelItems, setReelItems] = useState<MotivoItem[]>(INITIAL_PREVIEW_STRIP);
  const [reelCenterIndex, setReelCenterIndex] = useState(1);
  const [reelTransitionActive, setReelTransitionActive] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [revealedMotivoIdx, setRevealedMotivoIdx] = useState<number | null>(null);
  const spinTimerRef = useRef<number | null>(null);

  // 03 / Missões checklist
  const [completedMissions, setCompletedMissions] = useState<Record<string, boolean>>({});

  // 04 / Identidade (3 perguntas)
  const [quizIndex, setQuizIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [quizFinished, setQuizFinished] = useState(false);

  useEffect(() => {
    return () => {
      if (spinTimerRef.current !== null) {
        window.clearTimeout(spinTimerRef.current);
      }
    };
  }, []);

  const handleSpinMotivo = async () => {
    if (isSpinning) return;
    onClickSound?.();

    const { pickedIndex, nextUsedIndices, cycleCompleted } = drawNextCycleItem(
      MOTIVOS_ROLETA.length,
      usedMotivos
    );

    const winningMotivo = MOTIVOS_ROLETA[pickedIndex];
    const startIdx = currentMotivoIdx ?? 0;

    // 20-card strip: index 1 starts centered, index 18 lands centered on winningMotivo
    const strip: MotivoItem[] = [];
    strip.push(MOTIVOS_ROLETA[(startIdx + MOTIVOS_ROLETA.length - 1) % MOTIVOS_ROLETA.length]);
    strip.push(MOTIVOS_ROLETA[startIdx]);
    for (let i = 1; i <= 16; i++) {
      const candidate = MOTIVOS_ROLETA[(startIdx + i * 5) % MOTIVOS_ROLETA.length];
      strip.push(candidate);
    }
    const winnerStripIndex = strip.length; // 18
    strip.push(winningMotivo);
    strip.push(MOTIVOS_ROLETA[(pickedIndex + 1) % MOTIVOS_ROLETA.length]);

    setIsSpinning(true);
    setRevealedMotivoIdx(null);
    setReelTransitionActive(false);
    setReelItems(strip);
    setReelCenterIndex(1);
    setUsedMotivos(nextUsedIndices);
    setCurrentMotivoIdx(pickedIndex);
    setCycleNotice(cycleCompleted);

    // Trigger multi-card carousel deceleration on next animation frame
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        setReelTransitionActive(true);
        setReelCenterIndex(winnerStripIndex);
      });
    });

    if (spinTimerRef.current !== null) {
      window.clearTimeout(spinTimerRef.current);
    }

    spinTimerRef.current = window.setTimeout(() => {
      setIsSpinning(false);
      setRevealedMotivoIdx(pickedIndex);
      onRevealSound?.();
    }, 1780);
  };

  const handleToggleMission = async (id: string, titulo: string) => {
    const nextVal = !completedMissions[id];
    setCompletedMissions((prev) => ({ ...prev, [id]: nextVal }));
    if (nextVal) {
      await onLogAction('missao concluida', `Marcou missão: ${titulo}`);
    }
  };

  const currentQuestion = IDENTIDADE_PERGUNTAS[quizIndex];

  const handleAnswerQuiz = async (optionIdx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(optionIdx);
    const isCorrect = currentQuestion.opcoes[optionIdx].correta;
    const nextScore = isCorrect ? quizScore + 1 : quizScore;
    if (isCorrect) {
      setQuizScore(nextScore);
    }

    if (quizIndex === IDENTIDADE_PERGUNTAS.length - 1) {
      setQuizFinished(true);
      await onLogAction(
        'teste de identidade',
        `Concluiu teste de identidade (${nextScore}/${IDENTIDADE_PERGUNTAS.length} acertos)`
      );
    }
  };

  const handleNextQuestion = () => {
    setSelectedOption(null);
    setQuizIndex((prev) => prev + 1);
  };

  const handleResetQuiz = () => {
    setQuizIndex(0);
    setQuizScore(0);
    setSelectedOption(null);
    setQuizFinished(false);
  };

  const revealedMotivo =
    revealedMotivoIdx !== null ? MOTIVOS_ROLETA[revealedMotivoIdx] : null;

  return (
    <div id="sec-diagnostico" className="space-y-8">
      {/* 02 / Diagnóstico: Roleta de Motivos com Carrossel Multi-Cartão */}
      <section aria-labelledby="heading-02" className="bia-card rounded-3xl p-5 sm:p-9 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-fuchsia-200/15">
          <div>
            <p className="text-xs font-medium tracking-wide text-amber-200/90">
              Pequenos motivos para sorrir
            </p>
            <h2
              id="heading-02"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-white mt-1"
            >
              Roleta de Motivos
            </h2>
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-[#111530] border border-indigo-300/20 font-mono text-xs text-indigo-100 tabular-nums">
            Rodada atual: <strong className="text-cyan-200">{usedMotivos.length}/12</strong> sorteados
          </span>
        </div>

        {/* 3-Card Visible Drum / Carousel Stage */}
        <div className="bia-surface-inner rounded-2xl p-4 sm:p-6 space-y-5">
          <div
            aria-live="polite"
            className="relative h-[246px] rounded-2xl border border-indigo-300/20 bg-[#0b1029] overflow-hidden"
          >
            {/* Top & Bottom Twilight Masks */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-0 h-[82px] bg-gradient-to-b from-[#0b1029] via-[#0b1029]/75 to-transparent z-10"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-[82px] bg-gradient-to-t from-[#0b1029] via-[#0b1029]/75 to-transparent z-10"
            />

            {/* Center Spotlight Frame */}
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-2 sm:inset-x-4 top-[82px] h-[82px] rounded-2xl z-20 transition-all duration-300 flex items-center justify-between px-1.5 ${
                isSpinning
                  ? 'border-2 border-cyan-400/75 bg-cyan-500/[0.08] shadow-[0_0_28px_-6px_rgba(34,211,238,0.5)]'
                  : revealedMotivo
                    ? 'bia-winner-spotlight border-2 border-fuchsia-300/85 bg-gradient-to-r from-violet-500/[0.16] via-fuchsia-500/[0.14] to-cyan-500/[0.16]'
                    : 'border border-indigo-300/35 bg-indigo-400/[0.04]'
              }`}
            >
              <ChevronRight className="w-4 h-4 text-fuchsia-300 shrink-0" />
              <ChevronLeft className="w-4 h-4 text-cyan-300 shrink-0" />
            </div>

            {/* Moving Strip of Cards */}
            <div
              className={reelTransitionActive ? 'bia-roulette-strip' : ''}
              style={{
                transform: `translate3d(0, -${(reelCenterIndex - 1) * SLOT_HEIGHT_PX}px, 0)`,
              }}
            >
              {reelItems.map((item, idx) => {
                const isWinnerSlot = !isSpinning && revealedMotivo && idx === reelCenterIndex;
                return (
                  <div
                    key={`${item.id}-${idx}`}
                    style={{ height: `${SLOT_HEIGHT_PX}px` }}
                    className="px-5 sm:px-10 py-1.5 flex items-center"
                  >
                    <div
                      className={`w-full h-full px-3.5 sm:px-5 rounded-xl border flex items-center justify-between gap-3 transition-all duration-300 ${
                        isWinnerSlot
                          ? 'bg-gradient-to-r from-[#2c1c5c] via-[#341c58] to-[#1a2e5a] border-fuchsia-300/60 scale-[1.01]'
                          : 'bg-[#12183b]/85 border-indigo-300/15'
                      }`}
                    >
                      <div className="min-w-0 flex items-center gap-2.5 sm:gap-3">
                        <span
                          className={`font-mono text-xs px-2 py-0.5 rounded-md border shrink-0 tabular-nums transition-colors ${
                            isWinnerSlot
                              ? 'bg-fuchsia-500/25 border-fuchsia-300/60 text-white'
                              : 'bg-indigo-950/80 border-indigo-300/25 text-cyan-300'
                          }`}
                        >
                          #{String(item.id).padStart(2, '0')}
                        </span>
                        <span className="font-editorial text-sm sm:text-xl font-medium text-white truncate">
                          {item.titulo}
                        </span>
                      </div>
                      <span className="hidden sm:inline font-mono text-[11px] text-fuchsia-200/85 shrink-0">
                        {item.modulo}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Revealed Detail Spotlight */}
          <AnimatePresence mode="wait">
            {isSpinning ? (
              <motion.div
                key="spinning-hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="flex items-center justify-center gap-2.5 py-2 font-mono text-xs text-cyan-200"
              >
                <Sparkles className="w-4 h-4 text-fuchsia-300 animate-pulse shrink-0" aria-hidden="true" />
                <span>Girando carrossel de motivos e desacelerando na escolha...</span>
              </motion.div>
            ) : revealedMotivo ? (
              <motion.div
                key={revealedMotivo.id}
                initial={{ opacity: 0, y: 12, scale: 0.975 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="bia-winner-spotlight rounded-2xl bg-gradient-to-br from-[#281b56]/90 via-[#1b1947]/95 to-[#15284c]/90 border border-fuchsia-300/50 p-5 sm:p-7 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs">
                  <span className="text-fuchsia-200 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
                    MOTIVO #{String(revealedMotivo.id).padStart(2, '0')} · {revealedMotivo.modulo}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-300/35 text-cyan-200 text-[10px] tracking-wider">
                    ESCOLHIDO PARA VOCÊ
                  </span>
                </div>
                <h3 className="font-editorial text-lg sm:text-2xl font-semibold text-fuchsia-100 leading-snug">
                  {revealedMotivo.titulo}
                </h3>
                <p className="font-editorial text-base sm:text-lg text-indigo-50/95 leading-relaxed">
                  {revealedMotivo.descricao}
                </p>
              </motion.div>
            ) : (
              <motion.p
                key="idle-hint"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center text-xs sm:text-sm text-indigo-200/75"
              >
                Toque em &quot;Sortear motivo&quot; para girar os cartões no carrossel sem repetir até fechar os 12.
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        {cycleNotice && !isSpinning && (
          <p className="text-xs font-mono text-cyan-300">
            Ciclo 12/12 concluído! O próximo sorteio inicia um novo ciclo completo.
          </p>
        )}

        <div className="flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            disabled={isSpinning}
            onClick={handleSpinMotivo}
            className="bia-btn-primary min-h-[48px] px-6 py-2.5 rounded-xl disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <Dices className="w-4 h-4" aria-hidden="true" />
            <span>
              {isSpinning
                ? 'Girando carrossel...'
                : revealedMotivo
                  ? 'Sortear próximo motivo'
                  : 'Sortear motivo'}
            </span>
          </button>

          <div className="flex items-center gap-1.5" aria-label="Progresso do ciclo de 12 motivos">
            {MOTIVOS_ROLETA.map((item, idx) => (
              <span
                key={item.id}
                className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${
                  usedMotivos.includes(idx)
                    ? 'bg-gradient-to-r from-fuchsia-400 to-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.65)]'
                    : 'bg-indigo-900/80 border border-indigo-400/20'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 03 / Inventário: Dedicated Full-Width Block */}
      <section aria-labelledby="heading-03" className="bia-card rounded-3xl p-5 sm:p-9 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-fuchsia-200/15">
          <div>
            <p className="text-xs font-medium tracking-wide text-rose-200/90">
              Direitos da Beatriz a qualquer hora
            </p>
            <h2
              id="heading-03"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-white mt-1"
            >
              Carteira de Vales &amp; Missões
            </h2>
          </div>
          <span className="font-mono text-xs text-indigo-200/80 tabular-nums">
            {Object.keys(redeemedVales).length}/4 resgatados
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {VALES_CARTEIRA.map((vale) => {
            const redeemedAt = redeemedVales[vale.codigo];
            return (
              <article
                key={vale.codigo}
                className={`rounded-2xl p-5 sm:p-6 border flex flex-col justify-between gap-4 transition-all duration-200 hover:-translate-y-0.5 ${
                  redeemedAt
                    ? 'bg-gradient-to-br from-[#122645] to-[#131b3c] border-cyan-400/50 shadow-[0_12px_28px_-16px_rgba(34,211,238,0.45)]'
                    : 'bia-surface-inner hover:border-fuchsia-400/45'
                }`}
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 font-mono text-xs">
                    <span className="text-fuchsia-300">{vale.codigo}</span>
                    <span className="text-indigo-200/70">{vale.categoria}</span>
                  </div>
                  <h3 className="font-editorial text-lg sm:text-xl font-semibold text-white">
                    {vale.titulo}
                  </h3>
                  <p className="text-xs sm:text-sm text-indigo-100/80 leading-relaxed">
                    {vale.descricao}
                  </p>
                </div>

                <div className="pt-3 border-t border-indigo-300/15 flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] text-indigo-200/75">
                    {redeemedAt ? `Resgatado ${redeemedAt}` : vale.validade}
                  </span>
                  <button
                    type="button"
                    disabled={Boolean(redeemedAt)}
                    onClick={() => onRedeemVale(vale.codigo, vale.titulo)}
                    className={`min-h-[42px] px-4 py-2 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 ${
                      redeemedAt
                        ? 'bg-cyan-500/20 border border-cyan-400/35 text-cyan-200 cursor-default'
                        : 'bia-btn-primary text-white cursor-pointer'
                    }`}
                  >
                    {redeemedAt ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Resgatado</span>
                      </>
                    ) : (
                      <>
                        <Ticket className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Resgatar</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>

        {!compactMode && (
          <div className="pt-2 space-y-3">
            <h3 className="font-mono text-xs tracking-wider text-indigo-200/80">
              MISSÕES DE SINTONIA
            </h3>
            <div className="divide-y divide-indigo-300/15 rounded-2xl border border-indigo-300/20 bg-[#101533]/90 overflow-hidden">
              {MISSOES_CASAL.map((missao) => {
                const done = Boolean(completedMissions[missao.id]);
                return (
                  <button
                    key={missao.id}
                    type="button"
                    onClick={() => handleToggleMission(missao.id, missao.titulo)}
                    className="w-full min-h-[52px] px-4 sm:px-5 py-3 flex flex-wrap items-center justify-between gap-2 text-left hover:bg-indigo-400/10 transition-colors cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span
                        aria-hidden="true"
                        className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors ${
                          done
                            ? 'bg-gradient-to-br from-fuchsia-500 to-cyan-500 border-transparent text-white font-bold text-xs'
                            : 'border-indigo-300/35 bg-[#0b1029]'
                        }`}
                      >
                        {done ? '✓' : ''}
                      </span>
                      <span
                        className={`text-sm ${
                          done ? 'line-through text-indigo-300/50' : 'text-indigo-50'
                        }`}
                      >
                        {missao.titulo}
                      </span>
                    </div>
                    <span className="font-mono text-xs text-fuchsia-300 shrink-0">
                      {missao.recompensa}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {/* 04 / Identidade: Dedicated Full-Width Block */}
      <section aria-labelledby="heading-04" className="bia-card rounded-3xl p-5 sm:p-9 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-fuchsia-200/15">
          <div>
            <p className="text-xs font-medium tracking-wide text-cyan-200/90">
              Só entre nós dois
            </p>
            <h2
              id="heading-04"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-white mt-1"
            >
              Teste Rápido de Identidade
            </h2>
          </div>
          <span className="font-mono text-xs text-indigo-200/80 tabular-nums">
            {quizFinished ? 'Concluído' : `Pergunta ${quizIndex + 1}/3`}
          </span>
        </div>

        <AnimatePresence mode="wait">
          {!quizFinished ? (
            <motion.div
              key={`quiz-q-${quizIndex}`}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.25 }}
              className="space-y-4"
            >
              <p className="font-editorial text-lg sm:text-xl font-medium text-white leading-relaxed">
                {currentQuestion.pergunta}
              </p>

              <div className="space-y-2.5">
                {currentQuestion.opcoes.map((opt, idx) => {
                  const isPicked = selectedOption === idx;
                  const showResult = selectedOption !== null;
                  let style =
                    'bia-btn-secondary text-indigo-100 hover:border-fuchsia-400/50';
                  if (showResult && opt.correta) {
                    style = 'bg-cyan-950/60 border border-cyan-400/65 text-cyan-100';
                  } else if (showResult && isPicked && !opt.correta) {
                    style = 'bg-rose-950/60 border border-rose-400/65 text-rose-100';
                  }

                  return (
                    <button
                      key={opt.label}
                      type="button"
                      disabled={selectedOption !== null}
                      onClick={() => handleAnswerQuiz(idx)}
                      className={`w-full min-h-[50px] px-4 py-3 rounded-xl text-left text-sm font-medium cursor-pointer ${style}`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>

              {selectedOption !== null && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bia-surface-inner rounded-2xl p-5 space-y-3 border border-cyan-400/25"
                >
                  <p className="font-editorial text-sm sm:text-base text-cyan-100 leading-relaxed">
                    {currentQuestion.feedback}
                  </p>
                  <button
                    type="button"
                    onClick={handleNextQuestion}
                    className="bia-btn-primary min-h-[44px] px-5 py-2 rounded-xl text-white text-xs font-semibold cursor-pointer"
                  >
                    Próxima pergunta
                  </button>
                </motion.div>
              )}
            </motion.div>
          ) : (
            <motion.div
              key="quiz-done"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="bia-surface-inner rounded-2xl border border-cyan-400/40 p-6 space-y-4"
            >
              <div className="flex items-center gap-2.5 text-cyan-300">
                <UserCheck className="w-5 h-5" aria-hidden="true" />
                <span className="font-mono text-xs font-semibold">
                  IDENTIDADE VALIDADA ({quizScore}/3 ACERTOS)
                </span>
              </div>
              <p className="font-editorial text-lg text-white leading-relaxed">
                {quizScore === 3
                  ? 'Pontuação perfeita! Só a Beatriz original conhece cada detalhe desse sistema com tanta precisão.'
                  : 'Verificação concluída com sucesso! Acesso confirmado em ' +
                    getBrasiliaDateParts().displayDateTime +
                    ' BRT.'}
              </p>
              <button
                type="button"
                onClick={handleResetQuiz}
                className="bia-btn-secondary min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold text-indigo-100 inline-flex items-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
                <span>Refazer verificação</span>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </section>
    </div>
  );
};
