import React, { useState } from 'react';
import { Flame, Send, Radio, Sparkles, Gift, HelpCircle, RefreshCw, Activity } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { MensagemBeatrizRow, OfensivaFoguinhoRow } from '../services/supabaseClient';
import {
  PERGUNTAS_DO_DIA,
  PERGUNTAS_SINTONIA,
  TRANSMISSOES_DO_DIA,
  VALES_MIMO_DIARIOS,
} from '../data/biaContent';
import {
  computeStreakState,
  formatBrasiliaDateBr,
  formatBrasiliaTimestamp,
  getBrasiliaDateParts,
  getDailyBeatrizMetrics,
  getDeterministicDailyIndex,
} from '../utils/brasiliaTime';

interface DiaryAndDailyProps {
  userName: string;
  ofensiva: OfensivaFoguinhoRow | null;
  loadingOfensiva: boolean;
  onLightFlame: () => Promise<void>;
  lightingFlame: boolean;
  mensagens: MensagemBeatrizRow[];
  loadingMensagens: boolean;
  onSendMessage: (titulo: string, mensagem: string) => Promise<boolean>;
  onLogAction: (acao: string, detalhe: string) => Promise<void>;
  onRedeemSound?: () => void;
  compactMode: boolean;
}

export const DiaryAndDaily: React.FC<DiaryAndDailyProps> = ({
  userName,
  ofensiva,
  loadingOfensiva,
  onLightFlame,
  lightingFlame,
  mensagens,
  loadingMensagens,
  onSendMessage,
  onLogAction,
  onRedeemSound,
  compactMode,
}) => {
  const brasilia = getBrasiliaDateParts();
  const streak = computeStreakState(
    ofensiva?.dias_seguidos,
    ofensiva?.ultimo_dia_brasilia,
    brasilia.isoDate
  );

  // ESCREVE_PRA_MIM.TXT
  const [msgTitle, setMsgTitle] = useState('');
  const [msgBody, setMsgBody] = useState('');
  const [msgError, setMsgError] = useState<string | null>(null);
  const [sendingMsg, setSendingMsg] = useState(false);
  const [msgSavedNotice, setMsgSavedNotice] = useState<string | null>(null);

  // Medidor de sintonia
  const [sintoniaIndex, setSintoniaIndex] = useState(0);
  const [sintoniaPercent, setSintoniaPercent] = useState(98);

  // 08 / Vale-mimo diário
  const dailyValeIndex = getDeterministicDailyIndex(brasilia.isoDate, VALES_MIMO_DIARIOS.length);
  const [valeMimoRevealed, setValeMimoRevealed] = useState(false);

  // 09 / Pergunta do dia
  const dailyQuestionIndex = getDeterministicDailyIndex(brasilia.isoDate, PERGUNTAS_DO_DIA.length);
  const dailyQuestion = PERGUNTAS_DO_DIA[dailyQuestionIndex];
  const [dailyAnswer, setDailyAnswer] = useState('');
  const [dailyAnswerError, setDailyAnswerError] = useState<string | null>(null);
  const [dailyAnswerSent, setDailyAnswerSent] = useState(false);

  const dailySnapshot = getDailyBeatrizMetrics(
    brasilia.isoDate,
    12,
    TRANSMISSOES_DO_DIA.length
  );
  const transmissionText = TRANSMISSOES_DO_DIA[dailySnapshot.dailyTransmissionIndex];

  const handleSaveDiary = async (e: React.FormEvent) => {
    e.preventDefault();
    const body = msgBody.trim();
    if (!body) {
      setMsgError('Escreva sua mensagem antes de enviar.');
      return;
    }
    setMsgError(null);
    setSendingMsg(true);
    const title = msgTitle.trim() || 'ESCREVE_PRA_MIM.TXT';
    const ok = await onSendMessage(title, body);
    setSendingMsg(false);
    if (ok) {
      setMsgTitle('');
      setMsgBody('');
      setMsgSavedNotice(`Mensagem salva às ${getBrasiliaDateParts().timeText} BRT`);
    }
  };

  const handleDrawSintonia = () => {
    const nextIdx =
      (sintoniaIndex + 1 + Math.floor(Math.random() * (PERGUNTAS_SINTONIA.length - 1))) %
      PERGUNTAS_SINTONIA.length;
    setSintoniaIndex(nextIdx);
    const nextPct = Math.min(100, Math.max(92, 92 + ((nextIdx * 3) % 9)));
    setSintoniaPercent(nextPct);
  };

  const handleRevealValeMimo = async () => {
    setValeMimoRevealed(true);
    onRedeemSound?.();
    await onLogAction(
      'clique em vale',
      `Revelou vale-mimo de ${brasilia.isoDate}: ${VALES_MIMO_DIARIOS[dailyValeIndex]}`
    );
  };

  const handleSubmitDailyAnswer = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = dailyAnswer.trim();
    if (!cleaned) {
      setDailyAnswerError('Escreva uma resposta para registrar a pergunta do dia.');
      return;
    }
    setDailyAnswerError(null);
    const ok = await onSendMessage(
      `Pergunta do dia (${brasilia.isoDate})`,
      `${dailyQuestion} → Resposta: ${cleaned}`
    );
    if (ok) {
      setDailyAnswer('');
      setDailyAnswerSent(true);
    }
  };

  return (
    <div id="sec-diario" className="space-y-8">
      {/* 07A / Chama da Conexão (OfensivaFoguinho) */}
      <section aria-labelledby="heading-07-chama" className="bia-card rounded-3xl p-5 sm:p-9 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-fuchsia-200/15">
          <div>
            <p className="text-xs font-medium tracking-wide text-rose-200/90">
              Nosso ritual de todo dia
            </p>
            <h2
              id="heading-07-chama"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-white mt-1"
            >
              Chama da Conexão
            </h2>
          </div>
          <span className="font-mono text-xs text-indigo-200/80">
            {ofensiva?.ultimo_dia_brasilia
              ? `Último dia: ${formatBrasiliaDateBr(ofensiva.ultimo_dia_brasilia)}`
              : 'Pronta para acender'}
          </span>
        </div>

        <div className="bia-surface-inner rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-fuchsia-300/20">
          <div className="flex items-center gap-4">
            <motion.div
              animate={streak.litToday ? { scale: [1, 1.06, 1] } : { scale: 1 }}
              transition={
                streak.litToday
                  ? { duration: 2.8, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 0.25 }
              }
              className="w-14 h-14 rounded-2xl bg-gradient-to-br from-fuchsia-500/30 to-rose-500/25 border border-fuchsia-300/40 flex items-center justify-center shrink-0 shadow-[0_0_20px_-6px_rgba(217,70,239,0.45)]"
            >
              <Flame className="w-7 h-7 text-fuchsia-200" aria-hidden="true" />
            </motion.div>
            <div>
              <p className="font-mono text-3xl font-bold text-white tabular-nums">
                {loadingOfensiva ? '...' : streak.currentDays}{' '}
                <span className="text-base font-normal text-indigo-200/85">
                  {streak.currentDays === 1 ? 'dia seguido' : 'dias seguidos'}
                </span>
              </p>
              <p className="text-xs sm:text-sm text-indigo-100/85 mt-0.5">{streak.statusLabel}</p>
            </div>
          </div>

          <button
            type="button"
            disabled={lightingFlame || !streak.canLightToday}
            onClick={onLightFlame}
            className="bia-btn-primary min-h-[48px] px-6 py-2.5 rounded-xl disabled:opacity-55 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <Flame className="w-4 h-4" aria-hidden="true" />
            <span>
              {lightingFlame
                ? 'Sincronizando chama...'
                : streak.litToday
                  ? 'Chama de hoje já acesa'
                  : `Acender chama de hoje (${streak.nextDaysIfLit} ${streak.nextDaysIfLit === 1 ? 'dia' : 'dias'})`}
            </span>
          </button>
        </div>
      </section>

      {/* 07B / ESCREVE_PRA_MIM.TXT -> MensagensBeatriz */}
      <section aria-labelledby="heading-07-escreve" className="bia-card rounded-3xl p-5 sm:p-9 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-fuchsia-200/15">
          <div>
            <p className="text-xs font-medium tracking-wide text-cyan-200/90">
              Caderno de bilhetes &amp; desabafos
            </p>
            <h2
              id="heading-07-escreve"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-white mt-1"
            >
              ESCREVE_PRA_MIM.TXT
            </h2>
          </div>
          <span className="font-mono text-xs text-indigo-200/80">Por {userName}</span>
        </div>

        <form onSubmit={handleSaveDiary} className="space-y-4" noValidate>
          <div className="space-y-1.5">
            <label htmlFor="diary-title-input" className="block text-xs font-semibold text-indigo-100">
              Assunto ou título (opcional)
            </label>
            <input
              id="diary-title-input"
              type="text"
              value={msgTitle}
              onChange={(e) => setMsgTitle(e.target.value)}
              placeholder="Pensando em você agora..."
              className="w-full min-h-[46px] px-4 py-2.5 rounded-xl bg-[#0e122b] border border-indigo-300/25 text-sm text-white placeholder:text-indigo-200/45 focus:outline-none focus:border-fuchsia-300"
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="diary-body-input" className="block text-xs font-semibold text-indigo-100">
              Sua mensagem para o Enzo
            </label>
            <textarea
              id="diary-body-input"
              rows={4}
              value={msgBody}
              onChange={(e) => {
                setMsgBody(e.target.value);
                if (msgError) setMsgError(null);
              }}
              placeholder="Escreva qualquer coisa que esteja sentindo hoje..."
              className="w-full px-4 py-3 rounded-xl bg-[#0e122b] border border-indigo-300/25 text-sm text-white placeholder:text-indigo-200/45 focus:outline-none focus:border-fuchsia-300 resize-y"
            />
            {msgError && (
              <p role="alert" className="text-xs text-rose-300">
                {msgError}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="submit"
              disabled={sendingMsg}
              className="bia-btn-primary min-h-[48px] px-6 py-2.5 rounded-xl disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>{sendingMsg ? 'Enviando bilhete...' : 'Enviar bilhete para o Enzo'}</span>
            </button>
            {msgSavedNotice && (
              <span className="font-mono text-xs text-cyan-200">{msgSavedNotice}</span>
            )}
          </div>
        </form>

        {!compactMode && (
          <div className="pt-4 border-t border-indigo-300/15 space-y-3">
            <p className="font-mono text-xs text-indigo-200/80">
              MENSAGENS RECENTES ({mensagens.length})
            </p>
            {loadingMensagens && mensagens.length === 0 ? (
              <div className="h-20 rounded-xl bg-indigo-950/40" />
            ) : mensagens.length === 0 ? (
              <p className="text-xs sm:text-sm text-indigo-200/75">
                Nenhuma mensagem salva ainda. Escreva a primeira acima!
              </p>
            ) : (
              <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1">
                <AnimatePresence initial={false}>
                  {mensagens.slice(0, 6).map((m) => (
                    <motion.div
                      key={String(m.id)}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                      className="bia-surface-inner rounded-2xl p-4 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-indigo-200/75">
                        <span className="text-cyan-300">{m.titulo_ou_contexto}</span>
                        <span className="tabular-nums">
                          {m.nome_digitado} · {formatBrasiliaTimestamp(m.data_hora_brasilia)}
                        </span>
                      </div>
                      <p className="font-editorial text-sm sm:text-base text-white leading-relaxed break-words">
                        {m.mensagem}
                      </p>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </div>
            )}
          </div>
        )}
      </section>

      {/* 07C / Transmissão do Dia */}
      <section aria-labelledby="heading-07-transmissao" className="bia-card rounded-3xl p-5 sm:p-9 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-fuchsia-200/15">
          <div className="flex items-center gap-2 text-xs font-medium tracking-wide text-amber-200/90">
            <Radio className="w-4 h-4" aria-hidden="true" />
            <span>Recado automático do dia</span>
          </div>
          <span className="font-mono text-xs text-indigo-200/80 tabular-nums">
            {brasilia.day}/{brasilia.month}/{brasilia.year} (Brasília)
          </span>
        </div>

        <h2 id="heading-07-transmissao" className="sr-only">
          Transmissão do dia
        </h2>
        <p className="font-editorial italic text-lg sm:text-2xl text-white leading-relaxed">
          &ldquo;{transmissionText}&rdquo;
        </p>
      </section>

      {/* Medidor de Sintonia */}
      <section aria-labelledby="heading-07-sintonia" className="bia-card rounded-3xl p-5 sm:p-9 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-fuchsia-200/15">
          <div className="flex items-center gap-2 text-xs font-medium tracking-wide text-fuchsia-200">
            <Activity className="w-4 h-4" aria-hidden="true" />
            <span>Sintonia do casal</span>
          </div>
          <span className="font-mono text-2xl font-bold text-cyan-200 tabular-nums">
            {sintoniaPercent}%
          </span>
        </div>

        <AnimatePresence mode="wait">
          <motion.h2
            key={sintoniaIndex}
            id="heading-07-sintonia"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.22 }}
            className="font-editorial text-xl sm:text-2xl font-semibold text-white"
          >
            {PERGUNTAS_SINTONIA[sintoniaIndex]}
          </motion.h2>
        </AnimatePresence>

        <button
          type="button"
          onClick={handleDrawSintonia}
          className="bia-btn-secondary min-h-[46px] px-5 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-indigo-100 inline-flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className="w-4 h-4 text-cyan-300" aria-hidden="true" />
          <span>Sortear pergunta de sintonia</span>
        </button>
      </section>

      {/* 08 / Vale-mimo diário: Dedicated Full-Width Block */}
      <section aria-labelledby="heading-08" className="bia-card rounded-3xl p-5 sm:p-9 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-fuchsia-200/15">
          <div>
            <p className="text-xs font-medium tracking-wide text-amber-200/90">Surpresa diária</p>
            <h2
              id="heading-08"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-white mt-1"
            >
              Vale-mimo de Hoje
            </h2>
          </div>
          <span className="font-mono text-xs text-indigo-200/80 tabular-nums">
            Edição de {brasilia.day}/{brasilia.month}/{brasilia.year}
          </span>
        </div>

        <div className="bia-surface-inner rounded-2xl border border-fuchsia-300/25 p-5 sm:p-6 min-h-[108px] flex items-center">
          <AnimatePresence mode="wait">
            {valeMimoRevealed ? (
              <motion.div
                key="vale-revealed"
                initial={{ opacity: 0, y: 8, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                className="space-y-2"
              >
                <div className="flex items-center gap-1.5 font-mono text-xs text-cyan-300">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>MIMO DESBLOQUEADO HOJE</span>
                </div>
                <p className="font-editorial text-lg sm:text-xl font-medium text-white leading-relaxed">
                  {VALES_MIMO_DIARIOS[dailyValeIndex]}
                </p>
              </motion.div>
            ) : (
              <motion.p
                key="vale-hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="text-sm sm:text-base text-indigo-100/80"
              >
                Toque no botão abaixo para revelar o mimo escolhido para você na data de hoje.
              </motion.p>
            )}
          </AnimatePresence>
        </div>

        <button
          type="button"
          disabled={valeMimoRevealed}
          onClick={handleRevealValeMimo}
          className="bia-btn-primary min-h-[48px] px-6 py-2.5 rounded-xl disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <Gift className="w-4 h-4" aria-hidden="true" />
          <span>{valeMimoRevealed ? 'Vale-mimo de hoje revelado' : 'Sortear vale-mimo de hoje'}</span>
        </button>
      </section>

      {/* 09 / Pergunta do dia: Dedicated Full-Width Block */}
      <section aria-labelledby="heading-09" className="bia-card rounded-3xl p-5 sm:p-9 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-fuchsia-200/15">
          <p className="text-xs font-medium tracking-wide text-cyan-200/90">Pergunta do dia</p>
          <span className="font-mono text-xs text-indigo-200/80 tabular-nums">
            {brasilia.day}/{brasilia.month}/{brasilia.year}
          </span>
        </div>

        <h2
          id="heading-09"
          className="font-editorial text-2xl sm:text-3xl font-semibold text-white flex items-start gap-3"
        >
          <HelpCircle className="w-6 h-6 text-fuchsia-300 shrink-0 mt-1" aria-hidden="true" />
          <span>{dailyQuestion}</span>
        </h2>

        <form onSubmit={handleSubmitDailyAnswer} className="space-y-3" noValidate>
          <label htmlFor="daily-question-answer" className="sr-only">
            Resposta para a pergunta do dia
          </label>
          <textarea
            id="daily-question-answer"
            rows={3}
            value={dailyAnswer}
            onChange={(e) => {
              setDailyAnswer(e.target.value);
              if (dailyAnswerError) setDailyAnswerError(null);
            }}
            placeholder="Responda aqui para guardar essa memória com a data de hoje..."
            className="w-full px-4 py-3 rounded-xl bg-[#0e122b] border border-indigo-300/25 text-sm text-white placeholder:text-indigo-200/45 focus:outline-none focus:border-fuchsia-300 resize-none"
          />
          {dailyAnswerError && (
            <p role="alert" className="text-xs text-rose-300">
              {dailyAnswerError}
            </p>
          )}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="submit"
              className="bia-btn-primary min-h-[48px] px-6 py-2.5 rounded-xl text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            >
              <Send className="w-4 h-4" aria-hidden="true" />
              <span>Enviar resposta do dia</span>
            </button>
            {dailyAnswerSent && (
              <span className="font-mono text-xs text-cyan-200">
                Resposta guardada com carinho!
              </span>
            )}
          </div>
        </form>
      </section>
    </div>
  );
};
