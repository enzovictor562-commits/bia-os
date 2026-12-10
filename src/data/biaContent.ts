export interface MotivoItem {
  id: number;
  titulo: string;
  descricao: string;
  modulo: string;
}

export const MOTIVOS_ROLETA: MotivoItem[] = [
  {
    id: 1,
    titulo: 'A paz absurda que o teu olhar traz',
    descricao:
      'Tem coisa no mundo que só se resolve quando eu olho nos teus olhos. É como se todo o barulho de fora diminuísse na hora e eu lembrasse exatamente por que estar ao teu lado é o melhor lugar onde eu poderia estar.',
    modulo: 'OLHAR_QUE_ACALMA',
  },
  {
    id: 2,
    titulo: 'O jeito como você ilumina qualquer lugar',
    descricao:
      'Não é só sobre o quanto você é linda por fora: é sobre a presença que você tem. Quando você chega, sorri ou simplesmente fica distraída no teu canto, tudo ao redor ganha outra cor e outra graça.',
    modulo: 'BELEZA_QUE_MARCA',
  },
  {
    id: 3,
    titulo: 'A grandeza do teu coração e do teu cuidado',
    descricao:
      'Eu admiro demais a forma como você sente as coisas de verdade e se importa com quem ama. Ter o teu carinho não é um detalhe pequeno na minha vida; é um privilégio que eu faço questão de honrar todos os dias.',
    modulo: 'CORACAO_GIGANTE',
  },
  {
    id: 4,
    titulo: 'O som da tua risada mudando o meu dia inteiro',
    descricao:
      'Não existe dia cansativo ou pesado que resista ao som da tua risada. Quando eu consigo arrancar um sorriso sincero teu, parece que tudo o que eu fiz no dia já valeu a pena.',
    modulo: 'VOZ_E_RISADA',
  },
  {
    id: 5,
    titulo: 'A tua força mesmo nos dias difíceis',
    descricao:
      'Você talvez nem perceba o quanto é forte, mas eu vejo. Mesmo quando o dia pesa ou quando a rotina aperta, você continua firme, inteira e cheia de valor, e eu tenho um orgulho imenso de quem você é.',
    modulo: 'FORCA_SILENCIOSA',
  },
  {
    id: 6,
    titulo: 'Os teus detalhes que ninguém mais tem',
    descricao:
      'Eu amo o teu jeito de falar, as tuas expressões, o jeito como você reage às coisas e até as tuas manias. Cada pedacinho da tua personalidade faz de você uma pessoa impossível de comparar com qualquer outra.',
    modulo: 'JEITO_UNICO',
  },
  {
    id: 7,
    titulo: 'A sensação de casa que só o teu abraço tem',
    descricao:
      'Quando eu te abraço, o relógio parece perder a pressa. É o único lugar onde o descanso é imediato e onde eu tenho certeza absoluta de que a gente se encaixa de um jeito raro.',
    modulo: 'ABRACO_CASA',
  },
  {
    id: 8,
    titulo: 'A parceria real que existe entre nós',
    descricao:
      'Estar com você não é só sobre os momentos fáceis; é saber que a gente conversa, se escuta, se apoia e cresce junto. Você é a minha melhor companhia para qualquer plano, qualquer conversa e qualquer silêncio.',
    modulo: 'COMPANHEIRISMO',
  },
  {
    id: 9,
    titulo: 'A vontade de ser melhor que você desperta em mim',
    descricao:
      'Desde que você entrou na minha vida, tudo ganhou mais sentido e mais direção. Você me inspira a cuidar melhor de quem eu sou, a construir o nosso futuro com responsabilidade e a nunca tratar o nosso amor como algo comum.',
    modulo: 'INSPIRACAO',
  },
  {
    id: 10,
    titulo: 'A delicadeza com que você enxerga o mundo',
    descricao:
      'Eu adoro perceber como você repara em coisas que passam batido para todo mundo. Essa tua sensibilidade torna os nossos momentos mais profundos, mais bonitos e muito mais verdadeiros.',
    modulo: 'SENSIBILIDADE',
  },
  {
    id: 11,
    titulo: 'A certeza tranquila que eu sinto com você',
    descricao:
      'Com você não existe dúvida sobre o que vale a pena. Mesmo quando a distância aperta por alguns dias, o que eu sinto por você continua firme, inteiro e cada vez mais claro dentro de mim.',
    modulo: 'CONFIANCA_PLENA',
  },
  {
    id: 12,
    titulo: 'O fato de eu escolher você em qualquer cenário',
    descricao:
      'Se eu pudesse voltar no tempo e escolher tudo de novo, eu escolheria você sem pensar duas vezes. Você é a pessoa que eu admiro, respeito, desejo bem e quero perto em cada capítulo que ainda vamos viver.',
    modulo: 'ESCOLHA_DIARIA',
  },
];

