import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeEntryName, validateBeatrizAccess } from './authValidation.ts';

test('accepts all case, spacing, and accent variations of beatriz and ana beatriz', () => {
  const accepted = [
    'beatriz',
    'Beatriz',
    'BEATRIZ',
    '  beatriz  ',
    'Beátríz',
    'ana beatriz',
    'Ana Beatriz',
    'ANA BEATRIZ',
    '  Ana   Beátriz  ',
    'aNa bEaTrIz',
  ];

  for (const name of accepted) {
    const res = validateBeatrizAccess(name);
    assert.equal(res.valid, true, `Expected "${name}" to be accepted`);
    assert.equal(res.reason, 'ok');
    assert.equal(res.message, null);
  }
});

test('rejects empty and whitespace-only inputs', () => {
  for (const empty of ['', '   ', '\t\n']) {
    const res = validateBeatrizAccess(empty);
    assert.equal(res.valid, false);
    assert.equal(res.reason, 'empty');
    assert.ok(res.message && res.message.length > 0);
  }
});

test('rejects other names, partial matches, and extended surnames', () => {
  const rejected = [
    'ana',
    'bea',
    'bia',
    'enzo',
    'beatriz silva',
    'ana beatriz souza',
    'maria beatriz',
    'beatriz123',
    'visitante',
  ];

  for (const name of rejected) {
    const res = validateBeatrizAccess(name);
    assert.equal(res.valid, false, `Expected "${name}" to be rejected`);
    assert.equal(res.reason, 'unauthorized');
    assert.ok(res.message && res.message.length > 0);
  }
});

test('normalizeEntryName strips diacritics and collapses extra whitespace', () => {
  assert.equal(normalizeEntryName('  Ánà   Bêatríz  '), 'ana beatriz');
});
