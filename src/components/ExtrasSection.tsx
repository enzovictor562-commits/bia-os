import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  MailOpen,
  X,
  Zap,
  Smile,
  Image as ImageIcon,
  Gamepad2,
  ChevronLeft,
  ChevronRight,
  Play,
  Terminal,
  Heart,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import {
  CARTAS_ABRA_QUANDO,
  ENZO_ADVENTURE_NODES,
  HUMORES_SCANNER,
  MURAL_MEMORIAS,
  REACOES_RAPIDAS,
  type CartaItem,
} from '../data/biaContent';
import { getBrasiliaDateParts } from '../utils/brasiliaTime';

interface ExtrasSectionProps {
  onLogAction: (acao: string, detalhe: string) => Promise<void>;
  onCollectSound: () => void;
  onRedeemSound?: () => void;
  onClickSound?: () => void;
}

interface SignalDrop {
  id: number;
  lane: number; // 0, 1, 2
  y: number; // 0 to 100
  kind: 'signal' | 'static';
}

const LANES = [0, 1, 2];

export const ExtrasSection: React.FC<ExtrasSectionProps> = ({
  onLogAction,
  onCollectSound,
  onRedeemSound,
  onClickSound,
}) => {
  // Cartas Abra Quando... + 3D Envelope & Extracted Letter Stage
  const [activeCarta, setActiveCarta] = useState<CartaItem | null>(null);
  const [flapOpen, setFlapOpen] = useState(false);
  const [letterExtracted, setLetterExtracted] = useState(false);
  const [isClosingCarta, setIsClosingCarta] = useState(false);
  const [openedCartas, setOpenedCartas] = useState<Record<string, boolean>>({});
  const cartaTimersRef = useRef<number[]>([]);

  // Reações rápidas
  const [lastReaction, setLastReaction] = useState<string | null>(null);

  // Scanner de humor
  const [selectedHumorId, setSelectedHumorId] = useState<string>(HUMORES_SCANNER[0].id);

  // Mural de memórias
  const [memoryFilter, setMemoryFilter] = useState<
    'Todas' | 'Momentos' | 'Viagens & Planos' | 'Detalhes'
  >('Todas');

  // ENZO_ADVENTURE.EXE
  const [adventureNodeId, setAdventureNodeId] = useState<string>('start');

  // SINTONIA_RUN.EXE (100% DOM/CSS, ZERO <canvas>)
  const [gameRunning, setGameRunning] = useState(false);
  const [gameEnded, setGameEnded] = useState(false);
  const [playerLane, setPlayerLane] = useState(1);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(20);
  const [drops, setDrops] = useState<SignalDrop[]>([]);

  const playerLaneRef = useRef(playerLane);
  playerLaneRef.current = playerLane;
  const nextDropId = useRef(1);

  const clearCartaTimers = useCallback(() => {
    for (const t of cartaTimersRef.current) {
      window.clearTimeout(t);
    }
    cartaTimersRef.current = [];
  }, []);

  const triggerOpenSequence = useCallback(() => {
    clearCartaTimers();
    setIsClosingCarta(false);
    setFlapOpen(false);
    setLetterExtracted(false);

    const t1 = window.setTimeout(() => {
      setFlapOpen(true);
    }, 200);
    const t2 = window.setTimeout(() => {
      setLetterExtracted(true);
    }, 540);
    cartaTimersRef.current = [t1, t2];
  }, [clearCartaTimers]);

  const handleCloseCarta = useCallback(() => {
    if (!activeCarta || isClosingCarta) return;
    clearCartaTimers();
    setIsClosingCarta(true);
    setLetterExtracted(false);

    const t1 = window.setTimeout(() => {
      setFlapOpen(false);
    }, 280);
    const t2 = window.setTimeout(() => {
      setActiveCarta(null);
      setIsClosingCarta(false);
    }, 600);
    cartaTimersRef.current = [t1, t2];
  }, [activeCarta, isClosingCarta, clearCartaTimers]);

  const wasCartaOpenRef = useRef(false);

  useEffect(() => {
    return () => clearCartaTimers();
  }, [clearCartaTimers]);

  useEffect(() => {
    if (!activeCarta) {
      wasCartaOpenRef.current = false;
      clearCartaTimers();
      setFlapOpen(false);
      setLetterExtracted(false);
      setIsClosingCarta(false);
      return;
    }
    if (!wasCartaOpenRef.current) {
      wasCartaOpenRef.current = true;
      triggerOpenSequence();
    }
  }, [activeCarta, triggerOpenSequence, clearCartaTimers]);

  useEffect(() => {
    if (!activeCarta) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        handleCloseCarta();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeCarta, handleCloseCarta]);

  useEffect(() => {
    if (!gameRunning) return;

    const tickInterval = window.setInterval(() => {
      setDrops((prev) => {
        const updated: SignalDrop[] = [];
        let deltaScore = 0;

        for (const d of prev) {
          const nextY = d.y + 7;
          if (nextY >= 78 && nextY <= 94 && d.lane === playerLaneRef.current) {
            if (d.kind === 'signal') {
              deltaScore += 10;
              onCollectSound();
            } else {
              deltaScore = Math.max(-5, deltaScore - 5);
            }
            continue;
          }
          if (nextY < 102) {
            updated.push({ ...d, y: nextY });
          }
        }

        if (deltaScore !== 0) {
          setScore((s) => Math.max(0, s + deltaScore));
        }
        return updated;
      });
    }, 90);

    const spawnInterval = window.setInterval(() => {
      const lane = Math.floor(Math.random() * 3);
      const kind: 'signal' | 'static' = Math.random() < 0.78 ? 'signal' : 'static';
      setDrops((prev) => [
        ...prev.slice(-10),
        { id: nextDropId.current++, lane, y: 0, kind },
      ]);
    }, 520);

    const countdownInterval = window.setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          setGameRunning(false);
          setGameEnded(true);
          return 0;
        }
        return t - 1;
      });
    }, 1000);

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        setPlayerLane((l) => Math.max(0, l - 1));
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        setPlayerLane((l) => Math.min(2, l + 1));
      }
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      window.clearInterval(tickInterval);
      window.clearInterval(spawnInterval);
      window.clearInterval(countdownInterval);
      window.removeEventListener('keydown', handleKey);
    };
  }, [gameRunning, onCollectSound]);

  const handleStartGame = () => {
    setScore(0);
    setTimeLeft(20);
    setDrops([]);
    setPlayerLane(1);
    setGameEnded(false);
    setGameRunning(true);
  };

  const handleOpenCarta = async (carta: CartaItem) => {
    onRedeemSound?.();
    setActiveCarta(carta);
    setOpenedCartas((prev) => ({ ...prev, [carta.codigo]: true }));
    await onLogAction('ABERTURA_CARTA', `Abriu ${carta.codigo}: ${carta.titulo}`);
  };

  const handleSwitchAdjacentCarta = async (delta: -1 | 1) => {
    if (!activeCarta) return;
    const idx = CARTAS_ABRA_QUANDO.findIndex((c) => c.codigo === activeCarta.codigo);
    if (idx === -1) return;
    const nextIdx = (idx + delta + CARTAS_ABRA_QUANDO.length) % CARTAS_ABRA_QUANDO.length;
    const nextCarta = CARTAS_ABRA_QUANDO[nextIdx];
    onClickSound?.();
    setActiveCarta(nextCarta);
    setOpenedCartas((prev) => ({ ...prev, [nextCarta.codigo]: true }));
    await onLogAction('ABERTURA_CARTA', `Abriu ${nextCarta.codigo}: ${nextCarta.titulo}`);
  };

  const handleQuickReaction = async (label: string, detalhe: string) => {
    setLastReaction(label);
    await onLogAction('reacao rapida', `${label}: ${detalhe}`);
  };

  const handleSelectHumor = (id: string) => {
    setSelectedHumorId(id);
  };

  const activeHumor = HUMORES_SCANNER.find((h) => h.id === selectedHumorId) ?? HUMORES_SCANNER[0];
  const filteredMemories =
    memoryFilter === 'Todas'
      ? MURAL_MEMORIAS
      : MURAL_MEMORIAS.filter((m) => m.categoria === memoryFilter);
  const currentAdventure = ENZO_ADVENTURE_NODES[adventureNodeId] ?? ENZO_ADVENTURE_NODES.start;
  const brasiliaNow = getBrasiliaDateParts();

  return (
    <div id="sec-extras" className="scroll-mt-20 space-y-8">
      {/* Cartas Abra Quando... (CARTA_01 a CARTA_09) */}
      <section aria-labelledby="heading-cartas" className="bia-card rounded-3xl p-5 sm:p-9 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-fuchsia-200/15">
          <div>
            <p className="text-xs font-medium tracking-wide text-rose-200">
              Cartas fechadas à mão para você
            </p>
            <h2
              id="heading-cartas"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-white mt-1"
            >
              Cartas &ldquo;Abra Quando...&rdquo;
            </h2>
            <p className="text-xs sm:text-sm text-indigo-200/80 mt-1">
              Toque em qualquer envelope para romper o lacre e abrir a carta em 3D
            </p>
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-[#111530] border border-fuchsia-300/25 font-mono text-xs text-fuchsia-200 tabular-nums">
            {Object.keys(openedCartas).length}/{CARTAS_ABRA_QUANDO.length} abertas hoje
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {CARTAS_ABRA_QUANDO.map((carta) => {
            const read = Boolean(openedCartas[carta.codigo]);
            return (
              <button
                key={carta.codigo}
                type="button"
                onClick={() => handleOpenCarta(carta)}
                className={`group relative overflow-hidden min-h-[168px] p-5 rounded-2xl border text-left flex flex-col justify-between gap-3 transition-all duration-200 hover:-translate-y-1 cursor-pointer ${
                  read
                    ? 'bg-gradient-to-br from-[#19284c] via-[#171d43] to-[#121636] border-cyan-400/50 hover:border-cyan-300 shadow-[0_14px_30px_-16px_rgba(34,211,238,0.4)]'
                    : 'bg-gradient-to-br from-[#1d1847] via-[#15183d] to-[#111534] border-fuchsia-300/25 hover:border-fuchsia-300/65 shadow-[0_14px_30px_-18px_rgba(217,70,239,0.35)]'
                }`}
              >
                {/* Decorative envelope V-flap seam */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 inset-x-0 h-12 opacity-60"
                  style={{
                    background:
                      'linear-gradient(158deg, rgba(217,70,239,0.22) 0%, transparent 50%), linear-gradient(202deg, rgba(34,211,238,0.18) 0%, transparent 50%)',
                    clipPath: 'polygon(0 0, 100% 0, 50% 100%)',
                  }}
                />

                <div className="relative flex items-center justify-between w-full font-mono text-[11px]">
                  <span className="text-cyan-200">{carta.codigo}</span>
                  <span className="w-9 h-9 rounded-full bg-gradient-to-br from-fuchsia-500/35 to-violet-600/35 border border-fuchsia-300/45 flex items-center justify-center group-hover:scale-110 transition-transform shadow-[0_0_16px_-4px_rgba(217,70,239,0.65)]">
                    <MailOpen className="w-4 h-4 text-fuchsia-100" aria-hidden="true" />
                  </span>
                </div>

                <div className="space-y-1.5 pt-2 relative">
                  <p className="font-editorial text-base font-semibold text-white leading-snug">
                    {carta.titulo}
                  </p>
                  <p className="font-editorial italic text-xs text-indigo-200/75">
                    {carta.contexto}
                  </p>
                </div>

                <span className="font-mono text-[10px] tracking-wider text-fuchsia-300 group-hover:text-cyan-200 transition-colors">
                  {read ? 'REABRIR CARTA 3D →' : 'ROMPER LACRE 3D →'}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Reações Rápidas */}
      <section aria-labelledby="heading-reacoes" className="bia-card rounded-3xl p-5 sm:p-9 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-fuchsia-200/15">
          <div>
            <p className="text-xs font-medium tracking-wide text-cyan-200 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Gestos rápidos</span>
            </p>
            <h2
              id="heading-reacoes"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-white mt-1"
            >
              Pulsos Instantâneos de Carinho
            </h2>
          </div>
          {lastReaction && (
            <span className="font-mono text-xs text-cyan-200">
              Último envio: {lastReaction}
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          {REACOES_RAPIDAS.map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => handleQuickReaction(r.label, r.detalhe)}
              className="bia-btn-secondary min-h-[50px] px-4 py-2.5 rounded-xl text-sm font-semibold text-indigo-50 hover:border-fuchsia-400/55 cursor-pointer"
            >
              {r.label}
            </button>
          ))}
        </div>

        <p className="font-mono text-xs text-indigo-200/75">
          {lastReaction
            ? `Pulso "${lastReaction}" enviado com horário de Brasília.`
            : 'Toque em qualquer reação para enviar um sinal rápido ao Enzo.'}
        </p>
      </section>

      {/* Scanner de Humor */}
      <section aria-labelledby="heading-scanner" className="bia-card rounded-3xl p-5 sm:p-9 space-y-5">
        <div className="pb-4 border-b border-fuchsia-200/15">
          <p className="text-xs font-medium tracking-wide text-fuchsia-200 flex items-center gap-1.5">
            <Smile className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Cuidado para cada fase do dia</span>
          </p>
          <h2
            id="heading-scanner"
            className="font-editorial text-2xl sm:text-3xl font-semibold text-white mt-1"
          >
            Como você está se sentindo agora?
          </h2>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {HUMORES_SCANNER.map((h) => {
            const active = h.id === selectedHumorId;
            return (
              <button
                key={h.id}
                type="button"
                onClick={() => handleSelectHumor(h.id)}
                className={`min-h-[44px] px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold cursor-pointer ${
                  active ? 'bia-btn-primary text-white' : 'bia-btn-secondary text-indigo-100'
                }`}
              >
                {h.estado}
              </button>
            );
          })}
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeHumor.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="bia-surface-inner rounded-2xl p-5 space-y-2 border border-fuchsia-300/20"
          >
            <p className="font-mono text-xs text-cyan-300">{activeHumor.leitura}</p>
            <p className="font-editorial text-base sm:text-lg text-white leading-relaxed">
              {activeHumor.prescricao}
            </p>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Mural de Memórias */}
      <section aria-labelledby="heading-mural" className="bia-card rounded-3xl p-5 sm:p-9 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-fuchsia-200/15">
          <div>
            <p className="text-xs font-medium tracking-wide text-amber-200/90 flex items-center gap-1.5">
              <ImageIcon className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Pequenas lembranças</span>
            </p>
            <h2
              id="heading-mural"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-white mt-1"
            >
              Mural de Memórias
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(['Todas', 'Momentos', 'Viagens & Planos', 'Detalhes'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setMemoryFilter(cat)}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                  memoryFilter === cat
                    ? 'bia-btn-primary text-white'
                    : 'bia-btn-secondary text-indigo-100'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredMemories.map((mem) => (
            <article
              key={mem.id}
              className="bia-surface-inner rounded-2xl p-5 space-y-2 hover:border-fuchsia-400/40 transition-colors"
            >
              <div className="flex items-center justify-between font-mono text-[11px] text-indigo-200/75">
                <span className="text-cyan-300">{mem.categoria}</span>
                <span>{mem.dataRef}</span>
              </div>
              <h3 className="font-editorial text-lg font-semibold text-white">{mem.titulo}</h3>
              <p className="font-editorial text-sm sm:text-base text-indigo-100/85 leading-relaxed">
                {mem.nota}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* SINTONIA_RUN.EXE */}
      <section aria-labelledby="heading-sintonia-run" className="bia-card rounded-3xl p-5 sm:p-9 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-fuchsia-200/15">
          <div>
            <p className="font-mono text-xs tracking-wider text-cyan-200 flex items-center gap-2">
              <Gamepad2 className="w-4 h-4" aria-hidden="true" />
              <span>SINTONIA_RUN.EXE</span>
            </p>
            <h2
              id="heading-sintonia-run"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-white mt-1"
            >
              Coleta de Sinais do Coração
            </h2>
          </div>
          <div className="font-mono text-xs sm:text-sm text-indigo-100 tabular-nums space-x-4">
            <span>PONTOS: {score}</span>
            <span className="text-fuchsia-300">TEMPO: {timeLeft}s</span>
          </div>
        </div>

        <div
          data-testid="sintonia-arena"
          className="relative h-64 rounded-2xl bg-[#0b1029] border border-indigo-300/25 overflow-hidden grid grid-cols-3"
        >
          {LANES.map((laneIdx) => (
            <div
              key={laneIdx}
              className="relative border-r last:border-r-0 border-indigo-300/10 h-full"
            />
          ))}

          {drops.map((drop) => (
            <div
              key={drop.id}
              style={{
                left: `${drop.lane * 33.333 + 16.666}%`,
                transform: `translate3d(-50%, ${drop.y * 2.2}px, 0)`,
              }}
              className={`absolute top-2 w-8 h-8 rounded-lg flex items-center justify-center font-mono text-xs font-bold transition-transform duration-75 ${
                drop.kind === 'signal'
                  ? 'bg-cyan-500/25 border border-cyan-400 text-cyan-100'
                  : 'bg-rose-500/25 border border-rose-400 text-rose-100'
              }`}
            >
              {drop.kind === 'signal' ? '♥' : '×'}
            </div>
          ))}

          <div
            style={{
              left: `${playerLane * 33.333 + 16.666}%`,
              transform: 'translate3d(-50%, 0, 0)',
            }}
            className="absolute bottom-3 w-16 h-8 rounded-xl bia-btn-primary flex items-center justify-center font-mono text-[11px] font-bold text-white transition-all duration-100"
          >
            BIA
          </div>

          {!gameRunning && (
            <div className="absolute inset-0 bg-[#0b1029]/92 flex flex-col items-center justify-center p-4 text-center space-y-3">
              <p className="font-editorial text-base sm:text-lg text-indigo-50 max-w-md">
                {gameEnded
                  ? `Fim de rodada! Você coletou ${score} pontos de sintonia.`
                  : 'Colete sinais ♥ e desvie de ruídos × usando as setas ou os botões abaixo.'}
              </p>
              <button
                type="button"
                onClick={handleStartGame}
                className="bia-btn-primary min-h-[46px] px-5 py-2.5 rounded-xl text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
              >
                <Play className="w-4 h-4" aria-hidden="true" />
                <span>{gameEnded ? 'Jogar novamente' : 'Iniciar SINTONIA_RUN.EXE'}</span>
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setPlayerLane((l) => Math.max(0, l - 1))}
            aria-label="Mover receptor para a esquerda"
            className="bia-btn-secondary min-h-[48px] rounded-xl text-sm font-semibold text-indigo-100 inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4 text-cyan-300" aria-hidden="true" />
            <span>Esquerda</span>
          </button>
          <button
            type="button"
            onClick={() => setPlayerLane((l) => Math.min(2, l + 1))}
            aria-label="Mover receptor para a direita"
            className="bia-btn-secondary min-h-[48px] rounded-xl text-sm font-semibold text-indigo-100 inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Direita</span>
            <ChevronRight className="w-4 h-4 text-cyan-300" aria-hidden="true" />
          </button>
        </div>
      </section>

      {/* Prévia ENZO_ADVENTURE.EXE */}
      <section aria-labelledby="heading-adventure" className="bia-card rounded-3xl p-5 sm:p-9 space-y-5">
        <div className="pb-4 border-b border-fuchsia-200/15">
          <p className="font-mono text-xs tracking-wider text-fuchsia-200 flex items-center gap-2">
            <Terminal className="w-4 h-4" aria-hidden="true" />
            <span>ENZO_ADVENTURE.EXE</span>
          </p>
          <h2
            id="heading-adventure"
            className="font-editorial text-2xl sm:text-3xl font-semibold text-white mt-1"
          >
            Aventura Interativa de Bolso
          </h2>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentAdventure.id}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24 }}
            className="bia-surface-inner rounded-2xl border border-fuchsia-300/25 p-5 sm:p-6 space-y-5"
          >
            <div className="space-y-2.5">
              <p className="font-mono text-xs text-cyan-300">{currentAdventure.cena}</p>
              <p className="font-editorial text-base sm:text-lg text-white leading-relaxed">
                {currentAdventure.narrativa}
              </p>
            </div>

            <div className="space-y-2.5 pt-2">
              {currentAdventure.escolhas.map((choice) => (
                <button
                  key={choice.label}
                  type="button"
                  onClick={() => {
                    setAdventureNodeId(choice.nextId);
                    if (choice.nextId.startsWith('final')) {
                      onLogAction('aventura interativa', `Alcançou final da aventura: ${choice.nextId}`);
                    }
                  }}
                  className="bia-btn-secondary w-full min-h-[48px] px-4 py-3 rounded-xl text-left text-xs sm:text-sm font-medium text-indigo-50 hover:border-fuchsia-400/55 cursor-pointer"
                >
                  &gt; {choice.label}
                </button>
              ))}
            </div>
          </motion.div>
        </AnimatePresence>
      </section>

      {/* Genuine 3D Envelope Opening + Ivory Stationery Letter Stage (Portaled to document.body above TopBar) */}
      {typeof document !== 'undefined' &&
        createPortal(
          <AnimatePresence>
            {activeCarta && (
              <motion.div
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-carta-title"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.16 }}
                className="fixed inset-0 z-50 bg-[#050818]/95 flex items-start sm:items-center justify-center p-3 sm:p-5 overflow-y-auto overflow-x-hidden"
              >
            <div className="w-full max-w-xl sm:my-auto space-y-4 sm:space-y-6 py-2 sm:py-4">
              {/* Top Stage Controls */}
              <div className="flex flex-wrap items-center justify-between gap-2.5 px-1 sm:px-2 relative z-40">
                <div className="flex items-center gap-2 font-mono text-[11px] sm:text-xs text-cyan-200 min-w-0">
                  <Sparkles className="w-3.5 h-3.5 text-fuchsia-300 shrink-0" aria-hidden="true" />
                  <span className="truncate">
                    {activeCarta.codigo} · {activeCarta.contexto}
                  </span>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={triggerOpenSequence}
                    aria-label="Reproduzir abertura 3D"
                    title="Reproduzir abertura 3D"
                    className="bia-btn-secondary min-h-[38px] px-2.5 sm:px-3 rounded-xl text-indigo-100 text-xs font-mono inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
                    <span>Reabrir 3D</span>
                  </button>
                  <button
                    type="button"
                    aria-label="Fechar carta"
                    onClick={handleCloseCarta}
                    className="bia-btn-secondary min-h-[38px] min-w-[38px] rounded-xl text-indigo-100 flex items-center justify-center cursor-pointer"
                  >
                    <X className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* 3D Envelope + Sliding Stationery Paper */}
              <div className="bia-envelope-perspective pt-16 sm:pt-24">
                <div className="relative bia-preserve-3d rounded-2xl sm:rounded-3xl bg-gradient-to-b from-[#23194d] via-[#191742] to-[#121638] border border-fuchsia-300/40 shadow-[0_32px_70px_-16px_rgba(0,0,0,0.92),0_0_54px_-16px_rgba(217,70,239,0.5)]">
                  {/* Velvet Inner Pocket Lining visible when flap opens */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-20 sm:h-28 rounded-t-2xl sm:rounded-t-3xl bg-gradient-to-b from-[#3d216f] via-[#281a52] to-transparent pointer-events-none"
                  />

                  {/* 3D Hinged Top Triangular Flap */}
                  <div
                    data-open={flapOpen ? 'true' : 'false'}
                    aria-hidden="true"
                    className="bia-envelope-flap pointer-events-none absolute -top-px inset-x-0 h-20 sm:h-28 z-30"
                  >
                    <div
                      className="w-full h-full bg-gradient-to-b from-[#34226e] via-[#261c56] to-[#1b1846] border-t border-x border-fuchsia-300/50 rounded-t-2xl sm:rounded-t-3xl shadow-inner"
                      style={{ clipPath: 'polygon(0 0, 50% 96%, 100% 0)' }}
                    />
                  </div>

                  {/* Sculpted Rose-Magenta Wax Heart Seal on Flap Tip */}
                  <div
                    data-open={flapOpen ? 'true' : 'false'}
                    aria-hidden="true"
                    className="bia-envelope-seal pointer-events-none absolute top-[54px] sm:top-[82px] left-1/2 -translate-x-1/2 z-40 w-11 h-11 sm:w-14 sm:h-14 rounded-full bg-gradient-to-br from-fuchsia-500 via-rose-500 to-violet-600 border-2 border-rose-200/70 flex items-center justify-center shadow-[0_10px_28px_rgba(236,72,153,0.7)]"
                  >
                    <Heart className="w-5 h-5 sm:w-6 sm:h-6 text-white fill-white/85" />
                  </div>

                  {/* Extracted Warm Ivory-Rose Stationery Letter Sheet */}
                  <div className="relative z-20 px-2.5 sm:px-6 pt-3.5 sm:pt-5 pb-2.5 sm:pb-3">
                    <div
                      data-extracted={letterExtracted ? 'true' : 'false'}
                      className="bia-letter-sheet rounded-xl sm:rounded-2xl bg-gradient-to-b from-[#fdf8f5] via-[#faf1eb] to-[#f4e5db] border border-[#e3c3b4] text-[#22173a] p-1.5 sm:p-3 shadow-[0_26px_55px_-16px_rgba(4,6,22,0.9)]"
                    >
                      <div className="rounded-lg sm:rounded-xl border border-[#d6b2a3]/85 p-4 sm:p-7 space-y-4 sm:space-y-5">
                        <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 sm:pb-3 border-b border-[#dfbfb0]">
                          <span className="font-mono text-[10px] sm:text-[11px] font-semibold tracking-wider text-[#8a3b68]">
                            {activeCarta.codigo} · PARA BEATRIZ
                          </span>
                          <span className="font-mono text-[10px] sm:text-[11px] text-[#6d556f] tabular-nums">
                            {brasiliaNow.displayDateTime} BRT
                          </span>
                        </div>

                        <h3
                          id="modal-carta-title"
                          className="font-editorial text-xl sm:text-3xl font-semibold text-[#1e1236] leading-tight"
                        >
                          {activeCarta.titulo}
                        </h3>

                        <p className="font-editorial text-[15.5px] sm:text-lg text-[#2c1d47] leading-[1.82] whitespace-pre-line break-words">
                          {activeCarta.conteudo}
                        </p>

                        <div className="pt-4 border-t border-[#dfbfb0] flex flex-col gap-4">
                          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <p className="font-editorial italic text-lg sm:text-xl font-semibold text-[#6b1d57]">
                              {activeCarta.assinatura}
                            </p>

                            <button
                              type="button"
                              onClick={handleCloseCarta}
                              className="bia-btn-primary w-full sm:w-auto min-h-[46px] px-5 py-2.5 rounded-xl text-white text-xs sm:text-sm font-semibold cursor-pointer shrink-0"
                            >
                              Dobrar e guardar carta
                            </button>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#e8cdc0]">
                            <button
                              type="button"
                              onClick={() => handleSwitchAdjacentCarta(-1)}
                              className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#d6b2a3] text-[#4b2a55] hover:bg-[#efe0d6] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                              <span>Carta anterior</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => handleSwitchAdjacentCarta(1)}
                              className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[#d6b2a3] text-[#4b2a55] hover:bg-[#efe0d6] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                            >
                              <span>Próxima carta</span>
                              <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Envelope Front Pocket Lip cradling the bottom of the Letter */}
                  <div className="relative z-30 rounded-b-2xl sm:rounded-b-3xl bg-gradient-to-r from-[#241a4f] via-[#2c1d59] to-[#1a224d] border-t border-fuchsia-300/35 px-4 sm:px-6 py-3.5 sm:py-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono text-[10px] sm:text-[11px] tracking-wider text-indigo-100/85">
                      DESTINATÁRIA: <strong className="text-fuchsia-200">BEATRIZ</strong>
                    </span>
                    <span className="font-mono text-[10px] sm:text-[11px] text-cyan-200/90">
                      {letterExtracted
                        ? 'ENVELOPE ABERTO · LEITURA ATIVA'
                        : isClosingCarta
                          ? 'DOBRANDO CARTA...'
                          : 'ROMPENDO LACRE 3D...'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
            )}
          </AnimatePresence>,
          document.body
        )}
    </div>
  );
};