export interface ValeItem {
  codigo: string;
  titulo: string;
  descricao: string;
  validade: string;
  categoria: string;
}

export const VALES_CARTEIRA: ValeItem[] = [
  {
    codigo: 'VALE_01',
    titulo: 'Você Escolhe a Música da Nossa Vibe',
    descricao:
      'Controle total da trilha sonora do nosso momento: você escolhe a música, a sequência ou o clima que quiser ouvir comigo.',
    validade: 'Uso imediato · Sem expiração',
    categoria: 'Trilha sonora',
  },
  {
    codigo: 'VALE_02',
    titulo: 'Mimada do Dia Sem Discussão',
    descricao:
      'Hoje a palavra final nos mimos simples é sua: carinho extra, atenção sem pressa e zero discussão para deixar o seu dia mais leve.',
    validade: 'Resgate sob demanda',
    categoria: 'Carinho',
  },
  {
    codigo: 'VALE_03',
    titulo: 'Escolha o Próximo Assunto ou Jogo',
    descricao:
      'Poder absoluto na nossa conversa de hoje: você decide sobre o que vamos falar, rir ou jogar juntos no tempo que tivermos.',
    validade: 'Qualquer hora do dia',
    categoria: 'Sintonia',
  },
  {
    codigo: 'VALE_04',
    titulo: 'Recado Especial de Carinho',
    descricao:
      'Um recado escrito com calma pelo Enzo, lembrando tudo o que eu mais admiro em você e o quanto a tua companhia faz bem.',
    validade: 'Entrega garantida hoje',
    categoria: 'Bilhete',
  },
];

export interface MissaoItem {
  id: string;
  titulo: string;
  recompensa: string;
}

export const MISSOES_CASAL: MissaoItem[] = [
  { id: 'm1', titulo: 'Contar uma coisa simples ou engraçada do seu dia', recompensa: '+15 pts de sintonia' },
  { id: 'm2', titulo: 'Registrar um plano simples na aba Nossa História', recompensa: 'Desbloqueia registro eterno' },
  { id: 'm3', titulo: 'Manter a Chama da Conexão acesa hoje', recompensa: '+1 dia na nossa chama' },
  { id: 'm4', titulo: 'Deixar um bilhete rápido em ESCREVE_PRA_MIM.TXT', recompensa: 'Sorriso garantido do Enzo' },
];

export interface IdentidadePergunta {
  id: number;
  pergunta: string;
  opcoes: { label: string; correta: boolean }[];
  feedback: string;
}

export const IDENTIDADE_PERGUNTAS: IdentidadePergunta[] = [
  {
    id: 1,
    pergunta: 'Qual é o protocolo oficial quando bate aquela saudade no meio do dia?',
    opcoes: [
      { label: 'Mandar mensagem pro Enzo na hora', correta: true },
      { label: 'Fingir que não está sentindo nada', correta: false },
      { label: 'Reiniciar o roteador e esperar passar', correta: false },
    ],
    feedback: 'Correto! Comunicação direta tem prioridade máxima no BiaOS.',
  },
  {
    id: 2,
    pergunta: 'Em um tempo livre perfeito de vocês dois, o que nunca pode faltar?',
    opcoes: [
      { label: 'Silêncio constrangedor e planilha financeira', correta: false },
      { label: 'Abraço demorado, risada e conversa boa sem pressa', correta: true },
      { label: 'Dormir às 19h sem dar boa noite', correta: false },
    ],
    feedback: 'Validado! Conforto, risada e carinho são padrão de fábrica.',
  },
  {
    id: 3,
    pergunta: 'Quem é a dona absoluta deste sistema e de todos os vales aqui dentro?',
    opcoes: [
      { label: 'Um bot aleatório da nuvem', correta: false },
      { label: 'Beatriz: acesso vitalício e exclusivo', correta: true },
      { label: 'Qualquer visitante com senha padrão', correta: false },
    ],
    feedback: 'Identidade 100% confirmada: Bia detectada com precisão absoluta.',
  },
];

