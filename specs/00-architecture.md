# 00 — Arquitetura do Sistema (`EasyClasses`)

Status: **Aprovado**  
Dono: `cto-architect` (`specs/00-architecture.md`, `specs/backlog.md`)  
Verificador: `qa-spec` (`tests/architecture/`)

---

## 1. Visão Geral, Escopo e Limites Operacionais

A aplicação **EasyClasses** transforma um tema de redação do ENEM em um roteiro de aula estruturado (palavras-chave, conceitos, mapa mental derivado, Introdução, D1, D2, Conclusão com os 5 elementos da Competência 5 e assistente contextual do caderno).

- **Escopo operacional:** ferramenta **single-user** para uso docente local ou em rede local confiável (`npm run dev` / `npm run dev:lan`), persistindo cadernos no `localStorage` do navegador.
- **Fora de escopo (Não-Objetivos desta fase):** autenticação multiusuário, banco de dados remoto, geração/exibição de imagens, painel de notas fixadas, exportação Markdown e exportação PDF/impressão (reservada para spec futura conforme o modelo real da professora).
- **Risco conhecido:** na ausência de login, quem acessa a URL na LAN compartilha a mesma chave `GEMINI_API_KEY` configurada no servidor; o app pressupõe rede confiável.

Adotamos **Clean Architecture Pragmática** aliada a **Spec-Driven Development (SDD)** e **Isolamento de Contexto por Agente**.

---

## 2. Estrutura de Diretórios

```text
enem-ia/
├── AGENTS.md                        # Bloco obrigatório Next.js + Roteador de Agentes
├── README.md                        # Guia de setup, comandos e arquitetura
│
├── .agents/skills/                  # Instruções isoladas por papel (Progressive Disclosure)
│   ├── cto-architect/SKILL.md
│   ├── domain-pedagogy/SKILL.md
│   ├── backend-ai/SKILL.md
│   ├── frontend-ui/SKILL.md
│   └── qa-spec/SKILL.md
│
├── specs/                           # Fonte de verdade funcional e arquitetural
│   ├── 00-architecture.md
│   ├── 01-domain-pedagogy.md
│   ├── 02-api-contracts.md
│   ├── 03-workspace-ux.md
│   └── backlog.md
│
├── src/
│   ├── domain/                      # Núcleo puro TypeScript (zero frameworks/SDKs)
│   │   ├── enem/                    # types.ts, validation.ts, pedagogy-audit.ts, mind-map.ts
│   │   └── notebook/                # assistant.ts (assistente local grounded e helpers)
│   │
│   ├── application/                 # Casos de uso e portas (interfaces de provedores)
│   │   ├── ports/                   # ai-providers.ts (LessonGeneratorPort, NotebookChatPort)
│   │   ├── generate-lesson.ts       # Orquestra geração de plano (IA real vs Demo)
│   │   └── explore-notebook.ts      # Orquestra resposta do caderno (IA real vs fallback)
│   │
│   ├── infrastructure/              # Adaptadores externos concretos
│   │   ├── ai/                      # enem-prompt.ts, gemini-lesson-provider.ts, gemini-chat-provider.ts
│   │   ├── demo/                    # demo-lesson-provider.ts e demo-data.ts
│   │   └── storage/                 # notebook-storage.ts (persistência validada em localStorage)
│   │
│   ├── features/                    # Interface modularizada por fluxo
│   │   ├── home/                    # HomeView.tsx (input de tema, exemplos, recentes)
│   │   └── workspace/               # workspace-reducer.ts, WorkspaceShell.tsx, clipboard.ts, components/
│   │
│   └── app/                         # Thin shell Next.js App Router
│       ├── layout.tsx
│       ├── globals.css
│       ├── page.tsx                 # Renderiza WorkspaceShell
│       └── api/
│           ├── gerar/route.ts       # Adaptador HTTP fino -> generateLessonUseCase
│           └── explorar/route.ts    # Adaptador HTTP fino -> exploreNotebookUseCase
│
└── tests/                           # Suítes espelhando camadas e fronteiras
    ├── domain/
    ├── application/
    ├── workspace/
    └── architecture/
```

---

## 3. Regras de Dependência (Fronteiras)

```text
app (HTTP/Next) ──▶ features (UI) ──┬──▶ domain (puro)
       │                            └──▶ infrastructure/storage (localStorage client)
       └──────────▶ application (use cases + ports) ──▶ domain (puro)
                            ▲
                            │ implementa ports
                     infrastructure (Gemini, Demo, Storage)
```

