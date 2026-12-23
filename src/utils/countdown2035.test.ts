import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCountdownTo2035,
  formatApproxDurationPtBr,
  formatDaysPtBr,
  getBeatrizMilestoneTarget,
  padTwo,
} from './countdown2035.ts';

test('getBeatrizMilestoneTarget resolves to July 23, 2035 00:00:00 local time', () => {
  const target = getBeatrizMilestoneTarget();
  assert.equal(target.getFullYear(), 2035);
  assert.equal(target.getMonth(), 6);
  assert.equal(target.getDate(), 23);
  assert.equal(target.getHours(), 0);
  assert.equal(target.getMinutes(), 0);
  assert.equal(target.getSeconds(), 0);
});

test('computeCountdownTo2035 calculates exact days/hours/minutes/seconds from single diffMs', () => {
  const target = new Date(2035, 6, 23, 0, 0, 0, 0);
  const now = new Date(2035, 6, 20, 21, 30, 15, 0);
  const parts = computeCountdownTo2035(now, target);

  assert.equal(parts.isComplete, false);
  assert.equal(parts.days, 2);
  assert.equal(parts.hours, 2);
  assert.equal(parts.minutes, 29);
  assert.equal(parts.seconds, 45);
  assert.equal(parts.approxYears, 0);
  assert.equal(parts.approxMonths, 0);
  assert.equal(parts.approxDays, 2);
  assert.equal(parts.totalMsRemaining, target.getTime() - now.getTime());
});

test('computeCountdownTo2035 computes approximate years, months, and days for 2026->2035', () => {
  const target = new Date(2035, 6, 23, 0, 0, 0, 0);
  const now = new Date(2026, 11, 23, 8, 0, 0, 0);
  const parts = computeCountdownTo2035(now, target);

  assert.equal(parts.isComplete, false);
  assert.ok(parts.days >= 3133 && parts.days <= 3134);
  assert.equal(parts.approxYears, 8);
  assert.ok(parts.approxMonths >= 6 && parts.approxMonths <= 7);
  assert.match(formatApproxDurationPtBr(parts), /8 anos/);
});

test('computeCountdownTo2035 clamps strictly to zero on and after target date', () => {
  const target = new Date(2035, 6, 23, 0, 0, 0, 0);

  const exact = computeCountdownTo2035(new Date(2035, 6, 23, 0, 0, 0, 0), target);
  assert.deepEqual(exact, {
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    approxYears: 0,
    approxMonths: 0,
    approxDays: 0,
    totalMsRemaining: 0,
    isComplete: true,
  });

  const past = computeCountdownTo2035(new Date(2036, 0, 10, 12, 0, 0, 0), target);
  assert.deepEqual(past, {
    days: 0,
    hours: 0,
    minutes: 0,
    seconds: 0,
    approxYears: 0,
    approxMonths: 0,
    approxDays: 0,
    totalMsRemaining: 0,
    isComplete: true,
  });
});

test('formatDaysPtBr, formatApproxDurationPtBr, and padTwo format values cleanly', () => {
  assert.equal(formatDaysPtBr(3134), '3.134');
  assert.equal(formatDaysPtBr(-5), '0');
  assert.equal(padTwo(4), '04');
  assert.equal(padTwo(19), '19');
  assert.equal(
    formatApproxDurationPtBr({ approxYears: 8, approxMonths: 6, approxDays: 28 }),
    '8 anos, 6 meses e 28 dias'
  );
  assert.equal(
    formatApproxDurationPtBr({ approxYears: 1, approxMonths: 1, approxDays: 0 }),
    '1 ano e 1 mês'
  );
});
