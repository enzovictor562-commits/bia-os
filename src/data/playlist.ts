export interface MusicTrackItem {
  id: string;
  faixaLabel: string;
  titulo: string;
  artista: string;
  src: string;
  duracaoSugerida?: string;
  /**
   * Edite aqui a dedicatória especial que aparece para a Beatriz nesta faixa.
   */
  dedicatoria: string;
}

/**
 * PLAYLIST OFICIAL DO BIAOS v3.0
 * Inclui todas as faixas anteriores + Raça Negra + Lisboa (ANAVITÓRIA e Lenine).
 */
export const PLAYLIST_TRILHA: MusicTrackItem[] = [
  {
    id: 'eu-amo-voce',
    faixaLabel: 'Faixa 01 · Principal',
    titulo: 'Eu Amo Você',
    artista: 'Tim Maia',
    src: '/assets/aistudio/Tim_Maia_-_Eu_Amo_Voce__mp3.pm__711941f1.mp3',
    dedicatoria: 'Clássico direto do coração para embalar a sua chegada ao nosso cantinho.',
  },
  {
    id: 'vem-ca',
    faixaLabel: 'Faixa 02 · Especial',
    titulo: 'Vem Cá',
    artista: 'Pelé MilFlows',
    src: '/assets/aistudio/pelemilflows-pele-milflows-vem-ca-6d85367f_130146f5.mp3',
    dedicatoria:
      'Para aqueles momentos em que a única vontade é te puxar para perto e esquecer o relógio lá fora.',
  },
  {
    id: 'aqueles-olhos',
    faixaLabel: 'Faixa 03 · Especial',
    titulo: 'Aqueles Olhos',
    artista: 'Dom',
    src: '/assets/aistudio/Dom_M_-_Aqueles_Olhos__mp3.pm__80ec74af.mp3',
    dedicatoria:
      'Porque existe uma paz rara no teu olhar que desmonta qualquer cansaço em segundos.',
  },
  {
    id: 'velha-infancia',
    faixaLabel: 'Faixa 04 · Memória',
    titulo: 'Velha Infância',
    artista: 'Tribalistas',
    src: '/assets/aistudio/Tribalistas_-_Velha_Inf_ncia_db090dc6.mp3',
    dedicatoria: 'Você é assim, um sonho pra mim, leveza pura em cada acorde.',
  },
  {
    id: 'doce-paixao',
    faixaLabel: 'Faixa 05 · Especial',
    titulo: 'Doce Paixão',
    artista: 'Raça Negra',
    src: '/audio/doce-paixao.mp3',
    dedicatoria:
      'Para lembrar do jeito leve e doce como você chegou e mudou todos os meus dias para melhor.',
  },
  {
    id: 'me-leva-junto-com-voce',
    faixaLabel: 'Faixa 06 · Especial',
    titulo: 'Me Leva Junto com Você',
    artista: 'Raça Negra',
    src: '/audio/me-leva-junto-com-voce.mp3',
    dedicatoria:
      'Porque em qualquer caminho, qualquer plano e qualquer dia da semana, é ao teu lado que eu quero estar.',
  },
  {
    id: 'lisboa',
    faixaLabel: 'Faixa 07 · Especial',
    titulo: 'Lisboa',
    artista: 'ANAVITÓRIA e Lenine',
    src: '/assets/aistudio/lisboa.mp3',
    dedicatoria:
      'Porque até quando o mundo parece distante, existe uma calma que só mora no teu abraço.',
  },
];

export const ALIANCA_DEDICATORIA = {
  titulo: 'Aliança',
  artista: 'Tribalistas',
  verso: 'Se um dia eu te encontrar do jeito que sonhei...',
  nota: 'Espaço reservado com carinho para a nossa música símbolo.',
};
