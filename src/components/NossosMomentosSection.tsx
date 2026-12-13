import React, { useState } from 'react';
import { CalendarHeart, ChevronDown, Sparkles } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { NOSSOS_MOMENTOS, type MomentoCategoria } from '../data/moments';

interface NossosMomentosSectionProps {
  onRevealMomentSound: () => void;
  onClickSound: () => void;
}

const CATEGORIES: ('Todos' | MomentoCategoria)[] = [
  'Todos',
  'Marcos',
  'Datas Especiais',
  'Cotidiano',
];

export const NossosMomentosSection: React.FC<NossosMomentosSectionProps> = ({
  onRevealMomentSound,
  onClickSound,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'Todos' | MomentoCategoria>('Todos');
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    [NOSSOS_MOMENTOS[0]?.id ?? '']: true,
  });

  const filtered =
    selectedCategory === 'Todos'
      ? NOSSOS_MOMENTOS
      : NOSSOS_MOMENTOS.filter((m) => m.categoria === selectedCategory);

  const handleSelectCategory = (cat: 'Todos' | MomentoCategoria) => {
    onClickSound();
    setSelectedCategory(cat);
  };

  const handleToggleMoment = (id: string) => {
    const willOpen = !expandedIds[id];
    setExpandedIds((prev) => ({ ...prev, [id]: willOpen }));
    if (willOpen) {
      onRevealMomentSound();
    } else {
      onClickSound();
    }
  };

  return (
    <section
      id="sec-nossos-momentos"
      aria-labelledby="heading-nossos-momentos"
      className="scroll-mt-20 bia-card rounded-3xl p-5 sm:p-9 space-y-6 border border-amber-200/20"
    >
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 pb-4 border-b border-fuchsia-200/15">
        <div className="space-y-1.5">
          <p className="text-xs font-medium tracking-wide text-amber-200/90 flex items-center gap-2">
            <CalendarHeart className="w-3.5 h-3.5 text-rose-300 shrink-0" aria-hidden="true" />
            <span>Cápsula de memórias datadas</span>
          </p>
          <h2
            id="heading-nossos-momentos"
            className="font-editorial text-2xl sm:text-3xl font-semibold text-white"
          >
            Nossos Momentos
          </h2>
          <p className="text-xs sm:text-sm text-indigo-100/80 max-w-2xl leading-relaxed">
            Um arquivo afetivo com datas, marcos e lembranças que fazem a nossa história ser única.
          </p>
        </div>

        <span className="font-mono text-xs text-amber-100/80 tabular-nums shrink-0">
          {filtered.length} {filtered.length === 1 ? 'lembrança' : 'lembranças'}
        </span>
      </div>

      {/* Category Filter */}
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filtrar momentos">
        {CATEGORIES.map((cat) => {
          const active = selectedCategory === cat;
          return (
            <button
              key={cat}
              type="button"
              onClick={() => handleSelectCategory(cat)}
              className={`min-h-[42px] px-4 py-2 rounded-xl text-xs sm:text-sm font-medium cursor-pointer ${
                active
                  ? 'bia-btn-amber text-white'
                  : 'bia-btn-secondary text-indigo-100 hover:border-amber-200/40'
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Capsule Timeline Cards */}
      <div className="space-y-4">
        <AnimatePresence initial={false}>
          {filtered.map((moment) => {
            const isOpen = Boolean(expandedIds[moment.id]);
            return (
              <motion.article
                key={moment.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
                className={`rounded-2xl border transition-colors ${
                  isOpen
                    ? 'bg-gradient-to-br from-[#231946]/95 via-[#181a40]/95 to-[#171535]/95 border-amber-200/35 shadow-[0_14px_32px_-18px_rgba(245,158,11,0.3)]'
                    : 'bia-surface-inner hover:border-fuchsia-300/35'
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleToggleMoment(moment.id)}
                  aria-expanded={isOpen}
                  className="w-full p-5 sm:p-6 text-left flex items-start justify-between gap-4 cursor-pointer"
                >
                  <div className="space-y-2 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-indigo-200/80">
                      <span className="text-amber-200 font-semibold tabular-nums">
                        {moment.data}
                      </span>
                      <span aria-hidden="true" className="text-indigo-300/40">
                        ·
                      </span>
                      <span className="text-cyan-200/90">{moment.categoria}</span>
                      <span aria-hidden="true" className="text-indigo-300/40">
                        ·
                      </span>
                      <span className="text-indigo-200/70">{moment.localOuClima}</span>
                    </div>

                    <h3 className="font-editorial text-lg sm:text-2xl font-semibold text-white leading-snug">
                      {moment.titulo}
                    </h3>

                    <p className="text-sm sm:text-base text-indigo-100/85 leading-relaxed">
                      {moment.resumo}
                    </p>
                  </div>

                  <span
                    aria-hidden="true"
                    className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 transition-transform duration-300 ${
                      isOpen
                        ? 'rotate-180 bg-amber-500/20 border-amber-300/45 text-amber-100'
                        : 'bg-[#10142d] border-indigo-300/20 text-indigo-200'
                    }`}
                  >
                    <ChevronDown className="w-4 h-4" />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      key="detail"
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-3 border-t border-amber-200/15 space-y-2">
                        <div className="flex items-center gap-1.5 font-mono text-[10px] tracking-wider text-amber-200/85">
                          <Sparkles className="w-3 h-3 text-amber-300 shrink-0" aria-hidden="true" />
                          <span>NOTA GUARDADA NA CÁPSULA</span>
                        </div>
                        <p className="font-editorial italic text-base sm:text-lg text-rose-50/95 leading-[1.78]">
                          {moment.cartaDetalhe}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.article>
            );
          })}
        </AnimatePresence>
      </div>
    </section>
  );
};