export const VALES_MIMO_DIARIOS = [
  'Vale 10 minutos extras de abraço apertado assim que nos vermos.',
  'Vale escolher a próxima música que vai tocar quando estivermos juntos.',
  'Vale um chocolate ou doce simples surpresa na próxima vez que eu te ver.',
  'Vale uma cartinha carinhosa escrita na hora só para você.',
  'Vale um recado de bom dia ou boa noite caprichado e cheio de carinho.',
  'Vale cafuné ilimitado enquanto conversamos sobre tudo.',
  'Vale escolher o tema da nossa próxima conversa ou brincadeira a dois.',
];

export const PERGUNTAS_DO_DIA = [
  'Qual foi o momento mais leve ou engraçado da sua semana até agora?',
  'Se a gente pudesse embarcar hoje para qualquer lugar por 48 horas, para onde você nos levaria?',
  'Qual pequeno gesto meu faz você se sentir mais amada no dia a dia?',
  'Que música lembra automaticamente de nós dois quando começa a tocar?',
  'Qual doce ou lanche simples você está com mais vontade de dividir comigo esta semana?',
  'O que você gostaria que nunca mudasse na nossa história?',
  'Se você pudesse repetir um dia que já vivemos juntos, qual seria?',
];

export const TRANSMISSOES_DO_DIA = [
  'Lembrete oficial de hoje: você não precisa carregar o mundo sozinha. Estou aqui do seu lado, torcendo por cada passo seu.',
  'Boletim afetivo: mesmo na correria das horas, você continua sendo o meu pensamento favorito entre uma tarefa e outra.',
  'Sinal transmitido em frequência exclusiva: obrigado por ser leveza, verdade e abrigo nos meus dias.',
  'Nota do desenvolvedor apaixonado: nenhuma atualização futura deste sistema vai superar o quanto eu gosto de você hoje.',
  'Transmissão confirmada: respira fundo, toma água e lembra que tem alguém aqui contando os minutos para te ver sorrir.',
];

export const PERGUNTAS_SINTONIA = [
  'O que mais te chamou atenção em mim quando começamos a nos aproximar?',
  'Qual mania minha você acha engraçada ou fofa em segredo?',
  'Qual meta nossa para os próximos 12 meses te deixa mais animada?',
  'Em uma escala de 1 a 10, quanto você acha que nossos gostos se completam?',
  'Qual foi o nosso melhor momento improvisado até hoje?',
  'Que apelido carinhoso nosso nunca pode sair de linha?',
];

export interface MomentoHistoria {
  id: string;
  fase: string;
  titulo: string;
  resumo: string;
  tag: string;
}

export const MOMENTOS_MARCANTES: MomentoHistoria[] = [
  {
    id: 'h1',
    fase: 'Capítulo 01',
    titulo: 'O começo de tudo',
    resumo: 'As primeiras conversas que pareciam curtas demais porque a vontade de continuar falando nunca acabava.',
    tag: 'Origem',
  },
  {
    id: 'h2',
    fase: 'Capítulo 02',
    titulo: 'A certeza silenciosa',
    resumo: 'Quando ficou claro que estar com você não era só bom, era diferente de tudo o que já tinha acontecido.',
    tag: 'Conexão',
  },
  {
    id: 'h3',
    fase: 'Capítulo 03',
    titulo: 'Nossas risadas e rotinas',
    resumo: 'Cada mensagem boba, cada foto aleatória, cada plano simples que transformou dias comuns em datas especiais.',
    tag: 'Cumplicidade',
  },
  {
    id: 'h4',
    fase: 'Capítulo 04',
    titulo: 'BiaOS v3.0 no ar',
    resumo: 'Um sistema feito sob medida para guardar promessas, registrar memórias e lembrar você do quanto é especial.',
    tag: 'Presente',
  },
];

