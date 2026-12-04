# 02 — Contratos de API, Engenharia de Prompt Gemini Flash & Fallbacks

Status: **Aprovado**  
Dono: `backend-ai` (`src/application/`, `src/infrastructure/`, `src/app/api/`)  
Verificador: `qa-spec` (`tests/application/`)

---

## 1. Política Zero Imagens e Modelo de IA

### Zero Imagens
- O sistema opera em modo **100% textual/estrutural** — **zero geração ou armazenamento de imagens**.
- Nem o domínio (`EnemPlanoRedacao`), nem o prompt, nem o `responseSchema`, nem os dados demo mantêm qualquer campo ou gerador de imagem.

### Configuração do Modelo (`GEMINI_MODEL`) e Fallback de Disponibilidade
- Variável opcional de ambiente `GEMINI_MODEL` permite escolher o modelo Flash ativo na conta do Google AI Studio sem alteração de código.
- Valor padrão quando `GEMINI_MODEL` está ausente ou vazio: `"gemini-3.8-flash"`.
- **Fallback automático entre variantes Flash:** caso o modelo configurado responda com erro transitório de sobrecarga (`503 UNAVAILABLE`) ou modelo descontinuado (`404 NOT_FOUND`), os adaptadores percorrem automaticamente a cadeia `gemini-3.6-flash` → `gemini-3.5-flash` → `gemini-3.5-flash-lite`. Erros de cota (`429`) ou chave (`401`/`403`) interrompem imediatamente sem desperdiçar chamadas em outros modelos.
- Política Demo vs. IA Real:
  - Com `GEMINI_API_KEY` configurada: usa `createGeminiLessonProvider` (`modoDemo: false`) e `createGeminiChatProvider`.
  - Sem `GEMINI_API_KEY`: `generateLessonUseCase` usa `demoLessonProvider` (`modoDemo: true`) e `exploreNotebookUseCase` usa fallback determinístico `buildGroundedReply`.

---

## 2. Engenharia de Prompt para Gemini Flash (`src/infrastructure/ai/enem-prompt.ts`)

Para extrair alta densidade pedagógica e consistência estrutural do Gemini Flash, `src/infrastructure/ai/` aplica quatro técnicas combinadas:

1. **Persona e Matriz INEP explícita (C1–C5):**
   - Redação em linguagem formal, impessoal e coesa, seguindo a Matriz de Referência do ENEM.
   - Projeto de texto amarrado (C3): `introducao.teseSugerida` antecipa explicitamente D1 e D2; `d1.titulo` e `d2.titulo` distintos e concretos; `causa !== consequencia` em todo argumento; `desenvolvimentoSugerido` em prosa dissertativo-argumentativa pronta.
2. **Alinhamento rigoroso à [Spec 01](./01-domain-pedagogy.md) (`RP-01` a `RP-06`):**
   - `RP-01`: zero promessa de nota ou aprovação.
   - `RP-02`: rigor factual sem invenção de estatísticas, percentagens ou leis, marcando `precisaVerificacao: true` em dados/pesquisas/legislação.
   - `RP-03`: mínimos estruturais (`6` palavras-chave, `4` conceitos, `2` argumentos e `2` repertórios em D1/D2, `2` propostas na Conclusão).
   - `RP-04`: meta de **0** repertórios coringa (máx. 1 se conectado organicamente ao tema), mínimo 3 áreas distintas e vínculo explícito em `comoConectar`.
   - `RP-05`: proibição do par genérico `"omissão estatal"` + `"negligência sociocultural"` sem recorte temático.
3. **Micro-exemplos de contraste ("RUIM vs. BOM"):** contraste direto no `ENEM_LESSON_SYSTEM_PROMPT` para D1/D2, repertórios e detalhamento da C5.
4. **Saída Estruturada Nativa (`responseSchema` + limites):**
   - `ENEM_LESSON_RESPONSE_SCHEMA` tipado com `Type`/`Schema` de `@google/genai`, enums fechados e `minItems` obrigatórios; `mapaMental` e `imagens` omitidos (economia de tokens).
   - `temperature: 0.45` na geração inicial (`0.35` no retry), `maxOutputTokens: 8192` e timeout de `45s` por chamada ao SDK.

---

## 3. Contrato HTTP de `POST /api/gerar`

- **Entrada:** `{ tema: string }` validado por `parseGerarRequest` (4 a 260 caracteres após `trim`).
- **Respostas:**
  - `200 OK`: `EnemPlanoRedacao` com `modoDemo: boolean`.
  - `400 Bad Request`: JSON inválido ou tema fora das regras (`{ error: string }`).
  - `429 Too Many Requests`: cota temporária/diária da API do Gemini atingida (`RESOURCE_EXHAUSTED` / status `429`), inclusive se ocorrer no retry corretivo.
  - `503 Service Unavailable`: todos os modelos Flash candidatos enfrentaram pico de demanda simultâneo (`503 UNAVAILABLE`).
  - `502 Bad Gateway`: resposta vazia, JSON malformado, falha de contrato em `parseAiPlanoPayload`, erro de comunicação com o provedor (registrado com `console.error` no servidor) ou violação crítica pós-retry.
  - `500 Internal Server Error`: falha inesperada não tratada na rota.

