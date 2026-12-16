import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MUSIC_REQUEST_PREFIX,
  formatMusicRequestMessage,
  validateSongRequestInput,
} from './musicRequest.ts';

test('validateSongRequestInput rejects empty or whitespace-only inputs', () => {
  assert.deepEqual(validateSongRequestInput(''), {
    valid: false,
    cleaned: '',
    error: 'Digite o nome da música antes de enviar.',
  });
  assert.deepEqual(validateSongRequestInput('   \n\t  '), {
    valid: false,
    cleaned: '',
    error: 'Digite o nome da música antes de enviar.',
  });
});

test('validateSongRequestInput accepts trimmed song names', () => {
  assert.deepEqual(validateSongRequestInput('  Aliança - Tribalistas  '), {
    valid: true,
    cleaned: 'Aliança - Tribalistas',
    error: null,
  });
});

test('formatMusicRequestMessage prepends the exact [PEDIDO DE MÚSICA] prefix', () => {
  assert.equal(
    formatMusicRequestMessage('  Partilhar - Rubel  '),
    `${MUSIC_REQUEST_PREFIX}Partilhar - Rubel`
  );
  assert.equal(formatMusicRequestMessage('Lisboa'), '[PEDIDO DE MÚSICA] Lisboa');
});
