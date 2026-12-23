import React, { useState } from 'react';
import {
  Check,
  Pencil,
  Plus,
  RefreshCw,
  Trash2,
  X,
} from 'lucide-react';
import { DepthSurface } from './DepthSurface';
import {
  ROTEIRO_CATEGORIAS,
  normalizeRoteiroCategoria,
  validateRoteiroInput,
  type RoteiroCategoria,
  type RoteiroItemRecord,
} from '../utils/newBlocksHelpers';

interface RoteiroProximaIdaProps {
  itens: RoteiroItemRecord[];
  loading: boolean;
  error: string | null;
  tiltDisabled?: boolean;
  onRefresh: () => Promise<void>;
  onAdd: (titulo: string, categoria: RoteiroCategoria) => Promise<boolean>;
  onToggleDone: (item: RoteiroItemRecord) => Promise<void>;
  onEdit: (
    item: RoteiroItemRecord,
    titulo: string,
    categoria: RoteiroCategoria
  ) => Promise<boolean>;
  onRemove: (item: RoteiroItemRecord) => Promise<void>;
  onClickSound?: () => void;
  onRevealSound?: () => void;
}

export const RoteiroProximaIda: React.FC<RoteiroProximaIdaProps> = ({
  itens,
  loading,
  error,
  tiltDisabled = false,
  onRefresh,
  onAdd,
  onToggleDone,
  onEdit,
  onRemove,
  onClickSound,
  onRevealSound,
}) => {
  const [titulo, setTitulo] = useState('');
  const [categoria, setCategoria] = useState<RoteiroCategoria>('Momento');
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [statusFilter, setStatusFilter] = useState<'todos' | 'pendentes' | 'vividos'>('todos');
  const [categoryFilter, setCategoryFilter] = useState<'Todas' | RoteiroCategoria>('Todas');

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCat, setEditCat] = useState<RoteiroCategoria>('Momento');
  const [savingEdit, setSavingEdit] = useState(false);

  // Two-step delete confirmation (zero window.confirm)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateRoteiroInput(titulo);
    if (!check.valid) {
      setFormError(check.error);
      return;
    }
    setFormError(null);
    setSubmitting(true);
    const ok = await onAdd(check.cleaned, categoria);
    setSubmitting(false);
    if (ok) {
      setTitulo('');
      onRevealSound?.();
    }
  };

  const startEditing = (item: RoteiroItemRecord) => {
    onClickSound?.();
    setConfirmDeleteId(null);
    setEditingId(String(item.id));
    setEditTitle(item.titulo);
    setEditCat(normalizeRoteiroCategoria(item.categoria));
  };

  const cancelEditing = () => {
    setEditingId(null);
    setEditTitle('');
    setFormError(null);
  };

  const saveEditing = async (item: RoteiroItemRecord) => {
    const check = validateRoteiroInput(editTitle);
    if (!check.valid) {
      setFormError(check.error);
      return;
    }
    setFormError(null);
    setSavingEdit(true);
    const ok = await onEdit(item, check.cleaned, editCat);
    setSavingEdit(false);
    if (ok) {
      setEditingId(null);
    }
  };

  const filtered = itens.filter((item) => {
    const done = Boolean(item.concluido);
    if (statusFilter === 'pendentes' && done) return false;
    if (statusFilter === 'vividos' && !done) return false;
    if (
      categoryFilter !== 'Todas' &&
      normalizeRoteiroCategoria(item.categoria) !== categoryFilter
    ) {
      return false;
    }
    return true;
  });

  return (
    <section
      id="sec-roteiro"
      aria-labelledby="heading-roteiro"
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
              Sem data fixa · no nosso tempo
            </p>
            <h2
              id="heading-roteiro"
              className="font-editorial text-2xl sm:text-3xl font-semibold text-white"
            >
              Roteiro da Próxima Ida
            </h2>
            <p className="text-xs sm:text-sm text-indigo-100/75 max-w-xl leading-relaxed">
              Uma lista aberta do que dá vontade de comer, ver, ouvir ou fazer juntos quando der.
            </p>
          </div>

          <button
            type="button"
            onClick={() => {
              onClickSound?.();
              void onRefresh();
            }}
            aria-label="Atualizar roteiro"
            className="bia-btn-secondary min-h-[42px] min-w-[42px] px-3 rounded-xl text-indigo-100 inline-flex items-center justify-center cursor-pointer"
          >
            <RefreshCw
              className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`}
              aria-hidden="true"
            />
          </button>
        </div>

        {/* Quick add form */}
        <form onSubmit={handleCreate} noValidate className="space-y-3.5">
          <div className="flex flex-col sm:flex-row gap-2.5">
            <label htmlFor="roteiro-titulo-input" className="sr-only">
              Adicionar ideia ao roteiro
            </label>
            <input
              id="roteiro-titulo-input"
              type="text"
              maxLength={140}
              value={titulo}
              onChange={(e) => {
                setTitulo(e.target.value);
                if (formError) setFormError(null);
              }}
              placeholder="Ex.: Comer pastel quente sem olhar o relógio..."
              className="flex-1 min-h-[48px] px-4 py-2.5 rounded-xl bg-[#0a0a10]/80 border border-white/15 text-sm text-white placeholder:text-indigo-200/40 focus:outline-none focus:border-amber-200/55"
            />
            <button
              type="submit"
              disabled={submitting}
              className="bia-btn-amber min-h-[48px] px-5 py-2.5 rounded-xl text-white text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-55 shrink-0 whitespace-nowrap"
            >
              <Plus className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{submitting ? 'Guardando...' : 'Guardar ideia'}</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] text-indigo-200/65 mr-1">Categoria:</span>
            {ROTEIRO_CATEGORIAS.map((cat) => {
              const active = categoria === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => {
                    onClickSound?.();
                    setCategoria(cat);
                  }}
                  aria-pressed={active}
                  className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-medium cursor-pointer border transition-colors ${
                    active
                      ? 'bg-[#7d2334]/85 border-amber-200/40 text-amber-50'
                      : 'bg-white/[0.03] border-white/12 text-indigo-200/75 hover:border-amber-200/30 hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              );
            })}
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
            Não foi possível sincronizar com as mensagens da Beatriz agora. As alterações ficam mantidas apenas nesta sessão por enquanto.
          </p>
        )}

        {/* Quiet inline filter strip */}
        {itens.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/10">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: 'todos', label: 'Tudo' },
                  { id: 'pendentes', label: 'A viver' },
                  { id: 'vividos', label: 'Já vivemos' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    onClickSound?.();
                    setStatusFilter(tab.id);
                  }}
                  className={`min-h-[34px] px-3 py-1 rounded-xl text-xs font-medium cursor-pointer ${
                    statusFilter === tab.id
                      ? 'bg-white/12 text-white border border-amber-200/30'
                      : 'text-indigo-200/70 hover:text-white border border-transparent'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1.5">
              <label htmlFor="roteiro-cat-filter" className="sr-only">
                Filtrar por categoria
              </label>
              <select
                id="roteiro-cat-filter"
                value={categoryFilter}
                onChange={(e) =>
                  setCategoryFilter(e.target.value as 'Todas' | RoteiroCategoria)
                }
                className="min-h-[34px] px-3 rounded-xl bg-[#0d0d14] border border-white/15 text-xs text-indigo-100 focus:outline-none focus:border-amber-200/50 cursor-pointer"
              >
                <option value="Todas">Todas as categorias</option>
                {ROTEIRO_CATEGORIAS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {/* Living Checklist */}
        {loading && itens.length === 0 ? (
          <p className="text-sm text-indigo-200/70 py-6 text-center">
            Buscando as ideias guardadas...
          </p>
        ) : filtered.length === 0 ? (
          <div className="bia-surface-inner rounded-2xl p-7 text-center space-y-2">
            <p className="font-editorial text-lg text-amber-50">
              {itens.length === 0
                ? 'Nada na lista ainda.'
                : 'Nenhum item neste filtro.'}
            </p>
            <p className="text-xs text-indigo-200/70 max-w-sm mx-auto leading-relaxed">
              {itens.length === 0
                ? 'Quando lembrar de algum filme, prato, lugar ou plano tranquilo, joga aqui em cima.'
                : 'Tente trocar o filtro de categoria ou status para ver o resto.'}
            </p>
          </div>
        ) : (
          <ul className="space-y-2.5">
            {filtered.map((item) => {
              const idStr = String(item.id);
              const done = Boolean(item.concluido);
              const cat = normalizeRoteiroCategoria(item.categoria);
              const isEditing = editingId === idStr;
              const confirmingDelete = confirmDeleteId === idStr;

              return (
                <li
                  key={idStr}
                  className={`rounded-2xl border px-4 py-3.5 transition-all ${
                    done
                      ? 'bg-[#0e0d12]/70 border-white/8 opacity-80'
                      : 'bg-[#14131c]/88 border-white/12 hover:border-amber-200/28'
                  }`}
                >
                  {isEditing ? (
                    <div className="space-y-3">
                      <input
                        type="text"
                        maxLength={140}
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        aria-label="Editar título do item"
                        className="w-full min-h-[42px] px-3.5 py-2 rounded-xl bg-[#0a0a10] border border-amber-200/35 text-sm text-white focus:outline-none"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap gap-1.5">
                          {ROTEIRO_CATEGORIAS.map((c) => (
                            <button
                              key={c}
                              type="button"
                              onClick={() => setEditCat(c)}
                              className={`px-2.5 py-1 rounded-lg text-[11px] font-medium cursor-pointer border ${
                                editCat === c
                                  ? 'bg-[#7d2334] border-amber-200/40 text-amber-50'
                                  : 'bg-white/[0.03] border-white/10 text-indigo-200/75'
                              }`}
                            >
                              {c}
                            </button>
                          ))}
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={cancelEditing}
                            className="bia-btn-secondary min-h-[36px] px-3 rounded-xl text-xs text-indigo-100 inline-flex items-center gap-1 cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Cancelar</span>
                          </button>
                          <button
                            type="button"
                            disabled={savingEdit}
                            onClick={() => void saveEditing(item)}
                            className="bia-btn-amber min-h-[36px] px-3.5 rounded-xl text-xs font-semibold text-white inline-flex items-center gap-1 cursor-pointer disabled:opacity-55"
                          >
                            <Check className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{savingEdit ? 'Salvando...' : 'Salvar'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-3.5">
                      <button
                        type="button"
                        onClick={() => {
                          onClickSound?.();
                          void onToggleDone(item);
                        }}
                        aria-pressed={done}
                        aria-label={
                          done
                            ? `Desmarcar "${item.titulo}" como vivido`
                            : `Marcar "${item.titulo}" como vivido`
                        }
                        className={`mt-0.5 w-6 h-6 rounded-lg border shrink-0 flex items-center justify-center cursor-pointer transition-colors ${
                          done
                            ? 'bg-amber-300/22 border-amber-200/60 text-amber-100'
                            : 'bg-black/25 border-white/25 hover:border-amber-200/55 text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>

                      <div className="min-w-0 flex-1 space-y-1">
                        <p
                          className={`text-sm sm:text-[15px] leading-snug break-words ${
                            done
                              ? 'line-through text-indigo-200/50 decoration-amber-200/40'
                              : 'text-indigo-50'
                          }`}
                        >
                          {item.titulo}
                        </p>
                        <p className="text-[11px] bia-accent-text/90 font-medium">
                          {cat}
                          {done ? ' · já vivemos' : ''}
                        </p>
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditing(item)}
                          aria-label={`Editar "${item.titulo}"`}
                          className="min-h-[34px] min-w-[34px] rounded-lg text-indigo-200/60 hover:text-amber-100 hover:bg-white/5 flex items-center justify-center cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>

                        {confirmingDelete ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setConfirmDeleteId(null);
                                void onRemove(item);
                              }}
                              className="min-h-[32px] px-2.5 rounded-lg bg-rose-900/70 border border-rose-400/45 text-[11px] font-medium text-rose-100 cursor-pointer"
                            >
                              Remover
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              aria-label="Cancelar remoção"
                              className="min-h-[32px] min-w-[32px] rounded-lg text-indigo-200/70 hover:text-white flex items-center justify-center cursor-pointer"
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
                            aria-label={`Remover "${item.titulo}"`}
                            className="min-h-[34px] min-w-[34px] rounded-lg text-indigo-200/55 hover:text-rose-200 hover:bg-white/5 flex items-center justify-center cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </DepthSurface>
    </section>
  );
};