export interface CartaItem {
  codigo: string;
  titulo: string;
  contexto: string;
  conteudo: string;
  assinatura: string;
}

export const CARTAS_ABRA_QUANDO: CartaItem[] = [
  {
    codigo: 'CARTA_01',
    titulo: 'Abra quando estiver com saudade',
    contexto: 'Distância temporária',
    conteudo:
      'Meu amor,\n\nSe você abriu essa carta agora, é porque a distância de hoje está pesando um pouco mais do que o normal e o relógio parece estar andando devagar até a gente se ver de novo. Antes de qualquer coisa, respira fundo devagar comigo por cinco segundos e lembra da última vez em que eu te abracei sem pressa.\n\nA saudade só aperta assim porque o que a gente tem é verdadeiro e vivo. Mesmo quando não estamos no mesmo lugar na mesma hora, o meu pensamento continua voltando para você entre uma coisa e outra do dia, e o meu carinho por você não diminui nem um centímetro com os quilômetros.\n\nSegura firme só mais um pouco: cada hora que passa já está nos levando para o momento em que eu vou te olhar de perto, segurar a tua mão e matar essa falta toda no abraço.',
    assinatura: 'Com todo o meu amor, Enzo',
  },
  {
    codigo: 'CARTA_02',
    titulo: 'Abra quando o dia tiver sido pesado ou cansativo',
    contexto: 'Descanso e apoio',
    conteudo:
      'Meu bem,\n\nSinto muito se hoje o dia exigiu demais de você, se a rotina veio carregada ou se pareceu que tudo estava pedindo pressa e força o tempo inteiro. Agora que você chegou até aqui, pode soltar os ombros e tirar esse peso das costas: você não precisa resolver a vida inteira em um único dia.\n\nEu vejo o quanto você se esforça, o quanto entrega de si e o quanto tenta dar conta de tudo com dignidade, e eu tenho uma admiração enorme por isso. Mas até as pessoas mais fortes precisam de pausa, silêncio e colo no fim da tarde.\n\nHoje você já fez o suficiente. Descansa um pouco, toma um banho quente, bebe uma água e lembra que você tem alguém do teu lado torcendo por você e pronto para te acolher sem te cobrar absolutamente nada.',
    assinatura: 'Com todo o meu amor, Enzo',
  },
  {
    codigo: 'CARTA_03',
    titulo: 'Abra quando a cabeça estiver cheia e ansiosa',
    contexto: 'Calma e respiro',
    conteudo:
      'Beatriz,\n\nQuando os pensamentos começam a correr rápido demais e tudo parece querer resposta imediata, o mundo lá dentro fica barulhento mesmo. Então vamos desacelerar um passo de cada vez: coloca os dois pés no chão, solta o maxilar, respira fundo pelo nariz e solta o ar devagar pela boca.\n\nVocê não precisa prever todos os cenários de amanhã agora. Olha só para este minuto e lembra de uma certeza simples que não muda: você não está sozinha. O que tiver que ser pensado, decidido ou enfrentado, a gente encara junto, com calma e conversa.\n\nQuando a tempestade parecer grande dentro da tua cabeça, me chama, manda uma mensagem sem filtro ou só fica quietinha perto de mim. Sempre vai existir um lugar calmo esperando por você aqui.',
    assinatura: 'Com todo o meu amor, Enzo',
  },
  {
    codigo: 'CARTA_04',
    titulo: 'Abra quando precisar lembrar do teu próprio valor',
    contexto: 'Admiração e confiança',
    conteudo:
      'Meu amor,\n\nÀs vezes você olha para si mesma com uma régua dura demais, cobrando perfeição onde já existe tanta entrega e tanta verdade. Quando isso acontecer, empresta os meus olhos por alguns minutos para se enxergar como eu te vejo todos os dias.\n\nEu vejo uma mulher inteligente, linda, sensível e cheia de luz, que marca a vida de quem tem o privilégio de caminhar perto. Eu vejo o teu esforço silencioso, a tua gentileza, o jeito único como você sorri e a grandeza do teu coração.\n\nNão deixe nenhum dia difícil nem nenhuma dúvida diminuir quem você é. Você é suficiente, você é admirada de verdade e você merece cada coisa boa que já construiu e ainda vai conquistar.',
    assinatura: 'Com todo o meu amor, Enzo',
  },
  {
    codigo: 'CARTA_05',
    titulo: 'Abra quando estiver triste ou com vontade de chorar',
    contexto: 'Acolhimento sem filtro',
    conteudo:
      'Meu bem,\n\nSe a tristeza bateu hoje ou se o nó na garganta está pedindo espaço para sair, por favor não tente engolir tudo para parecer forte. Você tem todo o direito de sentir, de chorar e de deixar o coração aliviar o que estiver guardado aí dentro.\n\nNão precisa se explicar rápido, nem organizar as palavras antes de falar comigo. Eu não quero você só nos dias leves e ensolarados; eu estou aqui de verdade nos dias nublados também, para ouvir em silêncio, segurar a tua mão e ficar ao teu lado até a maré baixar.\n\nQuando quiser conversar, desabafar ou só receber carinho sem perguntas, me procura. O meu abraço continua inteiro e aberto para você.',
    assinatura: 'Com todo o meu amor, Enzo',
  },
  {
    codigo: 'CARTA_06',
    titulo: 'Abra quando conquistar algo ou estiver muito feliz',
    contexto: 'Celebração e orgulho',
    conteudo:
      'Meu amor,\n\nEu espero que você esteja com aquele sorriso lindo no rosto neste exato instante! Poucas coisas no mundo me deixam tão feliz quanto saber que algo deu certo para você, que uma porta se abriu ou que o teu esforço finalmente foi recompensado.\n\nEu sei o quanto você trabalha, pensa e se dedica nos bastidores antes de cada vitória aparecer. Por isso, não minimize nenhuma conquista tua: celebre cada passo, dos pequenos aos gigantes, porque você merece viver essa alegria por inteiro.\n\nMe conta tudo nos mínimos detalhes assim que puder! Quero comemorar junto, aplaudir de perto e guardar mais esse momento brilhando com você.',
    assinatura: 'Com todo o meu amor, Enzo',
  },
  {
    codigo: 'CARTA_07',
    titulo: 'Abra antes de dormir para descansar em paz',
    contexto: 'Noite serena',
    conteudo:
      'Meu bem,\n\nO dia chegou ao fim e agora tudo o que ficou pendente pode esperar pelo amanhecer. Deixa os celulares, as preocupações e qualquer pressa do lado de fora do teu descanso, ajeita o travesseiro e permite que o teu corpo e a tua mente desliguem em paz.\n\nQuero que você feche os olhos sabendo que é muito amada, muito cuidada e muito importante na minha vida. Que os teus pensamentos antes do sono sejam doces, leves e tranquilos.\n\nDorme com o coração em sossego, Beatriz. Amanhã quando você acordar, eu continuo aqui, escolhendo você e torcendo por mais um dia lindo ao teu lado.',
    assinatura: 'Com todo o meu amor, Enzo',
  },
  {
    codigo: 'CARTA_08',
    titulo: 'Abra quando quiser lembrar do nosso começo e do nosso futuro',
    contexto: 'Origem e amanhã',
    conteudo:
      'Beatriz,\n\nDe vez em quando eu paro para lembrar de como tudo começou entre nós: das primeiras conversas que a gente não queria encerrar, do frio bom na barriga antes de te encontrar e da certeza silenciosa que foi crescendo sem fazer alarde.\n\nO mais bonito de tudo é perceber que o tempo passou e eu continuo descobrindo novos motivos para te admirar e te querer perto. Cada fase nossa tem seu charme, suas risadas e suas marcas que ninguém apaga.\n\nE quando olho para frente, fico animado com tudo o que ainda vamos viver: as conversas sem pressa, os planos simples realizados e os dias comuns transformados em casa. O nosso melhor capítulo ainda está sendo escrito.',
    assinatura: 'Com todo o meu amor, Enzo',
  },
];

