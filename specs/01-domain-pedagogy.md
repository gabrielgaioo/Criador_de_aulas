# 01 — Domínio & Pedagogia ENEM

Status: **Aprovado**  
Dono: `domain-pedagogy` (`src/domain/`)  
Verificador: `qa-spec` (`tests/domain/`)

---

## 0. Contratos Centrais do Domínio (`src/domain/enem/types.ts`)

| Tipo / Constante | Definição resumida |
| :--- | :--- |
| `EnemPlanoRedacao` | `{ tema, eixoTematico, recorteTematico, palavrasChave, conceitos, mapaMental, estruturaEnem, modoDemo }` (sem campo `imagens`) |
| `estruturaEnem` | `{ introducao, d1, d2, conclusao }` |
| `propostasIntervencao[]` | `{ titulo, agente, acao, meioModo, efeitoFinalidade, detalhamento, paragrafoModelo }` |
| `ParseResult<T>` | `{ ok: true; value: T } \| { ok: false; error: string }` |
| `CANVAS_VIEWS` | `"estrutura" \| "mapa" \| "repertorios"` |
| `REPERTORIO_TIPOS` | `"Filosofia/Sociologia" \| "Literatura/Arte" \| "História" \| "Legislação" \| "Dados/Atualidades" \| "Cinema/Cultura Pop"` |
| `REPERTORIO_SECOES` | `"Introdução" \| "D1" \| "D2"` |

---

## 1. Princípios Pedagógicos Invioláveis (ENEM Oficial)

### RP-01 — Zero promessa de nota ou aprovação
Nenhum plano gerado, validado ou exportado pode prometer pontuação ou aprovação.
- Expressões proibidas (case-insensitive, ignorando acentos): `"garantir nota"`, `"nota 1000 garantida"`, `"200 pontos garantidos"`, `"gabaritar"`, `"aprovacao garantida"`.

### RP-02 — Rigor factual e verificação obrigatória (`precisaVerificacao`)
O sistema não pode inventar dados estatísticos, porcentagens, leis, citações literais, autores ou obras.
- Um `Repertorio` **DEVE** receber `precisaVerificacao: true` automaticamente na fronteira (`parseAiPlanoPayload`) sempre que:
  1. `tipo` for `"Dados/Atualidades"` ou `"Legislação"`; **ou**
  2. `resumo` ou `autorOuFonte` mencionar percentuais (`%`), pesquisas/órgãos (`IBGE`, `OMS`, `IPEA`, `ONU`, `Datafolha`, `PNAD`) ou referências legais (`Lei nº`, `Art.`, `Artigo`, `Decreto`), mesmo quando `precisaVerificacao` vier omitido ou `false` da IA.

### RP-03 — Completude estrutural do plano ENEM
Um `EnemPlanoRedacao` completo para aula deve garantir:
- `palavrasChave`: mínimo **6** itens (recomendado cobrir as 4 categorias: `Eixo Temático`, `Causa`, `Consequência`, `Ação`).
- `conceitos`: mínimo **4** conceitos com `nome`, `area`, `definicao` e `aplicacaoNoTema`.
- `introducao`: `contextualizacao`, `problemaCentral`, `teseSugerida` e `repertorioAbertura`.
- `d1` e `d2`: `titulo`, `ideiaCentral`, mínimo **2** `argumentos` (`titulo`, `causa`, `consequencia`, `desenvolvimentoSugerido`) e mínimo **2** `repertorios` em cada bloco.
- `conclusao`: `retomadaTese`, mínimo **2** `propostasIntervencao` com todos os **5 elementos da Competência 5** explícitos e não vazios (`agente`, `acao`, `meioModo`, `efeitoFinalidade`, `detalhamento`) + `paragrafoModelo` + `fraseFechamento`.
- `mapaMental`: derivado deterministicamente no domínio (`deriveMindMap(tema, estruturaEnem)` em `src/domain/enem/mind-map.ts`) com nó raiz (`root`) e os 4 ramos espelhados (`intro`, `d1`, `d2`, `conc`).

---

## 2. Regras Anti-Coringa e Especificidade Temática

### RP-04 — Controle de repertórios "coringa" e diversidade
Repertórios genéricos usados de forma intercambiável em qualquer tema comprometem a Competência 2 e o projeto de texto (Competência 3).
- **Lista monitorada de repertórios coringa:**
  - *Constituição Federal de 1988 / CF/88 / Carta Magna*
  - *Zygmunt Bauman (Modernidade Líquida / Instituições Zumbis)*
  - *Gilberto Dimenstein (Cidadão de Papel)*
  - *Thomas More (Utopia)*
  - *George Orwell (1984)*
  - *Thomas Hobbes / John Locke (Contrato Social)*
