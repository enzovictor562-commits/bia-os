export const BRASILIA_TIMEZONE = 'America/Sao_Paulo';

export interface BrasiliaDateParts {
  year: string;
  month: string;
  day: string;
  hour: number;
  minute: number;
  second: number;
  isoDate: string; // YYYY-MM-DD
  timeText: string; // HH:mm:ss
  displayDateTime: string; // DD/MM/YYYY HH:mm:ss
  brShortDateTime: string; // DD/MM/AAAA às HH:mm
  isoTimestamp: string; // YYYY-MM-DDTHH:mm:ss-03:00
}

/**
 * Extracts date and time parts strictly in America/Sao_Paulo (-03:00).
 */
export function getBrasiliaDateParts(date: Date = new Date()): BrasiliaDateParts {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    timeZone: BRASILIA_TIMEZONE,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const parts = formatter.formatToParts(date);
  const get = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((p) => p.type === type)?.value ?? '00';

  const year = get('year');
  const month = get('month');
  const day = get('day');
  const rawHour = get('hour');
  const hourStr = rawHour === '24' ? '00' : rawHour;
  const minuteStr = get('minute');
  const secondStr = get('second');

  const isoDate = `${year}-${month}-${day}`;
  const timeText = `${hourStr}:${minuteStr}:${secondStr}`;
  const displayDateTime = `${day}/${month}/${year} ${timeText}`;
  const brShortDateTime = `${day}/${month}/${year} às ${hourStr}:${minuteStr}`;
  const isoTimestamp = `${isoDate}T${timeText}-03:00`;

  return {
    year,
    month,
    day,
    hour: Number(hourStr),
    minute: Number(minuteStr),
    second: Number(secondStr),
    isoDate,
    timeText,
    displayDateTime,
    brShortDateTime,
    isoTimestamp,
  };
}

/**
 * Formats any ISO string or Date for display in Brasília timezone (DD/MM/YYYY HH:mm).
 * If already a DD/MM/YYYY string or custom Brasília string that isn't ISO-parseable, returns safely.
 */
export function formatBrasiliaTimestamp(input?: string | Date | null): string {
  if (!input) return '--/--/---- --:--';
  if (input instanceof Date) {
    const p = getBrasiliaDateParts(input);
    return `${p.day}/${p.month}/${p.year} ${String(p.hour).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}`;
  }
  const trimmed = input.trim();
  if (/^\d{2}\/\d{2}\/\d{4}/.test(trimmed)) {
    return trimmed;
  }
  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) {
    return trimmed;
  }
  const p = getBrasiliaDateParts(parsed);
  return `${p.day}/${p.month}/${p.year} ${String(p.hour).padStart(2, '0')}:${String(p.minute).padStart(2, '0')}`;
}

/**
 * Returns a romantic dynamic greeting based on Brasília hour (0-23).
 */
export function getBrasiliaGreeting(hour: number, userName?: string): {
  title: string;
  subtitle: string;
} {
  const cleanName = userName?.trim() || 'Beatriz';
  if (hour >= 5 && hour < 12) {
    return {
      title: `Bom dia, ${cleanName}`,
      subtitle: 'O sistema acordou pensando em você. Que o seu dia seja leve e cheio de carinho.',
    };
  }
  if (hour >= 12 && hour < 18) {
    return {
      title: `Boa tarde, ${cleanName}`,
      subtitle: 'Pausa rápida na rotina só para lembrar que eu te admiro demais.',
    };
  }
  if (hour >= 18 && hour <= 23) {
    return {
      title: `Boa noite, ${cleanName}`,
      subtitle: 'Hora de desacelerar. Esse cantinho é todo seu para descansar e sorrir.',
    };
  }
  return {
    title: `Madrugada tranquila, ${cleanName}`,
    subtitle: 'Se o sono não veio ainda, deixa eu te fazer companhia por aqui.',
  };
}

