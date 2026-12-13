export type MomentoCategoria = 'Marcos' | 'Datas Especiais' | 'Cotidiano';

export interface NossoMomentoItem {
  id: string;
  data: string;
  titulo: string;
  categoria: MomentoCategoria;
  resumo: string;
  cartaDetalhe: string;
  localOuClima: string;
}

/**
 * CÁPSULA DE MEMÓRIAS · "NOSSOS MOMENTOS"
 * Estrutura simples para adicionar novas memórias datadas e datas importantes no futuro:
 * copie um objeto abaixo, atualize `id`, `data`, `titulo`, `categoria`, `resumo`,
 * `cartaDetalhe` e `localOuClima`.
 */
export const NOSSOS_MOMENTOS: NossoMomentoItem[] = [
  {
    id: 'mom-comeco',
    data: 'Capítulo Inicial',
    titulo: 'Quando as conversas começaram a render madrugada',
    categoria: 'Marcos',
    resumo: 'O dia em que perceber o horário deixou de importar perto da vontade de continuar falando contigo.',
    cartaDetalhe:
      'Não teve aviso nem roteiro: foi só o jeito leve como cada assunto puxava outro, até ficar impossível não esperar pela tua próxima mensagem no dia seguinte.',
    localOuClima: 'Noite longa e leve',
  },
  {
    id: 'mom-sorriso',
    data: 'Marco do Casal',
    titulo: 'A primeira certeza silenciosa de querer ficar perto',
    categoria: 'Marcos',
    resumo: 'Quando estar ao teu lado deixou de ser só um momento bom e virou o lugar onde eu queria voltar sempre.',
    cartaDetalhe:
      'Foi nos pequenos detalhes: na calma da tua voz, na forma como você escuta e no jeito espontâneo como você transforma qualquer rotina simples em lembrança boa.',
    localOuClima: 'Sintonia tranquila',
  },
  {
    id: 'mom-foto-oficial',
    data: '08/12/2026',
    titulo: 'Nossa Foto Oficial e o sorvete dividido sem pressa',
    categoria: 'Datas Especiais',
    resumo: 'O registro que virou porta-retrato eterno aqui dentro, entre risadas sinceras e um momento só nosso.',
    cartaDetalhe:
      'Entre uma brincadeira e outra, saiu essa foto que resume tudo o que eu mais gosto em nós: proximidade natural, sorriso fácil e alegria nas coisas simples.',
    localOuClima: 'Registro oficial',
  },
  {
    id: 'mom-rotina',
    data: 'Todo dia em Brasília',
    titulo: 'Os recados no meio da correria que salvam o dia',
    categoria: 'Cotidiano',
    resumo: 'Mesmo quando a semana aperta, um oi teu já reorganiza o ritmo inteiro das horas.',
    cartaDetalhe:
      'São essas pequenas pausas no meio da rotina que mostram o quanto a gente se cuida. Cada mensagem rápida tua carrega um pedaço de casa junto.',
    localOuClima: 'Fuso -03:00',
  },
  {
    id: 'mom-biaos-v3',
    data: '12/12/2026',
    titulo: 'O BiaOS v3.0 ganhando vida nova para você',
    categoria: 'Datas Especiais',
    resumo: 'Depois de arrumar cada detalhe técnico com calma, este cantinho voltou mais vivo, musical e nosso do que nunca.',
    cartaDetalhe:
      'Cada carta, cada música escolhida e cada espaço desta página existe para você lembrar sempre do quanto é admirada e cuidada, hoje e em todas as datas que ainda vamos comemorar.',
    localOuClima: 'Edição Beatriz',
  },
];
