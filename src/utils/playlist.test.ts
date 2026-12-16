import test from 'node:test';
import assert from 'node:assert/strict';
import { PLAYLIST_TRILHA } from '../data/playlist.ts';

test('PLAYLIST_TRILHA preserves all 6 previous tracks plus Lisboa (ANAVITÓRIA e Lenine)', () => {
  const titles = PLAYLIST_TRILHA.map((t) => t.titulo);
  assert.equal(PLAYLIST_TRILHA.length, 7);
  assert.ok(titles.includes('Eu Amo Você'));
  assert.ok(titles.includes('Vem Cá'));
  assert.ok(titles.includes('Aqueles Olhos'));
  assert.ok(titles.includes('Velha Infância'));
  assert.ok(titles.includes('Doce Paixão'));
  assert.ok(titles.includes('Me Leva Junto com Você'));
  assert.ok(titles.includes('Lisboa'));

  const doce = PLAYLIST_TRILHA.find((t) => t.titulo === 'Doce Paixão');
  const meLeva = PLAYLIST_TRILHA.find((t) => t.titulo === 'Me Leva Junto com Você');
  const lisboa = PLAYLIST_TRILHA.find((t) => t.titulo === 'Lisboa');
  assert.equal(doce?.src, '/audio/doce-paixao.mp3');
  assert.equal(meLeva?.src, '/audio/me-leva-junto-com-voce.mp3');
  assert.equal(lisboa?.artista, 'ANAVITÓRIA e Lenine');
  assert.equal(lisboa?.src, '/assets/aistudio/lisboa.mp3');
});
