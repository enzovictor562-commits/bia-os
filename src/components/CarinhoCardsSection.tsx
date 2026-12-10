import React, { useState } from 'react';
import { Heart, RotateCw, Shuffle, BookmarkPlus } from 'lucide-react';
import { motion } from 'motion/react';
import { CARINHO_CARDS } from '../data/biaContent';
import { getBrasiliaDateParts } from '../utils/brasiliaTime';

interface CarinhoCardsSectionProps {
  userName: string;
  onAddPromessa: (autor: string, texto: string, visibilidade: string) => Promise<boolean>;
}

export const CarinhoCardsSection: React.FC<CarinhoCardsSectionProps> = ({
  userName,
  onAddPromessa,
}) => {
  const [flippedIds, setFlippedIds] = useState<Record<string, boolean>>({});
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [quickMemory, setQuickMemory] = useState('');
  const [savingMemory, setSavingMemory] = useState(false);
  const [memoryError, setMemoryError] = useState<string | null>(null);
  const [memorySavedAt, setMemorySavedAt] = useState<string | null>(null);

  const toggleFlip = (id: string) => {
    setFlippedIds((prev) => ({ ...prev, [id]: !prev[id] }));
    setHighlightedId(id);
  };

  const handleDrawRandomCard = () => {
    const nextCard = CARINHO_CARDS[Math.floor(Math.random() * CARINHO_CARDS.length)];
    setHighlightedId(nextCard.id);
    setFlippedIds((prev) => ({ ...prev, [nextCard.id]: true }));
  };

  const handleSaveQuickMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = quickMemory.trim();
    if (!cleaned) {
      setMemoryError('Escreva uma pequena lembrança ou desejo antes de guardar.');
      return;
    }
    setMemoryError(null);
    setSavingMemory(true);
    const ok = await onAddPromessa(userName, cleaned, 'compartilhado');
    setSavingMemory(false);
    if (ok) {
      setQuickMemory('');
      setMemorySavedAt(getBrasiliaDateParts().brShortDateTime);
    }
  };

  const flippedCount = Object.values(flippedIds).filter(Boolean).length;

  return (
    <section
      id="sec-carinho-cards"
      aria-labelledby="heading-carinho-cards"
      className="bia-card rounded-3xl p-5 sm:p-9 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-fuchsia-200/15">
        <div>
          <p className="text-xs font-medium tracking-wide text-amber-200/90 flex items-center gap-1.5">
            <Heart className="w-3.5 h-3.5 text-fuchsia-300" aria-hidden="true" />
            <span>Baralho interativo feito à mão</span>
          </p>
          <h2
            id="heading-carinho-cards"
            className="font-editorial text-2xl sm:text-3xl font-semibold text-white mt-1"
          >
            Razões e Cartões de Carinho
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <span className="font-mono text-xs text-indigo-200/80 tabular-nums">
            {flippedCount}/{CARINHO_CARDS.length} virados
          </span>
          <button
            type="button"
            onClick={handleDrawRandomCard}
            className="bia-btn-secondary min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold text-indigo-100 inline-flex items-center gap-2 cursor-pointer"
          >
            <Shuffle className="w-3.5 h-3.5 text-cyan-300" aria-hidden="true" />
            <span>Sortear cartão</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CARINHO_CARDS.map((card) => {
          const flipped = Boolean(flippedIds[card.id]);
          const isHighlighted = highlightedId === card.id;

          return (
            <motion.button
              key={card.id}
              type="button"
              onClick={() => toggleFlip(card.id)}
              aria-pressed={flipped}
              whileTap={{ scale: 0.99 }}
              className={`min-h-[176px] p-5 sm:p-6 rounded-2xl border text-left flex flex-col justify-between gap-3 transition-all duration-200 cursor-pointer ${
                flipped
                  ? 'bg-gradient-to-br from-[#23194f] via-[#1c1a49] to-[#13254b] border-fuchsia-300/55 shadow-[0_14px_30px_-16px_rgba(217,70,239,0.45)]'
                  : isHighlighted
                    ? 'bia-surface-inner border-cyan-300/45'
                    : 'bia-surface-inner hover:border-fuchsia-300/45'
              }`}
            >
              <div className="flex items-center justify-between gap-2 w-full font-mono text-[11px]">
                <span className={flipped ? 'text-cyan-200' : 'text-fuchsia-300'}>
                  {card.codigo}
                </span>
                <span className="inline-flex items-center gap-1 text-indigo-200/75">
                  <RotateCw className="w-3 h-3" aria-hidden="true" />
                  <span>{flipped ? 'Verso aberto' : 'Virar cartão'}</span>
                </span>
              </div>

              {!flipped ? (
                <div className="space-y-1.5 my-auto">
                  <h3 className="font-editorial text-lg sm:text-xl font-semibold text-white leading-snug">
                    {card.frenteTitulo}
                  </h3>
                  <p className="text-xs text-indigo-200/75">{card.frenteDica}</p>
                </div>
              ) : (
                <div className="space-y-2 my-auto">
                  <p className="font-mono text-[11px] uppercase tracking-wider text-amber-200">
                    {card.versoTitulo}
                  </p>
                  <p className="font-editorial text-sm sm:text-base text-indigo-50/95 leading-relaxed">
                    {card.versoTexto}
                  </p>
                </div>
              )}
            </motion.button>
          );
        })}
      </div>

      {/* Quick Memory Saver using existing PromessasDeMeuAmor table */}
      <form
        onSubmit={handleSaveQuickMemory}
        className="pt-4 border-t border-indigo-300/15 space-y-2.5"
        noValidate
      >
        <label
          htmlFor="carinho-quick-memory"
          className="flex items-center gap-2 text-xs font-semibold text-indigo-100"
        >
          <BookmarkPlus className="w-3.5 h-3.5 text-cyan-300 shrink-0" aria-hidden="true" />
          <span>Guardar uma lembrança rápida ou desejo nosso</span>
        </label>
        <div className="flex flex-col sm:flex-row gap-2.5">
          <input
            id="carinho-quick-memory"
            type="text"
            value={quickMemory}
            onChange={(e) => {
              setQuickMemory(e.target.value);
              if (memoryError) setMemoryError(null);
            }}
            placeholder="Ex: Ouvir Tim Maia juntos sem olhar no relógio..."
            className="flex-1 min-h-[46px] px-4 py-2.5 rounded-xl bg-[#0e122b] border border-indigo-300/25 text-sm text-white placeholder:text-indigo-200/45 focus:outline-none focus:border-cyan-300"
          />
          <button
            type="submit"
            disabled={savingMemory}
            className="bia-btn-primary min-h-[46px] px-5 py-2.5 rounded-xl disabled:opacity-60 text-white text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer"
          >
            {savingMemory ? 'Salvando...' : 'Guardar lembrança'}
          </button>
        </div>
        {memoryError && (
          <p role="alert" className="text-xs text-rose-300">
            {memoryError}
          </p>
        )}
        {memorySavedAt && (
          <p className="font-mono text-xs text-cyan-200 tabular-nums">
            Lembrança salva na nossa história em {memorySavedAt}.
          </p>
        )}
      </form>
    </section>
  );
};
