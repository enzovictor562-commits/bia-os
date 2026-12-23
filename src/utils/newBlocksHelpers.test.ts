import test from 'node:test';
import assert from 'node:assert/strict';
import {
  STARTER_ARVORE_RECADOS,
  formatCoisaBoaMensagemTitle,
  formatCoisaBoaPromessaTexto,
  formatRelativeDatePt,
  formatRoteiroMensagemBody,
  formatRoteiroMensagemTitle,
  isCoisaBoaMensagem,
  isCoisaBoaPromessa,
  isRoteiroMensagem,
  normalizeCoupleAuthor,
  normalizeRoteiroCategoria,
  parseCoisaBoaFromMensagem,
  parseCoisaBoaFromPromessa,
  parseRoteiroFromMensagem,
  sortByNewest,
  validateCoisaBoaInput,
  validateRecadoInput,
  validateRoteiroInput,
} from './newBlocksHelpers.ts';

test('validation helpers reject empty strings and enforce max length cleanly', () => {
  assert.equal(validateRecadoInput('   ').valid, false);
  assert.equal(validateRecadoInput('a'.repeat(261)).valid, false);
  assert.equal(validateRecadoInput('  Feliz Natal!  ').cleaned, 'Feliz Natal!');

  assert.equal(validateRoteiroInput('').valid, false);
  assert.equal(validateRoteiroInput('a'.repeat(141)).valid, false);
  assert.equal(validateRoteiroInput('  Sorvete no fim da tarde  ').valid, true);

  assert.equal(validateCoisaBoaInput('   \n').valid, false);
  assert.equal(validateCoisaBoaInput('a'.repeat(421)).valid, false);
  assert.equal(validateCoisaBoaInput('Você lembrou da música').valid, true);
});

test('author and category normalizers map cleanly', () => {
  assert.equal(normalizeCoupleAuthor('enzo'), 'Enzo');
  assert.equal(normalizeCoupleAuthor('  ENZO '), 'Enzo');
  assert.equal(normalizeCoupleAuthor('Beatriz'), 'Bia');
  assert.equal(normalizeCoupleAuthor(null), 'Bia');

  assert.equal(normalizeRoteiroCategoria('comer'), 'Comer');
  assert.equal(normalizeRoteiroCategoria('ASSISTIR'), 'Assistir');
  assert.equal(normalizeRoteiroCategoria('desconhecida'), 'Momento');
});

test('sortByNewest orders reverse chronologically by created_at and falls back to id', () => {
  const sorted = sortByNewest([
    { id: 1, created_at: '2026-12-20T10:00:00Z' },
    { id: 3, created_at: '2026-12-23T08:00:00Z' },
    { id: 2, created_at: '2026-12-21T15:00:00Z' },
  ]);
  assert.deepEqual(
    sorted.map((x) => x.id),
    [3, 2, 1]
  );

  const byId = sortByNewest([
    { id: 10, created_at: null },
    { id: 25, created_at: null },
    { id: 14, created_at: null },
  ]);
  assert.deepEqual(
    byId.map((x) => x.id),
    [25, 14, 10]
  );
});

test('formatRelativeDatePt returns natural Portuguese labels', () => {
  const now = new Date(2026, 11, 23, 18, 0, 0);
  assert.equal(formatRelativeDatePt(new Date(2026, 11, 23, 8, 0, 0).toISOString(), now), 'hoje');
  assert.equal(formatRelativeDatePt(new Date(2026, 11, 22, 22, 0, 0).toISOString(), now), 'ontem');
  assert.equal(
    formatRelativeDatePt(new Date(2026, 11, 20, 12, 0, 0).toISOString(), now),
    'há 3 dias'
  );
  assert.equal(
    formatRelativeDatePt(new Date(2026, 11, 10, 12, 0, 0).toISOString(), now),
    '10 de dez'
  );
  assert.equal(
    formatRelativeDatePt(new Date(2025, 6, 23, 12, 0, 0).toISOString(), now),
    '23 de jul de 2025'
  );
});

test('starter notes are short, grounded, and non-empty', () => {
  assert.equal(STARTER_ARVORE_RECADOS.length, 5);
  for (const rec of STARTER_ARVORE_RECADOS) {
    assert.ok(rec.texto.length > 10 && rec.texto.length <= 260);
    assert.equal(rec.isStarter, true);
  }
});

