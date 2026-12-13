export const DEFAULT_SUPABASE_URL = 'https://qzkrphgdjpawxschhvnj.supabase.co';
export const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_64xDppkSIaXX2L-W0Soyyg_GewQJzrg';

function stripWrapperCharacters(raw: string): string {
  let value = raw.trim();
  // Handle markdown links like [text](https://...) or [https://...]
  const mdLinkMatch = /^\[[^\]]*\]\((https?:\/\/[^)\s]+)\)$/i.exec(value);
  if (mdLinkMatch?.[1]) {
    return mdLinkMatch[1].trim();
  }
  // Strip repeated outer quotes or square brackets
  for (let i = 0; i < 3; i++) {
    value = value
      .replace(/^["'\[\(]+/, '')
      .replace(/["'\]\)]+$/, '')
      .trim();
  }
  return value;
}

export function resolveSupabaseUrl(rawUrl?: string | null): string {
  if (!rawUrl || typeof rawUrl !== 'string') {
    return DEFAULT_SUPABASE_URL;
  }

  const cleaned = stripWrapperCharacters(rawUrl);
  if (!cleaned || /your-project-id/i.test(cleaned)) {
    return DEFAULT_SUPABASE_URL;
  }

  try {
    const parsed = new URL(cleaned);
    if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
      return parsed.origin;
    }
  } catch {
    return DEFAULT_SUPABASE_URL;
  }

  return DEFAULT_SUPABASE_URL;
}

export function resolveSupabaseAnonKey(rawKey?: string | null): string {
  if (!rawKey || typeof rawKey !== 'string') {
    return DEFAULT_SUPABASE_ANON_KEY;
  }

  const cleaned = stripWrapperCharacters(rawKey);
  if (!cleaned || /your-supabase-/i.test(cleaned)) {
    return DEFAULT_SUPABASE_ANON_KEY;
  }

  return cleaned;
}
