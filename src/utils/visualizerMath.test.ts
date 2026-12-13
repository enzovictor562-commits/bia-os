import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeFallbackBands,
  extractAudioBands,
  formatAudioTime,
  smoothEnvelope,
} from './visualizerMath.ts';

test('extractAudioBands separates bass, mid, and treble into normalized 0..1 values', () => {
  const bins = new Uint8Array(64);
  for (let i = 0; i < 8; i++) bins[i] = 200; // bass heavy
  for (let i = 9; i < 33; i++) bins[i] = 100; // mid moderate
  for (let i = 33; i < 54; i++) bins[i] = 40; // treble soft

  const bands = extractAudioBands(bins);
  assert.ok(bands.bass > bands.mid);
  assert.ok(bands.mid > bands.treble);
  assert.ok(bands.bass <= 1 && bands.mid <= 1 && bands.treble <= 1);
});

test('extractAudioBands handles empty array safely', () => {
  const bands = extractAudioBands([]);
  assert.deepEqual(bands, { bass: 0, mid: 0, treble: 0 });
});

test('smoothEnvelope attacks faster than it releases', () => {
  const rising = smoothEnvelope(0.1, 0.9, 0.3, 0.08);
  const falling = smoothEnvelope(0.9, 0.1, 0.3, 0.08);
  assert.ok(rising - 0.1 > 0.9 - falling);
});

test('computeFallbackBands returns bounded non-zero energy values', () => {
  const b = computeFallbackBands(4.2, 1);
  assert.ok(b.bass > 0 && b.bass <= 1);
  assert.ok(b.mid > 0 && b.mid <= 1);
  assert.ok(b.treble > 0 && b.treble <= 1);
});

test('formatAudioTime formats durations reliably', () => {
  assert.equal(formatAudioTime(0), '00:00');
  assert.equal(formatAudioTime(Number.NaN), '00:00');
  assert.equal(formatAudioTime(65), '01:05');
  assert.equal(formatAudioTime(214.9), '03:34');
});
