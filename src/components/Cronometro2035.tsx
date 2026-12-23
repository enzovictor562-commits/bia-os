import React, { useEffect, useState } from 'react';
import { Calendar, ChevronDown, ChevronUp } from 'lucide-react';
import { DepthSurface } from './DepthSurface';
import {
  computeCountdownTo2035,
  formatApproxDurationPtBr,
  formatDaysPtBr,
  getBeatrizMilestoneTarget,
  padTwo,
} from '../utils/countdown2035';

interface Cronometro2035Props {
  tiltDisabled?: boolean;
  onClickSound?: () => void;
}

const TARGET_DATE = getBeatrizMilestoneTarget(2035);

/**
 * Quiet, sculptural 3D plaque counting down to July 23, 2035 (local timezone).
 * Requested directly by Beatriz — clamps strictly at zero on arrival,
 * with no dashboard metrics and no road/trip phrasing.
 */
export const Cronometro2035: React.FC<Cronometro2035Props> = ({
  tiltDisabled = false,
  onClickSound,
}) => {
  const [parts, setParts] = useState(() => computeCountdownTo2035(new Date(), TARGET_DATE));
  const [showDetailed, setShowDetailed] = useState(false);

  useEffect(() => {
    const tick = () => {
      setParts(computeCountdownTo2035(new Date(), TARGET_DATE));
    };
    tick();
    const interval = window.setInterval(tick, 1000);
    return () => window.clearInterval(interval);
  }, []);

  const handleToggleDetails = () => {
    onClickSound?.();
    setShowDetailed((prev) => !prev);
  };

  return (
    <section
      id="sec-marco-2035"
      aria-labelledby="heading-marco-2035"
      className="scroll-mt-20"
    >
      <DepthSurface maxTiltDeg={1.8} disabled={tiltDisabled} className="bia-card bia-plaque-3d rounded-3xl p-6 sm:p-9">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-md">
            <p className="inline-flex items-center gap-2 text-xs font-medium tracking-wide bia-accent-text">
              <Calendar className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Marco pedido por você</span>
            </p>
            <h2
              id="heading-marco-2035"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-white leading-tight"
            >
              23 de julho de 2035
            </h2>
            <p className="text-sm text-indigo-100/75 leading-relaxed">
              {parts.isComplete
                ? 'Chegou o dia que você pediu para guardar aqui.'
                : 'A contagem tranquila até a data que você pediu para deixar marcada neste espaço.'}
            </p>
          </div>

          <div className="flex flex-col items-start md:items-center gap-3 shrink-0">
            <div className="bia-surface-inner rounded-2xl px-6 py-4 sm:px-8 sm:py-5 border border-amber-200/20 text-left md:text-center min-w-[216px]">
              <p
                data-testid="countdown-2035-days"
                className="font-editorial text-4xl sm:text-5xl font-semibold text-amber-50 tabular-nums leading-none"
              >
                {formatDaysPtBr(parts.days)}
              </p>
              <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.16em] bia-accent-text">
                {parts.days === 1 ? 'dia restante' : 'dias restantes'}
              </p>
              {!parts.isComplete && (
                <p
                  data-testid="countdown-2035-approx"
                  className="mt-1.5 text-[11px] text-indigo-200/75"
                >
                  ≈ {formatApproxDurationPtBr(parts)}
                </p>
              )}
            </div>

            <button
              type="button"
              onClick={handleToggleDetails}
              aria-expanded={showDetailed}
              className="min-h-[38px] px-3.5 py-1.5 rounded-xl bia-btn-secondary text-xs font-medium text-indigo-100/90 inline-flex items-center gap-1.5 cursor-pointer"
            >
              <span>{showDetailed ? 'Ocultar horas e minutos' : 'Ver horas, min e seg'}</span>
              {showDetailed ? (
                <ChevronUp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {showDetailed && (
          <div
            data-testid="countdown-2035-details"
            className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-center gap-7 sm:gap-12"
          >
            <div className="text-center">
              <p className="font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums">
                {padTwo(parts.hours)}
              </p>
              <p className="text-[11px] text-indigo-200/70 mt-0.5">horas</p>
            </div>
            <span aria-hidden="true" className="text-white/25 font-mono text-xl">
              :
            </span>
            <div className="text-center">
              <p className="font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums">
                {padTwo(parts.minutes)}
              </p>
              <p className="text-[11px] text-indigo-200/70 mt-0.5">minutos</p>
            </div>
            <span aria-hidden="true" className="text-white/25 font-mono text-xl">
              :
            </span>
            <div className="text-center">
              <p className="font-mono text-2xl sm:text-3xl font-semibold bia-accent-text tabular-nums">
                {padTwo(parts.seconds)}
              </p>
              <p className="text-[11px] text-indigo-200/70 mt-0.5">segundos</p>
            </div>
          </div>
        )}
      </DepthSurface>
    </section>
  );
};
