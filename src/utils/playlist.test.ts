import test from 'node:test';
import assert from 'node:assert/strict';
import { PLAYLIST_TRILHA } from '../data/playlist.ts';

test('PLAYLIST_TRILHA preserves all 4 original tracks plus both Raça Negra tracks', () => {
  const titles = PLAYLIST_TRILHA.map((t) => t.titulo);
  assert.equal(PLAYLIST_TRILHA.length, 6);
  assert.ok(titles.includes('Eu Amo Você'));
  assert.ok(titles.includes('Vem Cá'));
  assert.ok(titles.includes('Aqueles Olhos'));
  assert.ok(titles.includes('Velha Infância'));
  assert.ok(titles.includes('Doce Paixão'));
  assert.ok(titles.includes('Me Leva Junto com Você'));

  const doce = PLAYLIST_TRILHA.find((t) => t.titulo === 'Doce Paixão');
  const meLeva = PLAYLIST_TRILHA.find((t) => t.titulo === 'Me Leva Junto com Você');
  assert.equal(doce?.src, '/audio/doce-paixao.mp3');
  assert.equal(meLeva?.src, '/audio/me-leva-junto-com-voce.mp3');
});
