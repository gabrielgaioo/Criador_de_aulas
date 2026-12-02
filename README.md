# Aula prof isa — Planejador de Redação ENEM AI

Workspace interativo para professoras e alunos estruturarem temas de redação do ENEM: palavras-chave, conceitos, mapa mental, Introdução, Desenvolvimento 1 (D1), Desenvolvimento 2 (D2), Conclusão com os 5 elementos da Competência 5 e assistente contextual do caderno.

## Arquitetura e Spec-Driven Development (SDD)

O projeto segue **Clean Architecture pragmática** e desenvolvimento orientado a especificações:

- **`specs/`**: Fonte de verdade do projeto ([00-architecture.md](specs/00-architecture.md), [backlog.md](specs/backlog.md), além das specs de domínio, API e UX).
- **`.agents/skills/`**: Instruções isoladas por papel (`cto-architect`, `domain-pedagogy`, `backend-ai`, `frontend-ui`, `qa-spec`), roteadas a partir de [AGENTS.md](AGENTS.md).
- **`src/domain/`**: Tipos, validadores de fronteira, exportação Markdown e assistente grounded (TypeScript puro, sem frameworks ou SDKs).
- **`src/application/`**: Casos de uso e portas (`LessonGeneratorPort`, `NotebookChatPort`).
- **`src/infrastructure/`**: Adaptadores externos (`@google/genai` isolado em `ai/`, dados demo e `localStorage`).
- **`src/features/`**: Interface modularizada (`home` e `workspace`).
- **`src/app/`**: Shell fino do Next.js 16 App Router e adaptadores HTTP (`/api/gerar`, `/api/explorar`).

## Configuração do Ambiente

1. Instale as dependências:
   ```bash
   npm install
   ```
2. Para usar geração com IA real do Gemini no servidor, copie `.env.example` para `.env.local` e preencha sua chave:
   ```bash
   GEMINI_API_KEY=sua_chave_aqui
   # Opcional: define o modelo Gemini utilizado (padrão: gemini-3.8-flash)
   GEMINI_MODEL=gemini-3.8-flash
   ```
   Sem `GEMINI_API_KEY`, o servidor opera em modo demonstração local (`modoDemo: true`). Quando `GEMINI_MODEL` não é definido, o sistema utiliza `gemini-3.8-flash` por padrão (com fallback automático para variantes Flash disponíveis em picos `503`).

## Scripts

```bash
npm run dev       # Servidor de desenvolvimento local
npm run dev:lan   # Servidor acessível na rede local (0.0.0.0:3000)
npm test          # Suíte de testes (domínio, aplicação, workspace e fronteiras)
npm run lint      # ESLint
npx tsc --noEmit  # Checagem de tipos TypeScript
npm run build     # Build de produção Next.js
```