test('Roteiro serializes and parses cleanly via MensagensBeatriz prefix [ROTEIRO | CATEGORIA]', () => {
  assert.equal(formatRoteiroMensagemTitle('Comer'), '[ROTEIRO | COMER]');
  assert.equal(formatRoteiroMensagemBody('  Pastel quente  ', false), 'Pastel quente');
  assert.equal(formatRoteiroMensagemBody('Pastel quente', true), '[FEITO] Pastel quente');

  const row = {
    id: 42,
    titulo_ou_contexto: '[ROTEIRO | COMER]',
    mensagem: '[FEITO] Pastel quente sem pressa',
    data_hora_brasilia: '2026-12-23T12:00:00-03:00',
  };
  assert.equal(isRoteiroMensagem(row), true);
  assert.deepEqual(parseRoteiroFromMensagem(row), {
    id: 42,
    titulo: 'Pastel quente sem pressa',
    categoria: 'Comer',
    concluido: true,
    created_at: '2026-12-23T12:00:00-03:00',
  });

  // Also tolerate prefix placed inside mensagem body
  const bodyPrefixRow = {
    id: 43,
    titulo_ou_contexto: 'Roteiro',
    mensagem: '[ROTEIRO | ASSISTIR] Reassistir nosso filme',
    data_hora_brasilia: '2026-12-23T13:00:00-03:00',
  };
  assert.equal(isRoteiroMensagem(bodyPrefixRow), true);
  assert.equal(parseRoteiroFromMensagem(bodyPrefixRow)?.categoria, 'Assistir');
  assert.equal(parseRoteiroFromMensagem(bodyPrefixRow)?.titulo, 'Reassistir nosso filme');

  // Regular diary messages remain untouched
  const regular = {
    id: 44,
    titulo_ou_contexto: 'ESCREVE_PRA_MIM.TXT',
    mensagem: 'Oi, pensei em você agora.',
  };
  assert.equal(isRoteiroMensagem(regular), false);
  assert.equal(parseRoteiroFromMensagem(regular), null);
});

test('Coisas Boas serializes and parses cleanly via PromessasDeMeuAmor prefix [COISAS_BOAS | AUTOR]', () => {
  assert.equal(
    formatCoisaBoaPromessaTexto('  Risada no telefone  ', 'Bia'),
    '[COISAS_BOAS | BIA] Risada no telefone'
  );
  assert.equal(
    formatCoisaBoaPromessaTexto('Café juntos', 'Enzo'),
    '[COISAS_BOAS | ENZO] Café juntos'
  );

  const row = {
    id: 99,
    autor: 'Enzo',
    texto: '[COISAS_BOAS | ENZO] Ela me mandou um áudio rindo muito',
    criado_em_brasilia: '2026-12-23T14:00:00-03:00',
  };
  assert.equal(isCoisaBoaPromessa(row), true);
  assert.deepEqual(parseCoisaBoaFromPromessa(row), {
    id: 99,
    texto: 'Ela me mandou um áudio rindo muito',
    autor: 'Enzo',
    created_at: '2026-12-23T14:00:00-03:00',
  });

  const regularPromise = {
    id: 100,
    autor: 'Bia',
    texto: 'Fazer uma viagem só nós dois em 2027',
  };
  assert.equal(isCoisaBoaPromessa(regularPromise), false);
  assert.equal(parseCoisaBoaFromPromessa(regularPromise), null);
});

test('Coisas Boas serializes and parses cleanly via MensagensBeatriz prefix [COISAS_BOAS | AUTOR]', () => {
  assert.equal(formatCoisaBoaMensagemTitle('Bia'), '[COISAS_BOAS | BIA]');
  assert.equal(formatCoisaBoaMensagemTitle('Enzo'), '[COISAS_BOAS | ENZO]');

  const row = {
    id: 201,
    nome_digitado: 'Enzo',
    titulo_ou_contexto: '[COISAS_BOAS | ENZO]',
    mensagem: 'Rimos à toa no telefone hoje',
    data_hora_brasilia: '2026-12-23T15:00:00-03:00',
  };
  assert.equal(isCoisaBoaMensagem(row), true);
  assert.deepEqual(parseCoisaBoaFromMensagem(row), {
    id: 201,
    texto: 'Rimos à toa no telefone hoje',
    autor: 'Enzo',
    created_at: '2026-12-23T15:00:00-03:00',
  });

  // Also support tag placed inside mensagem body
  const bodyRow = {
    id: 202,
    nome_digitado: 'Beatriz',
    titulo_ou_contexto: 'Coisas boas',
    mensagem: '[COISAS_BOAS | BIA] Lembrei da nossa música no ônibus',
    data_hora_brasilia: '2026-12-23T16:00:00-03:00',
  };
  assert.equal(isCoisaBoaMensagem(bodyRow), true);
  assert.equal(parseCoisaBoaFromMensagem(bodyRow)?.autor, 'Bia');
  assert.equal(
    parseCoisaBoaFromMensagem(bodyRow)?.texto,
    'Lembrei da nossa música no ônibus'
  );

  // Regular diary note stays untouched
  assert.equal(
    isCoisaBoaMensagem({ titulo_ou_contexto: 'Bilhete', mensagem: 'Saudade!' }),
    false
  );
});
