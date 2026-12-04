# 03 — UX do Workspace & Fluxos da Professora

Status: **Aprovado**  
Dono: `frontend-ui` (`src/features/`, `src/app/` exceto `api/`)  
Verificador: `qa-spec` (`tests/workspace/`)

---

## 1. Identidade e Escopo Visual

- **Nome oficial do produto:** `EasyClasses` em toda a interface (`layout.tsx`, `HomeView.tsx`, `WorkspaceShell.tsx`).
- **Política Zero Imagens, Sem Exportação `.md`, Sem Notas e Sem PDF nesta entrega:** o workspace exibe apenas **3 abas** (`Modelo ENEM`, `Mapa Mental`, `Repertórios`), com `role="tablist"` / `role="tab"` / `aria-selected`. `ImagensSection`, atalho `"Imagens"`, `PrintableLessonView.tsx`, `StudioPane.tsx`, o botão `Exportar .md` (`src/domain/enem/export.ts`) e o botão `Notas` (junto aos botões `"Fixar"`) estão fora de escopo e foram removidos (layout de PDF ficará para spec futura conforme o modelo da professora).

---

## 2. Cabeçalho, Tema, Selo de Origem e Resiliência HTTP/LAN

- **Tema Dark (padrão) + alternância para Claro:**
  - O tema inicial padrão é **Dark** (preservando a paleta escura atual); a professora pode alternar para o modo **Claro** a qualquer momento por um botão dedicado (`Sol`/`Lua` com `aria-label`) visível no cabeçalho da Home e do Workspace.
  - A escolha fica persistida em `localStorage` sob a chave `easyclasses:theme` (`"dark" | "light"`), aplicada via tokens semânticos em `src/app/globals.css` e script inline sem FOUC no `<head>` de `src/app/layout.tsx`.
- **Selo de origem (`modoDemo`):** badge sempre visível no cabeçalho (desktop e mobile):
  - `plano.modoDemo === true` → **Modo Demo** (âmbar).
  - `plano.modoDemo === false` → **IA Gemini** (esmeralda).
- **Resiliência HTTP e cancelamento:**
  - `gerarPlano` e `handleAskNotebook` protegem `res.json()` contra respostas não-JSON (exibindo mensagem amigável no banner ou acionando fallback local no chat).
  - Erros `400`, `429` e `502` retornados por `/api/gerar` são exibidos diretamente no banner de erro; falhas de rede no `/api/explorar` recorrem ao `buildGroundedReply` com `selectedSources`.
  - Geração em andamento usa `AbortController` e cancela requisições anteriores ao iniciar nova geração, clicar em `Novo`, abrir outro caderno ou desmontar o componente.
- **Cópia segura na LAN (`clipboard.ts`):** botões "Copiar" (`EnemStructureView`) usam `copyTextSafely(text)` com fallback `<textarea>` + `document.execCommand("copy")` para funcionar em HTTP na rede local (`npm run dev:lan`) onde `navigator.clipboard` é `undefined`.

---

## 3. Painel de Fontes e Chat Grounded

- **Fontes (`SourcesPane`) conectadas ao Chat (`NotebookChatBar`):**
  - `WorkspaceShell` envia `buildExploreRequestBody(question, plano, selectedKeywords, selectedConcepts)` com `selectedSources: { keywords, concepts }` para `POST /api/explorar` (e repassa ao fallback offline `buildGroundedReply`).
  - Botão `Fontes` expõe `aria-expanded`.

---

## 4. Navegação Interativa por Blocos & Edição Inline (`EnemStructureView`)

- **Barra fixa de 5 blocos no mesmo nível (nunca some ao rolar):**
  - A aba `Modelo ENEM` mantém uma barra fixa/pinned sempre visível no desktop e mobile com os 5 blocos: `1. Palavras-chave` · `2. Introdução` · `3. D1` · `4. D2` · `5. Conclusão`, usando semântica `role="tablist"` / `role="tab"` / `aria-selected` e suporte às setas `ArrowLeft`/`ArrowRight`.
  - **`Palavras-chave` é o bloco inicial padrão** ao gerar um novo caderno ou abrir um caderno salvo (`focusedSection: "palavras-chave"`).
  - **Modo foco:** exibe 1 bloco por vez em largura fluida ocupando 100% da área útil do painel (`w-full`, sem margens laterais vazias em telas largas, com tipografia `15px`/`leading-[1.7]`), com rodapé de navegação `← Anterior` / `Próximo →` e rolagem automática ao topo do bloco na troca. Cliques no `Mapa Mental` continuam levando diretamente ao bloco correspondente (`introducao`, `d1`, `d2`, `conclusao`).
- **Organização interativa de cada bloco:**
  - **1. Palavras-chave:** faixa contextual (`eixoTematico` e `recorteTematico`), filtro por categoria, chips interativos coloridos por categoria com painel de destaque (título da palavra extraída do tema, até 3 **Sinônimos** em destaque para evitar repetição lexical, `comoUsar` + botão `Copiar`) e seção de **Conceitos** em cards legíveis abaixo.
  - **2. Introdução:** fluxo editorial vertical (`01 Contextualização` → `02 Problema central` → `03 Tese sugerida` destacada com botão `Copiar` → `Repertório de abertura` abaixo com toggle `Verificar` ↔ `Verificado`).
  - **3 e 4. D1 e D2:** argumentos empilhados em coluna editorial com faixa clara `Causa` / `Consequência` e parágrafo `Desenvolvimento sugerido` destacado + `Copiar`, seguidos pelos repertórios do bloco.
  - **5. Conclusão (C5):** `Retomada da tese` + abas interativas entre propostas (`Proposta 1 | Proposta 2`) + grade arejada (`sm:grid-cols-2 lg:grid-cols-3`) para os 5 elementos da C5 selecionáveis para destaque em aula + `Parágrafo modelo` com `Copiar` + `Frase de fechamento`.
