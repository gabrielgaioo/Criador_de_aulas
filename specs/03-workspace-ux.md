# 03 — UX do Workspace & Fluxos da Professora

Status: **Aprovado**  
Dono: `frontend-ui` (`src/features/`, `src/app/` exceto `api/`)  
Verificador: `qa-spec` (`tests/workspace/`)

---

## 1. Identidade e Escopo Visual

- **Nome oficial do produto:** `Aula prof isa` em toda a interface (`layout.tsx`, `HomeView.tsx`, `WorkspaceShell.tsx`).
- **Política Zero Imagens e Sem PDF nesta entrega:** o workspace exibe apenas **3 abas** (`Modelo ENEM`, `Mapa Mental`, `Repertórios`), com `role="tablist"` / `role="tab"` / `aria-selected`. `ImagensSection`, atalho `"Imagens"` e `PrintableLessonView.tsx` foram removidos (layout de PDF ficará para spec futura conforme o modelo da professora).

---

## 2. Cabeçalho, Selo de Origem, Exportação e Resiliência HTTP/LAN

- **Selo de origem (`modoDemo`):** badge sempre visível no cabeçalho (desktop e mobile):
  - `plano.modoDemo === true` → **Modo Demo** (âmbar).
  - `plano.modoDemo === false` → **IA Gemini** (esmeralda).
- **Exportar `.md`:** botão no cabeçalho baixa `formatMarkdownExport(state.plano)` via `buildMarkdownFilename(tema)` no formato `aula-prof-isa-<slug>.md`, com slug truncado em no máximo **48 caracteres** (evitando limites de caminho no Windows) e fallback `aula-prof-isa-redacao.md`.
- **Resiliência HTTP e cancelamento:**
  - `gerarPlano` e `handleAskNotebook` protegem `res.json()` contra respostas não-JSON (exibindo mensagem amigável no banner ou acionando fallback local no chat).
  - Erros `400`, `429` e `502` retornados por `/api/gerar` são exibidos diretamente no banner de erro; falhas de rede no `/api/explorar` recorrem ao `buildGroundedReply` com `selectedSources`.
  - Geração em andamento usa `AbortController` e cancela requisições anteriores ao iniciar nova geração, clicar em `Novo`, abrir outro caderno ou desmontar o componente.
- **Cópia segura na LAN (`clipboard.ts`):** botões "Copiar" (`EnemStructureView` e `StudioPane`) usam `copyTextSafely(text)` com fallback `<textarea>` + `document.execCommand("copy")` para funcionar em HTTP na rede local (`npm run dev:lan`) onde `navigator.clipboard` é `undefined`.

---

## 3. Painel de Fontes, Chat Grounded e Painel de Notas Retrátil

- **Fontes (`SourcesPane`) conectadas ao Chat e Notas:**
  - `WorkspaceShell` envia `buildExploreRequestBody(question, plano, selectedKeywords, selectedConcepts)` com `selectedSources: { keywords, concepts }` para `POST /api/explorar` (e repassa ao fallback offline `buildGroundedReply`).
  - `onPinNote` é conectado em `SourcesPane`, `EnemStructureView`, `RepertoriosHub` e `NotebookChatBar`.
- **Painel de Notas retrátil (`StudioPane`):**
  - Botões `Fontes` e `Notas` expõem `aria-expanded`.
  - Quando aberto, `StudioPane` exibe os 3 atalhos (`Mapa Mental`, `Repertórios`, `Proposta C5`) + criação, cópia segura e remoção de notas fixadas.

---

## 4. Edição Inline Completa no Modelo ENEM (`EnemStructureView`)

Quando `isEditing === true`, a professora edita diretamente:
- **Introdução:** `contextualizacao`, `problemaCentral`, `teseSugerida` e `repertorioAbertura` (`titulo`, `autorOuFonte`, `resumo`, `comoConectar`).
- **D1 e D2:** `titulo`, `ideiaCentral`, `argumentos` (`titulo`, `causa`, `consequencia`, `desenvolvimentoSugerido`) e `repertorios` (`titulo`, `autorOuFonte`, `resumo`, `comoConectar`).
- **Conclusão (C5):** `retomadaTese`, propostas (`titulo`, `agente`, `acao`, `meioModo`, `efeitoFinalidade`, `detalhamento`, `paragrafoModelo`) e `fraseFechamento`.
- **Resiliência e sincronismo:** campos temporariamente vazios durante edição não descartam o caderno no `localStorage` nem geram `400` no chat ([Spec 01](./01-domain-pedagogy.md)); cada repertório tem toggle `Verificar` ↔ `Verificado` no modo edição; e qualquer edição recalcula automaticamente `mapaMental`.

---

## 5. Critérios de Aceite Testáveis (`tests/workspace/`)

- **CA-17 (Edição completa + Mapa sincronizado):** `workspaceReducer` persiste alterações em D1 e D2 (`titulo`, `causa`, `consequencia`, `comoConectar`), elementos C5 e recalcula `mapaMental` imediatamente.
- **CA-18 (Notas fixadas):** adicionar e remover notas mantém `notes` e `notebooks` sincronizados no estado.
- **CA-19 (`selectedSources` no Chat):** `buildExploreRequestBody` envia exatamente as palavras-chave e conceitos marcados (inclusive vazios) no formato aceito por `parseExplorarRequest`.
- **CA-20 (Exportação Markdown):** `buildMarkdownFilename` sanitiza acentos, símbolos e trunca slug em até 48 caracteres com fallback seguro.
- **CA-21 (Clipboard LAN seguro):** `copyTextSafely` nunca lança exceção quando `navigator.clipboard` está indisponível (cenário HTTP LAN).
- **CA-22 (Higiene UI, Selo Mobile e Resiliência):** `PrintableLessonView.tsx` e `ImagensSection` ausentes; `StudioPane` sem `"Imagens"`; `WorkspaceShell` inclui `AbortController`, `res.json().catch`, `onPinNote` em `SourcesPane` e selo `Modo Demo` visível sem `hidden`.