- **Limite em planos gerados por IA real (`modoDemo: false`):**
  - No máximo **1** repertório da lista monitorada em todo o plano (`introducao.repertorioAbertura` + `d1.repertorios` + `d2.repertorios`), e somente quando `comoConectar` explicitar relação direta com termos relevantes do `tema` ou `recorteTematico`.
- **Diversidade de áreas:**
  - Os repertórios do plano devem cobrir pelo menos **3 valores distintos** de `RepertorioTipo`.

### RP-05 — Distinção causal entre D1 e D2
D1 e D2 não podem repetir a mesma ideia nem reproduzir o par genérico universal sem recorte concreto.
- Proibir em planos de IA real a combinação genérica de D1 + D2 reduzida a `"omissão/lacuna estatal"` + `"negligência/estigma sociocultural"` sem especificidade temática.
- `d1.titulo` e `d2.titulo` devem ser distintos (não idênticos nem variações triviais após normalização).
- Em cada `ArgumentoEnem`, `causa` deve ser diferente de `consequencia`.

### RP-06 — Auditoria pedagógica pura no domínio (`auditPlanoPedagogico`)
Novo módulo puro em `src/domain/enem/pedagogy-audit.ts` expondo:
```ts
export type PedagogySeverity = "error" | "warning";

export type PedagogyWarningCode =
  | "PROMESSA_DE_NOTA"
  | "ESTRUTURA_INCOMPLETA"
  | "EXCESSO_REPERTORIO_CORINGA"
  | "D1_D2_GENERICOS_OU_REPETIDOS"
  | "BAIXA_VARIEDADE_REPERTORIO"
  | "REPERTORIO_SEM_CONEXAO_TEMATICA"
  | "C5_ELEMENTO_SUPERFICIAL";

export interface PedagogyAuditResult {
  passed: boolean; // true quando não há nenhum item com severity === "error"
  warnings: Array<{
    code: PedagogyWarningCode;
    severity: PedagogySeverity;
    message: string;
    section?: "introducao" | "d1" | "d2" | "conclusao";
  }>;
}
```
- **Erros (`severity: "error"`, reprovam `passed`):**
  - `PROMESSA_DE_NOTA` (viola RP-01; único erro crítico que bloqueia entrega pós-retry)
  - `ESTRUTURA_INCOMPLETA` (quando `modoDemo === false` e qualquer mínimo de RP-03 não é atendido: `>= 6` palavras-chave, `>= 4` conceitos, `>= 2` argumentos/repertórios em D1/D2, `>= 2` propostas na Conclusão)
  - `EXCESSO_REPERTORIO_CORINGA` (quando `modoDemo === false` e há `> 1` repertório da lista monitorada, ou `1` coringa cujo `comoConectar` não referencia termos relevantes do `tema`/`recorteTematico`)
  - `D1_D2_GENERICOS_OU_REPETIDOS` (`d1.titulo` equivalente a `d2.titulo` após remoção de prefixos numéricos/D1/D2, `causa === consequencia` em qualquer argumento, ou padrão genérico `lacuna/omissão estatal` + `estigma/negligência sociocultural` sem termos do tema quando `modoDemo === false`)
- **Alertas (`severity: "warning"`, não bloqueiam `passed`, orientam revisão/refinamento):**
  - `BAIXA_VARIEDADE_REPERTORIO` (menos de 3 tipos distintos de repertório)
  - `REPERTORIO_SEM_CONEXAO_TEMATICA` (`comoConectar` de algum repertório não referencia termos relevantes — tokens não-stopword `>= 4` caracteres — do `tema`/`recorteTematico`)
  - `C5_ELEMENTO_SUPERFICIAL` (qualquer dos 5 elementos da C5 tem `< 4` caracteres após trim ou usa placeholder genérico como `"n/a"`, `"etc"`, `"tbd"`)
- A auditoria acumula **todos** os erros e alertas numa única passagem (sem `return` precoce) para alimentar completamente o retry corretivo, e expõe `hasCriticalPedagogyError(result)` para distinguir erro inviolável (`PROMESSA_DE_NOTA`).

---

## 3. Contratos de Validação de Fronteira (`src/domain/enem/validation.ts`)

