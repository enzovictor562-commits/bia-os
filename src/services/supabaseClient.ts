import { createClient } from '@supabase/supabase-js';
import { getBrasiliaDateParts } from '../utils/brasiliaTime';
import { resolveSupabaseAnonKey, resolveSupabaseUrl } from '../utils/supabaseConfig';

export const SUPABASE_URL = resolveSupabaseUrl(import.meta.env?.VITE_SUPABASE_URL);
export const SUPABASE_ANON_KEY = resolveSupabaseAnonKey(import.meta.env?.VITE_SUPABASE_ANON_KEY);

// Explicitly disable browser session persistence so no login/session is saved in localStorage/cookies.
export const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

export interface AcaoBeatrizRow {
  id: number | string;
  nome_digitado: string;
  acao: string;
  detalhe: string | null;
  data_hora_br?: string | null;
  created_at?: string;
}

export interface PromessaDeMeuAmorRow {
  id: number | string;
  autor: string;
  texto: string;
  visibilidade: string;
  criado_em_brasilia: string;
}

export interface MensagemBeatrizRow {
  id: number | string;
  nome_digitado: string;
  titulo_ou_contexto: string;
  mensagem: string;
  data_hora_brasilia: string;
}

export interface OfensivaFoguinhoRow {
  id: number | string;
  dias_seguidos: number;
  ultimo_dia_brasilia: string | null;
}

export interface DictionaryEntryRow {
  id?: number | string;
  term: string;
  meaning: string | null;
  added_by: string;
  created_at?: string | null;
}

export interface ServiceResult<T> {
  data: T | null;
  error: string | null;
}

export async function logAcaoBeatriz(
  nomeDigitado: string,
  acao: string,
  detalhe: string
): Promise<ServiceResult<AcaoBeatrizRow>> {
  const brasilia = getBrasiliaDateParts();
  const dataHoraBr =
    brasilia.brShortDateTime ||
    `${brasilia.day}/${brasilia.month}/${brasilia.year} às ${String(brasilia.hour).padStart(2, '0')}:${String(brasilia.minute).padStart(2, '0')}`;
  try {
    const { data, error } = await supabase
      .from('AcoesBeatriz')
      .insert([
        {
          nome_digitado: nomeDigitado,
          acao: acao.trim(),
          detalhe: detalhe.trim(),
          data_hora_br: dataHoraBr,
        },
      ])
      .select()
      .single();

    if (error) {
      return { data: null, error: error.message };
    }
    return { data: data as AcaoBeatrizRow, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Falha ao conectar ao Supabase',
    };
  }
}

export async function fetchAcoesBeatriz(limit = 15): Promise<ServiceResult<AcaoBeatrizRow[]>> {
  try {
    const { data, error } = await supabase
      .from('AcoesBeatriz')
      .select('*')
      .order('id', { ascending: false })
      .limit(limit);

    if (error) {
      return { data: null, error: error.message };
    }
    return { data: (data ?? []) as AcaoBeatrizRow[], error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Falha ao carregar ações',
    };
  }
}

export async function fetchPromessas(): Promise<ServiceResult<PromessaDeMeuAmorRow[]>> {
  try {
    const { data, error } = await supabase
      .from('PromessasDeMeuAmor')
      .select('*')
      .order('id', { ascending: false })
      .limit(100);

    if (error) {
      return { data: null, error: error.message };
    }
    return { data: (data ?? []) as PromessaDeMeuAmorRow[], error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Falha ao carregar promessas',
    };
  }
}

export async function createPromessa(
  autor: string,
  texto: string,
  visibilidade: string
): Promise<ServiceResult<PromessaDeMeuAmorRow>> {
  const brasilia = getBrasiliaDateParts();
  try {
    const { data, error } = await supabase
      .from('PromessasDeMeuAmor')
      .insert([
        {
          autor,
          texto,
          visibilidade,
          criado_em_brasilia: brasilia.isoTimestamp,
        },
      ])
      .select()
      .single();

    if (error) {
      return { data: null, error: error.message };
    }
    return { data: data as PromessaDeMeuAmorRow, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Falha ao salvar plano/promessa',
    };
  }
}

