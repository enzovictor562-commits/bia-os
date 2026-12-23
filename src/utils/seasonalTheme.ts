export type ThemeOverrideMode = 'auto' | 'christmas' | 'default';
export type ResolvedTheme = 'christmas' | 'default';

/**
 * Returns true when the user's local calendar date falls within
 * the intimate Christmas window (December 1 through December 25 inclusive).
 * Starting December 26 (and in all other months), returns false automatically
 * so BiaOS reverts cleanly to its standard theme without manual intervention.
 */
export function isChristmasSeason(date: Date = new Date()): boolean {
  const month = date.getMonth(); // 0-indexed: 11 = December
  const day = date.getDate(); // 1..31
  return month === 11 && day >= 1 && day <= 25;
}

/**
 * Resolves the active visual theme from the local date and an optional
 * manual override ('auto' is always the initial default).
 */
export function resolveThemeMode(
  date: Date = new Date(),
  override: ThemeOverrideMode = 'auto'
): ResolvedTheme {
  if (override === 'christmas') return 'christmas';
  if (override === 'default') return 'default';
  return isChristmasSeason(date) ? 'christmas' : 'default';
}

export function getNextThemeOverride(current: ThemeOverrideMode): ThemeOverrideMode {
  if (current === 'auto') return 'default';
  if (current === 'default') return 'christmas';
  return 'auto';
}

export function getThemeOverrideLabel(
  override: ThemeOverrideMode,
  resolved: ResolvedTheme
): string {
  if (override === 'christmas') return 'Natal (manual)';
  if (override === 'default') return 'Padrão (manual)';
  return resolved === 'christmas' ? 'Noite de Natal' : 'Tema padrão';
}

/**
 * Milliseconds until the next local midnight so an open tab automatically
 * transitions from Dec 25 to Dec 26 without needing a page refresh.
 */
export function msUntilNextLocalMidnight(now: Date = new Date()): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 2, 0);
  return Math.max(1000, next.getTime() - now.getTime());
}
