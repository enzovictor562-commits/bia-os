import React, { useState } from 'react';
import { BookHeart, PlusCircle, Compass } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import type { PromessaDeMeuAmorRow } from '../services/supabaseClient';
import { MOMENTOS_MARCANTES } from '../data/biaContent';
import { formatBrasiliaTimestamp } from '../utils/brasiliaTime';

interface StoryAndPlansProps {
  userName: string;
  promessas: PromessaDeMeuAmorRow[];
  loadingPromessas: boolean;
  onAddPromessa: (autor: string, texto: string, visibilidade: string) => Promise<boolean>;
}

export const StoryAndPlans: React.FC<StoryAndPlansProps> = ({
  userName,
  promessas,
  loadingPromessas,
  onAddPromessa,
}) => {
  const [autor, setAutor] = useState(userName);
  const [texto, setTexto] = useState('');
  const [visibilidade, setVisibilidade] = useState('compartilhado');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedTexto = texto.trim();
    const cleanedAutor = autor.trim() || userName;
    if (!cleanedTexto) {
      setFormError('Escreva um plano, promessa ou momento antes de adicionar.');
      return;
    }
    setFormError(null);
    setSubmitting(true);
    const ok = await onAddPromessa(cleanedAutor, cleanedTexto, visibilidade);
    setSubmitting(false);
    if (ok) {
      setTexto('');
    }
  };

  return (
    <div id="sec-historia" className="space-y-8">
      {/* 10A / Momentos Marcantes: Dedicated Block */}
      <section aria-labelledby="heading-10-momentos" className="bia-card rounded-3xl p-5 sm:p-9 space-y-6">
        <div className="pb-4 border-b border-fuchsia-200/15">
          <p className="text-xs font-medium tracking-wide text-rose-200 flex items-center gap-2">
            <BookHeart className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Nossa história até aqui</span>
          </p>
          <h2
            id="heading-10-momentos"
            className="font-editorial text-2xl sm:text-3xl font-semibold text-white mt-1"
          >
            Momentos Marcantes
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MOMENTOS_MARCANTES.map((item) => (
            <article
              key={item.id}
              className="bia-surface-inner rounded-2xl p-5 sm:p-6 space-y-2 hover:border-fuchsia-400/35 transition-colors"
            >
              <div className="flex items-center justify-between font-mono text-[11px] text-indigo-200/75">
                <span className="text-cyan-300">{item.fase}</span>
                <span className="text-fuchsia-300">{item.tag}</span>
              </div>
              <h3 className="font-editorial text-lg sm:text-xl font-semibold text-white">
                {item.titulo}
              </h3>
              <p className="font-editorial text-sm sm:text-base text-indigo-100/85 leading-relaxed">
                {item.resumo}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* 10B / Planos Futuros & Formulário PromessasDeMeuAmor: Dedicated Block */}
      <section aria-labelledby="heading-10-planos" className="bia-card rounded-3xl p-5 sm:p-9 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-fuchsia-200/15">
          <div>
            <p className="text-xs font-medium tracking-wide text-fuchsia-200 flex items-center gap-2">
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              <span>O que ainda vamos viver</span>
            </p>
            <h2
              id="heading-10-planos"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-white mt-1"
            >
              Promessas &amp; Planos de Futuro
            </h2>
          </div>
          <span className="font-mono text-xs text-indigo-200/80 tabular-nums">
            {promessas.length} guardados
          </span>
        </div>

        {loadingPromessas && promessas.length === 0 ? (
          <div className="space-y-2.5">
            <div className="h-16 rounded-xl bg-indigo-950/40" />
            <div className="h-16 rounded-xl bg-indigo-950/40" />
          </div>
        ) : promessas.length === 0 ? (
          <div className="bia-surface-inner rounded-2xl p-5 text-sm text-indigo-200/75">
            Nenhum plano cadastrado ainda no banco. Adicione abaixo a primeira promessa ou viagem nossa!
          </div>
        ) : (
          <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
            <AnimatePresence initial={false}>
              {promessas.map((p) => (
                <motion.article
                  key={String(p.id)}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                  className="bia-surface-inner rounded-2xl p-4 sm:p-5 space-y-2"
                >
                  <p className="font-editorial text-base sm:text-lg text-white leading-relaxed break-words">
                    {p.texto}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-indigo-200/75">
                    <span className="text-fuchsia-300">{p.autor}</span>
                    <span aria-hidden="true">·</span>
                    <span>{p.visibilidade}</span>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {formatBrasiliaTimestamp(p.criado_em_brasilia)} BRT
                    </span>
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
        )}

        <form
          onSubmit={handleSubmit}
          className="pt-5 border-t border-indigo-300/15 space-y-4"
          noValidate
        >
          <h3 className="font-editorial text-lg sm:text-xl font-semibold text-white">
            Adicionar novo plano ou momento
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label htmlFor="promessa-autor" className="block font-mono text-xs text-indigo-100">
                AUTOR
              </label>
              <input
                id="promessa-autor"
                type="text"
                value={autor}
                onChange={(e) => setAutor(e.target.value)}
                className="w-full min-h-[46px] px-3.5 py-2 rounded-xl bg-[#0e132d] border border-indigo-300/25 text-sm text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="promessa-visibilidade"
                className="block font-mono text-xs text-indigo-100"
              >
                VISIBILIDADE
              </label>
              <select
                id="promessa-visibilidade"
                value={visibilidade}
                onChange={(e) => setVisibilidade(e.target.value)}
                className="w-full min-h-[46px] px-3.5 py-2 rounded-xl bg-[#0e132d] border border-indigo-300/25 text-sm text-white focus:outline-none focus:border-cyan-400"
              >
                <option value="compartilhado">Compartilhado (Nós dois)</option>
                <option value="publico_casal">Mural do Casal</option>
                <option value="secreto">Promessa Secreta</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="promessa-texto" className="block font-mono text-xs text-indigo-100">
              DESCRIÇÃO DO PLANO OU PROMESSA
            </label>
            <textarea
              id="promessa-texto"
              rows={3}
              value={texto}
              onChange={(e) => {
                setTexto(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder="Ex: Fazer uma viagem de fim de semana só nós dois em 2027..."
              className="w-full px-4 py-3 rounded-xl bg-[#0e132d] border border-indigo-300/25 text-sm text-white placeholder:text-indigo-200/45 focus:outline-none focus:border-cyan-400 resize-none"
            />
            {formError && (
              <p role="alert" className="text-xs text-rose-300">
                {formError}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="bia-btn-primary min-h-[48px] px-6 py-2.5 rounded-xl disabled:opacity-60 text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
          >
            <PlusCircle className="w-4 h-4" aria-hidden="true" />
            <span>{submitting ? 'Guardando plano...' : 'Guardar plano nosso'}</span>
          </button>
        </form>
      </section>
    </div>
  );
};