export interface ReacaoRapida {
  id: string;
  label: string;
  detalhe: string;
}

export const REACOES_RAPIDAS: ReacaoRapida[] = [
  { id: 'saudade', label: 'Saudade', detalhe: 'Beatriz enviou um pulso de saudade' },
  { id: 'beijo', label: 'Beijo', detalhe: 'Beatriz enviou um beijo carinhoso' },
  { id: 'abraco', label: 'Abraço', detalhe: 'Beatriz pediu um abraço apertado' },
  { id: 'teamo', label: 'Te amo', detalhe: 'Beatriz declarou: Te amo' },
  { id: 'pensando', label: 'Pensando em você', detalhe: 'Beatriz está pensando no Enzo agora' },
  { id: 'cafune', label: 'Cafuné', detalhe: 'Beatriz ativou modo pedido de cafuné' },
];

export interface HumorPreset {
  id: string;
  estado: string;
  leitura: string;
  prescricao: string;
}

export const HUMORES_SCANNER: HumorPreset[] = [
  {
    id: 'radiante',
    estado: 'Radiante e leve',
    leitura: 'Nível de energia afetiva alto · sorriso detectado',
    prescricao: 'Aproveita essa vibe boa para registrar uma lembrança ou escolher nossa próxima música!',
  },
  {
    id: 'carente',
    estado: 'Querendo colo',
    leitura: 'Reserva de abraços abaixo de 40% · prioridade afetiva',
    prescricao: 'Resgate imediato recomendado: use VALE_02 ou envie o alerta no módulo Críticos.',
  },
  {
    id: 'cansada',
    estado: 'Cansada da rotina',
    leitura: 'Sobrecarga diária detectada · modo descanso necessário',
    prescricao: 'Leia a CARTA_02, desligue as cobranças por hoje e deixe que eu cuide de você.',
  },
  {
    id: 'pensativa',
    estado: 'Pensativa e nostálgica',
    leitura: 'Memórias em processamento · coração sensível',
    prescricao: 'Escreva o que está sentindo em ESCREVE_PRA_MIM.TXT que eu leio com todo carinho.',
  },
];

