import { deriveMindMap } from "@/domain/enem/mind-map";
import type { EnemPlanoRedacao } from "@/domain/enem/types";

function normalizeKey(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}

function finalizeDemoPlano(raw: Omit<EnemPlanoRedacao, "mapaMental">): EnemPlanoRedacao {
  return {
    ...raw,
    mapaMental: deriveMindMap(raw.tema, raw.estruturaEnem),
  };
}

function buildSaudeMentalPlano(tema: string): EnemPlanoRedacao {
  return finalizeDemoPlano({
    tema,
    eixoTematico: "Saúde Pública, Juventude e Bem-Estar",
    recorteTematico:
      "Análise dos obstáculos estruturais e culturais que dificultam o cuidado com a saúde mental de jovens brasileiros, considerando pressão digital, estigma e cobertura insuficiente da rede pública.",
    modoDemo: true,
    palavrasChave: [
      {
        termo: "Hiperconectividade",
        categoria: "Causa",
        comoUsar: "Use no D2 para abordar a exposição constante às redes sociais e a comparação estética e produtiva.",
      },
      {
        termo: "Estigma psicossocial",
        categoria: "Causa",
        comoUsar: "Aplique na Introdução ou D2 para mostrar como o preconceito silencia a busca por acompanhamento.",
      },
      {
        termo: "Rede de Atenção Psicossocial (RAPS)",
        categoria: "Ação",
        comoUsar: "Cite no D1 (lacuna de acesso) e retome na Conclusão como estrutura pública a ser ampliada.",
      },
      {
        termo: "Sociedade do cansaço",
        categoria: "Eixo Temático",
        comoUsar: "Conceito-chave para explicar a autoexploração por desempenho acadêmico e profissional precoce.",
      },
      {
        termo: "Adoecimento silencioso",
        categoria: "Consequência",
        comoUsar: "Empregue para sintetizar quadros de ansiedade e depressão sem diagnóstico oportuno.",
      },
      {
        termo: "Acolhimento interdisciplinar",
        categoria: "Ação",
        comoUsar: "Utilize na Conclusão para integrar escolas, famílias e equipes multiprofissionais do SUS.",
      },
    ],
    conceitos: [
      {
        nome: "Sociedade do Cansaço",
        area: "Filosofia (Byung-Chul Han)",
        definicao:
          "Diagnóstico contemporâneo segundo o qual o excesso de positividade e cobrança por desempenho leva o indivíduo à autoexploração e ao esgotamento psíquico.",
        aplicacaoNoTema:
          "Fundamenta o D2 ao explicar por que jovens internalizam cobranças extremas em vestibulares, trabalho e redes sociais.",
      },
      {
        nome: "Saúde como Direito Social Integral",
        area: "Direito Constitucional (CF/88)",
        definicao:
          "O artigo 196 da Constituição estabelece a saúde — em sua dimensão física e mental — como direito de todos e dever do Estado.",
        aplicacaoNoTema:
          "Sustenta o contraste na Introdução e a cobrança de expansão dos CAPS no D1 e na Conclusão.",
      },
      {
        nome: "Acolhimento Escolar e Psicologia Educacional",
        area: "Educação / Psicologia Social",
        definicao:
          "Atuação preventiva de equipes psicossociais no ambiente escolar para identificar sinais precoces de sofrimento emocional.",
        aplicacaoNoTema:
          "Base concreta para construir uma proposta de intervenção viável envolvendo o MEC e as secretarias estaduais.",
      },
      {
        nome: "Estigma Social",
        area: "Sociologia (Erving Goffman)",
        definicao:
          "Processo pelo qual características ou condições de saúde são rotuladas como fraqueza, gerando vergonha e afastamento social.",
        aplicacaoNoTema:
          "Ajuda a explicar a demora de adolescentes e famílias em reconhecer transtornos mentais como questões de saúde.",
      },
    ],
    estruturaEnem: {
      introducao: {
        contextualizacao:
          "A Constituição Federal de 1988, em seu artigo 196, consagra a saúde como direito de todos e dever do Estado, o que engloba o equilíbrio emocional e psíquico.",
        problemaCentral:
          "Na prática brasileira, contudo, a valorização da saúde mental entre os jovens enfrenta entraves persistentes, refletidos no aumento de quadros de ansiedade e esgotamento sem acompanhamento adequado.",
        teseSugerida:
          "Nesse cenário, cabe analisar como a subestruturação da rede pública de cuidado psicossocial e a cultura de estigmatização associada à pressão por desempenho perpetuam o problema.",
        palavrasChave: ["Art. 196 CF/88", "Saúde integral", "RAPS", "Estigma psicossocial"],
        repertorioAbertura: {
          titulo: "Constituição Federal de 1988 — Artigo 196",
          tipo: "Legislação",
          autorOuFonte: "Constituição da República Federativa do Brasil",
          resumo:
            "Define a saúde como direito universal garantido mediante políticas sociais e econômicas que reduzam o risco de doença e de outros agravos.",
          comoConectar:
            "Use por contraste: mostre que, embora a legislação preveja cuidado integral, a saúde psíquica juvenil ainda ocupa espaço secundário na efetivação de políticas públicas.",
          indicadoPara: "Introdução",
          precisaVerificacao: true,
        },
      },
      d1: {
        titulo: "Insuficiência da rede pública de atenção psicossocial",
        ideiaCentral:
          "Evidenciar que o acesso gratuito a psicólogos e psiquiatras pelo SUS ainda é concentrado e insuficiente diante da demanda juvenil.",
        argumentos: [
          {
            titulo: "Descompasso entre demanda juvenil e oferta nos CAPS",
            causa: "Subfinanciamento da Rede de Atenção Psicossocial e concentração de unidades infantojuvenis em capitais.",
            consequencia: "Longas filas de espera que agravam quadros tratáveis quando acolhidos precocemente.",
            desenvolvimentoSugerido:
              "Em primeira análise, a limitada capilaridade da rede pública dificulta a prevenção do sofrimento psíquico entre jovens. Embora a Lei 13.935/2019 preveja serviços de psicologia e serviço social nas redes públicas de educação básica, sua efetivação ainda é desigual nos municípios, mantendo o cuidado emocional restrito a quem pode custear atendimento privado.",
          },
          {
            titulo: "Fragilidade da prevenção no ambiente escolar",
            causa: "Ausência de protocolos contínuos de escuta e formação docente voltada à identificação de sinais de alerta.",
            consequencia: "Queda no rendimento escolar, isolamento e evasão sem mediação institucional.",
            desenvolvimentoSugerido:
              "Consequentemente, a escola — espaço onde adolescentes passam grande parte do dia — deixa de atuar como ponto estratégico de acolhimento e encaminhamento à rede de saúde.",
          },
        ],
        repertorios: [
          {
            titulo: "Lei nº 13.935/2019 (Psicologia e Serviço Social na Educação Básica)",
            tipo: "Legislação",
            autorOuFonte: "Congresso Nacional (2019)",
            resumo:
              "Determina que as redes públicas de educação básica disponham de serviços de psicologia e de serviço social para atender às necessidades prioritárias do processo educativo.",
            comoConectar:
              "Relacione à distância entre previsão legal e cobertura real nos municípios brasileiros, fortalecendo o argumento da lacuna estatal.",
            indicadoPara: "D1",
            precisaVerificacao: true,
          },
          {
            titulo: "Relatórios da OMS sobre saúde mental na adolescência",
            tipo: "Dados/Atualidades",
            autorOuFonte: "Organização Mundial da Saúde (OMS)",
            resumo:
              "Levantamentos internacionais apontam alta prevalência de transtornos de ansiedade e depressão entre jovens e destacam a baixa cobertura de atendimento especializado.",
            comoConectar:
              "Use para fundamentar a urgência de ampliar a RAPS e os CAPS infantojuvenis no Brasil (confira os indicadores atualizados antes da aula).",
            indicadoPara: "D1",
            precisaVerificacao: true,
          },
        ],
        conceitosRelacionados: ["Saúde como Direito Social Integral", "Acolhimento Escolar"],
        palavrasChave: ["RAPS", "CAPS", "Subfinanciamento", "Assimetria regional"],
      },
      d2: {
        titulo: "Cultura do desempenho, redes sociais e estigma",
        ideiaCentral:
          "Explicar como a cobrança por produtividade constante e o preconceito contra o adoecimento emocional silenciam os jovens.",
        argumentos: [
          {
            titulo: "Autoexploração e comparação constante nas redes",
            causa: "Algoritmos que reforçam padrões irreais de sucesso, corpo e felicidade aliados à pressão por resultados precoces.",
            consequencia: "Exaustão emocional, sentimento crônico de inadequação e distúrbios de ansiedade.",
            desenvolvimentoSugerido:
              "Ademais, fatores socioculturais ampliam a vulnerabilidade psíquica da juventude. Sob a ótica do filósofo Byung-Chul Han, a 'sociedade do cansaço' converte o indivíduo em cobrador implacável de si mesmo — dinâmica potencializada pela vitrine incessante das redes digitais.",
          },
          {
            titulo: "Estigma familiar e banalização do sofrimento",
            causa: "Visão ultrapassada que reduz transtornos psíquicos à falta de esforço ou 'frescura'.",
            consequencia: "Jovens ocultam sintomas por medo de julgamento, retardando o pedido de ajuda.",
            desenvolvimentoSugerido:
              "Somado a isso, o estigma social transformado em tabu familiar desencoraja o diálogo aberto, reforçando o adoecimento silencioso.",
          },
        ],
        repertorios: [
          {
            titulo: "Sociedade do Cansaço",
            tipo: "Filosofia/Sociologia",
            autorOuFonte: "Byung-Chul Han",
            resumo:
              "Obra filosófica que examina o esgotamento mental na contemporaneidade causado pelo imperativo de desempenho e hiperatividade.",
            comoConectar:
              "Conecte diretamente à rotina de vestibulares, trabalho precoce e exposição digital vivida pelos jovens brasileiros.",
            indicadoPara: "D2",
            precisaVerificacao: false,
          },
          {
            titulo: "Estigma: Notas sobre a Manipulação da Identidade Deteriorada",
            tipo: "Filosofia/Sociologia",
            autorOuFonte: "Erving Goffman",
            resumo:
              "Estudo sociológico clássico sobre como rótulos sociais marginalizam pessoas associadas a condições vistas como fora do padrão.",
            comoConectar:
              "Use para explicar por que admitir sofrimento emocional ainda provoca vergonha e silenciamento entre adolescentes.",
            indicadoPara: "D2",
            precisaVerificacao: false,
          },
        ],
        conceitosRelacionados: ["Sociedade do Cansaço", "Estigma Social"],
        palavrasChave: ["Hiperconectividade", "Autoexploração", "Estigma", "Adoecimento silencioso"],
      },
      conclusao: {
        retomadaTese:
          "Portanto, enfrentar os desafios ligados à saúde mental juvenil exige ampliar a estrutura pública de acolhimento e desconstruir estigmas culturais.",
        propostasIntervencao: [
          {
            titulo: "Proposta 1 — Expansão da RAPS e Psicologia Escolar (Foco no D1)",
            agente: "O Ministério da Saúde, em articulação com o Ministério da Educação (MEC) e secretarias municipais",
            acao: "deve expandir o atendimento psicossocial infantojuvenil e efetivar equipes multiprofissionais nas escolas públicas",
            meioModo: "por meio do repasse de verbas vinculadas à ampliação de CAPS infantojuvenis e da contratação de psicólogos e assistentes sociais previstos na Lei 13.935/2019",
            efeitoFinalidade: "a fim de garantir acolhimento preventivo, gratuito e descentralizado a adolescentes em todas as regiões do país",
            detalhamento: "com protocolos integrados de encaminhamento rápido entre escolas e unidades básicas de saúde",
            paragrafoModelo:
              "Portanto, cabe ao Ministério da Saúde, em articulação com o Ministério da Educação e as secretarias municipais, expandir o atendimento psicossocial infantojuvenil e efetivar equipes multiprofissionais nas escolas públicas. Isso deve ocorrer por meio de verbas vinculadas à ampliação dos CAPS infantojuvenis e da contratação de psicólogos escolares — com protocolos integrados de encaminhamento rápido entre escolas e postos de saúde —, a fim de assegurar acolhimento preventivo e gratuito aos jovens em todo o país.",
          },
          {
            titulo: "Proposta 2 — Educação Emocional e Combate ao Estigma (Foco no D2)",
            agente: "As escolas públicas e privadas, apoiadas por conselhos de psicologia e pela mídia de massa",
            acao: "devem promover rodas permanentes de diálogo, oficinas sobre uso saudável de telas e campanhas educativas",
            meioModo: "mediante encontros periódicos com estudantes e famílias, além de conteúdos acessíveis em redes sociais e TV aberta",
            efeitoFinalidade: "com o intuito de desnaturalizar a pressão excessiva por desempenho e eliminar o preconceito contra a busca por terapia",
            detalhamento: "conduzidos por profissionais habilitados e adaptados à linguagem juvenil",
            paragrafoModelo:
              "Paralelamente, escolas e meios de comunicação, com apoio de conselhos de psicologia, devem promover oficinas sobre saúde emocional e campanhas informativas mediante encontros com estudantes e famílias e conteúdos digitais acessíveis — conduzidos por profissionais habilitados —, com o intuito de combater o estigma e incentivar o cuidado preventivo.",
          },
        ],
        fraseFechamento:
          "Assim, o direito à saúde previsto na Constituição de 1988 deixará o plano formal para se efetivar na rotina da juventude brasileira.",
      },
    },
  });
}

