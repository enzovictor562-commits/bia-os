import React from 'react';
import {
  Flame,
  MessageSquareHeart,
  Sparkles,
  Ticket,
  RefreshCw,
  CalendarHeart,
} from 'lucide-react';
import { motion } from 'motion/react';
import { getBrasiliaDateParts, getDailyBeatrizMetrics } from '../utils/brasiliaTime';
import { MOTIVOS_ROLETA, TRANSMISSOES_DO_DIA } from '../data/biaContent';

interface DashboardSectionProps {
  userName: string;
  streakDays: number;
  messagesCount: number;
  promisesCount: number;
  redeemedValesCount: number;
  isSyncing: boolean;
  onRefresh: () => void;
}

export const DashboardSection: React.FC<DashboardSectionProps> = ({
  userName,
  streakDays,
  messagesCount,
  promisesCount,
  redeemedValesCount,
  isSyncing,
  onRefresh,
}) => {
  const brasilia = getBrasiliaDateParts();
  const daily = getDailyBeatrizMetrics(
    brasilia.isoDate,
    MOTIVOS_ROLETA.length,
    TRANSMISSOES_DO_DIA.length
  );

  return (
    <section
      id="sec-dashboard"
      aria-labelledby="heading-01"
      className="bia-card rounded-3xl p-5 sm:p-9 space-y-7"
    >
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-fuchsia-200/15">
        <div className="space-y-1.5">
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-amber-200/90">
            <CalendarHeart className="w-3.5 h-3.5 text-fuchsia-300 shrink-0" aria-hidden="true" />
            <span>
              Leitura diária automática · {brasilia.day}/{brasilia.month}/{brasilia.year}
            </span>
          </p>
          <h2
            id="heading-01"
            className="font-editorial text-2xl sm:text-3xl font-semibold text-white"
          >
            Painel Diário da Beatriz
          </h2>
          <p className="font-editorial italic text-sm sm:text-base text-indigo-100/80 max-w-2xl">
            {daily.atmosphereLabel}: {daily.atmosphereMessage}
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          className="bia-btn-secondary min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold text-indigo-100 inline-flex items-center gap-2 cursor-pointer shrink-0"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 text-cyan-200 ${isSyncing ? 'animate-spin' : ''}`}
            aria-hidden="true"
          />
          <span>Atualizar lembranças</span>
        </button>
      </div>

      {/* Daily Rotating Gauges (Beleza da Beatriz hoje pinned at 1.000.000.000%, remaining rotate daily) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {daily.metrics.map((metric, idx) => (
          <article
            key={metric.id}
            className="bia-surface-inner rounded-2xl p-5 space-y-3 border border-fuchsia-200/15"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
              <h3 className="font-editorial text-base sm:text-lg font-semibold text-white">
                {metric.label}
              </h3>
              <span
                className={`font-mono font-bold text-rose-100 tabular-nums shrink-0 ${
                  metric.id === 'beleza' ? 'text-base sm:text-lg text-amber-200' : 'text-lg sm:text-xl'
                }`}
              >
                {metric.displayPercent}
              </span>
            </div>

            <div
              role="progressbar"
              aria-label={metric.label}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={metric.barFillPercent}
              className="h-2.5 w-full rounded-full bg-[#090c1d] border border-indigo-300/15 overflow-hidden"
            >
              <motion.div
                initial={{ scaleX: 0 }}
                animate={{ scaleX: metric.barFillPercent / 100 }}
                transition={{
                  duration: 0.85,
                  delay: 0.08 * idx,
                  ease: [0.16, 1, 0.3, 1],
                }}
                style={{ transformOrigin: 'left center' }}
                className={`h-full w-full rounded-full bg-gradient-to-r ${metric.barGradientClass}`}
              />
            </div>

            <p className="text-xs sm:text-sm text-indigo-100/80 leading-relaxed">
              {metric.note}
            </p>
          </article>
        ))}
      </div>

      {/* Clean 4-Metric Human Summary Strip */}
      <div className="pt-2 border-t border-fuchsia-200/15 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        <div className="rounded-2xl bg-[#111530]/75 border border-fuchsia-300/15 p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-indigo-200/80">
            <span>Chama Acesa</span>
            <Flame className="w-4 h-4 text-fuchsia-300" aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
            {streakDays} {streakDays === 1 ? 'dia' : 'dias'}
          </p>
          <p className="text-xs text-rose-200/75">dias seguidos juntos</p>
        </div>

        <div className="rounded-2xl bg-[#111530]/75 border border-cyan-300/15 p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-indigo-200/80">
            <span>Bilhetes Guardados</span>
            <MessageSquareHeart className="w-4 h-4 text-cyan-200" aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
            {messagesCount}
          </p>
          <p className="text-xs text-cyan-200/75">recados deixados aqui</p>
        </div>

        <div className="rounded-2xl bg-[#111530]/75 border border-violet-300/15 p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-indigo-200/80">
            <span>Planos &amp; Sonhos</span>
            <Sparkles className="w-4 h-4 text-amber-200" aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
            {promisesCount}
          </p>
          <p className="text-xs text-violet-200/75">promessas do casal</p>
        </div>

        <div className="rounded-2xl bg-[#111530]/75 border border-indigo-300/15 p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-indigo-200/80">
            <span>Mimos de Hoje</span>
            <Ticket className="w-4 h-4 text-rose-200" aria-hidden="true" />
          </div>
          <p className="font-mono text-2xl sm:text-3xl font-bold text-white tabular-nums">
            {redeemedValesCount}/4
          </p>
          <p className="text-xs text-indigo-200/70 truncate">visita de {userName}</p>
        </div>
      </div>
    </section>
  );
};
