import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getNextThemeOverride,
  getThemeOverrideLabel,
  isChristmasSeason,
  msUntilNextLocalMidnight,
  resolveThemeMode,
} from './seasonalTheme.ts';

test('isChristmasSeason is active from December 1 through December 25 local time', () => {
  assert.equal(isChristmasSeason(new Date(2026, 11, 1, 0, 0, 0)), true);
  assert.equal(isChristmasSeason(new Date(2026, 11, 23, 12, 30, 0)), true);
  assert.equal(isChristmasSeason(new Date(2026, 11, 25, 23, 59, 59)), true);
});

test('isChristmasSeason automatically turns off starting December 26 and outside December', () => {
  assert.equal(isChristmasSeason(new Date(2026, 11, 26, 0, 0, 0)), false);
  assert.equal(isChristmasSeason(new Date(2026, 11, 26, 18, 0, 0)), false);
  assert.equal(isChristmasSeason(new Date(2026, 11, 31, 23, 59, 59)), false);
  assert.equal(isChristmasSeason(new Date(2027, 0, 1, 0, 0, 0)), false);
  assert.equal(isChristmasSeason(new Date(2026, 10, 30, 23, 59, 59)), false);
  assert.equal(isChristmasSeason(new Date(2035, 6, 23, 10, 0, 0)), false);
});

test('resolveThemeMode respects auto calendar transition and manual overrides', () => {
  const dec23 = new Date(2026, 11, 23, 10, 0, 0);
  const dec26 = new Date(2026, 11, 26, 0, 0, 1);

  assert.equal(resolveThemeMode(dec23, 'auto'), 'christmas');
  assert.equal(resolveThemeMode(dec26, 'auto'), 'default');
  assert.equal(resolveThemeMode(dec26, 'christmas'), 'christmas');
  assert.equal(resolveThemeMode(dec23, 'default'), 'default');
});

test('theme override cycling and labels are predictable', () => {
  assert.equal(getNextThemeOverride('auto'), 'default');
  assert.equal(getNextThemeOverride('default'), 'christmas');
  assert.equal(getNextThemeOverride('christmas'), 'auto');

  assert.equal(getThemeOverrideLabel('auto', 'christmas'), 'Noite de Natal');
  assert.equal(getThemeOverrideLabel('auto', 'default'), 'Tema padrão');
  assert.equal(getThemeOverrideLabel('christmas', 'christmas'), 'Natal (manual)');
  assert.equal(getThemeOverrideLabel('default', 'default'), 'Padrão (manual)');
});

test('msUntilNextLocalMidnight returns positive duration until just past local midnight', () => {
  const late = new Date(2026, 11, 25, 23, 59, 0, 0);
  const ms = msUntilNextLocalMidnight(late);
  assert.equal(ms, 62000);
});