function buildIaEducacaoPlano(tema: string): EnemPlanoRedacao {
  return finalizeDemoPlano({
    tema,
    eixoTematico: "Educação, Tecnologia e Inclusão Digital",
    recorteTematico:
      "Equilíbrio entre o potencial pedagógico da inteligência artificial e os riscos de ampliação da desigualdade digital, plágio acrítico e precarização da mediação docente no Brasil.",
    modoDemo: true,
    palavrasChave: [
      {
        termo: "Letramento digital crítico",
        categoria: "Ação",
        comoUsar: "Essencial no D2 e na Conclusão para defender o uso ético e reflexivo da IA em vez da proibição simples.",
      },
      {
        termo: "Abismo socioeconômico digital",
        categoria: "Causa",
        comoUsar: "Use no D1 para mostrar como escolas sem conectividade ficam à margem das inovações.",
      },
      {
        termo: "Mediação docente",
        categoria: "Eixo Temático",
        comoUsar: "Destaque que a tecnologia complementa, mas não substitui o papel formativo do professor.",
      },
      {
        termo: "Dependência cognitiva",
        categoria: "Consequência",
        comoUsar: "Empregue no D2 para explicar a perda de autonomia intelectual quando a IA faz a tarefa pelo estudante.",
      },
      {
        termo: "Viés algorítmico",
        categoria: "Causa",
        comoUsar: "Aplique para discutir erros factuais e reprodução de preconceitos em ferramentas automatizadas.",
      },
      {
        termo: "Democratização tecnológica",
        categoria: "Ação",
        comoUsar: "Retome na Conclusão ao propor infraestrutura pública e formação continuada de professores.",
      },
    ],
    conceitos: [
      {
        nome: "Pedagogia da Autonomia",
        area: "Educação (Paulo Freire)",
        definicao:
          "Concepção educacional que entende ensinar não como transferência mecânica de respostas, mas como criação de condições para o pensamento crítico.",
        aplicacaoNoTema:
          "Permite contrastar o uso passivo da IA (copiar respostas prontas) com o uso pedagógico que estimula autonomia.",
      },
      {
        nome: "Exclusão Digital Estrutural",
        area: "Sociologia / Políticas Públicas",
        definicao:
          "Desigualdade no acesso à internet de qualidade, equipamentos adequados e formação para utilizar tecnologias de forma produtiva.",
        aplicacaoNoTema:
          "Sustenta o D1 ao demonstrar que a IA pode aprofundar a distância entre ensino privado e escolas públicas sem infraestrutura.",
      },
      {
        nome: "Meio Técnico-Científico-Informacional",
        area: "Geografia (Milton Santos)",
        definicao:
          "Fase do espaço geográfico marcada pela ciência e informação, distribuídas de modo seletivo e desigual no território.",
        aplicacaoNoTema:
          "Repertório produtivo para explicar por que inovações tecnológicas não beneficiam automaticamente todos os estudantes.",
      },
      {
        nome: "Ética e Governança de Dados na Educação",
        area: "Direito Digital / LGPD",
        definicao:
          "Conjunto de normas para proteger privacidade de menores e assegurar transparência no uso educacional de algoritmos.",
        aplicacaoNoTema:
          "Enriquece a proposta de intervenção com diretrizes concretas de proteção estudantil.",
      },
    ],
    estruturaEnem: {
      introducao: {
        contextualizacao:
          "O geógrafo brasileiro Milton Santos destacou que o avanço do meio técnico-científico-informacional ocorre de maneira seletiva, ampliando assimetrias quando não acompanhado por políticas inclusivas.",
        problemaCentral:
          "No Brasil contemporâneo, a chegada acelerada da inteligência artificial às escolas revela tanto oportunidades de personalização do ensino quanto riscos de exclusão e superficialidade na aprendizagem.",
        teseSugerida:
          "Diante disso, é fundamental analisar como a desigualdade de infraestrutura digital e a carência de letramento crítico e formação docente condicionam os impactos da IA na educação brasileira.",
        palavrasChave: ["Milton Santos", "Exclusão digital", "Letramento crítico", "Mediação docente"],
        repertorioAbertura: {
          titulo: "Meio Técnico-Científico-Informacional",
          tipo: "Filosofia/Sociologia",
          autorOuFonte: "Milton Santos",
          resumo:
            "Conceito geográfico que mostra como tecnologia e informação reorganizam a sociedade, mas se distribuem de forma desigual entre regiões e classes.",
          comoConectar:
            "Use para introduzir a ambivalência da IA: ela moderniza o ensino onde há estrutura, mas aprofunda desigualdades onde falta o básico.",
          indicadoPara: "Introdução",
          precisaVerificacao: false,
        },
      },
      d1: {
        titulo: "Aprofundamento das desigualdades pela exclusão digital",
        ideiaCentral:
          "Mostrar que sem internet banda larga e dispositivos nas escolas públicas, a IA tende a ampliar o fosso educacional brasileiro.",
        argumentos: [
          {
            titulo: "Assimetria de conectividade entre redes de ensino",
            causa: "Investimento insuficiente em infraestrutura tecnológica nas escolas públicas de regiões periféricas e rurais.",
            consequencia: "Estudantes de maior renda dominam ferramentas avançadas enquanto parte da rede pública segue sem acesso básico.",
            desenvolvimentoSugerido:
              "Em primeiro plano, a inserção da inteligência artificial sem democratização prévia de infraestrutura fere o princípio constitucional da igualdade de condições no ensino. Enquanto instituições com maior recurso integram tutores digitais, milhares de estudantes ainda enfrentam falta de conectividade estável.",
          },
          {
            titulo: "Risco de substituição apressada da mediação humana",
            causa: "Visão tecnicista que trata softwares como substitutos baratos para o investimento na carreira docente.",
            consequencia: "Empobrecimento do vínculo pedagógico e da escuta individualizada em sala de aula.",
            desenvolvimentoSugerido:
              "Desse modo, tratar a tecnologia como solução isolada desvia recursos de demandas estruturais da escola pública, como valorização docente e redução de turmas superlotadas.",
          },
        ],
        repertorios: [
          {
            titulo: "Constituição Federal de 1988 — Artigos 205 e 206",
            tipo: "Legislação",
            autorOuFonte: "Constituição Federal (1988)",
            resumo:
              "Estabelecem a educação como direito de todos e asseguram igualdade de condições para o acesso e a permanência na escola.",
            comoConectar:
              "Demonstre que a desigualdade no acesso às ferramentas digitais compromete a igualdade de condições prevista no texto constitucional.",
            indicadoPara: "D1",
            precisaVerificacao: true,
          },
          {
            titulo: "Pesquisa TIC Educação (CETIC.br)",
            tipo: "Dados/Atualidades",
            autorOuFonte: "CETIC.br / NIC.br",
            resumo:
              "Levantamento anual que monitora conectividade, uso pedagógico de tecnologias e infraestrutura digital nas escolas brasileiras.",
            comoConectar:
              "Use como referência empírica da disparidade de infraestrutura entre escolas urbanas, rurais, públicas e privadas.",
            indicadoPara: "D1",
            precisaVerificacao: true,
          },
        ],
        conceitosRelacionados: ["Exclusão Digital Estrutural", "Meio Técnico-Científico-Informacional"],
        palavrasChave: ["Abismo digital", "Igualdade de condições", "Conectividade", "Mediação docente"],
      },
      d2: {
        titulo: "Uso acrítico, dependência cognitiva e formação docente",
        ideiaCentral:
          "Discutir como a ausência de letramento digital transforma a IA em atalho que enfraquece a escrita, a leitura crítica e a verificação de informações.",
        argumentos: [
          {
            titulo: "Terceirização do raciocínio e plágio acrítico",
            causa: "Falta de orientação pedagógica sobre limites, vieses e erros factuais de sistemas generativos.",
            consequencia: "Redução da capacidade de argumentação autoral e aceitação passiva de informações imprecisas.",
            desenvolvimentoSugerido:
              "Outrossim, a ausência de letramento digital crítico compromete a autonomia intelectual dos discentes. Como defendeu Paulo Freire em 'Pedagogia da Autonomia', educar requer estimular a curiosidade crítica — processo esvaziado quando a ferramenta automatizada substitui a reflexão do estudante.",
          },
          {
            titulo: "Lacuna na formação continuada de professores",
            causa: "Rápida evolução das ferramentas de IA sem programas públicos sistemáticos de capacitação docente.",
            consequencia: "Insegurança pedagógica em sala de aula e dificuldade para redesenhar avaliações.",
            desenvolvimentoSugerido:
              "Consequentemente, sem apoio formativo, o docente fica sobrecarregado diante de novas práticas estudantis sem instrumentos pedagógicos atualizados.",
          },
        ],
        repertorios: [
          {
            titulo: "Pedagogia da Autonomia",
            tipo: "Filosofia/Sociologia",
            autorOuFonte: "Paulo Freire",
            resumo:
              "Defende uma educação dialógica e crítica que forme sujeitos autônomos, em oposição à repetição mecânica de conteúdos.",
            comoConectar:
              "Aplique para sustentar que a IA só é educativa quando usada para questionar, revisar e aprofundar o pensamento do aluno.",
            indicadoPara: "D2",
            precisaVerificacao: false,
          },
          {
            titulo: "Recomendações da UNESCO sobre IA na Educação",
            tipo: "Dados/Atualidades",
            autorOuFonte: "UNESCO",
            resumo:
              "Diretrizes internacionais que enfatizam abordagem centrada no ser humano, proteção de dados estudantis e protagonismo docente.",
            comoConectar:
              "Fortalece a defesa de protocolos éticos e de formação de professores antes da adoção irrestrita em sala.",
            indicadoPara: "D2",
            precisaVerificacao: true,
          },
        ],
        conceitosRelacionados: ["Pedagogia da Autonomia", "Ética e Governança de Dados"],
        palavrasChave: ["Letramento digital", "Dependência cognitiva", "Viés algorítmico", "Autonomia"],
      },
      conclusao: {
        retomadaTese:
          "Portanto, potencializar os benefícios da inteligência artificial na educação brasileira exige unir inclusão digital estrutural e letramento crítico mediado por docentes.",
        propostasIntervencao: [
          {
            titulo: "Proposta 1 — Infraestrutura e Formação Docente (Foco no D1 e D2)",
            agente: "O Ministério da Educação (MEC), em parceria com o Ministério das Comunicações e secretarias estaduais",
            acao: "deve universalizar a conectividade de qualidade nas escolas públicas e instituir programas permanentes de formação docente para o uso ético da IA",
            meioModo: "por meio de investimentos públicos vinculados à infraestrutura escolar e de cursos gratuitos em parceria com universidades federais",
            efeitoFinalidade: "a fim de reduzir o abismo digital e assegurar que a IA atue como instrumento de apoio ao pensamento crítico e à aprendizagem autoral",
            detalhamento: "com fornecimento de laboratórios compartilhados e cartilhas práticas de validação de fontes e proteção de dados",
            paragrafoModelo:
              "Portanto, cabe ao Ministério da Educação, em parceria com o Ministério das Comunicações e as secretarias estaduais, universalizar a conectividade escolar e instituir formação continuada docente para o uso ético da inteligência artificial. Isso deve ocorrer por meio de verbas públicas dedicadas à infraestrutura das escolas e cursos gratuitos ofertados por universidades federais — acompanhados de laboratórios compartilhados e diretrizes de verificação de fontes —, a fim de reduzir a exclusão digital e fortalecer a autonomia intelectual dos estudantes.",
          },
          {
            titulo: "Proposta 2 — Letramento Digital no Currículo Escolar (Foco no D2)",
            agente: "As redes de ensino públicas e privadas, orientadas pelo Conselho Nacional de Educação",
            acao: "devem incorporar oficinas regulares de letramento digital crítico e revisão autoral nas atividades pedagógicas",
            meioModo: "mediante projetos interdisciplinares que ensinem estudantes a checar informações, identificar vieses algorítmicos e produzir textos próprios",
            efeitoFinalidade: "com o intuito de prevenir a dependência cognitiva e formar cidadãos capazes de usar a tecnologia de forma ética e produtiva",
            detalhamento: "aliando atividades presenciais sem tela a exercícios críticos mediados pelos professores",
            paragrafoModelo:
              "Paralelamente, as redes de ensino, sob orientação do Conselho Nacional de Educação, devem integrar oficinas de letramento digital crítico ao currículo mediante projetos interdisciplinares de checagem de dados e escrita autoral — combinando atividades presenciais e mediação docente —, com o intuito de evitar a dependência cognitiva.",
          },
        ],
        fraseFechamento:
          "Dessa maneira, o meio técnico-científico-informacional analisado por Milton Santos poderá servir à equidade educacional em vez de aprofundar exclusões.",
      },
    },
  });
}

