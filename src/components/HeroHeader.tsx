import React, { useEffect, useState } from 'react';
import { Heart, Clock, Send, Sparkles, SunMedium } from 'lucide-react';
import { motion } from 'motion/react';
import {
  getBrasiliaDateParts,
  getBrasiliaGreeting,
  getDailyBeatrizMetrics,
} from '../utils/brasiliaTime';
import { MOTIVOS_ROLETA, TRANSMISSOES_DO_DIA } from '../data/biaContent';

interface HeroHeaderProps {
  userName: string;
  saudadeLevel: number;
  onChangeSaudadeLevel: (val: number) => void;
  onSaveSaudade: (val: number) => Promise<void>;
  savingSaudade: boolean;
  lastSaudadeSavedAt: string | null;
}

function describeSaudade(level: number): { label: string; note: string } {
  if (level <= 20) {
    return {
      label: 'Saudade serena',
      note: 'Coração quentinho e calmo sabendo que estamos conectados.',
    };
  }
  if (level <= 50) {
    return {
      label: 'Saudade gostosa',
      note: 'Já deu vontade de mandar uma mensagem só para saber do teu dia.',
    };
  }
  if (level <= 80) {
    return {
      label: 'Saudade apertada',
      note: 'O relógio podia correr um pouquinho mais rápido até o nosso próximo abraço.',
    };
  }
  return {
    label: 'Saudade transbordando',
    note: 'Nível máximo de carinho: abraço longo e sem pressa assim que nos encontrarmos!',
  };
}

export const HeroHeader: React.FC<HeroHeaderProps> = ({
  userName,
  saudadeLevel,
  onChangeSaudadeLevel,
  onSaveSaudade,
  savingSaudade,
  lastSaudadeSavedAt,
}) => {
  const [brasilia, setBrasilia] = useState(() => getBrasiliaDateParts());

  useEffect(() => {
    const interval = window.setInterval(() => {
      setBrasilia(getBrasiliaDateParts());
    }, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const greeting = getBrasiliaGreeting(brasilia.hour, userName);
  const saudadeInfo = describeSaudade(saudadeLevel);
  const daily = getDailyBeatrizMetrics(
    brasilia.isoDate,
    MOTIVOS_ROLETA.length,
    TRANSMISSOES_DO_DIA.length
  );
  const featuredMotivo = MOTIVOS_ROLETA[daily.dailyHighlightIndex] ?? MOTIVOS_ROLETA[0];

  return (
    <div className="space-y-8">
      {/* Editorial Greeting + Daily Highlight */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        aria-labelledby="biaos-hero-title"
        className="bia-card rounded-3xl p-5 sm:p-10 space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-fuchsia-200/15">
          <span className="inline-flex items-center gap-2 text-xs font-medium text-rose-100/90">
            <Sparkles className="w-3.5 h-3.5 text-amber-200 shrink-0" aria-hidden="true" />
            <span>Edição Beatriz · feito à mão com carinho</span>
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#10142d] border border-indigo-300/20 font-mono text-xs text-cyan-200 tabular-nums">
            <Clock className="w-3.5 h-3.5 text-fuchsia-300 shrink-0" aria-hidden="true" />
            {brasilia.displayDateTime} BRT
          </span>
        </div>

        <div className="space-y-3">
          <h1
            id="biaos-hero-title"
            className="font-editorial bia-gradient-title text-4xl sm:text-6xl font-semibold tracking-tight text-balance pb-1"
          >
            BiaOS v3.0
          </h1>
          <h2 className="font-editorial text-2xl sm:text-3xl font-medium text-rose-100">
            {greeting.title}
          </h2>
          <p className="font-editorial italic text-base sm:text-xl text-indigo-100/85 max-w-2xl leading-relaxed">
            {greeting.subtitle}
          </p>
        </div>

        {/* Automatic Daily Featured Reason */}
        <div className="bia-surface-inner rounded-2xl p-4 sm:p-6 border border-fuchsia-300/20 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="inline-flex items-center gap-1.5 font-medium text-amber-200">
              <SunMedium className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Destaque automático de hoje · {daily.atmosphereLabel}</span>
            </span>
            <span className="font-mono text-[11px] text-indigo-200/75 tabular-nums">
              {brasilia.day}/{brasilia.month}/{brasilia.year}
            </span>
          </div>
          <p className="font-editorial text-lg sm:text-xl font-semibold text-white leading-snug">
            &ldquo;{featuredMotivo.titulo}&rdquo;
          </p>
          <p className="text-xs sm:text-sm text-indigo-100/80 leading-relaxed">
            {featuredMotivo.descricao}
          </p>
        </div>

        <div className="pt-2 border-t border-fuchsia-200/10 flex flex-wrap items-center justify-between gap-2 text-xs text-indigo-200/75">
          <span>
            Com carinho para <strong className="text-rose-100 font-semibold">{userName}</strong>
          </span>
          <span className="font-mono text-[11px]">Horário de Brasília (-03:00)</span>
        </div>
      </motion.section>

      {/* Termômetro de Saudade */}
      <motion.section
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.48, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
        aria-labelledby="saudade-block-title"
        className="bia-card rounded-3xl p-5 sm:p-9 space-y-5"
      >
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium tracking-wide text-fuchsia-200/90">
              Sentimento deste instante
            </p>
            <h2
              id="saudade-block-title"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-white"
            >
              Termômetro de Saudade:{' '}
              <span className="text-rose-200 italic font-normal">{saudadeInfo.label}</span>
            </h2>
          </div>

          <div className="px-4 py-2 rounded-2xl bg-gradient-to-br from-violet-600/20 via-fuchsia-600/20 to-rose-500/20 border border-fuchsia-300/30 flex items-center gap-2 font-mono text-2xl font-bold text-white tabular-nums">
            <Heart className="w-5 h-5 text-rose-300 fill-rose-400/45" aria-hidden="true" />
            <span>{saudadeLevel}%</span>
          </div>
        </div>

        <div className="space-y-3.5">
          <label htmlFor="saudade-slider" className="sr-only">
            Ajustar nível do termômetro de saudade
          </label>
          <input
            id="saudade-slider"
            type="range"
            min={0}
            max={100}
            step={5}
            value={saudadeLevel}
            onChange={(e) => onChangeSaudadeLevel(Number(e.target.value))}
            className="w-full accent-fuchsia-400 cursor-pointer h-7"
          />

          <div className="grid grid-cols-4 gap-2.5">
            {[25, 50, 75, 100].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => onChangeSaudadeLevel(preset)}
                className={`min-h-[44px] rounded-xl font-mono text-xs font-semibold cursor-pointer ${
                  saudadeLevel === preset
                    ? 'bia-btn-primary text-white'
                    : 'bia-btn-secondary text-indigo-100'
                }`}
              >
                {preset}%
              </button>
            ))}
          </div>
        </div>

        <p className="font-editorial italic text-base sm:text-lg text-indigo-100/90 leading-relaxed">
          {saudadeInfo.note}
        </p>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={savingSaudade}
            onClick={() => onSaveSaudade(saudadeLevel)}
            className="bia-btn-primary min-h-[46px] px-6 py-2.5 rounded-xl text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>{savingSaudade ? 'Registrando...' : 'Registrar minha saudade'}</span>
          </button>
          {lastSaudadeSavedAt && (
            <span className="font-mono text-xs text-cyan-200 tabular-nums">
              Guardado às {lastSaudadeSavedAt} BRT
            </span>
          )}
        </div>
      </motion.section>
    </div>
  );
};
