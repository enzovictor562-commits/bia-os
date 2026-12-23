export type RecadoAutor = 'Bia' | 'Enzo';

export interface RecadoArvoreRecord {
  id: number | string;
  texto: string;
  autor: string;
  ornamento_idx?: number | null;
  lido?: boolean | null;
  created_at?: string | null;
  isStarter?: boolean;
}

export type RoteiroCategoria = 'Comer' | 'Fazer' | 'Ouvir' | 'Assistir' | 'Momento';

export const ROTEIRO_CATEGORIAS: RoteiroCategoria[] = [
  'Comer',
  'Fazer',
  'Ouvir',
  'Assistir',
  'Momento',
];

export interface RoteiroItemRecord {
  id: number | string;
  titulo: string;
  categoria?: RoteiroCategoria | string | null;
  concluido?: boolean | null;
  created_at?: string | null;
}

export interface CoisaBoaRecord {
  id: number | string;
  texto: string;
  autor: string;
  created_at?: string | null;
}

export function normalizeCoupleAuthor(raw?: string | null): RecadoAutor {
  const cleaned = (raw ?? '').trim().toLowerCase();
  if (cleaned === 'enzo') return 'Enzo';
  return 'Bia';
}

export function validateRecadoInput(texto: string): {
  valid: boolean;
  cleaned: string;
  error: string | null;
} {
  const cleaned = texto.trim();
  if (!cleaned) {
    return {
      valid: false,
      cleaned: '',
      error: 'Escreva um recado curto antes de pendurar na árvore.',
    };
  }
  if (cleaned.length > 260) {
    return {
      valid: false,
      cleaned,
      error: 'Tente deixar o recado com até 260 caracteres.',
    };
  }
  return { valid: true, cleaned, error: null };
}

export function validateRoteiroInput(titulo: string): {
  valid: boolean;
  cleaned: string;
  error: string | null;
} {
  const cleaned = titulo.trim();
  if (!cleaned) {
    return {
      valid: false,
      cleaned: '',
      error: 'Escreva o que você quer incluir no roteiro.',
    };
  }
  if (cleaned.length > 140) {
    return {
      valid: false,
      cleaned,
      error: 'Use até 140 caracteres para manter a lista leve.',
    };
  }
  return { valid: true, cleaned, error: null };
}

export function normalizeRoteiroCategoria(raw?: string | null): RoteiroCategoria {
  const value = (raw ?? '').trim().toLowerCase();
  const match = ROTEIRO_CATEGORIAS.find((cat) => cat.toLowerCase() === value);
  return match ?? 'Momento';
}

export function validateCoisaBoaInput(texto: string): {
  valid: boolean;
  cleaned: string;
  error: string | null;
} {
  const cleaned = texto.trim();
  if (!cleaned) {
    return {
      valid: false,
      cleaned: '',
      error: 'Escreva um detalhe ou momento bom antes de guardar.',
    };
  }
  if (cleaned.length > 420) {
    return {
      valid: false,
      cleaned,
      error: 'Use até 420 caracteres para este registro.',
    };
  }
  return { valid: true, cleaned, error: null };
}

export function sortByNewest<T extends { created_at?: string | null; id: number | string }>(
  items: T[]
): T[] {
  return [...items].sort((a, b) => {
    const timeA = a.created_at ? Date.parse(a.created_at) : NaN;
    const timeB = b.created_at ? Date.parse(b.created_at) : NaN;
    if (Number.isFinite(timeA) && Number.isFinite(timeB) && timeA !== timeB) {
      return timeB - timeA;
    }
    const idA = Number(a.id);
    const idB = Number(b.id);
    if (Number.isFinite(idA) && Number.isFinite(idB) && idA !== idB) {
      return idB - idA;
    }
    return String(b.id).localeCompare(String(a.id));
  });
}

const SHORT_MONTHS_PT = [
  'jan',
  'fev',
  'mar',
  'abr',
  'mai',
  'jun',
  'jul',
  'ago',
  'set',
  'out',
  'nov',
  'dez',
];

