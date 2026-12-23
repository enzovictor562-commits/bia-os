import React, { useState } from 'react';
import { RefreshCw, Send, Trash2, X } from 'lucide-react';
import { DepthSurface } from './DepthSurface';
import {
  formatRelativeDatePt,
  normalizeCoupleAuthor,
  sortByNewest,
  validateCoisaBoaInput,
  type CoisaBoaRecord,
  type RecadoAutor,
} from '../utils/newBlocksHelpers';

interface CadernoCoisasBoasProps {
  registros: CoisaBoaRecord[];
  loading: boolean;
  error: string | null;
  tiltDisabled?: boolean;
  onRefresh: () => Promise<void>;
  onAdd: (texto: string, autor: RecadoAutor) => Promise<boolean>;
  onRemove: (item: CoisaBoaRecord) => Promise<void>;
  onClickSound?: () => void;
  onRevealSound?: () => void;
}

export const CadernoCoisasBoas: React.FC<CadernoCoisasBoasProps> = ({
  registros,
  loading,
  error,
  tiltDisabled = false,
  onRefresh,
  onAdd,
  onRemove,
  onClickSound,
  onRevealSound,
}) => {
  const [texto, setTexto] = useState('');
  const [autor, setAutor] = useState<RecadoAutor>('Bia');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const ordered = sortByNewest(registros);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateCoisaBoaInput(texto);
    if (!check.valid) {
      setFormError(check.error);
      return;
    }
    setFormError(null);
    setSubmitting(true);
    const ok = await onAdd(check.cleaned, autor);
    setSubmitting(false);

    if (ok) {
      setTexto('');
      onRevealSound?.();
      setSavedNotice('Guardado nas mensagens da Bia.');
      window.setTimeout(() => {
        setSavedNotice((cur) => (cur === 'Guardado nas mensagens da Bia.' ? null : cur));
      }, 3000);
    }
  };

  return (
    <section
      id="sec-caderno"
      aria-labelledby="heading-caderno-coisas-boas"
      className="scroll-mt-20"
    >
      <DepthSurface
        maxTiltDeg={1.4}
        disabled={tiltDisabled}
        className="bia-card rounded-3xl p-5 sm:p-9 space-y-6"
      >
        {/* Header */}
        <div className="flex flex-wrap items-start justify-between gap-4 pb-5 border-b border-white/10">
          <div className="space-y-1.5">
            <p className="text-xs font-medium tracking-wide bia-accent-text">
              Sem cobrança · salvo em Mensagens da Bia
            </p>
            <h2
              id="heading-caderno-coisas-boas"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-white"
            >
              Caderno de Coisas Boas da Semana
            </h2>
            <p className="text-xs sm:text-sm text-indigo-100/75 max-w-xl leading-relaxed">
              Um canto leve para anotar um detalhe bom, uma risada ou alguma coisa boba que lembrou a gente.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              onClickSound?.();
              void onRefresh();
            }}
            aria-label="Atualizar caderno de coisas boas"
            className="bia-btn-secondary min-h-[42px] min-w-[42px] px-3 rounded-xl text-indigo-100 inline-flex items-center justify-center cursor-pointer"
          >
            <RefreshCw
              className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Simple unhurried form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="bia-surface-inner rounded-2xl p-4 sm:p-6 space-y-4 border border-white/10"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <label
              htmlFor="coisa-boa-textarea"
              className="text-xs font-semibold text-amber-100"
            >
              O que foi bom por aqui?
            </label>

            <div className="inline-flex rounded-xl bg-black/30 p-1 border border-white/10">
              {(['Bia', 'Enzo'] as RecadoAutor[]).map((name) => (
                <button
                  key={name}
                  type="button"
                  onClick={() => {
                    onClickSound?.();
                    setAutor(name);
                  }}
                  aria-pressed={autor === name}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                    autor === name
                      ? 'bg-[#7d2334] text-amber-50'
                      : 'text-indigo-200/75 hover:text-white'
                  }`}
                >
                  {name}
                </button>
              ))}
            </div>
          </div>

          <textarea
            id="coisa-boa-textarea"
            rows={3}
            maxLength={420}
            value={texto}
            onChange={(e) => {
              setTexto(e.target.value);
              if (formError) setFormError(null);
            }}
            placeholder="Uma conversa boa, um áudio que arrancou risada, ou algo que fez lembrar do outro..."
            className="w-full px-4 py-3 rounded-xl bg-[#0a0a10]/85 border border-white/15 text-sm text-white placeholder:text-indigo-200/40 focus:outline-none focus:border-amber-200/55 resize-y"
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <span className="font-mono text-[11px] text-indigo-200/55 tabular-nums">
                {texto.length}/420
              </span>
              {savedNotice && (
                <span role="status" className="text-xs bia-accent-text font-medium">
                  {savedNotice}
                </span>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="bia-btn-amber min-h-[44px] px-5 py-2.5 rounded-xl text-white text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-55"
            >
              <Send className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>{submitting ? 'Guardando...' : 'Anotar momento'}</span>
            </button>
          </div>

          {formError && (
            <p role="alert" className="text-xs text-rose-300">
              {formError}
            </p>
          )}
        </form>

        {error && (
          <p
            role="status"
            className="text-xs text-amber-200/85 bg-[#201614]/80 border border-amber-300/20 rounded-xl px-4 py-2.5 leading-relaxed"
          >
            Não foi possível sincronizar com as mensagens da Bia agora. Os registros ficam guardados apenas nesta sessão por enquanto.
          </p>
        )}

        {/* Reverse-chronological note slips */}
        {loading && ordered.length === 0 ? (
          <p className="text-sm text-indigo-200/70 py-6 text-center">
            Folheando o caderno...
          </p>
        ) : ordered.length === 0 ? (
          <div className="bia-surface-inner rounded-2xl p-7 text-center space-y-2">
            <p className="font-editorial text-lg text-amber-50">
              Primeira página em branco.
            </p>
            <p className="text-xs text-indigo-200/70 max-w-sm mx-auto leading-relaxed">
              Não precisa escrever todo dia — só quando acontecer algo que valha guardar.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ordered.map((entry) => {
              const idStr = String(entry.id);
              const confirmingDelete = confirmDeleteId === idStr;
              const authorLabel = normalizeCoupleAuthor(entry.autor);

              return (
                <article
                  key={idStr}
                  className="bia-note-slip rounded-2xl p-5 flex flex-col justify-between gap-4 border border-white/10"
                >
                  <p className="font-editorial text-base sm:text-[17px] text-amber-50/95 leading-relaxed whitespace-pre-line break-words">
                    {entry.texto}
                  </p>

                  <div className="flex items-center justify-between gap-2 pt-3 border-t border-white/10 text-[11px]">
                    <div className="flex items-center gap-2 text-indigo-200/70">
                      <span className="font-medium bia-accent-text">{authorLabel}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">
                        {formatRelativeDatePt(entry.created_at)}
                      </span>
                    </div>

                    {confirmingDelete ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            setConfirmDeleteId(null);
                            void onRemove(entry);
                          }}
                          className="min-h-[28px] px-2 rounded-lg bg-rose-900/70 border border-rose-400/45 text-[11px] font-medium text-rose-100 cursor-pointer"
                        >
                          Remover
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          aria-label="Cancelar remoção"
                          className="min-h-[28px] min-w-[28px] rounded-lg text-indigo-200/70 hover:text-white flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          onClickSound?.();
                          setConfirmDeleteId(idStr);
                        }}
                        aria-label="Remover anotação"
                        className="min-h-[28px] min-w-[28px] rounded-lg text-indigo-200/45 hover:text-rose-200 flex items-center justify-center cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </DepthSurface>
    </section>
  );
};