1. `src/domain/` **não importa** `next`, `react`, `@google/genai`, `application`, `infrastructure`, `features` ou `app`.
2. `src/application/` **importa apenas** `src/domain/` e seus próprios módulos internos.
3. `src/features/` pode importar `src/domain/` e apenas adaptadores de navegador em `src/infrastructure/storage/` (nunca `src/infrastructure/ai/`, `@google/genai` ou `src/app/`).
4. `@google/genai` **só pode ser importado** dentro de `src/infrastructure/ai/`.
5. `src/app/api/*` não contém lógica de prompt, instância de SDK ou regra pedagógica; apenas valida entrada, chama um caso de uso de `src/application/` com adaptadores de `src/infrastructure/` e retorna a resposta HTTP.

Essas fronteiras (incluindo imports relativos) são verificadas automaticamente em `tests/architecture/boundaries.test.ts`.

---

## 4. Isolamento de Contexto por Agente

| Agente | Skill exclusiva | Spec principal | Posse em código |
| :--- | :--- | :--- | :--- |
| `cto-architect` | `.agents/skills/cto-architect/SKILL.md` | [00-architecture.md](./00-architecture.md), [backlog.md](./backlog.md) | Governança e revisão transversal |
| `domain-pedagogy` | `.agents/skills/domain-pedagogy/SKILL.md` | [01-domain-pedagogy.md](./01-domain-pedagogy.md) | `src/domain/` |
| `backend-ai` | `.agents/skills/backend-ai/SKILL.md` | [02-api-contracts.md](./02-api-contracts.md) | `src/application/`, `src/infrastructure/`, `src/app/api/` |
| `frontend-ui` | `.agents/skills/frontend-ui/SKILL.md` | [03-workspace-ux.md](./03-workspace-ux.md) | `src/features/`, `src/app/` (exceto `api/`) |
| `qa-spec` | `.agents/skills/qa-spec/SKILL.md` | Spec alvo da entrega | `tests/`, `scripts/ts-loader.mjs` |

---

## 5. Convenções Técnicas

- **Stack:** Next.js 16 (App Router, `cacheComponents: true`, `partialPrefetching: true`, `allowedDevOrigins` em `next.config.ts`), React 19, TypeScript `strict: true`, Tailwind CSS 4.
- **Validação de fronteiras:** dados externos (requisições HTTP, respostas da IA e `localStorage` sob a chave congelada `enemnote.notebooks.v1`) devem retornar `ParseResult<T>` via `src/domain/enem/validation.ts`.
- **Segurança:** `GEMINI_API_KEY` permanece estritamente no servidor; nenhuma chave é exposta ao bundle do cliente.

---

## 6. ADRs (Architecture Decision Records)

### ADR-001 — Clean Architecture Pragmática em `src/`
- **Contexto:** O código original em `src/lib/` misturava tipos, parsers, SDK do Gemini, dados demo, ilustrações e reducer de UI, enquanto `src/app/api/explorar/route.ts` instanciava `GoogleGenAI` diretamente.
- **Decisão:** Separar `domain`, `application`, `infrastructure`, `features` e `app` sem introduzir containers de DI complexos.
- **Consequência:** Domínio e casos de uso testáveis sem chamadas externas em `npm test`, com SDK confinado a `src/infrastructure/ai/`.

### ADR-002 — Isolamento de Agentes via `.agents/skills/`
- **Contexto:** Documentos soltos na raiz (`ORCHESTRATOR_CTO_REDACAO_ENEM_AI.md`, `MELHORIAS.md`) poluíam o contexto e geravam conflito com múltiplos agentes.
- **Decisão:** Usar Progressive Disclosure nativo com `.agents/skills/<papel>/SKILL.md` e manter `AGENTS.md` na raiz apenas com o bloco obrigatório do Next.js e o roteador de papéis.
- **Consequência:** Cada agente carrega apenas suas instruções e sua spec alvo, reduzindo ruído de contexto.

### ADR-003 — Spec-Driven Development (SDD)
- **Contexto:** Evolução anterior via *vibe coding* deixou recursos desconectados e discrepâncias entre UI e backend.
- **Decisão:** Toda evolução funcional ou pedagógica passa antes por especificação e aprovação em [01-domain-pedagogy.md](./01-domain-pedagogy.md), [02-api-contracts.md](./02-api-contracts.md) e [03-workspace-ux.md](./03-workspace-ux.md), com testes rastreáveis em `tests/`.