/**
 * Deterministic daily index from Brasília YYYY-MM-DD date string.
 */
export function getDeterministicDailyIndex(isoDate: string, totalItems: number): number {
  if (totalItems <= 0) return 0;
  let hash = 0;
  for (let i = 0; i < isoDate.length; i++) {
    hash = (hash * 31 + isoDate.charCodeAt(i)) >>> 0;
  }
  return hash % totalItems;
}

export const INITIAL_OFENSIVA_DAYS = 7;

/**
 * Normalizes either YYYY-MM-DD (or ISO timestamp) or DD/MM/YYYY into YYYY-MM-DD.
 */
export function normalizeBrasiliaDateToIso(input?: string | null): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
  if (isoMatch) {
    return `${isoMatch[1]}-${isoMatch[2]}-${isoMatch[3]}`;
  }
  const brMatch = /^(\d{2})\/(\d{2})\/(\d{4})/.exec(trimmed);
  if (brMatch) {
    return `${brMatch[3]}-${brMatch[2]}-${brMatch[1]}`;
  }
  return null;
}

/**
 * Formats a YYYY-MM-DD or DD/MM/YYYY date string cleanly as DD/MM/YYYY.
 */
export function formatBrasiliaDateBr(input?: string | null): string {
  const iso = normalizeBrasiliaDateToIso(input);
  if (!iso) return '--/--/----';
  const [y, m, d] = iso.split('-');
  return `${d}/${m}/${y}`;
}

/**
 * Computes day difference (in whole days) between two YYYY-MM-DD strings.
 */
export function diffIsoDays(fromIsoDate: string, toIsoDate: string): number {
  const [y1, m1, d1] = fromIsoDate.split('-').map(Number);
  const [y2, m2, d2] = toIsoDate.split('-').map(Number);
  if (!y1 || !m1 || !d1 || !y2 || !m2 || !d2) return 0;
  const utc1 = Date.UTC(y1, m1 - 1, d1);
  const utc2 = Date.UTC(y2, m2 - 1, d2);
  return Math.round((utc2 - utc1) / 86_400_000);
}

export interface StreakComputation {
  currentDays: number;
  litToday: boolean;
  canLightToday: boolean;
  nextDaysIfLit: number;
  shouldPersistResetToZero: boolean;
  statusLabel: string;
}

/**
 * Safely computes OfensivaFoguinho state.
 * - Starts from saved days when lit today (delta <= 0) or yesterday (delta === 1).
 * - Resets to 0 (and flags shouldPersistResetToZero: true) if a full Brasília day passed without lighting (delta > 1).
 */
export function computeStreakState(
  diasSeguidos: number | null | undefined,
  ultimoDiaBrasilia: string | null | undefined,
  todayIsoBrasilia: string
): StreakComputation {
  const safeDays =
    typeof diasSeguidos === 'number' && Number.isFinite(diasSeguidos) && diasSeguidos > 0
      ? Math.floor(diasSeguidos)
      : 0;

  const normalizedLast = normalizeBrasiliaDateToIso(ultimoDiaBrasilia);

  if (safeDays === 0 || !normalizedLast) {
    return {
      currentDays: 0,
      litToday: false,
      canLightToday: true,
      nextDaysIfLit: 1,
      shouldPersistResetToZero: false,
      statusLabel: 'Sequência zerada, acenda hoje para iniciar 1 dia',
    };
  }

  const delta = diffIsoDays(normalizedLast, todayIsoBrasilia);

  if (delta <= 0) {
    return {
      currentDays: safeDays,
      litToday: true,
      canLightToday: false,
      nextDaysIfLit: safeDays,
      shouldPersistResetToZero: false,
      statusLabel: 'Chama acesa hoje · sincronizada em Brasília',
    };
  }

  if (delta === 1) {
    return {
      currentDays: safeDays,
      litToday: false,
      canLightToday: true,
      nextDaysIfLit: safeDays + 1,
      shouldPersistResetToZero: false,
      statusLabel: 'Pronta para manter a sequência viva hoje',
    };
  }

  return {
    currentDays: 0,
    litToday: false,
    canLightToday: true,
    nextDaysIfLit: 1,
    shouldPersistResetToZero: true,
    statusLabel: 'Passou um dia sem acender, sequência voltou para 0 dias',
  };
}

