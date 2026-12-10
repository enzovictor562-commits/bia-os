import test from 'node:test';
import assert from 'node:assert/strict';
import {
  INITIAL_OFENSIVA_DAYS,
  computeStreakState,
  diffIsoDays,
  drawNextCycleItem,
  formatBrasiliaDateBr,
  formatBrasiliaTimestamp,
  getBrasiliaDateParts,
  getBrasiliaGreeting,
  getDailyBeatrizMetrics,
  getDeterministicDailyIndex,
  normalizeBrasiliaDateToIso,
} from './brasiliaTime';

test('getBrasiliaDateParts converts UTC date to America/Sao_Paulo (-03:00)', () => {
  // 2026-12-10T01:30:00Z is 2026-12-09 22:30:00 in Brasília (-03:00)
  const utcDate = new Date('2026-12-10T01:30:00.000Z');
  const parts = getBrasiliaDateParts(utcDate);

  assert.equal(parts.isoDate, '2026-12-09');
  assert.equal(parts.hour, 22);
  assert.equal(parts.minute, 30);
  assert.equal(parts.isoTimestamp, '2026-12-09T22:30:00-03:00');
  assert.equal(parts.displayDateTime, '09/12/2026 22:30:00');
  assert.equal(parts.brShortDateTime, '09/12/2026 às 22:30');
  assert.match(parts.brShortDateTime, /^\d{2}\/\d{2}\/\d{4} às \d{2}:\d{2}$/);
});

test('getBrasiliaGreeting returns period-accurate Portuguese greetings', () => {
  assert.match(getBrasiliaGreeting(8, 'Bia').title, /Bom dia, Bia/);
  assert.match(getBrasiliaGreeting(14, 'Bia').title, /Boa tarde, Bia/);
  assert.match(getBrasiliaGreeting(20, 'Bia').title, /Boa noite, Bia/);
  assert.match(getBrasiliaGreeting(2, 'Bia').title, /Madrugada tranquila, Bia/);
});

test('computeStreakState handles 7-day start, valid next day, missed day reset to 0, and DD/MM/YYYY format', () => {
  assert.equal(INITIAL_OFENSIVA_DAYS, 7);
  assert.equal(normalizeBrasiliaDateToIso('08/12/2026'), '2026-12-08');
  assert.equal(formatBrasiliaDateBr('2026-12-10'), '10/12/2026');

  const empty = computeStreakState(0, null, '2026-12-10');
  assert.equal(empty.currentDays, 0);
  assert.equal(empty.canLightToday, true);
  assert.equal(empty.nextDaysIfLit, 1);
  assert.equal(empty.shouldPersistResetToZero, false);

  const sameDay = computeStreakState(7, '2026-12-10', '2026-12-10');
  assert.equal(sameDay.currentDays, 7);
  assert.equal(sameDay.litToday, true);
  assert.equal(sameDay.canLightToday, false);
  assert.equal(sameDay.shouldPersistResetToZero, false);

  const yesterday = computeStreakState(7, '2026-12-10', '2026-12-11');
  assert.equal(yesterday.currentDays, 7);
  assert.equal(yesterday.litToday, false);
  assert.equal(yesterday.canLightToday, true);
  assert.equal(yesterday.nextDaysIfLit, 8);
  assert.equal(yesterday.shouldPersistResetToZero, false);

  const missedNextDay = computeStreakState(7, '2026-12-10', '2026-12-12');
  assert.equal(missedNextDay.currentDays, 0);
  assert.equal(missedNextDay.canLightToday, true);
  assert.equal(missedNextDay.nextDaysIfLit, 1);
  assert.equal(missedNextDay.shouldPersistResetToZero, true);

  const missedWithBrDate = computeStreakState(7, '08/12/2026', '2026-12-10');
  assert.equal(missedWithBrDate.currentDays, 0);
  assert.equal(missedWithBrDate.shouldPersistResetToZero, true);
});

test('drawNextCycleItem never repeats until all 12 items are drawn', () => {
  let used: number[] = [];
  const seen = new Set<number>();

  for (let step = 0; step < 12; step++) {
    const res = drawNextCycleItem(12, used, 0.35);
    assert.equal(seen.has(res.pickedIndex), false);
    seen.add(res.pickedIndex);
    used = res.nextUsedIndices;
    assert.equal(res.cycleCompleted, step === 11);
  }

  assert.equal(seen.size, 12);

  // Next spin starts a fresh cycle cleanly
  const nextCycle = drawNextCycleItem(12, used, 0.5);
  assert.equal(nextCycle.nextUsedIndices.length, 1);
  assert.equal(nextCycle.cycleCompleted, false);
});

test('getDeterministicDailyIndex stays stable for the same Brasília date', () => {
  const a = getDeterministicDailyIndex('2026-12-09', 10);
  const b = getDeterministicDailyIndex('2026-12-09', 10);
  assert.equal(a, b);
  assert.ok(a >= 0 && a < 10);
});

test('diffIsoDays and formatBrasiliaTimestamp work reliably', () => {
  assert.equal(diffIsoDays('2026-12-08', '2026-12-09'), 1);
  assert.equal(formatBrasiliaTimestamp('2026-12-10T01:15:00.000Z'), '09/12/2026 22:15');
});

test('getDailyBeatrizMetrics returns deterministic daily gauges and rotates by calendar date', () => {
  const dec10 = getDailyBeatrizMetrics('2026-12-10', 12, 5);
  const dec10Again = getDailyBeatrizMetrics('2026-12-10', 12, 5);
  const dec11 = getDailyBeatrizMetrics('2026-12-11', 12, 5);

  assert.deepEqual(dec10, dec10Again);
  assert.equal(dec10.metrics.length, 4);
  assert.equal(dec10.metrics[0].label, 'Beleza da Beatriz hoje');
  assert.equal(dec10.metrics[1].label, 'Paciência da Beatriz hoje');
  assert.equal(dec10.metrics[0].percent, 1_000_000_000);
  assert.equal(dec10.metrics[0].displayPercent, '1.000.000.000%');
  assert.equal(dec10.metrics[0].barFillPercent, 100);
  assert.ok(dec10.metrics[1].percent >= 68 && dec10.metrics[1].percent <= 96);
  assert.notEqual(JSON.stringify(dec10), JSON.stringify(dec11));
});