### Ciclo de Qualidade e Auto-Refinamento (máx. 1 retry)
1. 1ª geração (`temperature: 0.45`) → `parseAiPlanoPayload` + hidratação (`modoDemo: false`). Se falhar parse/contrato, retorna `502` sem desperdiçar cota em retry.
2. Auditoria com `auditPlanoPedagogico(plano)` ([Spec 01](./01-domain-pedagogy.md)). Se `passed === true`, retorna `200` com **1 chamada**.
3. Se `passed === false`, executa **no máximo 1 retry corretivo** (`temperature: 0.35`) listando todos os avisos acumulados (`buildPedagogyCorrectionPrompt`).
4. Política pós-retry:
   - Se o retry retornar `429` ou JSON/contrato inválido, retorna `429` ou `502` respectivamente.
   - Se o retry violar regra crítica inviolável (`PROMESSA_DE_NOTA`, verificada também em `generateLessonUseCase` via `hasCriticalPedagogyError`), bloqueia com `502`.
   - Se restarem apenas alertas/heurísticas sem `PROMESSA_DE_NOTA`, entrega o plano refinado em vez de descartar duas chamadas da cota com `502`.

---

## 4. Contrato HTTP de `POST /api/explorar`

- **Entrada:** `{ pergunta: string, plano: EnemPlanoRedacao, selectedSources?: { keywords: string[], concepts: string[] } }`.
  - Teto de payload HTTP: **100 KB (`102400` bytes)** — acima disso retorna `413 Payload Too Large`.
  - `try/catch` obrigatório protegendo parsing JSON (`400`) e execução do caso de uso (`500`).
- **Respostas:**
  - `200 OK`: `{ content: string, citations: string[] }` (`citations` sempre não vazio).
  - `400 Bad Request`: JSON inválido, pergunta (2–500 chars), caderno ou `selectedSources` inválido.
  - `413 Payload Too Large`: body maior que 100 KB.
  - `500 Internal Server Error`: falha inesperada na rota.
- **Propagação de `selectedSources`:**
  - `buildChatContextPayload` filtra `palavrasChave` e `conceitos` enviados ao Gemini Flash; se ambos ficarem vazios (`fontesSelecionadasVazias: true`), `ENEM_CHAT_SYSTEM_PROMPT` instrui explicitamente o modelo a avisar a professora e responder usando apenas a estrutura principal.
  - Quando `GEMINI_API_KEY` estiver ausente ou a chamada falhar, `exploreNotebookUseCase` faz fallback no servidor para `buildGroundedReply(plano, pergunta, selectedSources)`.

---

## 5. Critérios de Aceite Testáveis (`tests/application/`)

- **CA-09 (Prompt e Schema Zero Imagens e Sem Mapa Redundante):** prompt reforça anti-coringa, contraste RUIM vs. BOM, zero promessa de nota e `fontesSelecionadasVazias`; schema exige blocos ENEM sem `imagens` nem `mapaMental`.
- **CA-10 (Fluxo de 1ª aprovação):** 1ª resposta aprovada consome **1 chamada**, retorna `modoDemo: false` e respeita `GEMINI_MODEL` (padrão `"gemini-3.8-flash"` com fallback automático em `503`/`404`).
- **CA-11 (Auto-refinamento com máx. 1 retry):** 1ª resposta reprovada dispara **no máximo 1 retry** com os avisos acumulados; erros não-críticos após retry não bloqueiam com `502`.
- **CA-12 (Bloqueio por regra crítica `PROMESSA_DE_NOTA`):** se `PROMESSA_DE_NOTA` persistir no retry (ou na guarda de `generateLessonUseCase`), retorna `502`.
- **CA-13 (Tratamento de cota `429`):** erro `429` / `RESOURCE_EXHAUSTED` (na 1ª chamada ou no retry) retorna status `429` com mensagem amigável.
- **CA-14 (Contratos HTTP das rotas `/api/gerar` e `/api/explorar`):** rotas validam JSON inválido (`400`), tema curto (`400`), body `> 100 KB` (`413`) e entregam respostas válidas (`200`) preservando fronteira fina.
- **CA-15 (`selectedSources` no Chat + Fallback):** contexto enviado ao Gemini e fallback offline filtram exatamente palavras-chave/conceitos marcados.
- **CA-16 (Demo ativo sem chave):** `demoLessonProvider` retorna `modoDemo: true` quando `GEMINI_API_KEY` está ausente.
- **CA-17 (Ping diagnóstico `POST /api/teste`):** endpoint leve (`contents: "Responda apenas: OK"`, `maxOutputTokens: 8`, `temperature: 0`, usando o deadline padrão do servidor sem timeout artificial no cliente) que verifica `GEMINI_API_KEY`, modelo ativo, latência (`latencyMs`), consumo real (`usageMetadata`) e erro exato (ou retorna `mode: "demo"` com `0` tokens se sem chave), mantendo `@google/genai` estritamente em `src/infrastructure/ai/`.
- **CA-18 (Palavras-chave do título + 3 sinônimos):** `ENEM_LESSON_SYSTEM_PROMPT` e `ENEM_LESSON_RESPONSE_SCHEMA` exigem extração literal das palavras/expressões centrais do título da proposta em `palavrasChave` (`minItems: "3"`) acompanhadas de `sinonimos` (`minItems: "3"`, `maxItems: "3"`) em norma culta.
