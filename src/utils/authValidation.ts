export type AuthValidationReason = 'ok' | 'empty' | 'unauthorized';

export interface AuthValidationResult {
  valid: boolean;
  normalized: string;
  reason: AuthValidationReason;
  message: string | null;
}

const ALLOWED_NORMALIZED_NAMES = new Set(['ana beatriz', 'beatriz']);

/**
 * Normalizes a typed access name by trimming outer whitespace, collapsing internal
 * whitespace runs, converting to lowercase, and stripping Unicode diacritics/accents.
 */
export function normalizeEntryName(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ');
}

/**
 * Strictly validates portal entry against allowed names ("ana beatriz" or "beatriz").
 * Returns a discreet, warm Portuguese message on rejection without revealing credentials.
 */
export function validateBeatrizAccess(input: string): AuthValidationResult {
  const normalized = normalizeEntryName(input);

  if (!normalized) {
    return {
      valid: false,
      normalized,
      reason: 'empty',
      message: 'Escreva o seu nome antes de tentar abrir o cantinho.',
    };
  }

  if (!ALLOWED_NORMALIZED_NAMES.has(normalized)) {
    return {
      valid: false,
      normalized,
      reason: 'unauthorized',
      message: 'Acesso reservado apenas para quem este cantinho foi feito. Confira o nome digitado.',
    };
  }

  return {
    valid: true,
    normalized,
    reason: 'ok',
    message: null,
  };
}