/**
 * Picks the next non-repeating index from a cycle of `total` items.
 * When all items are used, resets the cycle cleanly.
 */
export function drawNextCycleItem(
  total: number,
  usedIndices: number[],
  randomValue: number = Math.random()
): {
  pickedIndex: number;
  nextUsedIndices: number[];
  cycleCompleted: boolean;
} {
  if (total <= 0) {
    return { pickedIndex: 0, nextUsedIndices: [], cycleCompleted: false };
  }

  const validUsed = usedIndices.filter((i) => i >= 0 && i < total);
  const pool =
    validUsed.length >= total
      ? Array.from({ length: total }, (_, i) => i)
      : Array.from({ length: total }, (_, i) => i).filter((i) => !validUsed.includes(i));

  const clampedRandom = Math.min(0.999999, Math.max(0, randomValue));
  const pickedIndex = pool[Math.floor(clampedRandom * pool.length)];

  const baseUsed = validUsed.length >= total ? [] : validUsed;
  const nextUsedIndices = [...baseUsed, pickedIndex];
  const cycleCompleted = nextUsedIndices.length >= total;

  return {
    pickedIndex,
    nextUsedIndices,
    cycleCompleted,
  };
}

export interface DailyMetricItem {
  id: 'beleza' | 'paciencia' | 'encanto' | 'vontade';
  label: string;
  percent: number;
  displayPercent: string;
  barFillPercent: number;
  note: string;
  barGradientClass: string;
}

export interface DailyBeatrizSnapshot {
  atmosphereLabel: string;
  atmosphereMessage: string;
  dailyHighlightIndex: number;
  dailyTransmissionIndex: number;
  metrics: DailyMetricItem[];
}

const DAILY_ATMOSPHERES = [
  {
    label: 'Dia leve de cumplicidade',
    message: 'Hoje o clima pede conversa sem pressa, risada fácil e aquele carinho que só a gente entende.',
  },
  {
    label: 'Dia de admiração silenciosa',
    message: 'Mesmo na correria das horas, tudo fica mais bonito quando eu lembro que caminho ao teu lado.',
  },
  {
    label: 'Dia de doçura e atenção',
    message: 'Um lembrete tranquilo de que você merece gentileza, escuta atenta e zero peso nos ombros hoje.',
  },
  {
    label: 'Dia de saudade boa',
    message: 'Contando as horas para diminuir a distância e transformar conversa em abraço apertado.',
  },
  {
    label: 'Dia de planos e sorrisos',
    message: 'A sensação gostosa de saber que o melhor da nossa história ainda está esperando pela gente.',
  },
];

const DAILY_BELEZA_NOTES = [
  'Bateu 1 bilhão por cento, porque 100% ficou pequeno demais para o quanto você é linda.',
  'Escala no teto em 1 bilhão por cento: beleza natural que ilumina até os dias mais comuns.',
  'Marco máximo de 1 bilhão por cento, impossível olhar para você e não sorrir na mesma hora.',
  'Registro no limite de 1 bilhão por cento: charme único nos detalhes que só você tem.',
  'Fixado em 1 bilhão por cento hoje e sempre, sem chance de existir escala maior para você.',
];

const DAILY_PACIENCIA_NOTES = [
  'Alta e serena hoje: ótimo dia para boas risadas juntos.',
  'Equilibrada, mas merece carinho extra e zero aborrecimento.',
  'No limite saudável: pede abraço, calma e algo gostoso pra comer.',
  'Modo reserva estratégica: resposta rápida e cafuné recomendados!',
  'Tranquila e firme: você merece toda leveza do mundo hoje.',
];

