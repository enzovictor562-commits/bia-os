import React, { useState } from 'react';
import { AlertTriangle, Lock, Unlock, MessageCircle, KeyRound } from 'lucide-react';
import { getBrasiliaDateParts } from '../utils/brasiliaTime';

interface CriticalAndChallengeProps {
  userName: string;
  onLogAction: (acao: string, detalhe: string) => Promise<void>;
  onSendEmergencyMessage: (motivo: string) => Promise<void>;
}

const OFFICIAL_WHATSAPP_NUMBER = '5563992616806';

const URGENCY_REASONS = [
  'Saudade crítica: preciso falar com você agora',
  'Dia pesado: preciso de um abraço e colo',
  'Tenho uma novidade boa para te contar!',
  'SOS carinho imediato no BiaOS',
];

const DODGE_OFFSETS = [
  { x: 75, y: -28 },
  { x: -85, y: 22 },
  { x: 90, y: 24 },
  { x: -70, y: -28 },
  { x: 35, y: -34 },
];

export const CriticalAndChallenge: React.FC<CriticalAndChallengeProps> = ({
  userName,
  onLogAction,
  onSendEmergencyMessage,
}) => {
  // 05 / Botão de emergência WhatsApp direto para 5563992616806
  const [selectedUrgency, setSelectedUrgency] = useState(URGENCY_REASONS[0]);
  const [emergencySentAt, setEmergencySentAt] = useState<string | null>(null);

  // 05 / Cápsula do tempo lacrada
  const [capsuleNote, setCapsuleNote] = useState('');
  const [sealedCapsules, setSealedCapsules] = useState<
    { id: string; texto: string; seladaEm: string; abrirEm: string }[]
  >([
    {
      id: 'cap-default',
      texto: 'Lembrar de como começamos esse capítulo e comemorar tudo o que conquistamos juntos até aqui.',
      seladaEm: '01/12/2026',
      abrirEm: '01/12/2027',
    },
  ]);
  const [capsuleError, setCapsuleError] = useState<string | null>(null);

  // 06 / Desafio: Tente dizer não
  const [dodgeCount, setDodgeCount] = useState(0);
  const [challengeWon, setChallengeWon] = useState(false);

  const brasiliaNow = getBrasiliaDateParts();
  const whatsappText = encodeURIComponent(
    `[ALERTA BIAOS v3.0 · ${brasiliaNow.displayDateTime} BRT (-03:00)]\nDe: ${userName}\nMotivo: ${selectedUrgency}`
  );
  const whatsappHref = `https://wa.me/${OFFICIAL_WHATSAPP_NUMBER}?text=${whatsappText}`;

  const handleEmergencyRegister = async () => {
    setEmergencySentAt(brasiliaNow.timeText);
    await onSendEmergencyMessage(selectedUrgency);
  };

  const handleSealCapsule = async (e: React.FormEvent) => {
    e.preventDefault();
    const text = capsuleNote.trim();
    if (!text) {
      setCapsuleError('Escreva uma mensagem antes de lacrar a cápsula.');
      return;
    }
    setCapsuleError(null);
    const now = getBrasiliaDateParts();
    const nextYear = String(Number(now.year) + 1);
    const newItem = {
      id: `cap-${Date.now()}`,
      texto: text,
      seladaEm: `${now.day}/${now.month}/${now.year}`,
      abrirEm: `${now.day}/${now.month}/${nextYear}`,
    };
    setSealedCapsules((prev) => [newItem, ...prev]);
    setCapsuleNote('');
    await onLogAction('capsula do tempo', `Lacrou nova cápsula até ${newItem.abrirEm}`);
  };

  const handleDodge = () => {
    const next = dodgeCount + 1;
    setDodgeCount(next);
    if (next >= 6 && !challengeWon) {
      setChallengeWon(true);
      onLogAction(
        'desafio tente dizer nao',
        'Tentou clicar em Não 6x e desbloqueou a Mensagem Secreta'
      );
    }
  };

  const handleAcceptChallenge = async () => {
    setChallengeWon(true);
    await onLogAction(
      'desafio tente dizer nao',
      'Clicou em Sim no desafio Tente Dizer Não e liberou a Mensagem Secreta'
    );
  };

  const currentOffset =
    dodgeCount === 0
      ? { x: 0, y: 0 }
      : DODGE_OFFSETS[(dodgeCount - 1) % DODGE_OFFSETS.length];

  return (
    <div id="sec-criticos" className="space-y-8">
      {/* 05A / Módulo Crítico: Botão de Emergência WhatsApp Direto */}
      <section
        aria-labelledby="heading-05-sos"
        className="bia-card rounded-3xl p-5 sm:p-9 border border-rose-400/35 space-y-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-fuchsia-200/15">
          <div>
            <p className="text-xs font-medium tracking-wide text-rose-200 flex items-center gap-2">
              <AlertTriangle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Linha direta com o Enzo</span>
            </p>
            <h2
              id="heading-05-sos"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-white mt-1"
            >
              Botão de Emergência Direto
            </h2>
          </div>
          <span className="font-mono text-xs text-indigo-200/80">
            WhatsApp: (63) 99261-6806
          </span>
        </div>

        <p className="text-sm sm:text-base text-indigo-100/85 leading-relaxed">
          Escolha o motivo abaixo para montar a mensagem automática com o horário oficial de Brasília (-03:00) e abrir direto na conversa do WhatsApp do Enzo.
        </p>

        <div className="space-y-2">
          <label htmlFor="urgency-select" className="block font-mono text-xs text-indigo-100">
            MOTIVO DO ALERTA
          </label>
          <select
            id="urgency-select"
            value={selectedUrgency}
            onChange={(e) => setSelectedUrgency(e.target.value)}
            className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[#0e132d] border border-indigo-300/25 text-sm text-white focus:outline-none focus:border-cyan-400"
          >
            {URGENCY_REASONS.map((reason) => (
              <option key={reason} value={reason}>
                {reason}
              </option>
            ))}
          </select>
        </div>

        <div className="bia-surface-inner rounded-2xl p-4 sm:p-5 font-mono text-xs text-indigo-100/85 space-y-1.5">
          <p className="text-indigo-200/65">PRÉVIA DA MENSAGEM AUTOMÁTICA:</p>
          <p className="text-cyan-200">
            [ALERTA BIAOS v3.0 · {brasiliaNow.displayDateTime} BRT (-03:00)]
          </p>
          <p>De: {userName} · Motivo: {selectedUrgency}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={handleEmergencyRegister}
            className="min-h-[48px] px-6 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 via-pink-600 to-fuchsia-600 hover:brightness-110 border border-rose-200/25 text-white text-sm font-semibold inline-flex items-center gap-2 shadow-[0_12px_28px_-10px_rgba(244,63,94,0.65)]"
          >
            <MessageCircle className="w-4 h-4" aria-hidden="true" />
            <span>Abrir WhatsApp (63 99261-6806)</span>
          </a>

          <button
            type="button"
            onClick={handleEmergencyRegister}
            className="bia-btn-secondary min-h-[48px] px-4 py-2.5 rounded-xl text-xs font-semibold text-indigo-100 cursor-pointer"
          >
            Registrar alerta no sistema
          </button>
        </div>

        {emergencySentAt && (
          <p className="font-mono text-xs text-cyan-200">
            Alerta registrado com sucesso às {emergencySentAt} BRT.
          </p>
        )}
      </section>

      {/* 05B / Cápsula do Tempo Lacrada: Dedicated Block */}
      <section aria-labelledby="heading-05-capsula" className="bia-card rounded-3xl p-5 sm:p-9 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-fuchsia-200/15">
          <div>
            <p className="text-xs font-medium tracking-wide text-fuchsia-200 flex items-center gap-2">
              <Lock className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Recados guardados para o futuro</span>
            </p>
            <h2
              id="heading-05-capsula"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-white mt-1"
            >
              Cápsula do Tempo Lacrada
            </h2>
          </div>
          <span className="font-mono text-xs text-indigo-200/80 tabular-nums">
            {sealedCapsules.length} {sealedCapsules.length === 1 ? 'selada' : 'seladas'}
          </span>
        </div>

        <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
          {sealedCapsules.map((cap) => (
            <div
              key={cap.id}
              className="bia-surface-inner rounded-2xl border border-fuchsia-400/25 p-4 space-y-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-indigo-200/75 tabular-nums">
                <span>Selada em {cap.seladaEm}</span>
                <span className="text-cyan-300">Abertura: {cap.abrirEm}</span>
              </div>
              <p className="font-editorial italic text-sm sm:text-base text-indigo-100">
                Conteúdo protegido por lacre temporal até {cap.abrirEm} (Brasília).
              </p>
            </div>
          ))}
        </div>

        <form onSubmit={handleSealCapsule} className="space-y-3 pt-3 border-t border-indigo-300/15">
          <label htmlFor="capsule-input" className="block font-mono text-xs text-indigo-100">
            LACRAR NOVA MENSAGEM PARA O FUTURO (+1 ANO EM BRASÍLIA)
          </label>
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              id="capsule-input"
              type="text"
              value={capsuleNote}
              onChange={(e) => {
                setCapsuleNote(e.target.value);
                if (capsuleError) setCapsuleError(null);
              }}
              placeholder="Escreva um recado para o nosso eu do futuro..."
              className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-[#0e132d] border border-indigo-300/25 text-sm text-white placeholder:text-indigo-200/45 focus:outline-none focus:border-fuchsia-400"
            />
            <button
              type="submit"
              className="bia-btn-primary min-h-[48px] px-6 py-2.5 rounded-xl text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
            >
              Lacrar cápsula
            </button>
          </div>
          {capsuleError && (
            <p role="alert" className="text-xs text-rose-300">
              {capsuleError}
            </p>
          )}
        </form>
      </section>

      {/* 06 / Desafio: Tente dizer não */}
      <section aria-labelledby="heading-06" className="bia-card rounded-3xl p-5 sm:p-9 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-fuchsia-200/15">
          <div>
            <p className="text-xs font-medium tracking-wide text-cyan-200">Brincadeira rápida</p>
            <h2
              id="heading-06"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-white mt-1"
            >
              Tente Dizer Não
            </h2>
          </div>
          <span className="font-mono text-xs text-indigo-200/80 tabular-nums">
            Tentativas de recusa: {dodgeCount}
          </span>
        </div>

        <div className="bia-surface-inner rounded-2xl p-6 space-y-5">
          <div className="space-y-1.5">
            <p className="font-editorial text-lg sm:text-xl font-semibold text-white">
              Você promete continuar colecionando momentos incríveis ao meu lado?
            </p>
            <p className="text-xs sm:text-sm text-indigo-200/75">
              Aviso carinhoso: o botão &ldquo;Não&rdquo; costuma fugir de quem tenta clicar.
            </p>
          </div>

          {!challengeWon ? (
            <div className="relative min-h-[132px] flex flex-wrap items-center justify-center gap-4 p-4 rounded-2xl border border-dashed border-indigo-300/25 bg-[#0b1029]/70 overflow-hidden">
              <button
                type="button"
                onClick={handleAcceptChallenge}
                className="bia-btn-primary min-h-[48px] px-6 py-2.5 rounded-xl text-white text-sm font-semibold cursor-pointer z-10"
              >
                Sim, com certeza!
              </button>

              <button
                type="button"
                onMouseEnter={handleDodge}
                onFocus={handleDodge}
                onClick={handleDodge}
                style={{
                  transform: `translate3d(${currentOffset.x}px, ${currentOffset.y}px, 0)`,
                }}
                className="bia-btn-secondary min-h-[44px] px-5 py-2.5 rounded-xl text-indigo-100 text-sm font-medium transition-transform duration-150 ease-out cursor-pointer"
              >
                Não
              </button>
            </div>
          ) : (
            <div className="rounded-2xl bg-gradient-to-br from-[#23194d] via-[#1c1745] to-[#132248] border border-fuchsia-300/45 p-5 sm:p-7 space-y-3 shadow-[0_14px_34px_-16px_rgba(217,70,239,0.5)]">
              <div className="flex items-center gap-2 font-mono text-xs text-cyan-200">
                <Unlock className="w-4 h-4" aria-hidden="true" />
                <span>MENSAGEM SECRETA DESBLOQUEADA</span>
              </div>
              <p className="font-editorial italic text-lg sm:text-xl text-white leading-relaxed">
                &ldquo;Mesmo quando você tenta clicar em não só para testar o sistema, meu coração já tinha escolhido sim para você há muito tempo. Obrigado por fazer a minha vida mais bonita todos os dias, Beatriz.&rdquo;
              </p>
              <div className="flex items-center gap-2 font-mono text-xs text-fuchsia-200">
                <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Chave secreta validada · {brasiliaNow.displayDateTime} BRT</span>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