Todos os dados vindos de HTTP, IA ou `localStorage` retornam `ParseResult<T>`:
- `parseGerarRequest(raw)`: exige `tema` string trimada entre **4** e **260** caracteres.
- `parseAiPlanoPayload(raw, tema)`: valida estrutura obrigatória (`eixoTematico`, `recorteTematico`, `estruturaEnem` com `introducao`, `d1`, `d2`, `conclusao`), rejeitando strings vazias, normaliza enums com fallback seguro e aplica RP-02 para `precisaVerificacao`.
- `parseClientPlanoPayload(raw)`: valida plano hidratado vindo de `localStorage` ou `/api/explorar`; é tolerante a strings vazias em campos editáveis pela professora durante a edição inline, preserva o booleano explícito `precisaVerificacao` após conferência docente (aplicando RP-02 apenas se omitido) e assume `modoDemo: true` quando ausente em cadernos legados.
- `parseExplorarRequest(raw)`: valida `pergunta` (2 a 500 caracteres), `plano` válido e campo opcional `selectedSources?: { keywords: string[]; concepts: string[] }` (retrocompatível quando omitido).

---

## 4. Assistente Grounded e Exportação Markdown

### Assistente Grounded (`src/domain/notebook/assistant.ts`)
- Assinatura evoluída: `buildGroundedReply(plano, question, selectedSources?)`.
- Quando `selectedSources` for informado, respostas sobre vocabulário/conceitos ou resumo geral devem considerar **apenas** as palavras-chave (`termo`) e conceitos (`nome`) selecionados.
- Se `selectedSources` estiver vazio (0 itens marcados), informar que nenhuma palavra-chave/conceito está marcado e responder usando apenas a estrutura principal (`Introdução`, `D1`, `D2`, `Conclusão`).
- Toda resposta retorna `citations` não vazias indicando de quais blocos veio.

### Exportação Markdown (`src/domain/enem/export.ts`)
`formatMarkdownExport(plano)` deve gerar Markdown estruturado contendo:
- Indicação explícita no cabeçalho quando `plano.modoDemo === true` (ex.: `> *Gerado em Modo Demonstração (conteúdo ilustrativo para aula)*`).
- Tema, eixo temático e recorte temático.
- Palavras-chave e conceitos.
- Introdução (com repertório de abertura e tag `[Verificar fonte]` se `precisaVerificacao === true`).
- D1 e D2 com ideia central, argumentos e **seus respectivos repertórios** (com tag `[Verificar fonte]` quando aplicável).
- Conclusão com retomada, **cada proposta detalhando os 5 elementos da C5** (`Agente`, `Ação`, `Meio/Modo`, `Efeito`, `Detalhamento`) + parágrafo modelo, e frase de fechamento.

---

## 5. Critérios de Aceite Testáveis (`tests/domain/`)

- **CA-01 (RP-01):** `auditPlanoPedagogico` falha (`passed: false`, `PROMESSA_DE_NOTA`) se houver promessa de nota em qualquer texto do plano.
- **CA-02 (RP-02):** `parseAiPlanoPayload` força `precisaVerificacao: true` em repertórios de `Dados/Atualidades`, `Legislação` ou com `%` / `IBGE` / `OMS` / `Lei nº` / `Art.`, mesmo se a IA enviar `false` ou omitir.
- **CA-03 (RP-03 e RP-04):** `auditPlanoPedagogico` falha (`ESTRUTURA_INCOMPLETA`) quando `modoDemo: false` viola mínimos de RP-03; falha (`EXCESSO_REPERTORIO_CORINGA`) com `>= 2` coringas ou `1` coringa desconectado do tema; e emite `BAIXA_VARIEDADE_REPERTORIO` com menos de 3 áreas distintas.
- **CA-04 (RP-05):** `auditPlanoPedagogico` falha (`D1_D2_GENERICOS_OU_REPETIDOS`) quando D1 e D2 repetem título, têm argumento com `causa === consequencia` ou caem no par genérico em IA real, acumulando múltiplos erros sem `return` precoce.
- **CA-05 (RP-06):** Planos temáticos bem construídos (específicos e variados) retornam `passed: true` sem erros.
- **CA-06 (Fronteira `/api/explorar`):** `parseExplorarRequest` aceita payloads com e sem `selectedSources` mantendo retrocompatibilidade e sanitizando arrays.
- **CA-07 (Assistente Grounded):** `buildGroundedReply` respeita `selectedSources` quando fornecido, omitindo palavras-chave e conceitos desmarcados.
- **CA-08 (Exportação Markdown):** `formatMarkdownExport` reflete edições da professora, inclui repertórios de D1/D2, sinaliza `[Verificar fonte]`, lista os 5 elementos da C5 e indica `modoDemo` quando ativo.