const DAILY_ENCANTO_NOTES = [
  'Basta um sorriso seu para mudar o humor do meu dia inteiro.',
  'Olhar calmo e jeito doce em perfeita sintonia hoje.',
  'Cada expressão sua continua sendo a minha cena favorita.',
  'Brilho próprio que torna qualquer conversa especial.',
];

const DAILY_VONTADE_NOTES = [
  'Vontade enorme de largar tudo só para ficar perto de você.',
  'Modo companhia ativado: qualquer programa melhora contigo.',
  'Saudade alta pedindo tempo de qualidade sem olhar no relógio.',
  'Coração tranquilo, mas já contando os minutos para o próximo encontro.',
];

/**
 * Computes deterministic daily gauges and atmosphere strictly from Brasília calendar date (YYYY-MM-DD).
 * Beleza da Beatriz hoje is fixed at 1.000.000.000% (1 bilhão %); the remaining gauges rotate daily at 00:00 America/Sao_Paulo.
 */
export function getDailyBeatrizMetrics(
  isoDate: string,
  motivosCount: number = 12,
  transmissionsCount: number = 5
): DailyBeatrizSnapshot {
  const seed = (salt: number): number => {
    let h = 2166136261 ^ salt;
    for (let i = 0; i < isoDate.length; i++) {
      h ^= isoDate.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return h >>> 0;
  };

  const atmo = DAILY_ATMOSPHERES[seed(11) % DAILY_ATMOSPHERES.length];
  const belezaPct = 1_000_000_000;
  const pacienciaPct = 68 + (seed(37) % 29); // 68% to 96%
  const encantoPct = 94 + (seed(53) % 7); // 94% to 100%
  const vontadePct = 88 + (seed(71) % 13); // 88% to 100%

  return {
    atmosphereLabel: atmo.label,
    atmosphereMessage: atmo.message,
    dailyHighlightIndex: getDeterministicDailyIndex(isoDate, motivosCount),
    dailyTransmissionIndex: getDeterministicDailyIndex(`${isoDate}-tx`, transmissionsCount),
    metrics: [
      {
        id: 'beleza',
        label: 'Beleza da Beatriz hoje',
        percent: belezaPct,
        displayPercent: '1.000.000.000%',
        barFillPercent: 100,
        note: DAILY_BELEZA_NOTES[seed(101) % DAILY_BELEZA_NOTES.length],
        barGradientClass: 'from-rose-400 via-fuchsia-400 to-amber-200',
      },
      {
        id: 'paciencia',
        label: 'Paciência da Beatriz hoje',
        percent: pacienciaPct,
        displayPercent: `${pacienciaPct}%`,
        barFillPercent: pacienciaPct,
        note: DAILY_PACIENCIA_NOTES[seed(131) % DAILY_PACIENCIA_NOTES.length],
        barGradientClass: 'from-cyan-400 via-sky-400 to-indigo-300',
      },
      {
        id: 'encanto',
        label: 'Encanto do sorriso hoje',
        percent: encantoPct,
        displayPercent: `${encantoPct}%`,
        barFillPercent: encantoPct,
        note: DAILY_ENCANTO_NOTES[seed(157) % DAILY_ENCANTO_NOTES.length],
        barGradientClass: 'from-violet-400 via-fuchsia-400 to-rose-300',
      },
      {
        id: 'vontade',
        label: 'Vontade de ficar junto hoje',
        percent: vontadePct,
        displayPercent: `${vontadePct}%`,
        barFillPercent: vontadePct,
        note: DAILY_VONTADE_NOTES[seed(181) % DAILY_VONTADE_NOTES.length],
        barGradientClass: 'from-amber-300 via-rose-400 to-fuchsia-400',
      },
    ],
  };
}