export interface MemoriaItem {
  id: string;
  categoria: 'Momentos' | 'Viagens & Planos' | 'Detalhes';
  titulo: string;
  nota: string;
  dataRef: string;
}

export const MURAL_MEMORIAS: MemoriaItem[] = [
  {
    id: 'mem1',
    categoria: 'Momentos',
    titulo: 'Conversas até perder a noção da hora',
    nota: 'Quando a gente olhou o relógio e já era tarde demais, mas ninguém queria dar boa noite ainda.',
    dataRef: 'Memória permanente',
  },
  {
    id: 'mem2',
    categoria: 'Detalhes',
    titulo: 'O som da sua risada espontânea',
    nota: 'Aquele momento exato em que você tenta segurar o riso e acaba rindo ainda mais.',
    dataRef: 'Arquivo favorito',
  },
  {
    id: 'mem3',
    categoria: 'Viagens & Planos',
    titulo: 'Nosso próximo fim de semana tranquilo',
    nota: 'Manhã sem despertador, trilha sonora boa e zero pressa para nada.',
    dataRef: 'Em breve',
  },
  {
    id: 'mem4',
    categoria: 'Detalhes',
    titulo: 'Mensagens de bom dia no horário de Brasília',
    nota: 'Pequenos recados logo cedo que já garantem um dia muito mais bonito.',
    dataRef: 'Rotina afetiva',
  },
];

export interface AdventureNode {
  id: string;
  cena: string;
  narrativa: string;
  escolhas: { label: string; nextId: string }[];
  final?: boolean;
}

