export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  approxYears: number;
  approxMonths: number;
  approxDays: number;
  totalMsRemaining: number;
  isComplete: boolean;
}

/**
 * Target milestone requested by Beatriz: July 23, 2035 at 00:00:00 in the user's local timezone.
 */
export function getBeatrizMilestoneTarget(referenceYear = 2035): Date {
  return new Date(referenceYear, 6, 23, 0, 0, 0, 0); // Month 6 = July
}

/**
 * Computes remaining time to July 23, 2035 in the local timezone using a single diffMs.
 * Strictly clamps at zero once the date is reached — never returns negative values.
 */
export function computeCountdownTo2035(
  now: Date = new Date(),
  targetDate: Date = getBeatrizMilestoneTarget(2035)
): CountdownParts {
  const rawDiff = targetDate.getTime() - now.getTime();
  const diffMs = Number.isFinite(rawDiff) ? Math.max(0, rawDiff) : 0;

  if (diffMs === 0) {
    return {
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
      approxYears: 0,
      approxMonths: 0,
      approxDays: 0,
      totalMsRemaining: 0,
      isComplete: true,
    };
  }

  const totalSeconds = Math.floor(diffMs / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const remAfterDays = totalSeconds % 86400;
  const hours = Math.floor(remAfterDays / 3600);
  const remAfterHours = remAfterDays % 3600;
  const minutes = Math.floor(remAfterHours / 60);
  const seconds = remAfterHours % 60;

  // Approximate breakdown derived directly from total days (average solar year & month).
  let approxYears = Math.floor(days / 365.25);
  const remAfterYears = Math.max(0, days - approxYears * 365.25);
  let approxMonths = Math.floor(remAfterYears / 30.4375);
  if (approxMonths >= 12) {
    approxYears += 1;
    approxMonths = 0;
  }
  const approxDays = Math.max(0, Math.floor(remAfterYears - approxMonths * 30.4375));

  return {
    days,
    hours,
    minutes,
    seconds,
    approxYears,
    approxMonths,
    approxDays,
    totalMsRemaining: diffMs,
    isComplete: false,
  };
}

export function formatApproxDurationPtBr(parts: Pick<CountdownParts, 'approxYears' | 'approxMonths' | 'approxDays'>): string {
  const chunks: string[] = [];
  if (parts.approxYears > 0) {
    chunks.push(`${parts.approxYears} ${parts.approxYears === 1 ? 'ano' : 'anos'}`);
  }
  if (parts.approxMonths > 0) {
    chunks.push(`${parts.approxMonths} ${parts.approxMonths === 1 ? 'mês' : 'meses'}`);
  }
  if (parts.approxDays > 0 || chunks.length === 0) {
    chunks.push(`${parts.approxDays} ${parts.approxDays === 1 ? 'dia' : 'dias'}`);
  }

  if (chunks.length === 1) return chunks[0];
  if (chunks.length === 2) return `${chunks[0]} e ${chunks[1]}`;
  return `${chunks[0]}, ${chunks[1]} e ${chunks[2]}`;
}

export function formatDaysPtBr(days: number): string {
  const safe = Math.max(0, Math.floor(days));
  return new Intl.NumberFormat('pt-BR').format(safe);
}

export function padTwo(value: number): string {
  return String(Math.max(0, Math.floor(value))).padStart(2, '0');
}