export function formatRelativeDatePt(
  isoString?: string | null,
  now: Date = new Date()
): string {
  if (!isoString) return 'agora pouco';
  const parsed = new Date(isoString);
  if (Number.isNaN(parsed.getTime())) return 'recente';

  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const startEntry = new Date(
    parsed.getFullYear(),
    parsed.getMonth(),
    parsed.getDate()
  ).getTime();
  const dayDiff = Math.round((startToday - startEntry) / 86400000);

  if (dayDiff <= 0) return 'hoje';
  if (dayDiff === 1) return 'ontem';
  if (dayDiff > 1 && dayDiff < 7) return `há ${dayDiff} dias`;

  const day = String(parsed.getDate()).padStart(2, '0');
  const month = SHORT_MONTHS_PT[parsed.getMonth()] ?? '';
  if (parsed.getFullYear() === now.getFullYear()) {
    return `${day} de ${month}`;
  }
  return `${day} de ${month} de ${parsed.getFullYear()}`;
}

export const STARTER_ARVORE_RECADOS: RecadoArvoreRecord[] = [
  {
    id: 'starter-1',
    texto: 'Obrigado por rir das minhas piadas ruins mesmo quando o dia já tava pesado.',
    autor: 'Enzo',
    ornamento_idx: 0,
    lido: false,
    isStarter: true,
    created_at: '2026-12-20T21:10:00-03:00',
  },
  {
    id: 'starter-2',
    texto: 'Ainda acho graça de como a gente sempre encontra assunto do nada até ficar tarde.',
    autor: 'Enzo',
    ornamento_idx: 1,
    lido: false,
    isStarter: true,
    created_at: '2026-12-21T20:05:00-03:00',
  },
  {
    id: 'starter-3',
    texto: 'Que o próximo ano traga mais domingos devagar, comida boa e zero pressa.',
    autor: 'Enzo',
    ornamento_idx: 2,
    lido: false,
    isStarter: true,
    created_at: '2026-12-22T19:40:00-03:00',
  },
  {
    id: 'starter-4',
    texto: 'Se o fim de ano ficar corrido por aí, lembra de respirar um pouco. Tô por perto.',
    autor: 'Enzo',
    ornamento_idx: 3,
    lido: false,
    isStarter: true,
    created_at: '2026-12-22T22:15:00-03:00',
  },
  {
    id: 'starter-5',
    texto: 'Por mais risada boba no meio da conversa e menos preocupação à toa.',
    autor: 'Enzo',
    ornamento_idx: 4,
    lido: false,
    isStarter: true,
    created_at: '2026-12-23T08:00:00-03:00',
  },
];

/* ==========================================================================
 * Serialização via tabelas existentes do Supabase
 * - Roteiro da Próxima Ida -> MensagensBeatriz ("[ROTEIRO | CATEGORIA]")
 * - Caderno de Coisas Boas -> PromessasDeMeuAmor ("[COISAS_BOAS | BIA|ENZO]")
 * ========================================================================== */

const ROTEIRO_TITLE_RE = /^\[\s*ROTEIRO\s*\|\s*([^\]]+?)\s*\]\s*$/i;
const ROTEIRO_BODY_PREFIX_RE = /^\[\s*ROTEIRO\s*\|\s*([^\]]+?)\s*\]\s*/i;
const ROTEIRO_DONE_PREFIX_RE = /^\[\s*FEITO\s*\]\s*/i;

const COISAS_BOAS_PREFIX_RE = /^\[\s*COISAS_BOAS\s*\|\s*(BIA|ENZO)\s*\]\s*/i;

export function formatRoteiroMensagemTitle(categoria: RoteiroCategoria): string {
  const safe = normalizeRoteiroCategoria(categoria);
  return `[ROTEIRO | ${safe.toUpperCase()}]`;
}

export function formatRoteiroMensagemBody(titulo: string, concluido = false): string {
  const clean = titulo.replace(ROTEIRO_DONE_PREFIX_RE, '').trim();
  return concluido ? `[FEITO] ${clean}` : clean;
}

export function isRoteiroMensagem(row: {
  titulo_ou_contexto?: string | null;
  mensagem?: string | null;
}): boolean {
  const title = (row.titulo_ou_contexto ?? '').trim();
  const body = (row.mensagem ?? '').trim();
  return ROTEIRO_TITLE_RE.test(title) || ROTEIRO_BODY_PREFIX_RE.test(body);
}