function buildGenericDemoPlano(tema: string): EnemPlanoRedacao {
  const temaCurto = tema.length > 48 ? `${tema.slice(0, 45)}...` : tema;
  return finalizeDemoPlano({
    tema,
    eixoTematico: "Sociedade, Políticas Públicas e Cidadania",
    recorteTematico: `Análise crítica das causas estruturais e dos impactos sociais relacionados a "${tema}" no contexto brasileiro contemporâneo.`,
    modoDemo: true,
    palavrasChave: [
      {
        termo: "Invisibilidade social",
        categoria: "Consequência",
        comoUsar: "Utilize na Introdução ou no D2 para mostrar como o problema é naturalizado e afastado do debate público.",
      },
      {
        termo: "Lacuna estatal",
        categoria: "Causa",
        comoUsar: "Empregue no D1 para apontar a ausência ou ineficiência de políticas públicas preventivas e fiscalização.",
      },
      {
        termo: "Marginalização socioeconômica",
        categoria: "Consequência",
        comoUsar: "Conecte ao impacto desigual do tema sobre populações vulneráveis.",
      },
      {
        termo: "Conscientização educacional e midiática",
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
        area: "Sociologia / Jornalismo (Gilberto Dimenstein)",
        definicao:
          "Conceito que descreve direitos assegurados formalmente na legislação, mas não efetivados no cotidiano da população.",
        aplicacaoNoTema: `Permite demonstrar que, embora a lei assegure proteção, a realidade em torno de "${temaCurto}" revela falhas na execução estatal.`,
      },
      {
        nome: "Modernidade Líquida",
        area: "Sociologia (Zygmunt Bauman)",
        definicao:
          "Fragilização dos laços de solidariedade coletiva em favor do individualismo e da indiferença diante de problemas públicos.",
        aplicacaoNoTema:
          "Ajuda a explicar por que a coletividade tende a naturalizar ou ignorar os efeitos do problema.",
      },
      {
        nome: "Estado Democrático de Direito",
        area: "Direito Constitucional",
        definicao:
          "Modelo político em que o poder público tem o dever de promover igualdade material e garantir direitos fundamentais.",
        aplicacaoNoTema:
          "Fundamenta a cobrança de ações concretas do Poder Executivo na proposta de intervenção.",
      },
      {
        nome: "Letramento Crítico e Esfera Pública",
        area: "Sociologia / Educação",
        definicao:
          "Capacidade coletiva de debater problemas sociais com base em evidências e empatia, superando o senso comum.",
        aplicacaoNoTema:
          "Embasa medidas educativas e midiáticas voltadas ao enfrentamento de raízes culturais do tema.",
      },
    ],
    estruturaEnem: {
      introducao: {
        contextualizacao: `Apresentar o contraste entre os direitos garantidos pela Constituição Federal de 1988 e a persistência dos desafios ligados a "${tema}" no Brasil atual.`,
        problemaCentral:
          "Evidenciar que a problemática não é pontual, mas estrutural, afetando a igualdade de oportunidades e a dignidade social.",
        teseSugerida:
          "Nesse sentido, urge analisar como a ineficiência estatal e a naturalização sociocultural do problema perpetuam esse cenário no país.",
        palavrasChave: ["Constituição de 1988", "Dignidade humana", "Ineficiência estatal", "Naturalização"],
        repertorioAbertura: {
          titulo: "Constituição Federal de 1988 (Art. 5º e Art. 6º)",
          tipo: "Legislação",
          autorOuFonte: "Assembleia Nacional Constituinte (1988)",
          resumo:
            "A Carta Magna assegura a igualdade de todos perante a lei e estabelece direitos sociais fundamentais como educação, saúde, trabalho e segurança.",
          comoConectar: `Use por contraste: "Embora a Constituição de 1988 garanta a dignidade e os direitos sociais a todos os cidadãos, a realidade observada em relação a ${temaCurto} revela um abismo entre a norma e a prática."`,
          indicadoPara: "Introdução",
          precisaVerificacao: true,
        },
      },
      d1: {
        titulo: "A omissão e a insuficiência das políticas públicas",
        ideiaCentral:
          "Demonstrar que a ausência de planejamento contínuo, orçamento e fiscalização por parte do Estado mantém o problema ativo.",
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
            desenvolvimentoSugerido:
              "Consequentemente, cria-se um ciclo de exclusão que impede a mobilidade social e amplia as desigualdades já existentes.",
          },
        ],
        repertorios: [
          {
            titulo: "O Cidadão de Papel",
            tipo: "Literatura/Arte",
            autorOuFonte: "Gilberto Dimenstein",
            resumo:
              "Obra jornalística que evidencia como leis avançadas no Brasil frequentemente não se traduzem em proteção real para a população.",
            comoConectar:
              "Relacione diretamente à tese de omissão estatal: os direitos existem no papel, mas não chegam à prática cotidiana.",
            indicadoPara: "D1",
            precisaVerificacao: false,
          },
          {
            titulo: "Levantamentos do IBGE / IPEA sobre desigualdade estrutural",
            tipo: "Dados/Atualidades",
            autorOuFonte: "IBGE / IPEA",
            resumo:
              "Indicadores nacionais recorrentes apontam disparidades regionais e socioeconômicas no acesso a serviços públicos essenciais.",
            comoConectar:
              "Use para dar concretude empírica ao argumento de que a falha estatal atinge grupos específicos com maior rigor (confira o dado atualizado antes da aula).",
            indicadoPara: "D1",
            precisaVerificacao: true,
          },
        ],
        conceitosRelacionados: ["Cidadania de Papel", "Estado Democrático de Direito"],
        palavrasChave: ["Lacuna estatal", "Subfinanciamento", "Assimetria regional", "Inoperância"],
      },
      d2: {
        titulo: "Raízes socioculturais, estigma e indiferença coletiva",
        ideiaCentral:
          "Explicar como preconceitos históricos, desinformação e individualismo contemporâneo dificultam o enfrentamento do tema.",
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
            desenvolvimentoSugerido:
              "Dessa forma, transfere-se uma responsabilidade coletiva e institucional para a esfera individual, agravando a marginalização.",
          },
        ],
        repertorios: [
          {
            titulo: "Modernidade Líquida",
            tipo: "Filosofia/Sociologia",
            autorOuFonte: "Zygmunt Bauman",
            resumo:
              "Análise sobre a fluidez das relações contemporâneas, marcada pelo individualismo e pela indiferença diante do sofrimento alheio.",
            comoConectar:
              "Use para explicar por que a sociedade tende a ignorar problemas coletivos que não a atingem diretamente.",
            indicadoPara: "D2",
            precisaVerificacao: false,
          },
          {
            titulo: "Invisibilidade Social e Cidadania Seletiva",
            tipo: "Filosofia/Sociologia",
            autorOuFonte: "Jessé Souza",
            resumo:
              "Reflexões sociológicas sobre como processos históricos naturalizam exclusões e tornam grupos vulneráveis invisíveis ao olhar público.",
            comoConectar:
              "Articule com a falta de senso crítico e o costume social diante das injustiças ligadas ao tema.",
            indicadoPara: "D2",
            precisaVerificacao: false,
          },
        ],
        conceitosRelacionados: ["Modernidade Líquida", "Letramento Crítico e Esfera Pública"],
        palavrasChave: ["Estigma", "Invisibilidade", "Individualismo", "Letramento crítico"],
      },
      conclusao: {
        retomadaTese: `Portanto, medidas urgentes são necessárias para mitigar os entraves ligados a "${tema}" e assegurar a efetivação da cidadania no Brasil.`,
        propostasIntervencao: [
          {
            titulo: "Proposta 1 — Atuação Estatal e Políticas Públicas (Foco no D1)",
            agente: "O Governo Federal, por intermédio dos Ministérios competentes",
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
            paragrafoModelo: `Paralelamente, o Ministério da Educação, em parceria com escolas e meios de comunicação, deve promover projetos pedagógicos e campanhas de conscientização mediante debates escolares e conteúdos digitais acessíveis — elaborados por profissionais capacitados —, com o intuito de combater a desinformação e o estigma social.`,
          },
        ],
        fraseFechamento:
          "Dessa forma, o Brasil avançará na superação da 'cidadania de papel' denunciada por Dimenstein, construindo uma sociedade mais justa e igualitária.",
      },
    },
  });
}

export function buildDemoPlano(temaRaw: string): EnemPlanoRedacao {
  const tema = temaRaw.trim();
  const normalized = normalizeKey(tema);

  if (normalized.includes("saude mental") || normalized.includes("ansiedade") || normalized.includes("depressao")) {
    return buildSaudeMentalPlano(tema);
  }
  if (
    normalized.includes("inteligencia artificial") ||
    normalized.includes("ia na educacao") ||
    normalized.includes("tecnologia na educacao")
  ) {
    return buildIaEducacaoPlano(tema);
  }
  return buildGenericDemoPlano(tema);
}
