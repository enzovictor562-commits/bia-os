export const MUSIC_REQUEST_PREFIX = '[PEDIDO DE MÚSICA] ';

export interface SongRequestValidation {
  valid: boolean;
  cleaned: string;
  error: string | null;
}

export function validateSongRequestInput(raw: string): SongRequestValidation {
  const cleaned = raw.trim();
  if (!cleaned) {
    return {
      valid: false,
      cleaned: '',
      error: 'Digite o nome da música antes de enviar.',
    };
  }
  return {
    valid: true,
    cleaned,
    error: null,
  };
}

export function formatMusicRequestMessage(raw: string): string {
  const cleaned = raw.trim();
  return `${MUSIC_REQUEST_PREFIX}${cleaned}`;
}
