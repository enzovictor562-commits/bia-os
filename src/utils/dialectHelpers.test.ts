import test from 'node:test';
import assert from 'node:assert/strict';
import {
  mergeDialectEntries,
  normalizeDialectAuthor,
  validateDialectInput,
} from './dialectHelpers.ts';

test('validateDialectInput rejects empty term and trims valid input', () => {
  const empty = validateDialectInput('   ', 'um significado');
  assert.equal(empty.valid, false);
  assert.ok(empty.error);

  const valid = validateDialectInput('  Chamego de domingo  ', '  Ficar junto sem pressa  ');
  assert.equal(valid.valid, true);
  assert.equal(valid.cleanTerm, 'Chamego de domingo');
  assert.equal(valid.cleanMeaning, 'Ficar junto sem pressa');

  const optionalMeaning = validateDialectInput('Meu bem', '   ');
  assert.equal(optionalMeaning.valid, true);
  assert.equal(optionalMeaning.cleanMeaning, '');
});

test('normalizeDialectAuthor maps variations cleanly to Enzo or Bia', () => {
  assert.equal(normalizeDialectAuthor('enzo'), 'Enzo');
  assert.equal(normalizeDialectAuthor(' Enzo '), 'Enzo');
  assert.equal(normalizeDialectAuthor('Bia'), 'Bia');
  assert.equal(normalizeDialectAuthor('Beatriz'), 'Bia');
  assert.equal(normalizeDialectAuthor(null), 'Bia');
});

test('mergeDialectEntries prepends new entry and deduplicates matching ids', () => {
  const initial = [
    { id: 1, term: 'Sorriso bobo', meaning: 'Quando olha pra mim', added_by: 'Enzo' },
  ];

  const dup = mergeDialectEntries(initial, {
    id: 1,
    term: 'Sorriso bobo',
    meaning: 'Quando olha pra mim',
    added_by: 'Enzo',
  });
  assert.equal(dup.length, 1);

  const added = mergeDialectEntries(initial, {
    id: 2,
    term: 'Meu porto',
    meaning: '',
    added_by: 'Bia',
  });
  assert.equal(added.length, 2);
  assert.equal(added[0].term, 'Meu porto');
});
