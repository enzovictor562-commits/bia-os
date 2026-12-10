import React, { useEffect, useState } from 'react';
import { Lock, ArrowRight, Clock, Heart } from 'lucide-react';
import { motion } from 'motion/react';
import { getBrasiliaDateParts } from '../utils/brasiliaTime';

interface AuthTerminalProps {
  onUnlock: (nomeDigitado: string) => Promise<void>;
  isSubmitting: boolean;
  authError: string | null;
}

export const AuthTerminal: React.FC<AuthTerminalProps> = ({
  onUnlock,
  isSubmitting,
  authError,
}) => {
  const [nome, setNome] = useState('');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [brasiliaNow, setBrasiliaNow] = useState(() => getBrasiliaDateParts());

  useEffect(() => {
    const timer = window.setInterval(() => {
      setBrasiliaNow(getBrasiliaDateParts());
    }, 1000);
    return () => window.clearInterval(timer);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = nome.trim();
    if (!cleaned) {
      setValidationError('Escreva seu nome para abrir o seu cantinho.');
      return;
    }
    if (cleaned.length < 2) {
      setValidationError('Use pelo menos 2 letrinhas para registrar a entrada.');
      return;
    }
    setValidationError(null);
    await onUnlock(cleaned);
  };

  return (
    <main className="min-h-screen bia-terminal-grid flex items-center justify-center px-4 py-8 sm:py-12">
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.985 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="w-full max-w-xl"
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
                  AUTH_TERMINAL
                </p>
                <p className="text-xs text-indigo-200/75">
                  Porta privada · entrada sempre nova
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#10142d] border border-indigo-300/20 font-mono text-xs text-cyan-200 tabular-nums">
              <Clock className="w-3.5 h-3.5 text-fuchsia-300 shrink-0" aria-hidden="true" />
              <span>{brasiliaNow.timeText} BRT</span>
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
                Aqui moram nossas cartas, memórias, promessas e os detalhes de cada dia. Como cada visita é única, diga quem chegou para abrir a porta.
              </p>
            </div>

            {/* Warm Crafted Note */}
            <div className="bia-surface-inner rounded-2xl p-4 sm:p-5 space-y-2 text-xs sm:text-sm text-indigo-100/85">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-indigo-300/15 font-mono text-[11px] text-indigo-200/75">
                <span>Hoje em Brasília</span>
                <span className="text-cyan-200 tabular-nums">{brasiliaNow.brShortDateTime}</span>
              </div>
              <p className="leading-relaxed">
                Nenhuma sessão fica salva no navegador, toda vez que você volta, o acesso começa limpinho e registra a sua chegada.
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
                <div className="relative">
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
                    className="w-full min-h-[50px] pl-11 pr-4 py-3 rounded-2xl bg-[#0e122b] border border-indigo-300/25 text-sm sm:text-base text-white placeholder:text-indigo-200/45 focus:outline-none focus:border-fuchsia-300 focus:ring-2 focus:ring-fuchsia-400/20 transition-all"
                  />
                </div>
                {(validationError || authError) && (
                  <p role="alert" className="text-xs text-rose-300 font-medium">
                    {validationError || authError}
                  </p>
                )}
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
