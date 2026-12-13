import React, { useEffect, useRef, useState } from 'react';
import { BookOpen, Feather, RefreshCw, X } from 'lucide-react';
import type { DictionaryEntryRow } from '../services/supabaseClient';
import { formatBrasiliaTimestamp } from '../utils/brasiliaTime';
import {
  normalizeDialectAuthor,
  validateDialectInput,
  type DialectAuthor,
} from '../utils/dialectHelpers';

interface NossoDialetoBookProps {
  entries: DictionaryEntryRow[];
  loading: boolean;
  error: string | null;
  onRefresh: () => Promise<void>;
  onAddEntry: (term: string, meaning: string, addedBy: DialectAuthor) => Promise<boolean>;
  onClickSound?: () => void;
}

export const NossoDialetoBook: React.FC<NossoDialetoBookProps> = ({
  entries,
  loading,
  error,
  onRefresh,
  onAddEntry,
  onClickSound,
}) => {
  const [bookPhase, setBookPhase] = useState<'closed' | 'opening' | 'open' | 'closing'>('closed');
  const [term, setTerm] = useState('');
  const [meaning, setMeaning] = useState('');
  const [addedBy, setAddedBy] = useState<DialectAuthor>('Bia');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const handleOpenBook = () => {
    if (bookPhase === 'open' || bookPhase === 'opening') return;
    onClickSound?.();
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setBookPhase('opening');
    timerRef.current = window.setTimeout(() => {
      setBookPhase('open');
      timerRef.current = null;
    }, 240);
  };

  const handleCloseBook = () => {
    if (bookPhase === 'closed' || bookPhase === 'closing') return;
    onClickSound?.();
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    setBookPhase('closing');
    timerRef.current = window.setTimeout(() => {
      setBookPhase('closed');
      timerRef.current = null;
    }, 220);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateDialectInput(term, meaning);
    if (!check.valid) {
      setFormError(check.error ?? 'Preencha a expressão antes de salvar.');
      return;
    }

    setFormError(null);
    setSubmitting(true);
    const ok = await onAddEntry(check.cleanTerm, check.cleanMeaning, addedBy);
    setSubmitting(false);

    if (ok) {
      setTerm('');
      setMeaning('');
      setSavedNotice(`"${check.cleanTerm}" entrou para o nosso dialeto.`);
      window.setTimeout(() => {
        setSavedNotice((cur) =>
          cur === `"${check.cleanTerm}" entrou para o nosso dialeto.` ? null : cur
        );
      }, 3000);
    }
  };

  const isShowingInterior = bookPhase === 'open' || bookPhase === 'closing';
  const entryCountLabel =
    entries.length === 1 ? '1 expressão guardada' : `${entries.length} expressões guardadas`;

  return (
    <section
      id="sec-dialeto"
      aria-labelledby="heading-nosso-dialeto"
      className="scroll-mt-20 space-y-4"
    >
      <div className="bia-book-stage">
        {!isShowingInterior ? (
          /* Closed State: Minimalist Editorial Hardcover Book */
          <div
            data-testid="dialeto-closed-cover"
            data-open={bookPhase === 'opening' ? 'true' : 'false'}
            className="bia-book-cover max-w-2xl mx-auto rounded-r-3xl rounded-l-xl bg-[#161326] border border-amber-200/22 shadow-[0_24px_54px_-24px_rgba(4,6,18,0.95)] overflow-hidden grid grid-cols-[18px_1fr] sm:grid-cols-[26px_1fr]"
          >
            {/* Subtle Stitched Book Spine */}
            <div
              aria-hidden="true"
              className="bg-[#110e1e] border-r border-amber-200/18 flex flex-col justify-between py-6 items-center"
            >
              <span className="w-2 h-[1px] bg-amber-200/35" />
              <span className="w-2 h-[1px] bg-amber-200/35" />
              <span className="w-2 h-[1px] bg-amber-200/35" />
            </div>

            {/* Minimalist Front Cover */}
            <div className="p-6 sm:p-10 flex flex-col justify-between gap-7">
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-amber-200/80">
                <span>Caderno particular do casal</span>
                <span className="font-mono text-[11px] text-rose-200/85 tabular-nums">
                  {loading && entries.length === 0 ? 'Carregando...' : entryCountLabel}
                </span>
              </div>

              <div className="space-y-3 py-2 border-y border-amber-200/12">
                <h2
                  id="heading-nosso-dialeto"
                  className="font-editorial text-3xl sm:text-4xl font-semibold text-amber-50 tracking-tight text-balance"
                >
                  Nosso Dialeto
                </h2>
                <p className="font-editorial italic text-sm sm:text-base text-indigo-100/80 max-w-md leading-relaxed">
                  Um livrinho para guardar nossas gírias, jeitos de falar, apelidos e códigos que só
                  a gente entende.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleOpenBook}
                  className="bia-btn-amber min-h-[46px] px-6 py-2.5 rounded-xl text-white text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Abrir livro</span>
                </button>

                <span className="font-mono text-[11px] text-indigo-200/65">
                  Enzo &amp; Bia
                </span>
              </div>
            </div>
          </div>
        ) : (
          /* Open Book Interior: Two-Page Editorial Spread */
          <div
            data-testid="dialeto-open-interior"
            data-open={bookPhase === 'open' ? 'true' : 'false'}
            className="bia-book-interior rounded-3xl bg-[#121122] border border-amber-200/22 p-5 sm:p-9 space-y-6 shadow-[0_26px_60px_-24px_rgba(4,6,18,0.95)]"
          >
            {/* Open Book Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-amber-200/15">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs text-amber-200/85">
                  <span>Páginas abertas</span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono text-[11px] tabular-nums">{entryCountLabel}</span>
                </div>
                <h2
                  id="heading-nosso-dialeto"
                  className="font-editorial text-2xl sm:text-3xl font-semibold text-amber-50"
                >
                  Nosso Dialeto
                </h2>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClickSound?.();
                    void onRefresh();
                  }}
                  aria-label="Atualizar expressões do livro"
                  className="bia-btn-secondary min-h-[44px] px-3.5 py-2 rounded-xl text-xs font-medium text-indigo-100 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw
                    className={`w-3.5 h-3.5 text-amber-200 ${loading ? 'animate-spin' : ''}`}
                    aria-hidden="true"
                  />
                  <span className="hidden sm:inline">Atualizar</span>
                </button>

                <button
                  type="button"
                  onClick={handleCloseBook}
                  className="bia-btn-secondary min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold text-rose-100 inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <X className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Fechar livro</span>
                </button>
              </div>
            </div>

            {error && (
              <p
                role="alert"
                className="rounded-xl border border-rose-400/30 bg-rose-950/35 px-4 py-3 text-xs text-rose-200 leading-relaxed"
              >
                Não foi possível sincronizar todas as páginas agora ({error}). Você ainda pode
                tentar atualizar ou registrar abaixo.
              </p>
            )}

            {/* Two-Page Spread */}
            <div className="grid grid-cols-1 lg:grid-cols-[1.15fr_0.85fr] gap-7 lg:gap-10">
              {/* Left Page: Saved Entries */}
              <div className="space-y-4 lg:pr-6 lg:border-r lg:border-amber-200/12">
                <div className="flex items-center justify-between">
                  <h3 className="font-editorial text-lg font-semibold text-white">
                    Termos já guardados
                  </h3>
                  <span className="font-mono text-[11px] text-indigo-200/70 tabular-nums">
                    pág. 01
                  </span>
                </div>

                {loading && entries.length === 0 ? (
                  <div className="space-y-3" aria-busy="true">
                    <div className="h-16 rounded-xl bg-[#18172d]" />
                    <div className="h-16 rounded-xl bg-[#18172d]" />
                  </div>
                ) : entries.length === 0 ? (
                  <div className="rounded-2xl bg-[#17162a] border border-amber-200/12 p-5 text-sm text-indigo-100/80 leading-relaxed">
                    As páginas ainda estão em branco. Escreva ao lado a primeira expressão que só
                    vocês dois entendem.
                  </div>
                ) : (
                  <ul
                    data-testid="dialeto-entries-list"
                    className="space-y-3 max-h-[380px] overflow-y-auto pr-1"
                  >
                    {entries.map((item, idx) => {
                      const author = normalizeDialectAuthor(item.added_by);
                      const cleanMeaning = (item.meaning ?? '').trim();
                      return (
                        <li
                          key={String(item.id ?? `${item.term}-${idx}`)}
                          className="rounded-2xl bg-[#17162a] border border-amber-200/12 p-4 space-y-1.5"
                        >
                          <div className="flex flex-wrap items-baseline justify-between gap-2">
                            <p className="font-editorial text-lg font-semibold text-amber-50 break-words">
                              {item.term}
                            </p>
                            <div className="flex items-center gap-1.5 font-mono text-[11px] text-rose-200/80 shrink-0">
                              <span>Por {author}</span>
                              {item.created_at && (
                                <>
                                  <span aria-hidden="true">·</span>
                                  <span className="tabular-nums text-indigo-200/65">
                                    {formatBrasiliaTimestamp(item.created_at)}
                                  </span>
                                </>
                              )}
                            </div>
                          </div>
                          {cleanMeaning && (
                            <p className="text-sm text-indigo-100/85 leading-relaxed break-words">
                              {cleanMeaning}
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Right Page: Simple Add Entry Form */}
              <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                <div className="flex items-center justify-between">
                  <h3 className="font-editorial text-lg font-semibold text-white">
                    Escrever nova expressão
                  </h3>
                  <span className="font-mono text-[11px] text-indigo-200/70 tabular-nums">
                    pág. 02
                  </span>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="dialeto-term" className="block text-xs font-medium text-indigo-100">
                    Termo ou expressão nossa
                  </label>
                  <input
                    id="dialeto-term"
                    type="text"
                    value={term}
                    maxLength={80}
                    onChange={(e) => {
                      setTerm(e.target.value);
                      if (formError) setFormError(null);
                    }}
                    placeholder="Ex: dengo de domingo"
                    className="w-full min-h-[46px] px-3.5 py-2.5 rounded-xl bg-[#0e1021] border border-amber-200/20 text-sm text-white placeholder:text-indigo-200/40 focus:outline-none focus:border-amber-300/65"
                  />
                </div>

                <div className="space-y-1.5">
                  <label
                    htmlFor="dialeto-meaning"
                    className="block text-xs font-medium text-indigo-100"
                  >
                    Significado (opcional)
                  </label>
                  <textarea
                    id="dialeto-meaning"
                    rows={3}
                    value={meaning}
                    onChange={(e) => setMeaning(e.target.value)}
                    placeholder="Conte rapidinho o que isso significa entre nós..."
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#0e1021] border border-amber-200/20 text-sm text-white placeholder:text-indigo-200/40 focus:outline-none focus:border-amber-300/65 resize-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-medium text-indigo-100">Quem escreveu</span>
                  <div className="grid grid-cols-2 gap-2.5" role="group" aria-label="Autor da expressão">
                    {(['Bia', 'Enzo'] as const).map((authorOption) => {
                      const selected = addedBy === authorOption;
                      return (
                        <button
                          key={authorOption}
                          type="button"
                          aria-pressed={selected}
                          onClick={() => {
                            onClickSound?.();
                            setAddedBy(authorOption);
                          }}
                          className={`min-h-[44px] px-4 py-2 rounded-xl text-sm font-semibold cursor-pointer transition-colors ${
                            selected
                              ? 'bg-[#2a1d35] border border-amber-300/60 text-amber-50'
                              : 'bg-[#14172b] border border-indigo-300/15 text-indigo-200/80 hover:text-white'
                          }`}
                        >
                          {authorOption}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {formError && (
                  <p role="alert" className="text-xs text-rose-300">
                    {formError}
                  </p>
                )}

                {savedNotice && (
                  <p role="status" className="text-xs text-amber-200">
                    {savedNotice}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={submitting}
                  className="bia-btn-amber w-full min-h-[48px] px-5 py-2.5 rounded-xl text-white text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 whitespace-nowrap"
                >
                  <Feather className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{submitting ? 'Guardando no livro...' : 'Guardar no nosso dialeto'}</span>
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
