import React, { useState } from 'react';
import { HeartHandshake, MessageSquareHeart, Send, CheckCircle2, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { DESCULPAS_ABAS, DESCULPAS_REACOES } from '../data/biaContent';
import { getBrasiliaDateParts } from '../utils/brasiliaTime';

interface ApologyBlockProps {
  onLogAction: (acao: string, detalhe: string) => Promise<void>;
  onSendMessage: (titulo: string, mensagem: string) => Promise<boolean>;
}

export const ApologyBlock: React.FC<ApologyBlockProps> = ({
  onLogAction,
  onSendMessage,
}) => {
  const [activeTabId, setActiveTabId] = useState<string>(DESCULPAS_ABAS[0].id);
  const [selectedReactionId, setSelectedReactionId] = useState<string | null>(null);
  const [reactionTime, setReactionTime] = useState<string | null>(null);
  const [customNote, setCustomNote] = useState('');
  const [sendingNote, setSendingNote] = useState(false);
  const [noteSentAt, setNoteSentAt] = useState<string | null>(null);
  const [noteError, setNoteError] = useState<string | null>(null);

  const activeTab =
    DESCULPAS_ABAS.find((item) => item.id === activeTabId) ?? DESCULPAS_ABAS[0];
  const selectedReaction = DESCULPAS_REACOES.find((r) => r.id === selectedReactionId) ?? null;

  const handleSelectReaction = async (reactionId: string) => {
    const option = DESCULPAS_REACOES.find((r) => r.id === reactionId);
    if (!option) return;
    setSelectedReactionId(option.id);
    const now = getBrasiliaDateParts();
    setReactionTime(now.brShortDateTime);
    await onLogAction('REACAO_DESCULPAS', option.detalhe);
  };

  const handleSendCustomReply = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = customNote.trim();
    if (!cleaned) {
      setNoteError('Escreva algumas palavras para enviar sua resposta ao Enzo.');
      return;
    }
    setNoteError(null);
    setSendingNote(true);
    const ok = await onSendMessage('Resposta às desculpas', cleaned);
    setSendingNote(false);
    if (ok) {
      setCustomNote('');
      setNoteSentAt(getBrasiliaDateParts().brShortDateTime);
    }
  };

  return (
    <motion.section
      id="sec-desculpas"
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      aria-labelledby="heading-desculpas"
      className="bia-card rounded-3xl p-5 sm:p-9 space-y-6 border border-rose-300/35"
    >
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-fuchsia-200/15">
        <div className="space-y-1.5">
          <p className="text-xs font-medium tracking-wide text-rose-200 flex items-center gap-2">
            <HeartHandshake className="w-4 h-4 text-rose-300 shrink-0" aria-hidden="true" />
            <span>Pedido sincero do Enzo</span>
          </p>
          <h2
            id="heading-desculpas"
            className="font-editorial text-2xl sm:text-3xl font-semibold text-white leading-tight"
          >
            Desculpas pelo site ter caído hoje
          </h2>
        </div>

        <span className="font-mono text-xs text-amber-200/90 shrink-0">
          Estabilidade restaurada
        </span>
      </div>

      {/* Interactive Tabs */}
      <div
        role="tablist"
        aria-label="Partes do pedido de desculpas"
        className="grid grid-cols-1 sm:grid-cols-3 gap-2.5"
      >
        {DESCULPAS_ABAS.map((tab) => {
          const active = tab.id === activeTab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTabId(tab.id)}
              className={`min-h-[52px] px-4 py-2.5 rounded-2xl text-left transition-all cursor-pointer border ${
                active
                  ? 'bia-btn-primary text-white border-fuchsia-200/35'
                  : 'bia-btn-secondary text-indigo-100 hover:border-rose-300/40'
              }`}
            >
              <span className="block text-sm font-semibold leading-snug">{tab.titulo}</span>
              <span
                className={`block text-[11px] mt-0.5 ${
                  active ? 'text-rose-100/90' : 'text-indigo-200/70'
                }`}
              >
                {tab.subtitulo}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Message Stage */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab.id}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.22 }}
          className="bia-surface-inner rounded-2xl p-5 sm:p-6 border border-rose-300/20 space-y-2.5"
        >
          <div className="flex items-center gap-2 font-mono text-[11px] text-rose-200/90">
            <Sparkles className="w-3.5 h-3.5 text-amber-200 shrink-0" aria-hidden="true" />
            <span>{activeTab.titulo.toUpperCase()}</span>
          </div>
          <p className="font-editorial text-base sm:text-lg text-indigo-50/95 leading-relaxed">
            {activeTab.mensagem}
          </p>
        </motion.div>
      </AnimatePresence>

      {/* Interactive Reactions */}
      <div className="space-y-3">
        <p className="text-xs sm:text-sm font-medium text-indigo-100/90">
          Qual é a sua sentença oficial sobre esse susto de hoje?
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {DESCULPAS_REACOES.map((option) => {
            const isSelected = selectedReactionId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => handleSelectReaction(option.id)}
                className={`min-h-[48px] px-4 py-3 rounded-xl text-sm font-semibold flex items-center justify-center gap-2 text-center cursor-pointer ${
                  isSelected
                    ? 'bg-gradient-to-r from-cyan-600/35 to-fuchsia-600/35 border border-cyan-300/60 text-white shadow-[0_10px_24px_-12px_rgba(34,211,238,0.45)]'
                    : 'bia-btn-secondary text-indigo-100 hover:border-fuchsia-300/45'
                }`}
              >
                {isSelected && (
                  <CheckCircle2 className="w-4 h-4 text-cyan-300 shrink-0" aria-hidden="true" />
                )}
                <span>{option.label}</span>
              </button>
            );
          })}
        </div>

        <AnimatePresence>
          {selectedReaction && (
            <motion.div
              key={selectedReaction.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="rounded-2xl bg-gradient-to-r from-[#17234a] to-[#261a4b] border border-cyan-300/35 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
            >
              <p className="font-editorial text-sm sm:text-base text-cyan-100">
                {selectedReaction.respostaEnzo}
              </p>
              {reactionTime && (
                <span className="font-mono text-[11px] text-cyan-200/80 tabular-nums shrink-0">
                  Salvo em {reactionTime}
                </span>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Optional Custom Reply saved to MensagensBeatriz */}
      <form
        onSubmit={handleSendCustomReply}
        className="pt-4 border-t border-indigo-300/15 space-y-2.5"
        noValidate
      >
        <label
          htmlFor="apology-custom-reply"
          className="flex items-center gap-2 text-xs font-semibold text-indigo-100"
        >
          <MessageSquareHeart className="w-3.5 h-3.5 text-fuchsia-300 shrink-0" aria-hidden="true" />
          <span>Quer escrever uma bronca carinhosa ou recado rápido?</span>
        </label>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            id="apology-custom-reply"
            type="text"
            value={customNote}
            onChange={(e) => {
              setCustomNote(e.target.value);
              if (noteError) setNoteError(null);
            }}
            placeholder="Escreva aqui o que você quiser dizer para o Enzo..."
            className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl bg-[#0e122b] border border-indigo-300/25 text-sm text-white placeholder:text-indigo-200/45 focus:outline-none focus:border-fuchsia-300"
          />
          <button
            type="submit"
            disabled={sendingNote}
            className="bia-btn-primary min-h-[46px] px-5 py-2.5 rounded-xl disabled:opacity-60 text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>{sendingNote ? 'Enviando...' : 'Enviar resposta'}</span>
          </button>
        </div>
        {noteError && (
          <p role="alert" className="text-xs text-rose-300">
            {noteError}
          </p>
        )}
        {noteSentAt && (
          <p className="font-mono text-xs text-cyan-200 tabular-nums">
            Recado guardado no sistema em {noteSentAt}.
          </p>
        )}
      </form>
    </motion.section>
  );
};
