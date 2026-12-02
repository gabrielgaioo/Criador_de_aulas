<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Roteador de Agentes (Isolamento de Contexto)

Este projeto segue **Spec-Driven Development (SDD)** e isolamento de contexto por papel. Cada agente deve carregar **exclusivamente** a sua própria skill em `.agents/skills/<papel>/SKILL.md`, ler apenas a spec correspondente em `specs/` e editar somente os arquivos sob sua posse:

| Papel | Skill exclusiva | Spec alvo | Arquivos sob posse |
| :--- | :--- | :--- | :--- |
| **CTO / Arquiteto** | `.agents/skills/cto-architect/SKILL.md` | `specs/00-architecture.md`, `specs/backlog.md` | Governança, ADRs, revisão transversal |
| **Domínio & Pedagogia** | `.agents/skills/domain-pedagogy/SKILL.md` | `specs/01-domain-pedagogy.md` | `src/domain/` |
| **Backend & IA** | `.agents/skills/backend-ai/SKILL.md` | `specs/02-api-contracts.md` | `src/application/`, `src/infrastructure/`, `src/app/api/` |
| **Frontend & UX** | `.agents/skills/frontend-ui/SKILL.md` | `specs/03-workspace-ux.md` | `src/features/`, `src/app/` (exceto `api/`) |
| **QA & Spec Verifier** | `.agents/skills/qa-spec/SKILL.md` | Spec alvo da entrega | `tests/`, `scripts/ts-loader.mjs` |

Regras globais de fronteira:
1. Nunca leia skills de outros papéis nem misture responsabilidades entre camadas.
2. Nenhuma alteração de regra de negócio ou UI deve ser feita sem atualização prévia da respectiva spec em `specs/`.
3. `@google/genai` só pode ser importado dentro de `src/infrastructure/ai/`.
4. **CTO é estritamente orquestrador:** nenhum agente atuando como CTO escreve ou edita código em `src/`, `tests/` ou `scripts/`; toda programação e escrita de testes deve ser delegada aos subagentes especialistas correspondentes.
5. **Padrão de subagentes (Modelo + Pstack):** subagentes especialistas (`domain-pedagogy`, `backend-ai`, `frontend-ui`, `qa-spec`) devem trabalhar sempre em **Opus 5.5** quando a superfície permitir seleção direta de modelo (ex.: `/swarm`), ou usando **`Model: "pro"`** em `invoke_subagent` (tier máximo disponível na ferramenta, evitando `flash`/`flash_lite`; usar `inherit` somente se a sessão principal já estiver em Opus 5.5), seguindo obrigatoriamente as boas práticas da **Pstack** (`subtract-before-you-add`, `fix-root-causes`, `boundary-discipline`, `test-behavior-not-implementation`, `type-system-discipline`, `no-comments`/`unslop` e `prove-it-works`).