export const ENZO_ADVENTURE_NODES: Record<string, AdventureNode> = {
  start: {
    id: 'start',
    cena: 'CAPÍTULO 01 · ESTAÇÃO NOTURNA',
    narrativa:
      'São 20:00 no horário de Brasília. O Enzo recebeu um sinal misterioso do BiaOS indicando que você abriu o terminal. Ele tem duas rotas para começar a noite:',
    escolhas: [
      { label: 'Passar no lugar favorito da Bia para buscar algo doce', nextId: 'doce' },
      { label: 'Preparar uma playlist secreta e ir direto ao encontro dela', nextId: 'playlist' },
    ],
  },
  doce: {
    id: 'doce',
    cena: 'CAPÍTULO 02 · ROTA DA SOBREMESA',
    narrativa:
      'Com o doce garantido na mochila e um bilhete dobrado no bolso, ele chega até você. Como você recebe o viajante?',
    escolhas: [
      { label: 'Com um abraço demorado antes mesmo de abrir a sacola', nextId: 'final_abraco' },
      { label: 'Rindo e perguntando qual é a senha secreta da noite', nextId: 'final_senha' },
    ],
  },
  playlist: {
    id: 'playlist',
    cena: 'CAPÍTULO 02 · FREQUÊNCIA DE RÁDIO',
    narrativa:
      'A trilha sonora começa a tocar baixinho enquanto as luzes da cidade passam pela janela. O que acontece na próxima parada?',
    escolhas: [
      { label: 'Parar no mirante para conversar olhando as estrelas', nextId: 'final_abraco' },
      { label: 'Seguir para um lanche improvisado cheio de risadas', nextId: 'final_senha' },
    ],
  },
  final_abraco: {
    id: 'final_abraco',
    cena: 'FINAL DESBLOQUEADO · SINAL COMPLETO',
    narrativa:
      'Missão concluída com 100% de sintonia! Não importa o caminho escolhido no mapa: todo destino do Enzo termina sempre ao lado da Beatriz.',
    escolhas: [{ label: 'Jogar novamente', nextId: 'start' }],
    final: true,
  },
  final_senha: {
    id: 'final_senha',
    cena: 'FINAL DESBLOQUEADO · CÓDIGO DO CORAÇÃO',
    narrativa:
      'A senha secreta era simples desde o começo: "Eu e você, sem pressa". Próxima fase: viver essa noite na vida real!',
    escolhas: [{ label: 'Jogar novamente', nextId: 'start' }],
    final: true,
  },
};

export interface ApologyTabItem {
  id: string;
  titulo: string;
  subtitulo: string;
  mensagem: string;
}

export const DESCULPAS_ABAS: ApologyTabItem[] = [
  {
    id: 'oque_houve',
    titulo: 'O que aconteceu hoje',
    subtitulo: 'Sem desculpas esfarrapadas',
    mensagem:
      'Amor, eu sei que o site caiu mais cedo e te deixou esperando justamente quando era para funcionar bonito na sua mão. Fiquei bem chateado com o susto, corri para arrumar tudo com calma e estabilizar cada cantinho para você navegar sem dor de cabeça.',
  },
  {
    id: 'meu_cuidado',
    titulo: 'O meu compromisso',
    subtitulo: 'Cuidado de verdade',
    mensagem:
      'Esse cantinho existe para te fazer sorrir, nunca para te dar trabalho ou frustração. Prometo continuar cuidando dos detalhes daqui e, principalmente, cuidando de você com atenção, paciência e presença todos os dias.',
  },
  {
    id: 'como_compensar',
    titulo: 'Para compensar o susto',
    subtitulo: 'Hoje é dia de mimo',
    mensagem:
      'Além de deixar o BiaOS firme no ar com trilha sonora especial e novidades, você já tem passe livre nos novos vales simples e o meu pedido oficial de desculpas. Pode escolher abaixo a sua reação que vai ficar salva no sistema.',
  },
];

export interface ApologyReactionOption {
  id: string;
  label: string;
  detalhe: string;
  respostaEnzo: string;
}