- **Edição Inline Completa:**
  - Quando `isEditing === true`, a professora edita diretamente:
    - **Palavras-chave & Conceitos:** `termo`, `categoria`, `sinonimos` (3 campos editáveis de sinônimos equivalentes), `comoUsar`, `nome`, `area`, `definicao`, `aplicacaoNoTema` (além de `eixoTematico` e `recorteTematico`). Quando `isEditing === true`, um botão `+` (`aria-label="Adicionar palavra-chave"`) é exibido diretamente ao lado dos chips de palavras-chave para adicionar uma nova palavra-chave inline (herdando a categoria do filtro ativo, ou `"Eixo Temático"` quando `"Todas"` estiver selecionado), selecionando-a e focando imediatamente o campo de termo, além de um botão de remoção (`aria-label="Remover palavra-chave"`) no painel da palavra-chave selecionada em modo edição para desfazer adições acidentais. Novas palavras-chave nomeadas passam a integrar `selectedKeywords` automaticamente no `workspaceReducer`, e palavras-chave removidas são retiradas de `selectedKeywords`.
    - **Introdução:** `contextualizacao`, `problemaCentral`, `teseSugerida` e `repertorioAbertura` (`titulo`, `autorOuFonte`, `resumo`, `comoConectar`).
    - **D1 e D2:** `titulo`, `ideiaCentral`, `argumentos` (`titulo`, `causa`, `consequencia`, `desenvolvimentoSugerido`) e `repertorios` (`titulo`, `autorOuFonte`, `resumo`, `comoConectar`).
    - **Conclusão (C5):** `retomadaTese`, propostas (`titulo`, `agente`, `acao`, `meioModo`, `efeitoFinalidade`, `detalhamento`, `paragrafoModelo`) e `fraseFechamento`.
  - **Resiliência e sincronismo:** campos temporariamente vazios durante edição não descartam o caderno no `localStorage` nem geram `400` no chat ([Spec 01](./01-domain-pedagogy.md)); cada repertório tem toggle `Verificar` ↔ `Verificado` no modo edição; e qualquer edição recalcula automaticamente `mapaMental`.

---

## 5. Critérios de Aceite Testáveis (`tests/workspace/`)

- **CA-17 (Edição completa + Mapa sincronizado):** `workspaceReducer` persiste alterações em D1 e D2 (`titulo`, `causa`, `consequencia`, `comoConectar`), elementos C5 e recalcula `mapaMental` imediatamente.
- **CA-19 (`selectedSources` no Chat):** `buildExploreRequestBody` envia exatamente as palavras-chave e conceitos marcados (inclusive vazios) no formato aceito por `parseExplorarRequest`.
- **CA-21 (Clipboard LAN seguro):** `copyTextSafely` nunca lança exceção quando `navigator.clipboard` está indisponível (cenário HTTP LAN).
- **CA-22 (Higiene UI, Selo Mobile e Resiliência):** `PrintableLessonView.tsx`, `StudioPane.tsx`, `src/domain/enem/export.ts` e `ImagensSection` ausentes; `WorkspaceShell` inclui `AbortController`, `res.json().catch`, selo `Modo Demo` visível sem `hidden`, e **não** exibe `Exportar .md`, `Notas` nem `onPinNote`.
- **CA-23 (Navegação de 5 blocos & padrão Palavras-chave):** `STRUCTURE_BLOCKS` contém `["palavras-chave", "introducao", "d1", "d2", "conclusao"]`; `GENERATION_SUCCESS` e `OPEN_NOTEBOOK` iniciam com `focusedSection === "palavras-chave"`; `FOCUS_SECTION` navega entre os 5 blocos e preserva compatibilidade com `EnemSectionId` vindo do `MindMap`.
- **CA-24 (Tema Dark padrão + Light persistente):** helper `src/features/workspace/theme.ts` retorna `"dark"` por padrão em ambiente sem `window`/`localStorage`, alterna corretamente `"dark" ↔ "light"`, e persiste/aplica sem lançar exceções.
- **CA-25 (Adicionar e remover palavras-chave inline):** `UPDATE_PLANO` sincroniza `selectedKeywords` ao adicionar, nomear, renomear e remover palavras-chave; `parseClientPlanoPayload` preserva palavras-chave em rascunho com `termo`/`comoUsar` vazios sem afetar `parseAiPlanoPayload`; `EnemStructureView` expõe o botão `+` (`Adicionar palavra-chave`) condicionado a `isEditing`.
- **CA-26 (Botão `Teste` de API):** botão discreto `Teste` no cabeçalho (`HomeView` e `WorkspaceShell`) que dispara `POST /api/teste` sob demanda e exibe feedback compacto (status, modelo, latência em `ms`, tokens gastos ou erro exato) sem bloquear o uso da tela.
- **CA-27 (Sinônimos das palavras-chave no Bloco 1):** o painel em destaque de `EnemStructureView` exibe os `sinonimos` da palavra selecionada em modo leitura e permite editá-los em `isEditing` (retrocompatível com cadernos legados sem `sinonimos`).