export function parseRoteiroFromMensagem(row: {
  id: number | string;
  titulo_ou_contexto?: string | null;
  mensagem?: string | null;
  data_hora_brasilia?: string | null;
}): RoteiroItemRecord | null {
  const rawTitle = (row.titulo_ou_contexto ?? '').trim();
  const rawBody = (row.mensagem ?? '').trim();

  let catRaw: string | null = null;
  let bodyText = rawBody;

  const titleMatch = rawTitle.match(ROTEIRO_TITLE_RE);
  if (titleMatch) {
    catRaw = titleMatch[1] ?? null;
  } else {
    const bodyMatch = rawBody.match(ROTEIRO_BODY_PREFIX_RE);
    if (!bodyMatch) return null;
    catRaw = bodyMatch[1] ?? null;
    bodyText = rawBody.replace(ROTEIRO_BODY_PREFIX_RE, '').trim();
  }

  const concluido = ROTEIRO_DONE_PREFIX_RE.test(bodyText);
  const cleanTitulo = bodyText.replace(ROTEIRO_DONE_PREFIX_RE, '').trim();
  if (!cleanTitulo) return null;

  return {
    id: row.id,
    titulo: cleanTitulo,
    categoria: normalizeRoteiroCategoria(catRaw),
    concluido,
    created_at: row.data_hora_brasilia ?? null,
  };
}

export function formatCoisaBoaPromessaTexto(texto: string, autor: RecadoAutor): string {
  const cleanAutor = normalizeCoupleAuthor(autor);
  const cleanTexto = texto.replace(COISAS_BOAS_PREFIX_RE, '').trim();
  return `[COISAS_BOAS | ${cleanAutor.toUpperCase()}] ${cleanTexto}`;
}

export function isCoisaBoaPromessa(row: { texto?: string | null }): boolean {
  const text = (row.texto ?? '').trim();
  return COISAS_BOAS_PREFIX_RE.test(text);
}

export function parseCoisaBoaFromPromessa(row: {
  id: number | string;
  autor?: string | null;
  texto?: string | null;
  criado_em_brasilia?: string | null;
}): CoisaBoaRecord | null {
  const rawText = (row.texto ?? '').trim();
  const match = rawText.match(COISAS_BOAS_PREFIX_RE);
  if (!match) return null;

  const tagAutor = match[1] ? normalizeCoupleAuthor(match[1]) : normalizeCoupleAuthor(row.autor);
  const cleanTexto = rawText.replace(COISAS_BOAS_PREFIX_RE, '').trim();
  if (!cleanTexto) return null;

  return {
    id: row.id,
    texto: cleanTexto,
    autor: tagAutor,
    created_at: row.criado_em_brasilia ?? null,
  };
}

const COISAS_BOAS_TITLE_RE = /^\[\s*COISAS_BOAS\s*\|\s*(BIA|ENZO)\s*\]\s*$/i;

export function formatCoisaBoaMensagemTitle(autor: RecadoAutor): string {
  const cleanAutor = normalizeCoupleAuthor(autor);
  return `[COISAS_BOAS | ${cleanAutor.toUpperCase()}]`;
}

export function isCoisaBoaMensagem(row: {
  titulo_ou_contexto?: string | null;
  mensagem?: string | null;
}): boolean {
  const title = (row.titulo_ou_contexto ?? '').trim();
  const body = (row.mensagem ?? '').trim();
  return COISAS_BOAS_TITLE_RE.test(title) || COISAS_BOAS_PREFIX_RE.test(body);
}

export function parseCoisaBoaFromMensagem(row: {
  id: number | string;
  nome_digitado?: string | null;
  titulo_ou_contexto?: string | null;
  mensagem?: string | null;
  data_hora_brasilia?: string | null;
}): CoisaBoaRecord | null {
  const rawTitle = (row.titulo_ou_contexto ?? '').trim();
  const rawBody = (row.mensagem ?? '').trim();

  let autorRaw: string | null = null;
  let cleanTexto = rawBody;

  const titleMatch = rawTitle.match(COISAS_BOAS_TITLE_RE);
  if (titleMatch) {
    autorRaw = titleMatch[1] ?? row.nome_digitado ?? null;
  } else {
    const bodyMatch = rawBody.match(COISAS_BOAS_PREFIX_RE);
    if (!bodyMatch) return null;
    autorRaw = bodyMatch[1] ?? row.nome_digitado ?? null;
    cleanTexto = rawBody.replace(COISAS_BOAS_PREFIX_RE, '').trim();
  }

  if (!cleanTexto) return null;

  return {
    id: row.id,
    texto: cleanTexto,
    autor: normalizeCoupleAuthor(autorRaw),
    created_at: row.data_hora_brasilia ?? null,
  };
}