export const DESCULPAS_REACOES: ApologyReactionOption[] = [
  {
    id: 'desculpado',
    label: 'Desculpado, seu bobo',
    detalhe: 'Beatriz aceitou as desculpas pelo site ter caído (com sorriso)',
    respostaEnzo: 'Anotado com alívio e gratidão! Obrigado pela paciência comigo, meu bem.',
  },
  {
    id: 'mimo_simples',
    label: 'Quero um mimo simples hoje',
    detalhe: 'Beatriz aceitou as desculpas e pediu um mimo simples para compensar',
    respostaEnzo: 'Pedido registrado! Pode cobrar um mimo doce ou carinho em dobro hoje mesmo.',
  },
  {
    id: 'atencao_dobrada',
    label: 'Te perdoo, mas quero atenção extra',
    detalhe: 'Beatriz aceitou as desculpas em troca de atenção dobrada do Enzo',
    respostaEnzo: 'Combinado e fechado! Atenção extra ativada por tempo indeterminado.',
  },
];

export interface CarinhoCardItem {
  id: string;
  codigo: string;
  frenteTitulo: string;
  frenteDica: string;
  versoTitulo: string;
  versoTexto: string;
}

export const CARINHO_CARDS: CarinhoCardItem[] = [
  {
    id: 'c1',
    codigo: 'RAZÃO 01',
    frenteTitulo: 'Por que o seu sorriso desarma tudo',
    frenteDica: 'Toque para virar o cartão',
    versoTitulo: 'Leveza imediata',
    versoTexto:
      'Mesmo nos dias em que tudo parece corrido, basta um sorriso seu para mudar o clima inteiro e lembrar o que realmente importa.',
  },
  {
    id: 'c2',
    codigo: 'RAZÃO 02',
    frenteTitulo: 'O que eu mais admiro em você',
    frenteDica: 'Toque para virar o cartão',
    versoTitulo: 'Verdade e entrega',
    versoTexto:
      'Você coloca coração em tudo o que faz, cuida de quem ama de verdade e tem uma força silenciosa que me inspira demais.',
  },
  {
    id: 'c3',
    codigo: 'RAZÃO 03',
    frenteTitulo: 'Se um dia eu te encontrar...',
    frenteDica: 'Toque para virar o cartão',
    versoTitulo: 'Nossa sintonia na música',
    versoTexto:
      'Quando toca Aliança ou Tim Maia, a letra ganha o teu rosto na hora. Você é o encontro que deu sentido a tanta coisa boa em mim.',
  },
  {
    id: 'c4',
    codigo: 'RAZÃO 04',
    frenteTitulo: 'Nosso acordo de hoje',
    frenteDica: 'Toque para virar o cartão',
    versoTitulo: 'Sem pressa, só nós dois',
    versoTexto:
      'A gente não precisa de nada complicado para ser feliz junto: conversa boa, respeito, carinho sincero e vontade de ficar perto.',
  },
];

export interface MusicTrackItem {
  id: string;
  titulo: string;
  artista: string;
  src: string | null;
  dedicatoria: string;
}

export const MUSIC_TRACKLIST: MusicTrackItem[] = [
  {
    id: 'eu-amo-voce',
    titulo: 'Eu Amo Você',
    artista: 'Tim Maia',
    src: '/assets/aistudio/Tim_Maia_-_Eu_Amo_Voce__mp3.pm__711941f1.mp3',
    dedicatoria: 'Clássico direto do coração para embalar a sua visita ao BiaOS.',
  },
  {
    id: 'velha-infancia',
    titulo: 'Velha Infância',
    artista: 'Tribalistas',
    src: '/assets/aistudio/Tribalistas_-_Velha_Inf_ncia_db090dc6.mp3',
    dedicatoria: 'Você é assim, um sonho pra mim, leveza pura em cada acorde.',
  },
];

export const ALIANCA_DEDICATORIA = {
  titulo: 'Aliança',
  artista: 'Tribalistas',
  verso: 'Se um dia eu te encontrar do jeito que sonhei...',
  nota: 'Espaço reservado com carinho para a nossa música símbolo.',
};
