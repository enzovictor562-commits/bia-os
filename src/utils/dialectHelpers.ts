import type { DictionaryEntryRow } from '../services/supabaseClient';

export type DialectAuthor = 'Enzo' | 'Bia';

export interface DialectInputValidation {
  valid: boolean;
  cleanTerm: string;
  cleanMeaning: string;
  error?: string;
}

export function validateDialectInput(
  term: string,
  meaning: string
): DialectInputValidation {
  const cleanTerm = term.trim();
  const cleanMeaning = meaning.trim();

  if (!cleanTerm) {
    return {
      valid: false,
      cleanTerm: '',
      cleanMeaning,
      error: 'Escreva a palavra ou expressão nossa antes de guardar.',
    };
  }

  if (cleanTerm.length > 80) {
    return {
      valid: false,
      cleanTerm,
      cleanMeaning,
      error: 'Use até 80 caracteres para o termo.',
    };
  }

  return {
    valid: true,
    cleanTerm,
    cleanMeaning,
  };
}

export function normalizeDialectAuthor(raw?: string | null): DialectAuthor {
  const value = (raw ?? '').trim().toLowerCase();
  if (value === 'enzo') return 'Enzo';
  return 'Bia';
}

export function mergeDialectEntries(
  existing: DictionaryEntryRow[],
  incoming: DictionaryEntryRow
): DictionaryEntryRow[] {
  const incomingId = incoming.id !== undefined && incoming.id !== null ? String(incoming.id) : null;
  const incomingTerm = incoming.term.trim().toLowerCase();
  const incomingAuthor = normalizeDialectAuthor(incoming.added_by);

  const alreadyExists = existing.some((item) => {
    if (incomingId && item.id !== undefined && item.id !== null && String(item.id) === incomingId) {
      return true;
    }
    return (
      !incomingId &&
      item.term.trim().toLowerCase() === incomingTerm &&
      normalizeDialectAuthor(item.added_by) === incomingAuthor
    );
  });

  if (alreadyExists) {
    return existing;
  }

  return [incoming, ...existing];
}
