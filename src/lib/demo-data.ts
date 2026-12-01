import { EnemPlanoRedacao } from "@/types/enem";
import { buildThematicSvgDataUrl } from "./svg-illustrations";

export function buildDemoPlano(temaRaw: string): EnemPlanoRedacao {
  const tema = temaRaw.trim();
  const temaCurto = tema.length > 48 ? `${tema.slice(0, 45)}...` : tema;

  return {
    tema,
    eixoTematico: "Sociedade, Políticas Públicas e Cidadania",
    recorteTematico: `Análise crítica das causas estruturais e dos impactos sociais relacionados a "${tema}" no contexto brasileiro contemporâneo.`,
    modoDemo: true,
    palavrasChave: [
      {
        termo: "Invisibilidade social",
        categoria: "Consequência",
        comoUsar: "Utilize na Introdução ou no D1 para mostrar como o problema é naturalizado e afastado do debate público.",
      },
      {
        termo: "Lacuna estatal",
        categoria: "Causa",
        comoUsar: "Empregue no D1 para responsabilizar a ausência ou ineficiência de políticas públicas preventivas.",
      },
      {
        termo: "Marginalização socioeconômica",
        categoria: "Consequência",
        comoUsar: "Conecte no D2 ao impacto desigual sobre grupos vulneráveis.",
      },
      {
        termo: "Conscientização midiática e educacional",
        categoria: "Ação",
        comoUsar: "Use na Conclusão como meio/modo de transformar comportamentos e fortalecer a cidadania.",
      },
      {
        termo: "Dignidade da pessoa humana",
        categoria: "Eixo Temático",
        comoUsar: "Retome na tese e na conclusão como princípio constitucional violado pelo problema.",
      },
      {
        termo: "Estigma sociocultural",
        categoria: "Causa",
        comoUsar: "Aplique no D2 para explicar preconceitos históricos que dificultam a superação do impasse.",
      },
    ],
    conceitos: [
      {
        nome: "Cidadania de Papel",
        area: "Sociologia / Literatura",
        definicao: "Conceito de Gilberto Dimenstein que descreve direitos garantidos na Constituição, mas não efetivados na prática cotidiana.",
        aplicacaoNoTema: `Permite demonstrar que, embora a lei assegure proteção, a realidade em torno de "${temaCurto}" revela falhas na execução estatal.`,
      },
      {
        nome: "Modernidade Líquida e Individualismo",
        area: "Sociologia (Zygmunt Bauman)",
        definicao: "Fragilização dos laços de solidariedade coletiva em favor de interesses imediatos e indiferença social.",
        aplicacaoNoTema: "Ajuda a explicar por que a sociedade tende a ignorar ou naturalizar os impactos do problema.",
      },
      {
        nome: "Biopoder e Vulnerabilidade",
        area: "Filosofia (Michel Foucault)",
        definicao: "Mecanismos pelos quais instituições e o Estado regulam, incluem ou negligenciam determinados corpos e populações.",
        aplicacaoNoTema: "Sustenta a análise de quem é mais afetado pela omissão institucional no tema proposto.",
      },
      {
        nome: "Estado Democrático de Direito",
        area: "Direito Constitucional",
        definicao: "Modelo de organização política em que o poder público deve garantir igualdade material e direitos fundamentais.",
        aplicacaoNoTema: "Fundamenta a cobrança de ações concretas do Poder Executivo e Legislativo na proposta de intervenção.",
      },
    ],
    mapaMental: {
      id: "root",
      label: temaCurto,
      sublabel: "Tema Central ENEM",
      cor: "indigo",
      children: [
        {
          id: "intro",
          label: "Introdução",
          sublabel: "Contextualização + Tese",
          cor: "sky",
          children: [
            { id: "intro-rep", label: "Repertório: Constituição de 1988", sublabel: "Art. 5º e 6º (Direitos Sociais)", cor: "sky" },
            { id: "intro-tese", label: "Tese: Omissão Estatal + Estigma", sublabel: "2 eixos para D1 e D2", cor: "sky" },
          ],
        },
        {
          id: "d1",
          label: "Desenvolvimento 1 (D1)",
          sublabel: "Causa 1: Lacuna Estatal",
          cor: "emerald",
          children: [
            { id: "d1-arg", label: "Argumento: Políticas insuficientes", sublabel: "Falta de fiscalização e investimento", cor: "emerald" },
            { id: "d1-rep", label: "Repertório: Gilberto Dimenstein", sublabel: "O Cidadão de Papel", cor: "emerald" },
          ],
        },
        {
          id: "d2",
          label: "Desenvolvimento 2 (D2)",
          sublabel: "Causa 2: Fator Sociocultural",
          cor: "amber",
          children: [
            { id: "d2-arg", label: "Argumento: Naturalização do problema", sublabel: "Indiferença e desinformação", cor: "amber" },
            { id: "d2-rep", label: "Repertório: Zygmunt Bauman", sublabel: "Modernidade Líquida", cor: "amber" },
          ],
        },
        {
          id: "conc",
          label: "Conclusão",
          sublabel: "Intervenção (5 elementos)",
          cor: "rose",
          children: [
            { id: "conc-ag", label: "Agente: Poder Público + MEC", sublabel: "Atuação conjunta", cor: "rose" },
            { id: "conc-ac", label: "Ação: Políticas + Educação", sublabel: "Fiscalização e campanhas", cor: "rose" },
            { id: "conc-ef", label: "Efeito: Plena cidadania", sublabel: "Superar a 'cidadania de papel'", cor: "rose" },
          ],
        },
      ],
    },
    estruturaEnem: {
      introducao: {
        contextualizacao: `Apresentar o contraste entre os direitos garantidos pela Constituição Federal de 1988 e a persistência dos desafios ligados a "${tema}" no Brasil atual.`,
        problemaCentral: `Evidenciar que a problemática não é pontual, mas estrutural, afetando a igualdade de oportunidades e a dignidade social.`,
        teseSugerida: `Nesse sentido, urge analisar como a ineficiência estatal e a naturalização sociocultural do problema perpetuam esse cenário no país.`,
        palavrasChave: ["Constituição de 1988", "Dignidade humana", "Ineficiência estatal", "Naturalização"],
        repertorioAbertura: {
          titulo: "Constituição Federal de 1988 (Art. 5º e Art. 6º)",
          tipo: "Legislação",
          autorOuFonte: "Assembleia Nacional Constituinte (1988)",
          resumo: "A Carta Magna assegura a igualdade de todos perante a lei e estabelece direitos sociais fundamentais como educação, saúde, trabalho e segurança.",
          comoConectar: `Use por contraste: "Embora a Constituição de 1988 garanta a dignidade e os direitos sociais a todos os cidadãos, a realidade observada em relação a ${temaCurto} revela um abismo entre a norma e a prática."`,
          indicadoPara: "Introdução",
        },
      },
      d1: {
        titulo: "Desenvolvimento 1 — A omissão e a insuficiência das políticas públicas",
        ideiaCentral: "Demonstrar que a ausência de planejamento contínuo, orçamento e fiscalização por parte do Estado mantém o problema ativo.",
        argumentos: [
          {
            titulo: "Descompasso entre lei e execução prática",
            causa: "Baixo investimento, falta de capilaridade dos serviços públicos e fiscalização precária.",
            consequencia: "Populações vulneráveis ficam desassistidas e o problema se agrava ao longo das gerações.",
            desenvolvimentoSugerido: `Em primeira análise, é imperativo destacar que a negligência governamental atua como mola propulsora de "${temaCurto}". Sem mecanismos eficazes de monitoramento e financiamento contínuo, as garantias legais tornam-se meramente simbólicas.`,
          },
          {
            titulo: "Assimetria regional no acesso a direitos",
            causa: "Concentração de recursos e infraestrutura em grandes centros urbanos.",
            consequencia: "Periferias e áreas rurais sofrem de forma desproporcional.",
            desenvolvimentoSugerido: "Consequentemente, cria-se um ciclo de exclusão que impede a mobilidade social e amplia as desigualdades já existentes.",
          },
        ],
        repertorios: [
          {
            titulo: "O Cidadão de Papel",
            tipo: "Literatura/Arte",
            autorOuFonte: "Gilberto Dimenstein",
            resumo: "Obra jornalística que evidencia como leis avançadas no Brasil frequentemente não se traduzem em proteção real para a população.",
            comoConectar: "Relacione diretamente à tese de omissão estatal: os direitos existem no papel, mas não chegam à prática cotidiana.",
            indicadoPara: "D1",
          },
          {
            titulo: "Dados do IBGE / IPEA sobre desigualdade estrutural",
            tipo: "Dados/Atualidades",
            autorOuFonte: "IBGE / IPEA",
            resumo: "Levantamentos recorrentes apontam disparidades regionais e socioeconômicas no acesso a serviços essenciais.",
            comoConectar: "Use para dar concretude empírica ao argumento de que a falha estatal atinge grupos específicos com maior rigor.",
            indicadoPara: "D1",
          },
        ],
        conceitosRelacionados: ["Cidadania de Papel", "Estado Democrático de Direito"],
        palavrasChave: ["Lacuna estatal", "Subfinanciamento", "Assimetria regional", "Inoperância"],
      },
      d2: {
        titulo: "Desenvolvimento 2 — Raízes socioculturais, estigma e indiferença coletiva",
        ideiaCentral: "Explicar como preconceitos históricos, desinformação e individualismo contemporâneo dificultam o enfrentamento do tema.",
        argumentos: [
          {
            titulo: "Naturalização e invisibilidade do problema",
            causa: "Falta de debate qualificado nas escolas e na mídia, somada a estigmas históricos.",
            consequencia: "A sociedade passa a enxergar a situação como normal ou inevitável, reduzindo a pressão por mudanças.",
            desenvolvimentoSugerido: `Ademais, o silenciamento sociocultural contribui decisivamente para a manutenção de "${temaCurto}". Quando a coletividade naturaliza desigualdades, o debate público perde força e soluções estruturais são adiadas.`,
          },
          {
            titulo: "Desinformação e fragilidade da empatia social",
            causa: "Circulação de discursos simplistas e ausência de letramento crítico.",
            consequencia: "Culpabilização dos indivíduos afetados em vez de análise das causas sistêmicas.",
            desenvolvimentoSugerido: "Dessa forma, transfere-se uma responsabilidade coletiva e institucional para a esfera individual, agravando a marginalização.",
          },
        ],
        repertorios: [
          {
            titulo: "Modernidade Líquida",
            tipo: "Filosofia/Sociologia",
            autorOuFonte: "Zygmunt Bauman",
            resumo: "Análise sobre a fluidez das relações contemporâneas, marcada pelo individualismo e pela indiferença diante do sofrimento alheio.",
            comoConectar: "Use para explicar por que a sociedade tende a ignorar problemas coletivos que não a atingem diretamente.",
            indicadoPara: "D2",
          },
          {
            titulo: "A banalidade do mal / Invisibilidade social",
            tipo: "Filosofia/Sociologia",
            autorOuFonte: "Hannah Arendt / Jessé Souza",
            resumo: "Reflexões sobre como processos sociais naturalizam exclusões e tornam grupos inteiros invisíveis ao olhar público.",
            comoConectar: "Articule com a falta de senso crítico e o costume social diante das injustiças ligadas ao tema.",
            indicadoPara: "D2",
          },
        ],
        conceitosRelacionados: ["Modernidade Líquida", "Biopoder e Vulnerabilidade"],
        palavrasChave: ["Estigma", "Invisibilidade", "Individualismo", "Letramento crítico"],
      },
      conclusao: {
        retomadaTese: `Portanto, medidas urgentes são necessárias para mitigar os entraves ligados a "${tema}" e assegurar a efetivação da cidadania no Brasil.`,
        propostasIntervencao: [
          {
            titulo: "Proposta 1 — Atuação Estatal e Políticas Públicas (Foco no D1)",
            agente: "O Governo Federal, por intermédio dos Ministérios competentes (como Educação, Saúde ou Direitos Humanos)",
            acao: "deve ampliar e descentralizar programas de atendimento, prevenção e fiscalização voltados ao enfrentamento do problema",
            meioModo: "por meio do direcionamento de verbas públicas específicas no orçamento anual e de parcerias com estados e municípios",
            efeitoFinalidade: "a fim de garantir que a proteção prevista em lei alcance efetivamente todas as regiões e populações vulneráveis",
            detalhamento: "com criação de metas semestrais transparentes e canais gratuitos de acompanhamento para a população",
            paragrafoModelo: `Portanto, cabe ao Governo Federal, por intermédio dos Ministérios competentes, ampliar e descentralizar programas de prevenção, assistência e fiscalização relacionados a "${temaCurto}". Isso deve ocorrer por meio do direcionamento de verbas específicas e de parcerias com estados e municípios — com metas semestrais transparentes e canais gratuitos de atendimento —, a fim de assegurar que os direitos constitucionais deixem de existir apenas no papel e alcancem toda a população.`,
          },
          {
            titulo: "Proposta 2 — Transformação Educacional e Midiática (Foco no D2)",
            agente: "O Ministério da Educação (MEC), em parceria com as secretarias escolares e a mídia de massa",
            acao: "deve promover campanhas permanentes de conscientização e projetos pedagógicos interdisciplinares",
            meioModo: "mediante debates em sala de aula, oficinas comunitárias e veiculação de conteúdos informativos em redes sociais e TV aberta",
            efeitoFinalidade: "com o intuito de desconstruir estigmas históricos e estimular o pensamento crítico e a empatia social",
            detalhamento: "envolvendo profissionais capacitados e materiais acessíveis adaptados às diferentes faixas etárias",
            paragrafoModelo: `Paralelamente, o Ministério da Educação, em parceria com escolas e meios de comunicação, deve promover projetos pedagógicos e campanhas de conscientização mediante debates escolares e conteúdos digitais acessíveis — elaborados por profissionais capacitados —, com o fito de combater a desinformação e o estigma social.`,
          },
        ],
        fraseFechamento: "Dessa forma, o Brasil avançará na superação da 'cidadania de papel' denunciada por Dimenstein, construindo uma sociedade mais justa e igualitária.",
      },
    },
    imagens: [
      {
        titulo: "Mapa Visual do Tema e Direitos Constitucionais",
        legenda: "Contraste entre a garantia legal (CF/88) e a realidade social",
        relacaoComTema: `Ajuda a fixar a ideia central da Introdução e do D1 para "${temaCurto}".`,
        promptVisual: `Editorial illustration representing "${tema}", contrasting constitutional rights and social reality in Brazil, clean modern vector style, high contrast`,
        imageUrl: buildThematicSvgDataUrl(temaCurto, "Introdução & D1 · Constituição Federal vs. Realidade Social", "Mapa Visual", 0),
        isAiGenerated: false,
      },
      {
        titulo: "O Cidadão de Papel — Gilberto Dimenstein",
        legenda: "Repertório sociocultural para o Desenvolvimento 1",
        relacaoComTema: "Representação simbólica de leis que existem no papel mas não se efetivam na prática.",
        promptVisual: `Minimalist conceptual art of a paper silhouette holding a constitution book in a modern Brazilian city, warm lighting, editorial magazine style`,
        imageUrl: buildThematicSvgDataUrl("O Cidadão de Papel", "Gilberto Dimenstein · Leis avançadas no papel, lacunas na execução prática", "Repertório D1", 1),
        isAiGenerated: false,
      },
      {
        titulo: "Modernidade Líquida — Zygmunt Bauman",
        legenda: "Repertório sociocultural para o Desenvolvimento 2",
        relacaoComTema: "Ilustra o individualismo e a naturalização dos problemas coletivos.",
        promptVisual: `Conceptual editorial artwork showing isolated figures connected by fragile glowing threads in a liquid glass city, representing Zygmunt Bauman liquid modernity`,
        imageUrl: buildThematicSvgDataUrl("Modernidade Líquida", "Zygmunt Bauman · Individualismo e indiferença diante de problemas coletivos", "Repertório D2", 2),
        isAiGenerated: false,
      },
      {
        titulo: "Os 5 Elementos da Intervenção ENEM",
        legenda: "Agente + Ação + Meio/Modo + Efeito + Detalhamento",
        relacaoComTema: "Checklist visual para garantir nota máxima (200 pontos) na Competência 5.",
        promptVisual: `Clean educational infographic diagram with 5 interconnected pillars representing Agent, Action, Means, Effect, and Detailing in modern flat design`,
        imageUrl: buildThematicSvgDataUrl("Competência 5 (200 pts)", "Agente · Ação · Meio/Modo · Efeito · Detalhamento", "Conclusão ENEM", 3),
        isAiGenerated: false,
      },
    ],
  };
}
