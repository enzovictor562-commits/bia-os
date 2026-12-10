import { createClient } from '@supabase/supabase-js';
import { getBrasiliaDateParts } from '../utils/brasiliaTime';

export const SUPABASE_URL = 'https://qzkrphgdjpawxschhvnj.supabase.co';
export const SUPABASE_ANON_KEY = 'sb_publishable_64xDppkSIaXX2L-W0Soyyg_GewQJzrg';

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
      .limit(50);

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
      .limit(30);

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