export async function fetchMensagensBeatriz(): Promise<ServiceResult<MensagemBeatrizRow[]>> {
  try {
    const { data, error } = await supabase
      .from('MensagensBeatriz')
      .select('*')
      .order('id', { ascending: false })
      .limit(100);

    if (error) {
      return { data: null, error: error.message };
    }
    return { data: (data ?? []) as MensagemBeatrizRow[], error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Falha ao carregar mensagens',
    };
  }
}

export async function createMensagemBeatriz(
  nomeDigitado: string,
  tituloOuContexto: string,
  mensagem: string
): Promise<ServiceResult<MensagemBeatrizRow>> {
  const brasilia = getBrasiliaDateParts();
  try {
    const { data, error } = await supabase
      .from('MensagensBeatriz')
      .insert([
        {
          nome_digitado: nomeDigitado,
          titulo_ou_contexto: tituloOuContexto,
          mensagem,
          data_hora_brasilia: brasilia.isoTimestamp,
        },
      ])
      .select()
      .single();

    if (error) {
      return { data: null, error: error.message };
    }
    return { data: data as MensagemBeatrizRow, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Falha ao enviar mensagem',
    };
  }
}

export async function fetchOfensivaFoguinho(): Promise<ServiceResult<OfensivaFoguinhoRow | null>> {
  try {
    const { data, error } = await supabase
      .from('OfensivaFoguinho')
      .select('*')
      .order('id', { ascending: true })
      .limit(1);

    if (error) {
      return { data: null, error: error.message };
    }
    const row = Array.isArray(data) && data.length > 0 ? (data[0] as OfensivaFoguinhoRow) : null;
    return { data: row, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Falha ao carregar ofensiva',
    };
  }
}

export async function upsertOfensivaFoguinho(
  existingId: number | string | null | undefined,
  nextDays: number,
  todayIsoBrasilia: string
): Promise<ServiceResult<OfensivaFoguinhoRow>> {
  try {
    if (existingId !== null && existingId !== undefined) {
      const { data, error } = await supabase
        .from('OfensivaFoguinho')
        .update({
          dias_seguidos: nextDays,
          ultimo_dia_brasilia: todayIsoBrasilia,
        })
        .eq('id', existingId)
        .select()
        .single();

      if (error) {
        return { data: null, error: error.message };
      }
      return { data: data as OfensivaFoguinhoRow, error: null };
    }

    const { data, error } = await supabase
      .from('OfensivaFoguinho')
      .insert([
        {
          dias_seguidos: nextDays,
          ultimo_dia_brasilia: todayIsoBrasilia,
        },
      ])
      .select()
      .single();

    if (error) {
      return { data: null, error: error.message };
    }
    return { data: data as OfensivaFoguinhoRow, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Falha ao atualizar chama da conexão',
    };
  }
}

export async function fetchDictionaryEntries(): Promise<ServiceResult<DictionaryEntryRow[]>> {
  try {
    const orderedRes = await supabase
      .from('dictionary_entries')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(100);

    if (!orderedRes.error) {
      return { data: (orderedRes.data ?? []) as DictionaryEntryRow[], error: null };
    }

    const msg = orderedRes.error.message ?? '';
    const isMissingColumn =
      orderedRes.error.code === '42703' || /created_at/i.test(msg);
    if (!isMissingColumn) {
      return { data: null, error: msg };
    }

    // Fallback cleanly if table has no created_at column
    const fallbackRes = await supabase.from('dictionary_entries').select('*').limit(100);
    if (fallbackRes.error) {
      return { data: null, error: fallbackRes.error.message };
    }
    return { data: (fallbackRes.data ?? []) as DictionaryEntryRow[], error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Falha ao carregar o Nosso Dialeto',
    };
  }
}

export async function createDictionaryEntry(
  term: string,
  meaning: string,
  addedBy: 'Enzo' | 'Bia'
): Promise<ServiceResult<DictionaryEntryRow>> {
  try {
    const cleanTerm = term.trim();
    const cleanMeaning = meaning.trim();
    const { data, error } = await supabase
      .from('dictionary_entries')
      .insert([
        {
          term: cleanTerm,
          meaning: cleanMeaning,
          added_by: addedBy,
        },
      ])
      .select()
      .single();

    if (error) {
      return { data: null, error: error.message };
    }
    return { data: data as DictionaryEntryRow, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Falha ao guardar expressão no Nosso Dialeto',
    };
  }
}

