import React, { useEffect, useState } from 'react';
import { Lock, ArrowRight, Clock, Heart, Volume2, VolumeX } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { getBrasiliaDateParts } from '../utils/brasiliaTime';
import { validateBeatrizAccess } from '../utils/authValidation';
import { playTactileSfx } from '../utils/soundEffects';

interface AuthTerminalProps {
  onUnlock: (nomeDigitado: string) => Promise<void>;
  isSubmitting: boolean;
  authError: string | null;
  soundEnabled: boolean;
  onToggleSound: () => void;
}

export const AuthTerminal: React.FC<AuthTerminalProps> = ({
  onUnlock,
  isSubmitting,
  authError,
  soundEnabled,
  onToggleSound,
}) => {
  const [nome, setNome] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [shakeCount, setShakeCount] = useState(0);
  const [brasiliaNow, setBrasiliaNow] = useState(() => getBrasiliaDateParts());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setBrasiliaNow(getBrasiliaDateParts());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateBeatrizAccess(nome);

    if (!check.valid) {
      setValidationError(check.message);
      setShakeCount((c) => c + 1);
      playTactileSfx(soundEnabled, 'denied');
      return;
    }

    setValidationError(null);
    await onUnlock(nome.trim());
  };

  const activeError = validationError || authError;

  return (
    <main className="relative min-h-screen bg-[#0b0d1b] flex items-center justify-center px-4 py-8 sm:py-12 overflow-hidden">
      {/* Subtle Ambient Light Orbs (Compositor-only transform + opacity, zero CSS blur filter) */}
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 bia-terminal-grid overflow-hidden">
        <div
          className="bia-ambient-drift absolute -top-24 -left-16 w-80 h-80 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(192,38,211,0.16) 0%, transparent 70%)',
          }}
        />
        <div
          className="bia-ambient-drift-reverse absolute -bottom-24 -right-12 w-96 h-96 rounded-full"
          style={{
            background: 'radial-gradient(circle, rgba(245,158,11,0.12) 0%, transparent 70%)',
          }}
        />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: -14, scale: 0.98 }}
        transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
        className="relative z-10 w-full max-w-xl"
      >
        <section
          aria-labelledby="auth-terminal-title"
          className="bia-card rounded-3xl overflow-hidden"
        >
          {/* Top Intimate Doorway Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 px-5 sm:px-8 py-4 border-b border-fuchsia-200/15 bg-gradient-to-r from-[#171a38]/90 via-[#1d173d]/90 to-[#141c38]/90">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-fuchsia-500/25 to-violet-500/25 border border-fuchsia-300/35 flex items-center justify-center shrink-0">
                <Heart className="w-4 h-4 text-fuchsia-200 fill-fuchsia-300/30" aria-hidden="true" />
              </div>
              <div>
                <p className="font-mono text-[11px] font-semibold tracking-wider text-rose-100">
                  ACESSO RESERVADO
                </p>
                <p className="text-xs text-indigo-200/75">
                  Porta privada · entrada sempre nova
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  const next = !soundEnabled;
                  onToggleSound();
                  if (next) playTactileSfx(true, 'click');
                }}
                aria-label={soundEnabled ? 'Silenciar efeitos sonoros' : 'Ativar efeitos sonoros'}
                title={soundEnabled ? 'Efeitos sonoros ativos' : 'Efeitos sonoros mudos'}
                className="bia-btn-secondary min-h-[36px] min-w-[36px] px-2.5 rounded-xl text-indigo-100 flex items-center justify-center cursor-pointer"
              >
                {soundEnabled ? (
                  <Volume2 className="w-3.5 h-3.5 text-amber-200" aria-hidden="true" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-indigo-300/60" aria-hidden="true" />
                )}
              </button>

              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#10142d] border border-indigo-300/20 font-mono text-xs text-cyan-200 tabular-nums">
                <Clock className="w-3.5 h-3.5 text-fuchsia-300 shrink-0" aria-hidden="true" />
                <span>{brasiliaNow.timeText} BRT</span>
              </div>
            </div>
          </div>

          {/* Body */}
          <div className="p-6 sm:p-10 space-y-6">
            <div className="space-y-3">
              <p className="text-xs font-medium tracking-wide text-fuchsia-200/90">
                BiaOS v3.0 · Edição Beatriz
              </p>
              <h1
                id="auth-terminal-title"
                className="font-editorial bia-gradient-title text-3xl sm:text-5xl font-semibold tracking-tight text-balance pb-1"
              >
                Um cantinho feito só para nós
              </h1>
              <p className="font-editorial italic text-base sm:text-lg text-indigo-100/85 leading-relaxed">
                Aqui moram nossas cartas, músicas, memórias e os detalhes de cada dia. Como cada visita é única, confirme seu nome para abrir a porta.
              </p>
            </div>

            {/* Warm Crafted Note */}
            <div className="bia-surface-inner rounded-2xl p-4 sm:p-5 space-y-2 text-xs sm:text-sm text-indigo-100/85">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-indigo-300/15 font-mono text-[11px] text-indigo-200/75">
                <span>Hoje em Brasília</span>
                <span className="text-cyan-200 tabular-nums">{brasiliaNow.brShortDateTime}</span>
              </div>
              <p className="leading-relaxed">
                Nenhuma sessão fica salva no navegador. Toda vez que você volta, a entrada recomeça do zero com proteção exclusiva para o nosso espaço.
              </p>
            </div>

            {/* Identification Form */}
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div className="space-y-2">
                <label
                  htmlFor="auth-nome-input"
                  className="block text-xs font-semibold tracking-wide text-indigo-100"
                >
                  Seu nome para entrar
                </label>
                <motion.div
                  key={shakeCount}
                  animate={shakeCount > 0 ? { x: [0, -6, 6, -4, 4, 0] } : { x: 0 }}
                  transition={{ duration: 0.36, ease: [0.16, 1, 0.3, 1] }}
                  className="relative"
                >
                  <Lock
                    className="w-4 h-4 text-fuchsia-300/80 absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
                    aria-hidden="true"
                  />
                  <input
                    id="auth-nome-input"
                    type="text"
                    autoComplete="off"
                    autoFocus
                    value={nome}
                    onChange={(e) => {
                      setNome(e.target.value);
                      if (validationError) setValidationError(null);
                    }}
                    placeholder="Digite seu nome de acesso..."
                    className={`w-full min-h-[50px] pl-11 pr-4 py-3 rounded-2xl bg-[#0e122b] border text-sm sm:text-base text-white placeholder:text-indigo-200/45 focus:outline-none focus:ring-2 transition-all ${
                      activeError
                        ? 'border-rose-400/70 focus:border-rose-300 focus:ring-rose-400/20'
                        : 'border-indigo-300/25 focus:border-fuchsia-300 focus:ring-fuchsia-400/20'
                    }`}
                  />
                </motion.div>

                <AnimatePresence>
                  {activeError && (
                    <motion.p
                      key="auth-error-alert"
                      role="alert"
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -2 }}
                      transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                      className="text-xs sm:text-sm text-rose-200/95 bg-rose-950/45 border border-rose-400/30 rounded-xl px-3.5 py-2.5 leading-relaxed"
                    >
                      {activeError}
                    </motion.p>
                  )}
                </AnimatePresence>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="bia-btn-primary w-full min-h-[52px] px-5 py-3 rounded-2xl disabled:opacity-60 text-white text-sm sm:text-base font-semibold flex items-center justify-center gap-2.5 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-300"
              >
                <span>{isSubmitting ? 'Abrindo nosso cantinho...' : 'Entrar no BiaOS v3.0'}</span>
                <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
              </button>
            </form>
          </div>

          <div className="px-6 sm:px-8 py-3.5 border-t border-fuchsia-200/10 bg-[#0e1229]/85 flex flex-wrap items-center justify-between gap-2 text-[11px] text-indigo-200/70">
            <span>Horário oficial de Brasília (-03:00)</span>
            <span className="text-rose-200/85">Feito com carinho pelo Enzo</span>
          </div>
        </section>
      </motion.div>
    </main>
  );
};