export function subscribeDictionaryEntries(
  onInsert: (entry: DictionaryEntryRow) => void
): () => void {
  try {
    const channel = supabase
      .channel('dictionary_entries_realtime')
      .on(
        'postgres_changes',
        { event: 'INSERT', schema: 'public', table: 'dictionary_entries' },
        (payload) => {
          const row = payload.new as DictionaryEntryRow | undefined;
          if (row && typeof row.term === 'string') {
            onInsert(row);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel).catch(() => {});
    };
  } catch {
    return () => {};
  }
}

/* ==========================================================================
 * NOVOS BLOCOS — Árvore de Recados + operações em Promessas/Mensagens
 * ========================================================================== */

export interface RecadoArvoreRow {
  id: number | string;
  texto: string;
  autor: string;
  ornamento_idx?: number | null;
  lido?: boolean | null;
  created_at?: string | null;
}

export async function fetchRecadosArvore(): Promise<ServiceResult<RecadoArvoreRow[]>> {
  try {
    const orderedRes = await supabase
      .from('recados_arvore')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(60);

    if (!orderedRes.error) {
      return { data: (orderedRes.data ?? []) as RecadoArvoreRow[], error: null };
    }

    const msg = orderedRes.error.message ?? '';
    const isMissingColumn = orderedRes.error.code === '42703' || /created_at/i.test(msg);
    if (!isMissingColumn) {
      return { data: null, error: msg };
    }

    const fallbackRes = await supabase.from('recados_arvore').select('*').limit(60);
    if (fallbackRes.error) {
      return { data: null, error: fallbackRes.error.message };
    }
    return { data: (fallbackRes.data ?? []) as RecadoArvoreRow[], error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Falha ao carregar os recados da árvore',
    };
  }
}

export async function createRecadoArvore(
  texto: string,
  autor: 'Bia' | 'Enzo',
  ornamentoIdx: number
): Promise<ServiceResult<RecadoArvoreRow>> {
  try {
    const { data, error } = await supabase
      .from('recados_arvore')
      .insert([
        {
          texto: texto.trim(),
          autor,
          ornamento_idx: ornamentoIdx,
          lido: false,
        },
      ])
      .select()
      .single();

    if (error) {
      return { data: null, error: error.message };
    }
    return { data: data as RecadoArvoreRow, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Falha ao pendurar recado na árvore',
    };
  }
}

export async function markRecadoArvoreLido(
  id: number | string,
  lido = true
): Promise<ServiceResult<RecadoArvoreRow>> {
  try {
    const { data, error } = await supabase
      .from('recados_arvore')
      .update({ lido })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return { data: null, error: error.message };
    }
    return { data: data as RecadoArvoreRow, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Falha ao atualizar leitura do recado',
    };
  }
}

export async function updateMensagemBeatriz(
  id: number | string,
  patch: { titulo_ou_contexto?: string; mensagem?: string }
): Promise<ServiceResult<MensagemBeatrizRow>> {
  try {
    const { data, error } = await supabase
      .from('MensagensBeatriz')
      .update(patch)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      return { data: null, error: error.message };
    }
    return { data: data as MensagemBeatrizRow, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Falha ao atualizar mensagem',
    };
  }
}

export async function deleteMensagemBeatriz(id: number | string): Promise<ServiceResult<boolean>> {
  try {
    const { error } = await supabase.from('MensagensBeatriz').delete().eq('id', id);
    if (error) {
      return { data: null, error: error.message };
    }
    return { data: true, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Falha ao remover mensagem',
    };
  }
}

export async function deletePromessa(id: number | string): Promise<ServiceResult<boolean>> {
  try {
    const { error } = await supabase.from('PromessasDeMeuAmor').delete().eq('id', id);
    if (error) {
      return { data: null, error: error.message };
    }
    return { data: true, error: null };
  } catch (err) {
    return {
      data: null,
      error: err instanceof Error ? err.message : 'Falha ao remover promessa',
    };
  }
}
